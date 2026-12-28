# 폼 빌더 화면 + Supabase 계정 로그인 + 폼별 고유 URL

> 2026-12-28 계획 시점 기록이다. 실제 구현과 다를 수 있으니(예: `DashboardHeader` → `DashboardSidebar`, `/dashboard/responses` 추가) 현재 구조는 CLAUDE.md와 코드를 기준으로 본다.

## Context

권한 있는 사람(관리자·클라이언트 계정)이 구글폼처럼 입력 필드를 자유롭게 구성한 폼을 몇 개든 만들고,
폼마다 고유한 공개 URL(`/f/[slug]`)로 응답을 받게 한다.

- cms.api에는 폼 CRUD·공개 조회·제출 API와 DB(003)가 이미 있다. 이번 작업에서 새로 만들 것은 아래 세 가지다.
  - 로그인
  - 빌더 화면
  - 공개 폼 화면
- 사용자 결정 (2026-12-28):
  - 빌더 권한은 **Supabase 계정 로그인**으로 판단한다.
  - URL 주소는 **자동 랜덤 생성 후 수정 가능**하게 한다.
- 역할 분담 절대 규칙 때문에 Supabase Auth 호출은 cms.api만 한다. stelion_seokman은 화면과 쿠키 보관만 담당한다.
- 지금 cms.api 폼 API는 env `STELION_OWNER_ID`(고정 소유자)와 `X-API-Key` 하나로 열린다. 이를 "로그인한 사용자 = 소유자" 구조로 바꾼다.

```
브라우저 ──(httpOnly 쿠키)──▶ stelion_seokman 서버
                                  │  X-API-Key + Authorization: Bearer <access_token>
                                  ▼
                              cms.api ──▶ Supabase Auth / DB (service_role)
```

## Part A — cms.api (먼저 구현)

### A1. 인증 API

새 파일 `src/app/api/v1/auth/{login,refresh,logout}/route.ts`를 만든다. 셋 다 `X-API-Key`를 요구한다.

- **`POST login {email,password}`**
  - anon 키 클라이언트(쿠키 없는 `createClient(url, anonKey, {auth:{persistSession:false}})`)로 `signInWithPassword`를 호출한다.
  - 이어서 `profiles.role`이 `admin` 또는 `client`인지 확인하고, 아니면 403 `FORBIDDEN_ROLE`을 돌려준다.
  - 응답은 `{ data: { access_token, refresh_token, expires_at, user: { id, email, role } } }`.
  - 실패하면 401 `INVALID_CREDENTIALS`. 계정이 있는지 알려 주지 않도록 메시지는 하나로 통일한다.
- **`POST refresh {refresh_token}`**: `refreshSession`을 호출하고 login과 같은 형태로 돌려준다.
- **`POST logout`**: Bearer 토큰을 받아 `admin.auth.admin.signOut(token)`를 호출한다. 실패해도 204로 응답한다.
- 공통 헬퍼는 새 파일 `src/libs/auth/session.ts`에 둔다.
  - `verifyBearer(request)`: `createAdminClient().auth.getUser(token)`로 검증한 뒤 profiles role을 확인하고 `{ userId, role }`을 돌려준다.

### A2. 폼 API 소유자를 로그인 사용자로 교체

- `src/libs/forms/route.ts`의 `handle`을 고친다.
  - 소유자는 `getOwnerId()` 대신 `await verifyBearer(request)`의 `userId`로 정한다.
  - 토큰이 없거나 무효면 401 `UNAUTHENTICATED`.
  - `needsOwner:false`인 공개 경로(slug 조회·제출)는 지금처럼 Bearer 없이 둔다.
- `src/libs/forms/owner.ts`의 `getOwnerId`는 지금 `(admin)/responses/page.tsx`만 쓴다.
  - 이번에는 그대로 두고, cms.api 관리자 화면이 실제 Supabase 로그인으로 바뀔 때 정리한다.
  - CLAUDE.md에 "API는 Bearer 소유자, 관리자 화면만 env 소유자"라고 적는다.
