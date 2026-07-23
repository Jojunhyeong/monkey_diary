# 수기 일기

## 구조

`HandwritingDocument`는 900×1200 논리 좌표와 여러 `HandwritingPage`를 가집니다. 각 페이지는 배경, 순서, vector `strokes`, 사진/스티커 `elements`로 구성됩니다. Stroke는 tool, 색상, 굵기, opacity와 pressure/timestamp를 포함한 point 배열입니다.

## 입력

Pointer Events를 사용해 mouse, touch, Apple Pencil을 하나의 흐름으로 처리합니다. Pencil 우선 모드에서는 touch를 화면 이동에 쓰고, 손가락 그리기 설정을 끌 수 있습니다. 브라우저가 제공하는 pressure만 저장하며 OS 수준 palm rejection을 보장하지 않습니다. 캔버스 사용이 어려운 사용자는 항상 타이핑 일기를 선택할 수 있습니다.

## 성능

- 그리는 중에는 바뀐 선분만 즉시 Canvas에 추가합니다.
- 페이지 state가 확정될 때 전체 재그리기는 `requestAnimationFrame`에 예약합니다.
- 수기 editor bundle은 dynamic import합니다.
- undo history는 최근 40개 페이지 상태로 제한합니다.
- 썸네일은 최종 저장 때 첫 페이지에서 생성합니다.

아주 긴 문서에서는 vector point 수가 계속 증가합니다. 후속 단계에서는 point 단순화, offscreen canvas, 페이지별 bitmap cache와 worker 직렬화를 검토합니다.

## 손상 복구

수기 document가 없거나 `pages`가 배열이 아니거나 비어 있으면 편집 snapshot을 만들 때 안전한 빈 줄 노트 페이지를 제공합니다. 원본 손상 데이터는 자동 삭제하지 않습니다.

