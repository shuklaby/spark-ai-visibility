import React from "react";
import { DashboardPage } from "../../types";
import { useWebsites } from "../../context/WebsiteContext";
import {
  FileCode2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Bot,
  ShieldCheck,
  Zap,
  Globe,
  Code2,
  ExternalLink
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Card, CardHeader } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";

export function SeoPage({ onNavigate }: { onNavigate: (page: DashboardPage) => void }) {
  const { activeWebsite } = useWebsites();

  const aiBots = [
    { name: "GPTBot (OpenAI / ChatGPT)", agent: "User-agent: GPTBot", status: "Allowed", recommended: "Allow for conversational indexation" },
    { name: "PerplexityBot (Perplexity AI)", agent: "User-agent: PerplexityBot", status: "Allowed", recommended: "Allow for real-time citations" },
    { name: "ClaudeBot (Anthropic)", agent: "User-agent: ClaudeBot", status: "Allowed", recommended: "Allow for knowledge synthesis" },
    { name: "Google-Extended (Gemini)", agent: "User-agent: Google-Extended", status: "Allowed", recommended: "Allow for AI Overviews & Gemini" },
    { name: "Bytespider (ByteDance)", agent: "User-agent: Bytespider", status: "Monitored", recommended: "Rate limit if needed" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Technical AI SEO & Bot Hygiene
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Ensure LLM crawlers and generative agents can ingest, parse, and cite your web pages without bottlenecks.
          </p>
        </div>

        <Badge variant="purple" size="md">
          <FileCode2 className="w-3.5 h-3.5 mr-1" /> Technical Hygiene: 94/100
        </Badge>
      </div>

      {/* Bot Crawl Permissions Table */}
      <Card className="space-y-4">
        <CardHeader
          title="AI Search Bot Access Permissions"
          subtitle="Status of leading LLM crawler agents in your robots.txt and server headers"
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-semibold">
                <th className="pb-3">AI Crawler / Agent</th>
                <th className="pb-3">Robots.txt Directive</th>
                <th className="pb-3">Access State</th>
                <th className="pb-3">Optimization Guidance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {aiBots.map((bot, idx) => (
                <tr key={idx} className="hover:bg-slate-900/40">
                  <td className="py-3 font-semibold text-white flex items-center gap-2">
                    <Bot className="w-4 h-4 text-indigo-400 shrink-0" />
                    {bot.name}
                  </td>
                  <td className="py-3 font-mono text-slate-400 text-[11px]">{bot.agent}</td>
                  <td className="py-3">
                    <Badge variant={bot.status === "Allowed" ? "success" : "warning"}>
                      {bot.status}
                    </Badge>
                  </td>
                  <td className="py-3 text-slate-300">{bot.recommended}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Semantic DOM Health & Architecture */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <CardHeader
            title="Semantic DOM Hierarchy"
            subtitle="HTML semantic tag analysis for automated content extraction"
          />

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 bg-slate-950/60 rounded-xl border border-slate-800">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="font-semibold text-white">Single H1 Heading Hygiene</span>
              </div>
              <Badge variant="success">Pass (100%)</Badge>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-950/60 rounded-xl border border-slate-800">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="font-semibold text-white">Interrogative H2/H3 Questions</span>
              </div>
              <Badge variant="success">Detected</Badge>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-950/60 rounded-xl border border-slate-800">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="font-semibold text-white">Canonical URL Consistency</span>
              </div>
              <Badge variant="success">Valid SSL & Canonical</Badge>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-950/60 rounded-xl border border-slate-800">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span className="font-semibold text-white">JSON-LD Speakable Specification</span>
              </div>
              <Badge variant="warning">Recommended</Badge>
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <CardHeader
            title="LLM Payload & Crawl Budget"
            subtitle="Minimizing token waste for fast AI crawler consumption"
          />

          <div className="space-y-3 text-xs">
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 space-y-1">
              <div className="flex items-center justify-between font-semibold text-white">
                <span>Raw Text-to-HTML Ratio</span>
                <span className="text-emerald-400">28% (Optimal)</span>
              </div>
              <p className="text-slate-400 text-[11px]">
                High textual density ensures LLM scrapers consume content without token truncation.
              </p>
            </div>

            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 space-y-1">
              <div className="flex items-center justify-between font-semibold text-white">
                <span>Server Time to First Byte (TTFB)</span>
                <span className="text-emerald-400">120ms</span>
              </div>
              <p className="text-slate-400 text-[11px]">
                Fast initial response time prevents AI crawlers from timing out during deep site passes.
              </p>
            </div>

            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 space-y-1">
              <div className="flex items-center justify-between font-semibold text-white">
                <span>Client-Side JS Render Dependency</span>
                <span className="text-cyan-400">Low (SSR / Clean HTML)</span>
              </div>
              <p className="text-slate-400 text-[11px]">
                AI bots often don't execute heavy JavaScript, prioritizing server-rendered semantic HTML.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
