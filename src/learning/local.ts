// A guest's learning records, in the browser beside their save (docs/accounts-and-personal-paths.md, L1). The sums are
// kept, and the newest events, which go along if the adventure is taken into an account. Losing this loses no progress.
import type { LearningEvent } from '../storage/types';
import { isAttempt } from './events';
import { apply, type Summaries } from './mastery';

export const LEARNING_KEY = 'stolen-words-learning';
/** The events a guest keeps. */
const KEPT = 500;

export interface GuestLearning { v: 1; summaries: Summaries; events: LearningEvent[] }

export function readLearning(box: Pick<Storage, 'getItem'>): GuestLearning {
  try {
    const v = JSON.parse(box.getItem(LEARNING_KEY) ?? 'null') as GuestLearning | null;
    if (v && v.v === 1 && typeof v.summaries === 'object' && Array.isArray(v.events)) return v;
  } catch { /* unreadable: these are sums, and are started over */ }
  return { v: 1, summaries: {}, events: [] };
}

export function addLearning(box: Pick<Storage, 'getItem' | 'setItem'>, event: LearningEvent): void {
  if (!isAttempt(event)) return;
  const all = readLearning(box);
  apply(all.summaries, event);
  all.events = [...all.events, event].slice(-KEPT);
  // No room: the save matters more than this.
  try { box.setItem(LEARNING_KEY, JSON.stringify(all)); } catch { /* left as it was */ }
}
