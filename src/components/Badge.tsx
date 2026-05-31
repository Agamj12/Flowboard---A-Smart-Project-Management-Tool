import React from "react";
import { cn } from "../utils/cn";

export type BadgeTone =
  | "slate"
  | "brand"
  | "emerald"
  | "amber"
  | "rose"
  | "violet"
  | "sky";

const tones: Record<BadgeTone, string> = {
  slate:
    "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700",
  brand:
    "bg-brand-50 text-brand-700 border-brand-100 dark:bg-brand-900/40 dark:text-brand-200 dark:border-brand-800",
  emerald:
    "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-200 dark:border-emerald-800",
  amber:
    "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-800",
  rose:
    "bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-900/40 dark:text-rose-200 dark:border-rose-800",
  violet:
    "bg-violet-50 text-violet-700 border-violet-100 dark:bg-violet-900/40 dark:text-violet-200 dark:border-violet-800",
  sky:
    "bg-sky-50 text-sky-700 border-sky-100 dark:bg-sky-900/40 dark:text-sky-200 dark:border-sky-800",
};

interface BadgeProps {
  tone?: BadgeTone;
  className?: string;
  dot?: boolean;
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({ tone = "slate", className, dot, children }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
      tones[tone],
      className
    )}
  >
    {dot && (
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          tone === "emerald" && "bg-emerald-500",
          tone === "amber" && "bg-amber-500",
          tone === "rose" && "bg-rose-500",
          tone === "brand" && "bg-brand-500",
          tone === "violet" && "bg-violet-500",
          tone === "sky" && "bg-sky-500",
          tone === "slate" && "bg-slate-400"
        )}
      />
    )}
    {children}
  </span>
);

export default Badge;
