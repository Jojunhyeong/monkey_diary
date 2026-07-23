import { appDb } from "@/db/app-db";
import type { AchievementProgress } from "@/types/economy";

export const achievementRepository = {
  list() {
    return appDb.achievements.toArray();
  },
  get(id: AchievementProgress["id"]) {
    return appDb.achievements.get(id);
  },
  save(progress: AchievementProgress) {
    return appDb.achievements.put(progress);
  },
};
