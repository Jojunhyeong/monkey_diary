"use client";

import { useCallback, useEffect, useState } from "react";
import { diaryBrowserEventName } from "@/services/diary-events";
import { diaryService } from "@/services/diary.service";
import type { DiaryEntry, DiaryMood, DiaryWritingMode } from "@/types/diary";

export function useDiaries(filter?: {
  writingMode?: DiaryWritingMode | "all";
  mood?: DiaryMood | "all";
}) {
  const [diaries, setDiaries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const mood = filter?.mood;
  const writingMode = filter?.writingMode;

  useEffect(() => {
    let active = true;
    const loadFromDb = () => {
      void diaryService.list({ mood, writingMode }).then((result) => {
        if (!active) return;
        setDiaries(result);
        setLoading(false);
      });
    };
    const initial = window.setTimeout(loadFromDb, 0);
    window.addEventListener(diaryBrowserEventName, loadFromDb);
    return () => {
      active = false;
      window.clearTimeout(initial);
      window.removeEventListener(diaryBrowserEventName, loadFromDb);
    };
  }, [mood, writingMode]);

  const refresh = useCallback(async () => {
    const result = await diaryService.list({ mood, writingMode });
    setDiaries(result);
    setLoading(false);
  }, [mood, writingMode]);

  return { diaries, loading, refresh };
}
