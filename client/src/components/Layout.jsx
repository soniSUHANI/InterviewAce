import { useNavigate, useLocation } from "react-router-dom";
import "./Layout.css";

const NAV = [
  { path: "/dashboard",       icon: "⊞",  label: "Dashboard" },
  { path: "/progress",        icon: "📈", label: "Progress" },
  { path: "/InterviewResult", icon: "🏆", label: "Results" },
  { path: "/my-responses",    icon: "🗂️", label: "My Responses" },
  { path: "/badges",          icon: "🏅", label: "Achievements" },
  { path: "/settings",        icon: "⚙️", label: "Settings" },
];

export default function Layout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user     = JSON.parse(localStorage.getItem("user") || "{}");
  const initials = user.name
    ? user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-brand" onClick={() => navigate("/dashboard")}>
          <div className="sb-logo">IA</div>
          <span className="sb-name">InterviewAce</span>
        </div>

        <nav className="sidebar-nav">
          <span className="nav-section-label">Menu</span>
          {NAV.map(item => (
            <button
              key={item.path}
              className={`nav-item ${location.pathname === item.path ? "active" : ""}`}
              onClick={() => navigate(item.path)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sb-avatar">{initials}</div>
          <div className="sb-user">
            <div className="sb-user-name">{user.name || "User"}</div>
            <div className="sb-user-email">{user.email || ""}</div>
          </div>
          <button className="sb-logout" onClick={logout} title="Sign out">⏏</button>
        </div>
      </aside>

      <main className="main-content">{children}</main>
    </div>
  );
}