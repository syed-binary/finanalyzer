/* =============================================================
   FinAlyzer — AI assistant side panel
   ============================================================= */

const AI_QUICK_PROMPTS = [
  "Why did NPA move?",
  "Draft board commentary",
  "Compare to FY25",
  "Show me cost drivers",
  "Forecast Q2",
];

const AI_REPLIES = {
  "why did npa move?": {
    body: <>
      <p>Net NPA rose <b>22 bps to 1.84%</b> in Q1, driven almost entirely by <b>Cash (Microfinance) unsecured loans</b> in Upper Egypt:</p>
      <div className="ai-citation">
        <div className="row"><span>Microfinance · 2024-H2</span><span style={{color:"var(--color-danger)"}}>+38 bps</span></div>
        <div className="row"><span>Microfinance · 2024-H1</span><span style={{color:"var(--color-warning)"}}>+8 bps</span></div>
        <div className="row"><span>Leasing & factoring</span><span style={{color:"var(--color-success)"}}>−4 bps</span></div>
        <div className="row"><span>Consumer / SME</span><span style={{color:"var(--color-success)"}}>−2 bps</span></div>
        <div className="row"><span>Older books</span><span style={{color:"var(--color-fg-muted)"}}>flat</span></div>
      </div>
      <p style={{marginTop:10}}>Roll-rates on the 2024-H2 vintage spiked in <b>Feb–Mar</b>, coinciding with the seasonal-stress cycle. ECL coverage on this cohort is 6.8%; we recommend a top-up to 8.0% which would add <b>E£1.4M</b> to Stage-3 provisions.</p>
      <table className="ai-mini-table">
        <thead><tr><th>Cohort</th><th className="num">Book (E£M)</th><th className="num">Coverage</th><th className="num">Top-up</th></tr></thead>
        <tbody>
          <tr><td>Microfinance · 2024-H2</td><td className="num">118.4</td><td className="num">6.8%</td><td className="num">+1.4</td></tr>
          <tr><td>Microfinance · 2024-H1</td><td className="num">94.1</td><td className="num">7.2%</td><td className="num">+0.3</td></tr>
        </tbody>
      </table>
      <p style={{marginTop:10, fontSize:11, color:"var(--color-fg-subtle)"}}>
        Source: <span style={{color:"var(--color-brand)"}}>ECL_provisioning_Mar26.xlsx</span>,{" "}
        <span style={{color:"var(--color-brand)"}}>Lending_book_Leasing_Cash_Mar26.xlsx</span>
      </p>
    </>,
    followup: ["Run sensitivity on coverage", "Show vintage curves", "Draft an explanatory note"]
  },
  "draft board commentary": {
    body: <>
      <p>Drafted three paragraphs in your editorial voice — feel free to edit:</p>
      <div style={{background:"var(--color-bg-sunken)", border:"1px solid var(--color-border)", borderRadius:"var(--radius-sm)", padding:"14px 16px", fontSize:12, lineHeight:1.65, color:"var(--color-fg)", marginTop: 10, fontFamily:"var(--font-display)", fontStyle:"italic"}}>
        <p style={{margin:"0 0 10px"}}>Q1 closed with group profit before tax of <b>E£12.4M</b>, ahead of plan by 11.2%. The beat was led by securities brokerage and asset-management fees, which we expect to sustain through Q2 on stronger regional volumes.</p>
        <p style={{margin:"0 0 10px"}}>Asset quality showed early signs of stress in the Cash (Microfinance) 2024-H2 vintage; net NPA moved 22 bps to 1.84%. We are increasing ECL coverage on the cohort to 8.0%, an E£1.4M provision top-up, which is contemplated in our reforecast.</p>
        <p style={{margin:0}}>Cost-to-income improved 180 bps to 42.1%, the lowest in eight quarters. Technology ran E£220k over plan on the Robin platform migration, reversing in Q2.</p>
      </div>
    </>,
    followup: ["Make it shorter", "Add forward look", "Send to Sarah for review"]
  },
  "compare to fy25": {
    body: <>
      <p>Year-over-year, the group picture: <b>revenue +12.6%</b>, <b>PBT +28.8%</b>, <b>AUM +17%</b>. Financial Services led growth; Technology still scaling.</p>
      <table className="ai-mini-table">
        <thead><tr><th>Metric</th><th className="num">Q1 ’26</th><th className="num">Q1 ’25</th><th className="num">Δ</th></tr></thead>
        <tbody>
          <tr><td>Revenue (E£M)</td><td className="num">48.2</td><td className="num">42.8</td><td className="num" style={{color:"var(--color-success)"}}>+12.6%</td></tr>
          <tr><td>OpEx (E£M)</td><td className="num">25.0</td><td className="num">23.4</td><td className="num" style={{color:"var(--color-warning)"}}>+6.8%</td></tr>
          <tr><td>PBT (E£M)</td><td className="num">12.4</td><td className="num">9.6</td><td className="num" style={{color:"var(--color-success)"}}>+29.0%</td></tr>
          <tr><td>Net NPA</td><td className="num">1.84%</td><td className="num">1.42%</td><td className="num" style={{color:"var(--color-danger)"}}>+42 bps</td></tr>
        </tbody>
      </table>
    </>,
    followup: ["Why is Technology dilutive?", "Show quarterly trend", "Open consolidation analysis"]
  },
  default: {
    body: <>
      <p>I've scoped your question to the <b>Q1 2026 group close</b> dataset (14 files, 10 subsidiaries). What would you like to drill into?</p>
      <p style={{fontSize:11, color:"var(--color-fg-subtle)", marginTop:8}}>Try one of the suggested prompts below.</p>
    </>,
    followup: ["Why did NPA move?", "Show cost drivers", "Forecast Q2"]
  },
};

