# 원숭이 다이어리

원숭이 다이어리는 오늘의 감정, 타이핑·손글씨 일기와 실제 코디를 반려 원숭이 ‘몽이’와 함께 남기는 iPad 중심 로컬 PWA입니다. 계정이나 서버 없이도 설치하고 오프라인에서 핵심 기록 기능을 사용할 수 있는 MVP입니다.

## 핵심 기능

- 타이핑/수기 일기, 사진·감정·날씨·스티커, 자동 임시저장
- 일기 목록·상세·수정과 월간 캘린더
- 로컬 목업 코디 분석, 레이어형 아바타, 옷장과 착용 기록
- 바나나/황금 바나나 보상, 업적, 상점, 몽이 꾸미기와 방
- 실제 데이터 기반 홈과 기본 통계
- 4단계 온보딩, PWA 설치 안내, 오프라인 배너와 앱 업데이트
- 전체 로컬 데이터 JSON 백업/검증/병합·교체 복원
- 저장 용량 확인, 원본 사진·임시저장·캐시·전체 데이터 정리

## 기술 스택

- Next.js 16 App Router, React 19, TypeScript
- Tailwind CSS 4 + 프로젝트 CSS 토큰
- Dexie/IndexedDB, Zustand persist, Zod
- date-fns, lucide-react
- Vitest, fake-indexeddb

## 실행과 검사

Node.js 20.9 이상이 필요합니다.

```bash
npm install
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
```

개발 서버의 `http://localhost:3000`에서 확인합니다. Service Worker는 안전한 배포를 위해 production에서만 등록되므로 PWA 검증은 `npm run build && npm start` 또는 HTTPS 배포 환경에서 진행합니다.

## PWA 확인

1. production 서버를 열고 한 번 온라인 상태로 주요 화면을 방문합니다.
2. Chromium 계열은 사이드바/설정의 `앱 설치하기`를 누릅니다.
3. iPad Safari는 `설치 방법 보기` 안내에 따라 공유 → 홈 화면에 추가 → 추가를 선택합니다.
4. 홈 화면 아이콘으로 실행해 standalone 표시와 safe area를 확인합니다.
5. 개발자 도구에서 Offline로 전환하거나 네트워크를 끈 뒤 기존 기록 조회, 새 일기 저장, 상점 구매와 몽이 장착을 확인합니다.

## 폴더 구조

```text
src/app          라우트, 메타데이터, 전역 오류 경계
src/components   화면/도메인/UI/PWA 컴포넌트
src/db           Dexie 스키마와 migration
src/repositories IndexedDB 접근
src/services     보상·구매·백업 등 비즈니스 로직
src/stores       UI와 사용자 설정
src/types        도메인 타입
public           SVG 에셋과 Service Worker
docs             설계와 연동 문서
```

## 데이터 저장 방식

기록은 `monkey-diary` IndexedDB(schema v4)에 저장됩니다. 설정과 온보딩 완료 여부는 localStorage에 저장됩니다. 클라우드 동기화는 없으며 브라우저 데이터를 삭제하면 기록이 사라질 수 있습니다. 자세한 테이블과 관계는 [데이터 모델](docs/data-model.md)을 참고하세요.

수기 일기는 페이지별 vector stroke와 사진/스티커 요소를 저장합니다. 코디 사진은 업로드 즉시 최대 1800px JPEG로 리사이징됩니다. 자세한 구조와 캔버스 제약은 [수기 일기](docs/handwriting.md)에 있습니다.

## 목업 AI와 실제 AI 교체 위치

`OutfitAnalysisService` 인터페이스 아래 `MockOutfitAnalysisService`가 이미지 일부 바이트를 seed로 결정적 예시 결과를 만듭니다. 외부 전송은 없습니다. 실제 구현은 `RemoteOutfitAnalysisService`와 `getOutfitAnalysisService()`에서 교체합니다. 서버, 보안, 스키마, 비용 제한은 [실제 AI 연동](docs/ai-outfit-integration.md)을 따릅니다.

## 백업과 복원

설정 → 백업과 복원에서 JSON 아카이브를 내려받습니다. 파일에는 schema/app 버전, 모든 도메인 record, 설정과 data URL로 직렬화한 Blob 이미지가 들어갑니다. 복원 파일은 Zod로 먼저 검증하고 미리보기를 제공합니다.

- 병합: ID가 없는 기록은 추가하고 같은 ID는 백업 값으로 갱신합니다.
- 전체 교체: 현재 데이터의 안전 백업을 먼저 다운로드한 뒤 교체합니다.

백업 파일에는 개인 기록과 사진이 평문으로 포함되므로 개인 저장소에 보관해야 합니다.

## 현재 한계

- 계정, 서버 동기화, 클라우드 백업과 실제 알림이 없습니다.
- 보상은 로컬 시간과 IndexedDB를 사용하므로 조작 방지가 불가능합니다.
- 코디 분석은 실제 AI가 아닌 로컬 목업입니다.
- 브라우저별 Apple Pencil/손바닥 거부 동작이 다릅니다.
- 자동화된 실제 기기/시각 회귀 테스트는 포함하지 않습니다.

## 다음 개발 우선순위

1. Supabase 인증·RLS·동기화와 충돌 해결
2. 서버 검증형 reward ledger와 신뢰 가능한 시간
3. 동의 기반 이미지 업로드/AI 분석 API
4. 암호화된 클라우드 백업과 기기 간 복원
5. 실제 iPad Safari E2E·접근성·성능 회귀 테스트

세부 책임 분리는 [아키텍처](docs/architecture.md), PWA 운영은 [PWA 문서](docs/pwa.md)를 참고하세요.

