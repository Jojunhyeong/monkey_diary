import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { appDb } from "@/db/app-db";
import { diaryService, createBlankSnapshot } from "@/services/diary.service";
import { loadDraft, saveDraft } from "@/services/draft-autosave.service";
import { equipmentService } from "@/services/equipment.service";
import { MockOutfitAnalysisService } from "@/services/outfit-analysis.service";
import { purchaseService } from "@/services/purchase.service";
import { rewardService } from "@/services/reward.service";
import { streakService } from "@/services/streak.service";
import type { DiaryEntry } from "@/types/diary";

function diary(id: string, date: string, mood: DiaryEntry["mood"] = null): DiaryEntry {
  const now = new Date().toISOString();
  return {
    id,
    status: "published",
    date,
    writingMode: "typing",
    title: id,
    typedDocument: { version: 1, html: "<p>기록</p>", plainText: "기록" },
    handwritingDocumentId: null,
    thumbnailMediaId: null,
    photoMediaIds: [],
    mood,
    weather: null,
    stickerIds: [],
    outfitId: null,
    createdAt: now,
    updatedAt: now,
    rewardClaimed: true,
  };
}

beforeEach(async () => {
  appDb.close();
  await appDb.delete();
  await appDb.open();
});

afterAll(async () => {
  appDb.close();
  await appDb.delete();
});

describe("일기 저장과 복구", () => {
  it("타이핑/수기 방식에 맞는 빈 문서를 만든다", () => {
    const typing = createBlankSnapshot("typing");
    const handwriting = createBlankSnapshot("handwriting", "hand-1", "grid");
    expect(typing.typedDocument).not.toBeNull();
    expect(typing.handwritingDocument).toBeNull();
    expect(handwriting.typedDocument).toBeNull();
    expect(handwriting.handwritingDocument?.pages[0]?.backgroundType).toBe("grid");
  });

  it("임시저장을 날짜와 방식으로 다시 불러온다", async () => {
    const snapshot = createBlankSnapshot("typing");
    snapshot.title = "작성 중";
    await saveDraft(snapshot);
    const restored = await loadDraft(snapshot.date, "typing");
    expect(restored?.snapshot.title).toBe("작성 중");
  });

  it("최종 저장한 일기를 repository에서 조회한다", async () => {
    const snapshot = createBlankSnapshot("typing");
    snapshot.title = "오늘의 일기";
    snapshot.typedDocument = { version: 1, html: "<p>좋은 하루</p>", plainText: "좋은 하루" };
    const saved = await diaryService.publish(snapshot, null);
    const result = await diaryService.get(saved.id);
    expect(result?.diary.status).toBe("published");
    expect(result?.diary.typedDocument?.plainText).toBe("좋은 하루");
  });
});

describe("보상, 연속 기록, 구매와 장착", () => {
  it("같은 일기 보상을 중복 지급하지 않는다", async () => {
    const entry = diary("reward-diary", "2026-07-24", "행복해요");
    await appDb.diaries.put(entry);
    await rewardService.handleDiaryPublished(entry, true);
    await rewardService.handleDiaryPublished(entry, true);
    expect((await rewardService.getBalances()).banana).toBe(6);
    expect(await appDb.rewardClaims.where("reasonCode").equals("diary-created").count()).toBe(1);
  });

  it("같은 날 여러 기록은 하루로 보고 현재/최고 연속일을 계산한다", async () => {
    await appDb.diaries.bulkPut([
      diary("d1", "2026-07-21"),
      diary("d2", "2026-07-22"),
      diary("d3", "2026-07-23"),
      diary("d4", "2026-07-23"),
      diary("draft", "2026-07-24"),
    ]);
    await appDb.diaries.update("draft", { status: "draft" });
    const streak = await streakService.calculate(new Date(2026, 6, 24, 12));
    expect(streak.current).toBe(3);
    expect(streak.best).toBe(3);
    expect(streak.totalRecordDays).toBe(3);
  });

  it("잔액을 확인해 구매하고 같은 상품 중복 구매를 막는다", async () => {
    await appDb.bananaTransactions.put({
      id: "seed",
      currency: "banana",
      direction: "earn",
      amount: 30,
      reasonCode: "legacy-reward",
      description: "테스트 잔액",
      sourceType: "migration",
      sourceId: "test",
      createdAt: new Date().toISOString(),
    });
    await purchaseService.purchase("strawberry-hat");
    expect(await appDb.inventory.where("itemId").equals("strawberry-hat").count()).toBe(1);
    expect((await rewardService.getBalances()).banana).toBe(12);
    await expect(purchaseService.purchase("strawberry-hat")).rejects.toThrow("이미 보유");
  });

  it("상품 가격보다 잔액이 적으면 거래와 inventory를 만들지 않는다", async () => {
    await expect(purchaseService.purchase("strawberry-hat")).rejects.toThrow("바나나가 부족");
    expect(await appDb.inventory.count()).toBe(0);
    expect(await appDb.bananaTransactions.count()).toBe(0);
  });

  it("보유 상품만 맞는 슬롯에 장착한다", async () => {
    await appDb.inventory.put({
      id: "owned-hat",
      itemId: "strawberry-hat",
      source: "purchase",
      acquiredAt: new Date().toISOString(),
    });
    const equipped = await equipmentService.equip("hat", "strawberry-hat");
    expect(equipped.equipped.hat).toBe("strawberry-hat");
    await expect(equipmentService.equip("clothes", "strawberry-hat")).rejects.toThrow("슬롯");
  });
});

describe("로컬 목업 AI", () => {
  it("네트워크 없이 같은 이미지에서 결정적인 분석 결과를 만든다", async () => {
    const service = new MockOutfitAnalysisService(0);
    const image = new Blob([new Uint8Array([1, 2, 4, 8])], { type: "image/jpeg" });
    const first = await service.analyze(image);
    const second = await service.analyze(image);
    expect(second).toEqual(first);
  });
});
