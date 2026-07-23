"use client";

import { avatarColors } from "@/data/avatar-catalog";

export function AvatarColorSelector({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className="avatar-color-selector">
      <legend>{label}</legend>
      <div>
        {avatarColors.map((color) => (
          <button
            aria-label={`${label} ${color.label}`}
            aria-pressed={value.toLowerCase() === color.value.toLowerCase()}
            key={color.value}
            onClick={() => onChange(color.value)}
            style={{ "--swatch": color.value } as React.CSSProperties}
            title={color.label}
            type="button"
          />
        ))}
      </div>
    </fieldset>
  );
}
