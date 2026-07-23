"use client";

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Redo2,
  Type,
  Underline,
  Undo2,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { sanitizeDiaryHtml } from "@/lib/sanitize-html";
import type { TypedDocument } from "@/types/diary";

const colors = ["#4d3426", "#c05c48", "#50705a", "#546b98"];
const sizes = [
  { label: "작게", value: "14px" },
  { label: "보통", value: "17px" },
  { label: "크게", value: "21px" },
];

export function TypingDiaryEditor({
  title,
  documentValue,
  onTitleChange,
  onDocumentChange,
}: {
  title: string;
  documentValue: TypedDocument;
  onTitleChange: (value: string) => void;
  onDocumentChange: (value: TypedDocument) => void;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const lastHtmlRef = useRef(documentValue.html);

  useEffect(() => {
    if (!editorRef.current || documentValue.html === lastHtmlRef.current) return;
    editorRef.current.innerHTML = sanitizeDiaryHtml(documentValue.html);
    lastHtmlRef.current = documentValue.html;
  }, [documentValue.html]);

  const commit = () => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.querySelectorAll("font").forEach((font) => {
      const span = window.document.createElement("span");
      const size = font.getAttribute("size");
      const color = font.getAttribute("color");
      if (size) span.style.fontSize = size === "2" ? "14px" : size === "4" ? "21px" : "17px";
      if (color) span.style.color = color;
      span.innerHTML = font.innerHTML;
      font.replaceWith(span);
    });
    const html = sanitizeDiaryHtml(editor.innerHTML);
    lastHtmlRef.current = html;
    if (editor.innerHTML !== html) editor.innerHTML = html;
    onDocumentChange({
      version: 1,
      html,
      plainText: editor.innerText.slice(0, 12000),
    });
  };

  const command = (name: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(name, false, value);
    commit();
  };

  return (
    <section className="typing-editor" aria-label="타이핑 일기 편집기">
      <input
        aria-label="일기 제목"
        className="diary-title-input"
        maxLength={80}
        onChange={(event) => onTitleChange(event.target.value)}
        placeholder="오늘의 제목을 적어주세요"
        value={title}
      />
      <div aria-label="글자 서식" className="typing-toolbar" role="toolbar">
        <button aria-label="실행 취소" onClick={() => command("undo")} type="button"><Undo2 /></button>
        <button aria-label="다시 실행" onClick={() => command("redo")} type="button"><Redo2 /></button>
        <span />
        <button aria-label="굵게" onClick={() => command("bold")} type="button"><Bold /></button>
        <button aria-label="기울임" onClick={() => command("italic")} type="button"><Italic /></button>
        <button aria-label="밑줄" onClick={() => command("underline")} type="button"><Underline /></button>
        <select aria-label="글자 크기" defaultValue="17px" onChange={(event) => command("fontSize", event.target.value === "14px" ? "2" : event.target.value === "21px" ? "4" : "3")}>
          {sizes.map((size) => <option key={size.value} value={size.value}>{size.label}</option>)}
        </select>
        <div className="text-colors" aria-label="글자 색상">
          {colors.map((color) => (
            <button
              aria-label={`${color} 글자 색상`}
              key={color}
              onClick={() => command("foreColor", color)}
              style={{ "--text-color": color } as React.CSSProperties}
              type="button"
            />
          ))}
        </div>
        <span />
        <button aria-label="왼쪽 정렬" onClick={() => command("justifyLeft")} type="button"><AlignLeft /></button>
        <button aria-label="가운데 정렬" onClick={() => command("justifyCenter")} type="button"><AlignCenter /></button>
        <button aria-label="오른쪽 정렬" onClick={() => command("justifyRight")} type="button"><AlignRight /></button>
        <Type aria-hidden="true" className="toolbar-decoration" />
      </div>
      <div className="paper-editor">
        {!documentValue.plainText && <span className="editor-placeholder">오늘 있었던 일을 천천히 적어보세요…</span>}
        <div
          aria-label="일기 본문"
          className="content-editable"
          contentEditable
          onBlur={commit}
          onInput={commit}
          ref={editorRef}
          role="textbox"
          suppressContentEditableWarning
        />
      </div>
      <div className="character-count">{documentValue.plainText.length.toLocaleString()} / 12,000자</div>
    </section>
  );
}
