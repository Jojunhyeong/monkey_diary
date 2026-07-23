# 아키텍처

## 레이어

UI는 `src/app`과 `src/components`, 상태 구독은 `src/hooks`/`src/stores`, 비즈니스 규칙은 `src/services`, 저장 접근은 `src/repositories`, 스키마는 `src/db/app-db.ts`에 둡니다. 보상·구매·장착·통계·백업 규칙을 컴포넌트 안에 중복하지 않습니다.

```text
Route / Component
       ↓
Hook / Service
       ↓
Repository
       ↓
Dexie / IndexedDB
```

도메인 변경은 `diary-events`, `outfit-events`, `economy-events`로 구독 중인 화면에 알립니다. 서버가 생기면 repository 구현과 동기화 계층을 교체하되 UI 계약을 유지할 수 있습니다.

## 클라이언트와 서버 컴포넌트

정적 route wrapper와 layout metadata는 서버 컴포넌트입니다. IndexedDB, 브라우저 설치 이벤트, Canvas와 상호작용 화면만 client component입니다. 큰 수기 편집기는 일기 편집 화면에서 dynamic import합니다.

## 오류와 데이터 안전

- 전역 `error.tsx`/`global-error.tsx`가 화면 오류의 재시도 경로를 제공합니다.
- `DatabaseHealthBanner`가 IndexedDB 초기화 실패를 알립니다.
- quota 오류는 저장 공간 정리 안내로 변환합니다.
- 손상되었거나 페이지가 없는 수기 문서는 열 때 빈 페이지를 만들어 편집 가능한 상태로 복구합니다.
- 복원은 Zod 검증 후 단일 Dexie transaction으로 수행합니다.
- 전체 교체 복원은 현재 상태의 안전 백업을 먼저 다운로드합니다.

## 보안 경계

현재 데이터와 reward ledger는 모두 클라이언트 소유입니다. 시스템 시간, 거래, inventory를 신뢰할 수 없으므로 실제 재화나 유료 기능에 사용할 수 없습니다. 서버 전환 시 인증, RLS, idempotency key, 서버 시간, append-only ledger, 파일 서명 URL과 감사 로그가 필요합니다.

