// The database on the device, as the rest sees it. src/storage/idb.ts is the real one; memoryDb stands in for tests.
import { frozen, type Copy, type Scope, type ScopeRecord } from './types';

export interface LocalDb {
  read(scope: Scope): Promise<ScopeRecord | null>;
  /** Reads, changes and writes a scope's record in one transaction, with the copies to keep. It resolves only when both are
   *  stored; if anything throws, neither is. change may run no code that waits. */
  update(scope: Scope, change: (record: ScopeRecord | null) => { record: ScopeRecord; copies?: Copy[] }): Promise<ScopeRecord>;
  copies(scope: Scope): Promise<Copy[]>;
  removeCopy(scope: Scope, id: string): Promise<void>;
  /** Removes everything of a scope from this device. */
  forget(scope: Scope): Promise<void>;
}

/** A database in memory. fail: what the next writes throw. */
export function memoryDb(): LocalDb & { fail: Error | null } {
  const records = new Map<Scope, ScopeRecord>(), kept = new Map<Scope, Map<string, Copy>>();
  const db: LocalDb & { fail: Error | null } = {
    fail: null,
    async read(scope) { const r = records.get(scope); return r ? frozen(r) : null; },
    async update(scope, change) {
      const old = records.get(scope), { record, copies = [] } = change(old ? frozen(old) : null);
      if (db.fail) throw db.fail;
      records.set(scope, frozen(record));
      const of = kept.get(scope) ?? new Map<string, Copy>();
      for (const c of copies) of.set(c.id, frozen(c));
      kept.set(scope, of);
      return record;
    },
    async copies(scope) { return [...kept.get(scope)?.values() ?? []].map(c => frozen(c)); },
    async removeCopy(scope, id) { kept.get(scope)?.delete(id); },
    async forget(scope) { records.delete(scope); kept.delete(scope); },
  };
  return db;
}
