import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import {
  getGeminiClient,
  parseGeminiError,
  runWebsiteAudit,
  runContentGeneration,
  runGenericGemini,
} from "./src/server/geminiService.ts";
import {
  runAeoAnalysis,
  generateSingleAeoAnswer,
  generateAeoFaqModule,
} from "./src/server/aeoService.ts";
import {
  runGeoAnalysis,
} from "./src/server/geoService.ts";
import {
  runSchemaAudit,
  generateCustomSchemaWithGemini,
  generateSchemaJsonLd,
} from "./src/server/schemaService.ts";
import {
  generateContentStudioPiece,
} from "./src/server/contentStudioService.ts";
import {
  executeCompetitorAnalysis,
} from "./src/server/competitorService.ts";
import {
  generateAiQueriesWithGemini,
} from "./src/server/queryGeneratorService.ts";
import {
  checkMonitoringProviderStatus,
  executeLiveQueryCheck,
} from "./src/server/monitoringService.ts";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// 1. Health & Status Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    app: "Spark AI Visibility",
    timestamp: new Date().toISOString(),
  });
});

// 2. Gemini Connection & Status Check
app.get("/api/gemini", (req, res) => {
  const isConfigured = Boolean(
    process.env.GEMINI_API_KEY &&
    process.env.GEMINI_API_KEY !== "your_key" &&
    process.env.GEMINI_API_KEY.trim() !== ""
  );

  res.json({
    configured: isConfigured,
    model: "gemini-3.7-flash",
    message: isConfigured
      ? "Gemini API is configured and ready on the server."
      : "GEMINI_API_KEY is not configured in server environment variables.",
  });
});

// 3. Universal Server-Side Gemini Request Endpoint
app.post("/api/gemini", async (req, res) => {
  try {
    const { prompt, systemInstruction, model, responseMimeType, temperature } = req.body;

    if (!prompt) {
      return res.status(400).json({
        error: "Missing required parameter 'prompt'",
        code: "INVALID_REQUEST",
      });
    }

    const result = await runGenericGemini({
      prompt,
      systemInstruction,
      model,
      responseMimeType,
      temperature,
    });

    return res.json(result);
  } catch (error: any) {
    const parsed = parseGeminiError(error);
    console.error("Gemini API execution error:", error);
    return res.status(parsed.status).json({
      error: parsed.message,
      code: parsed.code,
    });
  }
});

// 4. Dedicated AI-Powered Website Visibility Audit Endpoint
app.post("/api/ai/audit", async (req, res) => {
  try {
    const { url, websiteId, userId, domain } = req.body;

    if (!url) {
      return res.status(400).json({
        error: "Website URL is required for audit",
        code: "INVALID_REQUEST",
      });
    }

    const auditResult = await runWebsiteAudit({
      url,
      websiteId,
      userId,
      domain,
    });

    return res.json(auditResult);
  } catch (error: any) {
    const parsed = parseGeminiError(error);
    console.error("Website Audit Error:", error);
    return res.status(parsed.status).json({
      error: parsed.message,
      code: parsed.code,
    });
  }
});

// 5. Dedicated AEO Content Studio & Schema Generator Endpoint
app.post("/api/ai/generate", async (req, res) => {
  try {
    const { task, context, url, prompt } = req.body;

    if (!task && !prompt) {
      return res.status(400).json({
        error: "Either 'task' or 'prompt' parameter is required",
        code: "INVALID_REQUEST",
      });
    }

    const generationResult = await runContentGeneration({
      task: task || "custom",
      context,
      url,
      prompt,
    });

    return res.json(generationResult);
  } catch (error: any) {
    const parsed = parseGeminiError(error);
    console.error("Content Generation Error:", error);
    return res.status(parsed.status).json({
      error: parsed.message,
      code: parsed.code,
    });
  }
});

// 6. Dedicated Complete AEO Analysis Endpoint
app.post("/api/ai/aeo/analyze", async (req, res) => {
  try {
    const { url, websiteId, userId, domain, existingAudit } = req.body;

    if (!url) {
      return res.status(400).json({
        error: "Website URL is required for AEO analysis",
        code: "INVALID_REQUEST",
      });
    }

    const aeoRecord = await runAeoAnalysis({
      url,
      websiteId,
      userId,
      domain,
      existingAudit,
    });

    return res.json(aeoRecord);
  } catch (error: any) {
    const parsed = parseGeminiError(error);
    console.error("AEO Analysis Error:", error);
    return res.status(parsed.status).json({
      error: parsed.message,
      code: parsed.code,
    });
  }
});

