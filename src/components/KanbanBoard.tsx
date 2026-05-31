import React, { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { Plus, LayoutGrid } from "lucide-react";
import type { Status, Task, Priority } from "../types";
import { useApp } from "../contexts/AppContext";
import TaskCard from "./TaskCard";
import Badge from "./Badge";
import Button from "./Button";
import { cn, formatDate } from "../utils/cn";

const COLUMNS: { id: Status; title: string; tone: "slate" | "brand" | "emerald"; accent: string }[] = [
  { id: "Todo", title: "To Do", tone: "slate", accent: "bg-slate-400" },
  { id: "In Progress", title: "In Progress", tone: "brand", accent: "bg-brand-500" },
  { id: "Done", title: "Done", tone: "emerald", accent: "bg-emerald-500" },
];

interface Props {
  projectId: number;
  onOpenTask: (id: number) => void;
  onNewTask: (status: Status) => void;
  filterPriority?: Priority | "All";
  filterAssignee?: number | "All";
  sortBy?: "recent" | "due" | "priority";
}

const priorityRank: Record<Priority, number> = { High: 3, Medium: 2, Low: 1 };

export const KanbanBoard: React.FC<Props> = ({
  projectId,
  onOpenTask,
  onNewTask,
  filterPriority = "All",
  filterAssignee = "All",
  sortBy = "recent",
}) => {
  const { tasks, moveTask } = useApp();
  const [activeId, setActiveId] = useState<string | null>(null);

  const projectTasks = useMemo(() => {
    let t = tasks.filter((x) => x.project_id === projectId);
    if (filterPriority !== "All") t = t.filter((x) => x.priority === filterPriority);
    if (filterAssignee !== "All") t = t.filter((x) => x.assigned_to === filterAssignee);

    t = [...t].sort((a, b) => {
      if (sortBy === "due") {
        const ad = a.due_date ? new Date(a.due_date).getTime() : Number.POSITIVE_INFINITY;
        const bd = b.due_date ? new Date(b.due_date).getTime() : Number.POSITIVE_INFINITY;
        return ad - bd;
      }
      if (sortBy === "priority") return priorityRank[b.priority] - priorityRank[a.priority];
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });
    return t;
  }, [tasks, projectId, filterPriority, filterAssignee, sortBy]);

  const tasksByCol = useMemo(() => {
    const map: Record<Status, Task[]> = { Todo: [], "In Progress": [], Done: [] };
    for (const t of projectTasks) map[t.status].push(t);
    return map;
  }, [projectTasks]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { tolerance: 5, delay: 100 } })
  );

  const onDragStart = (e: DragStartEvent) => setActiveId(String(e.active.id));
  const onDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = e;
    if (!over) return;
    const overId = String(over.id);
    const activeIdStr = String(active.id);

    const taskId = activeIdStr.startsWith("task-")
      ? Number(activeIdStr.replace("task-", ""))
      : null;

    let targetStatus: Status | null = null;
    if (COLUMNS.some((c) => c.id === overId)) targetStatus = overId as Status;
    else if (overId.startsWith("task-")) {
      const overTask = projectTasks.find((t) => `task-${t.id}` === overId);
      if (overTask) targetStatus = overTask.status;
    }
    if (taskId && targetStatus) {
      moveTask(taskId, targetStatus);
    }
  };

  const activeTask = activeId
    ? projectTasks.find((t) => `task-${t.id}` === activeId)
    : null;

  return (
    <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={onDragStart} onDragEnd={onDragEnd}>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {COLUMNS.map((col) => {
          const items = tasksByCol[col.id];
          return (
            <div
              key={col.id}
              data-column={col.id}
              className="flex min-h-[300px] flex-col rounded-2xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/40"
            >
              <div className="flex items-center justify-between px-1 py-2">
                <div className="flex items-center gap-2">
                  <span className={cn("h-2 w-2 rounded-full", col.accent)} />
                  <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {col.title}
                  </div>
                  <Badge tone={col.tone}>{items.length}</Badge>
                </div>
                <button
                  onClick={() => onNewTask(col.id)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-white hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                  aria-label={`Add to ${col.title}`}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <div
                data-dropzone={col.id}
                className="mt-1 flex flex-1 flex-col gap-2.5 overflow-y-auto rounded-xl p-1"
              >
                {items.length === 0 && (
                  <button
                    onClick={() => onNewTask(col.id)}
                    className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white/40 p-6 text-center text-xs text-slate-500 transition hover:border-brand-400 hover:bg-white hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900/40 dark:hover:border-brand-500/40 dark:hover:text-brand-200"
                  >
                    <LayoutGrid className="h-5 w-5 opacity-60" />
                    <span>No tasks yet. Create one →</span>
                  </button>
                )}
                {items.map((t) => (
                  <TaskCard key={t.id} task={t} onOpen={onOpenTask} />
                ))}
                <button
                  onClick={() => onNewTask(col.id)}
                  className="mt-1 flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-white/40 py-2.5 text-xs font-semibold text-slate-500 transition hover:border-brand-400 hover:bg-white hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900/40 dark:hover:border-brand-500/40 dark:hover:text-brand-200"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add task
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <DragOverlay>
        {activeTask ? (
          <div className="rotate-2 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {activeTask.title}
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
              <span>{activeTask.priority} priority</span>
              {activeTask.due_date && <span>{formatDate(activeTask.due_date)}</span>}
            </div>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default KanbanBoard;

// Re-export Button so pages don't need extra imports
export { Button };
