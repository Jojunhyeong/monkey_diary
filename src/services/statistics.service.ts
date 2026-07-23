import { appDb } from "@/db/app-db";
import { achievementDefinitions } from "@/data/achievements";
import { achievementRepository } from "@/repositories/achievement.repository";
import { localDateKey } from "@/lib/date-key";
import { streakService } from "./streak.service";

export const statisticsService = {
  async getSummary(referenceDate = new Date()) {
    const [diaries, wearRecords, looks, streak] = await Promise.all([
      appDb.diaries.where("status").equals("published").toArray(),
      appDb.outfitWearRecords.toArray(),
      appDb.wardrobeLooks.toArray(),
      streakService.calculate(referenceDate),
    ]);
    const monthPrefix = localDateKey(referenceDate).slice(0, 7);
    const monthDiaries = diaries.filter((diary) => diary.date.startsWith(monthPrefix));
    const typing = diaries.filter((diary) => diary.writingMode === "typing").length;
    const handwriting = diaries.length - typing;
    const moodDistribution = diaries.reduce<Record<string, number>>((result, diary) => {
      if (diary.mood) result[diary.mood] = (result[diary.mood] ?? 0) + 1;
      return result;
    }, {});
    const mostWornLook = [...looks].sort((left, right) => right.wornCount - left.wornCount)[0] ?? null;
    return {
      monthDiaryCount: monthDiaries.length,
      typing,
      handwriting,
      moodDistribution,
      outfitDays: new Set(wearRecords.map((record) => record.date)).size,
      mostWornLook,
      streak,
    };
  },
  async getAchievements() {
    const progress = await achievementRepository.list();
    return achievementDefinitions.map((definition) => ({
      definition,
      progress:
        progress.find((item) => item.id === definition.id) ?? {
          id: definition.id,
          progress: 0,
          target: definition.target,
          unlockedAt: null,
          updatedAt: new Date(0).toISOString(),
        },
    }));
  },
};
