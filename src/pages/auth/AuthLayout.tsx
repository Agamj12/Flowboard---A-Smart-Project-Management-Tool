import React from "react";
import { Link, Navigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "../../contexts/AuthContext";

interface Props {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}

export const AuthLayout: React.FC<Props> = ({ title, subtitle, children, footer }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-brand-500" />
      </div>
    );
  }
  if (isAuthenticated) return <Navigate to="/app" replace />;

  return (
    <div className="relative flex min-h-screen overflow-hidden auth-bg">
      {/* Decorative gradient shapes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          initial={{ opacity: 0.6 }}
          animate={{ opacity: 0.65 }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-brand-400/30 blur-3xl"
        />
        <motion.div
          initial={{ opacity: 0.6 }}
          animate={{ opacity: 0.55 }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-0 right-0 h-[28rem] w-[28rem] rounded-full bg-pink-400/20 blur-3xl"
        />
      </div>

      <div className="relative z-10 flex w-full flex-col">
        <header className="flex items-center justify-between px-6 py-5 sm:px-10">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-white shadow-md shadow-brand-500/30">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="text-base font-bold tracking-tight">Flowboard</span>
          </Link>
          <nav className="flex items-center gap-3 text-xs font-medium text-slate-600">
            <span className="hidden rounded-full border border-slate-200 bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-slate-700 shadow-sm sm:inline-flex">
              v1.0 · Portfolio build
            </span>
          </nav>
        </header>

        <div className="flex flex-1 items-center justify-center px-4 pb-12 pt-4 sm:px-6">
          <div className="grid w-full max-w-5xl gap-10 lg:grid-cols-[1fr_1fr]">
            {/* Marketing */}
            <div className="hidden flex-col justify-center text-slate-800 lg:flex">
              <div className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-white/60 bg-white/60 px-3 py-1.5 text-[11px] font-semibold text-brand-700 shadow-sm backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                Built for student portfolios
              </div>
              <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                Ship work, <span className="bg-gradient-to-r from-brand-600 to-violet-600 bg-clip-text text-transparent">beautifully</span>.
              </h1>
              <p className="mt-4 max-w-md text-base text-slate-600">
                Flowboard is a modern, collaborative project management tool. Plan work across Kanban boards, assign tasks, ship faster with real-time updates, and keep everyone in the loop.
              </p>

              <div className="mt-8 space-y-3 text-sm text-slate-700">
                {[
                  "Drag-and-drop Kanban with real-time sync",
                  "Projects, members, roles, and granular permissions",
                  "Rich task details, comments, and activity timeline",
                  "In-product notifications and beautiful analytics",
                  "Dark mode, search, filters, and keyboard shortcuts",
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="flex h-5 w-5 flex-none items-center justify-center rounded-md bg-white/70 text-[10px] font-bold text-brand-700 shadow-sm">
                      ✓
                    </span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="mt-10 grid grid-cols-3 gap-3 text-center">
                {[
                  { k: "10k+", v: "Tasks tracked" },
                  { k: "99.9%", v: "Uptime" },
                  { k: "< 80ms", v: "Sync latency" },
                ].map((s) => (
                  <div key={s.k} className="rounded-2xl border border-white/60 bg-white/60 p-3 text-left shadow-sm backdrop-blur">
                    <div className="text-lg font-bold text-slate-900">{s.k}</div>
                    <div className="text-[11px] text-slate-600">{s.v}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Form card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
              className="glass rounded-3xl border border-white/60 bg-white/80 p-6 shadow-2xl shadow-slate-900/5 sm:p-8"
            >
              <div className="mb-6">
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h2>
                <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
              </div>
              {children}
              <div className="mt-6 border-t border-slate-200/70 pt-5 text-center text-xs text-slate-500">
                {footer}
              </div>
            </motion.div>
          </div>
        </div>

        <footer className="px-6 pb-8 text-center text-[11px] text-slate-500 sm:px-10">
          © {new Date().getFullYear()} Flowboard — Designed & built with ❤️ for student portfolios.
        </footer>
      </div>
    </div>
  );
};

export default AuthLayout;
