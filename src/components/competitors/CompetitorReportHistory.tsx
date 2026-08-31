import React from "react";
import { CompetitorAnalysisReport } from "../../types";
import {
  Clock,
  Trash2,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Users,
  Calendar,
  Layers,
  Award,
} from "lucide-react";
import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";

interface CompetitorReportHistoryProps {
  reports: CompetitorAnalysisReport[];
  onSelectReport: (report: CompetitorAnalysisReport) => void;
  onDeleteReport: (reportId: string) => void;
  loading: boolean;
}

export function CompetitorReportHistory({
  reports,
  onSelectReport,
  onDeleteReport,
  loading,
}: CompetitorReportHistoryProps) {
  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs">Loading saved competitor audit reports from Firestore...</p>
      </div>
    );
  }

  if (reports.length === 0) {
    return (
      <Card className="p-10 text-center bg-slate-900/60 border-slate-800 space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mx-auto">
          <Users className="w-6 h-6" />
        </div>
        <h4 className="text-sm font-bold text-white">No Saved Competitor Reports</h4>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          Run your first competitor benchmark to store audit histories and monitor your search share-of-voice over time.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-indigo-400" />
          <h3 className="text-sm font-bold text-white">
            Saved Competitor Audits ({reports.length})
          </h3>
        </div>
        <p className="text-xs text-slate-400">Stored in your project Firestore database</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reports.map((report) => {
          const dateStr = new Date(report.createdAt).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
          });

          return (
            <Card
              key={report.id}
              className="p-4 bg-slate-900/90 border-slate-800 hover:border-indigo-500/50 transition-all flex flex-col justify-between space-y-3 cursor-pointer group"
              onClick={() => onSelectReport(report)}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    {dateStr}
                  </span>
                  <Badge variant="primary" size="sm">
                    {report.competitors.length} Competitors
                  </Badge>
                </div>

                <h4 className="text-sm font-bold text-white group-hover:text-indigo-300 transition-colors">
                  {report.yourDomain} vs {report.competitors.map((c) => c.domain).slice(0, 2).join(", ")}
                  {report.competitors.length > 2 && ` +${report.competitors.length - 2} more`}
                </h4>

                <div className="grid grid-cols-3 gap-1 text-[11px] bg-slate-950 p-2 rounded-lg border border-slate-850">
                  <div className="text-center">
                    <div className="text-slate-500 text-[10px]">Your AEO</div>
                    <div className="font-extrabold text-cyan-400">{report.yourSiteData.aeoScore || "N/A"}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-slate-500 text-[10px]">Your GEO</div>
                    <div className="font-extrabold text-purple-400">{report.yourSiteData.geoScore || "N/A"}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-slate-500 text-[10px]">Your SEO</div>
                    <div className="font-extrabold text-emerald-400">{report.yourSiteData.seoScore || "N/A"}</div>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-indigo-400 font-semibold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  Load Audit <ChevronRight className="w-3.5 h-3.5" />
                </span>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteReport(report.id);
                  }}
                  className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                  title="Delete report"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
