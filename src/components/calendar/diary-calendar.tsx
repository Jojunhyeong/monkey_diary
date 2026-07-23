"use client";

import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { DiaryEntry } from "@/types/diary";
import type { BananaTransaction } from "@/types/economy";
import type { OutfitWearRecord } from "@/types/outfit";
import { CalendarDayCell } from "./calendar-day-cell";

export function DiaryCalendar({
  month,
  selectedDate,
  diaries,
  wears,
  rewardDates,
  onMonthChange,
  onDateChange,
}: {
  month: Date;
  selectedDate: Date;
  diaries: DiaryEntry[];
  wears: OutfitWearRecord[];
  rewardDates: Set<string>;
  transactions?: BananaTransaction[];
  onMonthChange: (month: Date) => void;
  onDateChange: (date: Date) => void;
}) {
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month), { weekStartsOn: 0 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 0 }),
  });
  const today = new Date();
  return (
    <section className="diary-calendar">
      <header>
        <div><span className="section-kicker">MONTHLY STORY</span><h1>{format(month, "yyyy년 M월")}</h1></div>
        <div className="calendar-navigation">
          <button aria-label="이전 달" onClick={() => onMonthChange(addMonths(month, -1))} type="button"><ChevronLeft /></button>
          <button onClick={() => { onMonthChange(today); onDateChange(today); }} type="button">오늘</button>
          <button aria-label="다음 달" onClick={() => onMonthChange(addMonths(month, 1))} type="button"><ChevronRight /></button>
        </div>
      </header>
      <div className="weekday-row">{["일", "월", "화", "수", "목", "금", "토"].map((day) => <span key={day}>{day}</span>)}</div>
      <div className="calendar-grid">
        {days.map((date) => {
          const key = format(date, "yyyy-MM-dd");
          return (
            <CalendarDayCell
              currentMonth={isSameMonth(date, month)}
              date={date}
              diaries={diaries.filter((diary) => diary.date === key)}
              key={key}
              onSelect={() => onDateChange(date)}
              rewarded={rewardDates.has(key)}
              selected={isSameDay(date, selectedDate)}
              today={isSameDay(date, today)}
              wears={wears.filter((wear) => wear.date === key)}
            />
          );
        })}
      </div>
      <div className="calendar-legend">
        <span>🐵 감정</span><span>✎ 일기 방식</span><span>👕 코디</span><span>🍌 보상</span>
      </div>
    </section>
  );
}