- slug 충돌은 이미 409 `SLUG_TAKEN`으로 처리된다(`forms.admin.ts:58,75`). 재사용한다.
- OpenAPI 스키마 `src/libs/openapi/schemas/form.schema.ts`에 auth 경로와 bearer를 추가한다.

### A3. 계정 운영 (사용자 수동 작업)

- Supabase 대시보드에서 Authentication → Add user로 계정을 만든다.
  - 003 적용 후 `handle_new_user`가 만드는 profile의 기본 role은 `client`다.
- 공개 가입은 끈다(Auth → Sign-ups 비활성). 끄지 않으면 누구나 가입해 `client`로 빌더에 들어올 수 있다.

## Part B — stelion_seokman

### B1. 서버 전용 cms.api 클라이언트

새 파일 `src/lib/cms-api.ts`에 `import 'server-only'`를 넣고 `fetch`로 구현한다.

- env는 `CMS_API_URL`과 `CMS_API_KEY`. `NEXT_PUBLIC_`을 붙이지 않는다.
- `cmsFetch<T>(path, { method, body, token })`
  - `X-API-Key`를 붙이고, `token`이 있으면 Bearer도 붙인다. `cache:'no-store'`.
  - `{error, code}` 응답은 `CmsApiError(status, code, message)`로 바꿔 던진다.
- 기존 `lib/axios/`는 브라우저용(`NEXT_PUBLIC_API_URL`) 스캐폴드라 쓰지 않는다. 이번에 삭제한다.

### B2. 세션(쿠키) + 미들웨어

- 새 파일 `src/lib/auth/session.ts`
  - 쿠키는 `st_at`(access), `st_rt`(refresh), `st_exp`. 모두 httpOnly, `secure`(production), `sameSite:'lax'`, `path:'/'`.
  - `getSession()`은 Server Component·Action에서 토큰과 user를 읽는다.
  - `setSession(data)`와 `clearSession()`을 둔다.
- `src/middleware.ts`를 교체한다. Supabase `updateSession`을 제거한다.
  - matcher는 `/dashboard/:path*`로 좁혀서 공개 `/`와 `/f/*`에는 영향이 없게 한다.
  - 쿠키가 없으면 `/login?next=...`로 보낸다.
  - `st_exp`가 60초 안에 끝나면 cms.api `refresh`를 호출해 쿠키를 갱신한다. 실패하면 쿠키를 지우고 `/login`으로 보낸다.
  - 미들웨어 검사는 UX용 게이트일 뿐이다. 실제 권한 경계는 cms.api의 `verifyBearer`다.
- 새 파일 `src/app/(auth)/login/page.tsx` + `actions.ts`
  - 이메일·비밀번호 폼은 react-hook-form + zod, 기존 `components/ui/form.tsx`·`input.tsx`·`button.tsx`를 쓴다.
  - Server Action이 cms.api `login`을 호출하고 `setSession`한 뒤 `next`로 redirect한다.
  - open redirect를 막기 위해 `next`는 `/dashboard`로 시작하는 경로만 허용한다.
- 로그아웃은 Server Action으로 cms.api `logout`을 호출한 뒤 `clearSession`한다. 기존 `components/dashboard/DashboardHeader.tsx`에 버튼을 둔다.

### B3. Supabase·Recoil 잔재 제거

- 삭제 대상:
  - `src/lib/supabase/*`
  - `src/hooks/useAuth.ts`, `src/hooks/useUser.ts`
  - `src/components/auth/AuthProvider/`
  - `package.json`의 `@supabase/ssr`, `@supabase/supabase-js`
- Recoil은 auth 말고 다른 사용처가 없으면 `RecoilProvider`와 `recoil` 의존성까지 제거한다. 구현 시 grep으로 확인한다.
- `src/app/(dashboard)/layout.tsx`는 `getSession()`으로 user를 얻어 `DashboardHeader`에 email을 넘기는 서버 컴포넌트가 된다.
- `.env.example`에 `CMS_API_URL=`, `CMS_API_KEY=`를 추가한다. 값은 사용자가 `.env.local`에 직접 넣는다.

### B4. 타입·검증

