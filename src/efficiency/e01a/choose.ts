// E01A (docs/learning-efficiency.md, E01): which exercise to give one word inside an optional practice item that is
// already scheduled. Pure: it reads no save, account, device or clock, and changes no due date, mastery or route.
// Nothing in the game imports it yet (I01 does that).
import config from '../../../data/config.json';
import { KINDS, pickKind, type KindId, type Skill } from '../../game/kinds';
import { makeRng } from '../../game/math';
import type { SkillRules, Support } from '../../game/skill';
import { isAttempt, type Attempt } from '../../learning/events';
import { reduce, supportOf } from '../../learning/mastery';
import type { LearningEvent } from '../../storage/types';
import settings from './settings.json';

/** What this device and player can do right now. sound: a listening question can be heard. writing: one can draw strokes. */
export interface Capabilities { sound: boolean; writing: boolean }

export interface Rules {
  skills: SkillRules;
  /** This many misses in a row bring an easier kind. */
  easierAfter: number;
  /** Older tries say nothing about today. */
  maxAgeDays: number;
}

/** The shipped numbers, and the one this job proposes. */
export const RULES: Rules = {
  skills: { window: config.skill_window.value, few: config.skill_few.value, sure: config.skill_sure.value, weak: config.skill_weak.value, strong: config.skill_strong.value },
  easierAfter: config.easier_after.value,
  maxAgeDays: settings.max_age_days,
};

export interface Input {
  /** The word's id, which keeps two readings of one character apart. */
  wordId: string;
  /** What the scheduled item practises. */
  skill: Skill;
  /** The learner's events, as src/learning/recorder.ts makes them. Other words and skills are ignored. */
  evidence: readonly LearningEvent[];
  /** What the host can really ask about this word (for the game: kindsFor in src/play/ask.ts). */
  eligibleKinds: readonly KindId[];
  previousKind: KindId | null;
  capabilities: Capabilities;
  /** What the host would ask without this chooser. */
  hostKind: KindId | null;
  /** The same input with the same seed gives the same answer. */
  seed: number;
  /** The learner's local day (days since 1970). */
  day: number;
  /** How often the host has used each kind in this run: the least used come first. */
  used?: Partial<Record<KindId, number>>;
  /** false: the feature is off and the host's choice comes back untouched. */
  enabled?: boolean;
  rules?: Rules;
}

/** The first four keep the host's choice. The rest say why a kind was chosen. */
export type Reason = 'off' | 'no-fit' | 'little-history' | 'only-previous' | 'after-misses' | 'more-help' | 'recall' | 'stretch' | 'mixed';

export interface Choice {
  /** null: nothing this device can do. The host keeps its own fallback (a skip, or the line written out). */
  kind: KindId | null;
  support: Support;
  reason: Reason;
  /** true: the host's own choice, unchanged or held back because the device cannot do it. */
  usedDefault: boolean;
}

const ALL = Object.keys(KINDS) as KindId[];
const can = (kind: KindId, c: Capabilities): boolean => (c.sound || KINDS[kind].skill !== 'listen') && (c.writing || KINDS[kind].skill !== 'write');

/** The graded tries and hints about this word and skill, oldest first, each one counted once. */
function triesOf(input: Input, maxAgeDays: number): Attempt[] {
  const events = new Set<string>(), questions = new Set<string>();
  return input.evidence.filter(isAttempt)
    .filter(e => e.word === input.wordId && e.skill === input.skill && (e.type === 'first' || e.type === 'hint'))
    // A clock that ran ahead counts as today, as the learning sums do.
    .map(e => e.day > input.day + 1 ? { ...e, day: input.day } : e)
    .filter(e => e.day >= input.day - maxAgeDays)
    .sort((a, b) => a.day - b.day || a.at - b.at || (a.eventId < b.eventId ? -1 : 1))
    .filter(e => {
      const question = `${e.type} ${e.question ?? e.eventId}`;
      if (events.has(e.eventId) || questions.has(question)) return false;
      events.add(e.eventId); questions.add(question);
      return true;
    });
}

/** The misses since the last time it was done alone, and the kind of the newest of them. Help neither adds nor clears. */
function misses(tries: readonly Attempt[]): { count: number; kind: KindId | null } {
  let count = 0, kind: KindId | null = null;
  for (let i = tries.length - 1; i >= 0; i--) {
    const e = tries[i];
    if (e.type !== 'first') continue;
    if (e.ok === false) { count++; kind ??= e.kind; } else if (!e.assisted) break;
  }
  return { count, kind };
}

const extreme = (list: readonly KindId[], best: (...n: number[]) => number): KindId[] => {
  const level = best(...list.map(k => KINDS[k].hard));
  return list.filter(k => KINDS[k].hard === level);
};

/** The exercise for one word, or the host's own choice when there is nothing solid to go by. */
export function chooseExercise(input: Input): Choice {
  if (input.enabled === false) return { kind: input.hostKind, support: 'unknown', reason: 'off', usedDefault: true };
  const rules = input.rules ?? RULES;
  const host = input.hostKind && can(input.hostKind, input.capabilities) ? input.hostKind : null;
  const keep = (reason: Reason, support: Support): Choice => ({ kind: host, support, reason, usedDefault: true });

  const tries = triesOf(input, rules.maxAgeDays);
  const support = supportOf(reduce(tries, {}, input.day), input.wordId, input.skill, rules.skills);

  // Skill and capability first. The order is the game's own, so the host's order cannot change the draw.
  const pool = ALL.filter(k => input.eligibleKinds.includes(k) && KINDS[k].skill === input.skill && can(k, input.capabilities));
  if (!pool.length) return keep('no-fit', support);
  if (support === 'unknown') return keep('little-history', support);
  let list = pool.filter(k => k !== input.previousKind);
  if (!list.length) return keep('only-previous', support);

  const missed = misses(tries), struggling = missed.count >= rules.easierAfter, last = tries.at(-1);
  // Harder only when the newest try was right and alone: help or a miss since then holds it back.
  const ready = support === 'less' && !struggling && last?.type === 'first' && last.ok === true && !last.assisted;
  let reason: Reason = 'mixed';
  if (struggling) {
    reason = 'after-misses';
    // pickKind keeps the kinds easier than the one missed; where there is none, take the easiest rather than a harder one.
    if (!missed.kind || !list.some(k => KINDS[k].hard < KINDS[missed.kind!].hard)) list = extreme(list, Math.min);
  } else if (support === 'more') reason = 'more-help';
  if (support === 'more') {
    const easier = struggling && missed.kind ? list.filter(k => KINDS[k].hard < KINDS[missed.kind!].hard) : [];
    list = extreme(easier.length ? easier : list, Math.min);
  } else if (ready) {
    const memory = list.filter(k => KINDS[k].memory);
    reason = memory.length ? 'recall' : 'stretch';
    list = extreme(memory.length ? memory : list, Math.max);
  }

  const kind = pickKind(list, { prev: input.previousKind, misses: missed.count, missedIn: missed.kind, easierAfter: rules.easierAfter, used: input.used, rng: makeRng(input.seed) });
  return { kind: kind!, support, reason, usedDefault: false };
}
