import React from "react";
import { cn, initials } from "../utils/cn";

interface AvatarProps {
  src?: string;
  name?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
  title?: string;
  status?: "online" | "offline";
}

const sizes = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-base",
  xl: "h-20 w-20 text-lg",
};

const palette = [
  "from-indigo-500 to-blue-500",
  "from-pink-500 to-rose-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-violet-500 to-fuchsia-500",
  "from-sky-500 to-cyan-500",
];

function hashColor(input: string) {
  let h = 0;
  for (let i = 0; i < input.length; i++) h = (h * 31 + input.charCodeAt(i)) | 0;
  return palette[Math.abs(h) % palette.length];
}

export const Avatar: React.FC<AvatarProps> = ({ src, name = "?", size = "md", className, title, status }) => {
  const gradient = hashColor(name || "?");
  return (
    <span
      className={cn(
        "relative inline-flex items-center justify-center rounded-full font-semibold text-white shadow-sm ring-2 ring-white dark:ring-slate-900 overflow-hidden select-none",
        sizes[size],
        className
      )}
      title={title ?? name}
    >
      {src ? (
        <img src={src} alt={name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
      ) : (
        <span className={cn("absolute inset-0 bg-gradient-to-br", gradient)} />
      )}
      {!src && <span className="relative z-10">{initials(name)}</span>}
      {status === "online" && (
        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
      )}
    </span>
  );
};

export default Avatar;
