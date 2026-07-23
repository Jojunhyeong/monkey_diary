import { shopCatalog } from "@/data/shop-catalog";
import type { ShopCategory } from "@/types/economy";

export const shopRepository = {
  list(category?: ShopCategory) {
    const purchasable = shopCatalog.filter((item) => item.price > 0);
    return category ? purchasable.filter((item) => item.category === category) : purchasable;
  },
  getById(id: string) {
    return shopCatalog.find((item) => item.id === id);
  },
};
