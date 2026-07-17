export type RuleId =
  | "all-solutes-much-increase"
  | "temperature-varies-by-solute"
  | "same-temperature-varies-by-solute"
  | "same-temperature-similar-solutes"
  | "sugar-always-large-increase"
  | "salt-large-temperature-increase"
  | "added-amount-means-dissolved"
  | "dissolved-amount-comparison";

export type RuleJudgement = {
  status: "supported" | "counter-evidence" | "needs-range";
  message: string;
  suggestedRule: string;
};

export function judgeRule(ruleId: RuleId): RuleJudgement {
  if (ruleId === "same-temperature-similar-solutes") {
    return {
      status: "counter-evidence",
      message: "20°C에서 설탕은 204g, 소금은 36g이 녹아 비슷하지 않아요.",
      suggestedRule: "같은 온도라도 용질 종류에 따라 녹는 양이 달라져요.",
    };
  }
  if (ruleId === "sugar-always-large-increase") {
    return {
      status: "needs-range",
      message: "설탕 자료는 20~60°C의 가상 자료라서 모든 온도에서의 결과까지 말할 수는 없어요.",
      suggestedRule: "이 자료의 설탕은 온도가 높아질수록 녹는 양이 늘어요.",
    };
  }
  if (ruleId === "salt-large-temperature-increase") {
    return {
      status: "counter-evidence",
      message: "소금은 20°C에서 36g, 40°C에서 37g으로 1g만 달라요.",
      suggestedRule: "온도의 영향 크기는 용질 종류에 따라 다를 수 있어요.",
    };
  }
  if (ruleId === "added-amount-means-dissolved") {
    return {
      status: "counter-evidence",
      message: "소금 40g을 넣어도 36g만 녹고 4g은 남아요.",
      suggestedRule: "넣은 양이 아니라 실제로 녹은 양을 비교해야 해요.",
    };
  }
  if (ruleId === "dissolved-amount-comparison") {
    return {
      status: "supported",
      message: "같은 소금·물 100mL에서는 실제로 녹은 양을 비교할 수 있어요.",
      suggestedRule: "넣은 양이 아니라 실제로 녹은 양을 비교해야 해요.",
    };
  }
  if (ruleId === "all-solutes-much-increase") {
    return {
      status: "counter-evidence",
      message: "소금은 20°C에서 36g, 60°C에서 38g으로 2g만 달라요.",
      suggestedRule: "온도의 영향은 용질 종류에 따라 크기가 다를 수 있어요.",
    };
  }
  if (ruleId === "same-temperature-varies-by-solute") {
    return {
      status: "supported",
      message: "20°C에서 설탕 204g은 소금 36g보다 훨씬 많아요.",
      suggestedRule: "같은 온도라도 용질 종류에 따라 녹는 양이 달라져요.",
    };
  }
  return {
    status: "supported",
    message: "설탕은 온도가 높아질수록 많이 늘고, 소금은 조금만 늘어요.",
    suggestedRule: "온도의 영향은 용질 종류에 따라 크기가 다를 수 있어요.",
  };
}
