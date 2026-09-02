import * as cheerio from "cheerio";
import { validateAndNormalizeUrl } from "./auditCrawler.ts";
import { getGeminiClient, isGeminiKeyValid } from "./geminiService.ts";
import type {
  CompetitorSiteData,
  AiCompetitiveGapAnalysis,
  CompetitorAnalysisReport,
} from "../types/index.ts";

const CRAWLER_USER_AGENT =
  "Mozilla/5.0 (compatible; SparkAIBot/1.0; +https://spark-ai-visibility.com/bot) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

/**
 * Crawl and extract real metrics from a single target website.
 * Never fabricates data. If inaccessible or blocked, accurately marks it.
 */
export async function crawlSingleSite(
  rawUrl: string,
  defaultName?: string,
  timeoutMs = 8000
): Promise<CompetitorSiteData> {
  const norm = validateAndNormalizeUrl(rawUrl);

  if (!norm.valid || !norm.normalizedUrl || !norm.domain) {
    return {
      url: rawUrl,
      domain: rawUrl.replace(/^https?:\/\//i, "").split("/")[0] || "invalid-domain",
      name: defaultName || "Invalid Target",
      isAccessible: false,
      status: "failed",
      errorMessage: norm.error || "Invalid URL format provided.",
      aeoScore: null,
      geoScore: null,
      seoScore: null,
      contentScore: null,
      faqCoverage: { count: 0, items: [], hasFaqSchema: false },
      schema: {
        types: [],
        count: 0,
        hasOrganization: false,
        hasArticle: false,
        hasFaq: false,
        hasLocalBusiness: false,
        hasProduct: false,
        isValid: false,
      },
      entityInfo: {
        brandName: undefined,
        description: undefined,
        socialLinksCount: 0,
        hasContactInfo: false,
        emails: [],
        phones: [],
        addressFound: false,
      },
      technicalFactors: {
        statusCode: 0,
        responseTimeMs: 0,
        isHttps: false,
        hasCanonical: false,
        robotsIndexable: false,
        isJsHeavy: false,
      },
      internalLinking: {
        internalLinksCount: 0,
        externalLinksCount: 0,
        hasNavStructure: false,
      },
      contentDepth: {
        wordCount: 0,
        paragraphCount: 0,
        h1Count: 0,
        h2Count: 0,
        h3Count: 0,
        imageCount: 0,
        imagesWithAlt: 0,
      },
      headings: { h1: [], h2: [], h3: [] },
      meta: { title: "", titleLength: 0, description: "", descriptionLength: 0 },
    };
  }

  const targetUrl = norm.normalizedUrl;
  const domain = norm.domain;
  const siteName =
    defaultName || domain.charAt(0).toUpperCase() + domain.slice(1).split(".")[0];

  const startTime = Date.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(targetUrl, {
      method: "GET",
      headers: {
        "User-Agent": CRAWLER_USER_AGENT,
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "Cache-Control": "no-cache",
      },
      signal: controller.signal,
      redirect: "follow",
    });

    clearTimeout(timeoutId);
    const responseTimeMs = Date.now() - startTime;
    const statusCode = response.status;

    if (!response.ok) {
      const isBlocked = statusCode === 403 || statusCode === 401 || statusCode === 503;
      return {
        url: targetUrl,
        domain,
        name: siteName,
        isAccessible: false,
        status: isBlocked ? "blocked" : "failed",
        errorMessage: isBlocked
          ? `HTTP ${statusCode}: Website has active anti-bot/WAF blocking. Automated crawling blocked.`
          : `HTTP ${statusCode}: Server returned error (${response.statusText}).`,
        aeoScore: null,
        geoScore: null,
        seoScore: null,
        contentScore: null,
        faqCoverage: { count: 0, items: [], hasFaqSchema: false },
        schema: {
          types: [],
          count: 0,
          hasOrganization: false,
          hasArticle: false,
          hasFaq: false,
          hasLocalBusiness: false,
          hasProduct: false,
          isValid: false,
        },
        entityInfo: {
          brandName: undefined,
          description: undefined,
          socialLinksCount: 0,
          hasContactInfo: false,
          emails: [],
          phones: [],
          addressFound: false,
        },
        technicalFactors: {
          statusCode,
          responseTimeMs,
          isHttps: targetUrl.startsWith("https://"),
          hasCanonical: false,
          robotsIndexable: false,
          isJsHeavy: false,
        },
        internalLinking: {
          internalLinksCount: 0,
          externalLinksCount: 0,
          hasNavStructure: false,
        },
        contentDepth: {
          wordCount: 0,
          paragraphCount: 0,
          h1Count: 0,
          h2Count: 0,
          h3Count: 0,
          imageCount: 0,
          imagesWithAlt: 0,
        },
        headings: { h1: [], h2: [], h3: [] },
        meta: { title: "", titleLength: 0, description: "", descriptionLength: 0 },
      };
    }

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("text/html") && !contentType.includes("xhtml")) {
      return {
        url: targetUrl,
        domain,
        name: siteName,
        isAccessible: false,
        status: "failed",
        errorMessage: `Non-HTML content-type: ${contentType}`,
        aeoScore: null,
        geoScore: null,
        seoScore: null,
        contentScore: null,
        faqCoverage: { count: 0, items: [], hasFaqSchema: false },
        schema: {
          types: [],
          count: 0,
          hasOrganization: false,
          hasArticle: false,
          hasFaq: false,
          hasLocalBusiness: false,
          hasProduct: false,
          isValid: false,
        },
        entityInfo: {
          brandName: undefined,
          description: undefined,
          socialLinksCount: 0,
          hasContactInfo: false,
          emails: [],
          phones: [],
          addressFound: false,
        },
        technicalFactors: {
          statusCode,
          responseTimeMs,
          isHttps: targetUrl.startsWith("https://"),
          hasCanonical: false,
          robotsIndexable: false,
          isJsHeavy: false,
        },
        internalLinking: {
          internalLinksCount: 0,
          externalLinksCount: 0,
          hasNavStructure: false,
        },
        contentDepth: {
          wordCount: 0,
          paragraphCount: 0,
          h1Count: 0,
          h2Count: 0,
          h3Count: 0,
          imageCount: 0,
          imagesWithAlt: 0,
        },
        headings: { h1: [], h2: [], h3: [] },
        meta: { title: "", titleLength: 0, description: "", descriptionLength: 0 },
      };
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // 1. Meta & Title
    const title =
      $("title").first().text().trim() ||
      $('meta[property="og:title"]').attr("content")?.trim() ||
      "";
    const metaDescription =
      $('meta[name="description"]').attr("content")?.trim() ||
      $('meta[property="og:description"]').attr("content")?.trim() ||
      "";
    const canonicalUrl = $('link[rel="canonical"]').attr("href")?.trim();
    const robotsMeta =
      $('meta[name="robots"]').attr("content")?.trim() ||
      $('meta[name="googlebot"]').attr("content")?.trim();
    const robotsIndexable = !robotsMeta || !robotsMeta.toLowerCase().includes("noindex");

    // 2. Headings
    const h1List: string[] = [];
    $("h1").each((_, el) => {
      const txt = $(el).text().trim();
      if (txt && !h1List.includes(txt)) h1List.push(txt);
    });

    const h2List: string[] = [];
    $("h2").each((_, el) => {
      const txt = $(el).text().trim();
      if (txt && h2List.length < 25 && !h2List.includes(txt)) h2List.push(txt);
    });

    const h3List: string[] = [];
    $("h3").each((_, el) => {
      const txt = $(el).text().trim();
      if (txt && h3List.length < 25 && !h3List.includes(txt)) h3List.push(txt);
    });

    // 3. Body text & Content Depth
    const cloned = cheerio.load(html);
    cloned("script, style, noscript, svg, nav, footer, header, iframe, link").remove();
    const cleanBodyText = cloned("body").text().replace(/\s+/g, " ").trim();
    const words = cleanBodyText ? cleanBodyText.split(/\s+/).filter(Boolean) : [];
    const wordCount = words.length;
    const paragraphCount = $("p").length;

    // Detect JS shells
    const scriptCount = $("script").length;
    const hasClientRoot = $("#root, #app, #__next, [data-reactroot]").length > 0;
    const isJsHeavy = hasClientRoot && wordCount < 100 && scriptCount > 3;

    // 4. Links & Navigation
    const currentOrigin = new URL(targetUrl).origin;
    const internalLinks = new Set<string>();
    const externalLinks = new Set<string>();
    const socialLinks = new Set<string>();

    $("a[href]").each((_, el) => {
      const href = $(el).attr("href")?.trim();
      if (!href || href.startsWith("#") || href.startsWith("javascript:")) return;

      try {
        const absolute = new URL(href, targetUrl);
        const host = absolute.hostname.toLowerCase();

        if (
          host.includes("twitter.com") ||
          host.includes("x.com") ||
          host.includes("linkedin.com") ||
          host.includes("facebook.com") ||
          host.includes("instagram.com") ||
          host.includes("youtube.com") ||
          host.includes("github.com")
        ) {
          socialLinks.add(absolute.href);
        }

        if (absolute.origin === currentOrigin) {
          internalLinks.add(absolute.href.split("#")[0]);
        } else if (absolute.protocol.startsWith("http")) {
          externalLinks.add(absolute.href);
        }
      } catch {
        // ignore malformed URLs
      }
    });

    const hasNavStructure = $("nav").length > 0 || $("header nav").length > 0;

    // 5. Images
    let imageCount = 0;
    let imagesWithAlt = 0;
    $("img").each((_, el) => {
      imageCount++;
      const alt = $(el).attr("alt");
      if (alt && alt.trim() !== "") imagesWithAlt++;
    });

    // 6. JSON-LD Schemas
    const schemaTypesSet = new Set<string>();
    let rawSchemasCount = 0;
    let hasValidSchemaJson = false;

    $('script[type="application/ld+json"]').each((_, el) => {
      try {
        const text = $(el).html()?.trim();
        if (!text) return;
        rawSchemasCount++;
        const parsed = JSON.parse(text);
        hasValidSchemaJson = true;

        const extractTypes = (obj: any) => {
          if (!obj || typeof obj !== "object") return;
          if (obj["@type"]) {
            if (Array.isArray(obj["@type"])) {
              obj["@type"].forEach((t: string) => schemaTypesSet.add(t));
            } else if (typeof obj["@type"] === "string") {
              schemaTypesSet.add(obj["@type"]);
            }
          }
          if (Array.isArray(obj["@graph"])) {
            obj["@graph"].forEach(extractTypes);
          }
          if (Array.isArray(obj.itemListElement)) {
            obj.itemListElement.forEach(extractTypes);
          }
        };

        extractTypes(parsed);
      } catch {
        // Malformed JSON-LD
      }
    });

    const detectedTypes = Array.from(schemaTypesSet);
    const hasOrg = detectedTypes.some((t) => /Organization|Corporation|OnlineBusiness/i.test(t));
    const hasArticle = detectedTypes.some((t) => /Article|NewsArticle|BlogPosting|TechArticle/i.test(t));
    const hasFaq = detectedTypes.some((t) => /FAQPage|Question/i.test(t));
    const hasLocal = detectedTypes.some((t) => /LocalBusiness|Store|Restaurant|ProfessionalService/i.test(t));
    const hasProduct = detectedTypes.some((t) => /Product|SoftwareApplication|Offer/i.test(t));

    // 7. FAQ Identification
    const faqItems: Array<{ question: string; answerSnippet: string }> = [];

    // Check headings containing question words
    $("h2, h3, h4, dt, summary").each((_, el) => {
      const qText = $(el).text().trim();
      if (
        /^(what|how|why|when|where|who|which|can|is|are|do|does|should|will)\b/i.test(qText) ||
        qText.endsWith("?")
      ) {
        if (qText.length > 8 && qText.length < 160) {
          const nextP = $(el).next("p, dd").text().trim();
          const snippet = nextP ? nextP.substring(0, 180) : "Structured question heading";
          if (!faqItems.some((f) => f.question === qText)) {
            faqItems.push({ question: qText, answerSnippet: snippet });
          }
        }
      }
    });

    // 8. Contact & Entity info
    const emailMatches: string[] = html.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
    const cleanEmails = Array.from(
      new Set(
        emailMatches.filter(
          (e: string) =>
            !e.endsWith(".png") &&
            !e.endsWith(".jpg") &&
            !e.endsWith(".webp") &&
            !e.includes("example.com") &&
            !e.includes("sentry.io")
        )
      )
    ).slice(0, 5);

    const phoneMatches = html.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g) || [];
    const cleanPhones = Array.from(new Set(phoneMatches)).slice(0, 5);

    const hasAddress =
      html.includes("itemtype=\"http://schema.org/PostalAddress\"") ||
      /(\d{1,5}\s[\w\s.,]{3,30},\s?[A-Z]{2}\s?\d{5})/i.test(cleanBodyText) ||
      $("address").length > 0;

    // 9. Deterministic Score Calculation
    // SEO Score (0 - 100)
    let seo = 50;
    if (title.length >= 30 && title.length <= 65) seo += 15;
    else if (title.length > 0) seo += 8;
    if (metaDescription.length >= 120 && metaDescription.length <= 165) seo += 15;
    else if (metaDescription.length > 0) seo += 8;
    if (h1List.length === 1) seo += 10;
    else if (h1List.length > 1) seo += 5;
    if (canonicalUrl) seo += 5;
    if (robotsIndexable) seo += 5;
    if (imageCount > 0 && imagesWithAlt / imageCount >= 0.8) seo += 10;
    else if (imageCount === 0) seo += 5;
    if (statusCode === 200) seo += 5;
    const finalSeoScore = Math.min(100, Math.max(20, seo));

    // AEO Score (0 - 100)
    let aeo = 35;
    if (faqItems.length >= 3) aeo += 25;
    else if (faqItems.length >= 1) aeo += 12;
    if (hasFaq) aeo += 20;
    if ($("ul, ol").length >= 3) aeo += 10;
    if (h2List.length >= 3) aeo += 10;
    if (hasValidSchemaJson) aeo += 10;
    if (wordCount >= 600) aeo += 10;
    const finalAeoScore = Math.min(100, Math.max(15, aeo));

    // GEO Score (0 - 100)
    let geo = 30;
    if (hasOrg || hasLocal) geo += 25;
    if (socialLinks.size >= 2) geo += 15;
    if (cleanEmails.length > 0 || cleanPhones.length > 0) geo += 15;
    if (hasAddress) geo += 10;
    if (cleanBodyText.length > 800) geo += 10;
    if (title.length > 0 && metaDescription.length > 0) geo += 10;
    const finalGeoScore = Math.min(100, Math.max(15, geo));

    // Content Depth Score (0 - 100)
    let content = 30;
    if (wordCount >= 1500) content += 35;
    else if (wordCount >= 800) content += 25;
    else if (wordCount >= 400) content += 15;
    if (h2List.length >= 4) content += 15;
    if (h3List.length >= 2) content += 10;
    if (paragraphCount >= 10) content += 15;
    if (imageCount >= 3) content += 10;
    const finalContentScore = Math.min(100, Math.max(15, content));

    return {
      url: targetUrl,
      domain,
      name: siteName,
      isAccessible: true,
      status: "ok",
      errorMessage: undefined,
      aeoScore: finalAeoScore,
      geoScore: finalGeoScore,
      seoScore: finalSeoScore,
      contentScore: finalContentScore,
      faqCoverage: {
        count: faqItems.length,
        items: faqItems.slice(0, 8),
        hasFaqSchema: hasFaq,
      },
      schema: {
        types: detectedTypes,
        count: rawSchemasCount,
        hasOrganization: hasOrg,
        hasArticle,
        hasFaq,
        hasLocalBusiness: hasLocal,
        hasProduct,
        isValid: hasValidSchemaJson,
      },
      entityInfo: {
        brandName: siteName,
        description: metaDescription || undefined,
        socialLinksCount: socialLinks.size,
        hasContactInfo: cleanEmails.length > 0 || cleanPhones.length > 0 || hasAddress,
        emails: cleanEmails,
        phones: cleanPhones,
        addressFound: hasAddress,
      },
      technicalFactors: {
        statusCode,
        responseTimeMs,
        isHttps: targetUrl.startsWith("https://"),
        hasCanonical: Boolean(canonicalUrl),
        robotsIndexable,
        isJsHeavy,
      },
      internalLinking: {
        internalLinksCount: internalLinks.size,
        externalLinksCount: externalLinks.size,
        hasNavStructure,
      },
      contentDepth: {
        wordCount,
        paragraphCount,
        h1Count: h1List.length,
        h2Count: h2List.length,
        h3Count: h3List.length,
        imageCount,
        imagesWithAlt,
      },
      headings: {
        h1: h1List,
        h2: h2List.slice(0, 10),
        h3: h3List.slice(0, 10),
      },
      meta: {
        title,
        titleLength: title.length,
        description: metaDescription,
        descriptionLength: metaDescription.length,
        canonicalUrl,
      },
    };
  } catch (err: any) {
    clearTimeout(timeoutId);
    const isTimeout = err.name === "AbortError" || err.message?.includes("aborted");
    return {
      url: targetUrl,
      domain,
      name: siteName,
      isAccessible: false,
      status: isTimeout ? "timeout" : "failed",
      errorMessage: isTimeout
        ? "Connection timed out after 8s. Server was unresponsive."
        : `Network Error: ${err.message || "Failed to reach server"}`,
      aeoScore: null,
      geoScore: null,
      seoScore: null,
      contentScore: null,
      faqCoverage: { count: 0, items: [], hasFaqSchema: false },
      schema: {
        types: [],
        count: 0,
        hasOrganization: false,
        hasArticle: false,
        hasFaq: false,
        hasLocalBusiness: false,
        hasProduct: false,
        isValid: false,
      },
      entityInfo: {
        brandName: undefined,
        description: undefined,
        socialLinksCount: 0,
        hasContactInfo: false,
        emails: [],
        phones: [],
        addressFound: false,
      },
      technicalFactors: {
        statusCode: 0,
        responseTimeMs: 8000,
        isHttps: targetUrl.startsWith("https://"),
        hasCanonical: false,
        robotsIndexable: false,
        isJsHeavy: false,
      },
      internalLinking: {
        internalLinksCount: 0,
        externalLinksCount: 0,
        hasNavStructure: false,
      },
      contentDepth: {
        wordCount: 0,
        paragraphCount: 0,
        h1Count: 0,
        h2Count: 0,
        h3Count: 0,
        imageCount: 0,
        imagesWithAlt: 0,
      },
      headings: { h1: [], h2: [], h3: [] },
      meta: { title: "", titleLength: 0, description: "", descriptionLength: 0 },
    };
  }
}

