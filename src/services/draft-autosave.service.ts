import { draftRepository, getDraftId } from "@/repositories/draft.repository";
import type { DiaryDraft, DiaryEditorSnapshot } from "@/types/diary";

export type AutosaveStatus = "idle" | "saving" | "saved" | "error";

export async function saveDraft(snapshot: DiaryEditorSnapshot): Promise<DiaryDraft> {
  const draft: DiaryDraft = {
    id: getDraftId(snapshot.date, snapshot.writingMode),
    diaryId: snapshot.diaryId,
    date: snapshot.date,
    writingMode: snapshot.writingMode,
    snapshot,
    updatedAt: new Date().toISOString(),
  };
  await draftRepository.save(draft);
  return draft;
}

export function loadDraft(date: string, mode: DiaryEditorSnapshot["writingMode"]) {
  return draftRepository.getByDateAndMode(date, mode);
}
