import type { MissionId } from "./missions";

export type LearningRecord = {
  missionId: MissionId;
  prediction: string;
  actualDisplay: string;
  evidence: string;
  initialRule: string;
  revisedRule: string;
  ruleDecision: string;
  applicationPrediction: string;
  applicationActual: string;
  applicationResult: string;
  scope: string;
};
