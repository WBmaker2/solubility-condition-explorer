# Elementary Focused Five-Step UX Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 초등 5~6학년 학생이 현재 해야 할 행동에 집중하도록 기존 용해 탐사를 5단계 UI와 쉬운 문장으로 개선한다.

**Architecture:** 기존 과학 데이터와 판정 엔진은 그대로 두고, `student-stage.ts`에서 화면 단계와 학생용 예상 문구를 파생한다. `ExperimentWorkspace`는 세부 상태를 보존한 채 5개의 `StudentStageSection`으로 묶고, 별도 진행 표시·모바일 임무 접기·저장 뒤 증거 요약으로 인지 부하를 낮춘다.

**Tech Stack:** TypeScript 5.9, React 19, Vinext/Vite, Vitest, Testing Library, Node test runner, CSS

## Global Constraints

- 대상은 초등학교 5~6학년이다.
- 과학 자료 범위는 물 100mL, 소금·설탕, 20·40·60°C로 고정한다.
- 학생 화면은 `비교하기 → 예상하기 → 결과 보기 → 근거 찾기 → 규칙 완성`의 5단계를 사용한다.
- 어려운 용어는 승인된 학생용 표현으로 바꾸며 과학적 의미는 유지한다.
- 모든 코드 파일은 500줄 미만을 유지한다.
- 새 동작은 실패 테스트를 먼저 확인한 뒤 구현한다.
- 접근성, 저장 무효화, 규칙 판정, 반응형 표 동작을 회귀시키지 않는다.
- 앱 버전과 업데이트 내역은 v0.3.0 · 2026-07-18로 기록한다.

---

### Task 1: 학생용 5단계 상태와 예상 문구

**Files:**
- Create: `app/domain/student-stage.ts`
- Modify: `tests/learning-flow.test.ts`

**Interfaces:**
- Produces: `StudentStageId`, `StudentStageStatus`, `deriveStudentStage(input)`, `getStudentStageStates(current, saved)`, `getNamedPredictionOptions(left, right)`
- Consumes: `PredictionRelation` from `app/domain/types.ts`

- [ ] **Step 1: 단계와 대상 이름 문구의 실패 테스트 작성**

```ts
import { deriveStudentStage, getNamedPredictionOptions, getStudentStageStates } from "../app/domain/student-stage";

test("student stage advances only after each learning gate", () => {
  assert.equal(deriveStudentStage({ comparisonReady: false, predictionReady: false, observationShown: false, evidenceChosen: false }), "compare");
  assert.equal(deriveStudentStage({ comparisonReady: true, predictionReady: false, observationShown: false, evidenceChosen: false }), "predict");
  assert.equal(deriveStudentStage({ comparisonReady: true, predictionReady: true, observationShown: true, evidenceChosen: false }), "evidence");
});

test("prediction labels name the compared beakers", () => {
  const options = getNamedPredictionOptions("소금 비커", "설탕 비커");
  assert.equal(options[0].label, "소금 비커가 훨씬 더 많이 녹일 것 같아요.");
  assert.equal(options[2].label, "두 비커가 비슷하게 녹일 것 같아요.");
  assert.equal(options[4].label, "설탕 비커가 훨씬 더 많이 녹일 것 같아요.");
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm run test:domain`

Expected: FAIL because `app/domain/student-stage.ts` does not exist.

- [ ] **Step 3: 최소 단계 파생 구현**

```ts
import type { PredictionRelation } from "./types";

export type StudentStageId = "compare" | "predict" | "observe" | "evidence" | "rule";
export type StudentStageStatus = "complete" | "current" | "future";

export const studentStages = [
  { id: "compare", label: "비교하기" },
  { id: "predict", label: "예상하기" },
  { id: "observe", label: "결과 보기" },
  { id: "evidence", label: "근거 찾기" },
  { id: "rule", label: "규칙 완성" },
] as const;

export function deriveStudentStage(input: {
  comparisonReady: boolean;
  predictionReady: boolean;
  observationShown: boolean;
  evidenceChosen: boolean;
}): StudentStageId {
  if (!input.comparisonReady) return "compare";
  if (!input.predictionReady) return "predict";
  if (!input.observationShown) return "observe";
  if (!input.evidenceChosen) return "evidence";
  return "rule";
}
```

