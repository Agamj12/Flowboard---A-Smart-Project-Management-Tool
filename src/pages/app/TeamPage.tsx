import React from "react";
import { motion } from "framer-motion";
import { Mail, Briefcase, Calendar, LayoutDashboard, ListTodo, CheckCircle2 } from "lucide-react";
import AppLayout from "../../layouts/AppLayout";
import { useApp } from "../../contexts/AppContext";
import Avatar from "../../components/Avatar";
import Badge from "../../components/Badge";
import Button from "../../components/Button";
import { cn, formatDate } from "../../utils/cn";

const TeamPage: React.FC = () => {
  const { users, tasks, members, projects } = useApp();

  const enriched = users.map((u) => {
    const assigned = tasks.filter((t) => t.assigned_to === u.id);
    const done = assigned.filter((t) => t.status === "Done").length;
    const projectIds = members.filter((m) => m.user_id === u.id).map((m) => m.project_id);
    const projectCount = projectIds.length;
    return { ...u, assigned: assigned.length, done, projectCount };
  });

  return (
    <AppLayout searchPlaceholder="Search teammates…">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">Team</div>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 sm:text-3xl">
            Meet the team</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{users.length} members · collaborating across {projects.length} projects</p>
        </motion.div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {enriched.map((u, idx) => (
            <motion.div
            key={u.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: idx * 0.04 }}
            className="card-hover overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <Avatar src={u.avatar} name={u.name} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="text-lg font-bold text-slate-900 dark:text-slate-100">{u.name}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{u.bio || "Team member"}</div>
                <div className="mt-1 flex items-center gap-1 text-[11px]">
                  <Mail className="h-3 w-3 text-slate-400" />
                  <span className="truncate text-slate-500">{u.email}</span>
                </div>
                <div className="mt-0.5 flex items-center gap-1 text-[11px text-slate-500">
                  <Calendar className="h-3 w-3 text-slate-400" />
                  <span>Joined {formatDate(u.created_at)}</span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-slate-50 p-2 dark:bg-slate-800">
                    <div className="text-base font-bold text-slate-900 dark:text-slate-100">{u.projectCount}</div>
                    <div className="text-[10px] uppercase tracking-wide text-slate-500">Projects</div>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2 dark:bg-slate-800">
                    <div className="text-base font-bold text-brand-600 dark:text-brand-300">{u.assigned}</div>
                    <div className="text-[10px] uppercase tracking-wide text-slate-500">Tasks</div>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2 dark:bg-slate-800">
                    <div className="text-base font-bold text-emerald-600 dark:text-emerald-300">{u.done}</div>
                    <div className="text-[10px] uppercase tracking-wide text-slate-500">Done</div>
                  </div>
                </div>
              </div>
              <Badge tone="emerald">Active</Badge>
            </div>
          </motion.div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

export default TeamPage;
