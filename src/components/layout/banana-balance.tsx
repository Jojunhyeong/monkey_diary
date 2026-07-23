"use client";

import { Banana } from "lucide-react";
import { useBananaBalance } from "@/hooks/use-banana-balance";

export function BananaBalance({ amount }: { amount?: number }) {
  const storedBalance = useBananaBalance();
  const visibleAmount = amount ?? storedBalance.banana;
  return (
    <div aria-label={`보유 바나나 ${visibleAmount}개`} className="banana-balance">
      <Banana aria-hidden="true" size={19} />
      <strong>{visibleAmount}</strong>
    </div>
  );
}
