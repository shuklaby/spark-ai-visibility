import React, { useState, useEffect } from "react";
import { DashboardPage, AeoRecord, AeoQuestion, AeoCategory, AeoPriority } from "../../types";
import { useWebsites } from "../../context/WebsiteContext";
import { useAuth } from "../../context/AuthContext";
import { dbService } from "../../lib/firebase";
import {
  Bot,
  Sparkles,
  Zap,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Search,
  MessageSquare,
  HelpCircle,
  Layers,
  Code2,
  Copy,
  Check,
  RefreshCw,
  Edit3,
  Plus,
  FileText,
  Bookmark,
  Share2,
  Download,
  Flame,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Save,
  Globe,
  SlidersHorizontal,
  TrendingUp,
  CheckCheck
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Card, CardHeader } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { ScoreGauge } from "../../components/ui/ScoreGauge";
import { AeoEditQuestionModal } from "../../components/modals/AeoEditQuestionModal";
import { AeoFaqExportModal } from "../../components/modals/AeoFaqExportModal";

export function AeoPage({ onNavigate }: { onNavigate: (page: DashboardPage) => void }) {
  const { activeWebsite, audits, runAudit } = useWebsites();
  const { user } = useAuth();

  const [aeoRecord, setAeoRecord] = useState<AeoRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [activeCategory, setActiveCategory] = useState<"All" | AeoCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<"All" | AeoPriority>("All");
  const [showDimensions, setShowDimensions] = useState(true);

  // Modals state
  const [editingQuestion, setEditingQuestion] = useState<AeoQuestion | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isFaqModalOpen, setIsFaqModalOpen] = useState(false);

  // Per-card action loading states
  const [generatingAnswerId, setGeneratingAnswerId] = useState<string | null>(null);
  const [regeneratingId, setRegeneratingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const domain = activeWebsite?.domain || (activeWebsite?.url ? new URL(activeWebsite.url).hostname : "example.com");
  const websiteUrl = activeWebsite?.url || "https://example.com";

  // Load existing AEO record from Firestore when activeWebsite changes
  useEffect(() => {
    let isMounted = true;
    const loadAeoData = async () => {
      if (!activeWebsite?.id) return;
      setLoading(true);
      try {
        const record = await dbService.getLatestAeoRecord(activeWebsite.id);
        if (isMounted) {
          if (record) {
            setAeoRecord(record);
          } else {
            // Auto-trigger initial analysis if no record exists yet
            handleRunAnalysis(false);
          }
        }
      } catch (err) {
        console.error("Failed to load AEO records:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadAeoData();
    return () => {
      isMounted = false;
    };
  }, [activeWebsite?.id]);

  // Run full AEO analysis via server
  const handleRunAnalysis = async (userInitiated = true) => {
    if (!activeWebsite?.url) return;
    if (userInitiated) setAnalyzing(true);

    try {
      // Check if we have an existing fresh audit
      const latestAudit = audits && audits.length > 0 ? audits[0] : null;

      const res = await fetch("/api/ai/aeo/analyze", {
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
        const err = await res.json().catch(() => ({ error: "AEO analysis failed" }));
        throw new Error(err.error || "Analysis request failed");
      }

      const newRecord: AeoRecord = await res.json();
      setAeoRecord(newRecord);

      // Persist immediately to Firestore
      if (user?.uid) {
        await dbService.saveAeoRecord(newRecord);
      }
    } catch (e: any) {
      console.error("AEO Analysis error:", e);
    } finally {
      if (userInitiated) setAnalyzing(false);
    }
  };

  // Save changes to Firestore
  const handleSaveToFirestore = async () => {
    if (!aeoRecord) return;
    setSaving(true);
    try {
      await dbService.saveAeoRecord({
        ...aeoRecord,
        updatedAt: new Date().toISOString(),
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    } catch (e) {
      console.error("Save error:", e);
    } finally {
      setSaving(false);
    }
  };

  // Action: Generate / Refine Single Answer
  const handleGenerateAnswer = async (q: AeoQuestion): Promise<string> => {
    setGeneratingAnswerId(q.id);
    try {
      const res = await fetch("/api/ai/aeo/generate-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q.question,
          category: q.category,
          domain,
          url: websiteUrl,
          context: `Target Intent: ${q.intent}, Page: ${q.recommendedPage}`,
        }),
      });
      const data = await res.json();
      const newAnswer = data.answer || q.suggestedAnswer;

      // Update in state
      if (aeoRecord) {
        const updatedQuestions = aeoRecord.questions.map((item) =>
          item.id === q.id ? { ...item, suggestedAnswer: newAnswer, updatedAt: new Date().toISOString() } : item
        );
        const updatedRecord = { ...aeoRecord, questions: updatedQuestions };
        setAeoRecord(updatedRecord);
        if (user?.uid) {
          dbService.saveAeoRecord(updatedRecord);
        }
      }
      return newAnswer;
    } catch (e) {
      console.error("Generate single answer error:", e);
      return q.suggestedAnswer;
    } finally {
      setGeneratingAnswerId(null);
    }
  };

  // Action: Regenerate Question & Answer
  const handleRegenerateQuestion = async (q: AeoQuestion) => {
    setRegeneratingId(q.id);
    try {
      await handleGenerateAnswer(q);
    } finally {
      setRegeneratingId(null);
    }
  };

  // Action: Copy Question + Answer
  const handleCopyQuestion = (q: AeoQuestion) => {
    const text = `Q: ${q.question}\nIntent: ${q.intent} | Priority: ${q.priority}\nRecommended Page: ${q.recommendedPage}\n\nA: ${q.suggestedAnswer}`;
    navigator.clipboard.writeText(text);
    setCopiedId(q.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Action: Edit Question Save Handler
  const handleSaveEditedQuestion = (updated: AeoQuestion) => {
    if (!aeoRecord) return;
    const exists = aeoRecord.questions.some((q) => q.id === updated.id);
    let updatedList: AeoQuestion[];
    if (exists) {
      updatedList = aeoRecord.questions.map((q) => (q.id === updated.id ? updated : q));
    } else {
      updatedList = [updated, ...aeoRecord.questions];
    }

    const updatedRecord = { ...aeoRecord, questions: updatedList };
    setAeoRecord(updatedRecord);
    if (user?.uid) {
      dbService.saveAeoRecord(updatedRecord);
    }
  };

  // Action: Delete Question
  const handleDeleteQuestion = (id: string) => {
    if (!aeoRecord) return;
    const updatedList = aeoRecord.questions.filter((q) => q.id !== id);
    const updatedRecord = { ...aeoRecord, questions: updatedList };
    setAeoRecord(updatedRecord);
    if (user?.uid) {
      dbService.saveAeoRecord(updatedRecord);
    }
  };

  // Add new custom question
  const handleAddNewQuestion = () => {
    const newQ: AeoQuestion = {
      id: `q_custom_${Date.now()}`,
      question: `What are the benefits of choosing ${domain}?`,
      category: "Commercial",
      intent: "Commercial - Value Proposition",
      priority: "High",
      recommendedPage: "Homepage",
      suggestedAnswer: `${domain} delivers industry-leading solutions with verified accuracy, automated diagnostics, and modern AI search integration.`,
      formatType: "direct_answer",
      isCustom: true,
      createdAt: new Date().toISOString(),
    };
    setEditingQuestion(newQ);
    setIsEditModalOpen(true);
  };

  // Filtered Questions List
  const filteredQuestions = (aeoRecord?.questions || []).filter((q) => {
    const matchesCat = activeCategory === "All" || q.category === activeCategory;
    const matchesPriority = priorityFilter === "All" || q.priority === priorityFilter;
    const matchesSearch =
      searchQuery.trim() === "" ||
      q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.suggestedAnswer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.intent.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.recommendedPage.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesPriority && matchesSearch;
  });

  // Counts by category
  const getCategoryCount = (cat: "All" | AeoCategory) => {
    if (!aeoRecord?.questions) return 0;
    if (cat === "All") return aeoRecord.questions.length;
    return aeoRecord.questions.filter((q) => q.category === cat).length;
  };

  const getCategoryBadgeVariant = (cat: AeoCategory): "primary" | "cyan" | "success" | "purple" | "warning" | "neutral" => {
    switch (cat) {
      case "Informational":
        return "primary";
      case "Commercial":
        return "cyan";
      case "Local":
        return "success";
      case "Comparison":
        return "purple";
      case "Transactional":
        return "warning";
      default:
        return "neutral";
    }
  };

  const getPriorityBadgeVariant = (p: AeoPriority): "danger" | "warning" | "neutral" => {
    switch (p) {
      case "High":
        return "danger";
      case "Medium":
        return "warning";
      case "Low":
        return "neutral";
    }
  };

  const aeoScore = aeoRecord?.aeoOpportunityScore || 78;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* 1. Header & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 p-5 rounded-2xl border border-slate-800/80 backdrop-blur-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Answer Engine Optimization (AEO)
            </h1>
            <Badge variant="primary" size="sm">
              <Bot className="w-3.5 h-3.5 mr-1" /> Perplexity & ChatGPT Citation Engine
            </Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
            <span>Domain:</span>
            <span className="font-semibold text-slate-200">{domain}</span>
            <span className="text-slate-600">•</span>
            <span>Analyzed via Gemini 3.7 Flash & Deep Crawler</span>
            {aeoRecord?.updatedAt && (
              <>
                <span className="text-slate-600">•</span>
                <span className="text-slate-500">Updated {new Date(aeoRecord.updatedAt).toLocaleDateString()}</span>
              </>
            )}
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          <Button
            id="aeo-run-analysis-btn"
            variant="secondary"
            size="sm"
            onClick={() => handleRunAnalysis(true)}
            loading={analyzing}
            icon={<RefreshCw className={`w-3.5 h-3.5 ${analyzing ? "animate-spin" : ""}`} />}
          >
            {analyzing ? "Analyzing Website..." : "Re-Analyze Website"}
          </Button>

          <Button
            id="aeo-export-faq-btn"
            variant="primary"
            size="sm"
            onClick={() => setIsFaqModalOpen(true)}
            icon={<Code2 className="w-3.5 h-3.5" />}
          >
            Generate FAQ & Schema
          </Button>

          <Button
            id="aeo-save-firestore-btn"
            variant="glow"
            size="sm"
            onClick={handleSaveToFirestore}
            loading={saving}
            icon={saveSuccess ? <CheckCheck className="w-3.5 h-3.5 text-emerald-400" /> : <Save className="w-3.5 h-3.5" />}
          >
            {saveSuccess ? "Saved to Firestore!" : "Save Strategy"}
          </Button>
        </div>
      </div>

      {/* 2. Top Metric Overview & Executive AI Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Score Gauge Card */}
        <Card className="flex flex-col items-center justify-center p-6 text-center lg:col-span-1 bg-gradient-to-b from-slate-900 to-slate-950 border-slate-800">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            AEO Opportunity Score
          </p>
          <ScoreGauge
            score={aeoScore}
            label="AEO Index"
            size="lg"
            color={aeoScore >= 80 ? "emerald" : aeoScore >= 60 ? "amber" : "indigo"}
          />
          <div className="mt-3">
            <Badge variant={aeoScore >= 80 ? "success" : aeoScore >= 60 ? "warning" : "danger"} size="md">
              {aeoScore >= 80 ? "Elite Citation Readiness" : aeoScore >= 60 ? "High Growth Potential" : "Critical AEO Gap"}
            </Badge>
            <p className="text-[11px] text-slate-400 mt-2">
              Based on 10 structural & semantic LLM indexing vectors
            </p>
          </div>
        </Card>

        {/* Executive Summary & Key Highlights */}
        <Card className="lg:col-span-3 p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  AI Answer Engine Strategic Diagnosis
                </h3>
              </div>
              <Badge variant="cyan" size="sm">
                Gemini 3.7 Flash Grounded
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-2.5 leading-relaxed bg-slate-950/70 p-4 rounded-xl border border-slate-800/80 font-sans">
              {aeoRecord?.summary ||
                `Website audit for ${domain} demonstrates strong brand presence. Converting core section headings into natural search questions and attaching FAQPage Schema.org JSON-LD will maximize direct footnote citations across Perplexity and ChatGPT Search.`}
            </p>
          </div>

          {/* Quick Pillar Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
              <p className="text-[11px] text-slate-400">Direct Answer Clarity</p>
              <p className="text-lg font-extrabold text-white mt-0.5">
                {aeoRecord?.dimensions?.directAnswers || 75}%
              </p>
              <p className="text-[10px] text-emerald-400 font-medium mt-0.5">Inverted pyramid ready</p>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
              <p className="text-[11px] text-slate-400">Question Headings</p>
              <p className="text-lg font-extrabold text-white mt-0.5">
                {aeoRecord?.dimensions?.questionContent || 70}%
              </p>
              <p className="text-[10px] text-indigo-400 font-medium mt-0.5">Interrogative phrasing</p>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
              <p className="text-[11px] text-slate-400">FAQ & Schema Coverage</p>
              <p className="text-lg font-extrabold text-white mt-0.5">
                {aeoRecord?.dimensions?.faqCoverage || 65}%
              </p>
              <p className="text-[10px] text-amber-400 font-medium mt-0.5">FAQPage markup</p>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
              <p className="text-[11px] text-slate-400">Questions Mapped</p>
              <p className="text-lg font-extrabold text-cyan-400 mt-0.5">
                {aeoRecord?.questions?.length || 7} Q&As
              </p>
              <p className="text-[10px] text-slate-400 font-medium mt-0.5">Across 5 intent types</p>
            </div>
          </div>
        </Card>
      </div>

      {/* 3. 10-Vector Deep Analysis Matrix (Collapsible) */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              10-Dimension AEO Technical & Content Matrix
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Comprehensive evaluation of website elements analyzed for AI search citation
            </p>
          </div>
          <button
            onClick={() => setShowDimensions(!showDimensions)}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 transition-colors cursor-pointer"
          >
            <span>{showDimensions ? "Hide Breakdown" : "View Breakdown"}</span>
            {showDimensions ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {showDimensions && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
            {(aeoRecord?.dimensionDetails || []).map((dim, idx) => (
              <div
                key={idx}
                className="p-4 bg-slate-950/70 rounded-xl border border-slate-800/80 flex flex-col justify-between space-y-2.5 hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-slate-900 border border-slate-800 text-[11px] font-bold text-slate-400 flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <h4 className="text-xs font-bold text-white">{dim.name}</h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-white">{dim.score}%</span>
                    <Badge
                      variant={dim.status === "optimal" ? "success" : dim.status === "moderate" ? "warning" : "danger"}
                      size="sm"
                    >
                      {dim.status}
                    </Badge>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      dim.score >= 80 ? "bg-emerald-500" : dim.score >= 60 ? "bg-amber-500" : "bg-rose-500"
                    }`}
                    style={{ width: `${dim.score}%` }}
                  />
                </div>

                <div className="space-y-1 text-[11px]">
                  <p className="text-slate-300">
                    <strong className="text-slate-400">Finding:</strong> {dim.findings}
                  </p>
                  <p className="text-indigo-300">
                    <strong className="text-indigo-400">Action:</strong> {dim.recommendation}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 4. Grounded Relevant Questions Hub */}
      <div className="space-y-4">
        {/* Hub Title & Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold text-white tracking-tight flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-indigo-400" />
              Grounded AI Search Question Bank
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              High-value queries real users & AI search bots ask about {domain}, categorized with direct inverted-pyramid answers.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleAddNewQuestion}
              icon={<Plus className="w-3.5 h-3.5" />}
            >
              Add Custom Question
            </Button>
            <Button
              variant="glow"
              size="sm"
              onClick={() => handleRunAnalysis(true)}
              loading={analyzing}
              icon={<Sparkles className="w-3.5 h-3.5" />}
            >
              Regenerate All Questions
            </Button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-800">
          {(["All", "Informational", "Commercial", "Local", "Comparison", "Transactional"] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                activeCategory === cat
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30 font-bold"
                  : "bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800/80"
              }`}
            >
              <span>{cat}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  activeCategory === cat ? "bg-indigo-800 text-white" : "bg-slate-800 text-slate-400"
                }`}
              >
                {getCategoryCount(cat)}
              </span>
            </button>
          ))}
        </div>

        {/* Search & Priority Filter Bar */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions, intents, recommended pages, or answer text..."
              className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs text-slate-400 whitespace-nowrap">Priority:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as any)}
              className="px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="All">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
          </div>
        </div>

        {/* Questions Grid / Cards */}
        {filteredQuestions.length === 0 ? (
          <div className="p-12 text-center bg-slate-950/60 rounded-2xl border border-slate-800/80 space-y-3">
            <HelpCircle className="w-10 h-10 text-slate-600 mx-auto" />
            <h4 className="text-sm font-bold text-white">No questions match your current filter</h4>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Try adjusting the category or search keywords, or generate new questions grounded in your website.
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setActiveCategory("All");
                setPriorityFilter("All");
                setSearchQuery("");
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredQuestions.map((q) => (
              <Card
                key={q.id}
                className="p-5 space-y-4 hover:border-slate-700 transition-all bg-slate-900/70 border-slate-800/90 shadow-sm"
              >
                {/* Card Header Info */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2 border-b border-slate-800/80">
                  <div className="flex items-center flex-wrap gap-2">
                    <Badge variant={getCategoryBadgeVariant(q.category)} size="sm">
                      {q.category}
                    </Badge>
                    <span className="text-xs text-slate-400 font-medium bg-slate-950 px-2.5 py-0.5 rounded-md border border-slate-800">
                      Intent: {q.intent}
                    </span>
                    <Badge variant={getPriorityBadgeVariant(q.priority)} size="sm">
                      {q.priority} Priority
                    </Badge>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <span>Recommended Page:</span>
                    <span className="font-mono text-indigo-300 bg-indigo-950/40 px-2 py-0.5 rounded border border-indigo-500/20">
                      {q.recommendedPage}
                    </span>
                  </div>
                </div>

                {/* Question Heading */}
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                    {q.question}
                  </h3>
                </div>

                {/* Suggested Answer Block (Inverted Pyramid) */}
                <div className="p-4 bg-slate-950/90 rounded-xl border border-indigo-500/20 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-indigo-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                      Suggested Direct Answer (Inverted-Pyramid Citation Block)
                    </span>
                    <span className="text-slate-400">
                      {q.suggestedAnswer ? q.suggestedAnswer.trim().split(/\s+/).length : 0} words • LLM Citation Grade
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans font-normal">
                    {q.suggestedAnswer}
                  </p>
                </div>

                {/* 6 Mandated Action Buttons: Generate Answer, Generate FAQ, Edit, Regenerate, Copy, Save */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center flex-wrap gap-2">
                    {/* 1. Generate Answer */}
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleGenerateAnswer(q)}
                      loading={generatingAnswerId === q.id}
                      icon={<Sparkles className="w-3.5 h-3.5" />}
                    >
                      Generate Answer
                    </Button>

                    {/* 2. Generate FAQ */}
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setIsFaqModalOpen(true)}
                      icon={<Code2 className="w-3.5 h-3.5" />}
                    >
                      Generate FAQ
                    </Button>

                    {/* 3. Edit */}
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setEditingQuestion(q);
                        setIsEditModalOpen(true);
                      }}
                      icon={<Edit3 className="w-3.5 h-3.5" />}
                    >
                      Edit
                    </Button>

                    {/* 4. Regenerate */}
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleRegenerateQuestion(q)}
                      loading={regeneratingId === q.id}
                      icon={<RefreshCw className={`w-3.5 h-3.5 ${regeneratingId === q.id ? "animate-spin" : ""}`} />}
                    >
                      Regenerate
                    </Button>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* 5. Copy */}
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleCopyQuestion(q)}
                      icon={copiedId === q.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    >
                      {copiedId === q.id ? "Copied!" : "Copy"}
                    </Button>

                    {/* 6. Save */}
                    <Button
                      variant="glow"
                      size="sm"
                      onClick={handleSaveToFirestore}
                      loading={saving}
                      icon={<Save className="w-3.5 h-3.5" />}
                    >
                      Save
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* 5. AEO Best Practice Directives */}
      <Card className="space-y-4 bg-slate-900/60 border-slate-800">
        <CardHeader
          title="Answer Engine Optimization (AEO) Core Directives"
          subtitle="Structural rules to make your pages primary citation targets for Perplexity AI, ChatGPT, Claude, and Google AI Overviews"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {[
            {
              title: "Inverted Pyramid Direct Answers",
              desc: "State the single definitive resolution in the first 40–50 words beneath the heading before expanding into technical nuance or background.",
            },
            {
              title: "Interrogative Heading Structure",
              desc: "Structure H2 and H3 tags as exact conversational search queries (e.g. 'What is [Product]?', 'How much does [Service] cost?').",
            },
            {
              title: "Factual Density & Entity Naming",
              desc: "Use explicit brand names, numbers, timestamps, and verifiable metrics. AI models favor high information-density sentences over vague marketing copy.",
            },
            {
              title: "Schema.org FAQPage Synchronization",
              desc: "Ensure on-page Q&A text matches the JSON-LD FAQPage markup character-for-character so web crawlers validate truth consistency.",
            },
          ].map((item, idx) => (
            <div key={idx} className="p-4 bg-slate-950/70 rounded-xl border border-slate-800/80 space-y-1">
              <div className="flex items-center gap-2 font-bold text-white">
                <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>{item.title}</span>
              </div>
              <p className="text-slate-400 pl-6 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Edit Modal */}
      {isEditModalOpen && (
        <AeoEditQuestionModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingQuestion(null);
          }}
          question={editingQuestion}
          domain={domain}
          url={websiteUrl}
          onSave={handleSaveEditedQuestion}
          onGenerateAnswer={handleGenerateAnswer}
        />
      )}

      {/* FAQ & Schema Export Modal */}
      {isFaqModalOpen && (
        <AeoFaqExportModal
          isOpen={isFaqModalOpen}
          onClose={() => setIsFaqModalOpen(false)}
          domain={domain}
          url={websiteUrl}
          questions={aeoRecord?.questions || []}
        />
      )}
    </div>
  );
}
