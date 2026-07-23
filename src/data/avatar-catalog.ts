import type { AvatarParts, OutfitAnalysisResult } from "@/types/outfit";

export const avatarCatalog = {
  hair: [
    ["high-bun", "하이 번"],
    ["low-bun", "로우 번"],
    ["long-wave", "긴 웨이브"],
    ["short-bob", "단발"],
    ["ponytail", "포니테일"],
    ["straight", "긴 생머리"],
  ],
  top: [
    ["oversized-sweatshirt", "오버핏 맨투맨"],
    ["basic-tee", "베이직 티"],
    ["cardigan", "카디건"],
    ["hoodie", "후드"],
    ["blouse", "블라우스"],
    ["knit", "니트"],
    ["denim-jacket", "데님 재킷"],
    ["striped-shirt", "스트라이프 셔츠"],
  ],
  bottom: [
    ["wide-pants", "와이드 팬츠"],
    ["straight-jeans", "일자 데님"],
    ["pleated-skirt", "플리츠 스커트"],
    ["shorts", "쇼츠"],
    ["long-skirt", "롱 스커트"],
    ["jogger-pants", "조거 팬츠"],
  ],
  shoes: [
    ["basic-sneakers", "스니커즈"],
    ["loafers", "로퍼"],
    ["ankle-boots", "앵클부츠"],
    ["sandals", "샌들"],
  ],
  bag: [
    ["none", "가방 없음"],
    ["shoulder-bag", "숄더백"],
    ["crossbody-bag", "크로스백"],
    ["backpack", "백팩"],
  ],
  accessory: [
    ["none", "액세서리 없음"],
    ["ribbon", "리본"],
    ["cap", "캡 모자"],
    ["glasses", "안경"],
  ],
  monkeyPose: [
    ["sitting-banana", "바나나 먹기"],
    ["waving", "인사하기"],
    ["sleeping", "꾸벅꾸벅"],
    ["cheering", "응원하기"],
    ["walking", "산책하기"],
    ["hugging", "꼭 안기"],
  ],
} as const;

export const avatarColors = [
  { value: "#FFF7E4", label: "아이보리" },
  { value: "#E9C996", label: "베이지" },
  { value: "#FFD968", label: "바나나" },
  { value: "#FFB89A", label: "피치" },
  { value: "#C8D9A0", label: "세이지" },
  { value: "#8EA9CC", label: "블루" },
  { value: "#765138", label: "브라운" },
  { value: "#34312F", label: "블랙" },
] as const;

const colorMap: Record<string, string> = {
  ivory: "#FFF7E4",
  beige: "#E9C996",
  yellow: "#FFD968",
  peach: "#FFB89A",
  green: "#C8D9A0",
  blue: "#8EA9CC",
  brown: "#765138",
  black: "#34312F",
  white: "#FFFDF8",
};

export function analysisToAvatarParts(result: OutfitAnalysisResult): AvatarParts {
  const find = (category: keyof typeof avatarCatalog, term: string, fallback: string) =>
    avatarCatalog[category].find(([id]) => id.includes(term.replaceAll("_", "-")))?.[0] ?? fallback;
  return {
    bodyType: "default",
    skinTone: "light",
    hair: find("hair", result.hair.style, "high-bun"),
    hairColor: colorMap[result.hair.color] ?? "#765138",
    top: find("top", result.top.type, "oversized-sweatshirt"),
    topColor: colorMap[result.top.color] ?? "#FFF7E4",
    bottom: find("bottom", result.bottom.type, "wide-pants"),
    bottomColor: colorMap[result.bottom.color] ?? "#E9C996",
    bottomPattern: result.bottom.pattern ?? "solid",
    shoes: find("shoes", result.shoes.type, "basic-sneakers"),
    shoesColor: colorMap[result.shoes.color] ?? "#FFFDF8",
    bag: result.bag ? find("bag", result.bag.type, "shoulder-bag") : "none",
    bagColor: result.bag ? colorMap[result.bag.color] ?? "#FFD968" : "#FFD968",
    accessory: "none",
    monkeyPose: "sitting-banana",
  };
}
