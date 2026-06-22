import { useState } from "react";
import { v4 as uuid } from "uuid";
import { Edit2, Mail, Plus, Trash2, Upload } from "lucide-react";
import toast from "react-hot-toast";
import { useApp } from "../context/AppContext";
import { Modal } from "../components/ui/Modal";
import type { Lang, Member, Role } from "../types";

function MemberForm({ initial, onClose }: { initial: Member | null; onClose: () => void }) {
  const { t, upsertMember } = useApp();
  const [name, setName] = useState(initial?.name ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [role, setRole] = useState<Role>(initial?.role ?? "viewer");
  const [avatar, setAvatar] = useState(initial?.avatar ?? "");
  const [preferredLang, setPreferredLang] = useState<Lang>(initial?.preferredLang ?? "uz");

  const onFile = (f: File) => {
    if (f.size > 2 * 1024 * 1024) {
      toast.error("Max 2MB");
      return;
    }
    const r = new FileReader();
    r.onload = () => setAvatar(r.result as string);
    r.readAsDataURL(f);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error(t("name") + " ✗");
      return;
    }
    upsertMember({
      id: initial?.id ?? uuid(),
      name: name.trim(),
      email: email.trim(),
      role,
      avatar,
      preferredLang,
      joinedAt: initial?.joinedAt ?? new Date().toISOString(),
    });
    toast.success("✓");
    onClose();
  };

  return (
    <form onSubmit={submit} style={{ display: "grid", gap: "0.85rem" }}>
      <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
        <div
          style={{
            width: 76,
            height: 76,
            borderRadius: 999,
            background: avatar ? `url(${avatar}) center/cover` : "linear-gradient(135deg, var(--primary), var(--accent))",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 28,
            fontWeight: 700,
            flexShrink: 0,
          }}
        >
          {!avatar && (name.trim()[0] || "?").toUpperCase()}
        </div>
        <label className="btn btn-secondary" style={{ cursor: "pointer" }}>
          <Upload size={15} /> {t("avatar")}
          <input
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
          />
        </label>
      </div>
      <div>
        <label className="label">{t("name")} *</label>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <label className="label">{t("email")}</label>
        <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <div>
          <label className="label">{t("role")}</label>
          <select className="select" value={role} onChange={(e) => setRole(e.target.value as Role)}>
            <option value="owner">{t("owner")}</option>
            <option value="editor">{t("editor")}</option>
            <option value="viewer">{t("viewer")}</option>
          </select>
        </div>
        <div>
          <label className="label">{t("language")}</label>
          <select className="select" value={preferredLang} onChange={(e) => setPreferredLang(e.target.value as Lang)}>
            <option value="uz">O'zbek</option>
            <option value="ja">日本語</option>
          </select>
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

export function MembersPage() {
  const { t, members, tasks, deleteMember } = useApp();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>{t("members")}</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          <Plus size={16} /> {t("addMember")}
        </button>
      </div>

      {members.length === 0 ? (
        <div className="card" style={{ padding: "3rem", textAlign: "center", color: "var(--text-muted)" }}>
          {t("noMembers")}
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12 }}>
          {members.map((m) => {
            const taskCount = tasks.filter((tk) => tk.assignedMembers.includes(m.id)).length;
            return (
              <div key={m.id} className="card" style={{ padding: "1rem", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, textAlign: "center" }}>
                <div
                  style={{
                    width: 76,
                    height: 76,
                    borderRadius: 999,
                    background: m.avatar ? `url(${m.avatar}) center/cover` : "linear-gradient(135deg, var(--primary), var(--accent))",
                    color: "white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 28,
                    fontWeight: 700,
                  }}
                >
                  {!m.avatar && m.name[0]?.toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{m.name}</div>
                  {m.email && (
                    <div style={{ fontSize: 12, color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 4, justifyContent: "center", marginTop: 2 }}>
                      <Mail size={11} /> {m.email}
                    </div>
                  )}
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
                  <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 999, background: "color-mix(in srgb, var(--primary) 15%, transparent)", color: "var(--primary)", fontWeight: 600 }}>
                    {t(m.role)}
                  </span>
                  <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 999, background: "var(--hover)", fontWeight: 600 }}>
                    {taskCount} {t("tasks_count")}
                  </span>
                </div>
                <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
                  <button
                    className="btn btn-secondary"
                    style={{ padding: "5px 10px" }}
                    onClick={() => {
                      setEditing(m);
                      setOpen(true);
                    }}
                  >
                    <Edit2 size={13} />
                  </button>
                  <button
                    className="btn btn-secondary"
                    style={{ padding: "5px 10px", color: "var(--danger)" }}
                    onClick={() => {
                      if (confirm(t("confirmDelete"))) deleteMember(m.id);
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? t("editMember") : t("newMember")}>
        <MemberForm initial={editing} onClose={() => setOpen(false)} />
      </Modal>
    </div>
  );
}
