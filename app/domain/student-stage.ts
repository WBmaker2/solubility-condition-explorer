import type { PredictionRelation } from "./types";

export type StudentStageId = "compare" | "predict" | "observe" | "evidence" | "rule";
export type StudentStageStatus = "complete" | "current" | "future";

export const studentStages = [
  { id: "compare", label: "비교하기" },
  { id: "predict", label: "예상하기" },
  { id: "observe", label: "결과 보기" },
  { id: "evidence", label: "근거 찾기" },
  { id: "rule", label: "규칙 완성" },
] as const satisfies readonly { id: StudentStageId; label: string }[];

type StudentStageInput = {
  comparisonReady: boolean;
  predictionReady: boolean;
  observationShown: boolean;
  evidenceChosen: boolean;
};

export function deriveStudentStage(input: StudentStageInput): StudentStageId {
  if (!input.comparisonReady) return "compare";
  if (!input.predictionReady) return "predict";
  if (!input.observationShown) return "observe";
  if (!input.evidenceChosen) return "evidence";
  return "rule";
}

export function getStudentStageStates(current: StudentStageId, saved: boolean) {
  const currentIndex = studentStages.findIndex((stage) => stage.id === current);
  return studentStages.map((stage, index) => ({
    ...stage,
    status: (saved || index < currentIndex ? "complete" : index === currentIndex ? "current" : "future") as StudentStageStatus,
  }));
}

export function getNamedPredictionOptions(leftName: string, rightName: string): { value: PredictionRelation; label: string }[] {
  return [
    { value: "left-much-more", label: `${leftName}가 훨씬 더 많이 녹일 것 같아요.` },
    { value: "left-slightly-more", label: `${leftName}가 조금 더 많이 녹일 것 같아요.` },
    { value: "about-same", label: "두 비커가 비슷하게 녹일 것 같아요." },
    { value: "right-slightly-more", label: `${rightName}가 조금 더 많이 녹일 것 같아요.` },
    { value: "right-much-more", label: `${rightName}가 훨씬 더 많이 녹일 것 같아요.` },
  ];
}
