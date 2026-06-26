/* =============================================================
   FinAlyzer — Library: card-based browser
   Datasets + folders as cards; drill into a folder for its files.
   ============================================================= */

const FOLDER_CHILDREN = (parentId, extra) =>
  FOLDERS.concat(extra || []).filter(f => f.parent === parentId);
const FOLDER_COUNT = (folderId) => {
  const direct = FILES.filter(f => f.folder === folderId).length;
  const subs = FOLDERS.filter(f => f.parent === folderId).reduce((s, c) => s + FOLDER_COUNT(c.id), 0);
  return direct + subs;
};
const FOLDER_PATH = (folderId, extra) => {
  const all = FOLDERS.concat(extra || []);
  const chain = [];
  let cur = all.find(f => f.id === folderId);
  while (cur) { chain.unshift(cur); cur = cur.parent ? all.find(f => f.id === cur.parent) : null; }
  return chain;
};
const LATEST_MTIME = (folderId) => {
  const ids = [folderId];
  const walk = (id) => FOLDERS.filter(f => f.parent === id).forEach(c => { ids.push(c.id); walk(c.id); });
  walk(folderId);
  const times = FILES.filter(f => ids.includes(f.folder)).map(f => f.mtime).sort();
  return times.length ? times[times.length - 1].split(" ")[0] : "—";
};
const FILE_ICON = (kind) => ({ xlsx:"file-xlsx", csv:"file-csv", pdf:"file-pdf", doc:"file-text" }[kind] || "file");

const ACCENT = {
  forest: { bg: "var(--av-forest-700)", fg: "var(--av-stone-50)" },
  cognac: { bg: "var(--av-cognac-500)", fg: "var(--av-forest-950)" },
  stone:  { bg: "var(--av-stone-200)",  fg: "var(--av-stone-700)" },
  default:{ bg: "var(--color-bg-sunken)", fg: "var(--color-fg-muted)" },
};

/* ---------- file table (drill view) ---------- */
const FileTable = ({ files, subfolders, selected, toggle, allSelected, someSelected, toggleAll, onOpenFolder }) => {
  const toast = useToast();
  return (
  <table className="files-table">
    <thead>
      <tr>
        <th className="col-cb">
          <input type="checkbox" className={"cb" + (!allSelected && someSelected ? " indet" : "")}
            checked={allSelected} onChange={toggleAll}/>
        </th>
        <th className="col-name">Name</th>
        <th>Period</th>
        <th>Owner</th>
        <th className="num">Size</th>
        <th>Modified</th>
        <th style={{width:32}}></th>
      </tr>
    </thead>
    <tbody>
      {files.map(f => {
        const isSel = selected.has(f.id);
        return (
          <tr key={f.id} className={"row" + (isSel ? " selected" : "")}
            onClick={(e) => { if (e.target.tagName !== "INPUT") toggle(f.id); }}>
            <td className="col-cb">
              <input type="checkbox" className="cb" checked={isSel}
                onChange={() => toggle(f.id)} onClick={(e) => e.stopPropagation()}/>
            </td>
            <td className="col-name">
              <div className="cell-name">
                <Icon name={FILE_ICON(f.kind)} size={16} className={"name-ico " + f.kind}/>
                <span className="ttl">{f.name}</span>
                {f.tag && <span className="sub-tag">{f.tag}</span>}
                {f.isNew && <span className="new">New</span>}
                {f.flag === "warning" && <Icon name="alert" size={12} style={{color:"var(--color-warning)"}}/>}
                {f.flag === "draft" && <span className="sub-tag" style={{background:"var(--color-warning-subtle)", color:"#6B4D2C"}}>DRAFT</span>}
              </div>
            </td>
            <td className="mono">{f.period}</td>
            <td className="mono">{f.owner}</td>
            <td className="mono right">{f.size}</td>
            <td className="mono">{f.mtime}</td>
            <td><button className="btn btn-g btn-sm btn-icon" onClick={(e) => { e.stopPropagation(); toast("“" + f.name + "” — preview, rename, move or download.", { icon: "file-text" }); }}><Icon name="more" size={14}/></button></td>
          </tr>
        );
      })}
    </tbody>
  </table>
  );
};

