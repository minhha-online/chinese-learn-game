import { describe, expect, it } from 'vitest';
import { Book, filesOfLand, hanziOf, landsIn, type Word } from '../../src/game/words';
import { fitsCurrent, strokeMatches } from '../../src/game/strokes';
import type { Pt } from '../../src/game/types';

const word = (id: string, hanzi: string, pinyin: string): Word => ({ id, hanzi, pinyin, meaning: { vi: 'x', en: 'x' }, hsk_level: 1, example: { hanzi, pinyin, meaning: { vi: 'x', en: 'x' } } });

describe('filesOfLand', () => {
  it('finds a file that was just added, and only this land\'s', () => {
    const names = ['words_hsk1_02.json', 'words_hsk1_01.json', 'words_hsk2_01.json', 'words_hsk1_10.json', 'README.md', 'words_hsk1_03.json.bak'];
    expect(filesOfLand(names, 1)).toEqual(['words_hsk1_01.json', 'words_hsk1_02.json', 'words_hsk1_10.json']);
    expect(landsIn(names)).toEqual([1, 2]);
  });
});

describe('Book', () => {
  it('finds words by id and by hanzi, and keeps both readings of one hanzi', () => {
    const b = new Book();
    b.add([word('hsk1_0001', '长', 'cháng')]); b.add([word('hsk2_0001', '长', 'zhǎng')]);
    expect(b.get('长').id).toBe('hsk1_0001');
    expect(b.byId.get('hsk2_0001')!.pinyin).toBe('zhǎng');
    expect(() => b.get('火')).toThrow('火');
  });
});

describe('hanziOf', () => {
  it('leaves punctuation out', () => { expect(hanziOf('老师，再见！')).toEqual(['老', '师', '再', '见']); });
});

describe('strokes', () => {
  const across: Pt[] = [[200, 500], [800, 500]], down: Pt[] = [[500, 800], [500, 200]];
  it('takes a shaky stroke and refuses a reversed or misplaced one', () => {
    expect(strokeMatches([[210, 520], [400, 480], [600, 515], [790, 505]], across)).toBe(true);
    expect(strokeMatches([[800, 500], [200, 500]], across)).toBe(false);
    expect(strokeMatches(down, across)).toBe(false);
    expect(strokeMatches([[200, 200], [800, 200]], across)).toBe(false);
  });

  it('does not take a later stroke for the current one', () => {
    const near: Pt[] = [[200, 400], [800, 400]];
    expect(fitsCurrent([[200, 402], [800, 402]], [across, near], 0, 2, 1)).toBe(false);
    expect(fitsCurrent([[200, 490], [800, 490]], [across, near], 0, 2, 1)).toBe(true);
  });
});
