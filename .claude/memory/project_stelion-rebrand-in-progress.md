---
name: stelion-rebrand-in-progress
description: 폼 빌더 화면을 STELIONASSET 브랜드로 바꾸는 중(2026-12-29) — 로그인만 적용, 대시보드 사이드바는 미결
metadata:
  type: project
---

폼 빌더(로그인·대시보드)의 "F" 배지 + "폼 빌더" 브랜드를 STELIONASSET 브랜드로 교체하는 작업이 진행 중이다.

- 적용 완료: 로그인 페이지(`src/app/(auth)/login/page.tsx`) 왼쪽 패널 — 심볼 로고(`public/images/stelion-logo.png`, 글자 없는 심볼만) + 텍스트 "STELIONASSET 폼 빌더"(영문 모두 대문자). 왼쪽은 흰 배경, 오른쪽 로그인 폼은 `dark` 클래스로 검은 배경.
- 미적용: 대시보드 사이드바 `DashboardSidebar.tsx`의 `Brand()`는 아직 "F" 배지 + "폼 빌더". 같은 브랜드로 바꿀지 사용자에게 물었으나 답을 받지 못했다.
- 사용자가 여러 번 로고 이미지를 교체했다(세로형 로고 → 심볼만). 다시 바꾸라고 하면 같은 파일을 덮어쓰고 `next/image`의 width/height를 원본 비율에 맞춘다.

**Why:** 이 저장소는 GospelFix 소윤호 값이 남은 복사본이라([[origin-copied-from-service-frontend]]), 실제 고객 브랜드(Stelion Asset)로 하나씩 교체 중이다.
**How to apply:** 브랜드 문구·로고를 다른 화면에 넣을 때 이 조합(STELIONASSET 대문자, 심볼 로고)을 쓴다. 사이드바는 사용자 확인 후 바꾼다.
