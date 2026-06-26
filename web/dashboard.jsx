/* =============================================================
   FinAlyzer — Dashboard (comprehensive, fully data-driven)
   Renders every section extracted from the uploaded workbook. Each panel
   appears only when its data is present, so a P&L-only file hides the rest.
   All values use the file's reporting currency (window.__currency).
   ============================================================= */

const SEV_ACTION = {
  danger:  { action: "Review",  route: "ask" },
  warning: { action: "Review",  route: "ask" },
  info:    { action: "Review",  route: "ask" },
};

const CleanKpis = ({ numberFormat }) => {
  const four = KPIS.slice(0, 4);
  return (
    <div className="ckpi-strip">
      {four.map((k, i) => (
        <div key={i} className="ckpi">
          <div className="ck-label">{k.label}</div>
          <div className="ck-val" title={k.full}>{(numberFormat === "full" && k.full) ? k.full : k.val}</div>
          <div className="ck-delta">
            <span className={k.positive ? "pos" : "neg"}>
              <Icon name={k.positive ? "arrow-up" : "arrow-down"} size={11}/>
              {(k.delta || "").replace(/^[+−-]/, "")}
            </span>
            <span className="vs">{k.deltaSub}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

const PanelHead = ({ title, meta, right }) => (
  <div className="clean-panel-head">
    <div>
      <h2>{title}</h2>
      {meta && <span className="ph-meta">{meta}</span>}
    </div>
    {right}
  </div>
);

const CleanDashboard = ({ period, chartStyle, numberFormat, onGotoAnalysis }) => {
  const [trendStyle, setTrendStyle] = React.useState(chartStyle);
  React.useEffect(() => setTrendStyle(chartStyle), [chartStyle]);
  const cur = window.__currency || (typeof ENTITY !== "undefined" ? "E£" : "$");

  const entity = window.__entityName || (typeof ENTITY !== "undefined" ? ENTITY.name : "");
  const periodLbl = window.__period || "";
  const headline = window.__headline ||
    "Your workbook is loaded — here is the financial picture FinAlyzer extracted.";

  const has = (arr) => Array.isArray(arr) && arr.length > 0;
  const segTotal = has(SEGMENT_MIX) ? SEGMENT_MIX.reduce((s, x) => s + x.val, 0) : 0;
  const arTotal = has(AGING_AR) ? AGING_AR.reduce((s, x) => s + x.val, 0) : 0;
  const opexTotal = has(COST_CENTERS) ? COST_CENTERS.reduce((s, x) => s + x.val, 0) : 0;

  const panelGrid = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
    gap: 16, marginTop: 16, alignItems: "start",
  };

  return (
    <div className="clean-wrap">
      <div className="clean-head">
        <div>
          <div className="eye">{[entity, periodLbl].filter(Boolean).join(" · ") || "Uploaded workbook"}</div>
          <h1>Financial overview</h1>
          <p className="sub">{headline}</p>
        </div>
        <div className="clean-head-actions">
          <button className="btn btn-s btn-sm" onClick={() => onGotoAnalysis("upload")}><Icon name="upload" size={14}/> Upload another</button>
          <button className="btn btn-p btn-sm" onClick={() => onGotoAnalysis("ask")}><Icon name="sparkles" size={14}/> Ask FinAlyzer</button>
        </div>
      </div>

      {has(KPIS) && <CleanKpis numberFormat={numberFormat}/>}

      <div className="clean-grid">
        {has(REVENUE_TREND) && (
          <section className="clean-panel">
            <PanelHead title="Performance"
              meta={`Revenue, operating expense & profit · ${cur} millions`}
              right={
                <div className="mini-toggle">
                  {["line","area","bar"].map(s => (
                    <button key={s} className={trendStyle === s ? "on" : ""} onClick={() => setTrendStyle(s)}>
                      {s[0].toUpperCase() + s.slice(1)}
                    </button>
                  ))}
                </div>
              }/>
            <div className="legend" style={{marginBottom: 8}}>
              <span><span className="dot" style={{background:"var(--chart-1)"}}></span>Revenue</span>
              <span><span className="dot" style={{background:"var(--chart-2)"}}></span>OpEx</span>
              <span><span className="dot" style={{background:"var(--chart-4)"}}></span>Profit</span>
            </div>
            <TrendChart data={REVENUE_TREND} keys={["revenue","opex","profit"]}
              style={trendStyle} h={300}
              formatY={(v) => `${cur}${v.toFixed(0)}M`}
              colors={["var(--chart-1)", "var(--chart-2)", "var(--chart-4)"]}/>
          </section>
        )}

        {has(KPIS) && (
          <aside className="clean-side">
            <div className="brief">
              <div className="brief-eye">At a glance</div>
              {KPIS.map((row, i) => (
                <div key={i} className="brief-row">
                  <span className="brief-k">{row.label}</span>
                  <span className="brief-v">{(numberFormat === "full" && row.full) ? row.full : row.val}</span>
                  <span className={"brief-d " + (row.positive ? "pos" : "neg")}>{row.delta} {row.deltaSub}</span>
                </div>
              ))}
            </div>
          </aside>
        )}

        {has(ANOMALIES) && (
          <section className="clean-attention">
            <PanelHead title="Needs your attention"
              meta={`${ANOMALIES.length} item${ANOMALIES.length === 1 ? "" : "s"}`}/>
            <div className="att-list">
              {ANOMALIES.map((a, i) => {
                const m = SEV_ACTION[a.sev] || SEV_ACTION.warning;
                return (
                  <div key={i} className="att-row" onClick={() => onGotoAnalysis(m.route)}>
                    <span className={"att-dot " + a.sev}></span>
                    <div className="att-body">
                      <div className="att-title">{a.title}</div>
                      <div className="att-detail">{a.detail}</div>
                      {has(a.refs) && (
                        <div style={{marginTop:6, display:"flex", gap:6, flexWrap:"wrap"}}>
                          {a.refs.map(r => (
                            <span key={r} style={{fontFamily:"var(--font-mono)", fontSize:10, padding:"1px 6px",
                              background:"var(--color-bg-sunken)", border:"1px solid var(--color-border)", borderRadius:2,
                              color:"var(--color-fg-muted)"}}>{r}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <button className="att-action">{m.action} <Icon name="arrow-right" size={12}/></button>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* ---- secondary panels (each hidden when its data is absent) ---- */}
      <div style={panelGrid}>
        {has(VARIANCE_PL) && (
          <section className="clean-panel" style={{gridColumn: "1 / -1"}}>
            <PanelHead title="P&L — Actual vs Budget" meta={`Variance by line · ${cur} millions`}/>
            <table className="fa-table" style={{width:"100%", borderCollapse:"collapse", fontSize:13}}>
              <thead>
                <tr style={{textAlign:"left", color:"var(--color-fg-muted)", fontSize:11, textTransform:"uppercase", letterSpacing:"0.06em"}}>
                  <th style={{padding:"8px 10px"}}>Line item</th>
                  <th style={{padding:"8px 10px", textAlign:"right"}}>Actual</th>
                  <th style={{padding:"8px 10px", textAlign:"right"}}>Budget</th>
                  <th style={{padding:"8px 10px", textAlign:"right"}}>Variance</th>
                </tr>
              </thead>
              <tbody>
                {VARIANCE_PL.map((r, i) => {
                  const vAbs = r.actual - r.budget;
                  const vPct = r.budget ? (vAbs / r.budget) * 100 : 0;
                  const favorable = r.neg ? vAbs < 0 : vAbs > 0;
                  const heavy = r.kind === "header" || r.kind === "total";
                  return (
                    <tr key={i} style={{borderTop:"1px solid var(--color-border)",
                      background: r.kind === "total" ? "var(--color-bg-sunken)" : "transparent"}}>
                      <td style={{padding:"7px 10px", paddingLeft: r.level === 1 ? 26 : 10,
                        fontWeight: heavy ? 600 : 400, color: heavy ? "var(--color-fg)" : "var(--color-fg-muted)"}}>{r.name}</td>
                      <td style={{padding:"7px 10px", textAlign:"right", fontFamily:"var(--font-mono)", fontWeight: heavy ? 600 : 400}}>{cur}{r.actual.toFixed(2)}M</td>
                      <td style={{padding:"7px 10px", textAlign:"right", fontFamily:"var(--font-mono)", color:"var(--color-fg-muted)"}}>{cur}{r.budget.toFixed(2)}M</td>
                      <td style={{padding:"7px 10px", textAlign:"right"}}><VarBar pct={vPct} neg={!favorable}/></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        )}

        {has(CASH_FLOW) && (
          <section className="clean-panel">
            <PanelHead title="Cash flow" meta={`Operating · investing · financing & closing · ${cur} millions`}/>
            <StackedBar data={CASH_FLOW}/>
            <div className="legend" style={{marginTop: 10}}>
              <span><span className="dot" style={{background:"var(--chart-1)"}}></span>Operating</span>
              <span><span className="dot" style={{background:"var(--chart-2)"}}></span>Investing</span>
              <span><span className="dot" style={{background:"var(--chart-7)"}}></span>Financing</span>
              <span><span className="dot" style={{background:"var(--color-fg)", borderRadius:999}}></span>Closing cash</span>
            </div>
          </section>
        )}

        {has(SEGMENT_MIX) && (
          <section className="clean-panel">
            <PanelHead title="Revenue by segment" meta={`${cur} millions`}/>
            <div style={{display:"flex", gap:20, alignItems:"center"}}>
              <Donut data={SEGMENT_MIX} size={160} thickness={24}
                centerLabel="Total" centerValue={`${cur}${segTotal.toFixed(1)}M`}/>
              <div style={{flex:1, display:"flex", flexDirection:"column", gap:8, fontSize:12}}>
                {SEGMENT_MIX.map((s, i) => (
                  <div key={i} style={{display:"grid", gridTemplateColumns:"12px 1fr auto", gap:8, alignItems:"center"}}>
                    <span style={{width:10, height:10, background:s.color, borderRadius:2}}></span>
                    <span style={{color:"var(--color-fg)"}}>{s.name}</span>
                    <span style={{fontFamily:"var(--font-mono)", color:"var(--color-fg-muted)"}}>{cur}{s.val.toFixed(1)}M</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {has(AGING_AR) && (
          <section className="clean-panel">
            <PanelHead title="Receivables aging" meta={`${cur}${arTotal.toFixed(1)}M total`}/>
            <div style={{display:"flex", height:30, borderRadius:4, overflow:"hidden", marginBottom:12}}>
              {AGING_AR.map((b, i) => (
                <div key={i} title={`${b.bucket}: ${cur}${b.val.toFixed(1)}M`}
                  style={{background:b.color, width:`${(b.val/(arTotal||1))*100}%`,
                    display:"flex", alignItems:"center", justifyContent:"center",
                    color:"#fff", fontSize:11, fontFamily:"var(--font-mono)"}}>
                  {(b.val/(arTotal||1)) > 0.1 ? `${cur}${b.val.toFixed(1)}M` : ""}
                </div>
              ))}
            </div>
            <div style={{display:"grid", gridTemplateColumns:`repeat(${AGING_AR.length}, 1fr)`, gap:8}}>
              {AGING_AR.map((b, i) => (
                <div key={i} style={{fontSize:11}}>
                  <div style={{color:"var(--color-fg-muted)"}}>{b.bucket}</div>
                  <div style={{fontFamily:"var(--font-mono)", fontSize:13, marginTop:2}}>{cur}{b.val.toFixed(1)}M</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {has(COST_CENTERS) && (
          <section className="clean-panel" style={{gridColumn: "1 / -1"}}>
            <PanelHead title="Cost-centre breakdown" meta={`OpEx ${cur}${opexTotal.toFixed(1)}M · change vs prior shown right`}/>
            <HBars data={COST_CENTERS}/>
          </section>
        )}
      </div>
    </div>
  );
};

window.DashboardScreen = CleanDashboard;
