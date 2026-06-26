/* =============================================================
   FinAlyzer — backend API client + live data hydration
   Talks to the FastAPI backend (/api/analyze, /api/chat) and maps the
   returned analysis onto the dashboard's data arrays. The arrays are `const`
   bindings shared across the classic scripts, so we mutate them IN PLACE
   (clear + repush) — the App bumps a version to force a re-render.
   ============================================================= */

window.__datasetId = null;

const CHART_COLORS = [
  "var(--chart-1)", "var(--chart-2)", "var(--chart-4)", "var(--chart-6)",
  "var(--chart-5)", "var(--chart-8)", "var(--chart-7)", "var(--chart-3)",
];

async function apiAnalyze(file) {
  const fd = new FormData();
  fd.append("file", file);
  const r = await fetch("/api/analyze", { method: "POST", body: fd });
  if (!r.ok) {
    const e = await r.json().catch(() => ({}));
    throw new Error(e.detail || `Upload failed (${r.status})`);
  }
  return r.json();
}

// Serialize whatever is currently on the dashboard so the assistant is grounded
// in what the user is actually looking at (works even before any upload).
function buildContext() {
  const L = [];
  try {
    if (window.ENTITY) L.push(`Entity: ${ENTITY.name} — ${ENTITY.subtitle}, ${ENTITY.fiscal}.`);
    if (window.KPIS && KPIS.length) {
      L.push("\nHeadline KPIs (current vs prior period):");
      KPIS.forEach(k => L.push(`- ${k.label}: ${k.full || k.val} (${k.delta} ${k.deltaSub})`));
    }
    if (window.REVENUE_TREND && REVENUE_TREND.length) {
      L.push("\nRevenue / OpEx / Profit by quarter (millions):");
      REVENUE_TREND.forEach(r => L.push(`- ${r.p}: revenue ${r.revenue}, opex ${r.opex}, profit ${r.profit}`));
    }
    if (window.VARIANCE_PL && VARIANCE_PL.length) {
      L.push("\nP&L — Actual vs Budget vs Prior Year (millions):");
      VARIANCE_PL.forEach(v => L.push(`- ${v.name}: actual ${v.actual}, budget ${v.budget}, prior year ${v.py}`));
    }
    if (window.SEGMENT_MIX && SEGMENT_MIX.length) {
      L.push("\nRevenue by segment (millions):");
      SEGMENT_MIX.forEach(s => L.push(`- ${s.name}: ${s.val}`));
    }
    if (window.COST_CENTERS && COST_CENTERS.length) {
      L.push("\nCost centres (spend, share, QoQ change):");
      COST_CENTERS.forEach(c => L.push(`- ${c.name}: ${c.val}, ${c.share}%, ${c.delta}`));
    }
    if (window.AGING_AR && AGING_AR.length) {
      L.push("\nReceivables aging (millions):");
      AGING_AR.forEach(a => L.push(`- ${a.bucket}: ${a.val}`));
    }
    if (window.ANOMALIES && ANOMALIES.length) {
      L.push("\nDetected anomalies:");
      ANOMALIES.forEach(a => L.push(`- [${a.sev}] ${a.title} — ${a.detail}`));
    }
    if (window.ANALYSES && ANALYSES.length) {
      L.push("\nKey analysis headlines (risk & performance metrics):");
      ANALYSES.forEach(a => L.push(`- ${a.name}: ${a.hLabel} ${a.headline} (${a.hDelta}) — ${a.desc}`));
    }
    if (window.SUBSIDIARIES && SUBSIDIARIES.length) {
      L.push("\nSubsidiaries (revenue, profit before tax):");
      SUBSIDIARIES.forEach(s => L.push(`- ${s.name} [${s.vertical}]: revenue ${s.rev}, PBT ${s.pbt}`));
    }
  } catch (e) { /* best-effort */ }
  return L.join("\n");
}

async function apiChat(question, datasetId) {
  const r = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      datasetId: datasetId || window.__datasetId,
      question,
      context: buildContext(),
    }),
  });
  if (!r.ok) throw new Error(`Chat failed (${r.status})`);
  return r.json();
}

function _swap(arr, items) {
  if (!Array.isArray(arr) || !Array.isArray(items)) return;
  arr.length = 0;
  items.forEach((x) => arr.push(x));
}

// Map the backend `analysis` (camelCase) onto the in-place data arrays.
function applyAnalysis(a) {
  if (!a) return;
  if (a.currency) window.__currency = a.currency;
  if (a.kpis && a.kpis.length) _swap(KPIS, a.kpis);
  if (a.revenueTrend && a.revenueTrend.length) _swap(REVENUE_TREND, a.revenueTrend);
  if (a.cashFlow && a.cashFlow.length) _swap(CASH_FLOW, a.cashFlow);
  if (a.segmentMix && a.segmentMix.length)
    _swap(SEGMENT_MIX, a.segmentMix.map((s, i) => ({ ...s, color: CHART_COLORS[i % CHART_COLORS.length] })));
  if (a.agingAr && a.agingAr.length)
    _swap(AGING_AR, a.agingAr.map((s, i) => ({ ...s, color: CHART_COLORS[i % CHART_COLORS.length] })));
  if (a.costCenters && a.costCenters.length) _swap(COST_CENTERS, a.costCenters);
  if (a.variancePl && a.variancePl.length) _swap(VARIANCE_PL, a.variancePl);
  if (a.anomalies && a.anomalies.length) _swap(ANOMALIES, a.anomalies);
}

window.apiAnalyze = apiAnalyze;
window.apiChat = apiChat;
window.applyAnalysis = applyAnalysis;
