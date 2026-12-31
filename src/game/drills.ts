// The practice exercises beyond cards (docs/word-review-plan.md, P2): what each one asks about a word, and the answers it offers.
import type { Word } from './words';

export type Drill = 'tone' | 'lookalike' | 'sentence';
/** One question: what stands in the gap or under the word, and which of the options is right. */
export interface Question { options: string[]; right: number }

const MARKS = ['\u0304', '\u0301', '\u030c', '\u0300'];

/** The same syllables with one tone changed: every way of doing that. A word with no tone mark has none. */
export function toneVariants(pinyin: string): string[] {
  const chars = [...pinyin.normalize('NFD')], out = new Set<string>();
  chars.forEach((c, i) => {
    if (MARKS.includes(c)) for (const m of MARKS) if (m !== c) out.add(chars.map((x, j) => j === i ? m : x).join('').normalize('NFC'));
  });
  return [...out];
}

/** The word with one of its characters swapped for one that is easy to mistake for it. groups: data/confusions.json. */
export function lookalikes(hanzi: string, groups: readonly string[]): string[] {
  const chars = [...hanzi], out = new Set<string>();
  chars.forEach((c, i) => {
    for (const g of groups) if (g.includes(c)) for (const other of g) if (other !== c) out.add(chars.map((x, j) => j === i ? other : x).join(''));
  });
  return [...out];
}

/** The word's example with the word taken out, or null where the example does not hold it as written. */
export const gapped = (w: Word): string | null => w.example.hanzi.includes(w.hanzi) ? w.example.hanzi.split(w.hanzi).join('＿＿') : null;

/** A new order, by a number from 0 to 1 for each draw. */
function shuffled<T>(list: readonly T[], random: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

export interface Pool {
  groups: readonly string[];
  /** The words the player has met, then any others loaded: wrong answers for a sentence come from the front first. */
  met: readonly Word[]; others: readonly Word[];
}

/** The question an exercise asks about a word, or null when it has none for this word. At most four options. */
export function question(drill: Drill, w: Word, pool: Pool, random: () => number = Math.random): Question | null {
  let right: string, wrong: string[];
  if (drill === 'tone') {
    right = w.pinyin;
    // Another reading of the same characters is not a wrong answer.
    const also = new Set([...pool.met, ...pool.others].filter(x => x.hanzi === w.hanzi).map(x => x.pinyin));
    wrong = shuffled(toneVariants(w.pinyin).filter(p => !also.has(p)), random).slice(0, 3);
  } else if (drill === 'lookalike') {
    right = w.hanzi;
    wrong = shuffled(lookalikes(w.hanzi, pool.groups), random).slice(0, 3);
  } else {
    if (gapped(w) === null) return null;
    right = w.hanzi;
    const fits = (x: Word): boolean => x.hanzi !== w.hanzi && !w.example.hanzi.includes(x.hanzi) && x.meaning.vi !== w.meaning.vi;
    const near = (list: readonly Word[]): string[] => shuffled(list.filter(fits), random).sort((a, b) => Math.abs(a.hanzi.length - w.hanzi.length) - Math.abs(b.hanzi.length - w.hanzi.length)).map(x => x.hanzi);
    wrong = [...new Set([...near(pool.met), ...near(pool.others)])].slice(0, 3);
  }
  if (!wrong.length) return null;
  const options = shuffled([right, ...wrong], random);
  return { options, right: options.indexOf(right) };
}
