import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { useApp } from "../context/AppContext";
import { Modal } from "../components/ui/Modal";
import { TaskForm } from "../components/tasks/TaskForm";
import { TaskCard } from "../components/tasks/TaskCard";
import type { Priority, Task, TaskStatus } from "../types";

export function TasksPage() {
  const { t, lang, tasks, projects, tags, upsertTask, deleteTask } = useApp();
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<Priority | "all">("all");
  const [tagFilter, setTagFilter] = useState<string>("all");
  const projectFilter = params.get("project") || "all";

  const filtered = useMemo(() => {
    return tasks
      .filter((tk) => (projectFilter === "all" ? true : tk.projectId === projectFilter))
      .filter((tk) => (statusFilter === "all" ? true : tk.status === statusFilter))
      .filter((tk) => (priorityFilter === "all" ? true : tk.priority === priorityFilter))
      .filter((tk) => (tagFilter === "all" ? true : tk.tags.includes(tagFilter)))
      .filter((tk) => {
        if (!q.trim()) return true;
        const s = q.toLowerCase();
        return (
          tk.title.uz.toLowerCase().includes(s) ||
          tk.title.ja.toLowerCase().includes(s) ||
          tk.subject.toLowerCase().includes(s)
        );
      })
      .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
  }, [tasks, q, statusFilter, priorityFilter, tagFilter, projectFilter]);

  const handleDelete = (id: string) => {
    if (confirm(t("confirmDelete"))) deleteTask(id);
  };

  const handleToggle = (tk: Task) => {
    upsertTask({ ...tk, status: tk.status === "done" ? "todo" : "done" });
  };

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>{t("tasks")}</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          <Plus size={16} /> {t("addTask")}
        </button>
      </div>

      <div className="card" style={{ padding: "0.85rem", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8 }}>
        <div style={{ position: "relative" }}>
          <Search size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
          <input className="input" placeholder={t("search")} value={q} onChange={(e) => setQ(e.target.value)} style={{ paddingLeft: 32 }} />
        </div>
        <select className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as any)}>
          <option value="all">{t("all")} — {t("status")}</option>
          <option value="todo">{t("todo")}</option>
          <option value="in-progress">{t("inProgress")}</option>
          <option value="done">{t("done")}</option>
        </select>
        <select className="select" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value as any)}>
          <option value="all">{t("all")} — {t("priority")}</option>
          <option value="high">{t("high")}</option>
          <option value="medium">{t("medium")}</option>
          <option value="low">{t("low")}</option>
        </select>
        <select className="select" value={tagFilter} onChange={(e) => setTagFilter(e.target.value)}>
          <option value="all">{t("all")} — {t("tags")}</option>
          {tags.map((tg) => (
            <option key={tg.id} value={tg.name}>
              #{tg.name}
            </option>
          ))}
        </select>
        <select
          className="select"
          value={projectFilter}
          onChange={(e) => {
            const v = e.target.value;
            if (v === "all") {
              params.delete("project");
              setParams(params);
            } else setParams({ project: v });
          }}
        >
          <option value="all">{t("all")} — {t("projects")}</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name[lang] || p.name.uz}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ padding: "3rem", textAlign: "center", color: "var(--text-muted)" }}>
          {t("noTasks")}
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 12 }}>
          {filtered.map((tk) => (
            <TaskCard
              key={tk.id}
              task={tk}
              onEdit={() => {
                setEditing(tk);
                setOpen(true);
              }}
              onDelete={() => handleDelete(tk.id)}
              onToggleStatus={() => handleToggle(tk)}
            />
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? t("editTask") : t("newTask")} maxWidth="720px">
        <TaskForm initial={editing} onSave={() => setOpen(false)} />
      </Modal>
    </div>
  );
}
