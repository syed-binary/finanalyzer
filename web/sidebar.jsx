/* =============================================================
   FinAlyzer — Left sidebar / nav
   ============================================================= */

const NAV = [
  { group: null, items: [
    { id: "dashboard",   label: "Dashboard",    icon: "home" },
    { id: "connections", label: "Upload Excel", icon: "upload" },
  ]},
];

// Derive a display name + initials from an email (we only store the email).
function userDisplay(user) {
  if (!user) return { name: USER.name, meta: USER.role, initials: USER.initials };
  const local = (user.email || "").split("@")[0];
  const parts = local.split(/[._-]+/).filter(Boolean);
  const name = parts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(" ") || user.email;
  const initials = (parts.length >= 2
    ? parts[0][0] + parts[1][0]
    : (local.slice(0, 2))).toUpperCase();
  const meta = user.role === "admin" ? "Administrator" : "Group CFO";
  return { name, meta, initials };
}

const Sidebar = ({ active, onNav, collapsed, onToggle, user, onLogout, onChangePassword }) => {
  const isAdmin = user && user.role === "admin";
  const nav = isAdmin
    ? [{ group: null, items: [...NAV[0].items, { id: "admin", label: "Admin", icon: "users" }] }]
    : NAV;
  const who = userDisplay(user);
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
        {nav.map((g, gi) => (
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
        <div className="who-av">{who.initials}</div>
        {!collapsed && (
          <div style={{flex:1, minWidth:0}}>
            <div className="who-name">{who.name}</div>
            <div className="who-meta">{who.meta}</div>
          </div>
        )}
        {!collapsed && onChangePassword && (
          <button className="icon-btn" title="Change password" onClick={onChangePassword}
            style={{background:"transparent", border:"none", color:"var(--color-fg-muted)", cursor:"pointer", padding:6}}>
            <Icon name="shield" size={15}/>
          </button>
        )}
        {!collapsed && onLogout && (
          <button className="icon-btn" title="Sign out" onClick={onLogout}
            style={{background:"transparent", border:"none", color:"var(--color-fg-muted)", cursor:"pointer", padding:6}}>
            <Icon name="external" size={15}/>
          </button>
        )}
      </div>
    </aside>
  );
};

window.Sidebar = Sidebar;
