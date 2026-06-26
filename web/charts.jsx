/* =============================================================
   FinAlyzer — SVG chart primitives
   Hand-rolled, restrained, tabular-aligned.
   ============================================================= */

const CUR = () => (typeof window !== "undefined" && window.__currency) || "E£";

const fmt$ = (v, abbr=true) => {
  const c = CUR();
  if (abbr) {
    if (Math.abs(v) >= 1000) return `${c}${(v/1000).toFixed(1)}B`;
    if (Math.abs(v) >= 1)    return `${c}${v.toFixed(1)}M`;
    return `${c}${(v*1000).toFixed(0)}k`;
  }
  return `${c}${(v*1_000_000).toLocaleString(undefined, {maximumFractionDigits:0})}`;
};

const Spark = ({ data, w=120, h=32, color="var(--color-fg-muted)", fill=false, dashed=false }) => {
  const min = Math.min(...data), max = Math.max(...data);
  const pad = 2;
  const stepX = (w - pad*2) / (data.length - 1);
  const sy = v => h - pad - ((v - min) / (max - min || 1)) * (h - pad*2);
  const points = data.map((v,i) => `${pad + i*stepX},${sy(v)}`).join(" ");
  const area = `M${pad},${h} L${points.replaceAll(" ", " L")} L${w-pad},${h} Z`;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      {fill && <path d={area} fill={color} opacity="0.12"/>}
      <polyline points={points} fill="none" stroke={color} strokeWidth="1.5"
        strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray={dashed ? "3 3" : "0"}/>
      <circle cx={pad + (data.length-1)*stepX} cy={sy(data[data.length-1])} r="2" fill={color}/>
    </svg>
  );
};

/* ---------- Line / Area / Bar trend chart ---------- */
const TrendChart = ({ data, keys, style="area", w=720, h=240, formatY=(v)=>`${v}M`, colors }) => {
  const PADL = 40, PADR = 12, PADT = 12, PADB = 30;
  const iw = w - PADL - PADR;
  const ih = h - PADT - PADB;
  const allVals = data.flatMap(d => keys.map(k => d[k]));
  const max = Math.max(...allVals, 0);
  const min = Math.min(...allVals, 0);
  const range = max - min || 1;
  const stepX = iw / (data.length - 1);
  const sx = i => PADL + i * stepX;
  const sy = v => PADT + ih - ((v - min) / range) * ih;
  // y ticks
  const ticks = 4;
  const tickVals = Array.from({length: ticks+1}, (_,i) => min + (range * i / ticks));
  const ck = (k, i) => (colors && colors[i]) || `var(--chart-${i+1})`;

  return (
    <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{maxWidth: "100%"}}>
      {/* grid */}
      {tickVals.map((v,i) => (
        <line key={i} x1={PADL} x2={w-PADR} y1={sy(v)} y2={sy(v)} className="chart-grid"/>
      ))}
      {/* y labels */}
      {tickVals.map((v,i) => (
        <text key={i} x={PADL - 6} y={sy(v) + 3} textAnchor="end" className="chart-y">{formatY(v)}</text>
      ))}
      {/* x labels */}
      {data.map((d,i) => (
        <text key={i} x={sx(i)} y={h - PADB + 16} textAnchor="middle" className="chart-x">{d.p || d.m || d.label || ""}</text>
      ))}
      {/* series */}
      {keys.map((k, ki) => {
        if (style === "bar") {
          const groupW = stepX * 0.7;
          const barW = groupW / keys.length;
          return data.map((d, i) => {
            const x = sx(i) - groupW/2 + ki*barW;
            const y0 = sy(0), y1 = sy(d[k]);
            return <rect key={`${k}-${i}`} x={x+1} y={Math.min(y0,y1)} width={barW-2}
              height={Math.abs(y1-y0)} fill={ck(k, ki)} opacity="0.92"
              rx="1"/>;
          });
        }
        const pts = data.map((d,i) => `${sx(i)},${sy(d[k])}`).join(" ");
        const area = `M${sx(0)},${sy(0)} L${pts.replaceAll(" "," L")} L${sx(data.length-1)},${sy(0)} Z`;
        return (
          <g key={k}>
            {style === "area" && <path d={area} fill={ck(k, ki)} opacity={ki===0 ? 0.16 : 0.10}/>}
            <polyline points={pts} fill="none" stroke={ck(k, ki)} strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round"/>
            {data.map((d,i) => (
              <circle key={i} cx={sx(i)} cy={sy(d[k])} r={ki===0 ? 3 : 2.5} fill="var(--color-surface)" stroke={ck(k, ki)} strokeWidth="1.5"/>
            ))}
          </g>
        );
      })}
    </svg>
  );
};

