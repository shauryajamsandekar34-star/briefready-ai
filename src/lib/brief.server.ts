import type { BriefAnalysis } from "./brief.types";

export async function analyzeBriefRequest(_request: string): Promise<BriefAnalysis> {
  throw new Error("The secure Gemini connection is still being set up.");
}