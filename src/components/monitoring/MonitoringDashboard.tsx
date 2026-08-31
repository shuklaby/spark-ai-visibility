import React, { useMemo } from "react";
import {
  AiMonitoringObservation,
  AiMonitoringPlatform,
  AiMonitoringProviderConfig,
  AiMonitoringQuery,
} from "../../types";
import { Card, CardHeader } from "../ui/Card";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { ProviderStatusBanner } from "./ProviderStatusBanner";
import {
  TrendingUp,
  Bot,
  Sparkles,
  Compass,
  Globe,
  Plus,
  CheckCircle2,
  XCircle,
  Hash,
  Link as LinkIcon,
  Users,
  Eye,
  Settings2,
  Calendar,
  AlertCircle,
  ArrowRight,
} from "lucide-react";

interface MonitoringDashboardProps {
  queries: AiMonitoringQuery[];
  observations: AiMonitoringObservation[];
  providerConfig: AiMonitoringProviderConfig | null;
  onOpenSettings: () => void;
  onAddNewObservation: () => void;
  onAddNewQuery: () => void;
  onInspectObservation: (obs: AiMonitoringObservation) => void;
  onNavigateTab: (tab: "queries" | "charts" | "mentions" | "citations" | "competitors") => void;
  onRunLiveAudit?: () => void;
  isAuditing?: boolean;
}

const PLATFORM_CONFIGS: {
  id: AiMonitoringPlatform;
  label: string;
  badge: "primary" | "cyan" | "purple" | "neutral" | "warning";
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}[] = [
  {
    id: "ChatGPT",
    label: "ChatGPT (OpenAI)",
    badge: "purple",
    icon: Bot,
    description: "OpenAI GPT models with active browsing and citation synthesis.",
  },
  {
    id: "Gemini",
    label: "Gemini (Google)",
    badge: "primary",
    icon: Sparkles,
    description: "Google multimodal conversational engine with Google Search integration.",
  },
  {
    id: "Perplexity",
    label: "Perplexity AI",
    badge: "cyan",
    icon: Compass,
    description: "Direct real-time answer engine with source footnotes.",
  },
  {
    id: "Google AI search features",
    label: "Google AI Search / Overviews",
    badge: "neutral",
    icon: Globe,
    description: "Google Generative Engine search snapshots & carousel highlights.",
  },
];

