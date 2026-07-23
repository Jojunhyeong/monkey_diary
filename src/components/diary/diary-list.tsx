"use client";

import { Grid2X2, List, PenLine } from "lucide-react";
import { useMemo, useState } from "react";
import { MonkeyCharacter } from "@/components/monkey/monkey-character";
import { AppButtonLink } from "@/components/ui/app-button";
import { moods } from "./mood-selector";
import type { DiaryMood, DiaryWritingMode } from "@/types/diary";
import { useDiaries } from "@/hooks/use-diaries";
import { DiaryCard } from "./diary-card";

export function DiaryList() {
  const [view, setView] = useState<"card" | "list">("card");
  const [mode, setMode] = useState<DiaryWritingMode | "all">("all");
  const [mood, setMood] = useState<DiaryMood | "all">("all");
  const filter = useMemo(() => ({ writingMode: mode, mood }), [mode, mood]);
  const { diaries, loading } = useDiaries(filter);

  return (
    <div className="diary-page diary-list-page">
      <header className="diary-list-header">
        <div>
          <span className="section-kicker">MY STORIES</span>
          <h1>나의 일기</h1>
          <p>차곡차곡 모인 나의 하루를 다시 만나보세요.</p>
        </div>
        <AppButtonLink href="/diary/new"><PenLine /> 새 일기 쓰기</AppButtonLink>
      </header>
      <div className="diary-list-controls">
        <label>작성 방식
          <select onChange={(event) => setMode(event.target.value as DiaryWritingMode | "all")} value={mode}>
            <option value="all">전체</option><option value="typing">타이핑</option><option value="handwriting">손글씨</option>
          </select>
        </label>
        <label>감정
          <select onChange={(event) => setMood(event.target.value as DiaryMood | "all")} value={mood}>
            <option value="all">전체</option>
            {moods.map((item) => <option key={item.value} value={item.value}>{item.face} {item.value}</option>)}
          </select>
        </label>
        <div aria-label="보기 방식" className="view-toggle">
          <button aria-label="카드 보기" aria-pressed={view === "card"} onClick={() => setView("card")} type="button"><Grid2X2 /></button>
          <button aria-label="간단한 목록 보기" aria-pressed={view === "list"} onClick={() => setView("list")} type="button"><List /></button>
        </div>
      </div>
      {loading ? (
        <div className="diary-loading"><span>🍌</span><p>일기를 불러오고 있어요…</p></div>
      ) : diaries.length ? (
        <div className={`diary-collection diary-collection--${view}`}>
          {diaries.map((diary) => <DiaryCard diary={diary} key={diary.id} view={view} />)}
        </div>
      ) : (
        <div className="diary-empty">
          <MonkeyCharacter size={150} />
          <h2>{mode === "all" && mood === "all" ? "아직 기록이 없어요" : "조건에 맞는 기록이 없어요"}</h2>
          <p>오늘의 마음을 남기면 몽이가 소중히 간직해 줄게요.</p>
          <AppButtonLink href="/diary/new">첫 일기 작성하기</AppButtonLink>
        </div>
      )}
    </div>
  );
}
