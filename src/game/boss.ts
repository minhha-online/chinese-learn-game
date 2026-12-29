// The Word-Eater's fight (Stage 8), the rules only: which words it goes for, which test can ask each of them, and what stands
// beside the right answer. src/play/summon.ts puts a question into the world, src/stages/boss.ts tells the story.
import table from '../../data/stages/boss_words.json';
import { KINDS, type KindId } from './kinds';
import { makeRng, shuffle, type Rng } from './math';
import type { WordRecord } from './progress';
import type { Both } from './types';

export type Stage = keyof typeof table.stages;
/** The words each stage teaches. */
export const TAUGHT = table.stages as Record<Stage, string[]>;
/** The seven stages, in the order of their doors. */
export const STAGES = Object.keys(TAUGHT) as Stage[];
/** Every word Land 1 teaches before the boss. */
export const ALL: readonly string[] = STAGES.flatMap(s => TAUGHT[s]);
const STAGE_OF = new Map(STAGES.flatMap(s => TAUGHT[s].map(w => [w, s] as const)));
const CLASSES = Object.entries(table.classes as Record<string, string[]>), GLUE = new Set(table.glue), SMALL = new Set(table.in_sentences);
const NEAR = new Set(table.near.flatMap(([a, b]) => [`${a} ${b}`, `${b} ${a}`]));

/** A sentence of a stage, cut into its words. */
export interface Sentence { zh: string; words: readonly string[]; mean: Both }
/** What the rules must know of a word; the game reads it from its word list, a check from its own. */
export interface Facts {
  pinyin: (w: string) => string; mean: (w: string) => Both;
  /** One character that can stand or run in the world. */
  single: (w: string) => boolean;
  /** It can be written whole from memory, or at least the part with the meaning. */
  whole: (w: string) => boolean; part: (w: string) => boolean;
  /** One syllable with a tone of its own. */
  flies: (w: string) => boolean;
  /** The two parts it is forged from. */
  parts: (w: string) => readonly [string, string] | null;
  /** There is a thing in the world with this name. */
  thing: (w: string) => boolean;
  heard: (w: string) => boolean;
  sentences: readonly Sentence[];
}

// ---- Which words may stand side by side -------------------------------------------------------------------------------
const plain = (s: string): string[] => s.toLowerCase().replace(/\(.*?\)/g, '').split(/[;,]/).map(p => p.replace(/^to /, '').trim()).filter(Boolean);
const letters = (py: string): string => py.normalize('NFD').replace(/[\u0300-\u036f\s]/g, '').toLowerCase();
/** Could one of the two pass for the other? Then they never stand side by side: the same sound, a meaning in common in either
 *  language, or a pair on the list in data/stages/boss_words.json. */
export const near = (a: string, b: string, f: Facts): boolean => a === b || f.pinyin(a) === f.pinyin(b) || sameSense(a, b, f);
function sameSense(a: string, b: string, f: Facts): boolean {
  if (NEAR.has(`${a} ${b}`)) return true;
  const x = f.mean(a), y = f.mean(b), share = (k: 'vi' | 'en'): boolean => plain(x[k]).some(p => plain(y[k]).includes(p));
  return share('vi') || share('en');
}
/** Of the same kind of thing, or alike to look at or to hear: a wrong choice that has to be read or heard to be told apart. */
export const akin = (a: string, b: string, f: Facts): boolean => CLASSES.some(([, l]) => l.includes(a) && l.includes(b)) || [...a].some(c => b.includes(c)) || letters(f.pinyin(a)) === letters(f.pinyin(b));
/** The class a word belongs to, for what the Word-Eater does with it. */
export const classOf = (w: string): string => CLASSES.find(([, l]) => l.includes(w))?.[0] ?? 'small';

