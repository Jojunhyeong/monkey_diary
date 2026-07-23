"use client";

import { format } from "date-fns";
import { useEffect, useMemo, useState } from "react";
import { calendarService } from "@/services/calendar.service";
import type { DiaryEntry } from "@/types/diary";
import type { BananaTransaction } from "@/types/economy";
import type { OutfitWearRecord, WardrobeLook } from "@/types/outfit";
import { DiaryCalendar } from "./diary-calendar";
import { SelectedDatePanel } from "./selected-date-panel";

interface MonthData {
  diaries: DiaryEntry[];
  wears: OutfitWearRecord[];
  looks: WardrobeLook[];
  transactions: BananaTransaction[];
}
interface DateData {
  diaries: DiaryEntry[];
  wears: OutfitWearRecord[];
  looks: WardrobeLook[];
  rewards: BananaTransaction[];
}

export function CalendarPage() {
  const [month, setMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [monthData, setMonthData] = useState<MonthData>({ diaries: [], wears: [], looks: [], transactions: [] });
  const [dateData, setDateData] = useState<DateData>({ diaries: [], wears: [], looks: [], rewards: [] });
  useEffect(() => {
    let active = true;
    void calendarService.getMonth(month).then((result) => {
      if (active) setMonthData(result as MonthData);
    });
    return () => { active = false; };
  }, [month]);
  useEffect(() => {
    let active = true;
    void calendarService.getDate(format(selectedDate, "yyyy-MM-dd")).then((result) => {
      if (active) setDateData(result as DateData);
    });
    return () => { active = false; };
  }, [selectedDate]);
  const rewardDates = useMemo(
    () => calendarService.rewardDates(monthData.transactions, new Map(monthData.diaries.map((diary) => [diary.id, diary.date]))),
    [monthData],
  );
  return (
    <div className="calendar-page">
      <DiaryCalendar
        diaries={monthData.diaries}
        month={month}
        onDateChange={setSelectedDate}
        onMonthChange={setMonth}
        rewardDates={rewardDates}
        selectedDate={selectedDate}
        wears={monthData.wears}
      />
      <SelectedDatePanel
        date={format(selectedDate, "yyyy-MM-dd")}
        diaries={dateData.diaries}
        looks={dateData.looks}
        rewards={dateData.rewards}
        wears={dateData.wears}
      />
    </div>
  );
}
