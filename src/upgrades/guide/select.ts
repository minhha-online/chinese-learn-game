// Which explanation may be shown now (U12). Pure and local: it scores nothing, asks no question and calls no service.
import { CONCEPTS, GENERIC, type Both, type Concept, type Example } from './content';

export type Activity = 'explore' | 'graded' | 'drawing' | 'timed';
export interface Ask {
  concept: string;
  lang: keyof Both;
  /** 1: short. 2: expanded. */
  level: 1 | 2;
  /** Whether the question has been resolved. */
  phase: 'before' | 'after';
  want: 'nudge' | 'contrast';
  activity: Activity;
  /** The game has already recorded that help was given for this question. */
  assisted: boolean;
  /** IDs of the words the learner has met. */
  words: ReadonlySet<string>;
  /** Example IDs the caller allows. Left out: all. */
  permitted?: readonly string[];
  muted: boolean;
  /** Whether there is a recording of this text. */
  hasClip: (zh: string) => boolean;
}
export type Act = 'expand' | 'replay' | 'try_again' | 'dismiss';
export interface Answer {
  kind: 'nudge' | 'contrast' | 'ask_help' | 'generic';
  key: string;
  text: string;
  example?: { zh: string; text: string };
  actions: Act[];
}

const ASK_HELP: Both = { vi: 'Lời giải thích sẽ cho thấy đáp án, và câu này được tính là có trợ giúp.', en: 'The explanation shows the answer, and this question then counts as helped.' };

const usable = (c: Concept, a: Ask): Example | undefined => c.examples.find(e => (!a.permitted || a.permitted.includes(e.id)) && e.words.every(w => a.words.has(w)));

/** What to show, or null: say nothing and let the player get on. */
export function explain(a: Ask, concepts: readonly Concept[] = CONCEPTS): Answer | null {
  if (a.activity === 'drawing' || a.activity === 'timed') return null;
  const again: Act[] = a.phase === 'before' ? ['try_again'] : [];
  const c = concepts.find(x => x.key === a.concept);
  if (!c) return { kind: 'generic', key: 'generic', text: GENERIC[a.lang], actions: [...again, 'dismiss'] };
  if (a.want === 'nudge') return a.phase === 'after' ? null : { kind: 'nudge', key: `${c.key}.nudge`, text: c.nudge[a.lang], actions: ['try_again', 'dismiss'] };
  // The contrast shows the answer: before the question is over, only once the game has marked it as helped.
  if (a.phase === 'before' && a.activity === 'graded' && !a.assisted) return { kind: 'ask_help', key: `${c.key}.ask`, text: ASK_HELP[a.lang], actions: ['dismiss'] };
  const ex = usable(c, a);
  return {
    kind: 'contrast', key: `${c.key}.contrast.${a.level}`, text: (a.level === 2 ? c.long : c.short)[a.lang],
    ...ex ? { example: { zh: ex.zh, text: ex.text[a.lang] } } : {},
    actions: [...a.level === 1 ? ['expand' as const] : [], ...ex && !a.muted && a.hasClip(ex.zh) ? ['replay' as const] : [], ...again, 'dismiss'],
  };
}