/** Up to n wrong choices for a word, none near it or near each other. The small words of grammar are few, and stand in for one another. When a draw comes out short, it draws again. */
export function rivals(w: string, known: Iterable<string>, n: number, f: Facts, rng: Rng, keep: (x: string) => boolean = () => true): string[] {
  const can = [...known].filter(x => SMALL.has(x) === SMALL.has(w) && keep(x) && (SMALL.has(w) || akin(w, x, f)) && !near(w, x, f));
  let best: string[] = [];
  for (let i = 0; i < 20 && best.length < n; i++) {
    const out: string[] = []; for (const x of shuffle(can, rng)) if (out.length < n && !out.some(y => near(x, y, f))) out.push(x);
    if (out.length > best.length) best = out;
  }
  return best;
}
const enough = (w: string, known: Iterable<string>, n: number, f: Facts, keep?: (x: string) => boolean): boolean => rivals(w, known, n, f, makeRng(1), keep).length >= n;

// ---- Sentences ----------------------------------------------------------------------------------------------------------
/** The sentences that use a word and nothing the player has not met. */
export const sentencesFor = (w: string, known: ReadonlySet<string>, f: Facts): Sentence[] => f.sentences.filter(s => s.words.includes(w) && s.words.every(x => known.has(x) || GLUE.has(x)));
/** Two sentences that differ in one word only. at: where. */
export interface Twin { a: Sentence; b: Sentence; at: number }
/** The twins of a word: the same sentence with another word in its place, so that it says something else. 了 has no meaning of its own
 *  to put another in the place of. */
export function twinsOf(w: string, known: ReadonlySet<string>, f: Facts): Twin[] {
  const out: Twin[] = [];
  for (const a of sentencesFor(w, known, f)) if (a.words.length <= 4) for (const b of f.sentences) {
    if (b === a || b.words.length !== a.words.length) continue;
    const odd = a.words.flatMap((x, i) => x === b.words[i] ? [] : [i]);
    if (odd.length !== 1 || a.words[odd[0]] !== w) continue;
    const x = b.words[odd[0]];
    if (known.has(x) && w !== '了' && x !== '了' && !near(w, x, f) && a.mean.vi !== b.mean.vi && a.mean.en !== b.mean.en) out.push({ a, b, at: odd[0] });
  }
  return out;
}
/** Sentences with one hole that only this word can fill: no word of the same length means the same, and the sentence does not show its characters elsewhere. */
function holed(w: string, known: ReadonlySet<string>, f: Facts): Sentence[] {
  if ([...known].some(x => x !== w && x.length === w.length && (!SMALL.has(w) || SMALL.has(x)) && sameSense(w, x, f))) return []; // 人 can not stand where 个 stands, though both are “người”
  return sentencesFor(w, known, f).filter(s => [...s.zh].filter(c => w.includes(c)).length === w.length);
}

/** An order to build: the words that are missing from a sentence, and the boards for each. */
export interface Hole { at: number; boards: string[] }
function holesOf(w: string, s: Sentence, known: ReadonlySet<string>, f: Facts, rng: Rng): Hole[] {
  const at = s.words.indexOf(w), can = s.words.flatMap((x, i) => i !== at && known.has(x) && !SMALL.has(x) && enough(x, known, 2, f) ? [i] : []), more = shuffle(can, rng).slice(0, 2);
  return [at, ...more].sort((a, b) => a - b).map(i => ({ at: i, boards: shuffle([s.words[i], ...rivals(s.words[i], known, 2, f, rng)], rng) }));
}

// ---- Which test can ask a word --------------------------------------------------------------------------------------------
/** Every kind of test this word can be asked in, with only words the player has met around it. */
export function askable(w: string, known: ReadonlySet<string>, f: Facts): KindId[] {
  const out: KindId[] = [], lines = sentencesFor(w, known, f);
  if (!SMALL.has(w)) {
    const three = enough(w, known, 2, f), one = f.single(w);
    if (three) { out.push('T5', 'T7'); if (f.heard(w)) out.push('T10'); }
    if (enough(w, known, 1, f) && f.heard(w)) out.push('T9');
    if (one && enough(w, known, 2, f, f.single)) out.push('T1');
    if (one && enough(w, known, 3, f, f.single)) out.push('T4');
    if (f.flies(w) && f.heard(w)) out.push('T2');
    if (f.parts(w)) out.push('T3');
    if (one && f.whole(w)) out.push('T8');
    if (f.thing(w) && f.part(w)) out.push('T13');
  }
  if (lines.length && enough(w, known, 2, f)) out.push('T6');
  if (twinsOf(w, known, f).length) out.push('T14');
  if (f.part(w) && holed(w, known, f).length) out.push('T12');
  return out;
}

