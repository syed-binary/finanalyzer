/* =============================================================
   FinAlyzer — Mock data (seed / initial state)
   Tenant: Crestline Consumer Finance (illustrative).
   ============================================================= */

export const ENTITY = {
  name: "Crestline Finance",
  subtitle: "Consolidated · 4 entities",
  fiscal: "FY 2026",
};

export const USER = {
  name: "Habib Mehta",
  role: "Chief Financial Officer",
  initials: "HM",
  region: "Mumbai · IST",
};

/* ---------- folder tree ---------- */
export const FOLDERS = [
  { id: "root", name: "All files", parent: null, pinned: true },
  { id: "fy26", name: "FY 2026", parent: "root", pinned: true },
  { id: "fy26-q1", name: "Q1 (Jan – Mar)", parent: "fy26", pinned: true },
  { id: "fy26-q1-pl", name: "P&L", parent: "fy26-q1" },
  { id: "fy26-q1-bs", name: "Balance sheet", parent: "fy26-q1" },
  { id: "fy26-q1-cf", name: "Cash flow", parent: "fy26-q1" },
  { id: "fy26-q1-ar", name: "AR / AP", parent: "fy26-q1" },
  { id: "fy26-q1-tb", name: "Trial balance", parent: "fy26-q1" },
  { id: "fy26-q2", name: "Q2 (Apr – Jun)", parent: "fy26" },
  { id: "fy26-q3", name: "Q3 (Jul – Sep)", parent: "fy26" },
  { id: "fy26-q4", name: "Q4 (Oct – Dec)", parent: "fy26" },
  { id: "fy25", name: "FY 2025", parent: "root" },
  { id: "fy25-q4", name: "Q4 (Oct – Dec)", parent: "fy25" },
  { id: "fy25-q3", name: "Q3", parent: "fy25" },
  { id: "fy25-q2", name: "Q2", parent: "fy25" },
  { id: "fy25-q1", name: "Q1", parent: "fy25" },
  { id: "fy24", name: "FY 2024", parent: "root" },
  { id: "budget", name: "Budget & forecast", parent: "root", pinned: true },
  { id: "budget-fy26", name: "FY26 budget", parent: "budget" },
  { id: "budget-rf", name: "Rolling forecasts", parent: "budget" },
  { id: "subs", name: "Subsidiaries", parent: "root" },
  { id: "subs-india", name: "Crestline India Pvt", parent: "subs" },
  { id: "subs-uae", name: "Crestline UAE FZE", parent: "subs" },
  { id: "subs-uk", name: "Crestline UK Ltd", parent: "subs" },
  { id: "subs-ke", name: "Crestline Kenya Ltd", parent: "subs" },
  { id: "audit", name: "Audit & compliance", parent: "root" },
  { id: "audit-ext", name: "External — KPMG", parent: "audit" },
  { id: "audit-int", name: "Internal audit", parent: "audit" },
  { id: "models", name: "Models & workings", parent: "root" },
  { id: "archive", name: "Archive", parent: "root" },
];

/* ---------- files ---------- */
const FILE = (id, name, folder, kind, size, mtime, owner, period, extra = {}) =>
  ({ id, name, folder, kind, size, mtime, owner, period, ...extra });

