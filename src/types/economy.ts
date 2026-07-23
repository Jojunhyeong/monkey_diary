export type Currency = "banana" | "golden-banana";
export type TransactionDirection = "earn" | "spend";
export type RewardReasonCode =
  | "diary-created"
  | "mood-first-recorded"
  | "outfit-created"
  | "streak-3"
  | "streak-7"
  | "shop-purchase"
  | "achievement"
  | "legacy-reward";
export type RewardSourceType =
  | "diary"
  | "outfit"
  | "streak"
  | "shop"
  | "achievement"
  | "migration";

export interface BananaTransaction {
  id: string;
  currency: Currency;
  direction: TransactionDirection;
  amount: number;
  reasonCode: RewardReasonCode;
  description: string;
  sourceType: RewardSourceType;
  sourceId: string;
  createdAt: string;
}

export interface RewardClaim {
  id: string;
  reasonCode: RewardReasonCode | "first-handwriting" | "first-outfit" | "record-30";
  sourceId: string;
  claimedAt: string;
}

export type ShopCategory =
  | "monkey-clothes"
  | "monkey-hats"
  | "monkey-toys"
  | "monkey-room"
  | "avatar-accessories"
  | "stickers";
export type ItemRarity = "common" | "rare" | "special";
export type EquipmentSlot =
  | "hat"
  | "clothes"
  | "held"
  | "expression"
  | "pose"
  | "roomBackground"
  | "bed"
  | "rug"
  | "lighting"
  | "decoration";

export interface ShopItem {
  id: string;
  category: ShopCategory;
  slot: EquipmentSlot;
  name: string;
  description: string;
  price: number;
  currency: Currency;
  assetId: string;
  rarity: ItemRarity;
  sortOrder: number;
}

export interface InventoryItem {
  id: string;
  itemId: string;
  source: "purchase" | "achievement" | "starter";
  acquiredAt: string;
}

export interface MonkeyProfile {
  id: "current";
  name: string;
  equipped: Record<EquipmentSlot, string | null>;
  updatedAt: string;
}

export type AchievementId =
  | "first-diary"
  | "first-handwriting"
  | "first-outfit"
  | "streak-3"
  | "streak-7"
  | "record-30";

export interface AchievementDefinition {
  id: AchievementId;
  title: string;
  description: string;
  target: number;
  rewardLabel: string;
  icon: string;
}

export interface AchievementProgress {
  id: AchievementId;
  progress: number;
  target: number;
  unlockedAt: string | null;
  updatedAt: string;
}
