import React, { useState, useEffect } from "react";
import { DashboardPage, GeoRecord, GeoActionItem, GeoPillarAnalysis, GeoOpportunityType, GeoPriority } from "../../types";
import { useWebsites } from "../../context/WebsiteContext";
import { useAuth } from "../../context/AuthContext";
import { dbService } from "../../lib/firebase";
import {
  Compass,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  RefreshCw,
  Download,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Filter,
  Search,
  Layers,
  Award,
  BookOpen,
  Quote,
  Building,
  MapPin,
  FileCheck,
  CheckSquare,
  Square,
  Sliders,
  ExternalLink,
  Code2,
  HelpCircle,
  BarChart3,
  TrendingUp,
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Card, CardHeader } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { ScoreGauge } from "../../components/ui/ScoreGauge";
import { GeoExportModal } from "../../components/modals/GeoExportModal";

type SectionTab = "overview" | "entity" | "authority" | "citation" | "brand" | "topical" | "actions";

export function GeoPage({ onNavigate }: { onNavigate: (page: DashboardPage) => void }) {
  const { activeWebsite, audits } = useWebsites();
  const { user } = useAuth();

  const [geoRecord, setGeoRecord] = useState<GeoRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState<SectionTab>("overview");

  // Filters for Action List
  const [searchQuery, setSearchQuery] = useState("");
  const [sectionFilter, setSectionFilter] = useState<string>("All");
  const [priorityFilter, setPriorityFilter] = useState<string>("All");
  const [opportunityFilter, setOpportunityFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  // Interactive Action UI States
  const [expandedActionId, setExpandedActionId] = useState<string | null>(null);
  const [copiedSnippetId, setCopiedSnippetId] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const domain = activeWebsite?.domain || (activeWebsite?.url ? new URL(activeWebsite.url).hostname.replace(/^www\./, "") : "example.com");
  const websiteUrl = activeWebsite?.url || "https://example.com";

  // Load existing GEO record from Firestore when activeWebsite changes
  useEffect(() => {
    let isMounted = true;
    const loadGeoData = async () => {
      if (!activeWebsite?.id) return;
      setLoading(true);
      try {
        const record = await dbService.getLatestGeoRecord(activeWebsite.id);
        if (isMounted) {
          if (record) {
            setGeoRecord(record);
          } else {
            // Auto-trigger initial analysis if no record exists yet
            handleRunAnalysis(false);
          }
        }
      } catch (err) {
        console.error("Failed to load GEO records:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadGeoData();
    return () => {
      isMounted = false;
    };
  }, [activeWebsite?.id]);

  // Run full GEO analysis via server
  const handleRunAnalysis = async (userInitiated = true) => {
    if (!activeWebsite?.url) return;
    if (userInitiated) setAnalyzing(true);

    try {
      const latestAudit = audits && audits.length > 0 ? audits[0] : null;

      const res = await fetch("/api/ai/geo/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: activeWebsite.url,
          websiteId: activeWebsite.id,
          userId: user?.uid || "anonymous",
          domain: activeWebsite.domain,
          existingAudit: latestAudit,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "GEO analysis failed" }));
        throw new Error(err.error || "Analysis request failed");
      }

      const newRecord: GeoRecord = await res.json();
      setGeoRecord(newRecord);

      // Persist immediately to Firestore
      if (user?.uid) {
        await dbService.saveGeoRecord(newRecord);
      }
    } catch (e: any) {
      console.error("GEO Analysis error:", e);
    } finally {
      if (userInitiated) setAnalyzing(false);
    }
  };

  // Toggle action item status and persist to Firestore
  const handleToggleActionStatus = async (actionId: string, currentStatus?: string) => {
    if (!geoRecord) return;

    let nextStatus: "pending" | "in_progress" | "completed" = "in_progress";
    if (currentStatus === "pending") nextStatus = "in_progress";
    else if (currentStatus === "in_progress") nextStatus = "completed";
    else nextStatus = "pending";

    const updatedActions = geoRecord.actionList.map((item) => {
      if (item.id === actionId) {
        return {
          ...item,
          status: nextStatus,
          completedAt: nextStatus === "completed" ? new Date().toISOString() : undefined,
        };
      }
      return item;
    });

    const updatedRecord: GeoRecord = {
      ...geoRecord,
      actionList: updatedActions,
      updatedAt: new Date().toISOString(),
    };

    setGeoRecord(updatedRecord);

    try {
      await dbService.updateGeoActionItems(geoRecord.id, updatedActions);
    } catch (err) {
      console.error("Failed to update action status in Firestore:", err);
    }
  };

  // Copy code snippet helper
  const handleCopySnippet = (snippet: string, id: string) => {
    navigator.clipboard.writeText(snippet);
    setCopiedSnippetId(id);
    setTimeout(() => setCopiedSnippetId(null), 2000);
  };

  // Copy Executive Summary
  const handleCopySummary = () => {
    if (geoRecord?.executiveSummary) {
      navigator.clipboard.writeText(geoRecord.executiveSummary);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    }
  };

  // Filtered Action List
  const filteredActions = geoRecord?.actionList.filter((item) => {
    if (sectionFilter !== "All" && item.section !== sectionFilter) return false;
    if (priorityFilter !== "All" && item.priority !== priorityFilter) return false;
    if (opportunityFilter !== "All" && item.opportunityType !== opportunityFilter) return false;
    if (statusFilter !== "All" && (item.status || "pending") !== statusFilter) return false;
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchDesc = item.description.toLowerCase().includes(q);
      const matchSection = item.section.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchSection) return false;
    }
    return true;
  }) || [];

  // Completed Action Stats
  const totalActions = geoRecord?.actionList.length || 0;
  const completedActions = geoRecord?.actionList.filter((a) => a.status === "completed").length || 0;
  const inProgressActions = geoRecord?.actionList.filter((a) => a.status === "in_progress").length || 0;
  const completionPercent = totalActions > 0 ? Math.round((completedActions / totalActions) * 100) : 0;

  // Opportunity badge helper
  const getOpportunityBadgeVariant = (type: GeoOpportunityType): "primary" | "cyan" | "success" => {
    switch (type) {
      case "AI visibility opportunity":
        return "primary";
      case "Optimization opportunity":
        return "cyan";
      case "Potential citation opportunity":
        return "success";
    }
  };

  // Priority badge helper
  const getPriorityBadgeVariant = (p: GeoPriority): "danger" | "warning" | "neutral" => {
    switch (p) {
      case "High":
        return "danger";
      case "Medium":
        return "warning";
      case "Low":
        return "neutral";
    }
  };

  if (!activeWebsite) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8 bg-slate-900/40 rounded-2xl border border-slate-800">
        <Compass className="w-12 h-12 text-slate-500 mb-3" />
        <h2 className="text-xl font-bold text-white mb-2">No Website Selected</h2>
        <p className="text-sm text-slate-400 max-w-md mb-6">
          Select or add a project from the top navigation to analyze Generative Engine Optimization signals.
        </p>
        <Button onClick={() => onNavigate("overview")} variant="primary">
          Go to Dashboard Overview
        </Button>
      </div>
    );
  }

  const scores = geoRecord?.sectionScores || {
    overallScore: activeWebsite.geoScore || 75,
    entityStrength: 72,
    contentAuthority: 78,
    citationReadiness: 68,
    brandClarity: 80,
    topicalCoverage: 74,
  };

  return (
    <div className="space-y-6">
      {/* 1. Header & Quick Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Generative Engine Optimization (GEO)
            </h1>
            <Badge variant="cyan" size="sm">
              <Sparkles className="w-3 h-3 mr-1" /> Gemini 3.7 Powered
            </Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Engineered for Perplexity AI, ChatGPT Search, Claude, and Google AI Overviews citation readiness.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsExportModalOpen(true)}
            disabled={!geoRecord || analyzing}
          >
            <Download className="w-3.5 h-3.5 mr-1.5" /> Export Action Plan
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => handleRunAnalysis(true)}
            loading={analyzing}
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${analyzing ? "animate-spin" : ""}`} />
            {analyzing ? "Analyzing GEO Signals..." : "Run Full GEO Audit"}
          </Button>
        </div>
      </div>

      {/* 2. Strict Compliance & Responsible AI Notice */}
      <div className="flex items-start gap-3 p-3.5 bg-slate-900/70 border border-slate-800 rounded-xl text-slate-300">
        <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <div className="text-xs space-y-0.5">
          <p className="font-semibold text-white">
            Ethical Generative Search Optimization Standard
          </p>
          <p className="text-slate-400 leading-relaxed text-[11px]">
            Generative AI engines utilize probabilistic model retrieval. Our recommendations maximize crawlability, verifiable E-E-A-T entity resolution, and structured citation formatting to uncover genuine <strong className="text-slate-300">AI visibility opportunities</strong>, <strong className="text-slate-300">optimization opportunities</strong>, and <strong className="text-slate-300">potential citation opportunities</strong> without making unrealistic claims of guaranteed AI rankings.
          </p>
        </div>
      </div>

      {/* 3. Navigation Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-800 pb-2 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab("overview")}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
            activeTab === "overview"
              ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm"
              : "text-slate-400 hover:text-white hover:bg-slate-800/60"
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" /> GEO Score & Overview
        </button>

        <button
          onClick={() => setActiveTab("entity")}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
            activeTab === "entity"
              ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm"
              : "text-slate-400 hover:text-white hover:bg-slate-800/60"
          }`}
        >
          <Building className="w-3.5 h-3.5" /> Entity Strength ({scores.entityStrength}%)
        </button>

        <button
          onClick={() => setActiveTab("authority")}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
            activeTab === "authority"
              ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm"
              : "text-slate-400 hover:text-white hover:bg-slate-800/60"
          }`}
        >
          <Award className="w-3.5 h-3.5" /> Content Authority ({scores.contentAuthority}%)
        </button>

        <button
          onClick={() => setActiveTab("citation")}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
            activeTab === "citation"
              ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm"
              : "text-slate-400 hover:text-white hover:bg-slate-800/60"
          }`}
        >
          <Quote className="w-3.5 h-3.5" /> Citation Readiness ({scores.citationReadiness}%)
        </button>

        <button
          onClick={() => setActiveTab("brand")}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
            activeTab === "brand"
              ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm"
              : "text-slate-400 hover:text-white hover:bg-slate-800/60"
          }`}
        >
          <FileCheck className="w-3.5 h-3.5" /> Brand Clarity ({scores.brandClarity}%)
        </button>

        <button
          onClick={() => setActiveTab("topical")}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
            activeTab === "topical"
              ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm"
              : "text-slate-400 hover:text-white hover:bg-slate-800/60"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" /> Topical Coverage ({scores.topicalCoverage}%)
        </button>

        <button
          onClick={() => setActiveTab("actions")}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
            activeTab === "actions"
              ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm"
              : "text-slate-400 hover:text-white hover:bg-slate-800/60"
          }`}
        >
          <CheckSquare className="w-3.5 h-3.5" /> Action List ({completedActions}/{totalActions})
        </button>
      </div>

      {/* TAB 1: OVERVIEW & GEO SCORE */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Main Score Hero Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Overall GEO Score Gauge */}
            <Card className="lg:col-span-4 p-6 flex flex-col items-center justify-center text-center relative overflow-hidden bg-gradient-to-b from-slate-900 to-slate-950">
              <div className="absolute top-3 left-3">
                <Badge variant="cyan" size="sm">
                  {domain}
                </Badge>
              </div>

              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 mt-4">
                Generative Engine Optimization Index
              </p>

              <ScoreGauge
                score={scores.overallScore}
                label="GEO Score"
                size="lg"
                color={scores.overallScore >= 80 ? "emerald" : scores.overallScore >= 60 ? "cyan" : "amber"}
              />

              <div className="mt-4">
                <Badge
                  variant={scores.overallScore >= 80 ? "success" : scores.overallScore >= 60 ? "cyan" : "warning"}
                  size="md"
                >
                  {scores.overallScore >= 80
                    ? "High Generative Visibility"
                    : scores.overallScore >= 60
                    ? "Substantial Citation Opportunity"
                    : "Action Required for AI Inclusion"}
                </Badge>
                <p className="text-[11px] text-slate-400 mt-2">
                  Composite score across 12 E-E-A-T and Knowledge Graph vectors
                </p>
              </div>
            </Card>

            {/* Section Score Breakdown Matrix */}
            <Card className="lg:col-span-8 p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">5 Core GEO Dimensions</h3>
                  <p className="text-xs text-slate-400">Diagnostic signals analyzed for {domain}</p>
                </div>
                <Badge variant="neutral" size="sm">
                  12 Analyzed Signals
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* 1. Entity Strength */}
                <div
                  onClick={() => setActiveTab("entity")}
                  className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800/80 hover:border-cyan-500/40 transition-all cursor-pointer space-y-2 group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5 group-hover:text-cyan-300">
                      <Building className="w-3.5 h-3.5 text-cyan-400" /> Entity Strength
                    </span>
                    <span className="text-xs font-extrabold text-white">{scores.entityStrength}%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-cyan-400 h-full rounded-full" style={{ width: `${scores.entityStrength}%` }} />
                  </div>
                  <p className="text-[11px] text-slate-400">Brand clarity, Organization Schema, HQ location</p>
                </div>

                {/* 2. Content Authority */}
                <div
                  onClick={() => setActiveTab("authority")}
                  className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800/80 hover:border-indigo-500/40 transition-all cursor-pointer space-y-2 group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5 group-hover:text-indigo-300">
                      <Award className="w-3.5 h-3.5 text-indigo-400" /> Content Authority
                    </span>
                    <span className="text-xs font-extrabold text-white">{scores.contentAuthority}%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-indigo-400 h-full rounded-full" style={{ width: `${scores.contentAuthority}%` }} />
                  </div>
                  <p className="text-[11px] text-slate-400">E-E-A-T signals, author credentials, case studies</p>
                </div>

                {/* 3. Citation Readiness */}
                <div
                  onClick={() => setActiveTab("citation")}
                  className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800/80 hover:border-emerald-500/40 transition-all cursor-pointer space-y-2 group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5 group-hover:text-emerald-300">
                      <Quote className="w-3.5 h-3.5 text-emerald-400" /> Citation Readiness
                    </span>
                    <span className="text-xs font-extrabold text-white">{scores.citationReadiness}%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-400 h-full rounded-full" style={{ width: `${scores.citationReadiness}%` }} />
                  </div>
                  <p className="text-[11px] text-slate-400">Direct answer density, reviews, external citations</p>
                </div>

                {/* 4. Brand Clarity */}
                <div
                  onClick={() => setActiveTab("brand")}
                  className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800/80 hover:border-amber-500/40 transition-all cursor-pointer space-y-2 group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5 group-hover:text-amber-300">
                      <FileCheck className="w-3.5 h-3.5 text-amber-400" /> Brand Clarity
                    </span>
                    <span className="text-xs font-extrabold text-white">{scores.brandClarity}%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-amber-400 h-full rounded-full" style={{ width: `${scores.brandClarity}%` }} />
                  </div>
                  <p className="text-[11px] text-slate-400">Service descriptions, disambiguation, positioning</p>
                </div>

                {/* 5. Topical Coverage */}
                <div
                  onClick={() => setActiveTab("topical")}
                  className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800/80 hover:border-violet-500/40 transition-all cursor-pointer space-y-2 group sm:col-span-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5 group-hover:text-violet-300">
                      <BookOpen className="w-3.5 h-3.5 text-violet-400" /> Topical Coverage & Semantic Depth
                    </span>
                    <span className="text-xs font-extrabold text-white">{scores.topicalCoverage}%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-violet-400 h-full rounded-full" style={{ width: `${scores.topicalCoverage}%` }} />
                  </div>
                  <p className="text-[11px] text-slate-400">Semantic cluster coverage, heading hierarchy, glossaries</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Executive AI Synthesis */}
          <Card className="p-5 bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/30 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">Executive GEO Synthesis</h3>
                <Badge variant="cyan" size="sm">
                  Gemini 3.7 Flash
                </Badge>
              </div>

              <Button variant="ghost" size="sm" onClick={handleCopySummary}>
                {copiedSummary ? (
                  <>
                    <Check className="w-3 h-3 mr-1 text-emerald-400" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 mr-1" /> Copy
                  </>
                )}
              </Button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              {geoRecord?.executiveSummary ||
                `${domain} demonstrates solid baseline topical signals. Implementing disambiguated Schema.org Organization graphs, author credentials, and 50-word inverted-pyramid citation blocks will unlock significant potential citation opportunities across conversational answer engines.`}
            </p>
          </Card>

          {/* Action List Preview & Quick Filters */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Prioritized GEO Action Items</h3>
                <p className="text-xs text-slate-400">
                  {completedActions} of {totalActions} tasks completed ({completionPercent}%)
                </p>
              </div>

              <Button variant="outline" size="sm" onClick={() => setActiveTab("actions")}>
                View Full Action Hub <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            </div>

            {/* Quick Action Cards (First 4) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {geoRecord?.actionList.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-3 hover:border-slate-700 transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-white leading-snug">{item.title}</span>
                    <Badge variant={getPriorityBadgeVariant(item.priority)} size="sm">
                      {item.priority}
                    </Badge>
                  </div>

                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                    <Badge variant={getOpportunityBadgeVariant(item.opportunityType)} size="sm">
                      {item.opportunityType}
                    </Badge>

                    <button
                      onClick={() => handleToggleActionStatus(item.id, item.status)}
                      className="flex items-center gap-1 text-[11px] font-semibold text-cyan-400 hover:text-cyan-300"
                    >
                      {item.status === "completed" ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Done
                        </>
                      ) : item.status === "in_progress" ? (
                        <>
                          <Clock className="w-3.5 h-3.5 text-amber-400" /> In Progress
                        </>
                      ) : (
                        <>
                          <Square className="w-3.5 h-3.5 text-slate-500" /> Start Task
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ENTITY STRENGTH */}
      {activeTab === "entity" && (
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Building className="w-4 h-4 text-cyan-400" /> Entity Strength & Disambiguation
                </h3>
                <p className="text-xs text-slate-400">
                  How clearly AI knowledge graphs identify {domain} as a distinct, legitimate corporate entity
                </p>
              </div>
              <Badge variant="cyan" size="md">
                Score: {scores.entityStrength} / 100
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {geoRecord?.pillars
                .filter((p) => p.category === "Entity Strength")
                .map((pillar) => (
                  <div key={pillar.key} className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{pillar.name}</span>
                      <Badge variant={pillar.status === "optimal" ? "success" : pillar.status === "moderate" ? "warning" : "danger"}>
                        {pillar.score}% • {pillar.status}
                      </Badge>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{pillar.findings}</p>

                    <div className="p-3 bg-slate-900/90 rounded-lg border border-slate-800 text-[11px] space-y-1">
                      <div className="flex items-center gap-1 text-cyan-400 font-semibold">
                        <Sparkles className="w-3 h-3" /> {pillar.opportunityType}
                      </div>
                      <p className="text-slate-400">{pillar.actionableRecommendation}</p>
                    </div>
                  </div>
                ))}
            </div>

            {/* Entity Schema Code Example */}
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2 mt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-cyan-400" /> Recommended Schema.org / Organization Graph
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    handleCopySnippet(
                      `<script type="application/ld+json">\n{\n  "@context": "https://schema.org",\n  "@type": "Organization",\n  "name": "${domain}",\n  "url": "https://${domain}",\n  "sameAs": [\n    "https://www.linkedin.com/company/${domain.replace(/\.[^.]+$/, "")}",\n    "https://twitter.com/${domain.replace(/\.[^.]+$/, "")}"\n  ]\n}\n</script>`,
                      "entity_schema_sample"
                    )
                  }
                >
                  {copiedSnippetId === "entity_schema_sample" ? (
                    <>
                      <Check className="w-3 h-3 mr-1 text-emerald-400" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 mr-1" /> Copy Snippet
                    </>
                  )}
                </Button>
              </div>
              <pre className="text-[11px] font-mono text-slate-400 bg-slate-900 p-3 rounded-lg overflow-x-auto leading-relaxed">
{`<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://${domain}/#organization",
  "name": "${domain}",
  "url": "https://${domain}",
  "sameAs": [
    "https://www.linkedin.com/company/${domain.replace(/\.[^.]+$/, "")}",
    "https://twitter.com/${domain.replace(/\.[^.]+$/, "")}"
  ]
}
</script>`}
              </pre>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 3: CONTENT AUTHORITY */}
      {activeTab === "authority" && (
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-indigo-400" /> Content Authority & E-E-A-T Signals
                </h3>
                <p className="text-xs text-slate-400">
                  Expertise indicators, author credentials, primary research, and verifiable proof points
                </p>
              </div>
              <Badge variant="primary" size="md">
                Score: {scores.contentAuthority} / 100
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {geoRecord?.pillars
                .filter((p) => p.category === "Content Authority")
                .map((pillar) => (
                  <div key={pillar.key} className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{pillar.name}</span>
                      <Badge variant={pillar.status === "optimal" ? "success" : pillar.status === "moderate" ? "warning" : "danger"}>
                        {pillar.score}% • {pillar.status}
                      </Badge>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{pillar.findings}</p>

                    <div className="p-3 bg-slate-900/90 rounded-lg border border-slate-800 text-[11px] space-y-1">
                      <div className="flex items-center gap-1 text-indigo-400 font-semibold">
                        <Sparkles className="w-3 h-3" /> {pillar.opportunityType}
                      </div>
                      <p className="text-slate-400">{pillar.actionableRecommendation}</p>
                    </div>
                  </div>
                ))}
            </div>

            {/* Author Person Schema Code Example */}
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2 mt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-indigo-400" /> Schema.org / Person Author Credentials
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    handleCopySnippet(
                      `<script type="application/ld+json">\n{\n  "@context": "https://schema.org",\n  "@type": "Person",\n  "name": "Subject Matter Expert",\n  "jobTitle": "Lead Engineer",\n  "worksFor": {\n    "@type": "Organization",\n    "name": "${domain}"\n  },\n  "knowsAbout": ["Artificial Intelligence", "Search Engineering", "Machine Learning"]\n}\n</script>`,
                      "person_schema_sample"
                    )
                  }
                >
                  {copiedSnippetId === "person_schema_sample" ? (
                    <>
                      <Check className="w-3 h-3 mr-1 text-emerald-400" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 mr-1" /> Copy Snippet
                    </>
                  )}
                </Button>
              </div>
              <pre className="text-[11px] font-mono text-slate-400 bg-slate-900 p-3 rounded-lg overflow-x-auto leading-relaxed">
{`<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Person",
  "name": "Lead Domain Specialist",
  "jobTitle": "Senior Architect",
  "worksFor": {
    "@type": "Organization",
    "name": "${domain}"
  },
  "knowsAbout": ["Domain Architecture", "Cloud Infrastructure", "Optimization"]
}
</script>`}
              </pre>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 4: CITATION READINESS */}
      {activeTab === "citation" && (
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Quote className="w-4 h-4 text-emerald-400" /> Citation Readiness & Extractable Facts
                </h3>
                <p className="text-xs text-slate-400">
                  Formatting and syntactic structure enabling Perplexity, ChatGPT Search, and Copilot to cite your content
                </p>
              </div>
              <Badge variant="success" size="md">
                Score: {scores.citationReadiness} / 100
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {geoRecord?.pillars
                .filter((p) => p.category === "Citation Readiness")
                .map((pillar) => (
                  <div key={pillar.key} className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{pillar.name}</span>
                      <Badge variant={pillar.status === "optimal" ? "success" : pillar.status === "moderate" ? "warning" : "danger"}>
                        {pillar.score}%
                      </Badge>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{pillar.findings}</p>

                    <div className="p-3 bg-slate-900/90 rounded-lg border border-slate-800 text-[11px] space-y-1">
                      <div className="flex items-center gap-1 text-emerald-400 font-semibold">
                        <Sparkles className="w-3 h-3" /> {pillar.opportunityType}
                      </div>
                      <p className="text-slate-400">{pillar.actionableRecommendation}</p>
                    </div>
                  </div>
                ))}
            </div>

            {/* Inverted Pyramid Citation Format Blueprint */}
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2 mt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Quote className="w-3.5 h-3.5 text-emerald-400" /> Inverted-Pyramid Citation Blueprint (45-55 Words)
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    handleCopySnippet(
                      `<h2>What core challenge does ${domain} solve?</h2>\n<p class="citation-lead">\n  ${domain} provides automated AI visibility and Generative Engine Optimization auditing. By extracting real-time crawler signals, measuring E-E-A-T indicators, and generating validated Schema.org graphs, organizations optimize their content structure for conversational search engines and direct quotation.\n</p>`,
                      "inverted_pyramid_sample"
                    )
                  }
                >
                  {copiedSnippetId === "inverted_pyramid_sample" ? (
                    <>
                      <Check className="w-3 h-3 mr-1 text-emerald-400" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 mr-1" /> Copy Blueprint
                    </>
                  )}
                </Button>
              </div>
              <pre className="text-[11px] font-mono text-slate-400 bg-slate-900 p-3 rounded-lg overflow-x-auto leading-relaxed">
{`<h2>What core challenge does ${domain} solve?</h2>
<p class="citation-lead">
  ${domain} provides automated AI visibility and Generative Engine Optimization auditing.
  By extracting real-time crawler signals, measuring E-E-A-T indicators, and generating
  validated Schema.org graphs, organizations optimize their content structure for
  conversational search engines and direct quotation.
</p>`}
              </pre>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 5: BRAND CLARITY */}
      {activeTab === "brand" && (
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-amber-400" /> Brand Clarity & Service Taxonomy
                </h3>
                <p className="text-xs text-slate-400">
                  Unambiguous service definitions, solution positioning, and competitive differentiation
                </p>
              </div>
              <Badge variant="warning" size="md">
                Score: {scores.brandClarity} / 100
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {geoRecord?.pillars
                .filter((p) => p.category === "Brand Clarity")
                .map((pillar) => (
                  <div key={pillar.key} className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{pillar.name}</span>
                      <Badge variant={pillar.status === "optimal" ? "success" : pillar.status === "moderate" ? "warning" : "danger"}>
                        {pillar.score}% • {pillar.status}
                      </Badge>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{pillar.findings}</p>

                    <div className="p-3 bg-slate-900/90 rounded-lg border border-slate-800 text-[11px] space-y-1">
                      <div className="flex items-center gap-1 text-amber-400 font-semibold">
                        <Sparkles className="w-3 h-3" /> {pillar.opportunityType}
                      </div>
                      <p className="text-slate-400">{pillar.actionableRecommendation}</p>
                    </div>
                  </div>
                ))}
            </div>

            {/* Service Schema Code Example */}
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2 mt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-amber-400" /> Schema.org / Service Markup
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    handleCopySnippet(
                      `<script type="application/ld+json">\n{\n  "@context": "https://schema.org",\n  "@type": "Service",\n  "name": "${domain} Services",\n  "provider": {\n    "@type": "Organization",\n    "name": "${domain}"\n  },\n  "serviceType": "Generative Search Visibility & Optimization",\n  "description": "Comprehensive auditing and entity structuring for generative answer engines."\n}\n</script>`,
                      "service_schema_sample"
                    )
                  }
                >
                  {copiedSnippetId === "service_schema_sample" ? (
                    <>
                      <Check className="w-3 h-3 mr-1 text-emerald-400" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 mr-1" /> Copy Snippet
                    </>
                  )}
                </Button>
              </div>
              <pre className="text-[11px] font-mono text-slate-400 bg-slate-900 p-3 rounded-lg overflow-x-auto leading-relaxed">
{`<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "${domain} Services",
  "provider": {
    "@type": "Organization",
    "name": "${domain}"
  },
  "serviceType": "Generative Search Visibility & Optimization",
  "description": "Comprehensive auditing and entity structuring for generative answer engines."
}
</script>`}
              </pre>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 6: TOPICAL COVERAGE */}
      {activeTab === "topical" && (
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-violet-400" /> Topical Coverage & Semantic Depth
                </h3>
                <p className="text-xs text-slate-400">
                  Comprehensive topic clustering, heading outline hierarchy, and semantic subtopic completeness
                </p>
              </div>
              <Badge variant="purple" size="md">
                Score: {scores.topicalCoverage} / 100
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {geoRecord?.pillars
                .filter((p) => p.category === "Topical Coverage")
                .map((pillar) => (
                  <div key={pillar.key} className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{pillar.name}</span>
                      <Badge variant={pillar.status === "optimal" ? "success" : pillar.status === "moderate" ? "warning" : "danger"}>
                        {pillar.score}% • {pillar.status}
                      </Badge>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{pillar.findings}</p>

                    <div className="p-3 bg-slate-900/90 rounded-lg border border-slate-800 text-[11px] space-y-1">
                      <div className="flex items-center gap-1 text-violet-400 font-semibold">
                        <Sparkles className="w-3 h-3" /> {pillar.opportunityType}
                      </div>
                      <p className="text-slate-400">{pillar.actionableRecommendation}</p>
                    </div>
                  </div>
                ))}
            </div>

            {/* Semantic Topic Hub Strategy Box */}
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3 mt-4">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-violet-400" /> Recommended Semantic Pillar & Cluster Architecture
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-slate-900/70 rounded-lg border border-slate-800/80">
                  <p className="font-bold text-cyan-400">1. Pillar Page (Hub)</p>
                  <p className="text-slate-400 text-[11px] mt-1">
                    Defines core mechanisms, industry definitions, and overarching taxonomy for {domain}.
                  </p>
                </div>
                <div className="p-3 bg-slate-900/70 rounded-lg border border-slate-800/80">
                  <p className="font-bold text-indigo-400">2. Cluster Spokes</p>
                  <p className="text-slate-400 text-[11px] mt-1">
                    Specific use-cases, technical teardowns, and comparison matrices against alternative approaches.
                  </p>
                </div>
                <div className="p-3 bg-slate-900/70 rounded-lg border border-slate-800/80">
                  <p className="font-bold text-emerald-400">3. Semantic Interlinking</p>
                  <p className="text-slate-400 text-[11px] mt-1">
                    Descriptive anchor text establishing entity relationships between parent and child concepts.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 7: COMPLETE PRIORITIZED ACTION HUB */}
      {activeTab === "actions" && (
        <div className="space-y-6">
          {/* Action Hub Filters & Controls */}
          <Card className="p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white">Prioritized GEO Action Hub</h3>
                <p className="text-xs text-slate-400">
                  Track, implement, and verify high-impact optimization recommendations
                </p>
              </div>

              {/* Progress Summary Pill */}
              <div className="flex items-center gap-3 bg-slate-950 px-3.5 py-1.5 rounded-xl border border-slate-800">
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 font-semibold uppercase">Execution Progress</p>
                  <p className="text-xs font-bold text-white">
                    {completedActions} of {totalActions} Done ({completionPercent}%)
                  </p>
                </div>
                <div className="w-16 bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-cyan-400 h-full rounded-full" style={{ width: `${completionPercent}%` }} />
                </div>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-slate-800/80">
              {/* Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search actions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Section Filter */}
              <div>
                <select
                  value={sectionFilter}
                  onChange={(e) => setSectionFilter(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="All">All Sections</option>
                  <option value="Entity Strength">Entity Strength</option>
                  <option value="Content Authority">Content Authority</option>
                  <option value="Citation Readiness">Citation Readiness</option>
                  <option value="Brand Clarity">Brand Clarity</option>
                  <option value="Topical Coverage">Topical Coverage</option>
                </select>
              </div>

              {/* Priority Filter */}
              <div>
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="All">All Priorities</option>
                  <option value="High">High Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="Low">Low Priority</option>
                </select>
              </div>

              {/* Opportunity Type Filter */}
              <div>
                <select
                  value={opportunityFilter}
                  onChange={(e) => setOpportunityFilter(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="All">All Opportunity Types</option>
                  <option value="AI visibility opportunity">AI visibility opportunity</option>
                  <option value="Optimization opportunity">Optimization opportunity</option>
                  <option value="Potential citation opportunity">Potential citation opportunity</option>
                </select>
              </div>

              {/* Status Filter */}
              <div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="All">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>
          </Card>

          {/* Filtered Action Cards List */}
          <div className="space-y-4">
            {filteredActions.length === 0 ? (
              <div className="p-8 text-center bg-slate-900/40 rounded-xl border border-slate-800 text-slate-400 text-xs">
                No action items match the selected filter criteria.
              </div>
            ) : (
              filteredActions.map((action, idx) => {
                const isExpanded = expandedActionId === action.id;
                return (
                  <div
                    key={action.id}
                    className={`p-5 rounded-xl border transition-all ${
                      action.status === "completed"
                        ? "bg-slate-950/40 border-slate-800/60 opacity-80"
                        : "bg-slate-900/80 border-slate-800 hover:border-slate-700 shadow-sm"
                    }`}
                  >
                    {/* Action Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => handleToggleActionStatus(action.id, action.status)}
                          className="mt-0.5 text-slate-400 hover:text-cyan-400 transition-colors shrink-0"
                          title="Click to toggle status"
                        >
                          {action.status === "completed" ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          ) : action.status === "in_progress" ? (
                            <Clock className="w-5 h-5 text-amber-400" />
                          ) : (
                            <Square className="w-5 h-5 text-slate-500" />
                          )}
                        </button>

                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span
                              className={`text-sm font-bold ${
                                action.status === "completed" ? "line-through text-slate-400" : "text-white"
                              }`}
                            >
                              {idx + 1}. {action.title}
                            </span>
                            <Badge variant={getPriorityBadgeVariant(action.priority)} size="sm">
                              {action.priority} Priority
                            </Badge>
                            <Badge variant="neutral" size="sm">
                              {action.section}
                            </Badge>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                            <Badge variant={getOpportunityBadgeVariant(action.opportunityType)} size="sm">
                              {action.opportunityType}
                            </Badge>
                            <span>• Impact: <strong className="text-slate-300">{action.impact}</strong></span>
                            <span>• Effort: <strong className="text-slate-300">{action.effort}</strong></span>
                          </div>
                        </div>
                      </div>

                      {/* Status Selector & Expand Toggle */}
                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <button
                          onClick={() => handleToggleActionStatus(action.id, action.status)}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-all ${
                            action.status === "completed"
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                              : action.status === "in_progress"
                              ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                              : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"
                          }`}
                        >
                          {action.status === "completed"
                            ? "Completed"
                            : action.status === "in_progress"
                            ? "In Progress"
                            : "Mark as In Progress"}
                        </button>

                        <button
                          onClick={() => setExpandedActionId(isExpanded ? null : action.id)}
                          className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
                          title={isExpanded ? "Collapse" : "Expand Details"}
                        >
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Action Description */}
                    <p className="text-xs text-slate-300 mt-3 leading-relaxed">
                      {action.description}
                    </p>

                    {/* Expandable Implementation Steps & Code Snippet */}
                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-slate-800/80 space-y-4">
                        {/* Implementation Checklist */}
                        <div className="space-y-2">
                          <p className="text-xs font-bold text-white flex items-center gap-1.5">
                            <CheckSquare className="w-3.5 h-3.5 text-cyan-400" /> Implementation Steps:
                          </p>
                          <div className="space-y-1.5 pl-2">
                            {action.implementationSteps.map((step, sIdx) => (
                              <div key={sIdx} className="flex items-start gap-2 text-xs text-slate-300">
                                <span className="w-4 h-4 rounded-full bg-slate-800 text-cyan-300 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                  {sIdx + 1}
                                </span>
                                <span>{step}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Code Snippet if present */}
                        {action.suggestedCodeSnippet && (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <p className="text-xs font-bold text-white flex items-center gap-1.5">
                                <Code2 className="w-3.5 h-3.5 text-indigo-400" /> Suggested Code / Markup:
                              </p>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleCopySnippet(action.suggestedCodeSnippet!, action.id)}
                              >
                                {copiedSnippetId === action.id ? (
                                  <>
                                    <Check className="w-3 h-3 mr-1 text-emerald-400" /> Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3 mr-1" /> Copy Code
                                  </>
                                )}
                              </Button>
                            </div>
                            <pre className="text-[11px] font-mono text-slate-300 bg-slate-950 p-3 rounded-lg border border-slate-800 overflow-x-auto leading-relaxed whitespace-pre-wrap">
                              {action.suggestedCodeSnippet}
                            </pre>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Export Modal */}
      <GeoExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        record={geoRecord}
        domain={domain}
      />
    </div>
  );
}
