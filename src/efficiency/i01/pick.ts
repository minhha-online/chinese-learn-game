// I01 (docs/learning-efficiency.md): which of the book's own exercises a word gets in a mixed round. The book's drills are
// the host; E01A chooses among them. Pure: it reads only what it is given.
import type { KindId, Skill } from '../../game/kinds';
import { keyOf, type Summaries } from '../../learning/mastery';
import type { LearningEvent } from '../../storage/types';
import { chooseExercise, type Choice } from '../e01a/choose';

export type BookExercise = 'tone' | 'lookalike' | 'sentence' | 'write';

/** The test each exercise of the book is recorded as, with the sound on (src/book/drills.ts). */
export const KIND: Record<BookExercise, KindId> = { sentence: 'T4', lookalike: 'T5', write: 'T13', tone: 'T2' };
/** The exercises of each skill, the book's own choice first. */
const OF: Record<Skill, readonly BookExercise[]> = { read: ['sentence', 'lookalike'], write: ['write'], listen: ['tone'] };
/** The skills take turns, so that a round stays mixed. */
const TURNS: readonly Skill[] = ['read', 'write', 'listen'];

/**
 * The events the chooser asks for, made from the sums the game keeps: the game cannot read its old events back
 * (docs/upgrades/work/x01/README.md). The sums hold the newest tries done alone and the last days, not which test it was.
 */
export function evidenceFrom(sums: Summaries, wordId: string, skill: Skill, day: number): LearningEvent[] {
  const s = sums[keyOf(wordId, skill)];
  if (!s) return [];
  // A guest's tries carry no day of their own: they are dated with the newest day the sums know.
  const newest = Math.max(s.lastIndependent ?? -1, s.lastAssisted ?? -1), dated = newest < 0 ? day : newest;
  const event = (i: number, type: string, on: number, more: object): LearningEvent =>
    ({ eventId: `${wordId}-${skill}-${i}`, question: `${wordId}-${skill}-${i}`, type, word: wordId, skill, kind: null, day: on, at: i, ...more }) as unknown as LearningEvent;
  const out = s.recent.map((o, i) => event(i, 'first', o.d > 0 ? o.d : dated, { ok: o.ok === 1 }));
  // Help since the last time it was done alone holds a harder exercise back.
  if (s.lastAssisted !== null && (s.lastIndependent === null || s.lastAssisted >= s.lastIndependent)) out.push(event(out.length, 'hint', s.lastAssisted, {}));
  return out;
}

export interface Turn {
  wordId: string;
  /** The word's place in the round: it decides which skill has the turn, also when the word comes back. */
  index: number;
  /** The exercises the book can really ask about this word. */
  can: readonly BookExercise[];
  sums: Summaries;
  sound: boolean;
  /** The exercise of the question before. */
  previous: BookExercise | null;
  seed: number;
  day: number;
}

export interface Picked { exercise: BookExercise; choice: Choice }

/** The exercise for this question, or null when the book has none that this device can do. */
export function pickExercise(t: Turn): Picked | null {
  // With no sound a tone is read, not heard: the other exercises read better.
  const can = t.can.filter(e => t.sound || e !== 'tone');
  for (let k = 0; k < TURNS.length; k++) {
    const skill = TURNS[(t.index + k) % TURNS.length], open = OF[skill].filter(e => can.includes(e));
    if (!open.length) continue;
    const choice = chooseExercise({
      wordId: t.wordId, skill, evidence: evidenceFrom(t.sums, t.wordId, skill, t.day), eligibleKinds: open.map(e => KIND[e]),
      previousKind: t.previous && KIND[t.previous], capabilities: { sound: t.sound, writing: true }, hostKind: KIND[open[0]], seed: t.seed, day: t.day,
    });
    return { exercise: open.find(e => KIND[e] === choice.kind) ?? open[0], choice };
  }
  return null;
}
