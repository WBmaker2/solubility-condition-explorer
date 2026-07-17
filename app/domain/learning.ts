import type { MissionId } from "./missions";
import type { ChangedVariable, PredictionRelation } from "./types";

export type ControlChecks = {
  water: boolean;
  container: boolean;
  stirring: boolean;
  waiting: boolean;
};

export type EvidenceId = "number" | "condition";
export type RuleChoiceId = "keep" | "refine" | "replace";
export type ScopeId = "same-range" | "all";

export type LearningRecord = {
  missionId: MissionId;
  changedVariable: ChangedVariable;
  checks: ControlChecks;
  predictionRelation: PredictionRelation;
  reason: string;
  evidenceId: EvidenceId;
  ruleChoice: RuleChoiceId;
  applicationPrediction: PredictionRelation;
  scopeId: ScopeId;
  prediction: string;
  actualDisplay: string;
  evidence: string;
  initialRule: string;
  revisedRule: string;
  ruleDecision: string;
  applicationPredictionDisplay: string;
  applicationActual: string;
  applicationResult: string;
  scope: string;
};

export function sortLearningRecords(records: readonly LearningRecord[]): LearningRecord[] {
  return [...records].sort((left, right) => left.missionId - right.missionId);
}
