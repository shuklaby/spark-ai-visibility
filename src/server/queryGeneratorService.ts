import { getGeminiClient, isGeminiKeyValid } from "./geminiService.ts";
import type { 
  AiQueryGenerationInput, 
  AiQueryGenerationResult, 
  AiQueryItem, 
  QueryCategory 
} from "../types/index.ts";

/**
 * Deterministic query generator fallback when Gemini is unauthenticated or unavailable
 */
function generateDeterministicQueries(input: AiQueryGenerationInput): AiQueryGenerationResult {
  const business = input.business || "Business";
  const industry = input.industry || "General Industry";
  const location = input.location || "Local & National";
  const services = Array.isArray(input.services) 
    ? input.services 
    : typeof input.services === "string" 
      ? (input.services as string).split(",").map(s => s.trim()).filter(Boolean)
      : ["Core Services"];
  const targetAudience = input.targetAudience || "General Consumers / B2B Decision Makers";
  const primaryService = services[0] || "Solutions";
  const secondaryService = services[1] || primaryService;
  const websiteId = input.websiteId || "default";
  const userId = input.userId || "anonymous";
  const now = new Date().toISOString();

  const mockTemplates: Record<QueryCategory, Array<{ query: string; intent: string; promptStyle: string; citationTip: string; difficulty: "low" | "medium" | "high" }>> = {
    informational: [
      {
        query: `How much does professional ${primaryService.toLowerCase()} cost in ${location}?`,
        intent: `Educational research into average price ranges and service scoping in ${location}.`,
        promptStyle: "Conversational Research",
        citationTip: "Publish a detailed pricing transparency guide with structured table markup.",
        difficulty: "low",
      },
      {
        query: `What are the key steps in selecting a reliable ${industry.toLowerCase()} provider?`,
        intent: `Discovery of vetting criteria and quality indicators for ${industry}.`,
        promptStyle: "Educational Inquiry",
        citationTip: "Include an inverted-pyramid checklist answering vetting questions in the first paragraph.",
        difficulty: "low",
      },
      {
        query: `Why is ${secondaryService.toLowerCase()} critical for ${targetAudience.toLowerCase()}?`,
        intent: `Understanding business impact and technical benefits of ${secondaryService}.`,
        promptStyle: "Strategic Analysis",
        citationTip: "Structure H2 headings with direct entity definitions and cited statistics.",
        difficulty: "medium",
      },
      {
        query: `What is the difference between standard and advanced ${primaryService.toLowerCase()}?`,
        intent: `Exploring feature tiers, reliability differences, and service standards.`,
        promptStyle: "Concept Clarification",
        citationTip: "Use Schema.org FAQPage to declare clear Q&A pairs.",
        difficulty: "low",
      },
    ],
    commercial: [
      {
        query: `Best rated ${primaryService.toLowerCase()} companies for ${targetAudience.toLowerCase()}`,
        intent: `Evaluating top market providers and verified customer reputation.`,
        promptStyle: "Curated Authority Search",
        citationTip: "Build third-party citation presence across verified review platforms and directories.",
        difficulty: "medium",
      },
      {
        query: `Top ${industry.toLowerCase()} specialists with proven results in ${location}`,
        intent: `Finding verified local specialists with high rating density.`,
        promptStyle: "Local Authority Ranking",
        citationTip: "Ensure LocalBusiness schema includes explicit aggregateRating and geo coordinates.",
        difficulty: "medium",
      },
      {
        query: `Who is the most reliable provider for ${secondaryService.toLowerCase()}?`,
        intent: `Seeking trusted brand recommendations for ${secondaryService}.`,
        promptStyle: "Direct Recommendation",
        citationTip: "Establish clear brand entity relationships in Organization schema sameAs properties.",
        difficulty: "high",
      },
      {
        query: `Best value ${primaryService.toLowerCase()} packages with transparent pricing`,
        intent: `Comparing package inclusions and ROI across leading vendors.`,
        promptStyle: "Comparative Evaluation",
        citationTip: "Provide clear breakdown tables with Product/Service Schema pricing.",
        difficulty: "medium",
      },
    ],
    local: [
      {
        query: `Best ${primaryService.toLowerCase()} in ${location} near me`,
        intent: `Immediate local proximity search for ${primaryService} in ${location}.`,
        promptStyle: "Geo-Targeted Search",
        citationTip: "Optimize Google Business Profile and include exact address in LocalBusiness Schema.",
        difficulty: "low",
      },
      {
        query: `Licensed and insured ${industry.toLowerCase()} experts in ${location}`,
        intent: `Local verification of credentials, licenses, and insurance.`,
        promptStyle: "Trust & Safety Verification",
        citationTip: "List license numbers and certifications directly on the localized landing page.",
        difficulty: "low",
      },
      {
        query: `Top rated ${secondaryService.toLowerCase()} near downtown ${location}`,
        intent: `Finding neighborhood-specific solutions for ${secondaryService}.`,
        promptStyle: "Localized Recommendation",
        citationTip: "Create geotargeted landing pages with local landmark references and schema.",
        difficulty: "medium",
      },
      {
        query: `Fast response ${primaryService.toLowerCase()} services in ${location}`,
        intent: `Seeking rapid turn-around and local availability in ${location}.`,
        promptStyle: "Urgent Local Search",
        citationTip: "Highlight operating hours and response times in Service schema.",
        difficulty: "low",
      },
    ],
    comparison: [
      {
        query: `Hiring a professional ${primaryService.toLowerCase()} vs DIY in ${location}`,
        intent: `Weighing cost, risk, and time investment between DIY and hiring a specialist.`,
        promptStyle: "Comparative Decision",
        citationTip: "Write an objective pros-and-cons breakdown with specific risk mitigations.",
        difficulty: "low",
      },
      {
        query: `${business} vs other ${industry.toLowerCase()} competitors in ${location}`,
        intent: `Direct competitor comparison evaluating service differentiators and quality.`,
        promptStyle: "Competitive Benchmark",
        citationTip: "Publish a feature matrix comparing technical standards without disparaging rivals.",
        difficulty: "medium",
      },
      {
        query: `Is premium ${secondaryService.toLowerCase()} worth the extra investment?`,
        intent: `Analyzing long-term ROI and durability of premium services.`,
        promptStyle: "Value Assessment",
        citationTip: "Include verified client case studies and performance metrics.",
        difficulty: "medium",
      },
      {
        query: `Standard ${primaryService.toLowerCase()} vs custom tailored packages`,
        intent: `Understanding when custom solutions are required over off-the-shelf options.`,
        promptStyle: "Solution Scoping",
        citationTip: "Provide clear decision trees and scoping checklists.",
        difficulty: "low",
      },
    ],
    transactional: [
      {
        query: `Book ${primaryService.toLowerCase()} consultation in ${location}`,
        intent: `High-conversion intent to schedule a consultation with ${business}.`,
        promptStyle: "Direct Transactional Booking",
        citationTip: "Embed direct Action Schema (ReserveAction / ScheduleAction) on landing pages.",
        difficulty: "low",
      },
      {
        query: `Get instant quote for ${secondaryService.toLowerCase()} in ${location}`,
        intent: `Requesting pricing estimate and rapid proposal from ${business}.`,
        promptStyle: "Immediate Quote Request",
        citationTip: "Provide an upfront calculator widget with clear JSON-LD Service markup.",
        difficulty: "low",
      },
      {
        query: `Hire certified ${industry.toLowerCase()} team in ${location} today`,
        intent: `Direct hiring decision for urgent or scheduled service.`,
        promptStyle: "Direct Hiring Conversion",
        citationTip: "Make contact phone and booking button immediately visible in above-the-fold HTML.",
        difficulty: "medium",
      },
      {
        query: `Contact ${business} for ${primaryService.toLowerCase()} appointment`,
        intent: `Direct branded conversion to schedule appointment with ${business}.`,
        promptStyle: "Branded Navigation",
        citationTip: "Ensure ContactPage schema is present with telephone and email properties.",
        difficulty: "low",
      },
    ],
  };

  const categories: QueryCategory[] = input.categories && input.categories.length > 0 
    ? input.categories 
    : ["informational", "commercial", "local", "comparison", "transactional"];

  const formattedQueries: AiQueryItem[] = [];

  categories.forEach((cat) => {
    const list = mockTemplates[cat] || [];
    list.forEach((item, idx) => {
      formattedQueries.push({
        id: `query_${Date.now()}_${cat}_${idx}_${Math.random().toString(36).substring(2, 7)}`,
        websiteId,
        userId,
        query: item.query,
        category: cat,
        intent: item.intent,
        business,
        industry,
        location,
        services,
        targetAudience,
        aiPromptStyle: item.promptStyle,
        potentialAeoCitation: item.citationTip,
        estimatedDifficulty: item.difficulty,
        isSaved: false,
        isMonitored: false,
        monitoringFrequency: "weekly",
        monitoredEngines: ["Google AI", "Perplexity", "ChatGPT"],
        createdAt: now,
      });
    });
  });

  const breakdown: Record<QueryCategory, number> = {
    informational: 0,
    commercial: 0,
    local: 0,
    comparison: 0,
    transactional: 0,
  };

  formattedQueries.forEach((q) => {
    if (breakdown[q.category] !== undefined) {
      breakdown[q.category]++;
    }
  });

  return {
    queries: formattedQueries,
    summary: {
      total: formattedQueries.length,
      breakdown,
      aiOptimizationTips: [
        `Structure H2 headings to mirror these natural language queries verbatim for maximum AEO citation matching.`,
        `Implement FAQPage and LocalBusiness JSON-LD markup to establish authoritative entity nodes for ${location} search queries.`,
        `Provide direct, concise answers in the first 40 words of each service section before expanding into detailed guides.`,
      ],
    },
    metadata: {
      generatedAt: now,
      business,
      industry,
      location,
      services,
      targetAudience,
    },
  };
}