export const FILES = [
  FILE("f001", "P&L_consolidated_Q1_2026.xlsx", "fy26-q1-pl", "xlsx", "2.4 MB", "2026-04-08 09:14", "H. Mehta", "Q1 2026", { tag: "Consolidated", isNew: true }),
  FILE("f002", "P&L_India_Q1_2026.xlsx", "fy26-q1-pl", "xlsx", "1.8 MB", "2026-04-07 18:22", "R. Iyer", "Q1 2026", { tag: "India" }),
  FILE("f003", "P&L_UAE_Q1_2026.xlsx", "fy26-q1-pl", "xlsx", "1.2 MB", "2026-04-07 16:40", "F. Al-Mansoori", "Q1 2026", { tag: "UAE" }),
  FILE("f004", "P&L_UK_Q1_2026.xlsx", "fy26-q1-pl", "xlsx", "1.0 MB", "2026-04-07 15:11", "T. Harris", "Q1 2026", { tag: "UK" }),
  FILE("f005", "P&L_Kenya_Q1_2026.xlsx", "fy26-q1-pl", "xlsx", "0.8 MB", "2026-04-07 12:02", "W. Otieno", "Q1 2026", { tag: "Kenya" }),
  FILE("f006", "Segment_revenue_Q1_2026.xlsx", "fy26-q1-pl", "xlsx", "0.6 MB", "2026-04-09 11:50", "H. Mehta", "Q1 2026"),
  FILE("f010", "Balance_sheet_consolidated_Mar26.xlsx", "fy26-q1-bs", "xlsx", "1.9 MB", "2026-04-08 09:15", "H. Mehta", "Mar 2026", { isNew: true }),
  FILE("f011", "Loan_book_Mar26.xlsx", "fy26-q1-bs", "xlsx", "4.2 MB", "2026-04-06 17:34", "K. Banerjee", "Mar 2026"),
  FILE("f012", "NPA_provisioning_Mar26.xlsx", "fy26-q1-bs", "xlsx", "0.9 MB", "2026-04-06 17:35", "K. Banerjee", "Mar 2026", { flag: "warning" }),
  FILE("f013", "Fixed_assets_register_Mar26.xlsx", "fy26-q1-bs", "xlsx", "0.7 MB", "2026-04-05 14:22", "S. Patel", "Mar 2026"),
  FILE("f020", "Cash_flow_Q1_2026.xlsx", "fy26-q1-cf", "xlsx", "0.8 MB", "2026-04-08 10:01", "H. Mehta", "Q1 2026", { isNew: true }),
  FILE("f021", "Treasury_balances_31Mar26.xlsx", "fy26-q1-cf", "xlsx", "0.4 MB", "2026-04-01 08:30", "Treasury bot", "Mar 2026"),
  FILE("f022", "FX_positions_Q1_2026.xlsx", "fy26-q1-cf", "xlsx", "0.6 MB", "2026-04-02 11:11", "Treasury bot", "Q1 2026"),
  FILE("f030", "AR_aging_Mar26.xlsx", "fy26-q1-ar", "xlsx", "1.4 MB", "2026-04-01 06:00", "Email-in", "Mar 2026", { tag: "Auto-ingested" }),
  FILE("f031", "AP_aging_Mar26.xlsx", "fy26-q1-ar", "xlsx", "1.1 MB", "2026-04-01 06:00", "Email-in", "Mar 2026", { tag: "Auto-ingested" }),
  FILE("f032", "Collections_Q1_2026.xlsx", "fy26-q1-ar", "xlsx", "0.9 MB", "2026-04-04 14:50", "M. Devi", "Q1 2026"),
  FILE("f040", "Trial_balance_consolidated_Mar26.xlsx", "fy26-q1-tb", "xlsx", "2.1 MB", "2026-04-08 09:00", "H. Mehta", "Mar 2026"),
  FILE("f050", "Board_pack_Q1_2026_DRAFT.pdf", "fy26-q1", "pdf", "8.4 MB", "2026-04-10 22:18", "H. Mehta", "Q1 2026", { flag: "draft" }),
  FILE("f051", "Mgmt_commentary_Q1_2026.docx", "fy26-q1", "doc", "0.3 MB", "2026-04-10 19:02", "H. Mehta", "Q1 2026"),
  FILE("f060", "Sales_pipeline_Apr26.xlsx", "fy26-q2", "xlsx", "0.7 MB", "2026-05-12 08:31", "Sales ops", "Apr 2026", { isNew: true }),
  FILE("f061", "Disbursements_Apr26.xlsx", "fy26-q2", "xlsx", "1.2 MB", "2026-05-13 07:00", "Email-in", "Apr 2026", { isNew: true, tag: "Auto-ingested" }),
  FILE("f062", "Operating_KPIs_Apr26.xlsx", "fy26-q2", "xlsx", "0.5 MB", "2026-05-13 09:14", "H. Mehta", "Apr 2026", { isNew: true }),
  FILE("f070", "FY26_Budget_master_v3.xlsx", "budget-fy26", "xlsx", "3.8 MB", "2025-12-18 17:42", "H. Mehta", "FY 2026", { tag: "Locked" }),
  FILE("f071", "FY26_Budget_by_segment.xlsx", "budget-fy26", "xlsx", "1.6 MB", "2025-12-18 17:43", "H. Mehta", "FY 2026"),
  FILE("f072", "FY26_Reforecast_Q1.xlsx", "budget-rf", "xlsx", "2.2 MB", "2026-04-12 16:11", "H. Mehta", "FY 2026", { isNew: true }),
  FILE("f080", "India_full_TB_Mar26.xlsx", "subs-india", "xlsx", "3.1 MB", "2026-04-05 13:01", "R. Iyer", "Mar 2026"),
  FILE("f081", "UAE_full_TB_Mar26.xlsx", "subs-uae", "xlsx", "1.4 MB", "2026-04-05 14:18", "F. Al-Mansoori", "Mar 2026"),
  FILE("f082", "UK_full_TB_Mar26.xlsx", "subs-uk", "xlsx", "1.2 MB", "2026-04-05 12:50", "T. Harris", "Mar 2026"),
  FILE("f083", "Kenya_full_TB_Mar26.xlsx", "subs-ke", "xlsx", "0.8 MB", "2026-04-05 09:30", "W. Otieno", "Mar 2026"),
  FILE("f090", "KPMG_audit_request_list_FY25.pdf", "audit-ext", "pdf", "0.6 MB", "2026-02-14 11:00", "KPMG (email-in)", "FY 2025"),
  FILE("f091", "Internal_audit_Q1_findings.docx", "audit-int", "doc", "0.4 MB", "2026-04-09 14:18", "P. Nair", "Q1 2026"),
];

