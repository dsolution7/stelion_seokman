---
paths:
  - "src/app/api/**/*.ts"
---

# API 설계 규칙

`src/app/api/` 아래 Route Handler를 작업할 때만 로드된다. 이 저장소의 Route Handler는
브라우저 → 이 저장소 → cms.api 사이의 **프록시**이므로, 데이터 검증의 최종 책임은 cms.api에 있다
(CLAUDE.md "저장소 역할 분담").

- 입력은 Zod 스키마로 검증한다. 단순한 모양 확인은 기존 `isAnswers` 같은 타입 가드도 허용하되,
  `as` 단언으로 넘기지 않는다. 규칙은 `lib/forms/schema.ts`·cms.api `validation.ts`와 맞춘다
- 응답 모양은 `{ data: T } | { error: string, code?: string }`로 통일한다. 성공은 `data`로 감싼다
- cms.api가 준 4xx(`CmsApiError`)는 `status`·`message`·`code`를 그대로 전달하고,
  5xx·예상 못 한 예외는 `console.error`로 남긴 뒤 내부 메시지 없이 일반 문구 + 502로 응답한다
- 공개 엔드포인트(로그인 불필요)는 `lib/rate-limit.ts`의 `rateLimit`으로 제한한다.
  키를 만들기 전에 slug 같은 path 파라미터 형식부터 거른다(제한 맵이 부풀지 않게)
- cms.api는 `lib/cms-api.ts`(`cmsFetch`) 또는 `lib/forms/api.ts` 래퍼로만 호출한다.
  `CMS_API_KEY`·토큰을 응답 본문에 싣지 않는다
- Supabase를 직접 호출하지 않는다. 필요한 API가 없으면 cms.api에 먼저 만든다
- 소유자 전용 경로는 세션 토큰을 붙여 호출하고 401/403이면 로그인으로 보낸다. 공개 경로에는 auth 의존성을 끌어들이지 않는다
- 에러 메시지는 한국어 사용자 문구, 주석은 "왜"를 한국어로 쓴다 ([`code-conventions.md`](./code-conventions.md))
