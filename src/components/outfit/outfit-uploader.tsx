"use client";

import { Camera, ImagePlus, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { useRef, useState } from "react";
import { LocalMediaImage } from "@/components/media/local-media-image";
import { mediaRepository } from "@/repositories/media.repository";
import { compressImage } from "@/services/image-compression.service";
import type { MediaAsset } from "@/types/diary";

export function OutfitUploader({
  value,
  onChange,
  onRemove,
}: {
  value: MediaAsset | null;
  onChange: (media: MediaAsset) => void;
  onRemove: () => void;
}) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
  const libraryRef = useRef<HTMLInputElement>(null);

  const select = async (file?: File) => {
    if (!file) return;
    setProcessing(true);
    setError("");
    try {
      const media = await compressImage(file);
      await mediaRepository.save(media);
      onChange(media);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "사진을 불러오지 못했어요.");
    } finally {
      setProcessing(false);
    }
  };

  if (value) {
    return (
      <div className="outfit-upload-preview">
        <LocalMediaImage alt="분석할 전신 코디 사진" mediaId={value.id} />
        <div className="upload-preview-actions">
          <button onClick={() => libraryRef.current?.click()} type="button"><RefreshCw /> 사진 변경</button>
          <button className="danger" onClick={onRemove} type="button"><Trash2 /> 사진 삭제</button>
        </div>
        <input accept="image/*" className="sr-only" onChange={(event) => void select(event.target.files?.[0])} ref={libraryRef} type="file" />
      </div>
    );
  }

  return (
    <div>
      <div
        className={`outfit-dropzone ${dragging ? "dragging" : ""}`}
        onDragEnter={(event) => { event.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void select(event.dataTransfer.files[0]);
        }}
      >
        <UploadCloud aria-hidden="true" />
        <h2>{processing ? "사진을 준비하고 있어요…" : "전신 사진을 여기에 놓아주세요"}</h2>
        <p>JPG, PNG, WebP, HEIC · 최대 12MB</p>
        <div className="outfit-upload-buttons">
          <label><Camera /> 카메라 촬영<input accept="image/*" capture="environment" disabled={processing} onChange={(event) => void select(event.target.files?.[0])} type="file" /></label>
          <label><ImagePlus /> 사진 선택<input accept="image/*" disabled={processing} onChange={(event) => void select(event.target.files?.[0])} type="file" /></label>
        </div>
      </div>
      {error && <p className="field-error outfit-upload-error" role="alert">{error}</p>}
    </div>
  );
}