// ---- Which words it goes for -----------------------------------------------------------------------------------------------
/** The numbers this uses, from data/config.json. */
export interface Weights { escaped: number; miss: number; due: number; kind: number; memory: number; day: number; streak: number }
/** How much a word needs to be asked: missed and lost ones first, then those shown in few kinds, never written, or long unseen. */
export function weakness(r: WordRecord, today: number, learnKinds: number, k: Weights): number {
  return k.escaped * Number(r.escaped) + k.miss * Math.min(r.misses, 3) + k.due * Number(r.due !== null && r.due <= today) + k.kind * Math.max(0, learnKinds - r.kinds.length)
    + k.memory * Number(!r.kinds.some(id => KINDS[id].memory)) + k.day * Math.min(Math.max(0, today - r.last), 14) - k.streak * Math.min(r.streak, 6);
}

/** One test of the fight. */
export interface Bite { w: string; k: KindId }
/** What each round is about: the kinds each of its three tests may be. */
export const ROUNDS: readonly (readonly KindId[])[][] = [
  [['T10', 'T2', 'T9'], ['T10', 'T2', 'T9'], ['T10', 'T2', 'T9']],
  [['T1', 'T3', 'T4'], ['T1', 'T3', 'T4'], ['T1', 'T3', 'T4']],
  [['T5', 'T14', 'T6'], ['T5', 'T14', 'T6'], ['T5', 'T14', 'T6']],
  [['T12', 'T9'], ['T12', 'T6', 'T9'], ['T12', 'T6', 'T9']], // Pigsy comes back first, as he is the one who obeys
  [['T8', 'T13', 'T12'], ['T8', 'T13', 'T12'], ['T8', 'T13', 'T12']],
  [['T7'], ['T5', 'T3', 'T1'], ['T7', 'T3', 'T4']],
];
const LISTEN = (k: KindId): boolean => KINDS[k].skill === 'listen';
/** What a place can never hold: nothing by ear while the sound is swallowed, and nothing Pigsy has to do before he is back. */
const fits = (r: number, i: number, k: KindId): boolean => !(r === 2 && LISTEN(k)) && !(r === 3 && i === 0 && (k === 'T6' || k === 'T14'));
/** What may be asked instead when a player has no sound. */
const QUIET: readonly KindId[] = ['T5', 'T1', 'T4', 'T3', 'T14', 'T6'];

/** What the deal needs: the player's records, and what can be asked. */
export interface Table { known: readonly string[]; weak: (w: string) => number; can: (w: string) => readonly KindId[]; missedIn: (w: string) => KindId | null; lost: (w: string) => boolean; rng: Rng; silent?: boolean }

/** Deals the whole fight: the weakest word that fits each place, never a kind twice in a row, never a word in the kind it was last
 *  missed in when there is another, and words from every stage unless the player has lost words to win back. */
