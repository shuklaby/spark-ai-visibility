import React from "react";
import { Zap, Sparkles, AlertCircle, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getPlanConfig, OPERATION_CREDIT_COSTS } from "../../config/plans";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";

interface CreditUsageWidgetProps {
  onUpgradeClick?: () => void;
  compact?: boolean;
  className?: string;
}

export function CreditUsageWidget({ onUpgradeClick, compact = false, className = "" }: CreditUsageWidgetProps) {
  const { profile, creditsRemaining, creditsTotal, creditsUsed } = useAuth();
  const planConfig = getPlanConfig(profile?.plan || "free");

  const total = creditsTotal || planConfig.creditsPerMonth;
  const remaining = creditsRemaining !== undefined ? creditsRemaining : total;
  const used = creditsUsed || Math.max(0, total - remaining);
  const percentage = Math.min(100, Math.max(0, Math.round((remaining / total) * 100)));

  // Color logic for credit bar
  let barColor = "bg-gradient-to-r from-emerald-500 to-teal-400";
  let textColor = "text-emerald-400";
  if (percentage < 15) {
    barColor = "bg-gradient-to-r from-rose-500 to-red-400";
    textColor = "text-rose-400";
  } else if (percentage < 35) {
    barColor = "bg-gradient-to-r from-amber-500 to-yellow-400";
    textColor = "text-amber-400";
  }

  if (compact) {
    return (
      <div className={`flex items-center gap-3 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-white/20 transition-all ${className}`}>
        <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
          <Zap className="w-3.5 h-3.5 fill-indigo-400/20" />
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
            <span>{remaining.toLocaleString()}</span>
            <span className="text-slate-400 font-normal">/ {total.toLocaleString()} credits</span>
          </div>
          <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden mt-1">
            <div
              className={`h-full rounded-full transition-all duration-500 ${barColor}`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
        {onUpgradeClick && (
          <button
            onClick={onUpgradeClick}
            className="text-[10px] uppercase font-bold tracking-wider text-indigo-400 hover:text-indigo-300 ml-1 px-1.5 py-0.5 rounded bg-indigo-500/10 hover:bg-indigo-500/20 transition-colors"
          >
            Upgrade
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={`p-6 rounded-3xl bg-[#161618] border border-white/10 relative overflow-hidden ${className}`}>
      {/* Background ambient glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 space-y-5">
        {/* Header with Title and Plan Badge */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Zap className="w-5 h-5 fill-indigo-400/30" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white tracking-wide">AI Credits</h3>
              <p className="text-xs text-slate-400">Monthly generation and analysis quota</p>
            </div>
          </div>
          <Badge variant={profile?.plan === "pro" || profile?.plan === "agency" ? "primary" : "neutral"}>
            {planConfig.name.toUpperCase()} PLAN
          </Badge>
        </div>

        {/* Prominent Balance Display */}
        <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/5 space-y-3">
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white tracking-tight">
                {remaining.toLocaleString()}
              </span>
              <span className="text-sm text-slate-400 font-medium">
                / {total.toLocaleString()} remaining
              </span>
            </div>
            <span className={`text-xs font-bold ${textColor}`}>
              {percentage}% Available
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-700 ${barColor}`}
              style={{ width: `${percentage}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
            <span>{used.toLocaleString()} credits used this cycle</span>
            {remaining <= 15 && (
              <span className="text-amber-400 flex items-center gap-1 font-medium text-[11px]">
                <AlertCircle className="w-3 h-3 shrink-0" /> Low credits balance
              </span>
            )}
          </div>
        </div>

        {/* Operation Rates Preview */}
        <div className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Operation Rates
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
            {Object.entries(OPERATION_CREDIT_COSTS).slice(0, 6).map(([op, info]) => (
              <div
                key={op}
                className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between gap-2"
              >
                <span className="text-slate-300 truncate text-[11px]">{op}</span>
                <span className="font-bold text-indigo-400 text-[11px] shrink-0 bg-indigo-500/10 px-1.5 py-0.5 rounded">
                  {info.credits} cr
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Upgrade / Top-up Action */}
        {onUpgradeClick && (
          <div className="pt-2">
            <Button
              variant="primary"
              className="w-full flex items-center justify-center gap-2 py-2.5"
              onClick={onUpgradeClick}
            >
              <Sparkles className="w-4 h-4" />
              <span>Upgrade Plan & Get More Credits</span>
              <ArrowUpRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
