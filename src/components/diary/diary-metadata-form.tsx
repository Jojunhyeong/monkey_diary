"use client";

import type { DiaryEditorSnapshot } from "@/types/diary";
import { DiaryOutfitConnector } from "./diary-outfit-connector";
import { ImageAttachmentPicker } from "./image-attachment-picker";
import { MoodSelector } from "./mood-selector";
import { StickerPicker } from "./sticker-picker";
import { WeatherSelector } from "./weather-selector";

export function DiaryMetadataForm({
  snapshot,
  onChange,
}: {
  snapshot: DiaryEditorSnapshot;
  onChange: (changes: Partial<DiaryEditorSnapshot>) => void;
}) {
  return (
    <aside className="metadata-panel">
      <label className="metadata-date">
        <span>기록 날짜</span>
        <input
          onChange={(event) => onChange({ date: event.target.value })}
          type="date"
          value={snapshot.date}
        />
      </label>
      <MoodSelector onChange={(mood) => onChange({ mood })} value={snapshot.mood} />
      <WeatherSelector onChange={(weather) => onChange({ weather })} value={snapshot.weather} />
      <ImageAttachmentPicker
        onChange={(photoMediaIds) => onChange({ photoMediaIds })}
        value={snapshot.photoMediaIds}
      />
      <StickerPicker onChange={(stickerIds) => onChange({ stickerIds })} value={snapshot.stickerIds} />
      <DiaryOutfitConnector
        date={snapshot.date}
        onChange={(outfitId) => onChange({ outfitId })}
        value={snapshot.outfitId}
      />
    </aside>
  );
}
