// E03B (docs/learning-efficiency.md, E03): the twelve examples hold to the word lists, and the checker notices when one does not.
import { describe, expect, it } from 'vitest';
import READINGS from '../../../../data/han_viet.json';
import { check, type Example, type Word } from '../../../../src/efficiency/e03b/check';
import EXAMPLES from '../../../../tools/efficiency/e03b/examples.json';
import NEGATIVE from '../../../../tools/efficiency/e03b/negative.json';

const LISTS = import.meta.glob<Word[]>('../../../../assets/data/chinese/words_hsk[1-4]_*.json', { eager: true, import: 'default' });
const WORDS = Object.values(LISTS).flat();
const examples = EXAMPLES as unknown as Example[], readings = READINGS as Record<string, string>;
const broken = (change: (e: Example) => void, id = 'hv01'): string => {
  const e = structuredClone(examples.find(x => x.id === id)!);
  change(e);
  return check([...examples.filter(x => x.id !== id), e], WORDS, readings).join('; ');
};

describe('the examples', () => {
  it('pass the check', () => { expect(check(examples, WORDS, readings)).toEqual([]); });
  it('hold 学生 as a match and 国家 as đất nước', () => {
    expect(examples.map(e => [e.hanzi, e.hanViet])).toContainEqual(['学生', 'học sinh']);
    expect(examples.find(e => e.hanzi === '国家')!.choices.meaning.find(c => c.right)!.text).toBe('đất nước');
  });
  it('do not give the right answer the same place each time', () => { expect(new Set(examples.map(e => e.choices.match.findIndex(c => c.right))).size).toBeGreaterThan(1); });
});

describe('the cases that must not be asked', () => {
  it('one with no Hán Việt in the game', () => { expect(readings[NEGATIVE[0].hanzi]).toBeUndefined(); });
  it('one whose characters are read two ways', () => { expect(new Set(WORDS.filter(w => w.hanzi === NEGATIVE[1].hanzi).map(w => w.pinyin)).size).toBeGreaterThan(1); });
});

describe('the checker notices', () => {
  it('a reading that is not the game’s', () => { expect(broken(e => { e.hanViet = 'hoc sinh'; })).toContain('the game reads it'); });
  it('two right answers', () => { expect(broken(e => { e.choices.match.forEach(c => { c.right = true; }); })).toContain('right answers'); });
  it('the same option twice', () => { expect(broken(e => { e.choices.meaning[1].text = e.choices.meaning[0].text; })).toContain('twice'); });
  it('a wrong answer that is also right', () => { expect(broken(e => { e.choices.meaning.find(c => !c.right)!.text = 'sinh viên'; })).toContain('also a meaning'); });
  it('a pinyin that the list does not have', () => { expect(broken(e => { e.pinyin = 'xuéshēng'; })).toContain('the lists have'); });
});
