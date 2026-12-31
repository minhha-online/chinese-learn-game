// Do As I Say (T6): the player builds an order in Chinese, one board after the other, and Pigsy does exactly that.
import { recorded, say, sfx } from '../audio';
import { shuffle } from '../game/math';
import { slips } from '../game/order';
import type { Both } from '../game/types';
import { burst, clearProps, putBoard } from '../world/scene';
import { WIDE, start, type Craft } from './craft';
import { V, nextRound, paint, q, rng, solved, type Step, type Target } from './play';

/** slots: the boards to choose from, one row after the other. want: the order that is needed. line: the whole order as it is said.
 *  does: what Pigsy does with any order, right or wrong. gag: what the game says of a wrong one. */
export interface Errand { slots: string[][]; want: string[]; line: string; say: Both; does: (got: string[], right: boolean) => void; gag: (got: string[]) => Both; said?: Both; /** The word a wrong board of each row is about, when a board holds more than that word. */ about?: string[]; /** Boards that are as right as the one in want, as 但 is for 但是. */ same?: Record<string, string> }
/** Seconds an order is watched before the next one. */
const SHOW = 3;

/** A step in which Pigsy obeys. */
export function order(c: Craft, o: { who: Step['who']; words: string[]; rounds: Errand[]; next: string; after: Both; /** A slip is about the whole word of a slot (and the order, if that is a word too), not about each of its characters. */ whole?: boolean }): Step {
  let r = 0, got: string[] = [], choices: string[] = [], still = false;
  const X = (i: number): number => (i - (choices.length - 1) / 2) * 3.1, Z = .4;
  const phrase = (): void => putBoard(3, { hz: got.join('') + '□'.repeat(o.rounds[r].slots.length - got.length) }, 0, -2.6, 0, 9, 2.35);
  const lay = (): void => { clearProps(); q.gone = []; choices = shuffle(o.rounds[r].slots[got.length], rng); choices.forEach((ch, i) => putBoard(i, { hz: ch }, X(i), Z - .7, X(i), 9)); phrase(); };
  const again = (): void => { got = []; still = false; c.settle(); lay(); start(c); };
  /** Everyone looks at Pigsy: the boards go, but for the order itself. */
  const obey = (right: boolean): void => { clearProps(); phrase(); c.place(-3.3, 3.4); o.rounds[r].does(got, right); };
  const target = (ch: string, i: number): Target => {
    const e = o.rounds[r], fits = (x: string, k: number): boolean => (e.same?.[x] ?? x) === e.want[k], n = got.length, at = { x: X(i), z: Z, reach: 1.25, y: 3.4, id: ch, button: V('Chọn chữ này', 'Take this one') }, now = [...got, ch];
    if (n < e.slots.length - 1) return { ...at, poor: !fits(ch, n) || got.some((x, k) => !fits(x, k)), act: () => { got = now; if (recorded(ch)) say(ch); sfx.good(); burst(at.x, 1.8, Z, 14, [0xffc23a, 0xfff1cf]); lay(); start(c); paint(); } };
    if (now.every(fits)) return { ...at, act: () => {
      got = now; obey(true);
      if (r === o.rounds.length - 1) { solved(e.line); return; }
      still = true; nextRound(e.said ?? V('Hắn làm đúng y như bạn nói! Lệnh tiếp theo.', 'He did just what you said! Next order.')); say(e.line); q.t = -SHOW; c.later(SHOW, () => { r++; again(); });
    } };
    return { ...at, words: o.whole ? [...(e.about ?? e.want).filter((_, i) => !fits(now[i], i)), ...o.words.includes(e.line) ? [e.line] : []] : slips(now, e.want), no: e.gag(now), act: () => { got = now; still = true; obey(false); c.later(SHOW, again); } };
  };
  return {
    who: o.who, kind: 'T6', words: o.words, next: o.next, after: o.after, apart: true, at: () => ({ x: 0, z: 0 }), watch: () => ({ ...WIDE, y: 2.3, pitch: .2, d: 12 }),
    say: () => { const s = o.rounds[r].say, zh = got.join(''); return zh && !still ? V(`${s.vi} Bạn đang nói: ${zh}...`, `${s.en} You are saying: ${zh}...`) : s; },
    enter: () => { r = 0; again(); }, go: () => still ? [] : choices.map(target),
  };
}
