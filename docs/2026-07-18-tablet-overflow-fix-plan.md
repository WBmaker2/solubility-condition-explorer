# 태블릿 가로 오버플로 수정 계획

## 목표

768×1024 태블릿 뷰포트에서 시작한 임무 화면의 문서 너비가 뷰포트보다 넓어지는 문제를 없앤다. 데스크톱의 두 비커 비교와 기존 휴대전화 레이아웃은 유지한다.

## RED 증거

- 뷰포트: 768×1024
- 측정값: `document.documentElement.scrollWidth = 830`, `window.innerWidth = 768`
- 기존 스크린샷: `.gstack/design-reports/screenshots/768x1024-start.png`
- 원인: 721~1080px 구간에서 `.beaker-pair`가 두 열을 유지하고, 각 비커 카드의 내부 최소 너비가 합쳐져 가로 공간을 넘긴다.

## 최소 변경

1. `max-width: 900px` 미디어 쿼리에서 `.beaker-pair`를 한 열로 바꾼다.
2. 같은 구간에서 `.compare-mark`를 휴대전화와 같은 가로 구분선 형태로 바꾼다.
3. 1440px에서는 기존 두 열 비교를 유지하고, 720px 이하의 기존 규칙을 바꾸지 않는다.

## GREEN 검증

1. 로컬 서버를 실행하고 gstack browse로 768×1024의 `scrollWidth <= innerWidth`를 측정한다.
2. 수정 화면을 `.gstack/design-reports/screenshots/768x1024-fixed.png`에 저장한다.
3. 390×844와 1440×900에서도 같은 오버플로 조건을 확인한다.
4. `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`와 코드 파일 500줄 제한을 확인한다.

## 기록

- v0.3.2 · 2026-07-18 업데이트 내역과 구현 진행 기록을 남긴다.
- RED/GREEN 실제 측정값을 `docs/test-log.md`에 기록한다.
- 배포·푸시는 하지 않고 별도 수정 커밋만 만든다.
