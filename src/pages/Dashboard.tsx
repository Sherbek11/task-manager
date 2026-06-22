import { Link } from "react-router-dom";
import { CheckCircle2, Clock, ListTodo, TrendingUp } from "lucide-react";
import { useApp } from "../context/AppContext";
import { fmtDate, isToday } from "../utils/dateHelpers";
import { TagBadge } from "../components/ui/Badges";

export function Dashboard() {
  const { t, lang, tasks, projects, tags } = useApp();

  const total = tasks.length;
  const done = tasks.filter((x) => x.status === "done").length;
  const todayTasks = tasks.filter((x) => isToday(new Date(x.deadline)));
  const rate = total === 0 ? 0 : Math.round((done / total) * 100);

  const upcoming = tasks
    .filter((x) => x.status !== "done")
    .filter((x) => {
      const d = new Date(x.deadline).getTime();
      return d > Date.now() && d < Date.now() + 7 * 24 * 3600 * 1000;
    })
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());

  const tagCounts: Record<string, number> = {};
  tasks.forEach((tk) => tk.tags.forEach((n) => (tagCounts[n] = (tagCounts[n] || 0) + 1)));

  const StatCard = ({ icon: Icon, label, value, color }: any) => (
    <div className="card" style={{ padding: "1.1rem", display: "flex", gap: 14, alignItems: "center" }}>
      <div style={{ width: 46, height: 46, borderRadius: 12, background: `${color}22`, color, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon size={22} />
      </div>
      <div>
        <div style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 500 }}>{label}</div>
        <div style={{ fontSize: 24, fontWeight: 700 }}>{value}</div>
      </div>
    </div>
  );

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>{t("welcome")} 👋</h1>
        <p style={{ color: "var(--text-muted)", marginTop: 4, fontSize: 14 }}>{t("quickStats")}</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
        <StatCard icon={ListTodo} label={t("totalTasks")} value={total} color="#6366f1" />
        <StatCard icon={Clock} label={t("todayDeadline")} value={todayTasks.length} color="#f59e0b" />
        <StatCard icon={CheckCircle2} label={t("completed")} value={done} color="#10b981" />
        <StatCard icon={TrendingUp} label={t("completionRate")} value={`${rate}%`} color="#ef4444" />
      </div>

      <div className="card" style={{ padding: "1.1rem" }}>
        <div style={{ fontWeight: 600, marginBottom: 10 }}>{t("completionRate")}</div>
        <div style={{ height: 12, background: "var(--hover)", borderRadius: 999, overflow: "hidden" }}>
          <div
            style={{
              width: `${rate}%`,
              height: "100%",
              background: "linear-gradient(90deg, var(--primary), var(--success))",
              transition: "width 0.4s ease",
            }}
          />
        </div>
        <div style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 8 }}>
          {done} / {total}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 12 }}>
        <div className="card" style={{ padding: "1.1rem" }}>
          <div style={{ fontWeight: 600, marginBottom: 12, fontSize: 15 }}>{t("upcomingDeadlines")}</div>
          {upcoming.length === 0 ? (
            <div style={{ color: "var(--text-muted)", fontSize: 13 }}>—</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {upcoming.slice(0, 6).map((tk) => {
                const proj = projects.find((p) => p.id === tk.projectId);
                return (
                  <Link
                    to="/tasks"
                    key={tk.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 8,
                      padding: "0.6rem 0.75rem",
                      borderRadius: 10,
                      border: "1px solid var(--border)",
                      textDecoration: "none",
                      color: "var(--text)",
                      alignItems: "center",
                    }}
                  >
                    <div style={{ display: "flex", gap: 8, alignItems: "center", minWidth: 0 }}>
                      <span style={{ width: 8, height: 28, borderRadius: 3, background: proj?.color ?? "var(--primary)", flexShrink: 0 }} />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {tk.title[lang] || tk.title.uz}
                        </div>
                        {proj && <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{proj.name[lang] || proj.name.uz}</div>}
                      </div>
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)", whiteSpace: "nowrap" }}>{fmtDate(tk.deadline, "MM-dd HH:mm")}</div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="card" style={{ padding: "1.1rem" }}>
          <div style={{ fontWeight: 600, marginBottom: 12, fontSize: 15 }}>{t("projectStats")}</div>
          {projects.length === 0 ? (
            <div style={{ color: "var(--text-muted)", fontSize: 13 }}>{t("noProjects")}</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {projects.map((p) => {
                const total = tasks.filter((x) => x.projectId === p.id).length;
                const done = tasks.filter((x) => x.projectId === p.id && x.status === "done").length;
                const pct = total === 0 ? 0 : Math.round((done / total) * 100);
                return (
                  <div key={p.id} style={{ padding: "0.6rem 0.75rem", border: "1px solid var(--border)", borderRadius: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <span style={{ width: 12, height: 12, borderRadius: 3, background: p.color }} />
                        <strong style={{ fontSize: 13 }}>{p.name[lang] || p.name.uz}</strong>
                      </div>
                      <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                        {done}/{total}
                      </span>
                    </div>
                    <div style={{ height: 6, background: "var(--hover)", borderRadius: 999, overflow: "hidden" }}>
                      <div style={{ width: `${pct}%`, height: "100%", background: p.color, transition: "width 0.4s ease" }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="card" style={{ padding: "1.1rem" }}>
        <div style={{ fontWeight: 600, marginBottom: 12, fontSize: 15 }}>{t("tagCloud")}</div>
        {Object.keys(tagCounts).length === 0 ? (
          <div style={{ color: "var(--text-muted)", fontSize: 13 }}>—</div>
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {Object.entries(tagCounts).map(([name, count]) => {
              const tg = tags.find((x) => x.name === name);
              return (
                <div key={name} style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <TagBadge name={name} color={tg?.color ?? "#6366f1"} />
                  <span style={{ fontSize: 12, color: "var(--text-muted)" }}>×{count}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
