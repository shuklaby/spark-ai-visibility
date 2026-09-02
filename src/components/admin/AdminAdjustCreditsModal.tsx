import React, { useState, useEffect } from "react";
import { UserProfile } from "../../types";
import { adminService } from "../../services/adminService";
import { useAuth } from "../../context/AuthContext";
import { X, Zap, Plus, Minus, ArrowRight, ShieldCheck, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "../ui/Button";

interface AdminAdjustCreditsModalProps {
  user: UserProfile | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialMode?: 'admin_added' | 'admin_removed';
}

export function AdminAdjustCreditsModal({
  user,
  isOpen,
  onClose,
  onSuccess,
  initialMode = 'admin_added',
}: AdminAdjustCreditsModalProps) {
  const { user: authUser } = useAuth();
  const [adjustmentType, setAdjustmentType] = useState<'admin_added' | 'admin_removed'>(initialMode);
  const [amount, setAmount] = useState<number>(500);
  const [reason, setReason] = useState<string>("Promotional Credits");
  const [customReason, setCustomReason] = useState<string>("");
  const [isCustomReason, setIsCustomReason] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setAdjustmentType(initialMode);
      setAmount(initialMode === 'admin_added' ? 500 : 250);
      setReason(initialMode === 'admin_added' ? "Promotional Credits" : "Administrative adjustment");
      setIsCustomReason(false);
      setCustomReason("");
      setError(null);
      setSuccessMessage(null);
    }
  }, [isOpen, initialMode]);

  if (!isOpen || !user) return null;

  const currentCredits = user.creditsRemaining !== undefined ? user.creditsRemaining : 10;
  const numAmount = Number(amount) || 0;
  
  const projectedCredits = adjustmentType === 'admin_added'
    ? currentCredits + numAmount
    : Math.max(0, currentCredits - numAmount);

  const effectiveReason = isCustomReason 
    ? (customReason.trim() || (adjustmentType === 'admin_added' ? "Promotional Credits" : "Administrative adjustment"))
    : reason;

  const handleAdjustCredits = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);

    if (numAmount <= 0) {
      setError("Please enter a valid credit amount greater than 0.");
      return;
    }

    if (adjustmentType === 'admin_removed' && currentCredits === 0) {
      setError("Customer already has 0 credits. Cannot deduct further.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await adminService.adjustCustomerCredits({
        customerId: user.uid,
        amount: numAmount,
        type: adjustmentType,
        reason: effectiveReason,
        adminId: authUser?.email || authUser?.uid || "admin",
        customerEmail: user.email,
      });

      setSuccessMessage(
        adjustmentType === 'admin_added'
          ? `Successfully added ${numAmount.toLocaleString()} credits. New balance: ${res.newBalance.toLocaleString()}`
          : `Successfully removed ${numAmount.toLocaleString()} credits. New balance: ${res.newBalance.toLocaleString()}`
      );

      setTimeout(() => {
        onSuccess();
        onClose();
      }, 900);
    } catch (e: any) {
      console.error("Failed to adjust credits:", e);
      setError(e.message || "Failed to adjust credits. Please verify admin privileges.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-[#121214] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-[#161618]">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
              adjustmentType === 'admin_added' 
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                : "bg-rose-500/10 border-rose-500/20 text-rose-400"
            }`}>
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {adjustmentType === 'admin_added' ? "Add AI Credits" : "Remove AI Credits"}
              </h3>
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <span className="font-semibold text-white">{user.displayName || "Customer"}</span>
                <span>•</span>
                <span>{user.email}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleAdjustCredits} className="p-6 space-y-5 text-xs">
          {/* Success Banner */}
          {successMessage && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Action Selector: Add Credits vs Remove Credits */}
          <div>
            <label className="block text-slate-300 font-semibold mb-2">Operation</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setAdjustmentType('admin_added');
                  if (reason === "Administrative adjustment") setReason("Promotional Credits");
                }}
                className={`py-2.5 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  adjustmentType === 'admin_added'
                    ? "bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-sm"
                    : "bg-white/[0.02] border-white/10 text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Plus className="w-4 h-4" /> Add Credits
              </button>
              <button
                type="button"
                onClick={() => {
                  setAdjustmentType('admin_removed');
                  if (reason === "Promotional Credits") setReason("Administrative adjustment");
                }}
                className={`py-2.5 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  adjustmentType === 'admin_removed'
                    ? "bg-rose-500/20 border-rose-500 text-rose-300 shadow-sm"
                    : "bg-white/[0.02] border-white/10 text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Minus className="w-4 h-4" /> Remove Credits
              </button>
            </div>
          </div>

          {/* Live Balance Calculation Card */}
          <div className="p-4 bg-white/[0.02] border border-white/10 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">Existing Credits</span>
              <span className="text-lg font-black text-white font-mono">{currentCredits.toLocaleString()}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded-full ${
                adjustmentType === 'admin_added' ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"
              }`}>
                {adjustmentType === 'admin_added' ? `+${numAmount.toLocaleString()}` : `-${numAmount.toLocaleString()}`}
              </span>
              <ArrowRight className="w-4 h-4 text-slate-500 mt-1" />
            </div>
            <div className="text-right">
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">New Balance</span>
              <span className={`text-lg font-black font-mono ${
                adjustmentType === 'admin_added' ? "text-emerald-400" : "text-amber-400"
              }`}>
                {projectedCredits.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Credits Amount Input */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              Credits Amount <span className="text-rose-400">*</span>
            </label>
            <input
              type="number"
              value={amount || ""}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                setAmount(isNaN(val) ? 0 : Math.max(1, val));
              }}
              min={1}
              step={50}
              placeholder="e.g. 500"
              className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl p-3 text-white font-black text-base focus:outline-hidden focus:border-indigo-500 font-mono"
            />
            {/* Quick preset amount chips */}
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              <span className="text-[11px] text-slate-500 mr-1">Quick Presets:</span>
              {[100, 250, 500, 1000, 2500, 5000].map(val => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmount(val)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                    amount === val 
                      ? "bg-indigo-500/30 text-indigo-200 border border-indigo-500/40" 
                      : "bg-white/5 hover:bg-white/10 text-slate-300"
                  }`}
                >
                  +{val}
                </button>
              ))}
            </div>
          </div>

          {/* Reason Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-slate-300 font-semibold">
                Reason <span className="text-rose-400">*</span>
              </label>
              <button
                type="button"
                onClick={() => setIsCustomReason(!isCustomReason)}
                className="text-[11px] text-indigo-400 hover:text-indigo-300 underline cursor-pointer"
              >
                {isCustomReason ? "Select Preset Reason" : "Type Custom Reason"}
              </button>
            </div>

            {isCustomReason ? (
              <input
                type="text"
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                placeholder="e.g. Promotional Credits, Goodwill Grant, Bonus for Campaign"
                className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl p-2.5 text-slate-200 text-xs focus:outline-hidden focus:border-indigo-500"
                autoFocus
              />
            ) : (
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl p-2.5 text-slate-200 text-xs focus:outline-hidden focus:border-indigo-500 cursor-pointer"
              >
                {adjustmentType === 'admin_added' ? (
                  <>
                    <option value="Promotional Credits">Promotional Credits (Example)</option>
                    <option value="Customer support goodwill grant">Customer support goodwill grant</option>
                    <option value="Enterprise trial bonus">Enterprise trial bonus</option>
                    <option value="Marketing campaign promotional reward">Marketing campaign promotional reward</option>
                    <option value="Refund / Audit reconciliation">Refund / Audit reconciliation</option>
                  </>
                ) : (
                  <>
                    <option value="Administrative adjustment">Administrative adjustment</option>
                    <option value="Plan downgrade excess balance correction">Plan downgrade excess balance correction</option>
                    <option value="Erroneous grant reversal">Erroneous grant reversal</option>
                    <option value="Customer requested credit cancellation">Customer requested credit cancellation</option>
                  </>
                )}
              </select>
            )}
          </div>

          {/* Security Notice */}
          <div className="p-3 bg-amber-500/5 border border-amber-500/15 rounded-xl text-[11px] text-amber-300/80 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Action will be securely logged to the credit transaction history with admin ID & timestamp.
            </span>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-white/10 flex items-center justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={onClose} disabled={submitting} type="button">
              Cancel
            </Button>
            <Button
              variant={adjustmentType === 'admin_added' ? "primary" : "danger"}
              size="sm"
              type="submit"
              loading={submitting}
              icon={adjustmentType === 'admin_added' ? <Plus className="w-3.5 h-3.5" /> : <Minus className="w-3.5 h-3.5" />}
            >
              {adjustmentType === 'admin_added'
                ? `Confirm Add ${numAmount.toLocaleString()} Credits`
                : `Confirm Remove ${numAmount.toLocaleString()} Credits`}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
