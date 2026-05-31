import React, { useEffect, useMemo, useState, useRef } from "react";
import {
  X,
  UserRound,
  Calendar as CalendarIcon,
  Flag,
  Columns,
  Trash2,
  Send,
  MoreHorizontal,
  Paperclip,
  FileText,
  Image,
  FileSpreadsheet,
  Download,
  UploadCloud,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { Priority, Status } from "../types";
import { cn, formatDate, timeAgo } from "../utils/cn";
import Badge from "./Badge";
import Avatar from "./Avatar";
import Button from "./Button";
import { useApp } from "../contexts/AppContext";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";

interface Props {
  taskId: number | null;
  onClose: () => void;
  projectId?: number;
}

const PRIORITIES: Priority[] = ["Low", "Medium", "High"];
const STATUSES: Status[] = ["Todo", "In Progress", "Done"];

const priorityTone: Record<Priority, "rose" | "amber" | "emerald"> = {
  High: "rose",
  Medium: "amber",
  Low: "emerald",
};

const statusTone: Record<Status, "slate" | "brand" | "emerald"> = {
  Todo: "slate",
  "In Progress": "brand",
  Done: "emerald",
};

export const TaskDetailsModal: React.FC<Props> = ({ taskId, onClose, projectId }) => {
  const { tasks, users, projects, comments, membersForProject, updateTask, deleteTask, addComment } =
    useApp();
  const { user: me } = useAuth();
  const [newComment, setNewComment] = useState("");
  const [tab, setTab] = useState<"activity" | "details" | "attachments">("activity");
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      uploadFiles(Array.from(e.target.files));
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      uploadFiles(Array.from(e.dataTransfer.files));
    }
  };

  const uploadFiles = (files: File[]) => {
    setIsUploading(true);
    setUploadProgress(10);
    
    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 20;
      });
    }, 80);

    setTimeout(() => {
      clearInterval(interval);
      setUploadProgress(100);
      
      const newAttachments = files.map((file) => {
        const fileExt = file.name.split(".").pop()?.toLowerCase();
        let type: "pdf" | "png" | "csv" | "xlsheet" | "other" = "other";
        if (fileExt === "pdf") type = "pdf";
        else if (fileExt === "png") type = "png";
        else if (fileExt === "csv") type = "csv";
        else if (fileExt === "xls" || fileExt === "xlsx") type = "xlsheet";

        let sizeStr = "0 KB";
        if (file.size >= 1024 * 1024) {
          sizeStr = `${(file.size / (1024 * 1024)).toFixed(1)} MB`;
        } else {
          sizeStr = `${Math.round(file.size / 1024)} KB`;
        }

        const fileUrl = URL.createObjectURL(file);

        return {
          id: `att-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          name: file.name,
          url: fileUrl,
          type,
          size: sizeStr,
          created_at: new Date().toISOString(),
        };
      });

      const currentAttachments = task.attachments ?? [];
      updateTask(task.id, {
        attachments: [...currentAttachments, ...newAttachments],
      });

      setIsUploading(false);
      toast.success(`${files.length} file(s) attached successfully!`);
    }, 600);
  };

  const handleDeleteAttachment = (attachmentId: string) => {
    const updated = (task.attachments ?? []).filter((a) => a.id !== attachmentId);
    updateTask(task.id, { attachments: updated });
    toast.success("Attachment removed");
  };

  const task = useMemo(() => tasks.find((t) => t.id === taskId) || null, [tasks, taskId]);
  const project = useMemo(
    () => projects.find((p) => p.id === (task?.project_id ?? projectId)),
    [projects, task, projectId]
  );
  const members = useMemo(
    () => (task ? membersForProject(task.project_id) : []),
    [task, membersForProject]
  );
  const taskComments = useMemo(
    () => comments.filter((c) => c.task_id === taskId).sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()),
    [comments, taskId]
  );

  useEffect(() => {
    if (taskId) {
      setTab("activity");
      setNewComment("");
    }
  }, [taskId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (taskId) {
      document.addEventListener("keydown", onKey);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [taskId, onClose]);

  if (!task) return null;

  const assignee = users.find((u) => u.id === task.assigned_to);

  const submitComment = () => {
    if (!newComment.trim()) return;
    addComment(task.id, newComment);
    setNewComment("");
  };

  return (
    <AnimatePresence>
      {taskId && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/60 backdrop-blur-sm p-4 sm:p-8"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="mt-4 w-full max-w-3xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-gradient-to-br from-slate-50 to-white p-6 dark:border-slate-800 dark:from-slate-900 dark:to-slate-950">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-bold text-white"
                    style={{ backgroundColor: project?.color ?? "#3a5bff" }}
                  >
                    {(project?.name ?? "P").slice(0, 1)}
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {project?.name ?? "Project"} · Task #{task.id}
                  </span>
                  <Badge tone={statusTone[task.status]}>
                    <Columns className="h-3 w-3" /> {task.status}
                  </Badge>
                  <Badge tone={priorityTone[task.priority]} dot>
                    {task.priority} priority
                  </Badge>
                </div>
                <input
                  value={task.title}
                  onChange={(e) => updateTask(task.id, { title: e.target.value })}
                  className="mt-3 w-full resize-none border-0 bg-transparent p-0 text-2xl font-bold tracking-tight text-slate-900 outline-none focus:ring-0 dark:text-slate-100"
                />
              </div>
              <div className="flex items-center gap-1">
                <button
                  className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                  aria-label="More"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>
                <button
                  onClick={() => {
                    if (confirm("Delete this task?")) {
                      deleteTask(task.id);
                      onClose();
                    }
                  }}
                  className="rounded-xl p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                  aria-label="Delete task"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <button
                  onClick={onClose}
                  className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="grid gap-6 p-6 md:grid-cols-[1fr_240px]">
              <div className="min-w-0">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Description
                </div>
                <textarea
                  value={task.description}
                  onChange={(e) => updateTask(task.id, { description: e.target.value })}
                  placeholder="Add a description…"
                  className="mt-2 h-28 w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-brand-500/10"
                />

                {/* Tabs */}
                <div className="mt-6 flex items-center gap-1 border-b border-slate-200 dark:border-slate-800">
                  <button
                    onClick={() => setTab("activity")}
                    className={cn(
                      "-mb-px border-b-2 px-3 py-2 text-xs font-semibold",
                      tab === "activity"
                        ? "border-brand-500 text-brand-700 dark:text-brand-300"
                        : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                    )}
                  >
                    Activity ({taskComments.length})
                  </button>
                  <button
                    onClick={() => setTab("details")}
                    className={cn(
                      "-mb-px border-b-2 px-3 py-2 text-xs font-semibold",
                      tab === "details"
                        ? "border-brand-500 text-brand-700 dark:text-brand-300"
                        : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                    )}
                  >
                    Details
                  </button>
                  <button
                    onClick={() => setTab("attachments")}
                    className={cn(
                      "-mb-px border-b-2 px-3 py-2 text-xs font-semibold flex items-center gap-1",
                      tab === "attachments"
                        ? "border-brand-500 text-brand-700 dark:text-brand-300"
                        : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                    )}
                  >
                    <Paperclip className="h-3 w-3" />
                    Attachments ({task.attachments?.length ?? 0})
                  </button>
                </div>

                {tab === "activity" && (
                  <div className="mt-4 space-y-3">
                    {/* Comment composer */}
                    <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                      <Avatar src={me?.avatar} name={me?.name ?? "Me"} size="sm" />
                      <div className="flex-1">
                        <textarea
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          onKeyDown={(e) => {
                            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") submitComment();
                          }}
                          placeholder="Write a comment… (⌘+Enter to send)"
                          rows={2}
                          className="w-full resize-none border-0 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500"
                        />
                        <div className="flex justify-end">
                          <Button
                            size="sm"
                            onClick={submitComment}
                            disabled={!newComment.trim()}
                            leftIcon={<Send className="h-3.5 w-3.5" />}
                          >
                            Post
                          </Button>
                        </div>
                      </div>
                    </div>

                    {taskComments.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400">
                        No activity yet. Be the first to comment.
                      </div>
                    ) : (
                      taskComments.map((c) => {
                        const author = users.find((u) => u.id === c.user_id);
                        return (
                          <div key={c.id} className="flex items-start gap-3">
                            <Avatar src={author?.avatar} name={author?.name ?? "?"} size="sm" />
                            <div className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                              <div className="flex items-center justify-between">
                                <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                  {author?.name ?? "Unknown"}
                                </div>
                                <div className="text-[11px] text-slate-400">
                                  {timeAgo(c.created_at)}
                                </div>
                              </div>
                              <div className="mt-1 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">
                                {c.comment_text}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {tab === "details" && (
                  <div className="mt-4 space-y-3 text-sm text-slate-700 dark:text-slate-200">
                    <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/40">
                      <div className="grid gap-3 text-xs">
                        <Row k="Created">{formatDate(task.created_at)}</Row>
                        <Row k="Updated">{timeAgo(task.updated_at)}</Row>
                        <Row k="Project">{project?.name ?? "—"}</Row>
                        <Row k="Labels">{task.labels?.length ? task.labels.join(", ") : "—"}</Row>
                      </div>
                    </div>
                  </div>
                )}

                {tab === "attachments" && (
                  <div className="mt-4 space-y-4">
                    {/* Drag & drop upload zone */}
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={cn(
                        "flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition cursor-pointer",
                        isDragging
                          ? "border-brand-500 bg-brand-50/50 dark:border-brand-400 dark:bg-brand-500/10"
                          : "border-slate-200 bg-slate-50 hover:bg-slate-100/50 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:bg-slate-800/40"
                      )}
                    >
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept=".pdf,.png,.csv,.xlsx,.xls"
                        multiple
                        className="hidden"
                      />
                      
                      {isUploading ? (
                        <div className="flex flex-col items-center justify-center py-2">
                          <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
                          <div className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                            Uploading files... {uploadProgress}%
                          </div>
                          <div className="mt-1.5 h-1.5 w-40 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                            <div
                              className="h-full bg-brand-500 transition-all duration-150"
                              style={{ width: `${uploadProgress}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-600 shadow-sm dark:bg-slate-800 dark:text-slate-300">
                            <UploadCloud className="h-5 w-5" />
                          </div>
                          <div className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-300">
                            Click to upload or drag & drop files here
                          </div>
                          <div className="mt-1 text-xs text-slate-505">
                            Supports PDF, PNG, CSV, Excel (max 10MB per file)
                          </div>
                        </>
                      )}
                    </div>

                    {/* Attachment list */}
                    <div className="space-y-2">
                      {!task.attachments || task.attachments.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400">
                          No attachments yet. Upload documents or mock datasets.
                        </div>
                      ) : (
                        task.attachments.map((att) => {
                          let Icon = FileText;
                          let iconColor = "text-rose-500 bg-rose-50 dark:bg-rose-500/10";
                          if (att.type === "png") {
                            Icon = Image;
                            iconColor = "text-blue-500 bg-blue-50 dark:bg-blue-500/10";
                          } else if (att.type === "csv" || att.type === "xlsheet") {
                            Icon = FileSpreadsheet;
                            iconColor = "text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10";
                          }
                          
                          return (
                            <div
                              key={att.id}
                              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition hover:shadow dark:border-slate-800 dark:bg-slate-900"
                            >
                              <div className="flex items-center gap-3 min-w-0 flex-1">
                                <div className={cn("flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl", iconColor)}>
                                  <Icon className="h-5 w-5" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100" title={att.name}>
                                    {att.name}
                                  </div>
                                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                    <span>{att.size}</span>
                                    <span>·</span>
                                    <span>{timeAgo(att.created_at)}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1">
                                <a
                                  href={att.url}
                                  download={att.name}
                                  target="_blank"
                                  rel="noreferrer"
                                  onClick={(e) => {
                                    if (att.url === "#") e.preventDefault();
                                  }}
                                  className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                  title="Download"
                                >
                                  <Download className="h-4 w-4" />
                                </a>
                                <button
                                  onClick={() => handleDeleteAttachment(att.id)}
                                  className="rounded-xl p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                                  title="Delete"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Right column */}
              <aside className="space-y-4">
                <Field label="Assignee" icon={<UserRound className="h-3.5 w-3.5" />}>
                  <select
                    value={task.assigned_to ?? ""}
                    onChange={(e) =>
                      updateTask(task.id, {
                        assigned_to: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-brand-500/10"
                  >
                    <option value="">Unassigned</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                  {assignee && (
                    <div className="mt-2 flex items-center gap-2 rounded-xl bg-slate-50 p-2 dark:bg-slate-800">
                      <Avatar src={assignee.avatar} name={assignee.name} size="sm" />
                      <div>
                        <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                          {assignee.name}
                        </div>
                        <div className="text-xs text-slate-500">{assignee.email}</div>
                      </div>
                    </div>
                  )}
                </Field>

                <Field label="Priority" icon={<Flag className="h-3.5 w-3.5" />}>
                  <div className="flex gap-1.5">
                    {PRIORITIES.map((p) => (
                      <button
                        key={p}
                        onClick={() => updateTask(task.id, { priority: p })}
                        className={cn(
                          "flex-1 rounded-xl border px-2.5 py-2 text-xs font-semibold transition",
                          task.priority === p
                            ? "border-transparent bg-slate-900 text-white shadow-sm dark:bg-slate-100 dark:text-slate-900"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                        )}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </Field>

                <Field label="Status" icon={<Columns className="h-3.5 w-3.5" />}>
                  <div className="grid grid-cols-3 gap-1.5">
                    {STATUSES.map((s) => (
                      <button
                        key={s}
                        onClick={() => updateTask(task.id, { status: s })}
                        className={cn(
                          "rounded-xl border px-2 py-2 text-[11px] font-semibold transition",
                          task.status === s
                            ? "border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-200"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </Field>

                <Field label="Due date" icon={<CalendarIcon className="h-3.5 w-3.5" />}>
                  <input
                    type="date"
                    value={task.due_date ? task.due_date.slice(0, 10) : ""}
                    onChange={(e) => updateTask(task.id, { due_date: e.target.value || null })}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-brand-500/10"
                  />
                </Field>
              </aside>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const Field: React.FC<{ label: string; icon?: React.ReactNode; children: React.ReactNode }> = ({
  label,
  icon,
  children,
}) => (
  <div>
    <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
      {icon}
      {label}
    </div>
    {children}
  </div>
);

const Row: React.FC<{ k: string; children: React.ReactNode }> = ({ k, children }) => (
  <div className="grid grid-cols-[100px_1fr] gap-2">
    <div className="text-slate-500">{k}</div>
    <div className="font-medium text-slate-800 dark:text-slate-100">{children}</div>
  </div>
);

export default TaskDetailsModal;
