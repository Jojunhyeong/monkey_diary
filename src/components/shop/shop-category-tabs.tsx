"use client";

import type { ShopCategory } from "@/types/economy";

export const shopCategories: Array<{ value: ShopCategory | "all"; label: string; icon: string }> = [
  { value: "all", label: "전체", icon: "🍌" },
  { value: "monkey-clothes", label: "원숭이 옷", icon: "👕" },
  { value: "monkey-hats", label: "모자", icon: "🎩" },
  { value: "monkey-toys", label: "장난감", icon: "🧸" },
  { value: "monkey-room", label: "원숭이 방", icon: "🛏️" },
  { value: "avatar-accessories", label: "아바타 액세서리", icon: "🎀" },
  { value: "stickers", label: "스티커", icon: "⭐" },
];

export function ShopCategoryTabs({ value, onChange }: { value: ShopCategory | "all"; onChange: (value: ShopCategory | "all") => void }) {
  return (
    <div className="shop-category-tabs" role="tablist">
      {shopCategories.map((category) => (
        <button aria-selected={value === category.value} className={value === category.value ? "selected" : ""} key={category.value} onClick={() => onChange(category.value)} role="tab" type="button">
          <span>{category.icon}</span>{category.label}
        </button>
      ))}
    </div>
  );
}
