"use client";

import { ArrowLeft, Calendar, CloudSun, PencilLine, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppDialog } from "@/components/ui/app-dialog";
import { ImageAttachmentPicker } from "./image-attachment-picker";
import { HandwritingCanvas } from "./handwriting-canvas";
import { diaryService } from "@/services/diary.service";
import { sanitizeDiaryHtml } from "@/lib/sanitize-html";
import type { DiaryEntry, HandwritingDocument } from "@/types/diary";
import { DiaryOutfitDetail } from "./diary-outfit-detail";

export function DiaryDetail({ id }: { id: string }) {
  const router = useRouter();
  const [data, setData] = useState<{
    diary: DiaryEntry;
    handwritingDocument: HandwritingDocument | null;
  } | null>(null);
  const [missing, setMissing] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    let active = true;
    void diaryService.get(id).then((result) => {
      if (!active) return;
      if (result) setData(result);
      else setMissing(true);
    });
    return () => {
      active = false;
    };
  }, [id]);

  if (missing) {
    return <div className="diary-page diary-empty"><h1>일기를 찾을 수 없어요</h1><Link href="/diary">목록으로 돌아가기</Link></div>;
  }
  if (!data) return <div className="diary-loading"><span>🍌</span><p>일기를 펼치고 있어요…</p></div>;
  const { diary, handwritingDocument } = data;
  return (
    <article className="diary-page detail-page">
      <header className="detail-header">
        <Link aria-label="일기 목록으로 돌아가기" className="editor-back" href="/diary"><ArrowLeft /></Link>
        <div>
          <div className="detail-meta-line">
            <span className={`mode-badge mode-badge--${diary.writingMode}`}>{diary.writingMode === "typing" ? "타이핑" : "손글씨"}</span>
            <span>{diary.mood ?? "감정 미선택"}</span>
          </div>
          <h1>{diary.title}</h1>
          <p><Calendar /> {diary.date} <CloudSun /> {diary.weather ?? "날씨 미선택"}</p>
        </div>
        <div className="detail-actions">
          <Link href={`/diary/${id}/edit`}><PencilLine /> 수정</Link>
          <button onClick={() => setDeleteOpen(true)} type="button"><Trash2 /> 삭제</button>
        </div>
      </header>
      <div className="detail-paper">
        {diary.writingMode === "typing" ? (
          <div
            className="typed-document"
            dangerouslySetInnerHTML={{ __html: sanitizeDiaryHtml(diary.typedDocument?.html ?? "") }}
          />
        ) : (
          <div className="handwriting-detail-pages">
            {handwritingDocument?.pages.map((page, index) => (
              <div key={page.id}>
                <span>{index + 1}쪽</span>
                <HandwritingCanvas
                  color="#4d3426"
                  fingerDrawing={false}
                  onChange={() => undefined}
                  page={page}
                  pencilOnly={false}
                  tool="select"
                  width={5}
                  zoom={0.72}
                />
              </div>
            ))}
          </div>
        )}
        {diary.stickerIds.length > 0 && <div className="detail-stickers">{diary.stickerIds.join(" ")}</div>}
      </div>
      {diary.photoMediaIds.length > 0 && (
        <section className="detail-photos">
          <h2>오늘의 사진</h2>
          <ImageAttachmentPicker onChange={() => undefined} value={diary.photoMediaIds} />
        </section>
      )}
      {diary.outfitId && <DiaryOutfitDetail wearRecordId={diary.outfitId} />}
      <AppDialog onClose={() => setDeleteOpen(false)} open={deleteOpen} title="이 일기를 삭제할까요?">
        <p>삭제한 일기는 다시 복구할 수 없어요.</p>
        <div className="dialog-actions">
          <button onClick={() => setDeleteOpen(false)} type="button">취소</button>
          <button
            className="danger"
            onClick={() => void diaryService.remove(id).then(() => router.push("/diary"))}
            type="button"
          >
            삭제하기
          </button>
        </div>
      </AppDialog>
    </article>
  );
}
