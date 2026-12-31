// What the events say about each word and skill (docs/accounts-and-personal-paths.md, L1). Pure: the same events give the
// same answer in any order. The database keeps the same sums (supabase/migrations/), and supabase/tests holds the two alike.
import type { Skill } from '../game/kinds';
import { supportFor, type SkillRules, type Support } from '../game/skill';
import type { LearningEvent } from '../storage/types';
import { isAttempt, type Attempt } from './events';

/** The version of these sums. A change to them means the database's must change too, and summaries be rebuilt. */
export const ALGORITHM = 1;
/** How many graded outcomes are kept, and how many days of recall from memory. */
export const WINDOW = 12, DAYS = 30;

export interface Outcome { d: number; at: number; id: string; ok: 0 | 1 }

export interface Summary {
  attempts: number;
  /** Right at once and alone. */
  unaided: number;
  assisted: number;
  /** The last day help was had; the last day it was done alone. */
  lastAssisted: number | null;
  lastIndependent: number | null;
  /** Days on which it was right from memory with no help. */
  days: number[];
  /** The newest graded outcomes done alone, oldest first. */
  recent: Outcome[];
}

export type Summaries = Record<string, Summary>;
export const keyOf = (word: string, skill: Skill): string => `${word} ${skill}`;
export const emptySummary = (): Summary => ({ attempts: 0, unaided: 0, assisted: 0, lastAssisted: null, lastIndependent: null, days: [], recent: [] });

const order = (a: Outcome, b: Outcome): number => a.d - b.d || a.at - b.at || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
const latest = (a: number | null, b: number): number => a === null || b > a ? b : a;

/** Adds one event. Only a graded first outcome and a hint change anything: an exposure, a flashcard rating or a recovery
 *  after a miss say nothing of what can be done alone. */
export function apply(all: Summaries, e: Attempt): void {
  if ((e.type !== 'first' && e.type !== 'hint') || !e.skill) return;
  const s = all[keyOf(e.word, e.skill)] ??= emptySummary();
  if (e.type === 'hint') { s.lastAssisted = latest(s.lastAssisted, e.day); return; }
  if (s.recent.some(o => o.id === e.eventId)) return;
  s.attempts++;
  if (e.assisted) { s.assisted++; s.lastAssisted = latest(s.lastAssisted, e.day); return; }
  if (e.ok) {
    s.unaided++;
    s.lastIndependent = latest(s.lastIndependent, e.day);
    if (e.memory && !s.days.includes(e.day)) s.days = [...s.days, e.day].sort((a, b) => a - b).slice(-DAYS);
  }
  s.recent = [...s.recent, { d: e.day, at: e.at, id: e.eventId, ok: e.ok ? 1 : 0 } as Outcome].sort(order).slice(-WINDOW);
}

/** The sums of a whole set of events, on top of earlier ones. Each event counts once; a day after `today` is taken as today. */
export function reduce(events: readonly LearningEvent[], base: Summaries = {}, today = Infinity): Summaries {
  const all = structuredClone(base), seen = new Set<string>();
  const list = events.filter(isAttempt).filter(e => !seen.has(e.eventId) && !!seen.add(e.eventId))
    .map(e => e.day > today + 1 ? { ...e, day: today } : e)
    .sort((a, b) => a.day - b.day || a.at - b.at || (a.eventId < b.eventId ? -1 : 1));
  for (const e of list) apply(all, e);
  return all;
}

/** What a word's skill needs: unknown until there are enough independent tries. No percentage is ever made up from less. */
export function supportOf(all: Summaries, word: string, skill: Skill, rules: SkillRules): Support {
  return supportFor((all[keyOf(word, skill)]?.recent ?? []).map(o => o.ok).join(''), rules);
}
