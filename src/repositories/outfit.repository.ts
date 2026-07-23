import { appDb } from "@/db/app-db";
import type { OutfitAnalysisDraft, OutfitWearRecord, WardrobeLook } from "@/types/outfit";

export const outfitRepository = {
  getLook(id: string) {
    return appDb.wardrobeLooks.get(id);
  },
  listLooks() {
    return appDb.wardrobeLooks.orderBy("lastWornAt").reverse().toArray();
  },
  saveLook(look: WardrobeLook) {
    return appDb.wardrobeLooks.put(look);
  },
  removeLook(id: string) {
    return appDb.wardrobeLooks.delete(id);
  },
  getWearRecord(id: string) {
    return appDb.outfitWearRecords.get(id);
  },
  getWearRecordByLookAndDate(lookId: string, date: string) {
    return appDb.outfitWearRecords.where("[lookId+date]").equals([lookId, date]).first();
  },
  listWearRecords(lookId?: string) {
    return lookId
      ? appDb.outfitWearRecords.where("lookId").equals(lookId).reverse().sortBy("date")
      : appDb.outfitWearRecords.orderBy("date").reverse().toArray();
  },
  saveWearRecord(record: OutfitWearRecord) {
    return appDb.outfitWearRecords.put(record);
  },
  removeWearRecordsByLook(id: string) {
    return appDb.outfitWearRecords.where("lookId").equals(id).delete();
  },
  getAnalysisDraft() {
    return appDb.outfitAnalysisDrafts.get("current");
  },
  saveAnalysisDraft(draft: OutfitAnalysisDraft) {
    return appDb.outfitAnalysisDrafts.put(draft);
  },
  clearAnalysisDraft() {
    return appDb.outfitAnalysisDrafts.delete("current");
  },
};
