import assert from "node:assert/strict";
import test from "node:test";

import { sortLearningRecords, type LearningRecord } from "../app/domain/learning";

const record = (missionId: 1 | 2 | 3): LearningRecord => ({
  missionId,
  prediction: "예측",
  actualDisplay: "표시값",
  evidence: "근거",
  initialRule: "처음 규칙",
  revisedRule: "수정 규칙",
  ruleDecision: "선택",
  applicationPrediction: "새 예측",
  applicationActual: "새 실제값",
  applicationResult: "결과",
  scope: "범위",
});

test("journal records are sorted by mission number without changing the source array", () => {
  const records = [record(3), record(1), record(2)];

  assert.deepEqual(sortLearningRecords(records).map((item) => item.missionId), [1, 2, 3]);
  assert.deepEqual(records.map((item) => item.missionId), [3, 1, 2]);
});
