"use client";

import { useEffect, useState } from "react";
import { diaryService } from "@/services/diary.service";
import type { DiaryWritingMode } from "@/types/diary";
import { DiaryEditor } from "./diary-editor";

export function DiaryEditLoader({ id }: { id: string }) {
  const [mode, setMode] = useState<DiaryWritingMode | null>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    void diaryService.get(id).then((result) => {
      if (result) setMode(result.diary.writingMode);
      else setMissing(true);
    });
  }, [id]);
  if (missing) return <div className="diary-page diary-empty"><h1>수정할 일기를 찾을 수 없어요.</h1></div>;
  if (!mode) return <div className="diary-loading"><span>🍌</span><p>편집기를 준비하고 있어요…</p></div>;
  return <DiaryEditor diaryId={id} mode={mode} />;
}
