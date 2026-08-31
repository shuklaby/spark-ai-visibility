import React, { useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Badge } from "../ui/Badge";
import { AeoQuestion, AeoCategory, AeoPriority } from "../../types";
import { Sparkles, Bot, Save, X } from "lucide-react";

interface AeoEditQuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  question: AeoQuestion | null;
  domain: string;
  url: string;
  onSave: (updated: AeoQuestion) => void;
  onGenerateAnswer?: (q: AeoQuestion) => Promise<string>;
}

export function AeoEditQuestionModal({
  isOpen,
  onClose,
  question,
  domain,
  url,
  onSave,
  onGenerateAnswer,
}: AeoEditQuestionModalProps) {
  if (!question) return null;

  const [formData, setFormData] = useState<AeoQuestion>({ ...question });
  const [generating, setGenerating] = useState(false);

  const handleAiRefine = async () => {
    if (!formData.question.trim()) return;
    setGenerating(true);
    try {
      if (onGenerateAnswer) {
        const answer = await onGenerateAnswer(formData);
        setFormData((prev) => ({ ...prev, suggestedAnswer: answer }));
      } else {
        const res = await fetch("/api/ai/aeo/generate-answer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: formData.question,
            category: formData.category,
            domain,
            url,
          }),
        });
        const data = await res.json();
        if (data.answer) {
          setFormData((prev) => ({ ...prev, suggestedAnswer: data.answer }));
        }
      }
    } catch (e) {
      console.error("AI refine error:", e);
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      updatedAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit AEO Question & Answer Strategy"
      description={`Refine interrogative query and direct citation-optimized answer for ${domain}`}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 pt-2">
        {/* Category & Priority */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Search Intent Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value as AeoCategory })}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700/80 rounded-lg text-xs sm:text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="Informational">Informational (Definitions & How-to)</option>
              <option value="Commercial">Commercial (Solutions & Features)</option>
              <option value="Local">Local (Service Areas & Geographic)</option>
              <option value="Comparison">Comparison (vs Alternatives)</option>
              <option value="Transactional">Transactional (Pricing & Purchase)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Optimization Priority
            </label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value as AeoPriority })}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700/80 rounded-lg text-xs sm:text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="High">High (Immediate Citation Target)</option>
              <option value="Medium">Medium (Secondary Opportunity)</option>
              <option value="Low">Low (Long-tail)</option>
            </select>
          </div>
        </div>

        {/* Question */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Interrogative Question Phrasing
          </label>
          <Input
            value={formData.question}
            onChange={(e) => setFormData({ ...formData, question: e.target.value })}
            placeholder="e.g. What is the pricing structure for Spark AI?"
            required
          />
        </div>

        {/* Intent Description & Recommended Page */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Search Intent Label
            </label>
            <Input
              value={formData.intent}
              onChange={(e) => setFormData({ ...formData, intent: e.target.value })}
              placeholder="e.g. Commercial - Vendor Evaluation"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Recommended Placement URL / Page
            </label>
            <Input
              value={formData.recommendedPage}
              onChange={(e) => setFormData({ ...formData, recommendedPage: e.target.value })}
              placeholder="e.g. Homepage or /pricing or /faq"
            />
          </div>
        </div>

        {/* Suggested Answer Block */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-semibold text-slate-300">
              Suggested Direct Answer (Inverted Pyramid for LLM Citation)
            </label>
            <button
              type="button"
              onClick={handleAiRefine}
              disabled={generating}
              className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 font-medium cursor-pointer transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{generating ? "Refining with Gemini..." : "AI Generate Answer"}</span>
            </button>
          </div>
          <textarea
            value={formData.suggestedAnswer}
            onChange={(e) => setFormData({ ...formData, suggestedAnswer: e.target.value })}
            rows={4}
            className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700/80 rounded-lg text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 leading-relaxed font-sans"
            placeholder="Direct, factual 45-60 word answer drafted for direct citation by Perplexity AI, ChatGPT Search, and Gemini."
            required
          />
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
            <span>Word count: {formData.suggestedAnswer ? formData.suggestedAnswer.trim().split(/\s+/).length : 0} words (Target: 40-65 words)</span>
            <span className="text-indigo-400 font-medium">Inverted-pyramid style</span>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" icon={<Save className="w-4 h-4" />}>
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}
