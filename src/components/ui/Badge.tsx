import React, { ReactNode } from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  variant?: "primary" | "success" | "warning" | "danger" | "neutral" | "cyan" | "purple";
  size?: "sm" | "md";
  className?: string;
}

export function Badge({
  children,
  variant = "neutral",
  size = "sm",
  className = "",
  ...props
}: BadgeProps) {
  const sizes = {
    sm: "px-2 py-0.5 text-xs font-medium",
    md: "px-2.5 py-1 text-xs font-semibold",
  };

  const variants = {
    primary: "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20",
    success: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
    warning: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
    danger: "bg-rose-500/10 text-rose-400 border border-rose-500/20",
    neutral: "bg-white/5 text-slate-300 border border-white/10",
    cyan: "bg-cyan-500/10 text-cyan-300 border border-cyan-500/20",
    purple: "bg-violet-500/10 text-violet-300 border border-violet-500/20",
  };

  return (
    <span
      {...props}
      className={`inline-flex items-center rounded-md select-none ${sizes[size]} ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
