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
  // apiFetch adds the Authorization header and handles 401 → login.
  const r = await window.apiFetch("/api/analyze", { method: "POST", body: fd });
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
    const ent = window.__entityName || (window.ENTITY && ENTITY.name) || "";
    if (ent) L.push(`Entity: ${ent}${window.__period ? " — " + window.__period : ""}. Currency symbol: ${window.__currency || "$"}.`);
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
    if (window.CASH_FLOW && CASH_FLOW.length) {
      L.push("\nCash flow by month (operating/investing/financing/closing):");
      CASH_FLOW.forEach(c => L.push(`- ${c.m}: op ${c.op}, inv ${c.inv}, fin ${c.fin}, closing ${c.end}`));
    }
    if (window.AGING_AR && AGING_AR.length) {
      L.push("\nReceivables aging (millions):");
      AGING_AR.forEach(a => L.push(`- ${a.bucket}: ${a.val}`));
    }
    if (window.ANOMALIES && ANOMALIES.length) {
      L.push("\nDetected anomalies:");
      ANOMALIES.forEach(a => L.push(`- [${a.sev}] ${a.title} — ${a.detail}`));
    }
  } catch (e) { /* best-effort */ }
  return L.join("\n");
}

async function apiChat(question, datasetId) {
  const r = await window.apiFetch("/api/chat", {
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
  if (!Array.isArray(arr)) return;
  arr.length = 0;
  (items || []).forEach((x) => arr.push(x));
}

const _color = (s, i) => ({ ...s, color: CHART_COLORS[i % CHART_COLORS.length] });

// Map the backend `analysis` (camelCase) onto the in-place data arrays. Every
// section is RESET (cleared then filled) so a new file never leaves stale data
// from a previous one — sections the file lacks become empty (panels hide).
function applyAnalysis(a) {
  if (!a) return;
  window.__currency = a.currency || "$";
  window.__entityName = a.entity || "";
  window.__period = a.period || "";
  window.__headline = a.headline || "";
  _swap(KPIS, a.kpis);
  _swap(REVENUE_TREND, a.revenueTrend);
  _swap(CASH_FLOW, a.cashFlow);
  _swap(SEGMENT_MIX, (a.segmentMix || []).map(_color));
  _swap(AGING_AR, (a.agingAr || []).map(_color));
  _swap(COST_CENTERS, a.costCenters);
  _swap(VARIANCE_PL, a.variancePl);
  _swap(ANOMALIES, a.anomalies);
}

// True when the model found no usable financial content in the file.
function isEmptyAnalysis(a) {
  if (!a) return true;
  return !(((a.kpis || []).length) || ((a.variancePl || []).length) ||
           ((a.revenueTrend || []).length) || ((a.segmentMix || []).length) ||
           ((a.cashFlow || []).length) || ((a.costCenters || []).length) ||
           ((a.agingAr || []).length));
}

// Persist the last analysis for the session so a page reload keeps the dashboard.
const _SS_KEY = "finalyzer:last";
function saveAnalysis(resp) {
  try { sessionStorage.setItem(_SS_KEY, JSON.stringify(resp)); } catch (e) { /* ignore */ }
}
function loadAnalysis() {
  try {
    const raw = sessionStorage.getItem(_SS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}
function clearAnalysis() {
  try { sessionStorage.removeItem(_SS_KEY); } catch (e) { /* ignore */ }
}

window.apiAnalyze = apiAnalyze;
window.apiChat = apiChat;
window.applyAnalysis = applyAnalysis;
window.isEmptyAnalysis = isEmptyAnalysis;
window.saveAnalysis = saveAnalysis;
window.loadAnalysis = loadAnalysis;
window.clearAnalysis = clearAnalysis;
