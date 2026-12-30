---
name: stelion-rebrand-in-progress
description: 폼 빌더 화면을 STELIONASSET 브랜드로 교체(2026-12-29) — 로그인·대시보드 사이드바 모두 적용 완료
metadata:
  type: project
---

폼 빌더(로그인·대시보드)의 "F" 배지 + "폼 빌더" 브랜드를 STELIONASSET 브랜드로 교체하는 작업이 진행 중이다.

- 적용 완료: 로그인 페이지(`src/app/(auth)/login/page.tsx`) 왼쪽 패널 — 심볼 로고(`public/images/stelion-logo.png`, 글자 없는 심볼만) + 텍스트 "STELIONASSET 폼 빌더"(영문 모두 대문자). 왼쪽은 흰 배경, 오른쪽 로그인 폼은 `dark` 클래스로 검은 배경.
- 대시보드 사이드바 `DashboardSidebar.tsx`의 `Brand()`(데스크톱 사이드바·모바일 헤더 공용)는 처음엔 심볼 로고 + 문구였으나, 2026-12-30 사용자 요청으로 **로고를 삭제하고 문구만** 남겼다(로그인 화면은 그대로).
- 사용자가 여러 번 로고 이미지를 교체했다(세로형 로고 → 심볼만). 다시 바꾸라고 하면 같은 파일을 덮어쓰고 `next/image`의 width/height를 원본 비율에 맞춘다.

**Why:** 이 저장소는 GospelFix 소윤호 값이 남은 복사본이라([[origin-copied-from-service-frontend]]), 실제 고객 브랜드(Stelion Asset)로 하나씩 교체 중이다.
**How to apply:** 브랜드 문구·로고를 다른 화면에 넣을 때 이 조합(STELIONASSET 대문자, 심볼 로고)을 쓴다. 브랜드가 바뀌면 로그인 페이지와 `Brand()` 두 곳을 같이 고친다.
