---
name: tailwind-v3-shadcn-v4-trap
description: shadcn base-nova 생성 코드는 Tailwind v4 문법인데 이 앱은 v3.4·React 18이라 `shadcn add` 뒤 반드시 문법 변환과 forwardRef 확인이 필요하다
metadata:
  type: project
---

앱은 Tailwind **v3.4**, React **18**이다. `shadcn add`가 만드는 `components/ui/*`는 v4·React 19 전제라, v3에서는 에러 없이 **조용히 무시**돼 tsc·lint·build가 모두 통과한다(스위치 on/off 구분 없음, 파란 링, 메뉴 안 열림이 전부 이 원인이었다).

변환 규칙: `data-checked:`/`data-open:` → `data-[checked]:`/`data-[open]:`, `size-(--x)` → `size-[var(--x)]`, `ring-3` → `ring-[3px]`, `has-data-[a=b]:` → `has-[[data-a=b]]:`, `[a]:hover:` → `[a&]:hover:`, `size-3!` → `!size-3`, `*:[span]:` → `[&>span]:`, `not-*`·`**:`·`outline-hidden`·`field-sizing-content`·`rounded-(--x)` 제거/대체. `tailwind.config.ts`의 `c()` 헬퍼(color-mix)는 oklch 토큰에 `/10` 투명도를 쓰게 하는 장치이며 색이 아닌 값(`--radius`)에는 쓰면 안 된다. React 18에서는 Base UI `render={<Button />}` 트리거가 ref를 받도록 `Button`이 `forwardRef`여야 한다. Tailwind `content`에는 `src/lib`도 포함돼 있다(클래스를 문자열로 가진 파일).

**Why:** code-reviewer가 이 문제를 세 번에 걸쳐 BLOCKED로 잡았다(2026-12-30). 한 번 고쳐도 다음 `shadcn add`가 되살린다.
**How to apply:** 새 shadcn 컴포넌트를 추가하면 위 패턴을 Grep(`\*\*:|not-|\*:\[|\w!"|group-has-data|\(--`)으로 훑어 v3로 바꾸고, 다시 forwardRef가 필요한지 본다. 관련: `tailwind-merge ^3.5.0`은 v4 기준이라 `^2` 하향을 후속으로 검토.
