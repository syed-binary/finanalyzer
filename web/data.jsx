/* =============================================================
   FinAlyzer — Mock data
   Tenant: Beltone Holding — diversified financial group (Cairo).
   10 subsidiaries across 3 verticals: NBFIs, Financial Services,
   Technology & Data. Reporting currency EGP (E£).
   ============================================================= */

const ENTITY = {
  name: "Beltone Holding",
  subtitle: "Consolidated · 10 subsidiaries",
  fiscal: "FY 2026",
};

const USER = {
  name: "Shahir Nashid",
  role: "Group Chief Financial Officer",
  initials: "SN",
  region: "Cairo · EET",
};

/* ---------- subsidiaries (group structure) ---------- */
const SUBSIDIARIES = [
  // NBFIs
  { id: "lease", name: "Beltone Leasing & Factoring", vertical: "nbfi", rev: 7.4,  pbt: 1.9, head: "H. Fawzy" },
  { id: "cash",  name: "Cash (Microfinance)",          vertical: "nbfi", rev: 4.1,  pbt: 0.8, head: "M. Saleh" },
  { id: "bvc",   name: "Beltone Venture Capital",       vertical: "nbfi", rev: 1.2,  pbt: 0.3, head: "N. Adel" },
  { id: "cons",  name: "Beltone Consumer Finance",      vertical: "nbfi", rev: 5.6,  pbt: 1.1, head: "R. Iyer" },
  { id: "sme",   name: "Beltone SME",                   vertical: "nbfi", rev: 3.3,  pbt: 0.6, head: "D. Mostafa" },
  // Financial services
  { id: "am",    name: "Beltone Asset Management",      vertical: "fs",   rev: 9.8,  pbt: 3.4, head: "S. Tawfik" },
  { id: "broke", name: "Beltone Securities Brokerage",  vertical: "fs",   rev: 14.6, pbt: 4.2, head: "A. Nabil" },
  { id: "ib",    name: "Beltone Investment Banking",    vertical: "fs",   rev: 6.2,  pbt: 2.1, head: "K. Hassan" },
  // Technology & data
  { id: "robin", name: "Robin (Data Science)",          vertical: "tech", rev: 1.6,  pbt: 0.4, head: "L. Sami" },
  { id: "afit",  name: "Arab Finance IT",               vertical: "tech", rev: 0.9,  pbt: 0.2, head: "O. Zaki" },
];

const VERTICALS = [
  { id: "nbfi", label: "Non-Banking Financial", short: "NBFIs",            accent: "forest" },
  { id: "fs",   label: "Financial Services",    short: "Financial Svcs",   accent: "cognac" },
  { id: "tech", label: "Technology & Data",     short: "Technology",       accent: "stone" },
];

/* ---------- folder tree ---------- */
const FOLDERS = [
  { id: "root",       name: "All files",            parent: null,  pinned: true },
  { id: "fy26",       name: "FY 2026",              parent: "root", pinned: true, accent: "forest" },
  { id: "fy26-q1",    name: "Q1 · Jan – Mar",       parent: "fy26", pinned: true },
  { id: "fy26-q2",    name: "Q2 · Apr – Jun",       parent: "fy26" },
  { id: "fy26-q3",    name: "Q3 · Jul – Sep",       parent: "fy26" },
  { id: "fy26-q4",    name: "Q4 · Oct – Dec",       parent: "fy26" },
  { id: "fy25",       name: "FY 2025",              parent: "root", accent: "stone" },
  { id: "fy24",       name: "FY 2024",              parent: "root", accent: "stone" },
  { id: "budget",     name: "Budget & forecast",    parent: "root", pinned: true, accent: "cognac" },
  { id: "subs",       name: "Subsidiaries",         parent: "root", accent: "forest" },
  { id: "v-nbfi",     name: "Non-Banking Financial",parent: "subs" },
  { id: "v-fs",       name: "Financial Services",   parent: "subs" },
  { id: "v-tech",     name: "Technology & Data",    parent: "subs" },
  { id: "audit",      name: "Audit & compliance",   parent: "root", accent: "cognac" },
];

/* ---------- files ---------- */
const FILE = (id, name, folder, kind, size, mtime, owner, period, extra={}) =>
  ({ id, name, folder, kind, size, mtime, owner, period, ...extra });

