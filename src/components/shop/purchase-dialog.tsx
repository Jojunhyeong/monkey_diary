"use client";

import { AppDialog } from "@/components/ui/app-dialog";
import type { ShopItem } from "@/types/economy";

export function PurchaseDialog({ item, error, onClose, onConfirm }: { item: ShopItem | null; error: string; onClose: () => void; onConfirm: () => void }) {
  return (
    <AppDialog onClose={onClose} open={Boolean(item)} title="이 아이템을 구매할까요?">
      {item && (
        <div className="purchase-summary">
          <span aria-hidden="true">{item.category === "monkey-room" ? "🏠" : item.category === "monkey-hats" ? "🎩" : "🎁"}</span>
          <div><strong>{item.name}</strong><p>{item.description}</p><b>{item.currency === "banana" ? "🍌" : "✨"} {item.price}</b></div>
        </div>
      )}
      {error && <p className="purchase-error" role="alert">{error}</p>}
      <div className="dialog-actions"><button onClick={onClose} type="button">취소</button><button className="primary" onClick={onConfirm} type="button">구매하기</button></div>
    </AppDialog>
  );
}
