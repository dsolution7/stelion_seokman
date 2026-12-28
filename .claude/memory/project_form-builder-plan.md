---
name: project-form-builder-plan
description: 구글폼형 폼 빌더 기획(2026-12-28) — Supabase는 cms.api만 접근(이 저장소는 화면만), 진행 상태, 사용자 선행 작업, 미정 로그인 방식, cms.api mock 인증 위험
metadata:
  type: project
---

클라이언트(1~소수 계정)가 이 저장소의 폼 빌더 화면(`/dashboard/forms`)에서 폼을 만들고, 응답자는 로그인 없이 `/f/[slug]`로 제출하며, 관리자는 `../stelion_seokman.cms.api`에서 응답·상태(입금확인)·CSV를 본다. 계획 전문은 `~/.claude/plans/wobbly-doodling-zephyr.md`(승인됨).

확정 결정:
- 스텔리온 전용 **새 Supabase 프로젝트**를 두 저장소가 공유, 테이블 접두어 `stelion_`.
- 폼 질문은 `stelion_forms.fields jsonb` 배열 한 행으로 저장(질문 테이블 분리 안 함). 응답 `answers`는 제출 시점 라벨 스냅샷 포함.
- 응답 제출은 익명 직접 insert 금지, `security definer` RPC `submit_form_response`(for update 잠금으로 선착순 정원 검사)만 통과.
- 키: Publishable key → cms.api의 `NEXT_PUBLIC_SUPABASE_ANON_KEY`, Secret key → cms.api 서버 전용 `SUPABASE_SERVICE_ROLE_KEY`. 이 저장소에는 Supabase 키를 넣지 않는다.
- **2026-12-28 변경(사용자 결정):** Supabase 접근은 cms.api만 한다. 이 저장소는 화면만 담당하고 빌더 저장·폼 조회·응답 제출을 모두 cms.api API(서버 쪽에서 `X-API-Key`로 호출)로 처리한다. 승인된 계획서의 "이 저장소가 Supabase 직접 호출/로그인" 부분은 이 결정으로 대체된다. 클라이언트(폼 작성자) 로그인을 어떻게 cms.api에 맡길지는 미정.

진행 상태(2026-12-28): `../stelion_seokman.cms.api/supabase/migrations/003_stelion_forms.sql` 작성·커밋만 완료(cms.api `eaf0545`, DB 미실행). 두 저장소 CLAUDE.md에 역할 분담 섹션 추가. 로그인·빌더·공개 폼·cms.api 화면은 미착수.

**Why:** 003은 cms.api 001의 권한 구멍(profiles.role 기본값 'admin', 자기 role 변경 가능, authenticated 전체허용 정책)을 같이 고쳐 클라이언트 계정이 생겨도 안전하게 만든다.
**How to apply:** 다음 세션은 사용자가 (1) cms.api `.env.local`에 Supabase 키 입력 (2) SQL 001→002→003 실행을 끝냈는지 먼저 확인하고 2단계부터 시작하되, 먼저 사용자와 클라이언트 로그인 방식을 정한다(cms.api가 로그인·세션 담당 vs 다른 방식). 그 뒤 cms.api에 `/api/v1/forms/...` 쓰기 API를 만들고 이 저장소는 화면에서 그 API를 호출. cms.api 로그인은 아직 mock 쿠키라 실제 응답(전화번호 등)을 받기 전에 실제 Supabase Auth + `is_admin()`으로 교체해야 한다. 이 저장소의 `.env.example`에는 Supabase 변수를 복구하지 않는다(cms.api API 주소·키만 필요). [[project-origin-copied-from-service-frontend]]
