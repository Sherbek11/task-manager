export type Lang = "ja" | "uz";

export interface Bilingual {
  ja: string;
  uz: string;
}

export type Priority = "high" | "medium" | "low";
export type TaskStatus = "todo" | "in-progress" | "done";
export type Role = "owner" | "editor" | "viewer";

export interface Task {
  id: string;
  title: Bilingual;
  description: Bilingual;
  subject: string;
  deadline: string;
  priority: Priority;
  tags: string[];
  projectId: string | null;
  assignedMembers: string[];
  status: TaskStatus;
  createdAt: string;
}

export interface Project {
  id: string;
  name: Bilingual;
  description: Bilingual;
  color: string;
  members: string[];
  startDate: string;
  endDate: string;
  createdAt: string;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string;
  preferredLang: Lang;
  joinedAt: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Settings {
  language: Lang;
  darkMode: boolean;
  notificationsEnabled: boolean;
  reminderMinutes: number;
  autoTranslate: boolean;
}

export interface AppNotification {
  id: string;
  taskId: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}
