"use client";

import { useMemo, useState } from "react";
import { solubilityRecords, soluteLabel } from "../domain/catalog";
import {
  canApplyRuleChoice,
  getApplicationLabels,
  getApplicationObservation,
  getChartRecords,
  getMissionFiveConcentrationRows,
  getRuleChoices,
  getRuleFeedback,
} from "../domain/learning-flow";
import type { LearningRecord } from "../domain/learning";
import type { Mission } from "../domain/missions";
import { observeComparison } from "../domain/trial-engine";
import type { ChangedVariable, PredictionRelation } from "../domain/types";
import { Beaker } from "./Beaker";
import { Icon } from "./Icons";

const relationOptions: { value: PredictionRelation; label: string }[] = [
  { value: "left-much-more", label: "왼쪽이 훨씬 더 많이 녹을 것 같아요." },
  { value: "left-slightly-more", label: "왼쪽이 조금 더 많이 녹을 것 같아요." },
  { value: "about-same", label: "두 조건이 비슷하게 녹을 것 같아요." },
  { value: "right-slightly-more", label: "오른쪽이 조금 더 많이 녹을 것 같아요." },
  { value: "right-much-more", label: "오른쪽이 훨씬 더 많이 녹을 것 같아요." },
];

const relationText: Record<PredictionRelation, string> = {
  "left-much-more": "왼쪽이 훨씬 더 많음", "left-slightly-more": "왼쪽이 조금 더 많음", "about-same": "거의 비슷함", "right-slightly-more": "오른쪽이 조금 더 많음", "right-much-more": "오른쪽이 훨씬 더 많음",
};
type CheckKey = "water" | "container" | "stirring" | "waiting";
const checkLabels: Record<CheckKey, string> = { water: "물의 양: 100mL", container: "같은 용기", stirring: "같은 횟수로 저음", waiting: "같은 시간 뒤 확인" };
const evidenceOptions = [
  { id: "number", text: "표시값의 차이를 숫자로 비교했어요." },
  { id: "condition", text: "한 번에 한 조건만 바꾸고 비교했어요." },
] as const;
const scopeOptions = [
  { id: "same-range", text: "물 100mL와 소금·설탕, 20~60°C의 가상 자료 범위에 적용해요." },
  { id: "all", text: "모든 물질에 그대로 적용하지는 않아요." },
] as const;

