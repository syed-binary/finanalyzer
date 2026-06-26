/* =============================================================
   FinAlyzer — Admin · user management (admin role only)
   Invite users (with a one-time temp password to copy & share), change roles,
   enable/disable, reset passwords, and remove accounts. All calls go through
   apiFetch; the backend enforces admin-only access independently.
   ============================================================= */

const ROLE_LABEL = { admin: "Admin", cfo: "CFO" };

async function _readDetail(r, fallback) {
  try { const e = await r.json(); if (e && e.detail) return e.detail; } catch (e) { /* ignore */ }
  return fallback;
}

// Callout that reveals a freshly generated temporary password to copy.
const TempPasswordCallout = ({ email, password, onDismiss }) => {
  const toast = useToast();
  const copy = async () => {
    const text = password;
    try {
      await navigator.clipboard.writeText(text);
      toast("Temporary password copied", { icon: "check-circle" });
    } catch (e) {
      toast("Copy failed — select it manually", { tone: "warning", icon: "alert" });
    }
  };
  return (
    <div style={{
      margin: "0 0 22px", padding: "16px 18px", borderRadius: "var(--radius-md, 12px)",
      background: "var(--color-brand-subtle)", border: "1px solid var(--color-brand)",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>
            <Icon name="check-circle" size={14} style={{ verticalAlign: "middle", marginRight: 6, color: "var(--color-brand)" }}/>
            Account ready for {email}
          </div>
          <div style={{ fontSize: 13, color: "var(--color-fg-muted)", lineHeight: 1.5 }}>
            Share this one-time password securely. They'll be asked to set their own on first sign-in.
          </div>
        </div>
        <button className="btn btn-g btn-sm" onClick={onDismiss} title="Dismiss"><Icon name="x" size={14}/></button>
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 12 }}>
        <code style={{
          flex: 1, padding: "9px 12px", fontFamily: "var(--font-mono)", fontSize: 15, letterSpacing: "0.04em",
          background: "var(--color-bg)", border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius-sm, 8px)",
        }}>{password}</code>
        <button className="btn btn-p btn-sm" onClick={copy}><Icon name="file-text" size={13}/> Copy</button>
      </div>
    </div>
  );
};

const InviteForm = ({ onCreated }) => {
  const toast = useToast();
  const [email, setEmail] = React.useState("");
  const [role, setRole] = React.useState("cfo");
  const [busy, setBusy] = React.useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    try {
      const r = await apiFetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), role }),
      });
      if (!r.ok) { toast(await _readDetail(r, "Could not create user"), { tone: "danger", icon: "x-circle" }); setBusy(false); return; }
      const data = await r.json();
      setEmail(""); setRole("cfo"); setBusy(false);
      onCreated(data); // { user, tempPassword }
      toast("User invited", { icon: "check-circle" });
    } catch (ex) {
      toast(String((ex && ex.message) || ex), { tone: "danger", icon: "x-circle" });
      setBusy(false);
    }
  };

  const inputStyle = {
    padding: "9px 12px", fontSize: 14, border: "1px solid var(--color-border-strong)",
    borderRadius: "var(--radius-sm, 8px)", background: "var(--color-bg)", color: "var(--color-fg)",
  };

  return (
    <form onSubmit={submit} style={{
      display: "flex", gap: 10, alignItems: "flex-end", flexWrap: "wrap",
      padding: "16px 18px", marginBottom: 24,
      background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-md, 12px)",
    }}>
      <label style={{ flex: "1 1 240px", minWidth: 200 }}>
        <span style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--color-fg-muted)", marginBottom: 6 }}>Email address</span>
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder="person@company.com" style={{ ...inputStyle, width: "100%", boxSizing: "border-box" }}/>
      </label>
      <label>
        <span style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--color-fg-muted)", marginBottom: 6 }}>Role</span>
        <select value={role} onChange={(e) => setRole(e.target.value)} style={{ ...inputStyle, cursor: "pointer" }}>
          <option value="cfo">CFO — use the app</option>
          <option value="admin">Admin — manage users</option>
        </select>
      </label>
      <button type="submit" className="btn btn-p" disabled={busy} style={{ padding: "9px 16px" }}>
        <Icon name="mail" size={14}/> {busy ? "Inviting…" : "Invite user"}
      </button>
    </form>
  );
};

