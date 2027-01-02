// A round of flashcards (docs/word-review-plan.md, P0.2): which cards are dealt, and in what order they come back.
// It reads and writes only save.practice. It never touches what a test found out.
import type { Practice, Save } from './progress';
import { schedule } from './review';

export type Rating = Practice['rating'];
/** The ways a card can ask: see the characters, see the meaning, or only hear it. */
export type Mode = 'hanzi' | 'meaning' | 'audio';

/** How many cards later a missed card comes back, and after how many misses it is left for another time. */
export const AGAIN_GAP = 3, AGAIN_MOST = 3;

export interface Round {
  /** Cards still to show; the first is on the table. */
  queue: string[];
  total: number;
  /** Cards that were rated Again at least once, in the order of their first miss. */
  missed: string[];
  misses: Record<string, number>;
  /** Every card comes once: a missed one waits for the end of the round. */
  once: boolean;
}

/** The words to practice, the least known first: never rated or missed, then hard, good and easy; among equals the longest unpracticed. count: how many at most. */
export function deal(ids: readonly string[], save: Save, count = Infinity): string[] {
  const rank = (id: string): number => save.practice[id]?.rating ?? 0, day = (id: string): number => save.practice[id]?.day ?? -1;
  return [...new Set(ids)].map((id, i) => ({ id, i })).sort((a, b) => rank(a.id) - rank(b.id) || day(a.id) - day(b.id) || a.i - b.i).slice(0, count).map(x => x.id);
}

/** Those of these words that were practiced and last rated Again or Hard. */
export const unsure = (ids: readonly string[], save: Save): string[] => ids.filter(id => (save.practice[id]?.rating ?? 2) < 2);

export const newRound = (ids: readonly string[], once = false): Round => ({ queue: [...ids], total: ids.length, missed: [], misses: {}, once });

/** Rates the card on the table and moves on. Again brings it back a few cards later, unless it was missed too often or each card comes once. days: data/config.json's review_days. helped: answered with a hint, so it counts as missed in this round whatever its rating. */
export function rate(round: Round, save: Save, rating: Rating, day: number, days: readonly number[], helped = false): void {
  const id = round.queue.shift();
  if (id === undefined) return;
  save.practice[id] = { rating, day, ...schedule(save, id, rating, day, days) };
  if (rating !== 0 && !helped) return;
  if (!round.missed.includes(id)) round.missed.push(id);
  if (rating !== 0 || round.once) return;
  if ((round.misses[id] = (round.misses[id] ?? 0) + 1) < AGAIN_MOST) round.queue.splice(Math.min(AGAIN_GAP, round.queue.length), 0, id);
}

/** Cards finished, out of the total. */
export const done = (round: Round): number => round.total - new Set(round.queue).size;
