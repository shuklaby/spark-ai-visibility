import React, { useState, useMemo } from "react";
import {
  AiMonitoringObservation,
  AiMonitoringPlatform,
} from "../../types";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Card, CardHeader } from "../ui/Card";
import { Badge } from "../ui/Badge";
import {
  TrendingUp,
  Calendar,
  Layers,
  Award,
  Users,
  Link,
  Bot,
  Sparkles,
  Compass,
  Globe,
} from "lucide-react";

interface HistoricalChartsProps {
  observations: AiMonitoringObservation[];
}

const COLORS = ["#6366f1", "#06b6d4", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6"];

export function HistoricalCharts({ observations }: HistoricalChartsProps) {
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "all">("all");
  const [platformFilter, setPlatformFilter] = useState<string>("all");

  // Filter observations based on platform and date
  const filteredObservations = useMemo(() => {
    let list = [...observations];
    if (platformFilter !== "all") {
      list = list.filter((o) => o.platform === platformFilter);
    }
    if (timeRange === "7d") {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 7);
      list = list.filter((o) => new Date(o.date) >= cutoff);
    } else if (timeRange === "30d") {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 30);
      list = list.filter((o) => new Date(o.date) >= cutoff);
    }
    return list;
  }, [observations, timeRange, platformFilter]);

  // 1. Time-series aggregation (Brand Mentions & Citations over dates)
  const timeSeriesData = useMemo(() => {
    if (filteredObservations.length === 0) return [];

    const map: Record<
      string,
      { date: string; total: number; mentions: number; citations: number }
    > = {};

    filteredObservations.forEach((obs) => {
      const dateKey = obs.date || "Unknown";
      if (!map[dateKey]) {
        map[dateKey] = { date: dateKey, total: 0, mentions: 0, citations: 0 };
      }
      map[dateKey].total += 1;
      if (obs.brandMentioned) map[dateKey].mentions += 1;
      if (obs.citationDetected) map[dateKey].citations += 1;
    });

    return Object.values(map)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map((item) => ({
        date: item.date,
        mentionRate: Math.round((item.mentions / item.total) * 100),
        citationRate: Math.round((item.citations / item.total) * 100),
        totalAudits: item.total,
      }));
  }, [filteredObservations]);

  // 2. Platform Comparison aggregation
  const platformComparisonData = useMemo(() => {
    const platforms: AiMonitoringPlatform[] = [
      "ChatGPT",
      "Gemini",
      "Perplexity",
      "Google AI search features",
    ];

    return platforms.map((p) => {
      const pObs = observations.filter((o) => o.platform === p);
      const total = pObs.length;
      const mentions = pObs.filter((o) => o.brandMentioned).length;
      const citations = pObs.filter((o) => o.citationDetected).length;

      return {
        platform: p === "Google AI search features" ? "Google AI" : p,
        total,
        mentionRate: total > 0 ? Math.round((mentions / total) * 100) : 0,
        citationRate: total > 0 ? Math.round((citations / total) * 100) : 0,
      };
    });
  }, [observations]);

  // 3. Competitor Mentions distribution
  const competitorShareData = useMemo(() => {
    const counts: Record<string, number> = {};
    observations.forEach((obs) => {
      (obs.competitorsMentioned || []).forEach((c) => {
        const key = c.trim();
        if (key) {
          counts[key] = (counts[key] || 0) + 1;
        }
      });
    });

    const entries = Object.entries(counts)
      .map(([name, count]) => ({ name, value: count }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);

    return entries;
  }, [observations]);

  // 4. Ranking Position Distribution
  const positionDistributionData = useMemo(() => {
    let pos1 = 0;
    let pos2_3 = 0;
    let pos4_plus = 0;
    let unranked = 0;

    observations.forEach((o) => {
      if (o.position === 1) pos1++;
      else if (o.position === 2 || o.position === 3) pos2_3++;
      else if (o.position && o.position > 3) pos4_plus++;
      else unranked++;
    });

    return [
      { category: "#1 Top Pick", count: pos1, fill: "#10b981" },
      { category: "Positions 2-3", count: pos2_3, fill: "#6366f1" },
      { category: "Positions 4+", count: pos4_plus, fill: "#06b6d4" },
      { category: "General / Unranked", count: unranked, fill: "#64748b" },
    ];
  }, [observations]);

  if (observations.length === 0) {
    return (
      <Card className="text-center py-12 text-slate-400">
        <Layers className="w-8 h-8 mx-auto text-slate-500 mb-2" />
        <p className="font-semibold text-white text-sm">No Observation Data Recorded Yet</p>
        <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
          Log query observations from ChatGPT, Gemini, Perplexity, or Google AI to see historical visibility trends and competitor charts.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-white/5 border border-white/5 rounded-2xl">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" /> Date Range:
          </span>
          <div className="inline-flex rounded-xl bg-black/40 p-1 border border-white/5">
            {(["7d", "30d", "all"] as const).map((r) => (
              <button
                key={r}
                onClick={() => setTimeRange(r)}
                className={`px-3 py-1 text-xs rounded-lg font-medium transition-all ${
                  timeRange === r
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {r === "7d" ? "Last 7 Days" : r === "30d" ? "Last 30 Days" : "All Time"}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-medium">Platform:</span>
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
        </div>
      </div>

      {/* Chart 1: Time Series Area Chart */}
      <Card>
        <CardHeader
          title="Historical AI Visibility & Citation Rates (%)"
          description="Percentage of queries where your brand was mentioned and domain was cited over time"
          action={
            <Badge variant="cyan" size="sm">
              <TrendingUp className="w-3 h-3 mr-1" /> {filteredObservations.length} Audits Analyzed
            </Badge>
          }
        />
        <div className="h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timeSeriesData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="mentionGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="citationGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 100]} unit="%" tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#18181b",
                  borderColor: "#ffffff20",
                  borderRadius: 12,
                  fontSize: 12,
                }}
                formatter={(value: any, name: any) => [
                  `${value}%`,
                  name === "mentionRate" ? "Brand Mention Rate" : "Citation Rate",
                ]}
              />
              <Legend
                verticalAlign="top"
                height={36}
                formatter={(val) => (val === "mentionRate" ? "Brand Mention Rate (%)" : "Citation Rate (%)")}
              />
              <Area
                type="monotone"
                dataKey="mentionRate"
                stroke="#6366f1"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#mentionGrad)"
              />
              <Area
                type="monotone"
                dataKey="citationRate"
                stroke="#06b6d4"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#citationGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Grid: Platform Comparison + Competitor Share of Voice */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 2: Platform Comparison Bar Chart */}
        <Card>
          <CardHeader
            title="Platform Visibility Comparison"
            description="Brand mentions vs Citation rates across conversational and search AI models"
          />
          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={platformComparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="platform" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 100]} unit="%" tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#18181b",
                    borderColor: "#ffffff20",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                  formatter={(val: any) => [`${val}%`]}
                />
                <Legend verticalAlign="top" height={32} />
                <Bar dataKey="mentionRate" name="Brand Mention %" fill="#6366f1" radius={[6, 6, 0, 0]} />
                <Bar dataKey="citationRate" name="Citation Link %" fill="#06b6d4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Chart 3: Competitor Share of Voice */}
        <Card>
          <CardHeader
            title="Competitor Share of Voice"
            description="Frequency of competitor brands referenced in AI search results"
          />
          {competitorShareData.length > 0 ? (
            <div className="h-64 w-full flex items-center justify-center pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={competitorShareData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    innerRadius={45}
                    paddingAngle={4}
                    label={(entry) => entry.name}
                  >
                    {competitorShareData.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#18181b",
                      borderColor: "#ffffff20",
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                    formatter={(val: any) => [`${val} Mentions`, "Frequency"]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-slate-500 text-xs">
              <Users className="w-6 h-6 mb-2 text-slate-600" />
              <span>No competitor mentions logged yet</span>
            </div>
          )}
        </Card>
      </div>

      {/* Chart 4: Position Distribution */}
      <Card>
        <CardHeader
          title="Ranking Position Distribution"
          description="Position ranking frequency when your brand was recommended in AI outputs"
        />
        <div className="h-56 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={positionDistributionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis dataKey="category" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#18181b",
                  borderColor: "#ffffff20",
                  borderRadius: 12,
                  fontSize: 12,
                }}
                formatter={(val: any) => [`${val} Observations`, "Count"]}
              />
              <Bar dataKey="count" name="Observations" radius={[6, 6, 0, 0]}>
                {positionDistributionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
