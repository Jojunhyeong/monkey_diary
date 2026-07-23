"use client";

import { ImagePlus, LoaderCircle, X } from "lucide-react";
import { useEffect, useState } from "react";
import { mediaRepository } from "@/repositories/media.repository";
import { compressImage } from "@/services/image-compression.service";

function MediaPreview({ id, onRemove }: { id: string; onRemove: () => void }) {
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
  if (!url) return <span className="photo-placeholder" />;
  return (
    <span className="photo-preview">
      {/* Blob URL is intentionally used for IndexedDB-backed local media. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt="첨부한 일기 사진" src={url} />
      <button aria-label="사진 제거" onClick={onRemove} type="button"><X /></button>
    </span>
  );
}

export function ImageAttachmentPicker({
  value,
  onChange,
}: {
  value: string[];
  onChange: (value: string[]) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setLoading(true);
    setError("");
    try {
      const ids: string[] = [];
      for (const file of Array.from(files).slice(0, 6 - value.length)) {
        const media = await compressImage(file);
        await mediaRepository.save(media);
        ids.push(media.id);
      }
      onChange([...value, ...ids]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "사진을 추가하지 못했어요.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="image-picker">
      <span className="field-label">사진 첨부 <small>최대 6장 · 장당 12MB</small></span>
      <div className="photo-grid">
        {value.map((id) => (
          <MediaPreview id={id} key={id} onRemove={() => onChange(value.filter((item) => item !== id))} />
        ))}
        {value.length < 6 && (
          <label className="photo-add">
            {loading ? <LoaderCircle className="spin" /> : <ImagePlus />}
            <span>{loading ? "처리 중" : "사진 추가"}</span>
            <input
              accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
              disabled={loading}
              multiple
              onChange={(event) => void addFiles(event.target.files)}
              type="file"
            />
          </label>
        )}
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  );
}
