import { inventoryRepository } from "@/repositories/inventory.repository";
import { monkeyRepository } from "@/repositories/monkey.repository";
import { shopRepository } from "@/repositories/shop.repository";
import type { EquipmentSlot } from "@/types/economy";
import { emitEconomyChange } from "./economy-events";

export const equipmentService = {
  getProfile: monkeyRepository.get,
  async rename(name: string) {
    const trimmed = name.trim();
    if (!trimmed) throw new Error("원숭이 이름을 입력해 주세요.");
    if (trimmed.length > 12) throw new Error("이름은 12자 이하로 지어주세요.");
    const profile = await monkeyRepository.get();
    const updated = { ...profile, name: trimmed, updatedAt: new Date().toISOString() };
    await monkeyRepository.save(updated);
    emitEconomyChange();
    return updated;
  },
  async equip(slot: EquipmentSlot, itemId: string | null) {
    const profile = await monkeyRepository.get();
    if (itemId) {
      const inventoryItem = await inventoryRepository.getByItemId(itemId);
      const shopItem = shopRepository.getById(itemId);
      if (!inventoryItem || !shopItem) throw new Error("보유하지 않은 아이템이에요.");
      if (shopItem.slot !== slot) throw new Error("이 슬롯에 장착할 수 없는 아이템이에요.");
    }
    const updated = {
      ...profile,
      equipped: { ...profile.equipped, [slot]: itemId },
      updatedAt: new Date().toISOString(),
    };
    await monkeyRepository.save(updated);
    emitEconomyChange();
    return updated;
  },
};
