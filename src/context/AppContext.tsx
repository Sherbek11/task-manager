import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { v4 as uuid } from "uuid";
import toast from "react-hot-toast";
import { useLocalStorage } from "../hooks/useLocalStorage";
import type {
  AppNotification,
  Lang,
  Member,
  Project,
  Settings,
  Tag,
  Task,
} from "../types";
import uz from "../i18n/uz.json";
import ja from "../i18n/ja.json";

const dict: Record<Lang, Record<string, string>> = { uz, ja };

interface AppState {
  tasks: Task[];
  projects: Project[];
  members: Member[];
  tags: Tag[];
  settings: Settings;
  notifications: AppNotification[];

  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;

  toggleDarkMode: () => void;
  updateSettings: (patch: Partial<Settings>) => void;

  upsertTask: (task: Task) => void;
  deleteTask: (id: string) => void;
  upsertProject: (p: Project) => void;
  deleteProject: (id: string) => void;
  upsertMember: (m: Member) => void;
  deleteMember: (id: string) => void;
  upsertTag: (tag: Tag) => void;
  deleteTag: (id: string) => void;

  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  resetAll: () => void;
  exportAll: () => void;
}

const Ctx = createContext<AppState | null>(null);

const defaultSettings: Settings = {
  language: "uz",
  darkMode: false,
  notificationsEnabled: true,
  reminderMinutes: 60,
  autoTranslate: true,
};

const seedProjects = (): Project[] => {
  const now = new Date().toISOString();
  return [
    {
      id: uuid(),
      name: { uz: "Diplom ishi", ja: "卒業論文" },
      description: {
        uz: "Bitiruv ishi tayyorlash",
        ja: "卒業論文の準備",
      },
      color: "#6366f1",
      members: [],
      startDate: now,
      endDate: new Date(Date.now() + 60 * 24 * 3600 * 1000).toISOString(),
      createdAt: now,
    },
    {
      id: uuid(),
      name: { uz: "Yapon tili kursi", ja: "日本語コース" },
      description: { uz: "JLPT N3 tayyorgarligi", ja: "JLPT N3 対策" },
      color: "#f59e0b",
      members: [],
      startDate: now,
      endDate: new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString(),
      createdAt: now,
    },
  ];
};

