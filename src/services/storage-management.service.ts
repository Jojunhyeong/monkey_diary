import { appDb } from "@/db/app-db";

export interface StorageSummary {
  diaryCount: number;
  handwritingPageCount: number;
  photoCount: number;
  appDataBytes: number;
  browserUsageBytes: number | null;
  browserQuotaBytes: number | null;
  largestCategory: string;
}

function jsonBytes(value: unknown) {
  return new Blob([JSON.stringify(value)]).size;
}

export async function getStorageSummary(): Promise<StorageSummary> {
  const [diaries, handwriting, media, tables] = await Promise.all([
    appDb.diaries.count(),
    appDb.handwritingDocuments.toArray(),
    appDb.media.toArray(),
    Promise.all(appDb.tables.filter((table) => table.name !== "media").map((table) => table.toArray())),
  ]);
  const mediaBytes = media.reduce((sum, item) => sum + item.blob.size, 0);
  const handwritingBytes = jsonBytes(handwriting);
  const recordsBytes = tables.reduce((sum, records) => sum + jsonBytes(records), 0);
  const estimate = "storage" in navigator ? await navigator.storage.estimate() : {};
  const categories = [
    ["사진", mediaBytes],
    ["수기 문서", handwritingBytes],
    ["기타 기록", Math.max(0, recordsBytes - handwritingBytes)],
  ] as const;
  const largestCategory = [...categories].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "없음";
  return {
    diaryCount: diaries,
    handwritingPageCount: handwriting.reduce((sum, document) => sum + document.pages.length, 0),
    photoCount: media.filter((item) => item.kind === "photo").length,
    appDataBytes: mediaBytes + recordsBytes,
    browserUsageBytes: estimate.usage ?? null,
    browserQuotaBytes: estimate.quota ?? null,
    largestCategory,
  };
}

export async function deleteOriginalOutfitPhotos() {
  const looks = await appDb.wardrobeLooks.toArray();
  const ids = looks.map((look) => look.originalImageId).filter((id): id is string => Boolean(id));
  await appDb.transaction("rw", appDb.wardrobeLooks, appDb.media, async () => {
    await appDb.media.bulkDelete(ids);
    await appDb.wardrobeLooks.bulkPut(
      looks.map((look) => ({ ...look, originalImageId: null, updatedAt: new Date().toISOString() })),
    );
  });
  return ids.length;
}

export async function clearUnusedDrafts() {
  const count = (await appDb.drafts.count()) + (await appDb.outfitAnalysisDrafts.count());
  await appDb.transaction("rw", appDb.drafts, appDb.outfitAnalysisDrafts, async () => {
    await appDb.drafts.clear();
    await appDb.outfitAnalysisDrafts.clear();
  });
  return count;
}

export async function clearAppCaches() {
  if (!("caches" in window)) return 0;
  const keys = await caches.keys();
  const results = await Promise.all(keys.map((key) => caches.delete(key)));
  return results.filter(Boolean).length;
}

export async function clearAllLocalData() {
  await appDb.transaction("rw", appDb.tables, async () => {
    for (const table of appDb.tables) await table.clear();
  });
}