- 새 파일 `src/types/form.types.ts`에 cms.api `src/types/form.ts`를 그대로 옮긴다.
  - `FORM_FIELD_TYPES`, `FormField`, `Form`, `PublicForm`, `AnswerValue`
- 새 파일 `src/lib/forms/schema.ts`에는 빌더용 zod 4 스키마를 둔다.
  - cms.api `validation.ts`의 제한을 그대로 따른다: slug 정규식, 길이, options 필수, https imageUrl.
  - 화면에서 먼저 막을 뿐이고 최종 검증은 cms.api가 한다.
- `generateSlug()`는 `crypto.getRandomValues`로 `[a-z0-9]` 8자를 만든다. 앞자리 규칙상 첫 글자도 영숫자여야 한다.

### B5. 빌더 화면 (`/dashboard/forms`)

- **`src/app/(dashboard)/dashboard/forms/page.tsx`**: 서버 컴포넌트 목록 화면.
  - 제목, 상태 뱃지, 공개 URL 복사, QR, 편집 링크를 보여 준다.
  - "새 폼" 버튼은 Server Action이다.
    - `generateSlug()` + 기본 제목 "제목 없는 폼" + `status:'draft'`로 `POST /forms`를 호출한다.
    - 409 `SLUG_TAKEN`이면 최대 3회 다시 생성한다.
    - 만든 뒤 `/dashboard/forms/[id]`로 redirect한다.
    - 그래서 폼을 만들자마자 고유 URL이 생긴다.
- **`src/app/(dashboard)/dashboard/forms/[id]/page.tsx`**: 서버에서 `GET /forms/{id}`를 호출하고 `<FormBuilder form={...} />`를 그린다.
- **`src/components/forms/FormBuilder.tsx`** (`'use client'`): react-hook-form + `useFieldArray`.
  - 필드 카드 단위로 다음 작업을 한다.
    - 추가(타입 선택), 복제, 삭제, 위/아래 이동(`move`)
    - label, description, required 스위치
    - radio·checkbox·dropdown은 옵션 편집기
    - image 블록은 https URL 입력
    - section은 구분 제목
  - 지원하는 필드 타입: short_text, long_text, radio, checkbox, dropdown, date, phone, email, consent, section, image.
    - **file**은 업로드 API가 없어 타입 목록에서 숨긴다.
  - 설정 패널:
    - 제목·설명
    - **주소(slug) 편집**: `${SITE_URL}/f/` 접두사 + 입력란. 409이면 "이미 사용 중인 주소" 오류를 띄운다.
    - max_responses, close_at, success_message
  - 상태 버튼: 초안 → 게시(published) → 마감(closed).
  - 저장 방식은 Server Action `updateFormAction(id, patch)`가 `PATCH /forms/{id}`를 호출한다.
    - 명시적 "저장" 버튼과 sonner 토스트를 쓴다.
    - 저장 안 된 변경이 있으면 `beforeunload`로 경고한다.
  - 필드 id는 새 필드를 만들 때 `crypto.randomUUID()`로 붙인다. 응답 answers의 `fieldId`와 연결되므로 수정할 때 바꾸지 않는다.
- 필드별 편집 UI는 `src/components/forms/FieldEditor.tsx`로 분리하고, 렌더러와 같은 타입 맵을 공유한다.
- 삭제는 Dialog로 확인한 뒤 `DELETE /forms/{id}`.
- 공유: 공개 URL은 `SITE_URL`(`src/lib/site-config.ts`)로 만든다. QR은 이미 설치된 `qrcode`로 만들고, 기존 `QrShareSheet` 패턴을 참고한다.
  - 그 컴포넌트는 profile.css 스코프에 묶여 있어서 대시보드용 Dialog로 따로 만든다.
- shadcn base-nova 프리미티브는 필요한 만큼 CLI로 추가한다: `textarea`, `select`, `checkbox`, `radio-group`, `switch`, `badge`, `label`.

### B6. 공개 폼 (`/f/[slug]`)