/* ---------- Stacked / waterfall-ish bars (Cash flow) ---------- */
const StackedBar = ({ data, w=620, h=240 }) => {
  const PADL = 40, PADR = 12, PADT = 16, PADB = 28;
  const iw = w - PADL - PADR, ih = h - PADT - PADB;
  // pos & neg stacks
  const posMax = Math.max(...data.map(d => Math.max(d.op, 0)));
  const negMin = Math.min(...data.map(d => d.inv + d.fin));
  const max = posMax, min = negMin;
  const range = max - min || 1;
  const stepX = iw / data.length;
  const sy = v => PADT + ih - ((v - min) / range) * ih;
  const sx = i => PADL + i * stepX + stepX/2;
  const ticks = 4;
  const tickVals = Array.from({length: ticks+1}, (_,i) => min + (range * i / ticks));
  const barW = stepX * 0.42;

  // line for ending cash
  const endVals = data.map(d => d.end);
  const eMax = Math.max(...endVals), eMin = Math.min(...endVals);
  const eRange = eMax - eMin || 1;
  const ey = v => PADT + ih - ((v - eMin) / eRange) * (ih * 0.4) - 4;

  return (
    <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{maxWidth: "100%"}}>
      {tickVals.map((v,i) => (
        <g key={i}>
          <line x1={PADL} x2={w-PADR} y1={sy(v)} y2={sy(v)} className="chart-grid"/>
          <text x={PADL-6} y={sy(v)+3} textAnchor="end" className="chart-y">{v >=0 ? `${CUR()}${v.toFixed(0)}M` : `(${Math.abs(v).toFixed(0)})`}</text>
        </g>
      ))}
      <line x1={PADL} x2={w-PADR} y1={sy(0)} y2={sy(0)} stroke="var(--color-fg-faint)" strokeWidth="1"/>
      {data.map((d, i) => {
        const x = sx(i);
        return (
          <g key={i}>
            {/* positive op */}
            <rect x={x - barW} y={sy(d.op)} width={barW*2} height={sy(0) - sy(d.op)} fill="var(--chart-1)" opacity="0.92" rx="1"/>
            {/* inv (neg) */}
            <rect x={x - barW} y={sy(0)} width={barW*2} height={sy(d.inv) - sy(0)} fill="var(--chart-2)" opacity="0.85" rx="1"/>
            {/* fin (neg, stacked below inv) */}
            <rect x={x - barW} y={sy(d.inv)} width={barW*2} height={sy(d.inv + d.fin) - sy(d.inv)} fill="var(--chart-7)" opacity="0.85" rx="1"/>
            <text x={x} y={h - PADB + 14} textAnchor="middle" className="chart-x">{d.m}</text>
          </g>
        );
      })}
      {/* ending cash line */}
      <polyline points={data.map((d,i) => `${sx(i)},${ey(d.end)}`).join(" ")}
        fill="none" stroke="var(--color-fg)" strokeWidth="1.5" strokeDasharray="3 3"/>
      {data.map((d,i) => (
        <circle key={i} cx={sx(i)} cy={ey(d.end)} r="2.5" fill="var(--color-surface)" stroke="var(--color-fg)" strokeWidth="1.4"/>
      ))}
    </svg>
  );
};