export function ExperimentWorkspace({ mission, initiallySaved, onRecord, onDirty }: { mission: Mission; initiallySaved: boolean; onRecord: (record: LearningRecord) => void; onDirty: () => void }) {
  const [changedVariable, setChangedVariable] = useState<ChangedVariable | "">("");
  const [checks, setChecks] = useState<Record<CheckKey, boolean>>({ water: false, container: false, stirring: false, waiting: false });
  const [prediction, setPrediction] = useState<PredictionRelation | "">("");
  const [reason, setReason] = useState("");
  const [phase, setPhase] = useState<"ready" | "watching" | "shown">("ready");
  const [evidenceId, setEvidenceId] = useState<(typeof evidenceOptions)[number]["id"] | "">("");
  const [ruleChoice, setRuleChoice] = useState<"keep" | "refine" | "replace" | "">("");
  const [applicationPrediction, setApplicationPrediction] = useState<PredictionRelation | "">("");
  const [applicationShown, setApplicationShown] = useState(false);
  const [scopeId, setScopeId] = useState<(typeof scopeOptions)[number]["id"] | "">("");
  const [saved, setSaved] = useState(initiallySaved);
  const allChecked = Object.values(checks).every(Boolean);
  const isCorrectVariable = changedVariable === mission.changedVariable;
  const observation = useMemo(() => phase === "shown" && prediction ? observeComparison(mission.left, mission.right, prediction) : null, [mission, phase, prediction]);
  const appObservation = applicationShown ? getApplicationObservation(mission.id) : null;
  const appLabels = getApplicationLabels(mission.id);
  const selectedRule = ruleChoice ? getRuleFeedback(mission.id, ruleChoice) : null;
  const evidence = evidenceOptions.find((item) => item.id === evidenceId)?.text ?? "";
  const scope = scopeOptions.find((item) => item.id === scopeId)?.text ?? "";
  const leftLabel = soluteLabel(mission.left.soluteId);
  const rightLabel = soluteLabel(mission.right.soluteId);
  const relation = observation?.observation.relation;
  const selectedRuleSupported = canApplyRuleChoice(mission.id, ruleChoice);
  const readyToObserve = isCorrectVariable && allChecked && Boolean(prediction) && Boolean(reason);
  const stage = saved ? "완료" : !changedVariable ? "2/8" : !allChecked ? "3/8" : phase === "ready" ? "4/8" : phase === "watching" ? "5/8" : !evidenceId ? "6/8" : !ruleChoice ? "7/8" : "8/8";

  function revealNow() { setPhase("shown"); }
  function beginObservation() { if (isCorrectVariable && allChecked && prediction && reason) { setPhase("watching"); window.setTimeout(revealNow, 900); } }
  function markUnsaved() { if (saved) { setSaved(false); onDirty(); } }
  function chooseRule(choice: "keep" | "refine" | "replace") { markUnsaved(); setRuleChoice(choice); setApplicationPrediction(""); setApplicationShown(false); setScopeId(""); }
  function revealApplication() { if (applicationPrediction && selectedRuleSupported) setApplicationShown(true); }
  function saveRecord() {
    if (!prediction || !observation || !evidence || !selectedRule || !selectedRuleSupported || !applicationPrediction || !appObservation || !scope) return;
    onRecord({
      missionId: mission.id,
      prediction: relationText[prediction],
      actualDisplay: `${leftLabel} ${observation.observation.leftDisplaySolubility}g / ${rightLabel} ${observation.observation.rightDisplaySolubility}g`,
      evidence,
      initialRule: mission.initialRule,
      revisedRule: selectedRule.choice.sentence,
      ruleDecision: selectedRule.choice.label,
      applicationPrediction: relationText[applicationPrediction],
      applicationActual: `${appLabels.target} 물 100mL에 ${appObservation.targetDisplaySolubility}g`,
      applicationResult: relationText[appObservation.relation],
      scope,
    });
    setSaved(true);
  }

  return <main className="workspace" aria-labelledby="mission-title">
    <div className="mission-kicker">임무 {mission.id} · 단계 {stage}</div>
    <h1 id="mission-title">{mission.title}</h1><p className="mission-question">{mission.question}</p>
    <section className="conditions-panel" aria-labelledby="conditions-title">
      <div className="section-title"><span id="conditions-title">1. 탐사 질문과 비교 조건</span><small>이번 비교에서 달라진 조건을 찾아보세요.</small></div>
      <div className="beaker-pair"><Beaker soluteId={mission.left.soluteId} temperatureC={mission.left.temperatureC} reveal={phase === "shown"} dissolvedGrams={observation?.observation.leftDisplaySolubility} /><div className="compare-mark" aria-hidden="true"><span>비교</span></div><Beaker soluteId={mission.right.soluteId} temperatureC={mission.right.temperatureC} reveal={phase === "shown"} dissolvedGrams={observation?.observation.rightDisplaySolubility} /></div>
    </section>
    <fieldset className="variable-panel"><legend>2. 바꾼 변인을 고르세요</legend><p>두 비커 사이에서 무엇 하나만 달라졌나요?</p>
      <label><input type="radio" name={`variable-${mission.id}`} checked={changedVariable === "solute"} onChange={() => { markUnsaved(); setChangedVariable("solute"); }} /> 용질 종류</label>
      <label><input type="radio" name={`variable-${mission.id}`} checked={changedVariable === "temperature"} onChange={() => { markUnsaved(); setChangedVariable("temperature"); }} /> 물 온도</label>
      {changedVariable && <p className="variable-feedback" aria-live="polite">{isCorrectVariable ? "맞아요. 한 조건만 바뀌었어요." : `이번 비교에서는 ${mission.changedVariable === "solute" ? "용질 종류" : "물 온도"}만 바꿔야 해요.`}</p>}
    </fieldset>
    <fieldset className={`control-panel progressive-mobile ${!isCorrectVariable ? "is-locked" : ""}`} disabled={!isCorrectVariable || phase !== "ready"}><legend>3. 통제한 조건을 모두 확인해요</legend><p>녹는 양을 비교할 때에는 바꿀 조건 하나만 바꾸어요.</p><div className="check-grid">{(Object.keys(checkLabels) as CheckKey[]).map((key) => <label key={key} className={checks[key] ? "checked" : ""}><input type="checkbox" checked={checks[key]} onChange={(event) => { markUnsaved(); setChecks({ ...checks, [key]: event.target.checked }); }} /> <span>{checkLabels[key]}</span></label>)}</div></fieldset>
    {!isCorrectVariable && <MobileNextStep>다음 단계: 바꾼 변인을 먼저 골라요.</MobileNextStep>}
    <fieldset className={`prediction-panel progressive-mobile ${!allChecked ? "is-locked" : ""}`} disabled={!isCorrectVariable || !allChecked || phase !== "ready"}><legend>4. 결과 전 예측해 보기</legend><p>{allChecked ? mission.predictionPrompt : "먼저 바꾼 변인과 같은 조건을 모두 확인해 주세요."}</p><div className="prediction-options">{relationOptions.map((option) => <label key={option.value} className={prediction === option.value ? "selected" : ""}><input type="radio" name={`prediction-${mission.id}`} checked={prediction === option.value} onChange={() => { markUnsaved(); setPrediction(option.value); }} /> <span>{option.label}</span></label>)}</div><fieldset className="reason-options"><legend>그렇게 생각한 이유를 하나 고르세요.</legend><label><input type="radio" name={`reason-${mission.id}`} checked={reason === "temperature"} onChange={() => { markUnsaved(); setReason("temperature"); }} /> 온도가 높으면 많이 녹을 것 같아서요.</label><label><input type="radio" name={`reason-${mission.id}`} checked={reason === "solute"} onChange={() => { markUnsaved(); setReason("solute"); }} /> 용질의 종류가 다르면 다를 것 같아서요.</label><label><input type="radio" name={`reason-${mission.id}`} checked={reason === "unsure"} onChange={() => { markUnsaved(); setReason("unsure"); }} /> 아직 잘 모르지만 결과로 확인하고 싶어요.</label></fieldset></fieldset>
    {isCorrectVariable && !allChecked && <MobileNextStep>다음 단계: 통제한 조건 네 가지를 확인해요.</MobileNextStep>}
    <section className={`observation-panel progressive-mobile ${phase === "ready" && !readyToObserve ? "is-locked" : ""}`} aria-labelledby="observation-title"><div><h2 id="observation-title">5. 같은 시간의 가상 관찰</h2><p>예측은 결과를 바꾸지 않아요. 같은 시간 뒤에 수치를 확인해요.</p></div>{phase === "ready" && <button className="primary-button" onClick={beginObservation} disabled={!readyToObserve}><Icon name="flask" /> 탐사 시작하기</button>}{phase === "watching" && <div className="watching" aria-live="polite">같은 시간으로 관찰 중이에요… <button onClick={revealNow}>건너뛰고 결과 보기</button></div>}{phase === "shown" && <div className="observation-result" aria-live="polite"><b>결과 공개</b><span>{leftLabel} {observation?.observation.leftDisplaySolubility}g, {rightLabel} {observation?.observation.rightDisplaySolubility}g</span><strong>{relation && relationText[relation]}</strong></div>}</section>
    {allChecked && phase === "ready" && !readyToObserve && <MobileNextStep>다음 단계: 예측과 이유를 고르면 관찰을 시작해요.</MobileNextStep>}
    {phase === "shown" && <>
      {mission.id === 4 && <DataOverview />}{mission.id === 5 && <AddedAmountTable />}
      <fieldset className="evidence-panel"><legend>6. 수치 근거를 골라요</legend><p>더 넣은 양이 아니라 실제로 물에 녹은 양을 비교해요.</p>{evidenceOptions.map((option) => <label key={option.id}><input type="radio" name={`evidence-${mission.id}`} checked={evidenceId === option.id} onChange={() => { markUnsaved(); setEvidenceId(option.id); }} /> {option.id === "number" ? `${leftLabel} ${observation?.observation.leftDisplaySolubility}g와 ${rightLabel} ${observation?.observation.rightDisplaySolubility}g를 비교했어요.` : "물 100mL와 젓기·기다림을 같게 두었어요."}</label>)}</fieldset>
      <fieldset className="rule-panel" disabled={!evidenceId}><legend>7. 현재 규칙을 고쳐요</legend>{getRuleChoices(mission.id).map((choice) => <label key={choice.id}><input type="radio" name={`rule-${mission.id}`} checked={ruleChoice === choice.id} onChange={() => chooseRule(choice.id)} /> {choice.label}</label>)}{selectedRule && <><p className="rule-feedback" aria-live="polite">{selectedRule.judgement.message} <b>{selectedRule.judgement.suggestedRule}</b></p>{!selectedRuleSupported && <p className="rule-blocking-notice" role="status">새 조건에 적용하거나 기록으로 저장하려면 근거에 맞게 규칙을 다듬거나 바꿔 보세요.</p>}</>}</fieldset>
      <fieldset className="application-panel" disabled={!selectedRuleSupported}><legend>8. 아직 보지 않은 조건에 적용해요</legend><p>{mission.application.prompt} {appLabels.base}와 {appLabels.target}를 비교해 보세요.</p><div className="prediction-options">{relationOptions.map((option) => <label key={option.value} className={applicationPrediction === option.value ? "selected" : ""}><input type="radio" name={`application-${mission.id}`} checked={applicationPrediction === option.value} onChange={() => { markUnsaved(); setApplicationPrediction(option.value); }} /> <span>{option.label}</span></label>)}</div><button className="application-reveal" onClick={revealApplication} disabled={!applicationPrediction}>새 조건 결과와 비교하기</button>{appObservation && <p className="application-result" aria-live="polite">실제 표시값: {appLabels.base} {appObservation.baseDisplaySolubility}g → {appLabels.target} {appObservation.targetDisplaySolubility}g · {relationText[appObservation.relation]}</p>}<div className="scope-options">{scopeOptions.map((option) => <label key={option.id}><input type="radio" name={`scope-${mission.id}`} checked={scopeId === option.id} onChange={() => { markUnsaved(); setScopeId(option.id); }} /> {option.text}</label>)}</div></fieldset>
      <button className="save-button" onClick={saveRecord} disabled={!evidenceId || !selectedRuleSupported || !applicationPrediction || !applicationShown || !scopeId}>{saved ? "탐사 기록에 저장했어요" : "탐사 기록에 저장하기"}</button>
    </>}
  </main>;
}

