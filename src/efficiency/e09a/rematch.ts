// E09A (docs/learning-efficiency.md, E09): a short, optional rematch with the Word-Eater, on what is weakest. It only deals:
// which words can be asked in which kinds is the host's answer (askable in game/boss), and so is their weakness. It saves nothing.
import { KINDS, type KindId } from '../../game/kinds';

export type Skill = 'read' | 'listen' | 'write';
export interface Candidate {
  wordId: string;
  /** Higher needs it more: weakness() in game/boss. */
  weakness: number;
  /** The kinds this word can legally be asked in, with the words the player knows. */
  kinds: readonly KindId[];
}
export interface Evidence { wordId: string; skill: Skill; misses: number }
export interface Input {
  bossComplete: boolean;
  candidates: readonly Candidate[];
  skillEvidence: readonly Evidence[];
  knownIds: readonly string[];
  capabilities: { sound: boolean; writing: boolean };
  /** The kinds of the last rematch. */
  priorKinds: readonly KindId[];
  seed: number;
}
export interface Round { wordId: string; kind: KindId }
export type Reason = 'boss-not-done' | 'nothing-legal' | 'weakest' | 'missed-skill' | 'easier' | 'again-another-way';
/** rounds is null when only the ordinary replay is on offer. */
export interface Output { rounds: Round[] | null; reasons: Reason[] }

export const ROUNDS = 3;
/** Misses of one skill on one word before it counts as established, and an easier kind is taken. */
const REPEATED = 2;

const skillOf = (k: KindId): Skill => KINDS[k].skill as Skill;

export function rematch(input: Input): Output {
  if (!input.bossComplete) return { rounds: null, reasons: ['boss-not-done'] };
  const may = (k: KindId): boolean => k !== 'T11' && (skillOf(k) !== 'listen' || input.capabilities.sound) && (skillOf(k) !== 'write' || input.capabilities.writing);
  let seed = input.seed >>> 0;
  const random = (): number => { seed = (seed + 0x6D2B79F5) >>> 0; let t = Math.imul(seed ^ (seed >>> 15), seed | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pool = [...input.candidates].sort((a, b) => a.wordId.localeCompare(b.wordId))
    .map(c => ({ ...c, kinds: c.kinds.filter(may), tie: random() }))
    .filter(c => c.kinds.length && input.knownIds.includes(c.wordId))
    .sort((a, b) => b.weakness - a.weakness || a.tie - b.tie);
  if (!pool.length) return { rounds: null, reasons: ['nothing-legal'] };

  // The miss most often made, if any was made often enough to be believed.
  const missed = input.skillEvidence.filter(e => e.misses >= REPEATED && pool.some(c => c.wordId === e.wordId && c.kinds.some(k => skillOf(k) === e.skill)))
    .sort((a, b) => b.misses - a.misses || a.wordId.localeCompare(b.wordId))[0];
  const rounds: Round[] = [], reasons: Reason[] = [];
  const used = (wordId: string, kind: KindId): boolean => rounds.some(r => r.wordId === wordId && r.kind === kind);
  /** Prefer what was not just asked, here or last time. */
  const take = (c: (typeof pool)[number], skill: Skill | null, easy: boolean): KindId | null => {
    const free = c.kinds.filter(k => !used(c.wordId, k));
    const of = free.filter(k => !skill || skillOf(k) === skill);
    const last = rounds.at(-1)?.kind;
    const order = [...of.length ? of : free].sort((a, b) => Number(a === last) - Number(b === last) || (easy ? KINDS[a].hard - KINDS[b].hard : 0)
      || Number(input.priorKinds.includes(a)) - Number(input.priorKinds.includes(b)) || c.kinds.indexOf(a) - c.kinds.indexOf(b));
    return order[0] ?? null;
  };
  const add = (c: (typeof pool)[number], skill: Skill | null, easy: boolean, why: Reason): boolean => {
    const kind = take(c, skill, easy);
    if (!kind) return false;
    rounds.push({ wordId: c.wordId, kind });
    reasons.push(why);
    return true;
  };
  // First the missed word, in the easiest legal way; then the weakest others; then the missed one again, another way.
  const first = missed ? pool.find(c => c.wordId === missed.wordId)! : pool[0];
  add(first, missed?.skill ?? null, !!missed, missed ? 'easier' : 'weakest');
  for (const c of pool) if (rounds.length < ROUNDS - 1 && c !== first) add(c, missed?.skill ?? null, false, missed ? 'missed-skill' : 'weakest');
  if (rounds.length < ROUNDS) add(first, missed?.skill ?? null, false, 'again-another-way');
  // Too few words for three: the same ones in other ways, as far as they go.
  for (let more = true; more && rounds.length < ROUNDS;) more = pool.some(c => rounds.length < ROUNDS && add(c, null, false, 'again-another-way'));
  return { rounds, reasons };
}
