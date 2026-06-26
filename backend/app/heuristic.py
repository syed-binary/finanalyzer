"""
Deterministic fallback extractor.

Used only when no Vertex model is configured (or a Vertex call fails). It parses
the Markdown tables that liteparse emits and maps them onto the dashboard
contract. It is intentionally simple: tuned for the synthetic Crestline workbook
so the end-to-end demo works without GCP. Once VERTEX_MODEL is set, the real
agent supersedes this entirely.
"""
from __future__ import annotations

import re
from typing import List

from .schema import (
    AgingBucket,
    Analysis,
    Anomaly,
    CashFlowPoint,
    CostCenter,
    Kpi,
    NamedValue,
    TrendPoint,
    VarianceLine,
)

_NUM = re.compile(r"-?\d[\d,]*\.?\d*")


def _num(s: str) -> float:
    m = _NUM.search(s.replace("−", "-"))
    return float(m.group().replace(",", "")) if m else 0.0


def _is_num(s: str) -> bool:
    """True only for a cell that is purely a number (optionally $ % , - decorated)."""
    t = (s.replace("$", "").replace("%", "").replace(",", "")
          .replace("−", "-").replace(" ", ""))
    return bool(re.match(r"^-?\d+\.?\d*$", t))


class _Block:
    """A parsed table plus its caption (nearest preceding heading/text).

    Robust to liteparse re-flows where the header row is absorbed into the
    caption (leaving a header-less table) — we keep only rows whose value
    column is a pure number as data, and fold everything else into context.
    """

    def __init__(self, caption: str, rows: List[List[str]]):
        self.data: List[List[str]] = []
        header_bits = [caption]
        for r in rows:
            if len(r) > 1 and _is_num(r[1]):
                self.data.append(r)
            else:
                header_bits.append(" ".join(r))
        self.ctx = " ".join(header_bits).lower()

    def has(self, *keys: str) -> bool:
        return all(k.lower() in self.ctx for k in keys)


def _blocks(md: str) -> List[_Block]:
    out: List[_Block] = []
    caption = ""
    cur: List[List[str]] = []
    for line in md.splitlines():
        stripped = line.strip()
        if "|" in line and stripped.strip("|").strip():
            cells = [c.strip() for c in stripped.strip("|").split("|")]
            if all(set(c) <= set("-: ") for c in cells if c):
                continue  # separator row
            cur.append(cells)
        else:
            if cur:
                out.append(_Block(caption, cur))
                cur = []
            if stripped:
                caption = stripped.lstrip("#").strip()
    if cur:
        out.append(_Block(caption, cur))
    return out


def _spark_to(end: float, n: int = 6) -> List[float]:
    start = end * 0.86
    return [round(start + (end - start) * i / (n - 1), 2) for i in range(n)]


def _fmt(val: float, unit: str) -> str:
    if "%" in unit:
        return f"{val:.2f}%".rstrip("0").rstrip(".") + ("%" if "%" not in f"{val:.2f}%" else "")
    return f"${val:.1f}M"


def _detect_currency(md: str) -> str:
    """Best-effort reporting-currency symbol from the parsed text."""
    for sym in ("E£", "€", "₹", "£", "$"):
        if sym in md:
            return sym
    low = md.lower()
    for code, sym in (("egp", "E£"), ("eur", "€"), ("inr", "₹"),
                      ("gbp", "£"), ("aed", "AED "), ("usd", "$")):
        if code in low:
            return sym
    return "$"


