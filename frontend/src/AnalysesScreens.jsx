/* =============================================================
   FinAlyzer — Analyses index + Datasets + Variance drill-in
   ============================================================= */
import { Icon } from "./Icon.jsx";
import { VarBar } from "./charts.jsx";
import { ANALYSES, DATASETS } from "./data.jsx";

export const AnalysesIndex = ({ onOpen }) => (
  <div>
    <div className="fa-page-head">
      <div>
        <div className="eye">ANALYSES · CATALOGUE</div>
        <h1>Run the numbers.</h1>
        <div className="sub">
          Twelve pre-built analyses for consumer finance. Each runs against
          the files you've staged or an existing dataset.
        </div>
      </div>
      <div className="fa-actions-row">
        <button className="btn btn-s btn-sm"><Icon name="plus" size={14} /> Custom analysis</button>
      </div>
    </div>
    <div className="analyses-grid">
      {ANALYSES.map((a) => (
        <div key={a.id} className="an-tile" onClick={() => onOpen(a.id)}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ width: 38, height: 38, borderRadius: "var(--radius-sm)", background: "var(--color-brand-subtle)", color: "var(--color-brand)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name={a.icon} size={18} />
            </div>
            <Icon name="arrow-up-right" size={14} style={{ color: "var(--color-fg-faint)" }} />
          </div>
          <div>
            <div className="a-eye">{a.source}</div>
            <h3 style={{ marginTop: 4 }}>{a.name}</h3>
          </div>
          <div className="a-desc">{a.desc}</div>
          <div className="a-foot">
            <span className="last-run">Last run · {a.lastRun}</span>
            <span style={{ color: "var(--color-brand)", fontFamily: "var(--font-body)", fontWeight: 500, letterSpacing: "0.04em" }}>OPEN →</span>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const DatasetsScreen = ({ onOpen }) => (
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
        <button className="btn btn-s btn-sm"><Icon name="plus" size={14} /> New dataset</button>
      </div>
    </div>
    <div className="datasets">
      <div className="ds-row" style={{ fontSize: 10, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--color-fg-muted)", fontWeight: 500, borderBottom: "1px solid var(--color-border)" }}>
        <div>Name</div>
        <div className="mono">Files</div>
        <div>Period</div>
        <div>Last run</div>
        <div style={{ textAlign: "right" }}>Status</div>
      </div>
      {DATASETS.map((d) => (
        <div key={d.id} className="ds-row" onClick={() => onOpen && onOpen(d.id)} style={{ cursor: "pointer" }}>
          <div>
            <div className="ds-name">{d.name}</div>
            <div className="ds-sub">{d.desc} · owner {d.owner}</div>
          </div>
          <div className="mono">{d.files} files</div>
          <div className="mono">{d.period}</div>
          <div className="mono">{d.lastRun}</div>
          <div style={{ textAlign: "right" }}>
            {d.isLive ? <span className="pill pill-success"><Icon name="check" size={10} /> Live</span> : <span className="pill pill-neutral">Snapshot</span>}
          </div>
        </div>
      ))}
    </div>
  </div>
);

/* ---------- Variance drill-in ---------- */
export const VarianceScreen = ({ onBack, data }) => {
  const variancePl = data.variancePl;
  return (
    <div>
      <div className="fa-page-head">
        <div>
          <div className="eye">
            <span style={{ color: "var(--color-brand)", cursor: "pointer" }} onClick={onBack}>Analyses</span>
            <span style={{ margin: "0 8px", color: "var(--color-fg-faint)" }}>›</span>
            <span>Budget vs Actual · Q1 2026</span>
          </div>
          <h1>Variance — Q1 actual vs FY26 budget.</h1>
          <div className="sub">
            Line-item drill-down with commentary required at <span style={{ color: "var(--color-danger)" }}>±5% variance</span>.
            Five lines flagged for commentary, two awaiting your sign-off.
          </div>
        </div>
        <div className="fa-actions-row">
          <span className="pill pill-warning"><Icon name="alert" size={10} /> 2 awaiting commentary</span>
          <button className="btn btn-s btn-sm"><Icon name="download" size={14} /> Export</button>
        </div>
      </div>

      <div className="dash">
        <div className="kpis" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
          <div className="kpi">
            <div className="k-label">Revenue variance</div>
            <div className="k-row"><div className="k-val">+$1.83M</div></div>
            <div className="k-row"><span className="k-delta pos">+3.9%</span><span className="k-vs">favourable</span></div>
          </div>
          <div className="kpi">
            <div className="k-label">OpEx variance</div>
            <div className="k-row"><div className="k-val">+$0.91M</div></div>
            <div className="k-row"><span className="k-delta neg">+4.7%</span><span className="k-vs">unfavourable</span></div>
          </div>
          <div className="kpi">
            <div className="k-label">Provisions variance</div>
            <div className="k-row"><div className="k-val">+$0.89M</div></div>
            <div className="k-row"><span className="k-delta neg">+23.4%</span><span className="k-vs">unfavourable</span></div>
          </div>
          <div className="kpi">
            <div className="k-label">PBT variance</div>
            <div className="k-row"><div className="k-val">+$1.25M</div></div>
            <div className="k-row"><span className="k-delta pos">+11.2%</span><span className="k-vs">favourable</span></div>
          </div>
        </div>

        <div className="grid-12">
          <div className="card span-12">
            <div className="card-head">
              <div>
                <h3>P&L variance — Q1 2026</h3>
                <div className="meta" style={{ marginTop: 3 }}>Consolidated · USD millions · sorted by absolute variance</div>
              </div>
              <div className="legend">
                <span><span className="dot" style={{ background: "var(--color-success)" }}></span>Favourable</span>
                <span><span className="dot" style={{ background: "var(--color-danger)" }}></span>Unfavourable</span>
              </div>
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              <table className="var-table">
                <thead>
                  <tr>
                    <th style={{ paddingLeft: 20 }}>Line item</th>
                    <th className="num">Q1 Actual</th>
                    <th className="num">Q1 Budget</th>
                    <th className="num">Q1 Prior yr</th>
                    <th className="num">vs Budget</th>
                    <th className="num">vs PY</th>
                    <th style={{ paddingRight: 20 }}>Commentary</th>
                  </tr>
                </thead>
                <tbody>
                  {variancePl.map((r, i) => {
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
                      <tr key={i} className={isTotal ? "total" : ""} style={{ background: flag ? "rgba(184,134,44,0.05)" : undefined }}>
                        <td style={{ paddingLeft: r.level === 1 ? 36 : 20, fontWeight: isHeader || isTotal ? 600 : 400, color: isHeader || isTotal ? "var(--color-fg)" : undefined }}>
                          {r.name}
                          {flag && <Icon name="alert" size={11} style={{ color: "var(--color-warning)", marginLeft: 6, verticalAlign: "middle" }} />}
                        </td>
                        <td className="num" style={{ fontWeight: isHeader || isTotal ? 600 : 400 }}>${r.actual.toFixed(2)}</td>
                        <td className="num" style={{ color: "var(--color-fg-muted)" }}>${r.budget.toFixed(2)}</td>
                        <td className="num" style={{ color: "var(--color-fg-muted)" }}>${r.py.toFixed(2)}</td>
                        <td className="num"><VarBar pct={vPct} neg={!favorable} /></td>
                        <td className="num" style={{ color: pyFav ? "var(--color-success)" : "var(--color-danger)", fontFamily: "var(--font-mono)", fontSize: 11 }}>
                          {pyFav ? "+" : "−"}{Math.abs(pyPct).toFixed(1)}%
                        </td>
                        <td style={{ paddingRight: 20, color: "var(--color-fg-muted)", fontSize: 12 }}>
                          {flag ? (i === 11 || i === 5) ? <span style={{ color: "var(--color-danger)", cursor: "pointer" }}>Required — add note</span> : <span style={{ color: "var(--color-fg-muted)", cursor: "pointer" }}>View commentary</span> : ""}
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
