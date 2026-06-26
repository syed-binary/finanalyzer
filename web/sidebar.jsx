/* =============================================================
   FinAlyzer — Left sidebar / nav
   ============================================================= */

const NAV = [
  { group: null, items: [
    { id: "dashboard",   label: "Dashboard",    icon: "home" },
    { id: "connections", label: "Upload Excel", icon: "upload" },
  ]},
];

const Sidebar = ({ active, onNav, collapsed, onToggle }) => {
  return (
    <aside className={"fa-sidebar" + (collapsed ? " collapsed" : "")}>
      <div className="brand" onClick={onToggle} style={{cursor:"pointer"}}>
        <Icon name="logo" size={22} style={{color:"var(--av-cognac-500)"}}/>
        {!collapsed && (
          <div className="app-name">
            Fin<span className="pipe">·</span>Alyzer
          </div>
        )}
      </div>

      {!collapsed && (() => {
        const name = window.__entityName || "Upload a workbook";
        const meta = window.__entityName ? (window.__period || "Loaded") : "No file yet";
        return (
          <div className="entity">
            <div className="ent-mark">{(name[0] || "F").toUpperCase()}</div>
            <div className="ent-body" style={{flex:1, minWidth:0}}>
              <div className="ent-name">{name}</div>
              <div className="ent-meta">{meta}</div>
            </div>
          </div>
        );
      })()}

      <nav className="nav">
        {NAV.map((g, gi) => (
          <div key={gi}>
            {!collapsed && g.group && <div className="group-label">{g.group}</div>}
            {g.items.map(it => (
              <div key={it.id}
                className={"nav-item" + (active === it.id ? " active" : "")}
                onClick={() => onNav(it.id)}
                title={it.label}>
                <Icon name={it.icon} size={16} className="nav-icon"/>
                <span className="nav-label">{it.label}</span>
                {it.count && <span className="nav-count">{it.count}</span>}
                {it.sub && !it.count && <span className="nav-sub">{it.sub}</span>}
              </div>
            ))}
          </div>
        ))}
      </nav>

      <div className="who">
        <div className="who-av">{USER.initials}</div>
        <div style={{flex:1, minWidth:0}}>
          <div className="who-name">{USER.name}</div>
          <div className="who-meta">{USER.role}</div>
        </div>
      </div>
    </aside>
  );
};

window.Sidebar = Sidebar;