const FILES = [
  // FY26 Q1 — group statements
  FILE("f001", "Group_P&L_consolidated_Q1_2026.xlsx",   "fy26-q1", "xlsx", "2.4 MB", "2026-04-08 09:14", "Y. Khalil",   "Q1 2026", { tag: "Consolidated", isNew: true }),
  FILE("f002", "P&L_Brokerage_Q1_2026.xlsx",            "fy26-q1", "xlsx", "1.8 MB", "2026-04-07 18:22", "A. Nabil",    "Q1 2026", { tag: "Brokerage" }),
  FILE("f003", "P&L_AssetMgmt_Q1_2026.xlsx",            "fy26-q1", "xlsx", "1.2 MB", "2026-04-07 16:40", "S. Tawfik",   "Q1 2026", { tag: "Asset Mgmt" }),
  FILE("f004", "P&L_InvestmentBanking_Q1_2026.xlsx",    "fy26-q1", "xlsx", "1.0 MB", "2026-04-07 15:11", "K. Hassan",   "Q1 2026", { tag: "IB" }),
  FILE("f005", "P&L_Leasing_Factoring_Q1_2026.xlsx",    "fy26-q1", "xlsx", "0.9 MB", "2026-04-07 12:02", "H. Fawzy",    "Q1 2026", { tag: "Leasing" }),
  FILE("f006", "Revenue_by_vertical_Q1_2026.xlsx",      "fy26-q1", "xlsx", "0.6 MB", "2026-04-09 11:50", "Y. Khalil",   "Q1 2026"),
  // FY26 Q1 — BS / lending
  FILE("f010", "Group_balance_sheet_Mar26.xlsx",        "fy26-q1", "xlsx", "1.9 MB", "2026-04-08 09:15", "Y. Khalil",   "Mar 2026", { isNew: true }),
  FILE("f011", "Lending_book_Leasing_Cash_Mar26.xlsx",  "fy26-q1", "xlsx", "4.2 MB", "2026-04-06 17:34", "H. Fawzy",    "Mar 2026"),
  FILE("f012", "ECL_provisioning_Mar26.xlsx",           "fy26-q1", "xlsx", "0.9 MB", "2026-04-06 17:35", "M. Saleh",    "Mar 2026", { flag: "warning" }),
  FILE("f013", "AUM_NAV_AssetMgmt_Mar26.xlsx",          "fy26-q1", "xlsx", "1.1 MB", "2026-04-06 16:10", "S. Tawfik",   "Mar 2026"),
  // CF / treasury
  FILE("f020", "Group_cash_flow_Q1_2026.xlsx",          "fy26-q1", "xlsx", "0.8 MB", "2026-04-08 10:01", "Y. Khalil",   "Q1 2026", { isNew: true }),
  FILE("f021", "Treasury_balances_31Mar26.xlsx",        "fy26-q1", "xlsx", "0.4 MB", "2026-04-01 08:30", "Treasury bot","Mar 2026"),
  FILE("f022", "FX_positions_Q1_2026.xlsx",             "fy26-q1", "xlsx", "0.6 MB", "2026-04-02 11:11", "Treasury bot","Q1 2026"),
  // Brokerage / markets
  FILE("f030", "Brokerage_commissions_Mar26.xlsx",      "fy26-q1", "xlsx", "1.4 MB", "2026-04-01 06:00", "Email-in",    "Mar 2026", { tag: "Auto-ingested" }),
  FILE("f031", "AP_aging_Mar26.xlsx",                   "fy26-q1", "xlsx", "1.1 MB", "2026-04-01 06:00", "Email-in",    "Mar 2026", { tag: "Auto-ingested" }),
  FILE("f032", "Receivables_Q1_2026.xlsx",              "fy26-q1", "xlsx", "0.9 MB", "2026-04-04 14:50", "M. Devi",     "Q1 2026"),
  // TB
  FILE("f040", "Group_trial_balance_Mar26.xlsx",        "fy26-q1", "xlsx", "2.1 MB", "2026-04-08 09:00", "Y. Khalil",   "Mar 2026"),
  // Q1 board
  FILE("f050", "Board_pack_Q1_2026_DRAFT.pdf",          "fy26-q1", "pdf",  "8.4 MB", "2026-04-10 22:18", "Y. Khalil",   "Q1 2026", { flag: "draft" }),
  FILE("f051", "Mgmt_commentary_Q1_2026.docx",          "fy26-q1", "doc",  "0.3 MB", "2026-04-10 19:02", "Y. Khalil",   "Q1 2026"),
  // Q2
  FILE("f060", "IB_mandate_pipeline_Apr26.xlsx",        "fy26-q2", "xlsx", "0.7 MB", "2026-05-12 08:31", "K. Hassan",   "Apr 2026", { isNew: true }),
  FILE("f061", "Disbursements_NBFI_Apr26.xlsx",         "fy26-q2", "xlsx", "1.2 MB", "2026-05-13 07:00", "Email-in",    "Apr 2026", { isNew: true, tag: "Auto-ingested" }),
  FILE("f062", "Group_operating_KPIs_Apr26.xlsx",       "fy26-q2", "xlsx", "0.5 MB", "2026-05-13 09:14", "Y. Khalil",   "Apr 2026", { isNew: true }),

  // Budget
  FILE("f070", "FY26_Group_budget_master_v3.xlsx",      "budget", "xlsx", "3.8 MB", "2025-12-18 17:42", "Y. Khalil",   "FY 2026", { tag: "Locked" }),
  FILE("f071", "FY26_Budget_by_vertical.xlsx",          "budget", "xlsx", "1.6 MB", "2025-12-18 17:43", "Y. Khalil",   "FY 2026"),
  FILE("f072", "FY26_Reforecast_Q1.xlsx",               "budget", "xlsx", "2.2 MB", "2026-04-12 16:11", "Y. Khalil",   "FY 2026", { isNew: true }),

  // Subsidiaries — by vertical
  FILE("f080", "Leasing_Factoring_full_TB_Mar26.xlsx",  "v-nbfi", "xlsx", "3.1 MB", "2026-04-05 13:01", "H. Fawzy",    "Mar 2026"),
  FILE("f081", "Cash_Microfinance_full_TB_Mar26.xlsx",  "v-nbfi", "xlsx", "1.4 MB", "2026-04-05 14:18", "M. Saleh",    "Mar 2026"),
  FILE("f082", "Consumer_Finance_full_TB_Mar26.xlsx",   "v-nbfi", "xlsx", "1.6 MB", "2026-04-05 12:50", "R. Iyer",     "Mar 2026"),
  FILE("f083", "Beltone_SME_full_TB_Mar26.xlsx",        "v-nbfi", "xlsx", "1.0 MB", "2026-04-05 11:20", "D. Mostafa",  "Mar 2026"),
  FILE("f084", "Venture_Capital_fund_NAVs_Mar26.xlsx",  "v-nbfi", "xlsx", "0.7 MB", "2026-04-05 10:05", "N. Adel",     "Mar 2026"),
  FILE("f085", "Asset_Management_full_TB_Mar26.xlsx",   "v-fs",   "xlsx", "2.2 MB", "2026-04-05 14:40", "S. Tawfik",   "Mar 2026"),
  FILE("f086", "Securities_Brokerage_full_TB_Mar26.xlsx","v-fs",  "xlsx", "2.8 MB", "2026-04-05 15:02", "A. Nabil",    "Mar 2026"),
  FILE("f087", "Investment_Banking_full_TB_Mar26.xlsx", "v-fs",   "xlsx", "1.3 MB", "2026-04-05 13:30", "K. Hassan",   "Mar 2026"),
  FILE("f088", "Robin_full_TB_Mar26.xlsx",              "v-tech", "xlsx", "0.9 MB", "2026-04-05 09:50", "L. Sami",     "Mar 2026"),
  FILE("f089", "Arab_Finance_IT_full_TB_Mar26.xlsx",    "v-tech", "xlsx", "0.6 MB", "2026-04-05 09:20", "O. Zaki",     "Mar 2026"),
  // Audit
  FILE("f090", "EY_audit_request_list_FY25.pdf",        "audit",  "pdf",  "0.6 MB", "2026-02-14 11:00", "EY (email-in)", "FY 2025"),
  FILE("f091", "Internal_audit_Q1_findings.docx",       "audit",  "doc",  "0.4 MB", "2026-04-09 14:18", "P. Nair",     "Q1 2026"),
];

