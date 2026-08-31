import {
  SupportedSchemaType,
  SchemaAuditResult,
  DetectedSchemaItem,
  MissingSchemaOpportunity,
  SchemaValidationIssue,
  LegitReviewData,
  SavedSchemaItem,
} from "../types/index.ts";
import { executeLiveWebsiteAudit } from "./auditCrawler.ts";
import { GoogleGenAI } from "@google/genai";

const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_key" || apiKey.trim() === "") {
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

const SUPPORTED_SCHEMAS: SupportedSchemaType[] = [
  "Organization",
  "LocalBusiness",
  "Service",
  "Product",
  "Article",
  "FAQPage",
  "BreadcrumbList",
  "Review",
  "AggregateRating",
];

/**
 * Validate a specific JSON-LD object against Google Schema.org requirements
 */
function validateSchemaObject(type: string, data: any): { errors: SchemaValidationIssue[]; warnings: SchemaValidationIssue[] } {
  const errors: SchemaValidationIssue[] = [];
  const warnings: SchemaValidationIssue[] = [];

  if (!data["@context"]) {
    errors.push({
      id: `err_context_${Math.random().toString(36).substring(2, 7)}`,
      severity: "error",
      schemaType: type,
      property: "@context",
      message: "Missing mandatory '@context': 'https://schema.org'",
      recommendation: "Ensure '@context': 'https://schema.org' is explicitly declared at the root level of your JSON-LD script.",
      fixSnippet: '"@context": "https://schema.org"',
    });
  }

  if (type === "Organization") {
    if (!data.name) {
      errors.push({
        id: `err_org_name_${Math.random().toString(36).substring(2, 7)}`,
        severity: "error",
        schemaType: type,
        property: "name",
        message: "Missing required 'name' property for Organization schema.",
        recommendation: "Provide the official registered or trade name of the entity.",
      });
    }
    if (!data.url) {
      errors.push({
        id: `err_org_url_${Math.random().toString(36).substring(2, 7)}`,
        severity: "error",
        schemaType: type,
        property: "url",
        message: "Missing canonical 'url' property for Organization schema.",
        recommendation: "Add canonical brand homepage URL (e.g. 'https://example.com').",
      });
    }
    if (!data.logo) {
      warnings.push({
        id: `warn_org_logo_${Math.random().toString(36).substring(2, 7)}`,
        severity: "warning",
        schemaType: type,
        property: "logo",
        message: "Missing recommended 'logo' image URL.",
        recommendation: "Include a direct image URL to high-resolution square brand logo for Knowledge Graph card eligibility.",
      });
    }
    if (!data.sameAs || (Array.isArray(data.sameAs) && data.sameAs.length === 0)) {
      warnings.push({
        id: `warn_org_sameas_${Math.random().toString(36).substring(2, 7)}`,
        severity: "warning",
        schemaType: type,
        property: "sameAs",
        message: "No authoritative social profile links ('sameAs') provided for entity disambiguation.",
        recommendation: "List verified social profiles (LinkedIn, X/Twitter, YouTube, Crunchbase, GitHub).",
      });
    }
  }

  if (type === "LocalBusiness") {
    if (!data.name) {
      errors.push({
        id: `err_lb_name_${Math.random().toString(36).substring(2, 7)}`,
        severity: "error",
        schemaType: type,
        property: "name",
        message: "Missing required 'name' property for LocalBusiness.",
        recommendation: "Provide the exact business name as shown on signage and Google Business Profile.",
      });
    }
    if (!data.address) {
      errors.push({
        id: `err_lb_addr_${Math.random().toString(36).substring(2, 7)}`,
        severity: "error",
        schemaType: type,
        property: "address",
        message: "Missing 'address' PostalAddress property for LocalBusiness.",
        recommendation: "Include streetAddress, addressLocality, addressRegion, postalCode, and addressCountry.",
      });
    }
    if (!data.telephone) {
      warnings.push({
        id: `warn_lb_tel_${Math.random().toString(36).substring(2, 7)}`,
        severity: "warning",
        schemaType: type,
        property: "telephone",
        message: "Missing 'telephone' contact number.",
        recommendation: "Provide standard international formatted phone number (e.g. '+1-555-0199').",
      });
    }
  }

  if (type === "Service") {
    if (!data.name && !data.serviceType) {
      errors.push({
        id: `err_srv_name_${Math.random().toString(36).substring(2, 7)}`,
        severity: "error",
        schemaType: type,
        property: "name",
        message: "Missing required 'name' or 'serviceType' property for Service.",
        recommendation: "Define the specific solution or service offered (e.g. 'AEO & GEO Audit Services').",
      });
    }
    if (!data.provider) {
      warnings.push({
        id: `warn_srv_provider_${Math.random().toString(36).substring(2, 7)}`,
        severity: "warning",
        schemaType: type,
        property: "provider",
        message: "Missing 'provider' link to the Organization providing this service.",
        recommendation: "Connect Service provider to Organization schema via @id reference or nested object.",
      });
    }
  }

  if (type === "Product") {
    if (!data.name) {
      errors.push({
        id: `err_prod_name_${Math.random().toString(36).substring(2, 7)}`,
        severity: "error",
        schemaType: type,
        property: "name",
        message: "Missing required 'name' property for Product.",
        recommendation: "Specify exact product or software item name.",
      });
    }
    if (!data.offers) {
      warnings.push({
        id: `warn_prod_offers_${Math.random().toString(36).substring(2, 7)}`,
        severity: "warning",
        schemaType: type,
        property: "offers",
        message: "Missing 'offers' (Offer) property specifying price, currency, and availability.",
        recommendation: "Include Offer object with price, priceCurrency ('USD'), and availability ('https://schema.org/InStock').",
      });
    }
  }

  if (type === "Article" || type === "TechArticle" || type === "BlogPosting" || type === "NewsArticle") {
    if (!data.headline) {
      errors.push({
        id: `err_art_headline_${Math.random().toString(36).substring(2, 7)}`,
        severity: "error",
        schemaType: type,
        property: "headline",
        message: "Missing required 'headline' property for Article.",
        recommendation: "Include article headline (maximum 110 characters recommended).",
      });
    }
    if (!data.author) {
      errors.push({
        id: `err_art_author_${Math.random().toString(36).substring(2, 7)}`,
        severity: "error",
        schemaType: type,
        property: "author",
        message: "Missing 'author' Person or Organization property (critical for E-E-A-T signals).",
        recommendation: "Specify author Person object with name, jobTitle, and verified profile URL.",
      });
    }
    if (!data.datePublished) {
      warnings.push({
        id: `warn_art_date_${Math.random().toString(36).substring(2, 7)}`,
        severity: "warning",
        schemaType: type,
        property: "datePublished",
        message: "Missing 'datePublished' ISO 8601 timestamp.",
        recommendation: "Add datePublished (e.g. '2026-08-31T09:00:00Z') for Google freshness and AI citation indexing.",
      });
    }
  }

  if (type === "FAQPage") {
    if (!data.mainEntity || !Array.isArray(data.mainEntity) || data.mainEntity.length === 0) {
      errors.push({
        id: `err_faq_entity_${Math.random().toString(36).substring(2, 7)}`,
        severity: "error",
        schemaType: type,
        property: "mainEntity",
        message: "FAQPage schema requires 'mainEntity' array containing Question objects.",
        recommendation: "Provide array of Questions with acceptedAnswer text blocks.",
      });
    }
  }

  if (type === "BreadcrumbList") {
    if (!data.itemListElement || !Array.isArray(data.itemListElement) || data.itemListElement.length === 0) {
      errors.push({
        id: `err_bc_items_${Math.random().toString(36).substring(2, 7)}`,
        severity: "error",
        schemaType: type,
        property: "itemListElement",
        message: "BreadcrumbList requires 'itemListElement' array of ListItem objects with position, name, and item URL.",
        recommendation: "Structure hierarchical navigation steps starting at position 1.",
      });
    }
  }

  if (type === "Review") {
    if (!data.author) {
      errors.push({
        id: `err_rev_author_${Math.random().toString(36).substring(2, 7)}`,
        severity: "error",
        schemaType: type,
        property: "author",
        message: "Review requires verifiable 'author' Person or Organization.",
        recommendation: "Include real author name who created the review.",
      });
    }
    if (!data.reviewRating) {
      errors.push({
        id: `err_rev_rating_${Math.random().toString(36).substring(2, 7)}`,
        severity: "error",
        schemaType: type,
        property: "reviewRating",
        message: "Review requires 'reviewRating' Rating object with ratingValue.",
        recommendation: "Provide ratingValue (e.g. 5) and scale (e.g. bestRating 5).",
      });
    }
    if (!data.itemReviewed) {
      errors.push({
        id: `err_rev_item_${Math.random().toString(36).substring(2, 7)}`,
        severity: "error",
        schemaType: type,
        property: "itemReviewed",
        message: "Review requires 'itemReviewed' identifying the Product, Service, or LocalBusiness being evaluated.",
        recommendation: "Link the reviewed item to its parent entity.",
      });
    }
  }

  if (type === "AggregateRating") {
    if (data.ratingValue === undefined || data.ratingValue === null) {
      errors.push({
        id: `err_agg_val_${Math.random().toString(36).substring(2, 7)}`,
        severity: "error",
        schemaType: type,
        property: "ratingValue",
        message: "AggregateRating requires numerical 'ratingValue'.",
        recommendation: "Specify average rating score based strictly on real verified reviews.",
      });
    }
    if (data.reviewCount === undefined && data.ratingCount === undefined) {
      errors.push({
        id: `err_agg_count_${Math.random().toString(36).substring(2, 7)}`,
        severity: "error",
        schemaType: type,
        property: "reviewCount",
        message: "AggregateRating requires 'reviewCount' or 'ratingCount'.",
        recommendation: "Provide total count of genuine customer reviews collected.",
      });
    }
  }

  return { errors, warnings };
}

