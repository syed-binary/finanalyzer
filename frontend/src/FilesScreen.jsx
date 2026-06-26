/* =============================================================
   FinAlyzer — Files & folders screen
   ============================================================= */
import React, { useState, useRef, useEffect } from "react";
import { Icon } from "./Icon.jsx";
import { FILES, FOLDERS, SOURCES } from "./data.jsx";

const FOLDER_CHILDREN = (parentId) => FOLDERS.filter((f) => f.parent === parentId);
const FOLDER_COUNT = (folderId) => {
  const direct = FILES.filter((f) => f.folder === folderId).length;
  const subs = FOLDER_CHILDREN(folderId).reduce((s, c) => s + FOLDER_COUNT(c.id), 0);
  return direct + subs;
};
const FOLDER_PATH = (folderId) => {
  const chain = [];
  let cur = FOLDERS.find((f) => f.id === folderId);
  while (cur) {
    chain.unshift(cur);
    cur = cur.parent ? FOLDERS.find((f) => f.id === cur.parent) : null;
  }
  return chain;
};
const ALL_DESCENDANTS = (folderId) => {
  const out = [];
  const walk = (id) => {
    out.push(id);
    FOLDER_CHILDREN(id).forEach((c) => walk(c.id));
  };
  walk(folderId);
  return out;
};

const NewFolderRow = ({ depth, onCreate, onCancel }) => {
  const [val, setVal] = useState("");
  const ref = useRef(null);
  useEffect(() => { ref.current?.focus(); }, []);
  return (
    <div className="tree-row" style={{ paddingLeft: 12 + depth * 14, background: "var(--color-bg-sunken)" }}>
      <span className="caret invisible"><Icon name="chevron-right" size={12} /></span>
      <Icon name="folder-plus" size={14} className="ico" style={{ color: "var(--color-brand)" }} />
      <input
        ref={ref}
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && val.trim()) onCreate(val.trim());
          if (e.key === "Escape") onCancel();
        }}
        onBlur={() => (val.trim() ? onCreate(val.trim()) : onCancel())}
        placeholder="New folder"
        style={{ flex: 1, border: "none", outline: "none", background: "transparent", fontFamily: "var(--font-body)", fontSize: 13, color: "var(--color-fg)" }}
      />
    </div>
  );
};

const FILE_ICON = (kind) => {
  if (kind === "xlsx") return "file-xlsx";
  if (kind === "csv") return "file-csv";
  if (kind === "pdf") return "file-pdf";
  if (kind === "doc") return "file-text";
  return "file";
};

const TreeNodeWith = ({ folder, depth, open, setOpen, active, setActive, childrenOf, newFolderUnder, onCreateFolder, onCancelNewFolder }) => {
  const children = childrenOf(folder.id);
  const hasKids = children.length > 0;
  const isOpen = open[folder.id];
  const desc = (id) => {
    const out = [id];
    childrenOf(id).forEach((c) => out.push(...desc(c.id)));
    return out;
  };
  const count = FILES.filter((f) => desc(folder.id).includes(f.folder)).length;
  return (
    <div className="tree-node">
      <div className={"tree-row" + (active === folder.id ? " active" : "")} style={{ paddingLeft: 12 + depth * 14 }} onClick={() => setActive(folder.id)}>
        <span className={"caret " + (hasKids ? (isOpen ? "open" : "") : "invisible")} onClick={(e) => { e.stopPropagation(); setOpen({ ...open, [folder.id]: !isOpen }); }}>
          <Icon name="chevron-right" size={12} />
        </span>
        <Icon name={isOpen && hasKids ? "folder-open" : "folder"} size={14} className="ico" style={{ color: folder.pinned ? "var(--av-cognac-500)" : undefined }} />
        <span className="label">{folder.name}</span>
        {count > 0 && <span className="count">{count}</span>}
      </div>
      {hasKids && isOpen && (
        <div>
          {children.map((c) => (
            <TreeNodeWith key={c.id} folder={c} depth={depth + 1} open={open} setOpen={setOpen} active={active} setActive={setActive} childrenOf={childrenOf} newFolderUnder={newFolderUnder} onCreateFolder={onCreateFolder} onCancelNewFolder={onCancelNewFolder} />
          ))}
          {newFolderUnder === folder.id && <NewFolderRow depth={depth + 1} onCreate={onCreateFolder} onCancel={onCancelNewFolder} />}
        </div>
      )}
      {!hasKids && newFolderUnder === folder.id && isOpen !== false && <NewFolderRow depth={depth + 1} onCreate={onCreateFolder} onCancel={onCancelNewFolder} />}
    </div>
  );
};

