"use client";

import { ArrowLeft, Camera, PencilRuler, Repeat2, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AvatarPartSelector } from "@/components/avatar/avatar-part-selector";
import { AvatarRenderer } from "@/components/avatar/avatar-renderer";
import { LocalMediaImage } from "@/components/media/local-media-image";
import { AppDialog } from "@/components/ui/app-dialog";
import { outfitService } from "@/services/outfit.service";
import type { WardrobeLook, OutfitWearRecord } from "@/types/outfit";
import { localDateKey } from "@/lib/date-key";

export function OutfitDetail({ id }: { id: string }) {
  const router = useRouter();
  const [data, setData] = useState<{ look: WardrobeLook; wearRecords: OutfitWearRecord[] } | null>(null);
  const [missing, setMissing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [showPhoto, setShowPhoto] = useState(false);
  const [reuseOpen, setReuseOpen] = useState(false);
  const [deletePhotoOpen, setDeletePhotoOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [date, setDate] = useState(() => localDateKey());
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    void outfitService.getLook(id).then((result) => {
      if (!active) return;
      if (result) setData(result);
      else setMissing(true);
    });
    return () => {
      active = false;
    };
  }, [id]);

  if (missing) return <div className="outfit-page wardrobe-empty"><h1>코디를 찾을 수 없어요.</h1><Link href="/wardrobe">옷장으로 돌아가기</Link></div>;
  if (!data) return <div className="diary-loading"><span>🍌</span><p>코디를 꺼내는 중이에요…</p></div>;
  const { look, wearRecords } = data;
  return (
    <div className="outfit-page outfit-detail-page">
      <header className="outfit-detail-header">
        <Link aria-label="옷장으로 돌아가기" className="editor-back" href="/wardrobe"><ArrowLeft /></Link>
        <div><span className="section-kicker">MY LOOK</span><h1>{look.tags[0] ?? "오늘의"} 코디</h1><p>{look.createdAt.slice(0, 10)} 저장 · {look.wornCount}회 착용</p></div>
        <div className="detail-actions">
          <button onClick={() => setEditing((value) => !value)} type="button"><PencilRuler /> {editing ? "수정 닫기" : "파츠 수정"}</button>
          <button onClick={() => setReuseOpen(true)} type="button"><Repeat2 /> 다시 입기</button>
          <button onClick={() => setDeleteOpen(true)} type="button"><Trash2 /> 삭제</button>
        </div>
      </header>
      {message && <p className="wardrobe-message" role="status">{message}</p>}
      <div className="outfit-detail-layout">
        <section className="outfit-detail-avatar">
          <AvatarRenderer parts={look.avatarParts} />
          <div className="result-tags">{look.tags.map((tag) => <span key={tag}>#{tag}</span>)}</div>
          <div className="look-color-details">{look.dominantColors.map((color) => <i key={color} style={{ "--look-color": color } as React.CSSProperties} />)}</div>
        </section>
        <section className="outfit-detail-info">
          {editing ? (
            <AvatarPartSelector
              onChange={(avatarParts) => {
                setData({ ...data, look: { ...look, avatarParts } });
                void outfitService.updateAvatarParts(id, avatarParts);
              }}
              value={look.avatarParts}
            />
          ) : (
            <>
              <h2>코디 정보</h2>
              <dl>
                <div><dt>상의</dt><dd>{look.avatarParts.top}</dd></div>
                <div><dt>하의</dt><dd>{look.avatarParts.bottom}</dd></div>
                <div><dt>신발</dt><dd>{look.avatarParts.shoes}</dd></div>
                <div><dt>가방</dt><dd>{look.avatarParts.bag}</dd></div>
                <div><dt>계절</dt><dd>{look.season}</dd></div>
                <div><dt>저장 방식</dt><dd>{look.source}</dd></div>
              </dl>
              <h2>착용 기록</h2>
              <div className="wear-history">
                {wearRecords.map((record) => <span key={record.id}>{record.date}<small>{record.source === "reused" ? "다시 입기" : "사진 분석"}</small></span>)}
              </div>
            </>
          )}
        </section>
      </div>
      <section className="original-photo-section">
        <div><Camera /><div><h2>원본 옷 사진</h2><p>사진은 기본적으로 숨겨져 있으며 이 기기에만 저장돼요.</p></div></div>
        {look.originalImageId ? (
          <>
            <div className="original-photo-actions">
              <button onClick={() => setShowPhoto((value) => !value)} type="button">{showPhoto ? "사진 숨기기" : "사진 보기"}</button>
              <button className="danger" onClick={() => setDeletePhotoOpen(true)} type="button">코디만 남기고 사진 삭제</button>
            </div>
            {showPhoto && <LocalMediaImage alt="등록했던 원본 전신 코디 사진" mediaId={look.originalImageId} />}
          </>
        ) : <span className="photo-deleted-label">원본 사진을 삭제했어요. 코디 조합은 그대로 보관됩니다.</span>}
      </section>

      <AppDialog onClose={() => setReuseOpen(false)} open={reuseOpen} title="이 코디를 다시 입을까요?">
        <label className="reuse-date">착용 날짜<input onChange={(event) => setDate(event.target.value)} type="date" value={date} /></label>
        <div className="dialog-actions"><button onClick={() => setReuseOpen(false)} type="button">취소</button><button className="primary" onClick={() => void outfitService.wearLook(id, date).then(() => { setMessage(`${date} 착용 기록을 남겼어요.`); setReuseOpen(false); })} type="button">오늘 이 코디 다시 입기</button></div>
      </AppDialog>
      <AppDialog onClose={() => setDeletePhotoOpen(false)} open={deletePhotoOpen} title="원본 사진만 삭제할까요?">
        <p>아바타 코디와 착용 기록은 그대로 남고, 사진만 이 기기에서 삭제됩니다.</p>
        <div className="dialog-actions"><button onClick={() => setDeletePhotoOpen(false)} type="button">취소</button><button className="danger" onClick={() => void outfitService.deleteOriginalPhoto(id).then(() => { setData({ ...data, look: { ...look, originalImageId: null } }); setDeletePhotoOpen(false); })} type="button">사진 삭제</button></div>
      </AppDialog>
      <AppDialog onClose={() => setDeleteOpen(false)} open={deleteOpen} title="이 코디를 옷장에서 삭제할까요?">
        <p>착용 기록과 일기 연결도 함께 해제되며 복구할 수 없어요.</p>
        <div className="dialog-actions"><button onClick={() => setDeleteOpen(false)} type="button">취소</button><button className="danger" onClick={() => void outfitService.deleteLook(id).then(() => router.push("/wardrobe"))} type="button">코디 삭제</button></div>
      </AppDialog>
    </div>
  );
}
