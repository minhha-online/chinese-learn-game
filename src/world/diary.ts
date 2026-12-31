// What stands in the old cook's kitchen in Stage 93 (design/stage-93-plan.md): the diary with its drop of water, the calendar, the pages, the letters and the dates on them.
// The meadow's own code (src/world/picnic.ts) puts it all out, and the room is the place 'kitchen' there. No picture carries a word that the player is about to hear or choose.
import * as THREE from 'three';
import { fill, scene } from './breakfast';
import { text } from './journey';
import { arrow, dot } from './lastbus';
import { C } from './models';
import { customer, glad, slab } from './prices';
import { line } from './tally';

/** The four pages of the diary's year. */
type Season = 'spring' | 'summer' | 'autumn' | 'winter';
/** What an entry about the station is about. */
type Era = 'walk' | 'train' | 'noline' | 'trees';
/** Where a thing sits in an interval. */
type Span = 'between' | 'among' | 'within' | 'late';
/** A picture for each sentence; the pages, the entries and the intervals grey (q…) and found (l…); a small scene over each sentence with a hole (seq…); and the things themselves. */
export type DiaryProp = `dy${'ticket' | 'favourite' | 'yearend' | 'monthend' | 'holiday' | 'nightly' | 'child' | 'memory' | 'century' | 'since' | 'then' | 'around' | 'wash' | 'tea' | 'friends' | 'crowd' | 'threedays' | 'book' | 'ten' | 'course'
  | `${'q' | 'l'}p${Season}` | `${'q' | 'l'}e${Era}` | `${'q' | 'l'}t${Span}` | `seq${'since' | 'then' | 'built' | 'days' | 'ten' | 'course' | 'friends'}` | `page${'late' | 'old' | 'blank'}` | `day${1 | 2 | 3}`
  | 'writedate' | 'opendiary' | 'tales' | 'recall' | 'before' | 'after' | 'between' | 'reply' | 'sent' | 'cal' | 'diary' | 'fish' | 'fishok' | 'flake' | 'halt'}`;

const WOODEN = 0xd0a874, FLAT = 0xa8a4b0, STEEL = 0xb8c2cc;
type Ctx = CanvasRenderingContext2D;
type Draw = (c: Ctx, w: number, h: number) => void;
const INK = '#3a2430', RED = '#d8342b', LEAF = '#2f9a4a', DIM = '#4c4860', GOLD = '#f2b52a', SKY = '#2f78c4', ROSE = '#d85a8a', WHITE = '#ffffff', WATER = '#5ab4e8', BROWN = '#8a5a34', NIGHT = '#26305c', GREY = '#8a96b0', STEELY = '#5a6478', CREAM = '#fff6e4', PAPER = '#f8ecd0', SKIN = '#f3c89c';

