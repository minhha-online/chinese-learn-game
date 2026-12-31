// Steps with four things in a row: listen and go to the picture that fits (T10), or read a notice and go to the one it fits (T6).
// A stage gives the scenery, and a host: what the meadow does for it.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { clearCloth, type Thing } from '../world/picnic';
import { burst } from '../world/scene';
import { byEar, type Craft, type Heard, type Spot } from './craft';
import { readable } from './listen';
import { V, nextRound, paint, q, solved, type Focus, type Step, type Target } from './play';
import { show } from './props';
import { both } from './text';
import { FOUR } from './views';

/** later and place as in any test; hears: the line for this player, short or in full. */
export type RowHost = Craft & { hears: (short: string, full: string) => string };
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];
/** Where the four stand. */
export const FROM = [-4.2, -1.4, 1.4, 4.2] as const;

export interface Row { [id: string]: { x: number; is: Both; put: (x: number) => void } }
export interface Call { need: string; words: string[]; short: string; full: string; meant: Both }
/** One of four things in a row. */
export const one = (i: number, what: Thing, vi: string, en: string, size = 1): Row[string] => ({ x: FROM[i], put: x => show(what, x, .1, size), is: V(vi, en) });

/** Four things in a row, and a line for one of them at a time. */
export interface Four { row: Row; calls: Call[]; next: string; say: Both; after: Both; label: Both; button: Both; next1: Both; stand: () => void; /** Who speaks. */ name: () => Both; watch: Focus }
export const hearFour = (c: RowHost, o: Four): Step => {
  const lay = (): void => { clearCloth(); for (const s of Object.values(o.row)) s.put(s.x); o.stand(); };
  const s = byEar(c, {
    who: 'villager', kind: 'T10', words: [...new Set(o.calls.flatMap(k => k.words))], from: [2.8, 4.8], folk: [], next: o.next, watch: o.watch,
    enter: lay, calm: lay,
    spots: Object.fromEntries(Object.entries(o.row).map(([k, { x }]): [string, Spot] => [k, { x, z: 1, y: 3.3, button: o.button }])),
    say: o.say, after: () => o.after,
    rounds: () => o.calls.map((k): Heard => ({ line: c.hears(k.short, k.full), need: k.need, words: k.words, win: () => sfx.good(), next: o.next1, wrong: id => both(o.row[id].is, k.meant) })),
  });
  return readable(Object.assign(s, { label: o.label, name: o.name }));
};

export interface Notice { line: string; words: string[]; need: string; meant: Both; said: Both }
/** Reading (T6): a notice stands there in Chinese only, and the player goes to the one of four things it fits. slip: what else a wrong one does. */
export const readTo = (c: Pick<RowHost, 'later' | 'place'>, o: { who: Step['who']; name: Both; label: Both; button: Both; words: string[]; row: Row; notices: Notice[]; next: string; say: Both; after: Both; stand?: () => void; slip?: () => void }): Step => {
  let r = 0, still = false;
  const lay = (): void => { clearCloth(); for (const s of Object.values(o.row)) s.put(s.x); o.stand?.(); };
  const target = ([id, s]: [string, Row[string]]): Target => {
    const n = o.notices[r], here = { x: s.x, z: 1, reach: 1.3, y: 3.3, id, words: n.words, button: o.button };
    if (id !== n.need) return { ...here, no: both(s.is, n.meant), act: () => { burst(s.x, 1.4, .8, 16, GREY); o.slip?.(); } };
    return { ...here, act: () => {
      burst(s.x, 1.4, .8, 28, GOLD); if (r === o.notices.length - 1) { solved(lineOf(n.line)); return; }
      still = true; nextRound(n.said); say(lineOf(n.line)); q.t = -2.2; c.later(2.2, () => { still = false; r++; lay(); c.place(2.8, 4.8); q.look = 0; paint(); });
    } };
  };
  return {
    who: o.who, name: () => o.name, label: o.label, kind: 'T6', words: o.words, next: o.next, after: o.after, max: 4, apart: true, watch: () => FOUR, at: () => ({ x: FROM[0], z: 1 }),
    get line() { return lineOf(o.notices[r]?.line ?? o.notices[0].line); },
    get film() { return q.done ? undefined : () => ({ zh: [lineOf(o.notices[r].line)], open: false }); },
    say: o.say, enter: () => { r = 0; still = false; c.place(2.8, 4.8); q.look = 0; lay(); }, go: () => still ? [] : Object.entries(o.row).map(target),
  };
};
