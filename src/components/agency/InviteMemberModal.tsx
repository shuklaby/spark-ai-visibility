import React, { useState } from "react";
import { AgencyRole, AgencyMember } from "../../types";
import { useAgency } from "../../context/AgencyContext";
import { X, UserPlus, Mail, Shield, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { Button } from "../ui/Button";

interface InviteMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function InviteMemberModal({ isOpen, onClose }: InviteMemberModalProps) {
  const { inviteMember, clients } = useAgency();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AgencyRole>("Editor");
  const [assignedClientIds, setAssignedClientIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError("Please provide both name and email address.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await inviteMember({
        name: name.trim(),
        email: email.trim(),
        role,
        status: "active",
        avatarUrl: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80`,
        assignedClientIds,
        creditsUsed: 0,
      });
      setName("");
      setEmail("");
      setRole("Editor");
      setAssignedClientIds([]);
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to invite team member");
    } finally {
      setLoading(false);
    }
  };

  const roleDescriptions: Record<AgencyRole, { title: string; desc: string; badgeColor: string }> = {
    Owner: {
      title: "Agency Owner",
      desc: "Unrestricted control over billing, agency settings, all client workspaces, and team hierarchy.",
      badgeColor: "bg-purple-500/10 text-purple-400 border-purple-500/30",
    },
    Admin: {
      title: "Agency Administrator",
      desc: "Full management of clients, projects, team invites, white-label configs, and audits.",
      badgeColor: "bg-indigo-500/10 text-indigo-400 border-indigo-500/30",
    },
    Editor: {
      title: "Optimization Editor",
      desc: "Can add clients, edit projects, run live audits, optimize content, and generate reports.",
      badgeColor: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    },
    Viewer: {
      title: "Read-Only Viewer / Client Stakeholder",
      desc: "Can inspect client dashboards, audit scores, keyword ranks, and download reports without edit privileges.",
      badgeColor: "bg-slate-500/10 text-slate-400 border-slate-500/30",
    },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs overflow-y-auto">
      <div className="bg-[#121215] border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">Add Team Member</h2>
              <p className="text-xs text-slate-400">
                Grant role-based access for collaborators or client account managers
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 text-xs bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl">
              {error}
            </div>
          )}

          {/* Member Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Full Name <span className="text-rose-400">*</span>
            </label>
            <input
              id="member-name-input"
              type="text"
              placeholder="e.g. Rachel Adams"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-purple-500 transition-colors"
              required
            />
          </div>

          {/* Member Email */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Email Address <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="member-email-input"
                type="email"
                placeholder="rachel@agency.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-purple-500 transition-colors"
                required
              />
            </div>
          </div>

          {/* Role Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              Select Role & Access Level
            </label>
            <div className="space-y-2">
              {(["Owner", "Admin", "Editor", "Viewer"] as AgencyRole[]).map((r) => {
                const info = roleDescriptions[r];
                const isSelected = role === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`w-full flex items-start gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? "bg-purple-500/10 border-purple-500/50 text-white"
                        : "bg-[#161618] border-white/5 text-slate-400 hover:border-white/20"
                    }`}
                  >
                    <div className="mt-0.5">
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          isSelected ? "border-purple-400 bg-purple-500" : "border-slate-600"
                        }`}
                      >
                        {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-bold text-white">{info.title}</span>
                        <span
                          className={`text-[9px] font-semibold px-2 py-0.5 rounded-full border ${info.badgeColor}`}
                        >
                          {r}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-snug">{info.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer Controls */}
          <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
            <Button
              id="cancel-member-btn"
              type="button"
              variant="secondary"
              size="sm"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              id="submit-member-btn"
              type="submit"
              variant="primary"
              size="sm"
              disabled={loading}
              icon={loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : undefined}
            >
              {loading ? "Adding..." : "Add Member"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
