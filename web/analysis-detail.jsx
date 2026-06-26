/* =============================================================
   FinAlyzer — Analysis detail: shared shell + helpers + registry
   Bespoke page per analysis id in window.AD_PAGES[id].
   ============================================================= */

window.AD_PAGES = window.AD_PAGES || {};

/* ---------- shared header + KPI strip ---------- */
const ADHeader = ({ a, onBack, onRun, extra }) => {
  const toast = useToast();
  return (
    <div className="fa-page-head" style={{alignItems:"flex-start"}}>
      <div>
        <div className="eye">
          <span style={{color:"var(--color-brand)", cursor:"pointer"}} onClick={onBack}>Analyses</span>
          <span style={{margin:"0 8px", color:"var(--color-fg-faint)"}}>›</span>
          <span>{a.name}</span>
        </div>
        <h1>{a.name}</h1>
        <div className="sub">{a.desc}</div>
      </div>
      <div className="fa-actions-row">
        {extra}
        <span className={"pill " + (a.status === "attention" ? "pill-warning" : a.status === "stale" ? "pill-neutral" : "pill-success")}>
          {a.status === "attention" && <Icon name="alert" size={10}/>}
          {a.status === "current" && <Icon name="check" size={10}/>}
          {a.status === "stale" && <Icon name="clock" size={10}/>}
          {a.status[0].toUpperCase() + a.status.slice(1)}
        </span>
        <button className="btn btn-s btn-sm" onClick={() => onRun()}><Icon name="refresh" size={14}/> Re-run</button>
        <button className="btn btn-s btn-sm" onClick={() => toast(a.name + " exported to Excel.", { icon: "download" })}><Icon name="download" size={14}/> Export</button>
      </div>
    </div>
  );
};

const ADKpis = ({ items }) => (
  <div className="kpis" style={{gridTemplateColumns:`repeat(${items.length}, 1fr)`}}>
    {items.map((k, i) => (
      <div key={i} className="kpi">
        <div className="k-label">{k.label}</div>
        <div className="k-row"><div className="k-val" style={{fontSize: (k.val.length > 8 ? 24 : undefined)}}>{k.val}</div></div>
        <div className="k-row"><span className={"k-delta " + (k.pos ? "pos" : k.pos === false ? "neg" : "")} style={k.pos===null?{color:"var(--color-fg-subtle)"}:{}}>{k.delta}</span>{k.vs && <span className="k-vs">{k.vs}</span>}</div>
      </div>
    ))}
  </div>
);

const ADBanner = ({ tone="brand", icon="sparkles", children, action }) => {
  const bg = tone === "danger" ? "var(--color-danger-subtle)" : tone === "warning" ? "var(--color-warning-subtle)" : "var(--color-brand-subtle)";
  const bc = tone === "danger" ? "rgba(155,44,44,0.18)" : tone === "warning" ? "rgba(184,134,44,0.22)" : "rgba(45,87,64,0.18)";
  const ic = tone === "danger" ? "var(--color-danger)" : tone === "warning" ? "var(--color-warning)" : "var(--av-cognac-400)";
  return (
    <div className="insight-banner" style={{background:bg, borderColor:bc, borderLeftColor: tone==="danger"?"var(--color-danger)":tone==="warning"?"var(--color-warning)":"var(--color-brand)"}}>
      <div className="ai-mark" style={{background:"var(--av-forest-900)", color:ic}}><Icon name={icon} size={16}/></div>
      <div className="ib-body">{children}</div>
      {action && <div style={{display:"flex", gap:8, flexShrink:0}}>{action}</div>}
    </div>
  );
};

