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
import {
  billingService,
  SERVER_PLANS,
  OPERATION_COSTS,
} from "./src/server/billingService.ts";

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
    const clientUserId = userId || (req.headers["x-user-id"] as string) || "anonymous";

    console.log(`[Server Audit API] Request received for URL: ${url || "N/A"} | UID: ${clientUserId} | WebsiteId: ${websiteId || "N/A"}`);

    const userMetadata = {
      plan: (req.headers["x-user-plan"] as string) || req.body.userPlan || req.body.plan || "free",
      subscriptionStatus: (req.headers["x-subscription-status"] as string) || req.body.subscriptionStatus || "active",
      renewalDate: (req.headers["x-renewal-date"] as string) || req.body.renewalDate,
    };

    const access = billingService.validateFeatureAccess(userMetadata, "free", "AI Website Audit");
    if (!access.allowed) {
      console.warn(`[Server Audit API] Access check rejected for UID: ${clientUserId}. Reason: ${access.reason}`);
      return res.status(access.statusCode).json({
        error: access.reason,
        code: access.code,
      });
    }

    if (!url || typeof url !== "string" || !url.trim()) {
      return res.status(400).json({
        error: "Website URL is required for audit",
        code: "INVALID_REQUEST",
      });
    }

    const auditResult = await runWebsiteAudit({
      url: url.trim(),
      websiteId,
      userId: clientUserId !== "anonymous" ? clientUserId : undefined,
      domain,
    });

    console.log(`[Server Audit API] Audit completed successfully for URL: ${url} | Overall Score: ${auditResult.overallScore} | Status: 200`);
    return res.json(auditResult);
  } catch (error: any) {
    const parsed = parseGeminiError(error);
    console.error("[Server Audit API] Error during website audit:", error?.message || error);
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

    const userMetadata = {
      plan: (req.headers["x-user-plan"] as string) || inputs.userPlan || inputs.plan || "free",
      subscriptionStatus: (req.headers["x-subscription-status"] as string) || inputs.subscriptionStatus || "active",
      renewalDate: (req.headers["x-renewal-date"] as string) || inputs.renewalDate,
    };

    const access = billingService.validateFeatureAccess(userMetadata, "free", "AI Content Studio");
    if (!access.allowed) {
      return res.status(access.statusCode).json({
        error: access.reason,
        code: access.code,
      });
    }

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

    const userMetadata = {
      plan: (req.headers["x-user-plan"] as string) || req.body.userPlan || req.body.plan || "free",
      subscriptionStatus: (req.headers["x-subscription-status"] as string) || req.body.subscriptionStatus || "active",
      renewalDate: (req.headers["x-renewal-date"] as string) || req.body.renewalDate,
    };

    const access = billingService.validateFeatureAccess(userMetadata, "growth", "Competitor AI Gap Analysis");
    if (!access.allowed) {
      return res.status(access.statusCode).json({
        error: access.reason,
        code: access.code,
      });
    }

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

    const userMetadata = {
      plan: (req.headers["x-user-plan"] as string) || req.body.userPlan || req.body.plan || "free",
      subscriptionStatus: (req.headers["x-subscription-status"] as string) || req.body.subscriptionStatus || "active",
      renewalDate: (req.headers["x-renewal-date"] as string) || req.body.renewalDate,
    };

    const access = billingService.validateFeatureAccess(userMetadata, "free", "AI Query Generation");
    if (!access.allowed) {
      return res.status(access.statusCode).json({
        error: access.reason,
        code: access.code,
      });
    }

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

// 17. Billing Configuration & Public Status
app.get("/api/billing/config", (req, res) => {
  res.json({
    status: "ok",
    keyId: billingService.getPublicKey(),
    isLiveConfigured: billingService.isLiveConfigured(),
    plans: SERVER_PLANS,
    operationCosts: OPERATION_COSTS,
  });
});

// 18. Create Razorpay Order
app.post("/api/billing/create-order", async (req, res) => {
  try {
    const { planId, billingCycle, userId, userEmail, userName } = req.body;

    if (!planId || !userId) {
      return res.status(400).json({
        error: "Missing required planId or userId",
      });
    }

    const order = await billingService.createOrder({
      planId: (planId as string).toLowerCase(),
      billingCycle: billingCycle || "monthly",
      userId,
      userEmail: userEmail || "user@sparkvisibility.ai",
      userName,
    });

    return res.json({
      success: true,
      order,
    });
  } catch (error: any) {
    console.error("Create Order Error:", error);
    return res.status(500).json({
      error: error.message || "Failed to create payment order",
    });
  }
});

// 19. Verify Razorpay Payment (Server-Side Signature Validation)
app.post("/api/billing/verify-payment", async (req, res) => {
  try {
    const { orderId, paymentId, signature, planId, userId, userEmail, billingCycle } = req.body;

    if (!orderId || !paymentId || !signature || !planId || !userId) {
      return res.status(400).json({
        success: false,
        error: "Missing required verification fields (orderId, paymentId, signature, planId, userId)",
      });
    }

    const verification = billingService.verifyPaymentSignature({
      orderId,
      paymentId,
      signature,
      planId,
      userId,
      userEmail,
      billingCycle,
    });

    if (!verification.verified) {
      return res.status(400).json({
        success: false,
        error: verification.error || "Invalid Razorpay payment signature",
      });
    }

    const targetPlan = SERVER_PLANS[planId.toLowerCase()] || SERVER_PLANS.starter;
    const renewalDays = billingCycle === "annual" ? 365 : 30;
    const renewalDate = new Date(Date.now() + renewalDays * 24 * 60 * 60 * 1000).toISOString();
    const invoiceNumber = `INV-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    return res.json({
      success: true,
      verified: true,
      plan: planId.toLowerCase(),
      subscriptionStatus: "active",
      creditsTotal: targetPlan.credits,
      creditsRemaining: targetPlan.credits,
      renewalDate,
      invoiceNumber,
      orderId,
      paymentId,
      message: `Successfully upgraded to ${targetPlan.name} plan with ${targetPlan.credits.toLocaleString()} AI credits.`,
    });
  } catch (error: any) {
    console.error("Payment Verification Error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Payment verification failed",
    });
  }
});

// 20. Razorpay Webhook Handler
app.post("/api/billing/webhook", async (req, res) => {
  try {
    const signature = req.headers["x-razorpay-signature"] as string;
    const rawBody = JSON.stringify(req.body);

    if (signature && !billingService.verifyWebhookSignature(rawBody, signature)) {
      return res.status(400).json({ error: "Invalid webhook signature" });
    }

    const event = req.body.event;
    const payload = req.body.payload;

    console.log(`[Razorpay Webhook Received]: ${event}`);

    // Map webhook event to subscription status
    let subscriptionStatus = "active";
    if (event === "subscription.cancelled" || event === "subscription.halted") {
      subscriptionStatus = "cancelled";
    } else if (event === "payment.failed" || event === "subscription.paused") {
      subscriptionStatus = "payment_failed";
    } else if (event === "subscription.expired") {
      subscriptionStatus = "expired";
    }

    return res.json({
      status: "received",
      event,
      subscriptionStatus,
      processedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Webhook processing error:", error);
    return res.status(500).json({ error: error.message || "Webhook processing error" });
  }
});

// 21. Cancel Subscription
app.post("/api/billing/cancel-subscription", async (req, res) => {
  try {
    const { userId, reason } = req.body;
    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    return res.json({
      success: true,
      subscriptionStatus: "cancelled",
      message: "Subscription successfully cancelled. You will retain access until the end of your billing cycle.",
      cancelledAt: new Date().toISOString(),
      reason: reason || "User requested cancellation",
    });
  } catch (error: any) {
    console.error("Cancel subscription error:", error);
    return res.status(500).json({ error: error.message || "Failed to cancel subscription" });
  }
});

// 22. Webhook Simulator (for developer & preview testing)
app.post("/api/billing/simulate-webhook", async (req, res) => {
  try {
    const { status, plan, userId } = req.body;
    const validStatuses = ["active", "cancelled", "expired", "payment_failed"];
    const targetStatus = validStatuses.includes(status) ? status : "active";
    const targetPlan = SERVER_PLANS[plan?.toLowerCase()] || SERVER_PLANS.growth;

    return res.json({
      success: true,
      simulated: true,
      event: `subscription.${targetStatus === "active" ? "activated" : targetStatus}`,
      subscriptionStatus: targetStatus,
      plan: plan || "growth",
      creditsTotal: targetPlan.credits,
      creditsRemaining: targetPlan.credits,
      message: `Simulated subscription transition to '${targetStatus}' for ${targetPlan.name} plan.`,
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// 23. AI Credit Check & Cost Enquiry
app.post("/api/credits/check", (req, res) => {
  const { operation } = req.body;
  const cost = OPERATION_COSTS[operation] || 2;
  return res.json({
    operation: operation || "General AI task",
    cost,
    allCosts: OPERATION_COSTS,
  });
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
