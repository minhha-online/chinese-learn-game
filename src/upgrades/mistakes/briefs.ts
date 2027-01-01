// The five pairs there is a short practice for (docs/upgrades/learning.md, U01). Every line is a draft until the language review (U04).
import BRIEFS from './briefs.json';

export interface Both { vi: string; en: string }
/** One prompt: a situation that makes one of the two words right, and what each answer leads to. */
export interface Scene {
  id: string;
  /** The word that belongs in the gap. The pair's other word is the only other option. */
  expected: string;
  situation: Both;
  /** ＿ stands for the gap. */
  sentence: string;
  pinyin: string;
  /** Every other word of the sentence. whole: the word the gap is part of, if it is one. */
  words: string[];
  whole?: string;
  /** Points at the situation and names no answer. */
  hint: Both;
  right: Outcome;
  wrong: Outcome;
  picture?: Picture;
}
/** said: what the sentence means with this answer. then: what it leads to. */
export interface Outcome { said: Both; then: Both }
export interface Picture { role: 'buyer' | 'seller'; goods: 'apple' | 'milk' | 'book'; place: 'market' | 'shop' }
export interface Brief {
  status: 'draft' | 'reviewed';
  pair: [string, string];
  contrast: Both;
  /** What leaving says. Nothing is recorded and nothing is lost. */
  skip: Both;
  /** The practice. */
  first: Scene[];
  /** Another day: other things, in another place. */
  second: Scene[];
}
export type BriefId = keyof typeof BRIEFS;

export const briefs = BRIEFS as unknown as Record<BriefId, Brief>;
/** What to give summarizeConfusions as `explained`, so that a pair names its own explanation. */
export const explained = (Object.keys(briefs) as BriefId[]).map(key => ({ pair: briefs[key].pair, key }));
/** Every word a brief's scenes use: a word the learner has not met must be taught first. */
export const wordsOf = (b: Brief, scenes: readonly Scene[] = [...b.first, ...b.second]): string[] => [...new Set([...b.pair, ...scenes.flatMap(s => [...s.words, ...s.whole ? [s.whole] : []])])];
