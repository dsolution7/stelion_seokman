# 컴포넌트 배치 규칙

새 컴포넌트를 만들 때 "어느 폴더에 둘 것인가"를 판단하는 틀이다. 폴더 구조를 새로 만들거나
옮기는 마이그레이션은 하지 않는다 — 아래 표는 이미 있는 구조에 대한 분류 기준이다.

## 계층과 실제 폴더

| 계층 | 실제 폴더 | 판단 기준 |
|------|-----------|-----------|
| `shared` | `src/components/ui/` | 도메인 지식이 없고 props만으로 제어된다. 다른 프로젝트에 그대로 복사해도 동작한다 |
| `features` | `src/components/[domain]/` (`profile/`, `forms/`, `auth/`, `dashboard/`) | 특정 도메인 데이터·액션(프로필 표시, 폼 빌더·응답, 인증)에 묶여 있다 |
| `pages` | `src/app/**/page.tsx` | 라우트 단위 조합과 데이터 조회 담당. 자체 로직은 최소화 |

## 판단 순서

1. 도메인 지식이 전혀 없는가? → `components/ui/`
2. 프로필·폼·인증·대시보드 중 하나의 데이터나 액션에 묶여 있는가? → `components/<그 도메인>/`
3. 라우트 하나에서만 쓰이는 최상위 조합인가? → `app/**/page.tsx`

애매하면 1→3 순서로 먼저 맞는 곳에서 멈춘다.

## 이 저장소의 예

| 파일 | 계층 | 이유 |
|------|------|------|
| `components/ui/button.tsx`, `dialog.tsx` | shared | shadcn 프리미티브, 도메인 무관 |
| `components/profile/ProfileHero.tsx` | features | `SiteProfile`·영업시간 데이터에 결합 |
| `components/profile/QrShareSheet.tsx` | features | 프로필 공유라는 특정 액션 |
| `components/forms/FormBuilder.tsx` | features | 폼 편집·저장 액션에 결합 |
| `components/auth/LoginForm.tsx` | features | cms.api 로그인 Server Action 호출 |
| `app/page.tsx` | pages | 프로필 데이터 조회 + profile 컴포넌트 배치 |

## 주의

- 공개 프로필 컴포넌트(`components/profile/`)는 Tailwind 유틸이 아니라 `styles/profile.css`의
  클래스와 `.gf-profile-page` 스코프 CSS 변수에 의존한다. 새 프로필 컴포넌트도 같은 방식을 따른다.
- 포털을 쓰는 오버레이는 `document.body`가 아니라 `.gf-profile-page` 노드에 포털한다
  (`BusinessHoursBadge` 참고). body에 붙이면 스코프된 CSS 변수가 적용되지 않는다.
- 공용 컴포넌트를 고칠 때는 [`shared-component-changes.md`](./shared-component-changes.md)를 따른다.
