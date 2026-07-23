import { Banana, ShoppingBag, Sparkles } from "lucide-react";
import type { BananaTransaction } from "@/types/economy";

export function BananaTransactionList({ transactions, limit }: { transactions: BananaTransaction[]; limit?: number }) {
  const visible = typeof limit === "number" ? transactions.slice(0, limit) : transactions;
  return (
    <div className="banana-transaction-list">
      {visible.length === 0 && <p>아직 바나나 거래 기록이 없어요.</p>}
      {visible.map((transaction) => (
        <article key={transaction.id}>
          <span className={`transaction-icon ${transaction.direction}`}>
            {transaction.reasonCode === "shop-purchase" ? <ShoppingBag /> : transaction.currency === "golden-banana" ? <Sparkles /> : <Banana />}
          </span>
          <div><strong>{transaction.description}</strong><time dateTime={transaction.createdAt}>{new Date(transaction.createdAt).toLocaleString("ko-KR", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</time></div>
          <b className={transaction.direction}>{transaction.direction === "earn" ? "+" : "−"}{transaction.amount} {transaction.currency === "banana" ? "🍌" : "✨"}</b>
        </article>
      ))}
    </div>
  );
}
