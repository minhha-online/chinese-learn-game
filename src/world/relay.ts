// What stands in the exercise hall of Stage 85 (design/stage-85-plan.md): the old radio relay, the paper athlete who keeps it going, a picture for each sentence,
// the bench where the puppets rest, three training plans, the pages of the coach's diary and the operator's drawing of the forest path.
// The meadow's own code (src/world/picnic.ts) puts it all out, and the hall is the gym of Stage 42 (src/world/sports.ts).
import * as THREE from 'three';
import { fill, scene } from './breakfast';
import { live, pack, text } from './journey';
import { arrow, dot } from './lastbus';
import { C, G, M, bake, ball, box, tube, wire } from './models';
import { cross, customer, glad, slab } from './prices';
import { line } from './tally';

/** A puppet that may be told to rest. */
type Puppet = 'sweat' | 'weak' | 'calm' | 'strong';
/** What the machine is for or against. */
type Weigh = 'good' | 'bad' | 'lazy' | 'clock';
/** zrfit to zrpath: a picture for each sentence. p…, r…: a puppet standing, and resting on the bench. qw…, lw…: a side of the machine, grey and lit.
 *  seq…: a small scene with one word missing under it. plan…: a training plan. day…: a page of the diary. relay, athlete: the things themselves. */
export type RelayProp = `zr${'fit' | 'gym' | 'sweat' | 'heavy' | 'strong' | 'easy' | 'music' | 'effort' | 'look' | 'raise' | 'book' | 'safe' | 'habit' | 'partner' | 'early' | 'late' | 'cat' | 'forget' | 'hike' | 'busy' | 'fan' | 'path' | 'relay' | 'athlete' | 'sitter'
  | `${'p' | 'r'}${Puppet}` | `${'q' | 'l'}w${Weigh}` | `seq${'head' | 'hand' | 'pad' | 'habit' | 'weekend' | 'weekday'}` | `plan${'day' | 'burst' | 'month'}` | `day${3 | 12 | 17}`}`;

const WOODEN = 0xd0a874, GRASS = 0x9fc88a, RED = 0xe0523a, BLUE = 0x2f78c4, GREEN = 0x2f7a52, STEEL = 0xb8c2cc, TILE = 0xdfe4ea, FLAT = 0xa8a4b0;
type Ctx = CanvasRenderingContext2D;
const INK = '#3a2430', DOT = '#d8342b', LEAF = '#2f9a4a', DIM = '#4c4860', GOLD = '#f2b52a', SKY = '#2f78c4', NIGHT = '#26305c', BROWN = '#8a5a34', ROSE = '#d85a8a', WHITE = '#ffffff', WATER = '#5ab4e8', GREY = '#8a96a8', SHIRT = '#e8705a', SKIN = '#f6cfa4';

