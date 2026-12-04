---
분류: ML 개발(SageMaker)
파트: [2, 9]
도메인: [D1, D4]
중요도: 상
aliases: [Model Monitor]
tags: [서비스, 분류/SageMaker, 책임있는AI]
---
# SageMaker Model Monitor

> [!summary] 한 줄 정의
> 운영 중인 모델의 품질과 데이터 드리프트를 **지속적으로 감시**하고 알림을 주는 기능

2026년 7월 30일 이전부터 이 기능을 사용한 기존 고객은 계속 이용할 수 있다. 신규 고객 접수는 종료되었다. [AWS 제공 범위 안내](https://aws.amazon.com/about-aws/whats-new/2026/06/aws-service-availability/)

## 시험 트리거
- "운영 중 입력 데이터 분포가 훈련 때와 달라짐(데이터 드리프트)"
- "배포 후 모델 성능 저하를 감지하고 알림"
- "허용 정확도를 벗어날 때만 재훈련"

## 주요 기능
- 실시간 엔드포인트 또는 정기 배치 작업을 대상으로 감시
- 감시 유형(AWS 문서 기준, 보충): 데이터 품질, 모델 품질, 편향 드리프트, 특징 기여도 드리프트
- 적대적·악의적 활동 방어, 환경 간 스큐 점검에도 활용
- 재훈련 파이프라인([[SageMaker Pipelines]])과 연결

## 헷갈리는 서비스
| 비교 대상 | 차이 |
|---|---|
| [[SageMaker Clarify]] | 편향 분석·설명. Model Monitor는 운영 중 감시 |
| [[Amazon CloudWatch]] | 인프라·엔드포인트 지표와 로그 |
| [[SageMaker Debugger]] | **훈련 중** 문제 디버깅 |

## 관련
- 비교: [[비교 - 품질·편향·사람 검토 도구]]
- 이론: [[P02 ML 수명 주기와 MLOps]]
- 덱: 30~31, 149번 슬라이드

## 셀프 체크
> [!question]- 데이터 드리프트란?
> 운영 중 들어오는 데이터의 분포가 훈련 데이터와 달라지는 현상. Model Monitor로 감지
