import type { ChangedVariable, ComparisonCondition, SoluteId, TemperatureC } from "./types";

export type MissionId = 1 | 2 | 3 | 4 | 5;

export type Mission = {
  id: MissionId;
  title: string;
  shortTitle: string;
  subtitle: string;
  question: string;
  changedVariable: ChangedVariable;
  left: ComparisonCondition;
  right: ComparisonCondition;
  predictionPrompt: string;
  initialRule: string;
  application: {
    base: { soluteId: SoluteId; temperatureC: TemperatureC };
    target: { soluteId: SoluteId; temperatureC: TemperatureC };
    prompt: string;
  };
};

const condition = (
  soluteId: SoluteId,
  temperatureC: TemperatureC,
): ComparisonCondition => ({
  soluteId,
  temperatureC,
  waterVolumeMl: 100,
  container: "same",
  stirring: "same",
  waiting: "same",
});

export const missions: readonly Mission[] = [
  {
    id: 1,
    title: "같은 온도, 다른 용질",
    shortTitle: "용질 비교",
    subtitle: "20°C에서 소금과 설탕을 비교해요",
    question: "20°C의 물 100mL에 소금과 설탕을 넣을 때, 더 많이 녹는 용질은 무엇일까요?",
    changedVariable: "solute",
    left: condition("sodium-chloride", 20),
    right: condition("sucrose", 20),
    predictionPrompt: "어느 비커가 더 많은 용질을 녹일 것이라고 생각하나요?",
    initialRule: "같은 온도라면 소금과 설탕은 비슷하게 녹을 거예요.",
    application: {
      base: { soluteId: "sucrose", temperatureC: 20 },
      target: { soluteId: "sucrose", temperatureC: 40 },
      prompt: "이 규칙은 물 100mL, 20°C의 소금과 설탕 비교 범위에 적용해요.",
    },
  },
  {
    id: 2,
    title: "다른 온도, 같은 설탕",
    shortTitle: "설탕 온도 비교",
    subtitle: "설탕에서 온도에 따른 변화를 봐요",
    question: "같은 설탕이라면 물 온도가 20°C에서 40°C로 바뀔 때 녹는 양은 어떻게 될까요?",
    changedVariable: "temperature",
    left: condition("sucrose", 20),
    right: condition("sucrose", 40),
    predictionPrompt: "40°C의 설탕물은 20°C보다 어떻게 될까요?",
    initialRule: "설탕은 온도가 높아지면 언제나 훨씬 더 많이 녹을 거예요.",
    application: {
      base: { soluteId: "sucrose", temperatureC: 40 },
      target: { soluteId: "sucrose", temperatureC: 60 },
      prompt: "설탕 60°C도 40°C보다 더 많이 녹을지 방향을 적용해 보세요.",
    },
  },
  {
    id: 3,
    title: "다른 온도, 같은 소금",
    shortTitle: "소금 온도 비교",
    subtitle: "소금에서 온도에 따른 변화를 봐요",
    question: "같은 소금이라면 물 온도가 20°C에서 40°C로 바뀔 때 녹는 양은 어떻게 될까요?",
    changedVariable: "temperature",
    left: condition("sodium-chloride", 20),
    right: condition("sodium-chloride", 40),
    predictionPrompt: "40°C의 소금물은 20°C보다 어떻게 될까요?",
    initialRule: "소금도 온도가 높아지면 설탕만큼 많이 녹을 거예요.",
    application: {
      base: { soluteId: "sodium-chloride", temperatureC: 40 },
      target: { soluteId: "sodium-chloride", temperatureC: 60 },
      prompt: "소금 60°C도 40°C와 비교해 방향을 적용해 보세요.",
    },
  },
  {
    id: 4,
    title: "자료 전체를 살펴보기",
    shortTitle: "전체 자료 보기",
    subtitle: "두 용질의 온도별 표와 그래프를 봐요",
    question: "소금과 설탕의 온도별 자료를 한꺼번에 보면 어떤 점이 다르게 보일까요?",
    changedVariable: "temperature",
    left: condition("sodium-chloride", 20),
    right: condition("sodium-chloride", 60),
    predictionPrompt: "전체 자료를 보기 전, 소금도 설탕처럼 많이 늘 것이라고 생각하나요?",
    initialRule: "온도가 높아지면 모든 용질은 언제나 훨씬 더 많이 녹을 거예요.",
    application: {
      base: { soluteId: "sodium-chloride", temperatureC: 40 },
      target: { soluteId: "sodium-chloride", temperatureC: 60 },
      prompt: "확대 그래프가 필요한 이유를 규칙의 적용 범위와 함께 생각해 보세요.",
    },
  },
  {
    id: 5,
    title: "넣은 양과 녹은 양",
    shortTitle: "양 구분하기",
    subtitle: "남은 고체와 상대적 진하기를 구분해요",
    question: "더 많이 넣었다고 해서 언제나 더 많이 녹은 것일까요?",
    changedVariable: "solute",
    left: condition("sodium-chloride", 20),
    right: condition("sucrose", 20),
    predictionPrompt: "소금 40g과 설탕 40g 중 실제로 더 많이 녹는 쪽은 어느 쪽일까요?",
    initialRule: "더 많이 넣으면 실제로 녹은 양도 언제나 더 많을 거예요.",
    application: {
      base: { soluteId: "sucrose", temperatureC: 20 },
      target: { soluteId: "sucrose", temperatureC: 40 },
      prompt: "실제로 녹은 양을 기준으로 상대적 진하기를 비교해 보세요.",
    },
  },
];

export function getMission(id: MissionId): Mission {
  const mission = missions.find((item) => item.id === id);
  if (!mission) throw new Error("임무를 찾을 수 없어요.");
  return mission;
}
