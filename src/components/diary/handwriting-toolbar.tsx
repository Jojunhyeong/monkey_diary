"use client";

import {
  Eraser,
  Expand,
  Highlighter,
  ImagePlus,
  MousePointer2,
  Pen,
  Redo2,
  RotateCcw,
  Sticker,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { HandwritingTool, PaperBackground } from "@/types/diary";
import { PaperTemplateSelector } from "./paper-template-selector";

const tools: Array<{ value: HandwritingTool; label: string; icon: typeof Pen }> = [
  { value: "pen", label: "펜", icon: Pen },
  { value: "highlighter", label: "형광펜", icon: Highlighter },
  { value: "eraser", label: "지우개", icon: Eraser },
  { value: "select", label: "선택 및 이동", icon: MousePointer2 },
];

export function HandwritingToolbar({
  tool,
  color,
  width,
  background,
  canUndo,
  canRedo,
  onToolChange,
  onColorChange,
  onWidthChange,
  onBackgroundChange,
  onUndo,
  onRedo,
  onClear,
  onZoomIn,
  onZoomOut,
  onFit,
  onOpenPhotos,
  onOpenStickers,
}: {
  tool: HandwritingTool;
  color: string;
  width: number;
  background: PaperBackground;
  canUndo: boolean;
  canRedo: boolean;
  onToolChange: (tool: HandwritingTool) => void;
  onColorChange: (color: string) => void;
  onWidthChange: (width: number) => void;
  onBackgroundChange: (background: PaperBackground) => void;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
  onOpenPhotos: () => void;
  onOpenStickers: () => void;
}) {
  return (
    <div aria-label="수기 작성 도구" className="handwriting-toolbar" role="toolbar">
      {tools.map(({ value, label, icon: Icon }) => (
        <button
          aria-label={label}
          aria-pressed={tool === value}
          className={tool === value ? "selected" : ""}
          key={value}
          onClick={() => onToolChange(value)}
          type="button"
        >
          <Icon /><span>{label === "선택 및 이동" ? "선택" : label}</span>
        </button>
      ))}
      <span className="tool-separator" />
      <label className="tool-control"><span>색상</span><input aria-label="펜 색상" onChange={(event) => onColorChange(event.target.value)} type="color" value={color} /></label>
      <label className="tool-control width-control"><span>굵기 {width}</span><input aria-label="펜 굵기" max="24" min="1" onChange={(event) => onWidthChange(Number(event.target.value))} type="range" value={width} /></label>
      <PaperTemplateSelector onChange={onBackgroundChange} value={background} />
      <span className="tool-separator" />
      <button aria-label="실행 취소" disabled={!canUndo} onClick={onUndo} type="button"><Undo2 /><span>취소</span></button>
      <button aria-label="다시 실행" disabled={!canRedo} onClick={onRedo} type="button"><Redo2 /><span>다시</span></button>
      <button aria-label="전체 지우기" onClick={onClear} type="button"><Trash2 /><span>지우기</span></button>
      <button aria-label="사진 추가 영역 열기" onClick={onOpenPhotos} type="button"><ImagePlus /><span>사진</span></button>
      <button aria-label="스티커 추가 영역 열기" onClick={onOpenStickers} type="button"><Sticker /><span>스티커</span></button>
      <button aria-label="축소" onClick={onZoomOut} type="button"><ZoomOut /><span>축소</span></button>
      <button aria-label="확대" onClick={onZoomIn} type="button"><ZoomIn /><span>확대</span></button>
      <button aria-label="화면 맞춤" onClick={onFit} type="button"><Expand /><span>맞춤</span></button>
      <RotateCcw aria-hidden="true" className="tool-end-decoration" />
    </div>
  );
}
