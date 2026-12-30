// Boards that lost their writing, given back one after the other from memory: Missing Piece (T12) and Disappearing Ink (T8).
import { say } from '../audio';
import { masked } from '../game/mask';
import type { Both } from '../game/types';
import { putBoard } from '../world/scene';
import { T, me, q, type Step } from './play';

/** hz: the text on the board, whole. at: which of its characters are written. caption: what it means. line: what is said when it is whole. */
export interface Hole { hz: string; at: number | number[]; caption: Both; line?: string; id?: string }
/** only: the strokes that are gone, for characters of which a part is left. fade: the ink shows for a moment first (T8).
 *  trace: each character is written over its guide first, as practice, and then from memory (T8). hide: the other boards do not show a character that is being written now. */
export interface Mending { who: Step['who']; words: string[]; ids?: Record<string, string>; holes: Hole[]; only?: Record<string, number[]>; next: string; say: (at: number) => Both; after: Both; fade?: boolean; trace?: boolean; hide?: boolean; onWhole?: (at: number) => void; done?: () => void }

/** A step that mends boards standing side by side. */
export function mend(o: Mending): Step {
  const n = o.holes.length, X = (i: number): number => (i - (n - 1) / 2) * 2.7, Z = -.6;
  const cells = o.holes.flatMap((h, i) => [h.at].flat().map((k, j, l) => ({ i, ch: [...h.hz][k], last: j === l.length - 1 }))), on = (): number => cells[q.pad?.at ?? 0].i;
  /** Shows board i with this many of all the characters written. */
  const show = (i: number, written: number): void => {
    const h = o.holes[i], chars = [...h.hz], gone = cells.filter((c, k) => c.i === i && k >= written).map(c => c.ch), part = o.only?.[gone[0]], rest = !!part && chars.length === 1 && !o.fade;
    const now = o.hide ? cells[written]?.i : undefined, need = now === undefined || now === i ? [] : cells.filter(c => c.i === now).map(c => c.ch);
    putBoard(i, { hz: rest ? h.hz : masked(chars.map(c => gone.includes(c) || o.fade && gone.length ? '□' : c).join(''), need), missing: rest ? part : undefined, caption: T(h.caption) }, X(i), Z, X(i), 8);
  };
  return {
    who: o.who, kind: o.fade || o.trace ? 'T8' : 'T12', words: o.words, ids: o.ids, next: o.next, aside: true, at: () => ({ x: 0, z: Z }),
    focus: () => ({ x: q.done ? 0 : X(on()), y: 1.75, z: Z, d: q.done ? 11.6 : 6.2, side: .2, yaw: 0, pitch: .12, tall: { d: q.done ? 13 : 6 } }),
    enter: () => { Object.assign(me, { x: 7.4, z: 1.6, r: Math.PI, goal: null }); o.holes.forEach((_, i) => show(i, 0)); },
    say: () => q.done ? o.after : o.say(on()),
    pad: {
      text: cells.map(c => c.ch).join(''), rounds: o.trace ? ['trace', 'blank'] : [o.fade ? 'fade' : 'blank'], get only() { return o.only; }, splash: () => ({ x: X(on()), z: Z }),
      onStroke: part => { const k = Math.round(part * cells.length); if (Math.abs(part * cells.length - k) > .1) return; /* only the guide round */ const { i, last } = cells[k - 1], h = o.holes[i]; if (o.hide) o.holes.forEach((_, j) => show(j, k)); else show(i, k); if (last) { say(h.line ?? h.hz, false, h.id ?? o.ids?.[h.line ?? h.hz]); o.onWhole?.(i); } if (k === cells.length) o.done?.(); },
    },
  };
}
