// The Stuck Day: the hour, what each villager does at it, and what the Chinese says about it. Only the rules; src/stages/day.ts plays them.
import table from '../../data/stages/day_routines.json';

/** What a villager does. play: Little Sister at her bridge. */
export type Does = 'sleep' | 'up' | 'breakfast' | 'free' | 'work' | 'lunch' | 'dinner' | 'play';
export type Folk = 'ma' | 'ba' | 'ge' | 'jie' | 'di' | 'mei';
export const FOLK: readonly Folk[] = ['ma', 'ba', 'ge', 'jie', 'di', 'mei'];

/** Each one's day: from this hour on, they do this. Also the lines on the notice at their door. */
export const ROUTINES = table as unknown as Record<Folk, { day: [number, Does][]; notice: string[] }>;

/** The day the player can walk through, in hours, and its smallest step. */
export const DAWN = 6, NIGHT = 22, STOP = .5;

/** What someone does at an hour from 0 to 24. */
export function doesAt(who: Folk, h: number): Does { let now: Does = 'sleep'; for (const [from, does] of ROUTINES[who].day) if (h >= from) now = does; return now; }

/** The nearest half hour. */
export const toStop = (h: number): number => Math.round(h / STOP) * STOP;

const DIGIT: Record<string, number> = { 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
/** The hour of day a Chinese time names: 下午两点半 is 14.5. Without a part of the day it is the hour on the clock's face. Null when there is no time in it. */
export function readTime(zh: string): number | null {
  const m = /(早上|上午|中午|下午|晚上)?([一二两三四五六七八九十]+)点(半)?/.exec(zh); if (!m) return null;
  const n = [...m[2]].reduce((sum, c) => sum + DIGIT[c], 0), half = m[3] ? .5 : 0, part = m[1];
  if (part === '下午' || part === '中午' && n < 11) return (n === 12 ? 12 : n + 12) + half;
  if (part === '晚上') return (n === 12 ? 0 : n < 5 ? n : n + 12) + half;
  return n + half;
}

/** An hour on a clock's face, as digits: 14.5 is 2:30. */
export const digits = (h: number): string => `${Math.floor(h) % 12 || 12}:${h % 1 ? '30' : '00'}`;

/** A favour: whom to see, and what they must be doing. opening: only the moment they start work. */
export interface Visit { who: Folk; ok: Does[]; opening?: boolean }
/** The four favours that need the right hour. */
export const VISITS: Record<'tea' | 'paper' | 'fire' | 'glass', Visit> = {
  tea: { who: 'ma', ok: ['work'], opening: true },
  paper: { who: 'jie', ok: ['free', 'dinner'] },
  fire: { who: 'ge', ok: ['up', 'breakfast', 'free'] },
  glass: { who: 'mei', ok: ['play'] },
};
/** Can the favour be done at this hour? */
export function serves(v: Visit, h: number): boolean { return v.opening ? h === ROUTINES[v.who].day.find(([, d]) => v.ok.includes(d))![0] : v.ok.includes(doesAt(v.who, h)); }
/** Every half hour of the walkable day at which it can. */
export function windowOf(v: Visit): number[] { const out: number[] = []; for (let h = DAWN; h <= NIGHT; h += STOP) if (serves(v, h)) out.push(h); return out; }

/** Seconds a try costs: writing a character, walking to someone, reading a notice, one click of the sun. */
export interface Cost { write: number; walk: number; read: number; click: number }
/** Reading first: to the notice, then the sun goes straight to the nearest right hour. */
export function readingTakes(from: number, v: Visit, c: Cost): number { return c.walk + c.read + c.walk + c.write + c.walk + c.click * Math.min(...windowOf(v).map(h => Math.abs(h - from))) / STOP; }
/** Trying every half hour in one direction, stopping and asking at each, until one is right; from the end it goes back the other way. */
export function tryingTakes(from: number, v: Visit, later: boolean, c: Cost): number {
  let sum = c.walk, h = from, dir = later ? STOP : -STOP;
  if (serves(v, h)) return sum;
  for (let i = 0; i < 90; i++) { h += dir; if (h > NIGHT || h < DAWN) { dir = -dir; h = from + dir; } sum += 2 * c.walk + c.write + c.click; if (serves(v, h)) return sum; }
  return Infinity;
}

/** Light of an hour for setSky: -1 night, 0 dusk, 1 bright day. */
export function lightAt(h: number): number {
  const at: [number, number][] = [[0, -1], [5, -1], [6, -.05], [7, .3], [9, .8], [12, 1], [15, .85], [17, .4], [18.5, 0], [20, -.75], [21, -1], [24, -1]], i = Math.max(1, at.findIndex(([x]) => x >= h)), [a, p] = at[i - 1], [b, r] = at[i];
  return p + (r - p) * Math.min(1, Math.max(0, (h - a) / (b - a)));
}
/** Where the sun stands: across from -1 in the east to 1 in the west, up from 0 to 1; below 0 it has set. The moon goes the other half of the day. */
export function skyAt(h: number, moon = false): { across: number; up: number } { const a = ((moon ? (h + 24 - 18) % 24 : h - 6) / 12) * Math.PI; return { across: -Math.cos(a), up: Math.sin(a) }; }
