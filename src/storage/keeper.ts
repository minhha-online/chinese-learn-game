// Reads and writes the save in the browser's store and says when that fails (docs/accounts-and-personal-paths.md, A0).
// It never writes over something it could not read in full without keeping a copy of it first. The store is handed in, so it can be tested.
import type { Save } from '../game/progress';
import { inspect } from './legacy';

/** blocked: the browser would not let us read. damaged and future: see legacy.ts. partial: some of it was lost, a copy was kept.
 *  unsaved: the last write failed. */
export type Problem = 'blocked' | 'damaged' | 'future' | 'partial' | 'unsaved';

export interface Box { getItem(key: string): string | null; setItem(key: string, value: string): void }

/** How many different unreadable saves are kept of one slot. */
const COPIES = 9;

export interface Keeper {
  /** What this slot holds, to play with. null: nothing that can be used. */
  load(key: string): Save | null;
  /** Writes the save, unless the slot is locked. false: it is not stored. */
  write(key: string, save: Save): boolean;
  /** What another tab wrote in this slot, to take over. null: leave what is in memory. */
  changed(key: string): string | null;
  /** What is wrong with the slot in use now. null: nothing. */
  problem(): Problem | null;
  /** The stored text as it was before the trouble, for the player to keep. */
  original(): string | null;
  /** Gives up on a damaged save, once a copy of it is safe, so that the game can be saved again. false: no copy could be made. */
  startAnew(): boolean;
  /** Called when the problem changes. */
  watch(f: () => void): void;
}

export function makeKeeper(box: () => Box): Keeper {
  /** Slots that must not be written, and why. */
  const locks = new Map<string, 'blocked' | 'damaged' | 'future'>();
  /** The text this page last read or wrote in a slot. Anything else there was put there by someone else and is looked at before it is written over. */
  const seen = new Map<string, string | null>();
  const originals = new Map<string, string>();
  const partial = new Set<string>();
  const watchers: (() => void)[] = [];
  let slot = '', failed = false, told: Problem | null = null;

  const problem = (): Problem | null => locks.get(slot) ?? (failed ? 'unsaved' : partial.has(slot) ? 'partial' : null);
  const tell = (): void => { const now = problem(); if (now !== told) { told = now; for (const f of watchers) f(); } };
  const lock = (key: string, why: 'blocked' | 'damaged' | 'future', text: string | null): void => { locks.set(key, why); if (text !== null) originals.set(key, text); };

  /** Puts a copy beside the slot, never over another copy. */
  function keep(key: string, text: string): boolean {
    try {
      for (let i = 1; i <= COPIES; i++) {
        const name = i === 1 ? `${key}-kept` : `${key}-kept-${i}`, was = box().getItem(name);
        if (was === text) return true;
        if (was === null) { box().setItem(name, text); return true; }
      }
    } catch { /* no room, or no store */ }
    return false;
  }
  /** A save that would lose something: it is copied first, and if that fails the slot is left alone. */
  function salvage(key: string, text: string): void {
    originals.set(key, text);
    if (keep(key, text)) partial.add(key); else lock(key, 'damaged', text);
  }

  return {
    load(key) {
      slot = key;
      let text: string | null;
      try { text = box().getItem(key); } catch { lock(key, 'blocked', null); tell(); return null; }
      const read = inspect(text);
      seen.set(key, text);
      if (read.state === 'damaged' || read.state === 'future') lock(key, read.state, text);
      else if (read.state === 'partial') salvage(key, text!);
      tell();
      return 'save' in read ? read.save : null;
    },

    write(key, save) {
      slot = key;
      if (locks.has(key)) { tell(); return false; }
      const text = JSON.stringify(save);
      try {
        const now = box().getItem(key);
        if (now !== null && now !== seen.get(key)) {
          const read = inspect(now);
          if (read.state === 'future') lock(key, 'future', now);
          // Here memory holds a whole game, so it may replace a broken one, once that is copied.
          else if (read.state === 'damaged' || read.state === 'partial') { originals.set(key, now); if (!keep(key, now)) throw new Error('no copy'); }
          if (locks.has(key)) { tell(); return false; }
        }
        box().setItem(key, text);
        seen.set(key, text);
        failed = false;
      } catch { failed = true; }
      tell();
      return !failed;
    },

    changed(key) {
      let text: string | null;
      try { text = box().getItem(key); } catch { return null; }
      if (text === null || locks.has(key)) return null;
      const read = inspect(text);
      if (read.state === 'future') { lock(key, 'future', text); tell(); return null; }
      if (read.state !== 'ok' && read.state !== 'partial') return null;
      seen.set(key, text);
      if (read.state === 'partial') { salvage(key, text); tell(); if (locks.has(key)) return null; }
      return text;
    },

    problem,
    original: () => originals.get(slot) ?? null,

    startAnew() {
      const text = originals.get(slot);
      if (locks.get(slot) !== 'damaged' || text === undefined || !keep(slot, text)) return false;
      locks.delete(slot);
      seen.set(slot, text);
      tell();
      return true;
    },

    watch(f) { watchers.push(f); },
  };
}