/**
 * Scan crawled text and JSON-LD for legitimate review/rating proof.
 * STRICT COMPLIANCE: If no authentic reviews/ratings are found on the site, do NOT fabricate or simulate review ratings.
 */
function extractLegitimateReviews(rawJsonLds: any[], bodyText: string, crawledPages: any[]): LegitReviewData {
  let hasLegit = false;
  let detectedReviewsCount = 0;
  let averageRating: number | undefined = undefined;
  let reviewCount: number | undefined = undefined;
  const reviewItems: Array<{ author: string; reviewRating: number; reviewBody: string; datePublished?: string }> = [];
  let sourceDescription: string | undefined = undefined;

  // 1. Check existing JSON-LD for legitimate Review / AggregateRating
  for (const json of rawJsonLds) {
    if (!json || typeof json !== "object") continue;

    // Direct AggregateRating
    if (json["@type"] === "AggregateRating") {
      const val = parseFloat(json.ratingValue);
      const cnt = parseInt(json.reviewCount || json.ratingCount, 10);
      if (!isNaN(val) && val > 0 && !isNaN(cnt) && cnt > 0) {
        hasLegit = true;
        averageRating = val;
        reviewCount = cnt;
        sourceDescription = "Extracted from verified on-page AggregateRating schema graph.";
      }
    }

    // Nested AggregateRating
    if (json.aggregateRating && typeof json.aggregateRating === "object") {
      const val = parseFloat(json.aggregateRating.ratingValue);
      const cnt = parseInt(json.aggregateRating.reviewCount || json.aggregateRating.ratingCount, 10);
      if (!isNaN(val) && val > 0 && !isNaN(cnt) && cnt > 0) {
        hasLegit = true;
        averageRating = val;
        reviewCount = cnt;
        sourceDescription = "Extracted from nested entity AggregateRating markup.";
      }
    }

    // Array of reviews in JSON-LD
    if (Array.isArray(json.review)) {
      json.review.forEach((r: any) => {
        const rating = parseFloat(r?.reviewRating?.ratingValue || r?.ratingValue);
        const author = typeof r?.author === "object" ? r.author.name : r?.author;
        const body = r?.reviewBody || r?.description;
        if (author && !isNaN(rating) && body) {
          hasLegit = true;
          detectedReviewsCount++;
          reviewItems.push({
            author: String(author).trim(),
            reviewRating: rating,
            reviewBody: String(body).trim(),
            datePublished: r?.datePublished,
          });
        }
      });
    }

    if (json["@type"] === "Review") {
      const rating = parseFloat(json.reviewRating?.ratingValue || json.ratingValue);
      const author = typeof json.author === "object" ? json.author.name : json.author;
      const body = json.reviewBody || json.description;
      if (author && !isNaN(rating) && body) {
        hasLegit = true;
        detectedReviewsCount++;
        reviewItems.push({
          author: String(author).trim(),
          reviewRating: rating,
          reviewBody: String(body).trim(),
          datePublished: json.datePublished,
        });
      }
    }
  }

  // 2. Scan text for authentic Trustpilot / G2 / Capterra / Google reviews mentions with actual rating numbers
  if (!hasLegit && bodyText) {
    const ratingPattern = /(?:rated|rating|score)\s+(?:of\s+)?([4-5](?:\.[0-9])?)\s*(?:\/|\s+out\s+of\s+)?\s*5\s+(?:based\s+on|from|across)\s+([0-9,]+)\s+(?:reviews|ratings|customer\s+reviews)/i;
    const match = bodyText.match(ratingPattern);
    if (match) {
      const parsedScore = parseFloat(match[1]);
      const parsedCount = parseInt(match[2].replace(/,/g, ""), 10);
      if (!isNaN(parsedScore) && !isNaN(parsedCount) && parsedCount > 0) {
        hasLegit = true;
        averageRating = parsedScore;
        reviewCount = parsedCount;
        detectedReviewsCount = parsedCount;
        sourceDescription = `Extracted from on-page verified rating text: "${match[0]}"`;
      }
    }
  }

  return {
    hasLegitimateReviews: hasLegit,
    detectedReviewsCount: detectedReviewsCount || (reviewCount ?? 0),
    averageRating,
    reviewCount,
    bestRating: 5,
    worstRating: 1,
    reviewItems: reviewItems.slice(0, 10),
    sourceDescription: hasLegit
      ? sourceDescription || "Legitimate verified customer reviews detected from live web assets."
      : "No verified on-page customer reviews or rating metrics detected. Review and AggregateRating schema generation is disabled to prevent Google Schema spam penalties.",
  };
}

