# 코드 컨벤션

현재 코드베이스에서 실제로 지키고 있는 규칙이다. 컴포넌트 위치는
[`component-layers.md`](./component-layers.md), 공용 코드 수정은
[`shared-component-changes.md`](./shared-component-changes.md)를 따른다.

## 1. 명령어·검증

- 패키지 매니저는 **yarn**만 쓴다 (`yarn.lock` 기준). `package-lock.json`은 원본에서 함께 복사된
  잔재라 갱신하지 않는다.
- 검증 순서: `npx tsc --noEmit` → `yarn lint` → `yarn build`. 테스트 스위트는 없다.
- Prettier 설정은 없다. 기존 코드 스타일(작은따옴표, 세미콜론 없음, 2칸 들여쓰기)에 맞춘다.
  문구 몇 줄 고치려고 파일 전체를 재포맷하지 않는다.

## 2. 네이밍·언어

| 대상 | 규칙 | 예 |
|------|------|----|
| 주석 | 한국어, "무엇"이 아니라 "왜" | `// container 바깥에 있어야 position:fixed가 뷰포트 기준으로 동작한다` |
| 식별자 | 영어 | `useShareProfile` |
| 컴포넌트 파일 | PascalCase | `ProfileHero.tsx` |
| shadcn 프리미티브 | 소문자 (CLI 생성 그대로) | `button.tsx` |
| 훅 | `use` 접두사, `src/hooks/` | `useAuth.ts` |
| 타입 파일 | `<domain>.types.ts` | `profile.types.ts` |
| Recoil atom / selector | `xxxAtom` / `xxxSelector` | `authUserAtom`, `isAuthenticatedSelector` |

- 경로 별칭 `@/*` → `./src/*`를 쓴다. 상위 상대경로(`../../`)는 쓰지 않는다.

## 3. TypeScript

- `any`, `as any` 금지. 모르는 값은 `unknown`으로 받고 좁힌다.
- 도메인 타입은 `src/types/<domain>.types.ts`에 두고 재사용한다.
- 타입만 가져올 때는 `import type`.

## 4. 두 영역: 공개 프로필 vs 대시보드

- **공개 영역** (`src/app/page.tsx`, `/`): 로그인과 무관하다. Recoil·auth 의존성을 끌어들이지 않는다.
- **대시보드 영역** (`src/app/(dashboard)/`): Supabase 인증 + Recoil. `RecoilProvider`/`AuthProvider`는
  루트 `layout.tsx`가 아니라 이 route group의 layout에만 둔다 — 공개 페이지에서 불필요한
  `supabase.auth.getSession()` 구독을 막기 위함이다.

## 5. 데이터 흐름 (Phase 1 → Phase 2)

- 공개 페이지는 현재 `src/lib/profile-data.ts`의 하드코딩 픽스처(`SITE_PROFILE`, `BUSINESS_HOURS`,
  `PORTFOLIO_CARDS`, `MINISTRY_CARDS`)를 쓴다. Phase 2에서 Supabase 서버사이드 조회로 교체되면 이 파일은
  삭제될 예정이다.
- 카드 표시 순서 = 배열 순서. 정렬 로직이 없으니 순서를 바꿀 때는 배열 순서를 직접 바꾼다.
- 이 앱은 Supabase를 **직접** 호출한다 (`lib/supabase/server.ts`, `client.ts`). 서버 컴포넌트는
  `server.ts`, 클라이언트는 `client.ts`를 쓴다.
- `lib/supabase/middleware.ts`는 세션 쿠키만 갱신하며 리다이렉트·보안 경계가 아니다. 환경변수가
  없으면 조용히 건너뛴다. `env.ts`도 비어 있으면 더미 값으로 대체한다 — 대시보드에 실제 기능이
  붙으면 production에서 throw하도록 바꿀 TODO가 코드에 있다.
- `lib/axios/`는 외부 API용 스캐폴드다. 인터셉터는 401에서 `/login`으로 보내는데 그 페이지는 아직 없다.

## 6. 스타일

- `layout.tsx`의 import 순서 `globals.css`(Tailwind preflight) → `styles/profile.css`(기존 디자인)를
  유지한다. 같은 element 선택자가 충돌하면 `profile.css`가 이겨야 한다.
- 공개 프로필은 `profile.css` 클래스와 `.gf-profile-page` 스코프 CSS 변수를 쓴다. 대시보드와
  `components/ui/`는 Tailwind + shadcn 토큰을 쓴다. 두 체계를 섞지 않는다.
- 조건부 클래스는 `cn()`(`lib/utils.ts`).
- shadcn/ui는 **base-nova**(`@base-ui/react`) 스타일이다. `asChild`가 없으므로 링크 버튼은
  `<Link className={buttonVariants()}>` 패턴을 쓴다.
- 토스트는 `sonner`, 캐러셀은 `swiper`.

## 7. 컴포넌트

- 서버 컴포넌트가 기본. 훅·이벤트 핸들러·브라우저 API가 필요할 때만 `'use client'`.
- `position: fixed` 요소는 `.container` 바깥에 둔다 (`FloatingActions` 참고).
- UI 버전 실험은 파일 복제가 아니라 컴포넌트 + `mode` prop으로 한다.

## 8. 고정값

- 공유·QR·OG URL은 `src/lib/site-config.ts`의 `SITE_URL` 한 곳에서 관리한다. `window.location`으로
  구하지 않는다 — 로컬 주소가 공유 링크나 QR에 노출되는 걸 막기 위함이다.
- GA 측정 ID는 `layout.tsx`에 하드코딩되어 있다.

## 9. 보안

- 시크릿은 `.env.local`에만 둔다. `.env.example`만 커밋한다.
- `.claude/plans/`, `.claude/memory/`는 내부 정보를 담을 수 있으므로 사용자의 확인 없이 커밋하지 않는다.

## 10. 커밋

- 커밋 요청이 오면 `code-reviewer`가 먼저 APPROVED를 내야 한다.
- `git-commit-pusher` 서브에이전트는 Bash 도구가 없어 실제 커밋을 못 할 수 있다. 멈추거나 명령어만
  돌려주면 메인 세션이 직접 `git add`/`commit`/`push`하고 `git log`로 확인한다.
- 커밋 메시지는 한국어, `feat:` / `fix:` / `chore:` / `docs:` 접두사. 목적이 다른 변경은 나눠 커밋한다.
