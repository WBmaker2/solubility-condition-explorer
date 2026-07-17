import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { SolubilityExplorer } from "../app/components/SolubilityExplorer";
import { getMission } from "../app/domain/missions";

describe("student-facing learning gates", () => {
  it("keeps the outcome hidden and blocks prediction submission until controls are checked", async () => {
    const user = userEvent.setup();
    render(<SolubilityExplorer />);

    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    expect(screen.getByRole("button", { name: "탐사 시작하기" })).toBeDisabled();
    expect(screen.queryByText("소금 36g, 설탕 204g")).not.toBeInTheDocument();

    await user.click(screen.getByLabelText("용질 종류"));
    await user.click(screen.getByLabelText("물의 양: 100mL"));
    await user.click(screen.getByLabelText("같은 용기"));
    await user.click(screen.getByLabelText("같은 횟수로 저음"));
    await user.click(screen.getByLabelText("같은 시간 뒤 확인"));
    await user.click(screen.getByLabelText("오른쪽이 훨씬 더 많이 녹을 것 같아요."));
    await user.click(screen.getByLabelText("용질의 종류가 다르면 다를 것 같아서요."));
    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    await user.click(screen.getByRole("button", { name: "건너뛰고 결과 보기" }));

    expect(screen.getByText("소금 36g, 설탕 204g")).toBeInTheDocument();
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

    for (const label of ["물의 양: 100mL", "같은 용기", "같은 횟수로 저음", "같은 시간 뒤 확인", "오른쪽이 훨씬 더 많이 녹을 것 같아요.", "용질의 종류가 다르면 다를 것 같아서요."]) await user.click(screen.getByLabelText(label));
    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    await user.click(screen.getByRole("button", { name: "건너뛰고 결과 보기" }));
    await user.click(screen.getByLabelText(/소금 36g와 설탕 204g를 비교했어요/));
    expect(screen.getByLabelText(/소금 36g와 설탕 204g를 비교했어요/)).toBeChecked();
    await user.click(screen.getByLabelText("새 근거에 맞게 바꿀래요."));
    await user.click(screen.getByLabelText("물 100mL와 소금·설탕, 20~60°C의 가상 자료 범위에 적용해요."));
    expect(screen.getByLabelText("물 100mL와 소금·설탕, 20~60°C의 가상 자료 범위에 적용해요.")).toBeChecked();
  });

  it("predicts and then reveals the mission 2 sugar 60°C condition", async () => {
    const user = userEvent.setup();
    render(<SolubilityExplorer />);

    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    await user.click(screen.getByRole("button", { name: /다른 온도, 같은 설탕/ }));
    await user.click(screen.getByLabelText("물 온도"));
    for (const label of ["물의 양: 100mL", "같은 용기", "같은 횟수로 저음", "같은 시간 뒤 확인", "오른쪽이 훨씬 더 많이 녹을 것 같아요.", "온도가 높으면 많이 녹을 것 같아서요."]) await user.click(screen.getByLabelText(label));
    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    await user.click(screen.getByRole("button", { name: "건너뛰고 결과 보기" }));
    await user.click(screen.getByLabelText(/설탕 204g와 설탕 241g를 비교했어요/));
    await user.click(screen.getByLabelText("새 근거에 맞게 바꿀래요."));
    await user.click(screen.getAllByLabelText("오른쪽이 훨씬 더 많이 녹을 것 같아요.")[1]);
    await user.click(screen.getByRole("button", { name: "새 조건 결과와 비교하기" }));

    expect(screen.getByText("실제 표시값: 설탕 40°C 241g → 설탕 60°C 288g · 오른쪽이 훨씬 더 많음")).toBeInTheDocument();
  });

  it("opens and closes teacher and update dialogs from the header", async () => {
    const user = userEvent.setup();
    render(<SolubilityExplorer />);

    await user.click(screen.getByRole("button", { name: "교사용 안내" }));
    expect(screen.getByRole("dialog", { name: "교사용 안내" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "대화상자 닫기" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "업데이트 내역" }));
    expect(screen.getByRole("dialog", { name: "업데이트 내역" })).toHaveTextContent("v0.1.0 · 2026-07-17");
  });

  it("saves a kept mission rule unchanged in the exploration journal", async () => {
    const user = userEvent.setup();
    const initialRule = getMission(1).initialRule;
    render(<SolubilityExplorer />);

    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    await user.click(screen.getByLabelText("용질 종류"));
    for (const label of ["물의 양: 100mL", "같은 용기", "같은 횟수로 저음", "같은 시간 뒤 확인", "오른쪽이 훨씬 더 많이 녹을 것 같아요.", "용질의 종류가 다르면 다를 것 같아서요."]) await user.click(screen.getByLabelText(label));
    await user.click(screen.getByRole("button", { name: "탐사 시작하기" }));
    await user.click(screen.getByRole("button", { name: "건너뛰고 결과 보기" }));
    await user.click(screen.getByLabelText(/소금 36g와 설탕 204g를 비교했어요/));
    await user.click(screen.getByLabelText("현재 규칙을 유지할래요."));
    await user.click(screen.getAllByLabelText("오른쪽이 훨씬 더 많이 녹을 것 같아요.")[1]);
    await user.click(screen.getByRole("button", { name: "새 조건 결과와 비교하기" }));
    await user.click(screen.getByLabelText("물 100mL와 소금·설탕, 20~60°C의 가상 자료 범위에 적용해요."));
    await user.click(screen.getByRole("button", { name: "탐사 기록에 저장하기" }));
    await user.click(screen.getByRole("button", { name: "탐사 노트" }));

    const missionOneJournal = screen.getByRole("heading", { name: "임무 1" }).closest("article");
    expect(missionOneJournal).not.toBeNull();
    expect(within(missionOneJournal!).getAllByText(initialRule)).toHaveLength(2);
  });
});
