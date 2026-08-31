import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { SolubilityExplorer } from "../app/components/SolubilityExplorer";

describe("student-facing learning gates", () => {
  it("shows one current student stage and hides future stages", async () => {
    const user = userEvent.setup();
    render(<SolubilityExplorer />);

    expect(screen.getByRole("button", { name: "탐사 시작하기" })).toHaveClass("gi-pulse");
    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));

    expect(within(screen.getByRole("list", { name: "탐사 5단계" })).getByText("1. 비교하기")).toHaveAttribute("aria-current", "step");
    expect(screen.queryByRole("group", { name: /2. 예상하기/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("group", { name: /4. 근거 찾기/ })).not.toBeInTheDocument();
  });

  it("collapses a completed student stage until the learner reopens it", async () => {
    const user = userEvent.setup();
    render(<SolubilityExplorer />);

    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    await user.click(screen.getByLabelText("용질 종류"));
    for (const label of ["물의 양: 100mL", "같은 용기", "같은 횟수로 젓기", "같은 시간 뒤 확인"]) await user.click(screen.getByLabelText(label));

    const comparison = screen.getByRole("group", { name: "1. 비교하기" });
    expect(within(comparison).getByText("비교할 조건을 확인했어요.")).toBeInTheDocument();
    expect(within(comparison).queryByLabelText("용질 종류")).not.toBeInTheDocument();
    await user.click(within(comparison).getByRole("button", { name: "선택 다시 보기" }));
    expect(within(comparison).getByLabelText("용질 종류")).toBeChecked();
  });

  it("moves focus to the mission context and then each newly current student stage", async () => {
    const user = userEvent.setup();
    render(<SolubilityExplorer />);

    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    expect(screen.getByRole("heading", { name: "같은 온도, 다른 용질" })).toHaveFocus();
    await user.click(screen.getByLabelText("용질 종류"));
    for (const label of ["물의 양: 100mL", "같은 용기", "같은 횟수로 젓기", "같은 시간 뒤 확인"]) await user.click(screen.getByLabelText(label));
    expect(screen.getByRole("heading", { name: "2. 예상하기" })).toHaveFocus();

    await user.click(screen.getByText("설탕 비커가 훨씬 더 많이 녹일 것 같아요."));
    await user.click(screen.getByLabelText("소금과 설탕은 서로 다른 물질이라서요."));
    expect(screen.getByRole("heading", { name: "3. 결과 보기" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    await user.click(screen.getByRole("button", { name: "건너뛰고 결과 보기" }));
    expect(screen.getByRole("heading", { name: "4. 근거 찾기" })).toHaveFocus();

    await user.click(screen.getByLabelText(/소금 36g와 설탕 204g를 비교했어요/));
    expect(screen.getByRole("heading", { name: "5. 규칙 완성" })).toHaveFocus();
  });

  it("moves focus to the enabled next-mission button after saving", async () => {
    const user = userEvent.setup();
    render(<SolubilityExplorer />);

    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    await user.click(screen.getByLabelText("용질 종류"));
    for (const label of ["물의 양: 100mL", "같은 용기", "같은 횟수로 젓기", "같은 시간 뒤 확인"]) await user.click(screen.getByLabelText(label));
    await user.click(screen.getByText("설탕 비커가 훨씬 더 많이 녹일 것 같아요."));
    await user.click(screen.getByLabelText("소금과 설탕은 서로 다른 물질이라서요."));
    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    await user.click(screen.getByRole("button", { name: "건너뛰고 결과 보기" }));
    await user.click(screen.getByLabelText(/소금 36g와 설탕 204g를 비교했어요/));
    await user.click(screen.getByLabelText("적용 범위를 다듬을래요."));
    await user.click(screen.getByText("설탕 40°C가 훨씬 더 많이 녹일 것 같아요."));
    await user.click(screen.getByRole("button", { name: "새 조건 결과와 비교하기" }));
    await user.click(screen.getByLabelText("이 화면의 물 100mL·소금·설탕·20~60°C 자료에만 적용해요."));
    await user.click(screen.getByRole("button", { name: "탐사 기록에 저장하기" }));

    expect(screen.getByRole("button", { name: "다음 임무로 가기" })).toHaveFocus();
  });

  it("uses student-friendly condition words, named predictions, and mission-specific reasons", async () => {
    const user = userEvent.setup();
    render(<SolubilityExplorer />);

    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    expect(screen.getByRole("group", { name: "바꾼 조건 고르기" })).toBeInTheDocument();
    expect(screen.getByText("같게 둔 조건 4개를 확인해요.")).toBeInTheDocument();
    expect(screen.getByText("다음: 바꾼 조건과 같게 둔 조건 4개를 확인해요.")).toBeInTheDocument();
    await user.click(screen.getByLabelText("용질 종류"));
    for (const label of ["물의 양: 100mL", "같은 용기", "같은 횟수로 젓기", "같은 시간 뒤 확인"]) await user.click(screen.getByLabelText(label));

    expect(screen.getByRole("group", { name: "2. 예상하기" })).toBeInTheDocument();
    expect(screen.getByText("소금 비커가 훨씬 더 많이 녹일 것 같아요.")).toBeInTheDocument();
    expect(screen.getByText("설탕 비커가 훨씬 더 많이 녹일 것 같아요.")).toBeInTheDocument();
    expect(screen.getByText("소금과 설탕은 서로 다른 물질이라서요.")).toBeInTheDocument();
    expect(screen.queryByText("온도가 높으면 많이 녹을 것 같아서요.")).not.toBeInTheDocument();
  });

  it("keeps the mobile mission list collapsed and omits an empty evidence rail", async () => {
    const user = userEvent.setup();
    render(<SolubilityExplorer />);

    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    const toggle = screen.getByRole("button", { name: "전체 임무 보기" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("complementary", { name: "탐사 증거와 규칙" })).not.toBeInTheDocument();
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "임무 목록 접기" })).toHaveAttribute("aria-expanded", "true");
  });

  it("defines solute in the welcome copy and records the focused five-step update", async () => {
    const user = userEvent.setup();
    render(<SolubilityExplorer />);

    expect(screen.getByText(/용질\(물에 넣어 녹이는 물질\)/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "업데이트 내역" }));
    expect(screen.getByRole("dialog", { name: "업데이트 내역" })).toHaveTextContent("v0.3.4 · 2026-08-31");
    expect(screen.getByRole("dialog", { name: "업데이트 내역" })).toHaveTextContent("v0.3.3 · 2026-07-18");
  });

  it("keeps the outcome hidden and blocks prediction submission until controls are checked", async () => {
    const user = userEvent.setup();
    render(<SolubilityExplorer />);

    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    expect(screen.queryByRole("button", { name: "탐사 시작하기" })).not.toBeInTheDocument();
    expect(screen.queryByText("소금 36g, 설탕 204g")).not.toBeInTheDocument();

    await user.click(screen.getByLabelText("용질 종류"));
    await user.click(screen.getByLabelText("물의 양: 100mL"));
    await user.click(screen.getByLabelText("같은 용기"));
    await user.click(screen.getByLabelText("같은 횟수로 젓기"));
    await user.click(screen.getByLabelText("같은 시간 뒤 확인"));
    await user.click(screen.getByText("설탕 비커가 훨씬 더 많이 녹일 것 같아요."));
    await user.click(screen.getByLabelText("소금과 설탕은 서로 다른 물질이라서요."));
    expect(screen.getByRole("button", { name: "탐사 시작하기" })).toBeEnabled();
    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    await user.click(screen.getByRole("button", { name: "건너뛰고 결과 보기" }));

    expect(screen.getByText(/소금 36g, 설탕 204g/)).toBeInTheDocument();
  });

  it("requires the correct changed variable before controls and preserves evidence and scope selections", async () => {
    const user = userEvent.setup();
    render(<SolubilityExplorer />);

    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    expect(screen.getByLabelText("물의 양: 100mL")).toBeDisabled();
    await user.click(screen.getByLabelText("물 온도"));
    expect(screen.getByText("이번 비교에서는 용질 종류만 바꿔야 해요.")).toBeInTheDocument();
    expect(screen.getByLabelText("물의 양: 100mL")).toBeDisabled();
    await user.click(screen.getByLabelText("용질 종류"));
    expect(screen.getByLabelText("물의 양: 100mL")).toBeEnabled();

    for (const label of ["물의 양: 100mL", "같은 용기", "같은 횟수로 젓기", "같은 시간 뒤 확인"]) await user.click(screen.getByLabelText(label));
    await user.click(screen.getByText("설탕 비커가 훨씬 더 많이 녹일 것 같아요."));
    await user.click(screen.getByLabelText("소금과 설탕은 서로 다른 물질이라서요."));
    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    await user.click(screen.getByRole("button", { name: "건너뛰고 결과 보기" }));
    await user.click(screen.getByLabelText(/소금 36g와 설탕 204g를 비교했어요/));
    expect(screen.getByRole("group", { name: "5. 규칙 완성" })).toBeInTheDocument();
    await user.click(screen.getByLabelText("새 근거에 맞게 바꿀래요."));
    await user.click(screen.getByLabelText("이 화면의 물 100mL·소금·설탕·20~60°C 자료에만 적용해요."));
    expect(screen.getByLabelText("이 화면의 물 100mL·소금·설탕·20~60°C 자료에만 적용해요.")).toBeChecked();
  });

  it("predicts and then reveals the mission 2 sugar 60°C condition", async () => {
    const user = userEvent.setup();
    render(<SolubilityExplorer />);

    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    await user.click(screen.getByRole("button", { name: /다른 온도, 같은 설탕/ }));
    await user.click(screen.getByLabelText("물 온도"));
    for (const label of ["물의 양: 100mL", "같은 용기", "같은 횟수로 젓기", "같은 시간 뒤 확인"]) await user.click(screen.getByLabelText(label));
    await user.click(screen.getByText("설탕 40°C 비커가 훨씬 더 많이 녹일 것 같아요."));
    await user.click(screen.getByLabelText("더 따뜻한 물에서 더 많이 녹을 것 같아서요."));
    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    await user.click(screen.getByRole("button", { name: "건너뛰고 결과 보기" }));
    await user.click(screen.getByLabelText(/설탕 204g와 설탕 241g를 비교했어요/));
    await user.click(screen.getByLabelText("새 근거에 맞게 바꿀래요."));
    await user.click(screen.getByText("설탕 60°C가 훨씬 더 많이 녹일 것 같아요."));
    await user.click(screen.getByRole("button", { name: "새 조건 결과와 비교하기" }));

    expect(screen.getByText("실제 표시값: 설탕 40°C 241g → 설탕 60°C 288g · 오른쪽이 훨씬 더 많음")).toBeInTheDocument();
  });

  it("opens and closes teacher and update dialogs from the header", async () => {
    const user = userEvent.setup();
    render(<SolubilityExplorer />);

    const teacherTrigger = screen.getByRole("button", { name: "교사용 안내" });
    await user.click(teacherTrigger);
    expect(screen.getByRole("dialog", { name: "교사용 안내" })).toBeInTheDocument();
    const closeButton = screen.getByRole("button", { name: "대화상자 닫기" });
    expect(closeButton).toHaveFocus();
    await user.tab();
    expect(closeButton).toHaveFocus();
    await user.tab({ shift: true });
    expect(closeButton).toHaveFocus();
    await user.click(closeButton);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(teacherTrigger).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "업데이트 내역" }));
    expect(screen.getByRole("dialog", { name: "업데이트 내역" })).toHaveTextContent("v0.1.0 · 2026-07-17");
  });

  it("blocks a counter-evidence rule until the learner chooses a supported rule", async () => {
    const user = userEvent.setup();
    render(<SolubilityExplorer />);

    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    await user.click(screen.getByLabelText("용질 종류"));
    for (const label of ["물의 양: 100mL", "같은 용기", "같은 횟수로 젓기", "같은 시간 뒤 확인"]) await user.click(screen.getByLabelText(label));
    await user.click(screen.getByText("설탕 비커가 훨씬 더 많이 녹일 것 같아요."));
    await user.click(screen.getByLabelText("소금과 설탕은 서로 다른 물질이라서요."));
    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    await user.click(screen.getByRole("button", { name: "건너뛰고 결과 보기" }));
    await user.click(screen.getByLabelText(/소금 36g와 설탕 204g를 비교했어요/));
    await user.click(screen.getByLabelText("현재 규칙을 유지할래요."));
    expect(screen.getByText(/새 조건에 적용하거나 기록으로 저장하려면/)).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "새 조건에 적용해요" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "탐사 기록에 저장하기" })).toBeDisabled();
    await user.click(screen.getByLabelText("적용 범위를 다듬을래요."));
    expect(screen.getByRole("group", { name: "새 조건에 적용해요" })).toBeEnabled();
  });

  it("shows only the active mission evidence and clears saved status after a change", async () => {
    const user = userEvent.setup();
    render(<SolubilityExplorer />);

    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    await user.click(screen.getByLabelText("용질 종류"));
    for (const label of ["물의 양: 100mL", "같은 용기", "같은 횟수로 젓기", "같은 시간 뒤 확인"]) await user.click(screen.getByLabelText(label));
    await user.click(screen.getByText("설탕 비커가 훨씬 더 많이 녹일 것 같아요."));
    await user.click(screen.getByLabelText("소금과 설탕은 서로 다른 물질이라서요."));
    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    await user.click(screen.getByRole("button", { name: "건너뛰고 결과 보기" }));
    await user.click(screen.getByLabelText(/소금 36g와 설탕 204g를 비교했어요/));
    await user.click(screen.getByLabelText("적용 범위를 다듬을래요."));
    await user.click(screen.getByText("설탕 40°C가 훨씬 더 많이 녹일 것 같아요."));
    await user.click(screen.getByRole("button", { name: "새 조건 결과와 비교하기" }));
    await user.click(screen.getByLabelText("이 화면의 물 100mL·소금·설탕·20~60°C 자료에만 적용해요."));
    await user.click(screen.getByRole("button", { name: "탐사 기록에 저장하기" }));

    const evidenceRail = screen.getByRole("complementary", { name: "탐사 증거와 규칙" });
    expect(within(evidenceRail).getByText("저장된 탐사 기록 1개")).toBeInTheDocument();
    const ruleStage = screen.getByRole("group", { name: "5. 규칙 완성" });
    await user.click(within(ruleStage).getByRole("button", { name: "선택 다시 보기" }));
    await user.click(within(ruleStage).getByLabelText("다른 물질이나 온도에도 항상 맞는지는 아직 몰라요."));
    expect(screen.getByText("선택을 바꿨어요. 변경 내용을 다시 저장해 주세요.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "현재 임무 저장 후 다음" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "탐사 기록에 저장하기" }));
    await user.click(screen.getByRole("button", { name: "다음 임무로 가기" }));
    expect(screen.queryByRole("complementary", { name: "탐사 증거와 규칙" })).not.toBeInTheDocument();
  });

  it("uses a short next-step card before the mobile-only later stages open", async () => {
    const user = userEvent.setup();
    render(<SolubilityExplorer />);

    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    expect(screen.getByText("다음: 바꾼 조건과 같게 둔 조건 4개를 확인해요.")).toBeInTheDocument();
    await user.click(screen.getByLabelText("용질 종류"));
    expect(screen.getByText("다음: 바꾼 조건과 같게 둔 조건 4개를 확인해요.")).toBeInTheDocument();
  });

  it("restores saved state after revisiting a mission and clears the parent record on the first change", async () => {
    const user = userEvent.setup();
    render(<SolubilityExplorer />);

    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    await user.click(screen.getByLabelText("용질 종류"));
    for (const label of ["물의 양: 100mL", "같은 용기", "같은 횟수로 젓기", "같은 시간 뒤 확인"]) await user.click(screen.getByLabelText(label));
    await user.click(screen.getByText("설탕 비커가 훨씬 더 많이 녹일 것 같아요."));
    await user.click(screen.getByLabelText("소금과 설탕은 서로 다른 물질이라서요."));
    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    await user.click(screen.getByRole("button", { name: "건너뛰고 결과 보기" }));
    await user.click(screen.getByLabelText(/소금 36g와 설탕 204g를 비교했어요/));
    await user.click(screen.getByLabelText("적용 범위를 다듬을래요."));
    await user.click(screen.getByText("설탕 40°C가 훨씬 더 많이 녹일 것 같아요."));
    await user.click(screen.getByRole("button", { name: "새 조건 결과와 비교하기" }));
    await user.click(screen.getByLabelText("이 화면의 물 100mL·소금·설탕·20~60°C 자료에만 적용해요."));
    await user.click(screen.getByRole("button", { name: "탐사 기록에 저장하기" }));
    await user.click(screen.getByRole("button", { name: "다음 임무로 가기" }));
    await user.click(screen.getByRole("button", { name: /같은 온도, 다른 용질/ }));

    expect(screen.getByText("임무 1 · 단계 완료")).toBeInTheDocument();
    const comparison = screen.getByRole("group", { name: "1. 비교하기" });
    await user.click(within(comparison).getByRole("button", { name: "선택 다시 보기" }));
    await user.click(within(comparison).getByLabelText("물 온도"));

    expect(screen.queryByRole("complementary", { name: "탐사 증거와 규칙" })).not.toBeInTheDocument();
    expect(screen.getByText("선택을 바꿨어요. 변경 내용을 다시 저장해 주세요.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "현재 임무 저장 후 다음" })).toBeDisabled();
  });

  it("rehydrates every saved selection and shown result when a learner revisits a mission", async () => {
    const user = userEvent.setup();
    render(<SolubilityExplorer />);

    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    await user.click(screen.getByLabelText("용질 종류"));
    for (const label of ["물의 양: 100mL", "같은 용기", "같은 횟수로 젓기", "같은 시간 뒤 확인"]) await user.click(screen.getByLabelText(label));
    await user.click(screen.getByText("설탕 비커가 훨씬 더 많이 녹일 것 같아요."));
    await user.click(screen.getByLabelText("소금과 설탕은 서로 다른 물질이라서요."));
    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    await user.click(screen.getByRole("button", { name: "건너뛰고 결과 보기" }));
    await user.click(screen.getByLabelText(/소금 36g와 설탕 204g를 비교했어요/));
    await user.click(screen.getByLabelText("적용 범위를 다듬을래요."));
    await user.click(screen.getByText("설탕 40°C가 훨씬 더 많이 녹일 것 같아요."));
    await user.click(screen.getByRole("button", { name: "새 조건 결과와 비교하기" }));
    await user.click(screen.getByLabelText("이 화면의 물 100mL·소금·설탕·20~60°C 자료에만 적용해요."));
    await user.click(screen.getByRole("button", { name: "탐사 기록에 저장하기" }));
    await user.click(screen.getByRole("button", { name: "다음 임무로 가기" }));
    await user.click(screen.getByRole("button", { name: /같은 온도, 다른 용질/ }));

    const compare = screen.getByRole("group", { name: "1. 비교하기" });
    await user.click(within(compare).getByRole("button", { name: "선택 다시 보기" }));
    expect(within(compare).getByLabelText("용질 종류")).toBeChecked();
    for (const label of ["물의 양: 100mL", "같은 용기", "같은 횟수로 젓기", "같은 시간 뒤 확인"]) expect(within(compare).getByLabelText(label)).toBeChecked();

    const predict = screen.getByRole("group", { name: "2. 예상하기" });
    await user.click(within(predict).getByRole("button", { name: "선택 다시 보기" }));
    expect(within(predict).getByText("설탕 비커가 훨씬 더 많이 녹일 것 같아요.")).toBeInTheDocument();
    expect(within(predict).getByLabelText("소금과 설탕은 서로 다른 물질이라서요.")).toBeChecked();

    const observe = screen.getByRole("group", { name: "3. 결과 보기" });
    await user.click(within(observe).getByRole("button", { name: "선택 다시 보기" }));
    expect(within(observe).getByText("소금 36g, 설탕 204g")).toBeInTheDocument();

    const evidence = screen.getByRole("group", { name: "4. 근거 찾기" });
    await user.click(within(evidence).getByRole("button", { name: "선택 다시 보기" }));
    expect(within(evidence).getByLabelText(/소금 36g와 설탕 204g를 비교했어요/)).toBeChecked();

    const rule = screen.getByRole("group", { name: "5. 규칙 완성" });
    await user.click(within(rule).getByRole("button", { name: "선택 다시 보기" }));
    expect(within(rule).getByLabelText("적용 범위를 다듬을래요.")).toBeChecked();
    expect(within(rule).getByText("설탕 40°C가 훨씬 더 많이 녹일 것 같아요.")).toBeInTheDocument();
    expect(within(rule).getByText(/실제 표시값: 설탕 20°C 204g → 설탕 40°C 241g/)).toBeInTheDocument();
    expect(within(rule).getByLabelText("이 화면의 물 100mL·소금·설탕·20~60°C 자료에만 적용해요.")).toBeChecked();
  });
});
