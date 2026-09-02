import React, { useState } from "react";
import {
  X,
  Printer,
  Download,
  FileCode,
  FileText,
  Sparkles,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  ListOrdered,
  Users,
  Bot,
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  BarChart3,
  Calendar,
  Layers,
  ArrowRight
} from "lucide-react";
import { AiVisibilityReport, ReportCriticalIssue, ReportOpportunity } from "../../types";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { generateStandaloneReportHtml } from "../../lib/reportHtmlExport";
import { useAgency } from "../../context/AgencyContext";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from "recharts";

interface ReportViewModalProps {
  report: AiVisibilityReport;
  onClose: () => void;
}

export function ReportViewModal({ report, onClose }: ReportViewModalProps) {
  const { whiteLabelSettings, isAgencyPlan } = useAgency();
  const [activeTab, setActiveTab] = useState<"overview" | "issues" | "opportunities" | "competitors" | "actions" | "roadmap">("overview");
  const [issueFilter, setIssueFilter] = useState<string>("all");

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-400";
    if (score >= 60) return "text-amber-400";
    return "text-rose-400";
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return "bg-emerald-500/10 border-emerald-500/20 text-emerald-400";
    if (score >= 60) return "bg-amber-500/10 border-amber-500/20 text-amber-400";
    return "bg-rose-500/10 border-rose-500/20 text-rose-400";
  };

  const scoreChartData = [
    { name: "AEO", score: report.aeoScore, full: 100 },
    { name: "GEO", score: report.geoScore, full: 100 },
    { name: "SEO", score: report.seoScore, full: 100 },
    { name: "Content", score: report.contentScore, full: 100 },
    { name: "Entity", score: report.entityScore, full: 100 },
    { name: "Schema", score: report.schemaScore, full: 100 },
    { name: "Local", score: report.localScore, full: 100 },
    { name: "Citation", score: report.citationReadiness, full: 100 },
  ];

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadHtml = () => {
    const htmlContent = generateStandaloneReportHtml(
      report,
      isAgencyPlan ? whiteLabelSettings || undefined : undefined
    );
    const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `AI-Visibility-Report-${report.domain}-${report.month}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `AI-Visibility-Report-${report.domain}-${report.month}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredIssues = issueFilter === "all"
    ? report.criticalIssues
    : report.criticalIssues.filter((i) => i.category.toLowerCase() === issueFilter.toLowerCase());

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto print:p-0 print:static print:bg-white print:z-0">
      <div className="relative w-full max-w-6xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col my-auto max-h-[92vh] print:max-h-none print:border-none print:shadow-none print:bg-white print:text-slate-900">
        
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 border-b border-slate-800 bg-slate-950/50 print:bg-white print:border-b-2 print:border-slate-300">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Monthly AI Visibility Report
              </span>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-500" /> {report.monthLabel}
              </span>
              {!report.hasRealAuditData && (
                <span className="text-[11px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  Initial Scan Data
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2 print:text-slate-900">
              {report.domain}
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-wrap print:hidden">
            <Button
              variant="secondary"
              size="sm"
              onClick={handlePrint}
              icon={<Printer className="w-3.5 h-3.5" />}
              title="Print formatted document or save as PDF"
            >
              Print / PDF
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleDownloadHtml}
              icon={<FileCode className="w-3.5 h-3.5" />}
              title="Download standalone styled HTML file"
            >
              HTML Export
            </Button>
            <Button
              variant="glow"
              size="sm"
              onClick={handleDownloadJson}
              icon={<Download className="w-3.5 h-3.5" />}
              title="Export complete raw report JSON"
            >
              JSON Data
            </Button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 px-6 pt-3 border-b border-slate-800 bg-slate-950/20 overflow-x-auto print:hidden">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "overview"
                ? "text-indigo-400 border-indigo-500 bg-indigo-500/5"
                : "text-slate-400 border-transparent hover:text-slate-200"
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" /> Executive Scores & Summary
          </button>
          <button
            onClick={() => setActiveTab("issues")}
            className={`px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "issues"
                ? "text-indigo-400 border-indigo-500 bg-indigo-500/5"
                : "text-slate-400 border-transparent hover:text-slate-200"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" /> Critical Issues ({report.criticalIssues.length})
          </button>
          <button
            onClick={() => setActiveTab("opportunities")}
            className={`px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "opportunities"
                ? "text-indigo-400 border-indigo-500 bg-indigo-500/5"
                : "text-slate-400 border-transparent hover:text-slate-200"
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" /> Opportunities ({report.opportunities.length})
          </button>
          <button
            onClick={() => setActiveTab("competitors")}
            className={`px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "competitors"
                ? "text-indigo-400 border-indigo-500 bg-indigo-500/5"
                : "text-slate-400 border-transparent hover:text-slate-200"
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Competitor Analysis
          </button>
          <button
            onClick={() => setActiveTab("actions")}
            className={`px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "actions"
                ? "text-indigo-400 border-indigo-500 bg-indigo-500/5"
                : "text-slate-400 border-transparent hover:text-slate-200"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" /> Completed Actions ({report.completedActions.length})
          </button>
          <button
            onClick={() => setActiveTab("roadmap")}
            className={`px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "roadmap"
                ? "text-indigo-400 border-indigo-500 bg-indigo-500/5"
                : "text-slate-400 border-transparent hover:text-slate-200"
            }`}
          >
            <ListOrdered className="w-3.5 h-3.5" /> Next Steps Roadmap ({report.recommendedNextSteps.length})
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 print:overflow-visible print:p-0 print:space-y-6">

          {/* OVERVIEW TAB */}
          {(activeTab === "overview" || window.matchMedia?.("print").matches) && (
            <div className="space-y-6">
              
              {/* Top Overall Score & Executive Summary Card */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Overall Score Box */}
                <div className="p-6 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col justify-between items-center text-center relative overflow-hidden">
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Overall AI Visibility Score</span>
                    <div className="flex items-center justify-center gap-2 mt-2">
                      <span className={`text-6xl font-black tracking-tight ${getScoreColor(report.overallScore)}`}>
                        {report.overallScore}
                      </span>
                      <span className="text-xl font-bold text-slate-500">/100</span>
                    </div>
                    {report.overallDelta !== undefined && (
                      <div className="flex items-center justify-center gap-1 text-xs font-bold mt-1">
                        {report.overallDelta >= 0 ? (
                          <span className="text-emerald-400 flex items-center gap-0.5">
                            <TrendingUp className="w-3.5 h-3.5" /> +{report.overallDelta} MoM
                          </span>
                        ) : (
                          <span className="text-rose-400 flex items-center gap-0.5">
                            <TrendingDown className="w-3.5 h-3.5" /> {report.overallDelta} MoM
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Summary status pill */}
                  <div className="w-full mt-4 pt-4 border-t border-slate-800/80">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full border ${getScoreBg(report.overallScore)}`}>
                      {report.overallScore >= 80 ? "Optimal AI Visibility" : report.overallScore >= 60 ? "Moderate Visibility" : "Critical Optimization Required"}
                    </span>
                  </div>
                </div>

                {/* Executive Summary Box */}
                <div className="lg:col-span-2 p-6 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-indigo-400" /> Executive Summary
                    </h3>
                    <Badge variant="primary">{report.monthLabel}</Badge>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {report.executiveSummary}
                  </p>

                  {/* Signals mini-strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-800/80">
                    <div className="p-2 rounded bg-slate-900 border border-slate-800 text-center">
                      <div className="text-xs font-bold text-white">{report.keyMetrics.totalAuditsRun}</div>
                      <div className="text-[10px] text-slate-400">Total Audits</div>
                    </div>
                    <div className="p-2 rounded bg-slate-900 border border-slate-800 text-center">
                      <div className="text-xs font-bold text-white">{report.keyMetrics.discoveredPagesCount}</div>
                      <div className="text-[10px] text-slate-400">Pages Analyzed</div>
                    </div>
                    <div className="p-2 rounded bg-slate-900 border border-slate-800 text-center">
                      <div className="text-xs font-bold text-white">{report.keyMetrics.schemasDetectedCount}</div>
                      <div className="text-[10px] text-slate-400">Schemas Detected</div>
                    </div>
                    <div className="p-2 rounded bg-slate-900 border border-slate-800 text-center">
                      <div className="text-xs font-bold text-white">{report.keyMetrics.observedCitationRate !== null ? `${report.keyMetrics.observedCitationRate}%` : "N/A"}</div>
                      <div className="text-[10px] text-slate-400">Observed Citations</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Crawler Bot Authorization Status */}
              <div className="p-5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                    <Bot className="w-4 h-4 text-indigo-400" /> AI Crawler Bot Accessibility & Robots Authorization
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    {report.aiCrawlerAccess.robotsTxtFound ? "robots.txt verified" : "no robots.txt restrictions"}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-300 font-medium">OpenAI GPTBot</span>
                    {report.aiCrawlerAccess.gptBot ? (
                      <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> Allowed</span>
                    ) : (
                      <span className="text-[11px] font-bold text-rose-400 flex items-center gap-1"><ShieldAlert className="w-3.5 h-3.5" /> Blocked</span>
                    )}
                  </div>
                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-300 font-medium">ClaudeBot</span>
                    {report.aiCrawlerAccess.claudeBot ? (
                      <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> Allowed</span>
                    ) : (
                      <span className="text-[11px] font-bold text-rose-400 flex items-center gap-1"><ShieldAlert className="w-3.5 h-3.5" /> Blocked</span>
                    )}
                  </div>
                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-300 font-medium">PerplexityBot</span>
                    {report.aiCrawlerAccess.perplexityBot ? (
                      <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> Allowed</span>
                    ) : (
                      <span className="text-[11px] font-bold text-rose-400 flex items-center gap-1"><ShieldAlert className="w-3.5 h-3.5" /> Blocked</span>
                    )}
                  </div>
                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-300 font-medium">Google Extended</span>
                    {report.aiCrawlerAccess.googleExtended ? (
                      <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> Allowed</span>
                    ) : (
                      <span className="text-[11px] font-bold text-rose-400 flex items-center gap-1"><ShieldAlert className="w-3.5 h-3.5" /> Blocked</span>
                    )}
                  </div>
                </div>
              </div>

              {/* 8 Core Optimization Pillars Grid */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-400" /> Core AI Optimization Score Breakdown
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* AEO Score */}
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-300">AEO (Answer Engine)</span>
                      <span className={`text-xl font-extrabold ${getScoreColor(report.aeoScore)}`}>{report.aeoScore}</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div className={`h-full ${report.aeoScore >= 80 ? "bg-emerald-500" : report.aeoScore >= 60 ? "bg-amber-500" : "bg-rose-500"}`} style={{ width: `${report.aeoScore}%` }} />
                    </div>
                    <p className="text-[11px] text-slate-400">Direct answer paragraphs, definition formats & FAQ schema</p>
                  </div>

                  {/* GEO Score */}
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-300">GEO (Generative Engine)</span>
                      <span className={`text-xl font-extrabold ${getScoreColor(report.geoScore)}`}>{report.geoScore}</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div className={`h-full ${report.geoScore >= 80 ? "bg-emerald-500" : report.geoScore >= 60 ? "bg-amber-500" : "bg-rose-500"}`} style={{ width: `${report.geoScore}%` }} />
                    </div>
                    <p className="text-[11px] text-slate-400">Entity clarity, brand positioning & topical coverage</p>
                  </div>

                  {/* SEO Score */}
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-300">SEO & Technical</span>
                      <span className={`text-xl font-extrabold ${getScoreColor(report.seoScore)}`}>{report.seoScore}</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div className={`h-full ${report.seoScore >= 80 ? "bg-emerald-500" : report.seoScore >= 60 ? "bg-amber-500" : "bg-rose-500"}`} style={{ width: `${report.seoScore}%` }} />
                    </div>
                    <p className="text-[11px] text-slate-400">Technical crawlability, speed, meta tags & canonicals</p>
                  </div>

                  {/* Content Score */}
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-300">Content & Depth</span>
                      <span className={`text-xl font-extrabold ${getScoreColor(report.contentScore)}`}>{report.contentScore}</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div className={`h-full ${report.contentScore >= 80 ? "bg-emerald-500" : report.contentScore >= 60 ? "bg-amber-500" : "bg-rose-500"}`} style={{ width: `${report.contentScore}%` }} />
                    </div>
                    <p className="text-[11px] text-slate-400">Semantic word depth, AI readability & heading hierarchy</p>
                  </div>

                  {/* Entity Score */}
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-300">Entity & Brand Clarity</span>
                      <span className={`text-xl font-extrabold ${getScoreColor(report.entityScore)}`}>{report.entityScore}</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div className={`h-full ${report.entityScore >= 80 ? "bg-emerald-500" : report.entityScore >= 60 ? "bg-amber-500" : "bg-rose-500"}`} style={{ width: `${report.entityScore}%` }} />
                    </div>
                    <p className="text-[11px] text-slate-400">Brand disambiguation, sameAs profiles & knowledge signals</p>
                  </div>

                  {/* Schema Score */}
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-300">Schema Health</span>
                      <span className={`text-xl font-extrabold ${getScoreColor(report.schemaScore)}`}>{report.schemaScore}</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div className={`h-full ${report.schemaScore >= 80 ? "bg-emerald-500" : report.schemaScore >= 60 ? "bg-amber-500" : "bg-rose-500"}`} style={{ width: `${report.schemaScore}%` }} />
                    </div>
                    <p className="text-[11px] text-slate-400">JSON-LD validity, missing opportunities & review signals</p>
                  </div>

                  {/* Local Score */}
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-300">Local Presence</span>
                      <span className={`text-xl font-extrabold ${getScoreColor(report.localScore)}`}>{report.localScore}</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div className={`h-full ${report.localScore >= 80 ? "bg-emerald-500" : report.localScore >= 60 ? "bg-amber-500" : "bg-rose-500"}`} style={{ width: `${report.localScore}%` }} />
                    </div>
                    <p className="text-[11px] text-slate-400">NAP address, local schema & geo query relevance</p>
                  </div>

                  {/* Citation Readiness */}
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-300">Citation Readiness</span>
                      <span className={`text-xl font-extrabold ${getScoreColor(report.citationReadiness)}`}>{report.citationReadiness}</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div className={`h-full ${report.citationReadiness >= 80 ? "bg-emerald-500" : report.citationReadiness >= 60 ? "bg-amber-500" : "bg-rose-500"}`} style={{ width: `${report.citationReadiness}%` }} />
                    </div>
                    <p className="text-[11px] text-slate-400">Verifiable data statistics, footnotes & quote formatting</p>
                  </div>
                </div>
              </div>

              {/* Visual Radar & Bar Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="p-5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Optimization Pillar Balance (Spider Radar)
                  </h4>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={scoreChartData}>
                        <PolarGrid stroke="#334155" />
                        <PolarAngleAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" />
                        <Radar name="Score" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Score Distribution (0-100 Benchmark)
                  </h4>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={scoreChartData} layout="vertical" margin={{ left: 10, right: 20 }}>
                        <XAxis type="number" domain={[0, 100]} stroke="#64748b" tick={{ fontSize: 11 }} />
                        <YAxis type="category" dataKey="name" stroke="#94a3b8" tick={{ fontSize: 11 }} width={60} />
                        <Tooltip
                          contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", fontSize: "12px" }}
                          formatter={(val: any) => [`${val}/100`, "Score"]}
                        />
                        <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                          {scoreChartData.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={entry.score >= 80 ? "#10b981" : entry.score >= 60 ? "#f59e0b" : "#ef4444"}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* ISSUES TAB */}
          {(activeTab === "issues" || window.matchMedia?.("print").matches) && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-white">Critical Issues & Diagnostic Bottlenecks</h3>
                  <p className="text-xs text-slate-400">Issues detected in stored audits that obstruct AI indexation and citation generation.</p>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap print:hidden">
                  {["all", "Robots", "Schema", "AEO", "GEO", "Technical"].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setIssueFilter(cat)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                        issueFilter.toLowerCase() === cat.toLowerCase()
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-800 text-slate-400 hover:text-white"
                      }`}
                    >
                      {cat === "all" ? "All Issues" : cat}
                    </button>
                  ))}
                </div>
              </div>

              {filteredIssues.length === 0 ? (
                <div className="p-8 text-center bg-slate-950/40 rounded-xl border border-slate-800 text-xs text-slate-400">
                  No matching critical issues found in this category.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredIssues.map((issue) => (
                    <div
                      key={issue.id}
                      className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-rose-500/30 transition-all space-y-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                              issue.severity === "critical" ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            }`}>
                              {issue.severity}
                            </span>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{issue.category}</span>
                          </div>
                          <h4 className="text-sm font-bold text-white">{issue.title}</h4>
                        </div>
                      </div>

                      <p className="text-xs text-slate-300">{issue.description}</p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800/60 text-xs">
                        <div>
                          <span className="text-[11px] font-semibold text-rose-400">Impact: </span>
                          <span className="text-slate-400">{issue.impact}</span>
                        </div>
                        <div>
                          <span className="text-[11px] font-semibold text-emerald-400">Fix: </span>
                          <span className="text-slate-300">{issue.recommendedFix}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* OPPORTUNITIES TAB */}
          {(activeTab === "opportunities" || window.matchMedia?.("print").matches) && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-white">High-Impact Growth Opportunities</h3>
                <p className="text-xs text-slate-400">Strategic optimizations to increase share of voice and citation frequency across AI engines.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {report.opportunities.map((opp) => (
                  <div
                    key={opp.id}
                    className="p-5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/30 transition-all flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          {opp.category}
                        </span>
                        <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                          {opp.potentialGain}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white">{opp.title}</h4>
                      <p className="text-xs text-slate-400">{opp.description}</p>
                    </div>

                    <div className="space-y-1.5 pt-3 border-t border-slate-800/80">
                      <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">Action Steps:</span>
                      <ul className="space-y-1 text-xs text-slate-300">
                        {opp.actionableSteps.map((step, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-indigo-400 font-bold">•</span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* COMPETITORS TAB */}
          {(activeTab === "competitors" || window.matchMedia?.("print").matches) && (
            <div className="space-y-5">
              <div>
                <h3 className="text-base font-bold text-white">Competitor Benchmarking & Gap Analysis</h3>
                <p className="text-xs text-slate-400">Head-to-head visibility metrics and share of voice observations.</p>
              </div>

              {/* Summary card */}
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider">Competitive Executive Summary</span>
                <p className="text-xs text-slate-300 leading-relaxed">{report.competitorAnalysis.summary}</p>
              </div>

              {/* Tracked competitors table */}
              {report.competitorAnalysis.trackedCompetitors.length > 0 && (
                <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Tracked Competitor Domains</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400">
                          <th className="pb-2 font-semibold">Competitor</th>
                          <th className="pb-2 font-semibold">Domain</th>
                          <th className="pb-2 font-semibold">Visibility Score</th>
                          <th className="pb-2 font-semibold">Share of Voice</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {report.competitorAnalysis.trackedCompetitors.map((c, idx) => (
                          <tr key={idx} className="hover:bg-slate-900/40">
                            <td className="py-2.5 font-bold text-white">{c.name}</td>
                            <td className="py-2.5 text-slate-400">{c.domain}</td>
                            <td className="py-2.5 text-indigo-400 font-bold">{c.aiVisibilityScore ? `${c.aiVisibilityScore}/100` : "Tracked"}</td>
                            <td className="py-2.5 text-slate-300 font-semibold">{c.shareOfVoice !== undefined ? `${c.shareOfVoice}%` : "Observed"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Strengths & Weaknesses comparison */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                  <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Your Competitive Strengths
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {report.competitorAnalysis.strengthsVsCompetitors.map((s, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-emerald-400 font-bold">•</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                  <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" /> Competitor Advantages & Weaknesses
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {report.competitorAnalysis.weaknessesVsCompetitors.map((w, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-rose-400 font-bold">•</span>
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* COMPLETED ACTIONS TAB */}
          {(activeTab === "actions" || window.matchMedia?.("print").matches) && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-white">Completed Actions & Deployed Assets</h3>
                <p className="text-xs text-slate-400">Verified optimization tasks, generated schema files, and published direct answers recorded in this period.</p>
              </div>

              {report.completedActions.length === 0 ? (
                <div className="p-8 text-center bg-slate-950/40 rounded-xl border border-slate-800 text-xs text-slate-400">
                  No completed action items logged yet. Mark tasks completed in GEO or Question Hub to populate this audit log.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {report.completedActions.map((act) => (
                    <div
                      key={act.id}
                      className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-4"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span className="text-xs font-bold text-white">{act.title}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400">{act.category}</span>
                        </div>
                        {act.description && <p className="text-[11px] text-slate-400 ml-6">{act.description}</p>}
                      </div>
                      <span className="text-[11px] text-slate-500 whitespace-nowrap shrink-0">
                        {new Date(act.completedDate).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ROADMAP TAB */}
          {(activeTab === "roadmap" || window.matchMedia?.("print").matches) && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-white">Recommended Next Steps Roadmap</h3>
                <p className="text-xs text-slate-400">Prioritized implementation plan tailored to your lowest score bottlenecks and highest-impact citation opportunities.</p>
              </div>

              <div className="space-y-3.5">
                {report.recommendedNextSteps.map((step, idx) => (
                  <div
                    key={step.id}
                    className="p-5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-full bg-indigo-600/20 text-indigo-400 font-black text-xs flex items-center justify-center border border-indigo-500/30 shrink-0">
                          {idx + 1}
                        </span>
                        <h4 className="text-sm font-bold text-white">{step.title}</h4>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                          step.priority === "Urgent" ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        }`}>
                          {step.priority} Priority
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          {step.estimatedEffort}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {step.expectedImpact}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300">{step.description}</p>

                    <div className="p-3 rounded-lg bg-slate-900 border border-slate-800/80 space-y-1.5">
                      <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">Step-by-Step Implementation:</span>
                      <ol className="space-y-1 text-xs text-slate-300 list-decimal list-inside">
                        {step.stepByStep.map((s, sIdx) => (
                          <li key={sIdx} className="leading-relaxed">{s}</li>
                        ))}
                      </ol>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Footer info strip */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-950/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-500 print:hidden">
          <span>Grounded on actual stored audits, crawler extracted signals, and observed conversational AI queries.</span>
          <span>Spark AI Visibility Report Engine</span>
        </div>

      </div>
    </div>
  );
}
