# 실제 코디 AI 연동 준비

## 현재 계약

`src/services/outfit-analysis.service.ts`의 계약은 다음과 같습니다.

```ts
interface OutfitAnalysisService {
  analyze(image: Blob): Promise<OutfitAnalysisResult>;
}
```

현재 factory는 외부 전송 없이 이미지 일부 byte를 seed로 사용하는 `MockOutfitAnalysisService`를 반환합니다. 실제 연결은 `RemoteOutfitAnalysisService`와 factory만 교체합니다.

## 서버 API가 필요한 이유

모델 API 키를 브라우저 bundle, localStorage 또는 환경 변수로 직접 노출하면 누구나 키를 추출하고 비용을 발생시킬 수 있습니다. 서버가 인증, 권한, 파일 검증, rate limit, 비용 상한, provider secret과 응답 검증을 담당해야 합니다.

## 권장 흐름

1. 사용자가 사진 전송 범위·보관 기간 안내에 동의
2. 클라이언트에서 크기/MIME 검증과 리사이징
3. 인증된 서버에서 일회성 signed upload URL 발급
4. object storage에 업로드
5. 분석 job 생성, idempotency key와 사용자별 quota 확인
6. 서버가 AI provider 호출
7. Zod/JSON Schema로 응답 검증·정규화
8. 클라이언트 poll 또는 realtime으로 결과 수신
9. 정책에 따라 원본 즉시 삭제 또는 만료 설정

예상 분석 JSON은 `hair`, `top`, `bottom`, `shoes`, optional `bag`, `season`, `styleTags`이며 각 part는 `type`, `color`, `confidence`, optional `fit`/`pattern`을 가집니다. 서버와 클라이언트가 같은 versioned schema를 공유해야 합니다.

## 실패·재시도

- upload와 job 생성은 같은 idempotency key로 안전하게 재시도
- 4xx 검증 오류는 재시도하지 않고 사진 가이드 제공
- 429/5xx는 지수 backoff와 최대 횟수 적용
- timeout 후 job 상태를 조회해 중복 과금 방지
- provider 원문 오류와 개인 이미지는 클라이언트 로그에 남기지 않음

## 비용과 사용량

사용자/기기/일 단위 요청 수, 이미지 해상도, 동시 job과 월 비용을 서버에서 제한합니다. 관리자 kill switch, provider timeout, 결과 cache와 비용 metric이 필요합니다.

## 개인정보와 보관

업로드 전에 목적, 외부 처리자, 보관 기간, 삭제 방법을 명확히 알리고 동의를 저장합니다. 원본은 기본적으로 분석 완료 후 삭제하고 사용자가 보관을 선택한 경우에만 암호화 storage와 RLS 아래 둡니다. 얼굴 등 불필요한 영역 crop/blur도 검토합니다.

## Supabase 연결 시

Supabase Auth, Storage private bucket, Postgres RLS, Edge Function/API 서버를 사용합니다. signed URL은 짧게 만료시키고 service-role key는 서버에만 둡니다. diary/outfit 동기화에는 `updated_at`, tombstone, device id, conflict 정책과 offline queue가 필요합니다.

