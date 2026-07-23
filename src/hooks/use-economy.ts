"use client";

import { useEffect, useState } from "react";
import { inventoryRepository } from "@/repositories/inventory.repository";
import { monkeyRepository } from "@/repositories/monkey.repository";
import { economyBrowserEventName } from "@/services/economy-events";
import { rewardService } from "@/services/reward.service";
import type { BananaTransaction, InventoryItem, MonkeyProfile } from "@/types/economy";

export function useEconomy() {
  const [data, setData] = useState<{
    balances: { banana: number; goldenBanana: number };
    transactions: BananaTransaction[];
    inventory: InventoryItem[];
    profile: MonkeyProfile | null;
  }>({ balances: { banana: 0, goldenBanana: 0 }, transactions: [], inventory: [], profile: null });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    const load = () => {
      void inventoryRepository.ensureStarters().then(() => Promise.all([
        rewardService.getBalances(),
        rewardService.listTransactions(),
        inventoryRepository.list(),
        monkeyRepository.get(),
      ])).then(([balances, transactions, inventory, profile]) => {
        if (!active) return;
        setData({ balances, transactions, inventory, profile });
        setLoading(false);
      });
    };
    const initial = window.setTimeout(load, 0);
    window.addEventListener(economyBrowserEventName, load);
    return () => {
      active = false;
      window.clearTimeout(initial);
      window.removeEventListener(economyBrowserEventName, load);
    };
  }, []);
  return { ...data, loading };
}
