// The device's database in IndexedDB (docs/accounts-and-personal-paths.md, A1).
import type { LocalDb } from './db';
import type { Copy, Scope, ScopeRecord } from './types';

export const DB_NAME = 'stolen-words-accounts';
const RECORDS = 'scopes', COPIES = 'copies';

const done = <T>(request: IDBRequest<T>): Promise<T> => new Promise((ok, fail) => { request.onsuccess = () => ok(request.result); request.onerror = () => fail(request.error); });
/** Resolves when the transaction is stored for good, which is the only meaning of "saved on this device". */
const stored = (tx: IDBTransaction): Promise<void> => new Promise((ok, fail) => { tx.oncomplete = () => ok(); tx.onabort = () => fail(tx.error ?? new Error('aborted')); });

/** Opens the database. Rejects when the browser has none, or a newer game made it. */
export async function openDb(factory: IDBFactory = indexedDB, name = DB_NAME): Promise<LocalDb> {
  const request = factory.open(name, 1);
  request.onupgradeneeded = () => { request.result.createObjectStore(RECORDS, { keyPath: 'scope' }); request.result.createObjectStore(COPIES, { keyPath: ['scope', 'id'] }); };
  const db = await done(request);
  // A newer game in another tab wants to change the database: let it. Writes here then fail and say so.
  db.onversionchange = () => db.close();
  const copiesOf = (scope: Scope): IDBKeyRange => IDBKeyRange.bound([scope, ''], [scope, '￿']);
  return {
    async read(scope) {
      const tx = db.transaction(RECORDS), got = done(tx.objectStore(RECORDS).get(scope) as IDBRequest<ScopeRecord | undefined>);
      return (await got) ?? null;
    },
    async update(scope, change) {
      const tx = db.transaction([RECORDS, COPIES], 'readwrite', { durability: 'strict' }), records = tx.objectStore(RECORDS), end = stored(tx);
      let written: ScopeRecord | null = null, thrown: unknown = null;
      const get = records.get(scope) as IDBRequest<ScopeRecord | undefined>;
      get.onsuccess = () => {
        try {
          const { record, copies = [] } = change(get.result ?? null);
          records.put(record);
          for (const c of copies) tx.objectStore(COPIES).put(c);
          written = record;
        } catch (e) { thrown = e; tx.abort(); }
      };
      try { await end; } catch (e) { throw thrown ?? e; }
      return written!;
    },
    async copies(scope) { return done(db.transaction(COPIES).objectStore(COPIES).getAll(copiesOf(scope)) as IDBRequest<Copy[]>); },
    async removeCopy(scope, id) { const tx = db.transaction(COPIES, 'readwrite'), end = stored(tx); tx.objectStore(COPIES).delete([scope, id]); await end; },
    async forget(scope) { const tx = db.transaction([RECORDS, COPIES], 'readwrite'), end = stored(tx); tx.objectStore(RECORDS).delete(scope); tx.objectStore(COPIES).delete(copiesOf(scope)); await end; },
  };
}
