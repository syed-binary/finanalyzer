"""
Synthetic Excel generator for FinAlyzer.

Emits `Crestline_Q1_2026.xlsx` — a realistic, multi-sheet workbook for the
illustrative tenant "Crestline Consumer Finance". The numbers are deliberately
aligned with the dashboard's data contract so the full round-trip
(upload -> liteparse -> Vertex agent -> dashboard) reproduces the demo figures.

This is a DEV-ONLY tool (not shipped in the runtime container).
Run with:  uv run --with openpyxl python synthetic/generate.py
"""
from __future__ import annotations

import os

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

OUT = os.path.join(os.path.dirname(__file__), "Crestline_Q1_2026.xlsx")

# ---- house style ---------------------------------------------------------
BRAND = "1F4030"          # forest green
ACCENT = "A87E45"         # cognac
HEADER_FILL = PatternFill("solid", fgColor=BRAND)
SUB_FILL = PatternFill("solid", fgColor="EFEAE0")
WHITE = Font(color="FFFFFF", bold=True, size=11)
BOLD = Font(bold=True)
MUTED = Font(color="6B6B6B")
THIN = Side(style="thin", color="D8D2C4")
BORDER = Border(bottom=THIN, top=THIN, left=THIN, right=THIN)
RIGHT = Alignment(horizontal="right")
CENTER = Alignment(horizontal="center")


def _title(ws, cells, text):
    ws.merge_cells(cells)
    c = ws[cells.split(":")[0]]
    c.value = text
    c.font = WHITE
    c.fill = HEADER_FILL
    c.alignment = Alignment(horizontal="left", vertical="center")


def _header_row(ws, row, headers, start=1):
    for i, h in enumerate(headers):
        c = ws.cell(row=row, column=start + i, value=h)
        c.font = BOLD
        c.fill = SUB_FILL
        c.border = BORDER
        c.alignment = RIGHT if i > 0 else Alignment(horizontal="left")


def _autofit(ws, widths):
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(i)].width = w


# ---- data (mirrors the dashboard contract) -------------------------------
PL = [
    # name, actual, budget, prior_year, level(0/1), kind
    ("Revenue", 48.23, 46.40, 42.80, 0, "header"),
    ("Interest income", 43.12, 41.80, 38.20, 1, ""),
    ("Fee & commission", 4.18, 3.90, 3.62, 1, ""),
    ("Other operating income", 0.93, 0.70, 0.98, 1, ""),
    ("Operating expenses", 20.31, 19.40, 18.10, 0, "header"),
    ("Personnel", 10.84, 10.20, 9.40, 1, ""),
    ("Technology & ops", 4.92, 4.70, 4.30, 1, ""),
    ("Premises", 1.86, 1.90, 1.80, 1, ""),
    ("Marketing", 1.20, 1.40, 1.30, 1, ""),
    ("Other G&A", 1.49, 1.20, 1.30, 1, ""),
    ("Provisions / impairments", 4.69, 3.80, 3.40, 0, "header"),
    ("Stage 3 provisions", 3.82, 3.10, 2.80, 1, ""),
    ("Stage 1 & 2", 0.87, 0.70, 0.60, 1, ""),
    ("Profit before tax", 12.39, 11.14, 9.62, 0, "total"),
]

KPIS = [
    # label, current, prior(Q4), unit, higher_is_better
    ("Net interest income", 48.2, 45.1, "$M", True),
    ("Operating profit", 12.4, 11.1, "$M", True),
    ("Cost-to-income", 42.1, 43.9, "%", False),
    ("Net NPA ratio", 1.84, 1.62, "%", False),
    ("Cash & equivalents", 84.6, 87.8, "$M", True),
]

REVENUE_TREND = [
    ("Q2 '24", 38.2, 22.1, 7.8),
    ("Q3 '24", 39.6, 22.4, 8.4),
    ("Q4 '24", 41.1, 22.9, 9.1),
    ("Q1 '25", 42.8, 23.4, 9.6),
    ("Q2 '25", 43.9, 23.8, 10.0),
    ("Q3 '25", 45.2, 24.1, 10.7),
    ("Q4 '25", 46.4, 24.6, 11.1),
    ("Q1 '26", 48.2, 25.0, 12.4),
]

