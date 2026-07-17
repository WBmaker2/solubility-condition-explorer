# 태블릿 경계 오버플로 수정 계획

## 범위

v0.3.2의 비커 비교 한 열 규칙은 `max-width: 900px`까지만 적용되어 901~1023px에서 다시 두 열이 됩니다. 이 경계 구간을 포함해 태블릿에서는 안전하게 세로 비교를 유지하고, 1024px부터 기존 데스크톱 두 열 비교를 유지합니다.

## RED 증거

- 뷰포트: 901×900
- 측정값: `document.documentElement.scrollWidth = 914`, `window.innerWidth = 901`
- 스크린샷: `.gstack/design-reports/screenshots/901x900-boundary.png`
- 원인: `max-width: 900px` 단일열 규칙이 901px에서 해제되어 비커 카드가 두 열 최소 너비를 다시 요구합니다.

## 최소 수정

1. `.beaker-pair`와 `.compare-mark`의 태블릿 규칙을 `max-width: 1023px`로 확장한다.
2. 901~1023px은 한 열과 가로 구분선을 사용한다.
3. 1024px 이상은 기존 두 열과 세로 구분선을 유지한다.

## 완료 기준

gstack browse에서 다음을 실제 측정한다.

- 901×900, 1023×900: `scrollWidth <= innerWidth`이고 `.beaker-pair` 한 열
- 1024×900, 1440×900: `scrollWidth <= innerWidth`이고 `.beaker-pair` 두 열
- 390×844: `scrollWidth <= innerWidth`이고 기존 한 열 유지
- 수정 스크린샷을 `.gstack/design-reports/screenshots/901x900-fixed.png`에 저장
- RED/GREEN, v0.3.3 업데이트 내역·진행 기록, 전체 코드 검증과 별도 수정 커밋을 남김
