import { CalendarDays, Edit2, Trash2 } from "lucide-react";
import { useApp } from "../../context/AppContext";
import type { Task } from "../../types";
import { PriorityBadge, StatusBadge, TagBadge } from "../ui/Badges";
import { fmtDate } from "../../utils/dateHelpers";

export function TaskCard({
  task,
  onEdit,
  onDelete,
  onToggleStatus,
}: {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
  onToggleStatus: () => void;
}) {
  const { lang, t, projects, members, tags } = useApp();
  const project = projects.find((p) => p.id === task.projectId);
  const assigned = members.filter((m) => task.assignedMembers.includes(m.id));
  const overdue = new Date(task.deadline).getTime() < Date.now() && task.status !== "done";

  return (
    <div className="card" style={{ padding: "1rem", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "flex-start" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-start", flex: 1, minWidth: 0 }}>
          <input
            type="checkbox"
            checked={task.status === "done"}
            onChange={onToggleStatus}
            style={{ width: 18, height: 18, marginTop: 3, accentColor: "var(--success)", cursor: "pointer" }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontWeight: 600,
                fontSize: 15,
                textDecoration: task.status === "done" ? "line-through" : "none",
                opacity: task.status === "done" ? 0.6 : 1,
                wordBreak: "break-word",
              }}
            >
              {task.title[lang] || task.title.uz}
            </div>
            {task.subject && <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{task.subject}</div>}
          </div>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          <button className="btn btn-ghost" onClick={onEdit} aria-label="Edit" style={{ padding: 6 }}>
            <Edit2 size={15} />
          </button>
          <button className="btn btn-ghost" onClick={onDelete} aria-label="Delete" style={{ padding: 6, color: "var(--danger)" }}>
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {task.description[lang] && (
        <div style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.5 }}>
          {task.description[lang] || task.description.uz}
        </div>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
        <PriorityBadge priority={task.priority} />
        <StatusBadge status={task.status} />
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            fontSize: 12,
            color: overdue ? "var(--danger)" : "var(--text-muted)",
            fontWeight: overdue ? 600 : 400,
          }}
        >
          <CalendarDays size={13} />
          {fmtDate(task.deadline, "yyyy-MM-dd HH:mm")}
          {overdue && ` (${t("overdue")})`}
        </span>
        {project && (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--text-muted)" }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: project.color }} />
            {project.name[lang] || project.name.uz}
          </span>
        )}
      </div>

      {task.tags.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
          {task.tags.map((tname) => {
            const tg = tags.find((x) => x.name === tname);
            return <TagBadge key={tname} name={tname} color={tg?.color ?? "#6366f1"} />;
          })}
        </div>
      )}

      {assigned.length > 0 && (
        <div style={{ display: "flex", gap: 4, marginTop: 2 }}>
          {assigned.slice(0, 5).map((m) => (
            <div
              key={m.id}
              title={m.name}
              style={{
                width: 26,
                height: 26,
                borderRadius: 999,
                background: m.avatar ? `url(${m.avatar}) center/cover` : "var(--primary)",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 11,
                fontWeight: 600,
                border: "2px solid var(--card)",
                marginLeft: -4,
              }}
            >
              {!m.avatar && m.name.slice(0, 1).toUpperCase()}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
