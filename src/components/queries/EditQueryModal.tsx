import React, { useState, useEffect } from "react";
import { AiQueryItem, QueryCategory } from "../../types";
import { Modal } from "../ui/Modal";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { 
  Sparkles, 
  HelpCircle, 
  ShoppingBag, 
  MapPin, 
  GitCompare, 
  CreditCard,
  Bot,
  Activity,
  Check,
  Save
} from "lucide-react";

interface EditQueryModalProps {
  isOpen: boolean;
  onClose: () => void;
  queryItem: AiQueryItem | null;
  onSave: (updatedQuery: AiQueryItem) => Promise<void>;
}

export function EditQueryModal({
  isOpen,
  onClose,
  queryItem,
  onSave,
}: EditQueryModalProps) {
  const [queryText, setQueryText] = useState("");
  const [category, setCategory] = useState<QueryCategory>("informational");
  const [intent, setIntent] = useState("");
  const [aiPromptStyle, setAiPromptStyle] = useState("");
  const [potentialAeoCitation, setPotentialAeoCitation] = useState("");
  const [estimatedDifficulty, setEstimatedDifficulty] = useState<"low" | "medium" | "high">("medium");
  const [isMonitored, setIsMonitored] = useState(false);
  const [monitoringFrequency, setMonitoringFrequency] = useState<"daily" | "weekly" | "monthly">("weekly");
  const [selectedEngines, setSelectedEngines] = useState<string[]>(["Google AI", "Perplexity", "ChatGPT"]);
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (queryItem) {
      setQueryText(queryItem.query || "");
      setCategory(queryItem.category || "informational");
      setIntent(queryItem.intent || "");
      setAiPromptStyle(queryItem.aiPromptStyle || "");
      setPotentialAeoCitation(queryItem.potentialAeoCitation || "");
      setEstimatedDifficulty(queryItem.estimatedDifficulty || "medium");
      setIsMonitored(Boolean(queryItem.isMonitored));
      setMonitoringFrequency(queryItem.monitoringFrequency || "weekly");
      setSelectedEngines(queryItem.monitoredEngines || ["Google AI", "Perplexity", "ChatGPT"]);
      setNotes(queryItem.notes || "");
    }
  }, [queryItem]);

  if (!queryItem) return null;

  const categories: { id: QueryCategory; label: string; icon: React.ReactNode; color: string }[] = [
    { id: "informational", label: "Informational", icon: <HelpCircle className="w-3.5 h-3.5" />, color: "text-blue-400" },
    { id: "commercial", label: "Commercial", icon: <ShoppingBag className="w-3.5 h-3.5" />, color: "text-purple-400" },
    { id: "local", label: "Local", icon: <MapPin className="w-3.5 h-3.5" />, color: "text-emerald-400" },
    { id: "comparison", label: "Comparison", icon: <GitCompare className="w-3.5 h-3.5" />, color: "text-amber-400" },
    { id: "transactional", label: "Transactional", icon: <CreditCard className="w-3.5 h-3.5" />, color: "text-rose-400" },
  ];

  const engines = ["Google AI", "Perplexity", "ChatGPT", "Claude", "Copilot"];

  const toggleEngine = (engine: string) => {
    setSelectedEngines((prev) =>
      prev.includes(engine) ? prev.filter((e) => e !== engine) : [...prev, engine]
    );
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryText.trim()) return;

    setIsSaving(true);
    try {
      const updated: AiQueryItem = {
        ...queryItem,
        query: queryText.trim(),
        category,
        intent: intent.trim(),
        aiPromptStyle: aiPromptStyle.trim(),
        potentialAeoCitation: potentialAeoCitation.trim(),
        estimatedDifficulty,
        isMonitored,
        monitoringFrequency: isMonitored ? monitoringFrequency : undefined,
        monitoredEngines: isMonitored ? (selectedEngines as any) : undefined,
        notes: notes.trim(),
        updatedAt: new Date().toISOString(),
      };
      await onSave(updated);
      onClose();
    } catch (err) {
      console.error("Failed to save query edits:", err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit AI Search Query" maxWidth="lg">
      <form onSubmit={handleFormSubmit} className="space-y-4 text-xs text-slate-300">
        {/* Query String */}
        <div>
          <label className="block text-xs font-semibold text-slate-200 mb-1">
            Query / Prompt String *
          </label>
          <Input
            id="edit-query-text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="e.g. Best emergency roofing contractor in Austin"
            required
          />
        </div>

        {/* Category Picker */}
        <div>
          <label className="block text-xs font-semibold text-slate-200 mb-1.5">
            Query Category
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                id={`cat-select-${cat.id}`}
                onClick={() => setCategory(cat.id)}
                className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border text-xs font-medium transition-all ${
                  category === cat.id
                    ? "bg-indigo-600/20 border-indigo-500 text-white shadow-sm ring-1 ring-indigo-500/30"
                    : "bg-white/[0.03] border-white/10 text-slate-400 hover:border-white/20 hover:text-slate-200"
                }`}
              >
                <span className={cat.color}>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Search Intent */}
        <div>
          <label className="block text-xs font-semibold text-slate-200 mb-1">
            User Search & AI Intent
          </label>
          <Input
            id="edit-intent"
            value={intent}
            onChange={(e) => setIntent(e.target.value)}
            placeholder="e.g. Find licensed local specialists with rapid 24/7 dispatch"
          />
        </div>

        {/* Prompt Style & Potential Citation */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1">
              AI Prompt Style
            </label>
            <Input
              id="edit-prompt-style"
              value={aiPromptStyle}
              onChange={(e) => setAiPromptStyle(e.target.value)}
              placeholder="e.g. Geo-Targeted High-Intent Inquiry"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1">
              Estimated Difficulty
            </label>
            <select
              id="edit-difficulty"
              value={estimatedDifficulty}
              onChange={(e) => setEstimatedDifficulty(e.target.value as any)}
              className="w-full rounded-xl bg-[#161618] border border-white/10 text-slate-100 text-xs px-3 py-2.5 focus:outline-none focus:border-indigo-500"
            >
              <option value="low">Low (Fast ranking & quick citation)</option>
              <option value="medium">Medium (Moderate competition)</option>
              <option value="high">High (High brand competition)</option>
            </select>
          </div>
        </div>

        {/* AEO Citation Advice */}
        <div>
          <label className="block text-xs font-semibold text-slate-200 mb-1">
            AEO / GEO Citation Recommendation
          </label>
          <textarea
            id="edit-aeo-citation"
            rows={2}
            value={potentialAeoCitation}
            onChange={(e) => setPotentialAeoCitation(e.target.value)}
            placeholder="e.g. Provide upfront pricing table and LocalBusiness schema..."
            className="w-full rounded-xl bg-[#161618] border border-white/10 text-slate-100 text-xs p-2.5 focus:outline-none focus:border-indigo-500 resize-none"
          />
        </div>

        {/* Monitoring Controls */}
        <div className="p-3 rounded-xl bg-slate-900/60 border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              <div>
                <span className="font-semibold text-slate-200">AI Engine Visibility Monitoring</span>
                <p className="text-[11px] text-slate-400">Track how often conversational AI models cite your website for this query</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                id="toggle-monitoring-modal"
                checked={isMonitored}
                onChange={(e) => setIsMonitored(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
            </label>
          </div>

          {isMonitored && (
            <div className="pt-2 border-t border-white/10 space-y-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-slate-400 mr-2">Target Engines:</span>
                {engines.map((eng) => {
                  const isChecked = selectedEngines.includes(eng);
                  return (
                    <button
                      key={eng}
                      type="button"
                      onClick={() => toggleEngine(eng)}
                      className={`px-2 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                        isChecked
                          ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                          : "bg-white/5 border-white/10 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {eng}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400">Frequency:</span>
                {(["daily", "weekly", "monthly"] as const).map((freq) => (
                  <button
                    key={freq}
                    type="button"
                    onClick={() => setMonitoringFrequency(freq)}
                    className={`px-2 py-0.5 rounded text-[11px] capitalize border transition-all ${
                      monitoringFrequency === freq
                        ? "bg-indigo-600/30 border-indigo-500 text-white"
                        : "bg-white/5 border-white/10 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {freq}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Notes */}
        <div>
          <label className="block text-xs font-semibold text-slate-200 mb-1">
            Internal Strategy Notes
          </label>
          <Input
            id="edit-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Target for Q3 content cluster / Blog comparison post"
          />
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={isSaving} icon={<Save className="w-3.5 h-3.5" />}>
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}