/* ---------- sources / connectors ---------- */
export const SOURCES = [
  { id: "local", name: "Local folder · ~/Crestline/Finance", icon: "folder", state: "syncing", files: 247, last: "2 min ago", color: "#A87E45" },
  { id: "od", name: "OneDrive · Finance Team", icon: "cloud", state: "live", files: 184, last: "14 min ago", color: "#2C5282" },
  { id: "sp", name: "SharePoint · Crestline / Audit", icon: "shield", state: "live", files: 62, last: "1 hr ago", color: "#1F4030" },
  { id: "mail", name: "Email-in · finance-drop@crestline", icon: "mail", state: "live", files: 43, last: "8 min ago", color: "#6B4D2C" },
];

/* ---------- KPIs (dashboard) ---------- */
export const KPIS = [
  { label: "Net interest income", val: "$48.2M", delta: "+6.8%", deltaSub: "vs Q4", positive: true, spark: [38, 40, 42, 41, 44, 46, 47, 48], full: "$48,231,400" },
  { label: "Operating profit", val: "$12.4M", delta: "+11.2%", deltaSub: "vs Q4", positive: true, spark: [8, 9, 10, 10, 11, 11, 12, 12.4], full: "$12,394,820" },
  { label: "Cost-to-income", val: "42.1%", delta: "−180 bps", deltaSub: "vs Q4", positive: true, spark: [46, 45, 45, 44, 44, 43, 43, 42.1], full: "42.1%" },
  { label: "Net NPA ratio", val: "1.84%", delta: "+22 bps", deltaSub: "vs Q4", positive: false, spark: [1.5, 1.55, 1.6, 1.62, 1.68, 1.74, 1.78, 1.84], full: "1.84%" },
  { label: "Cash & equivalents", val: "$84.6M", delta: "−$3.2M", deltaSub: "vs Q4", positive: false, spark: [88, 89, 87, 86, 87, 86, 85, 84.6], full: "$84,612,300" },
];

/* ---------- charts data ---------- */
export const REVENUE_TREND = [
  { p: "Q2 ’24", revenue: 38.2, opex: 22.1, profit: 7.8 },
  { p: "Q3 ’24", revenue: 39.6, opex: 22.4, profit: 8.4 },
  { p: "Q4 ’24", revenue: 41.1, opex: 22.9, profit: 9.1 },
  { p: "Q1 ’25", revenue: 42.8, opex: 23.4, profit: 9.6 },
  { p: "Q2 ’25", revenue: 43.9, opex: 23.8, profit: 10.0 },
  { p: "Q3 ’25", revenue: 45.2, opex: 24.1, profit: 10.7 },
  { p: "Q4 ’25", revenue: 46.4, opex: 24.6, profit: 11.1 },
  { p: "Q1 ’26", revenue: 48.2, opex: 25.0, profit: 12.4 },
];

export const CASH_FLOW = [
  { m: "Oct", op: 8.2, inv: -2.4, fin: -3.1, end: 88.4 },
  { m: "Nov", op: 7.9, inv: -1.8, fin: -2.7, end: 91.8 },
  { m: "Dec", op: 9.1, inv: -3.2, fin: -2.9, end: 92.8 },
  { m: "Jan", op: 6.8, inv: -2.1, fin: -3.4, end: 94.1 },
  { m: "Feb", op: 7.2, inv: -2.6, fin: -2.8, end: 89.7 },
  { m: "Mar", op: 8.9, inv: -4.4, fin: -3.6, end: 84.6 },
];

