import { parseGeminiError, runContentGeneration } from "../../src/server/geminiService.ts";

export default async function handler(req: any, res: any) {
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,POST");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { task, context, url, prompt } = req.body || {};

    if (!task && !prompt) {
      return res.status(400).json({
        error: "Either 'task' or 'prompt' parameter is required",
        code: "INVALID_REQUEST",
      });
    }

    const result = await runContentGeneration({
      task: task || "custom",
      context,
      url,
      prompt,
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
