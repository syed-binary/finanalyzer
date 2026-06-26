/* =============================================================
   FinAlyzer — Left sidebar / nav
   ============================================================= */
import { Icon } from "./Icon.jsx";
import { ENTITY, USER } from "./data.jsx";

export const NAV = [
  {
    group: "WORKSPACE",
    items: [
      { id: "dashboard", label: "Dashboard", icon: "home", sub: "Q1" },
      { id: "files", label: "Files & folders", icon: "folder", count: "1,247" },
      { id: "datasets", label: "Datasets", icon: "tag", count: "5" },
      { id: "analyses", label: "Analyses", icon: "bar-chart" },
    ],
  },
  {
    group: "ANALYSIS",
    items: [
      { id: "an-pl", label: "P&L", icon: "trending-up" },
      { id: "an-cf", label: "Cash flow", icon: "wallet" },
      { id: "an-bs", label: "Balance sheet", icon: "scale" },
      { id: "an-var", label: "Variance", icon: "bar-chart", sub: "Q1" },
      { id: "an-ar", label: "AR / AP aging", icon: "clock" },
      { id: "an-cons", label: "Consolidation", icon: "globe" },
    ],
  },
  {
    group: "DATA",
    items: [
      { id: "connections", label: "Sources", icon: "link", sub: "4" },
      { id: "audit", label: "Audit log", icon: "shield" },
    ],
  },
];

export const Sidebar = ({ active, onNav, collapsed, onToggle }) => {
  return (
    <aside className={"fa-sidebar" + (collapsed ? " collapsed" : "")}>
      <div className="brand" onClick={onToggle} style={{ cursor: "pointer" }}>
        <Icon name="logo" size={22} style={{ color: "var(--av-cognac-500)" }} />
        {!collapsed && (
          <div className="app-name">
            Fin<span className="pipe">·</span>Alyzer
          </div>
        )}
      </div>

      {!collapsed && (
        <div className="entity">
          <div className="ent-mark">C</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="ent-name">{ENTITY.name}</div>
            <div className="ent-meta">{ENTITY.subtitle} · {ENTITY.fiscal}</div>
          </div>
          <Icon name="chevron-down" size={14} style={{ color: "var(--av-cognac-300)", opacity: 0.7 }} />
        </div>
      )}

      <nav className="nav">
        {NAV.map((g) => (
          <div key={g.group}>
            {!collapsed && <div className="group-label">{g.group}</div>}
            {g.items.map((it) => (
              <div
                key={it.id}
                className={"nav-item" + (active === it.id ? " active" : "")}
                onClick={() => onNav(it.id)}
                title={it.label}
              >
                <Icon name={it.icon} size={16} className="nav-icon" />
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
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="who-name">{USER.name}</div>
          <div className="who-meta">{USER.role}</div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
