// Downloadable packs of public game files (docs/upgrades/delivery.md, U11). A pack is available offline only when every one
// of its files is in its own cache with the right size and hash. Saves, accounts and other apps' caches are never touched.

export interface PackFile { path: string; bytes: number; sha256: string; type: string }
export interface Pack { id: string; version: string; files: PackFile[]; stages?: number[] }
export interface Manifest { version: string; packs: Pack[] }

export const PREFIX = 'clg-u11-';
export const cacheName = (p: Pick<Pack, 'id' | 'version'>): string => `${PREFIX}${p.id}-${p.version}`;
/** Written last, so its presence means the pack was completed. */
export const MARK = '__complete__';
export const sizeOf = (p: Pack): number => p.files.reduce((a, f) => a + f.bytes, 0);

export interface Store {
  open(name: string): Promise<{ match(key: string): Promise<Response | undefined>; put(key: string, value: Response): Promise<void>; delete(key: string): Promise<boolean> }>;
  keys(): Promise<string[]>;
  delete(name: string): Promise<boolean>;
}
export interface Doors {
  store: Store;
  fetch: (url: string, init: { signal?: AbortSignal; cache: 'no-cache'; credentials: 'omit'; redirect: 'error' }) => Promise<Response>;
  /** The address the manifest's paths are under, ending in /. */
  base: string;
  digest?: (bytes: ArrayBuffer) => Promise<string>;
}

export const sha256 = async (bytes: ArrayBuffer): Promise<string> => [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(b => b.toString(16).padStart(2, '0')).join('');

export type Status = 'absent' | 'incomplete' | 'available';
export async function status(p: Pack, d: Pick<Doors, 'store' | 'base'>): Promise<Status> {
  if (!(await d.store.keys()).includes(cacheName(p))) return 'absent';
  const cache = await d.store.open(cacheName(p));
  if (!await cache.match(d.base + MARK)) return 'incomplete';
  // The browser may have taken some away since.
  for (const f of p.files) if (!await cache.match(d.base + f.path)) return 'incomplete';
  return 'available';
}

export type Failure = 'cancelled' | 'space' | 'network' | 'mismatch';
export type Result = { ok: true; fetched: number } | { ok: false; why: Failure; path: string; fetched: number };

/** Downloads what is missing. Each file is checked before it is kept; running it again goes on where it stopped. */
export async function install(p: Pack, d: Doors, o: { signal?: AbortSignal; onProgress?: (done: number, total: number) => void } = {}): Promise<Result> {
  const cache = await d.store.open(cacheName(p)), digest = d.digest ?? sha256;
  let done = 0, fetched = 0;
  const total = sizeOf(p);
  await cache.delete(d.base + MARK);
  // A file an older version already holds is taken from there, not downloaded again. The older version is left whole.
  const older = await Promise.all((await d.store.keys()).filter(n => ofPack(n, p.id) && n !== cacheName(p)).map(n => d.store.open(n)));
  for (const f of p.files) {
    const url = d.base + f.path;
    const fail = (why: Failure): Result => ({ ok: false, why, path: f.path, fetched });
    if (o.signal?.aborted) return fail('cancelled');
    if (!await cache.match(url)) {
      const kept = await same(older, url, f, digest);
      if (kept) {
        try { await cache.put(url, kept); } catch { return fail('space'); }
        done += f.bytes;
        o.onProgress?.(done, total);
        continue;
      }
      let bytes: ArrayBuffer;
      try {
        // The query keeps the request away from the worker's own cache (policy.ts), which would answer an update with
        // the old file, and from a server's cache. The file is still kept under its plain address.
        const got = await d.fetch(`${url}?pack=${f.sha256.slice(0, 12)}`, { signal: o.signal, cache: 'no-cache', credentials: 'omit', redirect: 'error' });
        if (got.status !== 200) return fail('network');
        bytes = await got.arrayBuffer();
      } catch { return fail(o.signal?.aborted ? 'cancelled' : 'network'); }
      if (bytes.byteLength !== f.bytes || await digest(bytes) !== f.sha256) return fail('mismatch');
      try { await cache.put(url, new Response(bytes, { headers: { 'content-type': f.type, 'content-length': String(f.bytes) } })); } catch { return fail('space'); }
      fetched++;
    }
    done += f.bytes;
    o.onProgress?.(done, total);
  }
  try { await cache.put(d.base + MARK, new Response(p.version)); } catch { return { ok: false, why: 'space', path: MARK, fetched }; }
  return { ok: true, fetched };
}

const ofPack = (name: string, id: string): boolean => name.startsWith(`${PREFIX}${id}-`);

type Cached = Awaited<ReturnType<Store['open']>>;
async function same(caches: Cached[], url: string, f: PackFile, digest: (bytes: ArrayBuffer) => Promise<string>): Promise<Response | undefined> {
  for (const cache of caches) {
    const got = await cache.match(url);
    if (got && await digest(await got.clone().arrayBuffer()) === f.sha256) return got;
  }
  return undefined;
}

/** How much of this version is on the device. */
export async function held(p: Pack, d: Pick<Doors, 'store' | 'base'>): Promise<number> {
  if (!(await d.store.keys()).includes(cacheName(p))) return 0;
  const cache = await d.store.open(cacheName(p));
  let bytes = 0;
  for (const f of p.files) if (await cache.match(d.base + f.path)) bytes += f.bytes;
  return bytes;
}

/** Is an older version of this pack complete on the device, and so still used without a connection? */
export async function olderVersion(p: Pack, d: Pick<Doors, 'store' | 'base'>): Promise<boolean> {
  for (const name of (await d.store.keys()).filter(n => ofPack(n, p.id) && n !== cacheName(p))) if (await (await d.store.open(name)).match(d.base + MARK)) return true;
  return false;
}

/** Reads every file again and drops the damaged ones, so that the next download fetches them. Returns how many are not right. */
export async function check(p: Pack, d: Pick<Doors, 'store' | 'base' | 'digest'>): Promise<number> {
  if (!(await d.store.keys()).includes(cacheName(p))) return p.files.length;
  const cache = await d.store.open(cacheName(p)), digest = d.digest ?? sha256;
  let bad = 0;
  for (const f of p.files) {
    const got = await cache.match(d.base + f.path);
    if (got && await digest(await got.arrayBuffer()) === f.sha256) continue;
    if (got) await cache.delete(d.base + f.path);
    bad++;
  }
  if (bad) await cache.delete(d.base + MARK);
  return bad;
}
/** Removes one pack, every version of it. */
export async function remove(id: string, d: Pick<Doors, 'store'>): Promise<void> {
  for (const name of await d.store.keys()) if (ofPack(name, id)) await d.store.delete(name);
}
/** Drops older versions, only once the new one is complete and no other page of the game is open. */
export async function prune(p: Pack, d: Pick<Doors, 'store' | 'base'>, openPages: number): Promise<boolean> {
  if (openPages > 1 || await status(p, d) !== 'available') return false;
  for (const name of await d.store.keys()) if (ofPack(name, p.id) && name !== cacheName(p)) await d.store.delete(name);
  return true;
}
