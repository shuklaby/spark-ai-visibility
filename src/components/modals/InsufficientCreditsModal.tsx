import React from "react";
import { Zap, Sparkles, X, ArrowUpRight, AlertTriangle } from "lucide-react";
import { Button } from "../ui/Button";
import { useAuth } from "../../context/AuthContext";
import { getOperationCost } from "../../config/plans";

interface InsufficientCreditsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgradeClick: () => void;
  operationName?: string;
  requiredCredits?: number;
}

export function InsufficientCreditsModal({
  isOpen,
  onClose,
  onUpgradeClick,
  operationName = "AI Generation",
  requiredCredits,
}: InsufficientCreditsModalProps) {
  const { creditsRemaining } = useAuth();

  if (!isOpen) return null;

  const needed = requiredCredits || getOperationCost(operationName);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#141416] border border-white/10 w-full max-w-md rounded-3xl overflow-hidden shadow-2xl p-6 relative space-y-6">
        <div className="flex items-center justify-between">
          <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <Zap className="w-6 h-6 fill-amber-400/20" />
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          <h3 className="text-xl font-bold text-white tracking-tight">
            Insufficient AI Credits
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Running <span className="text-indigo-400 font-semibold">{operationName}</span> requires{" "}
            <span className="text-amber-400 font-bold">{needed} credits</span>, but you currently have{" "}
            <span className="text-white font-bold">{creditsRemaining} credits remaining</span> in this billing cycle.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 space-y-2 text-xs">
          <div className="flex justify-between text-slate-400">
            <span>Operation:</span>
            <span className="text-white font-semibold">{operationName}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Cost:</span>
            <span className="text-amber-400 font-bold">{needed} credits</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Available Balance:</span>
            <span className="text-slate-300 font-semibold">{creditsRemaining} credits</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            Maybe Later
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              onClose();
              onUpgradeClick();
            }}
            className="flex-1 flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Upgrade Plan</span>
            <ArrowUpRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
