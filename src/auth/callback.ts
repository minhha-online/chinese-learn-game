// The address a sign-in comes back to: take what it carries, and leave the address clean (docs/accounts-and-personal-paths.md, A3).

/** What the game itself may keep in its address across a sign-in. Everything else is dropped. */
const KEEP = ['lang'];
const CALLBACK = ['code', 'error', 'error_code', 'error_description', 'state', 'provider_token', 'access_token', 'refresh_token', 'token_type', 'expires_in', 'expires_at', 'type'];

export interface Callback {
  /** The one-time code to finish a sign-in with. */
  code: string | null;
  /** The sign-in was refused or given up. */
  failed: boolean;
  /** The address without anything of the sign-in: what the page's history should hold. null: it is clean already. */
  clean: string | null;
}

export function readCallback(address: string): Callback {
  const url = new URL(address);
  // An older kind of answer puts tokens after the #. They are never used, and never left in the history.
  const inHash = new URLSearchParams(url.hash.slice(1)), hashed = CALLBACK.some(k => inHash.has(k));
  const code = url.searchParams.get('code'), failed = url.searchParams.has('error') || inHash.has('error');
  if (!hashed && !CALLBACK.some(k => url.searchParams.has(k))) return { code: null, failed: false, clean: null };
  for (const k of CALLBACK) url.searchParams.delete(k);
  if (hashed) url.hash = '';
  return { code, failed, clean: url.toString() };
}

/** Where a sign-in returns: this very page, with only the game's own settings. It is never taken from a parameter. */
export function returnAddress(address: string): string {
  const url = new URL(address), back = new URL(url.origin + url.pathname);
  for (const k of KEEP) { const v = url.searchParams.get(k); if (v) back.searchParams.set(k, v); }
  return back.toString();
}