// 7. Single AEO Direct Answer Generator Endpoint
app.post("/api/ai/aeo/generate-answer", async (req, res) => {
  try {
    const { question, category, domain, url, context } = req.body;

    if (!question) {
      return res.status(400).json({
        error: "Parameter 'question' is required",
        code: "INVALID_REQUEST",
      });
    }

    const result = await generateSingleAeoAnswer({
      question,
      category: category || "Informational",
      domain: domain || "example.com",
      url: url || `https://${domain || "example.com"}`,
      context,
    });

    return res.json(result);
  } catch (error: any) {
    const parsed = parseGeminiError(error);
    console.error("AEO Single Answer Generation Error:", error);
    return res.status(parsed.status).json({
      error: parsed.message,
      code: parsed.code,
    });
  }
});

// 8. AEO FAQ & Schema Generator Endpoint
app.post("/api/ai/aeo/generate-faq", async (req, res) => {
  try {
    const { domain, url, questions, context } = req.body;

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({
        error: "Array of 'questions' is required",
        code: "INVALID_REQUEST",
      });
    }

    const result = await generateAeoFaqModule({
      domain: domain || "example.com",
      url: url || `https://${domain || "example.com"}`,
      questions,
      context,
    });

    return res.json(result);
  } catch (error: any) {
    const parsed = parseGeminiError(error);
    console.error("AEO FAQ Module Generation Error:", error);
    return res.status(parsed.status).json({
      error: parsed.message,
      code: parsed.code,
    });
  }
});

// 9. Dedicated Complete GEO (Generative Engine Optimization) Analysis Endpoint
app.post("/api/ai/geo/analyze", async (req, res) => {
  try {
    const { url, websiteId, userId, domain, existingAudit } = req.body;

    if (!url) {
      return res.status(400).json({
        error: "Website URL is required for GEO analysis",
        code: "INVALID_REQUEST",
      });
    }

    const geoRecord = await runGeoAnalysis({
      url,
      websiteId,
      userId,
      domain,
      existingAudit,
    });

    return res.json(geoRecord);
  } catch (error: any) {
    const parsed = parseGeminiError(error);
    console.error("GEO Analysis Error:", error);
    return res.status(parsed.status).json({
      error: parsed.message,
      code: parsed.code,
    });
  }
});

// 10. Dedicated Schema Audit Endpoint
app.post("/api/ai/schema/audit", async (req, res) => {
  try {
    const { url, websiteId, userId, domain, existingAudit } = req.body;

    if (!url) {
      return res.status(400).json({
        error: "Website URL is required for Schema audit",
        code: "INVALID_REQUEST",
      });
    }

    const schemaAudit = await runSchemaAudit({
      url,
      websiteId,
      userId,
      domain,
      existingAudit,
    });

    return res.json(schemaAudit);
  } catch (error: any) {
    const parsed = parseGeminiError(error);
    console.error("Schema Audit Error:", error);
    return res.status(parsed.status).json({
      error: parsed.message,
      code: parsed.code,
    });
  }
});

// 11. Schema Generation / Customizer Endpoint
app.post("/api/ai/schema/generate", async (req, res) => {
  try {
    const { schemaType, domain, url, businessName, customDetails, legitReviews } = req.body;

    if (!schemaType || !domain || !url) {
      return res.status(400).json({
        error: "Missing required parameters (schemaType, domain, url)",
        code: "INVALID_REQUEST",
      });
    }

    const result = await generateCustomSchemaWithGemini({
      schemaType,
      domain,
      url,
      businessName,
      customDetails,
      legitReviews,
    });

    return res.json(result);
  } catch (error: any) {
    const parsed = parseGeminiError(error);
    console.error("Schema Generation Error:", error);
    return res.status(parsed.status).json({
      error: parsed.message,
      code: parsed.code,
    });
  }
});

