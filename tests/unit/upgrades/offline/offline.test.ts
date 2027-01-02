// Offline packs (U11): nothing is called available until it is all there and right, and only public files are answered.
import { describe, expect, it } from 'vitest';
import { MARK, cacheName, check, held, install, olderVersion, prune, remove, sha256, status, type Doors, type Pack, type Store } from '../../../../src/upgrades/offline/packs';
import { cachedPath, ranged, type Asked } from '../../../../src/upgrades/offline/policy';

const BASE = 'http://x.test/chinese-learn-game/';
const bytes = (s: string): ArrayBuffer => new TextEncoder().encode(s).buffer as ArrayBuffer;
const SITE: Record<string, string> = { 'index.html': '<html>', 'a.js': 'let a', 'b.mp3': 'sound' };
async function pack(version = 'v1', files = Object.keys(SITE)): Promise<Pack> {
  return { id: 'village', version, files: await Promise.all(files.map(async path => ({ path, bytes: bytes(SITE[path]).byteLength, sha256: await sha256(bytes(SITE[path])), type: 'text/plain' }))) };
}
/** A Cache Storage in memory, which can be full. */
function memory(room = Infinity) {
  const all = new Map<string, Map<string, Response>>();
  const store: Store = {
    async open(name) {
      const m = all.get(name) ?? new Map<string, Response>(); all.set(name, m);
      return { match: async k => m.get(k)?.clone(), put: async (k, v) => { if ([...m.keys()].length >= room) throw new Error('QuotaExceededError'); m.set(k, v); }, delete: async k => m.delete(k) };
    },
    keys: async () => [...all.keys()],
    delete: async name => all.delete(name),
  };
  return { store, all };
}
function doors(store: Store, site: Record<string, string> = SITE, asked: string[] = []): Doors {
  return { store, base: BASE, fetch: async url => { const path = url.slice(BASE.length).split('?')[0]; asked.push(path); const s = site[path]; if (s === undefined) throw new Error('offline'); return new Response(s); } };
}

describe('installing', () => {
  it('is available only when complete, and fetches nothing twice', async () => {
    const { store } = memory(), p = await pack(), asked: string[] = [], d = doors(store, SITE, asked), seen: number[] = [];
    expect(await status(p, d)).toBe('absent');
    expect(await install(p, d, { onProgress: x => seen.push(x) })).toEqual({ ok: true, fetched: 3 });
    expect(await status(p, d)).toBe('available');
    expect(seen).toEqual([6, 11, 16]);
    expect(await install(p, d)).toEqual({ ok: true, fetched: 0 });
    expect(asked).toHaveLength(3);
  });
  it('a lost connection leaves it incomplete, and a retry fetches only the rest', async () => {
    const { store } = memory(), p = await pack(), asked: string[] = [];
    expect(await install(p, doors(store, { 'index.html': '<html>' }))).toMatchObject({ ok: false, why: 'network', path: 'a.js' });
    expect(await status(p, doors(store))).toBe('incomplete');
    expect(await install(p, doors(store, SITE, asked))).toEqual({ ok: true, fetched: 2 });
    expect(asked).toEqual(['a.js', 'b.mp3']);
  });
  it('refuses a wrong file, a full disk and a cancelled download', async () => {
    const p = await pack();
    expect(await install(p, doors(memory().store, { ...SITE, 'a.js': 'let b' }))).toMatchObject({ why: 'mismatch', path: 'a.js' });
    expect(await install(p, doors(memory(1).store))).toMatchObject({ why: 'space' });
    expect(await install(p, doors(memory(3).store))).toMatchObject({ why: 'space', path: MARK });
    const stop = new AbortController(); stop.abort();
    expect(await install(p, doors(memory().store), { signal: stop.signal })).toMatchObject({ why: 'cancelled', fetched: 0 });
  });
  it('sees a file the browser took away', async () => {
    const { store, all } = memory(), p = await pack();
    await install(p, doors(store));
    all.get(cacheName(p))!.delete(BASE + 'b.mp3');
    expect(await status(p, doors(store))).toBe('incomplete');
  });
  it('keeps the old version until the new one is complete and one page is open', async () => {
    // The new version has one file the old one does not hold.
    const site = { ...SITE, 'a.js': 'let b' }, { store } = memory(), old = await pack('v1'), next = await pack('v2');
    next.files[1].sha256 = await sha256(bytes('let b'));
    await install(old, doors(store));
    await install(next, doors(store, { 'index.html': '<html>' }));
    expect(await prune(next, doors(store), 1)).toBe(false);
    expect(await status(old, doors(store))).toBe('available');
    await install(next, doors(store, site));
    expect(await prune(next, doors(store), 2)).toBe(false);
    expect(await prune(next, doors(store), 1)).toBe(true);
    expect([await status(old, doors(store)), await status(next, doors(store))]).toEqual(['absent', 'available']);
  });
  it('takes an unchanged file from the older version, and leaves that version whole', async () => {
    const { store } = memory(), old = await pack('v1'), asked: string[] = [];
    await install(old, doors(store));
    const site = { ...SITE, 'a.js': 'let b' }, next = { ...await pack('v2'), files: old.files.map(f => f.path === 'a.js' ? { ...f, sha256: '' } : f) };
    next.files[1].sha256 = await sha256(bytes('let b'));
    expect(await olderVersion(next, doors(store))).toBe(true);
    expect(await install(next, doors(store, site, asked))).toEqual({ ok: true, fetched: 1 });
    expect(asked).toEqual(['a.js']);
    expect([await status(old, doors(store)), await status(next, doors(store))]).toEqual(['available', 'available']);
  });
  it('a check drops a damaged file, and the next download repairs only that', async () => {
    const { store } = memory(), p = await pack(), asked: string[] = [];
    await install(p, doors(store));
    expect(await check(p, doors(store))).toBe(0);
    expect(await held(p, doors(store))).toBe(16);
    await (await store.open(cacheName(p))).put(BASE + 'a.js', new Response('broke'));
    expect(await check(p, doors(store))).toBe(1);
    expect(await status(p, doors(store))).toBe('incomplete');
    expect(await held(p, doors(store))).toBe(11);
    expect(await install(p, doors(store, SITE, asked))).toEqual({ ok: true, fetched: 1 });
    expect(asked).toEqual(['a.js']);
  });
  it('removes only its own pack', async () => {
    const { store, all } = memory();
    await install(await pack(), doors(store));
    await install({ ...await pack(), id: 'villager' }, doors(store));
    await store.open('someone-else');
    await remove('village', doors(store));
    expect([...all.keys()].sort()).toEqual(['clg-u11-villager-v1', 'someone-else']);
  });
});