const StagingBar = ({ selected, setSelected, onRun }) => {
  const toast = useToast();
  const chosen = FILES.filter(f => selected.has(f.id));
  const show = chosen.slice(0, 4);
  const more = chosen.length - 4;
  const totalSize = chosen.reduce((s, f) => s + parseFloat(f.size), 0);
  const remove = (id) => { const ns = new Set(selected); ns.delete(id); setSelected(ns); };
  return (
    <div className="staging-bar">
      <div>
        <div className="stage-label">Staged for analysis</div>
        <div className="stage-count">{chosen.length} <span style={{fontSize:12, color:"var(--av-cognac-300)", fontFamily:"var(--font-mono)", fontWeight:400}}>files · {totalSize.toFixed(1)} MB</span></div>
      </div>
      <div className="stage-files">
        {show.map(f => (
          <span key={f.id} className="stage-chip" title={f.name}>
            <Icon name={FILE_ICON(f.kind)} size={11}/>
            {f.name.length > 24 ? f.name.slice(0, 22) + "…" : f.name}
            <span className="x" onClick={() => remove(f.id)}><Icon name="x" size={10}/></span>
          </span>
        ))}
        {more > 0 && <span className="stage-more">+{more} more</span>}
      </div>
      <div className="stage-actions">
        <button className="stage-ghost" onClick={() => setSelected(new Set())}>Clear</button>
        <button className="stage-ghost" onClick={() => toast(chosen.length + " files saved as a new dataset.", { icon: "tag" })}>Save as dataset</button>
        <button className="stage-run" onClick={onRun}>
          <Icon name="play" size={12}/> Run analysis
          <span style={{opacity:0.7, marginLeft: 4, fontWeight:400, fontFamily:"var(--font-mono)", fontSize: 11}}>⌘ ↵</span>
        </button>
      </div>
    </div>
  );
};

/* ---------- folder card ---------- */
const FolderCard = ({ folder, onOpen }) => {
  const a = ACCENT[folder.accent] || ACCENT.default;
  const subCount = FOLDERS.filter(f => f.parent === folder.id).length;
  const count = FOLDER_COUNT(folder.id);
  return (
    <div className="folder-card" onClick={() => onOpen(folder.id)}>
      <div className="fc-top">
        <div className="fc-mark" style={{background: a.bg, color: a.fg}}>
          <Icon name="folder" size={18}/>
        </div>
        <Icon name="arrow-up-right" size={14} className="fc-arrow"/>
      </div>
      <div className="fc-name">{folder.name}</div>
      <div className="fc-meta">
        {count} files{subCount ? ` · ${subCount} folders` : ""}
      </div>
      <div className="fc-foot">Updated {LATEST_MTIME(folder.id)}</div>
    </div>
  );
};

/* ---------- dataset card ---------- */
const DatasetCard = ({ ds, onOpen }) => (
  <div className="dataset-card" onClick={() => onOpen(ds)}>
    <div className="dc-head">
      <Icon name="tag" size={14} style={{color:"var(--av-cognac-500)"}}/>
      {ds.isLive
        ? <span className="pill pill-success" style={{marginLeft:"auto"}}><span className="ds-rail-live" style={{boxShadow:"none"}}></span> Live</span>
        : <span className="pill pill-neutral" style={{marginLeft:"auto"}}>Snapshot</span>}
    </div>
    <div className="dc-name">{ds.name}</div>
    <div className="dc-desc">{ds.desc}</div>
    <div className="dc-foot">
      <span>{ds.fileIds.length} files · {ds.period}</span>
      <span className="dc-run"><Icon name="play" size={11}/> Run</span>
    </div>
  </div>
);

