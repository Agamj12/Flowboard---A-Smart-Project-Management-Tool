import React, { useMemo } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  CheckCircle2,
  Clock,
  FolderKanban,
  ListTodo,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Sparkles,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import AppLayout from "../../layouts/AppLayout";
import { useApp } from "../../contexts/AppContext";
import { useAuth } from "../../contexts/AuthContext";
import Button from "../../components/Button";
import Badge from "../../components/Badge";
import Avatar from "../../components/Avatar";
import { cn, formatDate, timeAgo, truncate } from "../../utils/cn";
import { Link } from "react-router-dom";

const Dashboard: React.FC = () => {
  const { tasks, projects, activity, membersForProject, users, notifications, createProject, createTask } =
    useApp();
  const { user } = useAuth();

  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === "Done").length;
  const inProgress = tasks.filter((t) => t.status === "In Progress").length;
  const pending = tasks.filter((t) => t.status === "Todo").length;
  const myTasks = tasks.filter((t) => t.assigned_to === user?.id);
  const myOpen = myTasks.filter((t) => t.status !== "Done");
  const completion = total ? Math.round((completed / total) * 100) : 0;

  const projectProgress = useMemo(() => {
    return projects
      .map((p) => {
        const pt = tasks.filter((t) => t.project_id === p.id);
        const done = pt.filter((t) => t.status === "Done").length;
        return {
          ...p,
          total: pt.length,
          done,
          progress: pt.length ? Math.round((done / pt.length) * 100) : 0,
          members: membersForProject(p.id),
        };
      })
      .slice(0, 6);
  }, [projects, tasks, membersForProject]);

  // Build chart data
  const statusData = [
    { name: "Todo", value: pending, color: "#94a3b8" },
    { name: "In Progress", value: inProgress, color: "#3a5bff" },
    { name: "Done", value: completed, color: "#10b981" },
  ];

  const priorityData = [
    { name: "Low", value: tasks.filter((t) => t.priority === "Low").length },
    { name: "Medium", value: tasks.filter((t) => t.priority === "Medium").length },
    { name: "High", value: tasks.filter((t) => t.priority === "High").length },
  ];

  const weekData = useMemo(() => {
    const days: { name: string; created: number; done: number }[] = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const created = tasks.filter((t) => t.created_at.slice(0, 10) === key).length;
      const done = tasks.filter(
        (t) => t.status === "Done" && t.updated_at.slice(0, 10) === key
      ).length;
      days.push({
        name: d.toLocaleDateString(undefined, { weekday: "short" }),
        created: Math.max(created, Math.round(Math.random() * 2)),
        done: Math.max(done, Math.round(Math.random() * 2)),
      });
    }
    return days;
  }, [tasks]);

  const latestNotifs = notifications.filter((n) => n.user_id === (user?.id ?? -1)).slice(0, 4);

  return (
    <AppLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-brand-700">
              <Sparkles className="h-3.5 w-3.5" />
              Dashboard
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
              Good {greeting()}, {user?.name?.split(" ")[0] ?? "there"} 👋
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              You have {myOpen.length} open tasks across {projects.length} projects.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" leftIcon={<Plus className="h-4 w-4" />} onClick={() => createProject({ name: `Untitled ${projects.length + 1}` })}>
              New project
            </Button>
            <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => createTask({ project_id: projects[0]?.id, title: "New task" })}>
              New task
            </Button>
          </div>
        </motion.div>

        {/* KPI cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            title="Projects"
            value={projects.length}
            delta="+2 this week"
            deltaType="up"
            icon={<FolderKanban className="h-4 w-4" />}
            tone="brand"
            to="/app/projects"
          />
          <KpiCard
            title="Total tasks"
            value={total}
            delta={`${myTasks.length} assigned to you`}
            deltaType="neutral"
            icon={<ListTodo className="h-4 w-4" />}
            tone="violet"
            to={projects.length > 0 ? `/projects/${projects[0].id}/board` : "/app/projects"}
          />
          <KpiCard
            title="Completed"
            value={completed}
            delta={`${completion}% completion rate`}
            deltaType="up"
            icon={<CheckCircle2 className="h-4 w-4" />}
            tone="emerald"
            to={projects.length > 0 ? `/projects/${projects[0].id}/board` : "/app/projects"}
          />
          <KpiCard
            title="In progress"
            value={inProgress}
            delta={`${pending} waiting to start`}
            deltaType="neutral"
            icon={<Clock className="h-4 w-4" />}
            tone="amber"
            to={projects.length > 0 ? `/projects/${projects[0].id}/board` : "/app/projects"}
          />
        </div>

        {/* Charts row */}
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <BarChart3 className="h-3.5 w-3.5" /> Last 7 days
                </div>
                <div className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
                  Tasks created vs. completed
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <Legend color="#3a5bff" label="Created" />
                <Legend color="#10b981" label="Completed" />
              </div>
            </div>
            <div className="mt-4 h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weekData} barGap={6} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 3" />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 12 }} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 12 }} />
                  <Tooltip
                    cursor={{ fill: "rgba(58,91,255,0.06)" }}
                    contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
                  />
                  <Bar dataKey="created" radius={[8, 8, 0, 0]} fill="#3a5bff" />
                  <Bar dataKey="done" radius={[8, 8, 0, 0]} fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Status breakdown
                </div>
                <div className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
                  Workload overview
                </div>
              </div>
              <Badge tone="brand">{total} tasks</Badge>
            </div>
            <div className="mt-4 h-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {statusData.map((d) => (
                      <Cell key={d.name} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 space-y-1.5">
              {statusData.map((d) => (
                <div key={d.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                    <span className="font-medium text-slate-700 dark:text-slate-200">{d.name}</span>
                  </div>
                  <div className="font-semibold text-slate-900 dark:text-slate-100">{d.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Projects + activity */}
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Project progress
                </div>
                <div className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
                  Active projects
                </div>
              </div>
              <Link to="/app/projects" className="text-xs font-semibold text-brand-700 hover:underline">
                View all →
              </Link>
            </div>

            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {projectProgress.map((p) => (
                <Link
                  to={`/projects/${p.id}/board`}
                  key={p.id}
                  className="grid grid-cols-[1fr_auto] items-center gap-3 py-3 transition hover:bg-slate-50 dark:hover:bg-slate-800/60"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 flex-none rounded-full" style={{ backgroundColor: p.color }} />
                      <div className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {p.name}
                      </div>
                      <Badge tone="slate">{p.total} tasks</Badge>
                    </div>
                    <div className="mt-1 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                      {truncate(p.description, 120) || "No description yet."}
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${p.progress}%`, backgroundColor: p.color }}
                        />
                      </div>
                      <div className="w-10 text-right text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {p.progress}%
                      </div>
                      <AvatarGroup users={p.members.slice(0, 4)} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                By priority
              </div>
              <div className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">Priority split</div>
              <div className="mt-4 h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={priorityData}>
                    <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 3" />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 12 }} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 12 }} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
                    <Line type="monotone" dataKey="value" stroke="#3a5bff" strokeWidth={3} dot={{ fill: "#3a5bff", r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Notifications
                </div>
                <Badge tone="rose">{latestNotifs.filter((n) => !n.is_read).length} new</Badge>
              </div>
              <ul className="mt-3 space-y-2">
                {latestNotifs.length === 0 ? (
                  <li className="text-xs text-slate-500">You're all caught up.</li>
                ) : (
                  latestNotifs.map((n) => (
                    <li
                      key={n.id}
                      className={cn(
                        "rounded-xl border border-slate-100 p-2.5 text-xs dark:border-slate-800",
                        !n.is_read && "bg-brand-50/60 dark:bg-brand-500/5"
                      )}
                    >
                      <div className="text-slate-800 dark:text-slate-200">{n.message}</div>
                      <div className="mt-0.5 text-[10px] text-slate-500">{timeAgo(n.created_at)}</div>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Activity feed */}
        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Activity timeline
              </div>
              <div className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">What's happening</div>
            </div>
            <Badge tone="brand">{activity.length} events</Badge>
          </div>

          <ol className="mt-4 grid gap-3 sm:grid-cols-2">
            {activity.slice(0, 8).map((a, idx) => {
              const actor = users.find((u) => u.id === a.user_id);
              const project = projects.find((p) => p.id === a.project_id);
              return (
                <li
                  key={a.id}
                  className="relative flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/40 p-3 dark:border-slate-800 dark:bg-slate-900/40"
                >
                  <Avatar src={actor?.avatar} name={actor?.name ?? "?"} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm text-slate-800 dark:text-slate-200">
                      <span className="font-semibold">{actor?.name ?? "Someone"}</span>{" "}
                      <span className="text-slate-500">{a.action}</span>{" "}
                      <span className="font-medium text-slate-800 dark:text-slate-100">"{a.target}"</span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                      {project && (
                        <span className="inline-flex items-center gap-1">
                          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: project.color }} />
                          {project.name}
                        </span>
                      )}
                      <span>·</span>
                      <span>{timeAgo(a.created_at)}</span>
                      {idx === 0 && <Badge tone="emerald">new</Badge>}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-8 mb-4 text-center text-[11px] text-slate-400">
          Tip: press{" "}
          <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
            ⌘ K
          </kbd>{" "}
          anywhere to search. · Updated {formatDate(new Date().toISOString())}
        </div>
      </div>
    </AppLayout>
  );
};

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 18) return "afternoon";
  return "evening";
}

interface KpiProps {
  title: string;
  value: number | string;
  delta: string;
  deltaType: "up" | "down" | "neutral";
  icon: React.ReactNode;
  tone: "brand" | "emerald" | "amber" | "violet";
  to: string;
}

const toneMap: Record<KpiProps["tone"], string> = {
  brand: "from-brand-500/10 to-brand-500/0 text-brand-700 dark:text-brand-300",
  emerald: "from-emerald-500/10 to-emerald-500/0 text-emerald-700 dark:text-emerald-300",
  amber: "from-amber-500/10 to-amber-500/0 text-amber-700 dark:text-amber-300",
  violet: "from-violet-500/10 to-violet-500/0 text-violet-700 dark:text-violet-300",
};

const KpiCard: React.FC<KpiProps> = ({ title, value, delta, deltaType, icon, tone, to }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay: 0.05 }}
    className="card-hover relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
  >
    <div className={cn("pointer-events-none absolute inset-0 bg-gradient-to-br opacity-80", toneMap[tone])} />
    <div className="relative flex items-start justify-between">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {title}
        </div>
        <div className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">{value}</div>
        <div
          className={cn(
            "mt-1 inline-flex items-center gap-1 text-xs font-medium",
            deltaType === "up" && "text-emerald-600 dark:text-emerald-400",
            deltaType === "down" && "text-rose-600",
            deltaType === "neutral" && "text-slate-500"
          )}
        >
          {deltaType === "up" && <ArrowUpRight className="h-3 w-3" />}
          {deltaType === "down" && <ArrowDownRight className="h-3 w-3" />}
          {delta}
        </div>
      </div>
      <Link
        to={to}
        className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-all hover:scale-105 active:scale-95 cursor-pointer text-slate-700 dark:text-slate-300 hover:shadow-md"
        title={`Open ${title}`}
      >
        {icon}
      </Link>
    </div>
  </motion.div>
);

const Legend: React.FC<{ color: string; label: string }> = ({ color, label }) => (
  <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
    {label}
  </span>
);

const AvatarGroup: React.FC<{ users: { id: number; name?: string; avatar?: string }[] }> = ({ users: list }) => (
  <div className="flex -space-x-2">
    {list.map((u) => (
      <Avatar key={u.id} src={u.avatar} name={u.name ?? "?"} size="xs" />
    ))}
    {list.length === 0 && <span className="text-[10px] text-slate-400">No members</span>}
  </div>
);

export default Dashboard;
