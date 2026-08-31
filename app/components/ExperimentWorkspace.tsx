"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { solubilityRecords, soluteLabel } from "../domain/catalog";
import { canApplyRuleChoice, getApplicationLabels, getApplicationObservation, getChartRecords, getMissionFiveConcentrationRows, getRuleChoices, getRuleFeedback } from "../domain/learning-flow";
import type { ControlChecks, EvidenceId, LearningRecord, RuleChoiceId, ScopeId } from "../domain/learning";
import { deriveStudentStage, getNamedPredictionOptions, getStudentStageStates } from "../domain/student-stage";
import type { Mission } from "../domain/missions";
import { observeComparison } from "../domain/trial-engine";
import type { ChangedVariable, PredictionRelation } from "../domain/types";
import { Beaker } from "./Beaker";
import { Icon } from "./Icons";
import { StudentStageSection } from "./StudentStageSection";
import { StudentStepProgress } from "./StudentStepProgress";

const relationText: Record<PredictionRelation, string> = { "left-much-more": "왼쪽이 훨씬 더 많음", "left-slightly-more": "왼쪽이 조금 더 많음", "about-same": "거의 비슷함", "right-slightly-more": "오른쪽이 조금 더 많음", "right-much-more": "오른쪽이 훨씬 더 많음" };
type CheckKey = keyof ControlChecks;
const checkLabels: Record<CheckKey, string> = { water: "물의 양: 100mL", container: "같은 용기", stirring: "같은 횟수로 젓기", waiting: "같은 시간 뒤 확인" };
const evidenceOptions = [{ id: "number", text: "표시값의 차이를 숫자로 비교했어요." }, { id: "condition", text: "한 번에 한 조건만 바꾸고 비교했어요." }] as const;
const scopeOptions = [{ id: "same-range", text: "이 화면의 물 100mL·소금·설탕·20~60°C 자료에만 적용해요." }, { id: "all", text: "다른 물질이나 온도에도 항상 맞는지는 아직 몰라요." }] as const;
const reasonOptions = {
  solute: [{ value: "solute", label: "소금과 설탕은 서로 다른 물질이라서요." }, { value: "unsure", label: "아직 잘 모르지만 결과로 확인하고 싶어요." }],
  temperature: [{ value: "temperature", label: "더 따뜻한 물에서 더 많이 녹을 것 같아서요." }, { value: "unsure", label: "아직 잘 모르지만 결과로 확인하고 싶어요." }],
} as const;
const emptyChecks: ControlChecks = { water: false, container: false, stirring: false, waiting: false };

