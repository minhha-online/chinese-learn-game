// What the worker may answer from a cache: public game files asked for plainly. Everything else goes to the network untouched.

/** Harmless options of the game's own address. Any other, such as a sign-in provider's `code`, is never answered from a cache. */
export const PARAMS: readonly string[] = ['manual', 'seed', 'scene', 'render'];

export interface Asked { url: string; method: string; mode?: string; headers: { has(name: string): boolean } }

/** The path under the scope that a cache may hold for this request, or null: leave it to the network. */
export function cachedPath(r: Asked, scope: string): string | null {
  if (r.method !== 'GET' || r.headers.has('authorization')) return null;
  const url = new URL(r.url), base = new URL(scope);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return null;
  const path = url.pathname.slice(base.pathname.length);
  if (r.mode === 'navigate') {
    // Only the game's own page; account pages and callbacks are the network's.
    if (path !== '' && path !== 'index.html') return null;
    return [...url.searchParams.keys()].every(k => PARAMS.includes(k)) ? 'index.html' : null;
  }
  return url.search === '' && path !== '' ? decodeURIComponent(path) : null;
}

/** Recorded sound may be asked for in parts. */
export async function ranged(full: Response, range: string | null): Promise<Response> {
  const m = /^bytes=(\d*)-(\d*)$/.exec(range ?? '');
  if (!m || (!m[1] && !m[2])) return full;
  const bytes = await full.arrayBuffer(), n = bytes.byteLength;
  const from = m[1] ? Number(m[1]) : Math.max(0, n - Number(m[2])), to = m[1] && m[2] ? Math.min(Number(m[2]), n - 1) : n - 1;
  if (from >= n || from > to) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${n}` } });
  const headers = new Headers(full.headers);
  headers.set('content-range', `bytes ${from}-${to}/${n}`);
  headers.set('content-length', String(to - from + 1));
  return new Response(bytes.slice(from, to + 1), { status: 206, headers });
}
