"use client";

import { useState } from "react";
import { avatarCatalog } from "@/data/avatar-catalog";
import type { AvatarParts } from "@/types/outfit";
import { AvatarColorSelector } from "./avatar-color-selector";
import { MonkeyPoseSelector } from "./monkey-pose-selector";

type Tab = "hair" | "top" | "bottom" | "shoes" | "bag" | "accessory" | "monkeyPose";
const tabs: Array<{ value: Tab; label: string }> = [
  { value: "hair", label: "헤어" },
  { value: "top", label: "상의" },
  { value: "bottom", label: "하의" },
  { value: "shoes", label: "신발" },
  { value: "bag", label: "가방" },
  { value: "accessory", label: "액세서리" },
  { value: "monkeyPose", label: "몽이" },
];

export function AvatarPartSelector({
  value,
  onChange,
}: {
  value: AvatarParts;
  onChange: (value: AvatarParts) => void;
}) {
  const [tab, setTab] = useState<Tab>("hair");
  const update = (changes: Partial<AvatarParts>) => onChange({ ...value, ...changes });
  const catalogKey = tab === "monkeyPose" ? null : tab;
  const selected = tab === "monkeyPose" ? value.monkeyPose : value[tab];

  return (
    <section className="avatar-part-panel" aria-label="아바타 파츠 수정">
      <div className="part-tabs" role="tablist">
        {tabs.map((item) => (
          <button aria-selected={tab === item.value} className={tab === item.value ? "selected" : ""} key={item.value} onClick={() => setTab(item.value)} role="tab" type="button">
            {item.label}
          </button>
        ))}
      </div>
      <div className="part-panel-content" role="tabpanel">
        {tab === "monkeyPose" ? (
          <MonkeyPoseSelector onChange={(monkeyPose) => update({ monkeyPose })} value={value.monkeyPose} />
        ) : catalogKey ? (
          <div className="part-option-grid">
            {avatarCatalog[catalogKey].map(([id, label]) => (
              <button aria-pressed={selected === id} className={selected === id ? "selected" : ""} key={id} onClick={() => update({ [tab]: id })} type="button">
                <span aria-hidden="true">{tab === "hair" ? "💇‍♀️" : tab === "top" ? "👕" : tab === "bottom" ? "👖" : tab === "shoes" ? "👟" : tab === "bag" ? "👜" : "🎀"}</span>
                <small>{label}</small>
              </button>
            ))}
          </div>
        ) : null}
        {tab === "hair" && <AvatarColorSelector label="헤어 색" onChange={(hairColor) => update({ hairColor })} value={value.hairColor} />}
        {tab === "top" && <AvatarColorSelector label="상의 색" onChange={(topColor) => update({ topColor })} value={value.topColor} />}
        {tab === "bottom" && <AvatarColorSelector label="하의 색" onChange={(bottomColor) => update({ bottomColor })} value={value.bottomColor} />}
        {tab === "shoes" && <AvatarColorSelector label="신발 색" onChange={(shoesColor) => update({ shoesColor })} value={value.shoesColor} />}
        {tab === "bag" && <AvatarColorSelector label="가방 색" onChange={(bagColor) => update({ bagColor })} value={value.bagColor} />}
      </div>
    </section>
  );
}
