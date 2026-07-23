import { Check, Lock, ShoppingBag } from "lucide-react";
import type { ShopItem } from "@/types/economy";

const assetEmoji: Record<string, string> = {
  "hat-strawberry": "🍓", "hat-banana": "🍌", "clothes-raincoat": "🧥",
  "clothes-pajamas": "🛌", "clothes-overalls": "👖", "hat-flower": "🌼",
  "held-camera": "📷", "held-cushion": "🍌", "bed-small": "🛏️",
  "rug-cloud": "☁️", "decor-plant": "🪴", "light-banana": "💡",
  "sticker-emotions": "🐵",
};

export function ShopItemCard({ item, owned, onPurchase }: { item: ShopItem; owned: boolean; onPurchase: (item: ShopItem) => void }) {
  return (
    <article className={`shop-item-card rarity-${item.rarity}`}>
      <div className="shop-item-art"><span>{assetEmoji[item.assetId] ?? "🎁"}</span><i>{item.rarity}</i></div>
      <div className="shop-item-copy"><h2>{item.name}</h2><p>{item.description}</p></div>
      <footer>
        <strong>{item.currency === "banana" ? "🍌" : "✨"} {item.price}</strong>
        <button disabled={owned} onClick={() => onPurchase(item)} type="button">
          {owned ? <><Check /> 보유 중</> : <><ShoppingBag /> 구매</>}
        </button>
      </footer>
      {owned && <span className="owned-ribbon"><Lock /> MY</span>}
    </article>
  );
}
