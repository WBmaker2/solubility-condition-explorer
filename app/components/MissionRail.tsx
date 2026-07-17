"use client";

import { useState } from "react";
import { missions, type MissionId } from "../domain/missions";

export function MissionRail({
  activeId,
  completed,
  onSelect,
}: {
  activeId: MissionId;
  completed: MissionId[];
  onSelect: (id: MissionId) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <aside className="mission-rail" aria-label="임무 목록">
      <div className="rail-heading"><h2>임무 목록</h2><span>전체 진도 {Math.round((completed.length / 5) * 100)}%</span></div>
      <div className="progress-line"><span style={{ width: `${(completed.length / 5) * 100}%` }} /></div>
      <div className="mobile-mission-summary"><span>현재 임무 {activeId}</span><button type="button" aria-expanded={expanded} aria-controls="mission-list-options" onClick={() => setExpanded(!expanded)}>{expanded ? "임무 목록 접기" : "전체 임무 보기"}</button></div>
      <ol id="mission-list-options" className={expanded ? "expanded" : ""}>
        {missions.map((mission) => {
          const done = completed.includes(mission.id);
          const active = activeId === mission.id;
          return <li key={mission.id}>
            <button className={`mission-button ${active ? "active" : ""}`} onClick={() => { setExpanded(false); onSelect(mission.id); }} aria-current={active ? "step" : undefined}>
              <span className="mission-number">{mission.id}</span>
              <span><strong>{mission.title}</strong><small>{mission.subtitle}</small><em>{done ? "완료" : active ? "진행 중" : "탐색 가능"}</em></span>
            </button>
          </li>;
        })}
      </ol>
      <section className="explorer-tip"><b>탐사 팁</b><p>한 번에 한 조건만 바꾸면 결과를 더 정확하게 비교할 수 있어요.</p></section>
    </aside>
  );
}
