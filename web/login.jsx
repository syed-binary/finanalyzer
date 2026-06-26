/* =============================================================
   FinAlyzer — login screen + first-login password-change gate
   Rendered by App when there is no authenticated user (LoginScreen) or when the
   signed-in user still has a temporary password (ChangePasswordGate).
   ============================================================= */

const _AuthShell = ({ eyebrow, title, subtitle, children }) => (
  <div style={{
    minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
    padding: "40px 24px", background: "var(--color-bg)",
  }}>
    <div style={{ width: "100%", maxWidth: 400 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center", marginBottom: 26 }}>
        <Icon name="logo" size={26} style={{ color: "var(--av-cognac-500)" }}/>
        <div style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 600 }}>
          Fin<span style={{ color: "var(--av-cognac-500)" }}>·</span>Alyzer
        </div>
      </div>
      <div style={{
        background: "var(--color-surface)", border: "1px solid var(--color-border)",
        borderRadius: "var(--radius-md, 12px)", padding: "30px 28px",
        boxShadow: "var(--shadow-sm, 0 1px 3px rgba(0,0,0,0.06))",
      }}>
        {eyebrow && <div className="eye" style={{ marginBottom: 6 }}>{eyebrow}</div>}
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 23, margin: "0 0 6px" }}>{title}</h1>
        {subtitle && <p style={{ color: "var(--color-fg-muted)", fontSize: 13.5, margin: "0 0 22px", lineHeight: 1.5 }}>{subtitle}</p>}
        {children}
      </div>
    </div>
  </div>
);

const _Field = ({ label, ...props }) => (
  <label style={{ display: "block", marginBottom: 14 }}>
    <span style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--color-fg-muted)", marginBottom: 6 }}>{label}</span>
    <input {...props} style={{
      width: "100%", padding: "10px 12px", fontSize: 14,
      border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius-sm, 8px)",
      background: "var(--color-bg)", color: "var(--color-fg)", boxSizing: "border-box",
    }}/>
  </label>
);

const _ErrBox = ({ msg }) => msg ? (
  <div style={{
    marginBottom: 16, padding: "10px 12px", borderRadius: "var(--radius-sm, 8px)",
    background: "var(--color-danger-subtle, #fdecea)", color: "var(--color-danger)",
    border: "1px solid var(--color-danger)", fontSize: 13, lineHeight: 1.45,
  }}>
    <Icon name="x-circle" size={13} style={{ verticalAlign: "middle", marginRight: 6 }}/>{msg}
  </div>
) : null;

const LoginScreen = ({ auth }) => {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [err, setErr] = React.useState(null);
  const [busy, setBusy] = React.useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr(null); setBusy(true);
    try {
      await auth.login(email.trim(), password);
    } catch (ex) {
      setErr(String((ex && ex.message) || ex));
      setBusy(false);
    }
  };

  return (
    <_AuthShell eyebrow="CFO WORKSPACE" title="Sign in"
      subtitle="Enter your credentials to access the financial workspace.">
      <form onSubmit={submit}>
        <_ErrBox msg={err}/>
        <_Field label="Email" type="email" autoComplete="username" required
          value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com"/>
        <_Field label="Password" type="password" autoComplete="current-password" required
          value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"/>
        <button type="submit" className="btn btn-p" disabled={busy}
          style={{ width: "100%", justifyContent: "center", padding: "10px 14px", marginTop: 4 }}>
          {busy ? <Icon name="refresh" size={15}/> : null} {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </_AuthShell>
  );
};

// Shown right after login when the account still has its temporary password.
const ChangePasswordGate = ({ auth }) => {
  const [pw, setPw] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [err, setErr] = React.useState(null);
  const [busy, setBusy] = React.useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr(null);
    if (pw.length < 8) { setErr("Use at least 8 characters."); return; }
    if (pw !== confirm) { setErr("The two passwords don't match."); return; }
    setBusy(true);
    try {
      await auth.changePassword(pw);
    } catch (ex) {
      setErr(String((ex && ex.message) || ex));
      setBusy(false);
    }
  };

  return (
    <_AuthShell eyebrow="ONE LAST STEP" title="Set a new password"
      subtitle={"Welcome, " + (auth.user ? auth.user.email : "") + ". Choose a password to replace the temporary one you were given."}>
      <form onSubmit={submit}>
        <_ErrBox msg={err}/>
        <_Field label="New password" type="password" autoComplete="new-password" required
          value={pw} onChange={(e) => setPw(e.target.value)} placeholder="At least 8 characters"/>
        <_Field label="Confirm new password" type="password" autoComplete="new-password" required
          value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repeat it"/>
        <button type="submit" className="btn btn-p" disabled={busy}
          style={{ width: "100%", justifyContent: "center", padding: "10px 14px", marginTop: 4 }}>
          {busy ? "Saving…" : "Save & continue"}
        </button>
        <button type="button" className="btn btn-g btn-sm" onClick={auth.logout}
          style={{ width: "100%", justifyContent: "center", marginTop: 10 }}>
          Sign out
        </button>
      </form>
    </_AuthShell>
  );
};

// Self-service password change, available any time from the sidebar (not just
// the forced first-login flow). Requires the current password.
const ChangePasswordModal = ({ auth, onClose }) => {
  const toast = useToast();
  const [cur, setCur] = React.useState("");
  const [pw, setPw] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [err, setErr] = React.useState(null);
  const [busy, setBusy] = React.useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr(null);
    if (pw.length < 8) { setErr("Use at least 8 characters."); return; }
    if (pw !== confirm) { setErr("The two new passwords don't match."); return; }
    setBusy(true);
    try {
      await auth.changePassword(pw, cur);
      toast("Password updated", { icon: "check-circle" });
      onClose();
    } catch (ex) {
      setErr(String((ex && ex.message) || ex));
      setBusy(false);
    }
  };

  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center",
      background: "rgba(0,0,0,0.34)", padding: 24,
    }}>
      <div onClick={(e) => e.stopPropagation()} style={{
        width: "100%", maxWidth: 400, background: "var(--color-surface)",
        border: "1px solid var(--color-border)", borderRadius: "var(--radius-md, 12px)",
        padding: "26px 26px 24px", boxShadow: "var(--shadow-lg, 0 12px 40px rgba(0,0,0,0.18))",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: 20, margin: 0 }}>Change password</h2>
          <button className="btn btn-g btn-sm" onClick={onClose} title="Close"><Icon name="x" size={15}/></button>
        </div>
        <form onSubmit={submit}>
          <_ErrBox msg={err}/>
          <_Field label="Current password" type="password" autoComplete="current-password" required
            value={cur} onChange={(e) => setCur(e.target.value)} placeholder="••••••••"/>
          <_Field label="New password" type="password" autoComplete="new-password" required
            value={pw} onChange={(e) => setPw(e.target.value)} placeholder="At least 8 characters"/>
          <_Field label="Confirm new password" type="password" autoComplete="new-password" required
            value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repeat it"/>
          <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
            <button type="button" className="btn btn-s" onClick={onClose} style={{ flex: 1, justifyContent: "center" }}>Cancel</button>
            <button type="submit" className="btn btn-p" disabled={busy} style={{ flex: 1, justifyContent: "center" }}>
              {busy ? "Saving…" : "Update password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

window.LoginScreen = LoginScreen;
window.ChangePasswordGate = ChangePasswordGate;
window.ChangePasswordModal = ChangePasswordModal;