Implement `getStudentStageStates` by ordering `studentStages` and marking positions before/current/after the active stage. If `saved` is true, mark every stage complete. Implement five `getNamedPredictionOptions` entries for the existing `PredictionRelation` values.

- [ ] **Step 4: 도메인 테스트 통과 확인**

Run: `npm run test:domain`

Expected: all domain tests pass.

### Task 2: 단계 진행 표시와 접히는 단계 카드

**Files:**
- Create: `app/components/StudentStepProgress.tsx`
- Create: `app/components/StudentStageSection.tsx`
- Modify: `tests/ui-gates.test.tsx`
- Modify: `app/styles/experiment.css`

**Interfaces:**
- Consumes: `studentStages`, `StudentStageId`, `StudentStageStatus`
- Produces: `StudentStepProgress({ current, saved })`, `StudentStageSection({ id, title, status, summary, children })`

- [ ] **Step 1: 첫 화면 단계 공개 규칙의 실패 테스트 작성**

```tsx
it("shows one current student stage and hides future stages", async () => {
  const user = userEvent.setup();
  render(<SolubilityExplorer />);
  await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));

  expect(screen.getByText("1. 비교하기")).toHaveAttribute("aria-current", "step");
  expect(screen.queryByRole("group", { name: /2. 예상하기/ })).not.toBeInTheDocument();
  expect(screen.queryByRole("group", { name: /4. 근거 찾기/ })).not.toBeInTheDocument();
});
```

- [ ] **Step 2: UI 테스트 실패 확인**

Run: `npm run test:ui -- --run tests/ui-gates.test.tsx`

Expected: FAIL because the five-step UI does not exist.

- [ ] **Step 3: 두 프레젠테이션 컴포넌트 구현**

`StudentStepProgress`는 `<ol aria-label="탐사 5단계">` 안에 완료·현재·미래 상태 텍스트를 렌더링한다. `StudentStageSection`은 미래 상태면 `null`을 반환하고, 현재 상태면 펼치며, 완료 상태면 요약과 `선택 다시 보기` 버튼을 제공한다. 상태가 `current`로 바뀌면 `useEffect`로 자동 펼친다.

- [ ] **Step 4: 단계 스타일 구현**

`experiment.css`에 `.student-step-progress`, `.student-stage-card`, `.student-stage-summary`를 추가한다. 현재 상태는 굵은 테두리와 `현재` 텍스트, 완료 상태는 체크 아이콘용 CSS 텍스트, 미래 상태는 진행 표시에서만 낮은 대비로 보이게 한다. 720px 이하에서는 진행 표시를 가로 스크롤 없이 5등분한다.

- [ ] **Step 5: UI 테스트 통과 확인**

Run: `npm run test:ui -- --run tests/ui-gates.test.tsx`

Expected: the new stage test and existing dialog tests pass; workspace tests may remain red until Task 3 copy updates are complete.

### Task 3: 기존 탐사를 5단계 카드로 재구성

**Files:**
- Modify: `app/components/ExperimentWorkspace.tsx`
- Modify: `tests/ui-gates.test.tsx`

**Interfaces:**
- Consumes: `deriveStudentStage`, `getStudentStageStates`, `getNamedPredictionOptions`, `StudentStepProgress`, `StudentStageSection`
- Preserves: `LearningRecord`, `observeComparison`, `canApplyRuleChoice`, `saveRecord()` contract

- [ ] **Step 1: 학생용 문구와 단계 이동 실패 테스트 작성**

```tsx
it("uses student-friendly condition words and mission-specific reasons", async () => {
  const user = userEvent.setup();
  render(<SolubilityExplorer />);
  await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));

  expect(screen.getByRole("group", { name: "바꾼 조건 고르기" })).toBeInTheDocument();
  expect(screen.getByText("같게 둔 조건 4개를 확인해요.")).toBeInTheDocument();
  await user.click(screen.getByLabelText("용질 종류"));
  for (const label of ["물의 양: 100mL", "같은 용기", "같은 횟수로 저음", "같은 시간 뒤 확인"]) await user.click(screen.getByLabelText(label));

  expect(screen.getByLabelText("설탕 비커가 훨씬 더 많이 녹일 것 같아요.")).toBeInTheDocument();
  expect(screen.getByLabelText("소금과 설탕은 서로 다른 물질이라서요.")).toBeInTheDocument();
  expect(screen.queryByLabelText("더 따뜻한 물에서 더 많이 녹을 것 같아서요.")).not.toBeInTheDocument();
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm run test:ui -- --run tests/ui-gates.test.tsx`

