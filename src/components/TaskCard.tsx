import React from "react";
import {
  Clock,
  MoreHorizontal,
  MessageCircle,
  Trash2,
  GripVertical,
  ArrowUpRight,
  Paperclip,
} from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Task, Priority } from "../types";
import { cn, daysUntil, formatDate } from "../utils/cn";
import Badge from "./Badge";
import Avatar from "./Avatar";
import { useApp } from "../contexts/AppContext";

const priorityTone: Record<Priority, "rose" | "amber" | "emerald"> = {
  High: "rose",
  Medium: "amber",
  Low: "emerald",
};

interface Props {
  task: Task;
  onOpen: (id: number) => void;
  isDragging?: boolean;
}

export const TaskCard: React.FC<Props> = ({ task, onOpen, isDragging }) => {
  const { users, comments } = useApp();
  const assignee = users.find((u) => u.id === task.assigned_to);
  const commentCount = comments.filter((c) => c.task_id === task.id).length;
  const days = daysUntil(task.due_date);
  const overdue = days !== null && days < 0 && task.status !== "Done";
  const dueSoon = days !== null && days >= 0 && days <= 2 && task.status !== "Done";

  const { attributes, listeners, setNodeRef, transform, transition, isDragging: internal } =
    useSortable({ id: `task-${task.id}` });

  const dragging = isDragging || internal;

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      onClick={() => onOpen(task.id)}
      className={cn(
        "group relative cursor-pointer rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm transition-all card-hover dark:border-slate-800 dark:bg-slate-900",
        dragging && "rotate-[1deg] shadow-xl",
        task.status === "Done" && "opacity-90"
      )}
    >
      <div className="flex items-start gap-2">
        <button
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          className="-ml-1 mt-0.5 cursor-grab rounded-md p-1 text-slate-300 hover:bg-slate-100 hover:text-slate-500 active:cursor-grabbing dark:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
          aria-label="Drag task"
        >
          <GripVertical className="h-4 w-4" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {task.labels?.slice(0, 2).map((l) => (
              <span
                key={l}
                className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-400"
              >
                {l}
              </span>
            ))}
            <Badge tone={priorityTone[task.priority]} dot className="uppercase tracking-wide">
              {task.priority}
            </Badge>
          </div>
          <div
            className={cn(
              "mt-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100",
              task.status === "Done" && "line-through decoration-slate-300 dark:decoration-slate-600"
            )}
          >
            {task.title}
          </div>
          {task.description && (
            <div className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
              {task.description}
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              {task.due_date && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-1.5 py-1",
                    overdue && "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-200",
                    !overdue && dueSoon && "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-200",
                    !overdue && !dueSoon && "bg-slate-50 dark:bg-slate-800"
                  )}
                >
                  <Clock className="h-3 w-3" />
                  {formatDate(task.due_date)}
                </span>
              )}
              {commentCount > 0 && (
                <span className="inline-flex items-center gap-1">
                  <MessageCircle className="h-3 w-3" />
                  {commentCount}
                </span>
              )}
              {task.attachments && task.attachments.length > 0 && (
                <span className="inline-flex items-center gap-1" title={`${task.attachments.length} attachment(s)`}>
                  <Paperclip className="h-3 w-3" />
                  {task.attachments.length}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {assignee ? (
                <Avatar src={assignee.avatar} name={assignee.name} size="xs" title={assignee.name} />
              ) : (
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-dashed border-slate-300 text-[10px] text-slate-400 dark:border-slate-600">
                  ?
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpen(task.id);
          }}
          className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          aria-label="Open task"
        >
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (confirm("Delete this task?")) {
              // handled in AppContext via deleteTask using id (exposed from parent)
            }
          }}
          className="hidden rounded-md p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10"
          aria-label="Delete task"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
        <button
          className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          aria-label="Task options"
        >
          <MoreHorizontal className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
