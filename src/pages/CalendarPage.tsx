import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useApp } from "../context/AppContext";
import {
  addMonths,
  addWeeks,
  fmtDate,
  isSameDay,
  isToday,
  monthDays,
  subMonths,
  subWeeks,
  weekDays,
} from "../utils/dateHelpers";
import { format } from "date-fns";
import { Modal } from "../components/ui/Modal";
import { TaskForm } from "../components/tasks/TaskForm";
import type { Task } from "../types";
import { PriorityBadge, StatusBadge } from "../components/ui/Badges";

type View = "month" | "week";

export function CalendarPage() {
  const { t, lang, tasks, projects } = useApp();
  const [cursor, setCursor] = useState<Date>(new Date());
  const [view, setView] = useState<View>("month");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formDate, setFormDate] = useState<string | undefined>(undefined);

  const next = () => setCursor(view === "month" ? addMonths(cursor, 1) : addWeeks(cursor, 1));
  const prev = () => setCursor(view === "month" ? subMonths(cursor, 1) : subWeeks(cursor, 1));

  const days = view === "month" ? monthDays(cursor) : weekDays(cursor);
  const weekdayNames =
    lang === "ja"
      ? ["月", "火", "水", "木", "金", "土", "日"]
      : ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"];

  const tasksFor = (d: Date) =>
    tasks.filter((tk) => isSameDay(new Date(tk.deadline), d));

  const openCreateAt = (d: Date) => {
    const date = new Date(d);
    date.setHours(12, 0, 0, 0);
    setFormDate(date.toISOString().slice(0, 16));
    setSelectedTask(null);
    setFormOpen(true);
  };

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>{t("calendar")}</h1>
        <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
          <button className="btn btn-secondary" onClick={() => setCursor(new Date())}>
            {t("today")}
          </button>
          <button className="btn btn-secondary" onClick={prev} aria-label="Prev">
            <ChevronLeft size={16} />
          </button>
          <div style={{ fontWeight: 600, fontSize: 15, minWidth: 130, textAlign: "center" }}>
            {view === "month"
              ? format(cursor, lang === "ja" ? "yyyy年 M月" : "yyyy MMMM")
              : `${format(days[0], "MM-dd")} ~ ${format(days[6], "MM-dd")}`}
          </div>
          <button className="btn btn-secondary" onClick={next} aria-label="Next">
            <ChevronRight size={16} />
          </button>
          <div style={{ display: "flex", gap: 2, background: "var(--card)", border: "1px solid var(--border)", borderRadius: 10, padding: 3 }}>
            {(["month", "week"] as View[]).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                style={{
                  padding: "5px 12px",
                  borderRadius: 7,
                  border: "none",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  background: view === v ? "var(--primary)" : "transparent",
                  color: view === v ? "var(--primary-fg)" : "var(--text)",
                }}
              >
                {v === "month" ? t("month") : t("week")}
              </button>
            ))}
          </div>
          <button
            className="btn btn-primary"
            onClick={() => {
              setSelectedTask(null);
              setFormDate(undefined);
              setFormOpen(true);
            }}
          >
            <Plus size={16} /> {t("addTask")}
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: "0.75rem" }}>
        {view === "month" ? (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", marginBottom: 6 }}>
              {weekdayNames.map((d) => (
                <div key={d} style={{ textAlign: "center", padding: "0.4rem", fontSize: 12, fontWeight: 700, color: "var(--text-muted)" }}>
                  {d}
                </div>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
              {days.map((d) => {
                const sameMonth = d.getMonth() === cursor.getMonth();
                const today = isToday(d);
                const past = d.getTime() < new Date().setHours(0, 0, 0, 0);
                const ds = tasksFor(d);
                return (
                  <div
                    key={d.toISOString()}
                    onClick={() => openCreateAt(d)}
                    style={{
                      minHeight: 96,
                      padding: 6,
                      borderRadius: 8,
                      border: today ? "2px solid var(--primary)" : "1px solid var(--border)",
                      background: today ? "color-mix(in srgb, var(--primary) 8%, var(--card))" : "var(--card)",
                      opacity: !sameMonth ? 0.45 : past && !today ? 0.7 : 1,
                      cursor: "pointer",
                      display: "flex",
                      flexDirection: "column",
                      gap: 3,
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: today ? 700 : 500, color: today ? "var(--primary)" : "var(--text)" }}>
                      {fmtDate(d, "d")}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 2, overflow: "hidden" }}>
                      {ds.slice(0, 3).map((tk) => {
                        const proj = projects.find((p) => p.id === tk.projectId);
                        return (
                          <div
                            key={tk.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTask(tk);
                            }}
                            title={tk.title[lang]}
                            style={{
                              background: proj?.color ?? "var(--primary)",
                              color: "white",
                              fontSize: 10,
                              padding: "2px 5px",
                              borderRadius: 4,
                              fontWeight: 600,
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                              textDecoration: tk.status === "done" ? "line-through" : "none",
                              opacity: tk.status === "done" ? 0.7 : 1,
                            }}
                          >
                            {tk.title[lang] || tk.title.uz}
                          </div>
                        );
                      })}
                      {ds.length > 3 && (
                        <div style={{ fontSize: 10, color: "var(--text-muted)", fontWeight: 600 }}>+{ds.length - 3}</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          // Week view with time slots
          <div style={{ display: "grid", gridTemplateColumns: "60px repeat(7, 1fr)", gap: 4 }}>
            <div />
            {days.map((d, i) => (
              <div key={i} style={{ textAlign: "center", padding: "0.4rem", fontSize: 12, fontWeight: 600, color: isToday(d) ? "var(--primary)" : "var(--text-muted)" }}>
                <div>{weekdayNames[i]}</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: isToday(d) ? "var(--primary)" : "var(--text)" }}>{fmtDate(d, "d")}</div>
              </div>
            ))}
            {Array.from({ length: 15 }, (_, h) => h + 8).map((hour) => (
              <>
                <div key={`h-${hour}`} style={{ fontSize: 11, color: "var(--text-muted)", textAlign: "right", padding: "0.4rem 0.3rem" }}>
                  {String(hour).padStart(2, "0")}:00
                </div>
                {days.map((d) => {
                  const slot = tasksFor(d).filter((tk) => new Date(tk.deadline).getHours() === hour);
                  const today = isToday(d);
                  const past = d.getTime() < new Date().setHours(0, 0, 0, 0);
                  return (
                    <div
                      key={`${d.toISOString()}-${hour}`}
                      onClick={() => {
                        const x = new Date(d);
                        x.setHours(hour, 0, 0, 0);
                        setFormDate(x.toISOString().slice(0, 16));
                        setSelectedTask(null);
                        setFormOpen(true);
                      }}
                      style={{
                        minHeight: 42,
                        padding: 3,
                        borderRadius: 6,
                        border: today ? "1px solid var(--primary)" : "1px solid var(--border)",
                        background: "var(--card)",
                        opacity: past && !today ? 0.7 : 1,
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                      }}
                    >
                      {slot.map((tk) => {
                        const proj = projects.find((p) => p.id === tk.projectId);
                        return (
                          <div
                            key={tk.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTask(tk);
                            }}
                            style={{
                              background: proj?.color ?? "var(--primary)",
                              color: "white",
                              fontSize: 10,
                              padding: "2px 5px",
                              borderRadius: 4,
                              fontWeight: 600,
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {tk.title[lang] || tk.title.uz}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </>
            ))}
          </div>
        )}
      </div>

      {/* Task details modal */}
      <Modal open={!!selectedTask} onClose={() => setSelectedTask(null)} title={t("details")}>
        {selectedTask && (
          <div style={{ display: "grid", gap: "0.75rem" }}>
            <h3 style={{ margin: 0, fontSize: 18 }}>{selectedTask.title[lang] || selectedTask.title.uz}</h3>
            {selectedTask.description[lang] && (
              <p style={{ color: "var(--text-muted)", margin: 0, lineHeight: 1.6 }}>
                {selectedTask.description[lang] || selectedTask.description.uz}
              </p>
            )}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <PriorityBadge priority={selectedTask.priority} />
              <StatusBadge status={selectedTask.status} />
            </div>
            <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
              {t("deadline")}: {fmtDate(selectedTask.deadline, "yyyy-MM-dd HH:mm")}
            </div>
            {selectedTask.subject && (
              <div style={{ fontSize: 13 }}>
                <strong>{t("subject")}:</strong> {selectedTask.subject}
              </div>
            )}
            <button
              className="btn btn-primary"
              onClick={() => {
                setFormOpen(true);
              }}
            >
              {t("edit")}
            </button>
          </div>
        )}
      </Modal>

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={selectedTask ? t("editTask") : t("newTask")} maxWidth="720px">
        <TaskForm
          initial={selectedTask}
          defaultDate={formDate}
          onSave={() => {
            setFormOpen(false);
            setSelectedTask(null);
          }}
        />
      </Modal>
    </div>
  );
}
