import React, { useState } from "react";
import { DashboardPage, AgencyRole, AgencyClient, AgencyProject, AgencyMember, WhiteLabelSettings } from "../../types";
import { useAgency } from "../../context/AgencyContext";
import { useAuth } from "../../context/AuthContext";
import { useWebsites } from "../../context/WebsiteContext";
import {
  Building2,
  Users,
  FolderKanban,
  FileText,
  Zap,
  Sparkles,
  Search,
  Plus,
  Filter,
  Globe,
  Mail,
  Phone,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Activity,
  Edit2,
  Trash2,
  Crown,
  Eye,
  Sliders,
  Palette,
  Check,
  AlertCircle,
  HelpCircle,
  BarChart3,
  Loader2,
  Lock,
  RefreshCw,
  Layers
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { Card, CardHeader } from "../../components/ui/Card";
import { AddClientModal } from "../../components/agency/AddClientModal";
import { AddProjectModal } from "../../components/agency/AddProjectModal";
import { InviteMemberModal } from "../../components/agency/InviteMemberModal";
import { ClientDetailModal } from "../../components/agency/ClientDetailModal";
import { WhiteLabelPreviewModal } from "../../components/agency/WhiteLabelPreviewModal";

type AgencyTab = "overview" | "clients" | "projects" | "audits" | "team" | "white-label" | "credits";

export function AgencyDashboardPage({ onNavigate }: { onNavigate: (page: DashboardPage) => void }) {
  const { user, profile } = useAuth();
  const { websites, setActiveWebsiteId } = useWebsites();
  const {
    agency,
    clients,
    projects,
    members,
    whiteLabelSettings,
    loading,
    effectiveRole,
    setEffectiveRole,
    canManageTeam,
    canManageClients,
    canEditProjects,
    canGenerateReports,
    canConfigureWhiteLabel,
    isAgencyPlan,
    totalAllocatedCredits,
    totalUsedCredits,
    deleteClient,
    deleteProject,
    updateMemberRole,
    removeMember,
    saveWhiteLabelSettings,
    refreshAgencyData,
  } = useAgency();

  const [currentTab, setCurrentTab] = useState<AgencyTab>("overview");

  // Modals state
  const [showAddClientModal, setShowAddClientModal] = useState(false);
  const [editingClient, setEditingClient] = useState<AgencyClient | null>(null);
  const [inspectingClient, setInspectingClient] = useState<AgencyClient | null>(null);

  const [showAddProjectModal, setShowAddProjectModal] = useState(false);
  const [editingProject, setEditingProject] = useState<AgencyProject | null>(null);

  const [showInviteMemberModal, setShowInviteMemberModal] = useState(false);
  const [showWhiteLabelPreviewModal, setShowWhiteLabelPreviewModal] = useState(false);

  // Filters & search
  const [clientSearch, setClientSearch] = useState("");
  const [clientStatusFilter, setClientStatusFilter] = useState<string>("all");
  const [projectFilter, setProjectFilter] = useState<string>("all");
  const [projectSearch, setProjectSearch] = useState("");

  // White-label form state
  const [wlAgencyName, setWlAgencyName] = useState(whiteLabelSettings?.agencyName || agency?.name || "");
  const [wlLogoUrl, setWlLogoUrl] = useState(whiteLabelSettings?.logoUrl || "");
  const [wlWebsite, setWlWebsite] = useState(whiteLabelSettings?.website || agency?.website || "");
  const [wlEmail, setWlEmail] = useState(whiteLabelSettings?.email || agency?.email || "");
  const [wlTagline, setWlTagline] = useState(whiteLabelSettings?.brandTagline || agency?.brandTagline || "");
  const [wlBrandColor, setWlBrandColor] = useState(whiteLabelSettings?.brandColor || "#4f46e5");
  const [wlAccentColor, setWlAccentColor] = useState(whiteLabelSettings?.accentColor || "#06b6d4");
  const [wlFooterText, setWlFooterText] = useState(whiteLabelSettings?.customFooterText || "");
  const [wlHidePoweredBy, setWlHidePoweredBy] = useState(whiteLabelSettings?.hidePoweredBy || false);
  const [savingWl, setSavingWl] = useState(false);
  const [wlSavedSuccess, setWlSavedSuccess] = useState(false);

  // Sync white-label form when settings change
  React.useEffect(() => {
    if (whiteLabelSettings) {
      setWlAgencyName(whiteLabelSettings.agencyName);
      setWlLogoUrl(whiteLabelSettings.logoUrl);
      setWlWebsite(whiteLabelSettings.website);
      setWlEmail(whiteLabelSettings.email);
      setWlTagline(whiteLabelSettings.brandTagline);
      setWlBrandColor(whiteLabelSettings.brandColor);
      setWlAccentColor(whiteLabelSettings.accentColor || "#06b6d4");
      setWlFooterText(whiteLabelSettings.customFooterText);
      setWlHidePoweredBy(whiteLabelSettings.hidePoweredBy);
    }
  }, [whiteLabelSettings]);

  const handleSaveWhiteLabel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agency || !user) return;
    setSavingWl(true);
    setWlSavedSuccess(false);

    try {
      const updated: WhiteLabelSettings = {
        agencyId: agency.id,
        userId: user.uid,
        agencyName: wlAgencyName.trim() || agency.name,
        logoUrl: wlLogoUrl.trim(),
        website: wlWebsite.trim(),
        email: wlEmail.trim(),
        brandTagline: wlTagline.trim(),
        brandColor: wlBrandColor,
        accentColor: wlAccentColor,
        customFooterText: wlFooterText.trim(),
        hidePoweredBy: wlHidePoweredBy,
        isAgencyPlanOnly: true,
        updatedAt: new Date().toISOString(),
      };
      await saveWhiteLabelSettings(updated);
      setWlSavedSuccess(true);
      setTimeout(() => setWlSavedSuccess(false), 3500);
    } catch (err) {
      console.error("Save white label error:", err);
    } finally {
      setSavingWl(false);
    }
  };

  // Filtered Clients
  const filteredClients = clients.filter((c) => {
    const matchesSearch =
      c.companyName.toLowerCase().includes(clientSearch.toLowerCase()) ||
      c.name.toLowerCase().includes(clientSearch.toLowerCase()) ||
      (c.website || "").toLowerCase().includes(clientSearch.toLowerCase());
    const matchesStatus = clientStatusFilter === "all" || c.status === clientStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Filtered Projects
  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(projectSearch.toLowerCase()) ||
      (p.clientName || "").toLowerCase().includes(projectSearch.toLowerCase()) ||
      (p.websiteUrl || "").toLowerCase().includes(projectSearch.toLowerCase());
    const matchesStatus = projectFilter === "all" || p.status === projectFilter;
    return matchesSearch && matchesStatus;
  });

  const handleLaunchClientAudit = (client: AgencyClient) => {
    const matched = websites.find(
      (w) =>
        client.website &&
        (w.url.toLowerCase().includes(client.website.toLowerCase().replace(/https?:\/\//, "")) ||
         client.website.toLowerCase().includes(w.domain.toLowerCase()))
    );
    if (matched) {
      setActiveWebsiteId(matched.id);
    }
    onNavigate("audit");
  };

  const handleGenerateClientReport = (client: AgencyClient) => {
    const matched = websites.find(
      (w) =>
        client.website &&
        (w.url.toLowerCase().includes(client.website.toLowerCase().replace(/https?:\/\//, "")) ||
         client.website.toLowerCase().includes(w.domain.toLowerCase()))
    );
    if (matched) {
      setActiveWebsiteId(matched.id);
    }
    onNavigate("reports");
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-3">
        <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
        <p className="text-xs text-slate-400">Loading Agency Workspace & Client Portfolios...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Top Agency Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-[#121215] border border-white/10 p-6 shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-linear-to-bl from-indigo-600/10 via-purple-600/5 to-transparent blur-3xl pointer-events-none" />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-indigo-500 to-purple-600 p-0.5 shadow-lg shrink-0">
              <div className="w-full h-full bg-[#16161a] rounded-[14px] flex items-center justify-center overflow-hidden">
                {whiteLabelSettings?.logoUrl ? (
                  <img
                    src={whiteLabelSettings.logoUrl}
                    alt="Agency Logo"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Building2 className="w-7 h-7 text-indigo-400" />
                )}
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  {whiteLabelSettings?.agencyName || agency?.name || "Agency Workspace"}
                </h1>
                <div className="flex items-center gap-1.5">
                  <Badge variant="primary" size="sm">
                    AGENCY HUB
                  </Badge>
                  {isAgencyPlan ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 flex items-center gap-1">
                      <Crown className="w-3 h-3 text-amber-400" /> AGENCY PLAN ACTIVE
                    </span>
                  ) : (
                    <button
                      onClick={() => onNavigate("billing")}
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/30 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3 text-indigo-400" /> Upgrade to Agency Tier
                    </button>
                  )}
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                Multi-tenant client management, website portfolios, team role authorization, and white-label AI search visibility reporting.
              </p>
            </div>
          </div>

          {/* Role Simulation Switcher & Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            {/* RBAC Simulator Dropdown */}
            <div className="flex items-center gap-2 bg-[#1A1A1E] border border-white/10 rounded-xl px-3 py-1.5 shadow-xs">
              <ShieldCheck className="w-4 h-4 text-purple-400 shrink-0" />
              <div className="text-left">
                <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">
                  Simulate Role:
                </span>
                <select
                  id="rbac-role-simulator-select"
                  value={effectiveRole}
                  onChange={(e) => setEffectiveRole(e.target.value as AgencyRole)}
                  className="bg-transparent text-xs font-bold text-white focus:outline-hidden cursor-pointer"
                >
                  <option value="Owner" className="bg-[#1A1A1E]">Owner (Full Control)</option>
                  <option value="Admin" className="bg-[#1A1A1E]">Admin (Management)</option>
                  <option value="Editor" className="bg-[#1A1A1E]">Editor (Audits & Edits)</option>
                  <option value="Viewer" className="bg-[#1A1A1E]">Viewer (Read-Only)</option>
                </select>
              </div>
            </div>

            {/* Quick Actions */}
            {canManageClients && (
              <Button
                id="header-add-client-btn"
                variant="primary"
                size="sm"
                onClick={() => {
                  setEditingClient(null);
                  setShowAddClientModal(true);
                }}
                icon={<Plus className="w-3.5 h-3.5" />}
              >
                Add Client
              </Button>
            )}

            {canEditProjects && (
              <Button
                id="header-new-project-btn"
                variant="secondary"
                size="sm"
                onClick={() => {
                  setEditingProject(null);
                  setShowAddProjectModal(true);
                }}
                icon={<FolderKanban className="w-3.5 h-3.5" />}
              >
                New Campaign
              </Button>
            )}
          </div>
        </div>

        {/* Tab Navigation Bar */}
        <div className="flex items-center gap-1.5 mt-6 pt-4 border-t border-white/10 overflow-x-auto pb-1 text-xs">
          {[
            { id: "overview", label: "Overview", icon: BarChart3 },
            { id: "clients", label: `Clients (${clients.length})`, icon: Building2 },
            { id: "projects", label: `Projects (${projects.length})`, icon: FolderKanban },
            { id: "audits", label: "Client Audits", icon: Sparkles },
            { id: "white-label", label: "White-Label Reports", icon: Palette },
            { id: "team", label: `Team Members (${members.length})`, icon: Users },
            { id: "credits", label: "AI Credit Quotas", icon: Zap },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setCurrentTab(tab.id as AgencyTab)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-medium transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? "bg-indigo-500/15 border border-indigo-500/30 text-white shadow-xs"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-indigo-400" : "text-slate-400"}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB CONTENT: 1. OVERVIEW */}
      {currentTab === "overview" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Top KPI Metrics Row */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
            {/* Managed Clients */}
            <div className="p-4 rounded-xl bg-[#121215] border border-white/10">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>Managed Clients</span>
                <Building2 className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">{clients.length}</span>
                <span className="text-[10px] text-emerald-400 font-semibold">Active Portfolios</span>
              </div>
            </div>

            {/* Active Projects */}
            <div className="p-4 rounded-xl bg-[#121215] border border-white/10">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>Active Projects</span>
                <FolderKanban className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">{projects.length}</span>
                <span className="text-[10px] text-slate-400">across clients</span>
              </div>
            </div>

            {/* Team Members */}
            <div className="p-4 rounded-xl bg-[#121215] border border-white/10">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>Team Collaborators</span>
                <Users className="w-4 h-4 text-purple-400" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">{members.length}</span>
                <span className="text-[10px] text-slate-400">4 RBAC roles</span>
              </div>
            </div>

            {/* Client Audits */}
            <div className="p-4 rounded-xl bg-[#121215] border border-white/10">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>Client Avg Score</span>
                <Activity className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">81.4%</span>
                <span className="text-[10px] text-emerald-400 font-semibold flex items-center">
                  <TrendingUp className="w-3 h-3 mr-0.5" /> +5.8%
                </span>
              </div>
            </div>

            {/* AI Credits Consumed */}
            <div className="p-4 rounded-xl bg-[#121215] border border-white/10 col-span-2 sm:col-span-1">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>AI Credits Used</span>
                <Zap className="w-4 h-4 text-amber-400" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">{totalUsedCredits}</span>
                <span className="text-xs text-slate-500">/ {totalAllocatedCredits}</span>
              </div>
              <div className="w-full h-1 bg-white/10 rounded-full mt-2 overflow-hidden">
                <div
                  className="h-full bg-amber-400 rounded-full"
                  style={{
                    width: `${totalAllocatedCredits > 0 ? (totalUsedCredits / totalAllocatedCredits) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Split Section: Top Clients & Active Projects */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Clients Card */}
            <Card>
              <CardHeader
                title="Client Portfolio Snapshot"
                subtitle="Managed accounts, search scores, and AI monthly allocations"
                action={
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentTab("clients")}
                    className="text-indigo-400 text-xs"
                  >
                    View All Clients &rarr;
                  </Button>
                }
              />
              <div className="divide-y divide-white/5">
                {clients.slice(0, 4).map((c) => (
                  <div
                    key={c.id}
                    className="p-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#18181b] border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                        {c.logoUrl ? (
                          <img src={c.logoUrl} alt={c.companyName} className="w-full h-full object-cover" />
                        ) : (
                          <Building2 className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white">{c.companyName}</h4>
                        <p className="text-[11px] text-slate-400">
                          {c.name} • {c.industry || "General"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-xs font-bold text-emerald-400">
                          {c.lastAuditScore || 80}%
                        </span>
                        <span className="text-[9px] text-slate-500 block">AI Score</span>
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setInspectingClient(c)}
                        className="text-xs h-7 px-2.5"
                      >
                        Inspect
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Active Campaigns Card */}
            <Card>
              <CardHeader
                title="Active Optimization Campaigns"
                subtitle="Multi-client search engine citation deliverables"
                action={
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentTab("projects")}
                    className="text-indigo-400 text-xs"
                  >
                    All Campaigns &rarr;
                  </Button>
                }
              />
              <div className="divide-y divide-white/5">
                {projects.slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    className="p-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-white">{p.name}</h4>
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
                          {p.status.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Client: <span className="text-slate-300 font-medium">{p.clientName}</span>
                      </p>
                    </div>

                    {p.dueDate && (
                      <span className="text-[10px] text-slate-400 font-mono">
                        Due {p.dueDate}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* White-Label Fast CTA Card */}
          <div className="p-6 rounded-2xl bg-linear-to-r from-indigo-950/40 via-[#16161d] to-purple-950/40 border border-indigo-500/20 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 shrink-0">
                <Palette className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">
                  White-Label Client Executive Reports
                </h3>
                <p className="text-xs text-slate-400 mt-0.5 max-w-xl">
                  Deliver branded audits with your agency name, logo, custom color palette, contact info, and private disclaimer.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowWhiteLabelPreviewModal(true)}
                icon={<Eye className="w-3.5 h-3.5" />}
              >
                Preview Branded Report
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setCurrentTab("white-label")}
                icon={<Sliders className="w-3.5 h-3.5" />}
              >
                Configure Branding
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: 2. CLIENTS */}
      {currentTab === "clients" && (
        <div className="space-y-4 animate-in fade-in duration-200">
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#121215] border border-white/10 p-4 rounded-xl">
            <div className="flex items-center gap-2 flex-1 max-w-md">
              <div className="relative w-full">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="search-agency-clients-input"
                  type="text"
                  placeholder="Search clients by name, company, or domain..."
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                  className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <select
                id="filter-client-status-select"
                value={clientStatusFilter}
                onChange={(e) => setClientStatusFilter(e.target.value)}
                className="bg-[#1A1A1E] border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-hidden focus:border-indigo-500 transition-colors"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="archived">Archived</option>
              </select>

              {canManageClients && (
                <Button
                  id="tab-add-client-btn"
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setEditingClient(null);
                    setShowAddClientModal(true);
                  }}
                  icon={<Plus className="w-3.5 h-3.5" />}
                >
                  Add Client
                </Button>
              )}
            </div>
          </div>

          {/* Clients Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredClients.map((client) => {
              const assignedMembers = members.filter((m) =>
                (client.assignedMemberIds || []).includes(m.id)
              );
              const creditPct =
                client.monthlyCreditLimit > 0
                  ? Math.round((client.creditsUsedThisMonth / client.monthlyCreditLimit) * 100)
                  : 0;

              return (
                <div
                  key={client.id}
                  className="bg-[#121215] border border-white/10 hover:border-white/20 rounded-2xl p-5 shadow-lg transition-all space-y-4 flex flex-col justify-between"
                >
                  {/* Card Header */}
                  <div>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-[#18181b] border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                          {client.logoUrl ? (
                            <img
                              src={client.logoUrl}
                              alt={client.companyName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Building2 className="w-6 h-6 text-indigo-400" />
                          )}
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-white tracking-tight">
                            {client.companyName}
                          </h3>
                          <p className="text-xs text-slate-400">{client.name}</p>
                          <span className="text-[10px] text-slate-500">
                            {client.industry || "General"}
                          </span>
                        </div>
                      </div>

                      <Badge
                        variant={client.status === "active" ? "success" : "neutral"}
                        size="sm"
                      >
                        {client.status.toUpperCase()}
                      </Badge>
                    </div>

                    {/* Website domain tag */}
                    {client.website && (
                      <div className="mt-3">
                        <a
                          href={
                            client.website.startsWith("http")
                              ? client.website
                              : `https://${client.website}`
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-medium bg-indigo-500/5 px-2.5 py-1 rounded-lg border border-indigo-500/10"
                        >
                          <Globe className="w-3 h-3" />
                          {client.website.replace(/https?:\/\//, "")}
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                    )}
                  </div>

                  {/* AI Credits & Score Bar */}
                  <div className="space-y-3 pt-3 border-t border-white/5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">AI Visibility Score</span>
                      <span className="font-bold text-emerald-400">
                        {client.lastAuditScore || 80}%
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                        <span>AI Credit Quota</span>
                        <span>
                          {client.creditsUsedThisMonth} / {client.monthlyCreditLimit} used
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-amber-400 rounded-full"
                          style={{ width: `${Math.min(100, creditPct)}%` }}
                        />
                      </div>
                    </div>

                    {/* Assigned Members */}
                    {assignedMembers.length > 0 && (
                      <div className="flex items-center gap-1.5 pt-1">
                        <span className="text-[10px] text-slate-500">Assigned:</span>
                        <div className="flex items-center -space-x-1.5">
                          {assignedMembers.map((m) => (
                            <div
                              key={m.id}
                              title={`${m.name} (${m.role})`}
                              className="w-5 h-5 rounded-full bg-slate-800 border border-white/20 flex items-center justify-center text-[9px] font-bold text-slate-300"
                            >
                              {m.name.charAt(0)}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Button
                        id={`inspect-client-${client.id}`}
                        variant="secondary"
                        size="sm"
                        onClick={() => setInspectingClient(client)}
                        className="text-xs h-7 px-2.5"
                      >
                        Inspect
                      </Button>

                      {canGenerateReports && (
                        <Button
                          id={`report-client-${client.id}`}
                          variant="ghost"
                          size="sm"
                          onClick={() => handleGenerateClientReport(client)}
                          className="text-xs h-7 px-2 text-indigo-400 hover:text-white"
                          title="Generate White-Label Report"
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </Button>
                      )}

                      <Button
                        id={`audit-client-${client.id}`}
                        variant="ghost"
                        size="sm"
                        onClick={() => handleLaunchClientAudit(client)}
                        className="text-xs h-7 px-2 text-emerald-400 hover:text-white"
                        title="Run Live AI Audit"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                      </Button>
                    </div>

                    {canManageClients && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setEditingClient(client);
                            setShowAddClientModal(true);
                          }}
                          className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                          title="Edit Client"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        {canManageTeam && (
                          <button
                            onClick={() => {
                              if (confirm(`Delete client "${client.companyName}"?`)) {
                                deleteClient(client.id);
                              }
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
                            title="Delete Client"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB CONTENT: 3. PROJECTS */}
      {currentTab === "projects" && (
        <div className="space-y-4 animate-in fade-in duration-200">
          {/* Project Controls Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#121215] border border-white/10 p-4 rounded-xl">
            <div className="flex items-center gap-2 flex-1 max-w-md">
              <div className="relative w-full">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="search-agency-projects-input"
                  type="text"
                  placeholder="Search campaigns by title or client name..."
                  value={projectSearch}
                  onChange={(e) => setProjectSearch(e.target.value)}
                  className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-cyan-500 transition-colors"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <select
                id="filter-project-status-select"
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                className="bg-[#1A1A1E] border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-hidden focus:border-cyan-500 transition-colors"
              >
                <option value="all">All Campaign Statuses</option>
                <option value="active">Active Execution</option>
                <option value="in_progress">In Progress</option>
                <option value="review">Client Review</option>
                <option value="completed">Completed</option>
              </select>

              {canEditProjects && (
                <Button
                  id="tab-add-project-btn"
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setEditingProject(null);
                    setShowAddProjectModal(true);
                  }}
                  icon={<Plus className="w-3.5 h-3.5" />}
                >
                  Create Campaign
                </Button>
              )}
            </div>
          </div>

          {/* Project List */}
          <div className="space-y-3">
            {filteredProjects.map((p) => (
              <div
                key={p.id}
                className="bg-[#121215] border border-white/10 hover:border-white/20 rounded-2xl p-5 shadow-lg transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-white">{p.name}</h3>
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
                    {p.priority && (
                      <span className="text-[9px] font-semibold px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300">
                        {p.priority} Priority
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-400">{p.description || "Optimization scope & target strategy"}</p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-1">
                    <span>
                      Client: <strong className="text-slate-200">{p.clientName}</strong>
                    </span>
                    {p.websiteUrl && (
                      <span>
                        Domain: <span className="font-mono text-cyan-400">{p.websiteUrl.replace(/https?:\/\//, "")}</span>
                      </span>
                    )}
                    {p.dueDate && (
                      <span>
                        Due Date: <span className="text-slate-300 font-medium">{p.dueDate}</span>
                      </span>
                    )}
                  </div>

                  {p.targetKeywords && p.targetKeywords.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {p.targetKeywords.map((kw, i) => (
                        <span
                          key={i}
                          className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 border border-white/5 text-slate-300 font-mono"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Project Actions */}
                {canEditProjects && (
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setEditingProject(p);
                        setShowAddProjectModal(true);
                      }}
                      className="text-xs"
                      icon={<Edit2 className="w-3 h-3" />}
                    >
                      Edit
                    </Button>
                    <button
                      onClick={() => {
                        if (confirm(`Delete project "${p.name}"?`)) {
                          deleteProject(p.id);
                        }
                      }}
                      className="p-2 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
                      title="Delete Project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: 4. CLIENT AUDITS & REPORTS */}
      {currentTab === "audits" && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="p-4 rounded-xl bg-[#121215] border border-white/10 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Multi-Client AI Search Audits</h3>
              <p className="text-xs text-slate-400">
                Execute live crawler diagnoses and comparative visibility rankings across all managed client domains
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => onNavigate("audit")}
              icon={<Sparkles className="w-3.5 h-3.5" />}
            >
              Run Global Audit
            </Button>
          </div>

          {/* Audits Directory Table */}
          <div className="bg-[#121215] border border-white/10 rounded-2xl overflow-hidden shadow-lg">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#18181b] text-slate-400 border-b border-white/10 uppercase tracking-wider text-[10px] font-bold">
                <tr>
                  <th className="p-4">Client Domain</th>
                  <th className="p-4">AI Visibility Index</th>
                  <th className="p-4">AEO Direct Answers</th>
                  <th className="p-4">GEO Map Pack</th>
                  <th className="p-4">Entity Schema</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {clients.map((c) => (
                  <tr key={c.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-white">{c.companyName}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {c.website || "No website domain linked"}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-sm font-black text-emerald-400">
                        {c.lastAuditScore || 82}%
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="font-semibold text-indigo-400">84/100</span>
                    </td>
                    <td className="p-4">
                      <span className="font-semibold text-cyan-400">79/100</span>
                    </td>
                    <td className="p-4">
                      <span className="font-semibold text-purple-400">92/100</span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleLaunchClientAudit(c)}
                          className="text-xs h-7 px-2.5"
                          icon={<Sparkles className="w-3 h-3 text-indigo-400" />}
                        >
                          Audit
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleGenerateClientReport(c)}
                          className="text-xs h-7 px-2.5"
                          icon={<FileText className="w-3 h-3" />}
                        >
                          Report
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: 5. WHITE-LABEL BRANDING SETTINGS */}
      {currentTab === "white-label" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Plan Notice Banner */}
          {!isAgencyPlan && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Crown className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-amber-200">Agency Tier Feature</h4>
                  <p className="text-[11px] text-amber-300/80">
                    White-labeling is included on the Agency Plan (₹14,999/mo). You can test configuration and live preview here anytime!
                  </p>
                </div>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => onNavigate("billing")}
                className="bg-amber-500 hover:bg-amber-600 text-black font-bold text-xs"
              >
                Upgrade to Agency
              </Button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Form (2 cols) */}
            <div className="lg:col-span-2 bg-[#121215] border border-white/10 rounded-2xl p-6 shadow-xl">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
                <div>
                  <h3 className="text-base font-bold text-white">White-Label Branding Settings</h3>
                  <p className="text-xs text-slate-400">
                    Configure custom branding for all client exports, executive audits, and HTML reports
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowWhiteLabelPreviewModal(true)}
                  icon={<Eye className="w-3.5 h-3.5" />}
                >
                  Live Preview
                </Button>
              </div>

              {wlSavedSuccess && (
                <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  White-label branding settings successfully saved and applied to all reports!
                </div>
              )}

              <form onSubmit={handleSaveWhiteLabel} className="space-y-4">
                {/* Agency Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Agency Business Name
                  </label>
                  <input
                    id="wl-agency-name-input"
                    type="text"
                    placeholder="e.g. Apex Growth & AI Agency"
                    value={wlAgencyName}
                    onChange={(e) => setWlAgencyName(e.target.value)}
                    className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-hidden focus:border-indigo-500 transition-colors"
                    required
                  />
                </div>

                {/* Logo URL */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Agency Logo Image URL (PNG/SVG recommended)
                  </label>
                  <input
                    id="wl-logo-url-input"
                    type="url"
                    placeholder="https://agency.com/assets/logo.png"
                    value={wlLogoUrl}
                    onChange={(e) => setWlLogoUrl(e.target.value)}
                    className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-hidden focus:border-indigo-500 transition-colors"
                  />
                </div>

                {/* Website & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Agency Website
                    </label>
                    <input
                      id="wl-website-input"
                      type="text"
                      placeholder="https://growthagency.com"
                      value={wlWebsite}
                      onChange={(e) => setWlWebsite(e.target.value)}
                      className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-hidden focus:border-indigo-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Contact / Inquiries Email
                    </label>
                    <input
                      id="wl-email-input"
                      type="email"
                      placeholder="hello@growthagency.com"
                      value={wlEmail}
                      onChange={(e) => setWlEmail(e.target.value)}
                      className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-hidden focus:border-indigo-500 transition-colors"
                    />
                  </div>
                </div>

                {/* Tagline */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Brand Tagline / Mission Statement
                  </label>
                  <input
                    id="wl-tagline-input"
                    type="text"
                    placeholder="Generative Engine Optimization & AI Search Authority Specialists"
                    value={wlTagline}
                    onChange={(e) => setWlTagline(e.target.value)}
                    className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-hidden focus:border-indigo-500 transition-colors"
                  />
                </div>

                {/* Colors */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Brand Primary Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="wl-color-picker"
                        type="color"
                        value={wlBrandColor}
                        onChange={(e) => setWlBrandColor(e.target.value)}
                        className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                      />
                      <input
                        id="wl-color-text"
                        type="text"
                        value={wlBrandColor}
                        onChange={(e) => setWlBrandColor(e.target.value)}
                        className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-1.5 px-3 text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Brand Accent Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="wl-accent-color-picker"
                        type="color"
                        value={wlAccentColor}
                        onChange={(e) => setWlAccentColor(e.target.value)}
                        className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                      />
                      <input
                        id="wl-accent-color-text"
                        type="text"
                        value={wlAccentColor}
                        onChange={(e) => setWlAccentColor(e.target.value)}
                        className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-1.5 px-3 text-xs text-white font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Custom Footer Disclaimer */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Custom Report Disclaimer / Footer Text
                  </label>
                  <textarea
                    id="wl-footer-input"
                    rows={2}
                    placeholder="Confidential AI Visibility Assessment • Prepared for Client Use Only"
                    value={wlFooterText}
                    onChange={(e) => setWlFooterText(e.target.value)}
                    className="w-full bg-[#1A1A1E] border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-hidden focus:border-indigo-500 transition-colors"
                  />
                </div>

                {/* Hide Powered By Toggle */}
                <div className="p-4 rounded-xl bg-[#161618] border border-white/5 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-white block">
                      Hide "Powered by Spark AI" Attribution
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Remove all external platform references from exported PDF/HTML reports
                    </span>
                  </div>
                  <input
                    id="wl-hide-poweredby-toggle"
                    type="checkbox"
                    checked={wlHidePoweredBy}
                    onChange={(e) => setWlHidePoweredBy(e.target.checked)}
                    className="w-4 h-4 rounded border-white/10 text-indigo-500 focus:ring-0 cursor-pointer"
                  />
                </div>

                {/* Submit Controls */}
                {canConfigureWhiteLabel && (
                  <div className="pt-4 flex items-center justify-end gap-3">
                    <Button
                      id="save-wl-settings-btn"
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={savingWl}
                      icon={savingWl ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                    >
                      {savingWl ? "Saving Branding..." : "Save White-Label Settings"}
                    </Button>
                  </div>
                )}
              </form>
            </div>

            {/* Right Card: Live Card Mini Mockup */}
            <div className="bg-[#121215] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-white">Live Report Branding Preview</h3>
              <p className="text-xs text-slate-400">
                This preview updates in real-time as you tweak your brand colors, logo, and tagline
              </p>

              <div className="rounded-xl overflow-hidden border border-white/10 shadow-lg bg-white text-slate-900">
                <div
                  className="p-4 text-white"
                  style={{
                    backgroundColor: wlBrandColor,
                    backgroundImage: `linear-gradient(135deg, ${wlBrandColor} 0%, #1e1b4b 100%)`,
                  }}
                >
                  <div className="flex items-center gap-3">
                    {wlLogoUrl ? (
                      <img
                        src={wlLogoUrl}
                        alt="Logo"
                        className="w-10 h-10 object-contain bg-white rounded-lg p-1"
                      />
                    ) : (
                      <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center font-bold">
                        {wlAgencyName.charAt(0) || "A"}
                      </div>
                    )}
                    <div>
                      <h4 className="text-xs font-black text-white">{wlAgencyName || "Agency Name"}</h4>
                      <p className="text-[9px] text-white/80 line-clamp-1">{wlTagline || "Brand Tagline"}</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 space-y-3 text-[11px] bg-slate-50">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <span className="text-slate-500 font-semibold">Client Report:</span>
                    <span className="font-mono font-bold text-indigo-600">client-brand.com</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">AI Visibility Index:</span>
                    <span className="font-black text-emerald-600 text-sm">86/100</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 text-center text-[9px] text-slate-400">
                    {wlFooterText || "Confidential AI Visibility Assessment"}
                  </div>
                </div>
              </div>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowWhiteLabelPreviewModal(true)}
                className="w-full text-xs"
                icon={<Eye className="w-3.5 h-3.5" />}
              >
                Inspect Full Document Preview
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: 6. TEAM & PERMISSIONS */}
      {currentTab === "team" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#121215] border border-white/10 p-4 rounded-xl">
            <div>
              <h3 className="text-sm font-bold text-white">Agency Team & Role-Based Access</h3>
              <p className="text-xs text-slate-400">
                Manage team collaborators, permission tiers, and AI credit utilization per member
              </p>
            </div>
            {canManageTeam && (
              <Button
                id="tab-invite-member-btn"
                variant="primary"
                size="sm"
                onClick={() => setShowInviteMemberModal(true)}
                icon={<Plus className="w-3.5 h-3.5" />}
              >
                Add Team Member
              </Button>
            )}
          </div>

          {/* Members Table */}
          <div className="bg-[#121215] border border-white/10 rounded-2xl overflow-hidden shadow-lg">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#18181b] text-slate-400 border-b border-white/10 uppercase tracking-wider text-[10px] font-bold">
                <tr>
                  <th className="p-4">Member</th>
                  <th className="p-4">Role Tier</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">AI Credits Used</th>
                  <th className="p-4">Assigned Accounts</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {members.map((mem) => {
                  const roleBadgeColors: Record<AgencyRole, string> = {
                    Owner: "bg-purple-500/10 text-purple-400 border-purple-500/30",
                    Admin: "bg-indigo-500/10 text-indigo-400 border-indigo-500/30",
                    Editor: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
                    Viewer: "bg-slate-500/10 text-slate-400 border-slate-500/30",
                  };

                  return (
                    <tr key={mem.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-xs font-bold text-white shrink-0">
                            {mem.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-white">{mem.name}</div>
                            <div className="text-[11px] text-slate-400">{mem.email}</div>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">
                        {canManageTeam && mem.role !== "Owner" ? (
                          <select
                            value={mem.role}
                            onChange={(e) => updateMemberRole(mem.id, e.target.value as AgencyRole)}
                            className="bg-[#1A1A1E] border border-white/10 rounded-lg py-1 px-2 text-xs text-white focus:outline-hidden cursor-pointer"
                          >
                            <option value="Admin">Admin</option>
                            <option value="Editor">Editor</option>
                            <option value="Viewer">Viewer</option>
                          </select>
                        ) : (
                          <span
                            className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full border ${roleBadgeColors[mem.role]}`}
                          >
                            {mem.role}
                          </span>
                        )}
                      </td>

                      <td className="p-4">
                        <Badge variant={mem.status === "active" ? "success" : "neutral"} size="sm">
                          {mem.status.toUpperCase()}
                        </Badge>
                      </td>

                      <td className="p-4">
                        <span className="font-mono font-bold text-amber-400">
                          {mem.creditsUsed || 0}
                        </span>
                        <span className="text-slate-500 text-[10px] ml-1">credits</span>
                      </td>

                      <td className="p-4 text-slate-400 text-[11px]">
                        {mem.assignedClientIds?.length || 0} clients
                      </td>

                      <td className="p-4 text-right">
                        {canManageTeam && mem.role !== "Owner" && (
                          <button
                            onClick={() => {
                              if (confirm(`Remove member "${mem.name}"?`)) {
                                removeMember(mem.id);
                              }
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
                            title="Remove Member"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* RBAC Permission Matrix Card */}
          <div className="bg-[#121215] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white">Agency Role Authorization Matrix</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-[#161618] border border-purple-500/20 space-y-2">
                <div className="flex items-center gap-2">
                  <Crown className="w-4 h-4 text-purple-400" />
                  <h4 className="text-xs font-bold text-white">Owner</h4>
                </div>
                <p className="text-[11px] text-slate-400">
                  Full agency authority, Razorpay billing & subscription tier management, team administration, and deletion rights.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#161618] border border-indigo-500/20 space-y-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-indigo-400" />
                  <h4 className="text-xs font-bold text-white">Admin</h4>
                </div>
                <p className="text-[11px] text-slate-400">
                  Client portfolio creation, team invites, project campaigns, white-label report setups, and AI quotas.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#161618] border border-emerald-500/20 space-y-2">
                <div className="flex items-center gap-2">
                  <Edit2 className="w-4 h-4 text-emerald-400" />
                  <h4 className="text-xs font-bold text-white">Editor</h4>
                </div>
                <p className="text-[11px] text-slate-400">
                  Run live AI search audits, optimize web content, generate white-labeled reports, and consume allocated credits.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#161618] border border-slate-500/20 space-y-2">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-slate-400" />
                  <h4 className="text-xs font-bold text-white">Viewer</h4>
                </div>
                <p className="text-[11px] text-slate-400">
                  Read-only stakeholder access to client analytics, keyword positions, audit scores, and report downloads.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: 7. AI CREDITS & ALLOCATIONS */}
      {currentTab === "credits" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-[#121215] border border-white/10 space-y-2">
              <span className="text-xs text-slate-400">Total Allocated Credits</span>
              <div className="text-2xl font-bold text-white">{totalAllocatedCredits}</div>
              <p className="text-[11px] text-slate-500">Across all {clients.length} active client accounts</p>
            </div>

            <div className="p-5 rounded-2xl bg-[#121215] border border-white/10 space-y-2">
              <span className="text-xs text-slate-400">Consumed This Billing Cycle</span>
              <div className="text-2xl font-bold text-amber-400">{totalUsedCredits}</div>
              <p className="text-[11px] text-slate-500">Audits, queries, and report compilations</p>
            </div>

            <div className="p-5 rounded-2xl bg-[#121215] border border-white/10 space-y-2">
              <span className="text-xs text-slate-400">Remaining Balance</span>
              <div className="text-2xl font-bold text-emerald-400">
                {Math.max(0, totalAllocatedCredits - totalUsedCredits)}
              </div>
              <p className="text-[11px] text-slate-500">Available for immediate AI runs</p>
            </div>
          </div>

          {/* Client Breakdown Table */}
          <div className="bg-[#121215] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white">Client Credit Burn Telemetry</h3>
            <div className="space-y-4">
              {clients.map((c) => {
                const pct =
                  c.monthlyCreditLimit > 0
                    ? Math.round((c.creditsUsedThisMonth / c.monthlyCreditLimit) * 100)
                    : 0;
                return (
                  <div key={c.id} className="p-4 rounded-xl bg-[#161618] border border-white/5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white">{c.companyName}</span>
                      <span className="text-slate-400">
                        {c.creditsUsedThisMonth} / {c.monthlyCreditLimit} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-400 rounded-full transition-all"
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MODALS */}
      <AddClientModal
        isOpen={showAddClientModal}
        onClose={() => {
          setShowAddClientModal(false);
          setEditingClient(null);
        }}
        clientToEdit={editingClient}
      />

      <AddProjectModal
        isOpen={showAddProjectModal}
        onClose={() => {
          setShowAddProjectModal(false);
          setEditingProject(null);
        }}
        projectToEdit={editingProject}
      />

      <InviteMemberModal
        isOpen={showInviteMemberModal}
        onClose={() => setShowInviteMemberModal(false)}
      />

      <ClientDetailModal
        isOpen={!!inspectingClient}
        onClose={() => setInspectingClient(null)}
        client={inspectingClient}
        onEditClient={(c) => {
          setEditingClient(c);
          setShowAddClientModal(true);
        }}
        onNavigate={onNavigate}
      />

      <WhiteLabelPreviewModal
        isOpen={showWhiteLabelPreviewModal}
        onClose={() => setShowWhiteLabelPreviewModal(false)}
        settings={whiteLabelSettings}
      />
    </div>
  );
}
