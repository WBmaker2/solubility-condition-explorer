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
