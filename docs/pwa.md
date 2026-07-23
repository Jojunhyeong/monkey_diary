# PWA 운영

## 구성

- `src/app/manifest.ts`: standalone, 테마/배경색, start URL, scope, 아이콘
- `src/app/layout.tsx`: Apple Web App metadata, viewport fit, theme color
- `public/sw.js`: app shell과 runtime cache
- `UpdateAvailableToast`: production 등록, waiting worker 업데이트
- `InstallPwaButton`: `beforeinstallprompt`, standalone 감지, iOS 수동 안내

Service Worker는 production에서만 등록됩니다. 설치 시 정적 주요 route와 SVG를 미리 요청하고, 같은 origin의 Next 정적 파일은 cache-first, 화면 요청은 network-first로 처리합니다. runtime cache는 80개 항목으로 제한합니다. 캐시에 없는 navigation이 오프라인이면 해당 route 또는 홈 shell로 fallback합니다.

## 확인 절차

1. `npm run build && npm start`
2. 주요 화면을 온라인에서 한 번 방문
3. Application/Manifest에서 installability와 scope 확인
4. Service Workers에서 등록·activate·update 확인
5. Cache Storage의 shell/runtime cache 확인
6. Offline 전환 후 기존 데이터 조회와 로컬 쓰기 확인
7. 새 build 배포 후 업데이트 toast와 controller 교체 확인

iPad에서는 Safari 공유 메뉴의 홈 화면에 추가, standalone safe area, 세로/가로 회전, 소프트 키보드, Pencil, 앱 재시작 후 IndexedDB 유지 여부를 실제 기기에서 확인해야 합니다.

## 제한

첫 설치 전에는 shell이 캐시되지 않습니다. 실제 AI, 계정 동기화, 클라우드 백업은 오프라인에서 사용할 수 없습니다. 현재 목업 분석과 모든 IndexedDB 기능은 오프라인에서 동작합니다.

