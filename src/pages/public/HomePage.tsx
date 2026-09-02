import React, { useState } from "react";
import { PublicPage } from "../../types";
import { useAuth } from "../../context/AuthContext";
import { useWebsites } from "../../context/WebsiteContext";
import {
  Sparkles,
  ArrowRight,
  Globe,
  Bot,
  Compass,
  FileCode2,
  CheckCircle2,
  Zap,
  TrendingUp,
  ShieldCheck,
  Search,
  Network,
  Cpu,
  Layers,
  BarChart3,
  ExternalLink,
  ChevronRight,
  HelpCircle
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { ScoreGauge } from "../../components/ui/ScoreGauge";
import { AddWebsiteModal } from "../../components/modals/AddWebsiteModal";
import { AuditProgressModal } from "../../components/modals/AuditProgressModal";

interface HomePageProps {
  onNavigate: (page: PublicPage | "dashboard") => void;
  onAuditRequest?: (url: string) => void;
}

export function HomePage({ onNavigate, onAuditRequest }: HomePageProps) {
  const { user } = useAuth();
  const { createWebsite, runAudit } = useWebsites();
  const [urlInput, setUrlInput] = useState("");
  const [urlError, setUrlError] = useState("");
  const [isAuditing, setIsAuditing] = useState(false);
  const [demoAuditResult, setDemoAuditResult] = useState<any>(null);

  const handleRunAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) {
      setUrlError("Please enter your website URL");
      return;
    }
    setUrlError("");

    let cleanUrl = urlInput.trim();
    if (!/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = "https://" + cleanUrl;
    }

    if (user) {
      // User is logged in: Create website & run audit immediately
      setIsAuditing(true);
      try {
        const newSite = await createWebsite({
          name: new URL(cleanUrl).hostname,
          url: cleanUrl,
        });
        await runAudit(newSite.id, cleanUrl);
        onNavigate("dashboard");
      } catch (err: any) {
        console.error(err);
      } finally {
        setIsAuditing(false);
      }
    } else {
      // User not logged in: Run fast live preview audit via server API
      setIsAuditing(true);
      try {
        const res = await fetch("/api/ai/audit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: cleanUrl }),
        });
        const data = await res.json();
        setDemoAuditResult({ url: cleanUrl, ...data });
      } catch (err) {
        console.error(err);
      } finally {
        setIsAuditing(false);
      }
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* HERO SECTION */}
      <section className="relative pt-20 pb-24 overflow-hidden border-b border-slate-800/80">
        {/* Background glow effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[340px] bg-indigo-500/10 blur-[120px] pointer-events-none rounded-full" />
        <div className="absolute top-1/3 left-1/3 w-[320px] h-[220px] bg-cyan-500/10 blur-[100px] pointer-events-none rounded-full" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold mb-6">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>Next-Gen AEO + GEO + SEO Optimization Platform</span>
          </div>

          {/* Exact Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.1] mb-6">
            Get Discovered in the{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-cyan-300">
              New Era of AI Search
            </span>
          </h1>

          {/* Exact Subheadline */}
          <p className="text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto mb-10 leading-relaxed font-normal">
            Audit, optimize and monitor your website for AEO, GEO, SEO and AI-powered search visibility.
          </p>

          {/* Website URL Input & Run Free Audit Form */}
          <form
            onSubmit={handleRunAudit}
            className="max-w-2xl mx-auto bg-slate-900/90 border border-slate-700/80 p-2 sm:p-2.5 rounded-2xl shadow-2xl shadow-black/60 backdrop-blur-md flex flex-col sm:flex-row items-center gap-2.5"
          >
            <div className="relative flex-1 w-full">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
                <Globe className="w-5 h-5 text-indigo-400" />
              </div>
              <input
                id="homepage-url-input"
                type="text"
                placeholder="Enter your website URL"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  if (urlError) setUrlError("");
                }}
                className="w-full pl-12 pr-4 py-3 bg-transparent text-white placeholder-slate-500 text-sm sm:text-base focus:outline-none"
              />
            </div>
            <Button
              id="homepage-run-audit-btn"
              type="submit"
              variant="glow"
              size="lg"
              className="w-full sm:w-auto px-8 py-3 text-sm font-bold shrink-0"
              loading={isAuditing}
              icon={<Zap className="w-4 h-4 text-yellow-300" />}
            >
              Run Free Audit
            </Button>
          </form>

          {urlError && (
            <p className="text-rose-400 text-xs mt-2 font-medium">{urlError}</p>
          )}

          <div className="flex flex-wrap items-center justify-center gap-6 mt-6 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> No credit card required
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Perplexity & ChatGPT citation scan
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Instant JSON-LD schema check
            </span>
          </div>

          {/* DEMO AUDIT PREVIEW RESULT (If triggered from homepage before signing up) */}
          {demoAuditResult && (
            <div className="mt-10 p-6 bg-slate-900 border border-indigo-500/30 rounded-2xl text-left shadow-2xl animate-fade-in">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant="cyan">Instant AI Audit Result</Badge>
                    <span className="text-xs text-slate-400">{demoAuditResult.url}</span>
                  </div>
                  <h3 className="text-lg font-bold text-white mt-1">
                    AI Visibility Index: <span className="text-indigo-400">{demoAuditResult.aiVisibilityIndex || 76}/100</span>
                  </h3>
                </div>
                <Button
                  variant="glow"
                  size="sm"
                  onClick={() => onNavigate("register")}
                  icon={<ArrowRight className="w-4 h-4" />}
                >
                  Save Website & Unlock Full Suite
                </Button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-6">
                <ScoreGauge score={demoAuditResult.aeoScore || 74} label="AEO Answer Score" color="indigo" size="sm" />
                <ScoreGauge score={demoAuditResult.geoScore || 76} label="GEO AI Overviews" color="cyan" size="sm" />
                <ScoreGauge score={demoAuditResult.seoScore || 84} label="Technical AI SEO" color="emerald" size="sm" />
                <ScoreGauge score={demoAuditResult.overallScore || 78} label="Overall Health" color="purple" size="sm" />
              </div>

              <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-lg border border-slate-800">
                <strong className="text-white">Summary: </strong> {demoAuditResult.summary}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* THREE PILLARS SECTION */}
      <section className="py-20 bg-slate-950/60 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-2">
              The Triple Engine Optimization Architecture
            </h2>
            <p className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
              Why Traditional SEO is No Longer Enough
            </p>
            <p className="mt-3 text-slate-400 text-sm leading-relaxed">
              Users are shifting from Google 10-blue-links to generative answer engines. Spark AI Visibility unites all 3 disciplines into one command center.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* AEO Card */}
            <Card glow className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider">Pillar 1</span>
                <h3 className="text-xl font-bold text-white mt-0.5">AEO (Answer Engine Optimization)</h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Optimize your content so Perplexity, ChatGPT Search, Claude, and Copilot directly cite your brand in synthesized conversational answers.
              </p>
              <ul className="space-y-2 pt-2 border-t border-slate-800/80 text-xs text-slate-400">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  Inverted pyramid answer structure
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  Direct factual density scoring
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  LLM prompt simulation & citation tracking
                </li>
              </ul>
            </Card>

            {/* GEO Card */}
            <Card glow className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Compass className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">Pillar 2</span>
                <h3 className="text-xl font-bold text-white mt-0.5">GEO (Generative Engine Optimization)</h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Win high-value placements in Google AI Overviews and Bing Copilot snapshots across different geographical markets and localized intents.
              </p>
              <ul className="space-y-2 pt-2 border-t border-slate-800/80 text-xs text-slate-400">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  AI Overviews inclusion probability
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  Geo-distributed localized testing
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  Entity co-occurrence mapping
                </li>
              </ul>
            </Card>

            {/* SEO Card */}
            <Card glow className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <FileCode2 className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">Pillar 3</span>
                <h3 className="text-xl font-bold text-white mt-0.5">Technical AI SEO & Schema</h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Ensure LLM web crawlers (GPTBot, ClaudeBot, PerplexityBot) can index, parse, and ingest your structured JSON-LD entity graph seamlessly.
              </p>
              <ul className="space-y-2 pt-2 border-t border-slate-800/80 text-xs text-slate-400">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  Robots.txt & bot crawl hygiene
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  Automated JSON-LD Schema builder
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  Semantic heading and DOM hygiene
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </section>

      {/* PLATFORM PREVIEW MATRIX */}
      <section className="py-20 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 lg:p-12 shadow-2xl relative overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              <div className="space-y-6">
                <Badge variant="purple">AI Visibility Cockpit</Badge>
                <h2 className="text-3xl font-extrabold text-white tracking-tight">
                  Real-time Benchmarking Across Every Major AI Engine
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Track your domain's citation share, entity authority, and direct answer placement across ChatGPT, Perplexity, Google AI Overviews, Claude, and Gemini.
                </p>

                <div className="space-y-3">
                  {[
                    { engine: "Perplexity AI", desc: "Monitors real-time source footnotes and citation depth" },
                    { engine: "ChatGPT Search (SearchGPT)", desc: "Analyzes conversational answer recommendations" },
                    { engine: "Google AI Overviews (SGE)", desc: "Tracks carousel presence and snippet authority" },
                    { engine: "Claude & Gemini", desc: "Assesses entity graph familiarity and knowledge base grounding" },
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                      <Cpu className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold text-white">{item.engine}</p>
                        <p className="text-[11px] text-slate-400">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <Button
                  id="cta-preview-register-btn"
                  variant="glow"
                  size="md"
                  onClick={() => onNavigate("register")}
                  icon={<ArrowRight className="w-4 h-4" />}
                >
                  Start Optimizing for AI Search
                </Button>
              </div>

              {/* Visual Mock Dashboard Graphic */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs font-semibold text-white">Live Search Visibility Monitor</span>
                  </div>
                  <Badge variant="cyan">Updated Just Now</Badge>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 text-center">
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">ChatGPT Presence</p>
                    <p className="text-lg font-bold text-emerald-400 mt-1">92%</p>
                  </div>
                  <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 text-center">
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">Perplexity Citations</p>
                    <p className="text-lg font-bold text-indigo-400 mt-1">87%</p>
                  </div>
                  <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 text-center">
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">AI Overviews</p>
                    <p className="text-lg font-bold text-cyan-400 mt-1">79%</p>
                  </div>
                </div>

                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/80 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">AEO Direct Answer Clarity</span>
                    <span className="text-indigo-400 font-bold">88 / 100</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-indigo-500 h-full rounded-full w-[88%]" />
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2">
                    <span className="font-semibold text-slate-200">Structured Entity Knowledge Graph</span>
                    <span className="text-cyan-400 font-bold">94 / 100</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-cyan-400 h-full rounded-full w-[94%]" />
                  </div>
                </div>

                <div className="p-3 bg-indigo-950/30 border border-indigo-500/20 rounded-xl flex items-center justify-between text-xs">
                  <span className="text-indigo-200 font-medium">Auto-generated FAQ Schema ready to deploy</span>
                  <Badge variant="primary">JSON-LD</Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-20 text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Ready to Dominate AI Search Engines?
          </h2>
          <p className="text-slate-300 text-base max-w-xl mx-auto">
            Join forward-thinking growth teams auditing, optimizing, and monitoring their brand visibility in ChatGPT, Perplexity, and Google AI Overviews.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              id="cta-bottom-register"
              variant="glow"
              size="lg"
              onClick={() => onNavigate("register")}
              icon={<ArrowRight className="w-4 h-4" />}
            >
              Get Started with Spark AI
            </Button>
            <Button
              id="cta-bottom-pricing"
              variant="outline"
              size="lg"
              onClick={() => onNavigate("pricing")}
            >
              View Pricing Plans
            </Button>
          </div>
        </div>
      </section>

      {/* Live Audit Scanner Modal */}
      <AuditProgressModal
        isOpen={isAuditing}
        onClose={() => setIsAuditing(false)}
        websiteDomain={urlInput || "website"}
      />
    </div>
  );
}
