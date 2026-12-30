# 공용 컴포넌트·스타일 수정 원칙

## 핵심 규칙

> 여러 곳에서 쓰이는 컴포넌트, 훅, 유틸, 스타일은 개별 호출부가 아니라 정의된 파일 자체를
> 고쳐서, 사용하는 모든 곳에 자동으로 반영되게 한다.

호출부마다 같은 값을 반복 지정하면, 다음에 새 호출부를 만들 때 그 값을 빠뜨려 같은 버그가
재발한다.

## 적용 대상

- `src/components/ui/*`의 shadcn/ui 프리미티브 (Button, Card, Dialog, Input 등)
- 여러 컴포넌트가 쓰는 훅
- 공용 유틸 (`lib/utils.ts`의 `cn()`, `lib/site-config.ts`)
- `tailwind.config.ts` 토큰, `globals.css` 테마 변수

## 사례: tailwind-merge 덮어쓰기

`DialogContent`가 모바일 여백을 `max-w-[calc(100%-2rem)]`로 잡고 있을 때 호출부에서
`max-w-lg`를 주면, tailwind-merge가 같은 그룹으로 보고 모바일 여백까지 지운다.

```tsx
// ❌ 호출부마다 반복 — 다음 호출부에서 빠뜨리면 재발
<DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-lg">

// ✅ 정의 파일에서 여백은 래퍼의 padding으로, 너비는 max-width로 분리
<DialogContent className="sm:max-w-lg">
```

서로 다른 관심사를 서로 다른 CSS 속성으로 나누면, 한쪽을 덮어써도 다른 쪽이 깨지지 않는다.

## 판단 기준

1. 이 변경을 쓰는 곳마다 반복해야 하는가? → 정의 파일을 고친다.
2. 이 호출부만 예외적으로 다른 값이 필요한가? → 그때만 호출부에서 오버라이드한다.
3. 오버라이드가 모든 사용처에 필요한 보장(모바일 여백 등)을 침범하는가? → 정의 파일을 서로
   다른 속성·책임으로 다시 설계한다.

`code-reviewer` 에이전트는 이 패턴을 Major 항목으로 검사한다.
