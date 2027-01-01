// E08B (docs/learning-efficiency.md, E08): the two books hold up, and the checker notices when one does not.
import { describe, expect, it } from 'vitest';
import MARKET from '../../../../data/stages/market_lines.json';
import MOUNTAIN from '../../../../data/stages/mountain_lines.json';
import { check, type Books, type Sources } from '../../../../src/efficiency/e08b/check';
import BOOKS from '../../../../tools/efficiency/e08b/books.json';

const LISTS = import.meta.glob<{ id: string; hanzi: string }[]>('../../../../assets/data/chinese/words_hsk[1-4]_*.json', { eager: true, import: 'default' });
const ART = import.meta.glob<string>('../../../../tools/efficiency/e08b/art/*.svg', { eager: true, query: '?raw', import: 'default' });
const VOICES = import.meta.glob('../../../../assets/audio/voice/*.mp3', { query: '?url' });
const sources: Sources = {
  words: Object.values(LISTS).flat(),
  lines: { ...MOUNTAIN, ...MARKET },
  voices: new Set(Object.keys(VOICES).map(p => p.split('/').pop()!.replace('.mp3', ''))),
  art: Object.fromEntries(Object.entries(ART).map(([p, text]) => [`art/${p.split('/').pop()}`, text])),
};
const books = BOOKS as unknown as Books;
const broken = (change: (b: Books) => void): string => {
  const copy = structuredClone(books);
  change(copy);
  return check(copy, sources).join('; ');
};

describe('the books', () => {
  it('pass the check', () => { expect(check(books, sources)).toEqual([]); });
  it('open with 人很小，天很大。', () => { expect(books.pages[0].zh).toBe('人很小，天很大。'); });
});

describe('the checker notices', () => {
  it('pages out of order', () => { expect(broken(b => { b.pages[1].order = 3; })).toContain('not 1, 2, 3'); });
  it('a wrong word id', () => { expect(broken(b => { b.pages[0].words[0].id = 'hsk1_0001'; })).toContain('is not'); });
  it('a new line passed off as recorded', () => { expect(broken(b => { delete b.pages[1].new; })).toContain('not as labelled'); });
  it('a title that gives away what comes later', () => { expect(broken(b => { b.books[0].title.en = 'Before the Word-Eater'; })).toContain('gives away'); });
  it('writing in a drawing', () => { expect(check(books, { ...sources, art: { ...sources.art, 'art/sky.svg': '<svg><text>噬</text></svg>' } }).join()).toContain('writing'); });
});