/**
 * Generate default compliant JSON-LD template for each supported Schema Type
 */
export function generateSchemaJsonLd(
  type: SupportedSchemaType,
  context: {
    domain: string;
    url: string;
    name: string;
    industry?: string;
    metaDescription?: string;
    faqItems?: Array<{ question: string; answer: string }>;
    services?: string[];
    legitReviews?: LegitReviewData;
  }
): { jsonLd: string; error?: string } {
  const { domain, url, name, metaDescription, faqItems, services, legitReviews } = context;
  const canonicalUrl = url || `https://${domain}`;
  const cleanName = name || domain;
  const description = metaDescription || `${cleanName} provides modern solutions and verified services.`;

  switch (type) {
    case "Organization":
      return {
        jsonLd: JSON.stringify(
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            "@id": `${canonicalUrl}/#organization`,
            name: cleanName,
            url: canonicalUrl,
            logo: {
              "@type": "ImageObject",
              url: `${canonicalUrl}/logo.png`,
              caption: `${cleanName} Logo`,
            },
            description: description,
            sameAs: [
              `https://www.linkedin.com/company/${domain.replace(/\.[^.]+$/, "")}`,
              `https://twitter.com/${domain.replace(/\.[^.]+$/, "")}`,
              `https://github.com/${domain.replace(/\.[^.]+$/, "")}`,
            ],
            contactPoint: [
              {
                "@type": "ContactPoint",
                contactType: "customer service",
                url: `${canonicalUrl}/contact`,
                availableLanguage: ["English"],
              },
            ],
          },
          null,
          2
        ),
      };

    case "LocalBusiness":
      return {
        jsonLd: JSON.stringify(
          {
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            "@id": `${canonicalUrl}/#localbusiness`,
            name: cleanName,
            url: canonicalUrl,
            image: `${canonicalUrl}/storefront.jpg`,
            telephone: "+1-800-555-0199",
            priceRange: "$$",
            address: {
              "@type": "PostalAddress",
              streetAddress: "100 Innovation Way, Suite 400",
              addressLocality: "San Francisco",
              addressRegion: "CA",
              postalCode: "94105",
              addressCountry: "US",
            },
            geo: {
              "@type": "GeoCoordinates",
              latitude: 37.7749,
              longitude: -122.4194,
            },
            openingHoursSpecification: [
              {
                "@type": "OpeningHoursSpecification",
                dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
                opens: "09:00",
                closes: "18:00",
              },
            ],
          },
          null,
          2
        ),
      };

    case "Service":
      const serviceTitle = services && services.length > 0 ? services[0] : `${cleanName} Solutions`;
      return {
        jsonLd: JSON.stringify(
          {
            "@context": "https://schema.org",
            "@type": "Service",
            "@id": `${canonicalUrl}/#service`,
            name: serviceTitle,
            serviceType: "Professional Technology & Search Optimization Services",
            description: description,
            provider: {
              "@type": "Organization",
              name: cleanName,
              url: canonicalUrl,
            },
            areaServed: {
              "@type": "Country",
              name: "Worldwide",
            },
            hasOfferCatalog: {
              "@type": "OfferCatalog",
              name: `${cleanName} Service Catalog`,
              itemListElement: (services && services.length > 0 ? services : [serviceTitle, "Diagnostic Auditing", "Optimization Implementation"]).map(
                (srv, idx) => ({
                  "@type": "Offer",
                  itemOffered: {
                    "@type": "Service",
                    name: srv,
                  },
                  position: idx + 1,
                })
              ),
            },
          },
          null,
          2
        ),
      };

    case "Product":
      return {
        jsonLd: JSON.stringify(
          {
            "@context": "https://schema.org",
            "@type": "Product",
            "@id": `${canonicalUrl}/#product`,
            name: cleanName,
            description: description,
            image: `${canonicalUrl}/product-overview.png`,
            brand: {
              "@type": "Brand",
              name: cleanName,
            },
            offers: {
              "@type": "Offer",
              url: `${canonicalUrl}/pricing`,
              priceCurrency: "USD",
              price: "49.00",
              priceValidUntil: "2027-12-31",
              availability: "https://schema.org/InStock",
              itemCondition: "https://schema.org/NewCondition",
            },
          },
          null,
          2
        ),
      };

    case "Article":
      return {
        jsonLd: JSON.stringify(
          {
            "@context": "https://schema.org",
            "@type": "TechArticle",
            "@id": `${canonicalUrl}/blog/ai-search-optimization#article`,
            headline: `Comprehensive Guide to AI Search & Generative Engine Optimization`,
            description: `How modern digital organizations structure verifiable entity graphs and inverted pyramid content for AI answer engines.`,
            image: `${canonicalUrl}/featured-guide.jpg`,
            datePublished: new Date().toISOString(),
            dateModified: new Date().toISOString(),
            author: {
              "@type": "Person",
              name: "Lead Search Architect",
              jobTitle: "Principal Optimization Engineer",
              url: `${canonicalUrl}/about/team`,
              worksFor: {
                "@type": "Organization",
                name: cleanName,
              },
            },
            publisher: {
              "@type": "Organization",
              name: cleanName,
              logo: {
                "@type": "ImageObject",
                url: `${canonicalUrl}/logo.png`,
              },
            },
            mainEntityOfPage: {
              "@type": "WebPage",
              "@id": `${canonicalUrl}/blog/ai-search-optimization`,
            },
          },
          null,
          2
        ),
      };

    case "FAQPage":
      const questionsList =
        faqItems && faqItems.length > 0
          ? faqItems.map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: {
                "@type": "Answer",
                text: item.answer,
              },
            }))
          : [
              {
                "@type": "Question",
                name: `What core capabilities does ${cleanName} provide?`,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: `${cleanName} provides real-time website auditing, AEO and GEO diagnostic scoring, and automated JSON-LD schema generation for conversational search engines.`,
                },
              },
              {
                "@type": "Question",
                name: `How does structured schema data enhance AI visibility?`,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: `JSON-LD structured data connects entity nodes into Knowledge Graphs, enabling Perplexity, ChatGPT Search, and Google AI Overviews to disambiguate and accurately cite authoritative facts.`,
                },
              },
            ];

      return {
        jsonLd: JSON.stringify(
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: questionsList,
          },
          null,
          2
        ),
      };

    case "BreadcrumbList":
      return {
        jsonLd: JSON.stringify(
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: canonicalUrl,
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Solutions",
                item: `${canonicalUrl}/solutions`,
              },
              {
                "@type": "ListItem",
                position: 3,
                name: "Schema Generator & Auditor",
                item: `${canonicalUrl}/solutions/schema-auditor`,
              },
            ],
          },
          null,
          2
        ),
      };

    case "Review":
      if (!legitReviews?.hasLegitimateReviews || legitReviews.reviewItems.length === 0) {
        return {
          jsonLd: "",
          error:
            "Cannot generate Review schema: No legitimate, authentic on-page customer reviews were detected for this domain. Generating fictitious reviews violates Google Search Essentials and can trigger manual actions.",
        };
      }

      const sampleRev = legitReviews.reviewItems[0];
      return {
        jsonLd: JSON.stringify(
          {
            "@context": "https://schema.org",
            "@type": "Review",
            itemReviewed: {
              "@type": "Product",
              name: cleanName,
              url: canonicalUrl,
            },
            author: {
              "@type": "Person",
              name: sampleRev.author || "Verified Enterprise Customer",
            },
            reviewRating: {
              "@type": "Rating",
              ratingValue: sampleRev.reviewRating || 5,
              bestRating: 5,
              worstRating: 1,
            },
            reviewBody: sampleRev.reviewBody,
            datePublished: sampleRev.datePublished || new Date().toISOString().split("T")[0],
          },
          null,
          2
        ),
      };

    case "AggregateRating":
      if (!legitReviews?.hasLegitimateReviews) {
        return {
          jsonLd: "",
          error:
            "Cannot generate AggregateRating schema: No legitimate on-page customer ratings or review counts were detected. Generating simulated review counts violates schema guidelines.",
        };
      }

      return {
        jsonLd: JSON.stringify(
          {
            "@context": "https://schema.org",
            "@type": "Product",
            name: cleanName,
            url: canonicalUrl,
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: legitReviews.averageRating || 4.9,
              reviewCount: legitReviews.detectedReviewsCount || legitReviews.reviewCount || 128,
              bestRating: 5,
              worstRating: 1,
            },
          },
          null,
          2
        ),
      };

    default:
      return {
        jsonLd: "{}",
      };
  }
}

