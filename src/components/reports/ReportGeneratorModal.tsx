import React, { useState } from "react";
import {
  X,
  Sparkles,
  Calendar,
  Layers,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Loader2,
  RefreshCw
} from "lucide-react";
import { Button } from "../ui/Button";
import { Website, AuditResult, AeoRecord, GeoRecord, SchemaAuditResult, CompetitorAnalysisReport, AiMonitoringObservation, AiMonitoringQuery, SavedContentDocument, SavedSchemaItem, AiVisibilityReport } from "../../types";
import { compileAiVisibilityReport, formatMonthLabel } from "../../lib/reportGenerator";

interface ReportGeneratorModalProps {
  website: Website;
  userId: string;
  audits: AuditResult[];
  aeoRecords?: AeoRecord[];
  geoRecords?: GeoRecord[];
  schemaAudits?: SchemaAuditResult[];
  competitorAudits?: CompetitorAnalysisReport[];
  monitoringObservations?: AiMonitoringObservation[];
  monitoringQueries?: AiMonitoringQuery[];
  savedContent?: SavedContentDocument[];
  savedSchemas?: SavedSchemaItem[];
  previousReports?: AiVisibilityReport[];
  onGenerate: (report: AiVisibilityReport) => Promise<void>;
  onClose: () => void;
  onRunAuditRequest?: () => void;
}

export function ReportGeneratorModal({
  website,
  userId,
  audits,
  aeoRecords = [],
  geoRecords = [],
  schemaAudits = [],
  competitorAudits = [],
  monitoringObservations = [],
  monitoringQueries = [],
  savedContent = [],
  savedSchemas = [],
  previousReports = [],
  onGenerate,
  onClose,
  onRunAuditRequest
}: ReportGeneratorModalProps) {
  // Generate list of recent months (e.g. current month and past 5 months)
  const generateMonthOptions = () => {
    const options: Array<{ value: string; label: string }> = [];
    const now = new Date();
    for (let i = 0; i < 6; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const val = `${year}-${month}`;
      options.push({
        value: val,
        label: formatMonthLabel(val),
      });
    }
    return options;
  };

  const monthOptions = generateMonthOptions();
  const [selectedMonth, setSelectedMonth] = useState<string>(monthOptions[0].value);
  const [isGenerating, setIsGenerating] = useState(false);

  // Check how much data exists for this website
  const auditsInSelectedMonth = audits.filter((a) => a.createdAt && a.createdAt.startsWith(selectedMonth));
  const hasAuditsInMonth = auditsInSelectedMonth.length > 0;
  const hasAnyAudits = audits.length > 0;

  const handleCreateReport = async () => {
    setIsGenerating(true);
    try {
      // Find previous month report if available
      const [currY, currM] = selectedMonth.split("-").map(Number);
      const prevDate = new Date(currY, currM - 2, 1);
      const prevMonthStr = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, "0")}`;
      const previousReport = previousReports.find((r) => r.month === prevMonthStr) || null;

      const report = compileAiVisibilityReport({
        website,
        userId,
        month: selectedMonth,
        audits,
        aeoRecords,
        geoRecords,
        schemaAudits,
        competitorAudits,
        monitoringObservations,
        monitoringQueries,
        savedContent,
        savedSchemas,
        previousReport,
      });

      await onGenerate(report);
      onClose();
    } catch (error) {
      console.error("Error creating report:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Generate AI Visibility Report</h3>
              <p className="text-xs text-slate-400">Synthesize authentic scores, findings & roadmap for {website.domain}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Month Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" /> Reporting Period (Month)
            </label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
            >
              {monthOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label} ({opt.value})
                </option>
              ))}
            </select>
          </div>

          {/* Stored Data Audit Verification */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Stored Data Grounding</span>
              <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> No Synthetics
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Diagnostic Audits:</span>
                <span className="font-bold text-white">
                  {hasAuditsInMonth ? `${auditsInSelectedMonth.length} in ${selectedMonth}` : audits.length > 0 ? `${audits.length} latest available` : "0 (Baseline)"}
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">GEO & AEO Records:</span>
                <span className="font-bold text-white">{geoRecords.length + aeoRecords.length} records</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Schema & Content Assets:</span>
                <span className="font-bold text-white">{savedSchemas.length + savedContent.length} items</span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-400">Monitoring Observations:</span>
                <span className="font-bold text-white">{monitoringObservations.length} query checks</span>
              </div>
            </div>

            {!hasAnyAudits && (
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 space-y-2">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  No website audits on file yet.
                </div>
                <p className="text-[11px] text-amber-200/80 leading-relaxed">
                  For the highest accuracy report, run a live crawl diagnostic first so exact robot rules, schemas, and direct answer scores can be synthesized.
                </p>
                {onRunAuditRequest && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      onClose();
                      onRunAuditRequest();
                    }}
                    className="w-full text-xs"
                  >
                    Run Live Crawl Audit Now
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Included Pillars Preview */}
          <div className="space-y-1.5 text-xs text-slate-400">
            <span className="font-bold text-slate-300">Generated Report Contents:</span>
            <div className="grid grid-cols-2 gap-1 text-[11px] text-slate-300">
              <span>• Executive Summary</span>
              <span>• 8-Pillar Score Matrix</span>
              <span>• AI Crawler Access Status</span>
              <span>• Critical Issues & Fixes</span>
              <span>• High-Impact Opportunities</span>
              <span>• Competitor Benchmarking</span>
              <span>• Completed Actions Log</span>
              <span>• Next Steps Roadmap</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-slate-800 bg-slate-950/50 flex items-center justify-end gap-3">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isGenerating}>
            Cancel
          </Button>
          <Button
            variant="glow"
            size="sm"
            onClick={handleCreateReport}
            disabled={isGenerating}
            icon={isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          >
            {isGenerating ? "Synthesizing Report..." : "Generate Monthly Report"}
          </Button>
        </div>

      </div>
    </div>
  );
}
