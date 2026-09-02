import React, { useState, useEffect } from "react";
import { DashboardPage, AiVisibilityReport, AeoRecord, GeoRecord, SchemaAuditResult, CompetitorAnalysisReport, AiMonitoringObservation, AiMonitoringQuery, SavedContentDocument, SavedSchemaItem } from "../../types";
import { useWebsites } from "../../context/WebsiteContext";
import { useAuth } from "../../context/AuthContext";
import { dbService } from "../../lib/firebase";
import {
  FileText,
  Download,
  Printer,
  Calendar,
  Sparkles,
  CheckCircle2,
  Share2,
  Clock,
  Plus,
  TrendingUp,
  TrendingDown,
  Trash2,
  FileCode,
  Eye,
  AlertTriangle,
  BarChart3,
  Layers,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Loader2
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Card, CardHeader } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { ReportViewModal } from "../../components/reports/ReportViewModal";
import { ReportGeneratorModal } from "../../components/reports/ReportGeneratorModal";
import { generateStandaloneReportHtml } from "../../lib/reportHtmlExport";
import { compileAiVisibilityReport } from "../../lib/reportGenerator";
import { InsufficientCreditsModal } from "../../components/modals/InsufficientCreditsModal";
import { RazorpayCheckoutModal } from "../../components/modals/RazorpayCheckoutModal";
import { useAgency } from "../../context/AgencyContext";

