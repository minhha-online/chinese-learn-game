// What a stored save is, before anything is decoded or written over it (docs/accounts-and-personal-paths.md, A0).
// readSave (src/game/progress.ts) drops what it cannot read, which is right for playing and wrong for writing back: this says when that happens.
import { readSave, type Save } from '../game/progress';

/** missing: nothing was stored. ok: all of it is understood. partial: it can be played, but writing it back would lose something.
 *  damaged: not a save that can be read. future: written by a newer version of the game. */
export type Read =
  | { state: 'missing' }
  | { state: 'ok' | 'partial'; save: Save }
  | { state: 'damaged' | 'future' };

/** The version this build reads and writes. */
export const VERSION = 1;

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Is everything in the stored value still there in the decoded one? Decoding may add defaults and drop repeats, nothing else. */
function kept(raw: unknown, read: unknown): boolean {
  if (Array.isArray(raw)) {
    if (!Array.isArray(read)) return false;
    // A list of records (the gates) keeps its order and length; a list of names (favorites, kinds) is a set.
    return raw.some(isObject) ? raw.length === read.length && raw.every((v, i) => kept(v, read[i])) : raw.every(v => read.includes(v));
  }
  if (isObject(raw)) return isObject(read) && Object.entries(raw).every(([k, v]) => Object.hasOwn(read, k) && kept(v, read[k]));
  return raw === read;
}

/** Says what the stored text is. text: null when there is no such key. Older saves lack skills, favorites and practice, and are whole. */
export function inspect(text: string | null): Read {
  if (text === null) return { state: 'missing' };
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return { state: 'damaged' }; }
  if (!isObject(raw)) return { state: 'damaged' };
  if (typeof raw.v === 'number' && raw.v > VERSION) return { state: 'future' };
  if (raw.v !== VERSION || !isObject(raw.words) || !isObject(raw.at)) return { state: 'damaged' };
  const save = readSave(text);
  return { state: kept(raw, save) ? 'ok' : 'partial', save };
}
