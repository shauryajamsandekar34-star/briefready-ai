import { z } from "zod";

export const briefInputSchema = z.object({
  request: z
    .string()
    .min(3, "Paste a client request to begin.")
    .max(8_000, "Keep the request under 8,000 characters.")
    .refine((value) => value.trim().length >= 3, "Paste a client request to begin."),
});

const confirmedRequirementSchema = z
  .object({
    requirement: z.string().trim().min(1).max(240),
    sourcePhrase: z.string().trim().min(1).max(500),
    category: z.enum(["feature", "deliverable", "constraint", "platform", "other"]),
  })
  .strict();

export const briefAnalysisSchema = z
  .object({
    summaryPhrases: z.array(z.string().trim().min(1).max(500)).max(12),
    confirmedRequirements: z.array(confirmedRequirementSchema).max(20),
    unclearRequirements: z
      .array(
        z
          .object({
            requirement: z.string().trim().min(1).max(240),
            sourcePhrase: z.string().trim().min(1).max(500),
            explanation: z.string().trim().min(1).max(600),
          })
          .strict(),
      )
      .max(20),
    missingInformation: z
      .array(
        z
          .object({
            requirement: z.string().trim().min(1).max(240),
            explanation: z.string().trim().min(1).max(600),
          })
          .strict(),
      )
      .max(20),
    confirmedDeliverables: z
      .array(
        z
          .object({
            title: z.string().trim().min(1).max(240),
            sourcePhrase: z.string().trim().min(1).max(500),
          })
          .strict(),
      )
      .max(12),
    clientQuestions: z.array(z.string().trim().min(1).max(500)).max(20),
    completenessScore: z.number().int().min(0).max(100),
    scoreFactors: z
      .array(
        z
          .object({
            title: z.string().trim().min(1).max(120),
            impact: z.enum(["small", "medium", "large"]),
            detail: z.string().trim().min(1).max(400),
          })
          .strict(),
      )
      .max(10),
  })
  .strict();

export type BriefAnalysisOutput = z.infer<typeof briefAnalysisSchema>;

export function assertGrounded(source: string, analysis: BriefAnalysisOutput): void {
  const citedPhrases = [
    ...analysis.summaryPhrases,
    ...analysis.confirmedRequirements.map((item) => item.sourcePhrase),
    ...analysis.unclearRequirements.map((item) => item.sourcePhrase),
    ...analysis.confirmedDeliverables.map((item) => item.sourcePhrase),
  ];

  if (citedPhrases.some((phrase) => !source.includes(phrase))) {
    throw new Error("Some AI-generated details could not be matched to the original request.");
  }
}