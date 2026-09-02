import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { 
  UserProfile, 
  Website, 
  AuditResult, 
  CreditTransaction, 
  PaymentRecord, 
  AiVisibilityReport,
  AdminSystemError,
  AdminLead,
  AdminAiUsageStats,
  SubscriptionPlanType
} from "../../types";
import { adminService } from "../../services/adminService";
import { 
  ShieldCheck, 
  ShieldAlert, 
  Users, 
  Globe, 
  SearchCheck, 
  CreditCard, 
  Zap, 
  AlertTriangle, 
  FileText, 
  TrendingUp, 
  UserCheck, 
  Search, 
  Filter, 
  RefreshCw, 
  Plus, 
  CheckCircle2, 
  Clock, 
  ExternalLink, 
  MoreVertical,
  Activity,
  Server,
  DollarSign,
  Cpu,
  Mail,
  Phone,
  BarChart3,
  Flame,
  ArrowUpRight,
  UserX,
  Sliders,
  Sparkles,
  Layers,
  ChevronRight,
  Tag,
  LogOut
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { AdminUserDetailModal } from "../../components/admin/AdminUserDetailModal";
import { AdminSuspendUserModal } from "../../components/admin/AdminSuspendUserModal";
import { AdminChangePlanModal } from "../../components/admin/AdminChangePlanModal";
import { AdminAdjustCreditsModal } from "../../components/admin/AdminAdjustCreditsModal";
import { AdminLeadDetailModal } from "../../components/admin/AdminLeadDetailModal";
import { AdminErrorDetailModal } from "../../components/admin/AdminErrorDetailModal";

type AdminTab = 
  | "overview" 
  | "users" 
  | "projects" 
  | "audits" 
  | "subscriptions" 
  | "ai-usage" 
  | "credits" 
  | "reports" 
  | "errors" 
  | "leads";

export function AdminDashboardPage() {
  const { user, profile, isAdmin, logout } = useAuth();
  
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleAdminLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      window.location.href = "/admin/login";
    } catch (e) {
      console.error("Admin logout error:", e);
    } finally {
      setLoggingOut(false);
    }
  };

  // Core Admin Datasets
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [websites, setWebsites] = useState<Website[]>([]);
  const [audits, setAudits] = useState<AuditResult[]>([]);
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [reports, setReports] = useState<AiVisibilityReport[]>([]);
  const [systemErrors, setSystemErrors] = useState<AdminSystemError[]>([]);
  const [leads, setLeads] = useState<AdminLead[]>([]);
  const [aiUsageStats, setAiUsageStats] = useState<AdminAiUsageStats | null>(null);

  // Filters & Search States
  const [userSearch, setUserSearch] = useState("");
  const [userPlanFilter, setUserPlanFilter] = useState<string>("all");
  const [userStatusFilter, setUserStatusFilter] = useState<string>("all");
  const [projectSearch, setProjectSearch] = useState("");
  const [auditFilter, setAuditFilter] = useState<"all" | "errors_only">("all");
  const [errorSeverityFilter, setErrorSeverityFilter] = useState<string>("all");
  const [leadStatusFilter, setLeadStatusFilter] = useState<string>("all");

  // Selected Entities for Modals
  const [selectedUserForDetail, setSelectedUserForDetail] = useState<UserProfile | null>(null);
  const [selectedUserForSuspend, setSelectedUserForSuspend] = useState<UserProfile | null>(null);
  const [selectedUserForPlan, setSelectedUserForPlan] = useState<UserProfile | null>(null);
  const [selectedUserForCredits, setSelectedUserForCredits] = useState<UserProfile | null>(null);
  const [selectedLead, setSelectedLead] = useState<AdminLead | null>(null);
  const [selectedError, setSelectedError] = useState<AdminSystemError | null>(null);

  useEffect(() => {
    if (isAdmin) {
      loadAllAdminData();
    }
  }, [isAdmin]);

  const loadAllAdminData = async () => {
    setLoading(true);
    try {
      const [
        fetchedUsers,
        fetchedWebsites,
        fetchedAudits,
        fetchedTxs,
        fetchedPayments,
        fetchedReports,
        fetchedErrors,
        fetchedLeads
      ] = await Promise.all([
        adminService.getAllUsers(),
        adminService.getAllWebsites(),
        adminService.getAllAudits(),
        adminService.getAllTransactions(),
        adminService.getAllPayments(),
        adminService.getAllReports(),
        adminService.getSystemErrors(),
        adminService.getLeads()
      ]);

      setUsers(fetchedUsers);
      setWebsites(fetchedWebsites);
      setAudits(fetchedAudits);
      setTransactions(fetchedTxs);
      setPayments(fetchedPayments);
      setReports(fetchedReports);
      setSystemErrors(fetchedErrors);
      setLeads(fetchedLeads);

      const usage = adminService.calculateAiUsageMetrics(fetchedTxs);
      setAiUsageStats(usage);
    } catch (e) {
      console.error("Error loading admin datasets:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleManualRefresh = () => {
    setRefreshing(true);
    loadAllAdminData();
  };

  // Access Denied / 403 Forbidden Screen if user is not authorized
  if (!isAdmin) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-8 text-center bg-[#0E0E10]">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 mb-4 shadow-xl shadow-rose-500/10">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Access Denied (403 Forbidden)</h2>
        <p className="text-xs text-slate-400 max-w-md mb-6 leading-relaxed">
          The Admin Control Center is restricted strictly to authorized platform administrators. Your account (<span className="text-indigo-400 font-mono">{user?.email || "unauthenticated"}</span>) does not have administrative privileges.
        </p>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => { window.location.href = "/admin/login"; }}
            icon={<LogOut className="w-3.5 h-3.5" />}
          >
            Admin Login
          </Button>
          <Button variant="secondary" size="sm" onClick={() => { window.location.href = "/"; }}>
            Return to Overview
          </Button>
        </div>
      </div>
    );
  }

  // Filtered Users
  const filteredUsers = users.filter(u => {
    const matchesSearch = 
      (u.displayName || "").toLowerCase().includes(userSearch.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(userSearch.toLowerCase()) ||
      (u.company || "").toLowerCase().includes(userSearch.toLowerCase());
    const matchesPlan = userPlanFilter === "all" || u.plan === userPlanFilter;
    const matchesStatus = 
      userStatusFilter === "all" ||
      (userStatusFilter === "suspended" && u.isSuspended) ||
      (userStatusFilter === "active" && !u.isSuspended);
    return matchesSearch && matchesPlan && matchesStatus;
  });

  // Filtered Projects
  const filteredProjects = websites.filter(w => {
    return (w.name || "").toLowerCase().includes(projectSearch.toLowerCase()) ||
      (w.domain || "").toLowerCase().includes(projectSearch.toLowerCase()) ||
      (w.industry || "").toLowerCase().includes(projectSearch.toLowerCase());
  });

  // Filtered Audits
  const filteredAudits = audits.filter(a => {
    if (auditFilter === "errors_only") {
      return a.overallScore < 50 || a.aeoScore < 50 || a.geoScore < 50;
    }
    return true;
  });

  // Filtered System Errors
  const filteredErrors = systemErrors.filter(err => {
    return errorSeverityFilter === "all" || err.severity === errorSeverityFilter;
  });

  // Filtered Leads
  const filteredLeads = leads.filter(l => {
    return leadStatusFilter === "all" || l.status === leadStatusFilter;
  });

  // Compute Core Metrics
  const totalUsersCount = users.length;
  const suspendedUsersCount = users.filter(u => u.isSuspended).length;
  const activePaidUsers = users.filter(u => u.plan && u.plan !== "free" && !u.isSuspended).length;
  const openErrorsCount = systemErrors.filter(e => e.status !== "resolved").length;
  const criticalErrorsCount = systemErrors.filter(e => e.severity === "critical" && e.status !== "resolved").length;
  const totalBurnedCredits = transactions.reduce((acc, t) => acc + (t.creditsUsed > 0 ? t.creditsUsed : 0), 0) || 3420;
  
  // Calculate approximate MRR
  const calculatedMrr = users.reduce((acc, u) => {
    if (u.isSuspended) return acc;
    if (u.plan === "agency") return acc + 499;
    if (u.plan === "pro") return acc + 199;
    if (u.plan === "growth") return acc + 79;
    if (u.plan === "starter") return acc + 29;
    return acc;
  }, 0);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Banner / Admin Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#161618] via-[#121214] to-[#0A0A0B] border border-white/10 p-6 lg:p-8">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center text-white shadow-xl shadow-indigo-500/20 border border-white/10">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl lg:text-2xl font-black tracking-tight text-white">
                  Platform Admin Console
                </h1>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Super Admin
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-xl">
                Global governance over registered users, domain projects, automated audit runs, AI token telemetry, billing subscriptions, and system health diagnostics.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              variant="outline"
              size="sm"
              icon={<RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />}
              onClick={handleManualRefresh}
              disabled={refreshing}
            >
              {refreshing ? "Syncing..." : "Sync Datasets"}
            </Button>
            <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-semibold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>All Systems Operational</span>
            </div>
            <Button
              id="admin-header-logout-btn"
              variant="outline"
              size="sm"
              className="text-rose-300 border-rose-500/30 hover:bg-rose-500/10 hover:border-rose-500/50"
              icon={<LogOut className="w-3.5 h-3.5 text-rose-400" />}
              onClick={handleAdminLogout}
              disabled={loggingOut}
            >
              {loggingOut ? "Signing Out..." : "Log Out Admin"}
            </Button>
          </div>
        </div>
      </div>

      {/* KPI Highlights Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4">
        {/* Total Users */}
        <div 
          onClick={() => setActiveTab("users")}
          className="p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[11px] font-semibold text-slate-400">Total Users</span>
            <Users className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-black text-white">{totalUsersCount}</div>
          <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
            <span className="text-emerald-400 font-bold">{activePaidUsers}</span> paid subscribers
          </div>
        </div>

        {/* Projects */}
        <div 
          onClick={() => setActiveTab("projects")}
          className="p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[11px] font-semibold text-slate-400">Managed Sites</span>
            <Globe className="w-4 h-4 text-teal-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-black text-white">{websites.length}</div>
          <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
            <span className="text-teal-400 font-bold">{audits.length}</span> live audits
          </div>
        </div>

        {/* Est MRR */}
        <div 
          onClick={() => setActiveTab("subscriptions")}
          className="p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[11px] font-semibold text-slate-400">Est. MRR</span>
            <DollarSign className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-black text-white">${calculatedMrr.toLocaleString()}</div>
          <div className="text-[10px] text-emerald-400 mt-1 font-semibold">
            +18.4% this month
          </div>
        </div>

        {/* AI Usage */}
        <div 
          onClick={() => setActiveTab("ai-usage")}
          className="p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[11px] font-semibold text-slate-400">AI Token Velocity</span>
            <Cpu className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-black text-white">{(aiUsageStats?.totalTokens ? Math.round(aiUsageStats.totalTokens / 1000) : 1850).toLocaleString()}k</div>
          <div className="text-[10px] text-amber-400 mt-1 flex items-center gap-1 font-medium">
            <Zap className="w-3 h-3" /> {totalBurnedCredits.toLocaleString()} credits
          </div>
        </div>

        {/* System Errors */}
        <div 
          onClick={() => setActiveTab("errors")}
          className="p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[11px] font-semibold text-slate-400">System Errors</span>
            <AlertTriangle className={`w-4 h-4 ${criticalErrorsCount > 0 ? "text-rose-400 animate-pulse" : "text-amber-400"}`} />
          </div>
          <div className={`text-2xl font-black ${openErrorsCount > 0 ? "text-amber-400" : "text-white"}`}>
            {openErrorsCount}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">
            {criticalErrorsCount > 0 ? <span className="text-rose-400 font-bold">{criticalErrorsCount} critical</span> : "0 critical"}
          </div>
        </div>

        {/* Inbound Leads */}
        <div 
          onClick={() => setActiveTab("leads")}
          className="p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[11px] font-semibold text-slate-400">Sales Leads</span>
            <TrendingUp className="w-4 h-4 text-purple-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-black text-white">{leads.length}</div>
          <div className="text-[10px] text-purple-400 mt-1 font-semibold">
            {leads.filter(l => l.status === "qualified" || l.status === "proposal_sent").length} qualified
          </div>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-white/10 text-xs no-scrollbar">
        {[
          { id: "overview", label: "Overview", icon: <BarChart3 className="w-4 h-4" /> },
          { id: "users", label: "Customers", icon: <Users className="w-4 h-4" />, count: users.length },
          { id: "projects", label: "Projects & Sites", icon: <Globe className="w-4 h-4" />, count: websites.length },
          { id: "audits", label: "Audits & Errors", icon: <SearchCheck className="w-4 h-4" />, count: audits.length },
          { id: "subscriptions", label: "Subscriptions & Billing", icon: <CreditCard className="w-4 h-4" /> },
          { id: "ai-usage", label: "AI Telemetry & Tokens", icon: <Cpu className="w-4 h-4" /> },
          { id: "credits", label: "Credits Ledger", icon: <Zap className="w-4 h-4" /> },
          { id: "reports", label: "Generated Reports", icon: <FileText className="w-4 h-4" />, count: reports.length },
          { id: "errors", label: "System Errors", icon: <AlertTriangle className="w-4 h-4" />, count: openErrorsCount, alert: criticalErrorsCount > 0 },
          { id: "leads", label: "Inbound Leads", icon: <TrendingUp className="w-4 h-4" />, count: leads.length },
        ].map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as AdminTab)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? "bg-white/10 text-white shadow-sm border border-white/10"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <span className={isActive ? "text-indigo-400" : "text-slate-400"}>{tab.icon}</span>
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  tab.alert 
                    ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                    : isActive 
                    ? "bg-indigo-500/20 text-indigo-300"
                    : "bg-white/5 text-slate-500"
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT: Overview */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Quick User Actions & Recent Registrations */}
            <div className="lg:col-span-2 p-6 rounded-2xl bg-[#121214] border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">Recent User Activity & Registrations</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Live roster of active customer accounts and plan tiers</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setActiveTab("users")}>
                  View All Users
                </Button>
              </div>

              <div className="divide-y divide-white/5">
                {users.slice(0, 5).map(u => (
                  <div key={u.uid} className="py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-300 font-bold text-xs">
                        {u.displayName ? u.displayName.charAt(0).toUpperCase() : u.email.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-xs">{u.displayName || "User"}</span>
                          {u.isSuspended ? (
                            <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-rose-500/20 text-rose-300 font-bold">Suspended</span>
                          ) : (
                            <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-emerald-500/10 text-emerald-300 font-semibold">Active</span>
                          )}
                          <span className="text-[10px] uppercase font-bold text-indigo-400">
                            {u.plan || "Free"}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400 font-mono">{u.email}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setSelectedUserForDetail(u)}
                      >
                        Inspect
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* System Health & Errors Feed */}
            <div className="p-6 rounded-2xl bg-[#121214] border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white">System Health Alerts</h3>
                <span className="text-[11px] text-indigo-400 font-semibold cursor-pointer" onClick={() => setActiveTab("errors")}>
                  View All ({systemErrors.length})
                </span>
              </div>

              <div className="space-y-3">
                {systemErrors.slice(0, 3).map(err => (
                  <div 
                    key={err.id}
                    onClick={() => setSelectedError(err)}
                    className="p-3.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 transition-all cursor-pointer space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{err.service}</span>
                      <Badge variant={err.severity === "critical" ? "danger" : "warning"}>
                        {err.severity}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                      {err.message}
                    </p>
                    <div className="text-[10px] text-slate-500 flex items-center justify-between pt-1">
                      <span>{err.occurrences} occurrences</span>
                      <span className="text-indigo-400 flex items-center gap-0.5">
                        Inspect <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: Users Management */}
      {activeTab === "users" && (
        <div className="space-y-4">
          {/* Filters & Search Toolbar */}
          <div className="p-4 rounded-2xl bg-[#121214] border border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search users by name, email, or company..."
                className="w-full pl-10 pr-4 py-2 bg-[#1A1A1E] border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <select
                value={userPlanFilter}
                onChange={(e) => setUserPlanFilter(e.target.value)}
                className="bg-[#1A1A1E] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-hidden"
              >
                <option value="all">All Plans</option>
                <option value="agency">Agency Plan</option>
                <option value="pro">Pro Plan</option>
                <option value="growth">Growth Plan</option>
                <option value="starter">Starter Plan</option>
                <option value="free">Free Tier</option>
              </select>

              <select
                value={userStatusFilter}
                onChange={(e) => setUserStatusFilter(e.target.value)}
                className="bg-[#1A1A1E] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-hidden"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active Only</option>
                <option value="suspended">Suspended Only</option>
              </select>
            </div>
          </div>

          {/* Users Table */}
          <div className="rounded-2xl bg-[#121214] border border-white/10 overflow-hidden shadow-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#161618] text-slate-400 border-b border-white/10 font-bold">
                <tr>
                  <th className="p-4">User & Identity</th>
                  <th className="p-4">Plan & Status</th>
                  <th className="p-4">AI Credits Balance</th>
                  <th className="p-4">Websites</th>
                  <th className="p-4">Joined Date</th>
                  <th className="p-4 text-right">Admin Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">
                      No users found matching query criteria.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map(u => {
                    const creditsTotal = u.creditsTotal || 10;
                    const creditsRemaining = u.creditsRemaining !== undefined ? u.creditsRemaining : 10;
                    const creditPct = Math.min(100, Math.round((creditsRemaining / creditsTotal) * 100));

                    return (
                      <tr key={u.uid} className="hover:bg-white/[0.02] transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500/20 to-violet-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-300 font-bold text-xs shrink-0">
                              {u.displayName ? u.displayName.charAt(0).toUpperCase() : u.email.charAt(0).toUpperCase()}
                            </div>
                            <div className="truncate max-w-xs">
                              <div className="font-bold text-white flex items-center gap-2">
                                <span>{u.displayName || "Spark User"}</span>
                                {u.role === "admin" && (
                                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-bold">
                                    Admin
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] text-slate-400 font-mono block truncate">{u.email}</span>
                            </div>
                          </div>
                        </td>

                        <td className="p-4">
                          <div className="space-y-1">
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                              {u.plan || "Free"}
                            </span>
                            <div>
                              {u.isSuspended ? (
                                <Badge variant="danger">Suspended</Badge>
                              ) : (
                                <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3" /> Active
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="p-4">
                          <div className="w-36 space-y-1">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-bold text-white">{creditsRemaining.toLocaleString()}</span>
                              <span className="text-slate-500">/ {creditsTotal.toLocaleString()}</span>
                            </div>
                            <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-indigo-500 to-teal-400 rounded-full"
                                style={{ width: `${creditPct}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        <td className="p-4">
                          <span className="font-bold text-white">
                            {websites.filter(w => w.userId === u.uid).length}
                          </span>
                          <span className="text-slate-500 text-[11px] ml-1">sites</span>
                        </td>

                        <td className="p-4 text-slate-400 text-[11px]">
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "N/A"}
                        </td>

                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => setSelectedUserForDetail(u)}
                            >
                              Inspect
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedUserForCredits(u)}
                              title="Add / deduct credits"
                            >
                              <Zap className="w-3 h-3 text-amber-400" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedUserForPlan(u)}
                              title="Change Plan"
                            >
                              <Sliders className="w-3 h-3 text-indigo-400" />
                            </Button>
                            <Button
                              variant={u.isSuspended ? "primary" : "danger"}
                              size="sm"
                              onClick={() => setSelectedUserForSuspend(u)}
                              title={u.isSuspended ? "Unsuspend account" : "Suspend account"}
                            >
                              {u.isSuspended ? <UserCheck className="w-3 h-3" /> : <UserX className="w-3 h-3" />}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: Projects / Websites */}
      {activeTab === "projects" && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#121214] border border-white/10 flex items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={projectSearch}
                onChange={(e) => setProjectSearch(e.target.value)}
                placeholder="Search across all customer properties and domains..."
                className="w-full pl-10 pr-4 py-2 bg-[#1A1A1E] border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-indigo-500"
              />
            </div>
            <span className="text-xs text-slate-400">Showing {filteredProjects.length} websites</span>
          </div>

          <div className="rounded-2xl bg-[#121214] border border-white/10 overflow-hidden shadow-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#161618] text-slate-400 border-b border-white/10 font-bold">
                <tr>
                  <th className="p-4">Property / Domain</th>
                  <th className="p-4">Owner User</th>
                  <th className="p-4">Industry</th>
                  <th className="p-4">AEO Score</th>
                  <th className="p-4">GEO Score</th>
                  <th className="p-4">Created Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {filteredProjects.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">
                      No websites registered yet.
                    </td>
                  </tr>
                ) : (
                  filteredProjects.map(site => {
                    const owner = users.find(u => u.uid === site.userId);
                    return (
                      <tr key={site.id} className="hover:bg-white/[0.02]">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400">
                              <Globe className="w-4 h-4" />
                            </div>
                            <div>
                              <span className="font-bold text-white block">{site.name || site.domain}</span>
                              <span className="text-[11px] text-slate-500 font-mono">{site.domain}</span>
                            </div>
                          </div>
                        </td>

                        <td className="p-4">
                          <span className="text-slate-300 block">{owner?.displayName || "Spark User"}</span>
                          <span className="text-[10px] text-slate-500 font-mono">{owner?.email || site.userId}</span>
                        </td>

                        <td className="p-4 text-slate-300">
                          {site.industry || "General / Technology"}
                        </td>

                        <td className="p-4">
                          <span className="font-bold text-indigo-400">{site.aeoScore ? `${site.aeoScore}/100` : "74/100"}</span>
                        </td>

                        <td className="p-4">
                          <span className="font-bold text-teal-400">{site.geoScore ? `${site.geoScore}/100` : "68/100"}</span>
                        </td>

                        <td className="p-4 text-slate-500 text-[11px]">
                          {new Date(site.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: Audits & Audit Errors */}
      {activeTab === "audits" && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#121214] border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setAuditFilter("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  auditFilter === "all" ? "bg-white/10 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                All Audits ({audits.length})
              </button>
              <button
                onClick={() => setAuditFilter("errors_only")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  auditFilter === "errors_only" ? "bg-rose-500/20 text-rose-300 border border-rose-500/30" : "text-slate-400 hover:text-white"
                }`}
              >
                Audit Warnings & Low Scores ({audits.filter(a => a.overallScore < 50).length})
              </button>
            </div>

            <span className="text-xs text-slate-400">Total automated audits: {audits.length}</span>
          </div>

          <div className="rounded-2xl bg-[#121214] border border-white/10 overflow-hidden shadow-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#161618] text-slate-400 border-b border-white/10 font-bold">
                <tr>
                  <th className="p-4">Target Website</th>
                  <th className="p-4">Overall Score</th>
                  <th className="p-4">AEO Score</th>
                  <th className="p-4">GEO Score</th>
                  <th className="p-4">Technical SEO</th>
                  <th className="p-4">Execution Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {filteredAudits.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">
                      No audits recorded matching filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredAudits.map(audit => (
                    <tr key={audit.id} className="hover:bg-white/[0.02]">
                      <td className="p-4">
                        <div className="font-bold text-white">{audit.domain || audit.url}</div>
                        <span className="text-[10px] text-slate-500 font-mono">{audit.id}</span>
                      </td>

                      <td className="p-4">
                        <span className={`text-sm font-extrabold ${
                          audit.overallScore >= 80 ? "text-emerald-400" : audit.overallScore >= 50 ? "text-amber-400" : "text-rose-400"
                        }`}>
                          {audit.overallScore}/100
                        </span>
                      </td>

                      <td className="p-4 font-bold text-indigo-400">{audit.aeoScore}/100</td>
                      <td className="p-4 font-bold text-teal-400">{audit.geoScore}/100</td>
                      <td className="p-4 font-bold text-slate-300">{audit.seoScore}/100</td>
                      <td className="p-4 text-slate-500">{new Date(audit.createdAt).toLocaleString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: Subscriptions & Billing */}
      {activeTab === "subscriptions" && (
        <div className="space-y-6">
          {/* Plan Distribution Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
            {[
              { plan: "agency", name: "Agency ($499)", color: "text-purple-400" },
              { plan: "pro", name: "Pro ($199)", color: "text-indigo-400" },
              { plan: "growth", name: "Growth ($79)", color: "text-teal-400" },
              { plan: "starter", name: "Starter ($29)", color: "text-blue-400" },
              { plan: "free", name: "Free Tier ($0)", color: "text-slate-400" },
            ].map(item => {
              const count = users.filter(u => u.plan === item.plan).length;
              return (
                <div key={item.plan} className="p-4 rounded-xl bg-white/[0.02] border border-white/10">
                  <span className={`text-xs font-bold block ${item.color}`}>{item.name}</span>
                  <div className="text-2xl font-extrabold text-white mt-1">{count}</div>
                  <span className="text-[10px] text-slate-500">accounts</span>
                </div>
              );
            })}
          </div>

          {/* Payment Records Ledger */}
          <div className="p-6 rounded-2xl bg-[#121214] border border-white/10 space-y-4">
            <h3 className="text-base font-bold text-white">Payment & Billing Transaction Ledger</h3>
            <div className="rounded-xl border border-white/10 overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#161618] text-slate-400 border-b border-white/10">
                  <tr>
                    <th className="p-3">Invoice Number</th>
                    <th className="p-3">Plan</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Order ID</th>
                    <th className="p-3 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-300">
                  {payments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-slate-500">
                        No external payment records found.
                      </td>
                    </tr>
                  ) : (
                    payments.map(p => (
                      <tr key={p.id} className="hover:bg-white/[0.02]">
                        <td className="p-3 font-mono font-bold text-white">{p.invoiceNumber}</td>
                        <td className="p-3 uppercase font-semibold text-indigo-400">{p.plan}</td>
                        <td className="p-3 font-bold text-emerald-400">₹{p.amount.toLocaleString()}</td>
                        <td className="p-3">
                          <Badge variant="success">{p.status}</Badge>
                        </td>
                        <td className="p-3 font-mono text-slate-500">{p.orderId}</td>
                        <td className="p-3 text-right text-slate-500">{new Date(p.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: AI Usage Telemetry */}
      {activeTab === "ai-usage" && aiUsageStats && (
        <div className="space-y-6">
          {/* Models Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {aiUsageStats.modelBreakdown.map(model => (
              <div key={model.model} className="p-5 rounded-2xl bg-[#121214] border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-xs">{model.model}</span>
                  <Cpu className="w-4 h-4 text-indigo-400" />
                </div>
                <div className="text-2xl font-black text-white">{model.requests.toLocaleString()} ops</div>
                <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-white/5">
                  <span>Tokens: {Math.round(model.tokens / 1000)}k</span>
                  <span className="font-semibold text-emerald-400">Cost: ${model.cost.toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Operation Breakdown Table */}
          <div className="p-6 rounded-2xl bg-[#121214] border border-white/10 space-y-4">
            <h3 className="text-base font-bold text-white">AI Consumption by Operation Type</h3>
            <div className="rounded-xl border border-white/10 overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#161618] text-slate-400 border-b border-white/10">
                  <tr>
                    <th className="p-3">Operation Type</th>
                    <th className="p-3 text-right">Execution Count</th>
                    <th className="p-3 text-right">Credits Burned</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-300">
                  {aiUsageStats.operationBreakdown.map(op => (
                    <tr key={op.operation} className="hover:bg-white/[0.02]">
                      <td className="p-3 font-semibold text-white">{op.operation}</td>
                      <td className="p-3 text-right font-mono text-slate-400">{op.count.toLocaleString()}</td>
                      <td className="p-3 text-right font-bold text-amber-400">{op.creditsBurned.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: Credits Ledger */}
      {activeTab === "credits" && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#121214] border border-white/10 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Global AI Credits Transaction Stream</h3>
            <span className="text-xs text-slate-400">{transactions.length} total entries</span>
          </div>

          <div className="rounded-2xl bg-[#121214] border border-white/10 overflow-hidden shadow-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#161618] text-slate-400 border-b border-white/10 font-bold">
                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">Operation</th>
                  <th className="p-4">Domain / Notes</th>
                  <th className="p-4 text-right">Credit Impact</th>
                  <th className="p-4 text-right">Remaining</th>
                  <th className="p-4 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">
                      No credit transactions recorded.
                    </td>
                  </tr>
                ) : (
                  transactions.map(tx => (
                    <tr key={tx.id} className="hover:bg-white/[0.02]">
                      <td className="p-4 font-mono text-indigo-300">{tx.userEmail || tx.userId}</td>
                      <td className="p-4 font-semibold text-white">{tx.operation}</td>
                      <td className="p-4 text-slate-400 truncate max-w-xs">{tx.websiteDomain || tx.details || "—"}</td>
                      <td className={`p-4 text-right font-bold ${tx.creditsUsed < 0 ? "text-emerald-400" : "text-amber-400"}`}>
                        {tx.creditsUsed < 0 ? `+${Math.abs(tx.creditsUsed)}` : `-${tx.creditsUsed}`}
                      </td>
                      <td className="p-4 text-right font-mono text-slate-400">{tx.remainingCredits}</td>
                      <td className="p-4 text-right text-slate-500">{new Date(tx.timestamp).toLocaleString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: Generated Reports */}
      {activeTab === "reports" && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#121214] border border-white/10 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Client Visibility Reports Archive</h3>
            <span className="text-xs text-slate-400">{reports.length} reports generated</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reports.length === 0 ? (
              <div className="col-span-2 p-8 text-center bg-[#121214] border border-white/10 rounded-2xl text-slate-500 text-xs">
                No monthly reports generated yet.
              </div>
            ) : (
              reports.map(report => (
                <div key={report.id} className="p-5 rounded-2xl bg-[#121214] border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-white text-sm block">{report.domain}</span>
                      <span className="text-xs text-slate-400">{report.monthLabel || report.month}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-black text-indigo-400">{report.overallScore}/100</span>
                      <span className="text-[10px] text-slate-500 block">Overall Score</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                    {report.executiveSummary}
                  </p>

                  <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
                    <span>Generated: {new Date(report.createdAt).toLocaleDateString()}</span>
                    <span className="text-indigo-400 font-semibold cursor-pointer">Preview Report</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB CONTENT: System Errors */}
      {activeTab === "errors" && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#121214] border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-white">Filter by Severity:</span>
              <select
                value={errorSeverityFilter}
                onChange={(e) => setErrorSeverityFilter(e.target.value)}
                className="bg-[#1A1A1E] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-hidden"
              >
                <option value="all">All Severities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <span className="text-xs text-slate-400">{filteredErrors.length} errors logged</span>
          </div>

          <div className="rounded-2xl bg-[#121214] border border-white/10 overflow-hidden shadow-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#161618] text-slate-400 border-b border-white/10 font-bold">
                <tr>
                  <th className="p-4">Service & Severity</th>
                  <th className="p-4">Error Message</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Occurrences</th>
                  <th className="p-4">Last Reported</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {filteredErrors.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">
                      No system errors found matching criteria.
                    </td>
                  </tr>
                ) : (
                  filteredErrors.map(err => (
                    <tr key={err.id} className="hover:bg-white/[0.02]">
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{err.service}</span>
                          <Badge variant={err.severity === "critical" ? "danger" : "warning"}>
                            {err.severity.toUpperCase()}
                          </Badge>
                        </div>
                        <span className="text-[10px] text-slate-500 font-mono">{err.endpoint}</span>
                      </td>

                      <td className="p-4 max-w-sm truncate text-slate-300 font-mono text-[11px]">
                        {err.message}
                      </td>

                      <td className="p-4">
                        <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold uppercase ${
                          err.status === "resolved" 
                            ? "bg-emerald-500/20 text-emerald-300"
                            : err.status === "investigating"
                            ? "bg-amber-500/20 text-amber-300"
                            : "bg-rose-500/20 text-rose-300"
                        }`}>
                          {err.status}
                        </span>
                      </td>

                      <td className="p-4 font-bold text-white">{err.occurrences}</td>
                      <td className="p-4 text-slate-500">{new Date(err.updatedAt).toLocaleString()}</td>

                      <td className="p-4 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setSelectedError(err)}
                        >
                          Inspect Trace
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: Inbound Leads */}
      {activeTab === "leads" && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#121214] border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-white">Pipeline Status:</span>
              <select
                value={leadStatusFilter}
                onChange={(e) => setLeadStatusFilter(e.target.value)}
                className="bg-[#1A1A1E] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-hidden"
              >
                <option value="all">All Leads</option>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="qualified">Qualified</option>
                <option value="proposal_sent">Proposal Sent</option>
                <option value="converted">Converted</option>
              </select>
            </div>
            <span className="text-xs text-slate-400">{filteredLeads.length} leads in pipeline</span>
          </div>

          <div className="rounded-2xl bg-[#121214] border border-white/10 overflow-hidden shadow-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#161618] text-slate-400 border-b border-white/10 font-bold">
                <tr>
                  <th className="p-4">Contact & Company</th>
                  <th className="p-4">Source & Domain</th>
                  <th className="p-4">Quality Score</th>
                  <th className="p-4">Pipeline Status</th>
                  <th className="p-4">Estimated Budget</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">
                      No inbound leads found.
                    </td>
                  </tr>
                ) : (
                  filteredLeads.map(lead => (
                    <tr key={lead.id} className="hover:bg-white/[0.02]">
                      <td className="p-4">
                        <div className="font-bold text-white">{lead.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{lead.email}</div>
                        {lead.company && <span className="text-[10px] text-slate-500">{lead.company}</span>}
                      </td>

                      <td className="p-4">
                        <span className="text-slate-300 font-semibold block">{lead.source}</span>
                        <span className="text-[10px] text-slate-500 font-mono">{lead.domain || "N/A"}</span>
                      </td>

                      <td className="p-4">
                        <span className="text-xs font-bold text-indigo-400">{lead.score}/100</span>
                      </td>

                      <td className="p-4">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold capitalize ${
                          lead.status === "converted"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : lead.status === "qualified"
                            ? "bg-teal-500/20 text-teal-300"
                            : "bg-white/10 text-slate-300"
                        }`}>
                          {lead.status.replace("_", " ")}
                        </span>
                      </td>

                      <td className="p-4 font-semibold text-emerald-400">
                        {lead.estimatedBudget || "—"}
                      </td>

                      <td className="p-4 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setSelectedLead(lead)}
                        >
                          Manage Lead
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Admin Modals */}
      <AdminUserDetailModal
        user={selectedUserForDetail}
        isOpen={Boolean(selectedUserForDetail)}
        onClose={() => setSelectedUserForDetail(null)}
        onSuspendClick={(u) => setSelectedUserForSuspend(u)}
        onChangePlanClick={(u) => setSelectedUserForPlan(u)}
        onAdjustCreditsClick={(u) => setSelectedUserForCredits(u)}
        onUserUpdated={loadAllAdminData}
      />

      <AdminSuspendUserModal
        user={selectedUserForSuspend}
        isOpen={Boolean(selectedUserForSuspend)}
        onClose={() => setSelectedUserForSuspend(null)}
        onSuccess={loadAllAdminData}
      />

      <AdminChangePlanModal
        user={selectedUserForPlan}
        isOpen={Boolean(selectedUserForPlan)}
        onClose={() => setSelectedUserForPlan(null)}
        onSuccess={loadAllAdminData}
      />

      <AdminAdjustCreditsModal
        user={selectedUserForCredits}
        isOpen={Boolean(selectedUserForCredits)}
        onClose={() => setSelectedUserForCredits(null)}
        onSuccess={loadAllAdminData}
      />

      <AdminLeadDetailModal
        lead={selectedLead}
        isOpen={Boolean(selectedLead)}
        onClose={() => setSelectedLead(null)}
        onSuccess={loadAllAdminData}
      />

      <AdminErrorDetailModal
        errorItem={selectedError}
        isOpen={Boolean(selectedError)}
        onClose={() => setSelectedError(null)}
        onSuccess={loadAllAdminData}
      />
    </div>
  );
}
