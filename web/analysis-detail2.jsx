/* =============================================================
   FinAlyzer — Analysis detail pages (part 2) + dispatcher
   ============================================================= */

/* =============================================================
   REVENUE BY VERTICAL (performance)
   ============================================================= */
window.AD_PAGES.rev = ({ a, onBack, onRun }) => (
  <ADShell a={a} onBack={onBack} onRun={onRun}>
    <ADKpis items={[
      { label:"Total revenue", val:"E£48.2M", delta:"+12.6%", pos:true, vs:"YoY" },
      { label:"Fee & commission", val:"E£30.4M", delta:"+16.5%", pos:true, vs:"YoY" },
      { label:"Top vertical", val:"Financial Svcs", delta:"63% of revenue", pos:null },
      { label:"Recurring share", val:"58%", delta:"+4 pts", pos:true, vs:"YoY" },
    ]}/>
    <div className="grid-12">
      <div className="card span-8">
        <div className="card-head"><div><h3>Revenue trend</h3><div className="meta" style={{marginTop:3}}>Last 8 quarters · E£M</div></div></div>
        <div className="card-body"><TrendChart data={REVENUE_TREND} keys={["revenue"]} style="area" h={240} formatY={(v)=>`E£${v.toFixed(0)}M`} colors={["var(--chart-1)"]}/></div>
      </div>
      <div className="card span-4">
        <div className="card-head"><div><h3>Revenue by vertical</h3></div></div>
        <div className="card-body" style={{display:"flex", flexDirection:"column", alignItems:"center", gap:16}}>
          <Donut data={SEGMENT_MIX} size={170} thickness={26} centerLabel="Total" centerValue="E£48.2M"/>
        </div>
      </div>
      <div className="card span-12">
        <div className="card-head"><div><h3>Business line detail</h3><div className="meta" style={{marginTop:3}}>Revenue, growth and take-rate by line</div></div></div>
        <div className="card-body"><HBars data={SEGMENT_MIX.map(s=>({name:s.name, val:s.val, delta:"+"+(6+Math.random()*12).toFixed(1)+"%", positive:true}))}/></div>
      </div>
    </div>
  </ADShell>
);

/* =============================================================
   COST-CENTRE BREAKDOWN (performance)
   ============================================================= */
window.AD_PAGES.cost = ({ a, onBack, onRun }) => (
  <ADShell a={a} onBack={onBack} onRun={onRun}>
    <ADKpis items={[
      { label:"Total OpEx", val:"E£31.3M", delta:"+4.7%", pos:false, vs:"vs budget" },
      { label:"Cost-to-income", val:"42.1%", delta:"−180 bps", pos:true, vs:"vs Q4" },
      { label:"Personnel", val:"E£10.8M", delta:"+6.3%", pos:false, vs:"YoY" },
      { label:"Technology", val:"E£4.9M", delta:"+8.4%", pos:false, vs:"vs budget" },
    ]}/>
    <div className="grid-12">
      <div className="card span-7">
        <div className="card-head"><div><h3>Cost by centre</h3><div className="meta" style={{marginTop:3}}>E£M · vs Q4 change at right</div></div></div>
        <div className="card-body"><HBars data={COST_CENTERS}/></div>
      </div>
      <div className="card span-5">
        <div className="card-head"><div><h3>Cost-to-income trend</h3><div className="meta" style={{marginTop:3}}>Last 8 quarters · lower is better</div></div></div>
        <div className="card-body">
          <TrendChart data={[46,45,45,44,44,43,43,42.1].map((v,i)=>({p:["Q2’24","Q3’24","Q4’24","Q1’25","Q2’25","Q3’25","Q4’25","Q1’26"][i], v}))} keys={["v"]} style="area" h={200} formatY={(v)=>`${v.toFixed(0)}%`} colors={["var(--chart-4)"]}/>
        </div>
      </div>
      <div className="card span-12">
        <div className="card-head"><div><h3>Natural cost analysis</h3><div className="meta" style={{marginTop:3}}>By expense type · actual vs budget</div></div></div>
        <div className="card-body" style={{padding:0}}>
          <table className="var-table">
            <thead><tr><th style={{paddingLeft:20}}>Expense type</th><th className="num">Actual</th><th className="num">Budget</th><th className="num" style={{paddingRight:20}}>Variance</th></tr></thead>
            <tbody>{[
              { n:"Salaries & benefits", a:10.84, b:10.20 },
              { n:"Cloud & infrastructure", a:3.10, b:2.80 },
              { n:"Software & licences", a:1.82, b:1.90 },
              { n:"Premises & utilities", a:1.86, b:1.90 },
              { n:"Professional fees", a:1.49, b:1.20 },
              { n:"Marketing", a:1.20, b:1.40 },
            ].map((r,i)=>{ const v=((r.a-r.b)/r.b)*100; return (
              <tr key={i}><td style={{paddingLeft:20}}>{r.n}</td><td className="num">E£{r.a.toFixed(2)}M</td><td className="num" style={{color:"var(--color-fg-muted)"}}>E£{r.b.toFixed(2)}M</td>
              <td className="num" style={{paddingRight:20}}><VarBar pct={v} neg={v>0}/></td></tr>
            );})}</tbody>
          </table>
        </div>
      </div>
    </div>
  </ADShell>
);

