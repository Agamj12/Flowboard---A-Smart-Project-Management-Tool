import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import toast from "react-hot-toast";
import type {
  Project,
  Task,
  Comment,
  Notification,
  Activity,
  Status,
  Priority,
  ProjectMember,
  User,
} from "../types";
import {
  mockActivity,
  mockComments,
  mockMembers,
  mockNotifications,
  mockProjects,
  mockTasks,
  mockUsers,
} from "../data/mockData";
import { useAuth } from "./AuthContext";

export type ThemeMode = "light" | "dark";

interface SocketEvent {
  type:
    | "task_created"
    | "task_updated"
    | "task_deleted"
    | "task_assigned"
    | "task_moved"
    | "comment_added"
    | "member_added"
    | "project_created"
    | "status_changed";
  payload: any;
  at: string;
}

interface AppState {
  users: User[];
  projects: Project[];
  tasks: Task[];
  comments: Comment[];
  notifications: Notification[];
  activity: Activity[];
  members: ProjectMember[];
  theme: ThemeMode;
  setTheme: (t: ThemeMode) => void;
  toggleTheme: () => void;

  // Projects
  createProject: (input: Partial<Project>) => Project;
  updateProject: (id: number, patch: Partial<Project>) => void;
  deleteProject: (id: number) => void;
  addMember: (project_id: number, email: string, role?: "Admin" | "Member") => boolean;

  // Tasks
  createTask: (input: Omit<Partial<Task>, "id"> & { title: string; project_id: number }) => Task;
  updateTask: (id: number, patch: Partial<Task>) => void;
  deleteTask: (id: number) => void;
  moveTask: (id: number, status: Status) => void;

  // Comments
  addComment: (task_id: number, text: string) => Comment;

  // Notifications
  markAllRead: () => void;
  markRead: (id: number) => void;

  // UI helpers
  membersForProject: (projectId: number) => User[];
  roleForProject: (projectId: number) => "Admin" | "Member" | null;
  unreadCount: number;

  // Event stream (simulated Socket.IO)
  lastEvent: SocketEvent | null;
  emit: (event: Omit<SocketEvent, "at">) => void;

  // Search/filter state
  search: string;
  setSearch: (s: string) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

function readTheme(): ThemeMode {
  try {
    const v = localStorage.getItem("fb_theme");
    if (v === "light" || v === "dark") return v;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
  } catch {
    /* ignore */
  }
  return "light";
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  const [users] = useState<User[]>(mockUsers);
  const [projects, setProjects] = useState<Project[]>(mockProjects);
  const [tasks, setTasks] = useState<Task[]>(mockTasks);
  const [comments, setComments] = useState<Comment[]>(mockComments);
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [activity, setActivity] = useState<Activity[]>(mockActivity);
  const [members, setMembers] = useState<ProjectMember[]>(mockMembers);
  const [theme, setThemeState] = useState<ThemeMode>(readTheme);
  const [search, setSearch] = useState("");
  const [lastEvent, setLastEvent] = useState<SocketEvent | null>(null);

  const eventQueueRef = useRef<SocketEvent[]>([]);

  // Theme: apply class
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
    try {
      localStorage.setItem("fb_theme", theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  const setTheme = (t: ThemeMode) => setThemeState(t);
  const toggleTheme = () => setThemeState((t) => (t === "light" ? "dark" : "light"));

  const unreadCount = useMemo(
    () => notifications.filter((n) => n.user_id === (user?.id ?? -1) && !n.is_read).length,
    [notifications, user]
  );

  const membersForProject = (projectId: number) => {
    const userIds = members.filter((m) => m.project_id === projectId).map((m) => m.user_id);
    return users.filter((u) => userIds.includes(u.id));
  };

  const roleForProject = (projectId: number): "Admin" | "Member" | null => {
    if (!user) return null;
    const membership = members.find((m) => m.project_id === projectId && m.user_id === user.id);
    if (!membership) return null;
    return membership.role;
  };

  const emit: AppState["emit"] = (event) => {
    const full: SocketEvent = { ...event, at: new Date().toISOString() };
    eventQueueRef.current.push(full);
    if (eventQueueRef.current.length > 20) eventQueueRef.current.shift();
    setLastEvent(full);
  };

  const pushNotification = (n: Omit<Notification, "id" | "created_at" | "is_read"> & { is_read?: boolean }) => {
    setNotifications((prev) => [
      { id: Date.now() + Math.floor(Math.random() * 1000), is_read: false, created_at: new Date().toISOString(), ...n },
      ...prev,
    ]);
  };

  const pushActivity = (a: Omit<Activity, "id" | "created_at">) => {
    setActivity((prev) => [{ id: Date.now(), created_at: new Date().toISOString(), ...a }, ...prev]);
  };

  // PROJECTS
  const createProject: AppState["createProject"] = (input) => {
    const p: Project = {
      id: Date.now(),
      name: input.name || "Untitled Project",
      description: input.description || "",
      owner_id: user?.id ?? 1,
      color: input.color || ["#3a5bff", "#ec4899", "#10b981", "#f59e0b", "#8b5cf6", "#0ea5e9"][Math.floor(Math.random() * 6)],
      created_at: new Date().toISOString(),
    };
    setProjects((prev) => [p, ...prev]);
    setMembers((prev) => [...prev, { project_id: p.id, user_id: user?.id ?? 1, role: "Admin" }]);
    pushActivity({ user_id: user?.id ?? 1, action: "created project", target: p.name });
    emit({ type: "project_created", payload: p });
    toast.success("Project created");
    return p;
  };

  const updateProject: AppState["updateProject"] = (id, patch) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    toast.success("Project updated");
  };

  const deleteProject: AppState["deleteProject"] = (id) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    setTasks((prev) => prev.filter((t) => t.project_id !== id));
    setMembers((prev) => prev.filter((m) => m.project_id !== id));
    toast.success("Project deleted");
  };

  const addMember: AppState["addMember"] = (project_id, email, role = "Member") => {
    const target = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!target) {
      toast.error("No user found with that email. Try: priya@flowboard.app");
      return false;
    }
    if (members.some((m) => m.project_id === project_id && m.user_id === target.id)) {
      toast("Member already in project", { icon: "ℹ️" });
      return false;
    }
    setMembers((prev) => [...prev, { project_id, user_id: target.id, role }]);
    pushActivity({ user_id: target.id, action: "joined", target: users.find((u) => u.id === (user?.id ?? 1))?.name ?? "—", project_id });
    emit({ type: "member_added", payload: { project_id, user_id: target.id, role } });
    pushNotification({
      user_id: target.id,
      message: `${user?.name ?? "Someone"} added you to ${projects.find((p) => p.id === project_id)?.name ?? "a project"}`,
      type: "invite",
    });
    toast.success(`${target.name} added`);
    return true;
  };

