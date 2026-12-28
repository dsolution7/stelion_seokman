---
name: project-form-builder-plan
description: 구글폼형 폼 빌더 기획(2026-12-28 승인) — 설계 결정, 진행 상태, 실행 전 사용자 선행 작업, cms.api mock 인증 위험
metadata:
  type: project
---

클라이언트(1~소수 계정)가 이 저장소 `/dashboard/forms`에서 폼을 만들고, 응답자는 로그인 없이 `/f/[slug]`로 제출하며, 관리자는 `../stelion_seokman.cms.api`에서 응답·상태(입금확인)·CSV를 본다. 계획 전문은 `~/.claude/plans/wobbly-doodling-zephyr.md`(승인됨).

확정 결정:
- 스텔리온 전용 **새 Supabase 프로젝트**를 두 저장소가 공유, 테이블 접두어 `stelion_`.
- 폼 질문은 `stelion_forms.fields jsonb` 배열 한 행으로 저장(질문 테이블 분리 안 함). 응답 `answers`는 제출 시점 라벨 스냅샷 포함.
- 응답 제출은 익명 직접 insert 금지, `security definer` RPC `submit_form_response`(for update 잠금으로 선착순 정원 검사)만 통과.
- 키: Publishable key → 두 저장소의 `NEXT_PUBLIC_SUPABASE_ANON_KEY`, Secret key → cms.api 서버 전용 `SUPABASE_SERVICE_ROLE_KEY`만(이 저장소 금지).

진행 상태(2026-12-28): `../stelion_seokman.cms.api/supabase/migrations/003_stelion_forms.sql` 작성만 완료(cms.api 쪽, 미커밋, 미실행). 로그인·빌더·공개 폼·cms.api 화면은 미착수.

**Why:** 003은 cms.api 001의 권한 구멍(profiles.role 기본값 'admin', 자기 role 변경 가능, authenticated 전체허용 정책)을 같이 고쳐 클라이언트 계정이 생겨도 안전하게 만든다.
**How to apply:** 다음 세션은 사용자가 (1) `.env.local`/cms.api `.env`에 키 입력 (2) SQL 001→002→003 실행을 끝냈는지 먼저 확인하고 2단계(`/login` + `/dashboard/forms` 빌더)부터 시작. cms.api 로그인은 아직 mock 쿠키라 실제 응답(전화번호 등)을 받기 전에 실제 Supabase Auth + `is_admin()`으로 교체해야 한다. 이 저장소의 `.env.example`에는 Supabase 변수 복구 필요. [[project-origin-copied-from-service-frontend]]
