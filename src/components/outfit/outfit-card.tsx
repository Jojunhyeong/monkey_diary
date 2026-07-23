"use client";

import { CalendarCheck, Eye, Repeat2 } from "lucide-react";
import Link from "next/link";
import { AvatarRenderer } from "@/components/avatar/avatar-renderer";
import type { WardrobeLook } from "@/types/outfit";

const seasonLabels = { spring: "봄", summer: "여름", autumn: "가을", winter: "겨울" };

export function OutfitCard({
  look,
  onReuse,
}: {
  look: WardrobeLook;
  onReuse: (look: WardrobeLook) => void;
}) {
  return (
    <article className="outfit-card">
      <div className="outfit-card-avatar"><AvatarRenderer parts={look.avatarParts} /></div>
      <div className="outfit-card-body">
        <div className="outfit-card-date"><CalendarCheck /> 최근 {look.lastWornAt}</div>
        <h2>{look.tags[0] ?? "나의 코디"} 룩</h2>
        <div className="outfit-color-row">{look.dominantColors.map((color) => <i key={color} style={{ "--look-color": color } as React.CSSProperties} />)}<span>{seasonLabels[look.season]}</span></div>
        <p>{look.tags.map((tag) => <span key={tag}>#{tag}</span>)}</p>
        <div className="outfit-card-stats"><strong>{look.wornCount}회</strong> 착용</div>
        <div className="outfit-card-actions">
          <button onClick={() => onReuse(look)} type="button"><Repeat2 /> 다시 입기</button>
          <Link href={`/outfit/${look.id}`}><Eye /> 상세</Link>
        </div>
      </div>
    </article>
  );
}
