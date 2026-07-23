import { appDb } from "@/db/app-db";
import { bananaRepository } from "@/repositories/banana.repository";
import { inventoryRepository } from "@/repositories/inventory.repository";
import { shopRepository } from "@/repositories/shop.repository";
import type { BananaTransaction, InventoryItem } from "@/types/economy";
import { emitEconomyChange } from "./economy-events";

export const purchaseService = {
  async purchase(itemId: string) {
    const item = shopRepository.getById(itemId);
    if (!item || item.price <= 0) throw new Error("구매할 수 없는 상품이에요.");
    if (await inventoryRepository.getByItemId(itemId)) throw new Error("이미 보유한 상품이에요.");
    const balance = await bananaRepository.getBalance(item.currency);
    if (balance < item.price) {
      throw new Error(item.currency === "banana" ? "바나나가 부족해요." : "황금 바나나가 부족해요.");
    }
    const now = new Date().toISOString();
    await appDb.transaction("rw", appDb.inventory, appDb.bananaTransactions, async () => {
      if (await inventoryRepository.getByItemId(itemId)) throw new Error("이미 보유한 상품이에요.");
      const inventoryItem: InventoryItem = {
        id: crypto.randomUUID(),
        itemId,
        source: "purchase",
        acquiredAt: now,
      };
      const transaction: BananaTransaction = {
        id: crypto.randomUUID(),
        currency: item.currency,
        direction: "spend",
        amount: item.price,
        reasonCode: "shop-purchase",
        description: `${item.name} 구매`,
        sourceType: "shop",
        sourceId: item.id,
        createdAt: now,
      };
      await inventoryRepository.save(inventoryItem);
      await bananaRepository.saveTransaction(transaction);
    });
    emitEconomyChange();
    return item;
  },
};
