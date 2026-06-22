import { useState } from "react";
import { v4 as uuid } from "uuid";
import { Edit2, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { useApp } from "../context/AppContext";
import { Modal } from "../components/ui/Modal";
import { translate } from "../utils/autoTranslate";
import { fmtDate } from "../utils/dateHelpers";
import type { Project } from "../types";

const palette = ["#6366f1", "#f59e0b", "#10b981", "#ef4444", "#f97316", "#06b6d4", "#8b5cf6", "#ec4899"];

function ProjectForm({ initial, onClose }: { initial: Project | null; onClose: () => void }) {
  const { t, lang, settings, upsertProject } = useApp();
  const [nameUz, setNameUz] = useState(initial?.name.uz ?? "");
  const [nameJa, setNameJa] = useState(initial?.name.ja ?? "");
  const [descUz, setDescUz] = useState(initial?.description.uz ?? "");
  const [descJa, setDescJa] = useState(initial?.description.ja ?? "");
  const [color, setColor] = useState(initial?.color ?? palette[0]);
  const [startDate, setStartDate] = useState(initial?.startDate?.slice(0, 10) ?? new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(
    initial?.endDate?.slice(0, 10) ?? new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().slice(0, 10)
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    let _u = nameUz.trim();
    let _j = nameJa.trim();
    if (!_u && !_j) {
      toast.error(t("name") + " ✗");
      return;
    }
    let _du = descUz.trim();
    let _dj = descJa.trim();
    if (settings.autoTranslate) {
      if (lang === "uz") {
        if (_u && !_j) _j = await translate(_u, "uz", "ja");
        if (_du && !_dj) _dj = await translate(_du, "uz", "ja");
      } else {
        if (_j && !_u) _u = await translate(_j, "ja", "uz");
        if (_dj && !_du) _du = await translate(_dj, "ja", "uz");
      }
    }
    if (!_u) _u = _j;
    if (!_j) _j = _u;
    upsertProject({
      id: initial?.id ?? uuid(),
      name: { uz: _u, ja: _j },
      description: { uz: _du, ja: _dj },
      color,
      members: initial?.members ?? [],
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
      createdAt: initial?.createdAt ?? new Date().toISOString(),
    });
    toast.success("✓");
    onClose();
  };

  return (
    <form onSubmit={submit} style={{ display: "grid", gap: "0.85rem" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <div>
          <label className="label">{t("name")} (UZ) *</label>
          <input className="input" value={nameUz} onChange={(e) => setNameUz(e.target.value)} />
        </div>
        <div>
          <label className="label">{t("name")} (JA)</label>
          <input className="input" value={nameJa} onChange={(e) => setNameJa(e.target.value)} />
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <div>
          <label className="label">{t("description")} (UZ)</label>
          <textarea className="textarea" value={descUz} onChange={(e) => setDescUz(e.target.value)} />
        </div>
        <div>
          <label className="label">{t("description")} (JA)</label>
          <textarea className="textarea" value={descJa} onChange={(e) => setDescJa(e.target.value)} />
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <div>
          <label className="label">{t("startDate")}</label>
          <input className="input" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </div>
        <div>
          <label className="label">{t("endDate")}</label>
          <input className="input" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>
      </div>
      <div>
        <label className="label">{t("color")}</label>
        <div style={{ display: "flex", gap: 8 }}>
          {palette.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: c,
                border: color === c ? "3px solid var(--text)" : "2px solid var(--border)",
                cursor: "pointer",
              }}
            />
          ))}
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button type="submit" className="btn btn-primary">
          {t("save")}
        </button>
      </div>
    </form>
  );
}

export function ProjectsPage() {
  const { t, lang, projects, tasks, deleteProject } = useApp();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>{t("projects")}</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          <Plus size={16} /> {t("addProject")}
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="card" style={{ padding: "3rem", textAlign: "center", color: "var(--text-muted)" }}>
          {t("noProjects")}
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
          {projects.map((p) => {
            const ts = tasks.filter((tk) => tk.projectId === p.id);
            const done = ts.filter((tk) => tk.status === "done").length;
            const pct = ts.length === 0 ? 0 : Math.round((done / ts.length) * 100);
            return (
              <div key={p.id} className="card" style={{ padding: "1rem", display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center", minWidth: 0 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: p.color, flexShrink: 0 }} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{p.name[lang] || p.name.uz}</div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
                        {fmtDate(p.startDate, "MMM d")} → {fmtDate(p.endDate, "MMM d")}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 2 }}>
                    <button
                      className="btn btn-ghost"
                      style={{ padding: 6 }}
                      onClick={() => {
                        setEditing(p);
                        setOpen(true);
                      }}
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      className="btn btn-ghost"
                      style={{ padding: 6, color: "var(--danger)" }}
                      onClick={() => {
                        if (confirm(t("confirmDelete"))) deleteProject(p.id);
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                {p.description[lang] && (
                  <div style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.5 }}>{p.description[lang]}</div>
                )}
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-muted)", marginBottom: 4 }}>
                    <span>{ts.length} {t("tasks_count")}</span>
                    <span>
                      {done}/{ts.length} ({pct}%)
                    </span>
                  </div>
                  <div style={{ height: 6, background: "var(--hover)", borderRadius: 999, overflow: "hidden" }}>
                    <div style={{ width: `${pct}%`, height: "100%", background: p.color, transition: "width 0.4s ease" }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? t("editProject") : t("newProject")}>
        <ProjectForm initial={editing} onClose={() => setOpen(false)} />
      </Modal>
    </div>
  );
}
