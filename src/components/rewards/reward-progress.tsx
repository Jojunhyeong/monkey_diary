import { Banana, Sparkles } from "lucide-react";
import type { StreakSummary } from "@/services/streak.service";

export function RewardProgress({ streak }: { streak: StreakSummary }) {
  const target = streak.nextRewardTarget;
  const progress = target === 30 ? streak.totalRecordDays : streak.current;
  return (
    <section className="reward-progress">
      <header><div>{target === 7 ? <Sparkles /> : <Banana />}<strong>다음 보상까지 {streak.daysToNextReward}일</strong></div><span>{progress} / {target}</span></header>
      <div className="reward-progress-track"><span style={{ width: `${Math.min(100, (progress / target) * 100)}%` }} /></div>
      <p>{target === 3 ? "3일 연속 기록하면 바나나 5개!" : target === 7 ? "7일 연속 기록하면 황금 바나나 1개!" : "30일 기록을 채우면 특별 방 장식!"}</p>
    </section>
  );
}