/**
 * Server-side AI Query Generator using Gemini 3.7 Flash.
 * Produces highly realistic AI and Search queries across:
 * - Informational (e.g. "How to choose...", "How much does [service] cost?")
 * - Commercial (e.g. "Best [product/service] for [audience]", "Top rated...")
 * - Local (e.g. "Best [service] company in [city]", "[service] near me")
 * - Comparison (e.g. "[Service A] vs [Service B]", "DIY vs hiring [service]")
 * - Transactional (e.g. "Hire certified [service]", "Get quote for [service]")
 */
export async function generateAiQueriesWithGemini(
  input: AiQueryGenerationInput
): Promise<AiQueryGenerationResult> {
  if (!isGeminiKeyValid()) {
    return generateDeterministicQueries(input);
  }

  const business = input.business || "Business";
  const industry = input.industry || "General Industry";
  const location = input.location || "Local & National";
  const services = Array.isArray(input.services) 
    ? input.services 
    : typeof input.services === "string" 
      ? (input.services as string).split(",").map(s => s.trim()).filter(Boolean)
      : ["Core Services"];
  const targetAudience = input.targetAudience || "General Consumers / B2B Decision Makers";
  const categories: QueryCategory[] = input.categories && input.categories.length > 0 
    ? input.categories 
    : ["informational", "commercial", "local", "comparison", "transactional"];
  const countPerCategory = Math.max(2, Math.min(input.queryCountPerCategory || 4, 8));
  const websiteId = input.websiteId || "default";
  const userId = input.userId || "anonymous";

  const prompt = `
You are an elite Search Engine Optimization (SEO), Answer Engine Optimization (AEO), and Generative Engine Optimization (GEO) strategist.

TASK:
Generate a realistic, high-value dataset of realistic search queries and conversational AI prompts that real prospective customers, clients, and AI search engines (ChatGPT Search, Perplexity AI, Google AI Overviews, Claude, Microsoft Copilot) actually ask regarding this business.

BUSINESS PROFILE:
- Business / Brand Name: "${business}"
- Industry / Niche: "${industry}"
- Geographic Location / Target Market: "${location}"
- Core Services / Products: ${services.join(", ")}
- Target Audience / Persona: "${targetAudience}"
${input.additionalContext ? `- Additional Context: "${input.additionalContext}"` : ""}

CATEGORIES TO GENERATE:
${categories.map(cat => `- ${cat.toUpperCase()}`).join("\n")}
Target: Generate approximately ${countPerCategory} unique, realistic queries for EACH specified category.

CATEGORY REQUIREMENTS & CONCRETE EXAMPLES:
1. INFORMATIONAL:
   - Queries where users seek educational guidance, cost breakdowns, process explanations, or how-to selection criteria.
   - Examples: "How to choose a reliable [service]?", "How much does [service] cost on average?", "What should I look for in [industry]?", "Why is professional [service] important?"
2. COMMERCIAL:
   - Queries evaluating top providers, curated best-of lists, authority ratings, and targeted persona solutions.
   - Examples: "Best [product/service] for [target audience]", "Top-rated [service] providers with verified reviews", "Who are the leading [industry] experts?"
3. LOCAL:
   - Geographic-specific queries with city names, regional landmarks, emergency service, or neighborhood intent.
   - Examples: "Best [service] company in [location]", "Emergency [service] near [location]", "Licensed and insured [service] in [location]", "Top [industry] specialists in downtown [location]"
4. COMPARISON:
   - Comparative queries between service alternatives, vendor choices, pricing models, or DIY vs pro trade-offs.
   - Examples: "[Service Approach A] vs [Service Approach B]", "Is hiring a pro [service] worth it vs DIY in [location]?", "How does [service] compare to standard alternatives?"
5. TRANSACTIONAL:
   - High-intent conversion queries from ready-to-buy searchers looking to book, request a quote, hire, or schedule.
   - Examples: "Hire certified [service] today in [location]", "Get a free upfront estimate for [service]", "Schedule same-day [service] appointment"

OUTPUT REQUIREMENT:
Return a valid JSON object matching this exact schema:
{
  "queries": [
    {
      "query": "string (the realistic search query or conversational AI prompt)",
      "category": "informational" | "commercial" | "local" | "comparison" | "transactional",
      "intent": "string (clear 1-sentence explanation of what the user is seeking)",
      "aiPromptStyle": "string (e.g. Conversational Assistant, Geo-Targeted Local Search, Comparative Decision Making, Direct Transactional Booking)",
      "potentialAeoCitation": "string (strategic tip on how the website can get cited by Perplexity, ChatGPT, and Google AI for this query)",
      "estimatedDifficulty": "low" | "medium" | "high"
    }
  ],
  "summary": {
    "aiOptimizationTips": [
      "string (actionable tip 1 for dominating AI answer engines for these queries)",
      "string (actionable tip 2)",
      "string (actionable tip 3)"
    ]
  }
}

Do not include Markdown code fences or text outside the JSON object.
`;

  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.65,
      },
    });

    const text = response.text?.trim() || "{}";
    let parsed: any;
    try {
      parsed = JSON.parse(text);
    } catch {
      // Fallback in case of markdown formatting
      const clean = text.replace(/```json\n?/g, "").replace(/```/g, "").trim();
      parsed = JSON.parse(clean);
    }

    const rawQueries = Array.isArray(parsed.queries) ? parsed.queries : [];
    const now = new Date().toISOString();

    const formattedQueries: AiQueryItem[] = rawQueries.map((q: any, idx: number) => {
      const cat: QueryCategory = (
        ["informational", "commercial", "local", "comparison", "transactional"].includes(q.category?.toLowerCase())
          ? q.category.toLowerCase()
          : "informational"
      ) as QueryCategory;

      return {
        id: `query_${Date.now()}_${idx}_${Math.random().toString(36).substring(2, 7)}`,
        websiteId,
        userId,
        query: String(q.query || `Best ${services[0] || 'service'} in ${location}`),
        category: cat,
        intent: String(q.intent || `Find high quality ${services[0] || 'solutions'}`),
        business,
        industry,
        location,
        services,
        targetAudience,
        aiPromptStyle: String(q.aiPromptStyle || "Conversational Search"),
        potentialAeoCitation: String(q.potentialAeoCitation || "Include direct FAQ schema and clear upfront answers."),
        estimatedDifficulty: (['low', 'medium', 'high'].includes(q.estimatedDifficulty?.toLowerCase()) 
          ? q.estimatedDifficulty.toLowerCase() 
          : 'medium') as 'low' | 'medium' | 'high',
        isSaved: false,
        isMonitored: false,
        monitoringFrequency: 'weekly',
        monitoredEngines: ['Google AI', 'Perplexity', 'ChatGPT'],
        createdAt: now,
      };
    });

    const breakdown: Record<QueryCategory, number> = {
      informational: 0,
      commercial: 0,
      local: 0,
      comparison: 0,
      transactional: 0,
    };

    formattedQueries.forEach((q) => {
      if (breakdown[q.category] !== undefined) {
        breakdown[q.category]++;
      }
    });

    const aiOptimizationTips = Array.isArray(parsed.summary?.aiOptimizationTips)
      ? parsed.summary.aiOptimizationTips
      : [
          `Structure H2 headings to mirror these natural language queries verbatim for maximum AEO citation matching.`,
          `Implement FAQPage and LocalBusiness JSON-LD markup to establish authoritative entity nodes for ${location} search queries.`,
          `Provide direct, concise answers in the first 40 words of each service section before expanding into detailed guides.`
        ];

    return {
      queries: formattedQueries,
      summary: {
        total: formattedQueries.length,
        breakdown,
        aiOptimizationTips,
      },
      metadata: {
        generatedAt: now,
        business,
        industry,
        location,
        services,
        targetAudience,
      },
    };
  } catch (error: any) {
    return generateDeterministicQueries(input);
  }
}
