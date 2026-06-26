/* =============================================================
   FinAlyzer — Analyses index + Datasets + a sample drill-in view
   ============================================================= */

const STATUS_META = {
  current:   { label: "Current",   cls: "pill-success" },
  stale:     { label: "Stale",     cls: "pill-neutral" },
  attention: { label: "Attention", cls: "pill-warning" },
};

const AnalysisCard = ({ a, onOpen, featured }) => {
  const st = STATUS_META[a.status];
  return (
    <div className={"an-card" + (featured ? " featured" : "")} onClick={() => onOpen(a.id)}>
      <div className="anc-top">
        <div className="anc-ico"><Icon name={a.icon} size={16}/></div>
        <span className={"pill " + st.cls}>
          {a.status === "attention" && <Icon name="alert" size={9}/>}
          {a.status === "current" && <Icon name="check" size={9}/>}
          {st.label}
        </span>
      </div>
      <h3 className="anc-name">{a.name}</h3>
      {featured && <p className="anc-desc">{a.desc}</p>}
      <div className="anc-metric">
        <div className="anc-figures">
          <div className="anc-headline">{a.headline}</div>
          <div className="anc-hlabel">{a.hLabel}</div>
        </div>
        <div className="anc-spark">
          <Spark data={a.spark} w={featured ? 120 : 88} h={featured ? 40 : 32} fill={true}
            color={a.hPos ? "var(--color-success)" : "var(--color-danger)"}/>
          <div className={"anc-delta " + (a.hPos ? "pos" : "neg")}>{a.hDelta}</div>
        </div>
      </div>
      <div className="anc-foot">
        <span className="anc-source"><Icon name="tag" size={10}/> {a.dataset}</span>
        <span className="anc-run">{a.lastRun}</span>
      </div>
    </div>
  );
};

const AnalysesIndex = ({ onOpen }) => {
  const toast = useToast();
  const [filter, setFilter] = React.useState("all");
  const attention = ANALYSES.filter(a => a.status === "attention");
  const featured = [
    ANALYSES.find(a => a.id === "pl"),
    ANALYSES.find(a => a.id === "var"),
    ANALYSES.find(a => a.id === "loan"),
  ].filter(Boolean);
  const cats = filter === "all" ? ANALYSIS_CATS : ANALYSIS_CATS.filter(c => c.id === filter);
  const current = ANALYSES.filter(a => a.status === "current").length;

  return (
    <div className="an-wrap">
      <div className="an-head">
        <div>
          <div className="eye">Analyses · Q1 2026</div>
          <h1>Analysis workspace</h1>
          <p className="sub">Twelve analyses for the Q1 group close. {current} current, {attention.length} need attention.</p>
        </div>
        <div className="an-head-actions">
          <button className="btn btn-s btn-sm" onClick={() => toast("Re-running all 12 analyses against the latest files…", { icon: "refresh" })}><Icon name="refresh" size={14}/> Re-run all</button>
          <button className="btn btn-p btn-sm" onClick={() => toast("New analysis — pick a template to begin.", { icon: "plus" })}><Icon name="plus" size={14}/> New analysis</button>
        </div>
      </div>

      {/* close status strip */}
      <div className="close-strip">
        <div className="cs-item">
          <div className="cs-eye">Close status</div>
          <div className="cs-val">Q1 substantially complete</div>
          <div className="cs-bar"><div className="cs-bar-fill" style={{width: "82%"}}></div></div>
          <div className="cs-meta">10 of 12 analyses signed off</div>
        </div>
        <div className="cs-divider"></div>
        <div className="cs-item cs-narrow">
          <div className="cs-eye">Needs attention</div>
          {attention.map(a => (
            <div key={a.id} className="cs-flag" onClick={() => onOpen(a.id)}>
              <span className="att-dot warning"></span>
              <span className="cs-flag-name">{a.name}</span>
              <Icon name="arrow-right" size={12} style={{color:"var(--color-fg-faint)"}}/>
            </div>
          ))}
        </div>
      </div>

      {/* featured */}
      <div className="an-featured">
        {featured.map(a => <AnalysisCard key={a.id} a={a} onOpen={onOpen} featured/>)}
      </div>

      {/* filter chips */}
      <div className="an-filters">
        <button className={"chip" + (filter === "all" ? " on" : "")} onClick={() => setFilter("all")}>All</button>
        {ANALYSIS_CATS.map(c => (
          <button key={c.id} className={"chip" + (filter === c.id ? " on" : "")} onClick={() => setFilter(c.id)}>{c.label}</button>
        ))}
      </div>

      {/* grouped */}
      {cats.map(c => {
        const items = ANALYSES.filter(a => a.cat === c.id);
        return (
          <section key={c.id} className="an-group">
            <div className="an-group-head">
              <h2>{c.label}</h2>
              <span className="agh-meta">{items.length}</span>
            </div>
            <div className="an-grid">
              {items.map(a => <AnalysisCard key={a.id} a={a} onOpen={onOpen}/>)}
            </div>
          </section>
        );
      })}
    </div>
  );
};

