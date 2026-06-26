/* =============================================================
   FinAlyzer — Upload / Connect source modal
   ============================================================= */

const CONNECTORS = [
  { id: "od", name: "OneDrive / SharePoint", desc: "Microsoft 365 — sync entire folders, with Excel cell-level deep links.",
    color: "#2C5282", connected: true, last: "14 min ago" },
  { id: "gd", name: "Google Drive",          desc: "Google Workspace — link Sheets and Drive folders.",
    color: "#A87E45", connected: false },
  { id: "dx", name: "Dropbox Business",      desc: "Sync entire team folders and individual files.",
    color: "#2D5740", connected: false },
  { id: "lf", name: "Local folder sync",     desc: "Watch a path on your machine for new and updated files.",
    color: "#1F4030", connected: true, last: "2 min ago · 247 files" },
  { id: "em", name: "Email-in address",      desc: "Forward attachments to finance-drop@beltone.in.",
    color: "#6B4D2C", connected: true, last: "8 min ago · 43 this month" },
  { id: "sftp", name: "SFTP / Network share",desc: "Pull from any SFTP or SMB-mounted share on a schedule.",
    color: "#7A766C", connected: false },
];

const UploadModal = ({ onClose, onIngest }) => {
  const toast = useToast();
  const [tab, setTab] = React.useState("upload");
  const [hot, setHot] = React.useState(false);
  const [progress, setProgress] = React.useState(null);
  const [error, setError] = React.useState(null);
  const [destFolder, setDestFolder] = React.useState("fy26-q1");
  const fileRef = React.useRef(null);

  const pick = () => fileRef.current && fileRef.current.click();
  const fmtSize = (b) => `${(b / 1048576).toFixed(1)} MB`;

  // Real upload: POST the chosen file to the backend, hydrate the dashboard
  // from the returned analysis, then hand off to the App (onIngest).
  const handleFiles = async (fileList) => {
    const file = fileList && fileList[0];
    if (!file) return;
    setError(null);
    setProgress({ list: [{ name: file.name, size: fmtSize(file.size), pct: 35, done: false }] });
    try {
      const resp = await window.apiAnalyze(file);
      setProgress({ list: [{ name: file.name, size: fmtSize(file.size), pct: 100, done: true }] });
      window.applyAnalysis(resp.analysis);
      const via = resp.source === "vertex" ? `analysed with ${resp.model}` : "analysed (heuristic)";
      toast(`${file.name} — ${via}.`, { icon: "check" });
      setTimeout(() => { onIngest && onIngest(resp); onClose(); }, 550);
    } catch (e) {
      setError(String((e && e.message) || e));
      setProgress(null);
    }
  };

  const startUpload = () => pick();

  return (
    <div className="modal-veil" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div style={{fontSize:10, letterSpacing:"0.16em", textTransform:"uppercase", color:"var(--color-fg-muted)", fontWeight:500, marginBottom:6}}>INGEST DATA</div>
            <h2>Add files to FinAlyzer</h2>
          </div>
          <button className="btn btn-g btn-icon" onClick={onClose}><Icon name="x" size={18}/></button>
        </div>
        <div className="modal-tabs">
          <button className={tab === "upload" ? "on" : ""} onClick={() => setTab("upload")}>Upload</button>
          <button className={tab === "connect" ? "on" : ""} onClick={() => setTab("connect")}>Connect a source</button>
          <button className={tab === "email" ? "on" : ""} onClick={() => setTab("email")}>Email-in</button>
        </div>

        <div className="modal-body">
          {tab === "upload" && (
            <>
              {!progress ? (
                <>
                  <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv,.pdf"
                    style={{ display: "none" }}
                    onChange={(e) => handleFiles(e.target.files)}/>
                  {error && (
                    <div style={{marginBottom:14, padding:"10px 14px", borderRadius:"var(--radius-sm)",
                      background:"var(--color-danger-subtle, #fdecea)", color:"var(--color-danger)",
                      border:"1px solid var(--color-danger)", fontSize:12}}>
                      <Icon name="x-circle" size={12} style={{verticalAlign:"middle", marginRight:6}}/>
                      {error}
                    </div>
                  )}
                  <div className={"dropzone" + (hot ? " hot" : "")}
                    onClick={pick}
                    onDragOver={(e) => { e.preventDefault(); setHot(true); }}
                    onDragLeave={() => setHot(false)}
                    onDrop={(e) => { e.preventDefault(); setHot(false); handleFiles(e.dataTransfer.files); }}>
                    <div style={{
                      display:"inline-flex", width:48, height:48,
                      background:"var(--color-brand-subtle)", color:"var(--color-brand)",
                      borderRadius:999, alignItems:"center", justifyContent:"center"
                    }}>
                      <Icon name="upload" size={22}/>
                    </div>
                    <h3>Drop an Excel file here</h3>
                    <p>or <a style={{color:"var(--color-brand)", cursor:"pointer"}} onClick={(e) => { e.stopPropagation(); pick(); }}>browse</a> · supports .xlsx · .csv · .xls · .pdf · up to 200 MB</p>
                    <p style={{marginTop: 12, fontSize: 11, color:"var(--color-fg-subtle)"}}>
                      FinAlyzer parses the workbook and extracts your KPIs, trends and anomalies automatically.
                    </p>
                  </div>
                  <div style={{marginTop: 20, display:"grid", gridTemplateColumns:"1fr 1fr", gap: 14}}>
                    <div>
                      <label className="av-label">Destination folder</label>
                      <select className="av-input" value={destFolder} onChange={e => setDestFolder(e.target.value)}>
                        <option value="fy26-q1">FY 2026 / Q1 (Jan – Mar)</option>
                        <option value="fy26-q2">FY 2026 / Q2 (Apr – Jun)</option>
                        <option value="budget-rf">Budget / Rolling forecasts</option>
                        <option value="audit">Audit &amp; compliance</option>
                      </select>
                    </div>
                    <div>
                      <label className="av-label">Period tag</label>
                      <select className="av-input" defaultValue="auto">
                        <option value="auto">Auto-detect from filename</option>
                        <option>Q1 2026</option><option>Q2 2026</option>
                        <option>Mar 2026</option><option>Apr 2026</option>
                      </select>
                    </div>
                  </div>
                </>
              ) : (
                <div>
                  <div style={{fontSize: 12, color:"var(--color-fg-muted)", marginBottom: 14}}>Uploading {progress.list.length} files to <b style={{color:"var(--color-fg)"}}>FY 2026 / Q1</b>…</div>
                  {progress.list.map((f, i) => (
                    <div key={i} style={{padding:"10px 0", borderBottom: i < progress.list.length-1 ? "1px solid var(--color-border)" : "none"}}>
                      <div style={{display:"flex", alignItems:"center", gap:10, fontSize:13}}>
                        <Icon name={f.name.endsWith(".csv") ? "file-csv" : "file-xlsx"} size={16}
                          style={{color: f.name.endsWith(".csv") ? "#2C5282" : "#1F7244"}}/>
                        <span style={{flex:1, fontWeight:500}}>{f.name}</span>
                        <span style={{fontFamily:"var(--font-mono)", fontSize:11, color:"var(--color-fg-muted)"}}>{f.size}</span>
                        <span style={{fontFamily:"var(--font-mono)", fontSize:11, color: f.done ? "var(--color-success)" : "var(--color-fg-muted)", width: 60, textAlign:"right"}}>
                          {f.done ? "✓ Done" : `${Math.floor(f.pct)}%`}
                        </span>
                      </div>
                      <div style={{height: 3, background: "var(--color-bg-sunken)", borderRadius: 2, marginTop: 8, overflow:"hidden"}}>
                        <div style={{height:"100%", width: `${f.pct}%`, background: f.done ? "var(--color-success)" : "var(--color-brand)", transition:"width 0.2s"}}></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
          {tab === "connect" && (
            <>
              <p style={{fontSize:13, color:"var(--color-fg-muted)", margin:"0 0 16px"}}>Connect a cloud source or local folder to sync files continuously into FinAlyzer.</p>
              <div className="connector-grid">
                {CONNECTORS.map(c => (
                  <div key={c.id} className={"connector" + (c.connected ? " connected" : "")}>
                    <div className="c-mark" style={{background: c.color, color:"white"}}>
                      <Icon name={c.id === "em" ? "mail" : c.id === "lf" ? "folder" : c.id === "sftp" ? "shield" : "cloud"} size={18}/>
                    </div>
                    <div style={{flex:1}}>
                      <div className="ttl">{c.name}</div>
                      <div className="desc">{c.desc}</div>
                      <div className={"state " + (c.connected ? "" : "off")}>
                        {c.connected
                          ? <><Icon name="check-circle" size={10}/> Connected · {c.last}</>
                          : <>Not connected</>}
                      </div>
                    </div>
                    <button className={c.connected ? "btn btn-g btn-sm" : "btn btn-s btn-sm"}
                      onClick={() => toast(c.connected ? `Managing ${c.name} connection…` : `Connecting ${c.name}…`, { icon: c.connected ? "settings" : "link" })}>
                      {c.connected ? "Manage" : "Connect"}
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
          {tab === "email" && (
            <>
              <p style={{fontSize:13, color:"var(--color-fg-muted)", margin:"0 0 16px"}}>Forward Excel attachments to your tenant address — they appear in the destination folder you choose, tagged "Auto-ingested".</p>
              <div style={{
                background:"var(--color-bg-sunken)", border:"1px solid var(--color-border)",
                borderRadius:"var(--radius-sm)", padding:"16px 20px", display:"flex", gap:14, alignItems:"center"
              }}>
                <Icon name="mail" size={22} style={{color:"var(--color-brand)"}}/>
                <div style={{flex:1}}>
                  <div style={{fontSize:11, letterSpacing:"0.12em", textTransform:"uppercase", color:"var(--color-fg-muted)", fontWeight:500}}>YOUR INGEST ADDRESS</div>
                  <div style={{fontFamily:"var(--font-mono)", fontSize:16, marginTop:4, color:"var(--color-fg)"}}>finance-drop@beltone.in.finalyzer.app</div>
                  <div style={{fontSize:12, color:"var(--color-fg-muted)", marginTop:6}}>43 attachments ingested this month · subject lines used as filename hints</div>
                </div>
                <button className="btn btn-s btn-sm" onClick={() => toast("Ingest address copied to clipboard.", { icon: "check" })}><Icon name="check" size={12}/> Copy</button>
              </div>
              <div style={{marginTop: 16}}>
                <div className="av-label">Routing rules</div>
                <div style={{fontSize:12, color:"var(--color-fg-muted)", lineHeight:1.55}}>
                  Subject contains <span style={{fontFamily:"var(--font-mono)", padding:"1px 5px", background:"var(--color-bg-sunken)", border:"1px solid var(--color-border)"}}>[Q1]</span> → FY 2026 / Q1 ·{" "}
                  Subject contains <span style={{fontFamily:"var(--font-mono)", padding:"1px 5px", background:"var(--color-bg-sunken)", border:"1px solid var(--color-border)"}}>AR</span> → AR/AP folder ·{" "}
                  <a style={{color:"var(--color-brand)", cursor:"pointer"}} onClick={() => toast("New routing rule — match a subject pattern to a folder.", { icon: "plus" })}>+ Add rule</a>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="modal-foot">
          <span style={{fontSize:12, color:"var(--color-fg-muted)"}}>
            <Icon name="info" size={12} style={{verticalAlign:"middle", marginRight:4}}/>
            Files are processed in your tenant region; data never leaves your perimeter.
          </span>
          <div style={{display:"flex", gap:8}}>
            <button className="btn btn-s btn-sm" onClick={onClose}>Cancel</button>
            {tab === "upload" && !progress && <button className="btn btn-p btn-sm" onClick={startUpload}><Icon name="upload" size={12}/> Upload &amp; ingest</button>}
          </div>
        </div>
      </div>
    </div>
  );
};

window.UploadModal = UploadModal;
