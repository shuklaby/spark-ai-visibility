import React, { useState } from "react";
import {
  CompetitorSiteData,
} from "../../types";
import {
  Layers,
  Sparkles,
  Bot,
  Compass,
  FileText,
  HelpCircle,
  Code2,
  Building,
  Server,
  Link2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Award,
  BarChart3,
  Clock,
  EyeOff,
} from "lucide-react";
import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";

interface CompetitorMatrixDashboardProps {
  yourSite: CompetitorSiteData;
  competitors: CompetitorSiteData[];
}

type DimensionCategory =
  | "overview"
  | "aeo"
  | "geo"
  | "seo"
  | "content"
  | "faqs"
  | "schema"
  | "entity"
  | "technical"
  | "links";

export function CompetitorMatrixDashboard({
  yourSite,
  competitors,
}: CompetitorMatrixDashboardProps) {
  const [activeCategory, setActiveCategory] = useState<DimensionCategory>("overview");

  // All sites array: [Your Website, Competitor 1, Competitor 2, ...]
  const allSites = [
    { ...yourSite, isClient: true, label: "Your Website" },
    ...competitors.map((c, idx) => ({
      ...c,
      isClient: false,
      label: `Competitor ${idx + 1}`,
    })),
  ];

  // Helper for score color classes
  const getScoreColor = (score: number | null) => {
    if (score === null) return "text-slate-500";
    if (score >= 80) return "text-emerald-400";
    if (score >= 60) return "text-cyan-400";
    if (score >= 40) return "text-amber-400";
    return "text-rose-400";
  };

  const getScoreBg = (score: number | null) => {
    if (score === null) return "bg-slate-800/40 text-slate-500 border-slate-700";
    if (score >= 80) return "bg-emerald-950/40 text-emerald-300 border-emerald-800/60";
    if (score >= 60) return "bg-cyan-950/40 text-cyan-300 border-cyan-800/60";
    if (score >= 40) return "bg-amber-950/40 text-amber-300 border-amber-800/60";
    return "bg-rose-950/40 text-rose-300 border-rose-800/60";
  };

  const categories = [
    { id: "overview", label: "Executive Scores", icon: BarChart3 },
    { id: "aeo", label: "AEO Signals", icon: Bot },
    { id: "geo", label: "GEO Signals", icon: Compass },
    { id: "seo", label: "SEO & Meta", icon: Sparkles },
    { id: "content", label: "Content & Depth", icon: FileText },
    { id: "faqs", label: "FAQ Coverage", icon: HelpCircle },
    { id: "schema", label: "Schema & JSON-LD", icon: Code2 },
    { id: "entity", label: "Entity Footprint", icon: Building },
    { id: "technical", label: "Technical Factors", icon: Server },
    { id: "links", label: "Internal Linking", icon: Link2 },
  ];

  return (
    <Card className="p-5 sm:p-6 bg-slate-900/90 border-slate-800 shadow-2xl space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              Head-to-Head Comparison Matrix
            </h2>
            <Badge variant="cyan" size="sm">
              {allSites.length} Sites Inspected
            </Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time multi-dimensional benchmark against top target competitors.
          </p>
        </div>

        {/* Dimension Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full scrollbar-thin">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id as DimensionCategory)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-950/60"
                    : "bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-800 hover:bg-slate-800"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Comparison Grid */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[760px] grid grid-cols-1 divide-y divide-slate-800 border border-slate-800 rounded-xl overflow-hidden bg-slate-950/50">
          {/* Sites Header Columns */}
          <div className="grid grid-cols-12 bg-slate-900/90 text-xs font-bold text-slate-300 p-3 items-center">
            <div className="col-span-3 text-slate-400">Metric / Dimension</div>
            <div className="col-span-9 grid grid-cols-6 gap-2">
              {allSites.map((site, idx) => (
                <div
                  key={idx}
                  className={`p-2 rounded-lg text-center transition-all ${
                    site.isClient
                      ? "bg-indigo-950/60 border border-indigo-500/50 text-indigo-200"
                      : "bg-slate-950/80 border border-slate-800/80 text-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-center gap-1 mb-0.5">
                    {site.isClient ? (
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                    ) : (
                      <span className="text-[10px] text-slate-500">#{idx}</span>
                    )}
                    <span className="text-[11px] truncate font-extrabold">{site.label}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 truncate font-mono" title={site.domain}>
                    {site.domain}
                  </div>
                  {/* Accessibility Badge */}
                  {!site.isAccessible && (
                    <div className="mt-1">
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-950/80 text-rose-300 border border-rose-800/80">
                        <EyeOff className="w-2.5 h-2.5 mr-0.5" /> Blocked
                      </span>
                    </div>
                  )}
                </div>
              ))}
              {/* Fill remaining empty slots up to 6 columns if less than 5 competitors */}
              {Array.from({ length: 6 - allSites.length }).map((_, emptyIdx) => (
                <div
                  key={`empty-${emptyIdx}`}
                  className="p-2 rounded-lg text-center bg-slate-950/30 border border-dashed border-slate-850 text-slate-600 text-[10px] flex items-center justify-center"
                >
                  Slot Available
                </div>
              ))}
            </div>
          </div>

          {/* Dimension 1: Executive Scores */}
          {activeCategory === "overview" && (
            <div className="divide-y divide-slate-850/60 text-xs">
              <RowScore title="AEO Visibility Score" sub="AI Overviews & Perplexity Readiness" allSites={allSites} scoreKey="aeoScore" />
              <RowScore title="GEO Authority Score" sub="Generative Engine Knowledge Graph" allSites={allSites} scoreKey="geoScore" />
              <RowScore title="SEO Technical Score" sub="On-page structure & crawlability" allSites={allSites} scoreKey="seoScore" />
              <RowScore title="Content Depth Score" sub="Topical breadth & word volume" allSites={allSites} scoreKey="contentScore" />
              <RowCustom
                title="Crawl Status"
                sub="Live HTML extraction status"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Accessible
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-rose-400 font-semibold text-[10px]" title={s.errorMessage}>
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0" /> Blocked / Down
                    </span>
                  )
                }
              />
            </div>
          )}

          {/* Dimension 2: AEO Signals */}
          {activeCategory === "aeo" && (
            <div className="divide-y divide-slate-850/60 text-xs">
              <RowScore title="AEO Score" sub="0 - 100 overall direct-answer readiness" allSites={allSites} scoreKey="aeoScore" />
              <RowCustom
                title="FAQ Coverage Count"
                sub="Number of direct question blocks"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    <span className="font-bold text-white text-[12px]">{s.faqCoverage.count} Questions</span>
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
              <RowCustom
                title="FAQ Schema (JSON-LD)"
                sub="Eligible for rich conversational snippets"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    s.faqCoverage.hasFaqSchema ? (
                      <span className="text-emerald-400 font-semibold flex items-center justify-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Present
                      </span>
                    ) : (
                      <span className="text-slate-500 flex items-center justify-center gap-1">
                        <XCircle className="w-3.5 h-3.5" /> Missing
                      </span>
                    )
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
              <RowCustom
                title="Heading Question Density"
                sub="Proportion of H2/H3 questions"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    <span className="font-medium text-slate-300">
                      {s.headings.h2.filter((h) => h.includes("?") || /^(what|how|why|can|is)\b/i.test(h)).length} Q-headings
                    </span>
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
            </div>
          )}

          {/* Dimension 3: GEO Signals */}
          {activeCategory === "geo" && (
            <div className="divide-y divide-slate-850/60 text-xs">
              <RowScore title="GEO Authority Score" sub="0 - 100 entity clarity & citation readiness" allSites={allSites} scoreKey="geoScore" />
              <RowCustom
                title="Organization Schema"
                sub="Root brand entity markup"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    s.schema.hasOrganization || s.schema.hasLocalBusiness ? (
                      <span className="text-emerald-400 font-semibold flex items-center justify-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Present
                      </span>
                    ) : (
                      <span className="text-slate-500 flex items-center justify-center gap-1">
                        <XCircle className="w-3.5 h-3.5" /> Missing
                      </span>
                    )
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
              <RowCustom
                title="Social Profile Footprint"
                sub="Verified brand links (X, LinkedIn, FB)"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    <span className="font-bold text-white text-[12px]">{s.entityInfo.socialLinksCount} Profiles</span>
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
              <RowCustom
                title="Contact Info & NAP"
                sub="Verified email, phone, or address"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    s.entityInfo.hasContactInfo ? (
                      <span className="text-emerald-400 font-semibold flex items-center justify-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Detected
                      </span>
                    ) : (
                      <span className="text-amber-400 flex items-center justify-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" /> None
                      </span>
                    )
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
            </div>
          )}

          {/* Dimension 4: SEO & Meta */}
          {activeCategory === "seo" && (
            <div className="divide-y divide-slate-850/60 text-xs">
              <RowScore title="SEO Score" sub="0 - 100 on-page technical score" allSites={allSites} scoreKey="seoScore" />
              <RowCustom
                title="Title Tag Length"
                sub="Optimal: 30 - 65 characters"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    <div className="text-center">
                      <span className="font-mono text-white text-[11px]">{s.meta.titleLength} chars</span>
                      <div className="text-[10px] text-slate-400 truncate max-w-[110px] mx-auto mt-0.5" title={s.meta.title}>
                        {s.meta.title || "(Missing)"}
                      </div>
                    </div>
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
              <RowCustom
                title="Meta Description Length"
                sub="Optimal: 120 - 165 characters"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    <div className="text-center">
                      <span className="font-mono text-white text-[11px]">{s.meta.descriptionLength} chars</span>
                      <div className="text-[10px] text-slate-400 truncate max-w-[110px] mx-auto mt-0.5" title={s.meta.description}>
                        {s.meta.description || "(Missing)"}
                      </div>
                    </div>
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
              <RowCustom
                title="Canonical URL Tag"
                sub="Prevents duplicate indexing"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    s.technicalFactors.hasCanonical ? (
                      <span className="text-emerald-400 font-semibold flex items-center justify-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Valid
                      </span>
                    ) : (
                      <span className="text-slate-500 flex items-center justify-center gap-1">
                        <XCircle className="w-3.5 h-3.5" /> None
                      </span>
                    )
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
            </div>
          )}

          {/* Dimension 5: Content & Depth */}
          {activeCategory === "content" && (
            <div className="divide-y divide-slate-850/60 text-xs">
              <RowScore title="Content Depth Score" sub="0 - 100 breadth and substance" allSites={allSites} scoreKey="contentScore" />
              <RowCustom
                title="Total Word Count"
                sub="Main body text volume"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    <span className="font-bold text-white text-[12px]">{s.contentDepth.wordCount.toLocaleString()} words</span>
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
              <RowCustom
                title="Heading Structure"
                sub="H1 / H2 / H3 breakdown"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    <div className="text-center text-[11px] font-mono text-slate-300">
                      <span className="text-indigo-400 font-bold">{s.contentDepth.h1Count} H1</span> •{" "}
                      <span className="text-cyan-400 font-bold">{s.contentDepth.h2Count} H2</span> •{" "}
                      <span className="text-slate-400 font-bold">{s.contentDepth.h3Count} H3</span>
                    </div>
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
              <RowCustom
                title="Image Alt Text Coverage"
                sub="Images with descriptive alt"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    <span className="font-medium text-slate-300 text-[11px]">
                      {s.contentDepth.imagesWithAlt} / {s.contentDepth.imageCount} with Alt
                    </span>
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
            </div>
          )}

          {/* Dimension 6: FAQ Coverage */}
          {activeCategory === "faqs" && (
            <div className="divide-y divide-slate-850/60 text-xs">
              <RowCustom
                title="FAQ Questions Count"
                sub="Direct conversational answers"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    <span className="font-extrabold text-white text-[13px]">{s.faqCoverage.count}</span>
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
              <RowCustom
                title="FAQ Schema Markup"
                sub="Embedded FAQPage JSON-LD"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    s.faqCoverage.hasFaqSchema ? (
                      <span className="text-emerald-400 font-semibold flex items-center justify-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Present
                      </span>
                    ) : (
                      <span className="text-slate-500 flex items-center justify-center gap-1">
                        <XCircle className="w-3.5 h-3.5" /> Absent
                      </span>
                    )
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
              <RowCustom
                title="Sample Question Extracted"
                sub="Primary topical question"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    <div className="text-[10px] text-slate-300 italic truncate max-w-[110px] mx-auto" title={s.faqCoverage.items[0]?.question}>
                      {s.faqCoverage.items[0]?.question || "(No questions detected)"}
                    </div>
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
            </div>
          )}

          {/* Dimension 7: Schema & JSON-LD */}
          {activeCategory === "schema" && (
            <div className="divide-y divide-slate-850/60 text-xs">
              <RowCustom
                title="Total Schemas Detected"
                sub="JSON-LD script blocks"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    <span className="font-extrabold text-white text-[13px]">{s.schema.count}</span>
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
              <RowCustom
                title="Detected Schema Types"
                sub="Structured entity definitions"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    <div className="text-[10px] text-cyan-300 font-mono truncate max-w-[110px] mx-auto" title={s.schema.types.join(", ")}>
                      {s.schema.types.length > 0 ? s.schema.types.join(", ") : "(None)"}
                    </div>
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
              <RowCustom
                title="Article / Blog Schema"
                sub="Editorial content schema"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    s.schema.hasArticle ? (
                      <span className="text-emerald-400 font-semibold flex items-center justify-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Present
                      </span>
                    ) : (
                      <span className="text-slate-500 flex items-center justify-center gap-1">
                        <XCircle className="w-3.5 h-3.5" /> No
                      </span>
                    )
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
            </div>
          )}

          {/* Dimension 8: Entity Information */}
          {activeCategory === "entity" && (
            <div className="divide-y divide-slate-850/60 text-xs">
              <RowCustom
                title="Brand Name Detected"
                sub="Identified entity name"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    <span className="font-bold text-white text-[11px] truncate max-w-[110px] block mx-auto">{s.entityInfo.brandName || s.name}</span>
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
              <RowCustom
                title="Social Link Profiles"
                sub="Cross-platform entity links"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    <span className="font-medium text-slate-200 text-[11px]">{s.entityInfo.socialLinksCount} Networks</span>
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
              <RowCustom
                title="Emails / Phones"
                sub="Direct contact discovery"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    <span className="font-medium text-slate-300 text-[10px]">
                      {s.entityInfo.emails.length} Emails • {s.entityInfo.phones.length} Phones
                    </span>
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
            </div>
          )}

          {/* Dimension 9: Technical Factors */}
          {activeCategory === "technical" && (
            <div className="divide-y divide-slate-850/60 text-xs">
              <RowCustom
                title="Response Time (TTFB)"
                sub="Server latency in milliseconds"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    <span
                      className={`font-mono font-bold text-[11px] ${
                        s.technicalFactors.responseTimeMs < 500
                          ? "text-emerald-400"
                          : s.technicalFactors.responseTimeMs < 1000
                          ? "text-amber-400"
                          : "text-rose-400"
                      }`}
                    >
                      {s.technicalFactors.responseTimeMs} ms
                    </span>
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
              <RowCustom
                title="HTTP Status Code"
                sub="Live crawl HTTP code"
                allSites={allSites}
                renderValue={(s) => (
                  <span
                    className={`font-mono font-bold text-[11px] ${
                      s.technicalFactors.statusCode === 200 ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    HTTP {s.technicalFactors.statusCode || "N/A"}
                  </span>
                )}
              />
              <RowCustom
                title="HTTPS Protocol"
                sub="SSL encrypted connection"
                allSites={allSites}
                renderValue={(s) =>
                  s.technicalFactors.isHttps ? (
                    <span className="text-emerald-400 font-semibold flex items-center justify-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Secure
                    </span>
                  ) : (
                    <span className="text-rose-400 font-semibold flex items-center justify-center gap-1">
                      <XCircle className="w-3.5 h-3.5" /> Insecure
                    </span>
                  )
                }
              />
            </div>
          )}

          {/* Dimension 10: Internal Linking */}
          {activeCategory === "links" && (
            <div className="divide-y divide-slate-850/60 text-xs">
              <RowCustom
                title="Internal Links Volume"
                sub="Links pointing within domain"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    <span className="font-extrabold text-white text-[12px]">{s.internalLinking.internalLinksCount} Internal</span>
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
              <RowCustom
                title="External Links Volume"
                sub="Outbound citation links"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    <span className="font-medium text-slate-300 text-[11px]">{s.internalLinking.externalLinksCount} Outbound</span>
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
              <RowCustom
                title="Navigation Element"
                sub="Structured HTML nav tag"
                allSites={allSites}
                renderValue={(s) =>
                  s.isAccessible ? (
                    s.internalLinking.hasNavStructure ? (
                      <span className="text-emerald-400 font-semibold flex items-center justify-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Structured
                      </span>
                    ) : (
                      <span className="text-slate-500 flex items-center justify-center gap-1">
                        <XCircle className="w-3.5 h-3.5" /> None
                      </span>
                    )
                  ) : (
                    <UnavailableBadge />
                  )
                }
              />
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

function RowScore({
  title,
  sub,
  allSites,
  scoreKey,
}: {
  title: string;
  sub: string;
  allSites: any[];
  scoreKey: "aeoScore" | "geoScore" | "seoScore" | "contentScore";
}) {
  // Find highest score among accessible sites
  const accessibleScores = allSites.filter((s) => s.isAccessible && s[scoreKey] !== null).map((s) => s[scoreKey]);
  const maxScore = accessibleScores.length ? Math.max(...accessibleScores) : -1;

  return (
    <div className="grid grid-cols-12 p-3 items-center hover:bg-slate-900/30 transition-colors">
      <div className="col-span-3">
        <div className="font-bold text-white text-xs">{title}</div>
        <div className="text-[10px] text-slate-400">{sub}</div>
      </div>
      <div className="col-span-9 grid grid-cols-6 gap-2">
        {allSites.map((site, idx) => {
          const score = site[scoreKey];
          const isLeader = site.isAccessible && score !== null && score === maxScore && maxScore > 0;

          return (
            <div key={idx} className="text-center">
              {site.isAccessible && score !== null ? (
                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-1">
                    <span
                      className={`text-sm font-extrabold ${
                        score >= 80
                          ? "text-emerald-400"
                          : score >= 60
                          ? "text-cyan-400"
                          : score >= 40
                          ? "text-amber-400"
                          : "text-rose-400"
                      }`}
                    >
                      {score}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">/100</span>
                  </div>
                  {isLeader && (
                    <span className="inline-flex items-center gap-0.5 px-1 py-0.2 rounded text-[9px] font-bold bg-amber-950/60 text-amber-300 border border-amber-800/40 mt-0.5">
                      <Award className="w-2.5 h-2.5" /> Lead
                    </span>
                  )}
                </div>
              ) : (
                <UnavailableBadge />
              )}
            </div>
          );
        })}
        {Array.from({ length: 6 - allSites.length }).map((_, emptyIdx) => (
          <div key={`empty-${emptyIdx}`} className="text-center text-slate-700 text-xs">
            -
          </div>
        ))}
      </div>
    </div>
  );
}

function RowCustom({
  title,
  sub,
  allSites,
  renderValue,
}: {
  title: string;
  sub: string;
  allSites: any[];
  renderValue: (site: any) => React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-12 p-3 items-center hover:bg-slate-900/30 transition-colors">
      <div className="col-span-3">
        <div className="font-bold text-white text-xs">{title}</div>
        <div className="text-[10px] text-slate-400">{sub}</div>
      </div>
      <div className="col-span-9 grid grid-cols-6 gap-2">
        {allSites.map((site, idx) => (
          <div key={idx} className="text-center">
            {renderValue(site)}
          </div>
        ))}
        {Array.from({ length: 6 - allSites.length }).map((_, emptyIdx) => (
          <div key={`empty-${emptyIdx}`} className="text-center text-slate-700 text-xs">
            -
          </div>
        ))}
      </div>
    </div>
  );
}

function UnavailableBadge() {
  return (
    <span
      className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono text-slate-500 bg-slate-900 border border-slate-800"
      title="Data unavailable: Website blocked automated crawl or timed out."
    >
      N/A
    </span>
  );
}
