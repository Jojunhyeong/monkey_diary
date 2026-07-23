import { differenceInCalendarDays, subDays } from "date-fns";
import { appDb } from "@/db/app-db";
import { localDateKey, parseLocalDateKey } from "@/lib/date-key";

export interface StreakSummary {
  current: number;
  best: number;
  thisMonth: number;
  totalRecordDays: number;
  nextRewardTarget: 3 | 7 | 30;
  daysToNextReward: number;
}

export const streakService = {
  async getPublishedDateKeys() {
    const diaries = await appDb.diaries.where("status").equals("published").toArray();
    return [...new Set(diaries.map((diary) => diary.date))].sort();
  },
  async calculate(referenceDate = new Date()): Promise<StreakSummary> {
    const dates = await this.getPublishedDateKeys();
    const dateSet = new Set(dates);
    const today = localDateKey(referenceDate);
    const yesterday = localDateKey(subDays(referenceDate, 1));
    let cursor =
      dateSet.has(today) ? referenceDate : dateSet.has(yesterday) ? subDays(referenceDate, 1) : null;
    let current = 0;
    while (cursor && dateSet.has(localDateKey(cursor))) {
      current += 1;
      cursor = subDays(cursor, 1);
    }
    let best = 0;
    let run = 0;
    let previous: Date | null = null;
    for (const key of dates) {
      const date = parseLocalDateKey(key);
      run = previous && differenceInCalendarDays(date, previous) === 1 ? run + 1 : 1;
      best = Math.max(best, run);
      previous = date;
    }
    const monthPrefix = localDateKey(referenceDate).slice(0, 7);
    const thisMonth = dates.filter((date) => date.startsWith(monthPrefix)).length;
    const nextRewardTarget = current < 3 ? 3 : current < 7 ? 7 : 30;
    const progress = nextRewardTarget === 30 ? dates.length : current;
    return {
      current,
      best,
      thisMonth,
      totalRecordDays: dates.length,
      nextRewardTarget,
      daysToNextReward: Math.max(0, nextRewardTarget - progress),
    };
  },
};