export const SEGMENT_MIX = [
  { name: "Personal loans", val: 22.4, color: "var(--chart-1)" },
  { name: "Auto finance", val: 12.8, color: "var(--chart-2)" },
  { name: "SME working capital", val: 7.9, color: "var(--chart-4)" },
  { name: "Credit cards", val: 3.6, color: "var(--chart-6)" },
  { name: "Insurance dist.", val: 1.5, color: "var(--chart-5)" },
];

export const VARIANCE_PL = [
  { name: "Revenue", actual: 48.23, budget: 46.40, py: 42.80, level: 0, kind: "header" },
  { name: "Interest income", actual: 43.12, budget: 41.80, py: 38.20, level: 1 },
  { name: "Fee & commission", actual: 4.18, budget: 3.90, py: 3.62, level: 1 },
  { name: "Other operating income", actual: 0.93, budget: 0.70, py: 0.98, level: 1, neg: true },
  { name: "Operating expenses", actual: 20.31, budget: 19.40, py: 18.10, level: 0, kind: "header", neg: true },
  { name: "Personnel", actual: 10.84, budget: 10.20, py: 9.40, level: 1, neg: true },
  { name: "Technology & ops", actual: 4.92, budget: 4.70, py: 4.30, level: 1, neg: true },
  { name: "Premises", actual: 1.86, budget: 1.90, py: 1.80, level: 1 },
  { name: "Marketing", actual: 1.20, budget: 1.40, py: 1.30, level: 1 },
  { name: "Other G&A", actual: 1.49, budget: 1.20, py: 1.30, level: 1, neg: true },
  { name: "Provisions / impairments", actual: 4.69, budget: 3.80, py: 3.40, level: 0, kind: "header", neg: true },
  { name: "Stage 3 provisions", actual: 3.82, budget: 3.10, py: 2.80, level: 1, neg: true },
  { name: "Stage 1 & 2", actual: 0.87, budget: 0.70, py: 0.60, level: 1, neg: true },
  { name: "Profit before tax", actual: 12.39, budget: 11.14, py: 9.62, level: 0, kind: "total" },
];

export const AGING_AR = [
  { bucket: "0–30 d", val: 38.2, color: "var(--chart-4)" },
  { bucket: "31–60 d", val: 18.1, color: "var(--chart-1)" },
  { bucket: "61–90 d", val: 8.6, color: "var(--chart-5)" },
  { bucket: "> 90 d", val: 4.4, color: "var(--chart-2)" },
  { bucket: "Doubtful", val: 1.9, color: "var(--color-danger)" },
];

export const COST_CENTERS = [
  { name: "Origination & sales", val: 8.42, share: 27, delta: "+4.1%", positive: false },
  { name: "Risk & underwriting", val: 3.18, share: 10, delta: "+2.0%", positive: false },
  { name: "Servicing & ops", val: 4.10, share: 13, delta: "−1.2%", positive: true },
  { name: "Technology", val: 4.92, share: 16, delta: "+8.4%", positive: false },
  { name: "Treasury & finance", val: 1.94, share: 6, delta: "+0.5%", positive: false },
  { name: "Legal & compliance", val: 1.56, share: 5, delta: "+1.8%", positive: false },
  { name: "G&A", val: 2.18, share: 7, delta: "+0.2%", positive: false },
  { name: "Other", val: 5.01, share: 16, delta: "−0.7%", positive: true },
];

export const ANOMALIES = [
  { sev: "warning", title: "Tech & ops cost run-rate above plan", detail: "Q1 tech spend $4.92M vs $4.70M budget. Driven by AWS overage in India region and a one-time DR drill.", refs: ["P&L_consolidated_Q1_2026", "P&L_India_Q1_2026"] },
  { sev: "danger", title: "Net NPA ratio breached internal threshold", detail: "Stage-3 provisions rose 23% QoQ. Concentration in unsecured personal loans, vintage 2024-H2.", refs: ["NPA_provisioning_Mar26", "Loan_book_Mar26"] },
  { sev: "info", title: "Fee income beat budget by 7.2%", detail: "Distribution fees from insurance partner picked up vs. plan; sustainable per pipeline.", refs: ["Segment_revenue_Q1_2026"] },
];

