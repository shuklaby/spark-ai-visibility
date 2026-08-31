import React, { useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { AeoQuestion } from "../../types";
import { Copy, Check, Download, Code2, FileText, CheckCircle2 } from "lucide-react";

interface AeoFaqExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  domain: string;
  url: string;
  questions: AeoQuestion[];
}

export function AeoFaqExportModal({
  isOpen,
  onClose,
  domain,
  url,
  questions,
}: AeoFaqExportModalProps) {
  const [tab, setTab] = useState<"schema" | "markdown" | "html">("schema");
  const [copied, setCopied] = useState(false);

  const validQuestions = questions.filter((q) => q.question && q.suggestedAnswer);

  // 1. JSON-LD Schema
  const schemaObj = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": validQuestions.map((q) => ({
      "@type": "Question",
      "name": q.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": q.suggestedAnswer,
      },
    })),
  };
  const jsonLdString = JSON.stringify(schemaObj, null, 2);
  const schemaScriptTag = `<script type="application/ld+json">\n${jsonLdString}\n</script>`;

  // 2. Markdown FAQ
  let markdownText = `# Frequently Asked Questions — ${domain}\n\n`;
  validQuestions.forEach((q, idx) => {
    markdownText += `### ${q.question}\n\n`;
    markdownText += `${q.suggestedAnswer}\n\n`;
    markdownText += `*Category: ${q.category} | Recommended Placement: ${q.recommendedPage}*\n\n---\n\n`;
  });

  // 3. HTML Accordion / Semantic Q&A
  let htmlText = `<section class="aeo-faq-section" itemscope itemtype="https://schema.org/FAQPage">\n  <h2>Frequently Asked Questions</h2>\n\n`;
  validQuestions.forEach((q) => {
    htmlText += `  <div class="faq-item" itemscope itemprop="mainEntity" itemtype="https://schema.org/Question">\n`;
    htmlText += `    <h3 itemprop="name">${q.question}</h3>\n`;
    htmlText += `    <div itemscope itemprop="acceptedAnswer" itemtype="https://schema.org/Answer">\n`;
    htmlText += `      <p itemprop="text">${q.suggestedAnswer}</p>\n`;
    htmlText += `    </div>\n`;
    htmlText += `  </div>\n\n`;
  });
  htmlText += `</section>`;

  const activeContent = tab === "schema" ? schemaScriptTag : tab === "markdown" ? markdownText : htmlText;

  const handleCopy = () => {
    navigator.clipboard.writeText(activeContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const filename =
      tab === "schema" ? `${domain}-faq-schema.json` : tab === "markdown" ? `${domain}-faq.md` : `${domain}-faq.html`;
    const mime = tab === "schema" ? "application/json" : tab === "markdown" ? "text/markdown" : "text/html";
    const blob = new Blob([activeContent], { type: mime });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Generated FAQ & Schema.org Graph"
      description={`Production-ready FAQ module and JSON-LD structured data for ${domain} (${validQuestions.length} questions)`}
      maxWidth="xl"
    >
      <div className="space-y-4 pt-2">
        {/* Format Selector Tabs */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTab("schema")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                tab === "schema"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>JSON-LD FAQPage Schema</span>
            </button>

            <button
              onClick={() => setTab("markdown")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                tab === "markdown"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Markdown FAQ Document</span>
            </button>

            <button
              onClick={() => setTab("html")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                tab === "html"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Semantic Microdata HTML</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleDownload}
              icon={<Download className="w-3.5 h-3.5" />}
            >
              Download
            </Button>
            <Button
              variant="glow"
              size="sm"
              onClick={handleCopy}
              icon={copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            >
              {copied ? "Copied!" : "Copy Code"}
            </Button>
          </div>
        </div>

        {/* Code / Content Viewer */}
        <div className="relative">
          <pre className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono text-slate-200 overflow-x-auto max-h-[380px] leading-relaxed select-all">
            {activeContent}
          </pre>
        </div>

        {/* Integration Instructions */}
        <div className="p-3 bg-indigo-950/30 border border-indigo-500/20 rounded-lg flex items-start gap-2.5 text-xs text-indigo-200">
          <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-white">How to Deploy: </span>
            {tab === "schema"
              ? "Paste this JSON-LD script into your website's <head> or directly before the closing </body> tag. It enables instant Google Rich Snippet and Perplexity Answer Graph extraction."
              : tab === "markdown"
              ? "Paste this markdown into your CMS, knowledge base, Notion, or documentation site."
              : "Embed this HTML directly into your web page template for accessible semantic markup."}
          </div>
        </div>
      </div>
    </Modal>
  );
}
