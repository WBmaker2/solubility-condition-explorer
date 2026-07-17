export type SoluteId = "sodium-chloride" | "sucrose";
export type TemperatureC = 20 | 40 | 60;

export type ChangedVariable = "solute" | "temperature";
export type PredictionRelation =
  | "left-much-more"
  | "left-slightly-more"
  | "about-same"
  | "right-slightly-more"
  | "right-much-more";

export type ComparisonCondition = {
  soluteId: SoluteId;
  temperatureC: TemperatureC;
  waterVolumeMl: 100;
  container: "same";
  stirring: "same";
  waiting: "same";
};

export type TrialInput = {
  soluteId: SoluteId;
  temperatureC: TemperatureC;
  addedGrams: number;
};

export type TrialResult = TrialInput & {
  displaySolubility: number;
  dissolvedGrams: number;
  remainingSolidGrams: number;
  solutionMassGrams: number;
  totalMassBeforeGrams: number;
  totalMassAfterGrams: number;
};