describe('what the worker may answer', () => {
  const ask = (path: string, more: Partial<Asked> = {}): string | null => cachedPath({ url: BASE + path, method: 'GET', headers: new Headers(), ...more }, BASE);
  it('plain public files and the game’s own page', () => {
    expect(ask('assets/main-1.js')).toBe('assets/main-1.js');
    expect(ask('', { mode: 'navigate' })).toBe('index.html');
    expect(ask('?scene=play&seed=7', { mode: 'navigate' })).toBe('index.html');
  });
  it('never the request a pack download makes, so an update gets the new file', () => {
    expect(ask('index.html?pack=0123456789ab')).toBeNull();
  });
  it('never a sign-in, a credential, a change, another site or an unknown option', () => {
    expect(ask('?code=abc&state=1', { mode: 'navigate' })).toBeNull();
    expect(ask('auth/callback', { mode: 'navigate' })).toBeNull();
    expect(ask('api/progress?user=1')).toBeNull();
    expect(ask('assets/main-1.js?token=x')).toBeNull();
    expect(ask('assets/main-1.js', { method: 'POST' })).toBeNull();
    expect(ask('assets/main-1.js', { headers: new Headers({ authorization: 'Bearer x' }) })).toBeNull();
    expect(cachedPath({ url: 'https://db.example/rest/v1/saves', method: 'GET', headers: new Headers() }, BASE)).toBeNull();
    expect(cachedPath({ url: 'http://x.test/other-app/a.js', method: 'GET', headers: new Headers() }, BASE)).toBeNull();
  });
  it('gives the asked part of a recording', async () => {
    const full = () => new Response('0123456789', { headers: { 'content-type': 'audio/mpeg' } });
    const part = async (r: string | null) => { const got = await ranged(full(), r); return [got.status, await got.text(), got.headers.get('content-range')]; };
    expect(await part('bytes=2-4')).toEqual([206, '234', 'bytes 2-4/10']);
    expect(await part('bytes=7-')).toEqual([206, '789', 'bytes 7-9/10']);
    expect(await part('bytes=-3')).toEqual([206, '789', 'bytes 7-9/10']);
    expect(await part('bytes=20-')).toEqual([416, '', 'bytes */10']);
    expect(await part(null)).toEqual([200, '0123456789', null]);
  });
});