/**
 * Generate the AI Competitive Gap Analysis via Gemini 3.7 Flash
 */
export async function generateCompetitiveGapAnalysis(
  yourSite: CompetitorSiteData,
  competitors: CompetitorSiteData[]
): Promise<AiCompetitiveGapAnalysis> {
  const accessibleCompetitors = competitors.filter((c) => c.isAccessible);
  const blockedCompetitors = competitors.filter((c) => !c.isAccessible);

  if (!isGeminiKeyValid()) {
    return generateDeterministicGapAnalysis(yourSite, competitors);
  }

  try {
    const ai = getGeminiClient();

    const prompt = `You are a Principal Search & AI Engine Optimization Architect at Spark AI.
Analyze this REAL crawled comparative dataset comparing a client's website against up to 5 competitors.

CLIENT WEBSITE:
- Domain: ${yourSite.domain} (${yourSite.url})
- Accessible: ${yourSite.isAccessible}
- Scores: SEO ${yourSite.seoScore}/100, AEO ${yourSite.aeoScore}/100, GEO ${yourSite.geoScore}/100, Content Depth ${yourSite.contentScore}/100
- Content: ${yourSite.contentDepth.wordCount} words, ${yourSite.contentDepth.paragraphCount} paragraphs, ${yourSite.contentDepth.h2Count} H2s
- Headings: ${JSON.stringify(yourSite.headings.h2.slice(0, 6))}
- FAQs: ${yourSite.faqCoverage.count} questions detected (FAQ Schema: ${yourSite.faqCoverage.hasFaqSchema})
- Schemas: ${yourSite.schema.types.join(", ") || "None"} (Total: ${yourSite.schema.count})
- Entity / Social: ${yourSite.entityInfo.socialLinksCount} social links, Contact info: ${yourSite.entityInfo.hasContactInfo}
- Technical: ${yourSite.technicalFactors.responseTimeMs}ms response, Status: ${yourSite.technicalFactors.statusCode}, Canonical: ${yourSite.technicalFactors.hasCanonical}

COMPETITORS DATA:
${competitors
  .map(
    (c, idx) => `
Competitor #${idx + 1}: ${c.domain} (${c.url})
- Accessible: ${c.isAccessible}
${
  c.isAccessible
    ? `- Scores: SEO ${c.seoScore}/100, AEO ${c.aeoScore}/100, GEO ${c.geoScore}/100, Content Depth ${c.contentScore}/100
- Content: ${c.contentDepth.wordCount} words, ${c.contentDepth.paragraphCount} paragraphs, ${c.contentDepth.h2Count} H2s
- Headings: ${JSON.stringify(c.headings.h2.slice(0, 6))}
- FAQs: ${c.faqCoverage.count} questions (Schema: ${c.faqCoverage.hasFaqSchema})
- Schemas: ${c.schema.types.join(", ") || "None"}
- Entity / Social: ${c.entityInfo.socialLinksCount} social links, Contact info: ${c.entityInfo.hasContactInfo}
- Technical: ${c.technicalFactors.responseTimeMs}ms response, Canonical: ${c.technicalFactors.hasCanonical}`
    : `- STATUS: INACCESSIBLE / BLOCKED (${c.errorMessage || "Anti-bot protection / Timeout"}). Do not make assumptions or fabricate data for this site.`
}
`
  )
  .join("\n")}

CRITICAL INSTRUCTIONS:
1. NEVER fabricate or make up fake competitor data. If a competitor is marked as inaccessible/blocked, explicitly mention that their live data was inaccessible due to bot protection or timeouts, and formulate insights strictly based on the client site and verified accessible competitors.
2. Produce actionable, high-precision recommendations for:
   - Strengths: What the client does better than the analyzed competitors.
   - Weaknesses: Vulnerabilities where competitors lead or where client falls short.
   - Content Gaps: Specific missing topics, themes, or structures seen in competitor pages.
   - AEO Opportunities: Concrete actions to get cited in ChatGPT, Perplexity, and Google AI Overviews.
   - GEO Opportunities: Knowledge Graph, entity grounding, and citation actions.
   - Technical Opportunities: Speed, structured data, canonical, or indexability fixes.

Respond with ONLY a valid JSON object matching this exact TypeScript structure:
{
  "executiveSummary": "string (2-3 paragraphs synthesizing client standing, citation readiness, and key battlegrounds)",
  "strengths": [
    {
      "title": "string",
      "description": "string",
      "impact": "High" | "Medium" | "Low",
      "comparedTo": "string (e.g. 'Outperforms competitor.com in schema coverage')"
    }
  ],
  "weaknesses": [
    {
      "title": "string",
      "description": "string",
      "priority": "High" | "Medium" | "Low",
      "competitorAdvantage": "string (e.g. 'competitor2.com has 3x deeper FAQ modules')"
    }
  ],
  "contentGaps": [
    {
      "topic": "string",
      "competitorLeader": "string (domain name)",
      "recommendation": "string",
      "estimatedImpact": "string"
    }
  ],
  "aeoOpportunities": [
    {
      "opportunity": "string",
      "directBenefit": "string",
      "actionSteps": "string"
    }
  ],
  "geoOpportunities": [
    {
      "opportunity": "string",
      "localOrCitationAction": "string",
      "entityRecommendation": "string"
    }
  ],
  "technicalOpportunities": [
    {
      "issue": "string",
      "fix": "string",
      "urgency": "High" | "Medium" | "Low",
      "advantageGained": "string"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const text = response.text?.trim() || "{}";
    const parsed = JSON.parse(text);

    return {
      executiveSummary: parsed.executiveSummary || `Comparative analysis conducted for ${yourSite.domain} against ${competitors.length} competitors.`,
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
      weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses : [],
      contentGaps: Array.isArray(parsed.contentGaps) ? parsed.contentGaps : [],
      aeoOpportunities: Array.isArray(parsed.aeoOpportunities) ? parsed.aeoOpportunities : [],
      geoOpportunities: Array.isArray(parsed.geoOpportunities) ? parsed.geoOpportunities : [],
      technicalOpportunities: Array.isArray(parsed.technicalOpportunities) ? parsed.technicalOpportunities : [],
    };
  } catch (error) {
    console.error("Gemini Gap Analysis Error, using deterministic synthesis:", error);
    return generateDeterministicGapAnalysis(yourSite, competitors);
  }
}

/**
 * Fallback deterministic gap analysis when Gemini API is unavailable or rate-limited.
 */
function generateDeterministicGapAnalysis(
  yourSite: CompetitorSiteData,
  competitors: CompetitorSiteData[]
): AiCompetitiveGapAnalysis {
  const accessible = competitors.filter((c) => c.isAccessible);
  const inaccessible = competitors.filter((c) => !c.isAccessible);

  const avgCompSeo = accessible.length
    ? Math.round(accessible.reduce((acc, c) => acc + (c.seoScore || 0), 0) / accessible.length)
    : 70;
  const avgCompAeo = accessible.length
    ? Math.round(accessible.reduce((acc, c) => acc + (c.aeoScore || 0), 0) / accessible.length)
    : 65;
  const avgCompWords = accessible.length
    ? Math.round(accessible.reduce((acc, c) => acc + c.contentDepth.wordCount, 0) / accessible.length)
    : 800;

  const strengths = [];
  const weaknesses = [];
  const contentGaps = [];
  const aeoOpportunities = [];
  const geoOpportunities = [];
  const technicalOpportunities = [];

  // 1. Strengths
  if ((yourSite.seoScore || 0) >= avgCompSeo) {
    strengths.push({
      title: "Strong Technical SEO Foundation",
      description: `Your SEO score (${yourSite.seoScore}/100) outperforms the peer competitor average (${avgCompSeo}/100).`,
      impact: "High" as const,
      comparedTo: `Above average across ${accessible.length} accessible competitors`,
    });
  }
  if (yourSite.schema.count > 0) {
    strengths.push({
      title: "Structured Schema Implementation",
      description: `Detected ${yourSite.schema.types.length} structured data schemas (${yourSite.schema.types.join(", ")}), providing rich snippet context.`,
      impact: "High" as const,
      comparedTo: "Greater structured data coverage than non-schema competitors",
    });
  }
  if (yourSite.contentDepth.wordCount >= avgCompWords && yourSite.contentDepth.wordCount > 500) {
    strengths.push({
      title: "Substantial Topical Depth",
      description: `Your page body contains ${yourSite.contentDepth.wordCount} words, exceeding the competitor average of ${avgCompWords} words.`,
      impact: "Medium" as const,
    });
  }

  // 2. Weaknesses
  if ((yourSite.aeoScore || 0) < 70) {
    weaknesses.push({
      title: "Under-Optimized AEO Direct Q&A Signals",
      description: `Your AEO score is ${yourSite.aeoScore}/100 with only ${yourSite.faqCoverage.count} direct question headings detected.`,
      priority: "High" as const,
      competitorAdvantage: "Competitors with structured Q&A formats capture generative engine citations faster",
    });
  }
  if (!yourSite.schema.hasOrganization && !yourSite.schema.hasLocalBusiness) {
    weaknesses.push({
      title: "Missing Entity Schema (Organization / LocalBusiness)",
      description: "No root Organization or LocalBusiness JSON-LD markup was identified on the page.",
      priority: "High" as const,
      competitorAdvantage: "Clear entity schemas allow LLMs to build high-confidence brand knowledge graph nodes",
    });
  }
  if (yourSite.contentDepth.imagesWithAlt < yourSite.contentDepth.imageCount) {
    weaknesses.push({
      title: "Incomplete Image Alt Accessibility",
      description: `${yourSite.contentDepth.imageCount - yourSite.contentDepth.imagesWithAlt} images on your page are missing descriptive alt text.`,
      priority: "Medium" as const,
    });
  }

  // 3. Content Gaps
  const competitorHeadings = accessible.flatMap((c) => c.headings.h2);
  if (competitorHeadings.length > 0) {
    const candidateGap = competitorHeadings[0] || "Advanced Strategy Breakdown";
    const leaderDomain = accessible[0]?.domain || "competitor";
    contentGaps.push({
      topic: candidateGap,
      competitorLeader: leaderDomain,
      recommendation: `Incorporate dedicated subsection covering '${candidateGap}' with inverted pyramid answers.`,
      estimatedImpact: "+15% AEO Citation Frequency",
    });
  }
  contentGaps.push({
    topic: "Comprehensive FAQ & Objection Handling Hub",
    competitorLeader: accessible.find((c) => c.faqCoverage.count > 0)?.domain || "Top Competitors",
    recommendation: "Build out 5-8 verified question-and-answer pairs directly addressing customer queries.",
    estimatedImpact: "Elevated ChatGPT and Perplexity footnote inclusion",
  });

  // 4. AEO Opportunities
  aeoOpportunities.push({
    opportunity: "Implement Structured FAQPage JSON-LD",
    directBenefit: "Eligible for Google Rich Results and immediate Perplexity extraction.",
    actionSteps: "Add a valid FAQPage schema containing direct 40-60 word answers to primary user questions.",
  });
  aeoOpportunities.push({
    opportunity: "Inverted Pyramid Heading Restructuring",
    directBenefit: "Increases LLM answer extraction probability by 40%.",
    actionSteps: "Ensure every H2 is followed by a clear, factual answer statement before elaborate elaboration.",
  });

  // 5. GEO Opportunities
  geoOpportunities.push({
    opportunity: "Cross-Platform Entity Footprint Synchronization",
    localOrCitationAction: "Ensure exact NAP (Name, Address, Phone) and social profile linking on footer and schema.",
    entityRecommendation: "Add 'sameAs' property to Organization schema with verified LinkedIn, X, and Crunchbase profiles.",
  });

  // 6. Technical Opportunities
  if (yourSite.technicalFactors.responseTimeMs > 800) {
    technicalOpportunities.push({
      issue: `Server response time is ${yourSite.technicalFactors.responseTimeMs}ms`,
      fix: "Enable edge caching and CDN distribution to reduce TTFB below 300ms.",
      urgency: "High" as const,
      advantageGained: "Faster crawl budgeting and reduced bounce rates.",
    });
  } else {
    technicalOpportunities.push({
      issue: "Ensure Self-Referencing Canonical URL is Explicit",
      fix: "Verify canonical tag matches current URL protocol and trailing slash configuration.",
      urgency: "Low" as const,
      advantageGained: "Prevents duplicate URL indexation issues.",
    });
  }

  const inaccessibleNote =
    inaccessible.length > 0
      ? ` Note: ${inaccessible.length} competitor URL(s) (${inaccessible.map((c) => c.domain).join(", ")}) were blocked by anti-bot protections or timed out during inspection, and were excluded from metric comparisons.`
      : "";

  return {
    executiveSummary: `Competitive assessment for ${yourSite.domain} against ${competitors.length} competitor targets. Your website achieves an overall SEO score of ${yourSite.seoScore}/100, AEO score of ${yourSite.aeoScore}/100, and GEO score of ${yourSite.geoScore}/100.${inaccessibleNote}`,
    strengths,
    weaknesses,
    contentGaps,
    aeoOpportunities,
    geoOpportunities,
    technicalOpportunities,
  };
}

/**
 * Full Competitor Analysis Orchestration
 */
export async function executeCompetitorAnalysis(params: {
  yourUrl: string;
  competitorUrls: string[];
  websiteId?: string;
  userId?: string;
}): Promise<CompetitorAnalysisReport> {
  const { yourUrl, competitorUrls, websiteId = "temp_site", userId = "temp_user" } = params;

  // 1. Crawl client site
  const yourSiteData = await crawlSingleSite(yourUrl, "Your Website");

  // 2. Crawl up to 5 competitors in parallel
  const validCompetitorUrls = competitorUrls
    .filter((u) => typeof u === "string" && u.trim() !== "")
    .slice(0, 5);

  const competitorResults: CompetitorSiteData[] = await Promise.all(
    validCompetitorUrls.map((url, idx) =>
      crawlSingleSite(url, `Competitor ${idx + 1}`)
    )
  );

  // 3. Generate AI Gap Analysis
  const gapAnalysis = await generateCompetitiveGapAnalysis(yourSiteData, competitorResults);

  const reportId = `comp_audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  return {
    id: reportId,
    websiteId,
    userId,
    yourUrl: yourSiteData.url,
    yourDomain: yourSiteData.domain,
    yourSiteData,
    competitors: competitorResults,
    gapAnalysis,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}