// ---- Small painted things -----------------------------------------------------------------------------------------------------------------
const who = (c: Ctx, x: number, y: number, r: number, coat = SKY, hair = INK): void => { customer(c, x, y, r, coat, hair); glad(c, x, y, r); };
/** A sheet of paper with a coloured head. */
const paper = (c: Ctx, x: number, y: number, w: number, h: number, head: string, body = WHITE): void => { slab(c, x, y, w, h, 4, body); slab(c, x, y, w, h * .2, 4, head); };
const rows = (c: Ctx, x: number, y: number, w: number, h: number, n: number, col = GREY): void => { for (let i = 0; i < n; i++) line(c, col, h * .05, [x, y + h * i / n], [x + w * (i % 2 ? .7 : 1), y + h * i / n]); };
/** An open book with a red ribbon. */
const book = (c: Ctx, x: number, y: number, w: number, h: number, page = PAPER): void => { slab(c, x - w / 2 - h * .05, y - h / 2 - h * .05, w + h * .1, h * 1.1, 6, BROWN); slab(c, x - w / 2, y - h / 2, w / 2, h, 3, page); slab(c, x, y - h / 2, w / 2, h, 3, page); line(c, BROWN, h * .03, [x, y - h / 2], [x, y + h / 2]); for (const s of [-1, 1]) rows(c, x + (s < 0 ? -w * .44 : w * .07), y - h * .28, w * .36, h * .7, 4); line(c, RED, h * .06, [x + w * .12, y - h * .5], [x + w * .12, y + h * .64]); };
/** One drop of water. */
const drop = (c: Ctx, x: number, y: number, r: number): void => { c.fillStyle = WATER; c.beginPath(); c.moveTo(x, y - r * 1.9); c.quadraticCurveTo(x + r * 1.5, y, x, y + r); c.quadraticCurveTo(x - r * 1.5, y, x, y - r * 1.9); c.fill(); dot(c, x - r * .3, y, r * .25, WHITE); };
/** A fish as a child draws it: a body, a tail and an eye. tail: how far the tail is moved from the body. */
const fish = (c: Ctx, x: number, y: number, r: number, tail = 0, col = '#e8804a'): void => { c.strokeStyle = col; c.lineWidth = r * .16; c.beginPath(); c.ellipse(x, y, r, r * .55, 0, 0, 7); c.stroke(); line(c, col, r * .16, [x + r + tail, y + tail * .5], [x + r * 1.55 + tail, y - r * .5 + tail * .5], [x + r * 1.55 + tail, y + r * .5 + tail * .5], [x + r + tail, y + tail * .5]); dot(c, x - r * .5, y - r * .1, r * .1, col); };
const moon = (c: Ctx, x: number, y: number, r: number, sky: string): void => { dot(c, x, y, r, '#f6e08a'); dot(c, x + r * .5, y - r * .25, r * .85, sky); };
const sun = (c: Ctx, x: number, y: number, r: number, col = GOLD): void => { dot(c, x, y, r, col); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(c, col, r * .2, [x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3], [x + Math.cos(a) * r * 1.75, y + Math.sin(a) * r * 1.75]); } };
const clock = (c: Ctx, x: number, y: number, r: number, hour: number, min: number): void => { dot(c, x, y, r, INK); dot(c, x, y, r * .86, WHITE); const hand = (a: number, l: number, w: number): void => line(c, INK, w, [x, y], [x + Math.sin(a) * l, y - Math.cos(a) * l]); hand(hour * .5236 + min * .0087, r * .45, r * .16); hand(min * .1047, r * .7, r * .1); };
const leaf = (c: Ctx, x: number, y: number, r: number, col: string): void => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r, r * .55, -.7, 0, 7); c.fill(); line(c, BROWN, r * .14, [x - r * .7, y + r * .6], [x + r * .5, y - r * .4]); };
const flake = (c: Ctx, x: number, y: number, r: number, col = SKY): void => { for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; line(c, col, r * .14, [x, y], [X, Y]); for (const s of [-1, 1]) line(c, col, r * .1, [x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6], [x + Math.cos(a + s * .35) * r * .88, y + Math.sin(a + s * .35) * r * .88]); } };
const blossom = (c: Ctx, x: number, y: number, r: number, col = '#f7a8c4', heart = GOLD): void => { for (let i = 0; i < 5; i++) { const a = i * 1.2566; dot(c, x + Math.cos(a) * r, y + Math.sin(a) * r, r * .72, col); } dot(c, x, y, r * .5, heart); };
const tree = (c: Ctx, x: number, y: number, h: number, col = LEAF): void => { slab(c, x - h * .06, y - h * .45, h * .12, h * .45, 0, BROWN); dot(c, x, y - h * .62, h * .3, col); };
const house = (c: Ctx, x: number, y: number, w: number, h: number, roof = RED, wall = '#f6e2c0'): void => { c.fillStyle = roof; c.beginPath(); c.moveTo(x - w * .1, y + h * .4); c.lineTo(x + w / 2, y); c.lineTo(x + w * 1.1, y + h * .4); c.fill(); slab(c, x, y + h * .38, w, h * .62, 0, wall); slab(c, x + w * .36, y + h * .62, w * .28, h * .38, 0, BROWN); };
const station = (c: Ctx, x: number, y: number, w: number, h: number): void => { slab(c, x, y + h * .28, w, h * .72, 2, '#f6e2c0'); slab(c, x - w * .08, y + h * .16, w * 1.16, h * .16, 3, SKY); clock(c, x + w * .5, y + h * .1, h * .14, 3, 0); for (const k of [.12, .66]) slab(c, x + w * k, y + h * .46, w * .22, h * .24, 2, '#bfe0f6'); slab(c, x + w * .4, y + h * .6, w * .2, h * .4, 2, BROWN); };
const train = (c: Ctx, x: number, y: number, w: number, h: number): void => { slab(c, x, y, w * .72, h, h * .2, RED); slab(c, x + w * .72, y + h * .2, w * .28, h * .8, h * .3, RED); for (const k of [.06, .3, .54]) slab(c, x + w * k, y + h * .2, w * .16, h * .34, 2, '#e6f2fb'); for (const k of [.16, .46, .82]) dot(c, x + w * k, y + h, h * .2, INK); };
const envelope = (c: Ctx, x: number, y: number, w: number, h: number, body = WHITE): void => { slab(c, x, y, w, h, 3, body); line(c, GREY, h * .05, [x, y], [x + w / 2, y + h * .56], [x + w, y]); };
/** A square of a calendar with a date painted on it in figures. */
const leafDate = (c: Ctx, x: number, y: number, w: number, h: number, month: number, day: number, head = RED): void => { paper(c, x, y, w, h, head); text(c, `${month}月`, x + w / 2, y + h * .1, h * .16, WHITE); text(c, `${day}`, x + w / 2, y + h * .62, h * .46, INK); };
/** A calendar page: a head and a grid of days, some of them ringed. */
const month = (c: Ctx, x: number, y: number, w: number, h: number, head: string, ring: readonly number[] = []): void => { paper(c, x, y, w, h, head); for (let i = 0; i < 20; i++) { const X = x + w * (.12 + (i % 5) * .19), Y = y + h * (.34 + Math.floor(i / 5) * .17); dot(c, X, Y, h * .035, GREY); if (ring.includes(i)) { c.strokeStyle = RED; c.lineWidth = h * .025; c.beginPath(); c.arc(X, Y, h * .075, 0, 7); c.stroke(); } } };
const bubble = (c: Ctx, x: number, y: number, w: number, h: number, tip = -1): void => { slab(c, x, y, w, h, h * .3, WHITE); c.fillStyle = WHITE; c.beginPath(); c.moveTo(x + w * (.5 + tip * .28), y + h * .9); c.lineTo(x + w * (.5 + tip * .44), y + h * 1.3); c.lineTo(x + w * (.5 + tip * .08), y + h * .9); c.fill(); };
const firecracker = (c: Ctx, x: number, y: number, r: number): void => { line(c, BROWN, r * .14, [x, y - r * 2], [x, y - r]); slab(c, x - r * .5, y - r, r, r * 2, r * .2, RED); slab(c, x - r * .55, y - r * .9, r * 1.1, r * .24, 2, GOLD); slab(c, x - r * .55, y + r * .66, r * 1.1, r * .24, 2, GOLD); };
const stamp = (c: Ctx, x: number, y: number, w: number, h: number, col: string, pic: string): void => { slab(c, x, y, w, h, 2, col); slab(c, x + w * .12, y + h * .12, w * .76, h * .76, 1, pic); dot(c, x + w / 2, y + h / 2, w * .2, col); };
const bowl = (c: Ctx, x: number, y: number, r: number, col: string): void => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI); c.fill(); slab(c, x - r, y - r * .14, r * 2, r * .2, 2, col); };

