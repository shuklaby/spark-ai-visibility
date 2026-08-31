import React, { ReactNode } from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  key?: React.Key;
  children: ReactNode;
  className?: string;
  id?: string;
  glow?: boolean;
  onClick?: () => void;
}

export function Card({ children, className = "", id, glow = false, onClick, ...rest }: CardProps) {
  return (
    <div
      id={id}
      onClick={onClick}
      className={`bg-[#161618] border border-white/10 rounded-2xl sm:rounded-3xl p-6 sm:p-7 relative transition-all duration-200 ${
        glow
          ? "ring-1 ring-indigo-500/30 shadow-xl shadow-indigo-950/30 hover:border-indigo-500/50"
          : "hover:border-white/20 shadow-lg shadow-black/40"
      } ${onClick ? "cursor-pointer" : ""} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  description,
  action,
  className = "",
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  const sub = subtitle || description;
  return (
    <div className={`flex items-start justify-between gap-4 mb-5 ${className}`}>
      <div>
        <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">{title}</h3>
        {sub && <p className="text-xs text-slate-400 mt-1 leading-relaxed">{sub}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
