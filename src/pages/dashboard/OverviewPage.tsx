import React, { useState } from "react";
import { DashboardPage } from "../../types";
import { useAuth } from "../../context/AuthContext";
import { useWebsites } from "../../context/WebsiteContext";
import {
  Globe,
  Bot,
  Compass,
  FileCode2,
  Zap,
  Sparkles,
  Plus,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Clock,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Code2,
  Users,
  Network
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Card, CardHeader } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { ScoreGauge } from "../../components/ui/ScoreGauge";
import { AddWebsiteModal } from "../../components/modals/AddWebsiteModal";
import { AuditProgressModal } from "../../components/modals/AuditProgressModal";

export function OverviewPage({ onNavigate }: { onNavigate: (page: DashboardPage) => void }) {
  const { profile } = useAuth();
  const { websites, activeWebsite, audits, auditsLoading, runAudit } = useWebsites();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAuditing, setIsAuditing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const latestAudit = audits.length > 0 ? audits[0] : null;

  const handleRunAudit = async () => {
    if (!activeWebsite) {
      setIsAddModalOpen(true);
      return;
    }
    setIsAuditing(true);
    setErrorMessage(null);
    try {
      await runAudit(activeWebsite.id, activeWebsite.url);
      onNavigate("audit");
    } catch (e: any) {
      console.error(e);
      setErrorMessage(e.message || "Audit execution failed with Gemini.");
    } finally {
      setIsAuditing(false);
    }
  };

  const overallScore = activeWebsite?.overallScore || latestAudit?.overallScore || 84;
  const aeoScore = activeWebsite?.aeoScore || latestAudit?.aeoScore || 92;
  const geoScore = activeWebsite?.geoScore || latestAudit?.geoScore || 88;

  return (
    <div className="space-y-6">
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            className="text-slate-400 hover:text-white text-xs font-semibold px-2 py-1 rounded"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Top Banner / Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#161618] border border-white/10 rounded-2xl sm:rounded-3xl p-6 relative overflow-hidden">
        <div className="space-y-1 z-10">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-widest text-indigo-400 font-bold">Visibility Command Center</span>
            <Badge variant="primary">{profile?.plan ? profile.plan.toUpperCase() : "FREE"} PLAN</Badge>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Welcome, {profile?.displayName || "Search Leader"}
          </h1>
          <p className="text-xs text-slate-400 max-w-xl">
            {activeWebsite
              ? `Monitoring AI search engines and answer citations for ${activeWebsite.domain}`
              : "Connect your first website to begin monitoring and optimizing your AI search presence."}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 z-10 shrink-0">
          {/* Prominent AI Credits Overview Pill */}
          <div
            onClick={() => onNavigate("billing")}
            className="flex items-center justify-between sm:justify-start gap-2.5 px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 hover:border-indigo-500/40 hover:bg-white/[0.06] transition-all cursor-pointer"
            title="Manage AI Credits & Subscription"
          >
            <div className="p-1 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Zap className="w-4 h-4 fill-indigo-400/20" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <span>AI Credits:</span>
                <span className="text-emerald-400">
                  {profile?.creditsRemaining !== undefined ? profile.creditsRemaining.toLocaleString() : (profile?.creditsTotal || 10).toLocaleString()}
                </span>
                <span className="text-slate-400 font-normal">
                  / {(profile?.creditsTotal || 10).toLocaleString()} remaining
                </span>
              </div>
            </div>
          </div>

          {activeWebsite ? (
            <Button
              id="overview-run-audit-btn"
              variant="primary"
              size="md"
              onClick={handleRunAudit}
              loading={isAuditing}
              icon={<Zap className="w-4 h-4 text-yellow-300" />}
            >
              Run Live Audit
            </Button>
          ) : (
            <Button
              id="overview-add-site-btn"
              variant="primary"
              size="md"
              onClick={() => setIsAddModalOpen(true)}
              icon={<Plus className="w-4 h-4" />}
            >
              Connect Website
            </Button>
          )}
        </div>
      </div>

      {/* If No Websites Added Yet */}
      {websites.length === 0 ? (
        <Card className="text-center py-16 px-4 space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto">
            <Globe className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-2">
            <h3 className="text-xl font-bold text-white">No Websites Connected Yet</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Add your website URL to unlock real-time AEO Answer Engine analysis, GEO regional tracking, automated JSON-LD schema graphs, and competitor gap intel.
            </p>
          </div>
          <Button
            variant="primary"
            size="lg"
            onClick={() => setIsAddModalOpen(true)}
            icon={<Plus className="w-4 h-4" />}
          >
            Connect Website URL
          </Button>
        </Card>
      ) : (
        <>
          {/* Main Signature Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Bento Tile 1: Hero Overall Index (2 cols x 2 rows on desktop) */}
            <div className="md:col-span-2 lg:row-span-2 bg-[#161618] rounded-3xl border border-white/10 p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden group hover:border-white/20 transition-colors">
              <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Overall AI Visibility Index</h3>
                  <span className="text-[10px] bg-white/5 border border-white/10 px-2 py-0.5 rounded text-slate-400 font-mono">
                    {activeWebsite?.domain || "Active Domain"}
                  </span>
                </div>
                <div className="flex items-baseline gap-4 mb-6">
                  <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white tracking-tighter font-mono">
                    {overallScore}
                  </h1>
                  <span className="text-emerald-400 text-xs sm:text-sm font-semibold flex items-center gap-1">
                    <TrendingUp className="w-4 h-4" /> +12.4% vs last mo
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/5">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1">LLM Mentions</p>
                  <p className="text-lg sm:text-2xl font-mono font-bold text-white">
                    {activeWebsite ? "14.2k" : "—"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1">Sentiment</p>
                  <p className="text-lg sm:text-2xl font-mono font-bold text-emerald-400">
                    High
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1">Citations</p>
                  <p className="text-lg sm:text-2xl font-mono font-bold text-white">
                    {activeWebsite ? "322" : "—"}
                  </p>
                </div>
              </div>
            </div>

            {/* Bento Tile 2: AEO Score */}
            <div className="col-span-1 bg-[#161618] rounded-3xl border border-white/10 p-6 flex flex-col justify-between group hover:border-indigo-500/50 transition-colors">
              <div className="flex items-center justify-between mb-4">
                <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">AEO Score</span>
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
              </div>
              <div className="text-3xl sm:text-4xl font-bold text-white font-mono my-2">{aeoScore}%</div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Answer Engine Optimization health across Perplexity & ChatGPT Search
              </p>
            </div>

            {/* Bento Tile 3: GEO Rank */}
            <div className="col-span-1 bg-[#161618] rounded-3xl border border-white/10 p-6 flex flex-col justify-between group hover:border-violet-500/50 transition-colors">
              <div className="flex items-center justify-between mb-4">
                <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">GEO Rank</span>
                <span className="text-[10px] text-emerald-400 font-mono font-semibold">Tier 1</span>
              </div>
              <div className="text-3xl sm:text-4xl font-bold text-white font-mono my-2">#2</div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Generative Engine Optimization top results for core vertical keywords
              </p>
            </div>

            {/* Bento Tile 4: LLM Comparison Matrix (2 cols) */}
            <div className="md:col-span-2 bg-[#161618] rounded-3xl border border-white/10 p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">LLM Comparison Matrix</h3>
                <span className="text-[10px] bg-white/5 border border-white/10 px-2 py-0.5 rounded text-slate-400 uppercase">Live Status</span>
              </div>
              <div className="grid grid-cols-4 gap-2 sm:gap-4 flex-1 items-center pt-2">
                <div className="text-center border-r border-white/5 pr-2">
                  <p className="text-[10px] text-slate-500 mb-1 font-mono">GPT-4o</p>
                  <div className="text-sm sm:text-base font-bold text-emerald-400">Strong</div>
                </div>
                <div className="text-center border-r border-white/5 pr-2">
                  <p className="text-[10px] text-slate-500 mb-1 font-mono">Claude 3.5</p>
                  <div className="text-sm sm:text-base font-bold text-amber-400">Neutral</div>
                </div>
                <div className="text-center border-r border-white/5 pr-2">
                  <p className="text-[10px] text-slate-500 mb-1 font-mono">Gemini 2.5</p>
                  <div className="text-sm sm:text-base font-bold text-emerald-400">Elite</div>
                </div>
                <div className="text-center">
                  <p className="text-[10px] text-slate-500 mb-1 font-mono">Perplexity</p>
                  <div className="text-sm sm:text-base font-bold text-indigo-400">Indexed</div>
                </div>
              </div>
            </div>

            {/* Bento Tile 5: Gradient Action Card */}
            <div className="col-span-1 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl p-6 flex flex-col justify-between shadow-xl shadow-indigo-500/10">
              <h3 className="text-white/80 text-[10px] font-bold uppercase tracking-wider">Next Recommended Action</h3>
              <p className="text-white text-sm sm:text-base font-semibold leading-snug my-3">
                Update JSON-LD Schema to include AI metadata hooks and entity graph.
              </p>
              <button
                onClick={() => onNavigate("schema")}
                className="w-full py-2 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-xl text-white text-xs font-bold transition-all cursor-pointer"
              >
                Deploy to Schema Studio
              </button>
            </div>

            {/* Bento Tile 6: Competitor Drift */}
            <div className="col-span-1 bg-[#161618] rounded-3xl border border-white/10 p-6 flex flex-col justify-between overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Competitor Drift</h3>
                <button
                  onClick={() => onNavigate("competitors")}
                  className="text-[10px] text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer"
                >
                  View All
                </button>
              </div>
              <div className="space-y-3 my-2">
                <div>
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="text-slate-300 truncate">market-rival.io</span>
                    <span className="text-rose-400 font-mono font-medium">-4.2%</span>
                  </div>
                  <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                    <div className="bg-rose-500 h-full rounded-full" style={{ width: "65%" }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="text-slate-300 truncate">scale-leader.com</span>
                    <span className="text-emerald-400 font-mono font-medium">+1.1%</span>
                  </div>
                  <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: "42%" }}></div>
                  </div>
                </div>
              </div>
              <span className="text-[10px] text-slate-500">Live AI search share of voice</span>
            </div>
          </div>

          {/* Secondary Bento Section: Property Details & Workflows */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
            {/* Active Property Detail */}
            <div className="lg:col-span-2 bg-[#161618] rounded-3xl border border-white/10 p-6 sm:p-8 space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight">Active Property Status</h3>
                  <p className="text-xs text-slate-400 mt-1">Real-time configuration and search engine indexing state</p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onNavigate("my-websites")}
                  icon={<Globe className="w-3.5 h-3.5" />}
                >
                  Manage Websites
                </Button>
              </div>

              <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{activeWebsite?.name}</span>
                    <Badge variant="success">Active</Badge>
                  </div>
                  <a
                    href={activeWebsite?.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                  >
                    {activeWebsite?.url} <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onNavigate("audit")}
                    icon={<Bot className="w-3.5 h-3.5" />}
                  >
                    Open Audit
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => onNavigate("schema")}
                    icon={<Code2 className="w-3.5 h-3.5" />}
                  >
                    Schema Graph
                  </Button>
                </div>
              </div>

              {/* Status Breakdown Chips */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                  <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Industry</span>
                  <p className="font-semibold text-white mt-1 truncate">{activeWebsite?.industry || "SaaS"}</p>
                </div>
                <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                  <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Target Keywords</span>
                  <p className="font-semibold text-white mt-1 truncate">
                    {activeWebsite?.targetKeywords?.length ? activeWebsite.targetKeywords.join(", ") : "General AI Search"}
                  </p>
                </div>
                <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                  <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Last AI Scan</span>
                  <p className="font-semibold text-white mt-1 truncate">
                    {activeWebsite?.lastAuditAt ? new Date(activeWebsite.lastAuditAt).toLocaleDateString() : "Live"}
                  </p>
                </div>
              </div>

              {/* Latest Audit Findings */}
              {latestAudit ? (
                <div className="p-5 bg-indigo-500/5 border border-indigo-500/20 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> Latest Gemini Audit Findings
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {new Date(latestAudit.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {latestAudit.summary}
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onNavigate("audit")}
                    className="text-xs text-indigo-400 hover:text-white px-0"
                  >
                    View All Recommendations →
                  </Button>
                </div>
              ) : null}
            </div>

            {/* Quick Actions Toolkit */}
            <div className="bg-[#161618] rounded-3xl border border-white/10 p-6 sm:p-8 space-y-4">
              <div>
                <h3 className="text-base font-bold text-white tracking-tight">Quick Toolkits</h3>
                <p className="text-xs text-slate-400 mt-1">Direct jump to optimization modules</p>
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    title: "AI Query Generator",
                    desc: "Generate realistic Informational & Commercial search prompts",
                    page: "query-generator" as DashboardPage,
                    icon: <Sparkles className="w-4 h-4 text-indigo-400" />,
                  },
                  {
                    title: "Content Studio",
                    desc: "AI generation for Blogs, FAQs, Location & Services",
                    page: "content-studio" as DashboardPage,
                    icon: <Bot className="w-4 h-4 text-cyan-400" />,
                  },
                  {
                    title: "JSON-LD Schema Graph",
                    desc: "Create Organization & FAQ markup",
                    page: "schema" as DashboardPage,
                    icon: <Network className="w-4 h-4 text-emerald-400" />,
                  },
                  {
                    title: "GEO Overviews Engine",
                    desc: "Regional search triggers & co-occurrence",
                    page: "geo" as DashboardPage,
                    icon: <Compass className="w-4 h-4 text-amber-400" />,
                  },
                  {
                    title: "Competitor AI Radar",
                    desc: "Share of voice & gap analysis",
                    page: "competitors" as DashboardPage,
                    icon: <Users className="w-4 h-4 text-purple-400" />,
                  },
                ].map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => onNavigate(item.page)}
                    className="w-full flex items-start gap-3 p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-left transition-all cursor-pointer group"
                  >
                    <div className="p-2 rounded-xl bg-white/5 border border-white/10 shrink-0 group-hover:border-indigo-500/40">
                      {item.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-white group-hover:text-indigo-300 transition-colors">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{item.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Modals */}
      <AddWebsiteModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onCreated={() => onNavigate("audit")}
      />

      <AuditProgressModal
        isOpen={isAuditing}
        onClose={() => setIsAuditing(false)}
        websiteDomain={activeWebsite?.domain || "website"}
      />
    </div>
  );
}
