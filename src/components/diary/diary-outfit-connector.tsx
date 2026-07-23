"use client";

import { Plus, Shirt, Unlink } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AvatarRenderer } from "@/components/avatar/avatar-renderer";
import { useWardrobe } from "@/hooks/use-wardrobe";
import { outfitService } from "@/services/outfit.service";
import type { WardrobeLook } from "@/types/outfit";

export function DiaryOutfitConnector({
  value,
  date,
  onChange,
}: {
  value: string | null;
  date: string;
  onChange: (wearRecordId: string | null) => void;
}) {
  const { looks } = useWardrobe();
  const [selectedLook, setSelectedLook] = useState<WardrobeLook | null>(null);
  useEffect(() => {
    if (!value) {
      const timeout = window.setTimeout(() => setSelectedLook(null), 0);
      return () => window.clearTimeout(timeout);
    }
    let active = true;
    void outfitService.getWearRecordWithLook(value).then((result) => {
      if (active) setSelectedLook(result?.look ?? null);
    });
    return () => {
      active = false;
    };
  }, [value]);

  return (
    <section className="diary-outfit-connector">
      <div className="connector-heading"><span>오늘의 코디</span>{value && <button aria-label="코디 연결 해제" onClick={() => onChange(null)} type="button"><Unlink /></button>}</div>
      {selectedLook ? (
        <div className="connected-look">
          <AvatarRenderer parts={selectedLook.avatarParts} />
          <div><strong>{selectedLook.tags[0] ?? "저장한"} 코디</strong><small>{selectedLook.avatarParts.top} · {selectedLook.avatarParts.bottom}</small></div>
        </div>
      ) : (
        <div className="connector-empty"><Shirt /><p>이 일기에 오늘의 코디를 연결해 보세요.</p></div>
      )}
      <label className="saved-look-select">
        저장된 코디 선택
        <select
          onChange={(event) => {
            const lookId = event.target.value;
            if (!lookId) return;
            void outfitService.wearLook(lookId, date).then((record) => onChange(record.id));
          }}
          value=""
        >
          <option value="">코디를 골라주세요</option>
          {looks.map((look) => <option key={look.id} value={look.id}>{look.tags.join(" · ") || "저장한 코디"} ({look.lastWornAt})</option>)}
        </select>
      </label>
      <Link className="new-outfit-link" href="/outfit/new"><Plus /> 오늘의 코디 새로 등록</Link>
    </section>
  );
}
