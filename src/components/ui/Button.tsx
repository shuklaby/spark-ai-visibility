import React, { ButtonHTMLAttributes, forwardRef } from "react";
import { Loader2 } from "lucide-react";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "glow";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  icon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className = "",
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      icon,
      ...props
    },
    ref
  ) => {
    const base = "inline-flex items-center justify-center font-semibold transition-all duration-150 rounded-xl select-none focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0A0A0B] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer";

    const sizes = {
      sm: "text-xs px-3.5 py-1.5 gap-1.5",
      md: "text-xs sm:text-sm px-4 py-2 gap-2",
      lg: "text-sm sm:text-base px-6 py-2.5 gap-2.5 font-bold",
    };

    const variants = {
      primary: "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 focus:ring-indigo-500 border border-indigo-500/40 active:scale-[0.99]",
      glow: "bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold shadow-lg shadow-indigo-600/25 hover:shadow-indigo-600/40 border border-white/15 active:scale-[0.99]",
      secondary: "bg-white/5 hover:bg-white/10 text-slate-100 border border-white/10 hover:border-white/20 focus:ring-indigo-500 active:scale-[0.99]",
      outline: "bg-transparent hover:bg-white/5 text-slate-200 border border-white/10 hover:border-white/20 focus:ring-indigo-500",
      ghost: "bg-transparent hover:bg-white/5 text-slate-400 hover:text-white focus:ring-slate-700",
      danger: "bg-rose-600 hover:bg-rose-500 text-white shadow-sm focus:ring-rose-500 border border-rose-500/30",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
        {...props}
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-current" />
            <span>{children}</span>
          </>
        ) : (
          <>
            {icon && <span className="shrink-0">{icon}</span>}
            {children}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";
