import React, { useState } from "react";
import { AdminSystemError } from "../../types";
import { adminService } from "../../services/adminService";
import { X, AlertTriangle, CheckCircle2, Copy, Check, Server, Terminal, ShieldAlert } from "lucide-react";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";

interface AdminErrorDetailModalProps {
  errorItem: AdminSystemError | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AdminErrorDetailModal({
  errorItem,
  isOpen,
  onClose,
  onSuccess,
}: AdminErrorDetailModalProps) {
  const [status, setStatus] = useState<AdminSystemError["status"]>(errorItem?.status || "open");
  const [notes, setNotes] = useState<string>(errorItem?.resolutionNotes || "");
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !errorItem) return null;

  const handleCopyTrace = () => {
    if (errorItem.stackTrace) {
      navigator.clipboard.writeText(errorItem.stackTrace);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSaveStatus = async () => {
    setSubmitting(true);
    try {
      await adminService.updateSystemError(errorItem.id, {
        status,
        resolutionNotes: notes,
        resolvedAt: status === "resolved" ? new Date().toISOString() : undefined,
        resolvedBy: status === "resolved" ? "admin@spark.ai" : undefined,
      });
      onSuccess();
      onClose();
    } catch (e) {
      console.error("Failed to update error status:", e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-xl bg-[#121214] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-[#161618]">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              errorItem.severity === "critical"
                ? "bg-rose-500/20 text-rose-400"
                : errorItem.severity === "high"
                ? "bg-amber-500/20 text-amber-400"
                : "bg-blue-500/20 text-blue-400"
            }`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">{errorItem.service}</h3>
                <Badge variant={errorItem.severity === "critical" ? "danger" : "warning"}>
                  {errorItem.severity.toUpperCase()}
                </Badge>
              </div>
              <p className="text-xs text-slate-400 font-mono">{errorItem.id}</p>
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
        <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider mb-1">
              Error Message
            </span>
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-300 font-medium leading-relaxed">
              {errorItem.message}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 p-3.5 bg-white/[0.02] border border-white/10 rounded-xl">
            <div>
              <span className="text-slate-500 block text-[10px]">Occurrences</span>
              <span className="font-bold text-white">{errorItem.occurrences || 1} times</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">Endpoint / Module</span>
              <span className="font-mono text-indigo-300">{errorItem.endpoint || "/api/default"}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">Affected User</span>
              <span className="text-slate-300">{errorItem.userEmail || "System-wide"}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">Affected Domain</span>
              <span className="text-slate-300">{errorItem.websiteDomain || "N/A"}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">First Reported</span>
              <span className="text-slate-400">{new Date(errorItem.createdAt).toLocaleString()}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">Last Updated</span>
              <span className="text-slate-400">{new Date(errorItem.updatedAt).toLocaleString()}</span>
            </div>
          </div>

          {errorItem.stackTrace && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider flex items-center gap-1.5">
                  <Terminal className="w-3 h-3 text-indigo-400" /> Stack Trace / Diagnostics
                </span>
                <button
                  type="button"
                  onClick={handleCopyTrace}
                  className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1 text-[10px] font-semibold cursor-pointer"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? "Copied" : "Copy Trace"}</span>
                </button>
              </div>
              <pre className="p-3 bg-black/60 border border-white/10 rounded-xl font-mono text-[11px] text-slate-300 overflow-x-auto whitespace-pre-wrap">
                {errorItem.stackTrace}
              </pre>
            </div>
          )}

          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">Resolution Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as AdminSystemError["status"])}
              className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl p-2.5 text-slate-200 text-xs focus:outline-hidden focus:border-indigo-500/60"
            >
              <option value="open">Open (Unresolved)</option>
              <option value="investigating">Investigating / Under Review</option>
              <option value="resolved">Resolved / Fixed</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">Resolution Notes & Fix Details</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl p-3 text-slate-200 text-xs focus:outline-hidden focus:border-indigo-500/60"
              placeholder="Detail root cause or hotfix applied..."
            />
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
            onClick={handleSaveStatus}
            loading={submitting}
          >
            Update Error Record
          </Button>
        </div>
      </div>
    </div>
  );
}