CASH_FLOW = [
    ("Oct 2025", 8.2, -2.4, -3.1, 88.4),
    ("Nov 2025", 7.9, -1.8, -2.7, 91.8),
    ("Dec 2025", 9.1, -3.2, -2.9, 92.8),
    ("Jan 2026", 6.8, -2.1, -3.4, 94.1),
    ("Feb 2026", 7.2, -2.6, -2.8, 89.7),
    ("Mar 2026", 8.9, -4.4, -3.6, 84.6),
]

SEGMENT_MIX = [
    ("Personal loans", 22.4),
    ("Auto finance", 12.8),
    ("SME working capital", 7.9),
    ("Credit cards", 3.6),
    ("Insurance distribution", 1.5),
]

AGING_AR = [
    ("0-30 days", 38.2),
    ("31-60 days", 18.1),
    ("61-90 days", 8.6),
    ("> 90 days", 4.4),
    ("Doubtful", 1.9),
]

COST_CENTERS = [
    ("Origination & sales", 8.42, 27, 4.1),
    ("Risk & underwriting", 3.18, 10, 2.0),
    ("Servicing & ops", 4.10, 13, -1.2),
    ("Technology", 4.92, 16, 8.4),
    ("Treasury & finance", 1.94, 6, 0.5),
    ("Legal & compliance", 1.56, 5, 1.8),
    ("G&A", 2.18, 7, 0.2),
    ("Other", 5.01, 16, -0.7),
]


