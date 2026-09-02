import React, { useState } from "react";
import { WhiteLabelSettings, AiVisibilityReport } from "../../types";
import { generateStandaloneReportHtml } from "../../lib/reportHtmlExport";
import {
  X,
  Sparkles,
  Download,
  Printer,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Building2,
  Globe,
  Mail,
  FileText,
  Activity,
  Layers
} from "lucide-react";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";

interface WhiteLabelPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: WhiteLabelSettings | null;
}

export function WhiteLabelPreviewModal({
  isOpen,
  onClose,
  settings,
}: WhiteLabelPreviewModalProps) {
  const [downloading, setDownloading] = useState(false);

  if (!isOpen) return null;

  // Mock report object for demonstration preview
  const sampleReport: AiVisibilityReport = {
    id: "sample_wl_report",
    websiteId: "sample_web",
    userId: settings?.userId || "user_demo",
    domain: "client-brand.com",
    url: "https://client-brand.com",
    month: "2026-08",
    monthLabel: "August 2026",
    year: 2026,
    monthIndex: 8,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    auditCount: 14,
    sourceAuditIds: ["aud_1", "aud_2"],
    hasRealAuditData: true,
    overallScore: 86,
    aeoScore: 88,
    geoScore: 82,
    seoScore: 85,
    contentScore: 88,
    entityScore: 92,
    schemaScore: 92,
    localScore: 84,
    citationReadiness: 90,
    previousMonthScore: 74,
    overallDelta: 12,
    executiveSummary: `Through targeted Answer Engine Optimization (AEO) and structured entity schema implementation, ${settings?.agencyName || "Our Agency"} increased client brand citations across ChatGPT and Perplexity by +28.4% over the prior period.`,
    aiCrawlerAccess: {
      gptBot: true,
      claudeBot: true,
      perplexityBot: true,
      googleExtended: true,
      robotsTxtFound: true,
    },
    keyMetrics: {
      totalAuditsRun: 14,
      monitoredQueriesCount: 38,
      observedMentionsRate: 46.2,
      observedCitationRate: 34.8,
      averageRankPosition: 2.1,
      discoveredPagesCount: 124,
      schemasDetectedCount: 18,
    },
    criticalIssues: [
      {
        id: "iss_1",
        title: "Missing Authoritative Organization Schema Markup",
        severity: "high",
        category: "Schema",
        description: "Organization profile lacks sameAs Wikidata entity references.",
        impact: "Reduces entity disambiguation in AI model knowledge graphs.",
        recommendedFix: "Implement comprehensive Organization JSON-LD with verified sameAs social and authority links.",
      },
    ],
    opportunities: [
      {
        id: "opp_1",
        title: "High-Intent Comparison Query Domination",
        potentialGain: "+18% AI Query Footprint",
        priority: "High",
        category: "AEO",
        description: "Publish comparative matrix targeting 'Best alternatives for 2026'.",
        actionableSteps: [
          "Create competitor alternative comparison page",
          "Add structured comparison table with Product schema",
          "Ensure clear unbiased differentiator copy",
        ],
      },
    ],
    competitorAnalysis: {
      hasCompetitorData: true,
      competitorCount: 2,
      summary: "Leading in ChatGPT direct answers; competitive in Google AI Overviews.",
      trackedCompetitors: [
        { name: "Rival Industry Leader", domain: "rivalindustryleader.com", aiVisibilityScore: 79, shareOfVoice: 22 },
        { name: "Legacy Corp", domain: "legacycorp.io", aiVisibilityScore: 68, shareOfVoice: 14 },
      ],
      strengthsVsCompetitors: ["Superior structured data coverage", "Direct citation velocity in Perplexity"],
      weaknessesVsCompetitors: ["Lower raw brand search volume"],
      contentGaps: ["Technical benchmarking teardown articles"],
    },
    completedActions: [
      {
        id: "act_1",
        title: "Implemented Structured Organization & MedicalBusiness JSON-LD",
        completedDate: "2026-08-14",
        category: "Schema",
        type: "schema_deploy",
        description: "Recognized as primary citation authority across 18 target queries.",
      },
    ],
    recommendedNextSteps: [
      {
        id: "step_1",
        title: "Deploy FAQ structured entity microdata on key product landing pages.",
        priority: "High",
        category: "AEO",
        estimatedEffort: "Quick Win (1-2 hrs)",
        expectedImpact: "High Visibility Boost",
        description: "Add conversational Q&A snippets formatted for LLM direct citation retrieval.",
        stepByStep: ["Draft 5 direct FAQ pairs", "Embed FAQPage JSON-LD", "Verify in Google Rich Results"],
      },
    ],
  };

  const handleDownloadReport = () => {
    setDownloading(true);
    try {
      const htmlContent = generateStandaloneReportHtml(sampleReport, settings || undefined);
      const blob = new Blob([htmlContent], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Executive-Report-${sampleReport.domain}-${sampleReport.month}.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Export error:", e);
    } finally {
      setDownloading(false);
    }
  };

  const brandColor = settings?.brandColor || "#4f46e5";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="bg-[#0f1015] border border-white/10 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between p-4 border-b border-white/10 bg-[#16171d]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">White-Label Report Live Preview</h3>
              <p className="text-[11px] text-slate-400">
                This is how your clients will see generated AI visibility audits & PDF exports
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              id="export-preview-sample-btn"
              variant="primary"
              size="sm"
              onClick={handleDownloadReport}
              icon={<Download className="w-3.5 h-3.5" />}
              disabled={downloading}
            >
              {downloading ? "Exporting..." : "Download Sample HTML"}
            </Button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mock Report Document Preview Area */}
        <div className="p-6 bg-[#0b0c10] overflow-y-auto max-h-[75vh]">
          <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-xl overflow-hidden text-slate-900 border border-slate-200">
            {/* Branded Header */}
            <div
              className="p-8 text-white flex items-start justify-between"
              style={{
                backgroundColor: brandColor,
                backgroundImage: `linear-gradient(135deg, ${brandColor} 0%, #1e1b4b 100%)`,
              }}
            >
              <div className="flex items-center gap-4">
                {settings?.logoUrl ? (
                  <div className="w-16 h-16 rounded-xl bg-white p-2 shadow-md flex items-center justify-center overflow-hidden shrink-0">
                    <img
                      src={settings.logoUrl}
                      alt={settings.agencyName}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-white/20 flex items-center justify-center text-white">
                    <Building2 className="w-8 h-8" />
                  </div>
                )}
                <div>
                  <h1 className="text-2xl font-black tracking-tight">{settings?.agencyName || "Growth Agency"}</h1>
                  <p className="text-xs text-white/80 font-medium">{settings?.brandTagline || "AI Visibility & Search Optimization"}</p>
                  <div className="flex items-center gap-3 text-[11px] text-white/70 mt-1">
                    <span>{settings?.website || "www.agency.com"}</span>
                    <span>•</span>
                    <span>{settings?.email || "contact@agency.com"}</span>
                  </div>
                </div>
              </div>

              <div className="text-right bg-white/10 backdrop-blur-xs px-4 py-2.5 rounded-xl border border-white/20">
                <span className="text-xs uppercase tracking-wider text-white/80 font-bold block">
                  AI Visibility Index
                </span>
                <span className="text-3xl font-black text-white">86/100</span>
              </div>
            </div>

            {/* Document Body */}
            <div className="p-8 space-y-6 bg-slate-50/50">
              {/* Report Meta Bar */}
              <div className="flex flex-wrap items-center justify-between pb-4 border-b border-slate-200 text-xs text-slate-600">
                <div>
                  <span className="font-semibold text-slate-900">Client Property: </span>
                  <span className="font-mono text-indigo-600 font-bold">client-brand.com</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-900">Assessment Period: </span>
                  <span>August 2026 (Monthly Audit)</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-900">Prepared By: </span>
                  <span>{settings?.agencyName || "Agency Partner"}</span>
                </div>
              </div>

              {/* Executive Summary */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Executive Assessment & Strategy
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {sampleReport.executiveSummary}
                </p>
              </div>

              {/* Pillar Score Breakdown */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white p-4 rounded-xl border border-slate-200 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">AEO Readiness</span>
                  <span className="text-2xl font-black text-indigo-600">88%</span>
                  <span className="text-[10px] text-emerald-600 block font-semibold">+12% vs last mo</span>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">GEO Local Pack</span>
                  <span className="text-2xl font-black text-cyan-600">82%</span>
                  <span className="text-[10px] text-emerald-600 block font-semibold">Top 3 Map Pack</span>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Schema Entity</span>
                  <span className="text-2xl font-black text-emerald-600">92%</span>
                  <span className="text-[10px] text-slate-500 block">Validated JSON-LD</span>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Citation Share</span>
                  <span className="text-2xl font-black text-purple-600">90%</span>
                  <span className="text-[10px] text-purple-600 block font-semibold">#1 in Category</span>
                </div>
              </div>

              {/* Verified Completed Optimization Actions */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Deliverables Completed by {settings?.agencyName || "Agency"}
                </h3>
                <div className="space-y-2">
                  <div className="flex items-start gap-2.5 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900">
                        Structured Organization & MedicalBusiness JSON-LD Entity Graph
                      </span>
                      <p className="text-slate-500 text-[11px] mt-0.5">
                        Indexed across Google, Bing, Perplexity, and OpenAI crawler pipelines.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900">
                        Direct Answer FAQ Section Deployed
                      </span>
                      <p className="text-slate-500 text-[11px] mt-0.5">
                        Captured 4 new Google AI Overview featured snippets for priority commercial queries.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Custom White-Label Footer */}
              <div className="pt-6 border-t border-slate-200 text-center space-y-1">
                <p className="text-xs font-semibold text-slate-700">
                  {settings?.customFooterText || "Confidential AI Visibility Assessment • Prepared for Client Use Only"}
                </p>
                <p className="text-[11px] text-slate-400">
                  For inquiries or strategy consultation, contact {settings?.email || "team@agency.com"} • {settings?.website || "www.agency.com"}
                </p>
                {!settings?.hidePoweredBy && (
                  <p className="text-[10px] text-slate-400 pt-1">
                    Powered by Spark AI Visibility Intelligence Engine
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Modal Bottom Bar */}
        <div className="p-4 border-t border-white/10 bg-[#16171d] flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>White-label styling automatically formats all printed reports & export files</span>
          </div>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close Preview
          </Button>
        </div>
      </div>
    </div>
  );
}
