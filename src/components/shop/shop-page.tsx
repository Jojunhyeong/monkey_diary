"use client";

import { Banana, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { BananaTransactionList } from "@/components/rewards/banana-transaction-list";
import { AppToast } from "@/components/ui/app-toast";
import { useEconomy } from "@/hooks/use-economy";
import { shopRepository } from "@/repositories/shop.repository";
import { purchaseService } from "@/services/purchase.service";
import type { ShopCategory, ShopItem } from "@/types/economy";
import { PurchaseDialog } from "./purchase-dialog";
import { ShopCategoryTabs } from "./shop-category-tabs";
import { ShopItemCard } from "./shop-item-card";

export function ShopPage() {
  const { balances, inventory, transactions } = useEconomy();
  const [category, setCategory] = useState<ShopCategory | "all">("all");
  const [selected, setSelected] = useState<ShopItem | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const ownedIds = useMemo(() => new Set(inventory.map((item) => item.itemId)), [inventory]);
  const items = shopRepository.list(category === "all" ? undefined : category);
  const purchase = async () => {
    if (!selected) return;
    setError("");
    try {
      const item = await purchaseService.purchase(selected.id);
      setSelected(null);
      setSuccess(`${item.name}을(를) 가방에 담았어요!`);
      window.setTimeout(() => setSuccess(""), 2600);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "구매하지 못했어요.");
    }
  };
  return (
    <div className="economy-page shop-page">
      <header className="shop-header">
        <div><span className="section-kicker">BANANA SHOP</span><h1>바나나 상점</h1><p>기록하며 모은 바나나로 몽이의 작은 세계를 채워보세요.</p></div>
        <div className="currency-wallet"><span><Banana /> 바나나 <strong>{balances.banana}</strong></span><span><Sparkles /> 황금 바나나 <strong>{balances.goldenBanana}</strong></span></div>
      </header>
      <ShopCategoryTabs onChange={setCategory} value={category} />
      <div className="shop-layout">
        <div className="shop-item-grid">{items.map((item) => <ShopItemCard item={item} key={item.id} onPurchase={(next) => { setSelected(next); setError(""); }} owned={ownedIds.has(item.id)} />)}</div>
        <aside className="shop-history"><h2>바나나 거래 내역</h2><BananaTransactionList transactions={transactions} /><p className="local-only-note">구매와 장착 정보는 현재 이 기기의 IndexedDB에만 저장돼요.</p></aside>
      </div>
      <PurchaseDialog error={error} item={selected} onClose={() => setSelected(null)} onConfirm={() => void purchase()} />
      {success && <AppToast>{success}</AppToast>}
    </div>
  );
}