function MobileNextStep({ children }: { children: React.ReactNode }) {
  return <aside className="mobile-next-step" aria-live="polite"><p>{children}</p></aside>;
}

function DataOverview() {
  const [zoomed, setZoomed] = useState(false); const records = getChartRecords(zoomed); const max = zoomed ? 40 : 300;
  return <section className="data-overview" aria-labelledby="data-overview-title"><div className="section-row"><h2 id="data-overview-title">임무 4 · 전체 자료 표와 그래프</h2><button onClick={() => setZoomed(!zoomed)}>{zoomed ? "전체 축으로 보기" : "소금 확대해서 보기"}</button></div><p>{zoomed ? "확대해서 봄 · 소금 그래프만, 세로축은 0~40g이에요." : "전체 축 · 소금과 설탕의 세로축은 0g에서 시작해요."}</p><div className="bar-chart" aria-label={zoomed ? "소금 확대 그래프" : "소금과 설탕 전체 그래프"}>{records.map((record) => <div key={`${record.soluteId}-${record.temperatureC}`}><i className={record.soluteId} style={{ height: `${Math.min(150, (record.displaySolubility / max) * 150)}px` }} /><span>{record.temperatureC}°</span></div>)}</div><table><caption>그래프와 같은 표시값 표</caption><thead><tr><th>용질</th><th>20°C</th><th>40°C</th><th>60°C</th></tr></thead><tbody>{["sodium-chloride", "sucrose"].map((solute) => <tr key={solute}><th>{solute === "sodium-chloride" ? "소금" : "설탕"}</th>{solubilityRecords.filter((record) => record.soluteId === solute).map((record) => <td key={record.temperatureC}>{record.displaySolubility}g</td>)}</tr>)}</tbody></table></section>;
}

function AddedAmountTable() {
  return <section className="added-table" aria-labelledby="added-title"><h2 id="added-title">임무 5 · 넣은 양과 실제로 녹은 양</h2><table><thead><tr><th>조건</th><th>넣은 양</th><th>녹은 양</th><th>남은 양</th><th>상대적 진하기</th></tr></thead><tbody>{getMissionFiveConcentrationRows().map((row) => <tr key={row.id}><th>{row.id} · {row.solute} 20°C</th><td data-label="넣은 양">{row.added}g</td><td data-label="녹은 양">{row.dissolved}g</td><td data-label="남은 양">{row.remaining}g</td><td data-label="상대적 진하기">{row.comparison}</td></tr>)}</tbody></table></section>;
}
