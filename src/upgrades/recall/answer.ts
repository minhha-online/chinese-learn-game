// Is a typed answer one that was reviewed? (docs/upgrades/learning.md, U02). Pure, and it keeps nothing of what was typed.

/** accepted and rejected are authored; anything else is not known, and is never marked wrong. */
export type Verdict = 'right' | 'wrong' | 'unsure';
export interface Answers { accepted: readonly string[]; rejected: readonly string[] }

const HAN = /\p{Script=Han}/u;

/**
 * One spelling of the same answer: Unicode composed, full-width letters and marks as half-width ones, one space between
 * words, no marks at the ends, small letters. Vietnamese diacritics and the choice of Chinese characters stay as they are.
 */
export function normalize(text: string): string {
  const s = text.normalize('NFKC').toLowerCase().replace(/\s+/gu, ' ').replace(/^[\s.,!?;:'"“”‘’。、…]+|[\s.,!?;:'"“”‘’。、…]+$/gu, '');
  // Chinese is written without spaces.
  return HAN.test(s) ? s.replace(/ /g, '') : s;
}

export function judge(text: string, answers: Answers): Verdict {
  const got = normalize(text), among = (list: readonly string[]): boolean => list.some(a => normalize(a) === got);
  return among(answers.accepted) ? 'right' : among(answers.rejected) ? 'wrong' : 'unsure';
}
