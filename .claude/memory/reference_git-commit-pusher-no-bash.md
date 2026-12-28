---
name: git-commit-pusher-no-bash
description: git-commit-pusher 서브에이전트는 Bash가 없어 커밋/푸시를 끝까지 못 함 — 리뷰 후 메인 세션이 직접 git 명령 실행
metadata:
  type: reference
---

같은 정의를 쓰는 gospelfix.profile 저장소에서 `git-commit-pusher` 서브에이전트를 여러 번 호출했지만, 에이전트 정의의 `tools`에 Bash가 없어 명령어만 돌려주고 멈췄다 (2026-10-08, 2026-10-23 확인). 이 저장소의 `agents/git-commit-pusher.md`도 같은 `tools` 목록을 쓴다.

**How to apply:** "커밋/푸시해줘" 요청이 오면 (1) `code-reviewer`로 APPROVED를 받고 (2) 메인 세션이 직접 `git add`/`commit`/`push`를 실행한다. 에이전트 정의에 Bash를 추가했다면 다시 시도해 볼 수 있다.
