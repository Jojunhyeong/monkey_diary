"use client";

import { useEffect, useState } from "react";
import { diaryBrowserEventName } from "@/services/diary-events";
import { economyBrowserEventName } from "@/services/economy-events";
import { outfitBrowserEventName } from "@/services/outfit-events";
import { rewardService } from "@/services/reward.service";
import { statisticsService } from "@/services/statistics.service";

type Summary = Awaited<ReturnType<typeof statisticsService.getSummary>>;
type Achievements = Awaited<ReturnType<typeof statisticsService.getAchievements>>;

export function useInsights() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [achievements, setAchievements] = useState<Achievements>([]);
  useEffect(() => {
    let active = true;
    const load = () => {
      void rewardService.syncAchievements().then(() =>
        Promise.all([statisticsService.getSummary(), statisticsService.getAchievements()]),
      ).then(([nextSummary, nextAchievements]) => {
        if (!active) return;
        setSummary(nextSummary);
        setAchievements(nextAchievements);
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
  return { summary, achievements };
}
