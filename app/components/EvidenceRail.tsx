import type { LearningRecord } from "../domain/learning";
import type { MissionId } from "../domain/missions";
import { Icon } from "./Icons";

export function EvidenceRail({ records, activeMissionId, activeTitle }: { records: LearningRecord[]; activeMissionId: MissionId; activeTitle: string }) {
  const current = records.find((record) => record.missionId === activeMissionId);
  if (!current) return null;
  return <aside className="evidence-rail" aria-label="탐사 증거와 규칙">
    <div className="rail-heading"><h2>탐사 증거</h2><span>저장된 탐사 기록 {records.length}개</span></div>
    <section className="evidence-empty"><Icon name="flask" size={42} /><p>{activeTitle}의 기록을 저장했어요.</p></section>
    <section className="record-table"><h3>결과 기록 표</h3><dl><div><dt>내 예측</dt><dd>{current.prediction}</dd></div><div><dt>실제 표시값</dt><dd>{current.actualDisplay}</dd></div><div><dt>근거</dt><dd>{current.evidence}</dd></div></dl></section>
    <section className="rule-summary"><h3>규칙 수정하기</h3><p>결과를 보고 규칙을 그대로 둘지, 맞는 자료 범위를 정할지, 새 규칙으로 바꿀지 골라 보세요.</p><b>{current.revisedRule}</b><small>{current.ruleDecision}</small><small>{current.applicationActual}</small><small>{current.scope}</small></section>
  </aside>;
}
