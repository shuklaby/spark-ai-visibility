import React, { useState, useMemo } from "react";
import {
  AiMonitoringObservation,
  AiMonitoringPlatform,
} from "../../types";
import { Card, CardHeader } from "../ui/Card";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import {
  Link as LinkIcon,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Bot,
  Sparkles,
  Compass,
  Globe,
  Search,
  Eye,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
} from "lucide-react";

interface CitationTrackingProps {
  observations: AiMonitoringObservation[];
  onInspect: (observation: AiMonitoringObservation) => void;
  targetDomain?: string;
}

const PLATFORM_ICONS: Record<AiMonitoringPlatform, React.ComponentType<{ className?: string }>> = {
  ChatGPT: Bot,
  Gemini: Sparkles,
  Perplexity: Compass,
  "Google AI search features": Globe,
};

export function CitationTracking({
  observations,
  onInspect,
  targetDomain = "yourdomain.com",
}: CitationTrackingProps) {
  const [platformFilter, setPlatformFilter] = useState<string>("all");
  const [citationFilter, setCitationFilter] = useState<"all" | "cited" | "missing">("all");
  const [searchTerm, setSearchTerm] = useState("");

  const total = observations.length;
  const citedCount = observations.filter((o) => o.citationDetected).length;
  const citationRate = total > 0 ? Math.round((citedCount / total) * 100) : 0;

  // Collect all unique cited URLs
  const allCitedUrls = useMemo(() => {
    const set = new Set<string>();
    observations.forEach((o) => {
      (o.citationUrls || []).forEach((u) => set.add(u));
    });
    return Array.from(set);
  }, [observations]);

  // Filter observations
  const filtered = useMemo(() => {
    return observations.filter((obs) => {
      if (platformFilter !== "all" && obs.platform !== platformFilter) return false;
      if (citationFilter === "cited" && !obs.citationDetected) return false;
      if (citationFilter === "missing" && obs.citationDetected) return false;
      if (searchTerm.trim()) {
        const t = searchTerm.toLowerCase();
        return (
          obs.query.toLowerCase().includes(t) ||
          obs.observedResult.toLowerCase().includes(t) ||
          (obs.citationUrls && obs.citationUrls.some((u) => u.toLowerCase().includes(t)))
        );
      }
      return true;
    });
  }, [observations, platformFilter, citationFilter, searchTerm]);

  // Queries where brand is mentioned but domain citation is missing
  const unlinkedMentions = useMemo(() => {
    return observations.filter((o) => o.brandMentioned && !o.citationDetected);
  }, [observations]);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Domain Citation Rate</span>
            <div className="text-2xl font-black text-cyan-400 mt-0.5">{citationRate}%</div>
            <span className="text-[11px] text-cyan-300 flex items-center gap-1 mt-0.5">
              <TrendingUp className="w-3 h-3" /> {citedCount} of {total} queries included direct URLs
            </span>
          </div>
          <div className="p-3 bg-cyan-500/10 text-cyan-400 rounded-2xl">
            <LinkIcon className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Unique Source URLs Cited</span>
            <div className="text-2xl font-black text-white mt-0.5">{allCitedUrls.length}</div>
            <span className="text-[11px] text-slate-400 mt-0.5">Across verified AI search responses</span>
          </div>
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-2xl">
            <Globe className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Unlinked Brand Mentions</span>
            <div className="text-2xl font-black text-amber-400 mt-0.5">{unlinkedMentions.length}</div>
            <span className="text-[11px] text-slate-400 mt-0.5">Brand named without clickable link</span>
          </div>
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-2xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </Card>
      </div>

      {/* Citation Optimizations Advice */}
      <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl mt-0.5">
            <Lightbulb className="w-4 h-4" />
          </div>
          <div>
            <span className="font-semibold text-white text-xs block">
              How AI Citations & Footnotes Are Generated
            </span>
            <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed max-w-2xl">
              Conversational models like Perplexity and Google AI Overviews cite specific URLs when structured FAQ schema, distinct numerical tables, and high-authority entity definitions are indexed.
            </p>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <Card>
        <CardHeader
          title="Citation & Link Presence Table"
          description={`Tracks whether AI search queries return active source links to ${targetDomain}`}
        />

        <div className="p-4 border-b border-white/5 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search query or domain..."
              className="w-full bg-[#1e1e24] border border-white/10 rounded-xl pl-9 pr-3 py-1.5 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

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
              value={citationFilter}
              onChange={(e) => setCitationFilter(e.target.value as any)}
              className="bg-[#1e1e24] border border-white/10 rounded-xl px-3 py-1.5 text-white text-xs focus:outline-none focus:border-indigo-500"
            >
              <option value="all">All Citations</option>
              <option value="cited">Direct Citation Link Found</option>
              <option value="missing">No Citation Link</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            <LinkIcon className="w-7 h-7 mx-auto text-slate-500 mb-2" />
            <p className="font-semibold text-white">No citation records matching your search</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02] text-slate-400 font-medium">
                  <th className="py-3 px-4">Query</th>
                  <th className="py-3 px-4">Platform</th>
                  <th className="py-3 px-4">Citation Status</th>
                  <th className="py-3 px-4">Detected Links / Footnotes</th>
                  <th className="py-3 px-4">Date</th>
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
                      <td className="py-3 px-4 whitespace-nowrap">
                        <Badge variant={obs.citationDetected ? "cyan" : "neutral"} size="sm">
                          {obs.citationDetected ? (
                            <span className="flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Cited
                            </span>
                          ) : (
                            <span className="flex items-center gap-1">
                              <XCircle className="w-3 h-3" /> No Link
                            </span>
                          )}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-cyan-300 max-w-xs truncate">
                        {obs.citationUrls && obs.citationUrls.length > 0 ? (
                          <div className="flex items-center gap-1">
                            <span className="truncate">{obs.citationUrls[0]}</span>
                            {obs.citationUrls.length > 1 && (
                              <Badge variant="neutral" size="sm">
                                +{obs.citationUrls.length - 1}
                              </Badge>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-500 italic text-[11px]">No direct URL detected</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-400 whitespace-nowrap">
                        {obs.date}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <Button variant="secondary" size="sm" onClick={() => onInspect(obs)}>
                          <Eye className="w-3 h-3 mr-1" /> View
                        </Button>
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
