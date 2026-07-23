import type { OutfitAnalysisResult } from "@/types/outfit";

export interface OutfitAnalysisService {
  analyze(image: Blob): Promise<OutfitAnalysisResult>;
}

const mockResults: OutfitAnalysisResult[] = [
  {
    hair: { style: "high_bun", color: "brown", confidence: 0.88 },
    top: { type: "oversized_sweatshirt", color: "ivory", fit: "oversized", pattern: "solid", confidence: 0.91 },
    bottom: { type: "wide_pants", color: "beige", fit: "wide", pattern: "check", confidence: 0.84 },
    shoes: { type: "basic_sneakers", color: "white", confidence: 0.89 },
    bag: { type: "shoulder_bag", color: "yellow", confidence: 0.73 },
    season: "spring",
    styleTags: ["포근한", "캐주얼", "데일리"],
  },
  {
    hair: { style: "short_bob", color: "black", confidence: 0.86 },
    top: { type: "striped_shirt", color: "blue", fit: "regular", pattern: "stripe", confidence: 0.9 },
    bottom: { type: "straight_jeans", color: "blue", fit: "straight", pattern: "solid", confidence: 0.87 },
    shoes: { type: "loafers", color: "brown", confidence: 0.82 },
    bag: { type: "crossbody_bag", color: "brown", confidence: 0.77 },
    season: "autumn",
    styleTags: ["프렌치", "단정한", "데님"],
  },
  {
    hair: { style: "ponytail", color: "brown", confidence: 0.9 },
    top: { type: "basic_tee", color: "peach", fit: "regular", pattern: "solid", confidence: 0.93 },
    bottom: { type: "pleated_skirt", color: "ivory", fit: "regular", pattern: "solid", confidence: 0.85 },
    shoes: { type: "sandals", color: "beige", confidence: 0.8 },
    bag: null,
    season: "summer",
    styleTags: ["러블리", "가벼운", "여름"],
  },
  {
    hair: { style: "long_wave", color: "black", confidence: 0.84 },
    top: { type: "knit", color: "green", fit: "relaxed", pattern: "solid", confidence: 0.88 },
    bottom: { type: "long_skirt", color: "black", fit: "long", pattern: "solid", confidence: 0.86 },
    shoes: { type: "ankle_boots", color: "black", confidence: 0.9 },
    bag: { type: "backpack", color: "black", confidence: 0.76 },
    season: "winter",
    styleTags: ["차분한", "모던", "니트"],
  },
];

export class MockOutfitAnalysisService implements OutfitAnalysisService {
  constructor(private readonly delayMs = 1200) {}

  async analyze(image: Blob): Promise<OutfitAnalysisResult> {
    const bytes = new Uint8Array(await image.slice(0, 32).arrayBuffer());
    const seed = bytes.reduce((sum, byte, index) => sum + byte * (index + 1), image.size);
    await new Promise((resolve) =>
      setTimeout(resolve, this.delayMs + (this.delayMs ? seed % 700 : 0)),
    );
    if (seed % 29 === 0) {
      throw new Error("전신이나 옷의 형태를 명확히 찾지 못했어요.");
    }
    return structuredClone(mockResults[seed % mockResults.length]);
  }
}

export class RemoteOutfitAnalysisService implements OutfitAnalysisService {
  async analyze(image: Blob): Promise<OutfitAnalysisResult> {
    void image;
    throw new Error("원격 분석 서비스가 아직 설정되지 않았어요.");
  }
}

// Replace this factory only when a remote implementation is introduced.
export function getOutfitAnalysisService(): OutfitAnalysisService {
  return new MockOutfitAnalysisService();
}
