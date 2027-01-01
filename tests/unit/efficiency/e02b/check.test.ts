// E02B (docs/learning-efficiency.md, E02): the six puzzles hold to the stroke data, and the checker notices when one does not.
import { describe, expect, it } from 'vitest';
import { check, type Puzzle } from '../../../../src/efficiency/e02b/check';
import PUZZLES from '../../../../tools/efficiency/e02b/puzzles.json';

const LISTS = import.meta.glob<{ id: string; hanzi: string }[]>('../../../../assets/data/chinese/words_hsk*.json', { eager: true, import: 'default' });
const WORDS = new Map(Object.values(LISTS).flat().map(w => [w.id, w.hanzi]));
const DATA = import.meta.glob<{ strokes: string[] }>('../../../../node_modules/hanzi-writer-data/{留,国,男,林,朋,回,好,明,休}.json', { eager: true, import: 'default' });
const strokes = (ch: string): number | null => Object.entries(DATA).find(([path]) => path.endsWith(`/${ch}.json`))?.[1].strokes.length ?? null;
const puzzles = PUZZLES as unknown as Puzzle[];
const broken = (glyph: string, change: (p: Puzzle) => void): string => {
  const p = structuredClone(puzzles.find(x => x.glyph === glyph)!);
  change(p);
  return check([...puzzles.filter(x => x.glyph !== glyph), p], strokes, WORDS).join('; ');
};

describe('the six puzzles', () => {
  it('pass the check', () => { expect(check(puzzles, strokes, WORDS)).toEqual([]); });
  it('start with the field in 留 and the jade in 国', () => { expect(puzzles.slice(0, 2).map(p => [p.glyph, p.pieces[0].part])).toEqual([['留', '田'], ['国', '玉']]); });
});

describe('the checker notices', () => {
  it('a stroke past the end', () => { expect(broken('留', p => { p.pieces[0].strokes.push(10); })).toContain('out of bounds'); });
  it('pieces that overlap', () => { expect(broken('男', p => { p.pieces[0].strokes.push(4); })).toContain('overlap'); });
  it('a stroke left out', () => { expect(broken('国', p => { p.pieces[0].strokes.pop(); })).toContain('of 8 strokes'); });
  it('equal parts that cannot trade places', () => { expect(broken('林', p => { p.acceptedLayouts.pop(); })).toContain('cannot trade places'); });
  it('a solution with a foreign piece', () => { expect(broken('回', p => { p.acceptedLayouts[0].inner = 'c'; })).toContain('another character'); });
  it('a slot outside the frame', () => { expect(broken('朋', p => { p.slots[0].rect = [0.9, 0, 0.5, 1]; })).toContain('outside the frame'); });
  it('a claim that is not labelled', () => { expect(broken('朋', p => { (p.mnemonic as { kind: string }).kind = 'origin'; })).toContain('visual mnemonic'); });
});