const AiPanel = ({ onClose, selectedCount }) => {
  const [thread, setThread] = React.useState(AI_OPENERS);
  const [input, setInput] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const threadRef = React.useRef(null);

  React.useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [thread]);

  // Render the model's plain/markdown-ish answer as paragraphs + bullet lines.
  const renderAnswer = (text) => (
    <>
      {String(text).split(/\n{2,}/).map((block, bi) => {
        const lines = block.split("\n");
        const isList = lines.every(l => /^\s*[-*•]\s+/.test(l));
        if (isList) {
          return (
            <ul key={bi} style={{margin:"0 0 8px", paddingLeft: 18, fontSize: 12, lineHeight: 1.6}}>
              {lines.map((l, li) => <li key={li}>{l.replace(/^\s*[-*•]\s+/, "")}</li>)}
            </ul>
          );
        }
        return <p key={bi} style={{margin:"0 0 8px"}}>{block}</p>;
      })}
    </>
  );

  const send = async (text) => {
    if (!text.trim() || busy) return;
    const userMsg = { role: "user", body: <p style={{margin:0}}>{text}</p> };
    setInput("");
    setThread(t => [...t, userMsg, { role: "ai", pending: true,
      body: <p style={{margin:0, color:"var(--color-fg-muted)"}}>Thinking…</p> }]);
    setBusy(true);
    try {
      const resp = await window.apiChat(text);
      setThread(t => t.filter(m => !m.pending).concat({ role: "ai", body: renderAnswer(resp.answer) }));
    } catch (e) {
      setThread(t => t.filter(m => !m.pending).concat({ role: "ai",
        body: <p style={{margin:0, color:"var(--color-danger)"}}>Sorry — {String((e && e.message) || e)}</p> }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <aside className="fa-aipanel">
      <div className="ai-head">
        <div className="ttl">
          <div className="ai-glyph"><Icon name="sparkles" size={14}/></div>
          <div>
            <h3>FinAlyzer Assistant</h3>
            <div className="sub">gemini 3.1 · grounded in your files</div>
          </div>
        </div>
        <button className="btn btn-g btn-icon" onClick={onClose} title="Hide panel"><Icon name="panel-right" size={16}/></button>
      </div>

      <div className="ai-thread" ref={threadRef}>
        <div className="scope-pill">
          <Icon name="tag" size={10}/>
          Scope: Q1 2026 group close · 14 files · 10 subsidiaries
        </div>
        {thread.map((m, i) => (
          <div key={i} className={"msg " + m.role}>
            <div className="who">{m.role === "user" ? "You" : "Assistant"}</div>
            <div className="body">{m.body}</div>
            {m.followup && (
              <div className="followup">
                {m.followup.map(f => (
                  <button key={f} onClick={() => send(f)}>{f}</button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="ai-input-wrap">
        <div className="ai-prompts">
          {AI_QUICK_PROMPTS.map(p => (
            <button key={p} onClick={() => send(p)}>{p}</button>
          ))}
        </div>
        <div className="ai-input">
          <textarea rows={1} placeholder="Ask about Q1 close, variance, vintage NPA, forecasts…"
            value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}/>
          <button className="ai-send" onClick={() => send(input)} title="Send"><Icon name="send" size={14}/></button>
        </div>
      </div>
      <div className="ai-foot">
        Answers cite source files. Grounded in your data only — never sent outside your tenant.
      </div>
    </aside>
  );
};

window.AiPanel = AiPanel;
