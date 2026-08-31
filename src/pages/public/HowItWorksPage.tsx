import React from "react";
import { PublicPage } from "../../types";
import {
  Globe,
  Bot,
  Layers,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Search,
  Code2,
  FileCheck
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";

export function HowItWorksPage({ onNavigate }: { onNavigate: (page: PublicPage) => void }) {
  const steps = [
    {
      number: "01",
      title: "Crawl & Semantic Entity Extraction",
      description: "Spark AI connects to your website and parses your HTML, structured schema, meta tags, and robots.txt. We analyze your factual density, topical clusters, and crawlability for AI bots.",
      icon: <Globe className="w-6 h-6 text-indigo-400" />,
      tag: "Ingestion & Analysis",
    },
    {
      number: "02",
      title: "LLM Answer Engine Simulation",
      description: "Our server-side Gemini 2.5 Flash pipeline queries and evaluates how LLMs (ChatGPT, Perplexity, Claude, Google AI Overviews) interpret and summarize your domain vs competitors.",
      icon: <Bot className="w-6 h-6 text-cyan-400" />,
      tag: "LLM Evaluation",
    },
    {
      number: "03",
      title: "Actionable Optimization & Schema Deployment",
      description: "Receive exact, step-by-step recommendations: deploy one-click JSON-LD entity graph schemas, inject inverted pyramid Q&A blocks, and eliminate hallucination vulnerabilities.",
      icon: <Code2 className="w-6 h-6 text-emerald-400" />,
      tag: "Optimization Execution",
    },
    {
      number: "04",
      title: "Continuous Visibility Monitoring & Alerting",
      description: "Track your AI visibility index over time. Whenever an AI engine changes how it cites your industry, Spark AI alerts you with tailored adaptation strategies.",
      icon: <TrendingUp className="w-6 h-6 text-purple-400" />,
      tag: "Ongoing Dominance",
    },
  ];

  return (
    <div className="py-16 space-y-16">
      {/* Header */}
      <div className="max-w-3xl mx-auto px-4 text-center space-y-4">
        <Badge variant="purple">The Optimization Playbook</Badge>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
          How Spark AI Visibility Powers Your Growth
        </h1>
        <p className="text-slate-300 text-sm max-w-xl mx-auto">
          A predictable, data-driven framework to transform your website from an invisible URL into a top-cited authority in conversational AI search engines.
        </p>
      </div>

      {/* Steps Vertical Timeline */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
        {steps.map((s, idx) => (
          <div
            key={idx}
            className="flex flex-col md:flex-row items-start gap-6 p-6 sm:p-8 bg-slate-900/80 border border-slate-800 rounded-2xl relative overflow-hidden group hover:border-indigo-500/30 transition-all shadow-xl"
          >
            {/* Number badge */}
            <div className="flex items-center gap-4 md:flex-col md:items-center">
              <span className="text-3xl font-extrabold text-indigo-400 font-mono">
                {s.number}
              </span>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 shrink-0">
                {s.icon}
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="neutral">{s.tag}</Badge>
              </div>
              <h3 className="text-xl font-bold text-white tracking-tight">{s.title}</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {s.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* CTA Box */}
      <div className="max-w-3xl mx-auto px-4 text-center space-y-4">
        <Button
          variant="glow"
          size="lg"
          onClick={() => onNavigate("register")}
          icon={<ArrowRight className="w-4 h-4" />}
        >
          Run Your Free Website Audit Now
        </Button>
      </div>
    </div>
  );
}
