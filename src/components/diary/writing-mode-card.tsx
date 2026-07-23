import { Keyboard, PencilLine } from "lucide-react";
import Link from "next/link";
import type { DiaryWritingMode } from "@/types/diary";

const modeContent = {
  typing: {
    title: "타이핑으로 쓰기",
    description: "키보드로 빠르게 오늘을 기록해요.",
    href: "/diary/new?mode=typing",
    icon: Keyboard,
  },
  handwriting: {
    title: "손으로 쓰기",
    description: "Apple Pencil로 종이처럼 직접 기록해요.",
    href: "/diary/new?mode=handwriting",
    icon: PencilLine,
  },
} as const;

export function WritingModeCard({ mode }: { mode: DiaryWritingMode }) {
  const content = modeContent[mode];
  const Icon = content.icon;
  return (
    <Link className={`writing-mode writing-mode--${mode}`} href={content.href}>
      <span className="mode-icon"><Icon aria-hidden="true" /></span>
      <span>
        <strong>{content.title}</strong>
        <small>{content.description}</small>
      </span>
      <span aria-hidden="true" className="mode-arrow">→</span>
    </Link>
  );
}
