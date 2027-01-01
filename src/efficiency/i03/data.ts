// I03: what each village activity is given. Pure: it reads the authored talks of E04B and clue chains of E07B, and turns the
// player's records into the rematch's candidates.
import { KINDS, type KindId } from '../../game/kinds';
import type { WordRecord } from '../../game/progress';
import type { Graph } from '../e04a/talk';
import { reach, type Chain, type Map_ } from '../e07b/check';
import { idle, actions, type World } from '../e07a/quest';
import type { Candidate, Evidence } from '../e09a/rematch';
import TALKS from '../../../tools/efficiency/e04b/talks.json';
import QUESTS from '../../../tools/efficiency/e07b/quests.json';

export const talks = TALKS as unknown as Graph[];
export const chains = QUESTS.chains as unknown as Chain[];
const map = QUESTS.map as unknown as Map_;

/** The stages behind the player that a clue chain may ask for: a door of the village is done when it says so. */
export const doneStages = (at: Readonly<Record<string, string>>): number[] => ([[1, 'mountain'], [3, 'house'], [4, 'market']] as const).filter(([, door]) => at[door] === 'done').map(([n]) => n);

/** The words the clues ask for, by the id a save knows them by: a word's list need not be loaded to tell that it was met. */
export const CLUE_WORDS: Readonly<Record<string, string>> = { 茶: 'hsk1_0017', 水: 'hsk1_0193', 坐: 'hsk1_0297', 树: 'hsk3_0339' };
export const metClueWords = (words: Readonly<Record<string, unknown>>): string[] => Object.keys(CLUE_WORDS).filter(h => words[CLUE_WORDS[h]]);

/** One chain as the quest wants it, or null where it is not offered: a stage not done, a word not met or a place not open. */
export function questOf(chain: Chain, at: Readonly<Record<string, string>>, met: readonly string[]): World | null {
  const stages = doneStages(at), open = reach(map, stages);
  const world: World = { completedStages: stages, knownIds: met, landmarks: map.places.filter(p => p !== map.returnPoint && open.has(p)), clues: chain.clues, returnPoint: map.returnPoint };
  return actions(world, idle()).length ? world : null;
}

/** The book's exercises as kinds of question, for the rematch's deal. */
export const KIND = { sentence: 'T4', lookalike: 'T5', write: 'T13', tone: 'T2' } as const satisfies Record<string, KindId>;
export type Exercise = keyof typeof KIND;
export const exerciseOf = (kind: KindId): Exercise => (Object.keys(KIND) as Exercise[]).find(e => KIND[e] === kind)!;

export interface Met { id: string; record: WordRecord; weakness: number; /** The exercises the book can really ask about it. */ can: readonly Exercise[] }
export function rematchWords(met: readonly Met[]): { candidates: Candidate[]; skillEvidence: Evidence[]; knownIds: string[] } {
  return {
    candidates: met.map(m => ({ wordId: m.id, weakness: m.weakness, kinds: m.can.map(e => KIND[e]) })),
    // Only what the game itself noted as missed, and in which skill.
    skillEvidence: met.flatMap(m => m.record.missed_in && KINDS[m.record.missed_in] ? [{ wordId: m.id, skill: KINDS[m.record.missed_in].skill as Evidence['skill'], misses: m.record.misses }] : []),
    knownIds: met.map(m => m.id),
  };
}
