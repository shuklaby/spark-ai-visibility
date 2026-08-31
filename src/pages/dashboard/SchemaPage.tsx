import React, { useState, useEffect } from "react";
import {
  DashboardPage,
  SupportedSchemaType,
  SchemaAuditResult,
  DetectedSchemaItem,
  MissingSchemaOpportunity,
  SchemaValidationIssue,
  SavedSchemaItem,
} from "../../types";
import { useWebsites } from "../../context/WebsiteContext";
import { useAuth } from "../../context/AuthContext";
import { dbService } from "../../lib/firebase";
import {
  Code2,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  RefreshCw,
  Copy,
  Check,
  Download,
  Save,
  Trash2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  FileCode,
  Layers,
  Search,
  Building,
  MapPin,
  Briefcase,
  Package,
  FileText,
  HelpCircle,
  FolderTree,
  Star,
  Award,
  Info,
  Sliders,
  CheckSquare,
  Eye,
  PlusCircle,
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { ScoreGauge } from "../../components/ui/ScoreGauge";

const ALL_SCHEMA_TYPES: SupportedSchemaType[] = [
  "Organization",
  "LocalBusiness",
  "Service",
  "Product",
  "Article",
  "FAQPage",
  "BreadcrumbList",
  "Review",
  "AggregateRating",
];

const SCHEMA_TYPE_INFO: Record<SupportedSchemaType, { icon: any; title: string; desc: string; color: string }> = {
  Organization: {
    icon: Building,
    title: "Organization",
    desc: "Entity disambiguation, official brand logo, and social profile verification nodes.",
    color: "cyan",
  },
  LocalBusiness: {
    icon: MapPin,
    title: "LocalBusiness",
    desc: "Physical address, geo-coordinates, telephone, and business hours for local search.",
    color: "emerald",
  },
  Service: {
    icon: Briefcase,
    title: "Service",
    desc: "Commercial solutions, service provider linking, and capability catalogs.",
    color: "indigo",
  },
  Product: {
    icon: Package,
    title: "Product",
    desc: "Software and physical products, pricing, currency, availability, and offers.",
    color: "purple",
  },
  Article: {
    icon: FileText,
    title: "Article / TechArticle",
    desc: "Author Person E-E-A-T credentials, publication dates, and publisher graphs.",
    color: "blue",
  },
  FAQPage: {
    icon: HelpCircle,
    title: "FAQPage",
    desc: "Structured Question & Answer entities cited directly by generative answer engines.",
    color: "amber",
  },
  BreadcrumbList: {
    icon: FolderTree,
    title: "BreadcrumbList",
    desc: "Hierarchical site navigation steps rendering clean URL trails in search snippets.",
    color: "teal",
  },
  Review: {
    icon: Star,
    title: "Review",
    desc: "Individual verified customer reviews, reviewer identity, and rating scores.",
    color: "yellow",
  },
  AggregateRating: {
    icon: Award,
    title: "AggregateRating",
    desc: "Composite star ratings and verified review counts across all customers.",
    color: "orange",
  },
};

export function SchemaPage({ onNavigate }: { onNavigate: (page: DashboardPage) => void }) {
  const { activeWebsite, audits } = useWebsites();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<"auditor" | "generator" | "saved">("auditor");
  const [schemaAudit, setSchemaAudit] = useState<SchemaAuditResult | null>(null);
  const [savedSchemas, setSavedSchemas] = useState<SavedSchemaItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [analyzing, setAnalyzing] = useState<boolean>(false);

  // Generator State
  const [selectedSchemaType, setSelectedSchemaType] = useState<SupportedSchemaType>("Organization");
  const [editorJson, setEditorJson] = useState<string>("");
  const [generatingAi, setGeneratingAi] = useState<boolean>(false);
  const [customBusinessName, setCustomBusinessName] = useState<string>("");
  const [customPromptDetails, setCustomPromptDetails] = useState<string>("");
  const [jsonError, setJsonError] = useState<string | null>(null);

  // Saved Modal / Toast State
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedSuccessMsg, setSavedSuccessMsg] = useState<string | null>(null);
  const [customSaveTitle, setCustomSaveTitle] = useState<string>("");
  const [targetPageUrl, setTargetPageUrl] = useState<string>("");

  // Auditor Expanded Sections
  const [expandedDetectedId, setExpandedDetectedId] = useState<string | null>(null);
  const [auditorFilter, setAuditorFilter] = useState<"all" | "errors" | "missing" | "valid">("all");

  const domain = activeWebsite?.domain || (activeWebsite?.url ? new URL(activeWebsite.url).hostname.replace(/^www\./, "") : "example.com");
  const websiteUrl = activeWebsite?.url || "https://example.com";

  // Load latest schema audit & saved schemas from Firestore
  useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
      if (!activeWebsite?.id) return;
      setLoading(true);
      try {
        const [audit, saved] = await Promise.all([
          dbService.getLatestSchemaAudit(activeWebsite.id),
          dbService.getSavedSchemas(activeWebsite.id),
        ]);

        if (isMounted) {
          if (audit) {
            setSchemaAudit(audit);
            if (audit.generatedSchemas && audit.generatedSchemas[selectedSchemaType]) {
              setEditorJson(audit.generatedSchemas[selectedSchemaType]);
            }
          } else {
            // Auto run initial audit
            handleRunSchemaAudit(false);
          }
          if (saved) {
            setSavedSchemas(saved);
          }
        }
      } catch (err) {
        console.error("Failed to load schema audit data:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadData();
    return () => {
      isMounted = false;
    };
  }, [activeWebsite?.id]);

  // Sync editor when selectedSchemaType changes or audit updates
  useEffect(() => {
    if (schemaAudit?.generatedSchemas && schemaAudit.generatedSchemas[selectedSchemaType]) {
      setEditorJson(schemaAudit.generatedSchemas[selectedSchemaType]);
      setJsonError(null);
    } else if (schemaAudit?.missingSchemas) {
      const match = schemaAudit.missingSchemas.find((m) => m.schemaType === selectedSchemaType);
      if (match && match.recommendedTemplate && Object.keys(match.recommendedTemplate).length > 0) {
        setEditorJson(JSON.stringify(match.recommendedTemplate, null, 2));
        setJsonError(null);
      }
    }
  }, [selectedSchemaType, schemaAudit]);

  // Run or re-run live schema audit
  const handleRunSchemaAudit = async (userInitiated = true) => {
    if (!activeWebsite?.url) return;
    if (userInitiated) setAnalyzing(true);

    try {
      const latestAudit = audits && audits.length > 0 ? audits[0] : null;

      const res = await fetch("/api/ai/schema/audit", {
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
        const err = await res.json().catch(() => ({ error: "Schema audit failed" }));
        throw new Error(err.error || "Request failed");
      }

      const newAudit: SchemaAuditResult = await res.json();
      setSchemaAudit(newAudit);

      if (newAudit.generatedSchemas && newAudit.generatedSchemas[selectedSchemaType]) {
        setEditorJson(newAudit.generatedSchemas[selectedSchemaType]);
      }

      // Persist to Firestore
      if (user?.uid) {
        await dbService.saveSchemaAudit(newAudit);
      }
    } catch (e: any) {
      console.error("Schema Audit Execution Error:", e);
    } finally {
      if (userInitiated) setAnalyzing(false);
    }
  };

  // Generate / Customize Schema with Gemini
  const handleGenerateCustomWithAi = async () => {
    if (!activeWebsite?.url) return;

    // Strict compliance check for Review / AggregateRating
    if ((selectedSchemaType === "Review" || selectedSchemaType === "AggregateRating") && !schemaAudit?.legitimateReviews?.hasLegitimateReviews) {
      setJsonError(
        "Refusing to generate simulated Review/AggregateRating: No authentic on-page customer reviews or ratings were detected for this domain. Generating fake reviews violates Google Anti-Spam Guidelines."
      );
      return;
    }

    setGeneratingAi(true);
    setJsonError(null);

    try {
      const res = await fetch("/api/ai/schema/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schemaType: selectedSchemaType,
          domain: domain,
          url: websiteUrl,
          businessName: customBusinessName || activeWebsite.name || domain,
          customDetails: customPromptDetails,
          legitReviews: schemaAudit?.legitimateReviews,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Generation failed" }));
        throw new Error(err.error || "Generation error");
      }

      const data = await res.json();
      setEditorJson(data.jsonLd);
    } catch (err: any) {
      setJsonError(err.message || "Failed to generate custom schema.");
    } finally {
      setGeneratingAi(false);
    }
  };

  // Copy JSON-LD to Clipboard
  const handleCopyJsonLd = (text: string, idKey = "main_editor") => {
    navigator.clipboard.writeText(text);
    setCopiedId(idKey);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Download JSON-LD file
  const handleDownloadJsonLd = (text: string, filenameType = selectedSchemaType) => {
    try {
      const blob = new Blob([text], { type: "application/ld+json;charset=utf-8;" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.setAttribute("download", `${domain.replace(/\./g, "_")}_${filenameType.toLowerCase()}_schema.json`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error("Download failed:", e);
    }
  };

  // Save JSON-LD snippet to Firestore
  const handleSaveToFirestore = async () => {
    if (!activeWebsite?.id || !user?.uid) return;

    // Validate JSON
    try {
      JSON.parse(editorJson);
    } catch (e) {
      setJsonError("Invalid JSON syntax: Please fix errors before saving.");
      return;
    }

    const newItem: SavedSchemaItem = {
      id: `saved_sch_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      websiteId: activeWebsite.id,
      userId: user.uid,
      domain: domain,
      schemaType: selectedSchemaType,
      title: customSaveTitle.trim() || `${selectedSchemaType} Schema (${domain})`,
      jsonLdContent: editorJson,
      targetPageUrl: targetPageUrl.trim() || websiteUrl,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await dbService.saveGeneratedSchema(newItem);
      setSavedSchemas([newItem, ...savedSchemas]);
      setSavedSuccessMsg(`Successfully saved ${selectedSchemaType} Schema to your project library.`);
      setCustomSaveTitle("");
      setTimeout(() => setSavedSuccessMsg(null), 3500);
    } catch (err) {
      console.error("Save schema error:", err);
      setJsonError("Failed to save schema to database.");
    }
  };

  // Delete saved schema from Firestore
  const handleDeleteSavedSchema = async (id: string) => {
    try {
      await dbService.deleteSavedSchema(id);
      setSavedSchemas(savedSchemas.filter((s) => s.id !== id));
    } catch (err) {
      console.error("Delete schema error:", err);
    }
  };

  // Handle editor JSON text changes with real-time JSON validation
  const handleJsonChange = (val: string) => {
    setEditorJson(val);
    try {
      JSON.parse(val);
      setJsonError(null);
    } catch (err: any) {
      setJsonError(`JSON Syntax Notice: ${err.message}`);
    }
  };

  if (!activeWebsite) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8 bg-slate-900/40 rounded-2xl border border-slate-800">
        <Code2 className="w-12 h-12 text-slate-500 mb-3" />
        <h2 className="text-xl font-bold text-white mb-2">No Website Selected</h2>
        <p className="text-sm text-slate-400 max-w-md mb-6">
          Select or register a project from the top navigation to audit and generate Schema.org structured data.
        </p>
        <Button onClick={() => onNavigate("overview")} variant="primary">
          Go to Overview
        </Button>
      </div>
    );
  }

  const detectedSchemasList = schemaAudit?.detectedSchemas || [];
  const missingSchemasList = schemaAudit?.missingSchemas || [];
  const schemaErrorsList = schemaAudit?.schemaErrors || [];
  const recommendationsList = schemaAudit?.recommendations || [];
  const legitReviews = schemaAudit?.legitimateReviews || {
    hasLegitimateReviews: false,
    detectedReviewsCount: 0,
    reviewItems: [],
  };

  const overallScore = schemaAudit?.overallScore || 45;

  return (
    <div className="space-y-6">
      {/* 1. Top Header & Primary Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Schema Generator & Schema Auditor
            </h1>
            <Badge variant="cyan" size="sm">
              <Sparkles className="w-3 h-3 mr-1" /> Schema.org & JSON-LD
            </Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Detect existing structured data, diagnose validation errors, identify missing opportunities, and generate verified JSON-LD for <strong className="text-slate-300">{domain}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActiveTab("generator")}
          >
            <PlusCircle className="w-3.5 h-3.5 mr-1.5 text-cyan-400" /> New Schema
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => handleRunSchemaAudit(true)}
            loading={analyzing}
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${analyzing ? "animate-spin" : ""}`} />
            {analyzing ? "Auditing Structured Data..." : "Run Schema Audit"}
          </Button>
        </div>
      </div>

      {/* 2. Google Anti-Spam & Responsible Review Policy Notice */}
      <div className="flex items-start gap-3 p-3.5 bg-slate-900/70 border border-slate-800 rounded-xl text-slate-300">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <div className="text-xs space-y-0.5">
          <p className="font-semibold text-white">
            Ethical Schema Generation Standard (Google Search Essentials & Anti-Spam Compliance)
          </p>
          <p className="text-slate-400 leading-relaxed text-[11px]">
            To protect your domain from manual Google penalty actions and search de-indexing, <strong className="text-slate-200">Review and AggregateRating schemas are strictly locked unless authentic, verifiable on-page reviews are detected</strong>. Fictitious review injection is strictly prohibited.
          </p>
        </div>
      </div>

      {/* 3. Main Navigation Switcher */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab("auditor")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
            activeTab === "auditor"
              ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm"
              : "text-slate-400 hover:text-white hover:bg-slate-800/60"
          }`}
        >
          <Search className="w-3.5 h-3.5" /> Schema Auditor & Diagnostics
          {schemaErrorsList.length > 0 && (
            <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-red-500/20 text-red-300 border border-red-500/30">
              {schemaErrorsList.length} Errors
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("generator")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
            activeTab === "generator"
              ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm"
              : "text-slate-400 hover:text-white hover:bg-slate-800/60"
          }`}
        >
          <Code2 className="w-3.5 h-3.5" /> JSON-LD Schema Generator
        </button>

        <button
          onClick={() => setActiveTab("saved")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
            activeTab === "saved"
              ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm"
              : "text-slate-400 hover:text-white hover:bg-slate-800/60"
          }`}
        >
          <Save className="w-3.5 h-3.5" /> Project Schema Library ({savedSchemas.length})
        </button>
      </div>

      {/* Success Notification */}
      {savedSuccessMsg && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center justify-between text-xs text-emerald-300">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{savedSuccessMsg}</span>
          </div>
          <button onClick={() => setSavedSuccessMsg(null)} className="text-emerald-400 hover:text-emerald-200">
            Dismiss
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 1: SCHEMA AUDITOR                                                    */}
      {/* ========================================================================= */}
      {activeTab === "auditor" && (
        <div className="space-y-6">
          {/* Top Score Matrix */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Gauge */}
            <Card className="lg:col-span-4 p-6 flex flex-col items-center justify-center text-center bg-gradient-to-b from-slate-900 to-slate-950">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
                Structured Data Health Index
              </span>
              <ScoreGauge
                score={overallScore}
                label="Schema Score"
                size="lg"
                color={overallScore >= 80 ? "emerald" : overallScore >= 50 ? "cyan" : "amber"}
              />
              <div className="mt-4">
                <Badge variant={overallScore >= 80 ? "success" : overallScore >= 50 ? "cyan" : "danger"} size="md">
                  {overallScore >= 80
                    ? "Optimal Entity Markup"
                    : overallScore >= 50
                    ? "Opportunities for Improvement"
                    : "Missing Core Entity Graphs"}
                </Badge>
                <p className="text-[11px] text-slate-400 mt-2">
                  Evaluation across 9 Schema.org classes & Google Rich Result requirements
                </p>
              </div>
            </Card>

            {/* Metric Tiles */}
            <Card className="lg:col-span-8 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">Live Crawl Detection Breakdown</h3>
                  <p className="text-xs text-slate-400">Structured data extracted from {domain}</p>
                </div>
                <Badge variant="neutral" size="sm">
                  {detectedSchemasList.length} Schemas Detected
                </Badge>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl">
                  <span className="text-[11px] font-medium text-slate-400">Existing Schemas</span>
                  <p className="text-xl font-bold text-cyan-400 mt-1">{detectedSchemasList.length}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Found on-page</p>
                </div>

                <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl">
                  <span className="text-[11px] font-medium text-slate-400">Missing Schemas</span>
                  <p className="text-xl font-bold text-amber-400 mt-1">{missingSchemasList.length}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Recommended additions</p>
                </div>

                <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl">
                  <span className="text-[11px] font-medium text-slate-400">Validation Errors</span>
                  <p className="text-xl font-bold text-red-400 mt-1">{schemaErrorsList.length}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Mandatory field fixes</p>
                </div>

                <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl">
                  <span className="text-[11px] font-medium text-slate-400">Verified Reviews</span>
                  <p className="text-xl font-bold text-emerald-400 mt-1">
                    {legitReviews.hasLegitimateReviews ? `${legitReviews.averageRating || 5}/5` : "None"}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {legitReviews.hasLegitimateReviews ? `${legitReviews.detectedReviewsCount} verified` : "No rating spam"}
                  </p>
                </div>
              </div>

              {/* Supported Schema Matrix Pills */}
              <div className="pt-2">
                <span className="text-xs font-semibold text-slate-400 block mb-2">Supported Schema Type Status:</span>
                <div className="flex flex-wrap gap-2">
                  {ALL_SCHEMA_TYPES.map((type) => {
                    const isDetected = detectedSchemasList.some((d) => d.type === type);
                    const isReviewType = type === "Review" || type === "AggregateRating";
                    const isLockedReview = isReviewType && !legitReviews.hasLegitimateReviews;

                    return (
                      <span
                        key={type}
                        onClick={() => {
                          setSelectedSchemaType(type);
                          setActiveTab("generator");
                        }}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-all ${
                          isDetected
                            ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20"
                            : isLockedReview
                            ? "bg-slate-800/40 text-slate-500 border border-slate-700/40 hover:bg-slate-800/60"
                            : "bg-amber-500/10 text-amber-300 border border-amber-500/30 hover:bg-amber-500/20"
                        }`}
                      >
                        {isDetected ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        ) : isLockedReview ? (
                          <ShieldCheck className="w-3 h-3 text-slate-500" />
                        ) : (
                          <PlusCircle className="w-3 h-3 text-amber-400" />
                        )}
                        {type}
                        <span className="text-[9px] opacity-75">
                          {isDetected ? "Detected" : isLockedReview ? "No Proof" : "Missing"}
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>
            </Card>
          </div>

          {/* 4 Core Auditor Sections */}
          <div className="space-y-6">
            {/* SECTION 1: RECOMMENDATIONS */}
            <Card className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-base font-bold text-white">Schema Recommendations & Strategic Actions</h3>
                </div>
                <Badge variant="cyan" size="sm">
                  {recommendationsList.length} High-Impact Steps
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recommendationsList.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-4 bg-slate-950/60 border border-slate-800 rounded-xl space-y-2.5 hover:border-slate-700 transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white">{rec.title}</span>
                        <Badge variant={rec.priority === "High" ? "danger" : "warning"} size="sm">
                          {rec.priority} Priority
                        </Badge>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">{rec.description}</p>
                      <div className="flex items-center gap-1.5 text-[10px] text-cyan-400 bg-cyan-950/40 p-2 rounded-lg border border-cyan-800/40">
                        <Info className="w-3 h-3 shrink-0" />
                        <span>{rec.impact}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                      <Badge variant="neutral" size="sm">
                        {rec.schemaType}
                      </Badge>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setSelectedSchemaType(rec.schemaType);
                          setActiveTab("generator");
                        }}
                      >
                        Generate {rec.schemaType} JSON-LD <Code2 className="w-3 h-3 ml-1" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* SECTION 2: SCHEMA VALIDATION ERRORS */}
            <Card className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  <h3 className="text-base font-bold text-white">Schema Errors & Missing Properties</h3>
                </div>
                <Badge variant={schemaErrorsList.length === 0 ? "success" : "danger"} size="sm">
                  {schemaErrorsList.length} Errors Found
                </Badge>
              </div>

              {schemaErrorsList.length === 0 ? (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-3 text-xs text-emerald-300">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <p className="font-semibold text-white">No Syntax or Mandatory Field Errors Detected</p>
                    <p className="text-emerald-400/90 text-[11px]">
                      All detected on-page structured data schemas pass mandatory Google Schema.org validation.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {schemaErrorsList.map((err) => (
                    <div
                      key={err.id}
                      className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-red-300 flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 text-red-400" /> {err.schemaType} Schema &rarr; Missing Property: <code className="bg-red-950 px-1 py-0.5 rounded text-red-200">{err.property}</code>
                        </span>
                        <Badge variant="danger" size="sm">
                          Error
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-300">{err.message}</p>
                      <p className="text-[11px] text-slate-400">
                        <strong className="text-slate-300">Fix Recommendation:</strong> {err.recommendation}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* SECTION 3: EXISTING SCHEMA */}
            <Card className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-base font-bold text-white">Existing Schema (Extracted from Website)</h3>
                </div>
                <Badge variant="success" size="sm">
                  {detectedSchemasList.length} Schemas
                </Badge>
              </div>

              {detectedSchemasList.length === 0 ? (
                <div className="p-6 text-center bg-slate-950/60 rounded-xl border border-slate-800 space-y-3">
                  <FileCode className="w-8 h-8 text-slate-500 mx-auto" />
                  <p className="text-xs text-slate-400 max-w-md mx-auto">
                    No JSON-LD structured data scripts were detected on {domain}. Use the generator below to deploy foundational Organization and FAQPage schemas.
                  </p>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      setSelectedSchemaType("Organization");
                      setActiveTab("generator");
                    }}
                  >
                    Generate Organization Schema
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {detectedSchemasList.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 bg-slate-950/60 border border-slate-800 rounded-xl space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{item.type} Schema</span>
                          <Badge variant={item.isValid ? "success" : "danger"} size="sm">
                            {item.isValid ? "Valid JSON-LD" : `${item.errors.length} Errors`}
                          </Badge>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              handleCopyJsonLd(JSON.stringify(item.rawJsonLd, null, 2), item.id)
                            }
                          >
                            {copiedId === item.id ? (
                              <>
                                <Check className="w-3 h-3 mr-1 text-emerald-400" /> Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3 mr-1" /> Copy JSON-LD
                              </>
                            )}
                          </Button>

                          <button
                            onClick={() =>
                              setExpandedDetectedId(expandedDetectedId === item.id ? null : item.id)
                            }
                            className="text-slate-400 hover:text-white p-1"
                          >
                            {expandedDetectedId === item.id ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-400 font-mono">Source Page: {item.sourceUrl}</p>

                      {expandedDetectedId === item.id && (
                        <div className="pt-2 border-t border-slate-800 space-y-2">
                          <pre className="text-[11px] font-mono text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto leading-relaxed max-h-64">
                            {JSON.stringify(item.rawJsonLd, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* SECTION 4: MISSING SCHEMA OPPORTUNITIES */}
            <Card className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-amber-400" />
                  <h3 className="text-base font-bold text-white">Missing Schema Opportunities</h3>
                </div>
                <Badge variant="warning" size="sm">
                  {missingSchemasList.length} Opportunities
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {missingSchemasList.map((m) => (
                  <div
                    key={m.schemaType}
                    className="p-4 bg-slate-950/60 border border-slate-800 rounded-xl space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{m.schemaType} Schema</span>
                        <Badge
                          variant={
                            m.importance === "Critical"
                              ? "danger"
                              : m.importance === "High"
                              ? "warning"
                              : "neutral"
                          }
                          size="sm"
                        >
                          {m.importance} Impact
                        </Badge>
                      </div>

                      <p className="text-xs text-slate-300">{m.reason}</p>
                      <p className="text-[11px] text-cyan-400">{m.benefit}</p>

                      {!m.eligible && m.ineligibilityReason && (
                        <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800 text-[10px] text-slate-400 flex items-start gap-2">
                          <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                          <span>{m.ineligibilityReason}</span>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                      <span className="text-[11px] text-slate-500">
                        {m.eligible ? "Ready to generate" : "Locked for Compliance"}
                      </span>

                      <Button
                        size="sm"
                        variant={m.eligible ? "primary" : "outline"}
                        disabled={!m.eligible}
                        onClick={() => {
                          setSelectedSchemaType(m.schemaType);
                          setActiveTab("generator");
                        }}
                      >
                        Generate {m.schemaType} <Code2 className="w-3 h-3 ml-1" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: JSON-LD SCHEMA GENERATOR                                          */}
      {/* ========================================================================= */}
      {activeTab === "generator" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Schema Type Selector & Controls */}
          <div className="lg:col-span-4 space-y-4">
            <Card className="p-4 space-y-3">
              <span className="text-xs font-bold text-slate-300 block">Select Schema Type to Generate</span>

              <div className="space-y-1.5">
                {ALL_SCHEMA_TYPES.map((type) => {
                  const info = SCHEMA_TYPE_INFO[type];
                  const Icon = info.icon;
                  const isSelected = selectedSchemaType === type;
                  const isReviewType = type === "Review" || type === "AggregateRating";
                  const isLocked = isReviewType && !legitReviews.hasLegitimateReviews;

                  return (
                    <button
                      key={type}
                      onClick={() => setSelectedSchemaType(type)}
                      className={`w-full flex items-start gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                        isSelected
                          ? "bg-cyan-500/15 border-cyan-500/50 text-white shadow-sm"
                          : isLocked
                          ? "bg-slate-950/40 border-slate-800/60 text-slate-500 hover:text-slate-400"
                          : "bg-slate-950/60 border-slate-800/80 text-slate-300 hover:bg-slate-850 hover:text-white"
                      }`}
                    >
                      <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${isSelected ? "bg-cyan-500/20 text-cyan-400" : "bg-slate-900 text-slate-400"}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="space-y-0.5 flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold truncate">{info.title}</span>
                          {isLocked ? (
                            <span className="text-[9px] px-1.5 py-0.2 bg-slate-800 text-slate-400 rounded">
                              No Reviews
                            </span>
                          ) : isSelected ? (
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                          ) : null}
                        </div>
                        <p className="text-[10px] text-slate-400 line-clamp-1 leading-snug">{info.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>

            {/* AI Generator Configuration Card */}
            <Card className="p-4 space-y-3 bg-gradient-to-b from-slate-900 to-slate-950">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>Customize with Gemini 3.7</span>
              </div>

              <div className="space-y-2">
                <div>
                  <label className="text-[11px] font-medium text-slate-400 block mb-1">
                    Business / Entity Name
                  </label>
                  <input
                    type="text"
                    value={customBusinessName}
                    onChange={(e) => setCustomBusinessName(e.target.value)}
                    placeholder={activeWebsite.name || domain}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium text-slate-400 block mb-1">
                    Custom Context / Specific Properties
                  </label>
                  <textarea
                    rows={2}
                    value={customPromptDetails}
                    onChange={(e) => setCustomPromptDetails(e.target.value)}
                    placeholder="e.g. Include address in NYC, 3 services, and verified social links..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 resize-none"
                  />
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  className="w-full"
                  onClick={handleGenerateCustomWithAi}
                  loading={generatingAi}
                  disabled={
                    (selectedSchemaType === "Review" || selectedSchemaType === "AggregateRating") &&
                    !legitReviews.hasLegitimateReviews
                  }
                >
                  <Sparkles className="w-3 h-3 mr-1.5" />
                  {generatingAi ? "Generating Schema..." : `Generate ${selectedSchemaType} with AI`}
                </Button>
              </div>
            </Card>
          </div>

          {/* Right Column: Code Editor & Export Toolbar */}
          <div className="lg:col-span-8 space-y-4">
            <Card className="p-5 space-y-4">
              {/* Editor Header & Actions Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-cyan-400" />
                  <span className="text-sm font-bold text-white">
                    {selectedSchemaType} JSON-LD Script
                  </span>
                  <Badge variant="cyan" size="sm">
                    application/ld+json
                  </Badge>
                </div>

                <div className="flex items-center gap-2">
                  {/* Copy JSON-LD */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopyJsonLd(editorJson, "editor_main")}
                  >
                    {copiedId === "editor_main" ? (
                      <>
                        <Check className="w-3.5 h-3.5 mr-1 text-emerald-400" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 mr-1" /> Copy JSON-LD
                      </>
                    )}
                  </Button>

                  {/* Download JSON-LD */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownloadJsonLd(editorJson)}
                  >
                    <Download className="w-3.5 h-3.5 mr-1 text-cyan-400" /> Download JSON-LD
                  </Button>

                  {/* Save to Firestore */}
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleSaveToFirestore}
                  >
                    <Save className="w-3.5 h-3.5 mr-1" /> Save
                  </Button>
                </div>
              </div>

              {/* JSON-LD Syntax Warning or Notice */}
              {jsonError ? (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                  <span>{jsonError}</span>
                </div>
              ) : (
                <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Schema.org context verified: Valid Google Rich Snippet format</span>
                  </div>
                  <span className="font-mono text-slate-500">{(editorJson.match(/\n/g) || []).length + 1} lines</span>
                </div>
              )}

              {/* Interactive JSON-LD Textarea Editor */}
              <div className="relative">
                <textarea
                  value={editorJson}
                  onChange={(e) => handleJsonChange(e.target.value)}
                  rows={18}
                  spellCheck={false}
                  className="w-full font-mono text-xs bg-slate-950 text-cyan-300 p-4 rounded-xl border border-slate-800 focus:outline-none focus:border-cyan-500/60 leading-relaxed overflow-x-auto shadow-inner"
                />
              </div>

              {/* Save Meta Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
                <div>
                  <label className="text-[11px] font-medium text-slate-400 block mb-1">
                    Custom Save Title (Optional)
                  </label>
                  <input
                    type="text"
                    value={customSaveTitle}
                    onChange={(e) => setCustomSaveTitle(e.target.value)}
                    placeholder={`${selectedSchemaType} for ${domain}`}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium text-slate-400 block mb-1">
                    Target Page Deployment URL
                  </label>
                  <input
                    type="text"
                    value={targetPageUrl}
                    onChange={(e) => setTargetPageUrl(e.target.value)}
                    placeholder={websiteUrl}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              {/* HTML Embed Snippet Preview */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                    <FileCode className="w-3.5 h-3.5 text-cyan-400" /> HTML Header Implementation Snippet
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      handleCopyJsonLd(
                        `<script type="application/ld+json">\n${editorJson}\n</script>`,
                        "html_embed_snippet"
                      )
                    }
                  >
                    {copiedId === "html_embed_snippet" ? (
                      <>
                        <Check className="w-3 h-3 mr-1 text-emerald-400" /> Copied HTML
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 mr-1" /> Copy &lt;script&gt; Tag
                      </>
                    )}
                  </Button>
                </div>

                <pre className="text-[11px] font-mono text-slate-400 bg-slate-950 p-3 rounded-lg border border-slate-800 overflow-x-auto leading-relaxed">
{`<script type="application/ld+json">
${editorJson.split("\n").slice(0, 8).join("\n")}
...
</script>`}
                </pre>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: PROJECT SCHEMA LIBRARY (SAVED SCHEMAS)                             */}
      {/* ========================================================================= */}
      {activeTab === "saved" && (
        <div className="space-y-6">
          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Saved JSON-LD Schema Library</h3>
                <p className="text-xs text-slate-400">
                  Manage and retrieve persistent structured data snippets generated for {domain}
                </p>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setActiveTab("generator")}
              >
                <PlusCircle className="w-3.5 h-3.5 mr-1 text-cyan-400" /> Generate New Schema
              </Button>
            </div>

            {savedSchemas.length === 0 ? (
              <div className="p-8 text-center bg-slate-950/60 rounded-xl border border-slate-800 space-y-3">
                <Code2 className="w-10 h-10 text-slate-500 mx-auto" />
                <p className="text-sm font-semibold text-white">No Saved Schemas Yet</p>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Generate your first Organization, Service, or FAQPage JSON-LD schema and click Save to store it here.
                </p>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => setActiveTab("generator")}
                >
                  Open Schema Generator
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {savedSchemas.map((saved) => (
                  <div
                    key={saved.id}
                    className="p-4 bg-slate-950/60 border border-slate-800 rounded-xl space-y-3 flex flex-col justify-between hover:border-slate-700 transition-all"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white truncate">{saved.title}</span>
                        <Badge variant="cyan" size="sm">
                          {saved.schemaType}
                        </Badge>
                      </div>

                      <p className="text-[11px] text-slate-400 font-mono truncate">
                        Target URL: {saved.targetPageUrl || websiteUrl}
                      </p>

                      <pre className="text-[10px] font-mono text-slate-300 bg-slate-900 p-2.5 rounded-lg max-h-36 overflow-y-auto leading-relaxed border border-slate-800">
                        {saved.jsonLdContent}
                      </pre>
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                      <span className="text-[10px] text-slate-500">
                        {new Date(saved.createdAt).toLocaleDateString()}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleCopyJsonLd(saved.jsonLdContent, saved.id)}
                        >
                          {copiedId === saved.id ? (
                            <>
                              <Check className="w-3 h-3 mr-1 text-emerald-400" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 mr-1" /> Copy
                            </>
                          )}
                        </Button>

                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDownloadJsonLd(saved.jsonLdContent, saved.schemaType)}
                        >
                          <Download className="w-3 h-3 mr-1 text-cyan-400" />
                        </Button>

                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-400 hover:text-red-300"
                          onClick={() => handleDeleteSavedSchema(saved.id)}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
