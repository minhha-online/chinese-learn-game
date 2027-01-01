// What stands on the sports field in Stage 80 (design/stage-80-plan.md): two courts, two teams, the scoreboard the two banks share, and the lamp that answers.
// The field itself is the school track of Stage 23 (src/world/school.ts). The meadow's own code (src/world/picnic.ts) puts these things out.
import * as THREE from 'three';
import { fill, oval, scene } from './breakfast';
import { text } from './journey';
import { arrow, dot } from './lastbus';
import { C } from './models';
import { mark } from './office';
import { customer, glad, slab } from './prices';
import { line } from './tally';

/** A place the practice announcement names, and a place the last announcements name. */
type Court = 'volley' | 'pong' | 'ground' | 'coach';
type Lamp = 'north' | 'south' | 'trainer' | 'bench';
/** mgground… : a picture for each sentence. qc…, lc…: a court, grey; and the same, found. qd…, ld…: the lamps and the two who are cheered, in the same way.
 *  seq…: a small scene with one word missing under it. say…: a way of naming the two, or of drawing the match. board…: the scoreboard with one result. */
export type MatchProp = `sb${'ground' | 'volley' | 'pong' | 'queue' | 'members' | 'captain' | 'coach' | 'club' | 'fan' | 'enter' | 'contest' | 'compete' | 'beat' | 'lost' | 'won' | 'respect' | 'prizes' | 'award' | 'bonus' | 'cheer'
  | `${'q' | 'l'}c${Court}` | `${'q' | 'l'}d${Lamp}` | `seq${'enter' | 'beat' | 'lost' | 'fan' | 'respect' | 'bonus' | 'cheer'}` | `say${'swap' | 'same' | 'right' | 'cup' | 'both' | 'leave'}` | 'board' | 'boardn' | 'boards' | 'boardt' | 'boardz' | 'team' | 'lamp' | 'lit'}`;

const WOODEN = 0xd0a874, GRASS = 0x9fc88a, RED = 0xe0523a, BLUE = 0x2f78c4, GREEN = 0x2f7a52, STEEL = 0xb8c2cc, TILE = 0xdfe4ea, FLAT = 0xa8a4b0;
type Ctx = CanvasRenderingContext2D;
const INK = '#3a2430', DOT = '#d8342b', LEAF = '#2f9a4a', DIM = '#4c4860', PALE = '#f4f2f8', PAPER = '#fff6dc', GOLD = '#f2b52a', SKY = '#2f78c4', NIGHT = '#26305c', BROWN = '#8a5a34', ROSE = '#d85a8a', WHITE = '#ffffff', CLAY = '#e8855a';
/** The two banks: the north team wears green, the south team red. */
const NORTH = '#1f9d7a', SOUTH = '#d64036';

