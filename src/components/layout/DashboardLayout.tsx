import React, { useState } from "react";
import { DashboardPage, PublicPage } from "../../types";
import { useAuth } from "../../context/AuthContext";
import { useWebsites } from "../../context/WebsiteContext";
import {
  LayoutDashboard,
  Globe,
  SearchCheck,
  Bot,
  Compass,
  FileCode2,
  Sparkles,
  Search,
  Network,
  Users,
  Eye,
  FileText,
  CreditCard,
  Settings,
  Plus,
  ChevronDown,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Zap,
  ArrowLeft,
  Check,
  ShieldAlert,
  ShieldCheck,
  Building2
} from "lucide-react";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { AddWebsiteModal } from "../modals/AddWebsiteModal";
import { AuditProgressModal } from "../modals/AuditProgressModal";

interface DashboardLayoutProps {
  currentPage: DashboardPage;
  onNavigate: (page: DashboardPage) => void;
  onNavigatePublic?: (page: PublicPage) => void;
  onExitToPublic?: () => void;
  children: React.ReactNode;
}

export function DashboardLayout({
  currentPage,
  onNavigate,
  onNavigatePublic,
  onExitToPublic,
  children,
}: DashboardLayoutProps) {
  const { user, profile, isAdmin, logout } = useAuth();
  const { websites, activeWebsite, setActiveWebsiteId, runAudit } = useWebsites();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isAddWebsiteModalOpen, setIsAddWebsiteModalOpen] = useState(false);
  const [isAuditing, setIsAuditing] = useState(false);
  const [siteDropdownOpen, setSiteDropdownOpen] = useState(false);

  const navItems: {
    id: DashboardPage;
    label: string;
    icon: React.ReactNode;
    badge?: string;
    section?: "Core" | "Optimization" | "Intelligence" | "Account";
  }[] = [
    // Core
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="w-4 h-4" />, section: "Core" },
    { id: "my-websites", label: "My Websites", icon: <Globe className="w-4 h-4" />, badge: websites.length ? `${websites.length}` : undefined, section: "Core" },
    { id: "audit", label: "Audit Suite", icon: <SearchCheck className="w-4 h-4" />, section: "Core" },

    // Optimization
    { id: "aeo", label: "AEO Optimization", icon: <Bot className="w-4 h-4" />, section: "Optimization" },
    { id: "geo", label: "GEO Engine", icon: <Compass className="w-4 h-4" />, section: "Optimization" },
    { id: "seo", label: "Technical SEO", icon: <FileCode2 className="w-4 h-4" />, section: "Optimization" },
    { id: "query-generator", label: "Query Generator", icon: <Search className="w-4 h-4" />, badge: "AI", section: "Optimization" },
    { id: "content-studio", label: "Content Studio", icon: <Sparkles className="w-4 h-4" />, badge: "AI", section: "Optimization" },
    { id: "schema", label: "Schema Graph", icon: <Network className="w-4 h-4" />, section: "Optimization" },

    // Intelligence
    { id: "competitors", label: "Competitors", icon: <Users className="w-4 h-4" />, section: "Intelligence" },
    { id: "ai-visibility", label: "AI Visibility", icon: <Eye className="w-4 h-4" />, section: "Intelligence" },
    { id: "reports", label: "Reports", icon: <FileText className="w-4 h-4" />, section: "Intelligence" },
    { id: "agency", label: "Agency Dashboard", icon: <Building2 className="w-4 h-4" />, badge: "Agency", section: "Intelligence" },

    // Account
    { id: "billing", label: "Billing & Plans", icon: <CreditCard className="w-4 h-4" />, section: "Account" },
    { id: "settings", label: "Settings", icon: <Settings className="w-4 h-4" />, section: "Account" },
    ...(isAdmin ? [{ id: "admin" as DashboardPage, label: "Admin Panel", icon: <ShieldCheck className="w-4 h-4 text-amber-400" />, badge: "Admin", section: "Account" as const }] : []),
  ];

  const handleTriggerQuickAudit = async () => {
    if (!activeWebsite) {
      setIsAddWebsiteModalOpen(true);
      return;
    }
    setIsAuditing(true);
    try {
      await runAudit(activeWebsite.id, activeWebsite.url);
      onNavigate("audit");
    } catch (e) {
      console.error("[DashboardLayout] Quick audit error:", e);
    } finally {
      setIsAuditing(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#0E0E10] text-slate-300 antialiased font-sans">
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-black/80 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#0A0A0B] border-r border-white/10 flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="p-6 flex items-center justify-between border-b border-white/5">
          <div
            onClick={() => onNavigate("overview")}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-8 h-8 bg-gradient-to-tr from-indigo-500 to-violet-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <div className="w-3 h-3 bg-white rounded-full"></div>
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg tracking-tight text-white">
                Spark AI
              </span>
            </div>
          </div>

          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1 text-slate-400 hover:text-white rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Website Switcher Dropdown */}
        <div className="p-3 border-b border-white/5 relative">
          <div className="text-[10px] uppercase tracking-[0.15em] text-slate-500 font-bold mb-1.5 px-2 flex items-center justify-between">
            <span>Property</span>
            <button
              onClick={() => setIsAddWebsiteModalOpen(true)}
              className="text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-0.5 text-[10px] cursor-pointer"
              title="Add new website"
            >
              <Plus className="w-3 h-3" /> Add
            </button>
          </div>

          <div className="relative">
            <button
              id="active-website-switcher-btn"
              onClick={() => setSiteDropdownOpen(!siteDropdownOpen)}
              className="w-full flex items-center justify-between gap-2 p-2 rounded-xl bg-[#161618] hover:bg-white/5 border border-white/10 text-left transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-2 truncate">
                <div className="w-5 h-5 rounded-md bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center shrink-0">
                  <Globe className="w-3 h-3 text-indigo-400" />
                </div>
                <div className="truncate">
                  <p className="text-xs font-semibold text-white truncate">
                    {activeWebsite ? activeWebsite.name || activeWebsite.domain : "No website selected"}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate">
                    {activeWebsite ? activeWebsite.domain : "Click to connect property"}
                  </p>
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 group-hover:text-white" />
            </button>

            {/* Dropdown Menu */}
            {siteDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-[#161618] border border-white/10 rounded-2xl shadow-2xl p-1.5 z-50 space-y-1">
                {websites.length === 0 ? (
                  <div className="p-2 text-center text-xs text-slate-400">
                    No websites added yet
                  </div>
                ) : (
                  websites.map((site) => (
                    <button
                      key={site.id}
                      onClick={() => {
                        setActiveWebsiteId(site.id);
                        setSiteDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between p-2 rounded-lg text-xs transition-colors cursor-pointer ${
                        activeWebsite?.id === site.id
                          ? "bg-white/5 text-white font-medium border border-white/10"
                          : "text-slate-400 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <div className="truncate text-left">
                        <p className="truncate font-medium text-white">{site.name || site.domain}</p>
                        <p className="text-[10px] text-slate-500 truncate">{site.domain}</p>
                      </div>
                      {activeWebsite?.id === site.id && (
                        <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0 ml-2" />
                      )}
                    </button>
                  ))
                )}
                <div className="pt-1 border-t border-white/5">
                  <button
                    onClick={() => {
                      setSiteDropdownOpen(false);
                      setIsAddWebsiteModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2 p-2 rounded-lg text-xs text-indigo-400 hover:bg-white/5 hover:text-indigo-300 transition-colors cursor-pointer font-medium"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Connect New Website</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Items List */}
        <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-4 text-[13px]">
          {["Core", "Optimization", "Intelligence", "Account"].map((section) => {
            const items = navItems.filter((i) => i.section === section);
            return (
              <div key={section} className="space-y-0.5">
                <div className="mb-2 mt-4 px-2 text-[10px] uppercase tracking-[0.15em] text-slate-500 font-bold">
                  {section === "Core" ? "Management" : section === "Optimization" ? "Visibility Channels" : section === "Intelligence" ? "Intelligence" : "Configuration"}
                </div>
                {items.map((item) => {
                  const isActive = currentPage === item.id;
                  return (
                    <button
                      key={item.id}
                      id={`sidebar-link-${item.id}`}
                      onClick={() => {
                        onNavigate(item.id);
                        setMobileOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-md transition-colors cursor-pointer ${
                        isActive
                          ? "bg-white/5 text-white border border-white/10 font-medium"
                          : "text-slate-400 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {isActive ? (
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0"></span>
                        ) : (
                          <span className="w-1.5 h-1.5 rounded-full bg-transparent shrink-0"></span>
                        )}
                        <span className={isActive ? "text-white" : "text-slate-400"}>
                          {item.icon}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                            isActive
                              ? "bg-white/20 text-white"
                              : "bg-indigo-500/20 text-indigo-300"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* AI Credits Sidebar Block */}
        <div className="p-4 border-t border-white/5 bg-[#0A0A0B]">
          <div
            onClick={() => onNavigate("billing")}
            className="p-3 rounded-xl bg-white/[0.03] border border-white/10 hover:border-indigo-500/40 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1 rounded-lg bg-indigo-500/10 text-indigo-400">
                  <Zap className="w-3.5 h-3.5 fill-indigo-400/20" />
                </div>
                <span className="text-xs font-bold text-white tracking-wide">AI Credits</span>
              </div>
              <span className="text-[10px] font-bold text-indigo-400 group-hover:text-indigo-300">
                Upgrade
              </span>
            </div>

            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-sm font-extrabold text-white">
                {profile?.creditsRemaining !== undefined ? profile.creditsRemaining.toLocaleString() : (profile?.creditsTotal || 10).toLocaleString()}
              </span>
              <span className="text-[11px] text-slate-400">
                / {(profile?.creditsTotal || 10).toLocaleString()} remaining
              </span>
            </div>

            <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mt-1.5">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-teal-400 rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(
                      0,
                      Math.round(
                        ((profile?.creditsRemaining !== undefined ? profile.creditsRemaining : (profile?.creditsTotal || 10)) /
                          (profile?.creditsTotal || 10)) *
                          100
                      )
                    )
                  )}%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* User Account Footer */}
        <div className="p-4 border-t border-white/5 bg-[#0A0A0B]">
          <div className="flex items-center justify-between p-2 bg-white/5 rounded-lg border border-white/10">
            <div className="flex items-center gap-3 truncate">
              <div className="w-8 h-8 rounded-full bg-indigo-200 flex items-center justify-center text-indigo-900 font-bold text-xs shrink-0">
                {profile?.displayName ? profile.displayName.charAt(0).toUpperCase() : user?.email?.charAt(0).toUpperCase() || "U"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {profile?.displayName || "John Doe"}
                </p>
                <p className="text-[10px] text-slate-500 truncate">
                  {profile?.plan ? profile.plan.toUpperCase() : "PRO"} Plan • Active
                </p>
              </div>
            </div>
            <button
              id="sidebar-logout-btn"
              onClick={() => logout()}
              className="p-1 text-slate-400 hover:text-rose-400 hover:bg-white/5 rounded-md transition-colors cursor-pointer shrink-0 ml-1"
              title="Log out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 bg-[#0E0E10]">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 h-16 bg-[#0A0A0B] border-b border-white/5 px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              id="dashboard-mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              className="p-2 text-slate-400 hover:text-white lg:hidden rounded-lg hover:bg-white/5"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">spark-visibility</span>
              <span className="text-slate-700">/</span>
              <span className="text-slate-300 font-medium">
                {activeWebsite ? activeWebsite.domain : currentPage.replace("-", " ")}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Prominent Header AI Credits Pill */}
            <div
              onClick={() => onNavigate("billing")}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-indigo-500/40 hover:bg-white/[0.06] transition-all cursor-pointer"
              title="Click to view AI credit usage or upgrade"
            >
              <div className="p-1 rounded-md bg-indigo-500/10 text-indigo-400">
                <Zap className="w-3.5 h-3.5 fill-indigo-400/20" />
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                <span className="hidden sm:inline text-slate-400 font-normal">AI Credits:</span>
                <span className="text-white">
                  {profile?.creditsRemaining !== undefined ? profile.creditsRemaining.toLocaleString() : (profile?.creditsTotal || 10).toLocaleString()}
                </span>
                <span className="text-slate-400 font-normal">
                  / {(profile?.creditsTotal || 10).toLocaleString()} remaining
                </span>
              </div>
            </div>

            <button
              id="view-public-site-btn"
              onClick={() => {
                if (onExitToPublic) onExitToPublic();
                else if (onNavigatePublic) onNavigatePublic("home");
              }}
              className="hidden md:flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 px-3 py-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Public Site</span>
            </button>

            <Button
              id="topbar-quick-audit-btn"
              variant="primary"
              size="sm"
              icon={<Zap className="w-3.5 h-3.5 text-yellow-300" />}
              onClick={handleTriggerQuickAudit}
              disabled={isAuditing}
            >
              {activeWebsite ? "Run Live Audit" : "Connect Website"}
            </Button>
          </div>
        </header>

        {/* Page Content Rendered Here */}
        {profile?.isSuspended && (
          <div className="mx-6 lg:mx-8 mt-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
              <div>
                <span className="font-bold block">Account Suspended by Administrator</span>
                <span className="text-rose-400/80">{profile.suspendedReason || "Administrative hold applied."}</span>
              </div>
            </div>
            <a href="mailto:support@spark.ai" className="underline font-semibold hover:text-white">
              Contact Support
            </a>
          </div>
        )}

        <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Add Website Modal */}
      <AddWebsiteModal
        isOpen={isAddWebsiteModalOpen}
        onClose={() => setIsAddWebsiteModalOpen(false)}
        onCreated={(id) => {
          setActiveWebsiteId(id);
          onNavigate("audit");
        }}
      />

      {/* Live Audit Scanner Modal */}
      <AuditProgressModal
        isOpen={isAuditing}
        onClose={() => setIsAuditing(false)}
        websiteDomain={activeWebsite?.domain || "website"}
      />
    </div>
  );
}
