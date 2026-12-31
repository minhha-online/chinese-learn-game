// Steps with four things in a row, for the stages of Land 2: listen and go to the picture that fits (T10), or read a wish and take it
// to the right one (T6). Each stage gives them its own scenery.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { WIDE, byEar, type Heard, type Spot } from '../play/craft';
import { readable } from '../play/listen';
import { V, nextRound, paint, q, solved, type Focus, type Step, type Target } from '../play/play';
import { show } from '../play/props';
import { both } from '../play/text';
import { ROOM } from '../play/views';
import { clearCloth, type Thing } from '../world/picnic';
import { burst } from '../world/scene';
import { craft } from './feast';
import { later, place } from './picnic';
import { hears } from './shop';

const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];
/** Four things side by side, a scene with people, and the end of a chapter. */
export const FOUR: Focus = { ...WIDE, y: 1.5, d: 12.4, tall: { y: .8, d: 21 } };
export const LONG: Focus = { ...ROOM, y: 1.55, d: 9.2, tall: { y: .05, d: 14.5 } };
export const END_VIEW: Focus = { ...ROOM, y: 1.6, d: 9.4, tall: { y: .15, d: 14.2 } };
/** Where the four stand. */
export const FROM = [-4.2, -1.4, 1.4, 4.2] as const;

/** One of four things in a row. is: what it shows, for somebody who went to it by mistake. */
export interface Row { [id: string]: { x: number; is: Both; put: (x: number) => void } }
/** A line for the ear, short or in full, and the picture it fits. */
export interface Call { need: string; words: string[]; short: string; full: string; meant: Both }
export const one = (i: number, what: Thing, is: Both, size = .9): Row[string] => ({ x: FROM[i], put: x => show(what, x, .1, size), is });

/** Four pictures and a line for the ear: which one does it fit? */
export function fourByEar(o: { row: Row; calls: Call[]; next: string; say: Both; after: Both; label: Both; button: Both; next1: Both; stand: () => void; name: Both }): Step {
  const lay = (): void => { clearCloth(); for (const s of Object.values(o.row)) s.put(s.x); o.stand(); };
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: [...new Set(o.calls.flatMap(c => c.words))], from: [2.8, 4.8], folk: [], next: o.next, watch: FOUR, enter: lay, calm: lay,
    spots: Object.fromEntries(Object.entries(o.row).map(([k, { x }]): [string, Spot] => [k, { x, z: 1, y: 3.3, button: o.button }])), say: o.say, after: () => o.after,
    rounds: () => o.calls.map((c): Heard => ({ line: hears(c.short, c.full), need: c.need, words: c.words, win: () => sfx.good(), next: o.next1, wrong: id => both(o.row[id].is, c.meant) })),
  });
  return readable(Object.assign(s, { label: o.label, name: () => o.name }));
}

/** One written wish, and who or what it is for. win: what stays in the picture from then on. */
export interface Wish { line: string; words: string[]; need: string; meant: Both; win: () => void; said: Both }
export interface Place { x: number; put: () => void; is: Both; button: Both }
/** Reading (T6): a wish stands there in Chinese only, and the player takes it to the right one of four places. What was given stays given after a slip.
 *  stand: what else is in the scene in round r. */
export function assign(o: { who: Step['who']; name: Both; label: Both; words: string[]; spots: Record<string, Place>; wishes: Wish[]; next: string; say: Both; after: Both; stand?: (r: number) => void }): Step {
  let r = 0, still = false;
  const lay = (): void => { clearCloth(); for (const s of Object.values(o.spots)) s.put(); o.wishes.slice(0, r).forEach(w => w.win()); o.stand?.(r); };
  const target = ([id, s]: [string, Place]): Target => {
    const w = o.wishes[r], here = { x: s.x, z: 1, reach: 1.3, y: 3.3, id, words: w.words, button: s.button };
    if (id !== w.need) return { ...here, no: both(s.is, w.meant), act: () => burst(s.x, 1.4, .8, 16, GREY) };
    return { ...here, act: () => {
      w.win(); burst(s.x, 1.4, .8, 28, GOLD);
      if (r === o.wishes.length - 1) { solved(lineOf(w.line)); return; }
      still = true; nextRound(w.said); say(lineOf(w.line)); q.t = -2.2; later(2.2, () => { still = false; r++; lay(); place(2.8, 4.8); q.look = 0; paint(); });
    } };
  };
  return {
    who: o.who, name: () => o.name, label: o.label, kind: 'T6', words: o.words, next: o.next, after: o.after, max: 4, apart: true, watch: () => FOUR, at: () => ({ x: FROM[0], z: 1 }),
    get line() { return lineOf(o.wishes[r]?.line ?? o.wishes[0].line); },
    get film() { return q.done ? undefined : () => ({ zh: [lineOf(o.wishes[r].line)], open: false }); },
    say: o.say, enter: () => { r = 0; still = false; place(2.8, 4.8); q.look = 0; lay(); }, go: () => still ? [] : Object.entries(o.spots).map(target),
  };
}
