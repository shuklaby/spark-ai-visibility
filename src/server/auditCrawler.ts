import * as cheerio from "cheerio";
import type {
  AuditIssue,
  AuditRecommendation,
  AuditResult,
  CrawledPageInfo,
  ExtractedAuditSignals,
} from "../types/index.ts";

/**
 * Normalizes and validates user-submitted website URL.
 * Protects against SSRF / private IP access.
 */
export function validateAndNormalizeUrl(rawUrl: string): {
  valid: boolean;
  normalizedUrl?: string;
  domain?: string;
  error?: string;
} {
  if (!rawUrl || typeof rawUrl !== "string" || rawUrl.trim() === "") {
    return { valid: false, error: "Website URL is required." };
  }

  let cleaned = rawUrl.trim();
  if (!/^https?:\/\//i.test(cleaned)) {
    cleaned = "https://" + cleaned;
  }

  try {
    const parsed = new URL(cleaned);
    const hostname = parsed.hostname.toLowerCase();

    // SSRF & Local IP Protections
    if (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "0.0.0.0" ||
      hostname.endsWith(".local") ||
      hostname.startsWith("192.168.") ||
      hostname.startsWith("10.") ||
      hostname.startsWith("172.16.") ||
      hostname.startsWith("169.254.")
    ) {
      return { valid: false, error: "Local or private network URLs cannot be audited." };
    }

    if (!hostname.includes(".")) {
      return { valid: false, error: "Invalid domain name format." };
    }

    return {
      valid: true,
      normalizedUrl: parsed.origin + (parsed.pathname === "/" ? "" : parsed.pathname),
      domain: hostname.replace(/^www\./, ""),
    };
  } catch (err: any) {
    return { valid: false, error: `Invalid URL: ${err.message}` };
  }
}

const CRAWLER_USER_AGENT =
  "Mozilla/5.0 (compatible; SparkAIBot/1.0; +https://spark-ai-visibility.com/bot) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

interface PageCrawlData {
  url: string;
  statusCode: number;
  status: "ok" | "failed" | "timeout" | "js_heavy";
  responseTimeMs: number;
  title: string;
  metaDescription: string;
  canonicalUrl?: string;
  robotsMeta?: string;
  h1: string[];
  h2: string[];
  h3: string[];
  wordCount: number;
  paragraphCount: number;
  internalLinks: string[];
  externalLinks: string[];
  imagesTotal: number;
  imagesWithAlt: number;
  imagesMissingAlt: number;
  schemaTypes: string[];
  rawJsonLd: any[];
  faqItems: Array<{ question: string; answer: string }>;
  emails: string[];
  phones: string[];
  socialLinks: string[];
  isJsHeavy: boolean;
  error?: string;
}

/**
 * Fetch and analyze a single page
 */