export function deal(t: Table): Bite[][] {
  const order = shuffle(t.known, t.rng).map(w => ({ w, n: t.weak(w) })).sort((a, b) => b.n - a.n).map(x => x.w), stages = new Set(t.known.map(w => STAGE_OF.get(w)));
  const quota = Math.ceil(18 / Math.max(1, stages.size)), from = new Map<unknown, number>(), times = new Map<string, number>(), uses: Partial<Record<KindId, number>> = {}, sound = (k: KindId): boolean => !t.silent || !LISTEN(k);
  const reach = new Map<KindId, number>(); for (const w of t.known) for (const k of t.can(w)) reach.set(k, (reach.get(k) ?? 0) + 1);
  let prev: KindId | null = null;
  let r = 0, i = 0;
  const pick = (kinds: readonly KindId[], o: { quota?: boolean; again?: number; missed?: boolean; fresh?: boolean }): Bite | null => {
    for (const w of order) {
      if ((times.get(w) ?? 0) > (o.again ?? 0) || (o.fresh && from.has(STAGE_OF.get(w)) && !t.lost(w)) || (o.quota && (from.get(STAGE_OF.get(w)) ?? 0) >= quota && !t.lost(w))) continue;
      const good = kinds.filter(k => k !== prev && sound(k) && fits(r, i, k) && t.can(w).includes(k) && (o.missed || k !== t.missedIn(w)));
      if (good.length) return { w, k: good.sort((a, b) => (uses[a] ?? 0) - (uses[b] ?? 0) || (reach.get(a) ?? 0) - (reach.get(b) ?? 0))[0] };
    }
    return null;
  };
  const any = (Object.keys(KINDS) as KindId[]).filter(k => k !== 'T11'), quiet: readonly KindId[] = QUIET;
  let left = 18;
  return ROUNDS.map((round, at) => {
    const seen: KindId[] = [];
    return round.map((slot, place) => {
      r = at; i = place;
      const mine = slot.filter(sound).length ? slot : quiet, fresh = mine.filter(k => !seen.includes(k));
      const due = left-- <= [...stages].filter(s => !from.has(s)).length + 2; // time for the stages that had no turn yet
      const b = (due ? pick(fresh, { quota: true, fresh: true }) ?? pick(mine, { quota: true, fresh: true }) : null) ?? pick(fresh, { quota: true }) ?? pick(fresh, {}) ?? pick(mine, {}) ?? pick(any, {}) ?? pick(any, { missed: true }) ?? pick(any, { missed: true, again: 1 }) ?? pick(any, { missed: true, again: 9 })!;
      seen.push(b.k); prev = b.k; times.set(b.w, (times.get(b.w) ?? 0) + 1); from.set(STAGE_OF.get(b.w), (from.get(STAGE_OF.get(b.w)) ?? 0) + 1); uses[b.k] = (uses[b.k] ?? 0) + 1;
      return b;
    });
  });
}

/** The same words after a lost round, in other kinds than before, easier ones first when they were missed. r: which round. before and
 *  after: the kinds on either side of it. Every way of asking is tried, so none is overlooked. When there is none without a kind
 *  twice in a row, that wish goes: what the player can not answer never comes. */
export function dealAgain(o: { r: number; round: readonly Bite[]; can: (w: string) => readonly KindId[]; missed: ReadonlySet<string>; before: KindId | null; after: KindId | null; silent?: boolean }): Bite[] {
  const heard = (b: Bite): KindId[] => o.can(b.w).filter(k => !o.silent || !LISTEN(k)), spare = o.round.find(b => heard(b).length);
  const round = o.round.map(b => heard(b).length ? b : spare ?? b), ways = round.map(heard); // a word that can only be heard gives its turn away
  let best: Bite[] = round, top = -Infinity;
  const orders = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  for (const [i, j, l] of orders) for (const a of ways[i]) for (const b of ways[j]) for (const c of ways[l]) {
    const now = [a, b, c]; if (!now.every((k, at) => fits(o.r, at, k))) continue;
    const twice = Number(a === b) + Number(b === c) + Number(a === o.before) + Number(c === o.after), n = [i, j, l].reduce((sum, x, at) => {
      const k = now[at], was = round[x];
      return sum + (k === was.k ? -6 : 0) + (o.missed.has(was.w) ? KINDS[was.k].hard - KINDS[k].hard : 0) - (now.indexOf(k) < at ? 2 : 0);
    }, -100 * twice);
    if (n > top) { top = n; best = [i, j, l].map((x, at) => ({ w: round[x].w, k: now[at] })); }
  }
  return best;
}

