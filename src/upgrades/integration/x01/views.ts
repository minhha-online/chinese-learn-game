// Read-only views of a learner's own events for later tasks (docs/upgrades/release.md, X01, step 4). Nothing here writes,
// and the running game does not import it. Where there is nothing to go on, the answer is "unknown", never a zero.
import { isAttempt, type Attempt } from '../../../learning/events';
import { reduce } from '../../../learning/mastery';
import type { LearningEvent, Scope } from '../../../storage/types';
import { chips, type Shown } from '../../recall/evidence';
import { summarizeConfusions, type ConfusionReport, type Content, type Evidence, type Limits } from '../../mistakes/confusions';

/** The events that can be used: well formed, one of each id. */
export function usable(events: readonly LearningEvent[]): Attempt[] {
  const seen = new Map<string, Attempt>();
  for (const e of events) if (isAttempt(e) && !seen.has(e.eventId)) seen.set(e.eventId, e);
  return [...seen.values()];
}

/** U01's input. The names are the same; only events with a skill can be graded there. */
export const evidenceOf = (events: readonly LearningEvent[]): Evidence[] => usable(events).map(e => ({
  eventId: e.eventId, question: e.question, type: e.type, word: e.word, skill: e.skill, ok: e.ok, assisted: e.assisted, day: e.day, at: e.at,
  ...e.selected === undefined ? {} : { selected: e.selected }, ...e.offered === undefined ? {} : { offered: e.offered }, ...e.context === undefined ? {} : { context: e.context },
}));

export type View<T> = { status: 'known'; value: T } | { status: 'unknown'; why: 'no_history' | 'no_activity' };

export function confusions(events: readonly LearningEvent[], content: Content, today: number, limits: Partial<Limits> = {}): View<ConfusionReport> {
  const evidence = evidenceOf(events);
  return evidence.some(e => e.type === 'first') ? { status: 'known', value: summarizeConfusions(evidence, content, today, limits) } : { status: 'unknown', why: 'no_history' };
}

/** Hearing, reading and writing of one word. A skill never tried says 0 tries, which U02 shows as "not assessed". */
export function skills(events: readonly LearningEvent[], word: string, today = Infinity): View<Shown[]> {
  const mine = usable(events).filter(e => e.word === word && (e.type === 'first' || e.type === 'hint') && e.skill);
  if (!mine.length) return { status: 'unknown', why: 'no_history' };
  return { status: 'known', value: chips({ sums: reduce(mine, {}, today), use: {} }, word, null).filter(c => c.skill !== 'use') };
}

/** No grammar activity is in the game yet (U03 arrives with X02), so there is nothing a learner has shown. */
export const grammar = (): View<never> => ({ status: 'unknown', why: 'no_activity' });

/** Where events come from: whose they are now, and the events themselves. */
export interface Source { scope(): Scope; events(): Promise<readonly LearningEvent[]> }
/** The events of one learner, or null when someone else is playing by the time they arrive. */
export async function read(source: Source): Promise<readonly LearningEvent[] | null> {
  const asked = source.scope();
  const got = await source.events();
  return source.scope() === asked ? got : null;
}
