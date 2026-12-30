---
name: dashboard-profile-and-theme-2026-12-30
description: 프로필 설정(이름·아바타) 기능과 회색 배경+흰 카드 테마(2026-12-30) — 커밋·푸시 완료, 마이그레이션 005 실행 완료
metadata:
  type: project
---

2026-12-30에 사이드바 계정 메뉴(설정/프로필 설정/로그아웃), `/dashboard/profile`(이름·아바타 편집, 역할·이메일 읽기 전용), 회색 배경 + 흰 카드 테마를 추가했다. 두 저장소 모두 2026-12-30에 커밋·푸시했다(cms.api `969e5cc`, 프론트 `ffe7305`·`32eb4a8`).

- cms.api `supabase/migrations/005_profile_avatars.sql`(Storage `avatars` 버킷)은 사용자가 Supabase SQL Editor에서 실행했다(2026-12-30). 배포 전 실제 업로드 동작은 아직 브라우저로 검증하지 않았다. 이름 저장은 마이그레이션 없이 새 API만 있으면 된다. cms.api dev 서버는 새 라우트(`/api/v1/profile*`)를 띄운 상태여야 한다.
- 역할은 읽기 전용이다(스스로 바꾸면 권한 상승).
- 계정 메뉴의 `API 문서` 항목은 URL이 없어 뺐다. 모바일 헤더에는 계정 메뉴가 없다(설정 페이지는 데스크톱 계정 메뉴로만 접근).
- 테마 토큰: 페이지 바탕 `bg-background`(회색), 카드·표·입력은 `bg-card`(흰색). 카드 용도로 `bg-background`를 쓰면 배경과 같은 색이 돼 사라진다. `Input`·`Textarea`·`Select`·`Button outline`은 정의 파일에서 `bg-card`로 처리했다. 다크 테마는 건드리지 않았다.

**Why:** 사용자가 참고 스크린샷을 주며 단계적으로 요청했고, 아직 커밋·마이그레이션이 남아 있다.
**How to apply:** 후속 Minor(모바일 헤더 프로필 진입점, 업로드 상한 상수 통일, 역할 라벨 중복, 매직 바이트 검증, CLAUDE.md 반영)가 남아 있다. 새 카드형 UI에는 `bg-card`를 쓴다. 브라우저로는 아직 검증하지 않았다. 관련: [[tailwind-v3-shadcn-v4-trap]], [[no-build-while-dev]].
