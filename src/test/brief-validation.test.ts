import { describe, expect, it } from "vitest";

import { assertGrounded, briefAnalysisSchema } from "@/lib/brief-validation";

describe("BriefReady source grounding", () => {
  const originalRequest = "Build a modern website quickly.";

  it("accepts confirmed and unclear phrases that appear exactly in the client request", () => {
    const analysis = briefAnalysisSchema.parse({
      summaryPhrases: ["Build a modern website quickly."],
      confirmedRequirements: [
        { requirement: "A website is requested", sourcePhrase: "website", category: "deliverable" },
      ],
      unclearRequirements: [
        {
          requirement: "Clarify the desired style",
          sourcePhrase: "modern",
          explanation: "The preferred visual direction is not described.",
        },
      ],
      missingInformation: [
        { requirement: "Delivery date", explanation: "No delivery date is stated." },
      ],
      confirmedDeliverables: [{ title: "Website", sourcePhrase: "website" }],
      clientQuestions: ["What delivery date should we plan around?"],
      completenessScore: 40,
      scoreFactors: [
        { title: "Timeline", impact: "large", detail: "No delivery date is stated." },
      ],
    });

    expect(() => assertGrounded(originalRequest, analysis)).not.toThrow();
  });

  it("rejects a confirmed detail that is not present in the client request", () => {
    const analysis = briefAnalysisSchema.parse({
      summaryPhrases: [],
      confirmedRequirements: [
        { requirement: "Blue branding", sourcePhrase: "blue branding", category: "feature" },
      ],
      unclearRequirements: [],
      missingInformation: [],
      confirmedDeliverables: [],
      clientQuestions: [],
      completenessScore: 0,
      scoreFactors: [],
    });

    expect(() => assertGrounded(originalRequest, analysis)).toThrow(
      "Some AI-generated details could not be matched to the original request.",
    );
  });
});