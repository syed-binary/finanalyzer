/* =============================================================
   FinAlyzer — App root: routing + state + topbar + Tweaks
   ============================================================= */

const RUN_STEPS = [
  { key: "parse",   label: "Parsing workbooks",                 detail: "14 files · 41 sheets" },
  { key: "map",     label: "Mapping accounts to chart-of-accounts", detail: "Auto-mapped 312 of 314" },
  { key: "elim",    label: "Eliminating intercompany",          detail: "E£8.4M eliminated" },
  { key: "fx",      label: "Translating FX (USD, EUR, AED → EGP)", detail: "Constant-rate basis" },
  { key: "compute", label: "Computing KPIs & ratios",            detail: "27 metrics" },
  { key: "ai",      label: "AI insights & anomaly detection",    detail: "Found 3 items to review" },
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
        <h2>Reconciling Q1 group close…</h2>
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
          USING DATASET · 14 files · {RUN_STEPS.length} stages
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

  // After a real upload: the dashboard data arrays are already hydrated by
  // upload.jsx (window.applyAnalysis). Store the dataset, show the run overlay,
  // and bump dataVersion to force the screens to re-read the new numbers.
  const onIngest = (resp) => {
    if (resp && resp.datasetId) window.__datasetId = resp.datasetId;
    setDataVersion(v => v + 1);
    setShowUpload(false);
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
    if (route === "files")      return [{ label: "Workspace" }, { label: "Library", here: true }];
    if (route === "analyses")   return [{ label: "Workspace" }, { label: "Analyses", here: true }];
    if (route === "variance")   return [{ label: "Workspace" }, { label: "Analyses" }, { label: "Variance — Q1", here: true }];
    if (route === "detail") {
      const a = (window.ANALYSES || []).find(x => x.id === detailId);
      return [{ label: "Workspace" }, { label: "Analyses" }, { label: a ? a.name : "Analysis", here: true }];
    }
    return [];
  })();

  return (
    <div className="fa-app">
      <Sidebar
        active={route}
        onNav={onNav}
        collapsed={t.sidebarCollapsed}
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
            <button className="btn btn-p btn-sm" onClick={() => setShowUpload(true)} title="Upload an Excel file">
              <Icon name="upload" size={14}/> Upload Excel
            </button>
            {(route === "dashboard" || route === "analyses" || route === "variance") && (
              <div className="period">
                {PERIODS.map(p => (
                  <button key={p.id} className={period === p.id ? "on" : ""} onClick={() => setPeriod(p.id)}>{p.label}</button>
                ))}
              </div>
            )}
            <div className="search" onClick={() => setCmdOpen(true)} style={{cursor:"pointer"}}>
              <Icon name="search" size={13}/>
              <span>Search files, accounts, analyses…</span>
              <span style={{marginLeft:"auto", fontFamily:"var(--font-mono)", fontSize:10, padding:"1px 5px", border:"1px solid var(--color-border)", borderRadius:2}}>⌘K</span>
            </div>
            <button className="icon-btn" title="Notifications" onClick={() => setNotifOpen(o => !o)}><span className="dot"><Icon name="bell" size={16}/></span></button>
            <button className="icon-btn" onClick={() => setTweak("aiPanel", !t.aiPanel)} title="Toggle AI panel">
              <Icon name={t.aiPanel ? "panel-right" : "sparkles"} size={16}/>
            </button>
            <button className="icon-btn" title="Settings" onClick={() => toast("Workspace settings live in the Tweaks panel — toggle Tweaks in the toolbar.", { icon: "settings" })}><Icon name="settings" size={16}/></button>
          </div>
        </header>

        <div className="fa-content">
          <div className="fa-pane" key={dataVersion}>
            {route === "dashboard" && (
              <DashboardScreen
                period={period}
                chartStyle={t.chartStyle}
                numberFormat={t.numberFormat}
                onGotoAnalysis={(id) => {
                  if (id === "ask") { setTweak("aiPanel", true); return; }
                  if (id === "upload") { setShowUpload(true); return; }
                  if (id === "files") { setRoute("files"); return; }
                  openAnalysis(id);
                }}/>
            )}
            {route === "files" && (
              <FilesScreen
                selected={selected}
                setSelected={setSelected}
                onRun={runAnalysis}
                openUpload={() => setShowUpload(true)}
                extraFolders={extraFolders}
                setExtraFolders={setExtraFolders}
                period={period}/>
            )}
            {route === "analyses" && (
              <AnalysesIndex onOpen={openAnalysis}/>
            )}
            {route === "detail" && (
              <AnalysisDetail id={detailId} onBack={() => setRoute("analyses")} onRun={runAnalysis}/>
            )}
            {route === "variance" && (
              <VarianceScreen onBack={() => setRoute("analyses")}/>
            )}
          </div>

          {t.aiPanel && (
            <AiPanel onClose={() => setTweak("aiPanel", false)} selectedCount={selected.size}/>
          )}
        </div>
      </main>

      {running && <RunOverlay onDone={runDone}/>}
      {showUpload && <UploadModal onClose={() => setShowUpload(false)} onIngest={onIngest}/>}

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
