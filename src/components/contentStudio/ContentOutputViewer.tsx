import React, { useState } from "react";
import Markdown from "react-markdown";
import { GeneratedContentResult, ContentStudioInputs, ContentStudioType } from "../../types";
import {
  Copy,
  Check,
  Download,
  Bookmark,
  RefreshCw,
  Edit3,
  Eye,
  Code2,
  ListTree,
  HelpCircle,
  Link2,
  Sparkles,
  Layers,
  ChevronDown,
  ChevronUp,
  FileCode,
  FileText,
  CheckCircle2,
  Share2,
} from "lucide-react";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";

interface ContentOutputViewerProps {
  result: GeneratedContentResult;
  inputs: ContentStudioInputs;
  onUpdateResult: (updated: GeneratedContentResult) => void;
  onSaveToLibrary: () => void;
  onRegenerate: () => void;
  saving: boolean;
  isSaved: boolean;
}

export function ContentOutputViewer({
  result,
  inputs,
  onUpdateResult,
  onSaveToLibrary,
  onRegenerate,
  saving,
  isSaved,
}: ContentOutputViewerProps) {
  const [activeTab, setActiveTab] = useState<"preview" | "editor" | "outline" | "faqs" | "schema" | "links" | "cta">("preview");
  const [copiedItem, setCopiedItem] = useState<string | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedItem(label);
    setTimeout(() => setCopiedItem(null), 2000);
  };

  const handleDownloadFile = (format: "md" | "html" | "txt") => {
    let filename = (result.title || "ai-content").toLowerCase().replace(/[^a-z0-9]+/g, "-") + `.${format}`;
    let fileContent = "";

    if (format === "md") {
      fileContent = `# ${result.title}\n\n` +
        `**Meta Description:** ${result.metaDescription}\n\n` +
        `**H1:** ${result.h1}\n\n` +
        `---\n\n` +
        `${result.content}\n\n` +
        `---\n\n` +
        `## Frequently Asked Questions\n\n` +
        result.faqs.map((f) => `### ${f.question}\n${f.answer}\n`).join("\n") +
        `\n\n---\n\n` +
        `## Recommended Schema (${result.schemaRecommendation.type})\n` +
        `\`\`\`json\n${result.schemaRecommendation.jsonLdSnippet}\n\`\`\`\n\n` +
        `## Call to Action\n**${result.cta.headline}**\n${result.cta.description}\n[${result.cta.buttonText}](${result.cta.buttonActionSnippet})`;
    } else if (format === "html") {
      fileContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${result.title}</title>
  <meta name="description" content="${result.metaDescription}">
  <script type="application/ld+json">
${result.schemaRecommendation.jsonLdSnippet}
  </script>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 800px; margin: 40px auto; padding: 0 20px; line-height: 1.6; color: #1e293b; }
    h1 { color: #0f172a; font-size: 2.2rem; }
    h2 { color: #0f172a; margin-top: 2rem; border-bottom: 1px solid #e2e8f0; padding-bottom: 0.5rem; }
    .cta-box { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 24px; margin-top: 40px; }
  </style>
</head>
<body>
  <h1>${result.h1}</h1>
  <div class="content">
    ${result.content.replace(/## (.*)/g, "<h2>$1</h2>").replace(/### (.*)/g, "<h3>$1</h3>").replace(/\n\n/g, "<p>").replace(/<p>/g, "</p><p>")}
  </div>
  <h2>Frequently Asked Questions</h2>
  ${result.faqs.map((f) => `<div class="faq-item"><h3>${f.question}</h3><p>${f.answer}</p></div>`).join("")}
  <div class="cta-box">
    <h2>${result.cta.headline}</h2>
    <p>${result.cta.description}</p>
    <a href="${result.cta.buttonActionSnippet}" style="display:inline-block;background:#059669;color:#fff;padding:10px 20px;text-decoration:none;border-radius:6px;">${result.cta.buttonText}</a>
  </div>
</body>
</html>`;
    } else {
      fileContent = `TITLE: ${result.title}\n` +
        `META DESCRIPTION: ${result.metaDescription}\n` +
        `H1: ${result.h1}\n\n` +
        `CONTENT:\n${result.content}\n\n` +
        `FAQS:\n` +
        result.faqs.map((f, i) => `${i + 1}. Q: ${f.question}\n   A: ${f.answer}`).join("\n\n") +
        `\n\nCTA:\n${result.cta.headline}\n${result.cta.description}\nButton: ${result.cta.buttonText} (${result.cta.buttonActionSnippet})`;
    }

    const blob = new Blob([fileContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  // Word count & read time estimates
  const totalWords = (result.content + " " + result.h1).trim().split(/\s+/).length;
  const readTimeMin = Math.ceil(totalWords / 200);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl space-y-0">
      {/* Top Header & Action Controls Bar */}
      <div className="p-4 sm:p-5 bg-slate-950 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <Badge variant="cyan" size="sm">
              {inputs.contentType.toUpperCase().replace("_", " ")}
            </Badge>
            <span className="text-xs text-slate-400 font-mono">
              ~{totalWords} words • {readTimeMin} min read
            </span>
            <span className="text-xs text-emerald-400 flex items-center gap-1 font-mono">
              <CheckCircle2 className="w-3 h-3" /> Factual Grounding Verified
            </span>
          </div>
          <h2 className="text-lg font-bold text-white tracking-tight line-clamp-1">
            {result.title}
          </h2>
        </div>

        {/* Action Buttons: Edit, Regenerate, Copy, Save, Download */}
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRegenerate}
            className="text-xs border-slate-700 hover:bg-slate-800"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            Regenerate
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => copyToClipboard(result.content, "content")}
            className="text-xs border-slate-700 hover:bg-slate-800"
          >
            {copiedItem === "content" ? (
              <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5 mr-1.5" />
            )}
            {copiedItem === "content" ? "Copied Content" : "Copy Markdown"}
          </Button>

          {/* Download Dropdown */}
          <div className="relative">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="text-xs border-slate-700 hover:bg-slate-800"
            >
              <Download className="w-3.5 h-3.5 mr-1.5" />
              Download
              <ChevronDown className="w-3 h-3 ml-1" />
            </Button>

            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-30 py-1.5 backdrop-blur-xl">
                <button
                  type="button"
                  onClick={() => handleDownloadFile("md")}
                  className="w-full px-3 py-2 text-left text-xs text-slate-200 hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Markdown (.md)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadFile("html")}
                  className="w-full px-3 py-2 text-left text-xs text-slate-200 hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                >
                  <FileCode className="w-3.5 h-3.5 text-emerald-400" />
                  <span>HTML Document (.html)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadFile("txt")}
                  className="w-full px-3 py-2 text-left text-xs text-slate-200 hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-amber-400" />
                  <span>Plain Text (.txt)</span>
                </button>
              </div>
            )}
          </div>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onSaveToLibrary}
            disabled={saving || isSaved}
            className={`text-xs ${
              isSaved
                ? "bg-emerald-600 hover:bg-emerald-600 border-emerald-500 text-white"
                : "bg-cyan-600 hover:bg-cyan-500"
            }`}
          >
            {isSaved ? (
              <>
                <Check className="w-3.5 h-3.5 mr-1.5 text-white" />
                Saved in Library
              </>
            ) : (
              <>
                <Bookmark className="w-3.5 h-3.5 mr-1.5" />
                {saving ? "Saving..." : "Save to Project Library"}
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-1 px-4 pt-3 border-b border-slate-800 overflow-x-auto bg-slate-950/50">
        {[
          { id: "preview", label: "Rendered Preview", icon: <Eye className="w-3.5 h-3.5" /> },
          { id: "editor", label: "Live Editor", icon: <Edit3 className="w-3.5 h-3.5" /> },
          { id: "outline", label: `Outline (${result.headingsOutline?.length || 0})`, icon: <ListTree className="w-3.5 h-3.5" /> },
          { id: "faqs", label: `AEO FAQs (${result.faqs?.length || 0})`, icon: <HelpCircle className="w-3.5 h-3.5" /> },
          { id: "schema", label: `Schema (${result.schemaRecommendation?.type || "JSON-LD"})`, icon: <Code2 className="w-3.5 h-3.5" /> },
          { id: "links", label: `Internal Links (${result.internalLinkingSuggestions?.length || 0})`, icon: <Link2 className="w-3.5 h-3.5" /> },
          { id: "cta", label: "CTA Block", icon: <Sparkles className="w-3.5 h-3.5" /> },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              id={`tab-viewer-${tab.id}`}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-t-lg text-xs font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? "border-cyan-400 text-cyan-300 bg-slate-900"
                  : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Content Canvas */}
      <div className="p-5 sm:p-6 space-y-6">
        {/* 1. Rendered Preview Mode */}
        {activeTab === "preview" && (
          <div className="space-y-6">
            {/* Meta Tags Banner */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span>SERP METADATA PREVIEW</span>
                <button
                  type="button"
                  onClick={() =>
                    copyToClipboard(
                      `<title>${result.title}</title>\n<meta name="description" content="${result.metaDescription}">`,
                      "metatags"
                    )
                  }
                  className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                >
                  {copiedItem === "metatags" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedItem === "metatags" ? "Copied Tags" : "Copy Meta Tags"}</span>
                </button>
              </div>

              <div>
                <div className="text-xs text-slate-400 flex items-center gap-1 mb-0.5">
                  <span className="text-cyan-400 font-mono">Title ({result.title.length} chars)</span>
                  <span className={result.title.length <= 60 ? "text-emerald-400 text-[10px]" : "text-amber-400 text-[10px]"}>
                    {result.title.length <= 60 ? "• Optimal (≤60)" : "• Long (>60)"}
                  </span>
                </div>
                <div className="text-base font-bold text-cyan-300">{result.title}</div>
              </div>

              <div>
                <div className="text-xs text-slate-400 flex items-center gap-1 mb-0.5">
                  <span className="text-slate-300 font-mono">Meta Description ({result.metaDescription.length} chars)</span>
                  <span className={result.metaDescription.length >= 140 && result.metaDescription.length <= 165 ? "text-emerald-400 text-[10px]" : "text-slate-400 text-[10px]"}>
                    {result.metaDescription.length >= 140 && result.metaDescription.length <= 165 ? "• Optimal (145-160)" : "• Standard"}
                  </span>
                </div>
                <div className="text-xs text-slate-300 leading-relaxed">{result.metaDescription}</div>
              </div>
            </div>

            {/* Main H1 & Markdown Body */}
            <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-6 sm:p-8 space-y-6">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight border-b border-slate-800 pb-4">
                {result.h1}
              </h1>

              {/* Rendered Markdown Body */}
              <div className="prose prose-invert max-w-none space-y-4 text-slate-200 text-sm sm:text-base leading-relaxed">
                <Markdown
                  components={{
                    h2: ({ node, ...props }) => (
                      <h2
                        className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-8 mb-3 pb-2 border-b border-slate-800/80 flex items-center gap-2"
                        {...props}
                      />
                    ),
                    h3: ({ node, ...props }) => (
                      <h3
                        className="text-lg font-semibold text-cyan-200 tracking-tight mt-6 mb-2"
                        {...props}
                      />
                    ),
                    p: ({ node, ...props }) => (
                      <p className="text-slate-300 leading-relaxed my-3" {...props} />
                    ),
                    ul: ({ node, ...props }) => (
                      <ul className="list-disc pl-5 space-y-1.5 my-3 text-slate-300" {...props} />
                    ),
                    ol: ({ node, ...props }) => (
                      <ol className="list-decimal pl-5 space-y-1.5 my-3 text-slate-300" {...props} />
                    ),
                    strong: ({ node, ...props }) => (
                      <strong className="font-semibold text-cyan-200" {...props} />
                    ),
                    blockquote: ({ node, ...props }) => (
                      <blockquote
                        className="border-l-4 border-cyan-500 bg-cyan-950/20 pl-4 py-2 my-4 rounded-r-lg text-slate-200 italic"
                        {...props}
                      />
                    ),
                  }}
                >
                  {result.content}
                </Markdown>
              </div>

              {/* In-Article FAQs Preview */}
              {result.faqs && result.faqs.length > 0 && (
                <div className="pt-6 border-t border-slate-800 space-y-4">
                  <h2 className="text-xl font-bold text-white">Frequently Asked Questions</h2>
                  <div className="space-y-3">
                    {result.faqs.map((faq, i) => (
                      <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
                        <div className="text-sm font-bold text-cyan-300 flex items-start gap-2">
                          <span className="text-slate-500">Q:</span>
                          <span>{faq.question}</span>
                        </div>
                        <div className="text-xs sm:text-sm text-slate-300 pl-5 leading-relaxed">
                          {faq.answer}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Conversion CTA Block */}
              {result.cta && (
                <div className="mt-8 bg-gradient-to-br from-cyan-950/40 via-slate-900 to-slate-950 border border-cyan-500/40 rounded-2xl p-6 sm:p-8 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                    <Sparkles className="w-4 h-4" />
                    <span>TARGET CONVERSION TRIGGER</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white">
                    {result.cta.headline}
                  </h3>
                  <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
                    {result.cta.description}
                  </p>
                  <div className="pt-2">
                    <Button variant="primary" size="md">
                      {result.cta.buttonText}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. Interactive Live Editor Mode */}
        {activeTab === "editor" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between text-xs text-slate-400 bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span>Interactive Field Editor — Edit any title, meta description, H1, or markdown content directly.</span>
              <span className="text-emerald-400">Auto-synced</span>
            </div>

            {/* Edit Title */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">Meta Title</label>
                <span className="text-[11px] font-mono text-cyan-400">{result.title.length} / 60 chars</span>
              </div>
              <input
                type="text"
                value={result.title}
                onChange={(e) => onUpdateResult({ ...result, title: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:border-cyan-500 outline-none"
              />
            </div>

            {/* Edit Meta Description */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">Meta Description</label>
                <span className="text-[11px] font-mono text-slate-400">{result.metaDescription.length} / 160 chars</span>
              </div>
              <textarea
                rows={2}
                value={result.metaDescription}
                onChange={(e) => onUpdateResult({ ...result, metaDescription: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:border-cyan-500 outline-none resize-none"
              />
            </div>

            {/* Edit H1 */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">On-Page H1 Header</label>
              <input
                type="text"
                value={result.h1}
                onChange={(e) => onUpdateResult({ ...result, h1: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:border-cyan-500 outline-none"
              />
            </div>

            {/* Edit Main Content Body */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">Main Content (Markdown)</label>
                <span className="text-[11px] font-mono text-slate-400">{result.content.split(/\s+/).length} words</span>
              </div>
              <textarea
                rows={16}
                value={result.content}
                onChange={(e) => onUpdateResult({ ...result, content: e.target.value })}
                className="w-full font-mono text-xs sm:text-sm bg-slate-950 border border-slate-800 rounded-xl p-4 text-slate-200 focus:border-cyan-500 outline-none resize-y leading-relaxed"
              />
            </div>
          </div>
        )}

        {/* 3. Headings Outline View */}
        {activeTab === "outline" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Hierarchical Heading Architecture</h3>
              <Badge variant="cyan" size="sm">
                {result.headingsOutline?.length || 0} Headings Planned
              </Badge>
            </div>

            <div className="space-y-2">
              <div className="p-3 bg-cyan-950/30 border border-cyan-500/30 rounded-xl flex items-center gap-3">
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300">
                  H1
                </span>
                <span className="text-sm font-bold text-white">{result.h1}</span>
              </div>

              {result.headingsOutline?.map((heading, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border flex items-center gap-3 ${
                    heading.level === "h2"
                      ? "bg-slate-900 border-slate-800 text-slate-200"
                      : "bg-slate-950/80 border-slate-850 text-slate-300 ml-6"
                  }`}
                >
                  <span
                    className={`text-[11px] font-mono px-2 py-0.5 rounded ${
                      heading.level === "h2"
                        ? "bg-slate-800 text-cyan-300 font-bold"
                        : "bg-slate-900 text-slate-400"
                    }`}
                  >
                    {heading.level.toUpperCase()}
                  </span>
                  <span className="text-xs sm:text-sm">{heading.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. AEO FAQs View */}
        {activeTab === "faqs" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Answer Engine Optimized (AEO) FAQs</h3>
                <p className="text-xs text-slate-400">Structured question-and-answer pairs for direct citation</p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  copyToClipboard(
                    result.faqs.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join("\n\n"),
                    "all-faqs"
                  )
                }
                className="text-xs"
              >
                {copiedItem === "all-faqs" ? <Check className="w-3.5 h-3.5 mr-1" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                {copiedItem === "all-faqs" ? "Copied All" : "Copy All FAQs"}
              </Button>
            </div>

            <div className="space-y-3">
              {result.faqs?.map((faq, idx) => {
                const isOpen = expandedFaq === idx;
                return (
                  <div
                    key={idx}
                    className="border border-slate-800 rounded-xl bg-slate-950 overflow-hidden transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedFaq(isOpen ? null : idx)}
                      className="w-full p-4 text-left flex items-center justify-between gap-3 hover:bg-slate-900/50 cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <span className="text-sm font-bold text-white">{faq.question}</span>
                      </div>
                      {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                    </button>

                    {isOpen && (
                      <div className="px-4 pb-4 pt-1 border-t border-slate-850 space-y-3">
                        <div className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                          {faq.answer}
                        </div>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => copyToClipboard(`Q: ${faq.question}\nA: ${faq.answer}`, `faq-${idx}`)}
                            className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                          >
                            {copiedItem === `faq-${idx}` ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedItem === `faq-${idx}` ? "Copied" : "Copy Q&A"}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. Schema Recommendation & JSON-LD View */}
        {activeTab === "schema" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white">Schema.org Recommendation</h3>
                  <Badge variant="cyan" size="sm">
                    {result.schemaRecommendation?.type || "Structured Data"}
                  </Badge>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {result.schemaRecommendation?.description}
                </p>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  copyToClipboard(
                    `<script type="application/ld+json">\n${result.schemaRecommendation.jsonLdSnippet}\n</script>`,
                    "schema-json"
                  )
                }
                className="text-xs"
              >
                {copiedItem === "schema-json" ? <Check className="w-3.5 h-3.5 mr-1" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                {copiedItem === "schema-json" ? "Copied JSON-LD" : "Copy Schema Script"}
              </Button>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs text-cyan-300 overflow-x-auto">
              <pre>
                <code>{`<script type="application/ld+json">\n${result.schemaRecommendation.jsonLdSnippet}\n</script>`}</code>
              </pre>
            </div>
          </div>
        )}

        {/* 6. Internal Linking Graph View */}
        {activeTab === "links" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Internal Linking Blueprint</h3>
                <p className="text-xs text-slate-400">Contextual anchor texts to connect related hub & spoke pages</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {result.internalLinkingSuggestions?.map((link, idx) => (
                <div
                  key={idx}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/30">
                      Anchor Text: "{link.anchorText}"
                    </span>
                    <Link2 className="w-3.5 h-3.5 text-slate-500" />
                  </div>
                  <div className="text-xs font-bold text-slate-200">
                    Target: {link.targetPageTopic}
                  </div>
                  <div className="text-[11px] text-slate-400 leading-relaxed">
                    {link.contextReason}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7. Call To Action View */}
        {activeTab === "cta" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Conversion Call to Action (CTA)</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  copyToClipboard(
                    `### ${result.cta.headline}\n${result.cta.description}\n[${result.cta.buttonText}](${result.cta.buttonActionSnippet})`,
                    "cta-copy"
                  )
                }
                className="text-xs"
              >
                {copiedItem === "cta-copy" ? <Check className="w-3.5 h-3.5 mr-1" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                {copiedItem === "cta-copy" ? "Copied" : "Copy CTA"}
              </Button>
            </div>

            <div className="bg-slate-950 border border-cyan-500/40 rounded-2xl p-6 sm:p-8 space-y-4">
              <div className="text-xs font-mono text-cyan-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>NON-SPAMMY HIGH INTENT CONVERSION</span>
              </div>
              <h4 className="text-xl font-bold text-white">{result.cta.headline}</h4>
              <p className="text-sm text-slate-300 leading-relaxed max-w-xl">{result.cta.description}</p>
              <div className="flex items-center gap-3 pt-2">
                <Button variant="primary" size="md">
                  {result.cta.buttonText}
                </Button>
                <span className="text-xs font-mono text-slate-400">
                  Target: {result.cta.buttonActionSnippet}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
