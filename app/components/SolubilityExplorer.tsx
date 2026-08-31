"use client";

import { useEffect, useRef, useState } from "react";
import { sortLearningRecords, type LearningRecord } from "../domain/learning";
import { getMission, missions, type MissionId } from "../domain/missions";
import { AppDialog } from "./AppDialog";
import { EvidenceRail } from "./EvidenceRail";
import { ExperimentWorkspace } from "./ExperimentWorkspace";
import { Icon } from "./Icons";
import { MissionRail } from "./MissionRail";

type DialogName = "teacher" | "update" | null;

export function SolubilityExplorer() {
  const [started, setStarted] = useState(false);
  const [showConcept, setShowConcept] = useState(false);
  const [activeId, setActiveId] = useState<MissionId>(1);
  const [records, setRecords] = useState<LearningRecord[]>([]);
  const [dialog, setDialog] = useState<DialogName>(null);
  const [journal, setJournal] = useState(false);
  const [nextNotice, setNextNotice] = useState("");
  const dialogTriggerRef = useRef<HTMLButtonElement>(null);
  const shouldFocusFinishButton = useRef(false);
  const activeMission = getMission(activeId);
  const activeRecord = records.find((record) => record.missionId === activeId);
  const completed = records.map((record) => record.missionId);
  const activeSaved = Boolean(activeRecord);

  useEffect(() => {
    if (dialog === null) dialogTriggerRef.current?.focus();
  }, [dialog]);

  function recordMission(record: LearningRecord) {
    shouldFocusFinishButton.current = true;
    setRecords((previous) => [...previous.filter((item) => item.missionId !== record.missionId), record]);
    setNextNotice("현재 임무 기록을 저장했어요. 다음 임무로 갈 수 있어요.");
  }
  function focusFinishButton(button: HTMLButtonElement | null) {
    if (button && shouldFocusFinishButton.current) {
      shouldFocusFinishButton.current = false;
      button.focus();
    }
  }
  function markMissionUnsaved(missionId: MissionId) {
    setRecords((previous) => previous.filter((item) => item.missionId !== missionId));
    setNextNotice("선택을 바꿨어요. 변경 내용을 다시 저장해 주세요.");
  }
  function openDialog(name: Exclude<DialogName, null>, trigger: HTMLButtonElement) {
    dialogTriggerRef.current = trigger;
    setDialog(name);
  }
  function goNext() {
    if (!activeSaved) { setNextNotice("먼저 현재 임무를 탐사 기록에 저장해 주세요."); return; }
    const next = missions.find((mission) => mission.id > activeId);
    if (next) setActiveId(next.id); else setJournal(true);
  }

  return <div className="app-root">
    <header className="app-header">
      <button className="brand" onClick={() => setStarted(false)} aria-label="첫 화면으로 돌아가기"><span className="brand-mark"><Icon name="flask" size={31} /></span><strong>용해 조건 탐사선</strong></button>
      <p>용질과 물 온도를 하나씩 바꾸며 녹는 양의 규칙을 찾아요</p>
      <nav aria-label="도움말"><button onClick={(event) => openDialog("teacher", event.currentTarget)}><Icon name="book" /> 교사용 안내</button><button onClick={(event) => openDialog("update", event.currentTarget)}><Icon name="history" /> 업데이트 내역</button></nav>
    </header>
    {!started ? <Welcome onStart={() => setStarted(true)} showConcept={showConcept} onConcept={() => setShowConcept(!showConcept)} /> : journal ? <Journal records={records} onReturn={() => { setJournal(false); setActiveId(1); }} onGoTo={(id) => { setJournal(false); setActiveId(id); }} /> : <>
      <div className={`app-layout ${activeSaved ? "has-evidence" : "without-evidence"}`}>
        <MissionRail activeId={activeId} completed={completed} onSelect={setActiveId} />
        <ExperimentWorkspace key={activeId} mission={activeMission} initialRecord={activeRecord} onRecord={recordMission} onDirty={() => markMissionUnsaved(activeId)} />
        {activeSaved && <EvidenceRail records={records} activeMissionId={activeId} activeTitle={activeMission.title} />}
      </div>
      <footer className="app-footer"><button onClick={() => setActiveId(Math.max(1, activeId - 1) as MissionId)} disabled={activeId === 1}><Icon name="arrow" /> 이전 임무</button><button onClick={() => setStarted(false)}><Icon name="book" /> 임무 안내 다시 보기</button><button onClick={(event) => openDialog("teacher", event.currentTarget)}><Icon name="folder" /> 자료실</button><button onClick={() => setJournal(true)}><Icon name="notebook" /> 탐사 노트</button><button ref={focusFinishButton} className={`finish-button ${activeSaved ? "gi-pulse" : ""}`} onClick={goNext} disabled={!activeSaved}>{activeSaved ? activeId === 5 ? "용해 규칙 탐사 기록 보기" : "다음 임무로 가기" : "현재 임무 저장 후 다음"}</button></footer>
      {nextNotice && <p className="next-notice" aria-live="polite">{nextNotice}</p>}
    </>}
    {dialog === "teacher" && <TeacherDialog onClose={() => setDialog(null)} />}
    {dialog === "update" && <UpdateDialog onClose={() => setDialog(null)} />}
  </div>;
}

