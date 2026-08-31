import React, { useState } from "react";
import { AiQueryItem, QueryCategory, DashboardPage } from "../../types";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { 
  HelpCircle, 
  ShoppingBag, 
  MapPin, 
  GitCompare, 
  CreditCard,
  Bookmark,
  BookmarkCheck,
  Activity,
  Edit2,
  Trash2,
  Copy,
  Check,
  Sparkles,
  Bot,
  ArrowRight,
  TrendingUp
} from "lucide-react";

interface QueryCardProps {
  queryItem: AiQueryItem;
  isSavedInDb: boolean;
  onSaveToggle: (item: AiQueryItem) => void;
  onMonitoringToggle: (item: AiQueryItem) => void;
  onEdit: (item: AiQueryItem) => void;
  onDelete: (item: AiQueryItem) => void;
  onNavigateToContentStudio?: (queryText: string, category: QueryCategory) => void;
}

export function QueryCard({
  queryItem,
  isSavedInDb,
  onSaveToggle,
  onMonitoringToggle,
  onEdit,
  onDelete,
  onNavigateToContentStudio,
}: QueryCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(queryItem.query);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getCategoryMeta = (cat: QueryCategory) => {
    switch (cat) {
      case "informational":
        return {
          label: "Informational",
          icon: <HelpCircle className="w-3.5 h-3.5" />,
          variant: "primary" as const,
          borderColor: "border-blue-500/20",
          bgColor: "bg-blue-500/5",
        };
      case "commercial":
        return {
          label: "Commercial",
          icon: <ShoppingBag className="w-3.5 h-3.5" />,
          variant: "purple" as const,
          borderColor: "border-purple-500/20",
          bgColor: "bg-purple-500/5",
        };
      case "local":
        return {
          label: "Local",
          icon: <MapPin className="w-3.5 h-3.5" />,
          variant: "cyan" as const,
          borderColor: "border-cyan-500/20",
          bgColor: "bg-cyan-500/5",
        };
      case "comparison":
        return {
          label: "Comparison",
          icon: <GitCompare className="w-3.5 h-3.5" />,
          variant: "warning" as const,
          borderColor: "border-amber-500/20",
          bgColor: "bg-amber-500/5",
        };
      case "transactional":
        return {
          label: "Transactional",
          icon: <CreditCard className="w-3.5 h-3.5" />,
          variant: "success" as const,
          borderColor: "border-emerald-500/20",
          bgColor: "bg-emerald-500/5",
        };
      default:
        return {
          label: "Search Query",
          icon: <HelpCircle className="w-3.5 h-3.5" />,
          variant: "neutral" as const,
          borderColor: "border-white/10",
          bgColor: "bg-white/5",
        };
    }
  };

  const catMeta = getCategoryMeta(queryItem.category);

  return (
    <div
      id={`query-card-${queryItem.id}`}
      className={`group relative rounded-xl border ${catMeta.borderColor} ${catMeta.bgColor} p-4 transition-all duration-200 hover:border-white/20 hover:shadow-lg hover:shadow-indigo-500/5 flex flex-col justify-between`}
    >
      <div>
        {/* Header Badges & Actions */}
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant={catMeta.variant} size="sm">
              <span className="mr-1">{catMeta.icon}</span>
              {catMeta.label}
            </Badge>

            {queryItem.isMonitored && (
              <Badge variant="success" size="sm" className="bg-emerald-500/15 border-emerald-500/30 text-emerald-300">
                <Activity className="w-3 h-3 mr-1 animate-pulse" />
                In AI Monitoring
              </Badge>
            )}

            {isSavedInDb && (
              <Badge variant="neutral" size="sm" className="bg-white/10 text-slate-200">
                <BookmarkCheck className="w-3 h-3 mr-1 text-indigo-400" />
                Saved
              </Badge>
            )}
          </div>

          {/* Quick Icon Actions */}
          <div className="flex items-center gap-1 opacity-90 group-hover:opacity-100 transition-opacity">
            {/* Copy Button */}
            <button
              id={`copy-query-${queryItem.id}`}
              onClick={handleCopy}
              title="Copy query text"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>

            {/* Edit Button */}
            <button
              id={`edit-query-${queryItem.id}`}
              onClick={() => onEdit(queryItem)}
              title="Edit query details"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>

            {/* Delete Button */}
            <button
              id={`delete-query-${queryItem.id}`}
              onClick={() => onDelete(queryItem)}
              title="Delete query"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Query Text */}
        <h4 className="text-sm font-semibold text-white group-hover:text-indigo-200 transition-colors leading-snug">
          "{queryItem.query}"
        </h4>

        {/* Intent */}
        {queryItem.intent && (
          <p className="text-xs text-slate-300 mt-1.5 line-clamp-2">
            <span className="text-slate-400 font-medium">Intent:</span> {queryItem.intent}
          </p>
        )}

        {/* AI Prompt Style & AEO Citation Strategy */}
        <div className="mt-3 pt-2.5 border-t border-white/[0.06] space-y-1.5 text-[11px] text-slate-400">
          {queryItem.aiPromptStyle && (
            <div className="flex items-center gap-1.5">
              <Bot className="w-3 h-3 text-indigo-400 flex-shrink-0" />
              <span className="truncate">
                <strong className="text-slate-300">AI Prompt Archetype:</strong> {queryItem.aiPromptStyle}
              </span>
            </div>
          )}

          {queryItem.potentialAeoCitation && (
            <div className="flex items-start gap-1.5">
              <Sparkles className="w-3 h-3 text-amber-400 mt-0.5 flex-shrink-0" />
              <span className="line-clamp-2 text-slate-300">
                <strong className="text-amber-300/90">AEO Tip:</strong> {queryItem.potentialAeoCitation}
              </span>
            </div>
          )}

          {queryItem.notes && (
            <div className="text-[11px] text-slate-400 italic bg-white/[0.02] p-1.5 rounded border border-white/5">
              Note: {queryItem.notes}
            </div>
          )}
        </div>
      </div>

      {/* Footer Controls & Primary Action Buttons */}
      <div className="mt-4 pt-3 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {/* Save to Firestore Toggle */}
          <Button
            id={`btn-save-${queryItem.id}`}
            size="sm"
            variant={isSavedInDb ? "secondary" : "ghost"}
            onClick={() => onSaveToggle(queryItem)}
            className="text-xs py-1 px-2.5 h-7"
            icon={isSavedInDb ? <BookmarkCheck className="w-3 h-3 text-indigo-400" /> : <Bookmark className="w-3 h-3" />}
          >
            {isSavedInDb ? "Saved" : "Save"}
          </Button>

          {/* Add to Monitoring Toggle */}
          <Button
            id={`btn-monitor-${queryItem.id}`}
            size="sm"
            variant={queryItem.isMonitored ? "secondary" : "ghost"}
            onClick={() => onMonitoringToggle(queryItem)}
            className={`text-xs py-1 px-2.5 h-7 ${queryItem.isMonitored ? "border-emerald-500/30 text-emerald-300 bg-emerald-500/10" : ""}`}
            icon={<Activity className="w-3 h-3 text-emerald-400" />}
          >
            {queryItem.isMonitored ? "Monitored" : "Add to Monitoring"}
          </Button>
        </div>

        {/* Generate Content in Content Studio Shortcut */}
        {onNavigateToContentStudio && (
          <Button
            id={`btn-generate-content-${queryItem.id}`}
            size="sm"
            variant="ghost"
            onClick={() => onNavigateToContentStudio(queryItem.query, queryItem.category)}
            className="text-xs text-indigo-300 hover:text-indigo-200 py-1 px-2 h-7"
            icon={<Sparkles className="w-3 h-3 text-indigo-400" />}
          >
            Draft Content <ArrowRight className="w-3 h-3 ml-0.5" />
          </Button>
        )}
      </div>
    </div>
  );
}
