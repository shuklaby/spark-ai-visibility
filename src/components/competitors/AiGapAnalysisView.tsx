import React, { useState } from "react";
import {
  AiCompetitiveGapAnalysis,
  CompetitorSiteData,
} from "../../types";
import {
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  TrendingUp,
  Bot,
  Compass,
  Server,
  FileQuestion,
  Layers,
  ArrowRight,
  CheckCircle2,
  Copy,
  Download,
  Share2,
  ChevronRight,
  ExternalLink,
  Target,
  Zap,
} from "lucide-react";
import { Card, CardHeader } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";

interface AiGapAnalysisViewProps {
  gapAnalysis: AiCompetitiveGapAnalysis;
  yourSite: CompetitorSiteData;
  competitors: CompetitorSiteData[];
}

export function AiGapAnalysisView({
  gapAnalysis,
  yourSite,
  competitors,
}: AiGapAnalysisViewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopySummary = () => {
    const text = `Spark AI Competitive Gap Analysis for ${yourSite.domain}
Executive Summary:
${gapAnalysis.executiveSummary}

Key Strengths:
${gapAnalysis.strengths.map((s) => `- ${s.title}: ${s.description}`).join("\n")}

Weaknesses & Vulnerabilities:
${gapAnalysis.weaknesses.map((w) => `- ${w.title}: ${w.description}`).join("\n")}

Content Gaps:
${gapAnalysis.contentGaps.map((c) => `- ${c.topic} (Leader: ${c.competitorLeader}): ${c.recommendation}`).join("\n")}

AEO Opportunities:
${gapAnalysis.aeoOpportunities.map((a) => `- ${a.opportunity}: ${a.directBenefit} (${a.actionSteps})`).join("\n")}

GEO Opportunities:
${gapAnalysis.geoOpportunities.map((g) => `- ${g.opportunity}: ${g.localOrCitationAction}`).join("\n")}

Technical Opportunities:
${gapAnalysis.technicalOpportunities.map((t) => `- ${t.issue}: ${t.fix} [Urgency: ${t.urgency}]`).join("\n")}
`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleExportMarkdown = () => {
    const md = `# AI Competitive Gap Analysis: ${yourSite.domain}
*Analyzed against ${competitors.length} competitors on ${new Date().toLocaleDateString()}*

## Executive Summary
${gapAnalysis.executiveSummary}

---

## 1. Key Competitive Strengths
${gapAnalysis.strengths.map((s) => `### ${s.title} (${s.impact} Impact)\n${s.description}\n${s.comparedTo ? `*Compared to:* ${s.comparedTo}\n` : ""}`).join("\n")}

---

## 2. Weaknesses & Vulnerabilities
${gapAnalysis.weaknesses.map((w) => `### ${w.title} [Priority: ${w.priority}]\n${w.description}\n${w.competitorAdvantage ? `*Competitor Advantage:* ${w.competitorAdvantage}\n` : ""}`).join("\n")}

---

## 3. Topical Content Gaps
${gapAnalysis.contentGaps.map((c) => `### ${c.topic}\n- **Competitor Leader:** ${c.competitorLeader}\n- **Strategic Action:** ${c.recommendation}\n- **Estimated Impact:** ${c.estimatedImpact}`).join("\n\n")}

---

## 4. AEO (Answer Engine) Opportunities
${gapAnalysis.aeoOpportunities.map((a) => `### ${a.opportunity}\n- **Direct Benefit:** ${a.directBenefit}\n- **Action Steps:** ${a.actionSteps}`).join("\n\n")}

---

## 5. GEO (Generative Engine) Opportunities
${gapAnalysis.geoOpportunities.map((g) => `### ${g.opportunity}\n- **Entity / Citation Action:** ${g.localOrCitationAction}\n- **Knowledge Graph Recommendation:** ${g.entityRecommendation}`).join("\n\n")}

---

## 6. Technical & Infrastructure Opportunities
${gapAnalysis.technicalOpportunities.map((t) => `### ${t.issue} [${t.urgency} Urgency]\n- **Technical Fix:** ${t.fix}\n- **Advantage Gained:** ${t.advantageGained}`).join("\n\n")}
`;

    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `competitive_gap_analysis_${yourSite.domain}_${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header bar with copy and export */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-indigo-950/40 border border-indigo-500/30 p-4 rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-extrabold text-white tracking-tight">
                AI Competitive Gap Analysis
              </h3>
              <Badge variant="primary" size="sm">
                Gemini 3.7 Flash
              </Badge>
            </div>
            <p className="text-xs text-slate-300">
              Prescriptive strategic opportunities synthesized from real crawled comparison signals.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopySummary}
            className="text-xs border-slate-700 hover:bg-slate-800"
          >
            {copied ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 mr-1.5" />
                Copy Brief
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handleExportMarkdown}
            className="text-xs"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Export Gap Report (.md)
          </Button>
        </div>
      </div>

      {/* Executive Summary Card */}
      <Card className="p-5 sm:p-6 bg-slate-900/90 border-slate-800 shadow-xl space-y-3">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-cyan-400" />
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">
            Strategic Executive Summary
          </h4>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed font-normal whitespace-pre-line">
          {gapAnalysis.executiveSummary}
        </p>
      </Card>

      {/* 2-Column: Strengths vs Weaknesses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Strengths */}
        <Card className="p-5 sm:p-6 bg-slate-900/90 border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-950/80 border border-emerald-800/80 flex items-center justify-center text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Your Key Strengths</h4>
                <p className="text-[11px] text-slate-400">Where your website holds a competitive edge</p>
              </div>
            </div>
            <Badge variant="success" size="sm">
              {gapAnalysis.strengths.length} Advantages
            </Badge>
          </div>

          <div className="space-y-3">
            {gapAnalysis.strengths.map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-slate-950/60 border border-emerald-900/30 space-y-1.5 hover:border-emerald-700/50 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    {item.title}
                  </span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800/60">
                    {item.impact} Impact
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{item.description}</p>
                {item.comparedTo && (
                  <div className="text-[11px] text-slate-400 italic pt-1 border-t border-slate-900">
                    vs. {item.comparedTo}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Weaknesses */}
        <Card className="p-5 sm:p-6 bg-slate-900/90 border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-rose-950/80 border border-rose-800/80 flex items-center justify-center text-rose-400">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Weaknesses & Vulnerabilities</h4>
                <p className="text-[11px] text-slate-400">Areas where competitors currently lead</p>
              </div>
            </div>
            <Badge variant="danger" size="sm">
              {gapAnalysis.weaknesses.length} Action Items
            </Badge>
          </div>

          <div className="space-y-3">
            {gapAnalysis.weaknesses.map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-slate-950/60 border border-rose-900/30 space-y-1.5 hover:border-rose-700/50 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    {item.title}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                      item.priority === "High"
                        ? "bg-rose-950 text-rose-400 border border-rose-800"
                        : "bg-amber-950 text-amber-400 border border-amber-800"
                    }`}
                  >
                    {item.priority} Priority
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{item.description}</p>
                {item.competitorAdvantage && (
                  <div className="text-[11px] text-slate-400 italic pt-1 border-t border-slate-900">
                    Advantage: {item.competitorAdvantage}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Content Gaps Section */}
      <Card className="p-5 sm:p-6 bg-slate-900/90 border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-950/80 border border-amber-800/80 flex items-center justify-center text-amber-400">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Topical Content Gaps</h4>
              <p className="text-[11px] text-slate-400">Sub-themes and question clusters covered by competitors</p>
            </div>
          </div>
          <Badge variant="purple" size="sm">
            {gapAnalysis.contentGaps.length} Content Opportunities
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {gapAnalysis.contentGaps.map((gap, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2.5 flex flex-col justify-between hover:border-amber-700/40 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                  <span>Leader: <strong className="text-slate-300">{gap.competitorLeader}</strong></span>
                </div>
                <h5 className="text-xs font-bold text-white tracking-tight">{gap.topic}</h5>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{gap.recommendation}</p>
              </div>

              <div className="pt-2 border-t border-slate-850 flex items-center justify-between text-[11px]">
                <span className="text-emerald-400 font-semibold">{gap.estimatedImpact}</span>
                <span className="text-slate-500 flex items-center gap-0.5">
                  Action <ChevronRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* 3 Pillars: AEO, GEO, and Technical Opportunities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AEO Opportunities */}
        <Card className="p-5 bg-slate-900/90 border-slate-800 space-y-3.5">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <div className="w-7 h-7 rounded-lg bg-cyan-950/80 border border-cyan-800/80 flex items-center justify-center text-cyan-400">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">AEO Opportunities</h4>
              <p className="text-[10px] text-slate-400">Winning AI Overviews & ChatGPT answers</p>
            </div>
          </div>

          <div className="space-y-3">
            {gapAnalysis.aeoOpportunities.map((item, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-slate-950/60 border border-cyan-900/30 space-y-1">
                <div className="text-xs font-bold text-cyan-300">{item.opportunity}</div>
                <p className="text-xs text-slate-300">{item.directBenefit}</p>
                <div className="text-[11px] text-slate-400 font-mono pt-1">
                  👉 {item.actionSteps}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* GEO Opportunities */}
        <Card className="p-5 bg-slate-900/90 border-slate-800 space-y-3.5">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <div className="w-7 h-7 rounded-lg bg-purple-950/80 border border-purple-800/80 flex items-center justify-center text-purple-400">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">GEO Opportunities</h4>
              <p className="text-[10px] text-slate-400">Entity grounding & Knowledge Graph</p>
            </div>
          </div>

          <div className="space-y-3">
            {gapAnalysis.geoOpportunities.map((item, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-slate-950/60 border border-purple-900/30 space-y-1">
                <div className="text-xs font-bold text-purple-300">{item.opportunity}</div>
                <p className="text-xs text-slate-300">{item.localOrCitationAction}</p>
                <div className="text-[11px] text-slate-400 font-mono pt-1">
                  🌐 {item.entityRecommendation}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Technical Opportunities */}
        <Card className="p-5 bg-slate-900/90 border-slate-800 space-y-3.5">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <div className="w-7 h-7 rounded-lg bg-indigo-950/80 border border-indigo-800/80 flex items-center justify-center text-indigo-400">
              <Server className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Technical Fixes</h4>
              <p className="text-[10px] text-slate-400">Speed, schema & indexability</p>
            </div>
          </div>

          <div className="space-y-3">
            {gapAnalysis.technicalOpportunities.map((item, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-slate-950/60 border border-indigo-900/30 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-300">{item.issue}</span>
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-indigo-950 text-indigo-300 border border-indigo-800">
                    {item.urgency}
                  </span>
                </div>
                <p className="text-xs text-slate-300">{item.fix}</p>
                <div className="text-[11px] text-emerald-400 font-medium pt-1">
                  ⚡ {item.advantageGained}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