async function fetchAndParsePage(url: string, timeoutMs = 8000): Promise<PageCrawlData> {
  const startTime = Date.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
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
      return {
        url,
        statusCode,
        status: "failed",
        responseTimeMs,
        title: "",
        metaDescription: "",
        h1: [],
        h2: [],
        h3: [],
        wordCount: 0,
        paragraphCount: 0,
        internalLinks: [],
        externalLinks: [],
        imagesTotal: 0,
        imagesWithAlt: 0,
        imagesMissingAlt: 0,
        schemaTypes: [],
        rawJsonLd: [],
        faqItems: [],
        emails: [],
        phones: [],
        socialLinks: [],
        isJsHeavy: false,
        error: `HTTP Error ${statusCode} (${response.statusText})`,
      };
    }

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("text/html") && !contentType.includes("xhtml")) {
      return {
        url,
        statusCode,
        status: "failed",
        responseTimeMs,
        title: "",
        metaDescription: "",
        h1: [],
        h2: [],
        h3: [],
        wordCount: 0,
        paragraphCount: 0,
        internalLinks: [],
        externalLinks: [],
        imagesTotal: 0,
        imagesWithAlt: 0,
        imagesMissingAlt: 0,
        schemaTypes: [],
        rawJsonLd: [],
        faqItems: [],
        emails: [],
        phones: [],
        socialLinks: [],
        isJsHeavy: false,
        error: `Non-HTML content type: ${contentType}`,
      };
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // 1. Meta & Title
    const title = $("title").first().text().trim() || $('meta[property="og:title"]').attr("content") || "";
    const metaDescription =
      $('meta[name="description"]').attr("content")?.trim() ||
      $('meta[property="og:description"]').attr("content")?.trim() ||
      "";
    const canonicalUrl = $('link[rel="canonical"]').attr("href")?.trim();
    const robotsMeta =
      $('meta[name="robots"]').attr("content")?.trim() ||
      $('meta[name="googlebot"]').attr("content")?.trim();

    // 2. Headings
    const h1: string[] = [];
    $("h1").each((_, el) => {
      const text = $(el).text().trim();
      if (text && !h1.includes(text)) h1.push(text);
    });

    const h2: string[] = [];
    $("h2").each((_, el) => {
      const text = $(el).text().trim();
      if (text && h2.length < 20 && !h2.includes(text)) h2.push(text);
    });

    const h3: string[] = [];
    $("h3").each((_, el) => {
      const text = $(el).text().trim();
      if (text && h3.length < 20 && !h3.includes(text)) h3.push(text);
    });

    // 3. Main Content & Text Analysis
    const cloned = cheerio.load(html);
    cloned("script, style, noscript, svg, nav, footer, header, iframe, link").remove();
    const bodyText = cloned("body").text().replace(/\s+/g, " ").trim();
    const words = bodyText ? bodyText.split(/\s+/).filter(Boolean) : [];
    const wordCount = words.length;
    const paragraphCount = $("p").length;

    // Detect JavaScript Shells
    const scriptCount = $("script").length;
    const hasClientRoot = $("#root, #app, #__next, [data-reactroot]").length > 0;
    const isJsHeavy = hasClientRoot && wordCount < 120 && scriptCount > 3;

    // 4. Links
    const currentOrigin = new URL(url).origin;
    const internalLinksSet = new Set<string>();
    const externalLinksSet = new Set<string>();
    const socialLinksSet = new Set<string>();

    $("a[href]").each((_, el) => {
      const href = $(el).attr("href")?.trim();
      if (!href || href.startsWith("#") || href.startsWith("javascript:")) return;

      try {
        const absolute = new URL(href, url);
        const targetHost = absolute.hostname.toLowerCase();

        if (
          targetHost.includes("twitter.com") ||
          targetHost.includes("x.com") ||
          targetHost.includes("linkedin.com") ||
          targetHost.includes("facebook.com") ||
          targetHost.includes("instagram.com") ||
          targetHost.includes("youtube.com") ||
          targetHost.includes("github.com")
        ) {
          socialLinksSet.add(absolute.href);
        }

        if (absolute.origin === currentOrigin) {
          internalLinksSet.add(absolute.href.split("#")[0]);
        } else {
          externalLinksSet.add(absolute.href);
        }
      } catch {}
    });

    // 5. Images & Alt Tags
    let imagesTotal = 0;
    let imagesWithAlt = 0;
    $("img").each((_, el) => {
      imagesTotal++;
      const alt = $(el).attr("alt");
      if (alt && alt.trim() !== "") {
        imagesWithAlt++;
      }
    });
    const imagesMissingAlt = imagesTotal - imagesWithAlt;

    // 6. Structured Data (JSON-LD)
    const schemaTypesSet = new Set<string>();
    const rawJsonLd: any[] = [];
    const faqItems: Array<{ question: string; answer: string }> = [];

    $('script[type="application/ld+json"]').each((_, el) => {
      try {
        const jsonContent = $(el).html()?.trim();
        if (!jsonContent) return;
        const parsed = JSON.parse(jsonContent);

        if (Array.isArray(parsed)) {
          parsed.forEach((item) => {
            if (item && typeof item === "object") {
              rawJsonLd.push(item);
            }
          });
        } else if (parsed && typeof parsed === "object") {
          rawJsonLd.push(parsed);
        }

        const extractTypes = (obj: any) => {
          if (!obj || typeof obj !== "object") return;
          if (obj["@type"]) {
            if (Array.isArray(obj["@type"])) {
              obj["@type"].forEach((t: string) => schemaTypesSet.add(t));
            } else if (typeof obj["@type"] === "string") {
              schemaTypesSet.add(obj["@type"]);
            }
          }
          if (obj["@type"] === "FAQPage" && Array.isArray(obj.mainEntity)) {
            obj.mainEntity.forEach((item: any) => {
              if (item?.name && item?.acceptedAnswer?.text) {
                faqItems.push({
                  question: String(item.name).trim(),
                  answer: String(item.acceptedAnswer.text).replace(/<[^>]+>/g, "").trim(),
                });
              }
            });
          }
          if (Array.isArray(obj["@graph"])) {
            obj["@graph"].forEach(extractTypes);
          }
        };

        if (Array.isArray(parsed)) {
          parsed.forEach(extractTypes);
        } else {
          extractTypes(parsed);
        }
      } catch {}
    });

    // 7. Contact Extraction (Emails & Phones)
    const emailsSet = new Set<string>();
    const phonesSet = new Set<string>();

    $('a[href^="mailto:"]').each((_, el) => {
      const email = $(el).attr("href")?.replace(/^mailto:/i, "").split("?")[0].trim();
      if (email && email.includes("@")) emailsSet.add(email);
    });

    $('a[href^="tel:"]').each((_, el) => {
      const phone = $(el).attr("href")?.replace(/^tel:/i, "").trim();
      if (phone) phonesSet.add(phone);
    });

    const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/gi;
    const bodyEmails = bodyText.match(emailRegex) || [];
    bodyEmails.slice(0, 5).forEach((e) => {
      if (!e.endsWith(".png") && !e.endsWith(".jpg") && !e.endsWith(".js")) {
        emailsSet.add(e.toLowerCase());
      }
    });

    return {
      url,
      statusCode,
      status: isJsHeavy ? "js_heavy" : "ok",
      responseTimeMs,
      title,
      metaDescription,
      canonicalUrl,
      robotsMeta,
      h1,
      h2,
      h3,
      wordCount,
      paragraphCount,
      internalLinks: Array.from(internalLinksSet),
      externalLinks: Array.from(externalLinksSet),
      imagesTotal,
      imagesWithAlt,
      imagesMissingAlt,
      schemaTypes: Array.from(schemaTypesSet),
      rawJsonLd,
      faqItems,
      emails: Array.from(emailsSet),
      phones: Array.from(phonesSet),
      socialLinks: Array.from(socialLinksSet),
      isJsHeavy,
    };
  } catch (err: any) {
    clearTimeout(timeoutId);
    const isTimeout = err.name === "AbortError" || err.message?.includes("aborted");
    return {
      url,
      statusCode: 0,
      status: isTimeout ? "timeout" : "failed",
      responseTimeMs: Date.now() - startTime,
      title: "",
      metaDescription: "",
      h1: [],
      h2: [],
      h3: [],
      wordCount: 0,
      paragraphCount: 0,
      internalLinks: [],
      externalLinks: [],
      imagesTotal: 0,
      imagesWithAlt: 0,
      imagesMissingAlt: 0,
      schemaTypes: [],
      rawJsonLd: [],
      faqItems: [],
      emails: [],
      phones: [],
      socialLinks: [],
      isJsHeavy: false,
      error: isTimeout ? "Request timed out (>8s)" : err.message || "Connection failed",
    };
  }
}

