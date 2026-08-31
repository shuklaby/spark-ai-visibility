import React, { useState, useMemo } from "react";
import {
  AiMonitoringObservation,
  AiMonitoringPlatform,
} from "../../types";
import { Card, CardHeader } from "../ui/Card";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import {
  Bot,
  Sparkles,
  Compass,
  Globe,
  Search,
  CheckCircle2,
  XCircle,
  Eye,
  Trash2,
  Hash,
  Calendar,
  Filter,
  Plus,
  TrendingUp,
} from "lucide-react";

interface BrandMentionTrackingProps {
  observations: AiMonitoringObservation[];
  onInspect: (observation: AiMonitoringObservation) => void;
  onDelete: (id: string) => Promise<void>;
  onAddNew: () => void;
  targetBrandName?: string;
}

const PLATFORM_ICONS: Record<AiMonitoringPlatform, React.ComponentType<{ className?: string }>> = {
  ChatGPT: Bot,
  Gemini: Sparkles,
  Perplexity: Compass,
  "Google AI search features": Globe,
};

export function BrandMentionTracking({
  observations,
  onInspect,
  onDelete,
  onAddNew,
  targetBrandName = "Your Brand",
}: BrandMentionTrackingProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [platformFilter, setPlatformFilter] = useState<string>("all");
  const [mentionFilter, setMentionFilter] = useState<"all" | "mentioned" | "omitted">("all");

  const totalCount = observations.length;
  const mentionedCount = observations.filter((o) => o.brandMentioned).length;
  const mentionRate = totalCount > 0 ? Math.round((mentionedCount / totalCount) * 100) : 0;

  const filtered = useMemo(() => {
    return observations.filter((obs) => {
      if (platformFilter !== "all" && obs.platform !== platformFilter) return false;
      if (mentionFilter === "mentioned" && !obs.brandMentioned) return false;
      if (mentionFilter === "omitted" && obs.brandMentioned) return false;
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        return (
          obs.query.toLowerCase().includes(term) ||
          obs.observedResult.toLowerCase().includes(term) ||
          (obs.notes && obs.notes.toLowerCase().includes(term))
        );
      }
      return true;
    });
  }, [observations, platformFilter, mentionFilter, searchTerm]);

  return (
    <div className="space-y-6">
      {/* Brand Mention Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Brand Mention Rate</span>
            <div className="text-2xl font-black text-white mt-0.5">{mentionRate}%</div>
            <span className="text-[11px] text-emerald-400 flex items-center gap-1 mt-0.5">
              <TrendingUp className="w-3 h-3" /> {mentionedCount} of {totalCount} queries cited brand
            </span>
          </div>
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-2xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Total Mentioned Observations</span>
            <div className="text-2xl font-black text-emerald-400 mt-0.5">{mentionedCount}</div>
            <span className="text-[11px] text-slate-400 mt-0.5">Across 4 major AI search models</span>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-2xl">
            <Sparkles className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Omitted / Missed Queries</span>
            <div className="text-2xl font-black text-amber-400 mt-0.5">{totalCount - mentionedCount}</div>
            <span className="text-[11px] text-slate-400 mt-0.5">Opportunities for AEO optimization</span>
          </div>
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-2xl">
            <XCircle className="w-6 h-6" />
          </div>
        </Card>
      </div>

      {/* Filter and Action Bar */}
      <Card>
        <CardHeader
          title="Brand Mention Audit Feed"
          description={`Log and track every occurrence where "${targetBrandName}" is cited in AI recommendations.`}
          action={
            <Button variant="primary" size="sm" onClick={onAddNew}>
              <Plus className="w-3.5 h-3.5 mr-1.5" /> Log Observation
            </Button>
          }
        />

        <div className="p-4 border-b border-white/5 flex flex-col sm:flex-row gap-3 items-center justify-between">
          {/* Search input */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search query or result snippet..."
              className="w-full bg-[#1e1e24] border border-white/10 rounded-xl pl-9 pr-3 py-1.5 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
            <select
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              className="bg-[#1e1e24] border border-white/10 rounded-xl px-3 py-1.5 text-white text-xs focus:outline-none focus:border-indigo-500"
            >
              <option value="all">All Platforms</option>
              <option value="ChatGPT">ChatGPT</option>
              <option value="Gemini">Gemini</option>
              <option value="Perplexity">Perplexity</option>
              <option value="Google AI search features">Google AI search features</option>
            </select>

            <select
              value={mentionFilter}
              onChange={(e) => setMentionFilter(e.target.value as any)}
              className="bg-[#1e1e24] border border-white/10 rounded-xl px-3 py-1.5 text-white text-xs focus:outline-none focus:border-indigo-500"
            >
              <option value="all">All Mention Statuses</option>
              <option value="mentioned">Mentioned Only</option>
              <option value="omitted">Omitted Only</option>
            </select>
          </div>
        </div>

        {/* Data Table */}
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            <Filter className="w-7 h-7 mx-auto text-slate-500 mb-2" />
            <p className="font-semibold text-white">No matching brand mention records found</p>
            <p className="mt-1">Try clearing your filters or log a new query observation.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02] text-slate-400 font-medium">
                  <th className="py-3 px-4">Query</th>
                  <th className="py-3 px-4">Platform</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Brand Mention</th>
                  <th className="py-3 px-4">Position</th>
                  <th className="py-3 px-4">Observed Excerpt</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((obs) => {
                  const Icon = PLATFORM_ICONS[obs.platform] || Bot;
                  return (
                    <tr key={obs.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 px-4 font-semibold text-white max-w-xs truncate">
                        "{obs.query}"
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-slate-300">
                          <Icon className="w-3.5 h-3.5 text-indigo-400" />
                          <span>{obs.platform === "Google AI search features" ? "Google AI" : obs.platform}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-400 whitespace-nowrap">
                        {obs.date}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <Badge variant={obs.brandMentioned ? "success" : "neutral"} size="sm">
                          {obs.brandMentioned ? (
                            <span className="flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Mentioned
                            </span>
                          ) : (
                            <span className="flex items-center gap-1">
                              <XCircle className="w-3 h-3" /> Omitted
                            </span>
                          )}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {obs.position !== null ? (
                          <Badge variant="primary" size="sm">
                            <Hash className="w-3 h-3 mr-0.5" /> #{obs.position}
                          </Badge>
                        ) : (
                          <span className="text-slate-500 italic text-[11px]">N/A</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-400 max-w-sm truncate">
                        {obs.observedResult}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => onInspect(obs)}
                            title="Inspect Details"
                          >
                            <Eye className="w-3 h-3 mr-1" /> View
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onDelete(obs.id)}
                            className="text-slate-400 hover:text-rose-400"
                            title="Delete"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