/* ---------- sources / connectors ---------- */
const SOURCES = [
  { id: "local",  name: "Local folder · ~/Beltone/Finance",  icon: "folder", state: "syncing", files: 247, last: "2 min ago",  color: "#A87E45" },
  { id: "od",     name: "OneDrive · Group Finance",           icon: "cloud",  state: "live",    files: 184, last: "14 min ago", color: "#2C5282" },
  { id: "sp",     name: "SharePoint · Beltone / Audit",       icon: "shield", state: "live",    files: 62,  last: "1 hr ago",   color: "#1F4030" },
  { id: "mail",   name: "Email-in · finance-drop@beltone",    icon: "mail",   state: "live",    files: 43,  last: "8 min ago",  color: "#6B4D2C" },
];

/* ---------- KPIs (dashboard) — group level ---------- */
const KPIS = [
  { label: "Total revenue",       val: "E£48.2M",  delta: "+12.6%", deltaSub: "vs Q4", positive: true,
    spark: [38,40,42,41,44,46,47,48], full: "E£48,231,400" },
  { label: "Profit before tax",   val: "E£12.4M",  delta: "+11.2%", deltaSub: "vs Q4", positive: true,
    spark: [8,9,10,10,11,11,12,12.4], full: "E£12,394,820" },
  { label: "Cost-to-income",      val: "42.1%",    delta: "−180 bps", deltaSub: "vs Q4", positive: true,
    spark: [46,45,45,44,44,43,43,42.1], full: "42.1%" },
  { label: "Assets under mgmt",   val: "E£38.6B",  delta: "+6.4%", deltaSub: "vs Q4", positive: true,
    spark: [33,34,35,36,36.5,37.2,38,38.6], full: "E£38,610,000,000" },
  { label: "Group liquidity",     val: "E£84.6M",  delta: "−E£3.2M", deltaSub: "vs Q4", positive: false,
    spark: [88,89,87,86,87,86,85,84.6], full: "E£84,612,300" },
];

