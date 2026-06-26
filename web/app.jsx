/* =============================================================
   FinAlyzer — App root: routing + state + topbar + Tweaks
   ============================================================= */

const RUN_STEPS = [
  { key: "parse",   label: "Parsing the workbook",          detail: "liteparse · LibreOffice" },
  { key: "tables",  label: "Reconstructing sheets & tables", detail: "structure → markdown" },
  { key: "compute", label: "Extracting KPIs, P&L & cash flow", detail: "Gemini 3.1" },
  { key: "ai",      label: "Detecting anomalies & insights", detail: "grounded in your data" },
];

const RunOverlay = ({ onDone }) => {
  const [step, setStep] = React.useState(0);
  React.useEffect(() => {
    if (step >= RUN_STEPS.length) {
      const t = setTimeout(onDone, 500);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setStep(s => s + 1), 520);
    return () => clearTimeout(t);
  }, [step]);
  return (
    <div className="run-overlay">
      <div className="run-card">
        <div className="eye">RUNNING ANALYSIS</div>
        <h2>Analysing your workbook…</h2>
        <ul className="run-steps">
          {RUN_STEPS.map((s, i) => (
            <li key={s.key} className={i < step ? "done" : i === step ? "now" : ""}>
              <span className="step-mark">{i < step ? <Icon name="check" size={11}/> : ""}</span>
              <span>{s.label}</span>
              {i <= step && <span className="step-meta">{s.detail}</span>}
            </li>
          ))}
        </ul>
        <div style={{marginTop: 28, fontSize: 11, color:"var(--av-cognac-300)", fontFamily:"var(--font-mono)", letterSpacing:"0.06em"}}>
          liteparse + Gemini 3.1 · {RUN_STEPS.length} stages
        </div>
      </div>
    </div>
  );
};

const PERIODS = [
  { id: "mtd", label: "MTD" },
  { id: "qtd", label: "QTD" },
  { id: "ytd", label: "YTD" },
  { id: "r12", label: "R12" },
  { id: "fy",  label: "FY" },
  { id: "custom", label: "Custom" },
];

