"use client";

import type { DiaryWeather } from "@/types/diary";

const weathers: Array<{ value: DiaryWeather; icon: string }> = [
  { value: "맑음", icon: "☀️" },
  { value: "흐림", icon: "☁️" },
  { value: "비", icon: "🌧️" },
  { value: "눈", icon: "❄️" },
  { value: "바람", icon: "🍃" },
];

export function WeatherSelector({
  value,
  onChange,
}: {
  value: DiaryWeather | null;
  onChange: (value: DiaryWeather) => void;
}) {
  return (
    <fieldset className="metadata-fieldset">
      <legend>오늘의 날씨</legend>
      <div className="weather-options">
        {weathers.map((weather) => (
          <button
            aria-pressed={value === weather.value}
            className={value === weather.value ? "selected" : ""}
            key={weather.value}
            onClick={() => onChange(weather.value)}
            type="button"
          >
            <span aria-hidden="true">{weather.icon}</span>{weather.value}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
