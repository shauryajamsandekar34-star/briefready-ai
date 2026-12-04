import { createServerFn } from "@tanstack/react-start";

import { analyzeBriefRequest } from "./brief.server";
import { briefInputSchema } from "./brief-validation";

export const analyzeBrief = createServerFn({ method: "POST" })
  .inputValidator((input) => briefInputSchema.parse(input))
  .handler(async ({ data }) => {
    const lovableApiKey = process.env["LOVABLE_API_KEY"];
    const geminiConnectionKey = process.env["UDC_GEMINI_API_API_KEY"];

    if (!lovableApiKey || !geminiConnectionKey) {
      throw new Error("BriefReady’s Gemini connection is not configured yet.");
    }

    return analyzeBriefRequest(data.request, { lovableApiKey, geminiConnectionKey });
  });