function App() {
  const [t, setTweak] = useTweaks(window.__TWEAK_DEFAULTS);
  const toast = useToast();
  const auth = useAuth();
  const [route, setRoute] = React.useState("dashboard");
  const [selected, setSelected] = React.useState(new Set(["f001","f010","f020","f030","f031"]));
  const [running, setRunning] = React.useState(false);
  const [showUpload, setShowUpload] = React.useState(false);
  const [extraFolders, setExtraFolders] = React.useState([]);
  const [period, setPeriod] = React.useState("qtd");
  const [cmdOpen, setCmdOpen] = React.useState(false);
  const [notifOpen, setNotifOpen] = React.useState(false);
  const [detailId, setDetailId] = React.useState(null);
  const [dataVersion, setDataVersion] = React.useState(0);
  const [hasData, setHasData] = React.useState(false);
  const [showChangePw, setShowChangePw] = React.useState(false);

  // Rehydrate the last analysis for this browser session, so a page reload keeps
  // the dashboard instead of dropping back to the blank upload screen.
  React.useEffect(() => {
    const saved = window.loadAnalysis && window.loadAnalysis();
    if (saved && saved.analysis && !window.isEmptyAnalysis(saved.analysis)) {
      window.applyAnalysis(saved.analysis);
      if (saved.datasetId) window.__datasetId = saved.datasetId;
      setHasData(true);
    }
  }, []);

  // After a real upload: the data arrays are already hydrated + persisted by the
  // landing/modal (window.applyAnalysis + saveAnalysis). Reveal the workspace,
  // play the run overlay, and bump dataVersion so screens re-read the numbers.
  const onIngest = (resp) => {
    if (resp && resp.datasetId) window.__datasetId = resp.datasetId;
    setDataVersion(v => v + 1);
    setShowUpload(false);
    setHasData(true);
    setRoute("dashboard");
    setRunning(true);
  };

  // open an analysis by id: "var" uses the rich variance screen, others the detail page
  const openAnalysis = (id) => {
    const clean = id && id.startsWith("an-") ? id.slice(3) : id;
    if (clean === "var") { setRoute("variance"); return; }
    const known = (window.ANALYSES || []).some(a => a.id === clean);
    if (known) { setDetailId(clean); setRoute("detail"); return; }
    setRoute("analyses");
  };

  // ⌘K / Ctrl-K opens command palette
  React.useEffect(() => {
    const h = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setCmdOpen(o => !o); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  // apply theme + density to <html>
  React.useEffect(() => {
    document.documentElement.dataset.theme = t.theme || "light";
    document.documentElement.dataset.density = t.density || "comfy";
  }, [t.theme, t.density]);

  const onNav = (id) => {
    if (id === "connections") { setShowUpload(true); return; }
    if (id === "audit")   { setRoute("files"); return; }
    if (id && id.startsWith("an-")) { openAnalysis(id); return; }
    setRoute(id);
  };

  const runAnalysis = () => {
    setRunning(true);
  };
  const runDone = () => {
    setRunning(false);
    setRoute("dashboard");
  };

  // top bar — context-aware
  const crumb = (() => {
    if (route === "dashboard")  return [{ label: "Workspace" }, { label: "Dashboard", here: true }];
    if (route === "admin")      return [{ label: "Workspace" }, { label: "Admin", here: true }];
    if (route === "files")      return [{ label: "Workspace" }, { label: "Library", here: true }];
    if (route === "analyses")   return [{ label: "Workspace" }, { label: "Analyses", here: true }];
    if (route === "variance")   return [{ label: "Workspace" }, { label: "Analyses" }, { label: "Variance — Q1", here: true }];
    if (route === "detail") {
      const a = (window.ANALYSES || []).find(x => x.id === detailId);
      return [{ label: "Workspace" }, { label: "Analyses" }, { label: a ? a.name : "Analysis", here: true }];
    }
    return [];
  })();

  // ---- auth gate: nothing renders until the user is signed in ----
  if (auth.loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-fg-muted)" }}>
        <Icon name="refresh" size={20}/>
      </div>
    );
  }
  if (!auth.user) return <LoginScreen auth={auth}/>;
  if (auth.user.mustChangePassword) return <ChangePasswordGate auth={auth}/>;
  const isAdmin = auth.user.role === "admin";

  return (
    <div className="fa-app">
      <Sidebar
        active={route}
        onNav={onNav}
        collapsed={t.sidebarCollapsed}
        user={auth.user}
        onLogout={auth.logout}
        onChangePassword={() => setShowChangePw(true)}
        onToggle={() => setTweak("sidebarCollapsed", !t.sidebarCollapsed)}/>

      <main className="fa-main">
        <header className="fa-topbar">
          <div className="crumb">
            {crumb.map((c, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span className="sep"><Icon name="chevron-right" size={11}/></span>}
                <span className={c.here ? "here" : ""}>{c.label}</span>
              </React.Fragment>
            ))}
          </div>

          <div className="top-actions">
            {hasData && (
              <>
                <button className="btn btn-p btn-sm" onClick={() => setShowUpload(true)} title="Upload another Excel file">
                  <Icon name="upload" size={14}/> Upload Excel
                </button>
                <div className="search" onClick={() => setCmdOpen(true)} style={{cursor:"pointer"}}>
                  <Icon name="search" size={13}/>
                  <span>Ask FinAlyzer or search…</span>
                  <span style={{marginLeft:"auto", fontFamily:"var(--font-mono)", fontSize:10, padding:"1px 5px", border:"1px solid var(--color-border)", borderRadius:2}}>⌘K</span>
                </div>
                <button className="icon-btn" onClick={() => setTweak("aiPanel", !t.aiPanel)} title="Toggle AI panel">
                  <Icon name={t.aiPanel ? "panel-right" : "sparkles"} size={16}/>
                </button>
              </>
            )}
          </div>
        </header>

        <div className="fa-content">
          <div className="fa-pane" key={dataVersion}>
            {route === "admin" && isAdmin ? (
              <AdminScreen currentUser={auth.user}/>
            ) : !hasData ? (
              <UploadLanding onIngest={onIngest}/>
            ) : (
              <DashboardScreen
                period={period}
                chartStyle={t.chartStyle}
                numberFormat={t.numberFormat}
                onGotoAnalysis={(id) => {
                  if (id === "ask") { setTweak("aiPanel", true); return; }
                  if (id === "upload") { setShowUpload(true); return; }
                }}/>
            )}
          </div>

          {hasData && route !== "admin" && t.aiPanel && (
            <AiPanel onClose={() => setTweak("aiPanel", false)} selectedCount={selected.size}/>
          )}
        </div>
      </main>

      {running && <RunOverlay onDone={runDone}/>}
      {showUpload && <UploadModal onClose={() => setShowUpload(false)} onIngest={onIngest}/>}
      {showChangePw && <ChangePasswordModal auth={auth} onClose={() => setShowChangePw(false)}/>}

      <NotifPanel open={notifOpen} onClose={() => setNotifOpen(false)} onSeeAll={() => setRoute("analyses")}/>
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)}
        onNav={(id) => { setNotifOpen(false); onNav(id); }}
        onOpenAnalysis={openAnalysis}
        onUpload={() => setShowUpload(true)}
        onAsk={() => setTweak("aiPanel", true)}/>

      <TweaksPanel>
        <TweakSection label="Appearance"/>
        <TweakRadio label="Theme" value={t.theme}
          options={["light", "dark"]}
          onChange={(v) => setTweak("theme", v)}/>
        <TweakRadio label="Density" value={t.density}
          options={["comfy", "compact"]}
          onChange={(v) => setTweak("density", v)}/>
        <TweakToggle label="Sidebar collapsed" value={t.sidebarCollapsed}
          onChange={(v) => setTweak("sidebarCollapsed", v)}/>

        <TweakSection label="Dashboard"/>
        <TweakRadio label="Trend chart" value={t.chartStyle}
          options={["line", "area", "bar"]}
          onChange={(v) => setTweak("chartStyle", v)}/>
        <TweakRadio label="Numbers" value={t.numberFormat}
          options={["abbreviated", "full"]}
          onChange={(v) => setTweak("numberFormat", v)}/>

        <TweakSection label="AI assistant"/>
        <TweakToggle label="Show AI panel" value={t.aiPanel}
          onChange={(v) => setTweak("aiPanel", v)}/>

        <TweakSection label="Demo actions"/>
        <TweakButton label="Open Files screen" onClick={() => setRoute("files")}/>
        <TweakButton label="Open Upload modal" onClick={() => setShowUpload(true)}/>
        <TweakButton label="Trigger Run analysis" onClick={runAnalysis}/>
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<ToastHost><App/></ToastHost>);
