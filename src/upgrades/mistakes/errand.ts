// The optional errand about one pair of words: which screen it is on, and what each answer shows (docs/upgrades/learning.md, U01).
// Pure: the page is view.ts. It keeps nothing; what happened goes out through `emit`, in the form confusions.ts reads.
import { makeRng, shuffle } from '../../game/math';
import { wordsOf, type Brief, type Scene } from './briefs';
import type { Evidence } from './confusions';

/** practice: both words, one after the other. transfer: one prompt in a new situation, meant for a later day. */
export type Part = 'practice' | 'transfer';
export interface ErrandOptions {
  brief: Brief;
  part: Part;
  /** The word that is missed: the practice begins with it, and the later prompt asks for it. */
  expected: string;
  /** Word IDs the learner has met. */
  met: ReadonlySet<string>;
  /** Word IDs that can be shown at all. */
  known: ReadonlySet<string>;
  seed: number;
  day: number;
  now: () => number;
  newId: () => string;
  emit: (e: Evidence) => void;
}
/** teach: words to meet first. ask: a prompt. wrong, right: what the answer led to. done, skipped: over. */
export type Step =
  | { at: 'teach'; words: string[] }
  | { at: 'ask'; scene: Scene; options: string[]; hinted: boolean; again: boolean }
  | { at: 'wrong' | 'right'; scene: Scene; chosen: string }
  | { at: 'done' | 'skipped' };

export interface Errand {
  readonly step: Step;
  /** Which prompt it is, from 1, and of how many. */
  readonly count: { at: number; of: number };
  /** Each one does nothing where it does not fit, so a second tap is harmless. */
  choose(id: string): void;
  hint(): void;
  /** Goes on from the words, from a right answer, or back to the prompt after a wrong one. */
  next(): void;
  skip(): void;
}

/** Starts an errand, or says why it cannot be offered. Then nothing was recorded, and the story just goes on. */
export function startErrand(o: ErrandOptions): Errand | { unavailable: 'content' | 'pair_not_met' } {
  const mine = (s: Scene): boolean => s.expected === o.expected;
  const scenes = o.part === 'practice' ? [...o.brief.first].sort((a, b) => Number(mine(b)) - Number(mine(a))) : o.brief.second.filter(mine).slice(0, 1);
  const words = wordsOf(o.brief, scenes);
  if (!scenes.length || words.some(w => !o.known.has(w))) return { unavailable: 'content' };
  const unmet = words.filter(w => !o.met.has(w)), pairUnmet = o.brief.pair.some(w => unmet.includes(w));
  // Teaching the pair right before the later prompt would give its answer away.
  if (o.part === 'transfer' && pairUnmet) return { unavailable: 'pair_not_met' };

  const rng = makeRng(o.seed);
  // The two words have been explained in this errand: right answers from here on are practice, not proof.
  let told = pairUnmet, i = 0, question = '', hinted = false, missed = false, options: string[] = [], step: Step;
  const send = (type: string, more: Partial<Evidence> = {}): void => o.emit({
    eventId: o.newId(), question, type, word: scenes[i].expected, skill: 'read', day: o.day, at: o.now(), context: scenes[i].id, offered: [...options], ...more,
  });
  const ask = (again: boolean): Step => ({ at: 'ask', scene: scenes[i], options: [...options], hinted, again });
  const open = (): Step => { question = o.newId(); hinted = missed = false; options = shuffle(o.brief.pair, rng); return ask(false); };
  step = unmet.length ? { at: 'teach', words: unmet } : open();

  return {
    get step() { return step; },
    get count() { return { at: Math.min(i + 1, scenes.length), of: scenes.length }; },
    hint() {
      if (step.at !== 'ask' || hinted) return;
      hinted = true;
      if (!missed) send('hint');
      step = ask(missed);
    },
    choose(id) {
      if (step.at !== 'ask' || !options.includes(id)) return;
      const scene = scenes[i], ok = id === scene.expected;
      // Only the first answer is graded. A retry is told apart, and never improves it.
      if (!missed) send('first', { ok, selected: id, ...hinted || told ? { assisted: true } : {} });
      else if (ok) send('resolved', { ok, selected: id });
      if (!ok) missed = true;
      told = true;
      step = { at: ok ? 'right' : 'wrong', scene, chosen: id };
    },
    next() {
      if (step.at === 'teach') step = open();
      else if (step.at === 'wrong') step = ask(true);
      else if (step.at === 'right') step = ++i < scenes.length ? open() : { at: 'done' };
    },
    skip() { if (step.at !== 'done') step = { at: 'skipped' }; },
  };
}
