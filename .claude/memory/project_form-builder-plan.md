---
name: project-form-builder-plan
description: 구글폼형 폼 빌더 기획(2026-12-28) — Supabase는 cms.api만 접근(이 저장소는 화면만), 진행 상태, 사용자 선행 작업, 로그인 방식(cms.api 위임) 확정
metadata:
  type: project
---

클라이언트(1~소수 계정)가 이 저장소의 폼 빌더 화면(`/dashboard/forms`)에서 폼을 만들고, 응답자는 로그인 없이 `/f/[slug]`로 제출하며, 관리자는 `../stelion_seokman.cms.api`에서 응답·상태(입금확인)·CSV를 본다. 계획 전문은 `.claude/plans/wobbly-doodling-zephyr.md`(승인됨).

확정 결정:
- 스텔리온 전용 **새 Supabase 프로젝트**를 두 저장소가 공유, 테이블 접두어 `stelion_`.
- 폼 질문은 `stelion_forms.fields jsonb` 배열 한 행으로 저장(질문 테이블 분리 안 함). 응답 `answers`는 제출 시점 라벨 스냅샷 포함.
- 응답 제출은 익명 직접 insert 금지, `security definer` RPC `submit_form_response`(for update 잠금으로 선착순 정원 검사)만 통과.
- 키: Publishable key → cms.api의 `NEXT_PUBLIC_SUPABASE_ANON_KEY`, Secret key → cms.api 서버 전용 `SUPABASE_SERVICE_ROLE_KEY`. 이 저장소에는 Supabase 키를 넣지 않는다.
- **2026-12-28 변경(사용자 결정):** Supabase 접근은 cms.api만 한다. 이 저장소는 화면만 담당하고 빌더 저장·폼 조회·응답 제출을 모두 cms.api API(서버 쪽에서 `X-API-Key`로 호출)로 처리한다. 승인된 계획서의 "이 저장소가 Supabase 직접 호출/로그인" 부분은 이 결정으로 대체된다. 
- **2026-12-28 확정(사용자 결정):** 빌더 권한 = Supabase 계정 로그인(cms.api `/api/v1/auth/*`가 대행, 이 저장소는 httpOnly 쿠키만 보관). 폼 URL = 랜덤 8자 slug 자동 생성 + 빌더에서 수정 가능.

진행 상태(2026-12-28): 로그인·빌더(`/dashboard/forms`)·응답 조회(`/dashboard/responses`)·공개 폼(`/f/[slug]`) 구현 완료, 이 저장소는 커밋·푸시됨(0302000~c0e4ec4). **cms.api auth API(`src/app/api/v1/auth/`, `src/libs/auth/`)는 cms.api 저장소에 아직 미커밋** — 배포 전 커밋 필요. 미확인: 실제 Supabase 연동 E2E(계획서 검증 1~8).
- **2026-12-28 사용자 결정:** cms.api 관리자 화면 "폼 응답"(`(admin)/responses`)과 `libs/forms/owner.ts`(`STELION_OWNER_ID`)는 삭제했다(cms.api에는 미커밋). 응답 조회·상태 변경은 이 저장소 `/dashboard/responses`가 맡는다. cms.api의 응답 REST API(`/api/v1/forms/[id]/responses`)와 쿼리(`listResponses`·`getResponse`·`updateResponse`)는 이 저장소가 쓰므로 **지우지 않는다**. 소유자는 항상 Bearer 로그인 사용자다.

**Why:** 003은 cms.api 001의 권한 구멍(profiles.role 기본값 'admin', 자기 role 변경 가능, authenticated 전체허용 정책)을 같이 고쳐 클라이언트 계정이 생겨도 안전하게 만든다.
**How to apply:** 다음 세션은 사용자가 (1) cms.api `.env.local`에 Supabase 키 (2) SQL 001→002→004→003 실행 (3) Supabase 계정 생성·공개 가입 끄기·role 지정 (4) 이 저장소 `.env.local`/`.env.example`에 `CMS_API_URL`·`CMS_API_KEY`를 끝냈는지 확인하고 E2E부터 진행. cms.api 관리자 화면 로그인은 아직 mock 쿠키라 관리자 화면을 실사용하기 전에 실제 Supabase Auth + `is_admin()`으로 교체해야 한다. 배포 전 cms.api의 auth API 커밋과 `x-forwarded-for` 신뢰 설정(제출 제한용 IP) 확인도 필요하다. 이 저장소의 `.env.example`에는 Supabase 변수를 복구하지 않는다(cms.api API 주소·키만 필요). [[project-origin-copied-from-service-frontend]]
