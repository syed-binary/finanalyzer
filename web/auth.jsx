/* =============================================================
   FinAlyzer — client auth: token storage, fetch wrapper, useAuth hook
   The whole app is gated behind this. The JWT lives in localStorage; every
   API call carries it as a Bearer header, and a 401 anywhere drops the user
   back to the login screen.
   ============================================================= */

const _TOKEN_KEY = "finalyzer:token";

function getToken() {
  try { return localStorage.getItem(_TOKEN_KEY) || ""; } catch (e) { return ""; }
}
function setToken(t) {
  try { localStorage.setItem(_TOKEN_KEY, t); } catch (e) { /* ignore */ }
}
function clearToken() {
  try { localStorage.removeItem(_TOKEN_KEY); } catch (e) { /* ignore */ }
}

// The temp password the user just signed in with — used to auto-fill the
// "current password" when we force a first-login password change.
let _pendingPassword = "";

// fetch wrapper: injects Authorization and, on 401, clears the session and
// notifies the app so it re-renders to the login screen.
async function apiFetch(url, opts = {}) {
  const headers = Object.assign({}, opts.headers || {});
  const tok = getToken();
  if (tok) headers["Authorization"] = "Bearer " + tok;
  const r = await fetch(url, Object.assign({}, opts, { headers }));
  if (r.status === 401) {
    clearToken();
    window.dispatchEvent(new Event("finalyzer:unauthorized"));
  }
  return r;
}

// Read a FastAPI error body ({detail: "..."}) into a thrown Error.
async function _throwDetail(r, fallback) {
  let detail = fallback;
  try { const e = await r.json(); if (e && e.detail) detail = e.detail; } catch (e) { /* ignore */ }
  throw new Error(detail);
}

function useAuth() {
  const [user, setUser] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  const loadMe = React.useCallback(async () => {
    if (!getToken()) { setUser(null); setLoading(false); return; }
    try {
      const r = await fetch("/api/auth/me", { headers: { Authorization: "Bearer " + getToken() } });
      if (r.ok) setUser(await r.json());
      else { clearToken(); setUser(null); }
    } catch (e) { setUser(null); }
    setLoading(false);
  }, []);

  React.useEffect(() => { loadMe(); }, [loadMe]);

  // Any 401 from apiFetch bounces us to login.
  React.useEffect(() => {
    const onUnauth = () => { clearToken(); setUser(null); };
    window.addEventListener("finalyzer:unauthorized", onUnauth);
    return () => window.removeEventListener("finalyzer:unauthorized", onUnauth);
  }, []);

  const login = React.useCallback(async (email, password) => {
    const r = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!r.ok) await _throwDetail(r, "Login failed");
    const data = await r.json();
    setToken(data.token);
    _pendingPassword = password;
    setUser(data.user);
    return data.user;
  }, []);

  const logout = React.useCallback(() => {
    clearToken();
    _pendingPassword = "";
    setUser(null);
  }, []);

  const changePassword = React.useCallback(async (newPassword, currentPassword) => {
    const body = {
      currentPassword: currentPassword != null ? currentPassword : _pendingPassword,
      newPassword,
    };
    const r = await apiFetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!r.ok) await _throwDetail(r, "Could not change password");
    const u = await r.json();
    _pendingPassword = "";
    setUser(u);
    return u;
  }, []);

  return { user, loading, login, logout, changePassword, refresh: loadMe };
}

window.apiFetch = apiFetch;
window.useAuth = useAuth;
window.authThrowDetail = _throwDetail;
