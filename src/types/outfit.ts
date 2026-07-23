export type OutfitSeason = "spring" | "summer" | "autumn" | "winter";
export type OutfitSource = "photo-analysis" | "manual" | "reused";
export type OutfitEventType =
  | "outfit.created"
  | "outfit.updated"
  | "outfit.deleted"
  | "outfit.worn";

export interface AnalyzedPart {
  type: string;
  color: string;
  confidence: number;
  fit?: string;
  pattern?: string;
}

export interface OutfitAnalysisResult {
  hair: { style: string; color: string; confidence: number };
  top: AnalyzedPart;
  bottom: AnalyzedPart;
  shoes: AnalyzedPart;
  bag: AnalyzedPart | null;
  season: OutfitSeason;
  styleTags: string[];
}

export interface AvatarParts {
  bodyType: "default";
  skinTone: "light" | "medium" | "deep";
  hair: string;
  hairColor: string;
  top: string;
  topColor: string;
  bottom: string;
  bottomColor: string;
  bottomPattern: string;
  shoes: string;
  shoesColor: string;
  bag: string;
  bagColor: string;
  accessory: string;
  monkeyPose: string;
}

/** Reusable avatar combination kept once in the wardrobe. */
export interface WardrobeLook {
  id: string;
  originalImageId: string | null;
  analysis: OutfitAnalysisResult | null;
  avatarParts: AvatarParts;
  source: OutfitSource;
  season: OutfitSeason;
  tags: string[];
  dominantColors: string[];
  wornCount: number;
  lastWornAt: string;
  createdAt: string;
  updatedAt: string;
}

/** A date-specific wear record. DiaryEntry.outfitId points to this id. */
export interface OutfitWearRecord {
  id: string;
  lookId: string;
  date: string;
  source: OutfitSource;
  rewardClaimed: boolean;
  createdAt: string;
}

export interface OutfitAnalysisDraft {
  id: "current";
  imageMediaId: string;
  fileName: string;
  result: OutfitAnalysisResult;
  avatarParts: AvatarParts;
  source: Extract<OutfitSource, "photo-analysis" | "manual">;
  updatedAt: string;
}

export interface OutfitDomainEvent {
  type: OutfitEventType;
  lookId: string;
  wearRecordId?: string;
  occurredAt: string;
}
