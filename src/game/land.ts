// How far a land is: which of its words are learned, and which are still missing.
import { learned, type Rules, type Save } from './progress';

/** total and ids come from the word list itself, never from a number written down. missing: the ids that are not learned yet, those met longest ago first and those never met last. */
export interface LandCount { total: number; done: number; missing: string[] }

/** Counts the words of a land. A word is learned by the one rule for it in progress.ts, not by playing the last stage. */
export function countLand(save: Save, ids: readonly string[], rules: Rules): LandCount {
  const seen = (id: string): number => { const last = save.words[id]?.last ?? -1; return last < 0 ? Infinity : last; };
  const missing = ids.filter(id => !learned(save.words[id], rules)).sort((a, b) => (seen(a) === seen(b) ? 0 : seen(a) - seen(b)) || (a < b ? -1 : 1));
  return { total: ids.length, done: ids.length - missing.length, missing };
}
