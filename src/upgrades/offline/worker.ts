// The service worker. It stores nothing on its own: packs are downloaded from the page, and it only answers from complete ones.
import { MARK, PREFIX } from './packs';
import { cachedPath, ranged } from './policy';

interface FetchLike { request: Request; respondWith(r: Promise<Response>): void }
interface WorkerScope {
  registration: { scope: string };
  clients: { matchAll(o: { type: 'window' }): Promise<unknown[]> };
  skipWaiting(): Promise<void>;
  addEventListener(type: 'fetch', f: (e: FetchLike) => void): void;
  addEventListener(type: 'message', f: (e: { data: unknown; ports: readonly MessagePort[]; waitUntil(p: Promise<unknown>): void }) => void): void;
}
const sw = self as unknown as WorkerScope;

async function fromPacks(url: string): Promise<Response | undefined> {
  // Newest first: after an update both versions are whole until the old one is pruned, and the new page must be the one that opens.
  for (const name of (await caches.keys()).filter(n => n.startsWith(PREFIX)).reverse()) {
    const cache = await caches.open(name);
    if (!await cache.match(sw.registration.scope + MARK)) continue;
    const hit = await cache.match(url);
    if (hit) return hit;
  }
  return undefined;
}

sw.addEventListener('fetch', e => {
  const path = cachedPath(e.request, sw.registration.scope);
  if (path === null) return;
  const url = sw.registration.scope + path;
  e.respondWith((async () => {
    // The page comes from the network while there is one, so that a new build is seen; files with a hash in their name from the pack.
    if (e.request.mode === 'navigate') {
      try { return await fetch(e.request); } catch (err) { const kept = await fromPacks(url); if (kept) return kept; throw err; }
    }
    const kept = await fromPacks(url);
    return kept ? ranged(kept, e.request.headers.get('range')) : fetch(e.request);
  })());
});
// A new version takes over only when the player asks for it. The page may ask how many pages of the game are open.
sw.addEventListener('message', e => {
  if (e.data === 'use-new-version') void sw.skipWaiting();
  if (e.data === 'count-pages') e.waitUntil(sw.clients.matchAll({ type: 'window' }).then(list => e.ports[0]?.postMessage(list.length)));
});
