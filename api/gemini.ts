import type { IncomingMessage, ServerResponse } from "http";
import { parseGeminiError, runGenericGemini } from "../src/server/geminiService.ts";

export default async function handler(req: any, res: any) {
  // Enable CORS if needed
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,PATCH,DELETE,POST,PUT");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version"
  );

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method === "GET") {
    const isConfigured = Boolean(
      process.env.GEMINI_API_KEY &&
      process.env.GEMINI_API_KEY !== "your_key" &&
      process.env.GEMINI_API_KEY.trim() !== ""
    );

    return res.status(200).json({
      configured: isConfigured,
      model: "gemini-3.7-flash",
      message: isConfigured
        ? "Gemini API is configured and ready."
        : "GEMINI_API_KEY is not configured in server environment variables.",
    });
  }

  if (req.method === "POST") {
    try {
      const { prompt, systemInstruction, model, responseMimeType, temperature } = req.body || {};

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

      return res.status(200).json(result);
    } catch (error: any) {
      const parsed = parseGeminiError(error);
      return res.status(parsed.status).json({
        error: parsed.message,
        code: parsed.code,
      });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