def build() -> None:
    wb = Workbook()

    # ---- Cover ----------------------------------------------------------
    cv = wb.active
    cv.title = "Cover"
    _title(cv, "A1:D1", "Crestline Consumer Finance — Q1 FY2026 Close")
    rows = [
        ("Entity", "Crestline Consumer Finance (Consolidated · 4 entities)"),
        ("Fiscal period", "Q1 FY 2026 (Jan – Mar 2026)"),
        ("Currency", "USD millions unless stated"),
        ("Prepared by", "H. Mehta, CFO"),
        ("Close date", "8 April 2026"),
        ("Entities", "India Pvt · UAE FZE · UK Ltd · Kenya Ltd"),
    ]
    for i, (k, v) in enumerate(rows, start=3):
        cv.cell(row=i, column=1, value=k).font = BOLD
        cv.cell(row=i, column=2, value=v)
    _autofit(cv, [18, 60, 14, 14])

    # ---- P&L ------------------------------------------------------------
    pl = wb.create_sheet("P&L")
    _title(pl, "A1:E1", "Consolidated P&L — Actual vs Budget vs Prior Year (USD M)")
    _header_row(pl, 3, ["Line item", "Actual", "Budget", "Prior year", "Variance vs Bdg"])
    r = 4
    for name, actual, budget, py, level, kind in PL:
        label = ("   " if level == 1 else "") + name
        c0 = pl.cell(row=r, column=1, value=label)
        if kind in ("header", "total"):
            c0.font = BOLD
        pl.cell(row=r, column=2, value=actual).alignment = RIGHT
        pl.cell(row=r, column=3, value=budget).alignment = RIGHT
        pl.cell(row=r, column=4, value=py).alignment = RIGHT
        var = round(actual - budget, 2)
        vc = pl.cell(row=r, column=5, value=var)
        vc.alignment = RIGHT
        if kind == "total":
            for col in range(1, 6):
                pl.cell(row=r, column=col).fill = SUB_FILL
                pl.cell(row=r, column=col).font = BOLD
        r += 1
    _autofit(pl, [30, 12, 12, 12, 16])

    # ---- KPIs -----------------------------------------------------------
    kp = wb.create_sheet("KPIs")
    _title(kp, "A1:D1", "Headline KPIs — Q1 2026 vs Q4 2025")
    _header_row(kp, 3, ["Metric", "Q1 2026", "Q4 2025", "Unit"])
    for i, (label, cur, prev, unit, _) in enumerate(KPIS, start=4):
        kp.cell(row=i, column=1, value=label)
        kp.cell(row=i, column=2, value=cur).alignment = RIGHT
        kp.cell(row=i, column=3, value=prev).alignment = RIGHT
        kp.cell(row=i, column=4, value=unit).alignment = CENTER
    _autofit(kp, [26, 12, 12, 8])

    # ---- Revenue trend --------------------------------------------------
    rt = wb.create_sheet("Revenue Trend")
    _title(rt, "A1:D1", "Revenue / OpEx / Profit — last 8 quarters (USD M)")
    _header_row(rt, 3, ["Quarter", "Revenue", "OpEx", "Profit"])
    for i, (q, rev, ox, pf) in enumerate(REVENUE_TREND, start=4):
        rt.cell(row=i, column=1, value=q)
        rt.cell(row=i, column=2, value=rev).alignment = RIGHT
        rt.cell(row=i, column=3, value=ox).alignment = RIGHT
        rt.cell(row=i, column=4, value=pf).alignment = RIGHT
    _autofit(rt, [12, 12, 12, 12])

    # ---- Cash flow ------------------------------------------------------
    cf = wb.create_sheet("Cash Flow")
    _title(cf, "A1:E1", "Cash flow — rolling 6 months (USD M)")
    _header_row(cf, 3, ["Month", "Operating", "Investing", "Financing", "Closing cash"])
    for i, (m, op, inv, fin, end) in enumerate(CASH_FLOW, start=4):
        cf.cell(row=i, column=1, value=m)
        cf.cell(row=i, column=2, value=op).alignment = RIGHT
        cf.cell(row=i, column=3, value=inv).alignment = RIGHT
        cf.cell(row=i, column=4, value=fin).alignment = RIGHT
        cf.cell(row=i, column=5, value=end).alignment = RIGHT
    _autofit(cf, [12, 12, 12, 12, 14])

    # ---- Segment revenue ------------------------------------------------
    # 3 columns so liteparse renders a clean table (narrow 2-col sheets get
    # mangled by the xlsx->PDF->parse path).
    sg = wb.create_sheet("Segment Revenue")
    _title(sg, "A1:C1", "Revenue by segment — Q1 2026 (USD M)")
    _header_row(sg, 3, ["Segment", "Revenue ($M)", "Share (%)"])
    seg_total = sum(v for _, v in SEGMENT_MIX)
    for i, (name, val) in enumerate(SEGMENT_MIX, start=4):
        sg.cell(row=i, column=1, value=name)
        sg.cell(row=i, column=2, value=val).alignment = RIGHT
        sg.cell(row=i, column=3, value=round(val / seg_total * 100, 1)).alignment = RIGHT
    _autofit(sg, [26, 14, 12])

    # ---- AR aging -------------------------------------------------------
    ar = wb.create_sheet("AR Aging")
    _title(ar, "A1:C1", "Accounts receivable aging — Mar 2026 (USD M)")
    _header_row(ar, 3, ["Bucket", "Amount ($M)", "Share (%)"])
    ar_total = sum(v for _, v in AGING_AR)
    for i, (bucket, val) in enumerate(AGING_AR, start=4):
        ar.cell(row=i, column=1, value=bucket)
        ar.cell(row=i, column=2, value=val).alignment = RIGHT
        ar.cell(row=i, column=3, value=round(val / ar_total * 100, 1)).alignment = RIGHT
    # (no total row — a trailing summary row merges into the last bucket when
    #  liteparse re-flows the sheet; the total is implicit in the buckets.)
    _autofit(ar, [16, 14, 12])

    # ---- Cost centres ---------------------------------------------------
    cc = wb.create_sheet("Cost Centres")
    _title(cc, "A1:D1", "Cost-centre breakdown — Q1 2026")
    _header_row(cc, 3, ["Cost centre", "Spend ($M)", "Share (%)", "QoQ change (%)"])
    for i, (name, val, share, delta) in enumerate(COST_CENTERS, start=4):
        cc.cell(row=i, column=1, value=name)
        cc.cell(row=i, column=2, value=val).alignment = RIGHT
        cc.cell(row=i, column=3, value=share).alignment = RIGHT
        cc.cell(row=i, column=4, value=delta).alignment = RIGHT
    _autofit(cc, [24, 12, 12, 16])

    wb.save(OUT)
    print(f"Wrote {OUT}")


if __name__ == "__main__":
    build()
