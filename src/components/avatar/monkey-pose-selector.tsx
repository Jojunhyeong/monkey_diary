"use client";

import { avatarCatalog } from "@/data/avatar-catalog";

export function MonkeyPoseSelector({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="part-option-grid">
      {avatarCatalog.monkeyPose.map(([id, label]) => (
        <button aria-pressed={value === id} className={value === id ? "selected" : ""} key={id} onClick={() => onChange(id)} type="button">
          <span aria-hidden="true">🐵</span><small>{label}</small>
        </button>
      ))}
    </div>
  );
}
