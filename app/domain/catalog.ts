import type { SoluteId, TemperatureC } from "./types";

export type SolubilityRecord = {
  soluteId: SoluteId;
  soluteLabel: "소금" | "설탕";
  chemistryName: "염화나트륨" | "자당";
  temperatureC: TemperatureC;
  sourceSolubility: number;
  displaySolubility: number;
  basis: "grams-per-100mL-water";
  roundingRule: "nearest-whole-gram";
};

export const roundToNearestWholeGram = (value: number): number => Math.floor(value + 0.5);

const makeRecord = (
  soluteId: SoluteId,
  soluteLabel: SolubilityRecord["soluteLabel"],
  chemistryName: SolubilityRecord["chemistryName"],
  temperatureC: TemperatureC,
  sourceSolubility: number,
): SolubilityRecord => ({
  soluteId,
  soluteLabel,
  chemistryName,
  temperatureC,
  sourceSolubility,
  displaySolubility: roundToNearestWholeGram(sourceSolubility),
  basis: "grams-per-100mL-water",
  roundingRule: "nearest-whole-gram",
});

export const solubilityRecords: readonly SolubilityRecord[] = [
  makeRecord("sodium-chloride", "소금", "염화나트륨", 20, 36),
  makeRecord("sodium-chloride", "소금", "염화나트륨", 40, 36.5),
  makeRecord("sodium-chloride", "소금", "염화나트륨", 60, 37.5),
  makeRecord("sucrose", "설탕", "자당", 20, 204),
  makeRecord("sucrose", "설탕", "자당", 40, 241),
  makeRecord("sucrose", "설탕", "자당", 60, 288),
];

export function getSolubilityRecord(
  soluteId: SoluteId,
  temperatureC: TemperatureC,
): SolubilityRecord {
  const record = solubilityRecords.find(
    (item) => item.soluteId === soluteId && item.temperatureC === temperatureC,
  );
  if (!record) throw new Error("요청한 용해량 자료를 찾을 수 없어요.");
  return record;
}

export function soluteLabel(soluteId: SoluteId): "소금" | "설탕" {
  return soluteId === "sodium-chloride" ? "소금" : "설탕";
}
