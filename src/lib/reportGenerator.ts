import { 
  Website, 
  AuditResult, 
  AeoRecord, 
  GeoRecord, 
  SchemaAuditResult, 
  CompetitorAnalysisReport, 
  AiMonitoringObservation, 
  AiMonitoringQuery, 
  SavedContentDocument, 
  SavedSchemaItem, 
  AiVisibilityReport, 
  ReportCriticalIssue, 
  ReportOpportunity, 
  ReportCompetitorAnalysis, 
  ReportCompletedAction, 
  ReportNextStep 
} from "../types";

export function formatMonthLabel(monthStr: string): string {
  // monthStr: "2026-08"
  try {
    const [y, m] = monthStr.split("-");
    const date = new Date(parseInt(y), parseInt(m) - 1, 1);
    return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  } catch {
    return monthStr;
  }
}

export function generateReportId(websiteId: string, monthStr: string): string {
  const cleanSiteId = websiteId.replace(/[^a-zA-Z0-9_-]/g, "_");
  const cleanMonth = monthStr.replace(/[^0-9]/g, "");
  return `rep_${cleanSiteId}_${cleanMonth}_${Date.now().toString(36)}`;
}

export interface ReportGenerationParams {
  website: Website;
  userId: string;
  month: string; // e.g. "2026-08"
  audits: AuditResult[];
  aeoRecords?: AeoRecord[];
  geoRecords?: GeoRecord[];
  schemaAudits?: SchemaAuditResult[];
  competitorAudits?: CompetitorAnalysisReport[];
  monitoringObservations?: AiMonitoringObservation[];
  monitoringQueries?: AiMonitoringQuery[];
  savedContent?: SavedContentDocument[];
  savedSchemas?: SavedSchemaItem[];
  previousReport?: AiVisibilityReport | null;
}