// ---- One question ------------------------------------------------------------------------------------------------------------
/** Everything a test needs, all of it from data. others: the wrong choices. rounds: what the Lie Detector says, and whether it is true. */
export interface Quiz { w: string; k: KindId; others: string[]; sentence?: Sentence; twin?: Twin; holes?: Hole[]; rounds?: { say: string; show: Both; honest: boolean }[]; calls?: string[] }

/** Makes the question for one bite. won: words won back in this fight, which come again in the rush. choices: how many stand there. */
export function pose(b: Bite, known: ReadonlySet<string>, won: readonly string[], f: Facts, rng: Rng, choices = 3): Quiz {
  const one = <T>(list: readonly T[]): T => list[Math.floor(rng() * list.length)], quiz: Quiz = { ...b, others: [] }, n = choices - 1;
  if (b.k === 'T1' || b.k === 'T4') quiz.others = rivals(b.w, known, b.k === 'T4' ? 4 : 2, f, rng, f.single);
  if (b.k === 'T5' || b.k === 'T10') quiz.others = rivals(b.w, known, b.k === 'T5' ? 3 : n, f, rng); // the third of T5 lends the liar its meaning
  if (b.k === 'T7') {
    for (const x of [...shuffle(won, rng), ...rivals(b.w, known, 4, f, rng)]) if (quiz.others.length < 2 && x !== b.w && !SMALL.has(x) && f.heard(x) && [b.w, ...quiz.others].every(y => !near(x, y, f))) quiz.others.push(x);
    const [x, y, z] = shuffle([b.w, ...quiz.others], rng); // one of them calls twice, so nobody can tell the last by counting
    quiz.calls = (rng() < .5 ? [x, y, x, z] : [x, y, z, x]).filter(Boolean);
  }
  if (b.k === 'T6') { quiz.sentence = one(sentencesFor(b.w, known, f)); quiz.holes = holesOf(b.w, quiz.sentence, known, f, rng); }
  if (b.k === 'T14') quiz.twin = one(twinsOf(b.w, known, f));
  if (b.k === 'T12') quiz.sentence = one(holed(b.w, known, f));
  if (b.k === 'T9') {
    // Two things are said, each true or not by the throw of a coin: no fixed answer gets through.
    const twins = twinsOf(b.w, known, f), others = rivals(b.w, known, 2, f, rng);
    quiz.rounds = [0, 1].map(i => {
      const honest = rng() < .5;
      if (twins.length && i === 1) { const t = one(twins); return { say: t.a.zh, show: honest ? t.a.mean : t.b.mean, honest }; }
      const x = others[i % others.length]; return { say: b.w, show: f.mean(honest ? b.w : x), honest };
    });
  }
  return quiz;
}

// ---- When the mouth opens ------------------------------------------------------------------------------------------------------
/** A stage counts as finished when the player went home from its end, or when each of its words has been in a test. */
export const finished = (s: Stage, at: Readonly<Record<string, string>>, tested: (w: string) => boolean): boolean => at[s] === 'done' || TAUGHT[s].every(tested);
/** The doors that still keep the mouth shut. */
export const unfinished = (at: Readonly<Record<string, string>>, tested: (w: string) => boolean): Stage[] => STAGES.filter(s => !finished(s, at, tested));

// ---- The fight as it is kept in the save ----------------------------------------------------------------------------------------
/** The deal as text, and back. Text nobody can read gives null. */
export const written = (d: readonly (readonly Bite[])[]): string => d.map(r => r.map(b => `${b.w}:${b.k}`).join(',')).join(';');
export function readDeal(text: string | undefined): Bite[][] | null {
  const out = (text ?? '').split(';').map(r => r.split(',').map(x => { const [w, k] = x.split(':'); return { w, k: k as KindId }; }));
  return out.length === ROUNDS.length && out.every(r => r.length === 3 && r.every(b => ALL.includes(b.w) && b.k in KINDS && b.k !== 'T11')) ? out : null;
}