const DatasetsScreen = ({ onOpen }) => (
  <div>
    <div className="fa-page-head">
      <div>
        <div className="eye">DATASETS · SAVED BUNDLES</div>
        <h1>Your saved file sets.</h1>
        <div className="sub">
          Group of files plus filters, used as the input to one or more analyses.
          Live datasets refresh automatically when their source files change.
        </div>
      </div>
      <div className="fa-actions-row">
        <button className="btn btn-s btn-sm"><Icon name="plus" size={14}/> New dataset</button>
      </div>
    </div>
    <div className="datasets">
      <div className="ds-row" style={{
        fontSize: 10, letterSpacing: "0.16em", textTransform: "uppercase",
        color: "var(--color-fg-muted)", fontWeight: 500, borderBottom: "1px solid var(--color-border)"
      }}>
        <div>Name</div>
        <div className="mono">Files</div>
        <div>Period</div>
        <div>Last run</div>
        <div style={{textAlign:"right"}}>Status</div>
      </div>
      {DATASETS.map(d => (
        <div key={d.id} className="ds-row" onClick={() => onOpen && onOpen(d.id)} style={{cursor:"pointer"}}>
          <div>
            <div className="ds-name">{d.name}</div>
            <div className="ds-sub">{d.desc} · owner {d.owner}</div>
          </div>
          <div className="mono">{d.files} files</div>
          <div className="mono">{d.period}</div>
          <div className="mono">{d.lastRun}</div>
          <div style={{textAlign:"right"}}>
            {d.isLive
              ? <span className="pill pill-success"><Icon name="check" size={10}/> Live</span>
              : <span className="pill pill-neutral">Snapshot</span>}
          </div>
        </div>
      ))}
    </div>
  </div>
);