const AdminScreen = ({ currentUser }) => {
  const toast = useToast();
  const [users, setUsers] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [reveal, setReveal] = React.useState(null); // { email, password }

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const r = await apiFetch("/api/users");
      if (r.ok) setUsers(await r.json());
      else toast(await _readDetail(r, "Could not load users"), { tone: "danger", icon: "x-circle" });
    } catch (ex) {
      toast(String((ex && ex.message) || ex), { tone: "danger", icon: "x-circle" });
    }
    setLoading(false);
  }, [toast]);

  React.useEffect(() => { load(); }, [load]);

  const patch = async (u, body, okMsg) => {
    const r = await apiFetch("/api/users/" + u.uid, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    if (!r.ok) { toast(await _readDetail(r, "Update failed"), { tone: "danger", icon: "x-circle" }); return; }
    if (okMsg) toast(okMsg, { icon: "check-circle" });
    load();
  };

  const resetPw = async (u) => {
    const r = await apiFetch("/api/users/" + u.uid + "/reset-password", { method: "POST" });
    if (!r.ok) { toast(await _readDetail(r, "Reset failed"), { tone: "danger", icon: "x-circle" }); return; }
    const data = await r.json();
    setReveal({ email: data.user.email, password: data.tempPassword });
    load();
  };

  const remove = async (u) => {
    if (!window.confirm("Remove " + u.email + "? This cannot be undone.")) return;
    const r = await apiFetch("/api/users/" + u.uid, { method: "DELETE" });
    if (!r.ok && r.status !== 204) { toast(await _readDetail(r, "Delete failed"), { tone: "danger", icon: "x-circle" }); return; }
    toast("User removed", { icon: "check-circle" });
    load();
  };

  const HCELL = { fontSize: 10, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--color-fg-muted)", fontWeight: 600, padding: "8px 12px", textAlign: "left" };
  const CELL = { padding: "12px", borderTop: "1px solid var(--color-border)", verticalAlign: "middle", fontSize: 13.5 };

  return (
    <div>
      <div className="fa-page-head">
        <div>
          <div className="eye">ADMINISTRATION · ACCESS CONTROL</div>
          <h1>Users &amp; roles.</h1>
          <div className="sub">Invite teammates, assign roles, and manage who can access the workspace.</div>
        </div>
        <div className="fa-actions-row">
          <button className="btn btn-s btn-sm" onClick={load}><Icon name="refresh" size={14}/> Refresh</button>
        </div>
      </div>

      {reveal && <TempPasswordCallout email={reveal.email} password={reveal.password} onDismiss={() => setReveal(null)}/>}

      <InviteForm onCreated={(data) => { setReveal({ email: data.user.email, password: data.tempPassword }); load(); }}/>

      <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-md, 12px)", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "var(--color-bg-sunken)" }}>
              <th style={HCELL}>User</th>
              <th style={HCELL}>Role</th>
              <th style={HCELL}>Status</th>
              <th style={{ ...HCELL, textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td style={{ ...CELL, color: "var(--color-fg-muted)" }} colSpan={4}>Loading…</td></tr>
            )}
            {!loading && users.length === 0 && (
              <tr><td style={{ ...CELL, color: "var(--color-fg-muted)" }} colSpan={4}>No users yet.</td></tr>
            )}
            {!loading && users.map((u) => {
              const isSelf = currentUser && u.uid === currentUser.uid;
              const disabled = u.status === "disabled";
              return (
                <tr key={u.uid} style={{ opacity: disabled ? 0.6 : 1 }}>
                  <td style={CELL}>
                    <div style={{ fontWeight: 600 }}>{u.email}{isSelf && <span style={{ color: "var(--color-fg-muted)", fontWeight: 400 }}> · you</span>}</div>
                    {u.invitedBy && <div style={{ fontSize: 11.5, color: "var(--color-fg-muted)" }}>invited by {u.invitedBy}</div>}
                  </td>
                  <td style={CELL}>
                    <select value={u.role} disabled={isSelf}
                      onChange={(e) => patch(u, { role: e.target.value }, "Role updated")}
                      style={{ padding: "5px 8px", fontSize: 12.5, borderRadius: 6, border: "1px solid var(--color-border-strong)", background: "var(--color-bg)", color: "var(--color-fg)", cursor: isSelf ? "not-allowed" : "pointer" }}>
                      <option value="cfo">CFO</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td style={CELL}>
                    {disabled
                      ? <span className="pill pill-neutral">Disabled</span>
                      : <span className="pill pill-success"><Icon name="check" size={10}/> Active</span>}
                  </td>
                  <td style={{ ...CELL, textAlign: "right", whiteSpace: "nowrap" }}>
                    <button className="btn btn-g btn-sm" title="Reset password" onClick={() => resetPw(u)}>
                      <Icon name="refresh" size={13}/> Reset
                    </button>
                    {!isSelf && (
                      <button className="btn btn-g btn-sm" title={disabled ? "Enable" : "Disable"}
                        onClick={() => patch(u, { status: disabled ? "active" : "disabled" }, disabled ? "User enabled" : "User disabled")}>
                        <Icon name={disabled ? "check" : "minus"} size={13}/> {disabled ? "Enable" : "Disable"}
                      </button>
                    )}
                    {!isSelf && (
                      <button className="btn btn-g btn-sm" title="Remove" onClick={() => remove(u)} style={{ color: "var(--color-danger)" }}>
                        <Icon name="trash" size={13}/>
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

window.AdminScreen = AdminScreen;
