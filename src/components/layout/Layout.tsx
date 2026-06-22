import { useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  Bell,
  Calendar,
  CheckSquare,
  FolderKanban,
  LayoutDashboard,
  Menu,
  Moon,
  Settings as SettingsIcon,
  Sun,
  Users,
  X,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { formatDistanceToNow } from "date-fns";

export function Layout({ children }: { children: ReactNode }) {
  const { t, settings, toggleDarkMode, lang, setLang, projects, notifications, markAllNotificationsRead } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const location = useLocation();

  const unread = notifications.filter((n) => !n.read).length;

  const navItems = [
    { to: "/", icon: LayoutDashboard, label: t("dashboard") },
    { to: "/calendar", icon: Calendar, label: t("calendar") },
    { to: "/tasks", icon: CheckSquare, label: t("tasks") },
    { to: "/projects", icon: FolderKanban, label: t("projects") },
    { to: "/members", icon: Users, label: t("members") },
    { to: "/settings", icon: SettingsIcon, label: t("settings") },
  ];

  return (
    <div style={{ minHeight: "100vh", display: "flex", background: "var(--bg)" }}>
      {/* Sidebar */}
      <aside
        style={{
          width: 260,
          background: "var(--sidebar)",
          borderRight: "1px solid var(--border)",
          position: "fixed",
          top: 0,
          bottom: 0,
          left: sidebarOpen ? 0 : undefined,
          transform: sidebarOpen ? "translateX(0)" : undefined,
          zIndex: 40,
          display: "flex",
          flexDirection: "column",
          transition: "transform 0.25s ease",
        }}
        className="sidebar-aside"
      >
        <div style={{ padding: "1.1rem 1.25rem", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Link to="/" style={{ display: "flex", gap: 10, alignItems: "center", textDecoration: "none", color: "var(--text)" }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: "linear-gradient(135deg, var(--primary), var(--accent))", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 800 }}>
              E
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>EduPlan Pro</div>
              <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{lang === "ja" ? "学習管理" : "Ta'lim boshqaruvi"}</div>
            </div>
          </Link>
          <button className="btn btn-ghost mobile-only" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <nav className="scrollbar" style={{ flex: 1, padding: "0.75rem", overflowY: "auto" }}>
          {navItems.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === "/"}
              onClick={() => setSidebarOpen(false)}
              style={({ isActive }) => ({
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "0.6rem 0.85rem",
                borderRadius: 10,
                marginBottom: 4,
                textDecoration: "none",
                color: isActive ? "var(--primary-fg)" : "var(--text)",
                background: isActive ? "var(--primary)" : "transparent",
                fontWeight: 500,
                fontSize: 14,
                transition: "all 0.2s ease",
              })}
            >
              <n.icon size={18} />
              {n.label}
            </NavLink>
          ))}

          {projects.length > 0 && (
            <div style={{ marginTop: "1.25rem" }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", padding: "0 0.85rem 0.5rem", textTransform: "uppercase", letterSpacing: 1 }}>
                {t("projects")}
              </div>
              {projects.slice(0, 8).map((p) => (
                <Link
                  key={p.id}
                  to={`/tasks?project=${p.id}`}
                  onClick={() => setSidebarOpen(false)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "0.45rem 0.85rem",
                    borderRadius: 8,
                    textDecoration: "none",
                    color: "var(--text)",
                    fontSize: 13,
                  }}
                >
                  <span style={{ width: 10, height: 10, borderRadius: 3, background: p.color }} />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {p.name[lang] || p.name.uz}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </nav>

        <div style={{ padding: "0.85rem", borderTop: "1px solid var(--border)", fontSize: 11, color: "var(--text-muted)", textAlign: "center" }}>
          {lang === "ja" ? "ローカル保存 · 100% プライベート" : "Local saqlash · 100% maxfiy"}
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 35 }}
          className="mobile-only"
        />
      )}

      {/* Main */}
      <div style={{ flex: 1, marginLeft: 260, minWidth: 0 }} className="main-area">
        {/* Header */}
        <header
          style={{
            position: "sticky",
            top: 0,
            zIndex: 30,
            height: 64,
            background: "var(--bg-2)",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            padding: "0 1.25rem",
            gap: 12,
            backdropFilter: "blur(8px)",
          }}
        >
          <button className="btn btn-ghost mobile-only" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
            <Menu size={20} />
          </button>
          <div style={{ flex: 1, fontWeight: 600, fontSize: 15 }}>
            {navItems.find((n) => location.pathname === n.to || (n.to !== "/" && location.pathname.startsWith(n.to)))?.label || t("dashboard")}
          </div>

          <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
            <div style={{ display: "flex", gap: 2, background: "var(--card)", border: "1px solid var(--border)", borderRadius: 10, padding: 3 }}>
              {(["uz", "ja"] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  style={{
                    padding: "4px 10px",
                    borderRadius: 7,
                    border: "none",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    background: lang === l ? "var(--primary)" : "transparent",
                    color: lang === l ? "var(--primary-fg)" : "var(--text)",
                  }}
                >
                  {l === "uz" ? "UZ" : "日本"}
                </button>
              ))}
            </div>

            <button className="btn btn-ghost" onClick={toggleDarkMode} aria-label="Toggle theme">
              {settings.darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <div style={{ position: "relative" }}>
              <button
                className="btn btn-ghost"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                style={{ position: "relative" }}
              >
                <Bell size={18} />
                {unread > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      top: 2,
                      right: 2,
                      background: "var(--danger)",
                      color: "white",
                      fontSize: 10,
                      fontWeight: 700,
                      borderRadius: 999,
                      minWidth: 16,
                      height: 16,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "0 4px",
                    }}
                  >
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div onClick={() => setNotifOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 49 }} />
                  <div
                    className="card scrollbar fade-in"
                    style={{
                      position: "absolute",
                      top: "calc(100% + 8px)",
                      right: 0,
                      width: 340,
                      maxHeight: 440,
                      overflowY: "auto",
                      zIndex: 50,
                    }}
                  >
                    <div style={{ padding: "0.85rem 1rem", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <strong style={{ fontSize: 14 }}>{t("notifications")}</strong>
                      {notifications.length > 0 && (
                        <button onClick={markAllNotificationsRead} style={{ background: "transparent", border: "none", color: "var(--primary)", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>
                          {t("markAllRead")}
                        </button>
                      )}
                    </div>
                    {notifications.length === 0 ? (
                      <div style={{ padding: "1.5rem", textAlign: "center", color: "var(--text-muted)", fontSize: 13 }}>
                        {t("noNotifications")}
                      </div>
                    ) : (
                      notifications.slice(0, 30).map((n) => (
                        <div
                          key={n.id}
                          style={{
                            padding: "0.7rem 1rem",
                            borderBottom: "1px solid var(--border)",
                            background: n.read ? "transparent" : "color-mix(in srgb, var(--primary) 8%, transparent)",
                          }}
                        >
                          <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                            <strong style={{ fontSize: 13 }}>{n.title}</strong>
                            {!n.read && <span style={{ width: 8, height: 8, borderRadius: 999, background: "var(--primary)", flexShrink: 0, marginTop: 5 }} />}
                          </div>
                          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{n.message}</div>
                          <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>
                            {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main style={{ padding: "1.5rem", maxWidth: 1400, margin: "0 auto" }}>{children}</main>
      </div>

      <style>{`
        .mobile-only { display: none; }
        @media (max-width: 900px) {
          .mobile-only { display: inline-flex; }
          .sidebar-aside { transform: translateX(-100%); }
          .main-area { margin-left: 0 !important; }
        }
      `}</style>
    </div>
  );
}
