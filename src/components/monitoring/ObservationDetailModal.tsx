import React from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { AiMonitoringObservation } from "../../types";
import {
  Bot,
  Sparkles,
  Compass,
  Globe,
  Calendar,
  Hash,
  CheckCircle2,
  XCircle,
  Link,
  Tag,
  FileText,
  Trash2,
} from "lucide-react";

interface ObservationDetailModalProps {
  observation: AiMonitoringObservation | null;
  isOpen: boolean;
  onClose: () => void;
  onDelete?: (id: string) => Promise<void>;
}

const PLATFORM_ICONS = {
  ChatGPT: Bot,
  Gemini: Sparkles,
  Perplexity: Compass,
  "Google AI search features": Globe,
};

export function ObservationDetailModal({
  observation,
  isOpen,
  onClose,
  onDelete,
}: ObservationDetailModalProps) {
  if (!observation) return null;

  const Icon = PLATFORM_ICONS[observation.platform] || Bot;

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this observation log?")) {
      if (onDelete) {
        await onDelete(observation.id);
        onClose();
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Observation Audit Detail"
      description={`Logged query inspection on ${observation.platform}`}
      maxWidth="lg"
      id="modal-observation-detail"
    >
      <div className="space-y-5 text-xs">
        {/* Header summary bar */}
        <div className="p-3.5 bg-white/5 rounded-2xl border border-white/5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-white text-sm block">{observation.platform}</span>
              <span className="text-slate-400 text-[11px] flex items-center gap-1">
                <Calendar className="w-3 h-3" /> {observation.date} • Source: {observation.sourceType || "Manual Audit"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant={observation.brandMentioned ? "success" : "neutral"} size="md">
              {observation.brandMentioned ? (
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Brand Mentioned
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <XCircle className="w-3 h-3" /> Not Mentioned
                </span>
              )}
            </Badge>

            <Badge variant={observation.citationDetected ? "cyan" : "neutral"} size="md">
              {observation.citationDetected ? (
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Citation Detected
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <XCircle className="w-3 h-3" /> No Citation
                </span>
              )}
            </Badge>

            {observation.position !== null && (
              <Badge variant="primary" size="md">
                <Hash className="w-3 h-3 mr-0.5" /> Position #{observation.position}
              </Badge>
            )}
          </div>
        </div>

        {/* Query Prompt */}
        <div>
          <span className="text-slate-400 font-medium block mb-1">Target Query</span>
          <div className="p-3 bg-[#1e1e24] border border-white/10 rounded-xl text-white font-medium text-sm">
            "{observation.query}"
          </div>
        </div>

        {/* Observed Result */}
        <div>
          <span className="text-slate-400 font-medium block mb-1">Observed AI Result / Output</span>
          <div className="p-3.5 bg-[#121214] border border-white/10 rounded-xl text-slate-200 font-mono text-[11px] whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto">
            {observation.observedResult}
          </div>
        </div>

        {/* Competitors Mentioned */}
        {observation.competitorsMentioned && observation.competitorsMentioned.length > 0 && (
          <div>
            <span className="text-slate-400 font-medium block mb-1.5 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5" /> Competitor Brands Mentioned in Response
            </span>
            <div className="flex flex-wrap gap-1.5">
              {observation.competitorsMentioned.map((comp) => (
                <Badge key={comp} variant="warning" size="sm">
                  {comp}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Citation URLs */}
        {observation.citationUrls && observation.citationUrls.length > 0 && (
          <div>
            <span className="text-slate-400 font-medium block mb-1.5 flex items-center gap-1">
              <Link className="w-3.5 h-3.5" /> Detected Source Links / Footnotes
            </span>
            <div className="space-y-1.5">
              {observation.citationUrls.map((url, i) => (
                <a
                  key={i}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-lg bg-cyan-950/20 border border-cyan-500/20 text-cyan-300 hover:text-cyan-100 flex items-center justify-between text-xs transition-colors"
                >
                  <span className="truncate max-w-[90%]">{url}</span>
                  <Link className="w-3 h-3 shrink-0 ml-2" />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Notes */}
        {observation.notes && (
          <div>
            <span className="text-slate-400 font-medium block mb-1 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5" /> Notes & Context
            </span>
            <div className="p-2.5 bg-white/5 border border-white/5 rounded-xl text-slate-300 text-xs">
              {observation.notes}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-white/10">
          {onDelete ? (
            <Button variant="danger" size="sm" onClick={handleDelete}>
              <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete Observation
            </Button>
          ) : <div />}
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}