/* ---------- charts data ---------- */
const REVENUE_TREND = [
  { p: "Q2 ’24", revenue: 38.2, opex: 22.1, profit: 7.8 },
  { p: "Q3 ’24", revenue: 39.6, opex: 22.4, profit: 8.4 },
  { p: "Q4 ’24", revenue: 41.1, opex: 22.9, profit: 9.1 },
  { p: "Q1 ’25", revenue: 42.8, opex: 23.4, profit: 9.6 },
  { p: "Q2 ’25", revenue: 43.9, opex: 23.8, profit: 10.0 },
  { p: "Q3 ’25", revenue: 45.2, opex: 24.1, profit: 10.7 },
  { p: "Q4 ’25", revenue: 46.4, opex: 24.6, profit: 11.1 },
  { p: "Q1 ’26", revenue: 48.2, opex: 25.0, profit: 12.4 },
];

const CASH_FLOW = [
  { m: "Oct", op:  8.2, inv: -2.4, fin: -3.1, end: 88.4 },
  { m: "Nov", op:  7.9, inv: -1.8, fin: -2.7, end: 91.8 },
  { m: "Dec", op:  9.1, inv: -3.2, fin: -2.9, end: 92.8 },
  { m: "Jan", op:  6.8, inv: -2.1, fin: -3.4, end: 94.1 },
  { m: "Feb", op:  7.2, inv: -2.6, fin: -2.8, end: 89.7 },
  { m: "Mar", op:  8.9, inv: -4.4, fin: -3.6, end: 84.6 },
];

/* revenue by vertical (group mix) */
const SEGMENT_MIX = [
  { name: "Securities brokerage", val: 14.6, color: "var(--chart-1)" },
  { name: "Asset management",     val:  9.8, color: "var(--chart-2)" },
  { name: "Leasing & factoring",  val:  7.4, color: "var(--chart-4)" },
  { name: "Investment banking",   val:  6.2, color: "var(--chart-6)" },
  { name: "Consumer / SME / Micro",val: 8.5, color: "var(--chart-5)" },
  { name: "Technology & data",    val:  1.7, color: "var(--chart-8)" },
];

const VARIANCE_PL = [
  { name: "Revenue",                 actual:  48.23, budget:  46.40, py:  42.80, level: 0, kind: "header" },
  { name: "Fee & commission income", actual:  30.42, budget:  28.90, py:  26.10, level: 1 },
  { name: "Net financing income",    actual:  13.18, budget:  13.10, py:  12.20, level: 1 },
  { name: "Other operating income",  actual:   4.63, budget:   4.40, py:   4.50, level: 1 },
  { name: "Operating expenses",      actual:  20.31, budget:  19.40, py:  18.10, level: 0, kind: "header", neg: true },
  { name: "Personnel",               actual:  10.84, budget:  10.20, py:   9.40, level: 1, neg: true },
  { name: "Technology & ops",        actual:   4.92, budget:   4.70, py:   4.30, level: 1, neg: true },
  { name: "Premises",                actual:   1.86, budget:   1.90, py:   1.80, level: 1 },
  { name: "Marketing",               actual:   1.20, budget:   1.40, py:   1.30, level: 1 },
  { name: "Other G&A",               actual:   1.49, budget:   1.20, py:   1.30, level: 1, neg: true },
  { name: "Provisions / impairments",actual:   4.69, budget:   3.80, py:   3.40, level: 0, kind: "header", neg: true },
  { name: "ECL — Stage 3",           actual:   3.82, budget:   3.10, py:   2.80, level: 1, neg: true },
  { name: "ECL — Stage 1 & 2",       actual:   0.87, budget:   0.70, py:   0.60, level: 1, neg: true },
  { name: "Profit before tax",       actual:  12.39, budget:  11.14, py:   9.62, level: 0, kind: "total" },
];