/* ---------- analyses catalogue ---------- */
export const ANALYSES = [
  { id: "pl", name: "P&L / Income statement", desc: "Consolidated and by entity. Auto-mapped from trial balances; supports re-class & adjustments.", lastRun: "8 Apr · 09:14", icon: "trending-up", source: "12 files · 4 entities" },
  { id: "cf", name: "Cash flow", desc: "Direct & indirect; operating, investing, financing. Reconciles to closing cash automatically.", lastRun: "8 Apr · 10:01", icon: "wallet", source: "8 files" },
  { id: "bs", name: "Balance sheet", desc: "Position view with comparatives and FX-adjusted MoM movement.", lastRun: "8 Apr · 09:15", icon: "scale", source: "10 files" },
  { id: "var", name: "Budget vs Actual", desc: "Variance heat-map down to GL account. Drill into drivers, flag commentary required.", lastRun: "12 Apr · 16:11", icon: "bar-chart", source: "Budget + Q1 actuals" },
  { id: "rev", name: "Revenue & growth", desc: "Segment, vintage cohort, ARPU trends, take-rates by product.", lastRun: "9 Apr · 11:50", icon: "trending-up", source: "Segment data + GL" },
  { id: "ar", name: "AR / AP aging", desc: "Aging buckets, DSO/DPO, collector productivity, recovery probability scoring.", lastRun: "1 Apr · 06:00", icon: "clock", source: "Auto-ingested daily" },
  { id: "cost", name: "Cost centre breakdown", desc: "Functional and natural P&L. Allocations, run-rates, headcount-adjusted unit cost.", lastRun: "8 Apr · 09:14", icon: "pie-chart", source: "P&L + HRIS" },
  { id: "fc", name: "Forecast & scenarios", desc: "Rolling 12-month forecast with what-if drivers. Bull / base / bear scenarios.", lastRun: "12 Apr · 16:11", icon: "line-chart", source: "Reforecast + actuals" },
  { id: "cons", name: "Multi-entity consolidation", desc: "Eliminations, FX translation (CTA), minority interest. Intercompany reconciliation.", lastRun: "8 Apr · 09:00", icon: "globe", source: "4 entity TBs" },
  { id: "sales", name: "Sales & disbursements", desc: "New-to-bank, repeat, channel mix, approval funnel, branch productivity.", lastRun: "13 Apr · 07:00", icon: "users", source: "Sales pipeline + GL" },
  { id: "loan", name: "Loan book quality", desc: "Vintage curves, roll-rates, NPA migration, ECL coverage.", lastRun: "6 Apr · 17:35", icon: "shield", source: "Loan book + provisions" },
  { id: "treas", name: "Treasury & FX", desc: "Cash positions by bank, FX exposure, hedge coverage, intercompany funding.", lastRun: "2 Apr · 11:11", icon: "globe", source: "Treasury balances" },
];

/* ---------- datasets ---------- */
export const DATASETS = [
  { id: "ds1", name: "Q1 2026 close — consolidated", desc: "4 entities · P&L + BS + CF + provisions", files: 14, period: "Q1 2026", owner: "H. Mehta", lastRun: "8 Apr · 09:14", isLive: true },
  { id: "ds2", name: "Board pack — April 2026", desc: "Q1 + commentary + comparable peers", files: 22, period: "Q1 2026", owner: "H. Mehta", lastRun: "10 Apr · 22:18" },
  { id: "ds3", name: "Budget vs Actual — FY26", desc: "Budget master + monthly actuals", files: 9, period: "FY 2026", owner: "H. Mehta", lastRun: "12 Apr · 16:11", isLive: true },
  { id: "ds4", name: "KPMG audit FY25", desc: "Audit request list + supporting workings", files: 31, period: "FY 2025", owner: "P. Nair", lastRun: "9 Apr · 14:18" },
  { id: "ds5", name: "India deep-dive", desc: "India entity, last 8 quarters, full TB", files: 18, period: "Q2 ’24 – Q1 ’26", owner: "R. Iyer", lastRun: "5 Apr · 13:01" },
];

/* ---------- starter AI thread ---------- */
export const AI_OPENERS = [
  {
    role: "ai",
    body: (
      <>
        <p>Q1 close is loaded — 14 files across 4 entities. Three things stood out:</p>
        <ol style={{ paddingLeft: 18, margin: "8px 0", fontSize: 12, lineHeight: 1.6, color: "var(--color-fg-muted)" }}>
          <li>Operating profit beat plan by <b style={{ color: "var(--color-fg)" }}>+11.2%</b>, driven by fee income.</li>
          <li>Net NPA crept up <b style={{ color: "var(--color-fg)" }}>22 bps</b> to 1.84% — concentration in 2024-H2 unsecured.</li>
          <li>Tech & ops opex ran <b style={{ color: "var(--color-fg)" }}>$220k</b> over plan — AWS overage in India.</li>
        </ol>
      </>
    ),
    followup: ["Why did NPA move?", "Show me cost drivers", "Draft board commentary"],
  },
];
