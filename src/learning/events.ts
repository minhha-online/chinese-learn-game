// What happened in a test, as small records (docs/accounts-and-personal-paths.md, L1). No pen strokes, audio or typed text:
// only which word, which skill, how it went and when.
import type { KindId, Skill } from '../game/kinds';
import type { LearningEvent } from '../storage/types';

/** exposure: seen, not tested. first: the one graded outcome of a question for a word. hint: help was asked for.
 *  resolved: got right after a miss. rating: the player's own word on a flashcard, never a test result. */
export type EventType = 'exposure' | 'first' | 'hint' | 'resolved' | 'rating';
export type Source = 'story' | 'gate' | 'practice' | 'assessment' | 'mission';

export interface Attempt extends LearningEvent {
  eventId: string;
  /** The same for every event about one question, its retries included. */
  question: string;
  type: EventType;
  /** The word's id, which keeps two readings of one character apart. */
  word: string;
  skill: Skill | null;
  kind: KindId | null;
  /** first: right at once. */
  ok?: boolean;
  /** first: something helped, so it shows nothing about doing it alone. */
  assisted?: boolean;
  /** No choices were shown. */
  memory?: boolean;
  rating?: 0 | 1 | 2 | 3;
  /** first, where the options were words (src/upgrades/integration/x01/): the id chosen, every id offered, and the situation. */
  selected?: string;
  offered?: readonly string[];
  context?: string;
  /** The learner's local day (days since 1970), fixed when it happened. */
  day: number;
  /** When, in ms since 1970, UTC. */
  at: number;
  source: Source;
  mission?: string;
  variant?: string;
  content: string;
}

/** The day it is for the learner: the calendar date in their time zone, counted as the game counts days. */
export function localDay(at: number, timeZone: string): number {
  let parts: string;
  try { parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(at); } catch { const d = new Date(at); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000); }
  return Math.round(Date.parse(`${parts}T00:00:00Z`) / 86_400_000);
}

export const isAttempt = (e: LearningEvent): e is Attempt => {
  const a = e as Partial<Attempt>;
  return typeof a.word === 'string' && /^hsk\d_\d{4}$/.test(a.word) && typeof a.day === 'number' && Number.isInteger(a.day) && typeof a.at === 'number'
    && ['exposure', 'first', 'hint', 'resolved', 'rating'].includes(a.type as string);
};