export function ExperimentWorkspace({ mission, initialRecord, onRecord, onDirty }: { mission: Mission; initialRecord?: LearningRecord; onRecord: (record: LearningRecord) => void; onDirty: () => void }) {
  const restoredRecord = initialRecord?.missionId === mission.id ? initialRecord : undefined;
  const [changedVariable, setChangedVariable] = useState<ChangedVariable | "">(() => restoredRecord?.changedVariable ?? "");
  const [checks, setChecks] = useState<ControlChecks>(() => restoredRecord ? { ...restoredRecord.checks } : emptyChecks);
  const [prediction, setPrediction] = useState<PredictionRelation | "">(() => restoredRecord?.predictionRelation ?? "");
  const [reason, setReason] = useState(() => restoredRecord?.reason ?? "");
  const [phase, setPhase] = useState<"ready" | "watching" | "shown">(() => restoredRecord ? "shown" : "ready");
  const [evidenceId, setEvidenceId] = useState<EvidenceId | "">(() => restoredRecord?.evidenceId ?? "");
  const [ruleChoice, setRuleChoice] = useState<RuleChoiceId | "">(() => restoredRecord?.ruleChoice ?? "");
  const [applicationPrediction, setApplicationPrediction] = useState<PredictionRelation | "">(() => restoredRecord?.applicationPrediction ?? "");
  const [applicationShown, setApplicationShown] = useState(() => Boolean(restoredRecord));
  const [scopeId, setScopeId] = useState<ScopeId | "">(() => restoredRecord?.scopeId ?? "");
  const [saved, setSaved] = useState(() => Boolean(restoredRecord));
  const missionTitleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => { missionTitleRef.current?.focus(); }, []);
  const allChecked = Object.values(checks).every(Boolean);
  const isCorrectVariable = changedVariable === mission.changedVariable;
  const comparisonReady = isCorrectVariable && allChecked;
  const predictionReady = comparisonReady && Boolean(prediction) && Boolean(reason);
  const currentStage = deriveStudentStage({ comparisonReady, predictionReady, observationShown: phase === "shown", evidenceChosen: Boolean(evidenceId) });
  const stageStates = getStudentStageStates(currentStage, saved);
  const observation = useMemo(() => phase === "shown" && prediction ? observeComparison(mission.left, mission.right, prediction) : null, [mission, phase, prediction]);
  const appObservation = applicationShown ? getApplicationObservation(mission.id) : null;
  const appLabels = getApplicationLabels(mission.id);
  const selectedRule = ruleChoice ? getRuleFeedback(mission.id, ruleChoice) : null;
  const selectedRuleSupported = canApplyRuleChoice(mission.id, ruleChoice);
  const evidence = evidenceOptions.find((item) => item.id === evidenceId)?.text ?? "";
  const scope = scopeOptions.find((item) => item.id === scopeId)?.text ?? "";
  const leftLabel = soluteLabel(mission.left.soluteId);
  const rightLabel = soluteLabel(mission.right.soluteId);
  const leftPredictionName = mission.changedVariable === "temperature" ? `${leftLabel} ${mission.left.temperatureC}°C 비커` : `${leftLabel} 비커`;
  const rightPredictionName = mission.changedVariable === "temperature" ? `${rightLabel} ${mission.right.temperatureC}°C 비커` : `${rightLabel} 비커`;
  const predictionOptions = getNamedPredictionOptions(leftPredictionName, rightPredictionName);
  const applicationOptions = getNamedPredictionOptions(appLabels.base, appLabels.target);
  const stageStatus = (id: (typeof stageStates)[number]["id"]) => stageStates.find((stage) => stage.id === id)!.status;

  function markUnsaved() { if (saved) { setSaved(false); onDirty(); } }
  function revealNow() { setPhase("shown"); }
  function beginObservation() { if (predictionReady) { setPhase("watching"); window.setTimeout(revealNow, 900); } }
  function chooseRule(choice: "keep" | "refine" | "replace") { markUnsaved(); setRuleChoice(choice); setApplicationPrediction(""); setApplicationShown(false); setScopeId(""); }
  function revealApplication() { if (applicationPrediction && selectedRuleSupported) setApplicationShown(true); }
  function saveRecord() {
    if (!changedVariable || !prediction || !evidenceId || !ruleChoice || !applicationPrediction || !scopeId || !observation || !evidence || !selectedRule || !selectedRuleSupported || !appObservation || !scope) return;
    onRecord({ missionId: mission.id, changedVariable, checks: { ...checks }, predictionRelation: prediction, reason, evidenceId, ruleChoice, applicationPrediction, scopeId, prediction: relationText[prediction], actualDisplay: `${leftLabel} ${observation.observation.leftDisplaySolubility}g / ${rightLabel} ${observation.observation.rightDisplaySolubility}g`, evidence, initialRule: mission.initialRule, revisedRule: selectedRule.choice.sentence, ruleDecision: selectedRule.choice.label, applicationPredictionDisplay: relationText[applicationPrediction], applicationActual: `${appLabels.target} 물 100mL에 ${appObservation.targetDisplaySolubility}g`, applicationResult: relationText[appObservation.relation], scope });
    setSaved(true);
  }

  return <main className="workspace" aria-labelledby="mission-title">
    <div className="mission-kicker">임무 {mission.id}{saved ? " · 단계 완료" : ""}</div>
    <h1 ref={missionTitleRef} id="mission-title" tabIndex={-1}>{mission.title}</h1><p className="mission-question">{mission.question}</p>
    <StudentStepProgress current={currentStage} saved={saved} />
    <StudentStageSection id="compare" title="1. 비교하기" status={stageStatus("compare")} summary="비교할 조건을 확인했어요." nextAction="바꾼 조건과 같게 둔 조건 4개를 확인해요.">
      <section className="conditions-panel" aria-labelledby="conditions-title"><div className="section-title"><span id="conditions-title">탐사 질문과 비교 조건</span><small>이번 비교에서 달라진 조건을 찾아보세요.</small></div><div className="beaker-pair"><Beaker soluteId={mission.left.soluteId} temperatureC={mission.left.temperatureC} reveal={phase === "shown"} dissolvedGrams={observation?.observation.leftDisplaySolubility} /><div className="compare-mark" aria-hidden="true"><span>비교</span></div><Beaker soluteId={mission.right.soluteId} temperatureC={mission.right.temperatureC} reveal={phase === "shown"} dissolvedGrams={observation?.observation.rightDisplaySolubility} /></div></section>
      <fieldset className="variable-panel"><legend>바꾼 조건 고르기</legend><p>두 비커 사이에서 무엇 하나만 달라졌나요?</p><label><input type="radio" name={`variable-${mission.id}`} checked={changedVariable === "solute"} onChange={() => { markUnsaved(); setChangedVariable("solute"); }} /> 용질 종류</label><label><input type="radio" name={`variable-${mission.id}`} checked={changedVariable === "temperature"} onChange={() => { markUnsaved(); setChangedVariable("temperature"); }} /> 물 온도</label>{changedVariable && <p className="variable-feedback" aria-live="polite">{isCorrectVariable ? "맞아요. 한 조건만 바뀌었어요." : `이번 비교에서는 ${mission.changedVariable === "solute" ? "용질 종류" : "물 온도"}만 바꿔야 해요.`}</p>}</fieldset>
      <fieldset className="control-panel" disabled={!isCorrectVariable}><legend>같게 둔 조건 4개</legend><p>같게 둔 조건 4개를 확인해요.</p><div className="check-grid">{(Object.keys(checkLabels) as CheckKey[]).map((key) => <label key={key} className={checks[key] ? "checked" : ""}><input type="checkbox" checked={checks[key]} onChange={(event) => { markUnsaved(); setChecks({ ...checks, [key]: event.target.checked }); }} /> <span>{checkLabels[key]}</span></label>)}</div></fieldset>
    </StudentStageSection>
    <StudentStageSection id="predict" title="2. 예상하기" status={stageStatus("predict")} summary="결과를 예상해 보았어요." nextAction="예상과 까닭을 하나씩 골라요.">
      <fieldset className="prediction-panel"><legend>결과 예상</legend><p>{mission.predictionPrompt}</p><div className="prediction-options">{predictionOptions.map((option) => <label key={option.value} className={prediction === option.value ? "selected" : ""}><input type="radio" name={`prediction-${mission.id}`} checked={prediction === option.value} onChange={() => { markUnsaved(); setPrediction(option.value); }} /> <span>{option.label}</span></label>)}</div><fieldset className="reason-options"><legend>그렇게 생각한 까닭을 하나 고르세요.</legend>{reasonOptions[mission.changedVariable].map((option) => <label key={option.value}><input type="radio" name={`reason-${mission.id}`} checked={reason === option.value} onChange={() => { markUnsaved(); setReason(option.value); }} /> {option.label}</label>)}</fieldset></fieldset>
    </StudentStageSection>
    <StudentStageSection id="observe" title="3. 결과 보기" status={stageStatus("observe")} summary={observation ? `${leftLabel} ${observation.observation.leftDisplaySolubility}g, ${rightLabel} ${observation.observation.rightDisplaySolubility}g을 확인했어요.` : "결과를 확인했어요."} nextAction="관찰을 시작해 결과를 확인해요.">
      <section className="observation-panel" aria-labelledby="observation-title"><div><h2 id="observation-title">같은 시간 뒤 결과</h2><p>예측은 결과를 바꾸지 않아요. 같은 시간 뒤에 수치를 확인해요.</p></div>{phase === "ready" && <button className="primary-button gi-pulse" onClick={beginObservation} disabled={!predictionReady}><Icon name="flask" /> 탐사 시작하기</button>}{phase === "watching" && <div className="watching" aria-live="polite">같은 시간으로 관찰 중이에요… <button onClick={revealNow}>건너뛰고 결과 보기</button></div>}{phase === "shown" && <div className="observation-result" aria-live="polite"><b>결과 공개</b><span>{leftLabel} {observation?.observation.leftDisplaySolubility}g, {rightLabel} {observation?.observation.rightDisplaySolubility}g</span></div>}</section>
      {phase === "shown" && <>{mission.id === 4 && <DataOverview />}{mission.id === 5 && <AddedAmountTable />}</>}
    </StudentStageSection>
    <StudentStageSection id="evidence" title="4. 근거 찾기" status={stageStatus("evidence")} summary="결과를 설명할 근거를 골랐어요." nextAction="결과를 설명할 근거를 하나 골라요.">
      <fieldset className="evidence-panel"><legend>숫자로 근거 찾기</legend><p>더 넣은 양이 아니라 실제로 물에 녹은 양을 비교해요.</p>{evidenceOptions.map((option) => <label key={option.id}><input type="radio" name={`evidence-${mission.id}`} checked={evidenceId === option.id} onChange={() => { markUnsaved(); setEvidenceId(option.id); }} /> {option.id === "number" ? `${leftLabel} ${observation?.observation.leftDisplaySolubility}g와 ${rightLabel} ${observation?.observation.rightDisplaySolubility}g를 비교했어요.` : "물 100mL와 젓기·기다림을 같게 두었어요."}</label>)}</fieldset>
    </StudentStageSection>
    <StudentStageSection id="rule" title="5. 규칙 완성" status={stageStatus("rule")} summary={saved ? "탐사 기록을 저장했어요." : "규칙을 완성해 보세요."} nextAction="근거에 맞는 규칙을 완성해요.">
      <fieldset className="rule-panel"><legend>현재 규칙을 고쳐요</legend><p className="rule-help">범위는 어떤 물질·온도에서 이 규칙이 맞는지예요.</p>{getRuleChoices(mission.id).map((choice) => <label key={choice.id}><input type="radio" name={`rule-${mission.id}`} checked={ruleChoice === choice.id} onChange={() => chooseRule(choice.id)} /> {choice.label}</label>)}{selectedRule && <><p className="rule-feedback" aria-live="polite">{selectedRule.judgement.message} <b>{selectedRule.judgement.suggestedRule}</b></p>{!selectedRuleSupported && <p className="rule-blocking-notice" role="status">새 조건에 적용하거나 기록으로 저장하려면 근거에 맞게 규칙을 다듬거나 바꿔 보세요.</p>}</>}</fieldset>
      <fieldset className="application-panel" disabled={!selectedRuleSupported}><legend>새 조건에 적용해요</legend><p className="scope-question">이 규칙은 어디까지 맞을까?</p><p>{mission.application.prompt} {appLabels.base}와 {appLabels.target}를 비교해 보세요.</p><div className="prediction-options">{applicationOptions.map((option) => <label key={option.value} className={applicationPrediction === option.value ? "selected" : ""}><input type="radio" name={`application-${mission.id}`} checked={applicationPrediction === option.value} onChange={() => { markUnsaved(); setApplicationPrediction(option.value); }} /> <span>{option.label}</span></label>)}</div><button className="application-reveal gi-pulse" onClick={revealApplication} disabled={!applicationPrediction}>새 조건 결과와 비교하기</button>{appObservation && <p className="application-result" aria-live="polite">실제 표시값: {appLabels.base} {appObservation.baseDisplaySolubility}g → {appLabels.target} {appObservation.targetDisplaySolubility}g · {relationText[appObservation.relation]}</p>}<div className="scope-options">{scopeOptions.map((option) => <label key={option.id}><input type="radio" name={`scope-${mission.id}`} checked={scopeId === option.id} onChange={() => { markUnsaved(); setScopeId(option.id); }} /> {option.text}</label>)}</div></fieldset>
      <button className={`save-button ${saved ? "" : "gi-pulse"}`} onClick={saveRecord} disabled={!selectedRuleSupported || !applicationPrediction || !applicationShown || !scopeId}>{saved ? "탐사 기록에 저장했어요" : "탐사 기록에 저장하기"}</button>
    </StudentStageSection>
  </main>;
}

