"use client";

const stickers = ["🍌", "🐵", "⭐", "💛", "🌿", "🎀", "☕", "🌼", "🎵", "🍰"];

export function StickerPicker({
  value,
  onChange,
}: {
  value: string[];
  onChange: (value: string[]) => void;
}) {
  const toggle = (sticker: string) => {
    onChange(
      value.includes(sticker) ? value.filter((item) => item !== sticker) : [...value, sticker],
    );
  };
  return (
    <fieldset className="metadata-fieldset">
      <legend>스티커</legend>
      <div className="sticker-options">
        {stickers.map((sticker) => (
          <button
            aria-label={`${sticker} 스티커 ${value.includes(sticker) ? "제거" : "추가"}`}
            aria-pressed={value.includes(sticker)}
            className={value.includes(sticker) ? "selected" : ""}
            key={sticker}
            onClick={() => toggle(sticker)}
            type="button"
          >
            {sticker}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
