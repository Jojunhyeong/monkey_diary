import { appDb } from "@/db/app-db";
import type { MediaAsset } from "@/types/diary";

export const mediaRepository = {
  getById(id: string) {
    return appDb.media.get(id);
  },
  getMany(ids: string[]) {
    return appDb.media.bulkGet(ids);
  },
  save(media: MediaAsset) {
    return appDb.media.put(media);
  },
  remove(id: string) {
    return appDb.media.delete(id);
  },
};
