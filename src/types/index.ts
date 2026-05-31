export type Role = "Admin" | "Member";
export type Priority = "Low" | "Medium" | "High";
export type Status = "Todo" | "In Progress" | "Done";

export interface User {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  role?: Role;
  bio?: string;
  created_at: string;
}

export interface Project {
  id: number;
  name: string;
  description: string;
  owner_id: number;
  color?: string;
  icon?: string;
  created_at: string;
}

export interface ProjectMember {
  project_id: number;
  user_id: number;
  role: Role;
}

export interface TaskAttachment {
  id: string;
  name: string;
  url: string;
  type: "pdf" | "png" | "csv" | "xlsheet" | "other";
  size: string;
  created_at: string;
}

export interface Task {
  id: number;
  project_id: number;
  title: string;
  description: string;
  assigned_to: number | null;
  priority: Priority;
  status: Status;
  due_date: string | null;
  created_at: string;
  updated_at: string;
  labels?: string[];
  attachments?: TaskAttachment[];
}

export interface Comment {
  id: number;
  task_id: number;
  user_id: number;
  comment_text: string;
  created_at: string;
}

export interface Notification {
  id: number;
  user_id: number;
  message: string;
  type: "task" | "comment" | "invite" | "status";
  is_read: boolean;
  created_at: string;
  link?: string;
}

export interface Activity {
  id: number;
  user_id: number;
  action: string;
  target: string;
  project_id?: number;
  created_at: string;
}