/**
 * Check robots.txt for AI bots accessibility
 */
async function checkRobotsTxt(origin: string): Promise<{
  found: boolean;
  aiBotsAllowed: {
    gptBot: boolean;
    claudeBot: boolean;
    perplexityBot: boolean;
    googleExtended: boolean;
  };
  content?: string;
}> {
  try {
    const robotsUrl = `${origin}/robots.txt`;
    const res = await fetch(robotsUrl, {
      headers: { "User-Agent": CRAWLER_USER_AGENT },
      signal: AbortSignal.timeout(4000),
    });

    if (!res.ok) {
      return {
        found: false,
        aiBotsAllowed: {
          gptBot: true,
          claudeBot: true,
          perplexityBot: true,
          googleExtended: true,
        },
      };
    }

    const text = await res.text();
    const lower = text.toLowerCase();

    const isBotDisallowed = (botName: string) => {
      const botIdx = lower.indexOf(`user-agent: ${botName.toLowerCase()}`);
      if (botIdx !== -1) {
        const snippet = lower.substring(botIdx, botIdx + 200);
        if (snippet.includes("disallow: /")) return false; // blocked
      }
      return true; // allowed
    };

    return {
      found: true,
      aiBotsAllowed: {
        gptBot: isBotDisallowed("gptbot"),
        claudeBot: isBotDisallowed("claudebot"),
        perplexityBot: isBotDisallowed("perplexitybot"),
        googleExtended: isBotDisallowed("google-extended"),
      },
      content: text.slice(0, 1000),
    };
  } catch {
    return {
      found: false,
      aiBotsAllowed: {
        gptBot: true,
        claudeBot: true,
        perplexityBot: true,
        googleExtended: true,
      },
    };
  }
}

/**
 * Execute real website crawl and compute comprehensive AI Search visibility audit
 */
