import React, { useState, useEffect } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import {
  AiMonitoringPlatform,
  AiMonitoringObservation,
  AiMonitoringQuery,
} from "../../types";
import {
  Bot,
  Sparkles,
  Compass,
  Globe,
  Plus,
  X,
  Calendar,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Hash,
  Link,
  Tag,
} from "lucide-react";

interface AddObservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (observation: Omit<AiMonitoringObservation, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  existingQueries: AiMonitoringQuery[];
  prefilledQuery?: string;
  defaultBrandName?: string;
  defaultDomain?: string;
}

const PLATFORMS: { id: AiMonitoringPlatform; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "ChatGPT", label: "ChatGPT (OpenAI)", icon: Bot },
  { id: "Gemini", label: "Gemini (Google)", icon: Sparkles },
  { id: "Perplexity", label: "Perplexity AI", icon: Compass },
  { id: "Google AI search features", label: "Google AI Overviews / Search", icon: Globe },
];

export function AddObservationModal({
  isOpen,
  onClose,
  onSave,
  existingQueries,
  prefilledQuery = "",
  defaultBrandName = "",
  defaultDomain = "",
}: AddObservationModalProps) {
  const [query, setQuery] = useState(prefilledQuery);
  const [selectedQueryId, setSelectedQueryId] = useState<string>("");
  const [platform, setPlatform] = useState<AiMonitoringPlatform>("ChatGPT");
  const [date, setDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [observedResult, setObservedResult] = useState<string>("");
  const [brandMentioned, setBrandMentioned] = useState<boolean>(true);
  const [citationDetected, setCitationDetected] = useState<boolean>(false);
  const [hasPosition, setHasPosition] = useState<boolean>(false);
  const [position, setPosition] = useState<number | string>(1);
  const [competitors, setCompetitors] = useState<string[]>([]);
  const [competitorInput, setCompetitorInput] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [citationUrlInput, setCitationUrlInput] = useState<string>("");
  const [citationUrls, setCitationUrls] = useState<string[]>([]);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (prefilledQuery) {
        setQuery(prefilledQuery);
        const match = existingQueries.find(q => q.query.toLowerCase() === prefilledQuery.toLowerCase());
        if (match) {
          setSelectedQueryId(match.id);
          if (match.competitorNames?.length) {
            setCompetitors(match.competitorNames);
          }
        }
      }
      setDate(new Date().toISOString().split("T")[0]);
    }
  }, [isOpen, prefilledQuery, existingQueries]);

  const handleQuerySelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const qId = e.target.value;
    setSelectedQueryId(qId);
    if (qId === "custom") {
      setQuery("");
    } else {
      const found = existingQueries.find((q) => q.id === qId);
      if (found) {
        setQuery(found.query);
        if (found.competitorNames?.length) {
          setCompetitors(found.competitorNames);
        }
      }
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

  const handleAddCitationUrl = () => {
    const trimmed = citationUrlInput.trim();
    if (trimmed && !citationUrls.includes(trimmed)) {
      setCitationUrls([...citationUrls, trimmed]);
      setCitationUrlInput("");
      setCitationDetected(true);
    }
  };

  const handleRemoveCitationUrl = (url: string) => {
    setCitationUrls(citationUrls.filter((u) => u !== url));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!query.trim()) {
      setError("Please enter or select a search query.");
      return;
    }

    if (!observedResult.trim()) {
      setError("Please enter the observed AI result or summary.");
      return;
    }

    setSaving(true);
    try {
      await onSave({
        queryId: selectedQueryId || undefined,
        websiteId: "", // injected by parent
        userId: "", // injected by parent
        query: query.trim(),
        platform,
        date,
        observedResult: observedResult.trim(),
        brandMentioned,
        citationDetected,
        position: hasPosition && position ? Number(position) : null,
        competitorsMentioned: competitors,
        notes: notes.trim(),
        sourceType: "manual_audit",
        citationUrls: citationUrls,
      });

      // Reset form
      setObservedResult("");
      setNotes("");
      setCitationUrls([]);
      onClose();
    } catch (err: any) {
      console.error("Save observation error:", err);
      setError(err.message || "Failed to save observation");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Log AI Visibility Observation"
      description="Record an observed query response from a major conversational or search AI platform."
      maxWidth="lg"
      id="modal-add-observation"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Query selection or text input */}
        <div>
          <label className="block text-slate-300 font-medium mb-1.5">
            Monitoring Query <span className="text-rose-400">*</span>
          </label>
          {existingQueries.length > 0 ? (
            <div className="space-y-2">
              <select
                id="select-existing-query"
                value={selectedQueryId}
                onChange={handleQuerySelectChange}
                className="w-full bg-[#1e1e24] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 text-xs"
              >
                <option value="">-- Choose from saved monitoring queries or enter custom --</option>
                {existingQueries.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.query}
                  </option>
                ))}
                <option value="custom">✏️ Enter custom query...</option>
              </select>
              {(!selectedQueryId || selectedQueryId === "custom") && (
                <input
                  id="input-custom-query"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. Best corporate cybersecurity firm in Austin"
                  className="w-full bg-[#1e1e24] border border-white/10 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-xs"
                />
              )}
            </div>
          ) : (
            <input
              id="input-direct-query"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Best corporate cybersecurity firm in Austin"
              className="w-full bg-[#1e1e24] border border-white/10 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-xs"
              required
            />
          )}
        </div>

        {/* Platform Selector */}
        <div>
          <label className="block text-slate-300 font-medium mb-1.5">
            Platform <span className="text-rose-400">*</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {PLATFORMS.map((p) => {
              const Icon = p.icon;
              const isSelected = platform === p.id;
              return (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => setPlatform(p.id)}
                  className={`p-2.5 rounded-xl border text-left flex flex-col gap-1 transition-all ${
                    isSelected
                      ? "bg-indigo-600/20 border-indigo-500 text-white font-semibold"
                      : "bg-[#18181b] border-white/5 text-slate-400 hover:text-slate-200 hover:border-white/10"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isSelected ? "text-indigo-400" : "text-slate-400"}`} />
                  <span className="text-[11px] leading-tight line-clamp-1">{p.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Date and Position */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-slate-300 font-medium mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" /> Observation Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-[#1e1e24] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 text-xs"
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-slate-300 font-medium flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5 text-slate-400" /> Ranking Position
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer text-[11px] text-slate-400">
                <input
                  type="checkbox"
                  checked={hasPosition}
                  onChange={(e) => setHasPosition(e.target.checked)}
                  className="rounded bg-black/40 border-white/10 text-indigo-500 focus:ring-0"
                />
                Position Available
              </label>
            </div>
            {hasPosition ? (
              <input
                type="number"
                min="1"
                max="50"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="e.g. 1 (Top recommendation)"
                className="w-full bg-[#1e1e24] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 text-xs"
              />
            ) : (
              <div className="w-full bg-white/5 border border-white/5 rounded-xl px-3 py-2 text-slate-500 text-xs italic">
                N/A (Unranked or not list-based)
              </div>
            )}
          </div>
        </div>

        {/* Brand Mentioned & Citation Detected Toggles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-white/5 rounded-xl border border-white/5">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-semibold text-white text-xs block">Brand Mentioned</span>
              <span className="text-[10px] text-slate-400">Was your brand name referenced?</span>
            </div>
            <button
              type="button"
              onClick={() => setBrandMentioned(!brandMentioned)}
              className={`px-3 py-1.5 rounded-lg font-semibold text-xs border transition-all ${
                brandMentioned
                  ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                  : "bg-slate-800 border-white/10 text-slate-400"
              }`}
            >
              {brandMentioned ? "Yes (Mentioned)" : "No (Omitted)"}
            </button>
          </div>

          <div className="flex items-center justify-between sm:border-l sm:border-white/10 sm:pl-3">
            <div>
              <span className="font-semibold text-white text-xs block">Citation Detected</span>
              <span className="text-[10px] text-slate-400">Did the AI cite or link your website?</span>
            </div>
            <button
              type="button"
              onClick={() => setCitationDetected(!citationDetected)}
              className={`px-3 py-1.5 rounded-lg font-semibold text-xs border transition-all ${
                citationDetected
                  ? "bg-cyan-500/20 border-cyan-500/40 text-cyan-300"
                  : "bg-slate-800 border-white/10 text-slate-400"
              }`}
            >
              {citationDetected ? "Yes (Cited)" : "No (No Link)"}
            </button>
          </div>
        </div>

        {/* Observed Result Text */}
        <div>
          <label className="block text-slate-300 font-medium mb-1.5">
            Observed AI Result / Response Snippet <span className="text-rose-400">*</span>
          </label>
          <textarea
            rows={4}
            value={observedResult}
            onChange={(e) => setObservedResult(e.target.value)}
            placeholder="Paste the raw AI output, response paragraph, or summary of how the model answered this prompt..."
            className="w-full bg-[#1e1e24] border border-white/10 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-xs font-mono resize-y"
            required
          />
        </div>

        {/* Competitors Mentioned */}
        <div>
          <label className="block text-slate-300 font-medium mb-1.5 flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-slate-400" /> Competitors Mentioned in Result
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
              placeholder="e.g. Acme Corp (Press Enter)"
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

        {/* Citation URLs (Optional) */}
        <div>
          <label className="block text-slate-300 font-medium mb-1.5 flex items-center gap-1.5">
            <Link className="w-3.5 h-3.5 text-slate-400" /> Source Citation URLs Detected (Optional)
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="url"
              value={citationUrlInput}
              onChange={(e) => setCitationUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddCitationUrl();
                }
              }}
              placeholder="https://yourbrand.com/solution or footnote link"
              className="flex-1 bg-[#1e1e24] border border-white/10 rounded-xl px-3 py-1.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-xs"
            />
            <Button type="button" variant="secondary" size="sm" onClick={handleAddCitationUrl}>
              <Plus className="w-3.5 h-3.5 mr-1" /> Add URL
            </Button>
          </div>
          {citationUrls.length > 0 && (
            <div className="space-y-1">
              {citationUrls.map((url) => (
                <div
                  key={url}
                  className="flex items-center justify-between px-2.5 py-1 rounded bg-white/5 border border-white/5 text-[11px] text-cyan-300"
                >
                  <span className="truncate max-w-[90%]">{url}</span>
                  <button type="button" onClick={() => handleRemoveCitationUrl(url)} className="text-slate-400 hover:text-white">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notes */}
        <div>
          <label className="block text-slate-300 font-medium mb-1.5">Notes & Context</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Model cited our pricing table, recommended competitor X for enterprise tier..."
            className="w-full bg-[#1e1e24] border border-white/10 rounded-xl p-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-xs"
          />
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
          <Button type="button" variant="ghost" size="sm" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" loading={saving}>
            Save Observation
          </Button>
        </div>
      </form>
    </Modal>
  );
}
