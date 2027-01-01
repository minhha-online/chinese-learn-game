// I01, second pair (docs/efficiency/i01/handoff.md): E05B's sentences through E05A as the book asks them.
import { describe, expect, it } from 'vitest';
import { freshOn } from '../../../../src/efficiency/i01/flag';
import { freshQuestion, type Asked } from '../../../../src/efficiency/i01/fresh';
import settings from '../../../../src/efficiency/i01/settings.json';
import CONTEXTS from '../../../../tools/efficiency/e05b/contexts.json';

const buy = { id: 'hsk1_0116', hanzi: '买', pinyin: 'mǎi' };
const all = [...new Set(CONTEXTS.flatMap(c => c.requires))];
const asked = (change: Partial<Asked> = {}): Asked => ({ contexts: CONTEXTS, knownIds: all, recent: [], sound: true, seed: 1, ...change });

describe('a new sentence for a word', () => {
  it('is on, and the address can turn it off', () => { expect([settings.fresh, freshOn(undefined, ''), freshOn(undefined, '?fresh=off'), freshOn(false, '?fresh=on')]).toEqual([true, true, false, true]); });
  it('has one right answer among four, and a gap to put it in', () => {
    const out = freshQuestion(buy, asked(), () => 0)!;
    expect(out.sentence).toContain('＿＿');
    expect(out.question.options).toHaveLength(4);
    expect(out.question.options[out.question.right]).toBe('买');
    expect(new Set(out.question.options).size).toBe(4);
  });
  it('moves on to one not shown yet', () => {
    const shown: string[] = [];
    for (let i = 0; i < 3; i++) shown.push(freshQuestion(buy, asked({ recent: shown }))!.id);
    expect(new Set(shown).size).toBe(3);
  });
  it('keeps the word’s own example when a word of the sentence is not met', () => { expect(freshQuestion(buy, asked({ knownIds: [] }))).toBeNull(); });
  it('keeps the word’s own example for a word with no sentence', () => { expect(freshQuestion({ id: 'hsk1_0003', hanzi: '八', pinyin: 'bā' }, asked())).toBeNull(); });
});