/* mini waterfall for cash / bridges */
const Waterfall = ({ data, w=720, h=240, unit="M" }) => {
  const PADL=44, PADR=12, PADT=16, PADB=30, iw=w-PADL-PADR, ih=h-PADT-PADB;
  let running=0; const tops=[];
  data.forEach(d=>{ if(d.kind==="anchor"){tops.push({base:0,top:d.val,val:d.val});running=d.val;} else {const base=running;running+=d.val;tops.push({base:Math.min(base,running),top:Math.max(base,running),val:d.val});} });
  const max=Math.max(...tops.map(t=>t.top))*1.05, min=0;
  const stepX=iw/data.length, bw=stepX*0.5;
  const sy=v=>PADT+ih-((v-min)/(max-min))*ih, sx=i=>PADL+i*stepX+stepX/2;
  const ticks=4, tv=Array.from({length:ticks+1},(_,i)=>min+(max-min)*i/ticks);
  return (
    <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{maxWidth:"100%"}}>
      {tv.map((v,i)=>(<g key={i}><line x1={PADL} x2={w-PADR} y1={sy(v)} y2={sy(v)} className="chart-grid"/><text x={PADL-6} y={sy(v)+3} textAnchor="end" className="chart-y">E£{v.toFixed(0)}{unit}</text></g>))}
      {data.map((d,i)=>{
        const t=tops[i]; const color=d.kind==="anchor"?"var(--chart-3)":d.kind==="pos"?"var(--chart-1)":"var(--chart-2)";
        return (<g key={i}>
          <rect x={sx(i)-bw/2} y={sy(t.top)} width={bw} height={Math.max(2,sy(t.base)-sy(t.top))} fill={color} opacity="0.92" rx="1"/>
          <text x={sx(i)} y={sy(t.top)-5} textAnchor="middle" className="chart-y" style={{fontSize:10}}>{d.val>0&&d.kind!=="anchor"?"+":""}{d.val.toFixed(0)}</text>
          <text x={sx(i)} y={h-PADB+16} textAnchor="middle" className="chart-x">{d.label}</text>
        </g>);
      })}
    </svg>
  );
};

