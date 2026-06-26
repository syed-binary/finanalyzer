/* =============================================================
   FinAlyzer — Dashboard (clean redesign)
   One job: a 10-second health read. Detail lives in Analyses.
   ============================================================= */

const CleanKpis = ({ numberFormat }) => {
  const four = KPIS.slice(0, 4);
  return (
    <div className="ckpi-strip">
      {four.map((k, i) => {
        const display = (numberFormat === "full" && k.full) ? k.full : k.val;
        return (
          <div key={i} className="ckpi">
            <div className="ck-label">{k.label}</div>
            <div className="ck-val" title={k.full}>{display}</div>
            <div className="ck-delta">
              <span className={k.positive ? "pos" : "neg"}>
                <Icon name={k.positive ? "arrow-up" : "arrow-down"} size={11}/>
                {k.delta.replace(/^[+\u2212-]/, "")}
              </span>
              <span className="vs">{k.deltaSub}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const ATTENTION = [
  { sev: "danger",  title: "Microfinance ECL breached internal threshold",
    detail: "Stage-3 provisions at Cash (Microfinance) +23% QoQ — Upper Egypt unsecured, 2024-H2 vintage. Suggest ECL top-up of E£1.4M.",
    action: "Review provisioning", route: "an-loan" },
  { sev: "warning", title: "Two P&L lines need commentary",
    detail: "Tech & ops and Stage-3 provisions exceed ±5% vs budget. Required before the board pack ships.",
    action: "Open variance", route: "an-var" },
  { sev: "info",    title: "Board pack is in draft",
    detail: "Q1 board pack assembled. Awaiting your sign-off on the management commentary.",
    action: "Review draft", route: "files" },
];

// Map an anomaly severity to a suggested action + destination.
const SEV_ACTION = {
  danger:  { action: "Review",        route: "an-loan" },
  warning: { action: "Open variance", route: "an-var" },
  info:    { action: "Review",        route: "an-var" },
};

const CleanDashboard = ({ period, chartStyle, numberFormat, onGotoAnalysis }) => {
  const [trendStyle, setTrendStyle] = React.useState(chartStyle);
  React.useEffect(() => setTrendStyle(chartStyle), [chartStyle]);
  const cur = window.__currency || "E£";   // reporting-currency symbol

  return (
    <div className="clean-wrap">
      <div className="clean-head">
        <div>
          <div className="eye">Q1 2026 · Consolidated · 10 subsidiaries</div>
          <h1>Good morning, Habib.</h1>
          <p className="sub">Q1 group close completed 8 April. PBT beat plan by 11.2%; three items below need you.</p>
        </div>
        <div className="clean-head-actions">
          <button className="btn btn-s btn-sm" onClick={() => onGotoAnalysis("upload")}><Icon name="upload" size={14}/> Upload Excel</button>
          <button className="btn btn-p btn-sm" onClick={() => onGotoAnalysis("ask")}><Icon name="sparkles" size={14}/> Ask FinAlyzer</button>
        </div>
      </div>

      <CleanKpis numberFormat={numberFormat}/>

      <div className="clean-grid">
        <section className="clean-panel">
          <div className="clean-panel-head">
            <div>
              <h2>Performance</h2>
              <span className="ph-meta">Revenue, operating expense &amp; profit · {cur} millions · last 8 quarters</span>
            </div>
            <div className="mini-toggle">
              <button className={trendStyle === "line" ? "on" : ""} onClick={() => setTrendStyle("line")}>Line</button>
              <button className={trendStyle === "area" ? "on" : ""} onClick={() => setTrendStyle("area")}>Area</button>
              <button className={trendStyle === "bar" ? "on" : ""} onClick={() => setTrendStyle("bar")}>Bar</button>
            </div>
          </div>
          <div className="legend" style={{marginBottom: 8}}>
            <span><span className="dot" style={{background:"var(--chart-1)"}}></span>Revenue</span>
            <span><span className="dot" style={{background:"var(--chart-2)"}}></span>OpEx</span>
            <span><span className="dot" style={{background:"var(--chart-4)"}}></span>Profit</span>
          </div>
          <TrendChart data={REVENUE_TREND}
            keys={["revenue","opex","profit"]}
            style={trendStyle}
            h={300}
            formatY={(v) => `${cur}${v.toFixed(0)}M`}
            colors={["var(--chart-1)", "var(--chart-2)", "var(--chart-4)"]}/>
        </section>

        <aside className="clean-side">
          <div className="brief">
            <div className="brief-eye">Quarter in brief</div>
            {KPIS.map((row, i) => (
              <div key={i} className="brief-row">
                <span className="brief-k">{row.label}</span>
                <span className="brief-v">{(numberFormat === "full" && row.full) ? row.full : row.val}</span>
                <span className={"brief-d " + (row.positive ? "pos" : "neg")}>{row.delta} {row.deltaSub}</span>
              </div>
            ))}
            <button className="brief-link" onClick={() => onGotoAnalysis("an-pl")}>
              Open P&amp;L analysis <Icon name="arrow-right" size={12}/>
            </button>
          </div>
        </aside>

        <section className="clean-attention">
          <div className="clean-panel-head">
            <h2>Needs your attention</h2>
            <span className="ph-meta">{ANOMALIES.length} item{ANOMALIES.length === 1 ? "" : "s"}</span>
          </div>
          <div className="att-list">
            {ANOMALIES.map((a, i) => {
              const m = SEV_ACTION[a.sev] || SEV_ACTION.warning;
              return (
                <div key={i} className="att-row" onClick={() => onGotoAnalysis(m.route)}>
                  <span className={"att-dot " + a.sev}></span>
                  <div className="att-body">
                    <div className="att-title">{a.title}</div>
                    <div className="att-detail">{a.detail}</div>
                  </div>
                  <button className="att-action">{m.action} <Icon name="arrow-right" size={12}/></button>
                </div>
              );
            })}
          </div>
        </section>

        <section className="clean-jump">
          {[
            { id: "an-cf",  icon: "wallet",     name: "Cash flow",        meta: "8 files · run 8 Apr" },
            { id: "an-var", icon: "bar-chart",  name: "Budget vs Actual", meta: "5 lines flagged" },
            { id: "an-ar",  icon: "clock",      name: "AR / AP aging",    meta: "DSO 38 days" },
            { id: "an-cons",icon: "globe",      name: "Consolidation",    meta: "10 entities" },
          ].map(j => (
            <div key={j.id} className="jump-tile" onClick={() => onGotoAnalysis(j.id)}>
              <Icon name={j.icon} size={16} style={{color:"var(--color-fg-muted)"}}/>
              <div className="jump-name">{j.name}</div>
              <div className="jump-meta">{j.meta}</div>
              <Icon name="arrow-up-right" size={14} className="jump-arrow"/>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
};

window.DashboardScreen = CleanDashboard;
