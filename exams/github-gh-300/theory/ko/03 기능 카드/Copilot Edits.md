---
aliases: ["Copilot 편집", "편집 모드", "Edit mode", "작업 세트", "Working set"]
tags: ["gh-300", "기능카드", "도메인2"]
도메인: 2
목표: ["2.9"]
중요도: "중"
---
# Copilot Edits

> [!summary] 한 줄 정의
> 지정한 파일(작업 세트)에 걸친 편집을 Copilot이 제안하고 사용자가 검토해 수락·취소하는 편집 경험. 학습 가이드에 명시된 용어다.

**English** Copilot Edits

## 시험 트리거
- "여러 파일을 한 번에 고치되 내가 범위를 정하고 싶다"
- "제안된 편집을 파일별로 수락하거나 되돌리기"

## 핵심
- 학습 가이드는 "에이전트 모드, Copilot Edits, MCP"를 함께 언급한다.
- VS Code 1.126에서 기본 Edit 모드는 사용 중단 대상으로 안내됐다. 조직 정책으로 Agent를 끈 환경에서는 기존 Edit 모드가 표시될 수 있다.
- VS Code의 작업 세트(working set)는 추적된 편집을 모아 Keep·Undo로 검토한다(실험 기능).
- Agent는 편집할 파일을 찾고 승인된 도구로 테스트 명령을 실행한 뒤 결과에 맞춰 후속 편집을 할 수 있다.

## 헷갈리는 개념
| 개념 | 차이 |
|---|---|
| [[에이전트 모드]] | 사용자가 범위를 정한 편집 제안 vs 파일 선택·명령 실행까지 자율 반복〔해석〕 |

## 오답 함정
> [!warning] 여러 파일을 편집한다는 단서만으로는 두 모드를 구분하기 어렵다. 파일 탐색과 테스트 실행까지 맡기는 상황이면 Agent가 적합하다.

## 관련
- [[에이전트 모드]] · [[콘텐츠 제외]] · [[Copilot Chat]]

**공식 목표**: [[2 GitHub Copilot 기능 사용#목표 2.9|2.9]]  
**근거**: [GH-300 학습 가이드(2026년 8월 7일 기준)](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/gh-300) · [VS Code: Review and manage edits](https://code.visualstudio.com/docs/copilot/chat/copilot-edits) · [Content exclusion for GitHub Copilot](https://docs.github.com/en/copilot/concepts/security-governance-and-network-settings/content-exclusion) · [VS Code 1.126 릴리스 노트](https://code.visualstudio.com/updates/v1_126#_edit-mode)

## 셀프 체크
> [!question]- 기존 Edit 모드에서 사용자가 정한 편집 범위를 무엇이라고 부르나?
> 작업 세트(working set)
