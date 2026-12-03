---
분류: 업무용 AI(Q·Quick)
파트: 6
도메인: D2
중요도: 상
aliases: [Q Business, Q Apps, Amazon Q Apps]
tags: [서비스, 분류/Q]
---
# Amazon Q Business

> [!summary] 한 줄 정의
> **조직 데이터**(문서, 위키, 앱)를 바탕으로 직원 질문에 답하고 작업을 돕는 생성형 AI 업무 도우미. Q Apps로 노코드 앱도 만든다

기존 고객용 서비스다. 신규 구축에는 AWS가 Amazon Quick을 안내한다. [AWS 제공 범위 안내](https://aws.amazon.com/about-aws/whats-new/2026/06/aws-service-availability/)

## 시험 트리거
| 문제 속 표현 | 정답 |
|---|---|
| 사내 문서 기반으로 직원 질문에 답하는 도우미 | **Q Business** |
| 조직 데이터로 노코드 생성형 AI 앱을 만들고 공유 | **Q Apps** |
| 사용자가 원래 볼 수 있는 문서만 답변 | **Q Business** (권한 인식) |

## 주요 기능
**Q Business**
- 기업 데이터 원본에 연결해 RAG 방식으로 답변, 출처 인용
- 사용자 권한(ACL) 반영, 관리자 제어
- 플러그인으로 외부 앱 작업 실행

**Q Apps**
- "…하는 앱을 만들어 줘"라고 입력하면 생성 (사실상 시스템 프롬프트 지정)
- 입력·출력 카드로 레이아웃 구성 (파일 업로드 등)
- Q Apps 라이브러리에 게시, 복사해 수정

**요금(강의 기준)**
- Lite: 사용자당 월 $3, 채팅만
- Pro: 사용자당 월 $20, Q Apps·QuickSight의 Q·사용자 지정 플러그인 포함
- 인덱스 단위(문서 2만 개 또는 200MB)당 시간 과금 — 금방 커질 수 있음

## 헷갈리는 서비스
| 비교 대상 | 차이 |
|---|---|
| [[Amazon Q Developer]] | 개발자용 코딩 도우미 |
| [[Amazon Quick]] | 채팅·리서치·BI·자동화를 합친 업무용 에이전틱 AI (Q Business 인덱스를 가져올 수 있음) |
| [[Bedrock 지식 기반]] | 개발자가 RAG 앱을 직접 만드는 구성 요소 |

## 관련
- 비교: [[비교 - Amazon Q 계열]]
- 이론: [[P06 Amazon Q와 Quick]]
- 덱: 101번 슬라이드

## 셀프 체크
> [!question]- Q Apps는 모바일 앱을 만드는 도구인가?
> 아니다. 사용자 지정 GPT에 가까운 생성형 AI 앱
