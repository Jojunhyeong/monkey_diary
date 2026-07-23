import { appDb } from "@/db/app-db";
import { outfitRepository } from "@/repositories/outfit.repository";
import { mediaRepository } from "@/repositories/media.repository";
import type {
  AvatarParts,
  OutfitAnalysisDraft,
  OutfitSource,
  WardrobeLook,
} from "@/types/outfit";
import { emitOutfitEvent } from "./outfit-events";
import { rewardService } from "./reward.service";

export const outfitService = {
  listLooks: outfitRepository.listLooks,
  getAnalysisDraft: outfitRepository.getAnalysisDraft,
  saveAnalysisDraft(draft: OutfitAnalysisDraft) {
    return outfitRepository.saveAnalysisDraft(draft);
  },
  clearAnalysisDraft: outfitRepository.clearAnalysisDraft,
  async getLook(id: string) {
    const look = await outfitRepository.getLook(id);
    if (!look) return undefined;
    const wearRecords = await outfitRepository.listWearRecords(id);
    return { look, wearRecords };
  },
  async getWearRecordWithLook(id: string) {
    const wearRecord = await outfitRepository.getWearRecord(id);
    if (!wearRecord) return undefined;
    const look = await outfitRepository.getLook(wearRecord.lookId);
    return look ? { wearRecord, look } : undefined;
  },
  async saveNewLook(draft: OutfitAnalysisDraft, date: string) {
    const now = new Date().toISOString();
    const lookId = crypto.randomUUID();
    const look: WardrobeLook = {
      id: lookId,
      originalImageId: draft.imageMediaId,
      analysis: draft.result,
      avatarParts: draft.avatarParts,
      source: draft.source,
      season: draft.result.season,
      tags: draft.result.styleTags,
      dominantColors: [
        draft.avatarParts.topColor,
        draft.avatarParts.bottomColor,
        draft.avatarParts.shoesColor,
      ],
      wornCount: 0,
      lastWornAt: date,
      createdAt: now,
      updatedAt: now,
    };
    const hadAnyLooks = (await appDb.wardrobeLooks.count()) > 0;
    await outfitRepository.saveLook(look);
    const wearRecord = await this.wearLook(lookId, date, draft.source);
    await outfitRepository.clearAnalysisDraft();
    if (!hadAnyLooks) {
      await rewardService.handleOutfitWorn(wearRecord.id, date, true);
    }
    emitOutfitEvent({ type: "outfit.created", lookId, wearRecordId: wearRecord.id, occurredAt: now });
    return { look: { ...look, wornCount: 1 }, wearRecord };
  },
  async updateAvatarParts(id: string, avatarParts: AvatarParts) {
    const look = await outfitRepository.getLook(id);
    if (!look) throw new Error("코디를 찾을 수 없어요.");
    const updated = { ...look, avatarParts, updatedAt: new Date().toISOString() };
    await outfitRepository.saveLook(updated);
    emitOutfitEvent({ type: "outfit.updated", lookId: id, occurredAt: updated.updatedAt });
    return updated;
  },
  async wearLook(lookId: string, date: string, source: OutfitSource = "reused") {
    const existing = await outfitRepository.getWearRecordByLookAndDate(lookId, date);
    if (existing) return existing;
    const look = await outfitRepository.getLook(lookId);
    if (!look) throw new Error("코디를 찾을 수 없어요.");
    const now = new Date().toISOString();
    const rewardedOnDate = await appDb.outfitWearRecords.where("date").equals(date).and((record) => record.rewardClaimed).first();
    const record = {
      id: crypto.randomUUID(),
      lookId,
      date,
      source,
      rewardClaimed: !rewardedOnDate,
      createdAt: now,
    };
    await appDb.transaction(
      "rw",
      appDb.wardrobeLooks,
      appDb.outfitWearRecords,
      async () => {
        await outfitRepository.saveWearRecord(record);
        await outfitRepository.saveLook({
          ...look,
          wornCount: look.wornCount + 1,
          lastWornAt: date,
          updatedAt: now,
        });
      },
    );
    await rewardService.handleOutfitWorn(record.id, date, false);
    emitOutfitEvent({ type: "outfit.worn", lookId, wearRecordId: record.id, occurredAt: now });
    return record;
  },
  async deleteOriginalPhoto(id: string) {
    const look = await outfitRepository.getLook(id);
    if (!look?.originalImageId) return;
    await mediaRepository.remove(look.originalImageId);
    await outfitRepository.saveLook({ ...look, originalImageId: null, updatedAt: new Date().toISOString() });
    emitOutfitEvent({ type: "outfit.updated", lookId: id, occurredAt: new Date().toISOString() });
  },
  async deleteLook(id: string) {
    const look = await outfitRepository.getLook(id);
    if (!look) return;
    await appDb.transaction(
      "rw",
      appDb.wardrobeLooks,
      appDb.outfitWearRecords,
      appDb.diaries,
      appDb.media,
      async () => {
        const wearRecordIds = (await outfitRepository.listWearRecords(id)).map((record) => record.id);
        if (wearRecordIds.length) {
          await appDb.diaries.where("outfitId").anyOf(wearRecordIds).modify({ outfitId: null });
        }
        await outfitRepository.removeWearRecordsByLook(id);
        await outfitRepository.removeLook(id);
        if (look.originalImageId) await mediaRepository.remove(look.originalImageId);
      },
    );
    emitOutfitEvent({ type: "outfit.deleted", lookId: id, occurredAt: new Date().toISOString() });
  },
};
