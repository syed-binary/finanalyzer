/* =============================================================
   FinAlyzer — shared UI: toasts, command palette, notifications
   ============================================================= */

/* ---------- Toasts ---------- */
let __toastId = 0;
const ToastCtx = React.createContext(() => {});
const useToast = () => React.useContext(ToastCtx);

const ToastHost = ({ children }) => {
  const [toasts, setToasts] = React.useState([]);
  const push = React.useCallback((msg, opts = {}) => {
    const id = ++__toastId;
    setToasts(t => [...t, { id, msg, icon: opts.icon || "check-circle", tone: opts.tone || "default" }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), opts.duration || 2800);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toast-host">
        {toasts.map(t => (
          <div key={t.id} className={"toast toast-" + t.tone}>
            <Icon name={t.icon} size={15}/>
            <span>{t.msg}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
};

/* ---------- Command palette (search ⌘K) ---------- */
const CommandPalette = ({ open, onClose, onNav, onOpenAnalysis, onUpload, onAsk }) => {
  const [q, setQ] = React.useState("");
  const inputRef = React.useRef(null);
  React.useEffect(() => { if (open) { setQ(""); setTimeout(() => inputRef.current?.focus(), 30); } }, [open]);

  const commands = React.useMemo(() => {
    const nav = [
      { sec: "Go to", label: "Dashboard", icon: "home", run: () => onNav("dashboard") },
      { sec: "Go to", label: "Library", icon: "folder", run: () => onNav("files") },
      { sec: "Go to", label: "Analyses", icon: "bar-chart", run: () => onNav("analyses") },
      { sec: "Go to", label: "Sources", icon: "link", run: () => onNav("connections") },
    ];
    const acts = [
      { sec: "Actions", label: "Upload files", icon: "upload", run: onUpload },
      { sec: "Actions", label: "Ask FinAlyzer", icon: "sparkles", run: onAsk },
    ];
    const ans = (window.ANALYSES || []).map(a => ({
      sec: "Analyses", label: a.name, icon: a.icon, hint: a.headline, run: () => onOpenAnalysis(a.id),
    }));
    const files = (window.FILES || []).slice(0, 40).map(f => ({
      sec: "Files", label: f.name, icon: "file-text", hint: f.period, run: () => onNav("files"),
    }));
    return [...nav, ...acts, ...ans, ...files];
  }, [onNav, onOpenAnalysis, onUpload, onAsk]);

  const filtered = q.trim()
    ? commands.filter(c => c.label.toLowerCase().includes(q.toLowerCase())).slice(0, 12)
    : commands.filter(c => c.sec === "Go to" || c.sec === "Actions");

  if (!open) return null;
  const grouped = {};
  filtered.forEach(c => { (grouped[c.sec] = grouped[c.sec] || []).push(c); });

  const fire = (c) => { c.run && c.run(); onClose(); };

  return (
    <div className="cmd-veil" onClick={onClose}>
      <div className="cmd" onClick={e => e.stopPropagation()}>
        <div className="cmd-input">
          <Icon name="search" size={16} style={{color:"var(--color-fg-muted)"}}/>
          <input ref={inputRef} value={q} onChange={e => setQ(e.target.value)}
            placeholder="Search files, analyses, actions…"
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "Enter" && filtered[0]) fire(filtered[0]);
            }}/>
          <span className="cmd-esc">ESC</span>
        </div>
        <div className="cmd-results">
          {Object.keys(grouped).length === 0 && (
            <div className="cmd-empty">No matches for “{q}”.</div>
          )}
          {Object.entries(grouped).map(([sec, items]) => (
            <div key={sec} className="cmd-group">
              <div className="cmd-group-label">{sec}</div>
              {items.map((c, i) => (
                <div key={i} className="cmd-item" onClick={() => fire(c)}>
                  <Icon name={c.icon} size={15} className="cmd-item-ico"/>
                  <span className="cmd-item-label">{c.label}</span>
                  {c.hint && <span className="cmd-item-hint">{c.hint}</span>}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ---------- Notifications dropdown ---------- */
const NOTIFS = [
  { icon: "alert", tone: "warning", title: "Microfinance ECL above threshold", time: "12 min ago", body: "Cash (Microfinance) Stage-3 +23% QoQ." },
  { icon: "check-circle", tone: "success", title: "Q1 group close completed", time: "2 hr ago", body: "14 files reconciled across 10 subsidiaries." },
  { icon: "upload", tone: "info", title: "3 files auto-ingested", time: "8 min ago", body: "Email-in · finance-drop@beltone" },
  { icon: "bar-chart", tone: "info", title: "Budget vs Actual ready", time: "Yesterday", body: "5 lines flagged for commentary." },
];

const NotifPanel = ({ open, onClose, onSeeAll }) => {
  if (!open) return null;
  return (
    <>
      <div className="dropdown-veil" onClick={onClose}></div>
      <div className="notif-panel">
        <div className="notif-head">
          <span>Notifications</span>
          <button className="notif-clear" onClick={onClose}>Mark all read</button>
        </div>
        <div className="notif-list">
          {NOTIFS.map((n, i) => (
            <div key={i} className="notif-item" onClick={() => { onSeeAll(); onClose(); }}>
              <span className={"notif-ico " + n.tone}><Icon name={n.icon} size={14}/></span>
              <div style={{flex:1, minWidth:0}}>
                <div className="notif-title">{n.title}</div>
                <div className="notif-body">{n.body}</div>
                <div className="notif-time">{n.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

Object.assign(window, { ToastHost, useToast, CommandPalette, NotifPanel });
