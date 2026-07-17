"use client";

import { useState } from "react";
import type { StudentStageId, StudentStageStatus } from "../domain/student-stage";

export function StudentStageSection({ id, title, status, summary, nextAction, children }: { id: StudentStageId; title: string; status: StudentStageStatus; summary: string; nextAction: string; children: React.ReactNode }) {
  const [expanded, setExpanded] = useState(status === "current");
  if (status === "future") return null;
  const headingId = `student-stage-${id}`;

  return <section className={`student-stage-card ${status}`} role="group" aria-labelledby={headingId}>
    <div className="student-stage-heading"><h2 id={headingId}>{title}</h2><span>{status === "current" ? "현재" : "완료"}</span></div>
    {status === "complete" && !expanded ? <div className="student-stage-summary"><p>{summary}</p><button onClick={() => setExpanded(true)}>선택 다시 보기</button></div> : <>{children}{status === "current" && <p className="student-next-action">다음: {nextAction}</p>}</>}
  </section>;
}
