import React from "react";

interface ScoreGaugeProps {
  score: number;
  label: string;
  size?: "sm" | "md" | "lg";
  subtitle?: string;
  color?: "indigo" | "emerald" | "purple" | "cyan" | "amber";
}

export function ScoreGauge({
  score,
  label,
  size = "md",
  subtitle,
  color = "indigo",
}: ScoreGaugeProps) {
  // Normalize score
  const safeScore = Math.min(Math.max(Math.round(score || 0), 0), 100);

  const radius = size === "lg" ? 44 : size === "md" ? 34 : 24;
  const strokeWidth = size === "lg" ? 8 : size === "md" ? 6 : 4.5;
  const dimension = (radius + strokeWidth) * 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (safeScore / 100) * circumference;

  const colorStyles = {
    indigo: "text-indigo-400 stroke-indigo-500",
    emerald: "text-emerald-400 stroke-emerald-500",
    purple: "text-purple-400 stroke-purple-500",
    cyan: "text-cyan-400 stroke-cyan-400",
    amber: "text-amber-400 stroke-amber-500",
  }[color];

  return (
    <div className="flex flex-col items-center justify-center text-center">
      <div className="relative inline-flex items-center justify-center">
        <svg
          width={dimension}
          height={dimension}
          className="transform -rotate-90"
        >
          {/* Background track */}
          <circle
            cx={radius + strokeWidth}
            cy={radius + strokeWidth}
            r={radius}
            className="stroke-slate-800"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress circle */}
          <circle
            cx={radius + strokeWidth}
            cy={radius + strokeWidth}
            r={radius}
            className={`${colorStyles} transition-all duration-1000 ease-out`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={`font-bold tracking-tight text-white ${
              size === "lg" ? "text-2xl" : size === "md" ? "text-lg" : "text-sm"
            }`}
          >
            {safeScore}
          </span>
          {size === "lg" && <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">/100</span>}
        </div>
      </div>
      <p className="mt-2 text-xs font-semibold text-slate-200">{label}</p>
      {subtitle && <p className="text-[11px] text-slate-400">{subtitle}</p>}
    </div>
  );
}
