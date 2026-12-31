// The daily review (docs/word-review-plan.md, P1.1): which words are due, and when a practiced one comes back.
// Practice keeps its own timing in save.practice. A test's record is only read here, and the Morning Gate goes on as before.
import { isDifficult } from './collection';
import { taught, type Practice, type Save } from './progress';

/** How many of the newest words count as recent. */
export const RECENT = 10;

interface Schedule { due: number | null; step: number }

/** When a word is to come back: by its flashcards, or by its tests where those are newer. A miss in a test brings it back promptly. */
export function scheduleOf(save: Save, id: string): Schedule {
  const r = save.words[id], p = save.practice[id], graded = { due: r?.due ?? null, step: r?.step ?? 0 };
  if (p?.due === undefined) return graded;
  const card = { due: p.due, step: p.step ?? 0 }, last = r?.last ?? -1;
  if (p.day > last) return card;
  if (p.day < last) return graded;
  // Both on the same day, and their order is unknown: after a miss, take the sooner.
  return r.misses > 0 && graded.due !== null && graded.due < card.due ? graded : card;
}

/** The new timing after a flashcard. Again and Hard: the shortest wait. Good: the next one, but only when the word was due, so that
 *  replaying a card earns nothing. Easy: one further still. */
export function schedule(save: Save, id: string, rating: Practice['rating'], day: number, days: readonly number[]): { due: number; step: number } {
  if (rating <= 1) return { due: day + days[0], step: 0 };
  const now = scheduleOf(save, id), last = days.length - 1;
  if (now.due !== null && now.due > day) return { due: now.due, step: now.step };
  const step = Math.min((now.due === null ? 0 : now.step + 1) + (rating === 3 ? 1 : 0), last);
  return { due: day + days[step], step };
}

export function isDue(save: Save, id: string, day: number): boolean {
  const r = save.words[id], d = r && (taught(r) || save.practice[id]) ? scheduleOf(save, id).due : null;
  return d !== null && d <= day;
}

export interface Queues { due: string[]; difficult: string[]; recent: string[]; starred: string[]; all: string[] }

/** The lists the review offers, each word once in each. ids: the words met, the newest first. */
export function queues(save: Save, ids: readonly string[], day: number): Queues {
  const all = [...new Set(ids)];
  return {
    // The longest overdue first.
    due: all.filter(id => isDue(save, id, day)).sort((a, b) => scheduleOf(save, a).due! - scheduleOf(save, b).due!),
    difficult: all.filter(id => isDifficult(save, id)),
    recent: all.slice(0, RECENT),
    starred: all.filter(id => save.favorites.includes(id)),
    all,
  };
}
