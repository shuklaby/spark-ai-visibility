import React, { useState } from "react";
import { UserProfile, SubscriptionPlanType } from "../../types";
import { adminService } from "../../services/adminService";
import { X, CreditCard, Check, Zap, Sparkles } from "lucide-react";
import { Button } from "../ui/Button";

interface AdminChangePlanModalProps {
  user: UserProfile | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AdminChangePlanModal({
  user,
  isOpen,
  onClose,
  onSuccess,
}: AdminChangePlanModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlanType>(user?.plan || "free");
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !user) return null;

  const planOptions: { id: SubscriptionPlanType; name: string; credits: number; price: string; color: string }[] = [
    { id: "free", name: "Free Tier", credits: 10, price: "$0 / mo", color: "text-slate-400" },
    { id: "starter", name: "Starter", credits: 50, price: "$29 / mo", color: "text-blue-400" },
    { id: "growth", name: "Growth", credits: 200, price: "$79 / mo", color: "text-teal-400" },
    { id: "pro", name: "Professional", credits: 500, price: "$199 / mo", color: "text-indigo-400" },
    { id: "agency", name: "Agency", credits: 2500, price: "$499 / mo", color: "text-purple-400" },
  ];

  const handleUpdatePlan = async () => {
    setSubmitting(true);
    try {
      await adminService.changeUserPlan(user.uid, selectedPlan);
      onSuccess();
      onClose();
    } catch (e) {
      console.error("Failed to change user plan:", e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-[#121214] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-[#161618]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Change User Subscription Plan</h3>
              <p className="text-xs text-slate-400">{user.email}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 text-xs">
          <p className="text-slate-400">
            Select a new subscription tier for this user. This will immediately adjust their plan permissions and reset their monthly credit balance.
          </p>

          <div className="space-y-2">
            {planOptions.map(plan => {
              const isSelected = selectedPlan === plan.id;
              const isCurrent = (user.plan || "free") === plan.id;
              return (
                <div
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan.id)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? "bg-indigo-500/10 border-indigo-500 text-white shadow-lg shadow-indigo-500/10"
                      : "bg-white/[0.02] border-white/10 text-slate-300 hover:bg-white/[0.05]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      isSelected ? "border-indigo-500 bg-indigo-500" : "border-slate-600"
                    }`}>
                      {isSelected && <Check className="w-3 h-3 text-white" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-xs">{plan.name}</span>
                        {isCurrent && (
                          <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-white/10 text-slate-400 font-semibold">
                            Current
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <Zap className="w-3 h-3 text-amber-400" />
                        <span>{plan.credits.toLocaleString()} AI Credits / mo</span>
                      </div>
                    </div>
                  </div>

                  <span className="font-semibold text-xs text-slate-300">
                    {plan.price}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#161618] border-t border-white/10 flex items-center justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleUpdatePlan}
            loading={submitting}
          >
            Update Plan Now
          </Button>
        </div>
      </div>
    </div>
  );
}