// ---- The boards of the pages, the entries and the intervals -------------------------------------------------------------------------------
const board = (k: string, on: boolean, draw: Draw): THREE.Group => scene(`vtdy${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => { fill(c, w, h, on ? '#fff0d0' : '#eceaf2'); draw(c, w, h); });
const season = (k: Season, on: boolean): THREE.Group => board('p' + k, on, (c, w, h) => {
  slab(c, w * .08, h * .1, w * .84, h * .8, 6, on ? PAPER : '#dedbe6');
  if (k === 'spring') { line(c, on ? BROWN : DIM, h * .05, [w * .14, h * .72], [w * .5, h * .56], [w * .86, h * .42]); for (const [x, y] of [[.28, .5], [.5, .4], [.72, .3]]) blossom(c, w * x, h * y, h * .09, on ? undefined : DIM, on ? undefined : PAPER); }
  if (k === 'summer') { sun(c, w * .5, h * .4, h * .18, on ? undefined : DIM); slab(c, w * .12, h * .68, w * .76, h * .18, 0, on ? WATER : '#a8a4b8'); }
  if (k === 'autumn') { for (const [x, y, col] of [[.28, .34, '#f2a01c'], [.6, .5, '#f6c62c'], [.4, .7, '#d8703a'], [.74, .28, '#f6c62c']] as const) leaf(c, w * x, h * y, h * .13, on ? col : DIM); }
  if (k === 'winter') { flake(c, w * .36, h * .42, h * .2, on ? SKY : DIM); flake(c, w * .68, h * .58, h * .14, on ? SKY : DIM); }
});
const era = (k: Era, on: boolean): THREE.Group => board('e' + k, on, (c, w, h) => {
  slab(c, 0, h * .8, w, h * .2, 0, on ? '#c8e0a0' : '#cfcbd8');
  if (k === 'walk') { who(c, w * .3, h * .36, h * .14, on ? SKY : DIM); line(c, INK, h * .05, [w * .28, h * .66], [w * .2, h * .86]); line(c, INK, h * .05, [w * .34, h * .66], [w * .44, h * .84]); envelope(c, w * .54, h * .5, w * .3, h * .2); }
  if (k === 'train') { train(c, w * .1, h * .4, w * .8, h * .34); envelope(c, w * .36, h * .1, w * .28, h * .18); }
  if (k === 'noline') { house(c, w * .12, h * .46, w * .26, h * .34, on ? RED : DIM); tree(c, w * .66, h * .8, h * .5, on ? LEAF : DIM); tree(c, w * .84, h * .8, h * .34, on ? LEAF : DIM); text(c, '✕', w * .5, h * .24, h * .26, on ? RED : DIM); station(c, w * .42, h * .42, w * .16, h * .3); line(c, on ? RED : DIM, h * .05, [w * .4, h * .46], [w * .6, h * .76]); }
  if (k === 'trees') { station(c, w * .34, h * .28, w * .32, h * .5); tree(c, w * .14, h * .82, h * .62, on ? LEAF : DIM); tree(c, w * .86, h * .82, h * .62, on ? LEAF : DIM); }
});
/** A line of days with its two ends marked. */
const ruler = (c: Ctx, w: number, h: number, on: boolean): void => { line(c, on ? INK : DIM, h * .04, [w * .08, h * .7], [w * .92, h * .7]); for (let i = 0; i < 8; i++) line(c, on ? INK : DIM, h * .025, [w * (.1 + i * .114), h * .65], [w * (.1 + i * .114), h * .75]); for (const x of [.22, .78]) { line(c, on ? RED : DIM, h * .05, [w * x, h * .7], [w * x, h * .28]); slab(c, w * x, h * .26, w * .1, h * .12, 1, on ? RED : DIM); } };
const span = (k: Span, on: boolean): THREE.Group => board('t' + k, on, (c, w, h) => {
  if (k === 'between') { ruler(c, w, h, on); envelope(c, w * .38, h * .4, w * .24, h * .2, on ? WHITE : '#d8d4e2'); }
  if (k === 'among') { book(c, w * .5, h * .5, w * .74, h * .66, on ? PAPER : '#dedbe6'); fish(c, w * .62, h * .5, h * .12, 0, on ? '#e8804a' : DIM); }
  if (k === 'within') { envelope(c, w * .1, h * .3, w * .3, h * .24, on ? WHITE : '#d8d4e2'); for (let i = 0; i < 3; i++) slab(c, w * (.48 + i * .16), h * .34, w * .12, h * .18, 2, on ? LEAF : DIM); arrow(c, on ? SKY : DIM, h * .05, w * .14, h * .74, w * .9, h * .74); }
  if (k === 'late') { month(c, w * .08, h * .14, w * .48, h * .72, on ? RED : DIM, [6]); arrow(c, on ? RED : DIM, h * .05, w * .24, h * .56, w * .64, h * .56); envelope(c, w * .66, h * .4, w * .26, h * .22, on ? WHITE : '#d8d4e2'); text(c, '?', w * .79, h * .28, h * .2, on ? RED : DIM); }
});

// ---- The pictures, one for each sentence -----------------------------------------------------------------------------------------------------
const picture = (k: string, back: string, draw: Draw) => (): THREE.Group => scene('vtdy' + k, WOODEN, C.gold, (c, w, h) => { fill(c, w, h, back); draw(c, w, h); });
const small = (k: string, draw: Draw) => picture('seq' + k, CREAM, draw);
/** The page of the old entry, the page written years later, and a page with nothing stuck on it. */
const page = (k: 'late' | 'old' | 'blank'): THREE.Group => scene('vtdypage' + k, WOODEN, C.gold, (c, w, h) => {
  fill(c, w, h, '#e6eef6'); slab(c, w * .1, h * .06, w * .8, h * .88, 6, k === 'late' ? WHITE : '#eed9a4'); rows(c, w * .18, h * .46, w * .5, h * .42, 5, k === 'late' ? SKY : BROWN);
  if (k === 'old') { stamp(c, w * .62, h * .12, w * .2, h * .28, '#b8704a', '#e8d0a0'); c.strokeStyle = BROWN; c.lineWidth = h * .015; c.beginPath(); c.arc(w * .6, h * .36, h * .12, 0, 7); c.stroke(); drop(c, w * .22, h * .3, h * .045); }
  if (k === 'late') { stamp(c, w * .62, h * .12, w * .2, h * .28, SKY, '#e6f2fb'); who(c, w * .3, h * .24, h * .11, ROSE, '#a8a4b0'); }
});

const MADE: Record<DiaryProp, () => THREE.Group> = {
  dyticket: picture('ticket', '#dcecf8', (c, w, h) => { slab(c, w * .08, h * .24, w * .84, h * .52, 8, WHITE); slab(c, w * .08, h * .24, w * .84, h * .14, 8, SKY); c.fillStyle = WHITE; c.beginPath(); c.moveTo(w * .14, h * .34); c.lineTo(w * .3, h * .31); c.lineTo(w * .14, h * .27); c.fill(); rows(c, w * .14, h * .48, w * .28, h * .26, 3); month(c, w * .52, h * .42, w * .32, h * .3, RED); c.strokeStyle = RED; c.lineWidth = h * .03; c.beginPath(); c.ellipse(w * .68, h * .58, w * .2, h * .22, 0, 0, 7); c.stroke(); }),
  dyfavourite: picture('favourite', '#fdeef4', (c, w, h) => { who(c, w * .2, h * .6, h * .17, ROSE); bubble(c, w * .34, h * .1, w * .62, h * .52); for (let i = 0; i < 6; i++) { const x = w * (.39 + (i % 3) * .19), y = h * (.16 + Math.floor(i / 3) * .23); slab(c, x, y, w * .14, h * .18, 2, [GOLD, ROSE, LEAF, SKY, RED, GREY][i]); slab(c, x + w * .015, y + h * .05, w * .11, h * .11, 1, WHITE); } text(c, '♥', w * .9, h * .72, h * .26, RED); }),
  dyyearend: picture('yearend', '#dcecf8', (c, w, h) => { month(c, w * .06, h * .16, w * .42, h * .68, SKY, [19]); flake(c, w * .14, h * .12, h * .08); slab(c, w * .58, h * .42, w * .32, h * .4, 6, BROWN); slab(c, w * .66, h * .32, w * .16, h * .12, 3, INK); slab(c, w * .58, h * .56, w * .32, h * .06, 0, GOLD); for (const x of [.56, .74, .9]) flake(c, w * x, h * .18, h * .06); }),
  dymonthend: picture('monthend', '#fff0d8', (c, w, h) => { month(c, w * .08, h * .12, w * .5, h * .76, RED, [17, 18, 19]); slab(c, w * .66, h * .46, w * .26, h * .34, 5, BROWN); slab(c, w * .73, h * .36, w * .12, h * .12, 3, INK); arrow(c, LEAF, h * .05, w * .64, h * .26, w * .94, h * .26); }),
  dyholiday: picture('holiday', '#fde4d4', (c, w, h) => { month(c, w * .28, h * .14, w * .44, h * .72, RED, [13]); firecracker(c, w * .14, h * .5, h * .14); firecracker(c, w * .86, h * .5, h * .14); for (const [x, y] of [[.36, .06], [.64, .08], [.5, .95]]) dot(c, w * x, h * y, h * .03, GOLD); }),
  dynightly: picture('nightly', NIGHT, (c, w, h) => { moon(c, w * .84, h * .2, h * .12, NIGHT); for (const [x, y] of [[.66, .12], [.92, .44], [.6, .3]]) dot(c, w * x, h * y, h * .018, WHITE); who(c, w * .3, h * .34, h * .15, ROSE); book(c, w * .42, h * .76, w * .42, h * .24); line(c, GOLD, h * .035, [w * .56, h * .74], [w * .68, h * .56]); }),
  dychild: picture('child', '#d4eefb', (c, w, h) => { sun(c, w * .86, h * .18, h * .09); slab(c, 0, h * .82, w, h * .18, 0, '#9fd08a'); who(c, w * .24, h * .46, h * .14, GOLD); line(c, INK, h * .012, [w * .34, h * .62], [w * .6, h * .26]); c.fillStyle = RED; c.beginPath(); c.moveTo(w * .64, h * .08); c.lineTo(w * .74, h * .24); c.lineTo(w * .62, h * .42); c.lineTo(w * .52, h * .24); c.fill(); line(c, RED, h * .02, [w * .62, h * .42], [w * .68, h * .54], [w * .64, h * .66]); tree(c, w * .86, h * .84, h * .42); }),
  dymemory: picture('memory', '#fdeedc', (c, w, h) => { who(c, w * .2, h * .6, h * .16, SKY, '#a8a4b0'); bubble(c, w * .34, h * .08, w * .6, h * .62); slab(c, w * .42, h * .16, w * .44, h * .44, 3, BROWN); slab(c, w * .45, h * .2, w * .38, h * .36, 1, '#d4eefb'); who(c, w * .55, h * .34, h * .07, ROSE); who(c, w * .73, h * .34, h * .07, LEAF); text(c, '♥', w * .64, h * .24, h * .12, RED); }),
  dycentury: picture('century', '#e4ecf8', (c, w, h) => { dot(c, w * .7, h * .48, h * .34, WATER); c.strokeStyle = WHITE; c.lineWidth = h * .02; for (const k of [.12, .26]) { c.beginPath(); c.ellipse(w * .7, h * .48, h * k, h * .34, 0, 0, 7); c.stroke(); } line(c, WHITE, h * .02, [w * .7 - h * .34, h * .48], [w * .7 + h * .34, h * .48]); slab(c, w * .12, h * .2, w * .24, h * .62, 8, INK); slab(c, w * .14, h * .27, w * .2, h * .46, 2, '#bfe0f6'); for (const y of [.36, .5]) arrow(c, GOLD, h * .03, w * .38, h * y, w * .48, h * y); }),
  dysince: picture('since', '#e2f0dc', (c, w, h) => { slab(c, 0, h * .82, w, h * .18, 0, '#b8c0c8'); who(c, w * .24, h * .32, h * .15, RED); line(c, INK, h * .06, [w * .22, h * .64], [w * .12, h * .84]); line(c, INK, h * .06, [w * .28, h * .64], [w * .4, h * .74]); month(c, w * .52, h * .12, w * .4, h * .6, LEAF, [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]); }),
  dythen: picture('then', '#fff2d2', (c, w, h) => { who(c, w * .34, h * .44, h * .16, SKY); for (const [x, y] of [[.08, .14], [.54, .1], [.1, .7]]) paper(c, w * x, h * y, w * .14, h * .22, GREY); slab(c, w * .7, h * .4, w * .2, h * .44, 8, INK); slab(c, w * .72, h * .46, w * .16, h * .3, 2, GREY); text(c, '…', w * .8, h * .26, h * .3, RED); clock(c, w * .34, h * .16, h * .11, 2, 50); }),
  dyaround: picture('around', '#d4eefb', (c, w, h) => { slab(c, 0, h * .76, w, h * .24, 0, '#9fd08a'); tree(c, w * .22, h * .72, h * .5, '#7ab86a'); tree(c, w * .76, h * .72, h * .46, '#7ab86a'); house(c, w * .32, h * .3, w * .36, h * .5); tree(c, w * .14, h * .94, h * .56); tree(c, w * .86, h * .94, h * .56); }),
  dywash: picture('wash', '#dcecf8', (c, w, h) => { slab(c, w * .06, h * .62, w * .4, h * .2, 8, WHITE); line(c, STEELY, h * .06, [w * .14, h * .62], [w * .14, h * .28], [w * .26, h * .28]); for (const y of [.38, .46, .54]) dot(c, w * .26, h * y, h * .022, WATER); line(c, SKIN, h * .09, [w * .3, h * .66], [w * .22, h * .6]); arrow(c, LEAF, h * .045, w * .5, h * .5, w * .62, h * .5); bowl(c, w * .8, h * .54, h * .2, RED); line(c, BROWN, h * .03, [w * .76, h * .28], [w * .86, h * .5]); line(c, BROWN, h * .03, [w * .82, h * .26], [w * .9, h * .48]); }),
  dytea: picture('tea', '#fdeedc', (c, w, h) => { paper(c, w * .06, h * .14, w * .32, h * .5, STEELY); rows(c, w * .1, h * .34, w * .24, h * .24, 3); arrow(c, LEAF, h * .045, w * .42, h * .4, w * .52, h * .4); who(c, w * .66, h * .38, h * .12, SKY); who(c, w * .86, h * .38, h * .12, ROSE); slab(c, w * .5, h * .7, w * .46, h * .06, 2, BROWN); for (const x of [.64, .84]) { bowl(c, w * x, h * .62, h * .08, WHITE); line(c, LEAF, h * .02, [w * x - h * .05, h * .63], [w * x + h * .05, h * .63]); } }),
  dyfriends: picture('friends', '#fff0e0', (c, w, h) => { who(c, w * .24, h * .34, h * .16, SKY); who(c, w * .76, h * .34, h * .16, LEAF); line(c, SKY, h * .08, [w * .3, h * .68], [w * .5, h * .6]); line(c, LEAF, h * .08, [w * .7, h * .68], [w * .5, h * .6]); dot(c, w * .5, h * .6, h * .07, SKIN); text(c, '♥', w * .5, h * .26, h * .26, RED); }),
  dycrowd: picture('crowd', '#e8f2e0', (c, w, h) => { for (let i = 0; i < 6; i++) customer(c, w * (.1 + i * .16), h * (.3 + (i % 2) * .08), h * .1, GREY, STEELY); who(c, w * .56, h * .46, h * .14, RED); who(c, w * .18, h * .7, h * .13, SKY); arrow(c, GOLD, h * .04, w * .26, h * .6, w * .46, h * .5); }),
  dythreedays: picture('threedays', '#eef0fb', (c, w, h) => { envelope(c, w * .06, h * .34, w * .3, h * .3); arrow(c, SKY, h * .045, w * .39, h * .49, w * .5, h * .49); for (let i = 0; i < 3; i++) { paper(c, w * (.53 + i * .15), h * .3, w * .13, h * .38, SKY); text(c, `${i + 1}`, w * (.595 + i * .15), h * .55, h * .18, INK); } arrow(c, LEAF, h * .045, w * .86, h * .82, w * .2, h * .82); }),
  dybook: picture('book', '#fde9c8', (c, w, h) => { who(c, w * .18, h * .4, h * .14, ROSE); who(c, w * .84, h * .4, h * .14, SKY); slab(c, w * .4, h * .46, w * .2, h * .28, 3, RED); slab(c, w * .43, h * .5, w * .14, h * .06, 1, WHITE); arrow(c, LEAF, h * .045, w * .36, h * .84, w * .66, h * .84); for (let i = 0; i < 3; i++) slab(c, w * (.38 + i * .09), h * .12, w * .07, h * .12, 2, SKY); }),
  dyten: picture('ten', NIGHT, (c, w, h) => { moon(c, w * .16, h * .2, h * .12, NIGHT); clock(c, w * .48, h * .42, h * .28, 10, 8); slab(c, w * .68, h * .6, w * .26, h * .14, 4, WHITE); slab(c, w * .68, h * .72, w * .26, h * .12, 2, SKY); text(c, 'z z', w * .8, h * .4, h * .18, WHITE); }),
  dycourse: picture('course', '#dff0d8', (c, w, h) => { slab(c, w * .08, h * .12, w * .62, h * .48, 4, '#2f6a4a'); rows(c, w * .16, h * .24, w * .46, h * .34, 3, WHITE); for (const x of [.2, .42, .64]) customer(c, w * x, h * .72, h * .09, [SKY, ROSE, GOLD][Math.round(x * 4.5) - 1] ?? SKY); month(c, w * .74, h * .2, w * .22, h * .46, RED, [5]); arrow(c, RED, h * .035, w * .76, h * .78, w * .94, h * .78); }),

  dywritedate: picture('writedate', CREAM, (c, w, h) => { paper(c, w * .2, h * .1, w * .5, h * .8, RED); month(c, w * .28, h * .36, w * .34, h * .4, SKY, [7]); line(c, BROWN, h * .06, [w * .9, h * .2], [w * .66, h * .56]); line(c, INK, h * .04, [w * .66, h * .56], [w * .62, h * .62]); }),
  dyopendiary: picture('opendiary', '#dcecf8', (c, w, h) => { book(c, w * .5, h * .54, w * .76, h * .62); for (const x of [.18, .82]) flake(c, w * x, h * .14, h * .09); }),
  dytales: picture('tales', '#fdeef4', (c, w, h) => { who(c, w * .18, h * .56, h * .17, LEAF, '#a8a4b0'); bubble(c, w * .34, h * .08, w * .6, h * .6); who(c, w * .5, h * .34, h * .09, GOLD); tree(c, w * .8, h * .6, h * .4); line(c, BROWN, h * .02, [w * .58, h * .5], [w * .7, h * .26]); dot(c, w * .71, h * .22, h * .07, RED); }),
  dyrecall: picture('recall', '#eef0fb', (c, w, h) => { who(c, w * .2, h * .6, h * .16, SKY); bubble(c, w * .34, h * .08, w * .6, h * .6); month(c, w * .42, h * .14, w * .2, h * .4, SKY, [6]); envelope(c, w * .66, h * .24, w * .2, h * .16); }),
  dybefore: picture('before', '#fff0d8', (c, w, h) => { book(c, w * .28, h * .5, w * .4, h * .56); arrow(c, SKY, h * .05, w * .58, h * .5, w * .7, h * .5); house(c, w * .72, h * .3, w * .2, h * .5); slab(c, w * .7, h * .7, w * .12, h * .14, 2, BROWN); }),
  dyafter: picture('after', '#e2f0dc', (c, w, h) => { station(c, w * .08, h * .22, w * .36, h * .6); arrow(c, SKY, h * .05, w * .5, h * .5, w * .62, h * .5); envelope(c, w * .66, h * .36, w * .28, h * .28); }),
  dybetween: picture('between', CREAM, (c, w, h) => { leafDate(c, w * .06, h * .2, w * .24, h * .6, 6, 3); leafDate(c, w * .7, h * .2, w * .24, h * .6, 6, 9); envelope(c, w * .36, h * .38, w * .28, h * .26); }),
  dyreply: picture('reply', '#e4ecf8', (c, w, h) => { envelope(c, w * .5, h * .34, w * .4, h * .32); arrow(c, LEAF, h * .06, w * .46, h * .5, w * .14, h * .5); for (let i = 0; i < 3; i++) dot(c, w * (.4 + i * .1), h * .82, h * .05, GOLD); }),
  dysent: picture('sent', '#dff0d8', (c, w, h) => { house(c, w * .56, h * .2, w * .34, h * .68, LEAF); envelope(c, w * .14, h * .5, w * .32, h * .24); arrow(c, LEAF, h * .05, w * .18, h * .36, w * .52, h * .36); line(c, LEAF, h * .09, [w * .82, h * .16], [w * .86, h * .24], [w * .96, h * .08]); }),

  dyqpspring: () => season('spring', false), dylpspring: () => season('spring', true), dyqpsummer: () => season('summer', false), dylpsummer: () => season('summer', true), dyqpautumn: () => season('autumn', false), dylpautumn: () => season('autumn', true), dyqpwinter: () => season('winter', false), dylpwinter: () => season('winter', true),
  dyqewalk: () => era('walk', false), dylewalk: () => era('walk', true), dyqetrain: () => era('train', false), dyletrain: () => era('train', true), dyqenoline: () => era('noline', false), dylenoline: () => era('noline', true), dyqetrees: () => era('trees', false), dyletrees: () => era('trees', true),
  dyqtbetween: () => span('between', false), dyltbetween: () => span('between', true), dyqtamong: () => span('among', false), dyltamong: () => span('among', true), dyqtwithin: () => span('within', false), dyltwithin: () => span('within', true), dyqtlate: () => span('late', false), dyltlate: () => span('late', true),

  dyseqsince: small('since', (c, w, h) => { who(c, w * .24, h * .34, h * .15, RED); line(c, INK, h * .06, [w * .22, h * .66], [w * .12, h * .86]); line(c, INK, h * .06, [w * .28, h * .66], [w * .4, h * .76]); month(c, w * .52, h * .16, w * .4, h * .68, LEAF, [5, 6, 7, 8, 9, 10, 11, 12, 13, 14]); }),
  dyseqthen: small('then', (c, w, h) => { who(c, w * .34, h * .46, h * .17, SKY); for (const [x, y] of [[.1, .12], [.6, .18], [.1, .68]]) paper(c, w * x, h * y, w * .16, h * .24, GREY); book(c, w * .76, h * .68, w * .3, h * .24); line(c, RED, h * .04, [w * .64, h * .58], [w * .88, h * .8]); }),
  dyseqbuilt: small('built', (c, w, h) => { station(c, w * .18, h * .24, w * .46, h * .64); paper(c, w * .72, h * .2, w * .2, h * .48, BROWN, '#eed9a4'); text(c, '1998', w * .82, h * .5, h * .13, INK); }),
  dyseqdays: small('days', (c, w, h) => { envelope(c, w * .08, h * .34, w * .3, h * .3); for (let i = 0; i < 3; i++) { paper(c, w * (.46 + i * .17), h * .3, w * .14, h * .4, SKY); text(c, `${i + 1}`, w * (.53 + i * .17), h * .57, h * .2, INK); } }),
  dyseqten: small('ten', (c, w, h) => { clock(c, w * .4, h * .5, h * .34, 10, 8); moon(c, w * .8, h * .26, h * .14, CREAM); }),
  dyseqcourse: small('course', (c, w, h) => { slab(c, w * .1, h * .14, w * .54, h * .5, 4, '#2f6a4a'); rows(c, w * .18, h * .26, w * .38, h * .36, 3, WHITE); month(c, w * .7, h * .2, w * .22, h * .5, RED, [5]); for (const x of [.22, .46]) customer(c, w * x, h * .76, h * .1, SKY); }),
  dyseqfriends: small('friends', (c, w, h) => { who(c, w * .3, h * .38, h * .17, SKY); who(c, w * .7, h * .38, h * .17, LEAF); line(c, SKY, h * .08, [w * .36, h * .72], [w * .5, h * .66]); line(c, LEAF, h * .08, [w * .64, h * .72], [w * .5, h * .66]); dot(c, w * .5, h * .66, h * .07, SKIN); }),

  dypagelate: () => page('late'), dypageold: () => page('old'), dypageblank: () => page('blank'),
  dyday1: picture('day1', CREAM, (c, w, h) => leafDate(c, w * .28, h * .08, w * .44, h * .84, 1, 1, SKY)),
  dyday2: picture('day2', CREAM, (c, w, h) => leafDate(c, w * .28, h * .08, w * .44, h * .84, 1, 2, SKY)),
  dyday3: picture('day3', CREAM, (c, w, h) => leafDate(c, w * .28, h * .08, w * .44, h * .84, 1, 3, SKY)),
  // The calendar with two dates ringed, the diary with its drop, the fish across the fold before and after it is set right, and the snowflake that falls into summer.
  dycal: picture('cal', '#fde4d4', (c, w, h) => { month(c, w * .12, h * .1, w * .76, h * .8, RED, [6, 8]); text(c, '?', w * .9, h * .2, h * .26, RED); }),
  dydiary: picture('diary', '#e4ecf8', (c, w, h) => { book(c, w * .5, h * .54, w * .74, h * .62); drop(c, w * .34, h * .56, h * .09); }),
  dyfish: picture('fish', '#e6eef6', (c, w, h) => { slab(c, w * .06, h * .12, w * .43, h * .76, 3, PAPER); slab(c, w * .51, h * .12, w * .43, h * .76, 3, PAPER); fish(c, w * .34, h * .46, h * .18, w * .08); line(c, BROWN, h * .02, [w * .5, h * .08], [w * .5, h * .92]); }),
  dyfishok: picture('fishok', '#e6eef6', (c, w, h) => { slab(c, w * .06, h * .12, w * .88, h * .76, 3, PAPER); line(c, BROWN, h * .012, [w * .5, h * .12], [w * .5, h * .88]); fish(c, w * .42, h * .5, h * .2); drop(c, w * .14, h * .3, h * .05); }),
  dyflake: picture('flake', '#fff0d0', (c, w, h) => { sun(c, w * .18, h * .24, h * .12); flake(c, w * .56, h * .54, h * .32); }),
  dyhalt: picture('halt', '#fde4e0', (c, w, h) => { dot(c, w * .5, h * .5, h * .4, RED); text(c, '停', w * .5, h * .52, h * .48, WHITE); }),
};
export const diaryProp = (k: string): THREE.Group | null => (MADE as Record<string, (() => THREE.Group) | undefined>)[k]?.() ?? null;
