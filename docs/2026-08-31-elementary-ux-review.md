# 초등 학습자 UX 점검 및 개선 기록

- 작성일: 2026-08-31
- 대상: 초등 5~6학년 중심의 용해 조건 탐사선
- 점검 방식: 실제 사용자 연구가 아닌 서윤(5~6학년)·준호(3~4학년 하향 가드레일) 시뮬레이션과 Playwright 브라우저 점검
- 점검 URL: https://wbmaker2.github.io/solubility-condition-explorer/

## 점검 경로

```text
route=design-system
observed-statuses=ui-ux-pro-max:filesystem-only, design-system:runtime-available, impeccable:runtime-available, product-design:audit:missing-optional, design-review:filesystem-only, qa:filesystem-only, built-in:built-in
action=continue
fallback-reason=앞선 후보가 현재 턴에 runtime-available이 아니어서 design-system을 선택함
```

## 기준선에서 찾은 문제

| 문제 | 증거 | 우선순위 |
| --- | --- | --- |
| 좁은 화면 가로 스크롤 | 320px에서 `scrollWidth=360` | P1 |
| 시작 뒤 포커스 소실 | 시작 후 `BODY`가 활성 요소 | P1 |
| 다음 행동이 약함 | 단계 CTA에 `gi-pulse` 없음 | P1 |
| 조건 문구 오타 | `같은 횟수로 저음` | P1 |
| 추상적인 범위 표현 | `적용 범위를 다듬을래요`와 긴 자료 범위 문장 | P2 |

오답 변수 선택, 결과 공개, 저장·다음 임무 이동, 콘솔 오류·실패 요청은 기준선에서도 정상 작동했습니다. 따라서 학습 판정·데이터·저장 게이트는 보존했습니다.

## 적용한 개선

- 전역 `min-width: 360px`를 제거하고 320px용 단계 카드·비커 열을 조정했습니다.
- 워크스페이스 제목을 `tabIndex=-1`로 만들고 새 임무가 열릴 때 포커스를 이동했습니다. 포커스 링은 토큰으로 표시합니다.
- 웰컴 시작, 결과 관찰, 새 조건 비교, 기록 저장, 저장 후 다음 임무 버튼에 `gi-pulse`를 적용했습니다. `prefers-reduced-motion`에서는 애니메이션 대신 정적 링을 사용하고 disabled 버튼은 멈춥니다.
- “같은 횟수로 젓기”, “같은 시간 뒤 결과”, “범위는 어떤 물질·온도에서 이 규칙이 맞는지예요”처럼 학생이 바로 행동을 이해할 수 있게 고쳤습니다.
- 적용 안내·증거 레일 문장을 짧게 나누고, `용질`은 기존 첫 사용 설명을 유지했습니다.
- 업데이트 내역에 v0.3.4 개선을 추가하고 README·패키지 버전을 맞췄습니다.

## 시뮬레이션·이미지 결정

현재 DOM 기반 비커·표·그래프와 결정적 `observeComparison`이 학습 목표를 충분히 보여 주므로 별도 캔버스/물리 엔진은 추가하지 않았습니다(`simulation-decision=not-needed`). 정확한 과학값은 텍스트·표가 전달하므로 생성 이미지도 추가하지 않았습니다.

## 검증 기록

- `npm test` (도메인 14개, UI 16개 통과)
- `npm run typecheck` 통과
- `npm run lint` 통과
- `npm run build:pages` 통과
- 최신 정적 빌드를 로컬 320·375·1280px에서 확인: 세 뷰포트 모두 `scrollWidth === innerWidth`, 콘솔 오류 0건
- 시작 후 `#mission-title` 포커스, 오답 복구, 결과·저장·다음 임무, CTA 클래스와 reduced-motion 정적 링을 브라우저에서 확인

## 수용 점수(진단용)

| 영역 | 기준선 | 개선 후 |
| --- | ---: | ---: |
| 학습 목표·과제 명료성 | 13/15 | 14/15 |
| 언어적 가독성·인지부하 | 14/20 | 18/20 |
| 화면 구조·행동 위계 | 10/12 | 12/12 |
| 피드백·오류 회복 | 12/13 | 13/13 |
| 시각적 가독성 | 8/10 | 9/10 |
| 키보드·의미·기본 접근성 | 7/10 | 10/10 |
| 반응형 학습 흐름 | 6/10 | 10/10 |
| 런타임 안정성 | 5/5 | 5/5 |
| 맥락적 시각자료·자산 안전 | 5/5 | 5/5 |
| **합계** | **80/100 (P1 존재)** | **96/100 (필수 게이트 통과)** |

개선 후 판정은 로컬 정적 빌드 기준 `pass`입니다. 시뮬레이션은 기존 결정적 DOM 흐름으로 충분해 N/A이며, 실제 교실 사용자 연구·VoiceOver·배포 후 공개 URL 회귀는 이번 범위에서 실행하지 않았습니다.

VoiceOver 구현·검증은 수행하지 않았습니다. 이번 요청에는 커밋·푸시·Pages 재배포·HVC 등록을 포함하지 않았습니다.

세부 감사·문장 목록·계획은 로컬 작업 기록 `work/elementary-webapp-ux-audit.md`, `work/elementary-webapp-ux-language-audit.md`, `work/elementary-webapp-ux-plan.md`에 남겼습니다.
