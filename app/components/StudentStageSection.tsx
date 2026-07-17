"use client";

import { useEffect, useRef, useState } from "react";
import type { StudentStageId, StudentStageStatus } from "../domain/student-stage";

export function StudentStageSection({ id, title, status, summary, nextAction, children }: { id: StudentStageId; title: string; status: StudentStageStatus; summary: string; nextAction: string; children: React.ReactNode }) {
  const [reopened, setReopened] = useState(false);
  const previousStatus = useRef(status);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const expanded = status === "current" || reopened;

  useEffect(() => {
    if (previousStatus.current === "future" && status === "current") headingRef.current?.focus();
    if (previousStatus.current === "current" && status === "complete") setReopened(false);
    previousStatus.current = status;
  }, [status]);

  if (status === "future") return null;
  const headingId = `student-stage-${id}`;

  return <section className={`student-stage-card ${status}`} role="group" aria-labelledby={headingId}>
    <div className="student-stage-heading"><h2 id={headingId} ref={headingRef} tabIndex={-1}>{title}</h2><span>{status === "current" ? "현재" : "완료"}</span></div>
    {status === "complete" && !expanded ? <div className="student-stage-summary"><p>{summary}</p><button onClick={() => setReopened(true)}>선택 다시 보기</button></div> : <>{children}{status === "current" && <p className="student-next-action">다음: {nextAction}</p>}</>}
  </section>;
}
