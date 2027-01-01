// E01B (docs/learning-efficiency.md, E01): checks the history cases against the shipped rules. It asks no chooser: it reads
// each case's events itself, so that it can disagree with one. Pure, and nothing in the game imports it.
import config from '../../../data/config.json';
import { KINDS, type KindId, type Skill } from '../../game/kinds';
import { supportFor, type Support } from '../../game/skill';

export interface Event { eventId: string; question: string; type: string; word: string; skill: Skill; kind: KindId; ok?: boolean; assisted?: boolean; day: number; at: number }
export interface Case {
  caseId: string;
  note: string;
  seed: number;
  locale: 'vi' | 'en';
  input: {
    wordId: string; skill: Skill; evidence: Event[]; eligibleKinds: KindId[]; previousKind: KindId | null;
    capabilities: { sound: boolean; writing: boolean }; hostKind: KindId | null; day: number; enabled?: boolean;
  };
  actions: string[];
  /** eligible: every kind a choice may be. useDefault: the host's own choice stays. */
  expected: { support: Support; eligible: KindId[]; useDefault: boolean };
}

/** Proposed pilot number: a try older than this says nothing (the span of days the learning sums keep, mastery.ts). */
export const MAX_AGE_DAYS = 30;
const RULES = { window: config.skill_window.value, few: config.skill_few.value, sure: config.skill_sure.value, weak: config.skill_weak.value, strong: config.skill_strong.value };

/** The graded tries on this word and skill that still count, oldest first, each question once. */
export function counted(input: Case['input']): Event[] {
  const seen = new Set<string>();
  return [...input.evidence].sort((a, b) => a.day - b.day || a.at - b.at)
    .filter(e => e.type === 'first' && e.word === input.wordId && e.skill === input.skill && input.day - e.day <= MAX_AGE_DAYS)
    .filter(e => { if (seen.has(e.question)) return false; seen.add(e.question); return true; });
}

/** What the shipped thresholds say about those tries: only the ones done alone, the newest of them. */
export const supportOfCase = (input: Case['input']): Support =>
  supportFor(counted(input).filter(e => !e.assisted).map(e => e.ok ? '1' : '0').slice(-RULES.window).join(''), RULES);

/** The kinds that the shipped rules allow here: the skill, the device, never the kind just played, easier after misses. */
export function allowed(input: Case['input']): KindId[] {
  const list = input.eligibleKinds.filter(k => KINDS[k].skill === input.skill && k !== input.previousKind
    && (input.capabilities.sound || KINDS[k].skill !== 'listen') && (input.capabilities.writing || KINDS[k].skill !== 'write'));
  const tries = counted(input), misses: Event[] = [];
  for (let i = tries.length - 1; i >= 0; i--) {
    if (!tries[i].ok) misses.push(tries[i]); else if (!tries[i].assisted) break;
  }
  if (misses.length < config.easier_after.value) return list;
  const easier = list.filter(k => KINDS[k].hard < KINDS[misses[0].kind].hard);
  return easier.length ? easier : list;
}

/** Everything wrong with these cases, as one line each. known: the word ids of the loaded lists. */
export function check(cases: readonly Case[], known: ReadonlySet<string>): string[] {
  const out: string[] = [], ids = new Set<string>();
  if (cases.length < 8) out.push('fewer than 8 cases');
  for (const c of cases) {
    const say = (text: string): void => { out.push(`${c.caseId}: ${text}`); };
    const { input, expected } = c;
    if (ids.has(c.caseId)) say('caseId is used twice');
    ids.add(c.caseId);
    if (!c.note) say('has no note');
    if (c.locale !== 'vi' && c.locale !== 'en') say(`locale ${c.locale}`);
    for (const word of [input.wordId, ...input.evidence.map(e => e.word)]) if (!known.has(word)) say(`no word ${word}`);
    const kinds = [...input.eligibleKinds, ...expected.eligible, ...input.evidence.map(e => e.kind), input.previousKind, input.hostKind].filter(k => k !== null);
    for (const k of kinds) if (!Object.hasOwn(KINDS, k)) { say(`no kind ${k}`); }
    // One event id names one event, however often it arrives.
    const events = new Map<string, string>();
    for (const e of input.evidence) {
      const as = JSON.stringify(e);
      if (events.has(e.eventId) && events.get(e.eventId) !== as) say(`event ${e.eventId} is two different events`);
      events.set(e.eventId, as);
      if (KINDS[e.kind] && KINDS[e.kind].skill !== e.skill) say(`event ${e.eventId}: ${e.kind} does not train ${e.skill}`);
      if (e.day > input.day) say(`event ${e.eventId} is after today`);
    }
    if (kinds.some(k => !Object.hasOwn(KINDS, k))) continue;
    // Off: nothing about the history is judged.
    if (input.enabled === false) {
      if (!expected.useDefault || expected.eligible.length) say('a switched-off feature must keep the default');
      continue;
    }
    const support = supportOfCase(input);
    if (expected.support !== support) say(`support ${expected.support}, the shipped rules say ${support}`);
    const may = allowed(input), keeps = support === 'unknown' || !may.length;
    if (expected.useDefault !== keeps) say(`useDefault ${expected.useDefault}, should be ${keeps}`);
    const want = keeps ? [] : may;
    if ([...expected.eligible].sort().join() !== [...want].sort().join()) say(`eligible [${expected.eligible}], the rules allow [${want}]`);
  }
  return out;
}
