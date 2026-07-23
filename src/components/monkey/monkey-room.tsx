"use client";

import { Banana } from "lucide-react";
import { MonkeyCharacter } from "@/components/monkey/monkey-character";
import { useEconomy } from "@/hooks/use-economy";
import type { DiaryMood } from "@/types/diary";
import type { MonkeyProfile } from "@/types/economy";

const itemEmoji: Record<string, string> = {
  "strawberry-hat": "🍓", "banana-hat": "🍌", "first-outfit-bow": "🎀",
  "yellow-raincoat": "🧥", "striped-pajamas": "🌙", "tiny-overalls": "👖",
  "mini-camera": "📷", "banana-cushion": "🍌", "small-bed": "🛏️",
  "cloud-rug": "☁️", "potted-plant": "🪴", "banana-lamp": "💡",
  "record-30-trophy": "🏆",
};

function moodState(mood: DiaryMood | null) {
  if (!mood) return { label: "연필을 들고 오늘 이야기를 기다리는 중", className: "waiting", bubble: "오늘은 어떤 하루였어? ✏️" };
  if (["신나요", "행복해요", "설레요"].includes(mood)) return { label: "바나나를 흔들며 행복해하는 중", className: "happy", bubble: "오늘 정말 멋졌어! 🍌" };
  if (["우울해요", "속상해요"].includes(mood)) return { label: "사용자 곁에 기대어 앉아 있는 중", className: "sad", bubble: "내가 옆에 있을게." };
  if (mood === "피곤해요") return { label: "쿠션에서 졸고 있는 중", className: "tired", bubble: "우리 조금 쉬어가자… zZ" };
  if (mood === "화나요") return { label: "바나나를 꼭 안고 눈치를 보는 중", className: "nervous", bubble: "바나나 반쪽 나눠 먹을래?" };
  return { label: "편안하게 방에서 쉬는 중", className: "calm", bubble: "오늘도 수고했어!" };
}

export function MonkeyRoom({
  compact = false,
  mood = null,
  profileOverride,
}: {
  compact?: boolean;
  mood?: DiaryMood | null;
  profileOverride?: MonkeyProfile;
}) {
  const { profile } = useEconomy();
  const active = profileOverride ?? profile;
  const state = moodState(mood);
  const equipped = active?.equipped;
  return (
    <div aria-label={`${active?.name ?? "몽이"}가 ${state.label}`} className={`monkey-room ${compact ? "compact" : ""} monkey-state-${state.className} ${equipped?.pose ?? ""} ${equipped?.expression ?? ""}`} role="img">
      <div className={`room-wall ${equipped?.roomBackground ? "decorated" : ""}`}>
        {equipped?.lighting && <span className="room-light">{itemEmoji[equipped.lighting] ?? "💡"}</span>}
        {equipped?.decoration && <span className="room-decoration">{itemEmoji[equipped.decoration] ?? "🪴"}</span>}
        <span className="room-window" aria-hidden="true">☁️</span>
      </div>
      <div className="room-floor">
        {equipped?.rug && <span className="room-rug">{itemEmoji[equipped.rug] ?? "☁️"}</span>}
        {equipped?.bed && <span className="room-bed">{itemEmoji[equipped.bed] ?? "🛏️"}</span>}
        <span className="banana-bowl"><Banana />🍌🍌</span>
        <div className="dressed-monkey">
          <MonkeyCharacter size={compact ? 105 : 175} />
          {equipped?.hat && <span className="monkey-hat">{itemEmoji[equipped.hat] ?? "🎩"}</span>}
          {equipped?.clothes && <span className="monkey-clothes">{itemEmoji[equipped.clothes] ?? "👕"}</span>}
          {equipped?.held && <span className="monkey-held">{itemEmoji[equipped.held] ?? "🧸"}</span>}
        </div>
      </div>
      {!compact && <div className="monkey-speech">{state.bubble}</div>}
    </div>
  );
}
