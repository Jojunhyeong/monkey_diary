# 데이터 모델

현재 Dexie database 이름은 `monkey-diary`, schema 버전은 4입니다.

| 테이블 | 주요 키/인덱스 | 역할 |
|---|---|---|
| `diaries` | `id`, `status`, `date`, `writingMode`, `mood`, `outfitId` | 공개/임시 일기 메타와 타이핑 문서 |
| `handwritingDocuments` | `id`, `diaryId` | 페이지, stroke, 배치 요소 |
| `media` | `id`, `kind` | 압축 사진과 수기 thumbnail Blob |
| `drafts` | `id`, `date`, `writingMode` | 일기 editor snapshot 자동저장 |
| `wardrobeLooks` | `id`, `season`, tags/colors | 재사용 가능한 분석·아바타 조합 |
| `outfitWearRecords` | `id`, `[lookId+date]` | 날짜별 코디 착용 |
| `outfitAnalysisDrafts` | `id` | 분석 흐름 복구 데이터 |
| `bananaTransactions` | `id`, `currency`, `direction`, `reasonCode` | append형 재화 원장 |
| `rewardClaims` | `id = reason:source` | 동일 이벤트 중복 보상 방지 |
| `inventory` | `id`, unique `itemId` | 획득 상품 |
| `monkeyProfiles` | `current` | 이름과 슬롯별 장착 |
| `achievements` | achievement id | 진행도와 해금 시각 |

`DiaryEntry.outfitId`는 날짜별 `OutfitWearRecord.id`를 가리키며, wear record가 재사용 가능한 `WardrobeLook`을 가리킵니다. 수기 일기는 `handwritingDocumentId`, 사진은 media id 목록으로 연결합니다.

## migration

버전 4 upgrade는 이전 거래를 typed `reasonCode`, `sourceType`, `sourceId` 구조로 변환하고 이미 받은 보상의 claim을 생성합니다. 이후 스키마 변경은 기존 store를 제거하지 말고 Dexie 새 version과 upgrade 함수를 추가해야 합니다.

## 백업

아카이브 `schemaVersion`은 DB 스키마와 맞춘 4입니다. 모든 테이블 배열과 localStorage 설정을 저장하며 `media.blob`은 MIME이 포함된 data URL로 변환합니다. 단일 JSON은 ZIP보다 크지만 라이브러리와 압축 호환성 부담이 없고 현재 MVP 규모에서 복구 경로가 단순합니다.

