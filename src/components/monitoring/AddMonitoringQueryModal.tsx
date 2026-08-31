import React, { useState, useEffect } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import {
  AiMonitoringPlatform,
  AiMonitoringQuery,
} from "../../types";
import {
  Bot,
  Sparkles,
  Compass,
  Globe,
  Plus,
  X,
  Tag,
  Clock,
  Layers,
  Building,
  AlertCircle,
} from "lucide-react";

interface AddMonitoringQueryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (queryData: Omit<AiMonitoringQuery, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  websiteBrandName?: string;
  websiteDomain?: string;
  editingQuery?: AiMonitoringQuery | null;
}

const ALL_PLATFORMS: { id: AiMonitoringPlatform; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "ChatGPT", label: "ChatGPT (OpenAI)", icon: Bot },
  { id: "Gemini", label: "Gemini (Google)", icon: Sparkles },
  { id: "Perplexity", label: "Perplexity AI", icon: Compass },
  { id: "Google AI search features", label: "Google AI Overviews / Search", icon: Globe },
];

export function AddMonitoringQueryModal({
  isOpen,
  onClose,
  onSave,
  websiteBrandName = "",
  websiteDomain = "",
  editingQuery = null,
}: AddMonitoringQueryModalProps) {
  const [query, setQuery] = useState("");
  const [targetBrandName, setTargetBrandName] = useState(websiteBrandName);
  const [targetDomain, setTargetDomain] = useState(websiteDomain);
  const [selectedPlatforms, setSelectedPlatforms] = useState<AiMonitoringPlatform[]>([
    "ChatGPT",
    "Gemini",
    "Perplexity",
    "Google AI search features",
  ]);
  const [frequency, setFrequency] = useState<"daily" | "weekly" | "monthly">("weekly");
  const [competitors, setCompetitors] = useState<string[]>([]);
  const [competitorInput, setCompetitorInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (editingQuery) {
        setQuery(editingQuery.query);
        setTargetBrandName(editingQuery.targetBrandName || websiteBrandName);
        setTargetDomain(editingQuery.targetDomain || websiteDomain);
        setSelectedPlatforms(editingQuery.platforms || ["ChatGPT", "Gemini", "Perplexity", "Google AI search features"]);
        setFrequency(editingQuery.frequency || "weekly");
        setCompetitors(editingQuery.competitorNames || []);
        setTags(editingQuery.tags || []);
      } else {
        setQuery("");
        setTargetBrandName(websiteBrandName);
        setTargetDomain(websiteDomain);
        setSelectedPlatforms(["ChatGPT", "Gemini", "Perplexity", "Google AI search features"]);
        setFrequency("weekly");
        setCompetitors([]);
        setTags([]);
      }
      setError(null);
    }
  }, [isOpen, editingQuery, websiteBrandName, websiteDomain]);

  const togglePlatform = (p: AiMonitoringPlatform) => {
    if (selectedPlatforms.includes(p)) {
      if (selectedPlatforms.length > 1) {
        setSelectedPlatforms(selectedPlatforms.filter((item) => item !== p));
      }
    } else {
      setSelectedPlatforms([...selectedPlatforms, p]);
    }
  };

  const handleAddCompetitor = () => {
    const trimmed = competitorInput.trim();
    if (trimmed && !competitors.includes(trimmed)) {
      setCompetitors([...competitors, trimmed]);
      setCompetitorInput("");
    }
  };

  const handleRemoveCompetitor = (comp: string) => {
    setCompetitors(competitors.filter((c) => c !== comp));
  };

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!query.trim()) {
      setError("Please enter a query to monitor.");
      return;
    }

    if (selectedPlatforms.length === 0) {
      setError("Please select at least one AI platform.");
      return;
    }

    setSaving(true);
    try {
      await onSave({
        websiteId: "", // parent fills
        userId: "", // parent fills
        query: query.trim(),
        platforms: selectedPlatforms,
        targetBrandName: targetBrandName.trim() || websiteBrandName,
        targetDomain: targetDomain.trim() || websiteDomain,
        competitorNames: competitors,
        frequency,
        status: "active",
        tags,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to save monitoring query.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingQuery ? "Edit Monitoring Query" : "Add Query to AI Monitoring"}
      description="Track conversational and generative AI search visibility across ChatGPT, Gemini, Perplexity, and Google AI."
      maxWidth="md"
      id="modal-add-monitoring-query"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Query Input */}
        <div>
          <label className="block text-slate-300 font-medium mb-1.5">
            Query Prompt <span className="text-rose-400">*</span>
          </label>
          <input
            id="input-monitoring-query-text"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. Best dental practice in Denver for implants"
            className="w-full bg-[#1e1e24] border border-white/10 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-xs font-medium"
            required
          />
        </div>

        {/* Target Brand and Domain */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-slate-300 font-medium mb-1.5 flex items-center gap-1">
              <Building className="w-3.5 h-3.5 text-slate-400" /> Target Brand Name
            </label>
            <input
              type="text"
              value={targetBrandName}
              onChange={(e) => setTargetBrandName(e.target.value)}
              placeholder="e.g. Apex Health"
              className="w-full bg-[#1e1e24] border border-white/10 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-xs"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1.5 flex items-center gap-1">
              <Globe className="w-3.5 h-3.5 text-slate-400" /> Target Domain
            </label>
            <input
              type="text"
              value={targetDomain}
              onChange={(e) => setTargetDomain(e.target.value)}
              placeholder="e.g. apexhealth.com"
              className="w-full bg-[#1e1e24] border border-white/10 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-xs"
            />
          </div>
        </div>

        {/* Target Platforms */}
        <div>
          <label className="block text-slate-300 font-medium mb-1.5">
            Monitored Platforms <span className="text-rose-400">*</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            {ALL_PLATFORMS.map((p) => {
              const Icon = p.icon;
              const isSelected = selectedPlatforms.includes(p.id);
              return (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => togglePlatform(p.id)}
                  className={`p-2 rounded-xl border flex items-center gap-2 text-left transition-all ${
                    isSelected
                      ? "bg-indigo-600/20 border-indigo-500/60 text-white font-medium"
                      : "bg-[#18181b] border-white/5 text-slate-400 hover:border-white/10"
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isSelected ? "text-indigo-400" : "text-slate-500"}`} />
                  <span className="text-[11px] truncate">{p.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Frequency */}
        <div>
          <label className="block text-slate-300 font-medium mb-1.5 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" /> Monitoring Frequency
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(["daily", "weekly", "monthly"] as const).map((f) => (
              <button
                type="button"
                key={f}
                onClick={() => setFrequency(f)}
                className={`py-1.5 px-3 rounded-xl border text-center font-medium capitalize text-xs transition-all ${
                  frequency === f
                    ? "bg-white/10 border-white/20 text-white"
                    : "bg-[#18181b] border-white/5 text-slate-400 hover:text-white"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Competitors to Track */}
        <div>
          <label className="block text-slate-300 font-medium mb-1.5 flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-slate-400" /> Tracked Competitors
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={competitorInput}
              onChange={(e) => setCompetitorInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddCompetitor();
                }
              }}
              placeholder="Add competitor to detect (e.g. Competitor Co)"
              className="flex-1 bg-[#1e1e24] border border-white/10 rounded-xl px-3 py-1.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-xs"
            />
            <Button type="button" variant="secondary" size="sm" onClick={handleAddCompetitor}>
              <Plus className="w-3.5 h-3.5 mr-1" /> Add
            </Button>
          </div>
          {competitors.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {competitors.map((comp) => (
                <span
                  key={comp}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px]"
                >
                  {comp}
                  <button
                    type="button"
                    onClick={() => handleRemoveCompetitor(comp)}
                    className="hover:text-amber-100"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Tags */}
        <div>
          <label className="block text-slate-300 font-medium mb-1.5 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-slate-400" /> Query Tags / Category
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
              placeholder="e.g. commercial, local-denver, high-intent"
              className="flex-1 bg-[#1e1e24] border border-white/10 rounded-xl px-3 py-1.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-xs"
            />
            <Button type="button" variant="secondary" size="sm" onClick={handleAddTag}>
              <Plus className="w-3.5 h-3.5 mr-1" /> Tag
            </Button>
          </div>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-[11px]"
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-indigo-100"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
          <Button type="button" variant="ghost" size="sm" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" loading={saving}>
            {editingQuery ? "Update Query" : "Save Monitoring Query"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
