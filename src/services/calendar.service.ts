import { endOfMonth, format, startOfMonth } from "date-fns";
import { appDb } from "@/db/app-db";
import type { BananaTransaction } from "@/types/economy";
import type { WardrobeLook } from "@/types/outfit";

export const calendarService = {
  async getMonth(month: Date) {
    const start = format(startOfMonth(month), "yyyy-MM-dd");
    const end = format(endOfMonth(month), "yyyy-MM-dd");
    const [diaries, wears, transactions] = await Promise.all([
      appDb.diaries.where("date").between(start, end, true, true).and((diary) => diary.status === "published").toArray(),
      appDb.outfitWearRecords.where("date").between(start, end, true, true).toArray(),
      appDb.bananaTransactions.toArray(),
    ]);
    const looks = await appDb.wardrobeLooks.bulkGet([...new Set(wears.map((wear) => wear.lookId))]);
    return { diaries, wears, looks: looks.filter((look): look is WardrobeLook => Boolean(look)), transactions };
  },
  async getDate(date: string) {
    const [diaries, wears, allTransactions] = await Promise.all([
      appDb.diaries.where("date").equals(date).and((diary) => diary.status === "published").toArray(),
      appDb.outfitWearRecords.where("date").equals(date).toArray(),
      appDb.bananaTransactions.toArray(),
    ]);
    const looks = await appDb.wardrobeLooks.bulkGet(wears.map((wear) => wear.lookId));
    const diaryIds = new Set(diaries.map((diary) => diary.id));
    const rewards = allTransactions.filter((transaction) =>
      transaction.direction === "earn" &&
      ((transaction.sourceType === "diary" && diaryIds.has(transaction.sourceId)) ||
        (transaction.sourceType === "outfit" && transaction.sourceId === date) ||
        (transaction.sourceType === "streak" && transaction.createdAt.slice(0, 10) === date)),
    );
    return {
      diaries,
      wears,
      looks: looks.filter((look): look is WardrobeLook => Boolean(look)),
      rewards,
    };
  },
  rewardDates(transactions: BananaTransaction[], diaryDatesById: Map<string, string>) {
    return new Set(
      transactions
        .filter((transaction) => transaction.direction === "earn")
        .map((transaction) =>
          transaction.sourceType === "diary"
            ? diaryDatesById.get(transaction.sourceId)
            : transaction.sourceType === "outfit"
              ? transaction.sourceId
              : transaction.createdAt.slice(0, 10),
        )
        .filter((value): value is string => Boolean(value)),
    );
  },
};