const StagingBar = ({ selected, setSelected, onRun }) => {
  const chosen = FILES.filter((f) => selected.has(f.id));
  const max = 4;
  const show = chosen.slice(0, max);
  const more = chosen.length - max;
  const totalSize = chosen.reduce((s, f) => s + parseFloat(f.size), 0);
  const remove = (id) => {
    const ns = new Set(selected);
    ns.delete(id);
    setSelected(ns);
  };
  return (
    <div className="staging-bar">
      <div>
        <div className="stage-label">Staged for analysis</div>
        <div className="stage-count">{chosen.length} <span style={{ fontSize: 12, color: "var(--av-cognac-300)", fontFamily: "var(--font-mono)", fontWeight: 400 }}>files · {totalSize.toFixed(1)} MB</span></div>
      </div>
      <div className="stage-files">
        {show.map((f) => (
          <span key={f.id} className="stage-chip" title={f.name}>
            <Icon name={FILE_ICON(f.kind)} size={11} />
            {f.name.length > 24 ? f.name.slice(0, 22) + "…" : f.name}
            <span className="x" onClick={() => remove(f.id)}><Icon name="x" size={10} /></span>
          </span>
        ))}
        {more > 0 && <span className="stage-more">+{more} more</span>}
      </div>
      <div className="stage-actions">
        <button className="stage-ghost" onClick={() => setSelected(new Set())}>Clear</button>
        <button className="stage-ghost">Save as dataset</button>
        <button className="stage-run" onClick={onRun}>
          <Icon name="play" size={12} /> Run analysis
          <span style={{ opacity: 0.7, marginLeft: 4, fontWeight: 400, fontFamily: "var(--font-mono)", fontSize: 11 }}>⌘ ↵</span>
        </button>
      </div>
    </div>
  );
};

