"use client";

import { Save, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useEconomy } from "@/hooks/use-economy";
import { equipmentService } from "@/services/equipment.service";
import type { EquipmentSlot as Slot, MonkeyProfile } from "@/types/economy";
import { EquipmentSlot } from "./equipment-slot";
import { MonkeyInventory } from "./monkey-inventory";
import { MonkeyRoom } from "./monkey-room";

const customizableSlots: Slot[] = [
  "hat", "clothes", "held", "expression", "pose",
  "roomBackground", "bed", "rug", "lighting", "decoration",
];

export function MonkeyCustomizer() {
  const { profile, inventory, loading } = useEconomy();
  const [slot, setSlot] = useState<Slot>("hat");
  const [previewItemId, setPreviewItemId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const previewProfile = useMemo<MonkeyProfile | undefined>(() => {
    if (!profile) return undefined;
    return previewItemId
      ? { ...profile, equipped: { ...profile.equipped, [slot]: previewItemId } }
      : profile;
  }, [previewItemId, profile, slot]);
  if (loading || !profile) return <div className="diary-loading"><span>🍌</span><p>몽이의 옷장을 여는 중이에요…</p></div>;
  return (
    <div className="economy-page monkey-page">
      <header className="monkey-page-header">
        <div><span className="section-kicker">MY LITTLE MONKEY</span><h1>{profile.name} 꾸미기</h1><p>기록으로 모은 아이템을 골라 몽이의 방과 모습을 꾸며보세요.</p></div>
        <Link className="app-button app-button--primary" href="/shop"><ShoppingBag /> 아이템 상점</Link>
      </header>
      {message && <p className="wardrobe-message" role="status">{message}</p>}
      <div className="monkey-customizer-layout">
        <section className="monkey-preview-panel">
          <MonkeyRoom mood={null} profileOverride={previewProfile} />
          {previewItemId && <p className="preview-notice">미리보기 중 · 구매하지 않은 아이템은 저장되지 않아요.</p>}
          <form
            className="monkey-name-form"
            key={profile.name}
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              void equipmentService.rename(String(form.get("name") ?? "")).then(() => setMessage("새 이름을 저장했어요.")).catch((cause: Error) => setMessage(cause.message));
            }}
          >
            <label>원숭이 이름<input defaultValue={profile.name} maxLength={12} name="name" /></label>
            <button type="submit"><Save /> 이름 저장</button>
          </form>
          <div className="equipped-slots">
            {customizableSlots.map((itemSlot) => (
              <EquipmentSlot
                itemId={profile.equipped[itemSlot]}
                key={itemSlot}
                onUnequip={() => void equipmentService.equip(itemSlot, null).then(() => setMessage("아이템을 장착 해제했어요."))}
                slot={itemSlot}
              />
            ))}
          </div>
        </section>
        <section className="inventory-panel">
          <div className="inventory-slot-tabs">
            {customizableSlots.map((itemSlot) => <button aria-pressed={slot === itemSlot} className={slot === itemSlot ? "selected" : ""} key={itemSlot} onClick={() => { setSlot(itemSlot); setPreviewItemId(null); }} type="button">{itemSlot}</button>)}
          </div>
          <MonkeyInventory
            equippedItemId={profile.equipped[slot]}
            inventory={inventory}
            onEquip={(itemId) => void equipmentService.equip(slot, itemId).then(() => { setPreviewItemId(null); setMessage("몽이에게 아이템을 장착했어요!"); })}
            onPreview={setPreviewItemId}
            previewItemId={previewItemId}
            slot={slot}
          />
        </section>
      </div>
      <p className="local-only-note">원숭이 이름과 장착 상태는 현재 이 기기에만 저장되며 오프라인에서도 사용할 수 있어요.</p>
    </div>
  );
}