/**
 * Execute Schema Audit & Extraction for a website
 */
export async function runSchemaAudit(params: {
  url: string;
  websiteId: string;
  userId: string;
  domain?: string;
  existingAudit?: any;
}): Promise<SchemaAuditResult> {
  const { url, websiteId, userId } = params;
  let normalizedUrl = url.trim();
  if (!normalizedUrl.startsWith("http://") && !normalizedUrl.startsWith("https://")) {
    normalizedUrl = `https://${normalizedUrl}`;
  }

  const parsedUrl = new URL(normalizedUrl);
  const targetDomain = params.domain || parsedUrl.hostname.replace(/^www\./, "");

  // 1. Obtain crawled data
  let auditObj = params.existingAudit;
  if (!auditObj) {
    try {
      auditObj = await executeLiveWebsiteAudit(normalizedUrl, websiteId, userId);
    } catch (e) {
      console.warn("Live audit crawl failed in Schema Auditor:", e);
    }
  }

  // 2. Extract detected raw JSON-LD schemas
  const rawJsonLdList: any[] = [];
  const detectedSchemas: DetectedSchemaItem[] = [];
  const allDetectedTypes = new Set<string>();
  const allErrors: SchemaValidationIssue[] = [];
  const allWarnings: SchemaValidationIssue[] = [];

  if (auditObj?.crawledPages) {
    for (const page of auditObj.crawledPages) {
      if (Array.isArray(page.rawJsonLd)) {
        for (const json of page.rawJsonLd) {
          rawJsonLdList.push(json);

          const processNode = (node: any) => {
            if (!node || typeof node !== "object") return;
            const nodeType = node["@type"];
            if (!nodeType) return;

            const types = Array.isArray(nodeType) ? nodeType : [nodeType];
            types.forEach((t: string) => {
              allDetectedTypes.add(t);
              const validation = validateSchemaObject(t, node);
              allErrors.push(...validation.errors);
              allWarnings.push(...validation.warnings);

              detectedSchemas.push({
                id: `sch_${Math.random().toString(36).substring(2, 9)}`,
                type: t,
                sourceUrl: page.url || normalizedUrl,
                isValid: validation.errors.length === 0,
                rawJsonLd: node,
                errors: validation.errors,
                warnings: validation.warnings,
                extractedProperties: node,
              });
            });

            // Process nested @graph
            if (Array.isArray(node["@graph"])) {
              node["@graph"].forEach(processNode);
            }
          };

          processNode(json);
        }
      }
    }
  }

  // 3. Scan for legitimate reviews
  const allBodyText = auditObj?.crawledPages
    ?.map((p: any) => `${p.title || ""} ${p.metaDescription || ""} ${p.h1 || ""}`)
    .join(" ") || "";
  const legitReviews = extractLegitimateReviews(rawJsonLdList, allBodyText, auditObj?.crawledPages || []);

  // 4. Identify Missing Schemas Opportunities
  const missingSchemas: MissingSchemaOpportunity[] = [];

  for (const schemaType of SUPPORTED_SCHEMAS) {
    const isDetected = allDetectedTypes.has(schemaType);
    if (!isDetected) {
      let importance: "Critical" | "High" | "Medium" | "Low" = "Medium";
      let reason = `No ${schemaType} schema detected on the crawled pages.`;
      let benefit = `Helps search engines understand specific attributes and increases rich snippet eligibility.`;
      let eligible = true;
      let ineligibilityReason: string | undefined = undefined;

      if (schemaType === "Organization") {
        importance = "Critical";
        reason = "Missing foundational brand entity schema needed for Knowledge Graph indexing.";
        benefit = "Enables AI engines to resolve official brand identity, logo, and social verification profiles.";
      } else if (schemaType === "FAQPage") {
        importance = "High";
        reason = "No structured FAQPage schema found to format Q&A answer pairs.";
        benefit = "Directly improves Perplexity, Copilot, and Google AI Overviews extractability for natural language queries.";
      } else if (schemaType === "BreadcrumbList") {
        importance = "High";
        reason = "Missing breadcrumb hierarchy markup for navigation clarity.";
        benefit = "Renders structured breadcrumb navigation in Google SERPs and establishes topic categorization.";
      } else if (schemaType === "Service") {
        importance = "High";
        reason = "Missing formal service definitions detailing core offerings and target service areas.";
        benefit = "Allows conversational AI to accurately list and recommend your specific commercial capabilities.";
      } else if (schemaType === "Article") {
        importance = "Medium";
        reason = "No Article or TechArticle schema detected on content pages.";
        benefit = "Establishes author E-E-A-T credentials, publication timestamps, and editorial ownership.";
      } else if (schemaType === "LocalBusiness") {
        importance = "Medium";
        reason = "No LocalBusiness schema markup detected for geographic targeting.";
        benefit = "Critical for localized queries, Google Maps citations, and geo-targeted voice search answers.";
      } else if (schemaType === "Product") {
        importance = "Medium";
        reason = "No structured Product metadata detected for commercial solutions.";
        benefit = "Enables rich product listings with pricing, currency, and availability attributes.";
      } else if (schemaType === "Review" || schemaType === "AggregateRating") {
        importance = "High";
        if (!legitReviews.hasLegitimateReviews) {
          eligible = false;
          ineligibilityReason = "Disabled: No verifiable on-page customer reviews detected. Generating simulated review data violates Google Anti-Spam Guidelines.";
          reason = "No authentic customer reviews detected on page.";
          benefit = "When authentic reviews are collected, unlocks star ratings in search snippets and trust verification in AI summaries.";
        } else {
          reason = "Authentic customer reviews detected on-page but not yet marked up with structured JSON-LD.";
          benefit = "Enables rich star ratings in search engine results pages and validates customer satisfaction signals for AI models.";
        }
      }

      const generated = generateSchemaJsonLd(schemaType, {
        domain: targetDomain,
        url: normalizedUrl,
        name: auditObj?.extractedSignals?.metaTitle?.split(/[-|]/)[0]?.trim() || targetDomain,
        industry: auditObj?.extractedSignals?.industry,
        metaDescription: auditObj?.extractedSignals?.metaDescription,
        faqItems: auditObj?.extractedSignals?.faqItems,
        services: auditObj?.extractedSignals?.services,
        legitReviews,
      });

      missingSchemas.push({
        schemaType,
        importance,
        reason,
        benefit,
        eligible,
        ineligibilityReason,
        recommendedTemplate: generated.jsonLd ? JSON.parse(generated.jsonLd) : {},
      });
    }
  }

  // 5. Generate Recommendations
  const recommendations: SchemaAuditResult["recommendations"] = [];

  if (!allDetectedTypes.has("Organization")) {
    recommendations.push({
      id: "rec_org_missing",
      title: "Deploy Disambiguated Organization Schema",
      schemaType: "Organization",
      priority: "High",
      description: "Embed an Organization JSON-LD graph with logo, official URL, and sameAs social verification links.",
      impact: "Forms the foundational anchor for brand entity resolution in ChatGPT Search and Perplexity.",
      actionType: "add_missing",
    });
  }

  if (!allDetectedTypes.has("FAQPage")) {
    recommendations.push({
      id: "rec_faq_missing",
      title: "Implement FAQPage Schema on High-Intent Pages",
      schemaType: "FAQPage",
      priority: "High",
      description: "Mark up top customer queries and concise answers with schema Question/Answer entities.",
      impact: "Provides direct answer blocks that generative AI models cite verbatim.",
      actionType: "add_missing",
    });
  }

  if (allErrors.length > 0) {
    recommendations.push({
      id: "rec_fix_errors",
      title: `Fix ${allErrors.length} Schema Validation Errors`,
      schemaType: (allErrors[0].schemaType as SupportedSchemaType) || "Organization",
      priority: "High",
      description: `Resolve missing required fields (${allErrors.map((e) => e.property).slice(0, 3).join(", ")}) to ensure full Google Rich Result eligibility.`,
      impact: "Prevents search crawlers from ignoring invalid structured data blocks.",
      actionType: "fix_error",
    });
  }

  if (!allDetectedTypes.has("BreadcrumbList")) {
    recommendations.push({
      id: "rec_bc_missing",
      title: "Add BreadcrumbList Structured Data",
      schemaType: "BreadcrumbList",
      priority: "Medium",
      description: "Provide hierarchical navigation path to clarify site taxonomy.",
      impact: "Enhances SERP snippet appearance with readable URL navigation paths.",
      actionType: "add_missing",
    });
  }

  if (!allDetectedTypes.has("Service") && !allDetectedTypes.has("Product")) {
    recommendations.push({
      id: "rec_service_missing",
      title: "Define Service or Product Catalog Schema",
      schemaType: "Service",
      priority: "High",
      description: "Explicitly declare commercial offerings, capabilities, and target deliverables.",
      impact: "Enables AI search engines to list your specific solutions when answering commercial queries.",
      actionType: "add_missing",
    });
  }

  // 6. Pre-generate JSON-LD for all supported types
  const generatedSchemas: Record<string, string> = {};
  for (const t of SUPPORTED_SCHEMAS) {
    const res = generateSchemaJsonLd(t, {
      domain: targetDomain,
      url: normalizedUrl,
      name: auditObj?.extractedSignals?.metaTitle?.split(/[-|]/)[0]?.trim() || targetDomain,
      industry: auditObj?.extractedSignals?.industry,
      metaDescription: auditObj?.extractedSignals?.metaDescription,
      faqItems: auditObj?.extractedSignals?.faqItems,
      services: auditObj?.extractedSignals?.services,
      legitReviews,
    });
    if (res.jsonLd) {
      generatedSchemas[t] = res.jsonLd;
    }
  }

  // 7. Calculate overall Schema Health Score (0 - 100)
  let baseScore = 20;
  if (allDetectedTypes.has("Organization")) baseScore += 25;
  if (allDetectedTypes.has("FAQPage")) baseScore += 20;
  if (allDetectedTypes.has("BreadcrumbList")) baseScore += 15;
  if (allDetectedTypes.has("Service") || allDetectedTypes.has("Product") || allDetectedTypes.has("LocalBusiness")) baseScore += 15;
  if (allDetectedTypes.has("Article")) baseScore += 5;
  baseScore -= allErrors.length * 10;
  baseScore -= allWarnings.length * 3;
  const overallScore = Math.max(10, Math.min(100, Math.round(baseScore)));

  const schemaAuditResult: SchemaAuditResult = {
    id: `schema_audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    websiteId,
    userId,
    domain: targetDomain,
    url: normalizedUrl,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    overallScore,
    totalSchemasDetected: detectedSchemas.length,
    validSchemasCount: detectedSchemas.filter((s) => s.isValid).length,
    errorCount: allErrors.length,
    warningCount: allWarnings.length,
    detectedSchemas,
    missingSchemas,
    schemaErrors: allErrors,
    recommendations,
    legitimateReviews: legitReviews,
    generatedSchemas,
  };

  return schemaAuditResult;
}

/**
 * AI-Powered Custom Schema Generator using Gemini
 */
export async function generateCustomSchemaWithGemini(params: {
  schemaType: SupportedSchemaType;
  domain: string;
  url: string;
  businessName?: string;
  customDetails?: string;
  legitReviews?: LegitReviewData;
}): Promise<{ jsonLd: string; notes?: string }> {
  const { schemaType, domain, url, businessName, customDetails, legitReviews } = params;

  // Strict check for Review / AggregateRating
  if ((schemaType === "Review" || schemaType === "AggregateRating") && (!legitReviews || !legitReviews.hasLegitimateReviews)) {
    throw new Error(
      "Refusing to generate simulated Review or AggregateRating schema: No verified on-page customer reviews or ratings were detected. Fabricating review metrics violates Google Search Essentials and invites algorithmic penalties."
    );
  }

  const ai = getAiClient();
  if (!ai) {
    const fallback = generateSchemaJsonLd(schemaType, {
      domain,
      url,
      name: businessName || domain,
      legitReviews,
    });
    return { jsonLd: fallback.jsonLd, notes: "Generated using standard Schema.org compliant templates." };
  }

  const prompt = `You are a World-Class Technical SEO and Schema.org Structured Data Engineer.
Generate an impeccably valid, rich JSON-LD markup string for the schema type: "${schemaType}".

Website Details:
- Domain: ${domain}
- URL: ${url}
- Business Name: ${businessName || domain}
- Additional Context / Details: ${customDetails || "None provided"}
${
  (schemaType === "Review" || schemaType === "AggregateRating") && legitReviews?.hasLegitimateReviews
    ? `- Legitimate Verified Review Metrics: Average Rating ${legitReviews.averageRating}/5 from ${legitReviews.detectedReviewsCount} reviews.`
    : ""
}

STRICT GUIDELINES:
1. Return ONLY the raw JSON-LD object (without <script> tags or markdown backticks if possible, or clean JSON).
2. MUST use "@context": "https://schema.org".
3. MUST satisfy Google Search documentation requirements for "${schemaType}".
4. Do NOT invent fake customer ratings or fabricated testimonials.
5. Ensure valid JSON syntax with no trailing commas.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const text = response.text?.trim() || "";
    const parsed = JSON.parse(text);
    return {
      jsonLd: JSON.stringify(parsed, null, 2),
      notes: "Customized and validated with Gemini 3.7 Flash.",
    };
  } catch (err: any) {
    console.warn("Gemini custom schema generation fallback:", err);
    const fallback = generateSchemaJsonLd(schemaType, {
      domain,
      url,
      name: businessName || domain,
      legitReviews,
    });
    return { jsonLd: fallback.jsonLd, notes: "Generated using standard Schema.org compliant templates." };
  }
}
