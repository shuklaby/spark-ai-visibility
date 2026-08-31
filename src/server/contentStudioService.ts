import { GoogleGenAI } from "@google/genai";
import { ContentStudioInputs, GeneratedContentResult } from "../types/index.ts";

const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_key" || apiKey.trim() === "") {
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Clean and parse JSON response from Gemini
 */
function cleanAndParseJson(text: string): any {
  let cleaned = text.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.replace(/^```json\s*/, "").replace(/\s*```$/, "");
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```\s*/, "").replace(/\s*```$/, "");
  }
  return JSON.parse(cleaned);
}

/**
 * Generate high-grade SEO/AEO/GEO content with Gemini 3.7 Flash
 */
export async function generateContentStudioPiece(inputs: ContentStudioInputs): Promise<GeneratedContentResult> {
  const ai = getAiClient();

  const {
    contentType,
    topic,
    business,
    industry,
    targetAudience,
    country,
    location,
    primaryKeyword,
    secondaryKeywords,
    tone,
    wordCount,
  } = inputs;

  const typeLabels: Record<string, string> = {
    blog: "Authoritative Blog Article",
    faq: "Answer Engine FAQ Hub",
    service_page: "High-Converting Service Page",
    product_description: "Product Specification & Benefit Page",
    howto_guide: "Step-by-Step Practical How-to Guide",
    comparison_article: "Objective Head-to-Head Comparison Guide",
    definition_page: "Definitive Concept & Glossary Definition Page",
    case_study: "Data-Backed Case Study & Proof Breakdown",
    meta_title: "High-CTR Meta Title Strategy & Variations",
    meta_description: "Engaging Meta Description Variations",
    location_page: "Geotargeted Localized Entity Page",
  };

  const selectedTypeLabel = typeLabels[contentType] || "Authoritative SEO/AEO Content Piece";

  const systemInstruction = `You are a Principal Search Strategist, Technical Copywriter, and Generative Engine Optimization (AEO/GEO) Architect.
Your task is to write high-density, authoritative content engineered for modern search and AI Answer Engines (Perplexity, ChatGPT Search, Google AI Overviews).

STRICT QUALITY DIRECTIVES:
1. AVOID KEYWORD STUFFING: Integrate the primary and secondary keywords naturally into topical context. Never repeat keywords unnaturally.
2. AVOID FABRICATED CLAIMS: Do not invent fake statistics, false certifications, or simulated research findings. Ground claims in logical industry principles and verifiable operational mechanics.
3. INVERTED PYRAMID STRUCTURE: Begin sections with direct, conclusive, information-rich answers before delving into explanatory nuance.
4. E-E-A-T AUTHORITATIVENESS: Reflect deep domain expertise, clear distinctions, actionable insights, and structured formatting.
5. CLEAN MARKDOWN: Format the main content body with rich markdown: use ## for H2, ### for H3, bullet points, bold key terms, blockquotes, or markdown tables where relevant.`;

  const prompt = `Generate a complete, production-ready content asset for the following parameters:

CONTENT SPECIFICATIONS:
- Format / Content Type: ${selectedTypeLabel} (${contentType})
- Core Topic / Subject: ${topic}
- Business / Brand Name: ${business || "Authoritative Industry Brand"}
- Industry / Niche: ${industry || "Technology & Professional Solutions"}
- Target Audience Persona: ${targetAudience || "Professionals, Decision Makers, & End Users"}
- Target Country: ${country || "Global"}
- Specific Location / Geographic Focus: ${location || "Global / Digital"}
- Primary Target Keyword: ${primaryKeyword || topic}
- Secondary Supporting Keywords: ${secondaryKeywords || "None specified"}
- Tone of Voice: ${tone || "Authoritative & Expert"}
- Target Word Count: ${wordCount || "800 - 1,200 words"}

OUTPUT FORMAT REQUIREMENTS:
You MUST respond with a single valid JSON object containing EXACTLY these keys:
{
  "title": "Compelling, high-CTR SEO title under 60 characters",
  "metaDescription": "Concise, benefit-driven meta description (145-160 characters)",
  "h1": "Main on-page H1 header",
  "headingsOutline": [
    { "level": "h2", "text": "Subheading title" },
    { "level": "h3", "text": "Nested subheading" }
  ],
  "content": "Full markdown body text formatted with proper ## and ### headers, structured paragraphs, lists, bolded concepts, and comprehensive depth satisfying the requested word count.",
  "faqs": [
    {
      "question": "Clear conversational question likely to be asked to AI search engines?",
      "answer": "Direct 2-3 sentence answer using inverted pyramid style with factual resolution."
    }
  ],
  "schemaRecommendation": {
    "type": "Schema.org Type name (e.g. Article, Service, FAQPage, HowTo, Product, etc.)",
    "description": "Why this schema type is recommended for this asset",
    "jsonLdSnippet": "Valid JSON-LD string snippet representing this content"
  },
  "internalLinkingSuggestions": [
    {
      "anchorText": "exact anchor text phrase inside content",
      "targetPageTopic": "topic or page type to link to",
      "contextReason": "why linking here strengthens topical authority"
    }
  ],
  "cta": {
    "headline": "Action-oriented Call to Action headline",
    "description": "Short convincing pitch tailored to the target audience",
    "buttonText": "Action-oriented button label",
    "buttonActionSnippet": "Suggested destination URL or conversion trigger (e.g. /contact, /book-demo, /quote)"
  }
}`;

  if (!ai) {
    // Fallback template if GEMINI_API_KEY is not configured
    return createFallbackContentResult(inputs, selectedTypeLabel);
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        temperature: 0.3,
      },
    });

    const text = response.text || "{}";
    const parsed = cleanAndParseJson(text);

    return {
      title: parsed.title || `${topic} | ${business || "Solutions"}`,
      metaDescription:
        parsed.metaDescription ||
        `Learn everything about ${topic} from ${business || "our team"}. Expert insights, best practices, and actionable strategies.`,
      h1: parsed.h1 || topic,
      headingsOutline: Array.isArray(parsed.headingsOutline)
        ? parsed.headingsOutline
        : [
            { level: "h2", text: `Understanding ${topic}` },
            { level: "h2", text: "Key Benefits & Strategic Advantages" },
            { level: "h2", text: "Implementation Best Practices" },
          ],
      content: parsed.content || `## Overview of ${topic}\n\n${topic} is a vital element for ${industry || "modern organizations"}...`,
      faqs: Array.isArray(parsed.faqs) && parsed.faqs.length > 0
        ? parsed.faqs
        : [
            {
              question: `What is the primary benefit of ${topic}?`,
              answer: `${topic} provides streamlined efficiency and verified authority when executed according to industry standards.`,
            },
          ],
      schemaRecommendation: parsed.schemaRecommendation || {
        type: contentType === "faq" ? "FAQPage" : contentType === "service_page" ? "Service" : "Article",
        description: `Recommended to establish structured entity signals for ${topic}.`,
        jsonLdSnippet: JSON.stringify(
          {
            "@context": "https://schema.org",
            "@type": contentType === "faq" ? "FAQPage" : "Article",
            headline: parsed.title || topic,
          },
          null,
          2
        ),
      },
      internalLinkingSuggestions: Array.isArray(parsed.internalLinkingSuggestions)
        ? parsed.internalLinkingSuggestions
        : [
            {
              anchorText: primaryKeyword || topic,
              targetPageTopic: "Core Solutions Page",
              contextReason: "Strengthens main topic cluster connectivity.",
            },
          ],
      cta: parsed.cta || {
        headline: `Ready to Elevate Your ${topic} Strategy?`,
        description: `Partner with ${business || "our specialists"} for expert implementation and measurable results.`,
        buttonText: "Schedule a Consultation",
        buttonActionSnippet: "/contact",
      },
    };
  } catch (error: any) {
    console.error("Gemini Content Studio Generation Error:", error);
    return createFallbackContentResult(inputs, selectedTypeLabel);
  }
}

