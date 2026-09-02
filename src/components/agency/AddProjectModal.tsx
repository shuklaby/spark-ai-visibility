import React, { useState, useEffect } from "react";
import { AgencyProject } from "../../types";
import { useAgency } from "../../context/AgencyContext";
import { X, FolderKanban, Globe, Tag, Calendar, Users, Loader2 } from "lucide-react";
import { Button } from "../ui/Button";

interface AddProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectToEdit?: AgencyProject | null;
  defaultClientId?: string;
}

export function AddProjectModal({ isOpen, onClose, projectToEdit, defaultClientId }: AddProjectModalProps) {
  const { clients, members, addProject, updateProject } = useAgency();

  const [name, setName] = useState(projectToEdit?.name || "");
  const [clientId, setClientId] = useState(projectToEdit?.clientId || defaultClientId || clients[0]?.id || "");
  const [description, setDescription] = useState(projectToEdit?.description || "");
  const [websiteUrl, setWebsiteUrl] = useState(projectToEdit?.websiteUrl || "");
  const [status, setStatus] = useState<AgencyProject["status"]>(projectToEdit?.status || "active");
  const [priority, setPriority] = useState<AgencyProject["priority"]>(projectToEdit?.priority || "High");
  const [targetKeywordsInput, setTargetKeywordsInput] = useState(
    projectToEdit?.targetKeywords ? projectToEdit.targetKeywords.join(", ") : ""
  );
  const [assignedMembers, setAssignedMembers] = useState<string[]>(projectToEdit?.assignedMemberIds || []);
  const [dueDate, setDueDate] = useState(projectToEdit?.dueDate || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (projectToEdit) {
      setName(projectToEdit.name);
      setClientId(projectToEdit.clientId);
      setDescription(projectToEdit.description || "");
      setWebsiteUrl(projectToEdit.websiteUrl || "");
      setStatus(projectToEdit.status);
      setPriority(projectToEdit.priority || "High");
      setTargetKeywordsInput(projectToEdit.targetKeywords ? projectToEdit.targetKeywords.join(", ") : "");
      setAssignedMembers(projectToEdit.assignedMemberIds || []);
      setDueDate(projectToEdit.dueDate || "");
    } else {
      setName("");
      setClientId(defaultClientId || clients[0]?.id || "");
      setDescription("");
      const cl = clients.find((c) => c.id === (defaultClientId || clients[0]?.id));
      setWebsiteUrl(cl?.website || "");
      setStatus("active");
      setPriority("High");
      setTargetKeywordsInput("");
      setAssignedMembers([]);
      setDueDate("");
    }
    setError("");
  }, [projectToEdit, defaultClientId, clients, isOpen]);

  // If client changes in dropdown, auto-fill website URL if empty
  const handleClientChange = (cId: string) => {
    setClientId(cId);
    const selected = clients.find((c) => c.id === cId);
    if (selected?.website && !websiteUrl) {
      setWebsiteUrl(selected.website);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !clientId) {
      setError("Please provide a project name and select a client.");
      return;
    }

    setLoading(true);
    setError("");

    const targetKeywords = targetKeywordsInput
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);

    const clientObj = clients.find((c) => c.id === clientId);

    try {
      if (projectToEdit) {
        await updateProject(projectToEdit.id, {
          name: name.trim(),
          clientId,
          clientName: clientObj?.companyName || "Client",
          description: description.trim(),
          websiteUrl: websiteUrl.trim(),
          status,
          priority,
          targetKeywords,
          assignedMemberIds: assignedMembers,
          dueDate,
        });
      } else {
        await addProject({
          name: name.trim(),
          clientId,
          clientName: clientObj?.companyName || "Client",
          description: description.trim(),
          websiteUrl: websiteUrl.trim(),
          status,
          priority,
          targetKeywords,
          assignedMemberIds: assignedMembers,
          tasksTotal: 10,
          tasksCompleted: 0,
          dueDate,
        });
      }
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to save project");
    } finally {
      setLoading(false);
    }
  };

  const toggleMember = (memberId: string) => {
    setAssignedMembers((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs overflow-y-auto">
      <div className="bg-[#121215] border border-white/10 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <FolderKanban className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                {projectToEdit ? "Edit Client Project" : "Create Client Campaign / Project"}
              </h2>
              <p className="text-xs text-slate-400">
                Organize deliverables, search optimization targets, and AI visibility work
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

          {/* Project Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Project Name <span className="text-rose-400">*</span>
            </label>
            <input
              id="project-name-input"
              type="text"
              placeholder="e.g. Q4 Generative Search Authority Campaign"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-cyan-500 transition-colors"
              required
            />
          </div>

          {/* Client Selection & Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Assign to Client <span className="text-rose-400">*</span>
              </label>
              <select
                id="project-client-select"
                value={clientId}
                onChange={(e) => handleClientChange(e.target.value)}
                className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-hidden focus:border-cyan-500 transition-colors"
                required
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.companyName} ({c.name})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Priority Level
              </label>
              <select
                id="project-priority-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-hidden focus:border-cyan-500 transition-colors"
              >
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>
            </div>
          </div>

          {/* Website URL & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Target Website Domain
              </label>
              <div className="relative">
                <Globe className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="project-website-input"
                  type="text"
                  placeholder="https://clientdomain.com"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-cyan-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Campaign Status
              </label>
              <select
                id="project-status-select"
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-hidden focus:border-cyan-500 transition-colors"
              >
                <option value="active">Active Execution</option>
                <option value="in_progress">In Progress</option>
                <option value="review">Client Review</option>
                <option value="completed">Completed</option>
                <option value="on_hold">On Hold</option>
              </select>
            </div>
          </div>

          {/* Target Keywords / AI Prompts */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Target AI Search Queries / Keywords (Comma separated)
            </label>
            <input
              id="project-keywords-input"
              type="text"
              placeholder="e.g. best dental implants in austin, invisalign cost 2026, top cloud security tool"
              value={targetKeywordsInput}
              onChange={(e) => setTargetKeywordsInput(e.target.value)}
              className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-cyan-500 transition-colors"
            />
          </div>

          {/* Description & Target Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Target Due Date
              </label>
              <input
                id="project-due-input"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-hidden focus:border-cyan-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Scope / Objective
              </label>
              <input
                id="project-scope-input"
                type="text"
                placeholder="Brief objective summary..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-cyan-500 transition-colors"
              />
            </div>
          </div>

          {/* Assign Team Members */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Assign Team Members
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {members.map((member) => {
                const isSelected = assignedMembers.includes(member.id);
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => toggleMember(member.id)}
                    className={`flex items-center gap-2 p-2 rounded-xl text-left border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-cyan-500/10 border-cyan-500/40 text-white"
                        : "bg-[#161618] border-white/5 text-slate-400 hover:border-white/20"
                    }`}
                  >
                    <div className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center text-[9px] font-bold text-slate-300 shrink-0">
                      {member.name.charAt(0)}
                    </div>
                    <p className="text-[11px] font-medium text-white truncate">{member.name}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer Controls */}
          <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
            <Button
              id="cancel-project-btn"
              type="button"
              variant="secondary"
              size="sm"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              id="save-project-submit-btn"
              type="submit"
              variant="primary"
              size="sm"
              disabled={loading}
              icon={loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : undefined}
            >
              {loading ? "Saving..." : projectToEdit ? "Save Changes" : "Launch Project"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
