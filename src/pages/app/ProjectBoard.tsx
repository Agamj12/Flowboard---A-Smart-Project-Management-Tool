import React, { useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Plus,
  Filter as FilterIcon,
  ArrowUpDown,
  Users as UsersIcon,
  FolderKanban,
  Trash2,
  Pencil,
} from "lucide-react";
import AppLayout from "../../layouts/AppLayout";
import KanbanBoard from "../../components/KanbanBoard";
import TaskDetailsModal from "../../components/TaskDetailsModal";
import TaskCreateModal from "../../components/TaskCreateModal";
import Button from "../../components/Button";
import Badge from "../../components/Badge";
import Avatar from "../../components/Avatar";
import { useApp } from "../../contexts/AppContext";
import type { Priority, Status } from "../../types";
import { formatDate } from "../../utils/cn";

const priorities: (Priority | "All")[] = ["All", "High", "Medium", "Low"];

const ProjectBoard: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const pid = Number(projectId);
  const nav = useNavigate();

  const {
    projects,
    tasks,
    membersForProject,
    deleteProject,
    updateProject,
    addMember,
  } = useApp();

  const project = projects.find((p) => p.id === pid);
  const projectTasks = tasks.filter((t) => t.project_id === pid);
  const members = membersForProject(pid);
  const done = projectTasks.filter((t) => t.status === "Done").length;
  const progress = projectTasks.length ? Math.round((done / projectTasks.length) * 100) : 0;

  const [openTaskId, setOpenTaskId] = useState<number | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [defaultStatus, setDefaultStatus] = useState<Status>("Todo");
  const [filterPriority, setFilterPriority] = useState<Priority | "All">("All");
  const [filterAssignee, setFilterAssignee] = useState<number | "All">("All");
  const [sortBy, setSortBy] = useState<"recent" | "due" | "priority">("recent");
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(project?.name ?? "");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");

  React.useEffect(() => {
    if (project) setNameDraft(project.name);
  }, [project]);

  if (!project) {
    return (
      <AppLayout hideSearch>
        <div className="mx-auto max-w-3xl px-4 py-12 text-center sm:px-6">
          <div className="text-lg font-semibold">Project not found.</div>
          <p className="mt-1 text-sm text-slate-500">It may have been deleted.</p>
          <Link to="/app/projects" className="mt-4 inline-flex text-sm font-semibold text-brand-700 hover:underline">
            ← Back to projects
          </Link>
        </div>
      </AppLayout>
    );
  }

  const onNew = (status: Status) => {
    setDefaultStatus(status);
    setCreateOpen(true);
  };

  return (
    <AppLayout searchPlaceholder={`Search in ${project.name}…`}>
      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link to="/app/projects" className="hover:text-slate-800 dark:hover:text-slate-200">Projects</Link>
          <span>/</span>
          <span className="text-slate-800 dark:text-slate-100">{project.name}</span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <button
              onClick={() => nav(-1)}
              className="mt-1 flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
              aria-label="Back"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div
              className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-sm"
              style={{ backgroundColor: project.color }}
            >
              <FolderKanban className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {editingName ? (
                  <input
                    autoFocus
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    onBlur={() => {
                      updateProject(pid, { name: nameDraft.trim() || project.name });
                      setEditingName(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        updateProject(pid, { name: nameDraft.trim() || project.name });
                        setEditingName(false);
                      }
                      if (e.key === "Escape") setEditingName(false);
                    }}
                    className="h-9 rounded-lg border border-brand-300 bg-white px-2 text-xl font-bold text-slate-900 outline-none focus:ring-2 focus:ring-brand-100 dark:bg-slate-900 dark:text-slate-100"
                  />
                ) : (
                  <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
                    {project.name}
                  </h1>
                )}
                <button
                  onClick={() => setEditingName(true)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                  aria-label="Edit name"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-0.5 line-clamp-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
                {project.description || "No description yet."}
              </p>
              <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
                <Badge tone="brand">{projectTasks.length} tasks</Badge>
                <Badge tone="emerald">{done} done</Badge>
                <span>·</span>
                <span>Created {formatDate(project.created_at)}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl bg-slate-100 px-2 py-1 text-xs dark:bg-slate-800">
              <span className="text-[11px] font-semibold text-slate-500">Progress</span>
              <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div className="h-full rounded-full" style={{ width: `${progress}%`, backgroundColor: project.color }} />
              </div>
              <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">{progress}%</span>
            </div>
            <button
              onClick={() => {
                setInviteOpen(true);
                setInviteEmail("");
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <UsersIcon className="h-3.5 w-3.5" /> Invite
            </button>
            <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => onNew("Todo")}>
              New task
            </Button>
            <button
              onClick={() => {
                if (confirm(`Delete "${project.name}"? This cannot be undone.`)) {
                  deleteProject(pid);
                  nav("/app/projects");
                }
              }}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
              aria-label="Delete project"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </motion.div>

        {/* Members strip */}
        <div className="mt-5 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <UsersIcon className="h-4 w-4 text-slate-500" />
            <span className="text-xs font-semibold text-slate-500">Members</span>
          </div>
          <div className="flex -space-x-2">
            {members.map((m) => (
              <Avatar key={m.id} src={m.avatar} name={m.name} size="sm" title={m.name} />
            ))}
          </div>
          <span className="text-xs text-slate-500">{members.length} collaborators</span>
          <div className="flex-1" />
          <div className="flex items-center gap-2">
            <FilterIcon className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value as any)}
              className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-brand-500/10"
            >
              {priorities.map((p) => (
                <option key={p} value={p}>Priority: {p}</option>
              ))}
            </select>
            <select
              value={filterAssignee === "All" ? "all" : String(filterAssignee)}
              onChange={(e) => setFilterAssignee(e.target.value === "all" ? "All" : Number(e.target.value))}
              className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-brand-500/10"
            >
              <option value="all">Assignee: All</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="h-8 appearance-none rounded-lg border border-slate-200 bg-white pl-7 pr-2 text-xs outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-brand-500/10"
              >
                <option value="recent">Recent</option>
                <option value="due">Due date</option>
                <option value="priority">Priority</option>
              </select>
              <ArrowUpDown className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
            </div>
          </div>
        </div>

        {/* Invite panel */}
        {inviteOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Invite a teammate</div>
                <div className="text-xs text-slate-500">They'll get a notification and immediate access.</div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="teammate@company.com"
                  className="h-10 w-64 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-brand-500/10"
                />
                <Button onClick={() => addMember(pid, inviteEmail)}>Invite</Button>
                <button onClick={() => setInviteOpen(false)} className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">Cancel</button>
              </div>
            </div>
            <div className="mt-2 text-[11px] text-slate-500">
              Try: priya@flowboard.app, daniel@flowboard.app, sofia@flowboard.app
            </div>
          </motion.div>
        )}

        {/* Kanban */}
        <div className="mt-5">
          <KanbanBoard
            projectId={pid}
            onOpenTask={(id) => setOpenTaskId(id)}
            onNewTask={(status) => onNew(status)}
            filterPriority={filterPriority}
            filterAssignee={filterAssignee}
            sortBy={sortBy}
          />
        </div>
      </div>

      <TaskDetailsModal taskId={openTaskId} onClose={() => setOpenTaskId(null)} projectId={pid} />
      <TaskCreateModal open={createOpen} onClose={() => setCreateOpen(false)} projectId={pid} defaultStatus={defaultStatus} />
    </AppLayout>
  );
};

export default ProjectBoard;
