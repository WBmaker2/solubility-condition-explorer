import { getSolubilityRecord } from "./catalog";
import type {
  ChangedVariable,
  ComparisonCondition,
  PredictionRelation,
  SoluteId,
  TemperatureC,
  TrialInput,
  TrialResult,
} from "./types";

export type DifferenceLabel = "almost-same" | "slightly-more" | "much-more";

export function classifyDifference(differenceGrams: number): DifferenceLabel {
  const difference = Math.abs(differenceGrams);
  if (difference <= 2) return "almost-same";
  if (difference <= 20) return "slightly-more";
  return "much-more";
}

export function runDissolutionTrial(input: TrialInput): TrialResult {
  const displaySolubility = getSolubilityRecord(
    input.soluteId,
    input.temperatureC,
  ).displaySolubility;
  const addedGrams = Math.max(0, input.addedGrams);
  const dissolvedGrams = Math.min(addedGrams, displaySolubility);
  const remainingSolidGrams = Math.max(0, addedGrams - dissolvedGrams);
  const waterMassGrams = 100;

  return {
    ...input,
    addedGrams,
    displaySolubility,
    dissolvedGrams,
    remainingSolidGrams,
    solutionMassGrams: waterMassGrams + dissolvedGrams,
    totalMassBeforeGrams: waterMassGrams + addedGrams,
    totalMassAfterGrams: waterMassGrams + dissolvedGrams + remainingSolidGrams,
  };
}

export function validateControlledComparison(
  left: ComparisonCondition,
  right: ComparisonCondition,
  changedVariable: ChangedVariable,
): { valid: boolean; changedFields: string[]; message: string } {
  const changedFields = (
    ["soluteId", "temperatureC", "waterVolumeMl", "container", "stirring", "waiting"] as const
  ).filter((field) => left[field] !== right[field]);
  const intendedField = changedVariable === "solute" ? "soluteId" : "temperatureC";
  const valid = changedFields.length === 1 && changedFields[0] === intendedField;

  return {
    valid,
    changedFields: [...changedFields],
    message: valid
      ? "바꾼 조건이 하나라서 공정하게 비교할 수 있어요."
      : "두 조건을 한꺼번에 바꾸면 무엇 때문인지 알기 어려워요.",
  };
}

export function relationFromValues(
  leftValue: number,
  rightValue: number,
): PredictionRelation {
  const label = classifyDifference(leftValue - rightValue);
  if (label === "almost-same") return "about-same";
  const leftIsMore = leftValue > rightValue;
  if (label === "slightly-more") {
    return leftIsMore ? "left-slightly-more" : "right-slightly-more";
  }
  return leftIsMore ? "left-much-more" : "right-much-more";
}

type ObservableCondition = Pick<ComparisonCondition, "soluteId" | "temperatureC">;

export function observeComparison(
  left: ObservableCondition,
  right: ObservableCondition,
  prediction: PredictionRelation,
): {
  prediction: PredictionRelation;
  observation: {
    leftDisplaySolubility: number;
    rightDisplaySolubility: number;
    relation: PredictionRelation;
  };
} {
  const leftDisplaySolubility = getSolubilityRecord(
    left.soluteId as SoluteId,
    left.temperatureC as TemperatureC,
  ).displaySolubility;
  const rightDisplaySolubility = getSolubilityRecord(
    right.soluteId as SoluteId,
    right.temperatureC as TemperatureC,
  ).displaySolubility;

  return {
    prediction,
    observation: {
      leftDisplaySolubility,
      rightDisplaySolubility,
      relation: relationFromValues(leftDisplaySolubility, rightDisplaySolubility),
    },
  };
}
