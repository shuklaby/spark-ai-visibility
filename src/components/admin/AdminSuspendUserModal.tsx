import React, { useState } from "react";
import { UserProfile } from "../../types";
import { adminService } from "../../services/adminService";
import { X, ShieldAlert, ShieldCheck, AlertTriangle } from "lucide-react";
import { Button } from "../ui/Button";

interface AdminSuspendUserModalProps {
  user: UserProfile | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AdminSuspendUserModal({
  user,
  isOpen,
  onClose,
  onSuccess,
}: AdminSuspendUserModalProps) {
  const [reason, setReason] = useState(
    user?.suspendedReason || "Violation of Terms of Service: Unusual automated traffic / API misuse."
  );
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !user) return null;

  const isCurrentlySuspended = Boolean(user.isSuspended);

  const handleToggleSuspend = async () => {
    setSubmitting(true);
    try {
      await adminService.suspendUser(user.uid, !isCurrentlySuspended, reason);
      onSuccess();
      onClose();
    } catch (e) {
      console.error("Failed to update user suspension status:", e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-[#121214] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-[#161618]">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              isCurrentlySuspended ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
            }`}>
              {isCurrentlySuspended ? <ShieldCheck className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {isCurrentlySuspended ? "Reactivate User Account" : "Suspend User Account"}
              </h3>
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
          {!isCurrentlySuspended ? (
            <>
              <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-300 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <p>
                  Suspending this user will immediately revoke their access to all Spark AI visibility tools, website auditing, and AI operations.
                </p>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">
                  Suspension Reason (Visible to user)
                </label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                  className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl p-3 text-slate-200 text-xs focus:outline-hidden focus:border-rose-500/60"
                  placeholder="Enter specific policy reason..."
                />
              </div>
            </>
          ) : (
            <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-300 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <p>
                Reactivating this account will restore full access for <strong>{user.email}</strong> to their dashboard, active properties, and remaining AI credits.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#161618] border-t border-white/10 flex items-center justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant={isCurrentlySuspended ? "primary" : "danger"}
            size="sm"
            onClick={handleToggleSuspend}
            loading={submitting}
          >
            {isCurrentlySuspended ? "Reactivate Account" : "Confirm Suspension"}
          </Button>
        </div>
      </div>
    </div>
  );
}
