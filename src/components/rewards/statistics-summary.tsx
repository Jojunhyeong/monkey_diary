import type { statisticsService } from "@/services/statistics.service";

type Summary = Awaited<ReturnType<typeof statisticsService.getSummary>>;

export function StatisticsSummary({ summary }: { summary: Summary }) {
  const totalWriting = summary.typing + summary.handwriting || 1;
  const moods = Object.entries(summary.moodDistribution).sort((a, b) => b[1] - a[1]);
  return (
    <section className="statistics-summary">
      <header><span className="section-kicker">MY RECORDS</span><h2>기록 통계</h2></header>
      <div className="statistics-grid">
        <div><span>이번 달 일기</span><strong>{summary.monthDiaryCount}</strong><small>일</small></div>
        <div><span>코디 등록일</span><strong>{summary.outfitDays}</strong><small>일</small></div>
        <div><span>현재 연속</span><strong>{summary.streak.current}</strong><small>일</small></div>
        <div><span>최고 연속</span><strong>{summary.streak.best}</strong><small>일</small></div>
      </div>
      <div className="writing-ratio">
        <div><span>타이핑 {Math.round((summary.typing / totalWriting) * 100)}%</span><span>손글씨 {Math.round((summary.handwriting / totalWriting) * 100)}%</span></div>
        <div><i style={{ width: `${(summary.typing / totalWriting) * 100}%` }} /><i style={{ width: `${(summary.handwriting / totalWriting) * 100}%` }} /></div>
      </div>
      <div className="mood-distribution">
        {moods.slice(0, 5).map(([mood, count]) => <span key={mood}><b>{mood}</b><i style={{ width: `${Math.max(8, (count / Math.max(...moods.map((item) => item[1]))) * 100)}%` }} /><small>{count}</small></span>)}
        {moods.length === 0 && <p>감정을 기록하면 분포가 보여요.</p>}
      </div>
      <p className="most-worn">가장 많이 입은 코디: <strong>{summary.mostWornLook ? `${summary.mostWornLook.tags[0] ?? "데일리"} 룩 (${summary.mostWornLook.wornCount}회)` : "아직 없음"}</strong></p>
    </section>
  );
}
