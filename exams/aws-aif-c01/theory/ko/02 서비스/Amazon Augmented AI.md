---
분류: ML 개발(SageMaker)
파트: [2, 9]
도메인: [D1, D4]
중요도: 상
aliases: [A2I, Augmented AI, 휴먼 인 더 루프]
tags: [서비스, 분류/SageMaker, 책임있는AI]
---
# Amazon Augmented AI

> [!summary] 한 줄 정의
> 모델 결과를 **사람이 검토**하도록 검토 과정에 사람을 넣는(휴먼 인 더 루프) 워크플로 서비스

기존 고객의 워크플로에 적용되는 기능이다. 신규 고객 접수는 종료되었다. [AWS 제공 범위 안내](https://aws.amazon.com/about-aws/whats-new/2026/06/aws-service-availability/)

## 시험 트리거
- "신뢰도가 낮은 예측만 사람이 검토"
- "휴먼 인 더 루프", "사람의 감독"
- "많은 인원의 검토자 워크플로 관리"

## 주요 기능
- 대규모 사람 검토자 워크플로와 관리
- ML 수명 주기의 피드백 루프, 모니터링 단계에서 사용
- 책임 있는 AI 도구 중 "사람의 감시"

## 헷갈리는 서비스
| 비교 대상 | 차이 |
|---|---|
| [[SageMaker Ground Truth]] | **훈련 데이터** 레이블링. A2I는 **운영 중 결과** 검토 |
| [[SageMaker Model Monitor]] | 자동 감시. A2I는 사람의 검토 |

## 관련
- 비교: [[비교 - 품질·편향·사람 검토 도구]]
- 이론: [[P02 ML 수명 주기와 MLOps]], [[P09 책임 있는 AI]]
- 덱: 25, 30, 149번 슬라이드

## 셀프 체크
> [!question]- 운영 중 모델 결과를 사람이 검토하는 서비스는?
> Amazon Augmented AI(A2I)