function DataOverview() {
  const [zoomed, setZoomed] = useState(false); const records = getChartRecords(zoomed); const max = zoomed ? 40 : 300;
  return <section className="data-overview" aria-labelledby="data-overview-title"><div className="section-row"><h2 id="data-overview-title">임무 4 · 전체 자료 표와 그래프</h2><button onClick={() => setZoomed(!zoomed)}>{zoomed ? "전체 축으로 보기" : "소금 확대해서 보기"}</button></div><p>{zoomed ? "확대해서 봄 · 소금 그래프만, 세로축은 0~40g이에요." : "전체 축 · 소금과 설탕의 세로축은 0g에서 시작해요."}</p><div className="bar-chart" aria-label={zoomed ? "소금 확대 그래프" : "소금과 설탕 전체 그래프"}>{records.map((record) => <div key={`${record.soluteId}-${record.temperatureC}`}><i className={record.soluteId} style={{ height: `${Math.min(150, (record.displaySolubility / max) * 150)}px` }} /><span>{record.temperatureC}°</span></div>)}</div><table><caption>그래프와 같은 표시값 표</caption><thead><tr><th>용질</th><th>20°C</th><th>40°C</th><th>60°C</th></tr></thead><tbody>{["sodium-chloride", "sucrose"].map((solute) => <tr key={solute}><th>{solute === "sodium-chloride" ? "소금" : "설탕"}</th>{solubilityRecords.filter((record) => record.soluteId === solute).map((record) => <td key={record.temperatureC}>{record.displaySolubility}g</td>)}</tr>)}</tbody></table></section>;
}

function AddedAmountTable() {
  return <section className="added-table" aria-labelledby="added-title"><h2 id="added-title">같은 물질끼리 비교한 진하기</h2><table><thead><tr><th>조건</th><th>넣은 양</th><th>녹은 양</th><th>남은 양</th><th>상대적 진하기</th></tr></thead><tbody>{getMissionFiveConcentrationRows().map((row) => <tr key={row.id}><th>{row.id} · {row.solute} 20°C</th><td data-label="넣은 양">{row.added}g</td><td data-label="녹은 양">{row.dissolved}g</td><td data-label="남은 양">{row.remaining}g</td><td data-label="상대적 진하기">{row.comparison}</td></tr>)}</tbody></table></section>;
}
