"use client";

import { Camera, Eye, Shirt } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AvatarRenderer } from "@/components/avatar/avatar-renderer";
import { LocalMediaImage } from "@/components/media/local-media-image";
import { outfitService } from "@/services/outfit.service";
import type { OutfitWearRecord, WardrobeLook } from "@/types/outfit";

export function DiaryOutfitDetail({ wearRecordId }: { wearRecordId: string }) {
  const [data, setData] = useState<{ look: WardrobeLook; wearRecord: OutfitWearRecord } | null>(null);
  const [showPhoto, setShowPhoto] = useState(false);
  useEffect(() => {
    let active = true;
    void outfitService.getWearRecordWithLook(wearRecordId).then((result) => {
      if (active) setData(result ?? null);
    });
    return () => {
      active = false;
    };
  }, [wearRecordId]);
  if (!data) return null;
  const { look } = data;
  return (
    <section className="diary-linked-outfit">
      <div className="linked-outfit-heading"><div><Shirt /><h2>이날의 코디</h2></div><Link href={`/outfit/${look.id}`}><Eye /> 코디 상세</Link></div>
      <div className="linked-outfit-content">
        <AvatarRenderer parts={look.avatarParts} />
        <div>
          <strong>{look.tags[0] ?? "오늘의"} 룩</strong>
          <p>{look.avatarParts.top} · {look.avatarParts.bottom} · {look.avatarParts.shoes}</p>
          <div className="result-tags">{look.tags.map((tag) => <span key={tag}>#{tag}</span>)}</div>
          {look.originalImageId && <button onClick={() => setShowPhoto((value) => !value)} type="button"><Camera /> {showPhoto ? "원본 사진 숨기기" : "원본 사진 보기"}</button>}
        </div>
      </div>
      {showPhoto && look.originalImageId && <LocalMediaImage alt="이날 등록한 원본 코디 사진" mediaId={look.originalImageId} />}
    </section>
  );
}
