"use client";

import { useEffect, useState } from "react";
import { diaryBrowserEventName } from "@/services/diary-events";
import { outfitBrowserEventName } from "@/services/outfit-events";
import { economyBrowserEventName } from "@/services/economy-events";
import { rewardService } from "@/services/reward.service";

export function useBananaBalance() {
  const [balances, setBalances] = useState({ banana: 0, goldenBanana: 0 });
  useEffect(() => {
    let active = true;
    const load = () => {
      void rewardService.getBalances().then((value) => {
        if (active) setBalances(value);
      });
    };
    const initial = window.setTimeout(load, 0);
    window.addEventListener(diaryBrowserEventName, load);
    window.addEventListener(outfitBrowserEventName, load);
    window.addEventListener(economyBrowserEventName, load);
    return () => {
      active = false;
      window.clearTimeout(initial);
      window.removeEventListener(diaryBrowserEventName, load);
      window.removeEventListener(outfitBrowserEventName, load);
      window.removeEventListener(economyBrowserEventName, load);
    };
  }, []);
  return balances;
}
