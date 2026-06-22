import { useEffect, useState } from "react";
import { v4 as uuid } from "uuid";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { useApp } from "../../context/AppContext";
import { translate } from "../../utils/autoTranslate";
import type { Priority, Task, TaskStatus } from "../../types";

interface Props {
  initial?: Task | null;
  defaultDate?: string;
  onSave: () => void;
}

export function TaskForm({ initial, defaultDate, onSave }: Props) {
  const { t, lang, settings, projects, members, tags, upsertTask } = useApp();
  const [titleUz, setTitleUz] = useState(initial?.title.uz ?? "");
  const [titleJa, setTitleJa] = useState(initial?.title.ja ?? "");
  const [descUz, setDescUz] = useState(initial?.description.uz ?? "");
  const [descJa, setDescJa] = useState(initial?.description.ja ?? "");
  const [subject, setSubject] = useState(initial?.subject ?? "");
  const [deadline, setDeadline] = useState(
    initial?.deadline?.slice(0, 16) ??
      defaultDate ??
      new Date(Date.now() + 24 * 3600 * 1000).toISOString().slice(0, 16)
  );
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? "medium");
  const [status, setStatus] = useState<TaskStatus>(initial?.status ?? "todo");
  const [projectId, setProjectId] = useState<string | null>(initial?.projectId ?? null);
  const [selTags, setSelTags] = useState<string[]>(initial?.tags ?? []);
  const [selMembers, setSelMembers] = useState<string[]>(initial?.assignedMembers ?? []);
  const [translating, setTranslating] = useState(false);

  useEffect(() => {
    if (initial) return;
  }, [initial]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let _titleUz = titleUz.trim();
    let _titleJa = titleJa.trim();
    let _descUz = descUz.trim();
    let _descJa = descJa.trim();

    if (!_titleUz && !_titleJa) {
      toast.error(t("title") + " ✗");
      return;
    }
    if (!deadline) {
      toast.error(t("deadline") + " ✗");
      return;
    }

    if (settings.autoTranslate) {
      setTranslating(true);
      try {
        if (lang === "uz") {
          if (_titleUz && !_titleJa) _titleJa = await translate(_titleUz, "uz", "ja");
          if (_descUz && !_descJa) _descJa = await translate(_descUz, "uz", "ja");
        } else {
          if (_titleJa && !_titleUz) _titleUz = await translate(_titleJa, "ja", "uz");
          if (_descJa && !_descUz) _descUz = await translate(_descJa, "ja", "uz");
        }
      } catch {
        /* ignore */
      } finally {
        setTranslating(false);
      }
    }

    // Fallback to mirror
    if (!_titleUz) _titleUz = _titleJa;
    if (!_titleJa) _titleJa = _titleUz;
    if (!_descUz) _descUz = _descJa;
    if (!_descJa) _descJa = _descUz;

    const task: Task = {
      id: initial?.id ?? uuid(),
      title: { uz: _titleUz, ja: _titleJa },
      description: { uz: _descUz, ja: _descJa },
      subject,
      deadline: new Date(deadline).toISOString(),
      priority,
      tags: selTags,
      projectId,
      assignedMembers: selMembers,
      status,
      createdAt: initial?.createdAt ?? new Date().toISOString(),
    };
    upsertTask(task);
    toast.success(initial ? "✓" : "+ " + t("newTask"));
    onSave();
  };

  const toggle = (arr: string[], set: (v: string[]) => void, v: string) => {
    set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: "0.85rem" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
        <div>
          <label className="label">{t("title")} (UZ) *</label>
          <input className="input" value={titleUz} onChange={(e) => setTitleUz(e.target.value)} placeholder="Vazifa nomi" />
        </div>
        <div>
          <label className="label">{t("title")} (JA)</label>
          <input className="input" value={titleJa} onChange={(e) => setTitleJa(e.target.value)} placeholder="タイトル" />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
        <div>
          <label className="label">{t("description")} (UZ)</label>
          <textarea className="textarea" value={descUz} onChange={(e) => setDescUz(e.target.value)} />
        </div>
        <div>
          <label className="label">{t("description")} (JA)</label>
          <textarea className="textarea" value={descJa} onChange={(e) => setDescJa(e.target.value)} />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem" }}>
        <div>
          <label className="label">{t("subject")}</label>
          <input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Math" />
        </div>
        <div>
          <label className="label">{t("deadline")} *</label>
          <input className="input" type="datetime-local" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
        </div>
        <div>
          <label className="label">{t("priority")}</label>
          <select className="select" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
            <option value="high">{t("high")}</option>
            <option value="medium">{t("medium")}</option>
            <option value="low">{t("low")}</option>
          </select>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
        <div>
          <label className="label">{t("status")}</label>
          <select className="select" value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
            <option value="todo">{t("todo")}</option>
            <option value="in-progress">{t("inProgress")}</option>
            <option value="done">{t("done")}</option>
          </select>
        </div>
        <div>
          <label className="label">{t("project")}</label>
          <select className="select" value={projectId ?? ""} onChange={(e) => setProjectId(e.target.value || null)}>
            <option value="">— {t("noProject")} —</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name[lang] || p.name.uz}
              </option>
            ))}
          </select>
        </div>
      </div>

      {tags.length > 0 && (
        <div>
          <label className="label">{t("tags")}</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {tags.map((tg) => (
              <button
                type="button"
                key={tg.id}
                onClick={() => toggle(selTags, setSelTags, tg.name)}
                style={{
                  background: selTags.includes(tg.name) ? tg.color : `${tg.color}22`,
                  color: selTags.includes(tg.name) ? "#fff" : tg.color,
                  border: `1px solid ${tg.color}55`,
                  padding: "4px 12px",
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                #{tg.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {members.length > 0 && (
        <div>
          <label className="label">{t("assignedMembers")}</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {members.map((m) => (
              <label
                key={m.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "4px 10px",
                  borderRadius: 999,
                  border: "1px solid var(--border)",
                  background: selMembers.includes(m.id) ? "color-mix(in srgb, var(--primary) 15%, transparent)" : "transparent",
                  cursor: "pointer",
                  fontSize: 13,
                }}
              >
                <input
                  type="checkbox"
                  checked={selMembers.includes(m.id)}
                  onChange={() => toggle(selMembers, setSelMembers, m.id)}
                  style={{ accentColor: "var(--primary)" }}
                />
                {m.name}
              </label>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: "0.5rem" }}>
        <button type="submit" className="btn btn-primary" disabled={translating}>
          {translating ? (
            <>
              <Loader2 size={16} className="spin" /> {t("translating")}
            </>
          ) : (
            t("save")
          )}
        </button>
      </div>
    </form>
  );
}
