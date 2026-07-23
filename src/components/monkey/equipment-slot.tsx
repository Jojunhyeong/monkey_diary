import { X } from "lucide-react";
import { shopRepository } from "@/repositories/shop.repository";
import type { EquipmentSlot as Slot } from "@/types/economy";

const slotLabels: Record<Slot, string> = {
  hat: "모자", clothes: "옷", held: "손 아이템", expression: "표정", pose: "자세",
  roomBackground: "방 배경", bed: "침대", rug: "러그", lighting: "조명", decoration: "장식품",
};

export function EquipmentSlot({
  slot,
  itemId,
  onUnequip,
}: {
  slot: Slot;
  itemId: string | null;
  onUnequip: () => void;
}) {
  const item = itemId ? shopRepository.getById(itemId) : undefined;
  return (
    <div className="equipment-slot">
      <span>{slotLabels[slot]}</span>
      <strong>{item?.name ?? "장착 안 함"}</strong>
      {itemId && <button aria-label={`${slotLabels[slot]} 장착 해제`} onClick={onUnequip} type="button"><X /></button>}
    </div>
  );
}
