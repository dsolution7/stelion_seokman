---
name: feedback-figma-design-source-of-truth
description: UX/UI 작업은 stelion_seokman.design의 Figma(STELION_ASSET)를 상시 확인해 동일하게 반영한다. 전담 서브에이전트 figma-design-sync 사용
metadata:
  type: feedback
---

UI·화면 관련 작업은 착수 전에 `stelion_seokman.design`이 관리하는 Figma를 확인하고 그대로 반영한다. 사용자가 2027-01-01에 "반드시 기억할 것"으로 못박았다.

- 디자인 원본: Figma STELION_ASSET, fileKey `r9CuJp6DieJEsr0I5KXyhg` (디자인 저장소 `../stelion_seokman.design/CLAUDE.md`에 명시). 화면↔노드 지도는 그 CLAUDE.md의 "화면 지도"에 있다. 사용자는 메인 UX/UI 디자이너다.
- 디자인 저장소는 이 저장소를 읽기만 하고 구현 코드를 기준으로 삼는다. 코드에 없는 디자인은 Figma에 **[제안]**으로 표시되고 `../stelion_seokman.design/docs/handoff.md`에 적힌다. 이 저장소에서는 디자인 저장소를 수정하지 않는다.
- 서브에이전트 `.claude/agents/figma-design-sync.md`가 이 확인·반영을 전담한다. UI 변경 요청에는 이 에이전트를 쓰는 것이 좋다.

**Why:** 사용자가 디자이너라 Figma가 UX/UI의 정답이다. 기억에 의존하거나 스크린샷만 보고 만들면 어긋난다. 2027-01-01 작업에서도 토큰은 이미 같았고 폰트·일러스트만 빠져 있었다. 비교 없이 만들면 이런 누락이 생긴다.

**How to apply:** UI 작업 전 Figma 해당 프레임을 `get_design_context`/`get_screenshot`으로 보고(canvas 노드는 실패하니 프레임 노드 id 사용), 코드 토큰과 다르면 Figma 기준으로 맞춘다. 다만 Figma와 코드가 충돌하면 임의로 정하지 말고 사용자에게 보고한다. 관련: [[project-figma-mobile-ui-2027-01-01]].
