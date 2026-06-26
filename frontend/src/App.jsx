/* =============================================================
   FinAlyzer — App root: routing + state + topbar
   ============================================================= */
import React, { useState, useEffect, useMemo } from "react";
import { Icon } from "./Icon.jsx";
import { Sidebar } from "./Sidebar.jsx";
import { DashboardScreen } from "./DashboardScreen.jsx";
import { FilesScreen } from "./FilesScreen.jsx";
import { AnalysesIndex, DatasetsScreen, VarianceScreen } from "./AnalysesScreens.jsx";
import { AiPanel } from "./AiPanel.jsx";
import { UploadModal } from "./UploadModal.jsx";
import { deriveDatasets } from "./analysisMap.js";

const RUN_STEPS = [
  { key: "parse", label: "Parsing workbooks", detail: "14 files · 38 sheets" },
  { key: "map", label: "Mapping accounts to chart-of-accounts", detail: "Auto-mapped 312 of 314" },
  { key: "elim", label: "Eliminating intercompany", detail: "$8.4M eliminated" },
  { key: "fx", label: "Translating FX (GBP, AED, KES → USD)", detail: "Constant-rate basis" },
  { key: "compute", label: "Computing KPIs & ratios", detail: "27 metrics" },
  { key: "ai", label: "AI insights & anomaly detection", detail: "Found 3 items to review" },
];

const RunOverlay = ({ onDone }) => {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (step >= RUN_STEPS.length) {
      const t = setTimeout(onDone, 500);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setStep((s) => s + 1), 520);
    return () => clearTimeout(t);
  }, [step]);
  return (
    <div className="run-overlay">
      <div className="run-card">
        <div className="eye">RUNNING ANALYSIS</div>
        <h2>Reconciling Q1 close…</h2>
        <ul className="run-steps">
          {RUN_STEPS.map((s, i) => (
            <li key={s.key} className={i < step ? "done" : i === step ? "now" : ""}>
              <span className="step-mark">{i < step ? <Icon name="check" size={11} /> : ""}</span>
              <span>{s.label}</span>
              {i <= step && <span className="step-meta">{s.detail}</span>}
            </li>
          ))}
        </ul>
        <div style={{ marginTop: 28, fontSize: 11, color: "var(--av-cognac-300)", fontFamily: "var(--font-mono)", letterSpacing: "0.06em" }}>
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
  { id: "fy", label: "FY" },
  { id: "custom", label: "Custom" },
];

/* Hardcoded design state (Tweaks panel intentionally omitted). */
const THEME = "light";
const DENSITY = "comfy";
const CHART_STYLE = "area";
const NUMBER_FORMAT = "abbreviated";

export default function App() {
  const [route, setRoute] = useState("dashboard");
  const [selected, setSelected] = useState(new Set(["f001", "f010", "f020", "f030", "f031"]));
  const [running, setRunning] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [extraFolders, setExtraFolders] = useState([]);
  const [period, setPeriod] = useState("qtd");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [aiPanel, setAiPanel] = useState(true);

  // Analysis state (driven by the backend; null => seed fallback).
  const [analysis, setAnalysis] = useState(null);
  const [datasetId, setDatasetId] = useState(null);

  const data = useMemo(() => deriveDatasets(analysis), [analysis]);

  // apply theme + density to <html>
  useEffect(() => {
    document.documentElement.dataset.theme = THEME;
    document.documentElement.dataset.density = DENSITY;
  }, []);

  const onNav = (id) => {
    if (id === "an-var") { setRoute("variance"); return; }
    if (["an-pl", "an-cf", "an-bs", "an-ar", "an-cons"].includes(id)) { setRoute("analyses"); return; }
    if (id === "connections") { setShowUpload(true); return; }
    if (id === "audit") { setRoute("files"); return; }
    setRoute(id);
  };

  const runAnalysis = () => setRunning(true);
  const runDone = () => {
    setRunning(false);
    setRoute("dashboard");
  };

  // UploadModal success: store analysis + dataset, show RunOverlay, route to dashboard.
  const onIngest = (resp) => {
    if (resp && resp.analysis) setAnalysis(resp.analysis);
    if (resp && resp.datasetId) setDatasetId(resp.datasetId);
    setShowUpload(false);
    setRunning(true);
  };

  const crumb = (() => {
    if (route === "dashboard") return [{ label: "Workspace" }, { label: "Dashboard", here: true }];
    if (route === "files") return [{ label: "Workspace" }, { label: "Files & folders", here: true }];
    if (route === "datasets") return [{ label: "Workspace" }, { label: "Datasets", here: true }];
    if (route === "analyses") return [{ label: "Workspace" }, { label: "Analyses", here: true }];
    if (route === "variance") return [{ label: "Workspace" }, { label: "Analyses" }, { label: "Variance — Q1", here: true }];
    return [];
  })();

  return (
    <div className="fa-app">
      <Sidebar active={route} onNav={onNav} collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed((c) => !c)} />

      <main className="fa-main">
        <header className="fa-topbar">
          <div className="crumb">
            {crumb.map((c, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span className="sep"><Icon name="chevron-right" size={11} /></span>}
                <span className={c.here ? "here" : ""}>{c.label}</span>
              </React.Fragment>
            ))}
          </div>

          <div className="top-actions">
            <div className="period">
              {PERIODS.map((p) => (
                <button key={p.id} className={period === p.id ? "on" : ""} onClick={() => setPeriod(p.id)}>{p.label}</button>
              ))}
            </div>
            <div className="search">
              <Icon name="search" size={13} />
              <span>Search files, accounts, analyses…</span>
              <span style={{ marginLeft: "auto", fontFamily: "var(--font-mono)", fontSize: 10, padding: "1px 5px", border: "1px solid var(--color-border)", borderRadius: 2 }}>⌘K</span>
            </div>
            <button className="btn btn-p btn-sm" onClick={() => setShowUpload(true)} title="Upload an Excel file">
              <Icon name="upload" size={14} /> Upload Excel
            </button>
            <button className="icon-btn" title="Notifications"><span className="dot"><Icon name="bell" size={16} /></span></button>
            <button className="icon-btn" onClick={() => setAiPanel((v) => !v)} title="Toggle AI panel">
              <Icon name={aiPanel ? "panel-right" : "sparkles"} size={16} />
            </button>
            <button className="icon-btn" title="Settings"><Icon name="settings" size={16} /></button>
          </div>
        </header>

        <div className="fa-content">
          <div className="fa-pane">
            {route === "dashboard" && (
              <DashboardScreen data={data} chartStyle={CHART_STYLE} numberFormat={NUMBER_FORMAT} onGotoAnalysis={(id) => (id === "var" ? setRoute("variance") : setRoute("analyses"))} />
            )}
            {route === "files" && (
              <FilesScreen selected={selected} setSelected={setSelected} onRun={runAnalysis} openUpload={() => setShowUpload(true)} extraFolders={extraFolders} setExtraFolders={setExtraFolders} period={period} />
            )}
            {route === "datasets" && <DatasetsScreen onOpen={() => setRoute("dashboard")} />}
            {route === "analyses" && <AnalysesIndex onOpen={(id) => (id === "var" ? setRoute("variance") : setRoute("dashboard"))} />}
            {route === "variance" && <VarianceScreen onBack={() => setRoute("analyses")} data={data} />}
          </div>

          {aiPanel && <AiPanel onClose={() => setAiPanel(false)} datasetId={datasetId} />}
        </div>
      </main>

      {running && <RunOverlay onDone={runDone} />}
      {showUpload && <UploadModal onClose={() => setShowUpload(false)} onIngest={onIngest} />}
    </div>
  );
}
