import { appDb } from "@/db/app-db";
import type { DiaryEntry, DiaryMood, DiaryWritingMode } from "@/types/diary";

export interface DiaryListFilter {
  writingMode?: DiaryWritingMode | "all";
  mood?: DiaryMood | "all";
}

export const diaryRepository = {
  getById(id: string) {
    return appDb.diaries.get(id);
  },
  async list(filter: DiaryListFilter = {}) {
    const diaries = await appDb.diaries.orderBy("date").reverse().toArray();
    return diaries.filter(
      (diary) =>
        diary.status === "published" &&
        (!filter.writingMode ||
          filter.writingMode === "all" ||
          diary.writingMode === filter.writingMode) &&
        (!filter.mood || filter.mood === "all" || diary.mood === filter.mood),
    );
  },
  save(diary: DiaryEntry) {
    return appDb.diaries.put(diary);
  },
  remove(id: string) {
    return appDb.diaries.delete(id);
  },
};
