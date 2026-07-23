import type { AchievementDefinition } from "@/types/economy";

export const achievementDefinitions: AchievementDefinition[] = [
  { id: "first-diary", title: "첫 장을 펼쳤어요", description: "첫 일기를 최종 저장해요.", target: 1, rewardLabel: "바나나 5개", icon: "📖" },
  { id: "first-handwriting", title: "사각사각 손글씨", description: "첫 수기 일기를 남겨요.", target: 1, rewardLabel: "특별 별 스티커", icon: "✍️" },
  { id: "first-outfit", title: "오늘의 멋쟁이", description: "첫 코디를 등록해요.", target: 1, rewardLabel: "몽이 리본", icon: "🎀" },
  { id: "streak-3", title: "세 걸음 연속", description: "3일 연속 기록해요.", target: 3, rewardLabel: "바나나 5개", icon: "🔥" },
  { id: "streak-7", title: "한 주의 기록가", description: "7일 연속 기록해요.", target: 7, rewardLabel: "황금 바나나 1개", icon: "✨" },
  { id: "record-30", title: "서른 날의 보물", description: "서로 다른 30일에 기록해요.", target: 30, rewardLabel: "특별 방 장식", icon: "🏆" },
];