// ---- Small painted things -----------------------------------------------------------------------------------------------------------------
const who = (c: Ctx, x: number, y: number, r: number, coat = SKY, hair = INK): void => { customer(c, x, y, r, coat, hair); glad(c, x, y, r); };
/** Somebody who is not glad, though still there. */
const sad = (c: Ctx, x: number, y: number, r: number, coat = SKY): void => { customer(c, x, y, r, coat, INK); for (const s of [-1, 1]) dot(c, x + s * r * .34, y + r * .08, r * .12, INK); line(c, INK, r * .12, [x - r * .3, y + r * .55], [x, y + r * .4], [x + r * .3, y + r * .55]); };
const ball = (c: Ctx, x: number, y: number, r: number, col = '#ffe9a0'): void => { dot(c, x, y, r, col); line(c, BROWN, r * .14, [x - r, y], [x, y - r * .3], [x + r, y]); line(c, BROWN, r * .14, [x, y - r], [x - r * .3, y], [x, y + r]); };
const star = (c: Ctx, x: number, y: number, r: number, col = GOLD): void => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } c.fill(); };
const cup = (c: Ctx, x: number, y: number, r: number): void => { c.fillStyle = GOLD; c.beginPath(); c.moveTo(x - r * .7, y - r); c.lineTo(x + r * .7, y - r); c.lineTo(x + r * .3, y + r * .2); c.lineTo(x - r * .3, y + r * .2); c.fill(); for (const s of [-1, 1]) { c.strokeStyle = GOLD; c.lineWidth = r * .16; c.beginPath(); c.arc(x + s * r * .7, y - r * .6, r * .28, 0, 7); c.stroke(); } slab(c, x - r * .12, y + r * .2, r * .24, r * .5, 1, GOLD); slab(c, x - r * .55, y + r * .7, r * 1.1, r * .28, 2, BROWN); };
const flag = (c: Ctx, x: number, y: number, h: number, col: string): void => { line(c, BROWN, h * .08, [x, y], [x, y - h]); c.fillStyle = col; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x + h * .6, y - h * .8); c.lineTo(x, y - h * .55); c.fill(); };
const net = (c: Ctx, x0: number, x1: number, y: number, h: number): void => { line(c, INK, h * .06, [x0, y + h * .5], [x0, y - h * .5]); line(c, INK, h * .06, [x1, y + h * .5], [x1, y - h * .5]); line(c, WHITE, h * .08, [x0, y - h * .4], [x1, y - h * .4]); for (let i = 1; i < 6; i++) line(c, '#8a96a8', h * .02, [x0 + (x1 - x0) * i / 6, y - h * .4], [x0 + (x1 - x0) * i / 6, y + h * .1]); line(c, '#8a96a8', h * .03, [x0, y + h * .1], [x1, y + h * .1]); };
const table = (c: Ctx, x: number, y: number, w: number, h: number): void => { slab(c, x, y, w, h, h * .08, '#1f7a5a'); line(c, WHITE, h * .05, [x + w * .5, y], [x + w * .5, y + h]); for (const s of [.08, .92]) line(c, BROWN, h * .12, [x + w * s, y + h], [x + w * s, y + h * 1.7]); };
const whistle = (c: Ctx, x: number, y: number, r: number): void => { dot(c, x, y, r, STEEL_INK); slab(c, x, y - r, r * 2, r * 1.1, r * .3, STEEL_INK); dot(c, x, y, r * .4, INK); };
const STEEL_INK = '#9aa6b8';
const envelope = (c: Ctx, x: number, y: number, w: number, h: number): void => { slab(c, x, y, w, h, h * .08, '#e04a3a'); line(c, GOLD, h * .06, [x, y], [x + w / 2, y + h * .55], [x + w, y]); dot(c, x + w / 2, y + h * .55, h * .14, GOLD); };
const running = (c: Ctx, w: number, h: number): void => { c.fillStyle = CLAY; c.fillRect(0, h * .55, w, h * .45); for (let i = 1; i < 4; i++) line(c, WHITE, h * .015, [0, h * (.55 + i * .11)], [w, h * (.55 + i * .11)]); };