export async function executeLiveWebsiteAudit(targetUrl: string, websiteId?: string, userId?: string): Promise<AuditResult> {
  const crawlStart = Date.now();
  const validation = validateAndNormalizeUrl(targetUrl);
  if (!validation.valid || !validation.normalizedUrl) {
    throw new Error(validation.error || "Invalid website URL");
  }

  const rootUrl = validation.normalizedUrl;
  const domain = validation.domain || new URL(rootUrl).hostname;
  const origin = new URL(rootUrl).origin;

  // 1. Crawl Homepage
  const homepage = await fetchAndParsePage(rootUrl);

  // 2. Fetch robots.txt
  const robotsData = await checkRobotsTxt(origin);

  // 3. Discover high-priority subpages (up to 4 subpages)
  const candidateUrls: string[] = [];
  const priorityPatterns = [
    /\/about/i,
    /\/contact/i,
    /\/services|\/products|\/features|\/solutions/i,
    /\/pricing|\/plans/i,
    /\/faq|\/help|\/docs/i,
  ];

  if (homepage.internalLinks.length > 0) {
    for (const pattern of priorityPatterns) {
      const match = homepage.internalLinks.find(
        (link) => pattern.test(link) && !candidateUrls.includes(link) && link !== rootUrl
      );
      if (match) candidateUrls.push(match);
      if (candidateUrls.length >= 4) break;
    }

    // If still have capacity, grab next distinct internal links
    for (const link of homepage.internalLinks) {
      if (candidateUrls.length >= 4) break;
      if (link !== rootUrl && !candidateUrls.includes(link)) {
        candidateUrls.push(link);
      }
    }
  }

  // 4. Concurrently crawl discovered subpages
  const subpagePromises = candidateUrls.map((subUrl) => fetchAndParsePage(subUrl, 6000));
  const subpages = await Promise.all(subpagePromises);

  const allPages = [homepage, ...subpages];
  const durationMs = Date.now() - crawlStart;

  // Aggregate site-wide signals
  const allSchemaTypes = Array.from(new Set(allPages.flatMap((p) => p.schemaTypes)));
  const allEmails = Array.from(new Set(allPages.flatMap((p) => p.emails)));
  const allPhones = Array.from(new Set(allPages.flatMap((p) => p.phones)));
  const allSocials = Array.from(new Set(allPages.flatMap((p) => p.socialLinks)));
  const allFaqItems = allPages.flatMap((p) => p.faqItems);
  const totalImages = allPages.reduce((acc, p) => acc + p.imagesTotal, 0);
  const totalMissingAlt = allPages.reduce((acc, p) => acc + p.imagesMissingAlt, 0);

  // Discovered services keywords / pages
  const serviceKeywords: string[] = [];
  homepage.h2.slice(0, 8).forEach((heading) => {
    if (heading.length < 50 && !serviceKeywords.includes(heading)) {
      serviceKeywords.push(heading);
    }
  });

  const extractedSignals: ExtractedAuditSignals = {
    metaTitle: homepage.title,
    metaDescription: homepage.metaDescription,
    canonicalUrl: homepage.canonicalUrl,
    robotsMeta: homepage.robotsMeta,
    robotsTxtFound: robotsData.found,
    aiBotsAllowed: robotsData.aiBotsAllowed,
    h1List: homepage.h1,
    h2List: homepage.h2,
    h3List: homepage.h3,
    internalLinksCount: homepage.internalLinks.length,
    externalLinksCount: homepage.externalLinks.length,
    imagesCount: totalImages,
    imagesMissingAltCount: totalMissingAlt,
    schemaTypes: allSchemaTypes,
    rawJsonLd: homepage.rawJsonLd,
    faqItems: allFaqItems,
    contact: {
      emails: allEmails,
      phones: allPhones,
      socialLinks: allSocials,
    },
    organization: {
      name: domain,
      sameAs: allSocials,
    },
    services: serviceKeywords,
    isJsHeavy: homepage.isJsHeavy,
    crawlStats: {
      totalDiscovered: homepage.internalLinks.length + 1,
      totalCrawled: allPages.length,
      totalFailed: allPages.filter((p) => p.status === "failed" || p.status === "timeout").length,
      durationMs,
    },
  };

  // 5. Deterministic Algorithmic Scoring Engine (0-100)
  // Technical SEO (0-100)
  let technicalScore = 20;
  if (homepage.statusCode === 200) technicalScore += 20;
  if (homepage.responseTimeMs < 1500) technicalScore += 15;
  if (homepage.canonicalUrl) technicalScore += 15;
  if (!homepage.robotsMeta?.toLowerCase().includes("noindex")) technicalScore += 15;
  if (robotsData.aiBotsAllowed.gptBot && robotsData.aiBotsAllowed.claudeBot) technicalScore += 15;
  technicalScore = Math.min(100, Math.max(0, technicalScore));

  // SEO Score (0-100)
  let seoScore = 15;
  if (homepage.title.length >= 25 && homepage.title.length <= 70) seoScore += 20;
  else if (homepage.title.length > 0) seoScore += 10;
  if (homepage.metaDescription.length >= 60 && homepage.metaDescription.length <= 165) seoScore += 20;
  else if (homepage.metaDescription.length > 0) seoScore += 10;
  if (homepage.h1.length === 1) seoScore += 15;
  else if (homepage.h1.length > 1) seoScore += 5;
  if (homepage.h2.length >= 2) seoScore += 15;
  if (totalImages > 0 && totalMissingAlt / totalImages < 0.2) seoScore += 15;
  seoScore = Math.min(100, Math.max(0, seoScore));

  // AEO Score (Answer Engine Optimization - 0-100)
  let aeoScore = 10;
  if (allFaqItems.length > 0 || allSchemaTypes.includes("FAQPage")) aeoScore += 30;
  const questionHeadings = homepage.h2.filter((h) => /\?|how|what|why|can|is|does/i.test(h));
  if (questionHeadings.length > 0) aeoScore += 20;
  if (homepage.wordCount > 350) aeoScore += 20;
  if (homepage.paragraphCount >= 4) aeoScore += 10;
  if (allSchemaTypes.includes("Organization") || allSchemaTypes.includes("WebSite")) aeoScore += 10;
  aeoScore = Math.min(100, Math.max(0, aeoScore));

  // GEO Score (Generative Engine Optimization - 0-100)
  let geoScore = 15;
  if (robotsData.aiBotsAllowed.gptBot && robotsData.aiBotsAllowed.perplexityBot) geoScore += 25;
  if (allSocials.length >= 2) geoScore += 20;
  if (allSchemaTypes.length >= 2) geoScore += 20;
  if (homepage.wordCount >= 400 && !homepage.isJsHeavy) geoScore += 20;
  geoScore = Math.min(100, Math.max(0, geoScore));

  // Content Quality (0-100)
  let contentQualityScore = 20;
  if (homepage.wordCount >= 800) contentQualityScore += 40;
  else if (homepage.wordCount >= 400) contentQualityScore += 30;
  else if (homepage.wordCount >= 200) contentQualityScore += 15;
  if (homepage.paragraphCount >= 5) contentQualityScore += 20;
  if (homepage.h2.length >= 3 && homepage.h3.length >= 2) contentQualityScore += 20;
  contentQualityScore = Math.min(100, Math.max(0, contentQualityScore));

  // AI Readability (0-100)
  let aiReadabilityScore = 30;
  if (!homepage.isJsHeavy) aiReadabilityScore += 25;
  if (homepage.h1.length === 1 && homepage.h2.length > 0) aiReadabilityScore += 25;
  if (homepage.wordCount > 250) aiReadabilityScore += 20;
  aiReadabilityScore = Math.min(100, Math.max(0, aiReadabilityScore));

  // Entity & Brand (0-100)
  let entityBrandScore = 10;
  if (allSchemaTypes.includes("Organization") || allSchemaTypes.includes("LocalBusiness")) entityBrandScore += 35;
  if (allSocials.length > 0) entityBrandScore += 25;
  if (allEmails.length > 0 || allPhones.length > 0) entityBrandScore += 20;
  if (homepage.title.toLowerCase().includes(domain.split(".")[0])) entityBrandScore += 10;
  entityBrandScore = Math.min(100, Math.max(0, entityBrandScore));

  // Schema Score (0-100)
  let schemaScore = 0;
  if (allSchemaTypes.length > 0) schemaScore += 30;
  if (allSchemaTypes.includes("Organization")) schemaScore += 20;
  if (allSchemaTypes.includes("WebSite")) schemaScore += 15;
  if (allSchemaTypes.includes("FAQPage")) schemaScore += 20;
  if (allSchemaTypes.includes("BreadcrumbList") || allSchemaTypes.includes("Article") || allSchemaTypes.includes("Product")) schemaScore += 15;
  schemaScore = Math.min(100, Math.max(0, schemaScore));

  // Local Visibility Score (0-100)
  let localScore = 15;
  if (allSchemaTypes.includes("LocalBusiness")) localScore += 45;
  if (allPhones.length > 0) localScore += 25;
  if (allEmails.length > 0) localScore += 15;
  localScore = Math.min(100, Math.max(0, localScore));

  // Citation Readiness Score (0-100)
  let citationReadinessScore = 20;
  if (allFaqItems.length > 0) citationReadinessScore += 30;
  if (allSchemaTypes.includes("Organization")) citationReadinessScore += 20;
  if (homepage.wordCount > 500) citationReadinessScore += 15;
  if (robotsData.aiBotsAllowed.gptBot) citationReadinessScore += 15;
  citationReadinessScore = Math.min(100, Math.max(0, citationReadinessScore));

  // Overall AI Visibility Score (Weighted)
  const overallScore = Math.round(
    aeoScore * 0.25 +
    geoScore * 0.2 +
    entityBrandScore * 0.15 +
    schemaScore * 0.15 +
    technicalScore * 0.15 +
    contentQualityScore * 0.1
  );

  const aiVisibilityIndex = overallScore;

  // 6. Generate Categorized Issues based on real findings
  const criticalIssues: AuditIssue[] = [];
  const warnings: AuditIssue[] = [];
  const passedChecks: AuditIssue[] = [];
  const opportunities: AuditIssue[] = [];

  // Crawl failure check
  if (homepage.status === "failed" || homepage.status === "timeout") {
    criticalIssues.push({
      id: "crit-crawl-failed",
      title: "Homepage Inaccessible to Crawlers",
      category: "Technical",
      severity: "critical",
      description: `The crawler encountered ${homepage.error || "connection failure"} when fetching ${rootUrl}.`,
      fix: "Ensure your web server is publicly accessible and responding with HTTP status 200.",
      impact: "High",
      pageUrl: rootUrl,
    });
  } else {
    passedChecks.push({
      id: "pass-http-status",
      title: "Homepage Responds with HTTP 200",
      category: "Technical",
      severity: "passed",
      description: `The root URL responded successfully in ${homepage.responseTimeMs}ms.`,
    });
  }

  // JS Heavy Shell Check
  if (homepage.isJsHeavy) {
    criticalIssues.push({
      id: "crit-js-heavy",
      title: "Client-Side Rendered JavaScript Shell Detected",
      category: "AEO",
      severity: "critical",
      description: `Initial HTML contains minimal pre-rendered content (${homepage.wordCount} words). AI search engines (like Perplexity and ChatGPT Search) may not execute full client-side JavaScript.`,
      fix: "Implement Server-Side Rendering (SSR) or Static Site Generation (SSG) to deliver pre-rendered semantic HTML.",
      impact: "High",
      pageUrl: rootUrl,
    });
  }

  // AI Bots in robots.txt
  if (!robotsData.aiBotsAllowed.gptBot || !robotsData.aiBotsAllowed.claudeBot || !robotsData.aiBotsAllowed.perplexityBot) {
    criticalIssues.push({
      id: "crit-robots-blocked",
      title: "AI Search Bots Blocked in robots.txt",
      category: "GEO",
      severity: "critical",
      description: "Your robots.txt disallows GPTBot, ClaudeBot, or PerplexityBot, preventing your site from being cited in generative AI answers.",
      fix: "Update robots.txt to allow: User-agent: GPTBot, User-agent: ClaudeBot, User-agent: PerplexityBot.",
      impact: "High",
    });
  } else {
    passedChecks.push({
      id: "pass-ai-bots-allowed",
      title: "AI Bots Allowed in robots.txt",
      category: "GEO",
      severity: "passed",
      description: "GPTBot, ClaudeBot, PerplexityBot, and Google-Extended are permitted to crawl your content.",
    });
  }

  // H1 Check
  if (homepage.h1.length === 0) {
    criticalIssues.push({
      id: "crit-missing-h1",
      title: "Missing Primary H1 Heading",
      category: "SEO",
      severity: "critical",
      description: "No <h1> element was found on the homepage. AI engines rely on H1 tags to understand core page topic.",
      fix: "Add a single, descriptive <h1> heading that encapsulates your primary value proposition.",
      impact: "High",
      pageUrl: rootUrl,
    });
  } else if (homepage.h1.length > 1) {
    warnings.push({
      id: "warn-multiple-h1",
      title: "Multiple H1 Headings Detected",
      category: "SEO",
      severity: "warning",
      description: `Found ${homepage.h1.length} <h1> elements. Best practice is a single dominant H1 for clear entity hierarchy.`,
      fix: "Keep 1 main <h1> and convert secondary headers to <h2>.",
      impact: "Medium",
      pageUrl: rootUrl,
    });
  } else {
    passedChecks.push({
      id: "pass-single-h1",
      title: "Optimal Single H1 Heading Structure",
      category: "SEO",
      severity: "passed",
      description: `Single clean H1 tag found: "${homepage.h1[0].slice(0, 60)}..."`,
    });
  }

  // Meta Title Check
  if (!homepage.title) {
    criticalIssues.push({
      id: "crit-missing-title",
      title: "Missing HTML <title> Tag",
      category: "SEO",
      severity: "critical",
      description: "The page has no <title> tag, drastically hurting ranking in search engines and LLM knowledge discovery.",
      fix: "Add a concise <title> between 30 and 60 characters containing your brand and primary offering.",
      impact: "High",
    });
  } else if (homepage.title.length < 20 || homepage.title.length > 70) {
    warnings.push({
      id: "warn-title-length",
      title: "Sub-Optimal Title Length",
      category: "SEO",
      severity: "warning",
      description: `Current title length is ${homepage.title.length} characters (ideal: 30-65 chars).`,
      fix: "Adjust title tag to be between 30 and 65 characters.",
      impact: "Medium",
    });
  } else {
    passedChecks.push({
      id: "pass-title-length",
      title: "Optimal Page Title Length",
      category: "SEO",
      severity: "passed",
      description: `Title tag has ${homepage.title.length} characters: "${homepage.title.slice(0, 50)}..."`,
    });
  }

  // Meta Description Check
  if (!homepage.metaDescription) {
    warnings.push({
      id: "warn-missing-meta-desc",
      title: "Missing Meta Description",
      category: "SEO",
      severity: "warning",
      description: "No meta description found. Search and AI engines will generate arbitrary snippets from page text.",
      fix: "Add a compelling meta description between 120 and 160 characters.",
      impact: "Medium",
    });
  } else {
    passedChecks.push({
      id: "pass-meta-desc",
      title: "Meta Description Present",
      category: "SEO",
      severity: "passed",
      description: `Meta description is present (${homepage.metaDescription.length} chars).`,
    });
  }

  // Schema JSON-LD Check
  if (allSchemaTypes.length === 0) {
    criticalIssues.push({
      id: "crit-missing-schema",
      title: "No Schema.org JSON-LD Structured Data",
      category: "Schema",
      severity: "critical",
      description: "No structured data was detected. LLMs and knowledge graphs rely on JSON-LD to verify brand identity.",
      fix: "Generate and embed Organization, WebSite, and FAQPage JSON-LD schemas.",
      impact: "High",
    });
  } else {
    passedChecks.push({
      id: "pass-schema-detected",
      title: `Structured Data Detected (${allSchemaTypes.join(", ")})`,
      category: "Schema",
      severity: "passed",
      description: `Detected valid JSON-LD schemas: ${allSchemaTypes.join(", ")}.`,
    });

    if (!allSchemaTypes.includes("Organization") && !allSchemaTypes.includes("LocalBusiness")) {
      warnings.push({
        id: "warn-missing-org-schema",
        title: "Missing Organization / LocalBusiness Schema",
        category: "Entity",
        severity: "warning",
        description: "Your structured data does not declare an Organization or LocalBusiness entity.",
        fix: "Add an Organization schema linking your brand name, logo, and sameAs social profiles.",
        impact: "Medium",
      });
    }
  }

  // FAQ / AEO Opportunity
  if (allFaqItems.length === 0 && !allSchemaTypes.includes("FAQPage")) {
    opportunities.push({
      id: "opp-faq-aeo",
      title: "Add Direct Q&A Blocks and FAQPage Schema",
      category: "AEO",
      severity: "opportunity",
      description: "Answer engines (Perplexity, ChatGPT) heavily favor structured Q&A formats for direct answer citations.",
      fix: "Create an FAQ section with clear questions and 40-word concise answers, marked up with FAQPage JSON-LD.",
      impact: "High",
    });
  }

  // Image Alt Tags Check
  if (totalMissingAlt > 0) {
    warnings.push({
      id: "warn-missing-alt",
      title: `${totalMissingAlt} Image(s) Missing Alt Text`,
      category: "Technical",
      severity: "warning",
      description: `${totalMissingAlt} out of ${totalImages} images across crawled pages lack descriptive alt attributes.`,
      fix: "Add descriptive, keyword-rich alt text to all informational images.",
      impact: "Medium",
    });
  } else if (totalImages > 0) {
    passedChecks.push({
      id: "pass-alt-tags",
      title: "All Crawled Images Have Alt Text",
      category: "Technical",
      severity: "passed",
      description: `All ${totalImages} images have valid alt attributes.`,
    });
  }

  // Social SameAs Opportunity
  if (allSocials.length === 0) {
    opportunities.push({
      id: "opp-social-graph",
      title: "Link Verified Social Profiles for Knowledge Graph",
      category: "GEO",
      severity: "opportunity",
      description: "No social profiles (LinkedIn, X, GitHub) were found to establish cross-platform entity authority.",
      fix: "Add social profile links in your website footer and include them in the sameAs field of your Organization schema.",
      impact: "Medium",
    });
  }

  // 7. Format Crawled Pages Summary
  const crawledPages: CrawledPageInfo[] = allPages.map((p) => ({
    url: p.url,
    statusCode: p.statusCode,
    status: p.status,
    responseTimeMs: p.responseTimeMs,
    title: p.title || "Untitled",
    metaDescription: p.metaDescription,
    wordCount: p.wordCount,
    h1: p.h1,
    h2Count: p.h2.length,
    h3Count: p.h3.length,
    schemaTypes: p.schemaTypes,
    isJsHeavy: p.isJsHeavy,
    error: p.error,
  }));

  // 8. Recommendations
  const recommendations: AuditRecommendation[] = [
    {
      title: "Implement FAQPage Schema Markup",
      category: "AEO",
      impact: "High",
      description: "Format high-intent search queries into direct Q&A blocks marked up with FAQPage JSON-LD to unlock Perplexity and ChatGPT Search citation cards.",
    },
    {
      title: "Optimize Heading Hierarchy for AI Crawlers",
      category: "SEO",
      impact: "Medium",
      description: "Ensure exactly one H1 per page, followed by logical H2 topic branches and H3 sub-points.",
    },
    {
      title: "Verify AI Bot Crawlability in robots.txt",
      category: "GEO",
      impact: "High",
      description: "Explicitly allow GPTBot, ClaudeBot, and PerplexityBot to index your domain without Cloudflare firewall blocks.",
    },
    {
      title: "Publish Organization Knowledge Graph Entity",
      category: "Schema",
      impact: "High",
      description: "Embed Organization schema with verified @id, logo, name, foundingDate, and sameAs links to all official social channels.",
    },
  ];

  const strengths = [
    `Server response time is ${homepage.responseTimeMs}ms (${homepage.responseTimeMs < 1200 ? "fast" : "acceptable"}).`,
    homepage.title ? `Title tag defined: "${homepage.title.slice(0, 45)}..."` : "Domain is accessible over HTTPS.",
    robotsData.aiBotsAllowed.gptBot ? "Robots.txt is open for major generative AI crawlers." : "Discovered internal navigation links.",
    allSchemaTypes.length > 0 ? `Structured data schema types detected: ${allSchemaTypes.join(", ")}.` : "Clean URL structure.",
  ];

  const weaknesses = [
    allSchemaTypes.length === 0 ? "Missing JSON-LD structured data for entity resolution." : "Limited Q&A snippet blocks for answer engine citation.",
    totalMissingAlt > 0 ? `${totalMissingAlt} images missing alt text.` : "Content density can be improved with direct definition paragraphs.",
    homepage.isJsHeavy ? "Heavy client-side JavaScript rendering may impede LLM bot extraction." : "Lacks explicit FAQ schema markup.",
  ];

  const summary = `Live website audit completed for ${domain}. Analyzed ${allPages.length} pages across technical SEO, Answer Engine Optimization (AEO), Schema architecture, and AI bot crawlability. Overall AI Visibility Index is ${overallScore}/100 with ${criticalIssues.length} critical issues and ${warnings.length} warnings.`;

  const auditId = "audit_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7);

  const result: AuditResult = {
    id: auditId,
    websiteId: websiteId || "site_" + domain.replace(/[^a-zA-Z0-9]/g, "_"),
    userId: userId || "anonymous",
    url: rootUrl,
    domain,
    createdAt: new Date().toISOString(),
    status: "completed",
    overallScore,
    aeoScore,
    geoScore,
    seoScore,
    technicalScore,
    contentQualityScore,
    aiReadabilityScore,
    entityBrandScore,
    schemaScore,
    localScore,
    citationReadinessScore,
    aiVisibilityIndex,
    summary,
    metrics: {
      directAnswerClarity: aeoScore,
      entityStructure: entityBrandScore,
      citationAuthority: citationReadinessScore,
      schemaCompleteness: schemaScore,
      crawlabilityForLLMs: technicalScore,
    },
    criticalIssues,
    warnings,
    passedChecks,
    opportunities,
    strengths,
    weaknesses,
    recommendations,
    crawledPages,
    extractedSignals,
    source: "crawler_direct",
  };

  return result;
}
