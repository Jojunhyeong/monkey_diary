import { appDb } from "@/db/app-db";
import type { DiaryDraft, DiaryWritingMode } from "@/types/diary";

export const getDraftId = (date: string, mode: DiaryWritingMode) => `${date}:${mode}`;

export const draftRepository = {
  getByDateAndMode(date: string, mode: DiaryWritingMode) {
    return appDb.drafts.get(getDraftId(date, mode));
  },
  save(draft: DiaryDraft) {
    return appDb.drafts.put(draft);
  },
  remove(id: string) {
    return appDb.drafts.delete(id);
  },
};