// ---- The courts, the lamps and the two who are cheered ------------------------------------------------------------------------------------
const court = (k: Court, on: boolean): THREE.Group => scene(`vtsbc${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => {
  fill(c, w, h, on ? '#fff0d0' : '#eceaf2'); const col = (x: string): string => on ? x : DIM;
  if (k === 'volley') { net(c, w * .12, w * .88, h * .5, h * .6); ball(c, w * .5, h * .2, h * .1, on ? '#ffe9a0' : PALE); }
  if (k === 'pong') { table(c, w * .12, h * .34, w * .76, h * .34); ball(c, w * .68, h * .2, h * .06, PALE); oval(c, w * .24, h * .24, w * .07, h * .1, col(DOT)); slab(c, w * .26, h * .3, w * .03, h * .1, 2, col(BROWN)); }
  if (k === 'ground') { slab(c, w * .08, h * .14, w * .84, h * .72, h * .36, col(CLAY)); slab(c, w * .18, h * .28, w * .64, h * .44, h * .22, col(LEAF)); line(c, WHITE, h * .02, [w * .5, h * .14], [w * .5, h * .28]); who(c, w * .3, h * .46, h * .09, col(SKY)); }
  if (k === 'coach') { who(c, w * .36, h * .38, h * .16, col(NIGHT)); whistle(c, w * .6, h * .56, h * .09); slab(c, w * .12, h * .78, w * .76, h * .1, 3, col(BROWN)); }
});
const lampDraw = (c: Ctx, x: number, y: number, r: number, lit: boolean): void => { slab(c, x - r * .2, y + r * .6, r * .4, r * 1.3, 2, DIM); dot(c, x, y, r, lit ? '#ffe36a' : '#b9b6c4'); if (lit) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(c, GOLD, r * .14, [x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3], [x + Math.cos(a) * r * 1.8, y + Math.sin(a) * r * 1.8]); } };
const lamps = (k: Lamp, on: boolean): THREE.Group => scene(`vtsbd${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => {
  fill(c, w, h, on ? '#fff0d0' : '#eceaf2'); const col = (x: string): string => on ? x : DIM;
  if (k === 'north' || k === 'south') { lampDraw(c, w * .5, h * .38, h * .17, on); slab(c, w * .18, h * .72, w * .64, h * .22, 4, col(k === 'north' ? NORTH : SOUTH)); text(c, k === 'north' ? '北' : '南', w * .5, h * .83, h * .17, WHITE); }
  if (k === 'trainer') { who(c, w * .3, h * .38, h * .16, col(NIGHT)); cup(c, w * .68, h * .5, h * .18); whistle(c, w * .3, h * .76, h * .06); }
  if (k === 'bench') { slab(c, w * .08, h * .62, w * .84, h * .1, 3, col(BROWN)); for (const x of [.26, .5, .74]) sad(c, w * x, h * .36, h * .12, col(SOUTH)); line(c, col(BROWN), h * .05, [w * .16, h * .72], [w * .16, h * .92]); line(c, col(BROWN), h * .05, [w * .84, h * .72], [w * .84, h * .92]); }
});

/** The scoreboard the two banks share: both teams stay under it, whoever won. */
const score = (k: 'boardn' | 'boards' | 'boardt' | 'boardz'): THREE.Group => scene('vtsb' + k, TILE, BLUE, (c, w, h) => {
  const [n, s] = k === 'boardn' ? [3, 1] : k === 'boards' ? [1, 3] : k === 'boardt' ? [2, 2] : [0, 0];
  fill(c, w, h, '#eef4ee'); slab(c, w * .08, h * .04, w * .84, h * .44, 6, '#2c5a48'); text(c, '北', w * .24, h * .15, h * .13, '#aaf0d0'); text(c, '南', w * .76, h * .15, h * .13, '#ffc0b8');
  text(c, String(n), w * .26, h * .34, h * .22, '#ffe36a'); text(c, ':', w * .5, h * .32, h * .18, WHITE); text(c, String(s), w * .74, h * .34, h * .22, '#ffe36a');
  for (const [x, col, mine, other] of [[.22, NORTH, n, s], [.78, SOUTH, s, n]] as const) { if (mine > other) { who(c, w * x, h * .66, h * .12, col); star(c, w * x, h * .54, h * .06); flag(c, w * (x + (x < .5 ? -.14 : .12)), h * .92, h * .3, col); } else if (mine < other) sad(c, w * x, h * .66, h * .12, col); else who(c, w * x, h * .66, h * .12, col); }
});

const NAMES = { swap: ['队员', '队长'], same: ['队长', '队长'], right: ['队长', '队员'] } as const;
/** Who is the captain and who plays: the tall one, and Pigsy. */
const badges = (k: keyof typeof NAMES): THREE.Group => scene('vtsbsay' + k, WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fffdf4'); who(c, w * .27, h * .33, h * .17, NORTH, BROWN); who(c, w * .73, h * .42, h * .14, '#23614f', '#e8a0a0'); for (const s of [-1, 1]) oval(c, w * .73 + s * h * .15, h * .3, h * .06, h * .08, '#f4b8b0'); oval(c, w * .73, h * .47, h * .06, h * .04, '#d87a7a');
  slab(c, w * .02, h * .62, w * .47, h * .35, 4, NORTH); slab(c, w * .51, h * .62, w * .47, h * .35, 4, '#23614f'); text(c, NAMES[k][0], w * .255, h * .8, h * .23, WHITE); text(c, NAMES[k][1], w * .745, h * .8, h * .23, WHITE); });
