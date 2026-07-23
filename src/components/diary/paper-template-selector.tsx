"use client";

import type { PaperBackground } from "@/types/diary";

const templates: Array<{ value: PaperBackground; label: string }> = [
  { value: "plain", label: "무지" },
  { value: "lined", label: "줄노트" },
  { value: "grid", label: "모눈" },
  { value: "dotted", label: "도트" },
  { value: "dated", label: "날짜 용지" },
];

export function PaperTemplateSelector({
  value,
  onChange,
}: {
  value: PaperBackground;
  onChange: (value: PaperBackground) => void;
}) {
  return (
    <label className="paper-template-select">
      <span>종이</span>
      <select onChange={(event) => onChange(event.target.value as PaperBackground)} value={value}>
        {templates.map((template) => (
          <option key={template.value} value={template.value}>{template.label}</option>
        ))}
      </select>
    </label>
  );
}