// ---- Small painted things -----------------------------------------------------------------------------------------------------------------
const who = (c: Ctx, x: number, y: number, r: number, coat = SKY, hair = INK): void => { customer(c, x, y, r, coat, hair); glad(c, x, y, r); };
const tick = (c: Ctx, x: number, y: number, r: number, col = LEAF): void => line(c, col, r * .36, [x - r * .7, y], [x - r * .15, y + r * .55], [x + r * .8, y - r * .6]);
const sun = (c: Ctx, x: number, y: number, r: number): void => { dot(c, x, y, r, GOLD); for (let i = 0; i < 8; i++) { const a = i * .785; line(c, GOLD, r * .2, [x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3], [x + Math.cos(a) * r * 1.7, y + Math.sin(a) * r * 1.7]); } };
const moon = (c: Ctx, x: number, y: number, r: number, sky: string): void => { dot(c, x, y, r, '#f6e08a'); dot(c, x + r * .5, y - r * .25, r * .85, sky); };
const drop = (c: Ctx, x: number, y: number, r: number): void => { c.fillStyle = WATER; c.beginPath(); c.moveTo(x, y - r * 1.6); c.bezierCurveTo(x + r * 1.4, y, x + r, y + r, x, y + r); c.bezierCurveTo(x - r, y + r, x - r * 1.4, y, x, y - r * 1.6); c.fill(); };
const tree = (c: Ctx, x: number, y: number, r: number): void => { slab(c, x - r * .18, y, r * .36, r * 1.6, 0, BROWN); dot(c, x, y - r * .3, r, LEAF); };
const house = (c: Ctx, x: number, y: number, r: number, wall = '#f6e2c0', pane = '#ffe36a'): void => { slab(c, x - r * .8, y, r * 1.6, r * 1.2, 0, wall); c.fillStyle = DOT; c.beginPath(); c.moveTo(x - r * 1.1, y + r * .1); c.lineTo(x, y - r * .8); c.lineTo(x + r * 1.1, y + r * .1); c.fill(); slab(c, x - r * .28, y + r * .35, r * .56, r * .5, 1, pane); };
const dumbbell = (c: Ctx, x: number, y: number, r: number): void => { slab(c, x - r, y - r * .1, r * 2, r * .2, 2, GREY); for (const s of [-1, 1]) { slab(c, x + s * r - r * .14, y - r * .55, r * .28, r * 1.1, r * .08, INK); slab(c, x + s * r * 1.35 - r * .1, y - r * .35, r * .2, r * .7, r * .06, DIM); } };
const book = (c: Ctx, x: number, y: number, w: number, h: number, col = SKY): void => { slab(c, x, y, w, h, 2, col); slab(c, x + w * .06, y + h * .14, w * .88, h * .72, 1, WHITE); line(c, col, h * .06, [x + w / 2, y + h * .1], [x + w / 2, y + h * .9]); };
const calendar = (c: Ctx, x: number, y: number, w: number, h: number, say: string, col = INK): void => { slab(c, x, y, w, h, h * .06, WHITE); slab(c, x, y, w, h * .22, h * .06, DOT); text(c, say, x + w / 2, y + h * .63, Math.min(h * .42, w / [...say].length * .9), col); };
const bench = (c: Ctx, x: number, y: number, w: number): void => { slab(c, x - w / 2, y, w, w * .09, 3, BROWN); for (const s of [-1, 1]) slab(c, x + s * w * .4 - w * .03, y + w * .08, w * .06, w * .2, 1, BROWN); };

/** The paper athlete: a cut-out with a white edge, a coral shirt and a headband. arms: where each hand is, from the shoulder. */
type Pose = 'stand' | 'tired' | 'calm' | 'strong' | 'run' | 'headup' | 'flag' | 'press';
function paperman(c: Ctx, x: number, y: number, s: number, pose: Pose, sit = false): void {
  const down = pose === 'tired' ? s * .35 : 0, hy = y - s * 1.05 + down, hx = x + (pose === 'tired' ? s * .18 : 0);
  const arm: [[number, number], [number, number]] = { stand: [[-.55, .35], [.55, .35]], tired: [[-.3, .85], [.55, .8]], calm: [[-.6, .2], [.62, .15]], strong: [[-.75, -.5], [.75, -.5]], run: [[-.8, -.1], [.7, .5]], headup: [[-.55, .35], [.55, .35]], flag: [[-.55, .35], [.6, -.9]], press: [[-.55, .35], [.7, .4]] }[pose] as [[number, number], [number, number]];
  const legs: [number, number][][] = sit ? [[[x - s * .1, y + s * .35], [x + s * .55, y + s * .35], [x + s * .55, y + s * .95]], [[x + s * .1, y + s * .4], [x + s * .75, y + s * .4], [x + s * .75, y + s * .95]]]
    : pose === 'run' ? [[[x - s * .1, y + s * .3], [x - s * .6, y + s * .6], [x - s * .9, y + s * .5]], [[x + s * .1, y + s * .3], [x + s * .55, y + s * .65], [x + s * .5, y + s * 1.2]]]
      : [[[x - s * .14, y + s * .3], [x - s * .25, y + s * 1.2]], [[x + s * .14, y + s * .3], [x + s * .25, y + s * 1.2]]];
  const shoulder = y - s * .45 + down * .6;
  for (const [w, col] of [[s * .42, WHITE], [s * .22, NIGHT]] as const) for (const l of legs) line(c, col, w, ...l);
  for (const [w, col] of [[s * .38, WHITE], [s * .2, SKIN]] as const) { line(c, col, w, [x - s * .2, shoulder], [x + arm[0][0] * s, shoulder + arm[0][1] * s]); line(c, col, w, [x + s * .2, shoulder], [x + arm[1][0] * s, shoulder + arm[1][1] * s]); }
  slab(c, x - s * .42, y - s * .62 + down * .6, s * .84, s * 1.04 - down * .5, s * .22, WHITE); slab(c, x - s * .32, y - s * .52 + down * .6, s * .64, s * .86 - down * .5, s * .16, SHIRT);
  dot(c, hx, hy, s * .44, WHITE); dot(c, hx, hy, s * .34, SKIN); slab(c, hx - s * .35, hy - s * .25, s * .7, s * .14, 3, DOT);
  const eye = pose === 'headup' ? -s * .1 : s * .04;
  if (pose === 'tired') { for (const k of [-1, 1]) line(c, INK, s * .06, [hx + k * s * .08, hy + eye], [hx + k * s * .2, hy + eye]); line(c, INK, s * .06, [hx - s * .08, hy + s * .2], [hx + s * .08, hy + s * .18]); }
  else { for (const k of [-1, 1]) dot(c, hx + k * s * .12, hy + eye, s * .045, INK); c.strokeStyle = INK; c.lineWidth = s * .055; c.beginPath(); c.arc(hx, hy + eye + s * .05, s * .14, .4, Math.PI - .4); c.stroke(); }
  if (pose === 'flag') { const fx = x + arm[1][0] * s, fy = shoulder + arm[1][1] * s; line(c, BROWN, s * .08, [fx, fy + s * .15], [fx, fy - s * .55]); slab(c, fx, fy - s * .55, s * .55, s * .34, 2, DOT); }
  if (pose === 'press') { slab(c, x + s * .5, y + s * .02, s * .5, s * .16, 4, GOLD); arrow(c, DOT, s * .08, x + s * .75, y - s * .65, x + s * .75, y - s * .12); }
  if (pose === 'headup') arrow(c, DOT, s * .09, x + s * .7, y - s * .5, x + s * .7, y - s * 1.25);
}
const wet = (c: Ctx, x: number, y: number, s: number, big = 1): void => { for (const [dx, dy, k] of [[-.62, -1.25, 1], [.66, -1.1, .85], [-.55, -.8, .7], [.5, -1.5, .7]] as const) drop(c, x + dx * s, y + dy * s, s * .09 * k * big); };

