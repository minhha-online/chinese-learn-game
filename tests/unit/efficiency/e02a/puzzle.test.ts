// E02A (docs/learning-efficiency.md, E02): putting a character together. Its own small puzzle, no real strokes needed.
import { describe, expect, it } from 'vitest';
import { available, hint, place, reset, result, select, solved, start, undo, type Puzzle, type State } from '../../../../src/efficiency/e02a/puzzle';
import PUZZLES from '../../../../tools/efficiency/e02a/puzzles.json';

const label = { vi: 'ô', en: 'place' };
const WOOD: Puzzle = {
  glyph: '林', pieces: [{ id: 'a', from: '林', strokes: [0] }, { id: 'b', from: '林', strokes: [1] }, { id: 'c', from: '口', strokes: [0] }],
  slots: [{ id: 'left', label, rect: [0, 0, .5, 1] }, { id: 'right', label, rect: [.5, 0, .5, 1] }],
  acceptedLayouts: [{ left: 'a', right: 'b' }, { left: 'b', right: 'a' }],
};
const put = (s: State, piece: string, slot: string): State => place(WOOD, select(WOOD, s, piece), slot);

describe('taps', () => {
  it('builds the character from its parts', () => {
    const s = put(put(start(WOOD), 'a', 'left'), 'b', 'right');
    expect(result(WOOD, s)).toEqual({ layout: { left: 'a', right: 'b' }, solved: true, assisted: false });
  });
  it('lets two equal parts trade places', () => { expect(solved(WOOD, put(put(start(WOOD), 'b', 'left'), 'a', 'right').layout)).toBe(true); });
  it('lets a wrong part be taken back', () => {
    const wrong = put(put(start(WOOD), 'c', 'left'), 'b', 'right');
    expect(solved(WOOD, wrong.layout)).toBe(false);
    expect(place(WOOD, wrong, 'left').layout).toEqual({ left: null, right: 'b' });
    expect(undo(WOOD, wrong).layout).toEqual({ left: 'c', right: null });
    expect(reset(WOOD, wrong).layout).toEqual({ left: null, right: null });
  });
  it('moves a placed part and sends the one it pushes out back', () => {
    const s = put(put(start(WOOD), 'a', 'left'), 'a', 'right');
    expect(s.layout).toEqual({ left: null, right: 'a' });
    expect(put(s, 'c', 'right').layout).toEqual({ left: null, right: 'c' });
  });
  it('changes nothing once it is solved', () => {
    const s = put(put(start(WOOD), 'a', 'left'), 'b', 'right');
    expect(place(WOOD, s, 'left')).toBe(s);
    expect(undo(WOOD, s)).toBe(s);
    expect(hint(WOOD, s)).toBe(s);
  });
});

describe('a hint', () => {
  it('places one right part and marks the answer helped, whatever comes after', () => {
    const one = hint(WOOD, put(start(WOOD), 'c', 'left'));
    expect(one.assisted).toBe(true);
    const two = hint(WOOD, one);
    expect(solved(WOOD, two.layout)).toBe(true);
    expect(reset(WOOD, two).assisted).toBe(true);
  });
  it('follows the accepted way that the player has started', () => { expect(hint(WOOD, put(start(WOOD), 'b', 'left')).layout).toEqual({ left: 'b', right: 'a' }); });
});

describe('missing strokes', () => {
  const two = { s: ['a', 'b'], m: [] };
  it('hide the puzzle', () => {
    expect(available(WOOD, { 林: two, 口: two })).toBe(true);
    expect(available(WOOD, { 林: two })).toBe(false);
    expect(available(WOOD, { 林: { s: ['a'], m: [] }, 口: two })).toBe(false);
  });
  it('are not named by the example puzzles', () => { expect(PUZZLES.map(p => p.glyph)).toEqual(['林', '男', '国']); });
});
