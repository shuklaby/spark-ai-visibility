import React, { useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { GeoRecord, GeoActionItem } from "../../types";
import { Copy, Check, Download, FileText, Code2, ShieldCheck, Layers } from "lucide-react";

interface GeoExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: GeoRecord | null;
  domain: string;
}

export function GeoExportModal({
  isOpen,
  onClose,
  record,
  domain,
}: GeoExportModalProps) {
  const [tab, setTab] = useState<"markdown" | "json" | "schema">("markdown");
  const [copied, setCopied] = useState(false);

  if (!record) return null;

  // 1. Markdown Action Plan
  let markdownText = `# Generative Engine Optimization (GEO) Action Plan\n`;
  markdownText += `**Domain:** ${domain}  \n`;
  markdownText += `**GEO Score:** ${record.geoScore}/100  \n`;
  markdownText += `**Generated:** ${new Date(record.createdAt).toLocaleDateString()}  \n\n`;
  markdownText += `## Executive Summary\n${record.executiveSummary}\n\n`;
  markdownText += `## Section Scores\n`;
  markdownText += `- **Entity Strength:** ${record.sectionScores.entityStrength}/100\n`;
  markdownText += `- **Content Authority:** ${record.sectionScores.contentAuthority}/100\n`;
  markdownText += `- **Citation Readiness:** ${record.sectionScores.citationReadiness}/100\n`;
  markdownText += `- **Brand Clarity:** ${record.sectionScores.brandClarity}/100\n`;
  markdownText += `- **Topical Coverage:** ${record.sectionScores.topicalCoverage}/100\n\n`;
  markdownText += `## Prioritized Action Items\n\n`;

  record.actionList.forEach((act, idx) => {
    markdownText += `### ${idx + 1}. ${act.title}\n`;
    markdownText += `- **Section:** ${act.section}\n`;
    markdownText += `- **Priority:** ${act.priority} | **Impact:** ${act.impact} | **Effort:** ${act.effort}\n`;
    markdownText += `- **Opportunity Classification:** ${act.opportunityType}\n`;
    markdownText += `- **Status:** ${act.status || "pending"}\n\n`;
    markdownText += `**Description:**  \n${act.description}\n\n`;
    markdownText += `**Implementation Steps:**  \n`;
    act.implementationSteps.forEach((step, sIdx) => {
      markdownText += `${sIdx + 1}. ${step}\n`;
    });
    if (act.suggestedCodeSnippet) {
      markdownText += `\n**Code / Markup Snippet:**  \n\`\`\`html\n${act.suggestedCodeSnippet}\n\`\`\`\n`;
    }
    markdownText += `\n---\n\n`;
  });

  markdownText += `\n*Compliance Note: ${record.complianceNotice || "Generative Engine Optimization recommendations are probabilistic technical frameworks designed to improve crawlability, entity resolution, and semantic citation readiness."}*\n`;

  // 2. Full JSON Report
  const jsonReport = JSON.stringify(record, null, 2);

  // 3. Combined Schema Bundle
  const schemaBundle = `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://${domain}/#organization",
      "name": "${domain}",
      "url": "https://${domain}",
      "logo": "https://${domain}/logo.png",
      "sameAs": [
        "https://www.linkedin.com/company/${domain.replace(/\.[^.]+$/, "")}",
        "https://twitter.com/${domain.replace(/\.[^.]+$/, "")}"
      ]
    },
    {
      "@type": "WebSite",
      "@id": "https://${domain}/#website",
      "url": "https://${domain}",
      "name": "${domain}",
      "publisher": {
        "@id": "https://${domain}/#organization"
      }
    },
    {
      "@type": "Service",
      "@id": "https://${domain}/#service",
      "name": "${domain} Core Services",
      "provider": {
        "@id": "https://${domain}/#organization"
      },
      "serviceType": "Generative Search Optimization & AI Visibility"
    }
  ]
}
</script>`;

  const getActiveContent = () => {
    switch (tab) {
      case "markdown":
        return markdownText;
      case "json":
        return jsonReport;
      case "schema":
        return schemaBundle;
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getActiveContent());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    let filename = `geo-action-plan-${domain}.md`;
    let mime = "text/markdown";

    if (tab === "json") {
      filename = `geo-report-${domain}.json`;
      mime = "application/json";
    } else if (tab === "schema") {
      filename = `geo-schema-graph-${domain}.html`;
      mime = "text/html";
    }

    const blob = new Blob([getActiveContent()], { type: mime });
    const fileUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = fileUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(fileUrl);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Export GEO Report & Action Plan"
      description={`Production-ready Generative Engine Optimization strategy for ${domain}`}
      maxWidth="xl"
    >
      <div className="space-y-4 pt-2">
        {/* Format Selector Tabs */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTab("markdown")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                tab === "markdown"
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <FileText className="w-3.5 h-3.5" /> Markdown Plan
            </button>
            <button
              onClick={() => setTab("json")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                tab === "json"
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <Code2 className="w-3.5 h-3.5" /> Full JSON Report
            </button>
            <button
              onClick={() => setTab("schema")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                tab === "schema"
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> Schema Graph
            </button>
          </div>

          <Badge variant="cyan" size="sm">
            {record.actionList.length} Action Items
          </Badge>
        </div>

        {/* Code / Text Preview */}
        <div className="relative">
          <pre className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-slate-300 font-mono text-xs overflow-x-auto max-h-[380px] leading-relaxed whitespace-pre-wrap select-all">
            {getActiveContent()}
          </pre>
        </div>

        {/* Compliance Footer Note */}
        <div className="flex items-start gap-2 p-3 bg-slate-900/80 rounded-lg border border-slate-800 text-slate-400 text-[11px]">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <p>
            Ethical GEO Compliance: Language adheres strictly to probability-based optimization standards. No guaranteed search rankings or citations are stated or implied.
          </p>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800">
          <span className="text-xs text-slate-500">
            {tab === "markdown" ? "Ready for Notion, Linear, Jira or GitHub" : tab === "schema" ? "Embed into your site's HTML <head>" : "Machine-readable JSON payload"}
          </span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleCopy}>
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 mr-1 text-emerald-400" /> Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 mr-1" /> Copy to Clipboard
                </>
              )}
            </Button>
            <Button variant="primary" size="sm" onClick={handleDownload}>
              <Download className="w-3.5 h-3.5 mr-1" /> Download File
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
