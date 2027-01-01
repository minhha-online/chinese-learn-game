// E10B (docs/learning-efficiency.md, E10): paired normal and fast traces, added up on a pretend clock. It calls no pace code.

export interface Step {
  id: string;
  type: string;
  /** Pretend milliseconds this step takes. */
  ms: number;
  alreadySeen: boolean;
  required: boolean;
  audioActive?: boolean;
  /** The window in which an answer counts, for a timed step. */
  windowMs?: number;
  /** A question's id and whether the first answer was right. */
  question?: string;
  first?: boolean;
  /** A second tap on the same thing, and the page being loaded again: neither may change the result. */
  doubleTap?: boolean;
  reload?: boolean;
}
export interface Trace { steps: Step[]; rewards: string[]; position: string }
export interface Pair { caseId: string; normal: Trace; fast: Trace }

/** The kinds of step that speed mode may change; everything else is study, play or saving. */
export const SKIPPABLE = ['direction', 'transition', 'return'];

export interface Time { study: number; avoidable: number }
/** Study is everything that is not a repeated, optional direction, fade or walk. */
export function time(t: Trace): Time {
  const out: Time = { study: 0, avoidable: 0 };
  for (const s of t.steps) out[SKIPPABLE.includes(s.type) && s.alreadySeen && !s.required && !s.audioActive ? 'avoidable' : 'study'] += s.ms;
  return out;
}
export const saved = (p: Pair): number => time(p.normal).avoidable - time(p.fast).avoidable;

const questions = (t: Trace): string => JSON.stringify(t.steps.filter(s => s.question).map(s => [s.question, s.first]));

export function check(pairs: readonly Pair[]): string[] {
  const out: string[] = [];
  for (const p of pairs) {
    const say = (text: string): void => { out.push(`${p.caseId}: ${text}`); };
    if (questions(p.normal) !== questions(p.fast)) say('other questions or first answers');
    if (p.normal.rewards.join() !== p.fast.rewards.join()) say('other rewards');
    if (p.normal.position !== p.fast.position) say('ends somewhere else');
    const fast = new Map(p.fast.steps.map(s => [s.id, s]));
    if (p.fast.steps.some(s => !p.normal.steps.some(n => n.id === s.id))) say('a step that normal mode does not have');
    for (const n of p.normal.steps) {
      const f = fast.get(n.id), free = SKIPPABLE.includes(n.type) && n.alreadySeen && !n.required && !n.audioActive;
      if (!f) { if (!free || n.type === 'return') say(`${n.id} is gone`); continue; }
      if (f.ms > n.ms) say(`${n.id} takes longer`);
      if (!free && f.ms !== n.ms) say(`${n.id} may not change`);
      if (f.windowMs !== n.windowMs) say(`${n.id}: another input window`);
    }
    // The order of what remains is the same.
    const order = p.normal.steps.map(s => s.id).filter(id => fast.has(id));
    if (order.join() !== p.fast.steps.map(s => s.id).join()) say('another order');
  }
  if (!pairs.some(p => saved(p) > 0)) out.push('no pair saves any waiting');
  return out;
}
