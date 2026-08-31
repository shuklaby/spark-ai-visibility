import React from "react";
import { PublicPage } from "../../types";
import {
  Bot,
  Compass,
  FileCode2,
  Sparkles,
  Network,
  Users,
  ShieldCheck,
  Zap,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  FileText,
  SearchCheck
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";

export function FeaturesPage({ onNavigate }: { onNavigate: (page: PublicPage) => void }) {
  const featureList = [
    {
      icon: <Bot className="w-6 h-6 text-indigo-400" />,
      badge: "AEO Engine",
      title: "Answer Engine Optimization (AEO)",
      description: "Structure your web pages to become the primary verified source cited by Perplexity, SearchGPT, Claude, and Apple Intelligence.",
      points: [
        "Inverted pyramid answer blocks formatted for LLM knowledge extraction",
        "Direct Q&A entity tagging and semantic definition scoring",
        "Continuous citation verification across leading conversational LLMs",
      ],
    },
    {
      icon: <Compass className="w-6 h-6 text-cyan-400" />,
      badge: "GEO Engine",
      title: "Generative Engine Optimization (GEO)",
      description: "Secure dominant visibility in Google AI Overviews (SGE) and Microsoft Copilot snapshots across targeted geographic regions.",
      points: [
        "Regional AI Overview trigger testing and localized intent simulation",
        "Entity co-occurrence and topical authority clustering",
        "Snapshot placement probability index and competitor benchmark",
      ],
    },
    {
      icon: <FileCode2 className="w-6 h-6 text-emerald-400" />,
      badge: "Technical AI SEO",
      title: "LLM Bot Crawlability & Health",
      description: "Ensure AI scrapers like GPTBot, ClaudeBot, PerplexityBot, and Google-Extended can seamlessly crawl and parse your site.",
      points: [
        "Robots.txt & headers audit tailored for modern AI agents",
        "DOM cleanliness & semantic hierarchy analysis",
        "Server response latency & clean content delivery metrics",
      ],
    },
    {
      icon: <Sparkles className="w-6 h-6 text-purple-400" />,
      badge: "AI Content Studio",
      title: "Generative Content Studio",
      description: "Generate highly dense, answer-engine optimized content blocks, executive summaries, and FAQ knowledge snippets powered by Gemini.",
      points: [
        "Factual density optimization and direct answer rewrites",
        "Instant snippet generation for missing conversational topics",
        "Anti-hallucination factual grounding checks",
      ],
    },
    {
      icon: <Network className="w-6 h-6 text-amber-400" />,
      badge: "Entity Schema",
      title: "JSON-LD & Schema Knowledge Graph",
      description: "Build robust structured data graphs that connect your website directly to Wikidata, Crunchbase, and major knowledge graphs.",
      points: [
        "Automatic generation of Organization, FAQPage, Article, and Product schemas",
        "One-click schema validation and copy-paste JSON-LD export",
        "Entity disambiguation for brand names and executive profiles",
      ],
    },
    {
      icon: <Users className="w-6 h-6 text-rose-400" />,
      badge: "Competitor Intelligence",
      title: "Competitor AI Share-of-Voice",
      description: "Monitor which competitors are being cited when users ask conversational AI questions about your industry or products.",
      points: [
        "LLM citation comparison matrix across ChatGPT and Perplexity",
        "Keyword-by-keyword answer engine winner detection",
        "Actionable gap playbook to reclaim citations from competitors",
      ],
    },
  ];

  return (
    <div className="py-16 space-y-16">
      {/* Header */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-4">
        <Badge variant="primary">Comprehensive AI Visibility Suite</Badge>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
          Everything You Need to Win the AI Search Era
        </h1>
        <p className="text-slate-300 text-base max-w-2xl mx-auto leading-relaxed">
          Traditional SEO tools stop at Google's blue links. Spark AI Visibility provides the full analytical and generative toolset built for the age of LLMs.
        </p>
      </div>

      {/* Feature Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featureList.map((f, idx) => (
            <Card key={idx} glow className="flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    {f.icon}
                  </div>
                  <Badge variant="neutral">{f.badge}</Badge>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white tracking-tight">{f.title}</h3>
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed">{f.description}</p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800/80 space-y-2">
                {f.points.map((pt, pIdx) => (
                  <div key={pIdx} className="flex items-start gap-2 text-xs text-slate-400">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* CTA Box */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <div className="bg-gradient-to-b from-slate-900 to-indigo-950/40 border border-indigo-500/30 rounded-3xl p-8 sm:p-12 shadow-2xl space-y-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Start Auditing Your Website's AI Visibility Today
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
            Get instant actionable feedback on AEO answer structures, GEO placement potential, and schema completeness.
          </p>
          <Button
            variant="glow"
            size="lg"
            onClick={() => onNavigate("register")}
            icon={<ArrowRight className="w-4 h-4" />}
          >
            Create Your Free Account
          </Button>
        </div>
      </div>
    </div>
  );
}
