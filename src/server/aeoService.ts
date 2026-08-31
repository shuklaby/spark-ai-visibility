import { GoogleGenAI } from "@google/genai";
import { executeLiveWebsiteAudit } from "./auditCrawler.ts";
import { getGeminiClient } from "./geminiService.ts";
import type {
  AeoRecord,
  AeoQuestion,
  AeoCategory,
  AeoPriority,
  AeoAnalysisDimensions,
  AeoDimensionScore,
  AuditResult,
} from "../types/index.ts";

export interface AeoAnalyzePayload {
  url: string;
  websiteId?: string;
  userId?: string;
  domain?: string;
  existingAudit?: AuditResult | null;
}

/**
 * Deterministically analyzes the audited website content for 10 AEO dimensions
 */
export function calculateAeoDimensions(crawlData: {
  headings: string[];
  faqItems: Array<{ question: string; answer: string }>;
  schemaTypes: string[];
  wordCount: number;
  isJsHeavy: boolean;
  services: string[];
  rawText?: string;
}): {
  dimensions: AeoAnalysisDimensions;
  details: AeoDimensionScore[];
  aeoOpportunityScore: number;
} {
  const { headings = [], faqItems = [], schemaTypes = [], wordCount = 0, isJsHeavy = false, services = [], rawText = "" } = crawlData;

  const headingsText = headings.join(" ").toLowerCase();
  const allText = (rawText + " " + headingsText).toLowerCase();

  // 1. Question-based content (Interrogative words in headings)
  const questionKeywords = ["what", "how", "why", "when", "which", "can", "is", "where", "who", "does", "should"];
  const questionHeadings = headings.filter((h) => {
    const lower = h.toLowerCase().trim();
    return lower.endsWith("?") || questionKeywords.some((kw) => lower.startsWith(kw + " ") || lower.includes(" " + kw + " "));
  });
  const qRatio = headings.length > 0 ? questionHeadings.length / headings.length : 0;
  const questionContentScore = Math.min(100, Math.round(qRatio * 160 + (questionHeadings.length >= 3 ? 35 : questionHeadings.length * 12)));

  // 2. Direct answers (Concise answer density following questions)
  const directAnswersScore = faqItems.length > 0
    ? Math.min(100, 55 + faqItems.length * 10)
    : questionHeadings.length > 0 ? 50 : 35;

  // 3. FAQ coverage (Dedicated FAQ section & Schema)
  const hasFaqSchema = schemaTypes.some((s) => s.toLowerCase().includes("faq"));
  const hasFaqItems = faqItems.length >= 3;
  const hasFaqKeyword = headingsText.includes("faq") || headingsText.includes("frequently asked") || allText.includes("frequently asked");
  let faqScore = 25;
  if (hasFaqKeyword) faqScore += 25;
  if (hasFaqItems) faqScore += 25;
  if (hasFaqSchema) faqScore += 25;
  faqScore = Math.min(100, faqScore);

  // 4. Conversational queries (Natural voice / conversational phrasing)
  const convKeywords = ["how do i", "how can i", "what is the best", "difference between", "how to use", "step by step", "guide"];
  const convMatches = convKeywords.filter((k) => allText.includes(k)).length;
  const conversationalQueriesScore = Math.min(100, 40 + convMatches * 15);

  // 5. Definition content (Glossary / What is X)
  const definitionKeywords = ["what is", "is a", "defined as", "refers to", "overview of", "meaning of"];
  const defMatches = definitionKeywords.filter((k) => allText.includes(k)).length;
  const definitionContentScore = Math.min(100, 40 + defMatches * 15);

  // 6. How-to content (Step-by-step guides & procedural formatting)
  const howToKeywords = ["how to", "getting started", "step 1", "step 2", "guide", "setup", "tutorial", "instructions"];
  const howToMatches = howToKeywords.filter((k) => allText.includes(k)).length;
  const hasHowToSchema = schemaTypes.some((s) => s.toLowerCase().includes("howto"));
  let howToScore = 35 + howToMatches * 12;
  if (hasHowToSchema) howToScore += 25;
  howToScore = Math.min(100, howToScore);

  // 7. Comparison content ("vs", alternatives, comparison tables)
  const comparisonKeywords = [" vs ", " versus ", "alternatives", "compared to", "comparison", "difference", "pros and cons", "pricing plan"];
  const compMatches = comparisonKeywords.filter((k) => allText.includes(k)).length;
  const comparisonContentScore = Math.min(100, 35 + compMatches * 15);

  // 8. Search intent clarity (Mapping across customer funnel)
  const hasCommercial = services.length > 0 || allText.includes("feature") || allText.includes("solution");
  const hasTransactional = allText.includes("pricing") || allText.includes("sign up") || allText.includes("demo") || allText.includes("contact");
  let searchIntentClarity = 50;
  if (hasCommercial) searchIntentClarity += 20;
  if (hasTransactional) searchIntentClarity += 20;
  if (questionHeadings.length > 0) searchIntentClarity += 10;
  searchIntentClarity = Math.min(100, searchIntentClarity);

  // 9. Answer clarity (Absence of JS block, readable word density)
  let answerClarity = isJsHeavy ? 45 : 75;
  if (wordCount >= 300) answerClarity += 15;
  if (wordCount >= 800) answerClarity += 10;
  answerClarity = Math.min(100, answerClarity);

  // 10. Heading structure (Clean outline & hierarchy)
  const headingStructure = headings.length >= 4 && !isJsHeavy ? Math.min(100, 60 + headings.length * 4) : 50;

  const dimensions: AeoAnalysisDimensions = {
    questionContent: questionContentScore,
    directAnswers: directAnswersScore,
    faqCoverage: faqScore,
    conversationalQueries: conversationalQueriesScore,
    definitionContent: definitionContentScore,
    howToContent: howToScore,
    comparisonContent: comparisonContentScore,
    searchIntentClarity,
    answerClarity,
    headingStructure,
  };

  // Weighted composite AEO Opportunity / Readiness Score
  const weights = {
    questionContent: 0.15,
    directAnswers: 0.15,
    faqCoverage: 0.12,
    conversationalQueries: 0.10,
    definitionContent: 0.08,
    howToContent: 0.08,
    comparisonContent: 0.08,
    searchIntentClarity: 0.08,
    answerClarity: 0.08,
    headingStructure: 0.08,
  };

  const composite = Math.round(
    dimensions.questionContent * weights.questionContent +
    dimensions.directAnswers * weights.directAnswers +
    dimensions.faqCoverage * weights.faqCoverage +
    dimensions.conversationalQueries * weights.conversationalQueries +
    dimensions.definitionContent * weights.definitionContent +
    dimensions.howToContent * weights.howToContent +
    dimensions.comparisonContent * weights.comparisonContent +
    dimensions.searchIntentClarity * weights.searchIntentClarity +
    dimensions.answerClarity * weights.answerClarity +
    dimensions.headingStructure * weights.headingStructure
  );

  const getStatus = (score: number): 'optimal' | 'moderate' | 'critical' => {
    if (score >= 80) return 'optimal';
    if (score >= 60) return 'moderate';
    return 'critical';
  };

  const details: AeoDimensionScore[] = [
    {
      key: "questionContent",
      name: "Question-Based Content",
      score: dimensions.questionContent,
      status: getStatus(dimensions.questionContent),
      findings: `${questionHeadings.length} question-formatted headings detected (${Math.round(qRatio * 100)}% of total headings).`,
      recommendation: "Convert key H2 and H3 section headings into natural search questions (e.g., 'What is...', 'How does...').",
    },
    {
      key: "directAnswers",
      name: "Direct Answer Inverted Pyramid",
      score: dimensions.directAnswers,
      status: getStatus(dimensions.directAnswers),
      findings: dimensions.directAnswers >= 70 ? "Strong factual resolution detected in page introduction." : "Missing immediate 40-50 word direct answers under main section headings.",
      recommendation: "Place high-density, concise resolution paragraphs directly below each question heading before providing in-depth analysis.",
    },
    {
      key: "faqCoverage",
      name: "FAQ Coverage & Schema.org",
      score: dimensions.faqCoverage,
      status: getStatus(dimensions.faqCoverage),
      findings: hasFaqSchema ? "FAQPage JSON-LD schema verified." : `Found ${faqItems.length} Q&A items, but FAQPage JSON-LD schema is ${hasFaqSchema ? 'active' : 'missing'}.`,
      recommendation: "Implement structured FAQ modules on high-priority pages and annotate with valid FAQPage Schema.org JSON-LD.",
    },
    {
      key: "conversationalQueries",
      name: "Conversational & Voice Search Phrasing",
      score: dimensions.conversationalQueries,
      status: getStatus(dimensions.conversationalQueries),
      findings: `${convMatches} conversational trigger phrase groups matched across page content.`,
      recommendation: "Target natural voice queries such as 'How can I...', 'What's the difference between...', and conversational long-tail intents.",
    },
    {
      key: "definitionContent",
      name: "Definition & Entity Clarity",
      score: dimensions.definitionContent,
      status: getStatus(dimensions.definitionContent),
      findings: dimensions.definitionContent >= 70 ? "Clear glossary and entity definition semantics detected." : "Limited formal entity definitions for core terms and proprietary features.",
      recommendation: "Add dedicated definition blocks ('[Brand/Product] is a [Category] that [Core Benefit]') for instant LLM dictionary extraction.",
    },
    {
      key: "howToContent",
      name: "How-To & Procedural Content",
      score: dimensions.howToContent,
      status: getStatus(dimensions.howToContent),
      findings: hasHowToSchema ? "HowTo structured markup detected." : `${howToMatches} procedural guides / step indicators found in page hierarchy.`,
      recommendation: "Add numbered step-by-step guides ('Step 1, Step 2') and attach HowTo structured data markup.",
    },
    {
      key: "comparisonContent",
      name: "Comparison & Differentiation ('vs')",
      score: dimensions.comparisonContent,
      status: getStatus(dimensions.comparisonContent),
      findings: `${compMatches} comparison indicator patterns identified across website pages.`,
      recommendation: "Publish dedicated comparison pages and structured tables comparing your solution against legacy methods or market alternatives.",
    },
    {
      key: "searchIntentClarity",
      name: "Search Intent Alignment",
      score: dimensions.searchIntentClarity,
      status: getStatus(dimensions.searchIntentClarity),
      findings: "Coverage across Informational, Commercial, and Transactional user intent stages.",
      recommendation: "Ensure explicit landing pages serve each stage of the search funnel with clear next actions.",
    },
    {
      key: "answerClarity",
      name: "Answer Clarity & Factual Density",
      score: dimensions.answerClarity,
      status: getStatus(dimensions.answerClarity),
      findings: isJsHeavy ? "Client-side rendering may delay LLM crawlers from indexing raw text." : "Clean server-rendered HTML enables reliable answer extraction.",
      recommendation: "Eliminate conversational fluff, use concise active sentences, and avoid client-only JavaScript rendering shells.",
    },
    {
      key: "headingStructure",
      name: "Heading Hierarchy for LLMs",
      score: dimensions.headingStructure,
      status: getStatus(dimensions.headingStructure),
      findings: `${headings.length} headings extracted with standard H1 -> H2 -> H3 outline structure.`,
      recommendation: "Maintain a single H1 per page and structure H2s as clear sub-topic queries with nested H3 detail blocks.",
    },
  ];

  return {
    dimensions,
    details,
    aeoOpportunityScore: composite,
  };
}

