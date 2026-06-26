/* =============================================================
   FinAlyzer — AI assistant side panel
   Real /api/chat integration; keeps quick prompts + seed opener.
   ============================================================= */
import React, { useState, useEffect, useRef } from "react";
import { Icon } from "./Icon.jsx";
import { AI_OPENERS } from "./data.jsx";
import { chat } from "./api.js";

export const AI_QUICK_PROMPTS = [
  "Why did NPA move?",
  "Draft board commentary",
  "Compare to FY25",
  "Show me cost drivers",
  "Forecast Q2",
];

/* Render plain text / lightly markdown-ish answer into paragraphs. */
const AnswerBody = ({ text, refs }) => {
  const paras = (text || "").split(/\n{2,}/).filter((p) => p.trim().length);
  return (
    <>
      {paras.length ? paras.map((p, i) => (
        <p key={i} style={{ margin: i ? "8px 0 0" : 0, whiteSpace: "pre-wrap" }}>{p}</p>
      )) : <p style={{ margin: 0 }}>{text}</p>}
      {refs && refs.length > 0 && (
        <p style={{ marginTop: 10, fontSize: 11, color: "var(--color-fg-subtle)" }}>
          Source:{" "}
          {refs.map((r, i) => (
            <span key={i} style={{ color: "var(--color-brand)" }}>{r}{i < refs.length - 1 ? ", " : ""}</span>
          ))}
        </p>
      )}
    </>
  );
};

export const AiPanel = ({ onClose, datasetId }) => {
  const [thread, setThread] = useState(AI_OPENERS);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const threadRef = useRef(null);

  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [thread, busy]);

  const send = async (text) => {
    if (!text.trim() || busy) return;
    const question = text.trim();
    const userMsg = { role: "user", body: <p style={{ margin: 0 }}>{question}</p> };
    setInput("");
    setThread((t) => [...t, userMsg]);
    setBusy(true);
    try {
      const resp = await chat(datasetId, question);
      setThread((t) => [...t, { role: "ai", body: <AnswerBody text={resp.answer} refs={resp.refs} /> }]);
    } catch (e) {
      setThread((t) => [...t, { role: "ai", body: <p style={{ margin: 0, color: "var(--color-danger)" }}>{e.message || "Something went wrong. Please try again."}</p> }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <aside className="fa-aipanel">
      <div className="ai-head">
        <div className="ttl">
          <div className="ai-glyph"><Icon name="sparkles" size={14} /></div>
          <div>
            <h3>FinAlyzer Assistant</h3>
            <div className="sub">claude · grounded in your files</div>
          </div>
        </div>
        <button className="btn btn-g btn-icon" onClick={onClose} title="Hide panel"><Icon name="panel-right" size={16} /></button>
      </div>

      <div className="ai-thread" ref={threadRef}>
        <div className="scope-pill">
          <Icon name="tag" size={10} />
          Scope: Q1 2026 close · 14 files · 4 entities
        </div>
        {thread.map((m, i) => (
          <div key={i} className={"msg " + m.role}>
            <div className="who">{m.role === "user" ? "You" : "Assistant"}</div>
            <div className="body">{m.body}</div>
            {m.followup && (
              <div className="followup">
                {m.followup.map((f) => (
                  <button key={f} onClick={() => send(f)}>{f}</button>
                ))}
              </div>
            )}
          </div>
        ))}
        {busy && (
          <div className="msg ai">
            <div className="who">Assistant</div>
            <div className="body">
              <span className="ai-typing" style={{ display: "inline-flex", gap: 4, alignItems: "center", color: "var(--color-fg-muted)", fontSize: 12 }}>
                Thinking
                <span className="ai-dots">…</span>
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="ai-input-wrap">
        <div className="ai-prompts">
          {AI_QUICK_PROMPTS.map((p) => (
            <button key={p} onClick={() => send(p)} disabled={busy}>{p}</button>
          ))}
        </div>
        <div className="ai-input">
          <textarea
            rows={1}
            placeholder="Ask about Q1 close, variance, vintage NPA, forecasts…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
          />
          <button className="ai-send" onClick={() => send(input)} title="Send" disabled={busy}><Icon name="send" size={14} /></button>
        </div>
      </div>
      <div className="ai-foot">
        Answers cite source files. Grounded in your data only — never sent outside your tenant.
      </div>
    </aside>
  );
};

export default AiPanel;
