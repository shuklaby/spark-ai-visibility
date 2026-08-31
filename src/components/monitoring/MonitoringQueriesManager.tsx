import React, { useState } from "react";
import {
  AiMonitoringQuery,
  AiMonitoringPlatform,
  AiMonitoringProviderConfig,
} from "../../types";
import { Card, CardHeader } from "../ui/Card";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import {
  Plus,
  Bot,
  Sparkles,
  Compass,
  Globe,
  Trash2,
  Edit2,
  Play,
  Clock,
  Tag,
  Search,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from "lucide-react";

interface MonitoringQueriesManagerProps {
  queries: AiMonitoringQuery[];
  onAddQuery: () => void;
  onEditQuery: (query: AiMonitoringQuery) => void;
  onDeleteQuery: (id: string) => Promise<void>;
  onRunLiveAuditForQuery: (query: AiMonitoringQuery) => void;
  onLogObservationForQuery: (query: AiMonitoringQuery) => void;
  providerConfig: AiMonitoringProviderConfig | null;
  isAuditing?: boolean;
}

const PLATFORM_ICONS: Record<AiMonitoringPlatform, React.ComponentType<{ className?: string }>> = {
  ChatGPT: Bot,
  Gemini: Sparkles,
  Perplexity: Compass,
  "Google AI search features": Globe,
};

export function MonitoringQueriesManager({
  queries,
  onAddQuery,
  onEditQuery,
  onDeleteQuery,
  onRunLiveAuditForQuery,
  onLogObservationForQuery,
  providerConfig,
  isAuditing = false,
}: MonitoringQueriesManagerProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const isProviderConfigured = Boolean(
    providerConfig &&
    providerConfig.isEnabled &&
    providerConfig.providerType !== "none" &&
    providerConfig.providerStatus === "connected"
  );

  const filtered = queries.filter((q) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      q.query.toLowerCase().includes(term) ||
      (q.tags && q.tags.some((t) => t.toLowerCase().includes(term))) ||
      (q.competitorNames && q.competitorNames.some((c) => c.toLowerCase().includes(term)))
    );
  });

  return (
    <Card>
      <CardHeader
        title="Active Monitored Queries"
        description="High-intent search and prompt phrases tracked across conversational AI search engines"
        action={
          <Button variant="primary" size="sm" onClick={onAddQuery}>
            <Plus className="w-3.5 h-3.5 mr-1.5" /> Add Monitoring Query
          </Button>
        }
      />

      <div className="p-4 border-b border-white/5 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter monitoring queries..."
            className="w-full bg-[#1e1e24] border border-white/10 rounded-xl pl-9 pr-3 py-1.5 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-indigo-500"
          />
        </div>

        <span className="text-xs text-slate-400">
          Showing <span className="text-white font-semibold">{filtered.length}</span> queries
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-slate-400 text-xs">
          <Globe className="w-7 h-7 mx-auto text-slate-500 mb-2" />
          <p className="font-semibold text-white">No monitoring queries added yet</p>
          <p className="mt-1">Add queries from your SEO/AEO list or create a custom target prompt.</p>
          <Button variant="primary" size="sm" onClick={onAddQuery} className="mt-4">
            <Plus className="w-3.5 h-3.5 mr-1.5" /> Add First Monitoring Query
          </Button>
        </div>
      ) : (
        <div className="divide-y divide-white/5">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="p-4 hover:bg-white/[0.02] transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
            >
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-white text-sm">"{item.query}"</span>
                  <Badge variant="neutral" size="sm">
                    <Clock className="w-3 h-3 mr-1 text-slate-400" /> {item.frequency || "weekly"}
                  </Badge>
                </div>

                {/* Platform Badges */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] text-slate-400 mr-1">Platforms:</span>
                  {(item.platforms || ["ChatGPT", "Gemini", "Perplexity", "Google AI search features"]).map(
                    (plat) => {
                      const Icon = PLATFORM_ICONS[plat] || Bot;
                      return (
                        <span
                          key={plat}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/5 border border-white/5 text-[10px] text-slate-300"
                        >
                          <Icon className="w-3 h-3 text-indigo-400" />
                          {plat === "Google AI search features" ? "Google AI" : plat}
                        </span>
                      );
                    }
                  )}
                </div>

                {/* Target Competitors & Tags */}
                <div className="flex items-center gap-3 flex-wrap text-[11px] text-slate-400 pt-0.5">
                  {item.targetBrandName && (
                    <span>
                      Brand: <strong className="text-slate-200">{item.targetBrandName}</strong>
                    </span>
                  )}
                  {item.competitorNames && item.competitorNames.length > 0 && (
                    <span>
                      Competitors:{" "}
                      <strong className="text-amber-300">{item.competitorNames.join(", ")}</strong>
                    </span>
                  )}
                  {item.tags && item.tags.length > 0 && (
                    <div className="flex gap-1">
                      {item.tags.map((t) => (
                        <span key={t} className="text-indigo-400">
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onLogObservationForQuery(item)}
                  title="Log new observation result"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" /> Log Audit
                </Button>

                <Button
                  variant={isProviderConfigured ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => onRunLiveAuditForQuery(item)}
                  loading={isAuditing}
                  title={
                    isProviderConfigured
                      ? "Execute live automated check using configured provider"
                      : "Live AI monitoring provider is not configured."
                  }
                >
                  <Play className="w-3.5 h-3.5 mr-1" /> Live Check
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onEditQuery(item)}
                  className="text-slate-400 hover:text-white"
                  title="Edit"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDeleteQuery(item.id)}
                  className="text-slate-400 hover:text-rose-400"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
