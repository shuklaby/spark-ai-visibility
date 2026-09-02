import React, { useState, useEffect } from "react";
import {
  DashboardPage,
  CompetitorSiteData,
  AiCompetitiveGapAnalysis,
  CompetitorAnalysisReport,
} from "../../types";
import { useWebsites } from "../../context/WebsiteContext";
import { useAuth } from "../../context/AuthContext";
import { dbService } from "../../lib/firebase";
import {
  Users,
  Sparkles,
  Bookmark,
  PlusCircle,
  ShieldCheck,
  Zap,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Clock,
  Layers,
  BarChart3,
  HelpCircle,
  EyeOff,
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { CompetitorInputCard } from "../../components/competitors/CompetitorInputCard";
import { CompetitorMatrixDashboard } from "../../components/competitors/CompetitorMatrixDashboard";
import { AiGapAnalysisView } from "../../components/competitors/AiGapAnalysisView";
import { CompetitorReportHistory } from "../../components/competitors/CompetitorReportHistory";
import { InsufficientCreditsModal } from "../../components/modals/InsufficientCreditsModal";
import { RazorpayCheckoutModal } from "../../components/modals/RazorpayCheckoutModal";

export function CompetitorsPage({ onNavigate }: { onNavigate: (page: DashboardPage) => void }) {
  const { activeWebsite } = useWebsites();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<"analysis" | "history">("analysis");

  // Inputs
  const [yourUrl, setYourUrl] = useState<string>("");
  const [competitorUrls, setCompetitorUrls] = useState<string[]>([
    "https://jasper.ai",
    "https://copy.ai",
    "https://writesonic.com",
  ]);

  // Loading & Execution State
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentReport, setCurrentReport] = useState<CompetitorAnalysisReport | null>(null);

  // Firestore Saved History State
  const [savedReports, setSavedReports] = useState<CompetitorAnalysisReport[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals
  const [insufficientCreditsModal, setInsufficientCreditsModal] = useState(false);
  const [checkoutModal, setCheckoutModal] = useState(false);

  // Synchronize yourUrl from active website
  useEffect(() => {
    if (activeWebsite?.url) {
      setYourUrl(activeWebsite.url);
      loadSavedHistory(activeWebsite.id);
    }
  }, [activeWebsite]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const loadSavedHistory = async (websiteId: string) => {
    setLoadingHistory(true);
    try {
      const list = await dbService.getCompetitorAudits(websiteId);
      setSavedReports(list);
      // Auto-load most recent report if none is active
      if (list.length > 0 && !currentReport) {
        setCurrentReport(list[0]);
      }
    } catch (err) {
      console.error("Error loading competitor audit history:", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleRunAnalysis = async () => {
    if (!yourUrl.trim()) {
      setError("Please specify your website URL.");
      return;
    }

    if (!user) {
      setError("Please log in to run competitor analysis.");
      return;
    }

    const filteredCompetitors = competitorUrls.filter((u) => u.trim().length > 0).slice(0, 5);
    if (filteredCompetitors.length === 0) {
      setError("Please provide at least 1 competitor URL.");
      return;
    }

    setAnalyzing(true);
    setError(null);

    try {
      // Deduct AI credits for Competitor analysis (5 credits)
      const creditRes = await dbService.deductCredits({
        userId: user.uid,
        operation: "Competitor analysis",
        creditsToDeduct: 5,
        websiteId: activeWebsite?.id,
        websiteDomain: activeWebsite?.domain || yourUrl.replace(/^https?:\/\//i, "").split("/")[0],
        details: `Competitor gap analysis against ${filteredCompetitors.length} sites`,
      });

      if (!creditRes.success) {
        setInsufficientCreditsModal(true);
        setAnalyzing(false);
        return;
      }

      const res = await fetch("/api/competitors/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          yourUrl,
          competitorUrls: filteredCompetitors,
          websiteId: activeWebsite?.id || "temp_site",
          userId: user?.uid || "temp_user",
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Competitor analysis failed" }));
        throw new Error(err.error || "Failed to complete competitor analysis");
      }

      const report: CompetitorAnalysisReport = await res.json();
      setCurrentReport(report);

      // Persist to Firestore if user & website are authenticated
      if (user && activeWebsite) {
        try {
          await dbService.saveCompetitorAudit(report);
          setSavedReports((prev) => [report, ...prev.filter((r) => r.id !== report.id)]);
          showToast("Competitor benchmark saved to project history (5 credits deducted)!");
        } catch (saveErr) {
          console.error("Error saving competitor audit to Firestore:", saveErr);
        }
      }

      showToast("Competitor Analysis & AI Gap Report generated!");
    } catch (err: any) {
      console.error("Competitor Analysis Error:", err);
      setError(err.message || "Failed to inspect competitors and generate gap analysis");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSelectHistoryReport = (report: CompetitorAnalysisReport) => {
    setCurrentReport(report);
    setYourUrl(report.yourUrl);
    setCompetitorUrls(report.competitors.map((c) => c.url));
    setActiveTab("analysis");
    showToast(`Loaded benchmark against ${report.competitors.length} competitors.`);
  };

  const handleDeleteHistoryReport = async (reportId: string) => {
    try {
      await dbService.deleteCompetitorAudit(reportId);
      setSavedReports((prev) => prev.filter((r) => r.id !== reportId));
      if (currentReport?.id === reportId) {
        setCurrentReport(null);
      }
      showToast("Report deleted from Firestore history.");
    } catch (err) {
      console.error("Error deleting competitor audit:", err);
      showToast("Failed to delete report.");
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-indigo-950 border border-indigo-500/80 text-indigo-200 px-4 py-2.5 rounded-xl shadow-2xl text-xs font-semibold flex items-center gap-2 animate-in fade-in slide-in-from-bottom-3">
          <CheckCircle2 className="w-4 h-4 text-indigo-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Competitor Analysis & Gap Studio
            </h1>
            <Badge variant="primary" size="sm">
              <Users className="w-3.5 h-3.5 mr-1" /> Up to 5 Targets
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 max-w-3xl">
            Live multi-vector benchmarking across AEO, GEO, SEO, content depth, schema, and entity footprints with prescriptive AI gap analysis.
          </p>
        </div>

        {/* Tab Switcher: Live Analysis vs Audit History */}
        <div className="flex items-center bg-slate-900 border border-slate-800 p-1 rounded-xl self-start md:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab("analysis")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "analysis"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/50"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Comparison & Gap</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "history"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/50"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Saved Audits ({savedReports.length})</span>
          </button>
        </div>
      </div>

      {activeTab === "history" ? (
        <CompetitorReportHistory
          reports={savedReports}
          onSelectReport={handleSelectHistoryReport}
          onDeleteReport={handleDeleteHistoryReport}
          loading={loadingHistory}
        />
      ) : (
        <div className="space-y-8">
          {/* 1. Competitor Inputs Setup Card */}
          <CompetitorInputCard
            yourUrl={yourUrl}
            onYourUrlChange={setYourUrl}
            competitorUrls={competitorUrls}
            onCompetitorUrlsChange={setCompetitorUrls}
            onRunAnalysis={handleRunAnalysis}
            loading={analyzing}
          />

          {/* Error Banner */}
          {error && (
            <div className="bg-rose-950/40 border border-rose-800 text-rose-200 p-4 rounded-xl text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">Competitor Audit Error</div>
                <div className="text-rose-300 mt-0.5">{error}</div>
              </div>
            </div>
          )}

          {/* 2. Side-by-Side Comparison Matrix Dashboard */}
          {currentReport && (
            <div className="space-y-8">
              {/* Matrix Table */}
              <CompetitorMatrixDashboard
                yourSite={currentReport.yourSiteData}
                competitors={currentReport.competitors}
              />

              {/* 3. AI Competitive Gap Analysis */}
              <AiGapAnalysisView
                gapAnalysis={currentReport.gapAnalysis}
                yourSite={currentReport.yourSiteData}
                competitors={currentReport.competitors}
              />
            </div>
          )}
        </div>
      )}

      {/* Insufficient Credits Prompt */}
      <InsufficientCreditsModal
        isOpen={insufficientCreditsModal}
        onClose={() => setInsufficientCreditsModal(false)}
        onUpgradeClick={() => {
          setInsufficientCreditsModal(false);
          setCheckoutModal(true);
        }}
        operationName="Competitor analysis"
        requiredCredits={5}
      />

      {/* Upgrade Checkout Modal */}
      <RazorpayCheckoutModal
        isOpen={checkoutModal}
        onClose={() => setCheckoutModal(false)}
      />
    </div>
  );
}