/* ---------- Donut ---------- */
const Donut = ({ data, size=180, thickness=22, centerLabel, centerValue }) => {
  const r = size/2, ir = r - thickness;
  const total = data.reduce((s, d) => s + d.val, 0);
  let acc = 0;
  const arc = (val) => {
    const a0 = (acc/total) * Math.PI*2 - Math.PI/2;
    acc += val;
    const a1 = (acc/total) * Math.PI*2 - Math.PI/2;
    const large = (a1 - a0) > Math.PI ? 1 : 0;
    const x0 = r + r * Math.cos(a0), y0 = r + r * Math.sin(a0);
    const x1 = r + r * Math.cos(a1), y1 = r + r * Math.sin(a1);
    const ix0 = r + ir * Math.cos(a0), iy0 = r + ir * Math.sin(a0);
    const ix1 = r + ir * Math.cos(a1), iy1 = r + ir * Math.sin(a1);
    return `M${x0},${y0} A${r},${r} 0 ${large} 1 ${x1},${y1} L${ix1},${iy1} A${ir},${ir} 0 ${large} 0 ${ix0},${iy0} Z`;
  };
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {data.map((d,i) => <path key={i} d={arc(d.val)} fill={d.color}/>)}
      {centerLabel && (
        <>
          <text x={r} y={r - 4} textAnchor="middle" style={{fontFamily:"var(--font-display)", fontSize: 22, fill: "var(--color-fg)"}}>{centerValue}</text>
          <text x={r} y={r + 14} textAnchor="middle" style={{fontFamily:"var(--font-body)", fontSize: 10, fill: "var(--color-fg-muted)", letterSpacing: "0.12em", textTransform: "uppercase"}}>{centerLabel}</text>
        </>
      )}
    </svg>
  );
};

/* ---------- Horizontal bar list (cost centers) ---------- */
const HBars = ({ data, max }) => {
  const m = max || Math.max(...data.map(d => d.val));
  return (
    <div style={{display:"flex", flexDirection:"column", gap:10}}>
      {data.map((d, i) => (
        <div key={i} style={{display:"grid", gridTemplateColumns:"170px 1fr 70px 60px", alignItems:"center", gap:12, fontSize:13}}>
          <div style={{color:"var(--color-fg)"}}>{d.name}</div>
          <div style={{height:8, background:"var(--color-bg-sunken)", borderRadius:1, position:"relative", overflow:"hidden"}}>
            <div style={{position:"absolute", left:0, top:0, bottom:0, width:`${(d.val/m)*100}%`, background:`var(--chart-${(i%8)+1})`, opacity:0.92, borderRadius:1}}></div>
          </div>
          <div style={{fontFamily:"var(--font-mono)", textAlign:"right", color:"var(--color-fg)", fontVariantNumeric:"tabular-nums"}}>{CUR()}{d.val.toFixed(2)}M</div>
          <div style={{fontFamily:"var(--font-mono)", textAlign:"right", fontSize:11, color: d.positive ? "var(--color-success)" : "var(--color-danger)"}}>{d.delta}</div>
        </div>
      ))}
    </div>
  );
};

/* ---------- Variance bar (mini) ---------- */
const VarBar = ({ pct, neg }) => {
  const w = Math.min(Math.abs(pct), 25) / 25 * 60;
  return (
    <span className="var-bar-wrap">
      <span style={{
        fontFamily:"var(--font-mono)", fontSize:11,
        color: neg ? "var(--color-danger)" : "var(--color-success)", minWidth: 56, textAlign:"right"
      }}>{neg ? "−" : "+"}{Math.abs(pct).toFixed(1)}%</span>
      <span className={"var-bar" + (neg ? " neg" : "")} style={{width: w + "px"}}></span>
    </span>
  );
};

Object.assign(window, { Spark, TrendChart, StackedBar, Donut, HBars, VarBar, fmt$ });