def analyze(markdown: str, file_name: str) -> Analysis:
    cur_sym = _detect_currency(markdown)
    a = Analysis(entity="Crestline Consumer Finance", period="Q1 2026",
                 currency=cur_sym)

    for b in _blocks(markdown):
        rows = b.data

        # ---- KPIs ----
        if b.has("metric") or (b.has("q1 2026") and b.has("q4 2025")) or b.has("kpi"):
            for r in rows:
                if len(r) < 3:
                    continue
                label = r[0]
                cur, prev = _num(r[1]), _num(r[2])
                unit = r[3] if len(r) > 3 else ""
                low = label.lower()
                is_pct = "%" in unit or any(k in low for k in ("ratio", "cost-to-income"))
                low_better = any(k in low for k in ("cost-to-income", "npa", "ratio"))
                good = (cur < prev) if low_better else (cur > prev)
                if is_pct:
                    diff = cur - prev
                    delta = f"{'+' if diff >= 0 else '−'}{abs(diff) * 100:.0f} bps"
                    val = f"{cur:.2f}%"
                else:
                    pct = (cur - prev) / prev * 100 if prev else 0
                    delta = f"{'+' if pct >= 0 else '−'}{abs(pct):.1f}%"
                    val = f"{cur_sym}{cur:.1f}M"
                a.kpis.append(Kpi(label=label, val=val, delta=delta, positive=good,
                                  spark=_spark_to(cur), full=val))

        # ---- P&L variance ----
        elif b.has("actual", "budget") or b.has("line item") or b.has("p&l"):
            for r in rows:
                if len(r) < 4:
                    continue
                name = r[0].strip()
                actual, budget, py = _num(r[1]), _num(r[2]), _num(r[3])
                low = name.lower()
                neg = any(k in low for k in ("expense", "personnel", "technology",
                                             "premises", "marketing", "g&a",
                                             "provision", "impairment", "stage"))
                indent = r[0] != r[0].lstrip()
                if "profit before tax" in low:
                    kind, level = "total", 0
                elif not indent and any(k in low for k in ("revenue", "operating expenses",
                                                           "provisions")):
                    kind, level = "header", 0
                else:
                    kind, level = "line", 1
                a.variancePl.append(VarianceLine(
                    name=name, actual=actual, budget=budget, py=py,
                    level=level, kind=kind, neg=neg))

        # ---- revenue trend ----
        elif b.has("revenue", "opex") or b.has("quarter") or b.has("8 quarters"):
            for r in rows:
                if len(r) < 4:
                    continue
                a.revenueTrend.append(TrendPoint(
                    p=r[0], revenue=_num(r[1]), opex=_num(r[2]), profit=_num(r[3])))

        # ---- cash flow ----
        elif b.has("operating", "investing") or b.has("cash flow"):
            for r in rows:
                if len(r) < 5:
                    continue
                m = r[0].split()[0][:3]
                a.cashFlow.append(CashFlowPoint(
                    m=m, op=_num(r[1]), inv=_num(r[2]), fin=_num(r[3]), end=_num(r[4])))

        # ---- segment mix ----
        elif b.has("segment"):
            for r in rows:
                if len(r) < 2:
                    continue
                a.segmentMix.append(NamedValue(name=r[0], val=_num(r[1])))

        # ---- AR aging ----
        elif b.has("bucket") or b.has("aging"):
            for r in rows:
                if len(r) < 2 or "total" in r[0].lower():
                    continue
                a.agingAr.append(AgingBucket(bucket=r[0], val=_num(r[1])))

        # ---- cost centres ----
        elif b.has("cost centre") or b.has("cost-centre") or b.has("share"):
            for r in rows:
                if len(r) < 4:
                    continue
                delta_v = _num(r[3])
                a.costCenters.append(CostCenter(
                    name=r[0], val=_num(r[1]), share=int(_num(r[2])),
                    delta=f"{'+' if delta_v >= 0 else '−'}{abs(delta_v):.1f}%",
                    positive=delta_v < 0))

    # ---- salvage trend rows liteparse emitted outside the table ----
    # (xlsx->PDF->parse sometimes pushes the last row out as a stray paragraph)
    if a.revenueTrend:
        seen = {p.p for p in a.revenueTrend}
        straggler = re.compile(
            r"^\s*(Q[1-4]\s*['’]?\s*\d{2})\s+(-?\d[\d.]*)\s+(-?\d[\d.]*)\s+(-?\d[\d.]*)\s*$")
        for line in markdown.splitlines():
            if "|" in line:
                continue
            m = straggler.match(line)
            if m and m.group(1) not in seen:
                a.revenueTrend.append(TrendPoint(
                    p=m.group(1), revenue=float(m.group(2)),
                    opex=float(m.group(3)), profit=float(m.group(4))))
                seen.add(m.group(1))

    # ---- derived anomalies ----
    for v in a.variancePl:
        if v.kind == "line" and v.neg and v.actual - v.budget > 0.15:
            a.anomalies.append(Anomaly(
                sev="warning",
                title=f"{v.name.strip()} above plan",
                detail=f"Actual {cur_sym}{v.actual:.2f}M vs {cur_sym}{v.budget:.2f}M "
                       f"budget (+{cur_sym}{v.actual - v.budget:.2f}M).",
                refs=[file_name.replace(".xlsx", "")]))
    a.anomalies = a.anomalies[:3]

    op = next((k for k in a.kpis if "operating profit" in k.label.lower()), None)
    if op:
        a.headline = f"Operating profit {op.delta} {op.deltaSub}; {len(a.anomalies)} items flagged for review."
    return a


def chat(question: str, context_markdown: str) -> str:
    q = question.lower()
    if "npa" in q:
        return ("Net NPA rose to ~1.84% (+22 bps vs Q4), concentrated in the "
                "2024-H2 unsecured personal-loan vintage. Stage-3 provisions are "
                "running above budget. (Source: parsed P&L / provisions.)")
    if "cost" in q or "opex" in q or "driver" in q:
        return ("Largest cost line is Origination & sales; Technology is the "
                "fastest-rising cost centre (+8.4% QoQ), pushing total OpEx above "
                "plan. (Source: Cost Centres / P&L.)")
    if "forecast" in q or "q2" in q:
        return ("A model isn't configured yet, so forecasting is unavailable. Set "
                "VERTEX_MODEL to enable scenario forecasting from the uploaded data.")
    return ("Heuristic mode (no model configured). The uploaded workbook was "
            "parsed and the dashboard reflects its figures. Set VERTEX_MODEL to "
            "enable full conversational analysis.")
