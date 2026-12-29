// Boards that lost their writing, given back one after the other from memory: Missing Piece (T12) and Disappearing Ink (T8).
import { say } from '../audio';
import type { Both } from '../game/types';
import { putBoard } from '../world/scene';
import { T, me, q, type Step } from './play';

/** hz: the text on the board, whole. at: which of its characters is written. caption: what it means. line: what is said when it is whole. */
export interface Hole { hz: string; at: number; caption: Both; line?: string }
/** only: the strokes that are gone, for characters of which a part is left. fade: the ink shows for a moment first (T8). */
export interface Mending { who: Step['who']; words: string[]; holes: Hole[]; only?: Record<string, number[]>; next: string; say: (at: number) => Both; after: Both; fade?: boolean; onWhole?: (at: number) => void; done?: () => void }

/** A step that mends boards standing side by side. */
export function mend(o: Mending): Step {
  const n = o.holes.length, X = (i: number): number => (i - (n - 1) / 2) * 2.7, Z = -.6, text = o.holes.map(h => [...h.hz][h.at]).join('');
  const show = (i: number, whole: boolean): void => {
    const h = o.holes[i], chars = [...h.hz], ch = chars[h.at], part = o.only?.[ch], one = chars.length === 1, rest = !!part && one && !o.fade;
    putBoard(i, { hz: whole || rest ? h.hz : chars.map(c => c === ch || o.fade ? '□' : c).join(''), missing: !whole && rest ? part : undefined, caption: T(h.caption) }, X(i), Z, X(i), 8);
  };
  return {
    who: o.who, kind: o.fade ? 'T8' : 'T12', words: o.words, next: o.next, aside: true, at: () => ({ x: 0, z: Z }),
    focus: () => { const i = q.done ? (n - 1) / 2 : q.pad?.at ?? 0; return { x: q.done ? 0 : X(i), y: 1.75, z: Z, d: q.done ? 11.6 : 6.2, side: .2, yaw: 0, pitch: .12, tall: { d: q.done ? 13 : 6 } }; },
    enter: () => { Object.assign(me, { x: 7.4, z: 1.6, r: Math.PI, goal: null }); o.holes.forEach((_, i) => show(i, false)); },
    say: () => q.done ? o.after : o.say(q.pad!.at),
    pad: { text, rounds: [o.fade ? 'fade' : 'blank'], only: o.only, splash: () => ({ x: X(q.pad?.at ?? 0), z: Z }), onStroke: part => { const i = Math.round(part * n) - 1; show(i, true); say(o.holes[i].line ?? o.holes[i].hz); o.onWhole?.(i); if (i === n - 1) o.done?.(); } },
  };
}
