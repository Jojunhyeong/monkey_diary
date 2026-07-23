"use client";

import { ArrowLeft, ArrowRight, Copy, FilePlus2, Trash2 } from "lucide-react";
import type { HandwritingPage } from "@/types/diary";

export function HandwritingPageList({
  pages,
  activeIndex,
  onSelect,
  onAdd,
  onDuplicate,
  onDelete,
  onMove,
}: {
  pages: HandwritingPage[];
  activeIndex: number;
  onSelect: (index: number) => void;
  onAdd: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onMove: (direction: -1 | 1) => void;
}) {
  return (
    <div className="handwriting-pages">
      <div className="page-thumbnails" aria-label="수기 일기 페이지 목록">
        {pages.map((page, index) => (
          <button
            aria-current={activeIndex === index ? "page" : undefined}
            className={activeIndex === index ? "selected" : ""}
            key={page.id}
            onClick={() => onSelect(index)}
            type="button"
          >
            <span className={`page-miniature page-miniature--${page.backgroundType}`}>
              {page.strokes.slice(0, 4).map((stroke) => <i key={stroke.id} />)}
            </span>
            <small>{index + 1}쪽</small>
          </button>
        ))}
      </div>
      <div className="page-actions">
        <button aria-label="새 페이지 추가" onClick={onAdd} type="button"><FilePlus2 /> 추가</button>
        <button aria-label="현재 페이지 복제" onClick={onDuplicate} type="button"><Copy /> 복제</button>
        <button aria-label="페이지 앞으로 이동" disabled={activeIndex === 0} onClick={() => onMove(-1)} type="button"><ArrowLeft /></button>
        <button aria-label="페이지 뒤로 이동" disabled={activeIndex === pages.length - 1} onClick={() => onMove(1)} type="button"><ArrowRight /></button>
        <button aria-label="현재 페이지 삭제" disabled={pages.length === 1} onClick={onDelete} type="button"><Trash2 /></button>
      </div>
    </div>
  );
}
