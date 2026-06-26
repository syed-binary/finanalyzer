/* =============================================================
   FinAlyzer — first-run upload landing
   The whole workspace is blank until a workbook is processed. This is the
   single entry point: drop/browse an Excel, we parse + analyse it, then the
   App reveals the dashboard. Hybrid format: any file works, with a sample
   template + guidance for best results.
   ============================================================= */

const UploadLanding = ({ onIngest }) => {
  const [hot, setHot] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [fileName, setFileName] = React.useState(null);
  const fileRef = React.useRef(null);
  const pick = () => fileRef.current && fileRef.current.click();

  const handle = async (files) => {
    const file = files && files[0];
    if (!file) return;
    setError(null);
    setBusy(true);
    setFileName(file.name);
    try {
      const resp = await window.apiAnalyze(file);
      if (window.isEmptyAnalysis(resp.analysis)) {
        setBusy(false);
        setError("We couldn't find recognizable financial data in this file. " +
          "Try a workbook with an income statement / P&L or a KPI sheet, or start from the sample template below.");
        return;
      }
      window.applyAnalysis(resp.analysis);
      window.saveAnalysis(resp);
      onIngest && onIngest(resp);   // App plays the run overlay, then the dashboard
    } catch (e) {
      setBusy(false);
      setError(String((e && e.message) || e));
    }
  };

  return (
    <div className="landing-wrap" style={{
      minHeight: "calc(100vh - 120px)", display: "flex", alignItems: "center",
      justifyContent: "center", padding: "40px 24px",
    }}>
      <div style={{ width: "100%", maxWidth: 580, textAlign: "center" }}>
        <div style={{
          width: 52, height: 52, margin: "0 auto 20px", borderRadius: 14,
          background: "var(--color-brand-subtle)", color: "var(--color-brand)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Icon name="sparkles" size={24}/>
        </div>
        <div style={{ fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase",
          color: "var(--color-fg-muted)", fontWeight: 600 }}>FinAlyzer · CFO workspace</div>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 34, margin: "10px 0 8px",
          lineHeight: 1.15 }}>Upload your financials to begin.</h1>
        <p style={{ color: "var(--color-fg-muted)", fontSize: 15, margin: "0 auto 28px", maxWidth: 460, lineHeight: 1.55 }}>
          Drop an Excel workbook and FinAlyzer parses it, then renders your KPIs,
          P&amp;L, cash flow, segments and anomalies — in the file's own currency.
        </p>

        <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv,.pdf" style={{ display: "none" }}
          onChange={(e) => handle(e.target.files)}/>

        {error && (
          <div style={{ marginBottom: 16, padding: "12px 16px", borderRadius: "var(--radius-sm)",
            background: "var(--color-danger-subtle, #fdecea)", color: "var(--color-danger)",
            border: "1px solid var(--color-danger)", fontSize: 13, textAlign: "left", lineHeight: 1.5 }}>
            <Icon name="x-circle" size={13} style={{ verticalAlign: "middle", marginRight: 6 }}/>{error}
          </div>
        )}

        <div className={"dropzone" + (hot ? " hot" : "")}
          onClick={busy ? undefined : pick}
          onDragOver={(e) => { e.preventDefault(); if (!busy) setHot(true); }}
          onDragLeave={() => setHot(false)}
          onDrop={(e) => { e.preventDefault(); setHot(false); if (!busy) handle(e.dataTransfer.files); }}
          style={{ cursor: busy ? "default" : "pointer", padding: "40px 24px" }}>
          {busy ? (
            <>
              <div style={{ display: "inline-flex", width: 48, height: 48, background: "var(--color-brand-subtle)",
                color: "var(--color-brand)", borderRadius: 999, alignItems: "center", justifyContent: "center" }}>
                <Icon name="loader" size={22}/>
              </div>
              <h3 style={{ margin: "14px 0 4px" }}>Analysing {fileName}…</h3>
              <p style={{ color: "var(--color-fg-muted)", fontSize: 13 }}>Parsing the workbook and extracting your metrics.</p>
            </>
          ) : (
            <>
              <div style={{ display: "inline-flex", width: 48, height: 48, background: "var(--color-brand-subtle)",
                color: "var(--color-brand)", borderRadius: 999, alignItems: "center", justifyContent: "center" }}>
                <Icon name="upload" size={22}/>
              </div>
              <h3 style={{ margin: "14px 0 4px" }}>Drop an Excel file here</h3>
              <p style={{ color: "var(--color-fg-muted)", fontSize: 13 }}>
                or <a style={{ color: "var(--color-brand)", cursor: "pointer" }}
                  onClick={(e) => { e.stopPropagation(); pick(); }}>browse</a>
                {" "}· .xlsx · .csv · .xls · .pdf · up to 200 MB
              </p>
            </>
          )}
        </div>

        <div style={{ marginTop: 22, display: "flex", gap: 18, alignItems: "center",
          justifyContent: "center", flexWrap: "wrap", fontSize: 13 }}>
          <a href="/api/sample-template" download
            style={{ color: "var(--color-brand)", display: "inline-flex", alignItems: "center", gap: 6 }}>
            <Icon name="download" size={14}/> Download sample template
          </a>
          <span style={{ color: "var(--color-fg-muted)", maxWidth: 360, textAlign: "left", lineHeight: 1.5 }}>
            <b style={{ color: "var(--color-fg)" }}>Works best with</b> an income statement / P&amp;L, a KPI sheet,
            and (optionally) cash-flow, segment and cost-centre tabs. No fixed format required.
          </span>
        </div>
      </div>
    </div>
  );
};

window.UploadLanding = UploadLanding;
