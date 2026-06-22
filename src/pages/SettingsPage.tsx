import { useState } from "react";
import { v4 as uuid } from "uuid";
import { Download, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { useApp } from "../context/AppContext";
import { TagBadge } from "../components/ui/Badges";

const tagPalette = ["#ef4444", "#f59e0b", "#10b981", "#6366f1", "#8b5cf6", "#ec4899", "#06b6d4", "#f97316"];

export function SettingsPage() {
  const { t, settings, updateSettings, tags, upsertTag, deleteTag, exportAll, resetAll, setLang } = useApp();
  const [newTag, setNewTag] = useState("");
  const [newTagColor, setNewTagColor] = useState(tagPalette[0]);

  const Row = ({ label, children }: any) => (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.85rem 0", borderBottom: "1px solid var(--border)", gap: 12, flexWrap: "wrap" }}>
      <div style={{ fontWeight: 500, fontSize: 14 }}>{label}</div>
      <div>{children}</div>
    </div>
  );

  return (
    <div style={{ display: "grid", gap: "1rem", maxWidth: 760 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>{t("settings")}</h1>

      <div className="card" style={{ padding: "0.5rem 1.1rem" }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 0 }}>
          {t("general")}
        </h3>

        <Row label={t("language")}>
          <select
            className="select"
            value={settings.language}
            onChange={(e) => {
              setLang(e.target.value as any);
            }}
            style={{ width: "auto" }}
          >
            <option value="uz">O'zbek</option>
            <option value="ja">日本語</option>
          </select>
        </Row>

        <Row label={t("darkMode")}>
          <button
            className="btn btn-secondary"
            onClick={() => updateSettings({ darkMode: !settings.darkMode })}
          >
            {settings.darkMode ? "🌙 " + t("enabled") : "☀️ " + t("disabled")}
          </button>
        </Row>

        <Row label={t("reminderTime")}>
          <select
            className="select"
            value={settings.reminderMinutes}
            onChange={(e) => updateSettings({ reminderMinutes: Number(e.target.value) })}
            style={{ width: "auto" }}
          >
            <option value={30}>{t("min30")}</option>
            <option value={60}>{t("hour1")}</option>
            <option value={1440}>{t("day1")}</option>
            <option value={2880}>{t("day2")}</option>
          </select>
        </Row>

        <Row label={t("autoTranslate")}>
          <button
            className="btn btn-secondary"
            onClick={() => updateSettings({ autoTranslate: !settings.autoTranslate })}
          >
            {settings.autoTranslate ? "✓ " + t("enabled") : "✗ " + t("disabled")}
          </button>
        </Row>

        <Row label={t("notifications")}>
          <button
            className="btn btn-secondary"
            onClick={() => updateSettings({ notificationsEnabled: !settings.notificationsEnabled })}
          >
            {settings.notificationsEnabled ? "🔔 " + t("enabled") : "🔕 " + t("disabled")}
          </button>
        </Row>
      </div>

      <div className="card" style={{ padding: "1.1rem" }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1, margin: "0 0 12px" }}>
          {t("tags")}
        </h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          {tags.length === 0 ? (
            <div style={{ fontSize: 13, color: "var(--text-muted)" }}>—</div>
          ) : (
            tags.map((tg) => (
              <div key={tg.id} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <TagBadge name={tg.name} color={tg.color} />
                <button
                  className="btn btn-ghost"
                  style={{ padding: 4, color: "var(--danger)" }}
                  onClick={() => {
                    if (confirm(t("confirmDelete"))) deleteTag(tg.id);
                  }}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))
          )}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const n = newTag.trim().toLowerCase().replace(/\s+/g, "-");
            if (!n) return;
            if (tags.find((x) => x.name === n)) {
              toast.error("Already exists");
              return;
            }
            upsertTag({ id: uuid(), name: n, color: newTagColor });
            setNewTag("");
            toast.success("+ " + n);
          }}
          style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}
        >
          <input
            className="input"
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            placeholder={t("tagName")}
            style={{ flex: 1, minWidth: 160 }}
          />
          <div style={{ display: "flex", gap: 4 }}>
            {tagPalette.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setNewTagColor(c)}
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 6,
                  background: c,
                  border: newTagColor === c ? "2px solid var(--text)" : "1px solid var(--border)",
                  cursor: "pointer",
                }}
              />
            ))}
          </div>
          <button type="submit" className="btn btn-primary">
            <Plus size={15} /> {t("addTag")}
          </button>
        </form>
      </div>

      <div className="card" style={{ padding: "1.1rem", display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button className="btn btn-secondary" onClick={exportAll}>
          <Download size={15} /> {t("exportData")}
        </button>
        <button
          className="btn btn-danger"
          onClick={() => {
            if (confirm(t("confirmDelete") + " (ALL DATA)")) resetAll();
          }}
        >
          <Trash2 size={15} /> {t("resetData")}
        </button>
      </div>
    </div>
  );
}
