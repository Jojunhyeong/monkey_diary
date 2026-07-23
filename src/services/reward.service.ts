import { appDb } from "@/db/app-db";
import { achievementDefinitions } from "@/data/achievements";
import { bananaRepository } from "@/repositories/banana.repository";
import { inventoryRepository } from "@/repositories/inventory.repository";
import type { DiaryEntry } from "@/types/diary";
import type {
  AchievementId,
  BananaTransaction,
  Currency,
  InventoryItem,
  RewardReasonCode,
  RewardSourceType,
} from "@/types/economy";
import { emitEconomyChange } from "./economy-events";
import { streakService } from "./streak.service";

interface CurrencyReward {
  reasonCode: RewardReasonCode;
  sourceType: RewardSourceType;
  sourceId: string;
  amount: number;
  currency: Currency;
  description: string;
}

// Local-only rewards can be manipulated by changing device time or IndexedDB.
// Keep this service boundary so authoritative server validation can replace it later.
async function awardCurrency(reward: CurrencyReward) {
  const claimId = `${reward.reasonCode}:${reward.sourceId}`;
  let awarded = false;
  await appDb.transaction("rw", appDb.rewardClaims, appDb.bananaTransactions, async () => {
    if (await bananaRepository.getClaim(claimId)) return;
    const now = new Date().toISOString();
    const transaction: BananaTransaction = {
      id: crypto.randomUUID(),
      currency: reward.currency,
      direction: "earn",
      amount: reward.amount,
      reasonCode: reward.reasonCode,
      description: reward.description,
      sourceType: reward.sourceType,
      sourceId: reward.sourceId,
      createdAt: now,
    };
    await bananaRepository.saveTransaction(transaction);
    await bananaRepository.saveClaim({
      id: claimId,
      reasonCode: reward.reasonCode,
      sourceId: reward.sourceId,
      claimedAt: now,
    });
    awarded = true;
  });
  if (awarded) emitEconomyChange();
  return awarded;
}

async function grantItem(
  claimReason: "first-handwriting" | "first-outfit" | "record-30",
  itemId: string,
) {
  const claimId = `${claimReason}:global`;
  let granted = false;
  await appDb.transaction("rw", appDb.rewardClaims, appDb.inventory, async () => {
    if (await bananaRepository.getClaim(claimId)) return;
    const now = new Date().toISOString();
    const item: InventoryItem = {
      id: crypto.randomUUID(),
      itemId,
      source: "achievement",
      acquiredAt: now,
    };
    await inventoryRepository.save(item);
    await bananaRepository.saveClaim({
      id: claimId,
      reasonCode: claimReason,
      sourceId: "global",
      claimedAt: now,
    });
    granted = true;
  });
  if (granted) emitEconomyChange();
}

async function syncAchievements() {
  const diaries = await appDb.diaries.where("status").equals("published").toArray();
  const streak = await streakService.calculate();
  const hasHandwriting = diaries.some((diary) => diary.writingMode === "handwriting");
  const outfitCount = await appDb.wardrobeLooks.count();
  const values: Record<AchievementId, number> = {
    "first-diary": Math.min(1, diaries.length),
    "first-handwriting": hasHandwriting ? 1 : 0,
    "first-outfit": Math.min(1, outfitCount),
    "streak-3": Math.min(streak.current, 3),
    "streak-7": Math.min(streak.current, 7),
    "record-30": Math.min(streak.totalRecordDays, 30),
  };
  const now = new Date().toISOString();
  await appDb.transaction("rw", appDb.achievements, async () => {
    for (const definition of achievementDefinitions) {
      const existing = await appDb.achievements.get(definition.id);
      const progress = values[definition.id];
      await appDb.achievements.put({
        id: definition.id,
        progress,
        target: definition.target,
        unlockedAt: existing?.unlockedAt ?? (progress >= definition.target ? now : null),
        updatedAt: now,
      });
    }
  });
  if (hasHandwriting) await grantItem("first-handwriting", "handwriting-star-sticker");
  if (outfitCount > 0) await grantItem("first-outfit", "first-outfit-bow");
  if (streak.totalRecordDays >= 30) await grantItem("record-30", "record-30-trophy");
}

export const rewardService = {
  async getBalances() {
    const [banana, goldenBanana] = await Promise.all([
      bananaRepository.getBalance("banana"),
      bananaRepository.getBalance("golden-banana"),
    ]);
    return { banana, goldenBanana };
  },
  listTransactions: bananaRepository.listTransactions,
  async handleDiaryPublished(diary: DiaryEntry, isNew: boolean) {
    if (isNew) {
      await awardCurrency({
        reasonCode: "diary-created",
        sourceType: "diary",
        sourceId: diary.id,
        amount: 5,
        currency: "banana",
        description: "일기 최초 작성",
      });
    }
    if (diary.mood) {
      await awardCurrency({
        reasonCode: "mood-first-recorded",
        sourceType: "achievement",
        sourceId: "global",
        amount: 1,
        currency: "banana",
        description: "첫 감정 기록",
      });
    }
    if (diary.writingMode === "handwriting") {
      await grantItem("first-handwriting", "handwriting-star-sticker");
    }
    const streak = await streakService.calculate();
    if (streak.current >= 3) {
      await awardCurrency({
        reasonCode: "streak-3",
        sourceType: "streak",
        sourceId: "global",
        amount: 5,
        currency: "banana",
        description: "3일 연속 기록",
      });
    }
    if (streak.current >= 7) {
      await awardCurrency({
        reasonCode: "streak-7",
        sourceType: "streak",
        sourceId: "global",
        amount: 1,
        currency: "golden-banana",
        description: "7일 연속 기록",
      });
    }
    if (streak.totalRecordDays >= 30) await grantItem("record-30", "record-30-trophy");
    await syncAchievements();
  },
  async handleOutfitWorn(wearRecordId: string, date: string, isFirstLook: boolean) {
    await awardCurrency({
      reasonCode: "outfit-created",
      sourceType: "outfit",
      sourceId: date,
      amount: 3,
      currency: "banana",
      description: "오늘의 코디 최초 등록",
    });
    if (isFirstLook) await grantItem("first-outfit", "first-outfit-bow");
    const record = await appDb.outfitWearRecords.get(wearRecordId);
    if (record) await appDb.outfitWearRecords.put({ ...record, rewardClaimed: true });
    await syncAchievements();
  },
  syncAchievements,
};
