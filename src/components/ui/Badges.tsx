import type { Priority, TaskStatus } from "../../types";
import { useApp } from "../../context/AppContext";

const priorityColors: Record<Priority, { bg: string; fg: string }> = {
  high: { bg: "#fee2e2", fg: "#b91c1c" },
  medium: { bg: "#fef3c7", fg: "#b45309" },
  low: { bg: "#dcfce7", fg: "#15803d" },
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  const { t } = useApp();
  const c = priorityColors[priority];
  return (
    <span
      style={{
        background: c.bg,
        color: c.fg,
        padding: "2px 8px",
        borderRadius: 999,
        fontSize: 11,
        fontWeight: 600,
        textTransform: "uppercase",
        letterSpacing: 0.3,
      }}
    >
      {t(priority)}
    </span>
  );
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  const { t } = useApp();
  const map: Record<TaskStatus, { bg: string; fg: string; key: string }> = {
    todo: { bg: "#e0e7ff", fg: "#3730a3", key: "todo" },
    "in-progress": { bg: "#fef3c7", fg: "#92400e", key: "inProgress" },
    done: { bg: "#d1fae5", fg: "#065f46", key: "done" },
  };
  const c = map[status];
  return (
    <span
      style={{
        background: c.bg,
        color: c.fg,
        padding: "2px 8px",
        borderRadius: 999,
        fontSize: 11,
        fontWeight: 600,
      }}
    >
      {t(c.key)}
    </span>
  );
}

export function TagBadge({
  name,
  color,
  onClick,
  active,
}: {
  name: string;
  color: string;
  onClick?: () => void;
  active?: boolean;
}) {
  return (
    <span
      onClick={onClick}
      style={{
        background: active ? color : `${color}22`,
        color: active ? "#fff" : color,
        border: `1px solid ${color}55`,
        padding: "2px 10px",
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 600,
        cursor: onClick ? "pointer" : "default",
        userSelect: "none",
      }}
    >
      #{name}
    </span>
  );
}
