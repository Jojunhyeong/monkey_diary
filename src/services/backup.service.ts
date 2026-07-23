import { z } from "zod";
import { appDb } from "@/db/app-db";
import {
  ONBOARDING_STORAGE_KEY,
} from "@/services/onboarding.service";
import { SETTINGS_STORAGE_KEY } from "@/stores/settings-store";

export const BACKUP_SCHEMA_VERSION = 4;
export const BACKUP_APP_VERSION = "0.5.0";

const recordNames = [
  "diaries",
  "handwritingDocuments",
  "wardrobeLooks",
  "outfitWearRecords",
  "outfitAnalysisDrafts",
  "bananaTransactions",
  "drafts",
  "inventory",
  "monkeyProfiles",
  "rewardClaims",
  "achievements",
] as const;

const storedRecordSchema = z.object({ id: z.string().min(1) }).passthrough();
const diaryRecordSchema = storedRecordSchema.extend({
  status: z.enum(["draft", "published"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  writingMode: z.enum(["typing", "handwriting"]),
  title: z.string(),
  photoMediaIds: z.array(z.string()),
  stickerIds: z.array(z.string()),
});
const handwritingRecordSchema = storedRecordSchema.extend({
  diaryId: z.string().min(1),
  version: z.literal(1),
  width: z.number().positive(),
  height: z.number().positive(),
  pages: z.array(
    z.object({
      id: z.string().min(1),
      backgroundType: z.enum(["plain", "lined", "grid", "dotted", "dated"]),
      strokes: z.array(z.unknown()),
      elements: z.array(z.unknown()),
      order: z.number().int().nonnegative(),
    }).passthrough(),
  ).min(1),
});
const transactionRecordSchema = storedRecordSchema.extend({
  currency: z.enum(["banana", "golden-banana"]),
  direction: z.enum(["earn", "spend"]),
  amount: z.number().positive(),
  reasonCode: z.string().min(1),
  sourceType: z.string().min(1),
  sourceId: z.string().min(1),
});

const backupRecordsSchema = z.object({
  diaries: z.array(diaryRecordSchema),
  handwritingDocuments: z.array(handwritingRecordSchema),
  wardrobeLooks: z.array(storedRecordSchema),
  outfitWearRecords: z.array(storedRecordSchema),
  outfitAnalysisDrafts: z.array(storedRecordSchema),
  bananaTransactions: z.array(transactionRecordSchema),
  drafts: z.array(storedRecordSchema),
  inventory: z.array(storedRecordSchema.extend({ itemId: z.string().min(1) })),
  monkeyProfiles: z.array(storedRecordSchema.extend({
    name: z.string().min(1).max(12),
    equipped: z.record(z.string(), z.string().nullable()),
  })),
  rewardClaims: z.array(storedRecordSchema),
  achievements: z.array(storedRecordSchema),
});

const backupMediaSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(["photo", "thumbnail"]),
  name: z.string(),
  mimeType: z.string(),
  dataUrl: z.string().startsWith("data:"),
  width: z.number().nonnegative(),
  height: z.number().nonnegative(),
  createdAt: z.string(),
});

export const backupArchiveSchema = z.object({
  schemaVersion: z.literal(BACKUP_SCHEMA_VERSION),
  appVersion: z.string().min(1),
  exportedAt: z.string(),
  metadata: z.object({
    appName: z.literal("원숭이 다이어리"),
    recordCount: z.number().nonnegative(),
    mediaCount: z.number().nonnegative(),
    note: z.string(),
  }),
  records: backupRecordsSchema,
  media: z.array(backupMediaSchema),
  settings: z.object({
    preferences: z.string().nullable().refine((value) => {
      if (value === null) return true;
      try {
        const parsed: unknown = JSON.parse(value);
        return z.object({
          state: z.object({ version: z.literal(1) }).passthrough(),
          version: z.number().optional(),
        }).safeParse(parsed).success;
      } catch {
        return false;
      }
    }, "설정 데이터 형식이 올바르지 않아요."),
    onboarding: z.literal("complete").nullable(),
  }),
});

