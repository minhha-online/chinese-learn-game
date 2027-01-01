// E05B (docs/learning-efficiency.md, E05): the sentences hold up, and the checker notices when one does not.
import { describe, expect, it } from 'vitest';
import { check, nearDuplicate, type Context, type Word } from '../../../../src/efficiency/e05b/check';
import CONTEXTS from '../../../../tools/efficiency/e05b/contexts.json';
import TWIN from '../../../../tools/efficiency/e05b/near-duplicate.json';

const LISTS = import.meta.glob<Word[]>('../../../../assets/data/chinese/words_hsk[1-4]_*.json', { eager: true, import: 'default' });
const WORDS = Object.values(LISTS).flat();
const contexts = CONTEXTS as unknown as Context[];
const broken = (change: (c: Context) => void): string => {
  const list = structuredClone(contexts);
  change(list[0]);
  return check(list, WORDS).join('; ');
};

describe('the sentences', () => {
  it('pass the check', () => { expect(check(contexts, WORDS)).toEqual([]); });
  it('are three for each of four words', () => { expect(new Set(contexts.map(c => c.wordId)).size).toBe(4); expect(contexts).toHaveLength(12); });
});

describe('the checker notices', () => {
  it('a changed noun in the same sentence', () => {
    const twin = TWIN[0] as unknown as Context;
    expect(nearDuplicate(twin, contexts[0])).toBe(true);
    expect(check([...contexts, twin], WORDS).join('; ')).toContain('near-duplicate');
  });
  it('the answer in the prompt', () => { expect(broken(c => { c.prompt = `买${c.prompt}`; })).toContain('shows the answer'); });
  it('the answer in the pinyin', () => { expect(broken(c => { c.pinyin = `${c.pinyin} mǎi`; })).toContain('pinyin shows'); });
  it('a second right answer', () => { expect(broken(c => { c.accepted.push(c.wrong[0]); })).toContain('both right and wrong'); });
  it('a wrong answer from a later level', () => { expect(broken(c => { c.wrong[0] = '购物'; })).toContain('later level'); });
  it('a word that is not asked for', () => { expect(broken(c => { c.requires.pop(); })).toContain('not named in requires'); });
});