// 12. AI Content Studio Generator Endpoint
app.post("/api/ai/content-studio/generate", async (req, res) => {
  try {
    const inputs = req.body;

    if (!inputs.topic) {
      return res.status(400).json({
        error: "Topic is required for content generation",
        code: "INVALID_REQUEST",
      });
    }

    const result = await generateContentStudioPiece({
      contentType: inputs.contentType || "blog",
      topic: inputs.topic,
      business: inputs.business || "",
      industry: inputs.industry || "",
      targetAudience: inputs.targetAudience || "",
      country: inputs.country || "",
      location: inputs.location || "",
      primaryKeyword: inputs.primaryKeyword || inputs.topic,
      secondaryKeywords: inputs.secondaryKeywords || "",
      tone: inputs.tone || "Authoritative & Expert",
      wordCount: inputs.wordCount || "800 - 1,200 words",
    });

    return res.json(result);
  } catch (error: any) {
    const parsed = parseGeminiError(error);
    console.error("Content Studio Generation Error:", error);
    return res.status(parsed.status).json({
      error: parsed.message,
      code: parsed.code,
    });
  }
});

// 13. Dedicated Competitor Analysis & AI Gap Analysis Endpoint
app.post("/api/competitors/analyze", async (req, res) => {
  try {
    const { yourUrl, competitorUrls, websiteId, userId } = req.body;

    if (!yourUrl || typeof yourUrl !== "string") {
      return res.status(400).json({
        error: "Your website URL ('yourUrl') is required",
        code: "INVALID_REQUEST",
      });
    }

    if (!Array.isArray(competitorUrls) || competitorUrls.length === 0) {
      return res.status(400).json({
        error: "At least 1 competitor URL is required in 'competitorUrls' array",
        code: "INVALID_REQUEST",
      });
    }

    const report = await executeCompetitorAnalysis({
      yourUrl,
      competitorUrls: competitorUrls.slice(0, 5),
      websiteId,
      userId,
    });

    return res.json(report);
  } catch (error: any) {
    const parsed = parseGeminiError(error);
    console.error("Competitor Analysis Error:", error);
    return res.status(parsed.status).json({
      error: parsed.message,
      code: parsed.code,
    });
  }
});

// 14. Dedicated AI Query Generator Endpoint
app.post("/api/ai/queries/generate", async (req, res) => {
  try {
    const { business, industry, location, services, targetAudience, categories, queryCountPerCategory, additionalContext, websiteId, userId } = req.body;

    if (!business || !industry) {
      return res.status(400).json({
        error: "Both 'business' and 'industry' are required fields.",
        code: "INVALID_REQUEST",
      });
    }

    const result = await generateAiQueriesWithGemini({
      business,
      industry,
      location: location || "Global",
      services: services || [],
      targetAudience: targetAudience || "General Consumers",
      categories,
      queryCountPerCategory: queryCountPerCategory || 4,
      additionalContext,
      websiteId,
      userId,
    });

    return res.json(result);
  } catch (error: any) {
    const parsed = parseGeminiError(error);
    console.error("AI Query Generator Error:", error);
    return res.status(parsed.status).json({
      error: parsed.message,
      code: parsed.code,
    });
  }
});

// 15. AI Monitoring Provider Status
app.post("/api/monitoring/status", async (req, res) => {
  try {
    const { providerConfig } = req.body;
    const status = await checkMonitoringProviderStatus(providerConfig);
    return res.json(status);
  } catch (error: any) {
    return res.status(500).json({
      configured: false,
      message: error.message || "Failed to check provider status",
    });
  }
});

// 16. Execute Live AI Search Query Check
app.post("/api/monitoring/live-check", async (req, res) => {
  try {
    const { query, platform, targetBrandName, targetDomain, competitors, providerConfig } = req.body;

    if (!query || !platform) {
      return res.status(400).json({
        success: false,
        configured: false,
        error: "Query and platform are required",
      });
    }

    const result = await executeLiveQueryCheck({
      query,
      platform,
      targetBrandName: targetBrandName || "",
      targetDomain: targetDomain || "",
      competitors: competitors || [],
      providerConfig,
    });

    return res.json(result);
  } catch (error: any) {
    console.error("Live Check Error:", error);
    return res.status(500).json({
      success: false,
      configured: false,
      error: error.message || "Failed to execute live check",
    });
  }
});

// 6. Vite Middleware (Dev) / Static Serving (Production)
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Spark AI Visibility server running at http://0.0.0.0:${PORT}`);
  });
}

start();
