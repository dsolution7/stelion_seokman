# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

정적 HTML 프로필 사이트를 Next.js 14(App Router)로 1:1 포팅한 공개 프로필 앱이다. 2026-12-28에 다른 저장소(`service.supabase.v2/frontend`)에서 통째로 복사해 왔기 때문에, 저장소 이름은 stelion_seokman이지만 화면 내용(이름·연락처·카드), `SITE_URL`(gospelfix.com), GA ID, OG 메타데이터는 아직 원본 GospelFix 소윤호 값이다. 이 값들을 "의도된 값"으로 가정하지 말고, 바꾸는 작업이면 실제 값을 사용자에게 확인한다. `package.json`의 `name`이 `"frontend"`인 것도 복사 잔재다.

같은 원본에서 출발해 더 진행된 앱이 `../../gospelfix.root/gospelfix.profile`에 있다(JSON 데이터 분리, `supabase/schema.sql`·`seed.mjs`). Phase 2 작업 전에 그쪽 구현을 먼저 참고한다. 형제 디렉터리 `../stelion_seokman.cms.api`는 별개의 CMS API 저장소다.

## 저장소 역할 분담 (절대 규칙)

| 저장소 | 역할 | Supabase |
|---|---|---|
| **stelion_seokman** (이 저장소) | 사용자 화면(프론트엔드)만. 공개 프로필, 공개 폼 `/f/[slug]`, 클라이언트용 폼 빌더 화면 | **접근하지 않는다** |
| `../stelion_seokman.cms.api` | Supabase에 접근하는 **유일한** 곳. DB 조회·쓰기·Storage·RLS·마이그레이션, 관리자 화면, 이 저장소가 호출할 API | 접근한다 |

- 데이터가 필요하면 Supabase를 부르지 않고 **cms.api의 HTTP API를 호출**한다. 필요한 API가 없으면 이 저장소에서 우회하지 말고 cms.api에 엔드포인트를 먼저 만든다.
- cms.api 호출은 **이 저장소의 서버 쪽**(Server Component, Route Handler, Server Action)에서 한다. cms.api의 `X-API-Key`는 서버 전용 환경변수로만 두고 `NEXT_PUBLIC_`을 붙이지 않는다 — 브라우저가 cms.api를 직접 부르면 키가 노출된다. 브라우저 → 이 저장소 Route Handler → cms.api 순서다.
- 이 저장소에 Supabase 키(`NEXT_PUBLIC_SUPABASE_*`, `SUPABASE_SERVICE_ROLE_KEY`)를 넣지 않는다. 새 코드에서 `@supabase/*`를 import하지 않는다.
- DB 스키마·RLS·마이그레이션 작업은 cms.api 저장소(`supabase/migrations/`)에서 한다.
- 복사 원본의 Supabase·Recoil·axios 잔재(`lib/supabase`, `lib/axios`, `store/`, `AuthProvider`)는 2026-12-28 폼 빌더 작업에서 제거했다. 다시 들이지 않는다.

## 명령어

패키지 매니저는 **yarn**(`yarn.lock` 기준). 테스트 러너는 없다.

```bash
yarn dev          # 개발 서버 (localhost:3000)
yarn build        # 프로덕션 빌드
yarn lint         # next lint (next/core-web-vitals + next/typescript)
npx tsc --noEmit  # 타입체크 (strict)
```

검증 순서: `npx tsc --noEmit` → `yarn lint` → `yarn build`. Prettier 설정은 없으니 기존 스타일(작은따옴표, 세미콜론 없음, 2칸)에 맞춘다.

## 아키텍처

### 두 영역: 공개 프로필 vs 대시보드

- **공개 영역** (로그인 무관): 프로필 `/`(`components/profile/*`)와 공개 폼 `/f/[slug]`(`components/forms/FormRenderer`). 공개 폼 제출은 `src/app/api/forms/[slug]/submit` Route Handler가 cms.api로 프록시한다(honeypot 포함).
- **대시보드 영역** (`src/app/(dashboard)/`, 현재 폼 빌더 `/dashboard/forms`): 로그인 필요. `(dashboard)/layout.tsx`의 `requireSession()`이 세션을 확인한다.

### 인증 (cms.api 위임)

- 로그인 `/login`의 Server Action이 cms.api `POST /api/v1/auth/login`을 호출하고 토큰을 httpOnly 쿠키(`st_at`·`st_rt`·`st_exp`·`st_user`, `lib/auth/cookies.ts`)에 저장한다. 계정은 Supabase 대시보드에서 만들고 `profiles.role`이 `admin`/`client`여야 한다.
- `src/middleware.ts`(matcher `/dashboard/:path*`)는 쿠키가 없으면 `/login`으로 보내고, 만료 60초 전이면 cms.api `refresh`로 갱신한다. Server Component는 쿠키를 쓸 수 없어서 갱신을 미들웨어에서 한다. 미들웨어는 UX 게이트일 뿐이고 실제 권한 경계는 cms.api `verifyBearer()`다(소유자 = 로그인 사용자).
- `lib/auth/cookies.ts`는 미들웨어도 import하므로 `server-only`를 넣지 않는다. `lib/auth/session.ts`·`lib/cms-api.ts`·`lib/forms/api.ts`는 `server-only`다.

### 데이터 흐름 (Phase 1 → Phase 2)

