// The Morning Gate: on the first visit of a later day, about ten earlier words, mixed, without help.
import { pickKind, type KindId } from './kinds';
import { shuffle, type Rng } from './math';
import { taught, type Save } from './progress';

/** One question. shown is the word whose meaning is on the board: another word's when the board lies. */
export interface Question { id: string; kind: KindId; shown: string; others: string[] }

/** True on the first visit of a later day, when there is a word to ask about. */
export const gateIsDue = (save: Save, day: number): boolean => save.day !== null && day > save.day && Object.values(save.words).some(taught);

/** The words to ask, most needed first: due today, then escaped, then the longest unseen. Up to `fresh` places go to the newest words
 *  that are due and were never asked on a later day: behind a long queue of old words they would not come back for weeks. */
export function wordsForGate(save: Save, day: number, known: (id: string) => boolean, size: number, fresh = 0): string[] {
  const rank = (id: string): number => { const r = save.words[id]; return r.due !== null && r.due <= day ? 0 : r.escaped ? 1 : 2; };
  const all = Object.keys(save.words).filter(id => known(id) && taught(save.words[id]))
    .sort((a, b) => rank(a) - rank(b) || save.words[a].last - save.words[b].last || (a < b ? -1 : 1));
  const first = all.filter(id => rank(id) === 0 && !save.words[id].remembered).sort((a, b) => save.words[b].last - save.words[a].last).slice(0, fresh);
  return [...first, ...all.filter(id => !first.includes(id))].slice(0, size);
}

/** Two other words, never one that could be taken for the first. */
export function othersFor(id: string, pool: readonly string[], alike: (a: string, b: string) => boolean, rng: Rng): string[] {
  const out: string[] = [];
  for (const x of shuffle(pool, rng)) if (x !== id && !alike(x, id) && !out.some(y => alike(x, y) || x === y)) { out.push(x); if (out.length === 2) break; }
  return out;
}

/** Gives every word a kind of test, never the same kind twice in a row. A word that cannot follow waits; one that never can is left out. */
export function planGate(o: { ids: readonly string[]; can: (id: string) => KindId[]; pool: readonly string[]; alike: (a: string, b: string) => boolean; easierAfter: number; save: Save; rng: Rng }): Question[] {
  const wait = shuffle(o.ids, o.rng), out: Question[] = [], used: Partial<Record<KindId, number>> = {};
  let prev: KindId | null = null;
  while (wait.length) {
    let taken = -1, kind: KindId | null = null;
    // The word with the fewest ways to be asked goes first, or it may be stuck at the end.
    const order = wait.map((id, i) => [i, o.can(id).length]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    for (const [i] of order) {
      const r = o.save.words[wait[i]];
      kind = pickKind(o.can(wait[i]), { prev, used, misses: r?.misses, missedIn: r?.missed_in, easierAfter: o.easierAfter, rng: o.rng });
      if (kind) { taken = i; break; }
    }
    if (!kind) break;
    const id = wait.splice(taken, 1)[0], others = othersFor(id, o.pool, o.alike, o.rng);
    // T5's sign always lies; T9's sentence lies half the time.
    const lies = kind === 'T5' || (kind === 'T9' && o.rng() < .5);
    out.push({ id, kind, others, shown: lies && others.length ? others[0] : id });
    used[kind] = (used[kind] ?? 0) + 1;
    prev = kind;
  }
  return out;
}
