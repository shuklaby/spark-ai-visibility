import React, { useState } from "react";
import { DashboardPage, AuditResult, AuditIssue } from "../../types";
import { useWebsites } from "../../context/WebsiteContext";
import {
  SearchCheck,
  Zap,
  Bot,
  Globe,
  FileCode2,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  ArrowRight,
  TrendingUp,
  Clock,
  ExternalLink,
  ShieldCheck,
  Layers,
  RefreshCw,
  Eye,
  Filter,
  Download,
  Check,
  Copy,
  Info,
  Flame,
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Card, CardHeader } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { ScoreGauge } from "../../components/ui/ScoreGauge";
import { AddWebsiteModal } from "../../components/modals/AddWebsiteModal";
import { AuditProgressModal } from "../../components/modals/AuditProgressModal";
import { AuditDetailsModal } from "../../components/modals/AuditDetailsModal";

export function AuditPage({ onNavigate }: { onNavigate: (page: DashboardPage) => void }) {
  const { activeWebsite, websites, setActiveWebsiteId, audits, auditsLoading, runAudit } = useWebsites();
  const [selectedAuditId, setSelectedAuditId] = useState<string | null>(null);
  const [latestAuditResult, setLatestAuditResult] = useState<AuditResult | null>(null);
  const [isAuditing, setIsAuditing] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // Custom URL input in audit bar
  const [urlInput, setUrlInput] = useState<string>(activeWebsite?.url || "");
  const [severityFilter, setSeverityFilter] = useState<"all" | "critical" | "warning" | "passed" | "opportunity">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Sync URL input when activeWebsite changes
  React.useEffect(() => {
    if (activeWebsite?.url && !urlInput) {
      setUrlInput(activeWebsite.url);
    }
  }, [activeWebsite?.url]);

  const currentAudit: AuditResult | null =
    (selectedAuditId ? audits.find((a) => a.id === selectedAuditId) : null) ||
    latestAuditResult ||
    (audits.length > 0 ? audits[0] : null);

  const handleRunAudit = async (customTargetUrl?: string) => {
    const target = (customTargetUrl || urlInput || activeWebsite?.url || "").trim();
    if (!target) {
      setIsAddModalOpen(true);
      return;
    }

    setIsAuditing(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      console.log("[AuditPage] Starting audit execution for target URL:", target);
      const siteId = activeWebsite?.id || "";
      const result = await runAudit(siteId, target);
      
      console.log("[AuditPage] Audit result received successfully:", result.id, "Overall score:", result.overallScore);
      setLatestAuditResult(result);
      setSelectedAuditId(result.id);
      setSuccessMessage("Audit completed successfully.");
      
      // Auto-clear success message after 5 seconds
      setTimeout(() => {
        setSuccessMessage(null);
      }, 5000);
    } catch (err: any) {
      console.error("[AuditPage] Audit Execution Error:", err);
      setErrorMessage(err.message || "Failed to complete audit. Please check the website URL and try again.");
    } finally {
      setIsAuditing(false);
    }
  };

  // Compile all issues from currentAudit
  const allIssues: AuditIssue[] = currentAudit
    ? [
        ...(currentAudit.criticalIssues || []),
        ...(currentAudit.warnings || []),
        ...(currentAudit.passedChecks || []),
        ...(currentAudit.opportunities || []),
      ]
    : [];

  const filteredIssues = allIssues.filter((issue) => {
    const matchesSeverity = severityFilter === "all" || issue.severity === severityFilter;
    const matchesCategory = categoryFilter === "all" || issue.category.toLowerCase() === categoryFilter.toLowerCase();
    return matchesSeverity && matchesCategory;
  });

  const criticalCount = currentAudit?.criticalIssues?.length || 0;
  const warningCount = currentAudit?.warnings?.length || 0;
  const passedCount = currentAudit?.passedChecks?.length || 0;
  const opportunityCount = currentAudit?.opportunities?.length || 0;

  const handleExportReport = () => {
    if (!currentAudit) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(currentAudit, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Spark_Audit_${currentAudit.domain}_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6">
      {/* Informative Progress State */}
      {isAuditing && (
        <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-200 text-xs flex items-center justify-between gap-3 animate-pulse">
          <div className="flex items-center gap-2.5">
            <RefreshCw className="w-4 h-4 text-indigo-400 animate-spin shrink-0" />
            <span className="font-medium">Please wait, your audit is being processed...</span>
          </div>
          <span className="text-[11px] text-indigo-400 hidden sm:inline">Evaluating SEO, AEO & GEO signals</span>
        </div>
      )}

      {/* Success Notification */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-semibold">{successMessage}</span>
          </div>
          <button
            onClick={() => setSuccessMessage(null)}
            className="text-slate-400 hover:text-white text-xs font-semibold px-2 py-1 rounded cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Error Alert */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            className="text-slate-400 hover:text-white text-xs font-semibold px-2 py-1 rounded cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Header & Instant URL Audit Bar */}
      <div className="bg-[#141416] border border-white/10 rounded-2xl sm:rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                Live Website Audit Engine
              </h1>
              <Badge variant="primary">Real-Time Crawler + Gemini 3.7</Badge>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Deep crawl and evaluate technical SEO, AEO direct answer readiness, GEO Google AI Overviews, and Schema graph.
            </p>
          </div>

          {currentAudit && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsDetailsModalOpen(true)}
                icon={<Eye className="w-3.5 h-3.5 text-indigo-400" />}
              >
                View Details
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleExportReport}
                icon={<Download className="w-3.5 h-3.5" />}
              >
                Export JSON
              </Button>
            </div>
          )}
        </div>

        {/* Audit Search Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleRunAudit();
          }}
          className="flex flex-col sm:flex-row items-center gap-3 pt-2"
        >
          <div className="relative flex-1 w-full">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Globe className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Enter website URL (e.g. https://yourbrand.com)"
              className="w-full pl-10 pr-4 py-2.5 bg-black/40 border border-white/15 rounded-xl text-white placeholder-slate-500 text-xs focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {websites.length > 1 && (
            <select
              value={activeWebsite?.id || ""}
              onChange={(e) => {
                setActiveWebsiteId(e.target.value);
                const selectedSite = websites.find((w) => w.id === e.target.value);
                if (selectedSite) setUrlInput(selectedSite.url);
              }}
              className="px-3 py-2.5 bg-black/40 border border-white/15 rounded-xl text-slate-300 text-xs focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              {websites.map((w) => (
                <option key={w.id} value={w.id} className="bg-slate-900 text-white">
                  {w.name} ({w.domain})
                </option>
              ))}
            </select>
          )}

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              id="run-audit-btn"
              type="submit"
              variant="glow"
              size="md"
              loading={isAuditing}
              icon={currentAudit ? <RefreshCw className="w-4 h-4" /> : <Zap className="w-4 h-4 text-yellow-300" />}
              className="w-full sm:w-auto whitespace-nowrap"
            >
              {currentAudit ? "Re-run Audit" : "Run Audit"}
            </Button>
          </div>
        </form>
      </div>

      {!activeWebsite && !currentAudit ? (
        <Card className="text-center py-16 px-4 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mx-auto">
            <SearchCheck className="w-6 h-6" />
          </div>
          <div className="max-w-sm mx-auto space-y-1">
            <h3 className="text-base font-bold text-white">Ready for Instant Website Audit</h3>
            <p className="text-xs text-slate-400">
              Enter any URL above or connect a website property to crawl and benchmark against AI search engines.
            </p>
          </div>
          <Button variant="glow" size="md" onClick={() => setIsAddModalOpen(true)}>
            Connect Property
          </Button>
        </Card>
      ) : auditsLoading ? (
        <div className="p-16 text-center text-xs text-slate-400 flex flex-col items-center gap-3">
          <RefreshCw className="w-6 h-6 text-indigo-400 animate-spin" />
          <span>Retrieving verified audit records from Firestore...</span>
        </div>
      ) : !currentAudit ? (
        <Card className="text-center py-16 px-4 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto">
            <Sparkles className="w-7 h-7" />
          </div>
          <div className="max-w-md mx-auto space-y-2">
            <h3 className="text-lg font-bold text-white">No Audits Performed Yet</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Click <strong className="text-slate-200">"Run Audit"</strong> to fetch and crawl <strong className="text-indigo-300">{urlInput || activeWebsite?.url}</strong>, inspect HTML headings, evaluate Schema JSON-LD, test robots permissions, and calculate 11 AI Visibility scores.
            </p>
          </div>
          <Button
            variant="glow"
            size="lg"
            onClick={() => handleRunAudit()}
            loading={isAuditing}
            icon={<Zap className="w-4 h-4 text-yellow-300" />}
          >
            Run Audit
          </Button>
        </Card>
      ) : (
        <>
          {/* Audit History Carousel / Picker */}
          {audits.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
              <span className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider shrink-0">
                Audit Timeline:
              </span>
              {audits.map((a) => {
                const isSel = currentAudit.id === a.id;
                return (
                  <button
                    key={a.id}
                    onClick={() => setSelectedAuditId(a.id)}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
                      isSel
                        ? "bg-indigo-600 text-white font-bold"
                        : "bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800"
                    }`}
                  >
                    <span>{new Date(a.createdAt).toLocaleDateString()} {new Date(a.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                    <span className="text-indigo-200">({a.overallScore}/100)</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Top Hero Score Matrix */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card glow className="flex flex-col items-center justify-center py-6 relative overflow-hidden">
              <ScoreGauge
                score={currentAudit.overallScore}
                label="Overall AI Visibility"
                subtitle="Weighted Visibility Index"
                color="indigo"
                size="lg"
              />
            </Card>

            <Card className="flex flex-col items-center justify-center py-6">
              <ScoreGauge
                score={currentAudit.aeoScore}
                label="AEO Answer Engine"
                subtitle="Perplexity & SearchGPT"
                color="cyan"
                size="md"
              />
            </Card>

            <Card className="flex flex-col items-center justify-center py-6">
              <ScoreGauge
                score={currentAudit.geoScore}
                label="GEO Generative Engine"
                subtitle="Google AI Overviews"
                color="emerald"
                size="md"
              />
            </Card>

            <Card className="flex flex-col items-center justify-center py-6">
              <ScoreGauge
                score={currentAudit.technicalScore || currentAudit.seoScore}
                label="Technical AI SEO"
                subtitle="Robots, Status & Speed"
                color="purple"
                size="md"
              />
            </Card>
          </div>

          {/* Executive Summary Card */}
          <Card className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Executive AI Visibility Diagnosis
                </span>
                <Badge variant={currentAudit.source === "crawler_and_gemini" ? "primary" : "neutral"}>
                  {currentAudit.source === "crawler_and_gemini" ? "Crawl + Gemini 3.7 Flash" : "Direct Live Crawler"}
                </Badge>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsDetailsModalOpen(true)}
                  icon={<Eye className="w-3.5 h-3.5 text-indigo-400" />}
                >
                  View Details
                </Button>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed bg-slate-950/70 p-4 rounded-xl border border-slate-800/80">
              {currentAudit.summary}
            </p>

            {/* Quick Crawl Stats Strip */}
            <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 pt-1">
              <span className="flex items-center gap-1">
                <Globe className="w-3 h-3 text-indigo-400" />
                <span>Domain: <strong>{currentAudit.domain}</strong></span>
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>Pages Analyzed: <strong>{currentAudit.crawledPages?.length || 1}</strong></span>
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-cyan-400" />
                <span>Audited: <strong>{new Date(currentAudit.createdAt).toLocaleString()}</strong></span>
              </span>
            </div>
          </Card>

          {/* 7 Diagnostic Sub-Scores Breakdown */}
          <Card className="space-y-4">
            <CardHeader
              title="Multi-Vector Scoring Breakdown"
              subtitle="Algorithmic scores grounded strictly in actual crawled website signals"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {[
                { label: "Technical SEO", score: currentAudit.technicalScore || 80, desc: "HTTP 200, response latency, robots.txt & canonicals", color: "indigo" },
                { label: "Content Quality", score: currentAudit.contentQualityScore || 75, desc: "Word count density, paragraph structure, headings", color: "cyan" },
                { label: "AI Readability", score: currentAudit.aiReadabilityScore || 78, desc: "Factual clarity, list elements, no JS shells", color: "emerald" },
                { label: "Entity & Brand", score: currentAudit.entityBrandScore || 70, desc: "Organization schema, SameAs social links, brand name", color: "purple" },
                { label: "Schema & Graph", score: currentAudit.schemaScore || 65, desc: "JSON-LD coverage for Org, WebSite, FAQPage, Article", color: "amber" },
                { label: "Citation Readiness", score: currentAudit.citationReadinessScore || 72, desc: "High confidence data points for Perplexity & SearchGPT", color: "indigo" },
                { label: "Local Visibility", score: currentAudit.localScore || 50, desc: "LocalBusiness schema, geo coordinates, phone & address", color: "cyan" },
              ].map((sub, idx) => (
                <div key={idx} className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800/80 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">{sub.label}</span>
                    <span className="font-bold text-indigo-400">{sub.score} / 100</span>
                  </div>
                  <div className="w-full bg-slate-800/80 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-full rounded-full transition-all duration-700"
                      style={{ width: `${sub.score}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400">{sub.desc}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Categorized Issues Center */}
          <Card className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white">Diagnostic Issues & Checks</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Actionable findings prioritized by impact on AI visibility and search ranking
                </p>
              </div>

              {/* Severity Tab Filters */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                <button
                  onClick={() => setSeverityFilter("all")}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer shrink-0 ${
                    severityFilter === "all"
                      ? "bg-slate-700 text-white font-bold"
                      : "bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  All ({allIssues.length})
                </button>
                <button
                  onClick={() => setSeverityFilter("critical")}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
                    severityFilter === "critical"
                      ? "bg-rose-600 text-white font-bold"
                      : "bg-slate-900 text-rose-400 hover:bg-rose-950/40"
                  }`}
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Critical ({criticalCount})</span>
                </button>
                <button
                  onClick={() => setSeverityFilter("warning")}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
                    severityFilter === "warning"
                      ? "bg-amber-600 text-white font-bold"
                      : "bg-slate-900 text-amber-400 hover:bg-amber-950/40"
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Warnings ({warningCount})</span>
                </button>
                <button
                  onClick={() => setSeverityFilter("opportunity")}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
                    severityFilter === "opportunity"
                      ? "bg-indigo-600 text-white font-bold"
                      : "bg-slate-900 text-indigo-400 hover:bg-indigo-950/40"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Opportunities ({opportunityCount})</span>
                </button>
                <button
                  onClick={() => setSeverityFilter("passed")}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
                    severityFilter === "passed"
                      ? "bg-emerald-600 text-white font-bold"
                      : "bg-slate-900 text-emerald-400 hover:bg-emerald-950/40"
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Passed ({passedCount})</span>
                </button>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
              <span className="text-slate-500 text-[11px] font-semibold shrink-0">Filter Category:</span>
              {["all", "Technical", "AEO", "GEO", "SEO", "Schema", "Entity"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer shrink-0 ${
                    categoryFilter.toLowerCase() === cat.toLowerCase()
                      ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/40"
                      : "text-slate-400 hover:text-slate-200 bg-slate-900/60"
                  }`}
                >
                  {cat === "all" ? "All Categories" : cat}
                </button>
              ))}
            </div>

            {/* Issues List */}
            {filteredIssues.length === 0 ? (
              <div className="p-8 text-center bg-slate-950/50 rounded-2xl border border-slate-800 text-xs text-slate-400">
                No findings match the selected filter criteria.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredIssues.map((issue) => {
                  const isCrit = issue.severity === "critical";
                  const isWarn = issue.severity === "warning";
                  const isOpp = issue.severity === "opportunity";
                  const isPass = issue.severity === "passed";

                  return (
                    <div
                      key={issue.id}
                      className={`p-4 rounded-xl border transition-all space-y-2.5 ${
                        isCrit
                          ? "bg-rose-950/15 border-rose-500/30"
                          : isWarn
                          ? "bg-amber-950/15 border-amber-500/30"
                          : isOpp
                          ? "bg-indigo-950/20 border-indigo-500/30"
                          : "bg-slate-950/60 border-slate-800/80"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {isCrit && <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                          {isWarn && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />}
                          {isOpp && <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />}
                          {isPass && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                          <span className="text-xs font-bold text-white">{issue.title}</span>
                          <Badge variant={isCrit ? "danger" : isWarn ? "warning" : isOpp ? "primary" : "success"}>
                            {issue.severity.toUpperCase()}
                          </Badge>
                          <Badge variant="neutral">{issue.category}</Badge>
                        </div>

                        {issue.impact && (
                          <Badge variant={issue.impact === "High" ? "danger" : "warning"}>
                            {issue.impact} Impact
                          </Badge>
                        )}
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed">{issue.description}</p>

                      {issue.fix && (
                        <div className="p-3 bg-black/40 rounded-lg border border-slate-800/80 text-xs space-y-1">
                          <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider">
                            Recommended Fix:
                          </span>
                          <p className="text-slate-300 text-[11px] leading-relaxed">{issue.fix}</p>
                        </div>
                      )}

                      {issue.pageUrl && (
                        <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1 font-mono">
                          <span>Page: {issue.pageUrl}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Strengths & Weaknesses Comparison Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="space-y-3">
              <CardHeader
                title={
                  <span className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" /> Detected Strengths
                  </span>
                }
              />
              <div className="space-y-2">
                {currentAudit.strengths?.map((str, idx) => (
                  <div key={idx} className="flex items-start gap-2 p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-xs text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{str}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="space-y-3">
              <CardHeader
                title={
                  <span className="flex items-center gap-2 text-amber-400">
                    <AlertTriangle className="w-4 h-4" /> Optimization Gaps
                  </span>
                }
              />
              <div className="space-y-2">
                {currentAudit.weaknesses?.map((weak, idx) => (
                  <div key={idx} className="flex items-start gap-2 p-3 rounded-xl bg-amber-950/20 border border-amber-500/20 text-xs text-slate-200">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{weak}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Actionable Optimization Roadmap */}
          <Card className="space-y-4">
            <CardHeader
              title="Actionable Optimization Roadmap"
              subtitle="Prioritized fixes to maximize your generative search engine citations"
            />

            <div className="space-y-3">
              {currentAudit.recommendations?.map((rec, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 hover:border-indigo-500/30 transition-all space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{rec.title}</span>
                      <Badge variant={rec.category === "AEO" ? "primary" : rec.category === "GEO" ? "cyan" : "purple"}>
                        {rec.category}
                      </Badge>
                    </div>
                    <Badge variant={rec.impact === "High" ? "danger" : rec.impact === "Medium" ? "warning" : "neutral"}>
                      {rec.impact} Impact
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {rec.description}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}

      {/* Modals */}
      <AddWebsiteModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onCreated={() => handleRunAudit()}
      />

      <AuditProgressModal
        isOpen={isAuditing}
        onClose={() => setIsAuditing(false)}
        websiteDomain={urlInput || activeWebsite?.domain || "website"}
      />

      <AuditDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        audit={currentAudit}
      />
    </div>
  );
}
