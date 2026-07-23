"use client";

import { useEffect, useState } from "react";
import { localDateKey } from "@/lib/date-key";
import { calendarService } from "@/services/calendar.service";
import { diaryBrowserEventName } from "@/services/diary-events";
import { outfitBrowserEventName } from "@/services/outfit-events";

type Overview = Awaited<ReturnType<typeof calendarService.getDate>>;

export function useTodayOverview() {
  const [overview, setOverview] = useState<Overview>({ diaries: [], wears: [], looks: [], rewards: [] });
  useEffect(() => {
    let active = true;
    const load = () => {
      void calendarService.getDate(localDateKey()).then((result) => {
        if (active) setOverview(result);
      });
    };
    const initial = window.setTimeout(load, 0);
    window.addEventListener(diaryBrowserEventName, load);
    window.addEventListener(outfitBrowserEventName, load);
    return () => {
      active = false;
      window.clearTimeout(initial);
      window.removeEventListener(diaryBrowserEventName, load);
      window.removeEventListener(outfitBrowserEventName, load);
    };
  }, []);
  return overview;
}