export const FilesScreen = ({ selected, setSelected, onRun, openUpload, extraFolders, setExtraFolders }) => {
  const [activeFolder, setActiveFolder] = useState("fy26-q1");
  const [open, setOpen] = useState({ root: true, fy26: true, "fy26-q1": true, budget: true, subs: true });
  const [view, setView] = useState("list");
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [hoverDrop, setHoverDrop] = useState(false);

  const allFiles = FILES;
  const visibleFolderIds = ALL_DESCENDANTS(activeFolder);
  const visible = allFiles.filter((f) => visibleFolderIds.includes(f.folder));

  const allSelected = visible.length > 0 && visible.every((f) => selected.has(f.id));
  const someSelected = visible.some((f) => selected.has(f.id));

  const toggle = (id) => {
    const ns = new Set(selected);
    if (ns.has(id)) ns.delete(id);
    else ns.add(id);
    setSelected(ns);
  };
  const toggleAll = () => {
    const ns = new Set(selected);
    if (allSelected) visible.forEach((f) => ns.delete(f.id));
    else visible.forEach((f) => ns.add(f.id));
    setSelected(ns);
  };

  const path = FOLDER_PATH(activeFolder);

  const createFolder = (name) => {
    const id = "u-" + Date.now();
    setExtraFolders([...(extraFolders || []), { id, name, parent: activeFolder }]);
    setShowNewFolder(false);
  };

  const allFolders = FOLDERS.concat(extraFolders || []);
  const childrenOf = (pid) => allFolders.filter((f) => f.parent === pid);

  return (
    <div className="files-layout">
      <aside className="files-tree">
        <div className="tree-head">
          <h4>Folders</h4>
          <button className="btn btn-g btn-sm btn-icon" title="New folder" onClick={() => { setShowNewFolder(true); setOpen({ ...open, [activeFolder]: true }); }}>
            <Icon name="folder-plus" size={14} />
          </button>
        </div>
        <div style={{ flex: 1 }}>
          {childrenOf(null).map((f) => (
            <TreeNodeWith key={f.id} folder={f} depth={0} open={open} setOpen={setOpen} active={activeFolder} setActive={setActiveFolder} childrenOf={childrenOf} newFolderUnder={showNewFolder ? activeFolder : null} onCreateFolder={createFolder} onCancelNewFolder={() => setShowNewFolder(false)} />
          ))}
        </div>

        <div className="tree-source-group">
          <div style={{ padding: "0 16px 8px" }}>
            <h4 style={{ margin: 0, fontSize: 10, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--color-fg-muted)", fontWeight: 500 }}>Connected sources</h4>
          </div>
          {SOURCES.map((s) => (
            <div key={s.id} className="tree-source" title={`${s.files} files · last sync ${s.last}`}>
              <Icon name={s.icon} size={14} className="src-mark" style={{ color: s.color }} />
              <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.name.split(" · ")[0]}</span>
              <span className={"src-dot " + (s.state === "syncing" ? "sync" : "ok")} />
            </div>
          ))}
          <div style={{ padding: "10px 16px 6px" }}>
            <button className="btn btn-g btn-sm" onClick={openUpload}>
              <Icon name="plus" size={12} /> Connect source
            </button>
          </div>
        </div>
      </aside>

      <div className="files-list-wrap">
        <div className="files-toolbar">
          <div className="path-row">
            {path.map((p, i) => (
              <React.Fragment key={p.id}>
                {i > 0 && <span className="path-sep"><Icon name="chevron-right" size={12} /></span>}
                <span className={"path-seg" + (i === path.length - 1 ? " last" : "")} onClick={() => setActiveFolder(p.id)}>{p.name}</span>
              </React.Fragment>
            ))}
            <span style={{ color: "var(--color-fg-subtle)", fontSize: 11, marginLeft: 12, fontFamily: "var(--font-mono)" }}>· {visible.length} files</span>
          </div>
          <button className="btn btn-g btn-sm" onClick={() => { setShowNewFolder(true); setOpen({ ...open, [activeFolder]: true }); }}>
            <Icon name="folder-plus" size={14} /> New folder
          </button>
          <button className="btn btn-s btn-sm" onClick={openUpload}>
            <Icon name="upload" size={14} /> Upload
          </button>
          <button className="btn btn-g btn-icon"><Icon name="filter" size={14} /></button>
          <div className="view-toggle">
            <button className={view === "list" ? "on" : ""} onClick={() => setView("list")}><Icon name="list" size={14} /></button>
            <button className={view === "grid" ? "on" : ""} onClick={() => setView("grid")}><Icon name="grid" size={14} /></button>
          </div>
        </div>

        <div
          className="files-table-wrap"
          onDragOver={(e) => { e.preventDefault(); setHoverDrop(true); }}
          onDragLeave={() => setHoverDrop(false)}
          onDrop={(e) => { e.preventDefault(); setHoverDrop(false); openUpload(); }}
          style={hoverDrop ? { outline: "2px dashed var(--color-brand)", outlineOffset: "-12px", background: "var(--color-brand-subtle)" } : {}}
        >
          <table className="files-table">
            <thead>
              <tr>
                <th className="col-cb">
                  <input type="checkbox" className={"cb" + (!allSelected && someSelected ? " indet" : "")} checked={allSelected} onChange={toggleAll} />
                </th>
                <th className="col-name">Name</th>
                <th>Period</th>
                <th>Owner</th>
                <th className="num">Size</th>
                <th>Modified</th>
                <th style={{ width: 32 }}></th>
              </tr>
            </thead>
            <tbody>
              {childrenOf(activeFolder).map((f) => {
                const count = FOLDER_COUNT(f.id);
                return (
                  <tr key={f.id} className="row" onClick={() => setActiveFolder(f.id)}>
                    <td className="col-cb"></td>
                    <td className="col-name">
                      <div className="cell-name">
                        <Icon name="folder" size={16} className="name-ico folder" />
                        <span className="ttl">{f.name}</span>
                      </div>
                    </td>
                    <td className="mono">—</td>
                    <td className="mono">Folder</td>
                    <td className="mono right">{count} files</td>
                    <td className="mono">—</td>
                    <td></td>
                  </tr>
                );
              })}
              {visible.map((f) => {
                const isSel = selected.has(f.id);
                return (
                  <tr key={f.id} className={"row" + (isSel ? " selected" : "")} onClick={(e) => { if (e.target.tagName !== "INPUT") toggle(f.id); }}>
                    <td className="col-cb">
                      <input type="checkbox" className="cb" checked={isSel} onChange={() => toggle(f.id)} onClick={(e) => e.stopPropagation()} />
                    </td>
                    <td className="col-name">
                      <div className="cell-name">
                        <Icon name={FILE_ICON(f.kind)} size={16} className={"name-ico " + f.kind} />
                        <span className="ttl">{f.name}</span>
                        {f.tag && <span className="sub-tag">{f.tag}</span>}
                        {f.isNew && <span className="new">New</span>}
                        {f.flag === "warning" && <Icon name="alert" size={12} style={{ color: "var(--color-warning)" }} />}
                        {f.flag === "draft" && <span className="sub-tag" style={{ background: "var(--color-warning-subtle)", color: "#6B4D2C" }}>DRAFT</span>}
                      </div>
                    </td>
                    <td className="mono">{f.period}</td>
                    <td className="mono">{f.owner}</td>
                    <td className="mono right">{f.size}</td>
                    <td className="mono">{f.mtime}</td>
                    <td><button className="btn btn-g btn-sm btn-icon" onClick={(e) => e.stopPropagation()}><Icon name="more" size={14} /></button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {selected.size > 0 && <StagingBar selected={selected} setSelected={setSelected} onRun={onRun} />}
      </div>
    </div>
  );
};

export default FilesScreen;
