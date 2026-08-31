import { GoogleGenAI } from "@google/genai";
import { executeLiveWebsiteAudit } from "./auditCrawler.ts";
import type { AuditResult } from "../types/index.ts";

let aiInstance: GoogleGenAI | null = null;

/**
 * Lazily initialize and retrieve the server-side Gemini client.
 * Strictly reads from process.env.GEMINI_API_KEY.
 */
export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_key" || apiKey.trim() === "") {
    const error = new Error("GEMINI_API_KEY is not configured in the server environment. Please set GEMINI_API_KEY in your environment variables/secrets.");
    (error as any).code = "MISSING_GEMINI_API_KEY";
    (error as any).status = 503;
    throw error;
  }

  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey: apiKey.trim(),
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }

  return aiInstance;
}

/**
 * Standardized error classifier for Gemini API operations
 */
export function parseGeminiError(error: any): { status: number; message: string; code: string } {
  const msg = error?.message || String(error);
  const status = error?.status || error?.statusCode;

  if (error?.code === "MISSING_GEMINI_API_KEY" || msg.includes("GEMINI_API_KEY is not configured")) {
    return {
      status: 503,
      message: "GEMINI_API_KEY is missing in server environment variables. Please add your GEMINI_API_KEY in Settings/Secrets.",
      code: "MISSING_GEMINI_API_KEY",
    };
  }

  if (status === 429 || msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED") || msg.toLowerCase().includes("quota") || msg.toLowerCase().includes("rate limit")) {
    return {
      status: 429,
      message: "Gemini API rate limit or quota exceeded. Please retry your request in a few moments.",
      code: "RATE_LIMIT_EXCEEDED",
    };
  }

  if (status === 401 || status === 403 || msg.includes("API_KEY_INVALID") || msg.includes("PERMISSION_DENIED") || msg.includes("key not valid")) {
    return {
      status: 401,
      message: "Provided GEMINI_API_KEY is invalid or lacks necessary permissions.",
      code: "INVALID_API_KEY",
    };
  }

  if (status === 400 || msg.includes("INVALID_ARGUMENT")) {
    return {
      status: 400,
      message: `Invalid request payload: ${msg}`,
      code: "INVALID_REQUEST",
    };
  }

  return {
    status: 500,
    message: msg || "An unexpected error occurred during execution.",
    code: "AUDIT_EXECUTION_ERROR",
  };
}

export interface AuditPayload {
  url: string;
  websiteId?: string;
  userId?: string;
  domain?: string;
}

export interface GenerationPayload {
  task: "schema" | "aeo_content" | "geo_snippet" | "audit" | string;
  context?: any;
  url?: string;
  prompt?: string;
}

/**
 * Execute real website crawl and synthesize results with Gemini 3.7 Flash AI
 */
export async function runWebsiteAudit(payload: AuditPayload): Promise<AuditResult> {
  const { url, websiteId, userId } = payload;
  if (!url || typeof url !== "string") {
    const error = new Error("A valid website 'url' parameter is required.");
    (error as any).status = 400;
    (error as any).code = "INVALID_REQUEST";
    throw error;
  }

  // 1. Run live website crawl and algorithmic scoring engine
  const liveAudit = await executeLiveWebsiteAudit(url, websiteId, userId);

  // 2. If Gemini API key is available, enhance with AI Strategic Synthesis
  const hasGemini = Boolean(
    process.env.GEMINI_API_KEY &&
    process.env.GEMINI_API_KEY !== "your_key" &&
    process.env.GEMINI_API_KEY.trim() !== ""
  );

  if (!hasGemini) {
    return liveAudit;
  }

  try {
    const ai = getGeminiClient();
    const crawlContext = {
      domain: liveAudit.domain,
      url: liveAudit.url,
      overallScore: liveAudit.overallScore,
      scores: {
        aeo: liveAudit.aeoScore,
        geo: liveAudit.geoScore,
        seo: liveAudit.seoScore,
        technical: liveAudit.technicalScore,
        schema: liveAudit.schemaScore,
        entity: liveAudit.entityBrandScore,
      },
      title: liveAudit.extractedSignals.metaTitle,
      metaDescription: liveAudit.extractedSignals.metaDescription,
      h1: liveAudit.extractedSignals.h1List,
      h2: liveAudit.extractedSignals.h2List.slice(0, 10),
      detectedSchemas: liveAudit.extractedSignals.schemaTypes,
      aiBotsAllowed: liveAudit.extractedSignals.aiBotsAllowed,
      isJsHeavy: liveAudit.extractedSignals.isJsHeavy,
      crawledPagesCount: liveAudit.crawledPages.length,
      detectedIssues: [
        ...liveAudit.criticalIssues.map((i) => `CRITICAL: ${i.title} - ${i.description}`),
        ...liveAudit.warnings.map((w) => `WARNING: ${w.title} - ${w.description}`),
      ],
    };

    const prompt = `You are a Principal AI Search & Generative Engine Optimization (GEO/AEO) Consultant.
A live website crawl of "${liveAudit.url}" has just produced the following real technical and content findings:
${JSON.stringify(crawlContext, null, 2)}

Provide an expert AI search diagnosis.
Respond strictly with valid JSON conforming to this schema:
{
  "aiExecutiveSummary": "Deep, actionable 3-sentence summary analyzing brand visibility in Perplexity, ChatGPT Search, and Google AI Overviews based on the actual crawl data",
  "aiStrengths": ["Specific strength grounded in crawl data", "Another specific strength"],
  "aiWeaknesses": ["Specific vulnerability in LLM visibility", "Another specific weakness"],
  "prioritizedRecommendations": [
    {
      "title": "Clear action title",
      "category": "AEO" | "GEO" | "SEO" | "Schema",
      "impact": "High" | "Medium" | "Low",
      "description": "Specific tactical implementation guidance for this exact domain"
    }
  ]
}`;

    const aiRes = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const text = aiRes.text || "{}";
    let aiParsed: any = {};
    try {
      aiParsed = JSON.parse(text);
    } catch {
      const match = text.match(/\{[\s\S]*\}/);
      if (match) aiParsed = JSON.parse(match[0]);
    }

    if (aiParsed.aiExecutiveSummary) {
      liveAudit.summary = aiParsed.aiExecutiveSummary;
    }
    if (Array.isArray(aiParsed.aiStrengths) && aiParsed.aiStrengths.length > 0) {
      liveAudit.strengths = aiParsed.aiStrengths;
    }
    if (Array.isArray(aiParsed.aiWeaknesses) && aiParsed.aiWeaknesses.length > 0) {
      liveAudit.weaknesses = aiParsed.aiWeaknesses;
    }
    if (Array.isArray(aiParsed.prioritizedRecommendations) && aiParsed.prioritizedRecommendations.length > 0) {
      liveAudit.recommendations = aiParsed.prioritizedRecommendations;
    }
    liveAudit.source = "crawler_and_gemini";

    return liveAudit;
  } catch (geminiError) {
    console.warn("Gemini AI synthesis skipped, using direct crawler findings:", geminiError);
    return liveAudit;
  }
}

