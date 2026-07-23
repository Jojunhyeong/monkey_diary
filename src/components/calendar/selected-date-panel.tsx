"use client";

import { Banana, ChevronRight, PenLine, Shirt, Type } from "lucide-react";
import Link from "next/link";
import { AvatarRenderer } from "@/components/avatar/avatar-renderer";
import { LocalMediaImage } from "@/components/media/local-media-image";
import { MonkeyRoom } from "@/components/monkey/monkey-room";
import type { DiaryEntry } from "@/types/diary";
import type { BananaTransaction } from "@/types/economy";
import type { OutfitWearRecord, WardrobeLook } from "@/types/outfit";

export function SelectedDatePanel({
  date,
  diaries,
  wears,
  looks,
  rewards,
}: {
  date: string;
  diaries: DiaryEntry[];
  wears: OutfitWearRecord[];
  looks: WardrobeLook[];
  rewards: BananaTransaction[];
}) {
  const diary = diaries[0];
  const wear = wears[0];
  const look = wear ? looks.find((item) => item.id === wear.lookId) : undefined;
  const banana = rewards.filter((reward) => reward.currency === "banana").reduce((sum, reward) => sum + reward.amount, 0);
  const golden = rewards.filter((reward) => reward.currency === "golden-banana").reduce((sum, reward) => sum + reward.amount, 0);
  return (
    <aside className="selected-date-panel">
      <header><span className="section-kicker">SELECTED DAY</span><h2>{Number(date.slice(5, 7))}월 {Number(date.slice(8, 10))}일</h2></header>
      {!diary && !look ? (
        <div className="selected-empty">
          <MonkeyRoom compact mood={null} />
          <strong>아직 기록이 없는 날이에요</strong>
          <p>그날의 마음이나 코디를 천천히 남겨보세요.</p>
          <Link href="/diary/new">일기 쓰기</Link>
        </div>
      ) : (
        <>
          {diary && (
            <section className="selected-diary-card">
              <div className="selected-card-heading"><span>{diary.mood ?? "🐵"}</span><div><small>오늘의 일기</small><h3>{diary.title}</h3></div></div>
              {diary.thumbnailMediaId ? (
                <LocalMediaImage alt="손글씨 일기 썸네일" mediaId={diary.thumbnailMediaId} />
              ) : (
                <p>{diary.typedDocument?.plainText || "손글씨로 남긴 기록이에요."}</p>
              )}
              <div className="selected-meta">
                <span>{diary.writingMode === "typing" ? <Type /> : <PenLine />}{diary.writingMode === "typing" ? "타이핑" : "손글씨"}</span>
                <Link href={`/diary/${diary.id}`}>일기 상세 <ChevronRight /></Link>
              </div>
            </section>
          )}
          {look && wear && (
            <section className="selected-outfit-card">
              <AvatarRenderer parts={look.avatarParts} />
              <div><small>오늘의 코디</small><strong>{look.tags[0] ?? "데일리"} 룩</strong><p>{look.avatarParts.top} · {look.avatarParts.bottom}</p><Link href={`/outfit/${look.id}`}><Shirt /> 코디 상세</Link></div>
            </section>
          )}
          {(banana > 0 || golden > 0) && (
            <section className="selected-rewards">
              <strong><Banana /> 이날 받은 보상</strong>
              {banana > 0 && <span>🍌 +{banana}</span>}
              {golden > 0 && <span>✨ +{golden} 황금 바나나</span>}
            </section>
          )}
        </>
      )}
    </aside>
  );
}