/**
 * Fallback generator in case of network or API error
 */
function createFallbackContentResult(inputs: ContentStudioInputs, typeLabel: string): GeneratedContentResult {
  const { topic, business, industry, primaryKeyword, location } = inputs;
  const brand = business || "Enterprise Solutions";
  const geoText = location ? ` in ${location}` : "";

  return {
    title: `${topic} Guide: Strategy & Best Practices | ${brand}`,
    metaDescription: `Discover authoritative insights on ${topic}${geoText}. Explore proven techniques, operational frameworks, and actionable recommendations by ${brand}.`,
    h1: `${topic}: Definitive Guide & Best Practices`,
    headingsOutline: [
      { level: "h2", text: `Executive Summary: The Role of ${topic}` },
      { level: "h2", text: `Core Capabilities and Strategic Framework` },
      { level: "h3", text: `1. Foundational Architecture` },
      { level: "h3", text: `2. Execution & Quality Standards` },
      { level: "h2", text: `Frequently Asked Questions` },
    ],
    content: `## Executive Summary: The Role of ${topic}

${topic} serves as a critical driver of competitive performance and search visibility for **${industry || "modern organizations"}**${geoText}. By establishing structured operational standards, teams can eliminate workflow friction and establish authoritative presence across search platforms and conversational AI answer engines.

---

## Core Capabilities and Strategic Framework

When evaluating ${primaryKeyword || topic}, organizations should focus on verifiable outcomes:

* **Direct Fact Density:** Structuring content with immediate factual answers to satisfy query intent.
* **Topical Completeness:** Addressing foundational prerequisites, edge cases, and actionable methodologies.
* **Algorithmic Disambiguation:** Ensuring clear terminology and entity relationships.

### 1. Foundational Architecture
Establish robust parameters early. Define the core metrics, target audience requirements, and compliance standards before deployment.

### 2. Execution & Quality Standards
Maintain rigorous editorial verification. Ground all statements in demonstrable mechanics rather than speculative or unverified claims.`,
    faqs: [
      {
        question: `How does ${topic} benefit our business?`,
        answer: `${topic} enhances discoverability, aligns internal processes with proven industry standards, and builds sustainable brand trust across digital channels.`,
      },
      {
        question: `What are the essential prerequisites to implement ${topic}?`,
        answer: `Successful implementation requires clear objective alignment, audience persona definition, and structured content formatting.`,
      },
    ],
    schemaRecommendation: {
      type: "Article",
      description: "Applies Article schema markup with entity disambiguation for generative search citations.",
      jsonLdSnippet: JSON.stringify(
        {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: `${topic}: Definitive Guide`,
          author: {
            "@type": "Organization",
            name: brand,
          },
        },
        null,
        2
      ),
    },
    internalLinkingSuggestions: [
      {
        anchorText: primaryKeyword || topic,
        targetPageTopic: "Solutions Overview",
        contextReason: "Establishes topical cluster hierarchy and passes link equity.",
      },
      {
        anchorText: "industry best practices",
        targetPageTopic: "Resource Center",
        contextReason: "Connects sub-topic to broad educational guides.",
      },
    ],
    cta: {
      headline: `Transform Your ${topic} Capabilities Today`,
      description: `Connect with ${brand} specialists to optimize your digital presence and capture high-intent search visibility.`,
      buttonText: "Get Started Now",
      buttonActionSnippet: "/contact",
    },
  };
}
