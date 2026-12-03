import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { operator, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const initial = operator?.name?.trim()?.charAt(0).toUpperCase() || "U";

  return (
    <>
      <aside className="sidebar">
        <Link to="/" className="sidebar-brand" aria-label="Fleet Command dashboard">
          <span className="brand-icon">✥</span>
          <span>Fleet<strong>Command</strong></span>
        </Link>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <NavLink to="/" end className="sidebar-link"><span aria-hidden="true">⌂</span>Dashboard</NavLink>
          <NavLink to="/missions" className="sidebar-link"><span aria-hidden="true">➤</span>Missions</NavLink>
        </nav>

        <div className="sidebar-bottom">
          <NavLink to="/settings" className="sidebar-extra"><span aria-hidden="true">⚙</span>Settings</NavLink>
          <NavLink to="/help" className="sidebar-extra"><span aria-hidden="true">?</span>Help</NavLink>
          {operator && (
            <div className="sidebar-account">
              <div className="account-avatar">{initial}</div>
              <span>{operator.name}</span>
              <span className="account-chevron">⌄</span>
            </div>
          )}
          <button className="sidebar-logout" onClick={handleLogout}><span aria-hidden="true">⇥</span>Log out</button>
        </div>
      </aside>

      <header className="topbar">
        <div className="topbar-context">
          <span className="topbar-context-mark">FC</span>
          <span>Fleet Command <i>/</i> Operations</span>
        </div>
        <div className="topbar-account">
          <span className="notification-icon" aria-label="Notifications">♧</span>
          <div className="account-avatar">{initial}</div>
          <span>{operator?.name || "Operator"}</span>
          <span className="account-chevron">⌄</span>
        </div>
      </header>
    </>
  );
}
