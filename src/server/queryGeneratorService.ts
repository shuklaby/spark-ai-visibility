import { getGeminiClient } from "./geminiService.ts";
import type { 
  AiQueryGenerationInput, 
  AiQueryGenerationResult, 
  AiQueryItem, 
  QueryCategory 
} from "../types/index.ts";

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
  const ai = getGeminiClient();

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
    console.error("AI Query Generator error in Gemini Service:", error);
    throw error;
  }
}