Expected: FAIL on old terminology and old left/right labels.

- [ ] **Step 3: 5단계 카드로 JSX 이동**

`ExperimentWorkspace`에서 다음처럼 상태를 파생한다.

```ts
const comparisonReady = isCorrectVariable && allChecked;
const predictionReady = comparisonReady && Boolean(prediction) && Boolean(reason);
const currentStudentStage = deriveStudentStage({
  comparisonReady,
  predictionReady,
  observationShown: phase === "shown",
  evidenceChosen: Boolean(evidenceId),
});
const stageStates = getStudentStageStates(currentStudentStage, saved);
```

기존 1~3 영역을 `비교하기`, 예상과 까닭을 `예상하기`, 관찰 버튼과 결과 자료를 `결과 보기`, 근거 선택을 `근거 찾기`, 규칙·새 조건·범위·저장을 `규칙 완성` 카드로 감싼다. 미래 단계는 렌더링하지 않으므로 기존 `progressive-mobile` 잠금 클래스는 제거한다.

- [ ] **Step 4: 학생용 표현과 대상 이름 적용**

`바꾼 조건`, `같게 둔 조건`, `결과 예상`, `숫자로 근거 찾기`, `이 규칙은 어디까지 맞을까?`를 사용한다. 예상 옵션은 현재 비커 이름으로 생성한다. 까닭은 `mission.changedVariable`에 따라 용질 또는 온도 문장 하나와 `아직 잘 모르지만…` 문장만 제공한다.

- [ ] **Step 5: 기존 테스트 라벨을 새 문구로 갱신하고 전체 UI 통과 확인**

Run: `npm run test:ui -- --run tests/ui-gates.test.tsx`

Expected: all UI gate tests pass.

### Task 4: 모바일 임무 목록과 저장 뒤 증거 요약

**Files:**
- Modify: `app/components/MissionRail.tsx`
- Modify: `app/components/EvidenceRail.tsx`
- Modify: `app/styles/shell.css`
- Modify: `tests/ui-gates.test.tsx`

**Interfaces:**
- `MissionRail` props stay unchanged.
- `EvidenceRail` props stay unchanged but returns `null` when the active mission has no saved record.

- [ ] **Step 1: 접힘 목록과 빈 증거 제거 실패 테스트 작성**

```tsx
it("collapses the mission list control and omits empty evidence", async () => {
  const user = userEvent.setup();
  render(<SolubilityExplorer />);
  await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));

  expect(screen.getByRole("button", { name: "전체 임무 보기" })).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByRole("complementary", { name: "탐사 증거와 규칙" })).not.toBeInTheDocument();
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm run test:ui -- --run tests/ui-gates.test.tsx`

Expected: FAIL because the toggle is missing and empty evidence still renders.

- [ ] **Step 3: 모바일 목록 토글 구현**

`MissionRail`에 `expanded` 상태와 `전체 임무 보기/임무 목록 접기` 버튼을 추가한다. 임무 선택 뒤 `setExpanded(false)`를 호출한다. 데스크톱에서는 CSS로 토글을 숨기고 목록을 항상 표시하며, 720px 이하에서만 접힘 상태를 적용한다.

- [ ] **Step 4: 저장된 현재 기록만 증거 영역에 렌더링**

`EvidenceRail`의 `current`가 없으면 `null`을 반환한다. 저장 뒤에는 빈 상태 카드 없이 예상·실제값·근거·규칙 요약만 보여 준다.

- [ ] **Step 5: UI 테스트 통과 확인**

Run: `npm run test:ui -- --run tests/ui-gates.test.tsx`

Expected: all UI gate tests pass.

### Task 5: 첫 화면·표현·버전 기록 마감

**Files:**
- Modify: `app/components/SolubilityExplorer.tsx`
- Modify: `app/components/ExperimentWorkspace.tsx`
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `docs/progress.md`
- Modify: `docs/test-log.md`
- Test: `tests/ui-gates.test.tsx`

