"use client";

import { Banana, Camera, ChevronRight, CloudSun, Flame, Sparkles } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { AvatarPlaceholder } from "@/components/avatar/avatar-placeholder";
import { AvatarRenderer } from "@/components/avatar/avatar-renderer";
import { WritingModeCard } from "@/components/diary/writing-mode-card";
import { PageHeader } from "@/components/layout/page-header";
import { MonkeyCharacter } from "@/components/monkey/monkey-character";
import { MonkeyRoom } from "@/components/monkey/monkey-room";
import { AchievementCard } from "@/components/rewards/achievement-card";
import { RewardProgress } from "@/components/rewards/reward-progress";
import { StatisticsSummary } from "@/components/rewards/statistics-summary";
import { StreakCard } from "@/components/rewards/streak-card";
import { AppButtonLink } from "@/components/ui/app-button";
import { AppCard } from "@/components/ui/app-card";
import { useDiaries } from "@/hooks/use-diaries";
import { useBananaBalance } from "@/hooks/use-banana-balance";
import { useInsights } from "@/hooks/use-insights";
import { useTodayOverview } from "@/hooks/use-today-overview";

export default function Home() {
  const { diaries } = useDiaries();
  const { banana: bananaBalance } = useBananaBalance();
  const { summary, achievements } = useInsights();
  const todayOverview = useTodayOverview();
  const todayDiary = todayOverview.diaries[0];
  const todayWear = todayOverview.wears[0];
  const todayLook = todayWear
    ? todayOverview.looks.find((look) => look.id === todayWear.lookId)
    : undefined;
  const dashboard = useMemo(() => {
    const now = new Date();
    const currentMonth = diaries.filter((diary) => {
      const date = new Date(`${diary.date}T00:00:00`);
      return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
    });
    const moodCounts = diaries.reduce<Record<string, number>>((counts, diary) => {
      if (diary.mood) counts[diary.mood] = (counts[diary.mood] ?? 0) + 1;
      return counts;
    }, {});
    const favoriteMood =
      Object.entries(moodCounts).sort((left, right) => right[1] - left[1])[0]?.[0] ?? "아직 없음";
    const uniqueDates = new Set(diaries.map((diary) => diary.date));
    let streak = 0;
    const cursor = new Date();
    while (uniqueDates.has(cursor.toISOString().slice(0, 10))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return {
      currentMonth,
      streak,
      favoriteMood,
      stats: [
        { label: "이번 달 기록", value: `${currentMonth.length}일`, accent: "yellow" },
        { label: "연속 기록", value: `${streak}일`, accent: "peach" },
        { label: "보유 바나나", value: `${bananaBalance}개`, accent: "green" },
        { label: "자주 느낀 감정", value: favoriteMood, accent: "cream" },
      ],
    };
  }, [bananaBalance, diaries]);
  const recentEntries = diaries.slice(0, 3);

  return (
    <div className="home-page">
      <PageHeader />

      <div className="home-grid">
        <section aria-labelledby="today-title">
          <div className="section-heading">
            <div>
              <span className="section-kicker">TODAY</span>
              <h2 id="today-title">오늘의 나</h2>
            </div>
            <span className="sticker-note">천천히, 나답게 ♡</span>
          </div>
          <AppCard className="today-card">
            <div className="paper-tape" aria-hidden="true" />
            <div className="character-scene">
              <span className="banana-doodle" aria-hidden="true">⌁</span>
              {todayLook ? (
                <AvatarRenderer className="today-avatar-renderer" parts={todayLook.avatarParts} />
              ) : (
                <>
                  <AvatarPlaceholder />
                  <MonkeyCharacter className="today-monkey" size={145} />
                </>
              )}
            </div>
            <div className="today-details">
              <span className="mood-chip">😊 {todayDiary?.mood ? `오늘은 ${todayDiary.mood}` : "오늘의 감정을 기다리고 있어요"}</span>
              <h3>{todayDiary ? todayDiary.title : "오늘의 이야기를 남겨볼까요?"}</h3>
              <p>{todayDiary?.typedDocument?.plainText || (todayDiary ? "손글씨로 남긴 오늘의 기록이에요." : "오늘의 마음도, 옷도 몽이와 하나씩 채워봐요.")}</p>
              <div className="today-meta">
                <span><CloudSun aria-hidden="true" /> {todayDiary?.weather ?? "날씨 미선택"}</span>
                <span><Camera aria-hidden="true" /> {todayLook ? `${todayLook.tags[0] ?? "오늘의"} 코디` : "코디 미등록"}</span>
              </div>
              <div className="today-actions">
                <AppButtonLink href={todayDiary ? `/diary/${todayDiary.id}` : "/diary/new?mode=typing"}>{todayDiary ? "오늘 일기 보기" : "일기 쓰기"} <ChevronRight size={18} /></AppButtonLink>
                <AppButtonLink href={todayLook ? `/outfit/${todayLook.id}` : "/outfit/new"} variant="secondary">{todayLook ? "오늘 코디 보기" : "코디 등록"}</AppButtonLink>
              </div>
            </div>
          </AppCard>

          <section aria-labelledby="quick-title" className="section-block">
            <div className="section-heading compact">
              <div>
                <span className="section-kicker">QUICK NOTE</span>
                <h2 id="quick-title">빠른 기록</h2>
              </div>
              <p>오늘의 기록 방식을 골라주세요.</p>
            </div>
            <div className="writing-grid">
              <WritingModeCard mode="typing" />
              <WritingModeCard mode="handwriting" />
            </div>
          </section>

          <section aria-labelledby="recent-title" className="section-block">
            <div className="section-heading compact">
              <div>
                <span className="section-kicker">MY STORIES</span>
                <h2 id="recent-title">최근 기록</h2>
              </div>
              <Link className="text-button" href="/diary">모두 보기 <ChevronRight size={16} /></Link>
            </div>
            <div className="recent-list">
              {recentEntries.length === 0 && (
                <div className="home-empty-record">아직 기록이 없어요. 첫 일기를 남겨볼까요? 🍌</div>
              )}
              {recentEntries.map((entry) => (
                <Link className="recent-entry" href={`/diary/${entry.id}`} key={entry.id}>
                  <div className="date-stamp">
                    <strong>{Number(entry.date.slice(-2))}</strong>
                    <span>{new Date(`${entry.date}T00:00:00`).toLocaleDateString("ko-KR", { weekday: "short" })}</span>
                  </div>
                  <div className="entry-copy">
                    <div>
                      <span className={`mode-badge mode-badge--${entry.writingMode}`}>
                        {entry.writingMode === "typing" ? "타이핑" : "손글씨"}
                      </span>
                      <span className="entry-mood">{entry.mood ?? "감정 미선택"}</span>
                    </div>
                    <h3>{entry.title}</h3>
                    <p>{entry.typedDocument?.plainText || "손글씨로 남긴 소중한 기록이에요."}</p>
                  </div>
                  <ChevronRight aria-hidden="true" className="entry-arrow" />
                </Link>
              ))}
            </div>
          </section>
        </section>

        <aside aria-label="나의 기록 요약" className="home-aside">
          <AppCard className="banana-reward-card">
            <div>
              <span className="mini-label">오늘의 선물</span>
              <h2>기록하고 바나나 받기!</h2>
              <p>일기와 코디를 모두 남기면<br />몽이가 바나나를 가져와요.</p>
            </div>
            <div className="reward-visual">
              <Banana aria-hidden="true" />
              <span>+9</span>
            </div>
          </AppCard>

          <section aria-labelledby="stats-title" className="stats-section">
            <div className="section-heading compact">
              <div>
                <span className="section-kicker">JULY</span>
                <h2 id="stats-title">기록 현황</h2>
              </div>
              <Sparkles aria-hidden="true" className="heading-icon" />
            </div>
            <div className="stats-grid">
              {dashboard.stats.map((stat) => (
                <AppCard className={`stat-card stat-card--${stat.accent}`} key={stat.label}>
                  {stat.label === "연속 기록" && <Flame aria-hidden="true" size={18} />}
                  {stat.label === "보유 바나나" && <Banana aria-hidden="true" size={18} />}
                  <span>{stat.label}</span>
                  <strong>{stat.value}</strong>
                </AppCard>
              ))}
            </div>
          </section>

          <AppCard className="calendar-peek">
            <div className="calendar-title">
              <div>
                <span className="section-kicker">MONTHLY</span>
                <h2>7월의 기록</h2>
              </div>
                <span>{dashboard.currentMonth.length} / 31일</span>
            </div>
            <div aria-label="7월 기록 분포" className="calendar-dots">
              {Array.from({ length: 31 }, (_, index) => (
                <span className={dashboard.currentMonth.some((diary) => Number(diary.date.slice(-2)) === index + 1) ? "recorded" : ""} key={index}>
                  {index + 1}
                </span>
              ))}
            </div>
            <div className="streak-row">
              <span><Flame aria-hidden="true" size={18} /> {dashboard.streak}일 연속 기록 중</span>
              <span>잘하고 있어요!</span>
            </div>
          </AppCard>

          <AppCard className="quote-card">
            <span aria-hidden="true">“</span>
            <p>작은 기록이 모여<br />우리의 소중한 하루가 돼요.</p>
            <small>— 몽이의 한마디 🍌</small>
          </AppCard>

          {summary && (
            <>
              <StreakCard streak={summary.streak} />
              <RewardProgress streak={summary.streak} />
            </>
          )}

          <section className="home-monkey-room">
            <div className="section-heading compact"><div><span className="section-kicker">MONG&apos;S ROOM</span><h2>몽이의 방</h2></div><Link className="text-button" href="/monkey">꾸미기 <ChevronRight size={16} /></Link></div>
            <MonkeyRoom mood={todayDiary?.mood ?? null} />
          </section>
        </aside>
      </div>

      {summary && (
        <div className="home-insights">
          <StatisticsSummary summary={summary} />
          <section className="home-achievements">
            <div className="section-heading compact"><div><span className="section-kicker">COLLECTION</span><h2>다음 업적</h2></div></div>
            <div>{achievements.filter((item) => !item.progress.unlockedAt).slice(0, 2).map((item) => <AchievementCard definition={item.definition} key={item.definition.id} progress={item.progress} />)}</div>
          </section>
        </div>
      )}
    </div>
  );
}