  // TASKS
  const createTask: AppState["createTask"] = (input) => {
    const t: Task = {
      id: Date.now(),
      project_id: input.project_id,
      title: input.title,
      description: input.description || "",
      assigned_to: input.assigned_to ?? null,
      priority: (input.priority as Priority) || "Medium",
      status: (input.status as Status) || "Todo",
      due_date: input.due_date ?? null,
      labels: input.labels ?? [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setTasks((prev) => [t, ...prev]);
    pushActivity({ user_id: user?.id ?? 1, action: "created task", target: t.title, project_id: t.project_id });
    emit({ type: "task_created", payload: t });
    if (t.assigned_to && t.assigned_to !== user?.id) {
      pushNotification({
        user_id: t.assigned_to,
        message: `${user?.name ?? "Someone"} assigned you to "${t.title}"`,
        type: "task",
      });
    }
    toast.success("Task created");
    return t;
  };

  const updateTask: AppState["updateTask"] = (id, patch) => {
    const previous = tasks.find((t) => t.id === id) ?? null;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const updated = { ...t, ...patch, updated_at: new Date().toISOString() };
        return updated;
      })
    );
    emit({ type: "task_updated", payload: { id, ...patch } });
    const prev = previous as Task | null;
    if (patch.status && prev && patch.status !== prev.status) {
      emit({ type: "status_changed", payload: { id, status: patch.status } });
      pushActivity({
        user_id: user?.id ?? 1,
        action: `moved to ${patch.status}`,
        target: prev.title ?? "Task",
        project_id: prev.project_id,
      });
    }
    if (patch.assigned_to && prev && patch.assigned_to !== prev.assigned_to && patch.assigned_to !== user?.id) {
      const name = users.find((u) => u.id === patch.assigned_to)?.name ?? "someone";
      pushNotification({
        user_id: patch.assigned_to,
        message: `${user?.name ?? "Someone"} assigned you to "${prev.title ?? "a task"}"`,
        type: "task",
      });
      emit({ type: "task_assigned", payload: { id, assigned_to: patch.assigned_to } });
      toast.success(`Assigned to ${name}`);
    } else {
      toast.success("Task updated");
    }
  };

  const deleteTask: AppState["deleteTask"] = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    setComments((prev) => prev.filter((c) => c.task_id !== id));
    emit({ type: "task_deleted", payload: { id } });
    toast.success("Task deleted");
  };

  const moveTask: AppState["moveTask"] = (id, status) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status, updated_at: new Date().toISOString() } : t))
    );
    emit({ type: "task_moved", payload: { id, status } });
  };

  // COMMENTS
  const addComment: AppState["addComment"] = (task_id, text) => {
    const c: Comment = {
      id: Date.now(),
      task_id,
      user_id: user?.id ?? 1,
      comment_text: text.trim(),
      created_at: new Date().toISOString(),
    };
    setComments((prev) => [...prev, c]);
    emit({ type: "comment_added", payload: c });
    // Notify task owner / assignee
    const task = tasks.find((t) => t.id === task_id);
    if (task?.assigned_to && task.assigned_to !== user?.id) {
      pushNotification({
        user_id: task.assigned_to,
        message: `${user?.name ?? "Someone"} commented on "${task.title}"`,
        type: "comment",
      });
    }
    toast.success("Comment added");
    return c;
  };

  // NOTIFICATIONS
  const markAllRead = () => {
    const uid = user?.id ?? -1;
    setNotifications((prev) => prev.map((n) => (n.user_id === uid ? { ...n, is_read: true } : n)));
  };
  const markRead = (id: number) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
  };

  const value: AppState = {
    users,
    projects,
    tasks,
    comments,
    notifications,
    activity,
    members,
    theme,
    setTheme,
    toggleTheme,
    createProject,
    updateProject,
    deleteProject,
    addMember,
    createTask,
    updateTask,
    deleteTask,
    moveTask,
    addComment,
    markAllRead,
    markRead,
    membersForProject,
    roleForProject,
    unreadCount,
    lastEvent,
    emit,
    search,
    setSearch,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