- **`src/app/f/[slug]/page.tsx`**: 서버 컴포넌트.
  - `GET /forms/slug/{slug}`를 Bearer 없이 호출한다. 404면 `notFound()`.
  - `generateMetadata`로 title과 description을 채운다.
  - `is_open=false`면 "마감된 폼" 안내를 보여 준다.
- **`src/components/forms/FormRenderer.tsx`** (`'use client'`): 필드 타입별로 입력을 그린다.
  - 필수 항목 검증과 phone·email·date 형식 검증은 zod로 런타임 생성한다.
  - 제출하면 같은 출처의 Route Handler로 보낸다.
  - 성공하면 `success_message`를 보여 준다.
  - 409 `FORM_CLOSED`·`FORM_FULL`은 각각 한국어 문구로 보여 준다.
- **`src/app/api/forms/[slug]/submit/route.ts`**: `POST`.
  - honeypot 필드가 차 있으면 조용히 성공 응답을 준다.
  - 그 외에는 `cmsFetch`로 `/forms/slug/{slug}/submit`에 프록시하고 user-agent를 전달한다.
  - 이 경로가 있어 브라우저는 cms.api 키를 모르고 제출할 수 있다.
- 공개 폼 스타일은 Tailwind와 shadcn을 쓴다. profile.css(`.gf-profile-page`) 체계는 섞지 않는다.

### B7. 문서

- CLAUDE.md 데이터 흐름과 `.claude/rules/code-conventions.md` §4·§5를 고친다.
  - 로그인은 cms.api auth API로 하고 쿠키에 저장한다.
  - `lib/supabase`와 `lib/axios`는 제거되었다고 적는다.
  - 서버 클라이언트는 `lib/cms-api.ts`라고 적는다.
- `component-layers.md` 예시에서 AuthProvider를 빼고, `components/forms/`를 features 계층으로 넣는다.

## 구현 순서

1. cms.api A1 → A2. curl로 login → Bearer로 `GET /forms` 확인.
2. stelion_seokman B1 → B2 → B3. 로그인과 대시보드 진입 확인.
3. B4 → B5 → B6.
4. B7. 각 저장소 code-reviewer APPROVED 후 저장소별로 나눠 커밋한다.

## 검증

- 각 저장소에서 `npx tsc --noEmit` → `yarn lint` → `yarn build`를 실행한다. cms.api는 해당 저장소 규칙을 따른다.
- E2E (두 앱 실행: cms.api :3001, stelion_seokman :3000):
  1. Supabase에서 만든 계정으로 `/login` → `/dashboard/forms`에 들어간다.
  2. 틀린 비밀번호, role 없는 계정, 쿠키 없이 `/dashboard/forms` 직접 접근은 모두 거부되어야 한다.
  3. "새 폼"을 누르면 랜덤 slug가 붙은 URL이 바로 보여야 한다. 필드를 여러 타입으로 추가·이동·삭제하고 저장한 뒤 새로고침해도 유지되어야 한다.
  4. slug를 `etf-seminar`로 바꿔 저장한다. 이미 쓰는 slug로 바꾸면 오류가 나야 한다.
  5. 게시 후 시크릿 창에서 `/f/etf-seminar`에 접속한다. 필수 항목을 빠뜨리면 막히고, 제출하면 성공 메시지가 나와야 한다.
  6. 제출한 응답이 cms.api `/responses`에 보여야 한다.
  7. 마감 후 다시 제출하면 마감 안내가 나와야 하고, 초안 폼의 slug는 404여야 한다.
  8. 두 번째 계정으로 로그인하면 첫 계정의 폼이 목록에 없고, `/dashboard/forms/<남의 id>`는 404여야 한다.
- 브라우저 DevTools에서 `CMS_API_KEY`와 access token이 JS로 읽히지 않는지 확인한다(httpOnly, 번들 grep).

## 사용자 선행 작업

- Supabase에서 계정을 만들고 공개 가입을 끈다.
- 각 `.env.local`에 값을 넣는다.
  - stelion_seokman: `CMS_API_URL`, `CMS_API_KEY`
  - cms.api: 기존 `INTERNAL_API_KEY`, Supabase 키
