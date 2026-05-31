import React, { useMemo } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  Settings as SettingsIcon,
  Plus,
  Rocket,
  Sparkles,
  LogOut,
  Menu as MenuIcon,
  X,
} from "lucide-react";
import { cn } from "../utils/cn";
import { useAuth } from "../contexts/AuthContext";
import { useApp } from "../contexts/AppContext";
import Avatar from "./Avatar";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  onCreateProject: () => void;
}

const itemBase =
  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors";

const Sidebar: React.FC<SidebarProps> = ({ open, onClose, onCreateProject }) => {
  const { user, logout } = useAuth();
  const { projects, tasks, toggleTheme, theme } = useApp();
  const loc = useLocation();
  const nav = useNavigate();

  const recentProjects = useMemo(() => projects.slice(0, 5), [projects]);
  const totalTasks = tasks.length;

  const primaryNav = [
    { to: "/app", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
    { to: "/app/projects", label: "Projects", icon: <FolderKanban className="h-4 w-4" /> },
    { to: "/app/team", label: "Team", icon: <Users className="h-4 w-4" /> },
    { to: "/app/settings", label: "Settings", icon: <SettingsIcon className="h-4 w-4" /> },
  ];

  return (
    <>
      {/* Backdrop on mobile */}
      <div
        className={cn(
          "fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm lg:hidden",
          open ? "block" : "hidden"
        )}
        onClick={onClose}
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-[280px] flex-col border-r border-slate-200 bg-white/90 backdrop-blur-xl transition-transform dark:border-slate-800 dark:bg-slate-950/80",
          "lg:static lg:z-0 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-5 pt-5">
          <button
            onClick={() => nav("/app")}
            className="flex items-center gap-2.5"
          >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-white shadow-md shadow-brand-500/30">
              <Sparkles className="h-5 w-5" />
            </span>
            <div className="text-left">
              <div className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Flowboard
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                Work, beautifully.
              </div>
            </div>
          </button>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* CTA */}
        <div className="mx-4 mt-5 rounded-2xl bg-gradient-to-br from-brand-500 to-violet-500 p-4 text-white shadow-lg shadow-brand-500/30">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide opacity-90">
            <Rocket className="h-3.5 w-3.5" />
            Ship faster
          </div>
          <div className="mt-1 text-sm font-semibold leading-tight">
            Create your first project
          </div>
          <div className="text-[11px] opacity-90">
            {totalTasks} tasks across {projects.length} projects
          </div>
          <button
            onClick={onCreateProject}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white/20 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/30"
          >
            <Plus className="h-3.5 w-3.5" />
            New Project
          </button>
        </div>

        {/* Nav */}
        <nav className="mt-6 px-3">
          <div className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </div>
          <div className="mt-2 space-y-0.5">
            {primaryNav.map((n) => {
              const active =
                n.to === "/app"
                  ? loc.pathname === "/app" || loc.pathname === "/app/"
                  : loc.pathname.startsWith(n.to);
              return (
                <NavLink
                  key={n.to}
                  to={n.to}
                  onClick={onClose}
                  className={cn(
                    itemBase,
                    active
                      ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-200"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-md",
                      active && "bg-white text-brand-600 dark:bg-slate-900 dark:text-brand-300"
                    )}
                  >
                    {n.icon}
                  </span>
                  {n.label}
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* Projects */}
        <div className="mt-6 flex-1 overflow-y-auto px-3">
          <div className="flex items-center justify-between px-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Recent Projects
            </div>
            <button
              onClick={onCreateProject}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
              aria-label="New project"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-2 space-y-0.5">
            {recentProjects.map((p) => {
              const active = loc.pathname.includes(`/projects/${p.id}`);
              return (
                <NavLink
                  key={p.id}
                  to={`/projects/${p.id}/board`}
                  onClick={onClose}
                  className={cn(
                    itemBase,
                    active
                      ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                  )}
                >
                  <span
                    className="h-2.5 w-2.5 flex-none rounded-full"
                    style={{ backgroundColor: p.color }}
                  />
                  <span className="flex-1 truncate text-sm">{p.name}</span>
                </NavLink>
              );
            })}
          </div>
        </div>

        {/* Footer user */}
        <div className="border-t border-slate-200 p-3 dark:border-slate-800">
          <div className="flex items-center gap-3 rounded-xl p-2 hover:bg-slate-50 dark:hover:bg-slate-800">
            <Avatar src={user?.avatar} name={user?.name ?? "U"} size="md" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                {user?.name ?? "Guest"}
              </div>
              <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                {user?.email ?? "guest@flowboard.app"}
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700"
              title="Toggle theme"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <span className="text-xs">☀️</span>
              ) : (
                <span className="text-xs">🌙</span>
              )}
            </button>
            <button
              onClick={() => {
                logout();
                nav("/login");
              }}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700"
              title="Log out"
              aria-label="Log out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

export const MobileMenuButton: React.FC<{ onOpen: () => void }> = ({ onOpen }) => (
  <button
    onClick={onOpen}
    className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
    aria-label="Open menu"
  >
    <MenuIcon className="h-5 w-5" />
  </button>
);
