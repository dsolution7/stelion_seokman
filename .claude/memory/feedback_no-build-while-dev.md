---
name: no-build-while-dev
description: 사용자의 `next dev`가 떠 있으면 `yarn build`를 돌리지 않는다 — `.next`가 깨져 화면 스타일이 사라진다
metadata:
  type: feedback
---

dev 서버가 실행 중일 때 `yarn build`를 하면 `.next`가 오염돼 `/f/[slug]` 등이 CSS 없이 뜬 적이 있다(2026-12-30). 검증은 `npx tsc --noEmit` → `yarn lint`까지만 하고, build는 하지 않았다고 보고에 명시한다. 복구는 dev 종료 후 `rm -rf .next`.

**Why:** 사용자가 "UI 디자인이 없다"고 신고했고 원인이 이것이었다.
**How to apply:** build가 필요하면 사용자에게 dev 종료 여부를 먼저 확인한다. 브라우저로 확인하지 않은 UI 동작은 검증됐다고 말하지 않는다.