export function MonitoringDashboard({
  queries,
  observations,
  providerConfig,
  onOpenSettings,
  onAddNewObservation,
  onAddNewQuery,
  onInspectObservation,
  onNavigateTab,
  onRunLiveAudit,
  isAuditing = false,
}: MonitoringDashboardProps) {
  // Compute High-Level KPIs
  const totalObs = observations.length;
  const mentionedObs = observations.filter((o) => o.brandMentioned).length;
  const citedObs = observations.filter((o) => o.citationDetected).length;

  const brandMentionRate = totalObs > 0 ? Math.round((mentionedObs / totalObs) * 100) : 0;
  const citationRate = totalObs > 0 ? Math.round((citedObs / totalObs) * 100) : 0;

  const positions = observations
    .map((o) => o.position)
    .filter((p): p is number => p !== null && p !== undefined);
  const avgPosition =
    positions.length > 0
      ? (positions.reduce((acc, p) => acc + p, 0) / positions.length).toFixed(1)
      : null;

  // Platform Breakdown metrics
  const platformStats = useMemo(() => {
    return PLATFORM_CONFIGS.map((p) => {
      const pObs = observations.filter((o) => o.platform === p.id);
      const total = pObs.length;
      const mentions = pObs.filter((o) => o.brandMentioned).length;
      const citations = pObs.filter((o) => o.citationDetected).length;
      const rate = total > 0 ? Math.round((mentions / total) * 100) : 0;
      const citRate = total > 0 ? Math.round((citations / total) * 100) : 0;

      return {
        ...p,
        total,
        mentions,
        citations,
        mentionRate: rate,
        citationRate: citRate,
      };
    });
  }, [observations]);

  return (
    <div className="space-y-6">
      {/* 1. Provider Status Banner */}
      <ProviderStatusBanner
        providerConfig={providerConfig}
        onOpenSettings={onOpenSettings}
        onRunLiveAudit={onRunLiveAudit}
        isAuditing={isAuditing}
      />

      {/* 2. Top Summary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Monitored Queries</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Globe className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white mt-1">{queries.length}</div>
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
            <span className="text-[11px] text-slate-400">{totalObs} total observations</span>
            <button
              onClick={onAddNewQuery}
              className="text-[11px] text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-0.5"
            >
              + Add
            </button>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Brand Mention Rate</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-emerald-400 mt-1">{brandMentionRate}%</div>
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
            <span className="text-[11px] text-slate-400">{mentionedObs} mentions logged</span>
            <button
              onClick={() => onNavigateTab("mentions")}
              className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-0.5"
            >
              View →
            </button>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Citation Rate</span>
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
              <LinkIcon className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-cyan-400 mt-1">{citationRate}%</div>
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
            <span className="text-[11px] text-slate-400">{citedObs} domain citations</span>
            <button
              onClick={() => onNavigateTab("citations")}
              className="text-[11px] text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-0.5"
            >
              View →
            </button>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Avg Ranked Position</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <Hash className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white mt-1">
            {avgPosition ? `#${avgPosition}` : "N/A"}
          </div>
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
            <span className="text-[11px] text-slate-400">
              {positions.length > 0 ? `${positions.length} ranked items` : "No ranks recorded"}
            </span>
            <button
              onClick={() => onNavigateTab("charts")}
              className="text-[11px] text-purple-400 hover:text-purple-300 font-semibold flex items-center gap-0.5"
            >
              Charts →
            </button>
          </div>
        </Card>
      </div>

      {/* 3. Platform AI Visibility Grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-white tracking-tight">
            AI Platform Visibility Breakdown
          </h2>
          <span className="text-xs text-slate-400">4 Core Monitored Engines</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {platformStats.map((p) => {
            const Icon = p.icon;
            return (
              <Card key={p.id} className="p-4 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-xl bg-white/5 text-white">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-white text-xs">{p.label}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">{p.description}</p>
                </div>

                <div className="space-y-2 pt-3 border-t border-white/5 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Mention Rate:</span>
                    <span className="font-bold text-white">{p.mentionRate}%</span>
                  </div>
                  <div className="w-full bg-black/40 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-indigo-500 h-full rounded-full transition-all"
                      style={{ width: `${p.mentionRate}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center pt-1">
                    <span className="text-slate-400">Citation Link Rate:</span>
                    <span className="font-bold text-cyan-300">{p.citationRate}%</span>
                  </div>
                  <div className="w-full bg-black/40 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-cyan-500 h-full rounded-full transition-all"
                      style={{ width: `${p.citationRate}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-[11px] text-slate-400 pt-1">
                    <span>Total Audits: {p.total}</span>
                    <span>Mentions: {p.mentions}</span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* 4. Recent Observations Feed */}
      <Card>
        <CardHeader
          title="Recent AI Query Observations"
          description="Latest verified real-world search and conversational query responses"
          action={
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => onNavigateTab("mentions")}>
                View All ({observations.length})
              </Button>
              <Button variant="primary" size="sm" onClick={onAddNewObservation}>
                <Plus className="w-3.5 h-3.5 mr-1" /> Log Observation
              </Button>
            </div>
          }
        />

        {observations.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-xs">
            <Bot className="w-7 h-7 mx-auto text-slate-500 mb-2" />
            <p className="font-semibold text-white">No query observations recorded yet</p>
            <p className="mt-1">
              Start by logging manual observations or configuring an authorized live provider.
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={onAddNewObservation}
              className="mt-3"
            >
              <Plus className="w-3.5 h-3.5 mr-1" /> Log First Observation
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {observations.slice(0, 5).map((obs) => {
              const config = PLATFORM_CONFIGS.find((p) => p.id === obs.platform);
              const Icon = config?.icon || Bot;
              return (
                <div
                  key={obs.id}
                  className="p-4 hover:bg-white/[0.02] transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-white text-sm">"{obs.query}"</span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/5 border border-white/5 text-[11px] text-slate-300">
                        <Icon className="w-3 h-3 text-indigo-400" />
                        {obs.platform}
                      </span>
                      <Badge variant={obs.brandMentioned ? "success" : "neutral"} size="sm">
                        {obs.brandMentioned ? "Brand Mentioned" : "Not Mentioned"}
                      </Badge>
                      {obs.citationDetected && (
                        <Badge variant="cyan" size="sm">
                          Citation Detected
                        </Badge>
                      )}
                      {obs.position !== null && (
                        <Badge variant="primary" size="sm">
                          Position #{obs.position}
                        </Badge>
                      )}
                    </div>
                    <p className="text-slate-400 text-xs line-clamp-1 italic">
                      "{obs.observedResult}"
                    </p>
                    <span className="text-[10px] text-slate-400 block">
                      {obs.date} • Logged via {obs.sourceType || "Manual Audit"}
                    </span>
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onInspectObservation(obs)}
                    className="self-end md:self-center shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5 mr-1" /> Inspect
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
