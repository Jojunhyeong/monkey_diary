"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import type { OutfitSeason } from "@/types/outfit";

export interface WardrobeFilterValue {
  sort: "all" | "recent" | "frequent";
  season: OutfitSeason | "all";
  item: "all" | "top" | "bottom" | "dress" | "shoes" | "bag";
  color: string;
  query: string;
}

export function WardrobeFilter({
  value,
  onChange,
}: {
  value: WardrobeFilterValue;
  onChange: (value: WardrobeFilterValue) => void;
}) {
  const update = (changes: Partial<WardrobeFilterValue>) => onChange({ ...value, ...changes });
  return (
    <div className="wardrobe-filter">
      <label className="wardrobe-search"><Search /><input aria-label="태그와 스타일 검색" onChange={(event) => update({ query: event.target.value })} placeholder="태그나 스타일 검색" value={value.query} /></label>
      <label><SlidersHorizontal /> 보기
        <select onChange={(event) => update({ sort: event.target.value as WardrobeFilterValue["sort"] })} value={value.sort}>
          <option value="all">전체</option><option value="recent">최근 착용</option><option value="frequent">자주 입은 코디</option>
        </select>
      </label>
      <label>종류
        <select onChange={(event) => update({ item: event.target.value as WardrobeFilterValue["item"] })} value={value.item}>
          <option value="all">전체</option><option value="top">상의</option><option value="bottom">하의</option><option value="dress">원피스</option><option value="shoes">신발</option><option value="bag">가방</option>
        </select>
      </label>
      <label>계절
        <select onChange={(event) => update({ season: event.target.value as WardrobeFilterValue["season"] })} value={value.season}>
          <option value="all">사계절</option><option value="spring">봄</option><option value="summer">여름</option><option value="autumn">가을</option><option value="winter">겨울</option>
        </select>
      </label>
      <label>색상
        <select onChange={(event) => update({ color: event.target.value })} value={value.color}>
          <option value="">모든 색</option><option value="#FFF7E4">아이보리</option><option value="#E9C996">베이지</option><option value="#FFD968">옐로우</option><option value="#FFB89A">피치</option><option value="#C8D9A0">그린</option><option value="#8EA9CC">블루</option><option value="#34312F">블랙</option>
        </select>
      </label>
    </div>
  );
}
