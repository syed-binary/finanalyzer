/* =============================================================
   FinAlyzer — Main dashboard screen
   Driven by derived datasets (from analysis or seed fallback).
   ============================================================= */
import React, { useState, useEffect } from "react";
import { Icon } from "./Icon.jsx";
import { Spark, TrendChart, StackedBar, Donut, HBars, VarBar } from "./charts.jsx";

const DashboardKpis = ({ kpis, numberFormat }) => {
  return (
    <div className="kpis">
      {kpis.map((k, i) => {
        const display = numberFormat === "full" && k.full ? k.full : k.val;
        return (
          <div key={i} className="kpi">
            <div className="k-label">{k.label}</div>
            <div className="k-row">
              <div className="k-val" title={k.full}>{display}</div>
            </div>
            <Spark data={k.spark} w={140} h={28} fill={true} color={k.positive ? "var(--color-success)" : "var(--color-danger)"} />
            <div className="k-row" style={{ marginTop: 4 }}>
              <span className={"k-delta " + (k.positive ? "pos" : "neg")}>{k.delta}</span>
              <span className="k-vs">{k.deltaSub}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const DashboardScreen = ({ data, chartStyle, numberFormat, onGotoAnalysis }) => {
  const [trendStyle, setTrendStyle] = useState(chartStyle);
  useEffect(() => setTrendStyle(chartStyle), [chartStyle]);

  const { kpis, revenueTrend, cashFlow, segmentMix, agingAr, costCenters, variancePl, anomalies } = data;
  const segTotal = segmentMix.reduce((s, x) => s + x.val, 0);

  return (
    <div>
      <div className="fa-page-head">
        <div>
          <div className="eye">Q1 2026 — CONSOLIDATED</div>
          <h1>Good morning, Habib.</h1>
          <div className="sub">
            Q1 close completed 8 April. 14 files reconciled across 4 entities.
            Three items below need your attention before the board pack ships.
          </div>
        </div>
        <div className="fa-actions-row">
          <button className="btn btn-s btn-sm"><Icon name="download" size={14} /> Export pack</button>
          <button className="btn btn-s btn-sm"><Icon name="refresh" size={14} /> Refresh</button>
          <button className="btn btn-p btn-sm"><Icon name="sparkles" size={14} /> Ask FinAlyzer</button>
        </div>
      </div>

      <div className="dash">
        <div className="insight-banner">
          <div className="ai-mark"><Icon name="sparkles" size={16} /></div>
          <div className="ib-body">
            <b>Operating profit beat plan by +11.2% this quarter.</b>{" "}
            Fee income led (insurance distribution <span className="num">+27%</span>), partially offset by{" "}
            <b>tech &amp; ops overage</b> of <span className="num">$220k</span> (AWS in India) and a{" "}
            <b>22 bps rise in net NPA</b> concentrated in 2024-H2 unsecured vintage.
          </div>
          <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
            <button className="btn btn-g btn-sm">Dismiss</button>
            <button className="btn btn-s btn-sm">Explore →</button>
          </div>
        </div>

        <DashboardKpis kpis={kpis} numberFormat={numberFormat} />

        <div className="grid-12">
          {/* Revenue & operating trend */}
          <div className="card span-8">
            <div className="card-head">
              <div>
                <h3>Revenue, operating expense &amp; profit — last 8 quarters</h3>
                <div className="meta" style={{ marginTop: 3 }}>USD millions · consolidated · constant FX</div>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <div className="legend">
                  <span><span className="dot" style={{ background: "var(--chart-1)" }}></span>Revenue</span>
                  <span><span className="dot" style={{ background: "var(--chart-2)" }}></span>OpEx</span>
                  <span><span className="dot" style={{ background: "var(--chart-4)" }}></span>Profit</span>
                </div>
                <div className="mini-toggle">
                  <button className={trendStyle === "line" ? "on" : ""} onClick={() => setTrendStyle("line")}>Line</button>
                  <button className={trendStyle === "area" ? "on" : ""} onClick={() => setTrendStyle("area")}>Area</button>
                  <button className={trendStyle === "bar" ? "on" : ""} onClick={() => setTrendStyle("bar")}>Bar</button>
                </div>
              </div>
            </div>
            <div className="card-body">
              <TrendChart data={revenueTrend} keys={["revenue", "opex", "profit"]} style={trendStyle} formatY={(v) => `$${v.toFixed(0)}M`} colors={["var(--chart-1)", "var(--chart-2)", "var(--chart-4)"]} />
            </div>
          </div>

          {/* Segment mix */}
          <div className="card span-4">
            <div className="card-head">
              <div>
                <h3>Revenue by segment — Q1</h3>
                <div className="meta" style={{ marginTop: 3 }}>Take-rate adjusted</div>
              </div>
            </div>
            <div className="card-body" style={{ display: "flex", gap: 24, alignItems: "center" }}>
              <Donut data={segmentMix} size={170} thickness={26} centerLabel="Total" centerValue={`$${segTotal.toFixed(1)}M`} />
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10, fontSize: 12 }}>
                {segmentMix.map((s, i) => (
                  <div key={i} style={{ display: "grid", gridTemplateColumns: "12px 1fr auto", gap: 8, alignItems: "center" }}>
                    <span style={{ width: 10, height: 10, background: s.color, borderRadius: 2 }}></span>
                    <span style={{ color: "var(--color-fg)" }}>{s.name}</span>
                    <span style={{ fontFamily: "var(--font-mono)", color: "var(--color-fg-muted)" }}>${s.val.toFixed(1)}M</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Cash flow */}
          <div className="card span-7">
            <div className="card-head">
              <div>
                <h3>Cash flow — rolling 6 months</h3>
                <div className="meta" style={{ marginTop: 3 }}>Operating · investing · financing &amp; closing balance</div>
              </div>
              <button className="btn btn-g btn-sm" onClick={() => onGotoAnalysis && onGotoAnalysis("cf")}>
                Open analysis <Icon name="arrow-right" size={12} />
              </button>
            </div>
            <div className="card-body">
              <StackedBar data={cashFlow} />
              <div className="legend" style={{ marginTop: 12, justifyContent: "flex-start", gap: 20 }}>
                <span><span className="dot" style={{ background: "var(--chart-1)" }}></span>Operating</span>
                <span><span className="dot" style={{ background: "var(--chart-2)" }}></span>Investing</span>
                <span><span className="dot" style={{ background: "var(--chart-7)" }}></span>Financing</span>
                <span><span className="dot" style={{ background: "var(--color-fg)", borderRadius: 999 }}></span>Closing cash</span>
              </div>
            </div>
          </div>

          {/* AR aging */}
          <div className="card span-5">
            <div className="card-head">
              <div>
                <h3>AR aging — Mar 2026</h3>
                <div className="meta" style={{ marginTop: 3 }}>$71.2M total receivables · DSO 38 days</div>
              </div>
              <span className="pill pill-warning"><Icon name="alert" size={10} /> +2 days vs Q4</span>
            </div>
            <div className="card-body">
              <div className="aging-bar">
                {agingAr.map((b, i) => (
                  <div key={i} style={{ background: b.color, width: `${(b.val / agingAr.reduce((s, x) => s + x.val, 0)) * 100}%` }}>
                    {b.val > 3 ? `$${b.val.toFixed(1)}M` : ""}
                  </div>
                ))}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", marginTop: 12, gap: 8 }}>
                {agingAr.map((b, i) => (
                  <div key={i} style={{ fontSize: 11 }}>
                    <div style={{ color: "var(--color-fg-muted)", letterSpacing: "0.06em" }}>{b.bucket}</div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 13, marginTop: 2, color: "var(--color-fg)" }}>${b.val.toFixed(1)}M</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid var(--color-border)", display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--color-fg-muted)" }}>
                <span>3 customers &gt; $1M past 90 days</span>
                <a style={{ color: "var(--color-brand)", cursor: "pointer", textDecoration: "none" }} onClick={() => onGotoAnalysis && onGotoAnalysis("ar")}>Drill into collections →</a>
              </div>
            </div>
          </div>

          {/* Variance */}
          <div className="card span-7">
            <div className="card-head">
              <div>
                <h3>P&amp;L — Actual vs Budget Q1</h3>
                <div className="meta" style={{ marginTop: 3 }}>Variance highlighted at line-item level</div>
              </div>
              <button className="btn btn-g btn-sm" onClick={() => onGotoAnalysis && onGotoAnalysis("var")}>
                Open variance <Icon name="arrow-right" size={12} />
              </button>
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              <table className="var-table">
                <thead>
                  <tr>
                    <th style={{ padding: "10px 20px" }}>Line item</th>
                    <th className="num">Actual</th>
                    <th className="num">Budget</th>
                    <th className="num">Variance</th>
                  </tr>
                </thead>
                <tbody>
                  {variancePl.map((r, i) => {
                    const vAbs = r.actual - r.budget;
                    const vPct = (vAbs / r.budget) * 100;
                    const favorable = r.neg ? vAbs < 0 : vAbs > 0;
                    const isTotal = r.kind === "total";
                    const isHeader = r.kind === "header";
                    return (
                      <tr key={i} className={isTotal ? "total" : ""}>
                        <td className={r.level === 1 ? "indent" : ""} style={{ paddingLeft: r.level === 1 ? 36 : 20, fontWeight: isHeader || isTotal ? 600 : 400, color: isHeader || isTotal ? "var(--color-fg)" : undefined }}>
                          {r.name}
                        </td>
                        <td className="num" style={{ paddingRight: 20, fontWeight: isHeader || isTotal ? 600 : 400 }}>${r.actual.toFixed(2)}M</td>
                        <td className="num" style={{ paddingRight: 20, color: "var(--color-fg-muted)" }}>${r.budget.toFixed(2)}M</td>
                        <td className="num" style={{ paddingRight: 20 }}>
                          <VarBar pct={vPct} neg={!favorable} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* AI anomalies */}
          <div className="card span-5">
            <div className="card-head">
              <div>
                <h3>Detected anomalies</h3>
                <div className="meta" style={{ marginTop: 3 }}>Auto-flagged from this period's data</div>
              </div>
              <span className="pill pill-brand"><Icon name="sparkles" size={10} /> AI</span>
            </div>
            <div style={{ padding: 6 }}>
              {anomalies.map((a, i) => (
                <div key={i} style={{ padding: 14, borderTop: i ? "1px solid var(--color-border)" : "none" }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <span className={"pill pill-" + a.sev} style={{ flexShrink: 0, marginTop: 1 }}>
                      {a.sev === "warning" && <Icon name="alert" size={10} />}
                      {a.sev === "danger" && <Icon name="x-circle" size={10} />}
                      {a.sev === "info" && <Icon name="info" size={10} />}
                      {a.sev.toUpperCase()}
                    </span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{a.title}</div>
                      <div style={{ fontSize: 12, color: "var(--color-fg-muted)", marginTop: 4, lineHeight: 1.5 }}>{a.detail}</div>
                      <div style={{ marginTop: 8, display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {a.refs.map((r) => (
                          <span key={r} style={{ fontFamily: "var(--font-mono)", fontSize: 10, padding: "2px 6px", background: "var(--color-bg-sunken)", border: "1px solid var(--color-border)", borderRadius: 2, color: "var(--color-fg-muted)" }}>
                            {r}.xlsx
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cost centers */}
          <div className="card span-7">
            <div className="card-head">
              <div>
                <h3>Cost-centre breakdown — Q1</h3>
                <div className="meta" style={{ marginTop: 3 }}>OpEx $31.3M · vs Q4 change shown right</div>
              </div>
              <button className="btn btn-g btn-sm" onClick={() => onGotoAnalysis && onGotoAnalysis("cost")}>
                Open analysis <Icon name="arrow-right" size={12} />
              </button>
            </div>
            <div className="card-body">
              <HBars data={costCenters} />
            </div>
          </div>

          {/* Loan book quality summary */}
          <div className="card span-5">
            <div className="card-head">
              <div>
                <h3>Loan book quality</h3>
                <div className="meta" style={{ marginTop: 3 }}>Asset book $1.84B · ECL coverage 4.2%</div>
              </div>
              <span className="pill pill-warning">Watch</span>
            </div>
            <div className="card-body">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--color-fg-muted)", fontWeight: 500 }}>Stage 1 (performing)</div>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 24, marginTop: 6, fontVariantNumeric: "tabular-nums" }}>91.2%</div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--color-fg-muted)" }}>−40 bps vs Q4</div>
                </div>
                <div>
                  <div style={{ fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--color-fg-muted)", fontWeight: 500 }}>Stage 3 (NPA)</div>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 24, marginTop: 6, fontVariantNumeric: "tabular-nums", color: "var(--color-danger)" }}>2.18%</div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--color-danger)" }}>+30 bps vs Q4</div>
                </div>
              </div>
              <div style={{ paddingTop: 14, borderTop: "1px solid var(--color-border)" }}>
                <div style={{ fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--color-fg-muted)", fontWeight: 500, marginBottom: 8 }}>NPA migration by vintage</div>
                {[
                  { v: "2024-H2 unsecured", val: 4.2, color: "var(--color-danger)" },
                  { v: "2024-H1 unsecured", val: 2.1, color: "var(--chart-2)" },
                  { v: "Auto finance", val: 1.4, color: "var(--chart-4)" },
                  { v: "SME working cap.", val: 1.1, color: "var(--chart-6)" },
                  { v: "Older books", val: 0.6, color: "var(--chart-8)" },
                ].map((row, i) => (
                  <div key={i} style={{ display: "grid", gridTemplateColumns: "140px 1fr 50px", gap: 8, alignItems: "center", marginBottom: 6, fontSize: 12 }}>
                    <span style={{ color: "var(--color-fg)" }}>{row.v}</span>
                    <div style={{ height: 6, background: "var(--color-bg-sunken)", borderRadius: 1, overflow: "hidden" }}>
                      <div style={{ width: `${(row.val / 5) * 100}%`, background: row.color, height: "100%" }}></div>
                    </div>
                    <span style={{ fontFamily: "var(--font-mono)", textAlign: "right", color: "var(--color-fg-muted)" }}>{row.val.toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardScreen;