function Welcome({ onStart, showConcept, onConcept }: { onStart: () => void; showConcept: boolean; onConcept: () => void }) {
  return <main className="welcome"><section><span className="orbit-mark"><Icon name="flask" size={44} /></span><h1>용해 조건 탐사선</h1><p className="welcome-subtitle">용질과 물 온도를 하나씩 바꾸며 녹는 양의 규칙을 찾아요</p><p>용질(물에 넣어 녹이는 물질)인 소금과 설탕을 물 100mL에서 비교하는 가상 탐사예요.</p><p>먼저 예상하고, 결과를 본 뒤 근거에 맞게 규칙을 고쳐 보세요.</p><div className="welcome-actions"><button className="primary-button gi-pulse" onClick={onStart}><Icon name="flask" /> 탐사 시작하기</button><button className="secondary-button" onClick={onConcept}><Icon name="book" /> 용해 개념 먼저 보기</button></div>{showConcept && <section className="concept-card" aria-live="polite"><h2>안내 실험</h2><p>물 100g에 소금 20g을 넣으면, 용해 전후 전체 질량은 120g이에요.</p><b>용질은 사라진 것이 아니라 물속에 고르게 퍼져 있어요.</b></section>}</section><aside><h2>탐사할 내용</h2><ol><li>용질 종류를 하나만 바꿔 비교하기</li><li>물 온도를 하나만 바꿔 비교하기</li><li>넣은 양·녹은 양·남은 양 구분하기</li></ol><p>60°C는 가상 데이터 지점이며 학생 직접 실험 지시가 아니에요.</p></aside></main>;
}

function TeacherDialog({ onClose }: { onClose: () => void }) {
  return <AppDialog title="교사용 안내" onClose={onClose}><p>이 앱은 물 100mL 기준의 소금·설탕 가상 자료로 용질 종류와 물 온도를 한 번에 하나씩 비교하도록 돕습니다.</p><ul><li>물을 많이 저어 빨리 녹이는 것과 최대로 많이 녹는 것은 달라요.</li><li>더 넣은 양이 아니라 실제로 물에 녹은 양을 비교해요.</li><li>온도의 영향은 용질 종류에 따라 크기가 다를 수 있어요.</li><li>이 값은 한 출처를 반올림한 교육용 비교 자료예요.</li><li>실제 물질은 맛보지 말고 교사의 안전 안내를 따라요.</li></ul><p>60°C는 가상 데이터 지점입니다. 실제 실험값은 순도·온도 유지·측정 방법에 따라 달라질 수 있어요.</p></AppDialog>;
}

