---
name: gospelfix-profile-sibling
description: 같은 구조의 공개 프로필 앱이 gospelfix.root/gospelfix.profile에 있고, 그쪽이 더 진행된 버전(JSON 데이터 분리, supabase/ 스키마 등)
metadata:
  type: reference
---

`/Users/mac/Documents/work/GOSPELFIX/gospelfix.root/gospelfix.profile`은 이 저장소와 같은 원본(정적 프로필 사이트의 Next.js 포팅)에서 출발한 앱이다. 그쪽에는 이미 `src/data/*.json` 데이터 분리, `supabase/schema.sql`·`seed.mjs`, `/profile` 라우트 분리, `SITE_URL_LABEL` 등이 들어가 있다. 형제 저장소 `stelion_seokman.cms.api`는 이 앱과 별개의 CMS API 저장소다.

**How to apply:** Phase 2(Supabase 연동)나 데이터 분리 같은 작업을 할 때, 새로 설계하기 전에 gospelfix.profile의 구현을 먼저 확인한다. 단, 그쪽 `.claude/rules/code-conventions.md`는 cms.api BFF 기준이라 일부가 틀리다고 그 저장소 CLAUDE.md에 적혀 있다. [[origin-copied-from-service-frontend]]
