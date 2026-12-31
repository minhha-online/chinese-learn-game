// Taking a guest's adventure into an account (docs/accounts-and-personal-paths.md, A4). The guest's save is only ever read
// here, and it is removed from the shared place only after the account has been seen to hold it.
import { inspect } from '../storage/legacy';
import { newId } from '../storage/scope';
import { newSnapshot, parseSnapshot, type Preferences, type Snapshot } from '../storage/types';
import type { Save } from '../game/progress';
import type { Transport } from './transport';

/** The one key a guest plays on. Trials and sample players have their own and are never read. */
export const GUEST_KEY = 'stolen-words';
/** Which guest saves an account has taken, or been told to leave: so that they are offered once, and never to a second. */
const CLAIMED = 'stolen-words-claimed';

export type Box = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
export interface Guest { text: string; save: Save; fingerprint: string }
export interface Claim { fingerprint: string; userId: string; how: 'taken' | 'kept' | 'left'; branchId?: string; moved?: boolean }

/** A short name for exactly these bytes (FNV-1a, 64 bits: it tells two saves apart, and protects nothing). */
export function fingerprint(text: string): string {
  let h = 0xcbf29ce484222325n;
  for (let i = 0; i < text.length; i++) h = BigInt.asUintN(64, (h ^ BigInt(text.charCodeAt(i))) * 0x100000001b3n);
  return h.toString(16).padStart(16, '0');
}

/** The guest's adventure, if there is one worth asking about: read in full, with a word met or a chapter begun. */
export function guestProgress(box: Box): Guest | null {
  let text: string | null;
  try { text = box.getItem(GUEST_KEY); } catch { return null; }
  const read = inspect(text);
  if (read.state !== 'ok') return null;
  const begun = Object.keys(read.save.words).length > 0 || Object.keys(read.save.at).some(k => k !== 'square' && k !== 'here');
  return begun ? { text: text!, save: read.save, fingerprint: fingerprint(text!) } : null;
}

export function claims(box: Box): Claim[] {
  try { const v = JSON.parse(box.getItem(CLAIMED) ?? '[]') as Claim[]; return Array.isArray(v) ? v.filter(c => typeof c?.fingerprint === 'string' && typeof c.userId === 'string') : []; } catch { return []; }
}
export function claim(box: Box, c: Claim): void {
  box.setItem(CLAIMED, JSON.stringify([...claims(box).filter(x => !(x.fingerprint === c.fingerprint && x.userId === c.userId)), c]));
}
/** Forgets what a deleted account answered. */
export function forgetClaims(box: Box, userId: string): void {
  box.setItem(CLAIMED, JSON.stringify(claims(box).filter(c => c.userId !== userId)));
}
/** May this account be offered the guest's save? Not one another account has taken, and not one it has answered about. */
export function offered(box: Box, guest: Guest, userId: string): boolean {
  return !claims(box).some(c => c.fingerprint === guest.fingerprint && (c.userId === userId || c.how !== 'left'));
}

/** The same value however its keys are ordered: a database gives them back in its own order. */
export const canonical = (v: unknown): string => JSON.stringify(v, (_, x: unknown) => typeof x === 'object' && x !== null && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a < b ? -1 : 1)) : x);

/** Where the server's copy lacks something of the guest's save: every word with its counts and recalled days, stage flags,
 *  gates, skills, favorites, practice, day and language. Empty: all of it is there. */
export function differences(guest: Save, stored: Save): string[] {
  return (['lang', 'words', 'at', 'day', 'gates', 'skills', 'favorites', 'practice'] as const).filter(k => canonical(guest[k]) !== canonical(stored[k]));
}

/** Keeps the guest's save in the account beside its own, reads it back and compares. It is claimed only when all is there. */
export async function keepAsBranch(box: Box, transport: Transport, guest: Guest, userId: string, preferences: Preferences, branchId = newId()): Promise<boolean> {
  await transport.preserveBranch({ branchId, baseRevision: 0, snapshot: newSnapshot(guest.save, preferences), events: [], reason: 'import' });
  const back = await transport.recoveryPoint({ branchId }), parsed = back && parseSnapshot(back.snapshot);
  if (!parsed || parsed.state !== 'ok' || differences(guest.save, parsed.snapshot.game).length) return false;
  claim(box, { fingerprint: guest.fingerprint, userId, how: 'kept', branchId });
  return true;
}

/** After an import the page was loaded anew; now that the account is seen to hold it, the shared copy goes. keep: saves a
 *  private copy first, and only if that succeeds is anything removed. */
export async function moveOut(box: Box, userId: string, account: Snapshot | null, keep: (guest: Guest) => Promise<void>): Promise<boolean> {
  const guest = guestProgress(box);
  if (!guest) return false;
  const c = claims(box).find(x => x.fingerprint === guest.fingerprint && x.userId === userId && x.how === 'taken' && !x.moved);
  // Every word and stage of it must be in the account, which may have gone further since.
  if (!c || !account || !Object.keys(guest.save.words).every(id => id in account.game.words) || !Object.keys(guest.save.at).every(k => k in account.game.at)) return false;
  await keep(guest);
  box.removeItem(GUEST_KEY);
  claim(box, { ...c, moved: true });
  return true;
}