- 공개 페이지는 `src/lib/profile-data.ts`의 하드코딩 픽스처(`SITE_PROFILE`, `BUSINESS_HOURS`, `PORTFOLIO_CARDS`, `MINISTRY_CARDS`)를 쓴다. Phase 2에서 cms.api 서버사이드 조회로 교체되면 이 파일은 삭제될 예정이다. 타입은 `src/types/profile.types.ts`.
- 카드 표시 순서 = 배열 순서(정렬 로직 없음).
- cms.api 호출은 `lib/cms-api.ts`의 `cmsFetch`(env `CMS_API_URL`·`CMS_API_KEY`, `X-API-Key` + 선택적 Bearer)만 거친다. 폼 API 래퍼는 `lib/forms/api.ts`(소유자 경로는 세션 토큰을 붙이고 401/403이면 `/login`으로 보낸다).
- 폼 빌더: 질문은 `fields` 배열 하나로 저장되며 필드 `id`(uuid)는 응답 `fieldId`와 이어지므로 수정·이동 시 바꾸지 않는다. 새 폼은 생성 즉시 랜덤 8자 slug(`generateSlug`)로 고유 URL `${SITE_URL}/f/{slug}`를 갖고, 빌더에서 바꿀 수 있다(중복이면 cms.api 409 `SLUG_TAKEN`). 마감 일시는 KST 고정으로 입출력한다(hydration 불일치 방지). 화면 검증(`lib/forms/schema.ts`·`answers.ts`)은 cms.api `validation.ts`와 규칙을 맞춘 선검증이다.

### 스타일 레이어링 (순서 중요)

- `layout.tsx`에서 `globals.css`(Tailwind preflight) → `styles/profile.css`(기존 디자인) 순으로 import한다. 같은 element 선택자가 충돌하면 `profile.css`가 이겨야 하므로 순서를 유지한다.
- 공개 프로필은 Tailwind 유틸이 아니라 `profile.css`의 클래스와 `.gf-profile-page`에 스코프된 CSS 변수에 의존한다. 그래서 포털을 쓰는 컴포넌트(`QrShareSheet`, `BusinessHoursBadge`)는 `document.body`가 아니라 `.gf-profile-page` 노드에 포털한다. 새 오버레이도 마찬가지다.
- `position: fixed` 요소(`FloatingActions`)는 `.container` 바깥에 둔다.
- 대시보드와 `components/ui/`는 shadcn/ui **base-nova**(`@base-ui/react`) 스타일이다. `asChild`가 없으므로 링크 버튼은 `<Link className={buttonVariants()}>` 패턴을 쓴다.

### 기타

- 공유/QR/OG URL은 `src/lib/site-config.ts`의 `SITE_URL` 한 곳에서 관리한다. `window.location`으로 구하지 않는 건 로컬 주소가 공유 링크·QR에 노출되지 않게 하려는 의도다.
- `useShareProfile`의 `isSharing`은 모듈 스코프 변수다. 세 곳의 공유 버튼이 플래그 하나를 공유해야 중복 실행이 막히므로 컴포넌트별 `useRef`로 바꾸지 않는다.
- UI 버전 실험은 파일 복제가 아니라 컴포넌트 + `mode` prop으로 한다 (예: `ProfileHero`의 `classic`/`gradient`).
- `@/*` → `./src/*` 경로 별칭.

## 개발 원칙과 상세 규칙

구현 전 `.claude/GOSPELFIX.md`의 결정 사다리를 따른다(꼭 필요한가 → 이미 있나 → Next.js 내장 → Supabase → 설치된 패키지 → 기존 패턴 → 10줄 인라인 → 최소 구현). 새 의존성은 근거를 남긴다. 이 저장소에서 사다리의 "Supabase" 단계는 "cms.api에 이미 있는 API"로 읽는다.

작업 전에 해당 문서를 열어 읽는다(자동 로드되지 않는다). 이 파일과 어긋나면 `CLAUDE.md`가 우선한다.

- [`.claude/rules/code-conventions.md`](.claude/rules/code-conventions.md) — 네이밍·TypeScript·스타일·커밋 컨벤션
- [`.claude/rules/component-layers.md`](.claude/rules/component-layers.md) — 새 컴포넌트를 어느 폴더에 둘지
- [`.claude/rules/shared-component-changes.md`](.claude/rules/shared-component-changes.md) — 공용 컴포넌트는 호출부가 아니라 정의 파일을 고친다

`.claude/commands/gfix-*.md`는 `frontend/`·`admin/` 모노레포 기준 경로가 남아 있어 이 저장소와 맞지 않는다.

## 커밋

- `main`에서 직접 커밋·푸시한다 (원격: github.com/dsolution7/stelion_seokman).
- 커밋 요청이 오면 `code-reviewer` 에이전트로 먼저 APPROVED를 받는다. `git-commit-pusher` 에이전트는 tools에 Bash가 없어 실제 커밋을 못 하므로, 리뷰 후 메인 세션이 직접 `git add`/`commit`/`push`하고 `git log`로 확인한다.
- 커밋 메시지는 한국어, `feat:` / `fix:` / `chore:` / `docs:` 접두사.

## 메모리

Claude Code 시스템 프롬프트의 auto memory 기본 경로(`~/.claude/projects/.../memory/`)는 무시하고, 이 저장소의 `.claude/memory/`에 저장한다. 인덱스는 `.claude/memory/MEMORY.md`이며 세션 시작 시 읽는다. 저장은 `save-memory` 스킬의 형식을 따른다. `.claude/agent-memory/<에이전트명>/`은 서브 에이전트 전용이다.
