import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FolderKanban,
  Plus,
  Search as SearchIcon,
  Trash2,
  Users as UsersIcon,
  CheckCircle2,
  Pencil,
} from "lucide-react";
import AppLayout from "../../layouts/AppLayout";
import { useApp } from "../../contexts/AppContext";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import { formatDate } from "../../utils/cn";

const ProjectsPage: React.FC = () => {
  const {
    projects,
    tasks,
    deleteProject,
    updateProject,
    createProject,
    membersForProject,
    search,
    setSearch,
    addMember,
  } = useApp();
  const nav = useNavigate();

  const [sortBy, setSortBy] = useState<"recent" | "name" | "progress">("recent");

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = projects.map((p) => {
      const pt = tasks.filter((t) => t.project_id === p.id);
      const done = pt.filter((t) => t.status === "Done").length;
      const mCount = membersForProject(p.id).length;
      const progress = pt.length ? Math.round((done / pt.length) * 100) : 0;
      return { ...p, total: pt.length, done, progress, memberCount: mCount };
    });
    if (q) {
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "progress") return b.progress - a.progress;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
    return list;
  }, [projects, tasks, membersForProject, search, sortBy]);

  const [editing, setEditing] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [inviteOpen, setInviteOpen] = useState<number | null>(null);
  const [inviteEmail, setInviteEmail] = useState("");

  const startEdit = (p: any) => {
    setEditing(p.id);
    setEditName(p.name);
    setEditDescription(p.description);
  };
  const saveEdit = () => {
    if (!editing) return;
    updateProject(editing, { name: editName.trim() || "Untitled", description: editDescription });
    setEditing(null);
  };

  const inviteMember = (pid: number) => {
    addMember(pid, inviteEmail);
    setInviteEmail("");
    setInviteOpen(null);
  };

  return (
    <AppLayout searchPlaceholder="Search projects…">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">Projects</div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">All projects</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{projects.length} projects · {tasks.length} tasks</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects…"
                className="h-10 w-64 rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-brand-500/10"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-brand-500/10"
            >
              <option value="recent">Most recent</option>
              <option value="name">Name (A–Z)</option>
              <option value="progress">Progress</option>
            </select>
            <Button
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => createProject({ name: `New project ${projects.length + 1}` })}
            >
              New project
            </Button>
          </div>
        </motion.div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p, idx) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.03 }}
              className="card-hover relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="h-1.5 w-full" style={{ backgroundColor: p.color }} />
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm"
                      style={{ backgroundColor: p.color }}
                    >
                      <FolderKanban className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{p.name}</div>
                      <div className="text-[11px] text-slate-500">Created {formatDate(p.created_at)}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (confirm(`Delete "${p.name}"?`)) deleteProject(p.id);
                    }}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    aria-label="Delete project"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-3 line-clamp-2 min-h-[2.5rem] text-sm text-slate-600 dark:text-slate-300">
                  {p.description || "No description yet."}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-slate-50 p-2 dark:bg-slate-800">
                    <div className="text-lg font-bold text-slate-900 dark:text-slate-100">{p.total}</div>
                    <div className="text-[10px] uppercase tracking-wide text-slate-500">Tasks</div>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2 dark:bg-slate-800">
                    <div className="text-lg font-bold text-emerald-600 dark:text-emerald-300">{p.done}</div>
                    <div className="text-[10px] uppercase tracking-wide text-slate-500">Done</div>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2 dark:bg-slate-800">
                    <div className="text-lg font-bold text-brand-600 dark:text-brand-300">{p.progress}%</div>
                    <div className="text-[10px] uppercase tracking-wide text-slate-500">Progress</div>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${p.progress}%`, backgroundColor: p.color }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <div className="flex -space-x-2">
                      {membersForProject(p.id).slice(0, 4).map((m) => (
                      <Avatar key={m.id} src={m.avatar} name={m.name} size="xs" />
                    ))}
                    </div>
                    <span className="ml-2 text-[11px] text-slate-500">
                      <UsersIcon className="mr-1 inline h-3 w-3" />
                      {p.memberCount} members
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                    onClick={() => nav(`/projects/${p.id}/board`)}
                  >
                    Open board
                  </Button>
                  <button
                    onClick={() => startEdit(p)}
                    className="flex h-9 items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                    aria-label="Edit project"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      setInviteOpen(p.id);
                      setInviteEmail("");
                    }}
                    className="flex h-9 items-center justify-center rounded-xl border border-slate-200 bg-white px-2 text-[11px] font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800 dark:text-slate-200"
                  >
                    <Plus className="mr-1 h-3 w-3" /> Invite
                  </button>
                </div>
              </div>

              {editing === p.id && (
                <div className="border-t border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Edit project</div>
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-brand-500/10"
                  />
                  <textarea
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    rows={2}
                    className="mt-2 h-20 w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-brand-500/10"
                  />
                  <div className="mt-2 flex justify-end gap-2">
                    <Button size="sm" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
                    <Button size="sm" onClick={saveEdit}>Save</Button>
                  </div>
                </div>
              )}

              {inviteOpen === p.id && (
                <div className="border-t border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Invite member</div>
                  <input
                    autoFocus
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="teammate@company.com"
                    className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-brand-500/10"
                  />
                  <div className="mt-2 flex justify-end gap-2">
                    <Button size="sm" variant="outline" onClick={() => setInviteOpen(null)}>Cancel</Button>
                    <Button size="sm" onClick={() => inviteMember(p.id)}>Invite</Button>
                  </div>
                  <div className="mt-2 text-[11px] text-slate-500">Try: priya@flowboard.app</div>
                </div>
              )}
            </motion.div>
          ))}

          {list.length === 0 && (
            <div className="col-span-full rounded-3xl border border-dashed border-slate-300 bg-white/80 p-10 text-center dark:border-slate-700 dark:bg-slate-900/60">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-200">
                <FolderKanban className="h-6 w-6" />
              </div>
              <div className="mt-4 text-lg font-bold text-slate-900 dark:text-slate-100">No projects yet</div>
              <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">Create your first project.</p>
              <Button
                className="mx-auto mt-4"
                onClick={() => createProject({ name: "First project" })}
                leftIcon={<Plus className="h-4 w-4" />}
              >
                New project
              </Button>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default ProjectsPage;
