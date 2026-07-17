import type { LearningRecord } from "../domain/learning";
import type { MissionId } from "../domain/missions";
import { Icon } from "./Icons";

export function EvidenceRail({ records, activeMissionId, activeTitle }: { records: LearningRecord[]; activeMissionId: MissionId; activeTitle: string }) {
  const current = records.find((record) => record.missionId === activeMissionId);
  return <aside className="evidence-rail" aria-label="탐사 증거와 규칙">
    <div className="rail-heading"><h2>탐사 증거</h2><span>저장된 탐사 기록 {records.length}개</span></div>
    <section className="evidence-empty"><Icon name="flask" size={42} /><p>{current ? `${activeTitle}의 기록을 저장했어요.` : `임무 ${activeMissionId}에는 아직 저장한 기록이 없어요.`}</p></section>
    <section className="record-table"><h3>결과 기록 표</h3>{current ? <dl><div><dt>내 예측</dt><dd>{current.prediction}</dd></div><div><dt>실제 표시값</dt><dd>{current.actualDisplay}</dd></div><div><dt>근거</dt><dd>{current.evidence}</dd></div></dl> : <p>기록된 결과가 없습니다.</p>}</section>
    <section className="rule-summary"><h3>규칙 수정하기</h3><p>탐사 결과를 바탕으로 규칙을 유지하거나, 적용 범위를 다듬거나, 새 규칙으로 바꿔 보세요.</p>{current && <><b>{current.revisedRule}</b><small>{current.ruleDecision}</small><small>{current.applicationActual}</small><small>{current.scope}</small></>}</section>
  </aside>;
}
