import React, { useState, useMemo } from "react";
import {
  AiMonitoringObservation,
  AiMonitoringPlatform,
} from "../../types";
import { Card, CardHeader } from "../ui/Card";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import {
  Users,
  Swords,
  Award,
  AlertCircle,
  TrendingUp,
  Search,
  Eye,
  Bot,
  Sparkles,
  Compass,
  Globe,
} from "lucide-react";

interface CompetitorTrackingProps {
  observations: AiMonitoringObservation[];
  onInspect: (observation: AiMonitoringObservation) => void;
  targetBrandName?: string;
}

const PLATFORM_ICONS: Record<AiMonitoringPlatform, React.ComponentType<{ className?: string }>> = {
  ChatGPT: Bot,
  Gemini: Sparkles,
  Perplexity: Compass,
  "Google AI search features": Globe,
};

export function CompetitorTracking({
  observations,
  onInspect,
  targetBrandName = "Your Brand",
}: CompetitorTrackingProps) {
  const [selectedCompetitor, setSelectedCompetitor] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Aggregate all competitors mentioned
  const competitorStats = useMemo(() => {
    const counts: Record<
      string,
      {
        name: string;
        mentions: number;
        queries: Set<string>;
        platforms: Record<AiMonitoringPlatform, number>;
        coOccurrences: number; // mentioned alongside your brand
        exclusiveMentions: number; // mentioned while your brand was omitted
      }
    > = {};

    observations.forEach((obs) => {
      const isBrandMentioned = obs.brandMentioned;
      (obs.competitorsMentioned || []).forEach((c) => {
        const name = c.trim();
        if (!name) return;
        if (!counts[name]) {
          counts[name] = {
            name,
            mentions: 0,
            queries: new Set(),
            platforms: {
              ChatGPT: 0,
              Gemini: 0,
              Perplexity: 0,
              "Google AI search features": 0,
            },
            coOccurrences: 0,
            exclusiveMentions: 0,
          };
        }

        counts[name].mentions += 1;
        counts[name].queries.add(obs.query);
        counts[name].platforms[obs.platform] = (counts[name].platforms[obs.platform] || 0) + 1;

        if (isBrandMentioned) {
          counts[name].coOccurrences += 1;
        } else {
          counts[name].exclusiveMentions += 1;
        }
      });
    });

    return Object.values(counts).sort((a, b) => b.mentions - a.mentions);
  }, [observations]);

  // Filter observations where competitor appears
  const filtered = useMemo(() => {
    return observations.filter((obs) => {
      const hasAnyComp = obs.competitorsMentioned && obs.competitorsMentioned.length > 0;
      if (!hasAnyComp) return false;

      if (
        selectedCompetitor !== "all" &&
        !obs.competitorsMentioned.some(
          (c) => c.toLowerCase() === selectedCompetitor.toLowerCase()
        )
      ) {
        return false;
      }

      if (searchTerm.trim()) {
        const t = searchTerm.toLowerCase();
        return (
          obs.query.toLowerCase().includes(t) ||
          obs.observedResult.toLowerCase().includes(t) ||
          obs.competitorsMentioned.some((c) => c.toLowerCase().includes(t))
        );
      }

      return true;
    });
  }, [observations, selectedCompetitor, searchTerm]);

  return (
    <div className="space-y-6">
      {/* Competitor Leaderboard Summary Cards */}
      <div>
        <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <Users className="w-4 h-4 text-indigo-400" /> Competitor AI Share of Voice Leaderboard
        </h3>

        {competitorStats.length === 0 ? (
          <Card className="text-center py-10 text-slate-400 text-xs">
            <Users className="w-6 h-6 mx-auto mb-2 text-slate-500" />
            <p className="font-semibold text-white">No Competitors Mentioned in Logged Observations</p>
            <p className="mt-1">When adding query observations, tag any competitor brands appearing in AI responses.</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {competitorStats.slice(0, 6).map((comp) => (
              <Card
                key={comp.name}
                className={`p-4 transition-all cursor-pointer ${
                  selectedCompetitor === comp.name
                    ? "border-indigo-500 bg-indigo-950/20"
                    : "hover:border-white/10"
                }`}
                onClick={() =>
                  setSelectedCompetitor(selectedCompetitor === comp.name ? "all" : comp.name)
                }
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-white text-sm truncate">{comp.name}</span>
                  <Badge variant="warning" size="sm">
                    {comp.mentions} Mentions
                  </Badge>
                </div>

                <div className="space-y-1.5 text-xs text-slate-400">
                  <div className="flex justify-between">
                    <span>Ranked with {targetBrandName}:</span>
                    <span className="font-medium text-slate-200">{comp.coOccurrences}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Won over {targetBrandName}:</span>
                    <span className="font-medium text-rose-400">{comp.exclusiveMentions}</span>
                  </div>
                </div>

                {/* Platforms breakdown mini pill bar */}
                <div className="flex gap-1 mt-3 pt-2 border-t border-white/5">
                  {Object.entries(comp.platforms).map(([plat, count]) => {
                    if (count === 0) return null;
                    return (
                      <span
                        key={plat}
                        className="text-[10px] bg-white/5 border border-white/5 px-1.5 py-0.5 rounded text-slate-300 truncate"
                        title={`${plat}: ${count}`}
                      >
                        {plat.split(" ")[0]}: {count}
                      </span>
                    );
                  })}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Head to Head Table */}
      <Card>
        <CardHeader
          title="Head-to-Head Query Analysis"
          description="Examine prompts where competitors were recommended by conversational AI engines"
          action={
            selectedCompetitor !== "all" ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedCompetitor("all")}
              >
                Clear Filter ({selectedCompetitor})
              </Button>
            ) : undefined
          }
        />

        <div className="p-4 border-b border-white/5 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search query or competitor name..."
              className="w-full bg-[#1e1e24] border border-white/10 rounded-xl pl-9 pr-3 py-1.5 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">Filter Competitor:</span>
            <select
              value={selectedCompetitor}
              onChange={(e) => setSelectedCompetitor(e.target.value)}
              className="bg-[#1e1e24] border border-white/10 rounded-xl px-3 py-1.5 text-white text-xs focus:outline-none focus:border-indigo-500"
            >
              <option value="all">All Competitors</option>
              {competitorStats.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} ({c.mentions})
                </option>
              ))}
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            <Swords className="w-7 h-7 mx-auto text-slate-500 mb-2" />
            <p className="font-semibold text-white">No competitor query records match your filter</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02] text-slate-400 font-medium">
                  <th className="py-3 px-4">Query</th>
                  <th className="py-3 px-4">Platform</th>
                  <th className="py-3 px-4">Competitors Mentioned</th>
                  <th className="py-3 px-4">{targetBrandName} Mentioned?</th>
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
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1">
                          {obs.competitorsMentioned.map((comp) => (
                            <Badge key={comp} variant="warning" size="sm">
                              {comp}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <Badge variant={obs.brandMentioned ? "success" : "danger"} size="sm">
                          {obs.brandMentioned ? "Yes (Co-listed)" : "No (Competitor Won)"}
                        </Badge>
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
