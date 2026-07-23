import { appDb } from "@/db/app-db";
import type { EquipmentSlot, MonkeyProfile } from "@/types/economy";

const slots: EquipmentSlot[] = [
  "hat", "clothes", "held", "expression", "pose",
  "roomBackground", "bed", "rug", "lighting", "decoration",
];

export function createDefaultMonkeyProfile(): MonkeyProfile {
  return {
    id: "current",
    name: "몽이",
    equipped: Object.fromEntries(slots.map((slot) => [slot, null])) as Record<EquipmentSlot, string | null>,
    updatedAt: new Date().toISOString(),
  };
}

export const monkeyRepository = {
  async get() {
    return (await appDb.monkeyProfiles.get("current")) ?? createDefaultMonkeyProfile();
  },
  save(profile: MonkeyProfile) {
    return appDb.monkeyProfiles.put(profile);
  },
};
