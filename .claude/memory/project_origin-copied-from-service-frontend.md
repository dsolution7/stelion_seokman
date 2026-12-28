---
name: origin-copied-from-service-frontend
description: 이 저장소의 앱 코드는 2026-12-28 service.supabase.v2/frontend에서 통째로 복사해 온 것 — 내용(이름·연락처·카드)은 아직 GospelFix 소윤호 프로필 그대로
metadata:
  type: project
---

2026-12-28에 `/Users/mac/Documents/work/GOSPELFIX/service/service.supabase.v2/frontend`의 내용을 이 저장소 루트로 전부 복사했다. 기존 `README.md`·`.gitignore`는 덮어쓰지 않고 유지했다. `.claude/`의 agents·rules·settings는 같은 계열인 `gospelfix.root/gospelfix.profile` 저장소를 참고해 이 저장소 경로에 맞게 채웠다.

복사 직후 상태:
- `src/lib/profile-data.ts`, `app/layout.tsx` 메타데이터, `lib/site-config.ts`의 `SITE_URL`(gospelfix.com), GA ID가 모두 원본(GospelFix 소윤호) 값이다.
- `package.json`의 `name`은 `"frontend"`, `yarn.lock`과 `package-lock.json`이 둘 다 있다.

**Why:** 저장소 이름(stelion_seokman)과 화면 내용이 다른 이유를 다음 세션이 혼동하지 않게 하기 위함.

**How to apply:** 프로필 내용·도메인·메타데이터를 고치는 작업이 오면, 이것들이 "의도된 값"이 아니라 복사 잔재일 수 있으니 실제 값을 사용자에게 확인한다. 같은 계열 저장소로 [[gospelfix-profile-sibling]]를 참고할 수 있다.
