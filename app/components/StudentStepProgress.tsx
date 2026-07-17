import { getStudentStageStates, type StudentStageId } from "../domain/student-stage";

export function StudentStepProgress({ current, saved }: { current: StudentStageId; saved: boolean }) {
  return <ol className="student-step-progress" aria-label="탐사 5단계">
    {getStudentStageStates(current, saved).map((stage, index) => <li key={stage.id} className={stage.status}>
      <span aria-current={stage.status === "current" ? "step" : undefined}>{index + 1}. {stage.label}</span>
      <small>{stage.status === "complete" ? "완료" : stage.status === "current" ? "현재" : "다음"}</small>
    </li>)}
  </ol>;
}
