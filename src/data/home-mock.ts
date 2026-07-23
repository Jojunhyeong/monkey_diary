import type { DiaryWritingMode } from "@/types/diary";

export const stats = [
  { label: "이번 달 기록", value: "18일", accent: "yellow" },
  { label: "연속 기록", value: "7일", accent: "peach" },
  { label: "보유 바나나", value: "128개", accent: "green" },
  { label: "자주 느낀 감정", value: "평온해", accent: "cream" },
] as const;

export const recentEntries: Array<{
  date: string;
  day: string;
  title: string;
  preview: string;
  mood: string;
  mode: DiaryWritingMode;
}> = [
  {
    date: "23",
    day: "목",
    title: "기분 좋은 산책",
    preview: "저녁 바람이 선선해서 몽이와 천천히 걸었다.",
    mood: "평온해",
    mode: "handwriting",
  },
  {
    date: "21",
    day: "화",
    title: "새로운 카페 발견",
    preview: "창가 자리가 예쁜 작은 카페를 찾았다.",
    mood: "신나요",
    mode: "typing",
  },
  {
    date: "19",
    day: "일",
    title: "느긋한 일요일",
    preview: "아무것도 서두르지 않아도 괜찮았던 하루.",
    mood: "좋아",
    mode: "typing",
  },
];
