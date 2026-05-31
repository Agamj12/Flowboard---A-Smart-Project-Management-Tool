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
import { api } from "../services/api";
import { io, Socket } from "socket.io-client";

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

  const [users, setUsers] = useState<User[]>(mockUsers);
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
  const socketRef = useRef<Socket | null>(null);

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
    const tempId = Date.now() + Math.floor(Math.random() * 1000);
    const act = { id: tempId, created_at: new Date().toISOString(), ...a };
    setActivity((prev) => [act, ...prev]);

    // Push activity to the server database
    api.post("/workspace/activities", {
      user_id: a.user_id,
      action: a.action,
      target: a.target,
      project_id: a.project_id
    }).catch((err) => {
      console.warn("Backend activity logging failed:", err);
    });
  };

  // Socket event handler helper
  const handleSocketEvent = (event: SocketEvent) => {
    setLastEvent(event);
    const { type, payload } = event;
    switch (type) {
      case "project_created":
        setProjects((prev) => {
          if (prev.some((p) => p.id === payload.id)) return prev;
          return [payload, ...prev];
        });
        break;
      case "task_created":
        setTasks((prev) => {
          if (prev.some((t) => t.id === payload.id)) return prev;
          return [payload, ...prev];
        });
        break;
      case "task_updated":
      case "task_moved":
      case "status_changed":
      case "task_assigned":
        setTasks((prev) =>
          prev.map((t) => (t.id === payload.id ? { ...t, ...payload } : t))
        );
        break;
      case "task_deleted":
        setTasks((prev) => prev.filter((t) => t.id !== payload.id));
        setComments((prev) => prev.filter((c) => c.task_id !== payload.id));
        break;
      case "comment_added":
        setComments((prev) => {
          if (prev.some((c) => c.id === payload.id)) return prev;
          return [...prev, payload];
        });
        break;
      case "member_added":
        setMembers((prev) => {
          if (prev.some((m) => m.project_id === payload.project_id && m.user_id === payload.user_id)) return prev;
          return [...prev, { project_id: payload.project_id, user_id: payload.user_id, role: payload.role }];
        });
        break;
    }
  };

  // Sync workspace and setup Socket.IO client
  useEffect(() => {
    if (!user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    // 1. Fetch workspace records from Express + MongoDB
    const syncWithDatabase = async () => {
      try {
        console.log("Syncing workspace with backend MongoDB database...");
        
        const projectsRes = await api.get(`/projects?userId=${user.id}`);
        const dbProjects = projectsRes.data;
        setProjects(dbProjects);

        const tasksRes = await api.get(`/tasks?userId=${user.id}`);
        const dbTasks = tasksRes.data;
        setTasks(dbTasks);

        const commentsRes = await api.get("/workspace/comments");
        const dbComments = commentsRes.data;
        setComments(dbComments);

        const activitiesRes = await api.get("/workspace/activities");
        const dbActivities = activitiesRes.data;
        setActivity(dbActivities);

        const notificationsRes = await api.get(`/workspace/notifications?userId=${user.id}`);
        const dbNotifications = notificationsRes.data;
        setNotifications(dbNotifications);

        // Populate users and memberships list from database
        const allMembers: ProjectMember[] = [];
        const allUsersMap = new Map<number, User>();
        mockUsers.forEach(u => allUsersMap.set(u.id, u));

        await Promise.all(
          dbProjects.map(async (p: Project) => {
            try {
              const membersRes = await api.get(`/projects/${p.id}/members`);
              const projectMembersList = membersRes.data;
              projectMembersList.forEach((m: any) => {
                allMembers.push({
                  project_id: p.id,
                  user_id: m.id,
                  role: m.role
                });
                allUsersMap.set(m.id, {
                  id: m.id,
                  name: m.name,
                  email: m.email,
                  avatar: m.avatar,
                  bio: m.bio || "",
                  created_at: m.created_at
                });
              });
            } catch (memberErr) {
              console.warn(`Failed to fetch members for project ${p.id}:`, memberErr);
            }
          })
        );

        if (allMembers.length > 0) {
          setMembers(allMembers);
        }
        setUsers(Array.from(allUsersMap.values()));
        console.log("Backend MongoDB database synchronization successful!");
      } catch (err) {
        console.warn("Backend API sync failed. Using local offline storage/mock data:", err);
      }
    };

    syncWithDatabase();

    // 2. Initialize Socket.IO connection
    let socketUrl = "";
    if (typeof window !== "undefined") {
      if (window.location.protocol.startsWith("http")) {
        socketUrl = window.location.origin;
      } else {
        socketUrl = "http://localhost:5000";
      }
    }
    const baseURL = (typeof import.meta !== "undefined" && (import.meta as any).env?.VITE_API_URL) || "/api";
    if (baseURL.startsWith("http")) {
      socketUrl = baseURL.replace(/\/api$/, "");
    }

    const socket = io(socketUrl, {
      transports: ["websocket"],
      query: { userId: user.id.toString() }
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Connected to Socket.IO backend:", socket.id);
    });

    socket.on("task_action_broadcast", (data: any) => {
      console.log("Received Socket.IO broadcast:", data);
      if (data && data.type) {
        handleSocketEvent(data);
      }
    });

    socket.on("disconnect", () => {
      console.log("Disconnected from Socket.IO backend");
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user]);

  // PROJECTS
  const createProject: AppState["createProject"] = (input) => {
    const tempId = Date.now() + Math.floor(Math.random() * 1000);
    const p: Project = {
      id: tempId,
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

    // Persist to backend database
    api.post("/projects", {
      name: p.name,
      description: p.description,
      owner_id: p.owner_id,
      color: p.color,
      icon: p.icon
    }).then((res) => {
      const dbProject = res.data;
      if (dbProject.id !== tempId) {
        setProjects((prev) => prev.map((pr) => pr.id === tempId ? dbProject : pr));
        setMembers((prev) => prev.map((m) => m.project_id === tempId ? { ...m, project_id: dbProject.id } : m));
      }
      if (socketRef.current?.connected) {
        socketRef.current.emit("task_action", { type: "project_created", payload: dbProject });
      }
    }).catch((err) => {
      console.warn("Backend project creation failed, using local project state:", err);
    });

    return p;
  };

  const updateProject: AppState["updateProject"] = (id, patch) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    toast.success("Project updated");

    api.put(`/projects/${id}`, patch).catch((err) => {
      console.warn("Backend project update failed:", err);
    });
  };

  const deleteProject: AppState["deleteProject"] = (id) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    setTasks((prev) => prev.filter((t) => t.project_id !== id));
    setMembers((prev) => prev.filter((m) => m.project_id !== id));
    toast.success("Project deleted");

    api.delete(`/projects/${id}`).catch((err) => {
      console.warn("Backend project deletion failed:", err);
    });
  };

  const addMember: AppState["addMember"] = (project_id, email, role = "Member") => {
    const target = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (target) {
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
    }

    api.post(`/projects/${project_id}/members`, { email, role }).then((res) => {
      const { user: dbUser, role: dbRole } = res.data;
      setUsers((prev) => {
        if (prev.some((u) => u.id === dbUser.id)) return prev;
        return [...prev, dbUser];
      });
      setMembers((prev) => {
        if (prev.some((m) => m.project_id === project_id && m.user_id === dbUser.id)) return prev;
        return [...prev, { project_id, user_id: dbUser.id, role: dbRole }];
      });
      if (socketRef.current?.connected) {
        socketRef.current.emit("task_action", {
          type: "member_added",
          payload: { project_id, user_id: dbUser.id, role: dbRole }
        });
      }
    }).catch((err) => {
      console.warn("Backend add member failed:", err);
      if (!target) {
        toast.error("No user found with that email.");
      }
    });

    return true;
  };

  // TASKS
  const createTask: AppState["createTask"] = (input) => {
    const tempId = Date.now() + Math.floor(Math.random() * 1000);
    const t: Task = {
      id: tempId,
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

    // Persist to backend database
    api.post("/tasks", {
      title: t.title,
      description: t.description,
      project_id: t.project_id,
      priority: t.priority,
      status: t.status,
      assigned_to: t.assigned_to,
      due_date: t.due_date,
      labels: t.labels
    }).then((res) => {
      const dbTask = res.data;
      if (dbTask.id !== tempId) {
        setTasks((prev) => prev.map((tk) => tk.id === tempId ? dbTask : tk));
      }
      if (socketRef.current?.connected) {
        socketRef.current.emit("task_action", { type: "task_created", payload: dbTask });
      }
    }).catch((err) => {
      console.warn("Backend task creation failed, using local offline state:", err);
    });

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

    // Persist to backend database
    api.put(`/tasks/${id}`, patch).then((res) => {
      const dbTask = res.data;
      if (socketRef.current?.connected) {
        socketRef.current.emit("task_action", { type: "task_updated", payload: dbTask });
      }
    }).catch((err) => {
      console.warn("Backend task update failed:", err);
    });
  };

  const deleteTask: AppState["deleteTask"] = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    setComments((prev) => prev.filter((c) => c.task_id !== id));
    emit({ type: "task_deleted", payload: { id } });
    toast.success("Task deleted");

    api.delete(`/tasks/${id}`).then(() => {
      if (socketRef.current?.connected) {
        socketRef.current.emit("task_action", { type: "task_deleted", payload: { id } });
      }
    }).catch((err) => {
      console.warn("Backend task deletion failed:", err);
    });
  };

  const moveTask: AppState["moveTask"] = (id, status) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status, updated_at: new Date().toISOString() } : t))
    );
    emit({ type: "task_moved", payload: { id, status } });

    api.put(`/tasks/${id}`, { status }).then(() => {
      if (socketRef.current?.connected) {
        socketRef.current.emit("task_action", { type: "task_moved", payload: { id, status } });
      }
    }).catch((err) => {
      console.warn("Backend task move failed:", err);
    });
  };

  // COMMENTS
  const addComment: AppState["addComment"] = (task_id, text) => {
    const tempId = Date.now() + Math.floor(Math.random() * 1000);
    const c: Comment = {
      id: tempId,
      task_id,
      user_id: user?.id ?? 1,
      comment_text: text.trim(),
      created_at: new Date().toISOString(),
    };
    setComments((prev) => [...prev, c]);
    emit({ type: "comment_added", payload: c });
    
    const task = tasks.find((t) => t.id === task_id);
    if (task?.assigned_to && task.assigned_to !== user?.id) {
      pushNotification({
        user_id: task.assigned_to,
        message: `${user?.name ?? "Someone"} commented on "${task.title}"`,
        type: "comment",
      });
    }
    toast.success("Comment added");

    // Persist to backend database
    api.post("/workspace/comments", {
      task_id,
      user_id: user?.id ?? 1,
      comment_text: text.trim()
    }).then((res) => {
      const dbComment = res.data;
      if (dbComment.id !== tempId) {
        setComments((prev) => prev.map((co) => co.id === tempId ? dbComment : co));
      }
      if (socketRef.current?.connected) {
        socketRef.current.emit("task_action", { type: "comment_added", payload: dbComment });
      }
    }).catch((err) => {
      console.warn("Backend comment addition failed:", err);
    });

    return c;
  };

  // NOTIFICATIONS
  const markAllRead = () => {
    const uid = user?.id ?? -1;
    setNotifications((prev) => prev.map((n) => (n.user_id === uid ? { ...n, is_read: true } : n)));

    api.put("/workspace/notifications/read-all", { userId: uid }).catch((err) => {
      console.warn("Backend mark all read failed:", err);
    });
  };

  const markRead = (id: number) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));

    api.put(`/workspace/notifications/${id}/read`).catch((err) => {
      console.warn("Backend mark read failed:", err);
    });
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
