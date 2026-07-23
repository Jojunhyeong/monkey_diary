import { DiaryEditor } from "@/components/diary/diary-editor";
import { WritingModeSelector } from "@/components/diary/writing-mode-selector";
import type { DiaryWritingMode } from "@/types/diary";

export default async function NewDiaryPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const { mode } = await searchParams;
  if (!mode) return <WritingModeSelector />;
  if (mode !== "typing" && mode !== "handwriting") {
    return <WritingModeSelector invalidMode />;
  }
  return <DiaryEditor mode={mode as DiaryWritingMode} />;
}