const AGING_AR = [
  { bucket: "0–30 d",  val: 38.2, color: "var(--chart-4)" },
  { bucket: "31–60 d", val: 18.1, color: "var(--chart-1)" },
  { bucket: "61–90 d", val:  8.6, color: "var(--chart-5)" },
  { bucket: "> 90 d",  val:  4.4, color: "var(--chart-2)" },
  { bucket: "Doubtful",val:  1.9, color: "var(--color-danger)" },
];

const COST_CENTERS = [
  { name: "Brokerage & markets",   val: 6.42, share: 21, delta: "+3.1%", positive: false },
  { name: "Asset mgmt & funds",    val: 3.18, share: 10, delta: "+1.0%", positive: false },
  { name: "NBFI origination",      val: 4.10, share: 13, delta: "+2.2%", positive: false },
  { name: "Technology (Robin/AFIT)",val: 4.92, share: 16, delta: "+8.4%", positive: false },
  { name: "Treasury & finance",    val: 1.94, share:  6, delta: "+0.5%", positive: false },
  { name: "Legal & compliance",    val: 1.56, share:  5, delta: "+1.8%", positive: false },
  { name: "Group G&A",             val: 2.18, share:  7, delta: "+0.2%", positive: false },
  { name: "Other",                 val: 6.31, share: 22, delta: "−0.7%", positive: true },
];

const ANOMALIES = [
  { sev: "warning", title: "Technology run-rate above plan",
    detail: "Q1 tech spend E£4.92M vs E£4.70M budget across Robin and Arab Finance IT — cloud overage plus a one-time platform migration.",
    refs: ["Group_P&L_consolidated_Q1_2026", "Robin_full_TB_Mar26"] },
  { sev: "danger",  title: "Microfinance ECL above internal threshold",
    detail: "Stage-3 provisions at Cash (Microfinance) rose 23% QoQ — concentration in Upper Egypt unsecured vintage 2024-H2.",
    refs: ["ECL_provisioning_Mar26", "Lending_book_Leasing_Cash_Mar26"] },
  { sev: "info",    title: "Brokerage commissions beat budget by 7.2%",
    detail: "Higher regional trading volumes lifted Beltone Securities Brokerage above plan; sustainable per pipeline.",
    refs: ["Brokerage_commissions_Mar26"] },
];

/* ---------- analyses catalogue ---------- */
/* cat: statements | performance | risk | planning
   status: current | stale | attention */
