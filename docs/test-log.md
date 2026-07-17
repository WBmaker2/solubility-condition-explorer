# 테스트 기록

## RED → GREEN 도메인 테스트

2026-07-17에 구현 전 다음 명령을 실행했습니다.

```bash
node --import tsx --test tests/science-model.test.ts
```

RED 결과: `ERR_MODULE_NOT_FOUND`로 `app/domain/catalog` 모듈을 찾지 못해 실패했습니다. 이는 테스트가 구현보다 먼저 추가된 상태를 확인한 결과입니다.

같은 명령을 도메인 카탈로그·trial engine·규칙 판정 구현 후 다시 실행했습니다.

GREEN 결과: 6개 통과, 0개 실패.

검증 항목은 여섯 표시값·반올림, 녹은 양·남은 양·질량 보존, 2/3/20/21g 경계, 정확히 한 변인 통제, 예측과 관찰 분리, 과도한 일반화의 반대 근거 판정입니다.

## 최종 검증

2026-07-17 최종 실행:

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

결과: 도메인 6개와 UI 2개 테스트가 통과했고, TypeScript 검사·ESLint·vinext 빌드도 통과했습니다. 빌드 중 `punycode` 사용 중단 예정 경고는 의존 도구가 출력한 경고이며 앱 동작 실패는 아니었습니다.

## 독립 검토 수정 검증

추가 테스트를 먼저 작성한 뒤 `node --import tsx --test tests/learning-flow.test.ts`와 `npm run test:ui`를 실행했습니다. 구현 전에는 `app/domain/learning-flow` 모듈 부재와 변인 선택 게이트 부재로 실패했습니다.

수정 후 최종 결과는 도메인 9개, UI 4개 통과입니다. 추가 범위는 변인 선택 게이트, 근거·적용 범위 라디오 유지, 임무 2의 설탕 60°C 실제값 공개, 임무 5 같은 용질 비교 문장, 소금 전용 확대 그래프입니다.

## v0.3.0 집중형 5단계 UX TDD 기록 · 2026-07-18

### Task 1 RED — 학생 단계와 대상 이름 예상 문구

```bash
npm run test:domain
```

예상대로 `ERR_MODULE_NOT_FOUND`로 실패했습니다. `tests/learning-flow.test.ts`가 아직 없는 `app/domain/student-stage`의 `deriveStudentStage`, `getStudentStageStates`, `getNamedPredictionOptions`를 가져오려 했기 때문입니다. 이 실패를 확인한 뒤에만 도메인 구현을 시작했습니다.

### Task 1 GREEN

같은 명령을 다시 실행해 도메인 테스트 14개가 모두 통과했습니다. 비교 준비→예상→결과→근거→규칙의 단계 파생, 저장 완료 시 5단계 완료 상태, 대상 이름을 포함한 다섯 예상 문구를 검증합니다.

### Task 2 RED — 진행 표시와 미래 단계 숨김

```bash
npm run test:ui
```

예상대로 `1. 비교하기` 진행 표시를 찾지 못해 실패했습니다. 이 시점에는 5단계 진행 표시와 단계 카드 컴포넌트가 없어서 미래 단계가 별도 접근성 그룹으로 숨겨지지 않았습니다.

### Task 2 RED — 완료 단계 접기

```bash
npm run test:ui -- -t "collapses a completed student stage"
```

예상대로 비교하기 단계를 마치자 이전 입력 전체가 계속 펼쳐져 있고, 요약과 `선택 다시 보기` 버튼을 찾지 못해 실패했습니다. 완료한 단계는 한 줄 요약으로 접혀야 한다는 요구를 구현하기 전의 실패입니다.

### Task 3 RED — 초등학생용 표현과 이름 있는 예상

```bash
npm run test:ui -- -t "uses student-friendly condition words"
```

예상대로 `바꾼 조건 고르기`를 찾지 못해 실패했습니다. 기존 화면은 `바꾼 변인`, 왼쪽·오른쪽 예상, 임무와 무관하게 모두 보이는 까닭을 사용하고 있어 학생용 문구 요구를 충족하지 못했습니다.

### Task 3 GREEN

학생용 표현과 다음 행동 문장을 적용한 뒤 같은 명령이 통과했습니다. `바꾼 조건`, `같게 둔 조건 4개`, 대상 이름이 들어간 예상, 임무별 까닭, 현재 카드 끝의 한 문장 안내를 확인했습니다.

### Task 4 RED — 모바일 임무 목록과 빈 증거 영역

```bash
npm run test:ui -- -t "keeps the mobile mission list collapsed"
```

예상대로 `전체 임무 보기` 버튼을 찾지 못해 실패했습니다. 시작 직후에는 저장 기록이 없어도 빈 증거 영역이 표시되고, 작은 화면에서 임무 목록을 접을 수 없었습니다.

### Task 4 GREEN

모바일용 `전체 임무 보기` 토글과 `aria-expanded` 상태를 추가하고, 현재 임무의 저장 기록이 없으면 증거 영역 자체를 렌더링하지 않도록 바꾼 뒤 테스트가 통과했습니다.

### Task 5 RED — 도입 개념과 업데이트 기록

```bash
npm run test:ui -- -t "defines solute in the welcome copy"
```

예상대로 첫 화면에서 `용질(물에 넣어 녹이는 물질)` 설명을 찾지 못해 실패했습니다. 업데이트 대화상자에도 v0.3.0 집중형 5단계 UX 항목이 없었습니다.

### Task 5 GREEN

첫 화면에 용질의 짧은 뜻을 넣고 v0.3.0 · 2026-07-18 업데이트 내역을 추가한 뒤 테스트가 통과했습니다. 패키지와 lockfile 버전, 구현 진행 기록도 같은 버전으로 맞췄습니다.

### 통합 UI 회귀 GREEN

```bash
npm run test:ui
```

5단계 카드 전환·완료 단계 다시 열기·변인 게이트·근거 기반 규칙 적용·저장 후 수정·재방문·대화상자를 포함한 UI 테스트 13개가 모두 통과했습니다.

### v0.3.0 최종 검증

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

도메인 14개와 UI 13개 테스트, TypeScript 검사, ESLint, vinext 빌드가 모두 통과했습니다. 빌드 중 `punycode` 사용 중단 예정 경고는 의존 도구에서 나온 경고이며 빌드는 정상 완료되었습니다.
