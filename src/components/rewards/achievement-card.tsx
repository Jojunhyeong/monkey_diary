import { CheckCircle2, Lock } from "lucide-react";
import type { AchievementDefinition, AchievementProgress } from "@/types/economy";

export function AchievementCard({ definition, progress }: { definition: AchievementDefinition; progress: AchievementProgress }) {
  const unlocked = Boolean(progress.unlockedAt);
  return (
    <article className={`achievement-card ${unlocked ? "unlocked" : ""}`}>
      <span className="achievement-icon">{definition.icon}</span>
      <div><small>{unlocked ? "달성 완료" : "도전 중"}</small><h3>{definition.title}</h3><p>{definition.description}</p><div><span style={{ width: `${Math.min(100, (progress.progress / progress.target) * 100)}%` }} /></div><b>{definition.rewardLabel}</b></div>
      {unlocked ? <CheckCircle2 /> : <Lock />}
    </article>
  );
}
