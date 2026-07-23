"use client";

import { useState } from "react";
import { useSettingsStore } from "@/stores/settings-store";
import type {
  HandwritingDocument,
  HandwritingPage,
  HandwritingTool,
  PaperBackground,
} from "@/types/diary";
import { AppDialog } from "@/components/ui/app-dialog";
import { HandwritingCanvas } from "./handwriting-canvas";
import { HandwritingPageList } from "./handwriting-page-list";
import { HandwritingToolbar } from "./handwriting-toolbar";

export function HandwritingDiaryEditor({
  title,
  documentValue,
  onTitleChange,
  onDocumentChange,
}: {
  title: string;
  documentValue: HandwritingDocument;
  onTitleChange: (value: string) => void;
  onDocumentChange: (value: HandwritingDocument) => void;
}) {
  const defaultColor = useSettingsStore((state) => state.penColor);
  const defaultWidth = useSettingsStore((state) => state.penWidth);
  const defaultPencilOnly = useSettingsStore((state) => state.pencilOnly);
  const defaultFingerDrawing = useSettingsStore((state) => state.fingerDrawing);
  const [activeIndex, setActiveIndex] = useState(0);
  const [tool, setTool] = useState<HandwritingTool>("pen");
  const [color, setColor] = useState(defaultColor);
  const [width, setWidth] = useState(defaultWidth);
  const [zoom, setZoom] = useState(0.72);
  const [pencilOnly, setPencilOnly] = useState(defaultPencilOnly);
  const [fingerDrawing, setFingerDrawing] = useState(defaultFingerDrawing);
  const [clearOpen, setClearOpen] = useState(false);
  const [undoStack, setUndoStack] = useState<HandwritingPage[]>([]);
  const [redoStack, setRedoStack] = useState<HandwritingPage[]>([]);
  const currentPage = documentValue.pages[Math.min(activeIndex, documentValue.pages.length - 1)];

  const updatePage = (page: HandwritingPage, recordHistory = true) => {
    if (recordHistory) {
      setUndoStack((stack) => [...stack.slice(-39), currentPage]);
      setRedoStack([]);
    }
    const pages = documentValue.pages.map((item, index) => (index === activeIndex ? page : item));
    onDocumentChange({ ...documentValue, pages, updatedAt: new Date().toISOString() });
  };

  const addPage = () => {
    const page: HandwritingPage = {
      id: crypto.randomUUID(),
      backgroundType: currentPage.backgroundType,
      strokes: [],
      elements: [],
      order: documentValue.pages.length,
    };
    onDocumentChange({ ...documentValue, pages: [...documentValue.pages, page] });
    setActiveIndex(documentValue.pages.length);
  };

  const duplicatePage = () => {
    const copy = structuredClone(currentPage);
    copy.id = crypto.randomUUID();
    copy.order = activeIndex + 1;
    const pages = [...documentValue.pages];
    pages.splice(activeIndex + 1, 0, copy);
    onDocumentChange({ ...documentValue, pages: pages.map((page, order) => ({ ...page, order })) });
    setActiveIndex(activeIndex + 1);
  };

  const deletePage = () => {
    if (documentValue.pages.length === 1) return;
    const pages = documentValue.pages
      .filter((_, index) => index !== activeIndex)
      .map((page, order) => ({ ...page, order }));
    onDocumentChange({ ...documentValue, pages });
    setActiveIndex(Math.max(0, activeIndex - 1));
  };

  const movePage = (direction: -1 | 1) => {
    const target = activeIndex + direction;
    if (target < 0 || target >= documentValue.pages.length) return;
    const pages = [...documentValue.pages];
    [pages[activeIndex], pages[target]] = [pages[target], pages[activeIndex]];
    onDocumentChange({ ...documentValue, pages: pages.map((page, order) => ({ ...page, order })) });
    setActiveIndex(target);
  };

  const undo = () => {
    const previous = undoStack.at(-1);
    if (!previous) return;
    setRedoStack((stack) => [...stack, currentPage]);
    setUndoStack((stack) => stack.slice(0, -1));
    updatePage(previous, false);
  };
  const redo = () => {
    const next = redoStack.at(-1);
    if (!next) return;
    setUndoStack((stack) => [...stack, currentPage]);
    setRedoStack((stack) => stack.slice(0, -1));
    updatePage(next, false);
  };

  const focusPanel = (selector: string) => {
    document.querySelector<HTMLElement>(selector)?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <section className="handwriting-editor" aria-label="수기 일기 편집기">
      <input
        aria-label="일기 제목"
        className="diary-title-input"
        maxLength={80}
        onChange={(event) => onTitleChange(event.target.value)}
        placeholder="오늘의 제목을 적어주세요"
        value={title}
      />
      <HandwritingToolbar
        background={currentPage.backgroundType}
        canRedo={redoStack.length > 0}
        canUndo={undoStack.length > 0}
        color={color}
        onBackgroundChange={(background: PaperBackground) => updatePage({ ...currentPage, backgroundType: background })}
        onClear={() => setClearOpen(true)}
        onColorChange={setColor}
        onFit={() => setZoom(0.72)}
        onOpenPhotos={() => focusPanel(".image-picker")}
        onOpenStickers={() => focusPanel(".sticker-options")}
        onRedo={redo}
        onToolChange={setTool}
        onUndo={undo}
        onWidthChange={setWidth}
        onZoomIn={() => setZoom((value) => Math.min(1.4, value + 0.1))}
        onZoomOut={() => setZoom((value) => Math.max(0.45, value - 0.1))}
        tool={tool}
        width={width}
      />
      <div className="pencil-options">
        <label><input checked={pencilOnly} onChange={(event) => setPencilOnly(event.target.checked)} type="checkbox" /> Pencil 우선 모드</label>
        <label><input checked={fingerDrawing} disabled={pencilOnly} onChange={(event) => setFingerDrawing(event.target.checked)} type="checkbox" /> 손가락으로 그리기</label>
        <span>웹 환경에서는 기기별 손바닥 인식이 제한될 수 있어요.</span>
      </div>
      <div className="canvas-viewport">
        <HandwritingCanvas
          color={color}
          fingerDrawing={fingerDrawing}
          onChange={updatePage}
          page={currentPage}
          pencilOnly={pencilOnly}
          tool={tool}
          width={width}
          zoom={zoom}
        />
      </div>
      <HandwritingPageList
        activeIndex={activeIndex}
        onAdd={addPage}
        onDelete={deletePage}
        onDuplicate={duplicatePage}
        onMove={movePage}
        onSelect={setActiveIndex}
        pages={documentValue.pages}
      />
      <AppDialog onClose={() => setClearOpen(false)} open={clearOpen} title="현재 페이지를 모두 지울까요?">
        <p>이 작업은 실행 취소로 한 번 복구할 수 있어요.</p>
        <div className="dialog-actions">
          <button onClick={() => setClearOpen(false)} type="button">취소</button>
          <button
            className="danger"
            onClick={() => {
              updatePage({ ...currentPage, strokes: [], elements: [] });
              setClearOpen(false);
            }}
            type="button"
          >
            전체 지우기
          </button>
        </div>
      </AppDialog>
    </section>
  );
}
