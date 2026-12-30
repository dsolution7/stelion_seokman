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
| 주석 | 한국어, "무엇"이 아니라 "왜" | `// 미들웨어가 갱신한 쿠키를 서버 컴포넌트가 읽도록 요청 쿠키도 바꾼다` |
| 식별자 | 영어 | `loginAction` |
| 컴포넌트 파일 | PascalCase | `FormBuilder.tsx` |
| shadcn 프리미티브 | 소문자 (CLI 생성 그대로) | `button.tsx` |
| 훅 | `use` 접두사, `src/hooks/` | `useAuth.ts` |
| 타입 파일 | `<domain>.types.ts` | `form.types.ts` |
| Recoil atom / selector | `xxxAtom` / `xxxSelector` | `authUserAtom`, `isAuthenticatedSelector` |

- 경로 별칭 `@/*` → `./src/*`를 쓴다. 상위 상대경로(`../../`)는 쓰지 않는다.

## 3. TypeScript

- `any`, `as any` 금지. 모르는 값은 `unknown`으로 받고 좁힌다.
- 도메인 타입은 `src/types/<domain>.types.ts`에 두고 재사용한다.
- 타입만 가져올 때는 `import type`.

## 4. 두 영역: 공개 vs 대시보드

- **공개 영역** (`/` 로그인, `/f/[slug]`): 세션이 없어도 열린다. 폼 제출 등에 auth 의존성을 끌어들이지 않는다.
- **대시보드 영역** (`src/app/(dashboard)/`): cms.api 로그인 세션(httpOnly 쿠키)이 필요하다.
  세션 확인은 이 route group의 layout(`requireSession()`)과 `/dashboard` 전용 미들웨어에서만 한다.

## 5. 데이터 흐름

- 이 앱은 Supabase에 **접근하지 않는다.** 데이터는 `../stelion_seokman.cms.api`의 HTTP API를
  이 앱의 서버 쪽에서 호출해 가져온다 (CLAUDE.md "저장소 역할 분담").
- cms.api 호출은 서버 전용 `lib/cms-api.ts`(`cmsFetch`)를 거친다. 브라우저에서 필요하면 Route Handler나
  Server Action을 거친다. `CMS_API_KEY`·토큰을 클라이언트 컴포넌트로 넘기지 않는다.

## 6. 스타일

- `layout.tsx`는 `globals.css`(Tailwind)만 import한다. 프로필용 `profile.css`는 삭제됐다.
- 조건부 클래스는 `cn()`(`lib/utils.ts`).
- shadcn/ui는 **base-nova**(`@base-ui/react`) 스타일이다. `asChild`가 없으므로 링크 버튼은
  `<Link className={buttonVariants()}>` 패턴을 쓴다.
- 토스트는 `sonner`.

## 7. 컴포넌트

- 서버 컴포넌트가 기본. 훅·이벤트 핸들러·브라우저 API가 필요할 때만 `'use client'`.
- UI 버전 실험은 파일 복제가 아니라 컴포넌트 + `mode` prop으로 한다.

## 8. 고정값

- 폼 공유 링크·QR은 `lib/forms/url.ts`의 `formShareUrl`(접속한 `window.location.origin` 기준)로 만든다.
  로컬에서 만든 링크에는 로컬 주소가 담기므로 실서버에서 공유한다. `src/lib/site-config.ts`의 `SITE_URL`은
  OG·canonical 메타데이터 전용이다.
- GA 측정 ID는 `layout.tsx`에 하드코딩되어 있다.

## 9. 보안

- 시크릿은 `.env.local`에만 둔다. `.env.example`만 커밋한다.
- `.claude/plans/`, `.claude/memory/`는 내부 정보를 담을 수 있으므로 사용자의 확인 없이 커밋하지 않는다.

## 10. 커밋

- 커밋 요청이 오면 `code-reviewer`가 먼저 APPROVED를 내야 한다.
- `git-commit-pusher` 서브에이전트는 Bash 도구가 없어 실제 커밋을 못 할 수 있다. 멈추거나 명령어만
  돌려주면 메인 세션이 직접 `git add`/`commit`/`push`하고 `git log`로 확인한다.
- 커밋 메시지는 한국어, `feat:` / `fix:` / `chore:` / `docs:` 접두사. 목적이 다른 변경은 나눠 커밋한다.
