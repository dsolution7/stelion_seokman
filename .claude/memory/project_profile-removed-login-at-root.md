---
name: profile-removed-login-at-root
description: 2026-12-30 공개 프로필 화면을 전부 삭제하고 로그인을 `/`로 이동 — `/login` 라우트는 없다
metadata:
  type: project
---

`/`는 이제 로그인 화면이다(`src/app/page.tsx`, Server Action은 `src/app/actions.ts`). 기존 GospelFix 프로필 화면(`components/profile/*`, `profile.css`, `profile-data.ts`, `profile.types.ts`, `useShareProfile`)과 그 전용 이미지·영상(`propil*`, `cards/`, `portfolio/`, `public/video`)은 삭제했다. `/login`과 `(auth)` 라우트 그룹도 없다. 로그아웃·세션 만료·미들웨어 리다이렉트는 모두 `/`로 보낸다(`?next=` 유지).

**Why:** 이 앱은 STELIONASSET 폼 빌더이고 GospelFix 프로필은 복사본의 잔재였다([[origin-copied-from-service-frontend]]).
**How to apply:** 로그인 경로를 가리키는 새 코드는 `/`를 쓴다. 남은 GospelFix 값: `layout.tsx`의 메타데이터·OG(`public/images/gospelfix.jpg`)·GA, `SITE_URL`. `public/fonts/Pretendard*`와 `swiper` 의존성은 이제 안 쓰이지만 남겨 뒀다.
