import assert from "node:assert/strict";
import test from "node:test";

import {
  getSolubilityRecord,
  roundToNearestWholeGram,
  solubilityRecords,
} from "../app/domain/catalog";
import {
  classifyDifference,
  observeComparison,
  runDissolutionTrial,
  validateControlledComparison,
} from "../app/domain/trial-engine";
import { judgeRule } from "../app/domain/rules";

test("six display values and nearest-whole-gram rounding are exact", () => {
  assert.deepEqual(
    solubilityRecords.map((record) => record.displaySolubility),
    [36, 37, 38, 204, 241, 288],
  );
  assert.equal(roundToNearestWholeGram(36.5), 37);
  assert.equal(roundToNearestWholeGram(37.5), 38);
  assert.equal(getSolubilityRecord("sucrose", 60).sourceSolubility, 288);
});

test("trial engine separates dissolved and remaining solid mass while conserving mass", () => {
  const trial = runDissolutionTrial({
    soluteId: "sodium-chloride",
    temperatureC: 20,
    addedGrams: 40,
  });

  assert.equal(trial.dissolvedGrams, 36);
  assert.equal(trial.remainingSolidGrams, 4);
  assert.equal(trial.solutionMassGrams, 136);
  assert.equal(trial.totalMassBeforeGrams, 140);
  assert.equal(trial.totalMassAfterGrams, 140);
});

test("difference labels use the 2/3/20/21g boundaries", () => {
  assert.equal(classifyDifference(2), "almost-same");
  assert.equal(classifyDifference(3), "slightly-more");
  assert.equal(classifyDifference(20), "slightly-more");
  assert.equal(classifyDifference(21), "much-more");
});

test("controlled comparisons allow exactly one intended changed variable", () => {
  const salt20 = {
    soluteId: "sodium-chloride" as const,
    temperatureC: 20 as const,
    waterVolumeMl: 100 as const,
    container: "same" as const,
    stirring: "same" as const,
    waiting: "same" as const,
  };
  const sugar20 = { ...salt20, soluteId: "sucrose" as const };
  const salt40 = { ...salt20, temperatureC: 40 as const };
  const invalid = { ...sugar20, temperatureC: 40 as const };

  assert.equal(validateControlledComparison(salt20, sugar20, "solute").valid, true);
  assert.equal(validateControlledComparison(salt20, salt40, "temperature").valid, true);
  assert.equal(validateControlledComparison(salt20, invalid, "solute").valid, false);
});

test("observation stays identical regardless of the learner prediction", () => {
  const left = { soluteId: "sucrose" as const, temperatureC: 20 as const };
  const right = { soluteId: "sucrose" as const, temperatureC: 40 as const };
  const first = observeComparison(left, right, "left-much-more");
  const second = observeComparison(left, right, "right-much-more");

  assert.deepEqual(first.observation, second.observation);
  assert.notEqual(first.prediction, second.prediction);
});

test("the rule that every solute increases a lot has counter-evidence", () => {
  const result = judgeRule("all-solutes-much-increase");

  assert.equal(result.status, "counter-evidence");
  assert.match(result.message, /소금/);
});