const ANALYSES = [
  { id: "pl",   cat: "statements", name: "Group P&L / Income statement", icon: "trending-up",
    desc: "Consolidated and by subsidiary, auto-mapped from trial balances.",
    dataset: "Q1 2026 close", lastRun: "8 Apr · 09:14", status: "current",
    headline: "E£12.4M", hLabel: "PBT", hDelta: "+11.2%", hPos: true, spark: [8,9,10,10,11,11,12,12.4] },
  { id: "cf",   cat: "statements", name: "Cash flow", icon: "wallet",
    desc: "Direct & indirect; reconciles to closing group cash automatically.",
    dataset: "Q1 2026 close", lastRun: "8 Apr · 10:01", status: "current",
    headline: "E£84.6M", hLabel: "Closing cash", hDelta: "−E£3.2M", hPos: false, spark: [88,89,87,86,87,86,85,84.6] },
  { id: "bs",   cat: "statements", name: "Balance sheet", icon: "scale",
    desc: "Group position with comparatives and FX-adjusted movement.",
    dataset: "Q1 2026 close", lastRun: "8 Apr · 09:15", status: "current",
    headline: "E£1.84B", hLabel: "Total assets", hDelta: "+4.1%", hPos: true, spark: [1.62,1.66,1.7,1.73,1.76,1.79,1.81,1.84] },
  { id: "cons", cat: "statements", name: "Group consolidation", icon: "globe",
    desc: "Eliminations, minority interest, intercompany across 10 subsidiaries.",
    dataset: "10 subsidiary TBs", lastRun: "8 Apr · 09:00", status: "current",
    headline: "E£8.4M", hLabel: "Eliminated", hDelta: "10 entities", hPos: true, spark: [6,6.5,7,7.2,7.8,8,8.2,8.4] },

  { id: "rev",  cat: "performance", name: "Revenue by vertical", icon: "trending-up",
    desc: "NBFI, financial services and technology revenue, cohort and take-rate trends.",
    dataset: "Revenue by vertical + GL", lastRun: "9 Apr · 11:50", status: "current",
    headline: "E£48.2M", hLabel: "Revenue", hDelta: "+12.6%", hPos: true, spark: [38,40,42,43,44,46,47,48.2] },
  { id: "cost", cat: "performance", name: "Cost-centre breakdown", icon: "pie-chart",
    desc: "Functional & natural P&L, allocations and run-rates by subsidiary.",
    dataset: "P&L + HRIS", lastRun: "8 Apr · 09:14", status: "current",
    headline: "42.1%", hLabel: "Cost-to-income", hDelta: "−180 bps", hPos: true, spark: [46,45,45,44,44,43,43,42.1] },
  { id: "aum",  cat: "performance", name: "AUM & fund flows", icon: "trending-up",
    desc: "Assets under management, net flows, NAV and fee yield (Asset Mgmt + BVC).",
    dataset: "AUM / NAV files", lastRun: "6 Apr · 16:10", status: "current",
    headline: "E£38.6B", hLabel: "AUM", hDelta: "+6.4%", hPos: true, spark: [33,34,35,36,36.5,37.2,38,38.6] },

  { id: "loan", cat: "risk", name: "Lending book quality", icon: "shield",
    desc: "Vintage curves, roll-rates, NPA migration, ECL coverage (Leasing, Cash, Consumer).",
    dataset: "Lending book + provisions", lastRun: "6 Apr · 17:35", status: "attention",
    headline: "1.84%", hLabel: "Net NPA", hDelta: "+22 bps", hPos: false, spark: [1.5,1.55,1.6,1.62,1.68,1.74,1.78,1.84] },
  { id: "ar",   cat: "risk", name: "Receivables & aging", icon: "clock",
    desc: "Aging buckets, DSO/DPO, recovery probability scoring.",
    dataset: "Auto-ingested daily", lastRun: "1 Apr · 06:00", status: "current",
    headline: "38 days", hLabel: "DSO", hDelta: "+2 days", hPos: false, spark: [34,35,35,36,36,37,37,38] },
  { id: "treas",cat: "risk", name: "Treasury & FX", icon: "globe",
    desc: "Cash by bank, FX exposure, hedge coverage, intercompany funding.",
    dataset: "Treasury balances", lastRun: "2 Apr · 11:11", status: "stale",
    headline: "84%", hLabel: "Hedge cover", hDelta: "−6 pts", hPos: false, spark: [92,91,90,89,88,86,85,84] },

  { id: "var",  cat: "planning", name: "Budget vs Actual", icon: "bar-chart",
    desc: "Variance heat-map to GL account; commentary workflow by subsidiary.",
    dataset: "Budget + Q1 actuals", lastRun: "12 Apr · 16:11", status: "attention",
    headline: "+E£1.25M", hLabel: "PBT variance", hDelta: "5 flagged", hPos: true, spark: [0,0.2,0.4,0.6,0.8,1.0,1.1,1.25] },
  { id: "fc",   cat: "planning", name: "Forecast & scenarios", icon: "line-chart",
    desc: "Rolling 12-month group forecast with what-if drivers per vertical.",
    dataset: "Reforecast + actuals", lastRun: "12 Apr · 16:11", status: "current",
    headline: "E£52.1M", hLabel: "Q2 rev (base)", hDelta: "+8.1%", hPos: true, spark: [46,47,48,49,50,51,51.5,52.1] },
];

const ANALYSIS_CATS = [
  { id: "statements",  label: "Financial statements" },
  { id: "performance", label: "Performance" },
  { id: "risk",        label: "Risk & quality" },
  { id: "planning",    label: "Planning & forecast" },
];

