/* =============================================================
   FinAlyzer — Map an `analysis` object (from the API, camelCase)
   onto the seed-shaped datasets the components consume.
   When `analysis` is null, fall back to seed mock data.
   ============================================================= */
import {
  KPIS,
  REVENUE_TREND,
  CASH_FLOW,
  SEGMENT_MIX,
  AGING_AR,
  COST_CENTERS,
  VARIANCE_PL,
  ANOMALIES,
} from "./data.jsx";

/* Palette colors assigned by position to API datasets that lack colors. */
const SEGMENT_PALETTE = ["var(--chart-1)", "var(--chart-2)", "var(--chart-4)", "var(--chart-6)", "var(--chart-5)", "var(--chart-3)", "var(--chart-7)", "var(--chart-8)"];
const AGING_PALETTE = ["var(--chart-4)", "var(--chart-1)", "var(--chart-5)", "var(--chart-2)", "var(--color-danger)", "var(--chart-6)", "var(--chart-3)"];

const withColor = (rows, palette) =>
  (rows || []).map((r, i) => ({ ...r, color: r.color || palette[i % palette.length] }));

/**
 * @param {object|null} analysis — the API `analysis` object, or null.
 * @returns datasets shaped exactly like the seed globals.
 */
export function deriveDatasets(analysis) {
  if (!analysis) {
    return {
      kpis: KPIS,
      revenueTrend: REVENUE_TREND,
      cashFlow: CASH_FLOW,
      segmentMix: SEGMENT_MIX,
      agingAr: AGING_AR,
      costCenters: COST_CENTERS,
      variancePl: VARIANCE_PL,
      anomalies: ANOMALIES,
    };
  }
  return {
    kpis: analysis.kpis && analysis.kpis.length ? analysis.kpis : KPIS,
    revenueTrend: analysis.revenueTrend && analysis.revenueTrend.length ? analysis.revenueTrend : REVENUE_TREND,
    cashFlow: analysis.cashFlow && analysis.cashFlow.length ? analysis.cashFlow : CASH_FLOW,
    segmentMix: analysis.segmentMix && analysis.segmentMix.length ? withColor(analysis.segmentMix, SEGMENT_PALETTE) : SEGMENT_MIX,
    agingAr: analysis.agingAr && analysis.agingAr.length ? withColor(analysis.agingAr, AGING_PALETTE) : AGING_AR,
    costCenters: analysis.costCenters && analysis.costCenters.length ? analysis.costCenters : COST_CENTERS,
    variancePl: analysis.variancePl && analysis.variancePl.length ? analysis.variancePl : VARIANCE_PL,
    anomalies: analysis.anomalies && analysis.anomalies.length ? analysis.anomalies : ANOMALIES,
  };
}