/** The south team lost, drawn three ways. */
const ends = (k: 'cup' | 'both' | 'leave'): THREE.Group => scene('vtsbsay' + k, TILE, BLUE, (c, w, h) => { fill(c, w, h, '#eef4ee'); slab(c, w * .06, h * .06, w * .36, h * .26, 4, '#2c5a48'); text(c, k === 'cup' ? '3:1' : '1:3', w * .24, h * .19, h * .18, '#ffe36a'); text(c, '南', w * .5, h * .19, h * .18, SOUTH);
  if (k === 'cup') { who(c, w * .5, h * .55, h * .16, SOUTH); cup(c, w * .76, h * .56, h * .16); }
  if (k === 'both') { sad(c, w * .5, h * .52, h * .16, SOUTH); for (const x of [.14, .3, .72, .88]) { who(c, w * x, h * .72, h * .09, SKY); star(c, w * x, h * .55, h * .05); } }
  if (k === 'leave') { sad(c, w * .34, h * .52, h * .16, SOUTH); arrow(c, DOT, h * .04, w * .6, h * .62, w * .9, h * .62); who(c, w * .84, h * .4, h * .08, SKY); } });

const MADE: Record<string, () => THREE.Group> = {
  sbground: () => scene('vtsbground', GRASS, BLUE, (c, w, h) => { fill(c, w, h, '#cfeefb'); running(c, w, h); dot(c, w * .12, h * .16, h * .09, GOLD); for (const [x, col] of [[.3, SKY], [.55, ROSE], [.8, LEAF]] as const) { who(c, w * x, h * .42, h * .11, col); line(c, INK, h * .025, [w * x, h * .66], [w * (x - .05), h * .8]); line(c, INK, h * .025, [w * x, h * .66], [w * (x + .06), h * .76]); } }),
  sbvolley: () => scene('vtsbvolley', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#ffe9c4'); net(c, w * .38, w * .92, h * .54, h * .6); who(c, w * .18, h * .46, h * .15, ROSE, BROWN); ball(c, w * .34, h * .18, h * .11); text(c, '下午', w * .72, h * .14, h * .13, NIGHT); }),
  sbpong: () => scene('vtsbpong', TILE, GREEN, (c, w, h) => { fill(c, w, h, '#e4f6dc'); table(c, w * .28, h * .5, w * .44, h * .2); ball(c, w * .5, h * .34, h * .05, WHITE); for (const [x, col, hair] of [[.14, SKY, INK], [.86, LEAF, INK]] as const) who(c, w * x, h * .42, h * .14, col, hair); oval(c, w * .27, h * .44, w * .04, h * .07, DOT); oval(c, w * .73, h * .44, w * .04, h * .07, DOT); star(c, w * .12, h * .16, h * .08); }),
  sbqueue: () => scene('vtsbqueue', WOODEN, BLUE, (c, w, h) => { fill(c, w, h, '#fff6e4'); for (const [i, col] of [SKY, ROSE, LEAF, GOLD].entries()) who(c, w * (.14 + i * .21), h * .46, h * .12, col); arrow(c, DOT, h * .03, w * .1, h * .86, w * .86, h * .86); line(c, BROWN, h * .02, [w * .06, h * .74], [w * .9, h * .74]); }),
  sbmembers: () => scene('vtsbmembers', GRASS, C.gold, (c, w, h) => { fill(c, w, h, '#dff2ea'); for (const [x, n] of [[.18, '1'], [.42, '2'], [.66, '3']] as const) { who(c, w * x, h * .36, h * .14, NORTH); slab(c, w * (x - .05), h * .66, w * .1, h * .15, 2, WHITE); text(c, n, w * x, h * .74, h * .13, INK); } ball(c, w * .86, h * .7, h * .1); }),
  sbcaptain: () => scene('vtsbcaptain', WOODEN, RED, (c, w, h) => { fill(c, w, h, '#ffe6ee'); who(c, w * .5, h * .34, h * .19, NORTH, BROWN); slab(c, w * .34, h * .62, w * .12, h * .16, 3, GOLD); text(c, 'C', w * .4, h * .705, h * .13, INK); for (const x of [.14, .86]) who(c, w * x, h * .6, h * .1, NORTH); star(c, w * .72, h * .2, h * .09); }),
  sbcoach: () => scene('vtsbcoach', TILE, C.gold, (c, w, h) => { fill(c, w, h, '#f6e4c4'); who(c, w * .26, h * .34, h * .18, NIGHT, BROWN); line(c, INK, h * .025, [w * .18, h * .25], [w * .26, h * .29]); line(c, INK, h * .025, [w * .34, h * .25], [w * .28, h * .29]); whistle(c, w * .48, h * .58, h * .08); ball(c, w * .82, h * .3, h * .11); for (const x of [.66, .84]) who(c, w * x, h * .7, h * .08, NORTH); arrow(c, DOT, h * .04, w * .52, h * .42, w * .7, h * .5); }),
  sbclub: () => scene('vtsbclub', GRASS, BLUE, (c, w, h) => { fill(c, w, h, '#cfeefb'); cup(c, w * .5, h * .24, h * .17); for (const x of [.16, .36, .64, .84]) who(c, w * x, h * .54, h * .11, NORTH); ball(c, w * .5, h * .82, h * .1); }),
  sbfan: () => scene('vtsbfan', WOODEN, RED, (c, w, h) => { fill(c, w, h, '#ffe6ee'); who(c, w * .36, h * .46, h * .17, SOUTH); line(c, GOLD, h * .06, [w * .12, h * .24], [w * .24, h * .34]); line(c, SOUTH, h * .09, [w * .16, h * .7], [w * .6, h * .7]); flag(c, w * .74, h * .86, h * .62, SOUTH); text(c, '加油', w * .5, h * .14, h * .15, DOT); }),
  sbenter: () => scene('vtsbenter', TILE, GREEN, (c, w, h) => { fill(c, w, h, '#e4f6dc'); slab(c, w * .44, h * .08, w * .46, h * .84, 4, WHITE); text(c, '报名', w * .67, h * .22, h * .14, INK); for (let i = 0; i < 4; i++) { line(c, '#8a96a8', 3, [w * .52, h * (.38 + i * .13)], [w * .82, h * (.38 + i * .13)]); } mark(c, w * .78, h * .8, h * .09); who(c, w * .2, h * .44, h * .16, ROSE, BROWN); line(c, SKY, h * .05, [w * .3, h * .74], [w * .48, h * .54]); }),
  sbcontest: () => scene('vtsbcontest', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#4a5488'); for (const s of [.06, .84]) slab(c, w * s, h * .04, w * .1, h * .7, 2, DOT); slab(c, w * .08, h * .72, w * .84, h * .2, 3, BROWN); who(c, w * .34, h * .36, h * .14, ROSE, BROWN); line(c, STEEL_INK, h * .02, [w * .5, h * .72], [w * .46, h * .46]); dot(c, w * .46, h * .44, h * .045, INK); cup(c, w * .72, h * .4, h * .19); for (const [x, y] of [[.2, .14], [.56, .12]] as const) star(c, w * x, h * y, h * .06); }),
  sbcompete: () => scene('vtsbcompete', TILE, RED, (c, w, h) => { fill(c, w, h, '#fff6e4'); for (const [x, col] of [[.08, NORTH], [.58, SOUTH]] as const) { slab(c, w * x, h * .34, w * .34, h * .52, 4, col); slab(c, w * (x - .02), h * .24, w * .38, h * .13, 4, WHITE); dot(c, w * (x + .17), h * .6, h * .1, GOLD); } arrow(c, DOT, h * .045, w * .14, h * .14, w * .44, h * .14); arrow(c, DOT, h * .045, w * .86, h * .14, w * .56, h * .14); }),
  sbbeat: () => scene('vtsbbeat', GRASS, C.gold, (c, w, h) => { fill(c, w, h, '#dff2ea'); for (const x of [.14, .32]) who(c, w * x, h * .42, h * .14, NORTH); line(c, GOLD, h * .05, [w * .2, h * .22], [w * .26, h * .12]); for (const x of [.68, .86]) sad(c, w * x, h * .62, h * .11, SOUTH); slab(c, w * .58, h * .84, w * .38, h * .06, 3, '#8a96a8'); text(c, '胜', w * .5, h * .2, h * .2, DOT); }),
  sblost: () => scene('vtsblost', WOODEN, BLUE, (c, w, h) => { fill(c, w, h, '#fff0d0'); slab(c, w * .26, h * .05, w * .48, h * .24, 4, '#2c5a48'); text(c, '1 : 3', w * .5, h * .17, h * .17, '#ffe36a'); for (const [x, col] of [[.22, SOUTH], [.5, SOUTH], [.78, SOUTH]] as const) who(c, w * x, h * .48, h * .14, col); for (const x of [.36, .64]) { c.fillStyle = DOT; c.beginPath(); c.arc(w * x, h * .86, h * .06, 0, 7); c.fill(); } }),
  sbwon: () => scene('vtsbwon', GRASS, C.gold, (c, w, h) => { fill(c, w, h, '#cfeefb'); running(c, w, h); for (const [x, y] of [[.24, .34], [.5, .26], [.76, .34]] as const) { who(c, w * x, h * y, h * .13, NORTH); for (const s of [-1, 1]) line(c, NORTH, h * .05, [w * (x + s * .06), h * (y + .2)], [w * (x + s * .12), h * (y + .04)]); } ball(c, w * .5, h * .74, h * .09); text(c, '1', w * .1, h * .14, h * .22, DOT); }),
  sbrespect: () => scene('vtsbrespect', TILE, GREEN, (c, w, h) => { fill(c, w, h, '#e4f6dc'); who(c, w * .5, h * .34, h * .18, NIGHT, BROWN); for (const x of [.14, .32, .68, .86]) { who(c, w * x, h * .7, h * .09, SKY); for (const s of [-1, 1]) dot(c, w * x + s * h * .06, h * .88, h * .035, '#f6c9a0'); } for (const [x, y] of [[.2, .2], [.8, .2], [.5, .82]] as const) star(c, w * x, h * y, h * .07); }),
  sbprizes: () => scene('vtsbprizes', WOODEN, RED, (c, w, h) => { fill(c, w, h, '#fff6e4'); for (const [x, y] of [[.08, .08], [.4, .08], [.08, .54], [.4, .54]] as const) { slab(c, w * x, h * y, w * .28, h * .34, 3, PAPER); slab(c, w * (x + .02), h * (y + .04), w * .24, h * .06, 2, DOT); dot(c, w * (x + .14), h * (y + .22), h * .06, GOLD); } who(c, w * .83, h * .46, h * .15, ROSE, BROWN); }),
  sbaward: () => scene('vtsbaward', TILE, C.gold, (c, w, h) => { fill(c, w, h, '#eef4ee'); slab(c, w * .08, h * .1, w * .46, h * .78, 4, BROWN); slab(c, w * .11, h * .16, w * .4, h * .66, 2, WHITE); c.fillStyle = LEAF; c.beginPath(); c.moveTo(w * .13, h * .78); c.lineTo(w * .27, h * .4); c.lineTo(w * .44, h * .78); c.fill(); dot(c, w * .42, h * .32, h * .07, GOLD); dot(c, w * .74, h * .36, h * .14, GOLD); star(c, w * .74, h * .36, h * .08, WHITE); line(c, DOT, h * .06, [w * .7, h * .48], [w * .66, h * .8]); line(c, DOT, h * .06, [w * .78, h * .48], [w * .84, h * .8]); }),
  sbbonus: () => scene('vtsbbonus', WOODEN, BLUE, (c, w, h) => { fill(c, w, h, '#dff0fb'); envelope(c, w * .08, h * .26, w * .34, h * .46); text(c, '年终', w * .25, h * .16, h * .13, DOT); arrow(c, DOT, h * .045, w * .46, h * .5, w * .6, h * .5); slab(c, w * .66, h * .12, w * .24, h * .76, 8, INK); slab(c, w * .69, h * .18, w * .18, h * .62, 3, '#8fd0f0'); star(c, w * .78, h * .42, h * .08); }),
  sbcheer: () => scene('vtsbcheer', TILE, GREEN, (c, w, h) => { fill(c, w, h, '#fff6e4'); who(c, w * .24, h * .34, h * .18, NIGHT, BROWN); who(c, w * .76, h * .52, h * .14, ROSE, BROWN); line(c, NIGHT, h * .06, [w * .34, h * .6], [w * .56, h * .54]); slab(c, w * .46, h * .08, w * .48, h * .2, h * .08, WHITE); text(c, '说中文', w * .7, h * .185, h * .13, DOT); star(c, w * .9, h * .42, h * .07); }),
  // Small scenes with one word missing under them.
  sbseqenter: () => scene('vtsbseqenter', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); slab(c, w * .5, h * .1, w * .34, h * .8, 4, WHITE); for (let i = 0; i < 4; i++) line(c, '#8a96a8', 3, [w * .55, h * (.28 + i * .15)], [w * .79, h * (.28 + i * .15)]); for (const x of [.14, .3]) who(c, w * x, h * .46, h * .13, SKY); }),
  sbseqbeat: () => scene('vtsbseqbeat', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); for (const x of [.16, .34]) who(c, w * x, h * .36, h * .14, NORTH); for (const x of [.66, .84]) sad(c, w * x, h * .6, h * .12, SOUTH); arrow(c, DOT, h * .04, w * .42, h * .5, w * .58, h * .56); }),
  sbseqlost: () => scene('vtsbseqlost', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); slab(c, w * .3, h * .08, w * .4, h * .22, 4, '#2c5a48'); text(c, '1 : 3', w * .5, h * .19, h * .15, '#ffe36a'); for (const x of [.22, .5, .78]) who(c, w * x, h * .54, h * .13, SOUTH); }),
  sbseqfan: () => scene('vtsbseqfan', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); who(c, w * .4, h * .42, h * .2, SOUTH); flag(c, w * .72, h * .88, h * .68, SOUTH); }),
  sbseqrespect: () => scene('vtsbseqrespect', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); who(c, w * .5, h * .32, h * .16, NIGHT, BROWN); for (const x of [.16, .34, .66, .84]) who(c, w * x, h * .68, h * .1, SKY); star(c, w * .2, h * .24, h * .08); star(c, w * .8, h * .24, h * .08); }),
  sbseqbonus: () => scene('vtsbseqbonus', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); envelope(c, w * .12, h * .28, w * .34, h * .46); slab(c, w * .62, h * .12, w * .22, h * .76, 8, INK); slab(c, w * .65, h * .18, w * .16, h * .62, 3, '#8fd0f0'); }),
  sbseqcheer: () => scene('vtsbseqcheer', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); who(c, w * .26, h * .34, h * .18, NIGHT, BROWN); for (const [x, col] of [[.62, ROSE], [.82, SKY]] as const) who(c, w * x, h * .54, h * .13, col); slab(c, w * .46, h * .1, w * .36, h * .18, h * .08, WHITE); text(c, '中文', w * .64, h * .19, h * .12, DOT); }),
  /** The scoreboard by the river: a point on either bank makes the same fish jump on the other side. */
  sbboard: () => scene('vtsbboard', GRASS, BLUE, (c, w, h) => { fill(c, w, h, '#cfeefb'); c.fillStyle = SKY; c.fillRect(0, h * .72, w, h * .28); slab(c, w * .12, h * .04, w * .76, h * .54, 6, BROWN); slab(c, w * .15, h * .08, w * .7, h * .46, 3, '#2c5a48'); text(c, '北', w * .32, h * .2, h * .15, '#aaf0d0'); text(c, '南', w * .68, h * .2, h * .15, '#ffc0b8'); text(c, '2', w * .32, h * .41, h * .22, '#ffe36a'); text(c, ':', w * .5, h * .39, h * .2, WHITE); text(c, '2', w * .68, h * .41, h * .22, '#ffe36a');
    for (const [x, s] of [[.14, 1], [.86, -1]] as const) { oval(c, w * x, h * .7, w * .06, h * .05, GOLD); c.fillStyle = GOLD; c.beginPath(); c.moveTo(w * (x - s * .05), h * .7); c.lineTo(w * (x - s * .1), h * .63); c.lineTo(w * (x - s * .1), h * .77); c.fill(); dot(c, w * (x + s * .03), h * .69, h * .012, INK); for (const d of [-1, 0, 1]) dot(c, w * (x + d * .03), h * .82 + Math.abs(d) * h * .03, h * .015, WHITE); } }),
  sbboardn: () => score('boardn'), sbboards: () => score('boards'), sbboardt: () => score('boardt'), sbboardz: () => score('boardz'),
  /** The two teams side by side: green on the north bank, red on the south. */
  sbteam: () => scene('vtsbteam', GRASS, C.gold, (c, w, h) => { fill(c, w, h, '#cfeefb'); for (const x of [.1, .24, .38]) who(c, w * x, h * .46, h * .11, NORTH); for (const x of [.62, .76, .9]) who(c, w * x, h * .46, h * .11, SOUTH); c.fillStyle = SKY; c.fillRect(w * .46, 0, w * .08, h); ball(c, w * .5, h * .24, h * .09); text(c, '北队', w * .24, h * .84, h * .15, NORTH); text(c, '南队', w * .76, h * .84, h * .15, SOUTH); }),
  /** The answering lamp: dark, and then flashing back. */
  sblamp: () => scene('vtsblamp', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#dfe4ea'); lampDraw(c, w * .5, h * .36, h * .2, false); }),
  sblit: () => scene('vtsblit', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#4a5488'); lampDraw(c, w * .5, h * .4, h * .2, true); for (const x of [.12, .2, .28]) dot(c, w * x, h * .84, h * .03, '#ffe36a'); slab(c, w * .7, h * .8, w * .18, h * .06, 2, '#ffe36a'); }),
};

/** The model of one thing of this stage, or null when the name is not one of its things. */
export function matchProp(what: string): THREE.Group | null {
  const made = MADE[what]; if (made) return made();
  const b = /^sb(?:([ql])c(volley|pong|ground|coach)|([ql])d(north|south|trainer|bench)|say(swap|same|right|cup|both|leave))$/.exec(what); if (!b) return null;
  return b[2] ? court(b[2] as Court, b[1] === 'l') : b[4] ? lamps(b[4] as Lamp, b[3] === 'l') : b[5] in NAMES ? badges(b[5] as keyof typeof NAMES) : ends(b[5] as 'cup' | 'both' | 'leave');
}
