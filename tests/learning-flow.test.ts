import assert from "node:assert/strict";
import test from "node:test";

import {
  getApplicationObservation,
  getChartRecords,
  getMissionFiveConcentrationRows,
  canApplyRuleChoice,
  getRuleChoices,
} from "../app/domain/learning-flow";
import { getMission } from "../app/domain/missions";
import { deriveStudentStage, getNamedPredictionOptions, getStudentStageStates } from "../app/domain/student-stage";

test("mission five labels concentration only within the same-solute A/B comparison", () => {
  assert.deepEqual(
    getMissionFiveConcentrationRows().map((row) => row.comparison),
    [
      "A는 같은 소금·물 100mL 비교의 기준이에요.",
      "B는 A보다 상대적으로 더 진해요 (같은 소금·물 100mL).",
      "C는 다른 용질이라 A/B와 진하기 순위를 정하지 않아요.",
    ],
  );
});

test("new-condition application exposes the correct mission 2 and 3 target values", () => {
  assert.deepEqual(getApplicationObservation(2), {
    baseDisplaySolubility: 241,
    targetDisplaySolubility: 288,
    relation: "right-much-more",
  });
  assert.deepEqual(getApplicationObservation(3), {
    baseDisplaySolubility: 37,
    targetDisplaySolubility: 38,
    relation: "about-same",
  });
});

test("salt-only zoom chart excludes sugar and rule choices vary by mission", () => {
  assert.equal(getChartRecords(true).every((record) => record.soluteId === "sodium-chloride"), true);
  assert.notEqual(getRuleChoices(1)[0].sentence, getRuleChoices(2)[0].sentence);
});

test("each mission keeps its own starting rule, and keeping it does not rewrite it", () => {
  const missionOneInitialRule = "같은 온도라면 소금과 설탕은 비슷하게 녹을 거예요.";
  const missionFiveInitialRule = "더 많이 넣으면 실제로 녹은 양도 언제나 더 많을 거예요.";
  const missionOneChoices = getRuleChoices(1);

  assert.equal(getMission(1).initialRule, missionOneInitialRule);
  assert.equal(getMission(5).initialRule, missionFiveInitialRule);
  assert.equal(missionOneChoices.find((choice) => choice.id === "keep")?.sentence, missionOneInitialRule);
  assert.notEqual(missionOneChoices.find((choice) => choice.id === "refine")?.sentence, missionOneInitialRule);
  assert.notEqual(missionOneChoices.find((choice) => choice.id === "replace")?.sentence, missionOneInitialRule);
});

test("only a rule supported by the evidence can move on to a new condition", () => {
  assert.equal(canApplyRuleChoice(1, "keep"), false);
  assert.equal(canApplyRuleChoice(1, "refine"), true);
  assert.equal(canApplyRuleChoice(2, "keep"), false);
  assert.equal(canApplyRuleChoice(2, "replace"), true);
});

test("student stage advances only after each learning gate", () => {
  assert.equal(deriveStudentStage({ comparisonReady: false, predictionReady: false, observationShown: false, evidenceChosen: false }), "compare");
  assert.equal(deriveStudentStage({ comparisonReady: true, predictionReady: false, observationShown: false, evidenceChosen: false }), "predict");
  assert.equal(deriveStudentStage({ comparisonReady: true, predictionReady: true, observationShown: false, evidenceChosen: false }), "observe");
  assert.equal(deriveStudentStage({ comparisonReady: true, predictionReady: true, observationShown: true, evidenceChosen: false }), "evidence");
  assert.deepEqual(getStudentStageStates("predict", false).map((stage) => stage.status), ["complete", "current", "future", "future", "future"]);
  assert.equal(getStudentStageStates("rule", true).every((stage) => stage.status === "complete"), true);
});

test("prediction labels name the compared beakers", () => {
  const options = getNamedPredictionOptions("소금 비커", "설탕 비커");

  assert.equal(options[0].label, "소금 비커가 훨씬 더 많이 녹일 것 같아요.");
  assert.equal(options[2].label, "두 비커가 비슷하게 녹일 것 같아요.");
  assert.equal(options[4].label, "설탕 비커가 훨씬 더 많이 녹일 것 같아요.");
});
