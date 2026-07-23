"use client";

import { Camera, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { mediaRepository } from "@/repositories/media.repository";
import type { DiaryEntry } from "@/types/diary";

function Thumbnail({ id }: { id: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let objectUrl: string | null = null;
    void mediaRepository.getById(id).then((media) => {
      if (!media) return;
      objectUrl = URL.createObjectURL(media.blob);
      setUrl(objectUrl);
    });
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id]);
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt="수기 일기 미리보기" className="diary-thumbnail" src={url} />
  ) : (
    <span className="diary-thumbnail-loading">🍌</span>
  );
}

export function DiaryCard({ diary, view }: { diary: DiaryEntry; view: "card" | "list" }) {
  const date = new Date(`${diary.date}T00:00:00`);
  return (
    <Link className={`diary-card diary-card--${view}`} href={`/diary/${diary.id}`}>
      {diary.thumbnailMediaId ? (
        <Thumbnail id={diary.thumbnailMediaId} />
      ) : (
        <div className="typed-preview">
          <span aria-hidden="true">{diary.stickerIds[0] ?? "🍌"}</span>
          <p>{diary.typedDocument?.plainText || "기록한 내용을 열어보세요."}</p>
        </div>
      )}
      <div className="diary-card-body">
        <div className="diary-card-meta">
          <time dateTime={diary.date}>
            {date.getMonth() + 1}월 {date.getDate()}일
          </time>
          <span className={`mode-badge mode-badge--${diary.writingMode}`}>
            {diary.writingMode === "typing" ? "타이핑" : "손글씨"}
          </span>
        </div>
        <h2>{diary.title}</h2>
        <p>{diary.mood ?? "감정 미선택"} · {diary.weather ?? "날씨 미선택"}</p>
        <div className="diary-card-footer">
          <span><Camera aria-hidden="true" /> {diary.photoMediaIds.length}</span>
          <small>{new Date(diary.updatedAt).toLocaleString("ko-KR", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })} 수정</small>
        </div>
      </div>
      <ChevronRight aria-hidden="true" className="diary-card-arrow" />
    </Link>
  );
}
