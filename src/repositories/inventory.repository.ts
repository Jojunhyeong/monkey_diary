import { appDb } from "@/db/app-db";
import type { InventoryItem } from "@/types/economy";

export const inventoryRepository = {
  async ensureStarters() {
    const starterIds = [
      "expression-happy",
      "expression-sleepy",
      "pose-sitting",
      "pose-waving",
      "room-cream",
      "room-forest",
    ];
    const now = new Date().toISOString();
    for (const itemId of starterIds) {
      if (!(await appDb.inventory.where("itemId").equals(itemId).first())) {
        await appDb.inventory.put({
          id: `starter:${itemId}`,
          itemId,
          source: "starter",
          acquiredAt: now,
        });
      }
    }
  },
  list() {
    return appDb.inventory.orderBy("acquiredAt").reverse().toArray();
  },
  getByItemId(itemId: string) {
    return appDb.inventory.where("itemId").equals(itemId).first();
  },
  save(item: InventoryItem) {
    return appDb.inventory.put(item);
  },
};
