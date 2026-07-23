import { appDb } from "@/db/app-db";
import type { HandwritingDocument } from "@/types/diary";

export const handwritingRepository = {
  getById(id: string) {
    return appDb.handwritingDocuments.get(id);
  },
  save(document: HandwritingDocument) {
    return appDb.handwritingDocuments.put(document);
  },
  remove(id: string) {
    return appDb.handwritingDocuments.delete(id);
  },
};