export function ReportsPage({ onNavigate }: { onNavigate: (page: DashboardPage) => void }) {
  const { activeWebsite, audits } = useWebsites();
  const { user } = useAuth();
  const { whiteLabelSettings, isAgencyPlan } = useAgency();

  const [reports, setReports] = useState<AiVisibilityReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeReportForView, setActiveReportForView] = useState<AiVisibilityReport | null>(null);
  const [showGeneratorModal, setShowGeneratorModal] = useState(false);
  const [insufficientCreditsModal, setInsufficientCreditsModal] = useState(false);
  const [checkoutModal, setCheckoutModal] = useState(false);

  // Aux state for full audit data synthesis
  const [aeoRecords, setAeoRecords] = useState<AeoRecord[]>([]);
  const [geoRecords, setGeoRecords] = useState<GeoRecord[]>([]);
  const [schemaAudits, setSchemaAudits] = useState<SchemaAuditResult[]>([]);
  const [competitorAudits, setCompetitorAudits] = useState<CompetitorAnalysisReport[]>([]);
  const [monitoringObservations, setMonitoringObservations] = useState<AiMonitoringObservation[]>([]);
  const [monitoringQueries, setMonitoringQueries] = useState<AiMonitoringQuery[]>([]);
  const [savedContent, setSavedContent] = useState<SavedContentDocument[]>([]);
  const [savedSchemas, setSavedSchemas] = useState<SavedSchemaItem[]>([]);

  // Fetch reports & grounding audit data for active website
  const loadReportsAndData = async () => {
    if (!activeWebsite) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [
        savedReports,
        aeo,
        geo,
        schemas,
        competitors,
        observations,
        queries,
        content,
        schemaItems
      ] = await Promise.all([
        dbService.getVisibilityReports(activeWebsite.id),
        dbService.getAeoRecords(activeWebsite.id),
        dbService.getGeoRecords(activeWebsite.id),
        dbService.getSchemaAudits(activeWebsite.id),
        dbService.getCompetitorAudits(activeWebsite.id),
        dbService.getMonitoringObservations(activeWebsite.id),
        dbService.getMonitoringQueries(activeWebsite.id),
        dbService.getSavedContentDocuments(activeWebsite.id),
        dbService.getSavedSchemas(activeWebsite.id)
      ]);

      setReports(savedReports);
      setAeoRecords(aeo);
      setGeoRecords(geo);
      setSchemaAudits(schemas);
      setCompetitorAudits(competitors);
      setMonitoringObservations(observations);
      setMonitoringQueries(queries);
      setSavedContent(content);
      setSavedSchemas(schemaItems);

      // If no saved reports exist yet, but audits do exist, automatically compile a current month report preview
      if (savedReports.length === 0 && audits.length > 0 && user) {
        const currentMonthStr = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;
        const autoReport = compileAiVisibilityReport({
          website: activeWebsite,
          userId: user.uid,
          month: currentMonthStr,
          audits,
          aeoRecords: aeo,
          geoRecords: geo,
          schemaAudits: schemas,
          competitorAudits: competitors,
          monitoringObservations: observations,
          monitoringQueries: queries,
          savedContent: content,
          savedSchemas: schemaItems,
        });

        // Persist initial report
        await dbService.saveVisibilityReport(autoReport);
        setReports([autoReport]);
      }
    } catch (error) {
      console.error("Error loading visibility reports data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReportsAndData();
  }, [activeWebsite?.id]);

  const handleSaveGeneratedReport = async (report: AiVisibilityReport) => {
    if (!user) return;
    try {
      // Deduct AI credits for Report generation (4 credits)
      const creditRes = await dbService.deductCredits({
        userId: user.uid,
        operation: "Report generation",
        creditsToDeduct: 4,
        websiteId: activeWebsite?.id,
        websiteDomain: activeWebsite?.domain || report.domain,
        details: `Monthly visibility report generation for ${report.month}`,
      });

      if (!creditRes.success) {
        setInsufficientCreditsModal(true);
        return;
      }

      await dbService.saveVisibilityReport(report);
      setReports((prev) => [report, ...prev.filter((r) => r.id !== report.id && r.month !== report.month)]);
      setActiveReportForView(report);
    } catch (error) {
      console.error("Failed to save report:", error);
    }
  };

  const handleDeleteReport = async (reportId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this monthly visibility report?")) {
      return;
    }
    try {
      await dbService.deleteVisibilityReport(reportId);
      setReports((prev) => prev.filter((r) => r.id !== reportId));
      if (activeReportForView?.id === reportId) {
        setActiveReportForView(null);
      }
    } catch (error) {
      console.error("Error deleting report:", error);
    }
  };

  const handleDownloadHtml = (report: AiVisibilityReport, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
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

  const handleDownloadJson = (report: AiVisibilityReport, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `AI-Visibility-Report-${report.domain}-${report.month}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-400";
    if (score >= 60) return "text-amber-400";
    return "text-rose-400";
  };

  const latestReport = reports[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            AI Visibility Monthly Reports
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Comprehensive diagnostic reports synthesized from authentic crawl audits, AEO, GEO, schema health, and live query observations.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            variant="secondary"
            size="sm"
            onClick={loadReportsAndData}
            icon={loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh Data
          </Button>

          {activeWebsite && user && (
            <Button
              id="generate-monthly-report-btn"
              variant="glow"
              size="sm"
              onClick={() => setShowGeneratorModal(true)}
              icon={<Sparkles className="w-3.5 h-3.5" />}
            >
              Generate Monthly Report
            </Button>
          )}
        </div>
      </div>

      {/* Top Highlights Banner if latest report exists */}
      {latestReport && (
        <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-950/40 via-slate-900 to-slate-950 border border-indigo-500/20 shadow-xl space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  Latest Period: {latestReport.monthLabel}
                </span>
                <span className="text-xs text-slate-400">
                  {latestReport.domain}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white">
                Executive AI Visibility Summary
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
                {latestReport.executiveSummary}
              </p>
            </div>

            {/* Score pill & Quick View button */}
            <div className="flex items-center gap-4 shrink-0">
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-center min-w-[130px]">
                <div className={`text-4xl font-black ${getScoreColor(latestReport.overallScore)}`}>
                  {latestReport.overallScore}
                </div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">
                  Overall Score
                </div>
                {latestReport.overallDelta !== undefined && (
                  <div className="text-[11px] font-bold mt-0.5">
                    {latestReport.overallDelta >= 0 ? (
                      <span className="text-emerald-400 flex items-center justify-center gap-0.5">
                        <TrendingUp className="w-3 h-3" /> +{latestReport.overallDelta} MoM
                      </span>
                    ) : (
                      <span className="text-rose-400 flex items-center justify-center gap-0.5">
                        <TrendingDown className="w-3 h-3" /> {latestReport.overallDelta} MoM
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <Button
                  variant="glow"
                  size="sm"
                  onClick={() => setActiveReportForView(latestReport)}
                  icon={<Eye className="w-3.5 h-3.5" />}
                >
                  View Full Report
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={(e) => handleDownloadHtml(latestReport, e)}
                  icon={<Download className="w-3.5 h-3.5" />}
                >
                  Download HTML
                </Button>
              </div>
            </div>
          </div>

          {/* 8-Pillar Score Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 pt-3 border-t border-slate-800/80">
            <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800/60 text-center">
              <div className="text-[10px] text-slate-400 uppercase font-bold">AEO</div>
              <div className={`text-sm font-extrabold ${getScoreColor(latestReport.aeoScore)}`}>{latestReport.aeoScore}</div>
            </div>
            <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800/60 text-center">
              <div className="text-[10px] text-slate-400 uppercase font-bold">GEO</div>
              <div className={`text-sm font-extrabold ${getScoreColor(latestReport.geoScore)}`}>{latestReport.geoScore}</div>
            </div>
            <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800/60 text-center">
              <div className="text-[10px] text-slate-400 uppercase font-bold">SEO/Tech</div>
              <div className={`text-sm font-extrabold ${getScoreColor(latestReport.seoScore)}`}>{latestReport.seoScore}</div>
            </div>
            <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800/60 text-center">
              <div className="text-[10px] text-slate-400 uppercase font-bold">Content</div>
              <div className={`text-sm font-extrabold ${getScoreColor(latestReport.contentScore)}`}>{latestReport.contentScore}</div>
            </div>
            <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800/60 text-center">
              <div className="text-[10px] text-slate-400 uppercase font-bold">Entity</div>
              <div className={`text-sm font-extrabold ${getScoreColor(latestReport.entityScore)}`}>{latestReport.entityScore}</div>
            </div>
            <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800/60 text-center">
              <div className="text-[10px] text-slate-400 uppercase font-bold">Schema</div>
              <div className={`text-sm font-extrabold ${getScoreColor(latestReport.schemaScore)}`}>{latestReport.schemaScore}</div>
            </div>
            <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800/60 text-center">
              <div className="text-[10px] text-slate-400 uppercase font-bold">Local</div>
              <div className={`text-sm font-extrabold ${getScoreColor(latestReport.localScore)}`}>{latestReport.localScore}</div>
            </div>
            <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800/60 text-center">
              <div className="text-[10px] text-slate-400 uppercase font-bold">Citation</div>
              <div className={`text-sm font-extrabold ${getScoreColor(latestReport.citationReadiness)}`}>{latestReport.citationReadiness}</div>
            </div>
          </div>
        </div>
      )}

      {/* Reports Archive List */}
      <Card className="space-y-4">
        <CardHeader
          title="Monthly Visibility Report Archive"
          subtitle="Historic snapshots saved in Firestore for this property"
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowGeneratorModal(true)}
              icon={<Plus className="w-3.5 h-3.5" />}
            >
              New Monthly Report
            </Button>
          }
        />

        {loading ? (
          <div className="p-12 text-center flex flex-col items-center justify-center space-y-3">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
            <p className="text-xs text-slate-400">Loading stored monthly reports...</p>
          </div>
        ) : reports.length === 0 ? (
          <div className="p-12 text-center bg-slate-950/40 rounded-xl border border-dashed border-slate-800 space-y-3">
            <div className="w-12 h-12 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white">No Monthly Visibility Reports Generated Yet</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Generate an executive monthly report aggregating your AEO, GEO, schema health, crawl status, and query tracking data without fabricated statistics.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button
                variant="glow"
                size="sm"
                onClick={() => setShowGeneratorModal(true)}
                icon={<Sparkles className="w-3.5 h-3.5" />}
              >
                Generate Monthly Report
              </Button>
              {audits.length === 0 && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onNavigate("audit")}
                >
                  Run Website Audit First
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map((report) => (
              <div
                key={report.id}
                onClick={() => setActiveReportForView(report)}
                className="group flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/40 hover:bg-slate-900/60 transition-all cursor-pointer shadow-sm"
              >
                {/* Left meta info */}
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-extrabold px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      {report.monthLabel}
                    </span>
                    <span className="text-xs font-bold text-white group-hover:text-indigo-300 transition-colors">
                      {report.domain}
                    </span>
                    <span className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Generated {new Date(report.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-1">
                    {report.executiveSummary}
                  </p>

                  <div className="flex items-center gap-4 text-[11px] text-slate-400 flex-wrap">
                    <span><strong>{report.criticalIssues.length}</strong> Critical Issues</span>
                    <span>•</span>
                    <span><strong>{report.opportunities.length}</strong> Opportunities</span>
                    <span>•</span>
                    <span><strong>{report.completedActions.length}</strong> Completed Actions</span>
                    <span>•</span>
                    <span><strong>{report.recommendedNextSteps.length}</strong> Roadmap Steps</span>
                  </div>
                </div>

                {/* Score & Action Buttons */}
                <div className="flex items-center gap-3 self-end lg:self-center shrink-0">
                  <div className="text-right pr-2">
                    <div className={`text-2xl font-black ${getScoreColor(report.overallScore)}`}>
                      {report.overallScore}/100
                    </div>
                    <div className="text-[10px] font-semibold text-slate-500 uppercase">
                      Overall Score
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                    <Button
                      variant="glow"
                      size="sm"
                      onClick={() => setActiveReportForView(report)}
                      icon={<Eye className="w-3.5 h-3.5" />}
                    >
                      View Report
                    </Button>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={(e) => handleDownloadHtml(report, e)}
                      title="Download Standalone HTML"
                      icon={<Download className="w-3.5 h-3.5" />}
                    >
                      HTML
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => handleDownloadJson(report, e)}
                      title="Export JSON"
                      icon={<FileCode className="w-3.5 h-3.5" />}
                    />

                    <button
                      onClick={(e) => handleDeleteReport(report.id, e)}
                      className="p-2 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                      title="Delete Report"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Report Generator Modal */}
      {showGeneratorModal && activeWebsite && user && (
        <ReportGeneratorModal
          website={activeWebsite}
          userId={user.uid}
          audits={audits}
          aeoRecords={aeoRecords}
          geoRecords={geoRecords}
          schemaAudits={schemaAudits}
          competitorAudits={competitorAudits}
          monitoringObservations={monitoringObservations}
          monitoringQueries={monitoringQueries}
          savedContent={savedContent}
          savedSchemas={savedSchemas}
          previousReports={reports}
          onGenerate={handleSaveGeneratedReport}
          onClose={() => setShowGeneratorModal(false)}
          onRunAuditRequest={() => onNavigate("audit")}
        />
      )}

      {/* View Report Full Modal */}
      {activeReportForView && (
        <ReportViewModal
          report={activeReportForView}
          onClose={() => setActiveReportForView(null)}
        />
      )}

      {/* Insufficient Credits Prompt */}
      <InsufficientCreditsModal
        isOpen={insufficientCreditsModal}
        onClose={() => setInsufficientCreditsModal(false)}
        onUpgradeClick={() => {
          setInsufficientCreditsModal(false);
          setCheckoutModal(true);
        }}
        operationName="Report generation"
        requiredCredits={4}
      />

      {/* Upgrade Checkout Modal */}
      <RazorpayCheckoutModal
        isOpen={checkoutModal}
        onClose={() => setCheckoutModal(false)}
      />
    </div>
  );
}