/**
 * Execute Schema or AEO Content Studio generation using Gemini 3.7 Flash
 */
export async function runContentGeneration(payload: GenerationPayload) {
  const { task, context = {}, url = "https://example.com", prompt: customPrompt } = payload;
  const ai = getGeminiClient();

  let prompt = "";
  if (customPrompt) {
    prompt = customPrompt;
  } else if (task === "schema") {
    prompt = `Generate production-ready, highly complete Schema.org JSON-LD markup for website: ${url}.
Schema Type: ${context.type || "Organization and WebSite"}
Details: ${JSON.stringify(context)}

Include appropriate @context, @type, @id, name, url, sameAs, and entity relationships to maximize knowledge graph discovery by AI search engines.
Provide ONLY the JSON-LD string inside standard code formatting without commentary.`;
  } else if (task === "aeo_content") {
    prompt = `You are an expert Answer Engine Optimization (AEO) copywriter.
Generate an inverted-pyramid, highly factual Q&A knowledge block and semantic snippet for:
Target Website: ${url}
Topic/Instructions: ${typeof context === "string" ? context : context.topic || JSON.stringify(context)}

Structure requirements:
1. Direct Resolution: Give the single definitive answer in the first 40-50 words.
2. Core Proof Points: 3-4 bullet points highlighting verified facts and entities.
3. Entity Context: Specific names, metrics, and relationships formatted for ChatGPT Search and Perplexity citations.`;
  } else {
    prompt = `Provide actionable optimization and AI search insights for:
Website: ${url}
Context: ${JSON.stringify(context)}`;
  }

  const response = await ai.models.generateContent({
    model: "gemini-3.7-flash",
    contents: prompt,
    config: {
      temperature: 0.3,
    },
  });

  return {
    success: true,
    result: response.text || "",
    model: "gemini-3.7-flash",
  };
}

/**
 * Universal Gemini endpoint handler for custom prompts
 */
export async function runGenericGemini(options: {
  prompt: string;
  systemInstruction?: string;
  model?: string;
  responseMimeType?: string;
  temperature?: number;
}) {
  const { prompt, systemInstruction, model = "gemini-3.7-flash", responseMimeType, temperature } = options;

  if (!prompt || typeof prompt !== "string") {
    const error = new Error("A non-empty 'prompt' string is required.");
    (error as any).status = 400;
    (error as any).code = "INVALID_REQUEST";
    throw error;
  }

  const ai = getGeminiClient();

  const response = await ai.models.generateContent({
    model: model === "gemini-3.7-flash" ? "gemini-3.7-flash" : model,
    contents: prompt,
    config: {
      ...(systemInstruction ? { systemInstruction } : {}),
      ...(responseMimeType ? { responseMimeType } : {}),
      ...(typeof temperature === "number" ? { temperature } : {}),
    },
  });

  return {
    success: true,
    text: response.text || "",
    model,
  };
}
