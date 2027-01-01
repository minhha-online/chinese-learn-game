// E02B (docs/learning-efficiency.md, E02): checks the component puzzles against the stroke data. Pure: it is given the
// number of strokes of each character, and calls no puzzle code.
import type { Both } from '../../game/types';

export interface Puzzle {
  glyph: string;
  shape: 'left-right' | 'top-bottom' | 'enclosure';
  /** A word of the game's lists that holds the glyph. */
  word: string;
  pieces: { id: string; from: string; strokes: number[]; part: string }[];
  slots: { id: string; label: Both; rect: [number, number, number, number] }[];
  acceptedLayouts: Record<string, string>[];
  /** A picture to remember it by. It says nothing about where the character comes from. */
  mnemonic: Both & { kind: 'visual mnemonic' };
  /** The same part, to be spotted in another character. */
  again: { part: string; right: string; others: string[] };
}

/** Everything wrong with these puzzles, one line each. strokes: how many a character has, or null. words: id to its characters. */
export function check(puzzles: readonly Puzzle[], strokes: (ch: string) => number | null, words: ReadonlyMap<string, string>): string[] {
  const out: string[] = [], glyphs = new Set<string>();
  if (puzzles.length < 6) out.push('fewer than 6 puzzles');
  for (const shape of ['left-right', 'top-bottom', 'enclosure']) if (!puzzles.some(p => p.shape === shape)) out.push(`no ${shape} puzzle`);
  for (const p of puzzles) {
    const say = (text: string): void => { out.push(`${p.glyph}: ${text}`); };
    if (glyphs.has(p.glyph)) say('is there twice');
    glyphs.add(p.glyph);
    const count = strokes(p.glyph);
    if (count === null) { say('has no stroke data'); continue; }
    if (!words.get(p.word)?.includes(p.glyph)) say(`the word ${p.word} does not hold it`);
    const byId = new Map(p.pieces.map(x => [x.id, x]));
    if (byId.size !== p.pieces.length) say('two pieces share an id');
    for (const x of p.pieces) {
      const n = strokes(x.from);
      if (n === null) say(`piece ${x.id}: no stroke data for ${x.from}`);
      else if (!x.strokes.length || x.strokes.some(i => !Number.isInteger(i) || i < 0 || i >= n)) say(`piece ${x.id}: a stroke out of bounds`);
      if (new Set(x.strokes).size !== x.strokes.length) say(`piece ${x.id}: a stroke twice`);
      if (!x.part) say(`piece ${x.id}: no part name`);
    }
    const slots = p.slots.map(s => s.id);
    if (new Set(slots).size !== slots.length || slots.length < 2) say('slots must be at least two, each once');
    for (const s of p.slots) if (s.rect.some(v => v < 0 || v > 1) || s.rect[0] + s.rect[2] > 1 || s.rect[1] + s.rect[3] > 1) say(`slot ${s.id}: outside the frame`);
    if (!p.acceptedLayouts.length) say('has no solution');
    const seen = new Set<string>();
    for (const a of p.acceptedLayouts) {
      const used = slots.map(s => byId.get(a[s]));
      if (Object.keys(a).length !== slots.length || used.some(x => !x)) { say(`a layout does not fill each slot with a piece`); continue; }
      const key = slots.map(s => a[s]).join();
      if (seen.has(key)) say('a layout is listed twice');
      seen.add(key);
      if (used.some(x => x!.from !== p.glyph)) say('a solution uses a piece of another character');
      const covered = used.flatMap(x => x!.strokes);
      if (new Set(covered).size !== covered.length) say('the pieces of a solution overlap');
      if (new Set(covered).size !== count) say(`a solution covers ${new Set(covered).size} of ${count} strokes`);
    }
    // Two pieces that are the same part of the glyph must be able to trade places.
    const own = p.pieces.filter(x => x.from === p.glyph);
    for (const x of own) for (const y of own) {
      if (x.id >= y.id || x.part !== y.part) continue;
      if (x.strokes.length !== y.strokes.length) say(`pieces ${x.id} and ${y.id} are called the same and differ in strokes`);
      for (const a of p.acceptedLayouts) {
        const traded = Object.fromEntries(Object.entries(a).map(([s, id]) => [s, id === x.id ? y.id : id === y.id ? x.id : id]));
        if (!p.acceptedLayouts.some(b => slots.every(s => b[s] === traded[s]))) say(`pieces ${x.id} and ${y.id} cannot trade places`);
      }
    }
    if (p.mnemonic?.kind !== 'visual mnemonic' || !p.mnemonic.vi || !p.mnemonic.en) say('the memory picture must be labelled a visual mnemonic, in both languages');
    const options = [p.again.right, ...p.again.others];
    if (new Set(options).size !== options.length || options.length < 3 || options.includes(p.glyph)) say('the second question needs three different other characters');
    for (const ch of options) if (strokes(ch) === null) say(`no stroke data for ${ch}`);
    if (!p.pieces.some(x => x.part === p.again.part && x.from === p.glyph)) say(`${p.again.part} is no part of it`);
  }
  return out;
}
