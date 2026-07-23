import Dexie, { type EntityTable } from "dexie";
import type {
  DiaryDraft,
  DiaryEntry,
  HandwritingDocument,
  MediaAsset,
} from "@/types/diary";
import type {
  AchievementProgress,
  BananaTransaction,
  InventoryItem,
  MonkeyProfile,
  RewardClaim,
} from "@/types/economy";
import type {
  OutfitAnalysisDraft,
  OutfitWearRecord,
  WardrobeLook,
} from "@/types/outfit";

class MonkeyDiaryDatabase extends Dexie {
  diaries!: EntityTable<DiaryEntry, "id">;
  handwritingDocuments!: EntityTable<HandwritingDocument, "id">;
  wardrobeLooks!: EntityTable<WardrobeLook, "id">;
  outfitWearRecords!: EntityTable<OutfitWearRecord, "id">;
  outfitAnalysisDrafts!: EntityTable<OutfitAnalysisDraft, "id">;
  bananaTransactions!: EntityTable<BananaTransaction, "id">;
  media!: EntityTable<MediaAsset, "id">;
  drafts!: EntityTable<DiaryDraft, "id">;
  inventory!: EntityTable<InventoryItem, "id">;
  monkeyProfiles!: EntityTable<MonkeyProfile, "id">;
  rewardClaims!: EntityTable<RewardClaim, "id">;
  achievements!: EntityTable<AchievementProgress, "id">;

  constructor() {
    super("monkey-diary");
    this.version(1).stores({
      diaries: "id, date, writingMode, updatedAt",
      handwritingDocuments: "id, diaryId, updatedAt",
      outfits: "id, date, createdAt",
      bananaTransactions: "id, type, createdAt",
    });
    this.version(2).stores({
      diaries: "id, status, date, writingMode, mood, updatedAt",
      handwritingDocuments: "id, diaryId, updatedAt",
      outfits: "id, date, createdAt",
      bananaTransactions: "id, type, diaryId, createdAt",
      media: "id, kind, createdAt",
      drafts: "id, diaryId, date, writingMode, updatedAt",
    });
    this.version(3).stores({
      diaries: "id, status, date, writingMode, mood, outfitId, updatedAt",
      handwritingDocuments: "id, diaryId, updatedAt",
      outfits: null,
      wardrobeLooks: "id, source, season, *tags, *dominantColors, wornCount, lastWornAt, updatedAt",
      outfitWearRecords: "id, lookId, date, [lookId+date], rewardClaimed, createdAt",
      outfitAnalysisDrafts: "id, updatedAt",
      bananaTransactions: "id, type, diaryId, outfitWearRecordId, createdAt",
      media: "id, kind, createdAt",
      drafts: "id, diaryId, date, writingMode, updatedAt",
    });
    this.version(4)
      .stores({
        diaries: "id, status, date, writingMode, mood, outfitId, updatedAt",
        handwritingDocuments: "id, diaryId, updatedAt",
        wardrobeLooks: "id, source, season, *tags, *dominantColors, wornCount, lastWornAt, updatedAt",
        outfitWearRecords: "id, lookId, date, [lookId+date], rewardClaimed, createdAt",
        outfitAnalysisDrafts: "id, updatedAt",
        bananaTransactions: "id, currency, direction, reasonCode, sourceType, sourceId, createdAt",
        inventory: "id, &itemId, source, acquiredAt",
        monkeyProfiles: "id, updatedAt",
        rewardClaims: "id, reasonCode, sourceId, claimedAt",
        achievements: "id, unlockedAt, updatedAt",
        media: "id, kind, createdAt",
        drafts: "id, diaryId, date, writingMode, updatedAt",
      })
      .upgrade(async (transaction) => {
        interface LegacyTransaction {
          id: string;
          type?: "earn" | "spend";
          direction?: "earn" | "spend";
          currency?: "banana" | "golden-banana";
          amount: number;
          reason?: string;
          description?: string;
          diaryId?: string;
          outfitWearRecordId?: string;
          createdAt: string;
        }
        const transactionTable = transaction.table<LegacyTransaction, string>("bananaTransactions");
        const rewardClaimTable = transaction.table<RewardClaim, string>("rewardClaims");
        const wearRecordTable = transaction.table<OutfitWearRecord, string>("outfitWearRecords");
        const legacyTransactions = await transactionTable.toArray();
        for (const item of legacyTransactions) {
          const wearRecord = item.outfitWearRecordId
            ? await wearRecordTable.get(item.outfitWearRecordId)
            : undefined;
          const reasonCode = item.diaryId
            ? "diary-created"
            : wearRecord
              ? "outfit-created"
              : "legacy-reward";
          const sourceType = item.diaryId ? "diary" : wearRecord ? "outfit" : "migration";
          const sourceId = item.diaryId ?? wearRecord?.date ?? item.id;
          await transaction
            .table<BananaTransaction, string>("bananaTransactions")
            .put({
              id: item.id,
              currency: item.currency ?? "banana",
              direction: item.direction ?? item.type ?? "earn",
              amount: item.amount,
              reasonCode,
              description: item.description ?? item.reason ?? "이전 단계 보상",
              sourceType,
              sourceId,
              createdAt: item.createdAt,
            });
          if (reasonCode !== "legacy-reward") {
            await rewardClaimTable.put({
              id: `${reasonCode}:${sourceId}`,
              reasonCode,
              sourceId,
              claimedAt: item.createdAt,
            });
          }
        }
      });
  }
}

export const appDb = new MonkeyDiaryDatabase();
