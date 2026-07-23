"use client";

import { useEffect, useState } from "react";
import { mediaRepository } from "@/repositories/media.repository";

export function LocalMediaImage({
  mediaId,
  alt,
  className = "",
}: {
  mediaId: string;
  alt: string;
  className?: string;
}) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let objectUrl: string | null = null;
    void mediaRepository.getById(mediaId).then((media) => {
      if (!media) return;
      objectUrl = URL.createObjectURL(media.blob);
      setUrl(objectUrl);
    });
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [mediaId]);
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} className={className} src={url} />
  ) : (
    <span aria-label="사진 불러오는 중" className={`local-image-placeholder ${className}`}>🍌</span>
  );
}
