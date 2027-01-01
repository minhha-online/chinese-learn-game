// E02A (docs/learning-efficiency.md, E02): put a character back together from its parts by tapping. Pure: it draws nothing,
// saves nothing and grades no handwriting. Nothing in the game imports it (I02 does that).
import type { Strokes } from '../../game/words';
import type { Both } from '../../game/types';

/** Some strokes of one character, numbered from 0 in writing order. */
export interface Piece { id: string; from: string; strokes: number[] }
/** A place in the frame. rect: left, top, width, height, as shares of the frame. */
export interface Slot { id: string; label: Both; rect: [number, number, number, number] }
export interface Puzzle {
  glyph: string;
  pieces: Piece[];
  slots: Slot[];
  /** Every way that counts as right: a piece id for each slot. Equal parts may trade places. */
  acceptedLayouts: Record<string, string>[];
}
/** The piece in each slot, or null. */
export type Layout = Record<string, string | null>;
export interface State { layout: Layout; selected: string | null; assisted: boolean; past: Layout[] }
export interface Result { layout: Layout; solved: boolean; assisted: boolean }

const empty = (p: Puzzle): Layout => Object.fromEntries(p.slots.map(s => [s.id, null]));
export const start = (p: Puzzle): State => ({ layout: empty(p), selected: null, assisted: false, past: [] });

export const solved = (p: Puzzle, layout: Layout): boolean => p.acceptedLayouts.some(a => p.slots.every(s => layout[s.id] === a[s.id]));
export const result = (p: Puzzle, s: State): Result => ({ layout: { ...s.layout }, solved: solved(p, s.layout), assisted: s.assisted });

/** Can this puzzle be shown? Not when a character it needs has no stroke data, or a stroke it names is not there. */
export function available(p: Puzzle, strokes: Readonly<Record<string, Strokes | undefined>>): boolean {
  const has = (ch: string, i: number): boolean => !!strokes[ch]?.s[i];
  return !!strokes[p.glyph] && p.slots.length > 0 && p.acceptedLayouts.length > 0
    && p.pieces.every(x => x.strokes.length > 0 && x.strokes.every(i => has(x.from, i)));
}

/** Picks up a piece, or puts it down again. A solved puzzle stays as it is. */
export function select(p: Puzzle, s: State, piece: string): State {
  if (solved(p, s.layout) || !p.pieces.some(x => x.id === piece)) return s;
  return { ...s, selected: s.selected === piece ? null : piece };
}

const move = (s: State, layout: Layout): State => ({ ...s, layout, selected: null, past: [...s.past, s.layout] });

/** A tap on a slot: puts the picked piece there, or, with nothing picked, takes the slot's piece back. */
export function place(p: Puzzle, s: State, slot: string): State {
  if (solved(p, s.layout) || !(slot in s.layout)) return s;
  if (!s.selected) return s.layout[slot] === null ? s : move(s, { ...s.layout, [slot]: null });
  if (s.layout[slot] === s.selected) return { ...s, selected: null };
  const layout: Layout = Object.fromEntries(Object.entries(s.layout).map(([id, x]) => [id, x === s.selected ? null : x]));
  layout[slot] = s.selected;
  return move(s, layout);
}

export function undo(p: Puzzle, s: State): State {
  const layout = s.past.at(-1);
  return !layout || solved(p, s.layout) ? s : { ...s, layout, selected: null, past: s.past.slice(0, -1) };
}

/** Empties the frame. Help that was had stays had. */
export const reset = (p: Puzzle, s: State): State => ({ ...start(p), assisted: s.assisted });

/** Puts one more piece where it belongs, by the accepted layout that is nearest. The answer is assisted from then on. */
export function hint(p: Puzzle, s: State): State {
  if (solved(p, s.layout) || !p.acceptedLayouts.length) return s;
  const fits = (a: Record<string, string>): number => p.slots.filter(x => s.layout[x.id] === a[x.id]).length;
  const best = [...p.acceptedLayouts].sort((a, b) => fits(b) - fits(a))[0];
  const slot = p.slots.find(x => s.layout[x.id] !== best[x.id])!;
  return { ...place(p, { ...s, selected: best[slot.id] }, slot.id), assisted: true };
}