/* ---------- Variance drill-in (used when sidebar "Variance" picked) ---------- */
const VarianceScreen = ({ onBack }) => {
  const toast = useToast();
  return (
    <div>
      <div className="fa-page-head">
        <div>
          <div className="eye">
            <span style={{color:"var(--color-brand)", cursor:"pointer"}} onClick={onBack}>Analyses</span>
            <span style={{margin:"0 8px", color:"var(--color-fg-faint)"}}>›</span>
            <span>Budget vs Actual · Q1 2026</span>
          </div>
          <h1>Variance — Q1 actual vs FY26 budget.</h1>
          <div className="sub">
            Line-item drill-down with commentary required at <span style={{color:"var(--color-danger)"}}>±5% variance</span>.
            Five lines flagged for commentary, two awaiting your sign-off.
          </div>
        </div>
        <div className="fa-actions-row">
          <span className="pill pill-warning"><Icon name="alert" size={10}/> 2 awaiting commentary</span>
          <button className="btn btn-s btn-sm" onClick={() => toast("Variance exported to Excel · Variance_Q1_2026.xlsx", { icon: "download" })}><Icon name="download" size={14}/> Export</button>
        </div>
      </div>

      <div className="dash">
        <div className="kpis" style={{gridTemplateColumns: "repeat(4, 1fr)"}}>
          <div className="kpi">
            <div className="k-label">Revenue variance</div>
            <div className="k-row"><div className="k-val">+E£1.83M</div></div>
            <div className="k-row"><span className="k-delta pos">+3.9%</span><span className="k-vs">favourable</span></div>
          </div>
          <div className="kpi">
            <div className="k-label">OpEx variance</div>
            <div className="k-row"><div className="k-val">+E£0.91M</div></div>
            <div className="k-row"><span className="k-delta neg">+4.7%</span><span className="k-vs">unfavourable</span></div>
          </div>
          <div className="kpi">
            <div className="k-label">Provisions variance</div>
            <div className="k-row"><div className="k-val">+E£0.89M</div></div>
            <div className="k-row"><span className="k-delta neg">+23.4%</span><span className="k-vs">unfavourable</span></div>
          </div>
          <div className="kpi">
            <div className="k-label">PBT variance</div>
            <div className="k-row"><div className="k-val">+E£1.25M</div></div>
            <div className="k-row"><span className="k-delta pos">+11.2%</span><span className="k-vs">favourable</span></div>
          </div>
        </div>

        <div className="grid-12">
          <div className="card span-12">
            <div className="card-head">
              <div>
                <h3>P&L variance — Q1 2026</h3>
                <div className="meta" style={{marginTop:3}}>Consolidated · E£ millions · sorted by absolute variance</div>
              </div>
              <div className="legend">
                <span><span className="dot" style={{background:"var(--color-success)"}}></span>Favourable</span>
                <span><span className="dot" style={{background:"var(--color-danger)"}}></span>Unfavourable</span>
              </div>
            </div>
            <div className="card-body" style={{padding: 0}}>
              <table className="var-table">
                <thead>
                  <tr>
                    <th style={{paddingLeft:20}}>Line item</th>
                    <th className="num">Q1 Actual</th>
                    <th className="num">Q1 Budget</th>
                    <th className="num">Q1 Prior yr</th>
                    <th className="num">vs Budget</th>
                    <th className="num">vs PY</th>
                    <th style={{paddingRight:20}}>Commentary</th>
                  </tr>
                </thead>
                <tbody>
                  {VARIANCE_PL.map((r, i) => {
                    const vAbs = r.actual - r.budget;
                    const vPct = (vAbs / r.budget) * 100;
                    const pyAbs = r.actual - r.py;
                    const pyPct = (pyAbs / r.py) * 100;
                    const favorable = r.neg ? vAbs < 0 : vAbs > 0;
                    const pyFav = r.neg ? pyAbs < 0 : pyAbs > 0;
                    const isTotal = r.kind === "total";
                    const isHeader = r.kind === "header";
                    const flag = Math.abs(vPct) > 5 && !isTotal && !isHeader;
                    return (
                      <tr key={i} className={isTotal ? "total" : ""}
                        style={{background: flag ? "rgba(184,134,44,0.05)" : undefined}}>
                        <td style={{
                          paddingLeft: r.level === 1 ? 36 : 20,
                          fontWeight: isHeader || isTotal ? 600 : 400,
                          color: isHeader || isTotal ? "var(--color-fg)" : undefined
                        }}>
                          {r.name}
                          {flag && <Icon name="alert" size={11} style={{color:"var(--color-warning)", marginLeft:6, verticalAlign:"middle"}}/>}
                        </td>
                        <td className="num" style={{fontWeight: isHeader || isTotal ? 600 : 400}}>E£{r.actual.toFixed(2)}</td>
                        <td className="num" style={{color:"var(--color-fg-muted)"}}>E£{r.budget.toFixed(2)}</td>
                        <td className="num" style={{color:"var(--color-fg-muted)"}}>E£{r.py.toFixed(2)}</td>
                        <td className="num"><VarBar pct={vPct} neg={!favorable}/></td>
                        <td className="num" style={{color: pyFav ? "var(--color-success)" : "var(--color-danger)", fontFamily:"var(--font-mono)", fontSize:11}}>
                          {pyFav ? "+" : "−"}{Math.abs(pyPct).toFixed(1)}%
                        </td>
                        <td style={{paddingRight:20, color:"var(--color-fg-muted)", fontSize:12}}>
                          {flag
                            ? (i === 11 || i === 5)
                              ? <span style={{color:"var(--color-danger)", cursor:"pointer"}} onClick={() => toast("Commentary note added — routed to " + r.name + " owner.", { icon: "edit" })}>Required — add note</span>
                              : <span style={{color:"var(--color-fg-muted)", cursor:"pointer"}} onClick={() => toast("Opening commentary for " + r.name + "…", { icon: "file-text" })}>View commentary</span>
                            : ""}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

window.AnalysesIndex = AnalysesIndex;
window.DatasetsScreen = DatasetsScreen;
window.VarianceScreen = VarianceScreen;