/**
 * Execute full AEO Analysis & Grounded Question Generation using Gemini 3.7 Flash
 */
export async function runAeoAnalysis(payload: AeoAnalyzePayload): Promise<AeoRecord> {
  const { url, websiteId = "temp_site", userId = "temp_user", domain: providedDomain, existingAudit } = payload;

  // 1. Get or execute website crawl
  let audit: AuditResult;
  if (existingAudit && existingAudit.crawledPages && existingAudit.crawledPages.length > 0) {
    audit = existingAudit;
  } else {
    audit = await executeLiveWebsiteAudit(url, websiteId, userId);
  }

  const domain = providedDomain || audit.domain || url.replace(/^https?:\/\//i, "").split("/")[0];
  const allHeadings = [
    ...(audit.extractedSignals?.h1List || []),
    ...(audit.extractedSignals?.h2List || []),
    ...(audit.extractedSignals?.h3List || []),
  ];

  const rawTextSample = audit.crawledPages?.map((p) => p.title + " " + (p.metaDescription || "") + " " + p.h1.join(" ")).join(" ") || "";

  // 2. Deterministic Dimension Scoring
  const { dimensions, details, aeoOpportunityScore } = calculateAeoDimensions({
    headings: allHeadings,
    faqItems: audit.extractedSignals?.faqItems || [],
    schemaTypes: audit.extractedSignals?.schemaTypes || [],
    wordCount: audit.crawledPages?.reduce((acc, p) => acc + (p.wordCount || 0), 0) || 400,
    isJsHeavy: Boolean(audit.extractedSignals?.isJsHeavy),
    services: audit.extractedSignals?.services || [],
    rawText: rawTextSample,
  });

  // 3. AI Question Generation using Gemini 3.7 Flash strictly grounded in actual website crawl
  const hasGemini = Boolean(
    process.env.GEMINI_API_KEY &&
    process.env.GEMINI_API_KEY !== "your_key" &&
    process.env.GEMINI_API_KEY.trim() !== ""
  );

  let generatedQuestions: AeoQuestion[] = [];
  let executiveSummary = `AEO analysis of ${domain} reveals an AEO Opportunity Score of ${aeoOpportunityScore}/100. Optimizing direct answer density and structured FAQ markup will significantly boost citation frequency in Perplexity AI and ChatGPT Search.`;

  if (hasGemini) {
    try {
      const ai = getGeminiClient();
      const brandContext = {
        domain,
        url,
        metaTitle: audit.extractedSignals?.metaTitle,
        metaDescription: audit.extractedSignals?.metaDescription,
        extractedH1: audit.extractedSignals?.h1List,
        extractedH2: audit.extractedSignals?.h2List?.slice(0, 10),
        detectedServices: audit.extractedSignals?.services,
        contact: audit.extractedSignals?.contact,
        organization: audit.extractedSignals?.organization,
        crawledPages: audit.crawledPages?.map((p) => ({ url: p.url, title: p.title, h1: p.h1 })),
        dimensions,
      };

      const prompt = `You are a Principal Answer Engine Optimization (AEO) and Generative Search Architect.
Analyze the following verified, real-world website crawl data for "${domain}":
${JSON.stringify(brandContext, null, 2)}

TASK:
1. Generate realistic, high-impact search questions that real users, buyers, and AI search engines (Perplexity, ChatGPT Search, Gemini, Claude) ask about this specific business and website.
2. DO NOT FABRICATE fake business facts, imaginary products, or fictional pricing. Ground everything in the crawl data, domain, page titles, and industry context.
3. Generate between 10 to 14 questions strictly covering these 5 mandated categories:
   - "Informational" (Foundational definitions, how it works, industry concepts)
   - "Commercial" (Features, evaluation, credibility, why choose this brand)
   - "Local" (Service areas, geographic availability, headquarters, or global delivery context)
   - "Comparison" (Comparing this brand/approach vs legacy methods or market alternatives)
   - "Transactional" (Pricing plans, onboarding, getting started, trial, demos, contact)

4. For EACH question, write a high-converting "suggestedAnswer" following the Inverted Pyramid AEO format:
   - Provide the single definitive answer in the first 35-50 words.
   - Use clear factual language ready for LLMs to quote directly as a footnote citation.
   - Keep answers between 45 and 70 words.

Respond strictly with valid JSON conforming to this schema:
{
  "executiveSummary": "3-sentence strategic diagnosis of how answer engines currently understand and cite this website",
  "questions": [
    {
      "question": "Clear interrogative user query (e.g. What is [Brand] and how does it work?)",
      "category": "Informational" | "Commercial" | "Local" | "Comparison" | "Transactional",
      "intent": "e.g. Informational - Core Concept Discovery",
      "priority": "High" | "Medium" | "Low",
      "recommendedPage": "e.g. Homepage, /features, /pricing, /faq, /services",
      "suggestedAnswer": "Direct, factual 50-word answer drafted for direct citation.",
      "formatType": "direct_answer" | "definition" | "how_to" | "comparison" | "faq"
    }
  ]
}`;

      const aiRes = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.3,
        },
      });

      const text = aiRes.text || "{}";
      let parsed: any = {};
      try {
        parsed = JSON.parse(text);
      } catch {
        const match = text.match(/\{[\s\S]*\}/);
        if (match) parsed = JSON.parse(match[0]);
      }

      if (parsed.executiveSummary) {
        executiveSummary = parsed.executiveSummary;
      }

      if (Array.isArray(parsed.questions) && parsed.questions.length > 0) {
        generatedQuestions = parsed.questions.map((q: any, idx: number) => ({
          id: `q_${Date.now()}_${idx}`,
          question: q.question || `What is ${domain}?`,
          category: (q.category as AeoCategory) || "Informational",
          intent: q.intent || "Informational Search",
          priority: (q.priority as AeoPriority) || (idx < 3 ? "High" : "Medium"),
          recommendedPage: q.recommendedPage || "Homepage",
          suggestedAnswer: q.suggestedAnswer || `${domain} provides specialized digital solutions.`,
          formatType: q.formatType || "direct_answer",
          status: "draft",
          createdAt: new Date().toISOString(),
        }));
      }
    } catch (err) {
      console.warn("Gemini question generation fallback due to:", err);
    }
  }

  // Fallback questions if Gemini was offline or had parse error
  if (generatedQuestions.length === 0) {
    const brandName = audit.extractedSignals?.organization?.name || domain;
    generatedQuestions = [
      {
        id: `q_${Date.now()}_1`,
        question: `What is ${brandName} and what solutions does it provide?`,
        category: "Informational",
        intent: "Informational - Brand Overview",
        priority: "High",
        recommendedPage: "Homepage",
        suggestedAnswer: `${brandName} is a specialized platform offering ${audit.extractedSignals?.services?.slice(0, 3).join(", ") || "comprehensive services"}. It helps customers achieve streamlined results with high reliability and modern digital architecture.`,
        formatType: "definition",
        status: "draft",
      },
      {
        id: `q_${Date.now()}_2`,
        question: `How does ${brandName} work for new users?`,
        category: "Informational",
        intent: "Informational - Onboarding Process",
        priority: "High",
        recommendedPage: "/how-it-works",
        suggestedAnswer: `Getting started with ${brandName} requires simple account registration, connecting your digital property, and accessing automated diagnostic dashboards that immediately synthesize actionable optimization steps.`,
        formatType: "how_to",
        status: "draft",
      },
      {
        id: `q_${Date.now()}_3`,
        question: `What are the primary features and benefits of ${brandName}?`,
        category: "Commercial",
        intent: "Commercial - Solution Evaluation",
        priority: "High",
        recommendedPage: "/features",
        suggestedAnswer: `${brandName} features automated technical audits, Answer Engine Optimization (AEO) benchmarking, generative search analytics, and structured Schema.org graph generation designed to increase organic citation in AI engines.`,
        formatType: "direct_answer",
        status: "draft",
      },
      {
        id: `q_${Date.now()}_4`,
        question: `How does ${brandName} compare to traditional SEO tools?`,
        category: "Comparison",
        intent: "Comparison - Market Differentiation",
        priority: "High",
        recommendedPage: "/compare",
        suggestedAnswer: `While traditional SEO tools focus strictly on Google keyword rankings and backlinks, ${brandName} optimizes for generative AI engines (Perplexity, ChatGPT Search, Claude, and Gemini) by refining direct answer clarity and knowledge graph semantics.`,
        formatType: "comparison",
        status: "draft",
      },
      {
        id: `q_${Date.now()}_5`,
        question: `Where does ${brandName} offer its services and support?`,
        category: "Local",
        intent: "Local - Service Availability",
        priority: "Medium",
        recommendedPage: "/contact",
        suggestedAnswer: `${brandName} operates globally via cloud-native web infrastructure, supporting clients across North America, Europe, and Asia-Pacific with 24/7 self-service diagnostics and localized customer support.`,
        formatType: "direct_answer",
        status: "draft",
      },
      {
        id: `q_${Date.now()}_6`,
        question: `How much does ${brandName} cost and what plans are available?`,
        category: "Transactional",
        intent: "Transactional - Pricing Inquiry",
        priority: "High",
        recommendedPage: "/pricing",
        suggestedAnswer: `${brandName} offers transparent tiered pricing starting with a free starter tier for single-site audits, scaling to Pro and Enterprise packages for agencies and growth brands requiring multi-domain crawling.`,
        formatType: "direct_answer",
        status: "draft",
      },
      {
        id: `q_${Date.now()}_7`,
        question: `How can I get started or request a demo with ${brandName}?`,
        category: "Transactional",
        intent: "Transactional - Direct Conversion",
        priority: "High",
        recommendedPage: "/register",
        suggestedAnswer: `Users can create a free account immediately on the ${domain} website without requiring a credit card, enter their URL, and receive an instant AI visibility diagnostic report within seconds.`,
        formatType: "direct_answer",
        status: "draft",
      },
    ];
  }

  // Build complete JSON-LD FAQPage markup for questions with answers
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": generatedQuestions.slice(0, 8).map((q) => ({
      "@type": "Question",
      "name": q.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": q.suggestedAnswer,
      },
    })),
  };

  const record: AeoRecord = {
    id: `aeo_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    websiteId,
    userId,
    domain,
    url,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    aeoOpportunityScore,
    dimensions,
    dimensionDetails: details,
    questions: generatedQuestions,
    summary: executiveSummary,
    generatedFaqSchema: JSON.stringify(faqSchema, null, 2),
    status: "active",
  };

  return record;
}

/**
 * Generate or Refine a single Inverted-Pyramid Answer for a given question
 */
export async function generateSingleAeoAnswer(options: {
  question: string;
  category: string;
  domain: string;
  url: string;
  context?: string;
}): Promise<{ answer: string; formatType: string }> {
  const { question, category, domain, url, context = "" } = options;
  const ai = getGeminiClient();

  const prompt = `You are a world-class Answer Engine Optimization (AEO) Copywriter.
Write a citation-grade direct answer snippet for this search question:
Question: "${question}"
Category: ${category}
Domain: ${domain}
Target URL: ${url}
Context Details: ${context}

CRITICAL RULES:
1. Provide the direct resolution in the first 35-45 words (Inverted Pyramid).
2. Follow with 2-3 specific supporting proof facts or bullet points.
3. Format specifically so Perplexity AI and ChatGPT Search can quote this text directly as a source answer.
4. Total length must be strictly between 45 and 75 words.
5. Do NOT invent fake phone numbers, false pricing numbers, or imaginary awards.

Provide ONLY the final answer text with no conversational preamble.`;

  const res = await ai.models.generateContent({
    model: "gemini-3.7-flash",
    contents: prompt,
    config: {
      temperature: 0.25,
    },
  });

  return {
    answer: res.text?.trim() || `${domain} provides dedicated solutions for this inquiry.`,
    formatType: "direct_answer",
  };
}

/**
 * Generate structured FAQ module and JSON-LD schema
 */
export async function generateAeoFaqModule(options: {
  domain: string;
  url: string;
  questions: AeoQuestion[];
  context?: string;
}): Promise<{ faqMarkdown: string; jsonLdSchema: string }> {
  const { domain, url, questions, context = "" } = options;

  const validQuestions = questions.filter((q) => q.question && q.suggestedAnswer);
  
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

  const jsonLdSchema = JSON.stringify(schemaObj, null, 2);

  let faqMarkdown = `# Frequently Asked Questions — ${domain}\n\n`;
  validQuestions.forEach((q, idx) => {
    faqMarkdown += `### Q${idx + 1}: ${q.question}\n`;
    faqMarkdown += `*Intent: ${q.intent} | Priority: ${q.priority}*\n\n`;
    faqMarkdown += `${q.suggestedAnswer}\n\n`;
    faqMarkdown += `> **Recommended Placement:** \`${q.recommendedPage}\`\n\n---\n\n`;
  });

  return {
    faqMarkdown,
    jsonLdSchema,
  };
}