// ---- Puppets on the floor and on the bench, sides of the machine, pages -----------------------------------------------------------------------
const POSE: Record<Puppet, Pose> = { sweat: 'stand', weak: 'tired', calm: 'calm', strong: 'strong' };
const puppet = (k: Puppet, sit: boolean): THREE.Group => scene(`vtzr${sit ? 'r' : 'p'}${k}`, sit ? 0x9a6238 : WOODEN, sit ? GREEN : C.gold, (c, w, h) => {
  fill(c, w, h, sit ? '#e4f6dc' : '#fff0d0'); const s = h * .33, y = h * (sit ? .5 : .52);
  if (sit) bench(c, w * .5, h * .62, w * .72);
  paperman(c, w * .46, y, s, POSE[k], sit); if (k === 'sweat') wet(c, w * .46, y, s, 1.8);
  if (k === 'weak') text(c, '…', w * .82, h * .28, h * .2, DIM); if (k === 'calm') text(c, '♪', w * .82, h * .26, h * .2, SKY); if (k === 'strong') dumbbell(c, w * .8, h * .24, h * .1);
});
const board = (k: string, on: boolean, draw: (c: Ctx, w: number, h: number) => void): THREE.Group => scene(`vtzr${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => { fill(c, w, h, on ? '#fff0d0' : '#eceaf2'); c.globalAlpha = on ? 1 : .55; draw(c, w, h); c.globalAlpha = 1; });
const weigh = (k: Weigh, on: boolean): THREE.Group => board('w' + k, on, (c, w, h) => {
  if (k === 'good') { for (const [x, y] of [[.12, .2], [.3, .46], [.12, .64]] as const) { slab(c, w * x, h * y, w * .36, h * .2, 3, '#fff6dc'); line(c, BROWN, h * .025, [w * x, h * y], [w * (x + .18), h * (y + .11)], [w * (x + .36), h * y]); } who(c, w * .76, h * .36, h * .15, LEAF); tick(c, w * .76, h * .82, h * .11); }
  if (k === 'bad') { paperman(c, w * .42, h * .55, h * .32, 'tired'); wet(c, w * .42, h * .55, h * .32); cross(c, w * .8, h * .5, h * .14); }
  if (k === 'lazy') { bench(c, w * .5, h * .66, w * .8); paperman(c, w * .42, h * .52, h * .28, 'tired', true); text(c, 'z z z', w * .72, h * .26, h * .2, SKY); }
  if (k === 'clock') { dot(c, w * .5, h * .5, h * .34, INK); dot(c, w * .5, h * .5, h * .29, WHITE); line(c, INK, h * .045, [w * .5, h * .28], [w * .5, h * .5], [w * .62, h * .5]); }
});
/** One page of the coach's diary: how long the signal was silent that day. */
const day = (n: 3 | 12 | 17): THREE.Group => scene('vtzrday' + n, WOODEN, C.gold, (c, w, h) => {
  fill(c, w, h, '#fff6e4'); slab(c, 0, 0, w, h * .3, 0, DOT); text(c, `5月${n}日`, w * .5, h * .16, h * .22, WHITE);
  for (let i = 0; i < 8; i++) { const x = w * (.08 + i * .108), gone = (n === 12 && i > 2) || (n === 3 && i === 3) || (n === 17 && i === 5); slab(c, x, h * .46, w * .08, h * .32, 4, gone ? '#d8d5e0' : LEAF); if (gone) cross(c, x + w * .04, h * .62, h * .05); }
});
const small = (k: string, draw: (c: Ctx, w: number, h: number) => void) => (): THREE.Group => scene('vtzrseq' + k, WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); draw(c, w, h); });
const picture = (k: string, base: number, frame: number, back: string, draw: (c: Ctx, w: number, h: number) => void) => (): THREE.Group => scene('vtzr' + k, base, frame, (c, w, h) => { fill(c, w, h, back); draw(c, w, h); });
/** The diary of two weeks: a row for each week, a mark for each day. marked: the days with a short silence. */
const diary = (c: Ctx, w: number, h: number, marked: readonly number[]): void => {
  for (const [i, d] of ['一', '二', '三', '四', '五', '六', '日'].entries()) text(c, d, w * (.1 + i * .133), h * .12, h * .13, i > 4 ? DOT : INK);
  for (let n = 0; n < 14; n++) { const x = w * (.1 + (n % 7) * .133), y = h * (.38 + (n / 7 | 0) * .34); slab(c, x - w * .056, y - h * .13, w * .112, h * .26, 4, n % 7 > 4 ? '#ffe6ee' : WHITE); if (marked.includes(n)) { for (const s of [-1, 1]) slab(c, x + s * w * .018 - w * .009, y - h * .07, w * .018, h * .14, 1, DOT); } else tick(c, x, y, h * .06); }
};
/** A training plan: a week of seven boxes, and how long each one that is used takes. */
const plan = (k: 'day' | 'burst' | 'month'): THREE.Group => scene('vtzrplan' + k, WOODEN, C.gold, (c, w, h) => {
  fill(c, w, h, '#e4f0f6'); slab(c, 0, 0, w, h * .34, 0, WHITE); text(c, { day: '每天十分钟', burst: '一天七小时', month: '一个月一次' }[k], w * .5, h * .18, h * .18, INK);
  if (k === 'month') { calendar(c, w * .3, h * .42, w * .4, h * .5, '30天'); tick(c, w * .76, h * .66, h * .09); return; }
  for (let i = 0; i < 7; i++) { const x = w * (.05 + i * .132), used = k === 'day' || i === 0; slab(c, x, h * .46, w * .11, h * .42, 4, used ? (k === 'day' ? LEAF : DOT) : WHITE); if (used) tick(c, x + w * .055, h * .67, h * .05, WHITE); }
  if (k === 'burst') wet(c, w * .11, h * .82, h * .28);
});

const MADE: Record<string, () => THREE.Group> = {
  // Chapter A: working out.
  zrfit: picture('fit', GRASS, GREEN, '#cfeefb', (c, w, h) => { fill(c, w, h * .62, '#ffd9b0'); slab(c, 0, h * .62, w, h * .38, 0, '#9fd08a'); sun(c, w * .86, h * .2, h * .11); tree(c, w * .12, h * .38, h * .16); paperman(c, w * .5, h * .55, h * .3, 'run'); slab(c, w * .68, h * .5, w * .2, h * .12, 3, BROWN); text(c, '下班', w * .78, h * .56, h * .09, WHITE); }),
  zrgym: picture('gym', TILE, BLUE, '#eceaf6', (c, w, h) => { house(c, w * .5, h * .42, h * .34, '#dfe4ea', '#ffe9c4'); slab(c, w * .29, h * .44, w * .42, h * .16, 3, NIGHT); dumbbell(c, w * .5, h * .52, h * .07); dumbbell(c, w * .5, h * .74, h * .09); slab(c, w * .7, h * .12, w * .2, h * .18, 4, DOT); text(c, '新', w * .8, h * .21, h * .13, WHITE); }),
  zrsweat: picture('sweat', TILE, RED, '#ffe6ee', (c, w, h) => { who(c, w * .5, h * .4, h * .26, LEAF); for (const [x, y, r] of [[.26, .2, .05], [.74, .24, .06], [.3, .48, .04], [.68, .5, .045], [.5, .08, .04]] as const) drop(c, w * x, h * y, h * r); }),
  zrheavy: picture('heavy', WOODEN, BLUE, '#fff0d0', (c, w, h) => { who(c, w * .28, h * .42, h * .15, GOLD); slab(c, w * .42, h * .42, w * .46, h * .46, 4, '#c99455'); line(c, BROWN, h * .03, [w * .65, h * .42], [w * .65, h * .88]); line(c, SKIN, h * .07, [w * .33, h * .72], [w * .44, h * .66]); drop(c, w * .14, h * .28, h * .05); arrow(c, DOT, h * .05, w * .65, h * .12, w * .65, h * .34); }),
  zrstrong: picture('strong', WOODEN, C.gold, '#e4f0f6', (c, w, h) => { who(c, w * .24, h * .42, h * .18, SKY); book(c, w * .46, h * .56, w * .34, h * .26, LEAF); book(c, w * .5, h * .3, w * .34, h * .24, SKY); text(c, '★★★', w * .66, h * .16, h * .16, GOLD); arrow(c, DOT, h * .05, w * .9, h * .7, w * .9, h * .2); }),
  zreasy: picture('easy', TILE, C.gold, '#e4f6dc', (c, w, h) => { slab(c, w * .08, h * .1, w * .34, h * .78, 3, WHITE); text(c, '考试', w * .25, h * .24, h * .12, INK); for (const y of [.44, .6, .76]) { line(c, GREY, h * .03, [w * .13, h * y], [w * .3, h * y]); tick(c, w * .36, h * y, h * .05); } who(c, w * .68, h * .4, h * .18, ROSE); text(c, '～', w * .68, h * .12, h * .2, SKY); }),
  zrmusic: picture('music', WOODEN, RED, '#4a5488', (c, w, h) => { moon(c, w * .1, h * .18, h * .08, '#4a5488'); slab(c, w * .2, h * .6, w * .6, h * .24, h * .1, '#8a5fb0'); who(c, w * .48, h * .34, h * .17, GOLD); c.strokeStyle = INK; c.lineWidth = h * .035; c.beginPath(); c.arc(w * .48, h * .34, h * .19, Math.PI, 0); c.stroke(); for (const s of [-1, 1]) slab(c, w * .48 + s * h * .19 - h * .035, h * .3, h * .07, h * .12, h * .02, DOT); text(c, '♪ ♫', w * .8, h * .28, h * .18, WHITE); }),
  // Chapter B: the steady hand.
  zreffort: picture('effort', WOODEN, C.gold, '#ffe9c4', (c, w, h) => { who(c, w * .2, h * .4, h * .17, ROSE, BROWN); for (const [y, col] of [[.62, SKY], [.46, LEAF], [.3, DOT]] as const) book(c, w * .46, h * y, w * .3, h * .15, col); slab(c, w * .1, h * .8, w * .82, h * .08, 2, BROWN); calendar(c, w * .77, h * .08, w * .2, h * .3, '中文'); }),
  zrlook: picture('look', GRASS, BLUE, '#bfe4fb', (c, w, h) => { for (const [x, y, r] of [[.2, .24, .11], [.28, .2, .14], [.36, .25, .1]] as const) dot(c, w * x, h * y, h * r, WHITE); paperman(c, w * .68, h * .62, h * .28, 'headup'); slab(c, 0, h * .9, w, h * .1, 0, '#9fd08a'); }),
  zrraise: picture('raise', TILE, C.gold, '#dff0fb', (c, w, h) => { for (const [x, col] of [[.22, SKY], [.5, DOT], [.78, LEAF]] as const) { who(c, w * x, h * .5, h * .12, col); if (x === .5) { line(c, SKIN, h * .06, [w * .57, h * .68], [w * .62, h * .24]); dot(c, w * .62, h * .2, h * .05, SKIN); text(c, '?', w * .5, h * .2, h * .24, DOT); } } slab(c, 0, h * .84, w, h * .16, 0, BROWN); }),
  zrbook: picture('book', WOODEN, RED, '#eceaf6', (c, w, h) => { book(c, w * .18, h * .64, w * .6, h * .2, LEAF); slab(c, w * .3, h * .2, w * .36, h * .44, 6, DIM); text(c, '重', w * .48, h * .43, h * .24, WHITE); cross(c, w * .82, h * .3, h * .14); }),
  zrsafe: picture('safe', TILE, GREEN, '#fff0d0', (c, w, h) => { house(c, w * .5, h * .36, h * .44, '#f6e2c0', '#fff6dc'); who(c, w * .4, h * .46, h * .13, SKY, INK); who(c, w * .6, h * .62, h * .09, ROSE, BROWN); c.fillStyle = LEAF; c.beginPath(); c.moveTo(w * .86, h * .12); c.lineTo(w * .97, h * .18); c.lineTo(w * .95, h * .4); c.lineTo(w * .86, h * .52); c.lineTo(w * .77, h * .4); c.lineTo(w * .75, h * .18); c.fill(); tick(c, w * .86, h * .3, h * .07, WHITE); }),
  zrhabit: picture('habit', TILE, C.gold, '#4a5488', (c, w, h) => { fill(c, w * .5, h, '#4a5488'); slab(c, w * .5, 0, w * .5, h, 0, '#ffe9c4'); moon(c, w * .12, h * .2, h * .09, '#4a5488'); sun(c, w * .86, h * .2, h * .1); slab(c, w * .08, h * .58, w * .34, h * .18, 6, '#8a5fb0'); who(c, w * .16, h * .46, h * .1, SKY); text(c, 'z', w * .32, h * .36, h * .18, WHITE); paperman(c, w * .72, h * .58, h * .24, 'strong'); }),
  zrpartner: picture('partner', WOODEN, BLUE, '#dff2ea', (c, w, h) => { house(c, w * .15, h * .14, h * .17, '#dfe4ea'); house(c, w * .85, h * .14, h * .17, '#dfe4ea'); who(c, w * .3, h * .42, h * .14, NIGHT); who(c, w * .7, h * .42, h * .14, BROWN); line(c, SKIN, h * .09, [w * .38, h * .72], [w * .62, h * .72]); dot(c, w * .5, h * .72, h * .07, SKIN); arrow(c, LEAF, h * .045, w * .5, h * .56, w * .5, h * .14); }),
  // Chapter C: how often.
  zrearly: picture('early', TILE, GREEN, '#ffe9c4', (c, w, h) => { sun(c, w * .16, h * .2, h * .1); who(c, w * .4, h * .4, h * .18, LEAF); for (const [y, say] of [[.18, '早睡'], [.46, '早起']] as const) { slab(c, w * .62, h * y, w * .28, h * .22, 4, WHITE); text(c, say, w * .76, h * (y + .12), h * .13, INK); } text(c, '♥', w * .76, h * .84, h * .24, DOT); }),
  zrlate: picture('late', TILE, RED, '#26305c', (c, w, h) => { moon(c, w * .86, h * .18, h * .1, NIGHT); who(c, w * .34, h * .42, h * .2, GREY); for (const s of [-1, 1]) { dot(c, w * .34 + s * h * .07, h * .44, h * .055, DIM); dot(c, w * .34 + s * h * .07, h * .42, h * .025, INK); } slab(c, w * .58, h * .4, w * .18, h * .4, 5, INK); slab(c, w * .6, h * .44, w * .14, h * .3, 3, '#dff0fb'); calendar(c, w * .77, h * .56, w * .2, h * .3, '2点'); }),
  zrcat: picture('cat', WOODEN, C.gold, '#fff0d0', (c, w, h) => { slab(c, w * .14, h * .68, w * .72, h * .18, h * .09, ROSE); c.fillStyle = '#e8a04a'; c.beginPath(); c.ellipse(w * .54, h * .56, w * .24, h * .17, 0, 0, 7); c.fill(); dot(c, w * .34, h * .5, h * .15, '#e8a04a'); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(w * .34 + s * h * .15, h * .42); c.lineTo(w * .34 + s * h * .13, h * .24); c.lineTo(w * .34 + s * h * .03, h * .37); c.fill(); line(c, INK, h * .022, [w * .34 + s * h * .03, h * .5], [w * .34 + s * h * .09, h * .5]); } line(c, '#e8a04a', h * .06, [w * .76, h * .58], [w * .86, h * .46], [w * .84, h * .32]); text(c, 'z z', w * .62, h * .2, h * .2, SKY); }),
  zrforget: picture('forget', TILE, BLUE, '#eceaf6', (c, w, h) => { who(c, w * .22, h * .42, h * .17, NIGHT); for (let i = 0; i < 3; i++) { slab(c, w * .48, h * (.1 + i * .28), w * .4, h * .2, 8, WHITE); line(c, GREY, h * .03, [w * .53, h * (.2 + i * .28)], [w * .72, h * (.2 + i * .28)]); dot(c, w * .88, h * (.1 + i * .28), h * .055, DOT); text(c, String(i + 1), w * .88, h * (.1 + i * .28), h * .07, WHITE); } }),
  zrhike: picture('hike', GRASS, GREEN, '#cfeefb', (c, w, h) => { c.fillStyle = '#7aa870'; c.beginPath(); c.moveTo(0, h); c.lineTo(w * .36, h * .24); c.lineTo(w * .72, h); c.fill(); c.fillStyle = '#5a8a60'; c.beginPath(); c.moveTo(w * .4, h); c.lineTo(w * .72, h * .46); c.lineTo(w, h); c.fill(); who(c, w * .36, h * .14, h * .08, DOT); slab(c, w * .64, h * .08, w * .32, h * .28, 3, WHITE); for (let i = 0; i < 7; i++) slab(c, w * (.66 + i * .041), h * .18, w * .032, h * .1, 1, i === 5 ? DOT : GREY); }),
  zrbusy: picture('busy', TILE, C.gold, '#ffe9c4', (c, w, h) => { calendar(c, w * .36, h * .02, w * .28, h * .25, '周末'); for (const [x, y, col, hair] of [[.12, .42, DOT, INK], [.32, .36, LEAF, BROWN], [.52, .44, GOLD, INK], [.72, .36, ROSE, BROWN], [.9, .44, SKY, INK], [.22, .66, '#8a5fb0', BROWN], [.44, .7, SKY, INK], [.64, .68, '#e07a3a', INK], [.82, .7, LEAF, BROWN]] as const) who(c, w * x, h * y, h * .085, col, hair); }),
  // The small scenes with one word missing under them.
  zrseqhead: small('head', (c, w, h) => paperman(c, w * .45, h * .6, h * .3, 'headup')),
  zrseqhand: small('hand', (c, w, h) => paperman(c, w * .42, h * .62, h * .3, 'flag')),
  zrseqpad: small('pad', (c, w, h) => paperman(c, w * .38, h * .56, h * .3, 'press')),
  zrseqhabit: small('habit', (c, w, h) => { for (let i = 0; i < 7; i++) { slab(c, w * (.06 + i * .128), h * .3, w * .105, h * .34, 4, WHITE); tick(c, w * (.112 + i * .128), h * .47, h * .07); } arrow(c, DOT, h * .045, w * .12, h * .8, w * .86, h * .8); }),
  zrseqweekend: small('weekend', (c, w, h) => diary(c, w, h, [5, 6, 12, 13])),
  zrseqweekday: small('weekday', (c, w, h) => diary(c, w, h, [2])),
  zrfan: () => scene('vtzrfan', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff0d0'); c.fillStyle = DOT; c.beginPath(); c.moveTo(w * .5, h * .78); c.arc(w * .5, h * .78, h * .58, Math.PI + .25, -.25); c.fill(); for (let i = 0; i < 7; i++) { const a = Math.PI + .35 + i * .41; line(c, GOLD, h * .025, [w * .5, h * .78], [w * .5 + Math.cos(a) * h * .55, h * .78 + Math.sin(a) * h * .55]); } line(c, BROWN, h * .08, [w * .5, h * .76], [w * .5, h * .94]); }),
  zrpath: () => scene('vtzrpath', WOODEN, GREEN, (c, w, h) => { fill(c, w, h, '#fff6e4'); for (const [x, y, r] of [[.1, .3, .15], [.24, .18, .12], [.8, .2, .15], [.92, .42, .13], [.14, .66, .12], [.86, .72, .12]] as const) tree(c, w * x, h * y, h * r); c.strokeStyle = '#c99455'; c.lineWidth = h * .16; c.lineCap = 'round'; c.beginPath(); c.moveTo(w * .4, h * 1.02); c.bezierCurveTo(w * .72, h * .76, w * .3, h * .5, w * .56, h * .1); c.stroke(); line(c, INK, h * .016, [w * .02, h * .46], [w * .98, h * .4]); line(c, BROWN, h * .06, [w * .3, h * .18], [w * .5, h * .42], [w * .7, h * .5]); dot(c, w * .7, h * .5, h * .07, LEAF); }),
  /** The old radio relay: a green box with two dials, an aerial and a lamp that blinks. */
  zrrelay: () => { const g = new THREE.Group(); M(g, box(1.7, .5, .9), WOODEN, 0, .25, 0); M(g, box(1.5, .95, .75), 0x3f7a6a, 0, .98, 0); for (const s of [-1, 1]) { M(g, tube(.24, .24, .08, 22), 0xfff1cf, s * .38, 1.08, .4, Math.PI / 2); M(g, box(.04, .2, .02), 0xd8342b, s * .38, 1.13, .46, 0, 0, s * .5); } M(g, box(1.1, .14, .04), 0x241a30, 0, .68, .39); M(g, tube(.025, .025, 1.1, 8), STEEL, .6, 1.95, -.2, 0, 0, -.2); M(g, ball(.07, 10), C.gold, .71, 2.5, -.2);
    const lamp = live(G(g, -.45, 1.56, 0)) as THREE.Group; M(lamp, ball(.13, 14), 0xff5a3a); pack(lamp); bake(g); g.userData.breathe = (t: number): void => { lamp.scale.setScalar(1 + Math.max(0, Math.sin(t * 4)) * .5); }; return g; },
  /** The paper athlete on his feet, running on the spot so that the relay goes on. */
  zrathlete: () => { const g = new THREE.Group(); M(g, tube(.7, .8, .12, 26), WOODEN, 0, .06, 0); const body = live(G(g, 0, .9, 0)) as THREE.Group;
    M(body, box(.62, .7, .08), 0xffffff, 0, .18, -.02); M(body, box(.5, .6, .12), 0xe8705a, 0, .18, 0); M(body, ball(.3, 18), 0xffffff, 0, .84, -.04, 0, 0, 0, [1.1, 1.1, .35]); M(body, ball(.25, 18), 0xf6cfa4, 0, .84, 0, 0, 0, 0, [1, 1, .5]); M(body, box(.5, .09, .2), 0xd8342b, 0, .98, .02); for (const s of [-1, 1]) M(body, ball(.03, 8), C.ink, s * .09, .86, .14);
    const limb = (x: number, y: number, col: number): THREE.Group => { const o = live(G(body, x, y, 0)) as THREE.Group; M(o, box(.17, .56, .07), 0xffffff, 0, -.27, -.02); M(o, box(.11, .5, .11), col, 0, -.25, 0); return o; };
    const arms = [-1, 1].map(s => limb(s * .34, .42, 0xf6cfa4)), legs = [-1, 1].map(s => limb(s * .15, -.12, 0x26305c)); for (const o of [...arms, ...legs]) pack(o); bake(g);
    g.userData.breathe = (t: number): void => { const k = Math.sin(t * 5); arms.forEach((o, i) => { o.rotation.z = (i ? 1 : -1) * (.5 + k * (i ? .5 : -.5)); }); legs.forEach((o, i) => { o.rotation.x = k * (i ? .55 : -.55); }); body.position.y = .9 + Math.abs(k) * .06; }; return g; },
  /** The same athlete, at last on the bench. */
  zrsitter: () => scene('vtzrsitter', 0x9a6238, GREEN, (c, w, h) => { fill(c, w, h, '#e4f6dc'); bench(c, w * .5, h * .62, w * .72); paperman(c, w * .46, h * .5, h * .33, 'calm', true); text(c, '✓', w * .82, h * .28, h * .24, LEAF); }),
};

/** The model of one thing of this stage, or null when the name is not one of its things. */
export function relayProp(what: string): THREE.Group | null {
  const made = MADE[what]; if (made) return made();
  const b = /^zr(?:([pr])(sweat|weak|calm|strong)|([ql])w(good|bad|lazy|clock)|plan(day|burst|month)|day(3|12|17))$/.exec(what); if (!b) return null;
  return b[2] ? puppet(b[2] as Puppet, b[1] === 'r') : b[4] ? weigh(b[4] as Weigh, b[3] === 'l') : b[5] ? plan(b[5] as 'day' | 'burst' | 'month') : day(Number(b[6]) as 3 | 12 | 17);
}
