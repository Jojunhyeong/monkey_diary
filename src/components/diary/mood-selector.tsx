"use client";

import type { DiaryMood } from "@/types/diary";

export const moods: Array<{ value: DiaryMood; face: string }> = [
  { value: "신나요", face: "😆" },
  { value: "행복해요", face: "🥰" },
  { value: "평범해요", face: "🙂" },
  { value: "설레요", face: "😊" },
  { value: "피곤해요", face: "😪" },
  { value: "우울해요", face: "😔" },
  { value: "속상해요", face: "🥺" },
  { value: "화나요", face: "😠" },
];

export function MoodSelector({
  value,
  onChange,
}: {
  value: DiaryMood | null;
  onChange: (value: DiaryMood) => void;
}) {
  return (
    <fieldset className="metadata-fieldset">
      <legend>오늘의 감정</legend>
      <div className="mood-options">
        {moods.map((mood) => (
          <button
            aria-pressed={value === mood.value}
            className={value === mood.value ? "selected" : ""}
            key={mood.value}
            onClick={() => onChange(mood.value)}
            type="button"
          >
            <span className="monkey-mood" aria-hidden="true">
              <span>🐵</span><i>{mood.face}</i>
            </span>
            <small>{mood.value}</small>
          </button>
        ))}
      </div>
    </fieldset>
  );
}
