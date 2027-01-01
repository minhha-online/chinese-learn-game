// I02 (docs/efficiency/i02/handoff.md): every authored example of E02B, E03B and E08B against the module that shows it, and
// the three switches.
import { describe, expect, it } from 'vitest';
import { available as buildable } from '../../../../src/efficiency/e02a/puzzle';
import { act, open, type Input } from '../../../../src/efficiency/e08a/reader';
import { bookWords, hanvietOf, hasBook, pagesOf, puzzleOf, type Told } from '../../../../src/efficiency/i02/data';
import { switchedOn } from '../../../../src/efficiency/i02/flag';
import settings from '../../../../src/efficiency/i02/settings.json';
import type { Strokes } from '../../../../src/game/words';
import PUZZLES from '../../../../tools/efficiency/e02b/puzzles.json';
import EXAMPLES from '../../../../tools/efficiency/e03b/examples.json';

const LISTS = import.meta.glob<Told[]>('../../../../assets/data/chinese/words_hsk[1-4]_*.json', { eager: true, import: 'default' });
const WORDS = Object.values(LISTS).flat(), byId = new Map(WORDS.map(w => [w.id, w]));
const STROKES = import.meta.glob<{ strokes: string[]; medians: number[][][] }>('../../../../node_modules/hanzi-writer-data/{留,男,国,林,朋,回,好,明}.json', { eager: true, import: 'default' });
const strokes: Record<string, Strokes> = Object.fromEntries(Object.entries(STROKES).map(([path, d]) => [path.split('/').pop()!.replace('.json', ''), { s: d.strokes, m: d.medians as Strokes['m'] }]));

describe('the switches', () => {
  it('are on, and the address can turn one off', () => {
    expect(settings).toEqual({ build: true, hanviet: true, read: true });
    expect([switchedOn('read', undefined, ''), switchedOn('read', undefined, '?read=off'), switchedOn('build', undefined, '?read=off')]).toEqual([true, false, true]);
  });
  it('are turned on one at a time by the address', () => {
    for (const name of ['build', 'hanviet', 'read'] as const) {
      expect(switchedOn(name, false, '')).toBe(false);
      expect(switchedOn(name, false, `?${name}=on`)).toBe(true);
    }
    expect(switchedOn('read', false, '?build=on')).toBe(false);
  });
});

describe('the puzzles of E02B on E02A', () => {
  it.each(PUZZLES)('$glyph can be shown for its word', p => {
    const w = byId.get(p.word)!, got = puzzleOf(w)!;
    expect(w.hanzi).toContain(got.glyph);
    expect(buildable(got, strokes)).toBe(true);
  });
  it('a word with none gets none', () => { expect(puzzleOf(byId.get('hsk1_0193')!)).toBeNull(); });
});

describe('the examples of E03B on E03A', () => {
  it.each(EXAMPLES)('$hanzi is offered for its word', e => {
    const w = byId.get(e.wordId)!;
    expect(hanvietOf(w, WORDS.filter(x => x.hanzi === w.hanzi).map(x => x.pinyin))?.hanViet).toBe(e.hanViet);
  });
  it('not when the characters are read two ways', () => { expect(hanvietOf(byId.get(EXAMPLES[0].wordId)!, ['another reading'])).toBeNull(); });
});

describe('the books of E08B in E08A', () => {
  it.each([1, 4])('the book of Stage %i reads from end to end', stage => {
    expect(hasBook(stage)).toBe(true);
    for (const id of bookWords(stage)) expect(byId.has(id), id).toBe(true);
    const input: Input = { completedStages: [stage], pages: pagesOf(stage, id => byId.get(id)), capabilities: { sound: false } };
    let s = open(input);
    const seen = [s.pageId];
    for (let next = act(input, s, { type: 'next' }); next !== s; next = act(input, s, { type: 'next' })) { s = next; seen.push(s.pageId); }
    expect(seen).toHaveLength(3);
  });
  it('a stage with no book has none', () => { expect(hasBook(2)).toBe(false); });
});
