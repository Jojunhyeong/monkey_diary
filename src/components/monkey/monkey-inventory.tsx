"use client";

import { Check, Eye, Lock } from "lucide-react";
import Link from "next/link";
import { shopCatalog } from "@/data/shop-catalog";
import type { EquipmentSlot, InventoryItem } from "@/types/economy";

export function MonkeyInventory({
  slot,
  inventory,
  equippedItemId,
  previewItemId,
  onPreview,
  onEquip,
}: {
  slot: EquipmentSlot;
  inventory: InventoryItem[];
  equippedItemId: string | null;
  previewItemId: string | null;
  onPreview: (itemId: string) => void;
  onEquip: (itemId: string) => void;
}) {
  const owned = new Set(inventory.map((item) => item.itemId));
  const items = shopCatalog.filter((item) => item.slot === slot);
  return (
    <div className="monkey-inventory">
      {items.length === 0 && <p>이 슬롯의 아이템은 다음 업데이트에서 만나요.</p>}
      {items.map((item) => {
        const isOwned = owned.has(item.id);
        return (
          <article className={`${previewItemId === item.id ? "previewing" : ""} ${equippedItemId === item.id ? "equipped" : ""}`} key={item.id}>
            <span aria-hidden="true">{item.category === "monkey-hats" ? "🎩" : item.category === "monkey-clothes" ? "👕" : item.category === "monkey-room" ? "🏠" : "🎁"}</span>
            <strong>{item.name}</strong>
            <small>{item.rarity}</small>
            <div>
              <button onClick={() => onPreview(item.id)} type="button"><Eye /> 미리보기</button>
              {isOwned ? (
                <button disabled={equippedItemId === item.id} onClick={() => onEquip(item.id)} type="button"><Check /> {equippedItemId === item.id ? "장착 중" : "장착"}</button>
              ) : (
                <Link href="/shop"><Lock /> 구매하기</Link>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
