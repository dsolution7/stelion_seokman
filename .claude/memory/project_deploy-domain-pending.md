---
name: deploy-domain-pending
description: Vercel 배포 후 실서버 주소를 알려 주면 SITE_URL·공유 링크·메타데이터의 gospelfix.com을 그 주소로 교체해야 한다(미완료)
metadata:
  type: project
---

2026-12-30 사용자가 "나중에 Vercel에 배포하면 그때 실서버 주소로 변경해 달라"고 했다. 아직 배포 전이라 도메인을 모른다.

현재 상태: 폼 공유 팝업의 복사 링크·QR은 `formShareUrl`(`lib/forms/url.ts`)이 `window.location.origin`으로 만든다(개발 중엔 localhost). 목록·빌더는 `/f/slug` 경로만 보여 준다. gospelfix.com은 아래에 아직 남아 있다.

- `src/lib/site-config.ts`의 `SITE_URL`
- `src/app/layout.tsx`의 `metadataBase`·canonical·OG(`OG_IMAGE_URL`=`SITE_URL/images/gospelfix.jpg`)
- `src/app/f/[slug]/page.tsx`의 canonical·OG url

**Why:** 실제 도메인이 없어서 임시로 현재 접속 주소를 쓰는 중이다. 공유 링크 도메인은 배포 환경에 따라 달라지면 안 된다.
**How to apply:** 사용자가 배포 주소를 알려 주면 `SITE_URL`을 그 값으로 바꾸고(가능하면 `NEXT_PUBLIC_SITE_URL` env + fallback), `formShareUrl`이 `SITE_URL`을 쓰도록 되돌린 뒤 위 메타데이터를 확인한다. 사용자가 먼저 말하기 전에 도메인을 추측하지 않는다. 브랜드 값 맥락은 [[origin-copied-from-service-frontend]].
