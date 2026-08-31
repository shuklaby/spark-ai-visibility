import React, { useState } from "react";
import { Modal } from "../ui/Modal";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import type { AuditResult } from "../../types/index.ts";
import {
  Globe,
  Bot,
  FileCode,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Copy,
  Check,
  Code2,
  Layers,
  Sparkles,
  Search,
  Clock,
  Server,
  Zap,
} from "lucide-react";

interface AuditDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  audit: AuditResult | null;
}

export function AuditDetailsModal({ isOpen, onClose, audit }: AuditDetailsModalProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "crawled_pages" | "schema" | "headings" | "bots" | "faq">("overview");
  const [copied, setCopied] = useState(false);

  if (!audit) return null;

  const signals = audit.extractedSignals;
  const pages = audit.crawledPages || [];

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(audit, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal
      id="audit-details-modal"
      isOpen={isOpen}
      onClose={onClose}
      title={`Live Audit Details: ${audit.domain}`}
      description={`Crawl executed on ${new Date(audit.createdAt).toLocaleString()} (${pages.length} pages analyzed)`}
      maxWidth="xl"
    >
      <div className="space-y-6">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-800 text-xs">
          {[
            { id: "overview", label: "Executive Summary", icon: <Sparkles className="w-3.5 h-3.5" /> },
            { id: "crawled_pages", label: `Crawled Pages (${pages.length})`, icon: <Globe className="w-3.5 h-3.5" /> },
            { id: "schema", label: `Schema & JSON-LD (${signals?.schemaTypes?.length || 0})`, icon: <FileCode className="w-3.5 h-3.5" /> },
            { id: "headings", label: "Heading Hierarchy", icon: <Layers className="w-3.5 h-3.5" /> },
            { id: "bots", label: "AI Bots & Robots.txt", icon: <Bot className="w-3.5 h-3.5" /> },
            { id: "faq", label: `FAQ & Q&A (${signals?.faqItems?.length || 0})`, icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium transition-colors shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab 1: Overview */}
        {activeTab === "overview" && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-indigo-400">Executive AI Diagnosis</span>
                <Badge variant={audit.source === "crawler_and_gemini" ? "primary" : "neutral"}>
                  {audit.source === "crawler_and_gemini" ? "Crawler + Gemini 3.7 Flash" : "Direct Live Crawler"}
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{audit.summary}</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-center">
                <p className="text-[11px] text-slate-400 font-medium">HTTP Status</p>
                <p className="text-base font-bold text-emerald-400 mt-1">200 OK</p>
              </div>
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-center">
                <p className="text-[11px] text-slate-400 font-medium">Pages Crawled</p>
                <p className="text-base font-bold text-white mt-1">{pages.length}</p>
              </div>
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-center">
                <p className="text-[11px] text-slate-400 font-medium">Images / Missing Alt</p>
                <p className="text-base font-bold text-amber-400 mt-1">
                  {signals?.imagesCount || 0} / {signals?.imagesMissingAltCount || 0}
                </p>
              </div>
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-center">
                <p className="text-[11px] text-slate-400 font-medium">Render Shell</p>
                <p className="text-base font-bold text-indigo-400 mt-1">
                  {signals?.isJsHeavy ? "Client JS" : "Pre-rendered HTML"}
                </p>
              </div>
            </div>

            {/* Meta Tags Quick Inspection */}
            <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-3">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Extracted Meta Attributes</h4>
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-slate-400 font-medium">Title Tag ({signals?.metaTitle?.length || 0} chars):</span>
                  <p className="text-slate-200 bg-slate-900/60 p-2 rounded border border-slate-800 mt-1 font-mono text-[11px]">
                    {signals?.metaTitle || "<Missing Title>"}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Meta Description ({signals?.metaDescription?.length || 0} chars):</span>
                  <p className="text-slate-200 bg-slate-900/60 p-2 rounded border border-slate-800 mt-1 font-mono text-[11px]">
                    {signals?.metaDescription || "<Missing Meta Description>"}
                  </p>
                </div>
                {signals?.canonicalUrl && (
                  <div>
                    <span className="text-slate-400 font-medium">Canonical URL:</span>
                    <p className="text-slate-200 bg-slate-900/60 p-2 rounded border border-slate-800 mt-1 font-mono text-[11px]">
                      {signals.canonicalUrl}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Crawled Pages */}
        {activeTab === "crawled_pages" && (
          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {pages.map((page, idx) => (
              <div
                key={idx}
                className="p-3.5 bg-slate-950/70 rounded-xl border border-slate-800 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-indigo-300 truncate font-semibold">{page.url}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant={page.statusCode === 200 ? "success" : "danger"}>
                      HTTP {page.statusCode || "ERR"}
                    </Badge>
                    <Badge variant="neutral">{page.responseTimeMs}ms</Badge>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-400 pt-1 border-t border-slate-800/60">
                  <div>
                    <span className="text-slate-500">Word Count:</span>{" "}
                    <strong className="text-slate-200">{page.wordCount}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">H1 Tag(s):</span>{" "}
                    <strong className="text-slate-200">{page.h1.length}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">H2 / H3:</span>{" "}
                    <strong className="text-slate-200">{page.h2Count} / {page.h3Count}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Schemas:</span>{" "}
                    <strong className="text-slate-200">{page.schemaTypes.length}</strong>
                  </div>
                </div>

                {page.h1.length > 0 && (
                  <p className="text-[11px] text-slate-300 bg-slate-900/40 p-1.5 rounded">
                    <strong>H1:</strong> {page.h1[0]}
                  </p>
                )}

                {page.error && (
                  <p className="text-[11px] text-rose-400 bg-rose-950/20 p-1.5 rounded border border-rose-500/20">
                    {page.error}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Schema */}
        {activeTab === "schema" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Detected JSON-LD Schemas ({signals?.schemaTypes?.length || 0})
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {signals?.schemaTypes?.map((st, idx) => (
                  <span key={idx}>
                    <Badge variant="primary">
                      {st}
                    </Badge>
                  </span>
                ))}
              </div>
            </div>

            {signals?.rawJsonLd && signals.rawJsonLd.length > 0 ? (
              <div className="space-y-3">
                {signals.rawJsonLd.map((raw, idx) => (
                  <div key={idx} className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-[11px] font-mono overflow-x-auto max-h-56">
                    <pre className="text-indigo-300">{JSON.stringify(raw, null, 2)}</pre>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center bg-slate-950/40 rounded-xl border border-slate-800 text-xs text-slate-400 space-y-2">
                <AlertTriangle className="w-6 h-6 text-amber-400 mx-auto" />
                <p>No Schema.org JSON-LD structured data detected in HTML head or body.</p>
                <p className="text-[11px] text-slate-500">
                  Use the Schema & Graph tool in Spark AI to generate Organization, WebSite, and FAQ schemas.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Headings Hierarchy */}
        {activeTab === "headings" && (
          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800 space-y-1.5">
              <span className="text-xs font-bold text-indigo-400">Primary H1 Headings ({signals?.h1List?.length || 0})</span>
              {signals?.h1List?.length ? (
                signals.h1List.map((h, i) => (
                  <p key={i} className="text-xs text-white font-semibold bg-slate-900/60 p-2 rounded border border-slate-800">
                    &lt;h1&gt; {h}
                  </p>
                ))
              ) : (
                <p className="text-xs text-rose-400">Missing H1 Heading</p>
              )}
            </div>

            <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800 space-y-1.5">
              <span className="text-xs font-bold text-cyan-400">Extracted H2 Headings ({signals?.h2List?.length || 0})</span>
              <div className="space-y-1 max-h-48 overflow-y-auto text-xs">
                {signals?.h2List?.map((h, i) => (
                  <p key={i} className="text-slate-300 bg-slate-900/40 p-1.5 rounded font-mono text-[11px]">
                    &lt;h2&gt; {h}
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: AI Bots & Robots */}
        {activeTab === "bots" && (
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Robots.txt AI Bot Permissions</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {[
                { name: "GPTBot (OpenAI / ChatGPT Search)", allowed: signals?.aiBotsAllowed?.gptBot },
                { name: "ClaudeBot (Anthropic)", allowed: signals?.aiBotsAllowed?.claudeBot },
                { name: "PerplexityBot (Perplexity AI)", allowed: signals?.aiBotsAllowed?.perplexityBot },
                { name: "Google-Extended (Gemini & AI Overviews)", allowed: signals?.aiBotsAllowed?.googleExtended },
              ].map((bot, idx) => (
                <div key={idx} className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bot className="w-4 h-4 text-indigo-400" />
                    <span className="font-medium text-slate-200">{bot.name}</span>
                  </div>
                  <Badge variant={bot.allowed ? "success" : "danger"}>
                    {bot.allowed ? "Allowed" : "Blocked"}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 6: FAQ & Q&A */}
        {activeTab === "faq" && (
          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {signals?.faqItems && signals.faqItems.length > 0 ? (
              signals.faqItems.map((item, idx) => (
                <div key={idx} className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1.5 text-xs">
                  <p className="font-bold text-white flex items-center gap-2">
                    <span className="text-indigo-400">Q:</span> {item.question}
                  </p>
                  <p className="text-slate-300 leading-relaxed pl-4 border-l-2 border-indigo-500/40">
                    {item.answer}
                  </p>
                </div>
              ))
            ) : (
              <div className="p-8 text-center bg-slate-950/40 rounded-xl border border-slate-800 text-xs text-slate-400 space-y-2">
                <p>No structured FAQ items or Q&A blocks were extracted from page HTML or JSON-LD.</p>
                <p className="text-[11px] text-slate-500">
                  Adding clear Q&A sections increases direct answer citation rates in Perplexity and ChatGPT Search.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs">
          <Button variant="ghost" size="sm" onClick={handleCopyJson} icon={copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}>
            {copied ? "Audit JSON Copied" : "Copy Raw JSON Report"}
          </Button>
          <Button variant="outline" size="sm" onClick={onClose}>
            Close Inspector
          </Button>
        </div>
      </div>
    </Modal>
  );
}