function UpdateDialog({ onClose }: { onClose: () => void }) {
  return <AppDialog title="업데이트 내역" onClose={onClose}><ul className="update-list"><li><b>v0.3.4 · 2026-08-31</b><span>320px에서도 옆으로 밀리지 않게 고치고, 시작 뒤 임무 제목에 포커스를 옮겼어요. 지금 해야 할 버튼에는 반짝이는 안내를 더했어요.</span></li><li><b>v0.3.3 · 2026-07-18</b><span>태블릿 경계 폭에서도 비커 비교가 화면 밖으로 밀리지 않도록 세로 비교 범위를 넓혔어요.</span></li><li><b>v0.3.2 · 2026-07-18</b><span>태블릿에서도 두 비커를 세로로 비교해 화면을 옆으로 밀지 않고 탐사할 수 있게 했어요.</span></li><li><b>v0.3.1 · 2026-07-18</b><span>키보드로 다음 단계와 임무로 자연스럽게 이동하고, 저장한 선택과 결과를 다시 열어도 그대로 볼 수 있게 고쳤어요.</span></li><li><b>v0.3.0 · 2026-07-18</b><span>학생이 한 단계씩 집중할 수 있도록 비교·예상·결과·근거·규칙의 5단계 흐름과 쉬운 표현을 더했어요.</span></li><li><b>v0.2.0 · 2026-07-17</b><span>근거와 맞는 규칙만 새 조건에 적용하고 저장하도록 고쳤어요. 모바일 단계 안내와 키보드 대화상자도 다듬었어요.</span></li><li><b>v0.1.0 · 2026-07-17</b><span>소금·설탕, 20·40·60°C 조건으로 예측·관찰·근거·규칙 적용을 하는 첫 탐사판을 만들었어요.</span></li></ul></AppDialog>;
}

function Journal({ records, onReturn, onGoTo }: { records: LearningRecord[]; onReturn: () => void; onGoTo: (id: MissionId) => void }) {
  const sortedRecords = sortLearningRecords(records);
  const incomplete = missions.filter((mission) => !records.some((record) => record.missionId === mission.id));
  return <main className="journal"><h1>용해 규칙 탐사 기록</h1><p>점수 대신 내 예측과 실제 자료, 근거, 규칙의 변화를 모았어요.</p>{incomplete.length > 0 && <section className="journal-empty"><b>아직 완료하지 않은 임무가 있어요.</b><p>빈 기록을 성공 기록처럼 보여주지 않아요. 아래에서 바로 돌아갈 수 있어요.</p>{incomplete.map((mission) => <button key={mission.id} onClick={() => onGoTo(mission.id)}>임무 {mission.id} · {mission.shortTitle}로 돌아가기</button>)}</section>}{sortedRecords.length > 0 && <div className="journal-list">{sortedRecords.map((record) => <article key={record.missionId}><h2>임무 {record.missionId}</h2><dl><div><dt>내 예측</dt><dd>{record.prediction}</dd></div><div><dt>실제 표시값</dt><dd>{record.actualDisplay}</dd></div><div><dt>근거</dt><dd>{record.evidence}</dd></div><div><dt>처음 규칙</dt><dd>{record.initialRule}</dd></div><div><dt>규칙 선택</dt><dd>{record.ruleDecision}</dd></div><div><dt>수정 규칙</dt><dd>{record.revisedRule}</dd></div><div><dt>새 조건 예측</dt><dd>{record.applicationPredictionDisplay}</dd></div><div><dt>새 조건 실제값</dt><dd>{record.applicationActual} · {record.applicationResult}</dd></div><div><dt>적용 범위</dt><dd>{record.scope}</dd></div></dl></article>)}</div>}<button className="primary-button" onClick={onReturn}>임무로 돌아가기</button></main>;
}
