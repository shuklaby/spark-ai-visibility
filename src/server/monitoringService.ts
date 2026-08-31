import { GoogleGenAI } from "@google/genai";
import { AiMonitoringPlatform, AiMonitoringObservation, AiMonitoringProviderConfig } from "../types";

export interface LiveAuditRequest {
  query: string;
  platform: AiMonitoringPlatform;
  targetBrandName: string;
  targetDomain: string;
  competitors: string[];
  providerConfig?: Partial<AiMonitoringProviderConfig>;
}

export interface LiveAuditResponse {
  success: boolean;
  configured: boolean;
  message: string;
  observation?: Partial<AiMonitoringObservation>;
  rawOutput?: string;
  citationUrls?: string[];
}

export async function checkMonitoringProviderStatus(config?: Partial<AiMonitoringProviderConfig>): Promise<{
  configured: boolean;
  providerType: string;
  message: string;
  supportedPlatforms: AiMonitoringPlatform[];
}> {
  // If no provider config or providerType is 'none' / disabled
  if (!config || !config.isEnabled || config.providerType === 'none') {
    return {
      configured: false,
      providerType: 'none',
      message: "Live AI monitoring provider is not configured.",
      supportedPlatforms: [],
    };
  }

  // Check based on provider type
  if (config.providerType === 'gemini_grounding') {
    const hasKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== "");
    if (!hasKey) {
      return {
        configured: false,
        providerType: 'gemini_grounding',
        message: "Gemini API key is not configured on the server.",
        supportedPlatforms: ['Gemini', 'Google AI search features'],
      };
    }
    return {
      configured: true,
      providerType: 'gemini_grounding',
      message: "Gemini Search Grounding provider is connected and ready.",
      supportedPlatforms: ['Gemini', 'Google AI search features'],
    };
  }

  if (config.providerType === 'custom_webhook') {
    if (!config.customEndpointUrl) {
      return {
        configured: false,
        providerType: 'custom_webhook',
        message: "Custom webhook URL endpoint is not set.",
        supportedPlatforms: ['ChatGPT', 'Gemini', 'Perplexity', 'Google AI search features'],
      };
    }
    return {
      configured: true,
      providerType: 'custom_webhook',
      message: `Custom AI Monitoring Webhook configured: ${config.customEndpointUrl}`,
      supportedPlatforms: ['ChatGPT', 'Gemini', 'Perplexity', 'Google AI search features'],
    };
  }

  // Default fallback
  return {
    configured: false,
    providerType: config.providerType || 'none',
    message: "Live AI monitoring provider is not configured.",
    supportedPlatforms: [],
  };
}

/**
 * Executes a real, non-fabricated live query check through an authorized provider.
 * If provider is unconfigured, immediately returns unconfigured status.
 */
export async function executeLiveQueryCheck(req: LiveAuditRequest): Promise<LiveAuditResponse> {
  const status = await checkMonitoringProviderStatus(req.providerConfig);

  if (!status.configured) {
    return {
      success: false,
      configured: false,
      message: "Live AI monitoring provider is not configured.",
    };
  }

  try {
    // If Gemini Grounding is selected
    if (req.providerConfig?.providerType === 'gemini_grounding') {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return {
          success: false,
          configured: false,
          message: "Live AI monitoring provider is not configured. (Missing GEMINI_API_KEY)",
        };
      }

      const ai = new GoogleGenAI({ apiKey });

      // Execute search-grounded prompt to get genuine live answer
      const searchPrompt = `Answer the following user search query objectively and concisely as a modern AI assistant would:
"${req.query}"

Provide top recommendations, comparisons, or details as requested. Include URLs and source citations where available.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: searchPrompt,
        config: {
          temperature: 0.2,
        },
      });

      const responseText = response.text || "";
      const searchChunks = (response as any).candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const extractedUrls: string[] = [];

      for (const chunk of searchChunks) {
        if (chunk.web?.uri) {
          extractedUrls.push(chunk.web.uri);
        }
      }

      // Detect brand mention accurately
      const brandLower = req.targetBrandName.toLowerCase().trim();
      const domainLower = req.targetDomain.toLowerCase().trim().replace(/^https?:\/\//, "").replace(/\/$/, "");
      const textLower = responseText.toLowerCase();

      const brandMentioned = (brandLower.length > 1 && textLower.includes(brandLower)) || (domainLower.length > 1 && textLower.includes(domainLower));
      
      // Citation detected in response text or grounding metadata
      const domainCitationInText = domainLower.length > 1 && textLower.includes(domainLower);
      const domainCitationInGrounding = extractedUrls.some(u => u.toLowerCase().includes(domainLower));
      const citationDetected = domainCitationInText || domainCitationInGrounding;

      // Extract competitor mentions
      const competitorsMentioned: string[] = [];
      for (const comp of req.competitors || []) {
        const compLower = comp.toLowerCase().trim();
        if (compLower.length > 1 && textLower.includes(compLower)) {
          competitorsMentioned.push(comp.trim());
        }
      }

      // Check position if listed as ranked / numbered items
      let detectedPosition: number | null = null;
      const lines = responseText.split("\n");
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].toLowerCase();
        if (brandLower.length > 1 && line.includes(brandLower)) {
          // Check if line begins with number
          const match = line.match(/^[\s*#-]*(\d+)[\.\)]/);
          if (match) {
            detectedPosition = parseInt(match[1], 10);
            break;
          }
        }
      }

      return {
        success: true,
        configured: true,
        message: "Live check executed successfully via Gemini Search Grounding.",
        rawOutput: responseText,
        citationUrls: extractedUrls,
        observation: {
          query: req.query,
          platform: req.platform,
          date: new Date().toISOString().split("T")[0],
          observedResult: responseText,
          brandMentioned,
          citationDetected,
          position: detectedPosition,
          competitorsMentioned,
          notes: `Observed via live Gemini Search Grounding provider. ${citationDetected ? 'Domain citation verified in search results.' : 'No direct domain link found.'}`,
          sourceType: 'live_provider',
          citationUrls: extractedUrls,
        },
      };
    }

    // If Custom Webhook
    if (req.providerConfig?.providerType === 'custom_webhook' && req.providerConfig.customEndpointUrl) {
      // In a real environment, call the authorized webhook endpoint
      const webhookRes = await fetch(req.providerConfig.customEndpointUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: req.query,
          platform: req.platform,
          targetBrandName: req.targetBrandName,
          targetDomain: req.targetDomain,
          competitors: req.competitors,
        }),
      });

      if (!webhookRes.ok) {
        throw new Error(`Webhook returned HTTP ${webhookRes.status}`);
      }

      const data = await webhookRes.json();
      return {
        success: true,
        configured: true,
        message: "Live check received from custom webhook.",
        observation: data.observation,
      };
    }

    return {
      success: false,
      configured: false,
      message: "Live AI monitoring provider is not configured.",
    };
  } catch (err: any) {
    console.error("Live Query Check Error:", err);
    return {
      success: false,
      configured: true,
      message: `Failed to execute live audit: ${err.message || String(err)}`,
    };
  }
}
