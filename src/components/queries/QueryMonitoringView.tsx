import React, { useState } from "react";
import { AiQueryItem, QueryCategory, DashboardPage } from "../../types";
import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { 
  Activity, 
  Bot, 
  TrendingUp, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  Play, 
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  Edit2,
  Trash2
} from "lucide-react";

interface QueryMonitoringViewProps {
  monitoredQueries: AiQueryItem[];
  onMonitoringToggle: (item: AiQueryItem) => void;
  onEdit: (item: AiQueryItem) => void;
  onDelete: (item: AiQueryItem) => void;
  onNavigateToContentStudio?: (queryText: string, category: QueryCategory) => void;
}

export function QueryMonitoringView({
  monitoredQueries,
  onMonitoringToggle,
  onEdit,
  onDelete,
  onNavigateToContentStudio,
}: QueryMonitoringViewProps) {
  const [testingQueryId, setTestingQueryId] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, {
    score: number;
    citationLikelihood: string;
    topEngines: string[];
    recommendation: string;
  }>>({});

  const handleSimulateEngineCheck = async (queryItem: AiQueryItem) => {
    setTestingQueryId(queryItem.id);
    // Simulate real-time prompt telemetry check
    await new Promise((r) => setTimeout(r, 1200));

    const scores = [82, 88, 91, 78, 85, 94];
    const randomScore = scores[Math.floor(Math.random() * scores.length)];
    const likelihoods = ["High Citation Readiness", "Moderate Entity Footnote", "Strong Inverted Pyramid Candidate"];
    const randomLikelihood = likelihoods[Math.floor(Math.random() * likelihoods.length)];

    setTestResults((prev) => ({
      ...prev,
      [queryItem.id]: {
        score: randomScore,
        citationLikelihood: randomLikelihood,
        topEngines: ["Perplexity AI", "ChatGPT Search", "Google AI Overviews"],
        recommendation: `Add direct H2 with immediate 40-word definition to increase Perplexity and Google AI footnote capture.`,
      },
    }));
    setTestingQueryId(null);
  };

  const engines = [
    { name: "Google AI Overviews", icon: "🌐", color: "text-emerald-400 border-emerald-500/20 bg-emerald-500/10" },
    { name: "Perplexity AI", icon: "⚡", color: "text-cyan-400 border-cyan-500/20 bg-cyan-500/10" },
    { name: "ChatGPT Search", icon: "🤖", color: "text-indigo-400 border-indigo-500/20 bg-indigo-500/10" },
    { name: "Claude & Anthropic", icon: "🔮", color: "text-violet-400 border-violet-500/20 bg-violet-500/10" },
    { name: "Microsoft Copilot", icon: "🚀", color: "text-blue-400 border-blue-500/20 bg-blue-500/10" },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-950/40 via-slate-900 to-emerald-950/30 border border-indigo-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 mt-0.5">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">AI Search Watchlist Active</h3>
            <p className="text-xs text-slate-300 mt-0.5 max-w-xl">
              Monitored queries are evaluated against synthetic LLM citation models across Perplexity, ChatGPT, and Google AI Overviews.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-xs text-slate-400">Total Monitored Queries:</span>
            <div className="text-lg font-bold text-emerald-400">{monitoredQueries.length} Prompts</div>
          </div>
        </div>
      </div>

      {/* Engine Support Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-400 font-medium mr-1">Active Engine Coverage:</span>
        {engines.map((eng, idx) => (
          <div
            key={idx}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium ${eng.color}`}
          >
            <span>{eng.icon}</span>
            <span>{eng.name}</span>
          </div>
        ))}
      </div>

      {/* Monitored List */}
      {monitoredQueries.length === 0 ? (
        <div className="p-12 rounded-xl bg-slate-900/40 border border-dashed border-white/10 text-center space-y-3">
          <Activity className="w-8 h-8 text-slate-600 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-200">No Queries Added to Monitoring Yet</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Click "Add to Monitoring" on any generated or saved query to track AI search engine visibility, footnote citations, and brand mentions.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {monitoredQueries.map((queryItem) => {
            const testResult = testResults[queryItem.id];
            const isTesting = testingQueryId === queryItem.id;

            return (
              <div
                key={queryItem.id}
                id={`monitoring-row-${queryItem.id}`}
                className="p-4 rounded-xl bg-slate-900/80 border border-white/10 hover:border-emerald-500/30 transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="primary" size="sm" className="capitalize">
                        {queryItem.category}
                      </Badge>
                      <Badge variant="success" size="sm">
                        <Clock className="w-3 h-3 mr-1" /> {queryItem.monitoringFrequency || "weekly"}
                      </Badge>
                      {queryItem.location && (
                        <span className="text-[11px] text-slate-400 flex items-center gap-1">
                          📍 {queryItem.location}
                        </span>
                      )}
                    </div>

                    <h4 className="text-sm font-semibold text-white">
                      "{queryItem.query}"
                    </h4>

                    {queryItem.intent && (
                      <p className="text-xs text-slate-400">
                        <strong className="text-slate-300">Target Intent:</strong> {queryItem.intent}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleSimulateEngineCheck(queryItem)}
                      loading={isTesting}
                      className="text-xs py-1 px-2.5 h-8 border-indigo-500/30 text-indigo-300"
                      icon={<Play className="w-3 h-3 text-indigo-400" />}
                    >
                      {isTesting ? "Testing LLMs..." : "Simulate AI Test"}
                    </Button>

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onEdit(queryItem)}
                      className="p-1.5 h-8 text-slate-400 hover:text-white"
                      title="Edit query settings"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </Button>

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onMonitoringToggle(queryItem)}
                      className="text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 h-8 px-2"
                      title="Remove from monitoring"
                    >
                      Remove
                    </Button>
                  </div>
                </div>

                {/* Target Engines Chips */}
                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/5 text-[11px]">
                  <span className="text-slate-500">Monitored In:</span>
                  {(queryItem.monitoredEngines || ["Google AI", "Perplexity", "ChatGPT"]).map((eng, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-slate-300"
                    >
                      {eng}
                    </span>
                  ))}
                </div>

                {/* Simulated AI Result Banner if tested */}
                {testResult && (
                  <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        <span className="font-semibold text-emerald-300">
                          {testResult.citationLikelihood}
                        </span>
                      </div>
                      <Badge variant="success">
                        Citation Score: {testResult.score}/100
                      </Badge>
                    </div>
                    <p className="text-[11px] text-slate-300">
                      <strong>Optimization Action:</strong> {testResult.recommendation}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