export type BackupArchive = z.infer<typeof backupArchiveSchema>;
export type RestoreMode = "merge" | "replace";

function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("사진 데이터를 백업 파일로 변환하지 못했어요."));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(blob);
  });
}

function dataUrlToBlob(dataUrl: string) {
  const comma = dataUrl.indexOf(",");
  if (comma < 0) throw new Error("백업 이미지 형식이 올바르지 않아요.");
  const header = dataUrl.slice(0, comma);
  const mimeType = header.match(/^data:([^;]+)/)?.[1] ?? "application/octet-stream";
  const encoded = dataUrl.slice(comma + 1);
  const binary = header.includes(";base64") ? atob(encoded) : decodeURIComponent(encoded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return new Blob([bytes], { type: mimeType });
}

export async function createBackupArchive(): Promise<BackupArchive> {
  await appDb.open();
  const entries = await Promise.all(
    recordNames.map(async (name) => [name, await appDb.table(name).toArray()] as const),
  );
  const records = Object.fromEntries(entries) as BackupArchive["records"];
  const rawMedia = await appDb.media.toArray();
  const media = await Promise.all(
    rawMedia.map(async ({ blob, ...item }) => ({
      ...item,
      dataUrl: await blobToDataUrl(blob),
    })),
  );
  const recordCount = Object.values(records).reduce((sum, items) => sum + items.length, 0);
  return backupArchiveSchema.parse({
    schemaVersion: BACKUP_SCHEMA_VERSION,
    appVersion: BACKUP_APP_VERSION,
    exportedAt: new Date().toISOString(),
    metadata: {
      appName: "원숭이 다이어리",
      recordCount,
      mediaCount: media.length,
      note: "이미지는 JSON 내부 data URL로 보관됩니다. 파일을 직접 편집하지 마세요.",
    },
    records,
    media,
    settings: {
      preferences: window.localStorage.getItem(SETTINGS_STORAGE_KEY),
      onboarding: window.localStorage.getItem(ONBOARDING_STORAGE_KEY),
    },
  });
}

export function archiveToBlob(archive: BackupArchive) {
  return new Blob([JSON.stringify(archive)], { type: "application/json;charset=utf-8" });
}

export function downloadBackup(archive: BackupArchive, prefix = "monkey-diary-backup") {
  const url = URL.createObjectURL(archiveToBlob(archive));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${prefix}-${archive.exportedAt.slice(0, 10)}.json`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function parseBackupFile(file: File): Promise<BackupArchive> {
  if (file.size > 200 * 1024 * 1024) throw new Error("백업 파일은 200MB 이하만 복원할 수 있어요.");
  let raw: unknown;
  try {
    raw = JSON.parse(await file.text());
  } catch {
    throw new Error("JSON 형식의 원숭이 다이어리 백업 파일이 아니에요.");
  }
  const result = backupArchiveSchema.safeParse(raw);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    throw new Error(`백업 파일 검증에 실패했어요: ${firstIssue?.path.join(".") || "형식 오류"}`);
  }
  return result.data;
}

export async function restoreBackup(archive: BackupArchive, mode: RestoreMode) {
  const validated = backupArchiveSchema.parse(archive);
  const media = validated.media.map(({ dataUrl, ...item }) => ({
    ...item,
    blob: dataUrlToBlob(dataUrl),
  }));
  const tables = [...recordNames.map((name) => appDb.table(name)), appDb.media];
  await appDb.transaction("rw", tables, async () => {
    if (mode === "replace") {
      for (const table of tables) await table.clear();
    }
    for (const name of recordNames) {
      const rows = validated.records[name];
      if (rows.length) await appDb.table(name).bulkPut(rows);
    }
    if (media.length) await appDb.media.bulkPut(media);
  });
  if (validated.settings.preferences) {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, validated.settings.preferences);
  }
  if (validated.settings.onboarding) {
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, validated.settings.onboarding);
  }
}
