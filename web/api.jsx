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

async function apiChat(question, datasetId) {
  const r = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ datasetId: datasetId || window.__datasetId, question }),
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
