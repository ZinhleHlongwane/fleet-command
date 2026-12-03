import { useAuth } from "../context/AuthContext";

// The login API includes operator details in both the response body and JWT.
// Older browser sessions may have a token but an incomplete cached operator,
// so use the token claims as a read-only display fallback.
function getTokenOperator() {
  try {
    const token = localStorage.getItem("fleet_token");
    if (!token) return null;

    const payload = token.split(".")[1];
    if (!payload) return null;

    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}

export default function Settings() {
  const { operator } = useAuth();
  const tokenOperator = getTokenOperator();

  const name = operator?.name || tokenOperator?.name;
  const email = operator?.email || tokenOperator?.email;
  const id = operator?.id ?? tokenOperator?.id ?? tokenOperator?.sub;

  return (
    <div className="page">
      <div className="dashboard-heading">
        <div>
          <p className="eyebrow">FLEET MANAGEMENT</p>
          <h1>Settings</h1>
          <p className="dashboard-subtitle">Review your operator account and application information.</p>
        </div>
      </div>

      <section className="dashboard-panel settings-panel">
        <div className="section-heading">
          <div>
            <h2>Operator account</h2>
            <p>Details associated with your current session.</p>
          </div>
        </div>
        <dl className="settings-details">
          <div><dt>Name</dt><dd>{name || "Not available"}</dd></div>
          <div><dt>Email address</dt><dd>{email || "Not available"}</dd></div>
          <div><dt>Account ID</dt><dd>{id ?? "Not available"}</dd></div>
          <div><dt>Session</dt><dd><span className="settings-status">Signed in</span></dd></div>
        </dl>
      </section>

      <section className="dashboard-panel settings-panel">
        <div className="section-heading">
          <div>
            <h2>Application</h2>
            <p>Fleet Command environment information.</p>
          </div>
        </div>
        <dl className="settings-details">
          <div><dt>Application</dt><dd>Fleet Command</dd></div>
          <div><dt>Version</dt><dd>1.0.0</dd></div>
          <div><dt>Interface</dt><dd>Operator dashboard</dd></div>
        </dl>
        <p className="settings-note">Account details are currently read-only. Profile editing, password changes and configurable preferences are not available yet.</p>
      </section>
    </div>
  );
}