/* ---------- datasets ---------- */
const DATASETS = [
  { id: "ds1", name: "Q1 2026 close — group", desc: "10 subsidiaries · P&L + BS + CF + ECL",
    period: "Q1 2026", owner: "Y. Khalil", lastRun: "8 Apr · 09:14", isLive: true,
    fileIds: ["f001","f002","f003","f004","f005","f010","f011","f012","f013","f020","f021","f022","f040","f030"] },
  { id: "ds2", name: "Board pack — April 2026",       desc: "Q1 results + commentary + supporting",
    period: "Q1 2026", owner: "Y. Khalil", lastRun: "10 Apr · 22:18",
    fileIds: ["f050","f051","f001","f010","f020","f030","f031","f006"] },
  { id: "ds3", name: "Budget vs Actual — FY26",       desc: "Budget master + monthly actuals",
    period: "FY 2026", owner: "Y. Khalil", lastRun: "12 Apr · 16:11", isLive: true,
    fileIds: ["f070","f071","f072","f001","f010","f060","f061","f062"] },
  { id: "ds4", name: "EY audit — FY25",                desc: "Audit request list + supporting workings",
    period: "FY 2025", owner: "P. Nair",   lastRun: "9 Apr · 14:18",
    fileIds: ["f090","f091","f080","f085","f086","f088"] },
  { id: "ds5", name: "NBFI vertical deep-dive",        desc: "Leasing, Cash, Consumer, SME, BVC · full TBs",
    period: "Q1 2026", owner: "H. Fawzy", lastRun: "5 Apr · 13:01",
    fileIds: ["f080","f081","f082","f083","f084","f011","f012"] },
];

/* ---------- starter AI thread ---------- */
const AI_OPENERS = [
  { role: "ai", body: <>
      <p>Q1 group close is loaded — 14 files across 10 subsidiaries. Three things stood out:</p>
      <ol style={{paddingLeft: 18, margin: "8px 0", fontSize: 12, lineHeight: 1.6, color: "var(--color-fg-muted)"}}>
        <li>Group PBT beat plan by <b style={{color:"var(--color-fg)"}}>+11.2%</b>, led by brokerage &amp; asset management.</li>
        <li>Microfinance net NPA crept up <b style={{color:"var(--color-fg)"}}>22 bps</b> to 1.84% — Upper Egypt unsecured.</li>
        <li>Technology opex ran <b style={{color:"var(--color-fg)"}}>E£220k</b> over plan — Robin platform migration.</li>
      </ol>
    </>, followup: ["Why did NPA move?", "Show me cost drivers", "Draft board commentary"] },
];

/* ---------- detail-page support data ---------- */
const PL_STATEMENT = [
  { name: "Fee & commission income", val: 30.42, pct: 63.1, level: 1 },
  { name: "Net financing income",    val: 13.18, pct: 27.3, level: 1 },
  { name: "Other operating income",  val:  4.63, pct:  9.6, level: 1 },
  { name: "Total revenue",           val: 48.23, pct: 100,  kind: "subtotal" },
  { name: "Personnel",               val: -10.84, pct: -22.5, level: 1 },
  { name: "Technology & ops",        val:  -4.92, pct: -10.2, level: 1 },
  { name: "Premises & G&A",          val:  -4.55, pct:  -9.4, level: 1 },
  { name: "Total operating expense", val: -20.31, pct: -42.1, kind: "subtotal" },
  { name: "Provisions / impairments",val:  -4.69, pct:  -9.7, level: 1 },
  { name: "Profit before tax",       val:  12.39, pct:  25.7, kind: "total" },
];

const SUBSIDIARY_PL = [
  { name: "Securities Brokerage", rev: 14.6, pbt: 4.2, margin: 28.8, vertical: "fs" },
  { name: "Asset Management",     rev:  9.8, pbt: 3.4, margin: 34.7, vertical: "fs" },
  { name: "Leasing & Factoring",  rev:  7.4, pbt: 1.9, margin: 25.7, vertical: "nbfi" },
  { name: "Investment Banking",   rev:  6.2, pbt: 2.1, margin: 33.9, vertical: "fs" },
  { name: "Consumer Finance",     rev:  5.6, pbt: 1.1, margin: 19.6, vertical: "nbfi" },
  { name: "Cash (Microfinance)",  rev:  4.1, pbt: 0.8, margin: 19.5, vertical: "nbfi" },
  { name: "Beltone SME",          rev:  3.3, pbt: 0.6, margin: 18.2, vertical: "nbfi" },
  { name: "Robin (Data Science)", rev:  1.6, pbt: 0.4, margin: 25.0, vertical: "tech" },
  { name: "Venture Capital",      rev:  1.2, pbt: 0.3, margin: 25.0, vertical: "nbfi" },
  { name: "Arab Finance IT",      rev:  0.9, pbt: 0.2, margin: 22.2, vertical: "tech" },
];

