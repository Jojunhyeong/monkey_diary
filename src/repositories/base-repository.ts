import type { EntityTable } from "dexie";

export interface Repository<T> {
  getById(id: string): Promise<T | undefined>;
  getAll(): Promise<T[]>;
  save(entity: T): Promise<void>;
  remove(id: string): Promise<void>;
}

export class DexieRepository<T extends { id: string }> implements Repository<T> {
  constructor(private readonly table: EntityTable<T, "id">) {}

  getById(id: string) {
    return this.table.where("id").equals(id).first();
  }

  getAll() {
    return this.table.toArray();
  }

  async save(entity: T) {
    await this.table.put(entity);
  }

  async remove(id: string) {
    await this.table.where("id").equals(id).delete();
  }
}