/* ---------- main ---------- */
const FilesScreen = ({ selected, setSelected, onRun, openUpload, extraFolders, setExtraFolders }) => {
  const toast = useToast();
  // view = { kind:'home' } | { kind:'folder', id } | { kind:'dataset', id }
  const [view, setView] = React.useState({ kind: "home" });
  const [newFolderName, setNewFolderName] = React.useState(null); // string while creating
  const nfRef = React.useRef(null);
  React.useEffect(() => { if (newFolderName !== null) nfRef.current?.focus(); }, [newFolderName]);

  const allFolders = FOLDERS.concat(extraFolders || []);
  const childrenOf = (pid) => allFolders.filter(f => f.parent === pid);

  const openFolder = (id) => setView({ kind: "folder", id });
  const openDataset = (ds) => { setView({ kind: "dataset", id: ds.id }); setSelected(new Set(ds.fileIds)); };
  const goHome = () => setView({ kind: "home" });

  const createFolder = (name) => {
    if (!name || !name.trim()) { setNewFolderName(null); return; }
    const id = "u-" + Date.now();
    const parent = view.kind === "folder" ? view.id : "root";
    setExtraFolders([...(extraFolders||[]), { id, name: name.trim(), parent }]);
    setNewFolderName(null);
  };

  const toggle = (id) => {
    const ns = new Set(selected);
    if (ns.has(id)) ns.delete(id); else ns.add(id);
    setSelected(ns);
  };

  /* ===== HOME ===== */
  if (view.kind === "home") {
    const topFolders = childrenOf("root");
    return (
      <div className="lib-wrap">
        <div className="lib-head">
          <div>
            <div className="eye">Library</div>
            <h1>Files &amp; datasets</h1>
            <p className="sub">Browse folders, or open a saved dataset to run analysis on a fixed set of files.</p>
          </div>
          <div className="lib-head-actions">
            <button className="btn btn-s btn-sm" onClick={() => setNewFolderName("")}><Icon name="folder-plus" size={14}/> New folder</button>
            <button className="btn btn-p btn-sm" onClick={openUpload}><Icon name="upload" size={14}/> Upload</button>
          </div>
        </div>

        <section className="lib-section">
          <div className="lib-section-head">
            <h2>Saved datasets</h2>
            <span className="lsh-meta">{DATASETS.length} datasets</span>
          </div>
          <div className="dataset-grid">
            {DATASETS.map(d => <DatasetCard key={d.id} ds={d} onOpen={openDataset}/>)}
          </div>
        </section>

        <section className="lib-section">
          <div className="lib-section-head">
            <h2>Folders</h2>
            <span className="lsh-meta">{topFolders.length} folders</span>
          </div>
          <div className="folder-grid">
            {topFolders.map(f => <FolderCard key={f.id} folder={f} onOpen={openFolder}/>)}
            {newFolderName !== null && (
              <div className="folder-card creating">
                <div className="fc-top">
                  <div className="fc-mark" style={{background:"var(--color-brand-subtle)", color:"var(--color-brand)"}}>
                    <Icon name="folder-plus" size={18}/>
                  </div>
                </div>
                <input ref={nfRef} className="fc-input" placeholder="Folder name"
                  value={newFolderName} onChange={e => setNewFolderName(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") createFolder(newFolderName); if (e.key === "Escape") setNewFolderName(null); }}
                  onBlur={() => createFolder(newFolderName)}/>
                <div className="fc-foot">Press ↵ to create</div>
              </div>
            )}
          </div>
        </section>

        <section className="lib-section">
          <div className="lib-section-head">
            <h2>Connected sources</h2>
            <button className="btn btn-g btn-sm" onClick={openUpload}><Icon name="plus" size={12}/> Connect</button>
          </div>
          <div className="source-grid">
            {SOURCES.map(s => (
              <div key={s.id} className="source-card">
                <div className="src-card-mark" style={{color: s.color}}><Icon name={s.icon} size={16}/></div>
                <div style={{flex:1, minWidth:0}}>
                  <div className="src-card-name">{s.name.split(" · ")[0]}</div>
                  <div className="src-card-meta">{s.files} files · {s.last}</div>
                </div>
                <span className={"src-dot " + (s.state === "syncing" ? "sync" : "ok")}/>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  /* ===== DATASET ===== */
  if (view.kind === "dataset") {
    const ds = DATASETS.find(d => d.id === view.id);
    const visible = ds.fileIds.map(id => FILES.find(f => f.id === id)).filter(Boolean);
    const allSelected = visible.every(f => selected.has(f.id));
    const someSelected = visible.some(f => selected.has(f.id));
    const toggleAll = () => {
      const ns = new Set(selected);
      if (allSelected) visible.forEach(f => ns.delete(f.id)); else visible.forEach(f => ns.add(f.id));
      setSelected(ns);
    };
    return (
      <div className="files-list-wrap">
        <div className="drill-bar">
          <button className="back-btn" onClick={goHome}><Icon name="chevron-left" size={14}/> Library</button>
          <span className="path-sep"><Icon name="chevron-right" size={12}/></span>
          <span className="drill-here">{ds.name}</span>
        </div>
        <div className="ds-hero">
          <div className="ds-hero-main">
            <div className="ds-hero-eye">
              Dataset
              {ds.isLive && <span className="pill pill-success" style={{marginLeft:8}}><Icon name="check" size={10}/> Live</span>}
            </div>
            <h1>{ds.name}</h1>
            <div className="ds-hero-meta">
              <span>{ds.desc}</span><span className="divider-dot"></span>
              <span>{ds.fileIds.length} files</span><span className="divider-dot"></span>
              <span>{ds.period}</span><span className="divider-dot"></span>
              <span>Owner {ds.owner}</span><span className="divider-dot"></span>
              <span>Last run {ds.lastRun}</span>
            </div>
          </div>
          <div className="ds-hero-actions">
            <button className="btn btn-g btn-sm" onClick={() => toast("Editing dataset “" + ds.name + "” — add or remove files.", { icon: "edit" })}><Icon name="edit" size={14}/> Edit</button>
            <button className="btn btn-p btn-sm" onClick={onRun}><Icon name="play" size={13}/> Run analysis</button>
          </div>
        </div>
        <div className="files-table-wrap">
          <FileTable files={visible} subfolders={[]}
            selected={selected} toggle={toggle}
            allSelected={allSelected} someSelected={someSelected} toggleAll={toggleAll}
            onOpenFolder={openFolder}/>
        </div>
        {selected.size > 0 && <StagingBar selected={selected} setSelected={setSelected} onRun={onRun}/>}
      </div>
    );
  }

  /* ===== FOLDER ===== */
  const path = FOLDER_PATH(view.id, extraFolders);
  const subfolders = childrenOf(view.id);
  const files = FILES.filter(f => f.folder === view.id);
  const allSelected = files.length > 0 && files.every(f => selected.has(f.id));
  const someSelected = files.some(f => selected.has(f.id));
  const toggleAll = () => {
    const ns = new Set(selected);
    if (allSelected) files.forEach(f => ns.delete(f.id)); else files.forEach(f => ns.add(f.id));
    setSelected(ns);
  };

  return (
    <div className="files-list-wrap">
      <div className="drill-bar">
        <button className="back-btn" onClick={goHome}><Icon name="chevron-left" size={14}/> Library</button>
        {path.map((p, i) => (
          <React.Fragment key={p.id}>
            <span className="path-sep"><Icon name="chevron-right" size={12}/></span>
            <span className={"drill-seg" + (i === path.length-1 ? " drill-here" : "")}
              onClick={() => openFolder(p.id)}>{p.name}</span>
          </React.Fragment>
        ))}
        <div style={{marginLeft:"auto", display:"flex", gap:8}}>
          <button className="btn btn-g btn-sm" onClick={() => setNewFolderName("")}><Icon name="folder-plus" size={14}/> New folder</button>
          <button className="btn btn-s btn-sm" onClick={openUpload}><Icon name="upload" size={14}/> Upload</button>
        </div>
      </div>

      <div className="folder-body">
        {(subfolders.length > 0 || newFolderName !== null) && (
          <div className="folder-grid in-folder">
            {subfolders.map(f => <FolderCard key={f.id} folder={f} onOpen={openFolder}/>)}
            {newFolderName !== null && (
              <div className="folder-card creating">
                <div className="fc-top">
                  <div className="fc-mark" style={{background:"var(--color-brand-subtle)", color:"var(--color-brand)"}}>
                    <Icon name="folder-plus" size={18}/>
                  </div>
                </div>
                <input ref={nfRef} className="fc-input" placeholder="Folder name"
                  value={newFolderName} onChange={e => setNewFolderName(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") createFolder(newFolderName); if (e.key === "Escape") setNewFolderName(null); }}
                  onBlur={() => createFolder(newFolderName)}/>
                <div className="fc-foot">Press ↵ to create</div>
              </div>
            )}
          </div>
        )}

        {files.length > 0 ? (
          <div className="files-table-wrap"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); openUpload(); }}>
            <div className="ft-label">{files.length} files in {path[path.length-1].name}</div>
            <FileTable files={files} subfolders={[]}
              selected={selected} toggle={toggle}
              allSelected={allSelected} someSelected={someSelected} toggleAll={toggleAll}
              onOpenFolder={openFolder}/>
          </div>
        ) : subfolders.length > 0 ? null : (
          <div className="empty-state">
            <Icon name="folder-open" size={28} style={{color:"var(--color-fg-faint)"}}/>
            <p>No files here yet.</p>
            <button className="btn btn-s btn-sm" onClick={openUpload}><Icon name="upload" size={14}/> Upload files</button>
          </div>
        )}
      </div>

      {selected.size > 0 && <StagingBar selected={selected} setSelected={setSelected} onRun={onRun}/>}
    </div>
  );
};

window.FilesScreen = FilesScreen;
