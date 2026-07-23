import { appDb } from "@/db/app-db";
import { diaryRepository } from "@/repositories/diary.repository";
import { draftRepository } from "@/repositories/draft.repository";
import { handwritingRepository } from "@/repositories/handwriting.repository";
import type { DiaryEditorSnapshot, DiaryEntry, PaperBackground } from "@/types/diary";
import { localDateKey } from "@/lib/date-key";
import { emitDiaryEvent } from "./diary-events";
import { rewardService } from "./reward.service";

export const createBlankSnapshot = (
  writingMode: DiaryEditorSnapshot["writingMode"],
  diaryId = crypto.randomUUID(),
  defaultPaper: PaperBackground = "lined",
): DiaryEditorSnapshot => {
  const date = localDateKey();
  const now = new Date().toISOString();
  const handwritingId = crypto.randomUUID();
  return {
    diaryId,
    date,
    writingMode,
    title: "",
    mood: null,
    weather: null,
    stickerIds: [],
    photoMediaIds: [],
    typedDocument:
      writingMode === "typing" ? { version: 1, html: "", plainText: "" } : null,
    handwritingDocument:
      writingMode === "handwriting"
        ? {
            id: handwritingId,
            diaryId,
            version: 1,
            width: 900,
            height: 1200,
            pages: [
              {
                id: crypto.randomUUID(),
                backgroundType: defaultPaper,
                strokes: [],
                elements: [],
                order: 0,
              },
            ],
            thumbnailMediaId: null,
            createdAt: now,
            updatedAt: now,
          }
        : null,
    outfitId: null,
  };
};

export const diaryService = {
  list: diaryRepository.list,
  async getBananaBalance() {
    return (await rewardService.getBalances()).banana;
  },
  async get(id: string) {
    const diary = await diaryRepository.getById(id);
    if (!diary) return undefined;
    const handwritingDocument = diary.handwritingDocumentId
      ? await handwritingRepository.getById(diary.handwritingDocumentId)
      : null;
    return { diary, handwritingDocument: handwritingDocument ?? null };
  },
  async getSnapshot(id: string): Promise<DiaryEditorSnapshot | undefined> {
    const result = await this.get(id);
    if (!result) return undefined;
    const safeHandwritingDocument =
      result.diary.writingMode === "handwriting" &&
      (!result.handwritingDocument ||
        !Array.isArray(result.handwritingDocument.pages) ||
        result.handwritingDocument.pages.length === 0)
        ? createBlankSnapshot("handwriting", result.diary.id).handwritingDocument
        : result.handwritingDocument;
    return {
      diaryId: result.diary.id,
      date: result.diary.date,
      writingMode: result.diary.writingMode,
      title: result.diary.title,
      mood: result.diary.mood,
      weather: result.diary.weather,
      stickerIds: result.diary.stickerIds,
      photoMediaIds: result.diary.photoMediaIds,
      typedDocument: result.diary.typedDocument,
      handwritingDocument: safeHandwritingDocument,
      outfitId: result.diary.outfitId,
    };
  },
  async publish(snapshot: DiaryEditorSnapshot, thumbnailMediaId: string | null) {
    const existing = await diaryRepository.getById(snapshot.diaryId);
    const now = new Date().toISOString();
    const diary: DiaryEntry = {
      id: snapshot.diaryId,
      status: "published",
      date: snapshot.date,
      writingMode: snapshot.writingMode,
      title: snapshot.title.trim() || "제목 없는 하루",
      typedDocument: snapshot.writingMode === "typing" ? snapshot.typedDocument : null,
      handwritingDocumentId:
        snapshot.writingMode === "handwriting" ? snapshot.handwritingDocument?.id ?? null : null,
      thumbnailMediaId,
      photoMediaIds: snapshot.photoMediaIds,
      mood: snapshot.mood,
      weather: snapshot.weather,
      stickerIds: snapshot.stickerIds,
      outfitId: snapshot.outfitId,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      rewardClaimed: true,
    };

    await appDb.transaction(
      "rw",
      appDb.diaries,
      appDb.handwritingDocuments,
      appDb.drafts,
      async () => {
        if (snapshot.handwritingDocument) {
          await handwritingRepository.save({
            ...snapshot.handwritingDocument,
            thumbnailMediaId,
            updatedAt: now,
          });
        }
        await diaryRepository.save(diary);
        await draftRepository.remove(`${snapshot.date}:${snapshot.writingMode}`);
      },
    );
    await rewardService.handleDiaryPublished(diary, !existing);

    emitDiaryEvent({
      type: existing ? "diary.updated" : "diary.created",
      diaryId: diary.id,
      occurredAt: now,
    });
    return diary;
  },
  async remove(id: string) {
    const diary = await diaryRepository.getById(id);
    if (!diary) return;
    await appDb.transaction("rw", appDb.diaries, appDb.handwritingDocuments, async () => {
      await diaryRepository.remove(id);
      if (diary.handwritingDocumentId) {
        await handwritingRepository.remove(diary.handwritingDocumentId);
      }
    });
    emitDiaryEvent({ type: "diary.deleted", diaryId: id, occurredAt: new Date().toISOString() });
  },
};