**Interfaces:**
- No new public interfaces.

- [ ] **Step 1: 업데이트 내역과 첫 용어 설명 실패 테스트 작성**

```tsx
it("explains solute on first use and records the v0.3.0 update", async () => {
  const user = userEvent.setup();
  render(<SolubilityExplorer />);
  expect(screen.getByText(/용질\(물에 넣어 녹이는 물질\)/)).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "업데이트 내역" }));
  expect(screen.getByRole("dialog", { name: "업데이트 내역" })).toHaveTextContent("v0.3.0 · 2026-07-18");
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm run test:ui -- --run tests/ui-gates.test.tsx`

Expected: FAIL because v0.3.0 and the inline definition are absent.

- [ ] **Step 3: 문구와 업데이트 내역 반영**

첫 화면에 `용질(물에 넣어 녹이는 물질)`을 한 번 설명한다. 임무 5 표 머리말을 `진하기 비교(같은 물질끼리)`로 바꾼다. 업데이트 내역 맨 위에 다음 내용을 넣는다.

```tsx
<li><b>v0.3.0 · 2026-07-18</b><span>탐사를 5단계로 정리하고, 어려운 말을 쉽게 바꾸고, 모바일에서 현재 할 일에 집중하도록 개선했어요.</span></li>
```

- [ ] **Step 4: 버전과 작업 기록 갱신**

Run: `npm version 0.3.0 --no-git-tag-version`

`docs/progress.md`에 승인 설계, 구현 범위, 변경 파일을 기록한다. `docs/test-log.md`에는 각 RED/GREEN 명령과 결과를 기록한다.

- [ ] **Step 5: 전체 정적·자동 검증**

Run: `npm test`

Expected: all domain and UI tests pass.

Run: `npm run typecheck`

Expected: exit 0.

Run: `npm run lint`

Expected: exit 0 with no errors.

Run: `npm run build`

Expected: Vinext build completes successfully.

### Task 6: 독립 리뷰와 초등학생 실사용 재검증

**Files:**
- Modify if findings require fixes: files named by the reviewer
- Modify: `docs/test-log.md`

**Interfaces:**
- No new interfaces.

- [ ] **Step 1: 독립 코드 리뷰 요청**

Review the implementation commit range against `docs/superpowers/specs/2026-07-18-elementary-focused-five-step-design.md` and this plan. Critical and Important findings must be fixed before deployment.

- [ ] **Step 2: 390×844 학생 흐름 재실행**

Verify: first screen → start → compare condition → four equal conditions → named prediction → mission-specific reason → result → evidence → supported rule → new condition → scope → save → next mission.

Expected: only the current stage is open; future stages are absent; no empty evidence rail appears; the mission list is collapsed by default.

- [ ] **Step 3: 768×1024 and 1440×900 responsive checks**

Expected: no horizontal overflow, clipped controls, overlapping text, or inaccessible actions. Desktop mission list remains visible.

- [ ] **Step 4: 브라우저 콘솔과 키보드 확인**

Expected: no console errors; dialogs, mission toggle, stage reopen buttons, radio buttons, and save flow work by keyboard.

- [ ] **Step 5: 검증 기록 마감**

Append viewport results, review findings/fixes, automated command totals, and remaining real-classroom limitations to `docs/test-log.md`.

### Task 7: 커밋·푸시·공개 Sites 재배포

**Files:**
- No source edits unless deployment validation finds a release-blocking issue.

**Interfaces:**
- Preserve `.openai/hosting.json` project ID and public access mode.

- [ ] **Step 1: 최종 diff와 계획 대조**

Run: `git diff --check`

Expected: no whitespace errors.

Confirm every completion criterion in the approved spec has implementation or test evidence.

- [ ] **Step 2: 구현 커밋과 원격 푸시**

Commit the exact validated v0.3.0 source and push the configured branch.

- [ ] **Step 3: Sites 패키징과 공개 배포**

Use the existing Sites project in `.openai/hosting.json`, save a version from the pushed HEAD, and deploy it with public access.

- [ ] **Step 4: 운영 주소 확인**

Expected URL: `https://solubility-condition-explorer.wbmaker.chatgpt.site`

Verify an unauthenticated request returns HTTP 200 and the deployment reports `succeeded`.
