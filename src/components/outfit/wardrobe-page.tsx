"use client";

import { Plus, Shirt } from "lucide-react";
import { useMemo, useState } from "react";
import { AppDialog } from "@/components/ui/app-dialog";
import { AppButtonLink } from "@/components/ui/app-button";
import { MonkeyCharacter } from "@/components/monkey/monkey-character";
import { useWardrobe } from "@/hooks/use-wardrobe";
import { outfitService } from "@/services/outfit.service";
import type { WardrobeLook } from "@/types/outfit";
import { WardrobeFilter, type WardrobeFilterValue } from "./wardrobe-filter";
import { WardrobeLookGrid } from "./wardrobe-look-grid";
import { localDateKey } from "@/lib/date-key";

const initialFilter: WardrobeFilterValue = {
  sort: "all",
  season: "all",
  item: "all",
  color: "",
  query: "",
};

export function WardrobePage() {
  const { looks, loading } = useWardrobe();
  const [filter, setFilter] = useState(initialFilter);
  const [reuseLook, setReuseLook] = useState<WardrobeLook | null>(null);
  const [reuseDate, setReuseDate] = useState(() => localDateKey());
  const [message, setMessage] = useState("");
  const filtered = useMemo(() => {
    const query = filter.query.trim().toLowerCase();
    const matches = looks.filter((look) => {
      const analyzedTypes = look.analysis
        ? [look.analysis.top.type, look.analysis.bottom.type, look.analysis.shoes.type, look.analysis.bag?.type ?? ""]
        : [];
      const itemMatches =
        filter.item === "all" ||
        (filter.item === "top" && Boolean(look.analysis?.top)) ||
        (filter.item === "bottom" && Boolean(look.analysis?.bottom)) ||
        (filter.item === "shoes" && Boolean(look.analysis?.shoes)) ||
        (filter.item === "bag" && Boolean(look.analysis?.bag)) ||
        (filter.item === "dress" && analyzedTypes.some((type) => type.includes("dress")));
      return (
        (filter.season === "all" || look.season === filter.season) &&
        (!filter.color || look.dominantColors.includes(filter.color)) &&
        itemMatches &&
        (!query || [...look.tags, ...analyzedTypes].join(" ").toLowerCase().includes(query))
      );
    });
    return [...matches].sort((left, right) =>
      filter.sort === "frequent"
        ? right.wornCount - left.wornCount
        : filter.sort === "recent"
          ? right.lastWornAt.localeCompare(left.lastWornAt)
          : right.createdAt.localeCompare(left.createdAt),
    );
  }, [filter, looks]);

  return (
    <div className="outfit-page wardrobe-page">
      <header className="wardrobe-header">
        <div><span className="section-kicker">MY WARDROBE</span><h1>나의 옷장</h1><p>마음에 들었던 코디를 다시 꺼내 입어보세요.</p></div>
        <AppButtonLink href="/outfit/new"><Plus /> 오늘의 코디 등록</AppButtonLink>
      </header>
      <WardrobeFilter onChange={setFilter} value={filter} />
      {message && <p className="wardrobe-message" role="status">{message}</p>}
      {loading ? (
        <div className="diary-loading"><span>🍌</span><p>옷장을 여는 중이에요…</p></div>
      ) : filtered.length ? (
        <WardrobeLookGrid looks={filtered} onReuse={setReuseLook} />
      ) : (
        <div className="wardrobe-empty"><MonkeyCharacter size={150} /><Shirt /><h2>아직 옷장이 비어 있어요</h2><p>오늘의 코디를 등록하면 아바타 룩이 이곳에 모여요.</p><AppButtonLink href="/outfit/new">첫 코디 등록하기</AppButtonLink></div>
      )}
      <AppDialog onClose={() => setReuseLook(null)} open={Boolean(reuseLook)} title="오늘 이 코디를 다시 입을까요?">
        <label className="reuse-date">착용 날짜<input onChange={(event) => setReuseDate(event.target.value)} type="date" value={reuseDate} /></label>
        <div className="dialog-actions">
          <button onClick={() => setReuseLook(null)} type="button">취소</button>
          <button
            className="primary"
            onClick={() => {
              if (!reuseLook) return;
              void outfitService.wearLook(reuseLook.id, reuseDate).then(() => {
                setMessage(`${reuseDate} 코디로 기록했어요.`);
                setReuseLook(null);
              });
            }}
            type="button"
          >
            다시 입기
          </button>
        </div>
      </AppDialog>
    </div>
  );
}
