import { Banana, PenLine, Shirt, Type } from "lucide-react";
import type { DiaryEntry } from "@/types/diary";
import type { OutfitWearRecord } from "@/types/outfit";

const moodFaces: Record<string, string> = {
  신나요: "😆", 행복해요: "🥰", 평범해요: "🙂", 설레요: "😊",
  피곤해요: "😪", 우울해요: "😔", 속상해요: "🥺", 화나요: "😠",
};

export function CalendarDayCell({
  date,
  currentMonth,
  today,
  selected,
  diaries,
  wears,
  rewarded,
  onSelect,
}: {
  date: Date;
  currentMonth: boolean;
  today: boolean;
  selected: boolean;
  diaries: DiaryEntry[];
  wears: OutfitWearRecord[];
  rewarded: boolean;
  onSelect: () => void;
}) {
  const diary = diaries[0];
  return (
    <button
      aria-label={`${date.getMonth() + 1}월 ${date.getDate()}일${diary ? `, ${diary.title}` : ""}`}
      aria-pressed={selected}
      className={`calendar-day ${currentMonth ? "" : "outside"} ${today ? "today" : ""} ${selected ? "selected" : ""}`}
      onClick={onSelect}
      type="button"
    >
      <time dateTime={`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`}>
        {date.getDate()}
      </time>
      {diary && <span className="day-mood" aria-hidden="true">{diary.mood ? moodFaces[diary.mood] : "🐵"}</span>}
      <span className="day-markers">
        {diary?.writingMode === "handwriting" && <PenLine aria-label="손글씨 일기" />}
        {diary?.writingMode === "typing" && <Type aria-label="타이핑 일기" />}
        {wears.length > 0 && <Shirt aria-label="코디 기록" />}
        {rewarded && <Banana aria-label="보상 받은 날" className="reward-marker" />}
      </span>
      {diaries.length > 1 && <small>+{diaries.length - 1}</small>}
    </button>
  );
}
