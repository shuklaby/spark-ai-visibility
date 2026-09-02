import React from "react";
import { AgencyClient, DashboardPage } from "../../types";
import { useAgency } from "../../context/AgencyContext";
import { useWebsites } from "../../context/WebsiteContext";
import {
  X,
  Building2,
  Globe,
  Mail,
  Phone,
  Zap,
  FolderKanban,
  FileText,
  ExternalLink,
  ShieldCheck,
  Calendar,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Activity,
  Edit2
} from "lucide-react";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";

interface ClientDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  client: AgencyClient | null;
  onEditClient: (client: AgencyClient) => void;
  onNavigate: (page: DashboardPage) => void;
}

export function ClientDetailModal({
  isOpen,
  onClose,
  client,
  onEditClient,
  onNavigate,
}: ClientDetailModalProps) {
  const { projects, members } = useAgency();
  const { websites, setActiveWebsiteId } = useWebsites();

  if (!isOpen || !client) return null;

  const clientProjects = projects.filter((p) => p.clientId === client.id);
  const assignedTeam = members.filter((m) => (client.assignedMemberIds || []).includes(m.id));

  const creditUsagePercent = client.monthlyCreditLimit > 0
    ? Math.min(100, Math.round((client.creditsUsedThisMonth / client.monthlyCreditLimit) * 100))
    : 0;

  // Find if client domain is currently linked in global websites list
  const linkedWebsite = websites.find(
    (w) =>
      client.website &&
      (w.url.toLowerCase().includes(client.website.toLowerCase().replace(/https?:\/\//, "")) ||
       client.website.toLowerCase().includes(w.domain.toLowerCase()))
  );

  const handleLaunchAuditForClient = () => {
    if (linkedWebsite) {
      setActiveWebsiteId(linkedWebsite.id);
    }
    onClose();
    onNavigate("audit");
  };

  const handleGenerateReportForClient = () => {
    if (linkedWebsite) {
      setActiveWebsiteId(linkedWebsite.id);
    }
    onClose();
    onNavigate("reports");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs overflow-y-auto">
      <div className="bg-[#121215] border border-white/10 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header Banner */}
        <div className="relative p-6 border-b border-white/10 bg-linear-to-r from-indigo-950/40 via-purple-950/20 to-transparent">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#18181b] border border-white/10 flex items-center justify-center overflow-hidden shrink-0 shadow-lg">
                {client.logoUrl ? (
                  <img
                    src={client.logoUrl}
                    alt={client.companyName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Building2 className="w-7 h-7 text-indigo-400" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-white tracking-tight">{client.companyName}</h2>
                  <Badge variant={client.status === "active" ? "success" : "neutral"} size="sm">
                    {client.status.toUpperCase()}
                  </Badge>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Contact: {client.name} • {client.industry || "General Industry"}
                </p>
                {client.website && (
                  <a
                    href={client.website.startsWith("http") ? client.website : `https://${client.website}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 transition-colors mt-1 font-medium"
                  >
                    <Globe className="w-3 h-3" />
                    {client.website}
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                id="edit-client-detail-btn"
                variant="secondary"
                size="sm"
                onClick={() => {
                  onClose();
                  onEditClient(client);
                }}
                icon={<Edit2 className="w-3.5 h-3.5" />}
              >
                Edit
              </Button>
              <button
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* Top Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* AI Visibility Health */}
            <div className="p-4 rounded-xl bg-[#161618] border border-white/5">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>AI Visibility Health</span>
                <Activity className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">
                  {client.lastAuditScore || 81}%
                </span>
                <span className="text-[10px] text-emerald-400 font-semibold flex items-center">
                  <TrendingUp className="w-3 h-3 mr-0.5" /> +6.4%
                </span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                Last checked {client.lastAuditDate ? new Date(client.lastAuditDate).toLocaleDateString() : "recently"}
              </p>
            </div>

            {/* AI Credits Quota */}
            <div className="p-4 rounded-xl bg-[#161618] border border-white/5">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>AI Credits Quota</span>
                <Zap className="w-4 h-4 text-amber-400" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">
                  {client.creditsUsedThisMonth}
                </span>
                <span className="text-xs text-slate-500">/ {client.monthlyCreditLimit}</span>
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full mt-2 overflow-hidden">
                <div
                  className="h-full bg-amber-400 rounded-full transition-all duration-300"
                  style={{ width: `${creditUsagePercent}%` }}
                />
              </div>
            </div>

            {/* Active Projects */}
            <div className="p-4 rounded-xl bg-[#161618] border border-white/5">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>Active Campaigns</span>
                <FolderKanban className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">
                  {clientProjects.length}
                </span>
                <span className="text-xs text-slate-500">projects</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                {clientProjects.filter((p) => p.status === "active").length} actively in progress
              </p>
            </div>
          </div>

          {/* Quick Actions Bar */}
          <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/20 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="text-xs font-bold text-white">Run Client Audit or Executive Report</h4>
              <p className="text-[11px] text-slate-400">
                Execute AI crawler checks or export a white-labeled assessment for this account
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                id="run-client-audit-btn"
                variant="secondary"
                size="sm"
                onClick={handleLaunchAuditForClient}
                icon={<Sparkles className="w-3.5 h-3.5 text-indigo-400" />}
              >
                Run AI Audit
              </Button>
              <Button
                id="client-generate-report-btn"
                variant="primary"
                size="sm"
                onClick={handleGenerateReportForClient}
                icon={<FileText className="w-3.5 h-3.5" />}
              >
                White-Label Report
              </Button>
            </div>
          </div>

          {/* Contact Details & Assigned Team */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#161618] border border-white/5 space-y-2.5">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider text-slate-400">
                Contact & Account Info
              </h4>
              <div className="space-y-1.5 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="text-slate-400">Email:</span>
                  <a href={`mailto:${client.email}`} className="text-white hover:underline">
                    {client.email}
                  </a>
                </div>
                {client.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span className="text-slate-400">Phone:</span>
                    <span className="text-white">{client.phone}</span>
                  </div>
                )}
                {client.notes && (
                  <div className="pt-2 border-t border-white/5 text-[11px] text-slate-400">
                    <span className="font-semibold text-slate-300">Notes: </span>
                    {client.notes}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#161618] border border-white/5 space-y-2.5">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider text-slate-400">
                Assigned Team Members
              </h4>
              {assignedTeam.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No specific members assigned yet.</p>
              ) : (
                <div className="space-y-2">
                  {assignedTeam.map((mem) => (
                    <div key={mem.id} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-300">
                          {mem.name.charAt(0)}
                        </div>
                        <span className="text-white font-medium">{mem.name}</span>
                      </div>
                      <Badge variant="neutral" size="sm">
                        {mem.role}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Client Projects List */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider text-slate-400">
              Active Optimization Projects ({clientProjects.length})
            </h4>
            {clientProjects.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#161618] border border-white/5 text-center text-xs text-slate-500">
                No active projects created for this client yet.
              </div>
            ) : (
              <div className="space-y-2">
                {clientProjects.map((p) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-xl bg-[#161618] border border-white/5 hover:border-white/10 transition-colors flex items-center justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h5 className="text-xs font-bold text-white">{p.name}</h5>
                        <Badge
                          variant={
                            p.status === "completed"
                              ? "success"
                              : p.status === "active"
                              ? "primary"
                              : "neutral"
                          }
                          size="sm"
                        >
                          {p.status.replace("_", " ").toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{p.description || "No description"}</p>
                      {p.targetKeywords && p.targetKeywords.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {p.targetKeywords.map((kw, i) => (
                            <span
                              key={i}
                              className="text-[9px] px-1.5 py-0.5 rounded-md bg-white/5 text-slate-300 font-mono"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {p.dueDate && (
                      <div className="text-right text-[11px] text-slate-500 shrink-0 ml-4">
                        <span>Due: </span>
                        <span className="text-slate-300 font-medium">{p.dueDate}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/10 bg-white/[0.02] flex items-center justify-end">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