const seedTags = (): Tag[] => [
  { id: uuid(), name: "urgent", color: "#ef4444" },
  { id: uuid(), name: "study", color: "#6366f1" },
  { id: uuid(), name: "research", color: "#10b981" },
  { id: uuid(), name: "homework", color: "#f59e0b" },
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useLocalStorage<Settings>(
    "eduplan_settings",
    defaultSettings
  );
  const [projects, setProjects] = useLocalStorage<Project[]>(
    "eduplan_projects",
    seedProjects()
  );
  const [tasks, setTasks] = useLocalStorage<Task[]>("eduplan_tasks", []);
  const [members, setMembers] = useLocalStorage<Member[]>(
    "eduplan_members",
    []
  );
  const [tags, setTags] = useLocalStorage<Tag[]>("eduplan_tags", seedTags());
  const [notifications, setNotifications] = useLocalStorage<AppNotification[]>(
    "eduplan_notifications",
    []
  );

  const [lang, _setLang] = useState<Lang>(settings.language);

  useEffect(() => {
    _setLang(settings.language);
  }, [settings.language]);

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      settings.darkMode ? "dark" : "light"
    );
  }, [settings.darkMode]);

  const setLang = useCallback(
    (l: Lang) => {
      _setLang(l);
      setSettings((s) => ({ ...s, language: l }));
    },
    [setSettings]
  );

  const t = useCallback(
    (key: string) => dict[lang][key] ?? dict.uz[key] ?? key,
    [lang]
  );

  const toggleDarkMode = useCallback(() => {
    setSettings((s) => ({ ...s, darkMode: !s.darkMode }));
  }, [setSettings]);

  const updateSettings = useCallback(
    (patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch })),
    [setSettings]
  );

  // CRUD
  const upsertTask = useCallback(
    (task: Task) =>
      setTasks((prev) => {
        const i = prev.findIndex((x) => x.id === task.id);
        if (i === -1) return [task, ...prev];
        const cp = [...prev];
        cp[i] = task;
        return cp;
      }),
    [setTasks]
  );
  const deleteTask = useCallback(
    (id: string) => setTasks((prev) => prev.filter((x) => x.id !== id)),
    [setTasks]
  );

  const upsertProject = useCallback(
    (p: Project) =>
      setProjects((prev) => {
        const i = prev.findIndex((x) => x.id === p.id);
        if (i === -1) return [p, ...prev];
        const cp = [...prev];
        cp[i] = p;
        return cp;
      }),
    [setProjects]
  );
  const deleteProject = useCallback(
    (id: string) => {
      setProjects((prev) => prev.filter((x) => x.id !== id));
      setTasks((prev) =>
        prev.map((t) => (t.projectId === id ? { ...t, projectId: null } : t))
      );
    },
    [setProjects, setTasks]
  );

  const upsertMember = useCallback(
    (m: Member) =>
      setMembers((prev) => {
        const i = prev.findIndex((x) => x.id === m.id);
        if (i === -1) return [m, ...prev];
        const cp = [...prev];
        cp[i] = m;
        return cp;
      }),
    [setMembers]
  );
  const deleteMember = useCallback(
    (id: string) => {
      setMembers((prev) => prev.filter((x) => x.id !== id));
      setTasks((prev) =>
        prev.map((t) => ({
          ...t,
          assignedMembers: t.assignedMembers.filter((m) => m !== id),
        }))
      );
    },
    [setMembers, setTasks]
  );

  const upsertTag = useCallback(
    (tag: Tag) =>
      setTags((prev) => {
        const i = prev.findIndex((x) => x.id === tag.id);
        if (i === -1) return [...prev, tag];
        const cp = [...prev];
        cp[i] = tag;
        return cp;
      }),
    [setTags]
  );
  const deleteTag = useCallback(
    (id: string) => {
      const tag = tags.find((x) => x.id === id);
      setTags((prev) => prev.filter((x) => x.id !== id));
      if (tag) {
        setTasks((prev) =>
          prev.map((tk) => ({
            ...tk,
            tags: tk.tags.filter((n) => n !== tag.name),
          }))
        );
      }
    },
    [setTags, setTasks, tags]
  );

  const markNotificationRead = useCallback(
    (id: string) =>
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      ),
    [setNotifications]
  );
  const markAllNotificationsRead = useCallback(
    () => setNotifications((prev) => prev.map((n) => ({ ...n, read: true }))),
    [setNotifications]
  );

  const resetAll = useCallback(() => {
    [
      "eduplan_tasks",
      "eduplan_projects",
      "eduplan_members",
      "eduplan_tags",
      "eduplan_settings",
      "eduplan_notifications",
    ].forEach((k) => localStorage.removeItem(k));
    window.location.reload();
  }, []);

  const exportAll = useCallback(() => {
    const payload = {
      tasks,
      projects,
      members,
      tags,
      settings,
      notifications,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `eduplan-export-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [tasks, projects, members, tags, settings, notifications]);

  // Notification permission request
  useEffect(() => {
    if (
      settings.notificationsEnabled &&
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "default"
    ) {
      Notification.requestPermission().catch(() => {});
    }
  }, [settings.notificationsEnabled]);

  // Deadline reminder checker
  useEffect(() => {
    const check = () => {
      if (!settings.notificationsEnabled) return;
      const now = Date.now();
      const limit = settings.reminderMinutes * 60 * 1000;
      tasks.forEach((task) => {
        if (task.status === "done") return;
        const diff = new Date(task.deadline).getTime() - now;
        if (diff > 0 && diff <= limit) {
          // Already notified for this task within window?
          const existing = notifications.find(
            (n) =>
              n.taskId === task.id &&
              now - new Date(n.createdAt).getTime() < limit
          );
          if (existing) return;
          const title = task.title[lang] || task.title.uz;
          const msg = `${t("deadlineSoon")}: ${title}`;
          toast(msg, { icon: "⏰" });
          if (
            "Notification" in window &&
            Notification.permission === "granted"
          ) {
            try {
              new Notification("EduPlan Pro", { body: msg });
            } catch {
              /* ignore */
            }
          }
          setNotifications((prev) => [
            {
              id: uuid(),
              taskId: task.id,
              title,
              message: msg,
              createdAt: new Date().toISOString(),
              read: false,
            },
            ...prev,
          ]);
        }
      });
    };
    check();
    const id = setInterval(check, 60_000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks, settings, lang]);

  const value = useMemo<AppState>(
    () => ({
      tasks,
      projects,
      members,
      tags,
      settings,
      notifications,
      lang,
      setLang,
      t,
      toggleDarkMode,
      updateSettings,
      upsertTask,
      deleteTask,
      upsertProject,
      deleteProject,
      upsertMember,
      deleteMember,
      upsertTag,
      deleteTag,
      markNotificationRead,
      markAllNotificationsRead,
      resetAll,
      exportAll,
    }),
    [
      tasks,
      projects,
      members,
      tags,
      settings,
      notifications,
      lang,
      setLang,
      t,
      toggleDarkMode,
      updateSettings,
      upsertTask,
      deleteTask,
      upsertProject,
      deleteProject,
      upsertMember,
      deleteMember,
      upsertTag,
      deleteTag,
      markNotificationRead,
      markAllNotificationsRead,
      resetAll,
      exportAll,
    ]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
