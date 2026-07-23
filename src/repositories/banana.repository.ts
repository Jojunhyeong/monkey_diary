import { appDb } from "@/db/app-db";
import type { BananaTransaction, Currency, RewardClaim } from "@/types/economy";

export const bananaRepository = {
  listTransactions() {
    return appDb.bananaTransactions.orderBy("createdAt").reverse().toArray();
  },
  async getBalance(currency: Currency) {
    const transactions = await appDb.bananaTransactions.where("currency").equals(currency).toArray();
    return transactions.reduce(
      (total, transaction) =>
        total + (transaction.direction === "earn" ? transaction.amount : -transaction.amount),
      0,
    );
  },
  saveTransaction(transaction: BananaTransaction) {
    return appDb.bananaTransactions.put(transaction);
  },
  getClaim(id: string) {
    return appDb.rewardClaims.get(id);
  },
  saveClaim(claim: RewardClaim) {
    return appDb.rewardClaims.put(claim);
  },
};
