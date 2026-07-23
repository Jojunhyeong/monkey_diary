"use client";

import { useEffect, useRef } from "react";
import type {
  HandwritingPage,
  HandwritingStroke,
  HandwritingTool,
  StrokePoint,
} from "@/types/diary";

function drawStroke(context: CanvasRenderingContext2D, stroke: HandwritingStroke) {
  if (stroke.points.length < 2) return;
  context.save();
  context.beginPath();
  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = stroke.color;
  context.globalAlpha = stroke.opacity;
  context.lineWidth = stroke.width;
  context.moveTo(stroke.points[0].x, stroke.points[0].y);
  stroke.points.slice(1).forEach((point) => context.lineTo(point.x, point.y));
  context.stroke();
  context.restore();
}

export function HandwritingCanvas({
  page,
  tool,
  color,
  width,
  zoom,
  pencilOnly,
  fingerDrawing,
  onChange,
}: {
  page: HandwritingPage;
  tool: HandwritingTool;
  color: string;
  width: number;
  zoom: number;
  pencilOnly: boolean;
  fingerDrawing: boolean;
  onChange: (page: HandwritingPage) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef<{ pointerId: number; stroke: HandwritingStroke } | null>(null);
  const selectionRef = useRef<{
    pointerId: number;
    strokeId: string;
    start: StrokePoint;
    source: HandwritingPage;
    latest: HandwritingPage;
  } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const frame = window.requestAnimationFrame(() => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      page.strokes.forEach((stroke) => drawStroke(context, stroke));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [page]);

  const pointFromEvent = (event: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * event.currentTarget.width,
      y: ((event.clientY - rect.top) / rect.height) * event.currentTarget.height,
      pressure: event.pressure > 0 ? event.pressure : 0.5,
      timestamp: Date.now(),
    };
  };

  const canDraw = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (event.pointerType === "touch" && pencilOnly) return false;
    if (event.pointerType === "touch" && !fingerDrawing) return false;
    return true;
  };

  const eraseAt = (point: StrokePoint) => {
    const radius = 28;
    const remaining = page.strokes.filter(
      (stroke) => !stroke.points.some((item) => Math.hypot(item.x - point.x, item.y - point.y) < radius),
    );
    if (remaining.length !== page.strokes.length) onChange({ ...page, strokes: remaining });
  };

  const pointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (tool === "select") {
      if (event.pointerType === "touch") return;
      const point = pointFromEvent(event);
      const target = [...page.strokes]
        .reverse()
        .find((stroke) =>
          stroke.points.some((item) => Math.hypot(item.x - point.x, item.y - point.y) < 24),
        );
      if (!target) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      selectionRef.current = {
        pointerId: event.pointerId,
        strokeId: target.id,
        start: point,
        source: structuredClone(page),
        latest: page,
      };
      return;
    }
    if (!canDraw(event)) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = pointFromEvent(event);
    if (tool === "eraser") {
      eraseAt(point);
      return;
    }
    drawingRef.current = {
      pointerId: event.pointerId,
      stroke: {
        id: crypto.randomUUID(),
        tool,
        points: [point],
        color,
        width: tool === "highlighter" ? Math.max(width * 2.4, 14) : width,
        opacity: tool === "highlighter" ? 0.32 : 1,
        createdAt: new Date().toISOString(),
      },
    };
  };

  const pointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const selection = selectionRef.current;
    if (selection?.pointerId === event.pointerId) {
      event.preventDefault();
      const point = pointFromEvent(event);
      const deltaX = point.x - selection.start.x;
      const deltaY = point.y - selection.start.y;
      const nextPage = {
        ...selection.source,
        strokes: selection.source.strokes.map((stroke) =>
          stroke.id === selection.strokeId
            ? {
                ...stroke,
                points: stroke.points.map((item) => ({
                  ...item,
                  x: item.x + deltaX,
                  y: item.y + deltaY,
                })),
              }
            : stroke,
        ),
      };
      selection.latest = nextPage;
      const context = event.currentTarget.getContext("2d");
      if (context) {
        context.clearRect(0, 0, event.currentTarget.width, event.currentTarget.height);
        nextPage.strokes.forEach((stroke) => drawStroke(context, stroke));
      }
      return;
    }
    const drawing = drawingRef.current;
    if (tool === "eraser" && event.buttons > 0 && canDraw(event)) {
      event.preventDefault();
      eraseAt(pointFromEvent(event));
      return;
    }
    if (!drawing || drawing.pointerId !== event.pointerId) return;
    event.preventDefault();
    const point = pointFromEvent(event);
    const previous = drawing.stroke.points.at(-1);
    drawing.stroke.points.push(point);
    const context = event.currentTarget.getContext("2d");
    if (!context || !previous) return;
    drawStroke(context, { ...drawing.stroke, points: [previous, point] });
  };

  const pointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const selection = selectionRef.current;
    if (selection?.pointerId === event.pointerId) {
      event.currentTarget.releasePointerCapture(event.pointerId);
      selectionRef.current = null;
      onChange(selection.latest);
      return;
    }
    const drawing = drawingRef.current;
    if (!drawing || drawing.pointerId !== event.pointerId) return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    drawingRef.current = null;
    if (drawing.stroke.points.length > 1) {
      onChange({ ...page, strokes: [...page.strokes, drawing.stroke] });
    }
  };

  return (
    <div
      className={`canvas-paper canvas-paper--${page.backgroundType}`}
      style={{ width: `${zoom * 100}%` }}
    >
      {page.backgroundType === "dated" && (
        <div className="paper-date" aria-hidden="true">{new Date().toLocaleDateString("ko-KR")}</div>
      )}
      <canvas
        aria-label="Apple Pencil과 포인터로 작성하는 수기 일기 캔버스"
        height={1200}
        onPointerCancel={pointerUp}
        onPointerDown={pointerDown}
        onPointerMove={pointerMove}
        onPointerUp={pointerUp}
        ref={canvasRef}
        style={{ touchAction: tool === "select" || pencilOnly || !fingerDrawing ? "pan-x pan-y" : "none" }}
        width={900}
      />
    </div>
  );
}