/* horizontal compare bars (assets/liabilities) */
const StackRow = ({ data, total }) => {
  const t = total || data.reduce((s,d)=>s+d.val,0);
  return (
    <div>
      <div className="aging-bar" style={{height:32}}>
        {data.map((d,i)=>(<div key={i} style={{background:d.color, width:`${(d.val/t)*100}%`}}>{(d.val/t)>0.08?`${Math.round((d.val/t)*100)}%`:""}</div>))}
      </div>
      <div style={{display:"flex", flexDirection:"column", gap:8, marginTop:14}}>
        {data.map((d,i)=>(
          <div key={i} style={{display:"grid", gridTemplateColumns:"14px 1fr auto", gap:10, alignItems:"center", fontSize:13}}>
            <span style={{width:11,height:11,background:d.color,borderRadius:2}}></span>
            <span style={{color:"var(--color-fg)"}}>{d.name}</span>
            <span style={{fontFamily:"var(--font-mono)", color:"var(--color-fg-muted)"}}>E£{(d.val/1000).toFixed(2)}B</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const ADShell = ({ a, onBack, onRun, headerExtra, children }) => (
  <div>
    <ADHeader a={a} onBack={onBack} onRun={onRun} extra={headerExtra}/>
    <div className="dash">{children}</div>
  </div>
);

/* =============================================================
   LENDING BOOK QUALITY (risk)
   ============================================================= */
window.AD_PAGES.loan = ({ a, onBack, onRun }) => {
  const toast = useToast();
  const vint = [
    { v: "Microfinance · 2024-H2", val: 4.2, color: "var(--color-danger)" },
    { v: "Microfinance · 2024-H1", val: 2.1, color: "var(--chart-2)" },
    { v: "Leasing & factoring",    val: 1.4, color: "var(--chart-4)" },
    { v: "Consumer finance",       val: 1.1, color: "var(--chart-6)" },
    { v: "Older books",            val: 0.6, color: "var(--chart-8)" },
  ];
  const npaTrend = [1.50,1.55,1.60,1.62,1.68,1.74,1.78,1.84].map((v,i)=>({p:["Q2’24","Q3’24","Q4’24","Q1’25","Q2’25","Q3’25","Q4’25","Q1’26"][i], v}));
  const roll = [
    { stage: "Current → 30 dpd", q4: "2.1%", q1: "2.6%", dir: "up" },
    { stage: "30 → 60 dpd",      q4: "18.4%", q1: "22.1%", dir: "up" },
    { stage: "60 → 90 dpd",      q4: "31.2%", q1: "34.8%", dir: "up" },
    { stage: "90+ → Stage 3",    q4: "62.0%", q1: "61.4%", dir: "down" },
    { stage: "Cure rate",        q4: "8.2%", q1: "7.1%", dir: "down" },
  ];
  return (
    <ADShell a={a} onBack={onBack} onRun={onRun}>
      <ADBanner tone="danger" icon="alert"
        action={<button className="btn btn-s btn-sm" onClick={()=>toast("Provision top-up of E£1.4M drafted for approval.",{icon:"edit"})}>Draft top-up</button>}>
        <b>Net NPA breached the 1.75% internal threshold.</b> Driven by <b>Cash (Microfinance)</b> 2024-H2 unsecured in Upper Egypt. ECL coverage on the cohort is 6.8%; a top-up to 8.0% adds <span className="num">E£1.4M</span> to Stage-3 provisions.
      </ADBanner>
      <ADKpis items={[
        { label:"Net NPA ratio", val:"1.84%", delta:"+22 bps", pos:false, vs:"vs Q4" },
        { label:"Stage-3 (NPA)", val:"2.18%", delta:"+30 bps", pos:false, vs:"vs Q4" },
        { label:"ECL coverage", val:"4.2%", delta:"+10 bps", pos:true, vs:"vs Q4" },
        { label:"Gross lending book", val:"E£1.84B", delta:"+4.1%", pos:true, vs:"vs Q4" },
      ]}/>
      <div className="grid-12">
        <div className="card span-7">
          <div className="card-head"><div><h3>Net NPA ratio — last 8 quarters</h3><div className="meta" style={{marginTop:3}}>Group consolidated · threshold 1.75%</div></div></div>
          <div className="card-body"><TrendChart data={npaTrend} keys={["v"]} style="area" h={240} formatY={(v)=>`${v.toFixed(2)}%`} colors={["var(--color-danger)"]}/></div>
        </div>
        <div className="card span-5">
          <div className="card-head"><div><h3>NPA migration by vintage</h3><div className="meta" style={{marginTop:3}}>Stage-3 contribution, % of cohort</div></div><span className="pill pill-warning">Watch</span></div>
          <div className="card-body">
            {vint.map((row,i)=>(
              <div key={i} style={{display:"grid", gridTemplateColumns:"170px 1fr 48px", gap:10, alignItems:"center", marginBottom:12, fontSize:13}}>
                <span style={{color:"var(--color-fg)"}}>{row.v}</span>
                <div style={{height:8, background:"var(--color-bg-sunken)", borderRadius:1, overflow:"hidden"}}><div style={{width:`${(row.val/5)*100}%`, background:row.color, height:"100%"}}></div></div>
                <span style={{fontFamily:"var(--font-mono)", textAlign:"right", color:"var(--color-fg-muted)"}}>{row.val.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card span-12">
          <div className="card-head"><div><h3>Roll-rate matrix — Q1 vs Q4</h3><div className="meta" style={{marginTop:3}}>Probability of migrating to the next delinquency bucket</div></div></div>
          <div className="card-body" style={{padding:0}}>
            <table className="var-table">
              <thead><tr><th style={{paddingLeft:20}}>Transition</th><th className="num">Q4 2025</th><th className="num">Q1 2026</th><th className="num" style={{paddingRight:20}}>Direction</th></tr></thead>
              <tbody>{roll.map((r,i)=>(
                <tr key={i}><td style={{paddingLeft:20}}>{r.stage}</td><td className="num" style={{color:"var(--color-fg-muted)"}}>{r.q4}</td><td className="num">{r.q1}</td>
                <td className="num" style={{paddingRight:20}}><span style={{color:r.dir==="up"?"var(--color-danger)":"var(--color-success)", display:"inline-flex", alignItems:"center", gap:4, justifyContent:"flex-end"}}><Icon name={r.dir==="up"?"trending-up":"trending-down"} size={13}/>{r.dir==="up"?"Deteriorating":"Improving"}</span></td></tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      </div>
    </ADShell>
  );
};

/* =============================================================
   GROUP P&L (statements)
   ============================================================= */
window.AD_PAGES.pl = ({ a, onBack, onRun }) => {
  const vColor = { fs:"var(--chart-1)", nbfi:"var(--chart-2)", tech:"var(--chart-8)" };
  return (
    <ADShell a={a} onBack={onBack} onRun={onRun}>
      <ADKpis items={[
        { label:"Total revenue", val:"E£48.2M", delta:"+12.6%", pos:true, vs:"YoY" },
        { label:"Operating expense", val:"E£20.3M", delta:"+4.7%", pos:false, vs:"vs budget" },
        { label:"Profit before tax", val:"E£12.4M", delta:"+11.2%", pos:true, vs:"vs plan" },
        { label:"Net margin", val:"25.7%", delta:"+260 bps", pos:true, vs:"YoY" },
      ]}/>
      <div className="grid-12">
        <div className="card span-7">
          <div className="card-head"><div><h3>Income statement — Q1 2026</h3><div className="meta" style={{marginTop:3}}>Consolidated · E£M · % of revenue</div></div></div>
          <div className="card-body" style={{padding:0}}>
            <table className="var-table">
              <thead><tr><th style={{paddingLeft:20}}>Line item</th><th className="num">E£M</th><th className="num" style={{paddingRight:20}}>% rev</th></tr></thead>
              <tbody>{PL_STATEMENT.map((r,i)=>{
                const sub=r.kind==="subtotal", tot=r.kind==="total";
                return (<tr key={i} className={tot?"total":""} style={sub?{background:"var(--color-bg-sunken)"}:{}}>
                  <td style={{paddingLeft:r.level===1?36:20, fontWeight:sub||tot?600:400}}>{r.name}</td>
                  <td className="num" style={{fontWeight:sub||tot?600:400, color:r.val<0?"var(--color-fg-muted)":"var(--color-fg)"}}>{r.val<0?`(${Math.abs(r.val).toFixed(2)})`:r.val.toFixed(2)}</td>
                  <td className="num" style={{paddingRight:20, color:"var(--color-fg-muted)", fontWeight:sub||tot?600:400}}>{r.pct.toFixed(1)}%</td>
                </tr>);
              })}</tbody>
            </table>
          </div>
        </div>
        <div className="card span-5">
          <div className="card-head"><div><h3>Revenue, OpEx &amp; profit</h3><div className="meta" style={{marginTop:3}}>Last 8 quarters · E£M</div></div></div>
          <div className="card-body">
            <TrendChart data={REVENUE_TREND} keys={["revenue","opex","profit"]} style="area" h={200} formatY={(v)=>`${v.toFixed(0)}`} colors={["var(--chart-1)","var(--chart-2)","var(--chart-4)"]}/>
            <div className="legend" style={{marginTop:10}}><span><span className="dot" style={{background:"var(--chart-1)"}}></span>Revenue</span><span><span className="dot" style={{background:"var(--chart-2)"}}></span>OpEx</span><span><span className="dot" style={{background:"var(--chart-4)"}}></span>Profit</span></div>
          </div>
        </div>
        <div className="card span-12">
          <div className="card-head"><div><h3>Contribution by subsidiary</h3><div className="meta" style={{marginTop:3}}>Revenue, PBT and margin · 10 entities</div></div></div>
          <div className="card-body" style={{padding:0}}>
            <table className="var-table">
              <thead><tr><th style={{paddingLeft:20}}>Subsidiary</th><th className="num">Revenue</th><th className="num">PBT</th><th className="num">Margin</th><th style={{paddingRight:20, width:"30%"}}>Share of revenue</th></tr></thead>
              <tbody>{SUBSIDIARY_PL.map((s,i)=>(
                <tr key={i}>
                  <td style={{paddingLeft:20, display:"flex", alignItems:"center", gap:8}}><span style={{width:8,height:8,borderRadius:2,background:vColor[s.vertical]}}></span>{s.name}</td>
                  <td className="num">E£{s.rev.toFixed(1)}M</td>
                  <td className="num">E£{s.pbt.toFixed(1)}M</td>
                  <td className="num" style={{color:"var(--color-fg-muted)"}}>{s.margin.toFixed(1)}%</td>
                  <td style={{paddingRight:20}}><div style={{height:6, background:"var(--color-bg-sunken)", borderRadius:1, overflow:"hidden"}}><div style={{width:`${(s.rev/14.6)*100}%`, height:"100%", background:vColor[s.vertical]}}></div></div></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      </div>
    </ADShell>
  );
};

/* =============================================================
   CASH FLOW (statements)
   ============================================================= */
window.AD_PAGES.cf = ({ a, onBack, onRun }) => (
  <ADShell a={a} onBack={onBack} onRun={onRun}>
    <ADKpis items={[
      { label:"Operating cash flow", val:"E£22.9M", delta:"+8.4%", pos:true, vs:"QoQ" },
      { label:"Investing", val:"−E£9.1M", delta:"capex + funds", pos:null },
      { label:"Financing", val:"−E£10.0M", delta:"debt service", pos:null },
      { label:"Closing cash", val:"E£84.6M", delta:"−E£3.2M", pos:false, vs:"vs Q4" },
    ]}/>
    <div className="grid-12">
      <div className="card span-12">
        <div className="card-head"><div><h3>Cash bridge — Q1 2026</h3><div className="meta" style={{marginTop:3}}>Opening to closing group cash · E£M</div></div></div>
        <div className="card-body"><Waterfall data={CASH_BRIDGE} h={260}/></div>
      </div>
      <div className="card span-7">
        <div className="card-head"><div><h3>Monthly cash flow</h3><div className="meta" style={{marginTop:3}}>Operating · investing · financing &amp; closing</div></div></div>
        <div className="card-body">
          <StackedBar data={CASH_FLOW}/>
          <div className="legend" style={{marginTop:12, gap:18}}><span><span className="dot" style={{background:"var(--chart-1)"}}></span>Operating</span><span><span className="dot" style={{background:"var(--chart-2)"}}></span>Investing</span><span><span className="dot" style={{background:"var(--chart-7)"}}></span>Financing</span><span><span className="dot" style={{background:"var(--color-fg)", borderRadius:999}}></span>Closing</span></div>
        </div>
      </div>
      <div className="card span-5">
        <div className="card-head"><div><h3>Liquidity &amp; coverage</h3></div></div>
        <div className="card-body">
          {[
            { k:"Cash & equivalents", v:"E£84.6M" },
            { k:"Undrawn facilities", v:"E£42.0M" },
            { k:"Liquidity coverage ratio", v:"148%" },
            { k:"Net debt / equity", v:"0.97x" },
            { k:"Days cash on hand", v:"118 days" },
          ].map((r,i)=>(
            <div key={i} style={{display:"flex", justifyContent:"space-between", padding:"12px 0", borderTop:i?"1px solid var(--color-border)":"none", fontSize:13}}>
              <span style={{color:"var(--color-fg-muted)"}}>{r.k}</span>
              <span style={{fontFamily:"var(--font-mono)", fontVariantNumeric:"tabular-nums"}}>{r.v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </ADShell>
);

/* =============================================================
   BALANCE SHEET (statements)
   ============================================================= */
window.AD_PAGES.bs = ({ a, onBack, onRun }) => (
  <ADShell a={a} onBack={onBack} onRun={onRun}>
    <ADKpis items={[
      { label:"Total assets", val:"E£4.70B", delta:"+4.1%", pos:true, vs:"vs Q4" },
      { label:"Total liabilities", val:"E£3.27B", delta:"+3.4%", pos:null },
      { label:"Total equity", val:"E£1.43B", delta:"+6.2%", pos:true, vs:"vs Q4" },
      { label:"Capital adequacy", val:"18.4%", delta:"+40 bps", pos:true, vs:"vs Q4" },
    ]}/>
    <div className="grid-12">
      <div className="card span-6">
        <div className="card-head"><div><h3>Assets</h3><div className="meta" style={{marginTop:3}}>E£4.70B total</div></div></div>
        <div className="card-body"><StackRow data={BS_ASSETS}/></div>
      </div>
      <div className="card span-6">
        <div className="card-head"><div><h3>Liabilities &amp; equity</h3><div className="meta" style={{marginTop:3}}>E£4.70B total</div></div></div>
        <div className="card-body"><StackRow data={BS_LIABS}/></div>
      </div>
      <div className="card span-12">
        <div className="card-head"><div><h3>Position movement — Mar vs Dec</h3><div className="meta" style={{marginTop:3}}>Key lines, FX-adjusted</div></div></div>
        <div className="card-body" style={{padding:0}}>
          <table className="var-table">
            <thead><tr><th style={{paddingLeft:20}}>Line</th><th className="num">Mar 2026</th><th className="num">Dec 2025</th><th className="num" style={{paddingRight:20}}>Movement</th></tr></thead>
            <tbody>{[
              { n:"Net lending book", a:1840, b:1768, },
              { n:"Investments & funds", a:980, b:932 },
              { n:"Cash & equivalents", a:846, b:878 },
              { n:"Borrowings", a:2240, b:2186 },
              { n:"Total equity", a:1432, b:1348 },
            ].map((r,i)=>{ const d=((r.a-r.b)/r.b)*100; return (
              <tr key={i}><td style={{paddingLeft:20}}>{r.n}</td><td className="num">E£{(r.a/1000).toFixed(2)}B</td><td className="num" style={{color:"var(--color-fg-muted)"}}>E£{(r.b/1000).toFixed(2)}B</td>
              <td className="num" style={{paddingRight:20, color:d>=0?"var(--color-success)":"var(--color-danger)"}}>{d>=0?"+":""}{d.toFixed(1)}%</td></tr>
            );})}</tbody>
          </table>
        </div>
      </div>
    </div>
  </ADShell>
);

/* =============================================================
   GROUP CONSOLIDATION (statements)
   ============================================================= */
window.AD_PAGES.cons = ({ a, onBack, onRun }) => {
  const vColor = { fs:"var(--chart-1)", nbfi:"var(--chart-2)", tech:"var(--chart-8)" };
  const vTotals = VERTICALS.map(v => ({ ...v, rev: SUBSIDIARY_PL.filter(s=>s.vertical===v.id).reduce((s,x)=>s+x.rev,0) }));
  return (
    <ADShell a={a} onBack={onBack} onRun={onRun}>
      <ADKpis items={[
        { label:"Consolidated entities", val:"10", delta:"3 verticals", pos:null },
        { label:"IC eliminations", val:"E£8.4M", delta:"42 entries", pos:null },
        { label:"Minority interest", val:"E£1.2M", delta:"BVC, Robin", pos:null },
        { label:"FX translation (CTA)", val:"−E£0.9M", delta:"USD/AED", pos:false },
      ]}/>
      <div className="grid-12">
        <div className="card span-8">
          <div className="card-head"><div><h3>Subsidiary contribution to group PBT</h3><div className="meta" style={{marginTop:3}}>Before eliminations · E£M</div></div></div>
          <div className="card-body" style={{padding:0}}>
            <table className="var-table">
              <thead><tr><th style={{paddingLeft:20}}>Subsidiary</th><th>Vertical</th><th className="num">Revenue</th><th className="num">PBT</th><th className="num" style={{paddingRight:20}}>Group %</th></tr></thead>
              <tbody>{SUBSIDIARY_PL.map((s,i)=>(
                <tr key={i}><td style={{paddingLeft:20}}>{s.name}</td>
                <td><span style={{display:"inline-flex", alignItems:"center", gap:6, color:"var(--color-fg-muted)", fontSize:12}}><span style={{width:8,height:8,borderRadius:2,background:vColor[s.vertical]}}></span>{VERTICALS.find(v=>v.id===s.vertical).short}</span></td>
                <td className="num">E£{s.rev.toFixed(1)}M</td><td className="num">E£{s.pbt.toFixed(1)}M</td>
                <td className="num" style={{paddingRight:20, color:"var(--color-fg-muted)"}}>{((s.pbt/14.4)*100).toFixed(0)}%</td></tr>
              ))}</tbody>
            </table>
          </div>
        </div>
        <div className="card span-4">
          <div className="card-head"><div><h3>Revenue by vertical</h3></div></div>
          <div className="card-body" style={{display:"flex", flexDirection:"column", alignItems:"center", gap:16}}>
            <Donut data={vTotals.map(v=>({name:v.short, val:v.rev, color:vColor[v.id]}))} size={170} thickness={26} centerLabel="Group" centerValue="E£48.2M"/>
            <div style={{width:"100%", display:"flex", flexDirection:"column", gap:10, fontSize:13}}>
              {vTotals.map((v,i)=>(<div key={i} style={{display:"grid", gridTemplateColumns:"12px 1fr auto", gap:8, alignItems:"center"}}><span style={{width:10,height:10,background:vColor[v.id],borderRadius:2}}></span><span>{v.label}</span><span style={{fontFamily:"var(--font-mono)", color:"var(--color-fg-muted)"}}>E£{v.rev.toFixed(1)}M</span></div>))}
            </div>
          </div>
        </div>
        <div className="card span-12">
          <div className="card-head"><div><h3>Intercompany eliminations</h3><div className="meta" style={{marginTop:3}}>Largest entries removed in consolidation</div></div></div>
          <div className="card-body" style={{padding:0}}>
            <table className="var-table">
              <thead><tr><th style={{paddingLeft:20}}>From → To</th><th>Nature</th><th className="num" style={{paddingRight:20}}>Amount</th></tr></thead>
              <tbody>{[
                { f:"Holding → Brokerage", n:"Management fee", v:3.2 },
                { f:"Asset Mgmt → Holding", n:"Dividend", v:2.1 },
                { f:"Leasing → SME", n:"Intercompany funding", v:1.8 },
                { f:"Robin → all", n:"Platform licence", v:0.9 },
                { f:"Other", n:"Sundry", v:0.4 },
              ].map((r,i)=>(<tr key={i}><td style={{paddingLeft:20}}>{r.f}</td><td style={{color:"var(--color-fg-muted)"}}>{r.n}</td><td className="num" style={{paddingRight:20}}>E£{r.v.toFixed(1)}M</td></tr>))}</tbody>
            </table>
          </div>
        </div>
      </div>
    </ADShell>
  );
};
