import { getSolubilityRecord, solubilityRecords, soluteLabel } from "./catalog";
import { getMission, type MissionId } from "./missions";
import { judgeRule, type RuleId } from "./rules";
import { relationFromValues } from "./trial-engine";
import type { PredictionRelation } from "./types";

export type RuleChoice = {
  id: "keep" | "refine" | "replace";
  label: string;
  sentence: string;
  ruleId: RuleId;
};

export function getRuleChoices(missionId: MissionId): RuleChoice[] {
  const initialRule = getMission(missionId).initialRule;
  if (missionId === 1) {
    return [
      { id: "keep", label: "현재 규칙을 유지할래요.", sentence: initialRule, ruleId: "same-temperature-similar-solutes" },
      { id: "refine", label: "적용 범위를 다듬을래요.", sentence: "이 자료에서는 같은 온도와 물 100mL에서 용질에 따라 녹는 양이 달라요.", ruleId: "same-temperature-varies-by-solute" },
      { id: "replace", label: "새 근거에 맞게 바꿀래요.", sentence: "20°C 물 100mL에서는 설탕이 소금보다 훨씬 더 많이 녹아요.", ruleId: "same-temperature-varies-by-solute" },
    ];
  }
  if (missionId === 2) {
    return [
      { id: "keep", label: "현재 규칙을 유지할래요.", sentence: initialRule, ruleId: "sugar-always-large-increase" },
      { id: "refine", label: "자료 범위를 다듬을래요.", sentence: "이 자료의 설탕은 20~60°C에서 온도가 높아질수록 녹는 양이 늘어요.", ruleId: "temperature-varies-by-solute" },
      { id: "replace", label: "새 근거에 맞게 바꿀래요.", sentence: "온도의 영향 크기는 용질 종류에 따라 다를 수 있어요.", ruleId: "temperature-varies-by-solute" },
    ];
  }
  if (missionId === 3) {
    return [
      { id: "keep", label: "현재 규칙을 유지할래요.", sentence: initialRule, ruleId: "salt-large-temperature-increase" },
      { id: "refine", label: "소금 자료로 다듬을래요.", sentence: "이 자료의 소금은 20~60°C에서 온도가 높아져도 녹는 양이 조금만 달라져요.", ruleId: "temperature-varies-by-solute" },
      { id: "replace", label: "새 근거에 맞게 바꿀래요.", sentence: "온도의 영향 크기는 용질 종류에 따라 다를 수 있어요.", ruleId: "temperature-varies-by-solute" },
    ];
  }
  if (missionId === 4) {
    return [
      { id: "keep", label: "현재 규칙을 유지할래요.", sentence: initialRule, ruleId: "all-solutes-much-increase" },
      { id: "refine", label: "두 용질의 차이를 반영할래요.", sentence: "소금과 설탕은 온도가 높을 때 늘어나는 정도가 달라요.", ruleId: "temperature-varies-by-solute" },
      { id: "replace", label: "자료 범위에 맞게 바꿀래요.", sentence: "물 100mL의 소금·설탕, 20~60°C 자료 범위에서 확인한 규칙이에요.", ruleId: "temperature-varies-by-solute" },
    ];
  }
  return [
    { id: "keep", label: "현재 규칙을 유지할래요.", sentence: initialRule, ruleId: "added-amount-means-dissolved" },
    { id: "refine", label: "비교 기준을 다듬을래요.", sentence: "더 넣은 양과 실제로 녹은 양을 나누어 확인해야 해요.", ruleId: "dissolved-amount-comparison" },
    { id: "replace", label: "새 근거에 맞게 바꿀래요.", sentence: "같은 소금·물 100mL에서는 실제로 녹은 양으로 상대적 진하기를 비교해요.", ruleId: "dissolved-amount-comparison" },
  ];
}

export function getRuleFeedback(missionId: MissionId, choiceId: RuleChoice["id"]) {
  const choice = getRuleChoices(missionId).find((item) => item.id === choiceId);
  if (!choice) throw new Error("규칙 선택을 찾을 수 없어요.");
  return { choice, judgement: judgeRule(choice.ruleId) };
}

export function canApplyRuleChoice(missionId: MissionId, choiceId: RuleChoice["id"] | ""): boolean {
  return choiceId !== "" && getRuleFeedback(missionId, choiceId).judgement.status === "supported";
}

export function getApplicationObservation(missionId: MissionId): {
  baseDisplaySolubility: number;
  targetDisplaySolubility: number;
  relation: PredictionRelation;
} {
  const application = getMission(missionId).application;
  const baseDisplaySolubility = getSolubilityRecord(application.base.soluteId, application.base.temperatureC).displaySolubility;
  const targetDisplaySolubility = getSolubilityRecord(application.target.soluteId, application.target.temperatureC).displaySolubility;
  return { baseDisplaySolubility, targetDisplaySolubility, relation: relationFromValues(baseDisplaySolubility, targetDisplaySolubility) };
}

export function getApplicationLabels(missionId: MissionId) {
  const application = getMission(missionId).application;
  return {
    base: `${soluteLabel(application.base.soluteId)} ${application.base.temperatureC}°C`,
    target: `${soluteLabel(application.target.soluteId)} ${application.target.temperatureC}°C`,
  };
}

export function getChartRecords(zoomed: boolean) {
  return zoomed ? solubilityRecords.filter((record) => record.soluteId === "sodium-chloride") : solubilityRecords;
}

export function getMissionFiveConcentrationRows() {
  return [
    { id: "A", solute: "소금", added: 30, dissolved: 30, remaining: 0, comparison: "A는 같은 소금·물 100mL 비교의 기준이에요." },
    { id: "B", solute: "소금", added: 40, dissolved: 36, remaining: 4, comparison: "B는 A보다 상대적으로 더 진해요 (같은 소금·물 100mL)." },
    { id: "C", solute: "설탕", added: 40, dissolved: 40, remaining: 0, comparison: "C는 다른 용질이라 A/B와 진하기 순위를 정하지 않아요." },
  ] as const;
}