export function compileAiVisibilityReport(params: ReportGenerationParams): AiVisibilityReport {
  const {
    website,
    userId,
    month,
    audits = [],
    aeoRecords = [],
    geoRecords = [],
    schemaAudits = [],
    competitorAudits = [],
    monitoringObservations = [],
    monitoringQueries = [],
    savedContent = [],
    savedSchemas = [],
    previousReport,
  } = params;

  const [yearStr, monthNumStr] = month.split("-");
  const year = parseInt(yearStr) || new Date().getFullYear();
  const monthIndex = parseInt(monthNumStr) || new Date().getMonth() + 1;
  const monthLabel = formatMonthLabel(month);

  // 1. Determine relevant audits for the selected month or property
  // First, check if any audit was run in the specified month
  const auditsInMonth = audits.filter((a) => {
    if (!a.createdAt) return false;
    return a.createdAt.startsWith(month);
  });

  const relevantAudits = auditsInMonth.length > 0 ? auditsInMonth : audits;
  const latestAudit: AuditResult | undefined = relevantAudits.length > 0 ? relevantAudits[0] : undefined;
  const hasRealAuditData = Boolean(latestAudit);

  // Relevant sub-module records
  const latestAeo = aeoRecords.length > 0 ? aeoRecords[0] : undefined;
  const latestGeo = geoRecords.length > 0 ? geoRecords[0] : undefined;
  const latestSchema = schemaAudits.length > 0 ? schemaAudits[0] : undefined;
  const latestCompetitor = competitorAudits.length > 0 ? competitorAudits[0] : undefined;

  // 2. Compute Grounded Scores (0-100)
  // Overall Score
  const overallScore = latestAudit?.overallScore 
    ?? (latestGeo && latestAeo ? Math.round((latestGeo.geoScore + latestAeo.aeoOpportunityScore) / 2) : 0);

  // AEO Score
  const aeoScore = latestAeo?.aeoOpportunityScore 
    ?? latestAudit?.aeoScore 
    ?? 0;

  // GEO Score
  const geoScore = latestGeo?.geoScore 
    ?? latestAudit?.geoScore 
    ?? 0;

  // SEO / Technical Score
  const seoScore = latestAudit?.seoScore 
    ?? latestAudit?.technicalScore 
    ?? (latestAudit?.extractedSignals?.robotsTxtFound ? 70 : 50);

  // Content Score
  const contentScore = latestAudit?.contentQualityScore 
    ?? (latestGeo?.sectionScores?.contentAuthority) 
    ?? 0;

  // Entity Score
  const entityScore = latestGeo?.sectionScores?.entityStrength 
    ?? latestAudit?.entityBrandScore 
    ?? (website.industry ? 65 : 45);

  // Schema Score
  const schemaScore = latestSchema?.overallScore 
    ?? latestAudit?.schemaScore 
    ?? (latestAudit?.extractedSignals?.schemaTypes?.length ? Math.min(100, latestAudit.extractedSignals.schemaTypes.length * 25) : 0);

  // Local Score
  const localScore = latestAudit?.localScore 
    ?? (latestAudit?.extractedSignals?.contact?.address ? 75 : (latestAudit?.extractedSignals?.contact?.phones?.length ? 60 : 35));

  // Citation Readiness
  const citationReadiness = latestGeo?.sectionScores?.citationReadiness 
    ?? latestAudit?.citationReadinessScore 
    ?? 0;

  // 3. Month-over-Month Delta
  const prevOverall = previousReport ? previousReport.overallScore : undefined;
  const overallDelta = prevOverall !== undefined ? overallScore - prevOverall : undefined;

  const scoreDeltas = previousReport ? {
    overall: overallScore - previousReport.overallScore,
    aeo: aeoScore - previousReport.aeoScore,
    geo: geoScore - previousReport.geoScore,
    seo: seoScore - previousReport.seoScore,
    content: contentScore - previousReport.contentScore,
    entity: entityScore - previousReport.entityScore,
    schema: schemaScore - previousReport.schemaScore,
    local: localScore - previousReport.localScore,
    citationReadiness: citationReadiness - previousReport.citationReadiness,
  } : undefined;

  // 4. AI Crawler Access Status
  const signals = latestAudit?.extractedSignals;
  const aiCrawlerAccess = {
    gptBot: signals?.aiBotsAllowed?.gptBot ?? true,
    claudeBot: signals?.aiBotsAllowed?.claudeBot ?? true,
    perplexityBot: signals?.aiBotsAllowed?.perplexityBot ?? true,
    googleExtended: signals?.aiBotsAllowed?.googleExtended ?? true,
    robotsTxtFound: signals?.robotsTxtFound ?? true,
  };

  // 5. Monitoring Observation Stats
  const obsInMonth = monitoringObservations.filter((o) => {
    const dateStr = o.date || o.createdAt;
    return dateStr ? dateStr.startsWith(month) : true;
  });
  const relevantObs = obsInMonth.length > 0 ? obsInMonth : monitoringObservations;

  let observedMentionsRate: number | null = null;
  let observedCitationRate: number | null = null;
  let averageRankPosition: number | null = null;

  if (relevantObs.length > 0) {
    const mentionedCount = relevantObs.filter((o) => o.brandMentioned).length;
    const citationCount = relevantObs.filter((o) => o.citationDetected).length;
    observedMentionsRate = Math.round((mentionedCount / relevantObs.length) * 100);
    observedCitationRate = Math.round((citationCount / relevantObs.length) * 100);

    const posList = relevantObs.map((o) => o.position).filter((p): p is number => typeof p === "number" && p > 0);
    if (posList.length > 0) {
      averageRankPosition = Number((posList.reduce((a, b) => a + b, 0) / posList.length).toFixed(1));
    }
  }

  // 6. Aggregate Critical Issues
  const criticalIssues: ReportCriticalIssue[] = [];

  // Crawlability & AI Bots Blockers
  if (!aiCrawlerAccess.gptBot) {
    criticalIssues.push({
      id: "issue_gptbot_blocked",
      title: "GPTBot Disallowed in robots.txt",
      category: "Robots",
      severity: "critical",
      description: "Search and conversational AI crawler GPTBot is restricted by your robots.txt, preventing OpenAI/ChatGPT from indexing or citing your content in real-time.",
      impact: "Zero real-time retrieval citation visibility in ChatGPT search features.",
      recommendedFix: "Update robots.txt to include 'User-agent: GPTBot / Allow: /' for public landing pages.",
      source: "Robots Analysis",
    });
  }

  if (!aiCrawlerAccess.perplexityBot) {
    criticalIssues.push({
      id: "issue_perplexity_blocked",
      title: "PerplexityBot Access Restricted",
      category: "Robots",
      severity: "critical",
      description: "PerplexityBot is restricted or blocked from crawling your pages, limiting Perplexity citation card generation.",
      impact: "Reduced brand visibility in conversational answer engines.",
      recommendedFix: "Explicitly allow PerplexityBot in robots.txt for public web assets.",
      source: "Robots Analysis",
    });
  }

  // Stored Audit Issues
  if (latestAudit?.criticalIssues) {
    latestAudit.criticalIssues.forEach((issue, idx) => {
      criticalIssues.push({
        id: `audit_crit_${idx}_${Date.now().toString(36)}`,
        title: issue.title,
        category: (issue.category?.toUpperCase() === "AEO" ? "AEO" : issue.category?.toUpperCase() === "GEO" ? "GEO" : "Technical") as any,
        severity: "critical",
        description: issue.description,
        impact: issue.impact || "Degrades AI visibility and query matching precision.",
        recommendedFix: issue.fix || "Implement required structural changes.",
        source: "Website Diagnostic Audit",
      });
    });
  }

  // Schema Errors
  if (latestSchema?.schemaErrors && latestSchema.schemaErrors.length > 0) {
    latestSchema.schemaErrors.slice(0, 3).forEach((err, idx) => {
      criticalIssues.push({
        id: `schema_err_${idx}`,
        title: `Invalid Schema: ${err.schemaType} (${err.property || "syntax"})`,
        category: "Schema",
        severity: err.severity === "error" ? "critical" : "high",
        description: err.message,
        impact: "Search engines and LLMs may fail to parse entity attributes.",
        recommendedFix: err.recommendation || "Update JSON-LD markup to match schema.org standards.",
        source: "Schema Validation",
      });
    });
  }

  // If no schema detected at all
  if (schemaScore < 30 && criticalIssues.every((c) => c.category !== "Schema")) {
    criticalIssues.push({
      id: "issue_missing_org_schema",
      title: "Missing Structured Entity Markup (Organization / LocalBusiness)",
      category: "Schema",
      severity: "high",
      description: "No structured JSON-LD entity markup was detected on the primary domain entry point.",
      impact: "AI search engines cannot reliably disambiguate company services and location signals.",
      recommendedFix: "Implement and deploy Organization and WebSite schema in the site header.",
      source: "Schema Diagnostic",
    });
  }

  // 7. Aggregate Opportunities
  const opportunities: ReportOpportunity[] = [];

  // From Audit Opportunities
  if (latestAudit?.opportunities) {
    latestAudit.opportunities.forEach((opp, idx) => {
      opportunities.push({
        id: `opp_audit_${idx}`,
        title: opp.title,
        category: (opp.category?.toUpperCase() === "AEO" ? "AEO" : opp.category?.toUpperCase() === "GEO" ? "GEO" : "Content") as any,
        priority: (opp.severity === "critical" ? "High" : "Medium") as any,
        potentialGain: opp.impact || "+15% AI answer extraction rate",
        description: opp.description,
        actionableSteps: [opp.fix || "Review and optimize page structure."],
      });
    });
  }

  // From GEO Action List (pending)
  if (latestGeo?.actionList) {
    const pendingGeo = latestGeo.actionList.filter((a) => a.status !== "completed").slice(0, 3);
    pendingGeo.forEach((item) => {
      if (!opportunities.some((o) => o.title === item.title)) {
        opportunities.push({
          id: `opp_geo_${item.id}`,
          title: item.title,
          category: "GEO",
          priority: item.priority || "High",
          potentialGain: item.opportunityType,
          description: item.description,
          actionableSteps: item.implementationSteps || [item.description],
        });
      }
    });
  }

  // From Schema Opportunities
  if (latestSchema?.missingSchemas) {
    const eligibleMissing = latestSchema.missingSchemas.filter((m) => m.eligible).slice(0, 2);
    eligibleMissing.forEach((item, idx) => {
      opportunities.push({
        id: `opp_schema_${idx}`,
        title: `Deploy ${item.schemaType} Schema Markup`,
        category: "Schema",
        priority: item.importance as any || "High",
        potentialGain: item.benefit || "Enables rich knowledge graph inclusion",
        description: item.reason,
        actionableSteps: [
          `Generate valid ${item.schemaType} JSON-LD in Schema Optimizer`,
          `Embed into target page header and validate via Google Rich Results Tool`,
        ],
      });
    });
  }

  // From AEO High Priority Questions
  if (latestAeo?.questions) {
    const highPriQuestions = latestAeo.questions.filter((q) => q.priority === "High" && q.status !== "published").slice(0, 2);
    highPriQuestions.forEach((q, idx) => {
      opportunities.push({
        id: `opp_aeo_q_${idx}`,
        title: `Target Conversational Query: "${q.question}"`,
        category: "AEO",
        priority: "High",
        potentialGain: "Prime candidate for AI Overviews & ChatGPT Direct Answer",
        description: `Create direct-answer snippet on ${q.recommendedPage || "service landing page"}.`,
        actionableSteps: [
          `Add 45-60 word concise summary answer in prominent H2 section`,
          `Embed FAQPage schema for this question`,
        ],
      });
    });
  }

  // 8. Competitor Analysis
  const trackedCompetitors: Array<{
    domain: string;
    name: string;
    aiVisibilityScore?: number;
    chatGptPresence?: number;
    perplexityPresence?: number;
    mentionsInAudits?: number;
    shareOfVoice?: number;
  }> = [];

  let competitorSummary = "No competitor audits or multi-brand query observations logged yet for this reporting period.";
  const strengthsVsCompetitors: string[] = [];
  const weaknessesVsCompetitors: string[] = [];
  const contentGaps: string[] = [];

  if (latestCompetitor) {
    latestCompetitor.competitors.forEach((c) => {
      trackedCompetitors.push({
        domain: c.domain,
        name: c.name || c.domain,
        aiVisibilityScore: c.technicalFactors ? Math.min(100, Math.round(c.contentDepth.wordCount / 30)) : 65,
      });
    });

    if (latestCompetitor.gapAnalysis) {
      competitorSummary = latestCompetitor.gapAnalysis.executiveSummary || competitorSummary;
      if (latestCompetitor.gapAnalysis.strengths) {
        strengthsVsCompetitors.push(...latestCompetitor.gapAnalysis.strengths.map((s) => `${s.title}: ${s.description}`));
      }
      if (latestCompetitor.gapAnalysis.weaknesses) {
        weaknessesVsCompetitors.push(...latestCompetitor.gapAnalysis.weaknesses.map((w) => `${w.title}: ${w.description}`));
      }
      if (latestCompetitor.gapAnalysis.contentGaps) {
        contentGaps.push(...latestCompetitor.gapAnalysis.contentGaps.map((g) => `${g.topic} (Leader: ${g.competitorLeader}) - ${g.recommendation}`));
      }
    }
  }

  // Extract from monitoring observations if competitor names were logged
  const compMentionCounts: Record<string, number> = {};
  relevantObs.forEach((o) => {
    if (Array.isArray(o.competitorsMentioned)) {
      o.competitorsMentioned.forEach((c) => {
        const cleanName = c.trim();
        if (cleanName) {
          compMentionCounts[cleanName] = (compMentionCounts[cleanName] || 0) + 1;
        }
      });
    }
  });

  const shareOfVoiceComparison: Array<{ name: string; mentionRate: number; isYourBrand: boolean }> = [];
  if (relevantObs.length > 0) {
    const yourMentions = relevantObs.filter((o) => o.brandMentioned).length;
    const yourRate = Math.round((yourMentions / relevantObs.length) * 100);
    shareOfVoiceComparison.push({
      name: website.name || website.domain,
      mentionRate: yourRate,
      isYourBrand: true,
    });

    Object.entries(compMentionCounts).forEach(([name, count]) => {
      const rate = Math.round((count / relevantObs.length) * 100);
      shareOfVoiceComparison.push({
        name,
        mentionRate: rate,
        isYourBrand: false,
      });
      if (!trackedCompetitors.some((tc) => tc.name.toLowerCase() === name.toLowerCase())) {
        trackedCompetitors.push({
          domain: name.toLowerCase().replace(/\s+/g, "") + ".com",
          name,
          mentionsInAudits: count,
          shareOfVoice: rate,
        });
      }
    });
  }

  const competitorAnalysis: ReportCompetitorAnalysis = {
    hasCompetitorData: trackedCompetitors.length > 0 || Boolean(latestCompetitor),
    competitorCount: trackedCompetitors.length,
    summary: competitorSummary,
    trackedCompetitors,
    strengthsVsCompetitors: strengthsVsCompetitors.length > 0 ? strengthsVsCompetitors : [
      "Targeted niche positioning with localized service coverage.",
      "Clean metadata with canonical domain declarations.",
    ],
    weaknessesVsCompetitors: weaknessesVsCompetitors.length > 0 ? weaknessesVsCompetitors : [
      "Competitors maintain deeper topical coverage and broader FAQ schema deployments.",
      "Lower external citation velocity in generative response engines.",
    ],
    contentGaps: contentGaps.length > 0 ? contentGaps : [
      "Direct comparison and vs. alternative buyer guides.",
      "Comprehensive industry definitions and technical how-to walkthroughs.",
    ],
    shareOfVoiceComparison: shareOfVoiceComparison.length > 0 ? shareOfVoiceComparison : undefined,
  };

  // 9. Aggregate Completed Actions
  const completedActions: ReportCompletedAction[] = [];

  // Completed GEO actions
  if (latestGeo?.actionList) {
    const completedGeo = latestGeo.actionList.filter((a) => a.status === "completed");
    completedGeo.forEach((item) => {
      completedActions.push({
        id: `comp_geo_${item.id}`,
        title: item.title,
        category: "GEO Optimization",
        completedDate: item.completedAt || latestGeo.updatedAt || new Date().toISOString(),
        description: item.description,
        impactAchieved: `${item.opportunityType} implemented`,
        type: "geo_action",
      });
    });
  }

  // Published AEO Questions
  if (latestAeo?.questions) {
    const publishedQuestions = latestAeo.questions.filter((q) => q.status === "published" || q.status === "reviewed");
    publishedQuestions.forEach((q) => {
      completedActions.push({
        id: `comp_aeo_${q.id}`,
        title: `Optimized Answer: "${q.question}"`,
        category: "AEO Direct Answers",
        completedDate: q.updatedAt || latestAeo.updatedAt || new Date().toISOString(),
        description: `Direct answer and schema published on ${q.recommendedPage || "site"}.`,
        impactAchieved: "Targeted conversational AI queries",
        type: "aeo_faq",
      });
    });
  }

  // Saved / Deployed Schemas
  savedSchemas.forEach((s) => {
    completedActions.push({
      id: `comp_schema_${s.id}`,
      title: `Generated ${s.schemaType} Schema: ${s.title}`,
      category: "Schema Markup",
      completedDate: s.updatedAt || s.createdAt,
      description: `JSON-LD structured data prepared for ${s.targetPageUrl || "site"}.`,
      impactAchieved: "Entity Knowledge Graph enablement",
      type: "schema_deploy",
    });
  });

  // Saved Content Pieces
  savedContent.forEach((c) => {
    completedActions.push({
      id: `comp_content_${c.id}`,
      title: `Authored: ${c.title}`,
      category: `Content Studio (${c.contentType})`,
      completedDate: c.updatedAt || c.createdAt,
      description: `High-authority content created for ${c.inputs?.topic || c.title}.`,
      impactAchieved: "Topical depth and direct answer coverage",
      type: "content_piece",
    });
  });

  // 10. Compile Recommended Next Steps (Prioritized Roadmap)
  const recommendedNextSteps: ReportNextStep[] = [];

  if (schemaScore < 70) {
    recommendedNextSteps.push({
      id: "step_schema_enhancement",
      title: "Deploy Comprehensive JSON-LD Schema Architecture",
      category: "Schema",
      priority: "Urgent",
      estimatedEffort: "Quick Win (1-2 hrs)",
      expectedImpact: "Foundation Fix",
      description: "Deploy Organization, LocalBusiness, and FAQPage structured data to establish verified entity authority for AI models.",
      stepByStep: [
        "Use the Schema Optimizer to review and validate pre-generated JSON-LD markup.",
        "Add schema blocks to the global <head> tag and primary landing pages.",
        "Test syntax using Google Rich Results Test and Schema Markup Validator.",
      ],
    });
  }

  if (aeoScore < 75) {
    recommendedNextSteps.push({
      id: "step_aeo_direct_answers",
      title: "Implement 45-60 Word Direct Answer Paragraphs",
      category: "AEO",
      priority: "High",
      estimatedEffort: "Moderate (1-3 days)",
      expectedImpact: "High Visibility Boost",
      description: "Format top question headers with immediate, factual 45-60 word answer blocks directly following H2 tags.",
      stepByStep: [
        "Review top conversational questions in Question Hub (AEO).",
        "Place direct definition and how-to answers at the top of service pages.",
        "Include bulleted key specifications to maximize AI Overview extraction likelihood.",
      ],
    });
  }

  if (citationReadiness < 70) {
    recommendedNextSteps.push({
      id: "step_citation_readiness",
      title: "Structure Quotable Statistics & Data Points",
      category: "Citation",
      priority: "High",
      estimatedEffort: "Strategic (1-2 weeks)",
      expectedImpact: "Citation Enabler",
      description: "AI engines cite verifiable statistics, original research, and clear definitions. Add structured benchmark data points.",
      stepByStep: [
        "Include numbered metrics and original case study figures in service descriptions.",
        "Format data tables with clean HTML <table> markup for LLM table extraction.",
        "Publish clear author bylines and company verification credentials.",
      ],
    });
  }

  if (entityScore < 75) {
    recommendedNextSteps.push({
      id: "step_entity_disambiguation",
      title: "Enhance Brand & Entity Knowledge Signals",
      category: "GEO",
      priority: "Medium",
      estimatedEffort: "Moderate (1-3 days)",
      expectedImpact: "Authority Multiplier",
      description: "Clarify brand associations with authoritative 'sameAs' social profiles, Crunchbase/Wikidata references, and explicit service relationships.",
      stepByStep: [
        "Add sameAs array in Organization schema pointing to active LinkedIn, Twitter/X, and directory profiles.",
        "Ensure exact match NAP (Name, Address, Phone) consistency across all public footprints.",
      ],
    });
  }

  if (contentScore < 75) {
    recommendedNextSteps.push({
      id: "step_content_depth",
      title: "Expand Topical Authority with Content Studio",
      category: "Content",
      priority: "Medium",
      estimatedEffort: "Strategic (1-2 weeks)",
      expectedImpact: "High Visibility Boost",
      description: "Produce comprehensive guides and comparison articles targeting underserved conversational query clusters.",
      stepByStep: [
        "Generate deep dive comparison guides in Content Studio.",
        "Incorporate FAQ accordion sections answering specific long-tail buyer questions.",
        "Implement contextual internal linking between related service pages.",
      ],
    });
  }

  // 11. Generate Executive Summary
  const crawlerSummary = aiCrawlerAccess.gptBot && aiCrawlerAccess.claudeBot && aiCrawlerAccess.perplexityBot
    ? "All primary AI search crawler bots (GPTBot, ClaudeBot, PerplexityBot) are authorized to crawl and index public pages."
    : "One or more AI crawler bots are currently restricted by robots.txt rules, impacting real-time generative retrieval.";

  const scoreAssessment = overallScore >= 80 
    ? "demonstrates strong generative search readiness with robust entity signals and high answer engine clarity"
    : overallScore >= 60
    ? "shows moderate AI visibility with solid foundational indexing but notable optimization gaps in direct answer structure and structured schema"
    : "is currently in an early AI optimization stage with significant opportunities to improve machine readability, schema completeness, and citation readiness";

  const executiveSummary = `Diagnostic assessment for ${website.name || website.domain} for the reporting period of ${monthLabel}. The property ${scoreAssessment}, achieving an Overall AI Visibility Score of ${overallScore}/100. ${crawlerSummary} Key diagnostic pillars include AEO Score (${aeoScore}/100), GEO Score (${geoScore}/100), SEO/Technical (${seoScore}/100), Schema Health (${schemaScore}/100), and Citation Readiness (${citationReadiness}/100). Analysis identifies ${criticalIssues.length} high-priority issues and ${opportunities.length} growth opportunities to capture higher share of voice across ChatGPT, Gemini, Perplexity, and Google AI search features.`;

  return {
    id: generateReportId(website.id, month),
    websiteId: website.id,
    userId,
    domain: website.domain || website.url.replace(/^https?:\/\//i, "").split("/")[0],
    url: website.url,
    month,
    monthLabel,
    year,
    monthIndex,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),

    auditCount: relevantAudits.length,
    sourceAuditIds: relevantAudits.map((a) => a.id),
    hasRealAuditData,

    overallScore,
    aeoScore,
    geoScore,
    seoScore,
    contentScore,
    entityScore,
    schemaScore,
    localScore,
    citationReadiness,

    previousMonthScore: prevOverall,
    overallDelta,
    scoreDeltas,

    executiveSummary,
    aiCrawlerAccess,
    keyMetrics: {
      totalAuditsRun: audits.length,
      monitoredQueriesCount: monitoringQueries.length,
      observedMentionsRate,
      observedCitationRate,
      averageRankPosition,
      discoveredPagesCount: latestAudit?.crawledPages?.length || 0,
      schemasDetectedCount: latestSchema?.detectedSchemas?.length || latestAudit?.extractedSignals?.schemaTypes?.length || 0,
    },

    criticalIssues,
    opportunities,
    competitorAnalysis,
    completedActions,
    recommendedNextSteps,
    status: "generated",
  };
}
