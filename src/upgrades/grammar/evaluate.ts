// Was a sentence built from tiles the one meant, and what does a miss say (docs/upgrades/learning.md, U03)? Pure.
// A sentence is read by its slots into a meaning (who or what fills each role, and whether it is denied), and the meaning is
// compared with the one asked for. So word order and vocabulary are told apart.

export interface Both { vi: string; en: string }
/** A tile: one or more words of the lists shown as one piece, and what it can stand for. */
export interface Tile { text: string; pinyin: string; meaning: Both; words: readonly string[]; class: 'who' | 'thing' | 'place' | 'word' }
export type Slot = { lit: string } | { role: string; of: readonly Tile['class'][] };
export interface Template {
  slots: readonly Slot[];
  negated: boolean;
  /** false: a natural way to say the same that does not use the construction under test, so it proves nothing about it. */
  tested: boolean;
}
export interface Pattern {
  /** A test-only label such as fixture.location, never a published ID. */
  id: string;
  templates: readonly Template[];
  /** Words a learner may take for the construction's own, such as 再 for 在. */
  contrasts: readonly string[];
}
export type Stage = 'intro' | 'guided' | 'independent' | 'transfer';
export interface Intent { roles: Readonly<Record<string, string>>; negated: boolean }

export type Verdict = 'accepted' | 'guided' | 'ambiguous' | 'missing_prerequisite' | 'incorrect';
/** Names the explanation, and says what kind of slip it was. */
export type Key = 'right' | 'paraphrase' | 'two_readings' | 'missing_words' | 'swapped' | 'polarity' | 'vocabulary' | 'contrast' | 'order' | 'extra' | 'incomplete';
export interface Result {
  verdict: Verdict;
  key: Key;
  /** What it says about the construction: null when it does not isolate that. */
  grammar: 'right' | 'wrong' | null;
  /** Right, alone, with the tested construction, in a prompt that tests. */
  proves: boolean;
  /** Word IDs not yet met. */
  missing?: string[];
}
export interface Asked {
  pattern: Pattern;
  intent: Intent;
  stage: Stage;
  tiles: Readonly<Record<string, Tile>>;
  /** Every word the prompt needs. */
  needs: readonly string[];
  /** Word IDs the learner has met. */
  met: ReadonlySet<string>;
  helped: boolean;
}

const count = (list: readonly string[]): Map<string, number> => list.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<string, number>());
const sameBag = (a: readonly string[], b: readonly string[]): boolean => { const x = count(a), y = count(b); return x.size === y.size && [...x].every(([k, n]) => y.get(k) === n); };

/** The roles a sentence fills under a template, or null when it does not fit. anyClass: ignore what a slot allows. */
function read(said: readonly string[], t: Template, tiles: Asked['tiles'], anyClass = false): Record<string, string> | null {
  if (said.length !== t.slots.length) return null;
  const roles: Record<string, string> = {};
  for (const [i, slot] of t.slots.entries()) {
    if ('lit' in slot) { if (said[i] !== slot.lit) return null; continue; }
    const tile = tiles[said[i]];
    if (!tile || tile.class === 'word' || (!anyClass && !slot.of.includes(tile.class))) return null;
    roles[slot.role] = said[i];
  }
  return roles;
}

/** The sentence a template says for an intent, or null when it has no word for one of its slots. */
const sentence = (t: Template, intent: Intent): string[] | null => {
  const out = t.slots.map(s => 'lit' in s ? s.lit : intent.roles[s.role]);
  return out.every(Boolean) ? out : null;
};

/** Judges one sentence; null for an empty one. Changes nothing it is given. */
export function evaluate(said: readonly string[], q: Asked): Result | null {
  if (!said.length) return null;
  const missing = [...new Set([...q.needs, ...said.flatMap(s => q.tiles[s]?.words ?? [])])].filter(id => !q.met.has(id));
  // Words that were never taught say nothing about grammar.
  if (missing.length) return { verdict: 'missing_prerequisite', key: 'missing_words', grammar: null, proves: false, missing };

  const testing = q.stage === 'independent' || q.stage === 'transfer';
  const wrong = (key: Key, relation: boolean): Result => ({ verdict: 'incorrect', key, grammar: relation && testing && !q.helped ? 'wrong' : null, proves: false });
  const { intent } = q, roles = Object.keys(intent.roles);
  const parses = q.pattern.templates.flatMap(t => { const r = read(said, t, q.tiles); return r ? [{ t, r }] : []; });
  const means = (p: { t: Template; r: Record<string, string> }): boolean => p.t.negated === intent.negated && roles.every(k => p.r[k] === intent.roles[k]);
  const good = parses.filter(means);
  if (good.length) {
    if (parses.some(p => !means(p))) return { verdict: 'ambiguous', key: 'two_readings', grammar: null, proves: false };
    const tested = good.some(p => p.t.tested), alone = testing && !q.helped;
    return { verdict: alone || !testing && q.stage !== 'guided' && !q.helped ? 'accepted' : 'guided', key: tested ? 'right' : 'paraphrase', grammar: tested && alone ? 'right' : null, proves: tested && alone };
  }
  const p = parses[0];
  if (p) {
    const same = roles.every(k => p.r[k] === intent.roles[k]);
    if (same) return wrong('polarity', true);
    return sameBag(Object.values(p.r), Object.values(intent.roles)) ? wrong('swapped', true) : wrong('vocabulary', false);
  }
  const wanted = q.pattern.templates.flatMap(t => { const s = t.negated === intent.negated ? sentence(t, intent) : null; return s ? [{ t, s }] : []; });
  // Another word in the place of the construction's own, with everything else right.
  if (wanted.some(({ s, t }) => t.tested && s.length === said.length && said.every((w, i) => w === s[i] || 'lit' in t.slots[i] && q.pattern.contrasts.includes(w)))) return wrong('contrast', true);
  if ([...count(said)].some(([w, n]) => n > Math.max(0, ...wanted.map(x => count(x.s).get(w) ?? 0)) && wanted.some(x => x.s.includes(w)))) return wrong('extra', false);
  if (q.pattern.templates.some(t => { const r = read(said, t, q.tiles, true); return r && sameBag(Object.values(r), Object.values(intent.roles)); })) return wrong('swapped', true);
  return wanted.some(x => sameBag(x.s, said)) ? wrong('order', true) : wrong('incomplete', false);
}

/** One first answer to a prompt, kept by pattern and action. */
export interface GrammarEvent { pattern: string; action: string; prompt: string; day: number; result: Result }
export interface Summary { tries: number; right: number; wrong: number; lastDay: number; slips: Partial<Record<Key, number>> }

/** What the events say about each construction and action. Only results that isolate the grammar count, once for each prompt. */
export function summarize(events: readonly GrammarEvent[]): Record<string, Summary> {
  const first = new Map<string, GrammarEvent>();
  for (const e of [...events].sort((a, b) => a.day - b.day || (a.prompt < b.prompt ? -1 : 1))) {
    const key = JSON.stringify([e.pattern, e.prompt, e.day]);
    if (e.result.grammar && !first.has(key)) first.set(key, e);
  }
  const all: Record<string, Summary> = {};
  for (const e of first.values()) {
    const s = all[`${e.pattern} ${e.action}`] ??= { tries: 0, right: 0, wrong: 0, lastDay: e.day, slips: {} };
    s.tries++;
    s.lastDay = Math.max(s.lastDay, e.day);
    if (e.result.grammar === 'right') s.right++;
    else { s.wrong++; s.slips[e.result.key] = (s.slips[e.result.key] ?? 0) + 1; }
  }
  return all;
}
