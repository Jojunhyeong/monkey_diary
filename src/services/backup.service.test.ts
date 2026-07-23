import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { appDb } from "@/db/app-db";
import {
  BACKUP_SCHEMA_VERSION,
  archiveToBlob,
  backupArchiveSchema,
  parseBackupFile,
  restoreBackup,
  type BackupArchive,
} from "@/services/backup.service";

function archive(): BackupArchive {
  return {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    appVersion: "0.5.0",
    exportedAt: "2026-07-24T00:00:00.000Z",
    metadata: {
      appName: "원숭이 다이어리",
      recordCount: 1,
      mediaCount: 0,
      note: "test",
    },
    records: {
      diaries: [{
        id: "restored",
        status: "published",
        date: "2026-07-24",
        writingMode: "typing",
        title: "복원된 일기",
        typedDocument: { version: 1, html: "", plainText: "" },
        handwritingDocumentId: null,
        thumbnailMediaId: null,
        photoMediaIds: [],
        mood: null,
        weather: null,
        stickerIds: [],
        outfitId: null,
        createdAt: "2026-07-24T00:00:00.000Z",
        updatedAt: "2026-07-24T00:00:00.000Z",
        rewardClaimed: true,
      }],
      handwritingDocuments: [],
      wardrobeLooks: [],
      outfitWearRecords: [],
      outfitAnalysisDrafts: [],
      bananaTransactions: [],
      drafts: [],
      inventory: [],
      monkeyProfiles: [],
      rewardClaims: [],
      achievements: [],
    },
    media: [],
    settings: { preferences: null, onboarding: null },
  };
}

beforeEach(async () => {
  appDb.close();
  await appDb.delete();
  await appDb.open();
});

afterAll(async () => {
  appDb.close();
  await appDb.delete();
});

describe("백업 검증과 복원", () => {
  it("버전과 필수 필드를 검증한다", () => {
    expect(backupArchiveSchema.safeParse(archive()).success).toBe(true);
    expect(
      backupArchiveSchema.safeParse({ ...archive(), schemaVersion: 99 }).success,
    ).toBe(false);
  });

  it("백업 아카이브를 JSON Blob으로 직렬화한다", async () => {
    const blob = archiveToBlob(archive());
    expect(blob.type).toContain("application/json");
    expect(JSON.parse(await blob.text()).records.diaries[0].id).toBe("restored");
  });

  it("잘못된 JSON 파일을 거부한다", async () => {
    const file = new File(["not-json"], "broken.json", { type: "application/json" });
    await expect(parseBackupFile(file)).rejects.toThrow("JSON 형식");
  });

  it("검증된 기록을 IndexedDB에 복원한다", async () => {
    await restoreBackup(archive(), "merge");
    expect((await appDb.diaries.get("restored"))?.title).toBe("복원된 일기");
  });
});
