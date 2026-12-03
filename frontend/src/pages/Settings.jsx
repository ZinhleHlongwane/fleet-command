import { useAuth } from "../context/AuthContext";

export default function Settings() {
  const { operator } = useAuth();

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
          <div><dt>Name</dt><dd>{operator?.name || "Not available"}</dd></div>
          <div><dt>Email address</dt><dd>{operator?.email || "Not available"}</dd></div>
          <div><dt>Account ID</dt><dd>{operator?.id ?? "Not available"}</dd></div>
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
