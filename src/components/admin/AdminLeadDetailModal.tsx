import React, { useState } from "react";
import { AdminLead } from "../../types";
import { adminService } from "../../services/adminService";
import { X, User, Building, Mail, Phone, Globe, DollarSign, Tag, CheckCircle2, MessageSquare } from "lucide-react";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";

interface AdminLeadDetailModalProps {
  lead: AdminLead | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AdminLeadDetailModal({
  lead,
  isOpen,
  onClose,
  onSuccess,
}: AdminLeadDetailModalProps) {
  const [status, setStatus] = useState<AdminLead["status"]>(lead?.status || "new");
  const [notes, setNotes] = useState<string>(lead?.notes || "");
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !lead) return null;

  const handleSaveLead = async () => {
    setSubmitting(true);
    try {
      await adminService.updateLead(lead.id, { status, notes });
      onSuccess();
      onClose();
    } catch (e) {
      console.error("Failed to update lead:", e);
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
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 font-bold">
              {lead.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">{lead.name}</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-indigo-500/20 text-indigo-300">
                  Score: {lead.score}/100
                </span>
              </div>
              <p className="text-xs text-slate-400">{lead.company || "Independent Inquirer"}</p>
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
          <div className="grid grid-cols-2 gap-3 p-3.5 bg-white/[0.02] border border-white/10 rounded-xl">
            <div>
              <span className="text-slate-500 block text-[10px]">Email</span>
              <span className="font-mono text-indigo-300">{lead.email}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">Phone</span>
              <span className="text-slate-300">{lead.phone || "Not provided"}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">Domain / Property</span>
              <span className="text-slate-300">{lead.domain || "N/A"}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">Lead Source</span>
              <span className="text-slate-300">{lead.source}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">Estimated Budget</span>
              <span className="font-semibold text-emerald-400">{lead.estimatedBudget || "Standard Tier"}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">Inquiry Date</span>
              <span className="text-slate-400">{new Date(lead.createdAt).toLocaleDateString()}</span>
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">Lead Pipeline Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as AdminLead["status"])}
              className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl p-2.5 text-slate-200 text-xs focus:outline-hidden focus:border-teal-500/60"
            >
              <option value="new">New Lead</option>
              <option value="contacted">Contacted / Outreach</option>
              <option value="qualified">Qualified Opportunity</option>
              <option value="proposal_sent">Proposal Sent</option>
              <option value="converted">Converted (Paid Customer)</option>
              <option value="lost">Lost / Disqualified</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">Sales Notes & Next Actions</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl p-3 text-slate-200 text-xs focus:outline-hidden focus:border-teal-500/60"
              placeholder="Add discovery call notes, requirements, or next steps..."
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
            onClick={handleSaveLead}
            loading={submitting}
          >
            Save Lead Status
          </Button>
        </div>
      </div>
    </div>
  );
}
