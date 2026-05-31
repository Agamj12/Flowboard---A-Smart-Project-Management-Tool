import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bell,
  Search as SearchIcon,
  MessageCircle,
  CheckCheck,
  Sun,
  Moon,
  Kanban,
  Users,
  Plus,
} from "lucide-react";
import { MobileMenuButton } from "./Sidebar";
import Avatar from "./Avatar";
import Badge from "./Badge";
import Button from "./Button";
import { useAuth } from "../contexts/AuthContext";
import { useApp } from "../contexts/AppContext";
import { cn, timeAgo } from "../utils/cn";
import type { Notification } from "../types";

interface TopbarProps {
  onMenu: () => void;
  onCreateProject: () => void;
  onCreateTask: () => void;
  searchPlaceholder?: string;
  hideSearch?: boolean;
}

const iconFor = (type: Notification["type"]) => {
  switch (type) {
    case "task":
      return <Kanban className="h-4 w-4 text-brand-600" />;
    case "comment":
      return <MessageCircle className="h-4 w-4 text-emerald-600" />;
    case "invite":
      return <Users className="h-4 w-4 text-violet-600" />;
    case "status":
    default:
      return <CheckCheck className="h-4 w-4 text-sky-600" />;
  }
};

const Topbar: React.FC<TopbarProps> = ({
  onMenu,
  onCreateProject,
  onCreateTask,
  searchPlaceholder = "Search projects, tasks, people…",
  hideSearch,
}) => {
  const { user } = useAuth();
  const {
    notifications,
    unreadCount,
    markAllRead,
    markRead,
    search,
    setSearch,
    toggleTheme,
    theme,
    projects,
  } = useApp();
  const nav = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [isMac, setIsMac] = useState(true);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setNotifOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && typeof navigator !== "undefined") {
      setIsMac(/Mac|iPod|iPhone|iPad/.test(navigator.userAgent));
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      // Trigger on Ctrl + K or Cmd/Win + K
      if ((e.ctrlKey || e.metaKey) && e.key?.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const mine = notifications.filter((n) => n.user_id === (user?.id ?? -1));
  const firstProjectId = projects[0]?.id;

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/70 sm:px-6">
      <MobileMenuButton onOpen={onMenu} />
      <div className="hidden items-center gap-2 text-slate-500 md:flex">
        <span className="text-sm">
          Welcome back,{" "}
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {user?.name?.split(" ")[0] ?? "there"}
          </span>
        </span>
      </div>

      {/* Search */}
      {!hideSearch && (
        <div 
          onClick={() => inputRef.current?.focus()}
          className="relative ml-0 hidden w-full max-w-xl md:block cursor-text"
        >
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            ref={inputRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={searchPlaceholder}
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-20 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-brand-500/10 dark:focus:bg-slate-950"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-500 md:inline-flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            {isMac ? "⌘ K" : "Ctrl + K"}
          </kbd>
        </div>
      )}

      <div className="flex-1" />

      {/* Actions */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={toggleTheme}
          className="hidden h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 sm:inline-flex"
          aria-label="Toggle theme"
          title="Toggle theme"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <div className="hidden items-center gap-1.5 sm:flex">
          <Button
            size="sm"
            variant="outline"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={onCreateProject}
          >
            Project
          </Button>
          <Button
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={() => {
              if (firstProjectId) onCreateTask();
              else onCreateProject();
            }}
          >
            Task
          </Button>
        </div>

        {/* Notifications */}
        <div className="relative" ref={ref}>
          <button
            onClick={() => setNotifOpen((o) => !o)}
            className={cn(
              "relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800",
              notifOpen && "bg-slate-50 dark:bg-slate-800"
            )}
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-white ring-2 ring-white dark:ring-slate-900">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-[360px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Notifications
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {unreadCount} unread updates
                  </div>
                </div>
                <button
                  onClick={markAllRead}
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700"
                >
                  Mark all read
                </button>
              </div>
              <div className="max-h-[420px] overflow-y-auto">
                {mine.length === 0 ? (
                  <div className="px-4 py-10 text-center text-sm text-slate-500">
                    🎉 You're all caught up
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                    {mine.map((n) => (
                      <li
                        key={n.id}
                        onClick={() => {
                          markRead(n.id);
                          setNotifOpen(false);
                          nav(n.link || "/app");
                        }}
                        className={cn(
                          "flex cursor-pointer gap-3 px-4 py-3 transition hover:bg-slate-50 dark:hover:bg-slate-800/60",
                          !n.is_read && "bg-brand-50/60 dark:bg-brand-500/5"
                        )}
                      >
                        <div className="flex h-8 w-8 flex-none items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
                          {iconFor(n.type)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="text-sm text-slate-800 dark:text-slate-200">
                              {n.message}
                            </div>
                            {!n.is_read && (
                              <Badge tone="brand" className="flex-none">
                                New
                              </Badge>
                            )}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {timeAgo(n.created_at)}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-3 text-center dark:border-slate-800 dark:bg-slate-900/40">
                <Link
                  to="/app"
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700"
                  onClick={() => setNotifOpen(false)}
                >
                  View all activity →
                </Link>
              </div>
            </div>
          )}
        </div>

        <button
          onClick={() => nav("/app/profile")}
          className="ml-1"
          aria-label="Profile"
        >
          <Avatar src={user?.avatar} name={user?.name ?? "U"} size="md" />
        </button>
      </div>
    </header>
  );
};

export default Topbar;