/* =============================================================
   AUM & FUND FLOWS (performance)
   ============================================================= */
window.AD_PAGES.aum = ({ a, onBack, onRun }) => {
  const flowTotal = AUM_FLOWS.reduce((s,f)=>s+f.flow,0);
  return (
    <ADShell a={a} onBack={onBack} onRun={onRun}>
      <ADKpis items={[
        { label:"Assets under mgmt", val:"E£38.6B", delta:"+6.4%", pos:true, vs:"vs Q4" },
        { label:"Net new flows", val:"+E£1.6B", delta:"Q1", pos:true },
        { label:"Blended fee yield", val:"1.18%", delta:"−3 bps", pos:false, vs:"vs Q4" },
        { label:"Funds & mandates", val:"24", delta:"2 launched", pos:null },
      ]}/>
      <div className="grid-12">
        <div className="card span-8">
          <div className="card-head"><div><h3>AUM growth</h3><div className="meta" style={{marginTop:3}}>Last 8 quarters · E£B</div></div></div>
          <div className="card-body"><TrendChart data={[33,34,35,36,36.5,37.2,38,38.6].map((v,i)=>({p:["Q2’24","Q3’24","Q4’24","Q1’25","Q2’25","Q3’25","Q4’25","Q1’26"][i], v}))} keys={["v"]} style="area" h={240} formatY={(v)=>`E£${v.toFixed(0)}B`} colors={["var(--chart-2)"]}/></div>
        </div>
        <div className="card span-4">
          <div className="card-head"><div><h3>Net flows by fund</h3><div className="meta" style={{marginTop:3}}>Q1 · E£B</div></div></div>
          <div className="card-body">
            {AUM_FLOWS.map((f,i)=>(
              <div key={i} style={{display:"grid", gridTemplateColumns:"1fr auto", gap:6, padding:"10px 0", borderTop:i?"1px solid var(--color-border)":"none", fontSize:13}}>
                <span>{f.fund}</span>
                <span style={{fontFamily:"var(--font-mono)", color:f.flow>=0?"var(--color-success)":"var(--color-danger)"}}>{f.flow>=0?"+":""}{f.flow.toFixed(1)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card span-12">
          <div className="card-head"><div><h3>Fund detail</h3><div className="meta" style={{marginTop:3}}>AUM, net flows and fee yield</div></div></div>
          <div className="card-body" style={{padding:0}}>
            <table className="var-table">
              <thead><tr><th style={{paddingLeft:20}}>Fund / mandate</th><th className="num">AUM (E£B)</th><th className="num">Net flow</th><th className="num">Fee yield</th><th style={{paddingRight:20, width:"24%"}}>Share</th></tr></thead>
              <tbody>{AUM_FLOWS.map((f,i)=>(
                <tr key={i}><td style={{paddingLeft:20}}>{f.fund}</td><td className="num">{f.aum.toFixed(1)}</td>
                <td className="num" style={{color:f.flow>=0?"var(--color-success)":"var(--color-danger)"}}>{f.flow>=0?"+":""}{f.flow.toFixed(1)}</td>
                <td className="num" style={{color:"var(--color-fg-muted)"}}>{f.yield.toFixed(1)}%</td>
                <td style={{paddingRight:20}}><div style={{height:6, background:"var(--color-bg-sunken)", borderRadius:1, overflow:"hidden"}}><div style={{width:`${(f.aum/12.4)*100}%`, height:"100%", background:"var(--chart-2)"}}></div></div></td></tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      </div>
    </ADShell>
  );
};

/* =============================================================
   RECEIVABLES & AGING (risk)
   ============================================================= */
window.AD_PAGES.ar = ({ a, onBack, onRun }) => {
  const total = AGING_AR.reduce((s,b)=>s+b.val,0);
  return (
    <ADShell a={a} onBack={onBack} onRun={onRun}>
      <ADKpis items={[
        { label:"Total receivables", val:"E£71.2M", delta:"+3.1%", pos:false, vs:"vs Q4" },
        { label:"DSO", val:"38 days", delta:"+2 days", pos:false, vs:"vs Q4" },
        { label:"> 90 days", val:"E£6.3M", delta:"8.8% of book", pos:false },
        { label:"Doubtful", val:"E£1.9M", delta:"provided 72%", pos:null },
      ]}/>
      <div className="grid-12">
        <div className="card span-7">
          <div className="card-head"><div><h3>Aging profile — Mar 2026</h3><div className="meta" style={{marginTop:3}}>E£71.2M total receivables</div></div></div>
          <div className="card-body">
            <div className="aging-bar">{AGING_AR.map((b,i)=>(<div key={i} style={{background:b.color, width:`${(b.val/total)*100}%`}}>{(b.val/total)>0.05?`E£${b.val.toFixed(1)}M`:""}</div>))}</div>
            <div style={{display:"grid", gridTemplateColumns:"repeat(5,1fr)", marginTop:14, gap:8}}>
              {AGING_AR.map((b,i)=>(<div key={i} style={{fontSize:11}}><div style={{color:"var(--color-fg-muted)"}}>{b.bucket}</div><div style={{fontFamily:"var(--font-mono)", fontSize:13, marginTop:2}}>E£{b.val.toFixed(1)}M</div></div>))}
            </div>
          </div>
        </div>
        <div className="card span-5">
          <div className="card-head"><div><h3>DSO trend</h3><div className="meta" style={{marginTop:3}}>Days sales outstanding</div></div></div>
          <div className="card-body"><TrendChart data={[34,35,35,36,36,37,37,38].map((v,i)=>({p:["Q2’24","Q3’24","Q4’24","Q1’25","Q2’25","Q3’25","Q4’25","Q1’26"][i], v}))} keys={["v"]} style="area" h={200} formatY={(v)=>`${v.toFixed(0)}d`} colors={["var(--chart-5)"]}/></div>
        </div>
        <div className="card span-12">
          <div className="card-head"><div><h3>Top exposures past due</h3><div className="meta" style={{marginTop:3}}>Largest overdue balances · recovery risk</div></div><span className="pill pill-warning"><Icon name="alert" size={10}/> 3 over E£1M past 90d</span></div>
          <div className="card-body" style={{padding:0}}>
            <table className="var-table">
              <thead><tr><th style={{paddingLeft:20}}>Counterparty</th><th className="num">Amount</th><th className="num">Days overdue</th><th style={{paddingRight:20}}>Recovery risk</th></tr></thead>
              <tbody>{DEBTORS.map((d,i)=>(
                <tr key={i}><td style={{paddingLeft:20}}>{d.name}</td><td className="num">E£{d.amt.toFixed(1)}M</td><td className="num" style={{color:"var(--color-fg-muted)"}}>{d.days}</td>
                <td style={{paddingRight:20}}><span className={"pill " + (d.risk==="high"?"pill-danger":d.risk==="med"?"pill-warning":"pill-success")}>{d.risk==="high"?"High":d.risk==="med"?"Medium":"Low"}</span></td></tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      </div>
    </ADShell>
  );
};

/* =============================================================
   TREASURY & FX (risk)
   ============================================================= */
window.AD_PAGES.treas = ({ a, onBack, onRun }) => {
  const bankTotal = BANKS.reduce((s,b)=>s+b.bal,0);
  return (
    <ADShell a={a} onBack={onBack} onRun={onRun}>
      <ADBanner tone="warning" icon="clock">
        <b>This analysis is 5 days stale.</b> Treasury balances last synced 2 April. Re-run to pull the latest bank positions before relying on hedge coverage.
      </ADBanner>
      <ADKpis items={[
        { label:"Group cash", val:"E£84.6M", delta:"across 5 banks", pos:null },
        { label:"FX exposure", val:"E£32.4M", delta:"USD/EUR/AED", pos:null },
        { label:"Hedge coverage", val:"84%", delta:"−6 pts", pos:false, vs:"vs Q4" },
        { label:"IC funding", val:"E£14.2M", delta:"net lent", pos:null },
      ]}/>
      <div className="grid-12">
        <div className="card span-6">
          <div className="card-head"><div><h3>Cash by bank</h3><div className="meta" style={{marginTop:3}}>E£84.6M total group cash</div></div></div>
          <div className="card-body">
            {BANKS.map((b,i)=>(
              <div key={i} style={{display:"grid", gridTemplateColumns:"150px 1fr 90px", gap:10, alignItems:"center", marginBottom:12, fontSize:13}}>
                <span>{b.bank} <span style={{color:"var(--color-fg-subtle)", fontFamily:"var(--font-mono)", fontSize:10}}>{b.ccy}</span></span>
                <div style={{height:8, background:"var(--color-bg-sunken)", borderRadius:1, overflow:"hidden"}}><div style={{width:`${(b.bal/bankTotal)*100}%`, height:"100%", background:"var(--chart-1)"}}></div></div>
                <span style={{fontFamily:"var(--font-mono)", textAlign:"right", color:"var(--color-fg-muted)"}}>E£{b.bal.toFixed(1)}M</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card span-6">
          <div className="card-head"><div><h3>FX exposure &amp; hedging</h3><div className="meta" style={{marginTop:3}}>Open exposure by currency</div></div></div>
          <div className="card-body">
            {FX_EXPOSURE.map((f,i)=>(
              <div key={i} style={{padding:"14px 0", borderTop:i?"1px solid var(--color-border)":"none"}}>
                <div style={{display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:8}}>
                  <span style={{fontWeight:500}}>{f.ccy}<span style={{color:"var(--color-fg-muted)", fontWeight:400, marginLeft:8, fontFamily:"var(--font-mono)"}}>E£{f.exposure.toFixed(1)}M</span></span>
                  <span style={{fontFamily:"var(--font-mono)", color:f.hedged>=80?"var(--color-success)":"var(--color-warning)"}}>{f.hedged}% hedged</span>
                </div>
                <div style={{height:8, background:"var(--color-bg-sunken)", borderRadius:1, overflow:"hidden"}}><div style={{width:`${f.hedged}%`, height:"100%", background:f.hedged>=80?"var(--color-success)":"var(--color-warning)"}}></div></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ADShell>
  );
};

/* =============================================================
   FORECAST & SCENARIOS (planning)
   ============================================================= */
window.AD_PAGES.fc = ({ a, onBack, onRun }) => (
  <ADShell a={a} onBack={onBack} onRun={onRun}>
    <ADKpis items={[
      { label:"Q2 revenue (base)", val:"E£52.1M", delta:"+8.1%", pos:true, vs:"QoQ" },
      { label:"FY26 revenue", val:"E£210.6M", delta:"+11.4%", pos:true, vs:"vs FY25" },
      { label:"Forecast confidence", val:"High", delta:"R² 0.94", pos:null },
      { label:"Last reforecast", val:"12 Apr", delta:"Q1 actuals in", pos:null },
    ]}/>
    <div className="grid-12">
      <div className="card span-8">
        <div className="card-head"><div><h3>Revenue forecast — rolling 12 months</h3><div className="meta" style={{marginTop:3}}>Actuals to Q1’26, base-case forward · E£M</div></div></div>
        <div className="card-body"><TrendChart data={FORECAST_TREND} keys={["base"]} style="area" h={250} formatY={(v)=>`E£${v.toFixed(0)}M`} colors={["var(--chart-1)"]}/></div>
      </div>
      <div className="card span-4">
        <div className="card-head"><div><h3>Scenarios — Q2</h3></div></div>
        <div className="card-body">
          {SCENARIOS.map((s,i)=>(
            <div key={i} style={{padding:"14px 0", borderTop:i?"1px solid var(--color-border)":"none"}}>
              <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6}}>
                <span style={{display:"inline-flex", alignItems:"center", gap:8, fontWeight:500}}><span style={{width:10,height:10,borderRadius:2,background:s.color}}></span>{s.name}</span>
                <span style={{fontFamily:"var(--font-mono)", fontSize:11, color:"var(--color-fg-subtle)"}}>{s.prob}</span>
              </div>
              <div style={{display:"flex", justifyContent:"space-between", fontSize:12, color:"var(--color-fg-muted)", fontFamily:"var(--font-mono)"}}>
                <span>Rev E£{s.rev.toFixed(1)}M</span><span>PBT E£{s.pbt.toFixed(1)}M</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="card span-12">
        <div className="card-head"><div><h3>Key driver assumptions</h3><div className="meta" style={{marginTop:3}}>Adjustable inputs to the base case</div></div></div>
        <div className="card-body" style={{padding:0}}>
          <table className="var-table">
            <thead><tr><th style={{paddingLeft:20}}>Driver</th><th className="num">Base</th><th className="num">Bull</th><th className="num" style={{paddingRight:20}}>Bear</th></tr></thead>
            <tbody>{[
              { n:"Trading volume growth", b:"+6%", u:"+12%", d:"−2%" },
              { n:"AUM net flows", b:"+E£1.5B", u:"+E£2.4B", d:"+E£0.6B" },
              { n:"NIM (lending)", b:"6.8%", u:"7.1%", d:"6.3%" },
              { n:"Cost-to-income", b:"42%", u:"40%", d:"45%" },
              { n:"Cost of risk", b:"1.8%", u:"1.4%", d:"2.6%" },
            ].map((r,i)=>(<tr key={i}><td style={{paddingLeft:20}}>{r.n}</td><td className="num">{r.b}</td><td className="num" style={{color:"var(--color-success)"}}>{r.u}</td><td className="num" style={{paddingRight:20, color:"var(--color-danger)"}}>{r.d}</td></tr>))}</tbody>
          </table>
        </div>
      </div>
    </div>
  </ADShell>
);

/* =============================================================
   GENERIC FALLBACK + DISPATCHER
   ============================================================= */
const ADGeneric = ({ a, onBack, onRun }) => {
  const toast = useToast();
  return (
    <ADShell a={a} onBack={onBack} onRun={onRun}>
      <ADKpis items={[
        { label:a.hLabel, val:a.headline, delta:a.hDelta, pos:a.hPos },
        { label:"vs budget", val:"+3.9%", delta:"favourable", pos:true },
        { label:"vs prior year", val:"+12.6%", delta:"YoY", pos:true },
        { label:"Data freshness", val:a.status==="stale"?"5 days":"Today", delta:a.lastRun, pos:a.status!=="stale" },
      ]}/>
      <div className="grid-12">
        <div className="card span-8">
          <div className="card-head"><div><h3>{a.hLabel} — trend</h3><div className="meta" style={{marginTop:3}}>Last 8 periods · {a.dataset}</div></div></div>
          <div className="card-body"><TrendChart data={a.spark.map((v,i)=>({p:["Q2’24","Q3’24","Q4’24","Q1’25","Q2’25","Q3’25","Q4’25","Q1’26"][i], v}))} keys={["v"]} style="area" h={260} formatY={(v)=>a.headline.includes("%")?`${v.toFixed(1)}%`:`${v.toFixed(0)}`} colors={[a.hPos?"var(--chart-1)":"var(--color-danger)"]}/></div>
        </div>
        <div className="card span-4">
          <div className="card-head"><div><h3>Composition</h3></div></div>
          <div className="card-body" style={{display:"flex", justifyContent:"center"}}><Donut data={SEGMENT_MIX} size={160} thickness={24} centerLabel={a.hLabel} centerValue={a.headline}/></div>
        </div>
      </div>
    </ADShell>
  );
};

const AnalysisDetail = ({ id, onBack, onRun }) => {
  const a = (window.ANALYSES || []).find(x => x.id === id);
  if (!a) return null;
  const Page = window.AD_PAGES[id];
  return Page ? <Page a={a} onBack={onBack} onRun={onRun}/> : <ADGeneric a={a} onBack={onBack} onRun={onRun}/>;
};

window.AnalysisDetail = AnalysisDetail;