const CASH_BRIDGE = [
  { label: "Opening", val: 92.8, kind: "anchor" },
  { label: "Operating", val: 22.9, kind: "pos" },
  { label: "Investing", val: -9.1, kind: "neg" },
  { label: "Financing", val: -10.0, kind: "neg" },
  { label: "FX", val: -12.0, kind: "neg" },
  { label: "Closing", val: 84.6, kind: "anchor" },
];

const BS_ASSETS = [
  { name: "Lending book (net)", val: 1840, color: "var(--chart-1)" },
  { name: "Investments & funds", val: 980, color: "var(--chart-2)" },
  { name: "Cash & equivalents", val: 846, color: "var(--chart-4)" },
  { name: "Receivables", val: 712, color: "var(--chart-5)" },
  { name: "Fixed & intangible", val: 322, color: "var(--chart-8)" },
];
const BS_LIABS = [
  { name: "Borrowings", val: 2240, color: "var(--chart-7)" },
  { name: "Customer payables", val: 640, color: "var(--chart-6)" },
  { name: "Other liabilities", val: 388, color: "var(--chart-3)" },
  { name: "Total equity", val: 1432, color: "var(--chart-1)" },
];

const AUM_FLOWS = [
  { fund: "Beltone Equity Fund", aum: 12.4, flow: +0.8, yield: 1.4 },
  { fund: "MENA Fixed Income",   aum:  9.1, flow: +0.3, yield: 0.9 },
  { fund: "Money Market Fund",   aum:  8.6, flow: -0.2, yield: 0.5 },
  { fund: "BVC Funds I–III",     aum:  4.2, flow: +0.6, yield: 2.1 },
  { fund: "Managed portfolios",  aum:  4.3, flow: +0.1, yield: 1.1 },
];

const DEBTORS = [
  { name: "Regional Brokerage Partners", amt: 4.2, days: 96, risk: "high" },
  { name: "Hermes Capital LLC",          amt: 2.8, days: 74, risk: "med" },
  { name: "Nile Logistics Group",        amt: 2.1, days: 62, risk: "med" },
  { name: "Delta Trading Co.",           amt: 1.6, days: 48, risk: "low" },
  { name: "Cairo Retail Holdings",       amt: 1.4, days: 38, risk: "low" },
];

const BANKS = [
  { bank: "National Bank of Egypt", ccy: "EGP", bal: 38.2 },
  { bank: "CIB",                    ccy: "EGP", bal: 21.4 },
  { bank: "HSBC",                   ccy: "USD", bal: 14.1 },
  { bank: "Emirates NBD",           ccy: "AED", bal:  6.8 },
  { bank: "Other",                  ccy: "—",   bal:  4.1 },
];
const FX_EXPOSURE = [
  { ccy: "USD", exposure: 18.4, hedged: 84, color: "var(--chart-2)" },
  { ccy: "EUR", exposure:  7.2, hedged: 91, color: "var(--chart-6)" },
  { ccy: "AED", exposure:  6.8, hedged: 72, color: "var(--chart-5)" },
];

const SCENARIOS = [
  { name: "Bull", rev: 55.4, pbt: 14.8, color: "var(--chart-4)", prob: "20%" },
  { name: "Base", rev: 52.1, pbt: 13.2, color: "var(--chart-1)", prob: "60%" },
  { name: "Bear", rev: 47.8, pbt: 11.1, color: "var(--chart-2)", prob: "20%" },
];
const FORECAST_TREND = [
  { p: "Q3’25", base: 45.2 }, { p: "Q4’25", base: 46.4 }, { p: "Q1’26", base: 48.2 },
  { p: "Q2’26", base: 52.1 }, { p: "Q3’26", base: 54.0 }, { p: "Q4’26", base: 56.3 },
];

/* expose */
Object.assign(window, {
  ENTITY, USER, SUBSIDIARIES, VERTICALS, FOLDERS, FILES, SOURCES, KPIS,
  REVENUE_TREND, CASH_FLOW, SEGMENT_MIX, VARIANCE_PL, AGING_AR, COST_CENTERS,
  ANOMALIES, ANALYSES, ANALYSIS_CATS, DATASETS, AI_OPENERS,
  PL_STATEMENT, SUBSIDIARY_PL, CASH_BRIDGE, BS_ASSETS, BS_LIABS, AUM_FLOWS,
  DEBTORS, BANKS, FX_EXPOSURE, SCENARIOS, FORECAST_TREND,
});
