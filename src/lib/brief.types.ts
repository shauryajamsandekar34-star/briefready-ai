export type RequirementCategory = "feature" | "deliverable" | "constraint" | "platform" | "other";

export interface ConfirmedRequirement {
  requirement: string;
  sourcePhrase: string;
  category: RequirementCategory;
}

export interface UnclearRequirement {
  requirement: string;
  sourcePhrase: string;
  explanation: string;
}

export interface MissingInformation {
  requirement: string;
  explanation: string;
}

export interface ConfirmedDeliverable {
  title: string;
  sourcePhrase: string;
}

export interface CompletenessFactor {
  title: string;
  impact: "small" | "medium" | "large";
  detail: string;
}

export interface BriefAnalysis {
  summaryPhrases: string[];
  confirmedRequirements: ConfirmedRequirement[];
  unclearRequirements: UnclearRequirement[];
  missingInformation: MissingInformation[];
  confirmedDeliverables: ConfirmedDeliverable[];
  clientQuestions: string[];
  completenessScore: number;
  scoreFactors: CompletenessFactor[];
}

export type ChecklistItem = {
  id: string;
  label: string;
  status: "confirmed" | "to-confirm";
  sourcePhrase?: string;
};