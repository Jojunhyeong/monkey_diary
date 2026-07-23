import { Flame } from "lucide-react";
import type { StreakSummary } from "@/services/streak.service";

export function StreakCard({ streak }: { streak: StreakSummary }) {
  return (
    <section className="streak-card">
      <div className="streak-flame"><Flame /><strong>{streak.current}</strong></div>
      <div><span className="section-kicker">RECORD STREAK</span><h2>{streak.current}일 연속 기록 중</h2><p>최고 {streak.best}일 · 이번 달 {streak.thisMonth}일 기록</p></div>
    </section>
  );
}
