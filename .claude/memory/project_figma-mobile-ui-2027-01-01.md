---
name: project-figma-mobile-ui-2027-01-01
description: Figma 반영·초록 primary·모바일 하단 탭바·게시 버튼 단일화 작업(미커밋)과 보류 중인 템플릿 갤러리 결정 사항
metadata:
  type: project
---

2027-01-01 기준 작업 트리에 **미커밋**으로 남은 변경과 보류 사항. 코드 자체는 git diff로 보이니 결정·이유만 적는다.

- Figma(STELION_ASSET, 파일 r9CuJp6DieJEsr0I5KXyhg)의 색·radius·그림자는 코드와 이미 같았다. 실제 차이는 Noto Sans KR 폰트뿐이라 그것만 적용했다.
- 라이트 테마 `--primary`를 초록(`oklch(0.55 0.135 163)`)으로 바꿨다. 버튼뿐 아니라 배지·라디오·체크박스·스위치·달력 선택·공개 폼 상단 띠도 함께 초록이 된다. 의도된 결과다.
- 모바일은 상단 바(로고·브랜드·아바타 계정 메뉴) + 하단 고정 탭바(`DashboardNav variant="tabbar"`)로 바꿨다. 로그아웃·설정·프로필은 아바타 드롭다운에 있다.
- 폼 편집 화면의 게시 버튼은 헤더의 "게시"만 남기고 "게시 상태" 카드의 "게시하기"는 `STATUS_ACTIONS`에서 뺐다. **Why:** 헤더는 sticky라 모바일에서도 항상 보이고, 초안·마감 상태 모두에서 게시가 가능하다.
- 탭바 메뉴 확장 정책(논의만, 미구현): 5개까지는 전부 표시하고 6개 이상이면 앞 4개 + "더보기"(DropdownMenu). 한도는 `TABBAR_MAX = 5` 상수로 두기로 했다. 사용자가 구현 시점을 아직 정하지 않았다.
- **보류:** 다크모드 8장 카드 템플릿 갤러리(스크린샷 기준) 재현. 표형 템플릿(`table` 필드 타입이 없고 cms.api는 별도 저장소), "더 많은 템플릿 보기" 버튼 동작, 3D PNG를 플랫 SVG로 교체할지가 미결이다. AskUserQuestion이 거부됐으니 ([[feedback-decide-scope-dont-ask]]) 질문 도구 대신 권장안을 제시하고 확인받는다.
- 미검증: `yarn build`는 dev 중이라 돌리지 않았고([[feedback-no-build-while-dev]]), iOS에서 `viewport-fit=cover`가 없어 하단 탭바가 홈 인디케이터와 겹칠 수 있다.
- 커밋 시 `code-reviewer` APPROVED가 먼저 필요하다. `.claude/rules/api-design.md`(신규, `src/app/api/**` 대상)도 같이 미커밋이다.

**How to apply:** 이어서 작업할 때 위 보류 항목부터 확인하고, 커밋 요청이 오면 리뷰 → 직접 git 실행 순서를 따른다. 관련 작업: [[project-dashboard-profile-and-theme-2026-12-30]].
