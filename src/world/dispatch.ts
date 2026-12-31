// The dispatch office of Stage 98 (design/stage-98-plan.md): the room with its wall map, and the pictures of the copies, the resources and the routes.
// It installs itself as the added scene 's98_office' (world/scenes.ts), so world/picnic.ts needs no line for it. No picture carries a word that the player is about to hear or choose.
import * as THREE from 'three';
import { bowl, fill, scene, steam } from './breakfast';
import { text } from './journey';
import { arrow, dot } from './lastbus';
import { C, M, bake, ball, box, canvasTex, geo, mat, ring, tube } from './models';
import { customer, glad, slab } from './prices';
import { addScene } from './scenes';
import { line } from './tally';

/** The four trays of the copies, the four ways over the river, and the four errands of the itinerary; each grey (q…) and found (l…). */
type Tray = 'east' | 'west' | 'other' | 'extra';
type Way = 'bridge' | 'boat' | 'hill' | 'used';
type Errand = 'special' | 'onway' | 'work' | 'posted';
/** A picture for each sentence, a strip over each sentence with a hole (seq…), and the things themselves. */
export type DispatchKey = 'urgent' | 'trip' | 'place' | 'clothes' | 'time' | 'noodle' | 'task'
  | 'stock' | 'key' | 'tangle' | 'chance' | 'meeting' | 'exam' | 'cure'
  | 'rules' | 'shelf' | 'steps' | 'city' | 'flowers' | 'milk'
  | `${'q' | 'l'}c${Tray}` | `${'q' | 'l'}w${Way}` | `${'q' | 'l'}e${Errand}`
  | 'seqtangle' | 'seqchance' | 'seqkey' | 'seqrules' | 'seqsteps' | 'seqcity'
  | 'liked' | 'drawn' | 'walked' | 'north' | 'round' | 'passing'
  | 'readit' | 'printed' | 'ticked' | 'checked' | 'asked' | 'works' | 'told' | 'posting' | 'mapup'
  | 'twobike' | 'splash' | 'lost' | 'notice' | 'map' | 'bothways' | 'sorted';

const WOODEN = 0xd0a874, FLAT = 0xa8a4b0, STEEL = 0xb8c2cc;
type Ctx = CanvasRenderingContext2D;
type Draw = (c: Ctx, w: number, h: number) => void;
const INK = '#3a2430', RED = '#d8342b', LEAF = '#2f9a4a', DIM = '#4c4860', GOLD = '#f2b52a', SKY = '#2f78c4', ROSE = '#d85a8a', WHITE = '#ffffff', WATER = '#5ab4e8', BROWN = '#8a5a34', NIGHT = '#26305c', GREY = '#8a96b0', CREAM = '#fff6e4', PAPER = '#f8ecd0', PALE = '#eceaf2', WARM = '#fff0d0';

// ---- Small painted things -----------------------------------------------------------------------------------------------------------------
const who = (c: Ctx, x: number, y: number, r: number, coat = SKY, hair = INK): void => { customer(c, x, y, r, coat, hair); glad(c, x, y, r); };
/** A sheet of paper with a coloured head and lines of writing. */
const sheet = (c: Ctx, x: number, y: number, w: number, h: number, head = RED, body = WHITE, n = 4): void => { slab(c, x, y, w, h, 4, body); slab(c, x, y, w, h * .18, 4, head); for (let i = 0; i < n; i++) line(c, GREY, h * .04, [x + w * .14, y + h * (.34 + i * .16)], [x + w * (i % 2 ? .7 : .86), y + h * (.34 + i * .16)]); };
const tick = (c: Ctx, x: number, y: number, r: number, col = LEAF): void => line(c, col, r * .34, [x - r, y], [x - r * .25, y + r * .7], [x + r, y - r * .7]);
const cross = (c: Ctx, x: number, y: number, r: number, col = RED): void => { line(c, col, r * .34, [x - r, y - r], [x + r, y + r]); line(c, col, r * .34, [x + r, y - r], [x - r, y + r]); };
const question = (c: Ctx, x: number, y: number, size: number, col = RED): void => text(c, '?', x, y, size, col);
const sun = (c: Ctx, x: number, y: number, r: number, col = GOLD): void => { dot(c, x, y, r, col); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(c, col, r * .2, [x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3], [x + Math.cos(a) * r * 1.75, y + Math.sin(a) * r * 1.75]); } };
const moon = (c: Ctx, x: number, y: number, r: number, sky: string): void => { dot(c, x, y, r, '#f6e08a'); dot(c, x + r * .5, y - r * .25, r * .85, sky); };
const clock = (c: Ctx, x: number, y: number, r: number, hour: number): void => { dot(c, x, y, r, INK); dot(c, x, y, r * .84, WHITE); const a = hour * Math.PI / 6; line(c, INK, r * .18, [x, y], [x + Math.sin(a) * r * .45, y - Math.cos(a) * r * .45]); line(c, INK, r * .1, [x, y], [x, y - r * .68]); };
const tree = (c: Ctx, x: number, y: number, h: number, col = LEAF): void => { slab(c, x - h * .06, y - h * .45, h * .12, h * .45, 0, BROWN); dot(c, x, y - h * .62, h * .3, col); };
const house = (c: Ctx, x: number, y: number, w: number, h: number, roof = RED, wall = '#f6e2c0'): void => { c.fillStyle = roof; c.beginPath(); c.moveTo(x - w * .1, y + h * .4); c.lineTo(x + w / 2, y); c.lineTo(x + w * 1.1, y + h * .4); c.fill(); slab(c, x, y + h * .38, w, h * .62, 0, wall); slab(c, x + w * .36, y + h * .62, w * .28, h * .38, 0, BROWN); };
const bike = (c: Ctx, x: number, y: number, r: number, col = RED): void => { for (const s of [-1, 1]) { c.strokeStyle = INK; c.lineWidth = r * .18; c.beginPath(); c.arc(x + s * r * 1.3, y, r, 0, 7); c.stroke(); } line(c, col, r * .2, [x - r * 1.3, y], [x - r * .3, y - r], [x + r * .7, y - r], [x + r * 1.3, y]); line(c, col, r * .2, [x - r * .3, y - r], [x + r * .1, y], [x + r * .7, y - r]); line(c, INK, r * .22, [x + r * .7, y - r], [x + r * .6, y - r * 1.5], [x + r * 1.1, y - r * 1.5]); };
const bag = (c: Ctx, x: number, y: number, w: number, h: number, col: string): void => { slab(c, x, y, w, h, h * .2, col); c.strokeStyle = col; c.lineWidth = h * .1; c.beginPath(); c.arc(x + w / 2, y, w * .28, Math.PI, 0); c.stroke(); };
const bus = (c: Ctx, x: number, y: number, w: number, h: number, col = GOLD): void => { slab(c, x, y, w, h, h * .2, col); for (let i = 0; i < 3; i++) slab(c, x + w * (.08 + i * .3), y + h * .18, w * .22, h * .36, 2, '#e6f2fb'); for (const k of [.2, .8]) dot(c, x + w * k, y + h, h * .18, INK); };
const pin = (c: Ctx, x: number, y: number, r: number, col = RED): void => { dot(c, x, y - r * 1.2, r, col); c.fillStyle = col; c.beginPath(); c.moveTo(x - r * .9, y - r); c.lineTo(x + r * .9, y - r); c.lineTo(x, y + r * .6); c.fill(); dot(c, x, y - r * 1.2, r * .4, WHITE); };
/** The river as a band across a picture. */
const river = (c: Ctx, w: number, h: number, col = WATER): void => { c.fillStyle = col; c.beginPath(); c.moveTo(w * .42, 0); c.quadraticCurveTo(w * .62, h * .5, w * .42, h); c.lineTo(w * .62, h); c.quadraticCurveTo(w * .82, h * .5, w * .62, 0); c.fill(); };
/** A dotted route over the ground. */
const path = (c: Ctx, col: string, r: number, ...p: [number, number][]): void => { for (let i = 1; i < p.length; i++) for (let k = 0; k <= 5; k++) dot(c, p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 6, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 6, r, col); const [x, y] = p[p.length - 1]; dot(c, x, y, r, col); };

// ---- The boards of the trays, the ways and the errands ----------------------------------------------------------------------------------------
const board = (k: string, on: boolean, draw: Draw): THREE.Group => scene(`vtdp${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => { fill(c, w, h, on ? WARM : PALE); draw(c, w, h); });
const tray = (k: Tray, on: boolean): THREE.Group => board('c' + k, on, (c, w, h) => {
  const red = on ? RED : DIM;
  slab(c, w * .08, h * .72, w * .84, h * .14, 4, on ? BROWN : DIM);
  if (k === 'east') { sheet(c, w * .16, h * .2, w * .32, h * .5, red); sheet(c, w * .52, h * .2, w * .32, h * .5, red); sun(c, w * .9, h * .16, h * .07, on ? GOLD : DIM); }
  if (k === 'west') { sheet(c, w * .14, h * .18, w * .34, h * .52, red); tick(c, w * .68, h * .3, h * .1, on ? LEAF : DIM); tick(c, w * .68, h * .56, h * .1, on ? LEAF : DIM); }
  if (k === 'other') { sheet(c, w * .14, h * .2, w * .32, h * .5, red); arrow(c, on ? SKY : DIM, h * .05, w * .5, h * .45, w * .64, h * .45); house(c, w * .66, h * .3, w * .22, h * .38, on ? GREY : DIM, PALE); question(c, w * .77, h * .18, h * .2, red); }
  if (k === 'extra') { sheet(c, w * .12, h * .2, w * .3, h * .5, red); text(c, '+', w * .48, h * .46, h * .2, INK); slab(c, w * .56, h * .2, w * .32, h * .5, 3, on ? PAPER : '#dedbe6'); line(c, on ? WATER : DIM, h * .06, [w * .72, h * .22], [w * .66, h * .46], [w * .74, h * .68]); pin(c, w * .64, h * .4, h * .05, red); pin(c, w * .8, h * .6, h * .05, red); }
});
const way = (k: Way, on: boolean): THREE.Group => board('w' + k, on, (c, w, h) => {
  fill(c, w, h, on ? '#dff0c8' : PALE);
  if (k === 'bridge') { river(c, w, h, on ? WATER : '#a8a4b8'); slab(c, w * .26, h * .52, w * .5, h * .1, 3, on ? BROWN : DIM); for (let i = 0; i < 5; i++) line(c, on ? BROWN : DIM, h * .025, [w * (.3 + i * .1), h * .52], [w * (.3 + i * .1), h * .36]); line(c, on ? BROWN : DIM, h * .04, [w * .28, h * .36], [w * .74, h * .36]); who(c, w * .2, h * .3, h * .1, on ? SKY : DIM, on ? INK : DIM); tick(c, w * .86, h * .24, h * .1, on ? LEAF : DIM); }
  if (k === 'boat') { river(c, w, h, on ? WATER : '#a8a4b8'); c.fillStyle = on ? BROWN : DIM; c.beginPath(); c.moveTo(w * .38, h * .58); c.lineTo(w * .72, h * .58); c.lineTo(w * .65, h * .74); c.lineTo(w * .45, h * .74); c.fill(); question(c, w * .55, h * .3, h * .3, on ? RED : DIM); clock(c, w * .16, h * .24, h * .12, 3); }
  if (k === 'hill') { c.fillStyle = on ? '#8fb46a' : '#b8b4c4'; c.beginPath(); c.moveTo(w * .06, h * .9); c.lineTo(w * .42, h * .14); c.lineTo(w * .62, h * .56); c.lineTo(w * .72, h * .36); c.lineTo(w * .96, h * .9); c.fill(); line(c, on ? INK : DIM, h * .04, [w * .16, h * .88], [w * .6, h * .72], [w * .3, h * .62], [w * .58, h * .5], [w * .4, h * .42], [w * .5, h * .32], [w * .4, h * .22]); cross(c, w * .82, h * .2, h * .07, on ? RED : DIM); }
  if (k === 'used') { sheet(c, w * .2, h * .12, w * .44, h * .74, on ? LEAF : DIM); tick(c, w * .76, h * .3, h * .14, on ? LEAF : DIM); c.strokeStyle = on ? RED : DIM; c.lineWidth = h * .04; c.beginPath(); c.arc(w * .76, h * .66, h * .16, 0, 7); c.stroke(); dot(c, w * .76, h * .66, h * .07, on ? RED : DIM); }
});
const errand = (k: Errand, on: boolean): THREE.Group => board('e' + k, on, (c, w, h) => {
  const red = on ? RED : DIM, coat = on ? SKY : DIM, hair = on ? INK : DIM;
  slab(c, 0, h * .8, w, h * .2, 0, on ? '#c8e0a0' : '#cfcbd8');
  if (k === 'special') { house(c, w * .04, h * .44, w * .2, h * .36, red); house(c, w * .76, h * .44, w * .2, h * .36, on ? SKY : DIM); arrow(c, red, h * .05, w * .26, h * .46, w * .72, h * .46); arrow(c, red, h * .05, w * .72, h * .66, w * .26, h * .66); slab(c, w * .4, h * .12, w * .2, h * .2, 4, WHITE); line(c, red, h * .06, [w * .5, h * .15], [w * .5, h * .29]); line(c, red, h * .06, [w * .44, h * .22], [w * .56, h * .22]); }
  if (k === 'onway') { who(c, w * .18, h * .3, h * .12, coat, hair); house(c, w * .74, h * .4, w * .22, h * .4, on ? SKY : DIM); arrow(c, on ? LEAF : DIM, h * .05, w * .3, h * .66, w * .7, h * .66); slab(c, w * .44, h * .42, w * .16, h * .14, 2, WHITE); line(c, red, h * .025, [w * .44, h * .42], [w * .52, h * .5], [w * .6, h * .42]); }
  if (k === 'work') { c.fillStyle = on ? '#8fb46a' : '#b8b4c4'; c.beginPath(); c.moveTo(w * .46, h * .8); c.lineTo(w * .7, h * .2); c.lineTo(w * .96, h * .8); c.fill(); who(c, w * .24, h * .28, h * .12, coat, hair); bag(c, w * .34, h * .58, w * .16, h * .18, on ? BROWN : DIM); }
  if (k === 'posted') { slab(c, w * .08, h * .18, w * .28, h * .62, 2, on ? BROWN : DIM); slab(c, w * .42, h * .14, w * .34, h * .42, 3, WHITE); line(c, on ? WATER : DIM, h * .05, [w * .5, h * .18], [w * .6, h * .34], [w * .54, h * .52]); pin(c, w * .68, h * .38, h * .06, red); who(c, w * .62, h * .6, h * .07, coat, hair); who(c, w * .86, h * .56, h * .08, on ? ROSE : DIM, hair); }
});

// ---- The pictures, one for each sentence -------------------------------------------------------------------------------------------------------
const picture = (k: string, back: string, draw: Draw) => (): THREE.Group => scene('vtdp' + k, WOODEN, C.gold, (c, w, h) => { fill(c, w, h, back); draw(c, w, h); });
/** A route from a house to a door, for the three boards of a chapter's last choice. */
const routeBoard = (k: string, draw: Draw) => picture(k, '#e4f2d4', draw);
const ends = (c: Ctx, w: number, h: number): void => { house(c, w * .04, h * .5, w * .18, h * .36); house(c, w * .78, h * .12, w * .18, h * .36, SKY); };

const MADE: Record<DispatchKey, () => THREE.Group> = {
  ...Object.fromEntries((['east', 'west', 'other', 'extra'] as const).flatMap(k => [[`qc${k}`, () => tray(k, false)], [`lc${k}`, () => tray(k, true)]])),
  ...Object.fromEntries((['bridge', 'boat', 'hill', 'used'] as const).flatMap(k => [[`qw${k}`, () => way(k, false)], [`lw${k}`, () => way(k, true)]])),
  ...Object.fromEntries((['special', 'onway', 'work', 'posted'] as const).flatMap(k => [[`qe${k}`, () => errand(k, false)], [`le${k}`, () => errand(k, true)]])),
  urgent: picture('urgent', WARM, (c, w, h) => { sheet(c, w * .32, h * .08, w * .36, h * .62, RED); text(c, '!', w * .5, h * .46, h * .34, RED); who(c, w * .14, h * .48, h * .11, SKY); who(c, w * .86, h * .48, h * .11, LEAF, BROWN); }),
  trip: picture('trip', '#dff0fb', (c, w, h) => { c.fillStyle = '#8fb46a'; c.beginPath(); c.moveTo(w * .34, h * .86); c.lineTo(w * .66, h * .2); c.lineTo(w * .98, h * .86); c.fill(); sun(c, w * .84, h * .2, h * .08); bag(c, w * .1, h * .5, w * .24, h * .34, RED); who(c, w * .46, h * .46, h * .1, GOLD); }),
  place: picture('place', '#e4f4e0', (c, w, h) => { tree(c, w * .14, h * .84, h * .66); tree(c, w * .32, h * .84, h * .46, '#6ab04a'); bus(c, w * .48, h * .46, w * .42, h * .3); slab(c, 0, h * .84, w, h * .16, 0, GREY); sun(c, w * .6, h * .2, h * .08); }),
  clothes: picture('clothes', '#fdeee2', (c, w, h) => { slab(c, w * .14, h * .22, w * .26, h * .52, h * .06, SKY); for (const s of [0, 1]) line(c, SKY, h * .12, [w * (.14 + s * .26), h * .28], [w * (.06 + s * .42), h * .62]); slab(c, w * .58, h * .22, w * .28, h * .18, 3, BROWN); slab(c, w * .58, h * .36, w * .11, h * .42, 3, BROWN); slab(c, w * .75, h * .36, w * .11, h * .42, 3, BROWN); text(c, '+', w * .5, h * .5, h * .22, INK); }),
  time: picture('time', '#e4f1fb', (c, w, h) => { clock(c, w * .2, h * .46, h * .2, 3); cross(c, w * .2, h * .46, h * .14); arrow(c, SKY, h * .06, w * .38, h * .46, w * .56, h * .46); slab(c, w * .6, h * .2, w * .32, h * .56, 4, WHITE); slab(c, w * .6, h * .2, w * .32, h * .14, 4, LEAF); clock(c, w * .76, h * .55, h * .15, 10); }),
  noodle: picture('noodle', '#fff0d0', (c, w, h) => { bowl(c, w * .36, h * .52, h * .28, RED, '#f6c65a'); steam(c, w * .36, h * .4, h * .24); dot(c, w * .3, h * .52, h * .05, BROWN); dot(c, w * .42, h * .5, h * .05, BROWN); slab(c, w * .68, h * .46, w * .16, h * .32, 4, '#dff0fb'); slab(c, w * .7, h * .54, w * .12, h * .22, 3, '#b86a2c'); }),
  task: picture('task', '#eaf4ee', (c, w, h) => { sheet(c, w * .24, h * .1, w * .44, h * .76, LEAF, WHITE, 3); tick(c, w * .72, h * .56, h * .2); dot(c, w * .82, h * .22, h * .12, GOLD); text(c, '★', w * .82, h * .23, h * .15, WHITE); }),
  stock: picture('stock', PAPER, (c, w, h) => { for (const y of [.46, .86]) slab(c, w * .08, h * y, w * .84, h * .06, 2, BROWN); bike(c, w * .28, h * .34, h * .1); bag(c, w * .62, h * .22, w * .2, h * .24, LEAF); slab(c, w * .16, h * .62, w * .24, h * .24, 3, WHITE); line(c, WATER, h * .04, [w * .28, h * .63], [w * .24, h * .74], [w * .3, h * .84]); for (let i = 0; i < 3; i++) slab(c, w * (.52 + i * .12), h * .66, w * .09, h * .2, 2, [RED, SKY, GOLD][i]); }),
  key: picture('key', '#fff0d0', (c, w, h) => { slab(c, w * .12, h * .44, w * .34, h * .42, 4, SKY); slab(c, w * .46, h * .44, w * .34, h * .42, 4, SKY); slab(c, w * .15, h * .48, w * .29, h * .34, 2, PAPER); slab(c, w * .48, h * .48, w * .29, h * .34, 2, PAPER); dot(c, w * .46, h * .22, h * .12, GOLD); dot(c, w * .46, h * .22, h * .05, WARM); line(c, GOLD, h * .07, [w * .54, h * .22], [w * .8, h * .22], [w * .8, h * .32]); line(c, GOLD, h * .05, [w * .72, h * .22], [w * .72, h * .3]); }),
  tangle: picture('tangle', '#f2eefb', (c, w, h) => { for (const [col, d] of [[RED, 0], [SKY, .08], [LEAF, -.08]] as const) { c.strokeStyle = col; c.lineWidth = h * .035; c.beginPath(); c.moveTo(w * .08, h * (.5 + d * 3)); c.bezierCurveTo(w * .9, h * (.0 + d), w * .1, h * (1 - d), w * .92, h * (.5 - d * 3)); c.stroke(); c.beginPath(); c.ellipse(w * (.5 + d), h * .5, w * .16, h * .24, d * 9, 0, 7); c.stroke(); } question(c, w * .86, h * .18, h * .2, INK); }),
  chance: picture('chance', '#e4f1fb', (c, w, h) => { for (const [i, k] of [.2, .36, .56, .76].entries()) slab(c, w * (.12 + i * .2), h * (.86 - k), w * .13, h * k, 3, i === 3 ? LEAF : '#9ac4e8'); arrow(c, GOLD, h * .07, w * .12, h * .52, w * .7, h * .14); }),
  meeting: picture('meeting', '#fff6e4', (c, w, h) => { slab(c, w * .12, h * .62, w * .76, h * .1, 3, BROWN); who(c, w * .26, h * .3, h * .12, SKY); who(c, w * .5, h * .3, h * .12, ROSE, BROWN); slab(c, w * .66, h * .34, w * .18, h * .26, 2, PALE); question(c, w * .75, h * .47, h * .2); clock(c, w * .86, h * .16, h * .11, 2); }),
  exam: picture('exam', '#e4f4e0', (c, w, h) => { sheet(c, w * .4, h * .1, w * .36, h * .78, SKY); who(c, w * .2, h * .36, h * .13, GOLD); line(c, BROWN, h * .05, [w * .66, h * .74], [w * .86, h * .4]); tick(c, w * .86, h * .2, h * .09, GOLD); }),
  cure: picture('cure', '#eaf4ee', (c, w, h) => { slab(c, w * .12, h * .46, w * .26, h * .4, 5, WHITE); slab(c, w * .17, h * .34, w * .16, h * .13, 3, GREY); line(c, RED, h * .06, [w * .25, h * .56], [w * .25, h * .76]); line(c, RED, h * .06, [w * .19, h * .66], [w * .31, h * .66]); arrow(c, SKY, h * .05, w * .42, h * .62, w * .56, h * .62); who(c, w * .74, h * .3, h * .16, LEAF); tick(c, w * .9, h * .18, h * .08); }),
  rules: picture('rules', '#fff0d0', (c, w, h) => { sheet(c, w * .46, h * .06, w * .42, h * .86, SKY, PAPER, 4); who(c, w * .2, h * .34, h * .13, INK); line(c, GREY, h * .03, [w * .2, h * .66], [w * .28, h * .56]); slab(c, w * .26, h * .5, w * .1, h * .09, 3, GOLD); }),
  shelf: picture('shelf', PAPER, (c, w, h) => { slab(c, w * .08, h * .56, w * .54, h * .06, 2, BROWN); slab(c, w * .12, h * .34, w * .1, h * .22, 2, SKY); dot(c, w * .33, h * .46, h * .1, GOLD); slab(c, w * .44, h * .4, w * .14, h * .16, 3, RED); who(c, w * .8, h * .3, h * .13, LEAF, BROWN); line(c, '#f3c89c', h * .07, [w * .74, h * .6], [w * .6, h * .48]); }),
  steps: picture('steps', '#e4f1fb', (c, w, h) => { for (let i = 0; i < 4; i++) slab(c, w * (.1 + i * .2), h * (.74 - i * .16), w * .2, h * (.16 + i * .16), 2, ['#9ac4e8', '#7ab0e0', '#5a9ad0', SKY][i]); who(c, w * .74, h * .06, h * .08, ROSE, BROWN); text(c, '中', w * .2, h * .44, h * .2, RED); }),
  city: picture('city', '#dff0fb', (c, w, h) => { for (const [x, k] of [[.62, .5], [.74, .68], [.86, .4]] as const) { slab(c, w * x, h * (.82 - k), w * .1, h * k, 2, GREY); for (let i = 0; i < 3; i++) slab(c, w * (x + .02), h * (.88 - k + i * .11), w * .06, h * .05, 1, GOLD); } slab(c, 0, h * .82, w, h * .18, 0, '#9a8a70'); who(c, w * .2, h * .3, h * .13, INK); bag(c, w * .34, h * .58, w * .18, h * .2, BROWN); arrow(c, RED, h * .05, w * .34, h * .26, w * .54, h * .26); }),
  flowers: picture('flowers', '#fdeef4', (c, w, h) => { who(c, w * .24, h * .34, h * .14, ROSE, BROWN); for (const [x, y, col] of [[.46, .34, RED], [.54, .26, GOLD], [.6, .4, ROSE]] as const) { line(c, LEAF, h * .03, [w * x, h * y], [w * .52, h * .68]); dot(c, w * x, h * y, h * .08, col); } house(c, w * .72, h * .46, w * .22, h * .38, SKY); arrow(c, RED, h * .04, w * .42, h * .8, w * .68, h * .8); arrow(c, RED, h * .04, w * .68, h * .9, w * .42, h * .9); }),
  milk: picture('milk', '#eaf4ee', (c, w, h) => { house(c, w * .06, h * .3, w * .3, h * .5, LEAF); slab(c, w * .12, h * .42, w * .18, h * .1, 2, WHITE); who(c, w * .62, h * .26, h * .14, SKY); bag(c, w * .72, h * .56, w * .16, h * .24, GOLD); slab(c, w * .75, h * .44, w * .08, h * .18, 3, WHITE); slab(c, w * .77, h * .38, w * .04, h * .08, 1, SKY); arrow(c, GREY, h * .04, w * .36, h * .86, w * .96, h * .86); }),
  seqtangle: picture('seqtangle', CREAM, (c, w, h) => { who(c, w * .2, h * .3, h * .14, SKY); question(c, w * .36, h * .2, h * .24); for (const [col, d] of [[RED, 0], [LEAF, .1]] as const) { c.strokeStyle = col; c.lineWidth = h * .04; c.beginPath(); c.moveTo(w * .44, h * .5); c.bezierCurveTo(w * .9, h * (.05 + d), w * .4, h * (.95 - d), w * .92, h * (.4 + d * 3)); c.stroke(); } }),
  seqchance: picture('seqchance', CREAM, (c, w, h) => { sun(c, w * .2, h * .3, h * .1); slab(c, w * .4, h * .4, w * .5, h * .14, h * .07, PALE); slab(c, w * .4, h * .4, w * .42, h * .14, h * .07, LEAF); arrow(c, GOLD, h * .05, w * .5, h * .7, w * .84, h * .7); }),
  seqkey: picture('seqkey', CREAM, (c, w, h) => { for (let i = 0; i < 7; i++) tick(c, w * (.1 + i * .08), h * .26, h * .04, SKY); dot(c, w * .3, h * .62, h * .14, GOLD); dot(c, w * .3, h * .62, h * .06, CREAM); line(c, GOLD, h * .08, [w * .4, h * .62], [w * .76, h * .62], [w * .76, h * .76]); line(c, GOLD, h * .06, [w * .64, h * .62], [w * .64, h * .72]); }),
  seqrules: picture('seqrules', CREAM, (c, w, h) => { who(c, w * .22, h * .28, h * .13, INK); sheet(c, w * .44, h * .08, w * .46, h * .84, SKY, WHITE, 4); }),
  seqsteps: picture('seqsteps', CREAM, (c, w, h) => { who(c, w * .2, h * .3, h * .13, ROSE, BROWN); for (let i = 0; i < 3; i++) slab(c, w * (.4 + i * .18), h * (.66 - i * .2), w * .14, h * (.2 + i * .2), 2, SKY); arrow(c, LEAF, h * .05, w * .4, h * .42, w * .86, h * .1); }),
  seqcity: picture('seqcity', CREAM, (c, w, h) => { bag(c, w * .12, h * .42, w * .26, h * .36, BROWN); bus(c, w * .5, h * .4, w * .4, h * .34, RED); }),
  liked: routeBoard('liked', (c, w, h) => { ends(c, w, h); path(c, ROSE, h * .03, [w * .24, h * .66], [w * .76, h * .36]); text(c, '♥', w * .46, h * .34, h * .26, ROSE); tree(c, w * .42, h * .9, h * .3); tree(c, w * .62, h * .86, h * .3, '#6ab04a'); }),
  drawn: routeBoard('drawn', (c, w, h) => { slab(c, w * .02, h * .04, w * .96, h * .92, 4, PAPER); ends(c, w, h); line(c, INK, h * .03, [w * .24, h * .66], [w * .76, h * .32]); line(c, BROWN, h * .06, [w * .5, h * .86], [w * .64, h * .6]); dot(c, w * .65, h * .58, h * .03, INK); question(c, w * .4, h * .3, h * .22); }),
  walked: routeBoard('walked', (c, w, h) => { ends(c, w, h); path(c, BROWN, h * .035, [w * .24, h * .7], [w * .44, h * .82], [w * .62, h * .66], [w * .76, h * .4]); for (const [x, y] of [[.34, .66], [.52, .62], [.7, .72]]) tick(c, w * x, h * y, h * .06); who(c, w * .48, h * .16, h * .09, LEAF); }),
  north: routeBoard('north', (c, w, h) => { ends(c, w, h); path(c, GREY, h * .035, [w * .24, h * .6], [w * .3, h * .2], [w * .56, h * .16], [w * .74, h * .24]); pin(c, w * .56, h * .84, h * .1); }),
  round: routeBoard('round', (c, w, h) => { house(c, w * .06, h * .4, w * .2, h * .4); pin(c, w * .82, h * .56, h * .12); arrow(c, RED, h * .05, w * .3, h * .42, w * .72, h * .42); arrow(c, RED, h * .05, w * .72, h * .68, w * .3, h * .68); clock(c, w * .5, h * .18, h * .1, 5); }),
  passing: routeBoard('passing', (c, w, h) => { ends(c, w, h); path(c, BROWN, h * .035, [w * .24, h * .66], [w * .5, h * .56], [w * .76, h * .36]); pin(c, w * .5, h * .5, h * .11); }),
  readit: picture('readit', CREAM, (c, w, h) => { sheet(c, w * .34, h * .08, w * .34, h * .82, RED); who(c, w * .18, h * .34, h * .12, SKY); tick(c, w * .82, h * .46, h * .14); }),
  printed: picture('printed', CREAM, (c, w, h) => { slab(c, w * .22, h * .46, w * .56, h * .34, 6, GREY); slab(c, w * .32, h * .12, w * .36, h * .38, 2, WHITE); line(c, RED, h * .05, [w * .38, h * .22], [w * .62, h * .22]); slab(c, w * .28, h * .64, w * .44, h * .24, 2, WHITE); dot(c, w * .72, h * .54, h * .04, LEAF); }),
  ticked: picture('ticked', CREAM, (c, w, h) => { sheet(c, w * .26, h * .1, w * .48, h * .8, LEAF); tick(c, w * .7, h * .6, h * .22); }),
  checked: picture('checked', CREAM, (c, w, h) => { slab(c, w * .16, h * .12, w * .56, h * .76, 4, PAPER); line(c, WATER, h * .06, [w * .46, h * .16], [w * .36, h * .48], [w * .48, h * .82]); pin(c, w * .28, h * .4, h * .06); pin(c, w * .6, h * .68, h * .06); c.strokeStyle = INK; c.lineWidth = h * .05; c.beginPath(); c.arc(w * .72, h * .4, h * .18, 0, 7); c.stroke(); line(c, INK, h * .07, [w * .78, h * .54], [w * .88, h * .74]); }),
  asked: picture('asked', '#dff0fb', (c, w, h) => { who(c, w * .2, h * .3, h * .13, SKY); slab(c, w * .36, h * .14, w * .2, h * .24, h * .1, WHITE); question(c, w * .46, h * .26, h * .18); river(c, w, h); who(c, w * .86, h * .3, h * .12, LEAF, BROWN); }),
  works: picture('works', CREAM, (c, w, h) => { c.strokeStyle = RED; c.lineWidth = h * .06; c.beginPath(); c.arc(w * .5, h * .5, h * .34, 0, 7); c.stroke(); tick(c, w * .5, h * .5, h * .18, RED); }),
  told: picture('told', CREAM, (c, w, h) => { who(c, w * .2, h * .32, h * .14, LEAF); slab(c, w * .4, h * .12, w * .52, h * .52, h * .12, WHITE); for (let i = 0; i < 4; i++) line(c, GREY, h * .035, [w * .46, h * (.22 + i * .11)], [w * (.84 - i % 2 * .1), h * (.22 + i * .11)]); }),
  posting: picture('posting', '#e4f4e0', (c, w, h) => { who(c, w * .22, h * .24, h * .12, SKY); bike(c, w * .28, h * .7, h * .11); slab(c, w * .62, h * .3, w * .18, h * .44, h * .05, LEAF); slab(c, w * .66, h * .4, w * .1, h * .05, 1, INK); slab(c, w * .46, h * .34, w * .14, h * .12, 2, WHITE); arrow(c, RED, h * .04, w * .46, h * .52, w * .6, h * .46); }),
  mapup: picture('mapup', PAPER, (c, w, h) => { slab(c, w * .24, h * .1, w * .52, h * .56, 3, WHITE); line(c, WATER, h * .06, [w * .5, h * .14], [w * .42, h * .36], [w * .52, h * .62]); pin(c, w * .66, h * .44, h * .06); pin(c, w * .34, h * .34, h * .06); for (const [x, col] of [[.16, SKY], [.84, ROSE]] as const) who(c, w * x, h * .5, h * .1, col); }),
  twobike: picture('twobike', '#fdeee2', (c, w, h) => { bike(c, w * .5, h * .7, h * .17); who(c, w * .42, h * .2, h * .12, LEAF); who(c, w * .6, h * .24, h * .12, GOLD, BROWN); question(c, w * .84, h * .2, h * .24); }),
  splash: picture('splash', '#dff0fb', (c, w, h) => { slab(c, 0, h * .6, w, h * .4, 0, WATER); dot(c, w * .5, h * .56, h * .14, '#f3c89c'); for (const [x, y] of [[.3, .42], [.38, .26], [.62, .24], [.72, .42], [.52, .18]]) dot(c, w * x, h * y, h * .045, WATER); }),
  lost: picture('lost', '#eceaf2', (c, w, h) => { path(c, GREY, h * .03, [w * .1, h * .8], [w * .4, h * .5], [w * .24, h * .3], [w * .6, h * .24], [w * .5, h * .7], [w * .86, h * .6]); who(c, w * .86, h * .22, h * .11, SKY); question(c, w * .7, h * .14, h * .22); }),
  notice: picture('notice', CREAM, (c, w, h) => { sheet(c, w * .12, h * .1, w * .36, h * .78, RED); sheet(c, w * .54, h * .18, w * .3, h * .62, SKY); }),
  map: picture('map', PAPER, (c, w, h) => { river(c, w, h); for (const [x, y] of [[.1, .2], [.22, .56], [.78, .16], [.8, .6]]) house(c, w * x, h * y, w * .12, h * .26); question(c, w * .24, h * .22, h * .22); }),
  bothways: picture('bothways', '#e4f2d4', (c, w, h) => { slab(c, w * .5, 0, w * .5, h, 0, NIGHT); house(c, w * .42, h * .36, w * .16, h * .4); sun(c, w * .14, h * .2, h * .08); moon(c, w * .86, h * .2, h * .09, NIGHT); path(c, BROWN, h * .035, [w * .06, h * .84], [w * .4, h * .72]); path(c, GOLD, h * .035, [w * .96, h * .86], [w * .76, h * .66], [w * .6, h * .74]); for (const [x, y] of [[.72, .56], [.88, .72]]) { dot(c, w * x, h * y, h * .05, GOLD); line(c, GREY, h * .02, [w * x, h * y], [w * x, h * (y + .16)]); } }),
  sorted: picture('sorted', CREAM, (c, w, h) => { for (const [i, col] of [RED, SKY, LEAF].entries()) { sheet(c, w * (.08 + i * .3), h * .18, w * .24, h * .56, col); tick(c, w * (.2 + i * .3), h * .86, h * .07); } }),
} as Record<DispatchKey, () => THREE.Group>;

// ---- The office -------------------------------------------------------------------------------------------------------------------------------------
/** A dispatch office: a map of the two banks on the back wall, shelves of parcels, a counter and a bicycle. */
function office(): THREE.Group {
  const root = new THREE.Group(), floor = canvasTex(512, 512, c => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? '#d9a870' : '#c8935e'; c.fillRect(x * 64, y * 64, 64, 64); c.strokeStyle = 'rgba(90,52,30,.3)'; c.lineWidth = 2; c.strokeRect(x * 64 + 1, y * 64 + 1, 62, 62); } }, 5, 5);
  M(root, geo('fairground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: 'dpfloor', map: floor }), 0, 0, 0, -Math.PI / 2).castShadow = false;
  M(root, geo('mplain', () => new THREE.CircleGeometry(95, 40)), 0x6a7a58, 0, -.05, 0, -Math.PI / 2).castShadow = false;
  M(root, box(23, 8, .3), 0xcfe0d8, 0, 4, -9.8); for (const s of [-1, 1]) { M(root, box(.3, 8, 20), 0xcfe0d8, s * 11.3, 4, 0); M(root, box(.1, 1.2, 20), 0x3f7a70, s * 11.1, .6, 0); } M(root, box(23, 1.2, .1), 0x3f7a70, 0, .6, -9.6);
  const map = canvasTex(1024, 512, c => { fill(c, 1024, 512, '#f6e8c4'); river(c, 1024, 512); for (const [x, y] of [[90, 90], [240, 300], [150, 380], [760, 80], [860, 260], [720, 370]]) house(c, x, y, 70, 80); path(c, RED, 6, [150, 150], [300, 260], [190, 400]); path(c, LEAF, 6, [780, 140], [900, 300], [760, 420]); c.strokeStyle = GREY; c.lineWidth = 8; c.setLineDash([18, 14]); c.strokeRect(330, 60, 110, 110); });
  M(root, box(9.4, 4.9, .14), C.wood, 0, 4.1, -9.6); M(root, geo('dpmap', () => new THREE.PlaneGeometry(9, 4.5)), mat(0xffffff, { k: 'dpmap', map }), 0, 4.1, -9.5);
  for (const s of [-1, 1]) for (const y of [1.6, 3.2, 4.8]) { M(root, box(4, .14, .9), C.wood, s * 8, y, -9.2); for (let i = 0; i < 4; i++) M(root, box(.74, .6, .6), [0xc98a4a, 0xe8c088, 0x5a9ad0, 0xd8564a][(i + Math.round(y * 2) + (s > 0 ? 1 : 0)) % 4], s * 8 - 1.4 + i * .94, y + .38, -9.15); }
  M(root, box(4.6, 1.1, 1.2), 0xb8744a, -7.6, .55, -6.6); M(root, box(4.8, .14, 1.4), 0xfff1cf, -7.6, 1.17, -6.6); for (let i = 0; i < 4; i++) M(root, box(.6, .1 + i * .05, .44), 0xfdf6e8, -9.2 + i * .8, 1.3 + i * .025, -6.6, 0, .15 * (i % 2 ? 1 : -1));
  for (const x of [6.8, 8.8]) M(root, ring(.62, .07, 24), C.ink, x, .7, -6.6); M(root, tube(.05, .05, 2.1, 8), C.verm, 7.8, 1.1, -6.6, 0, 0, Math.PI / 2); M(root, tube(.05, .05, 1.1, 8), C.verm, 7.3, .95, -6.6, 0, 0, .9); M(root, tube(.05, .05, 1.1, 8), C.verm, 8.3, .95, -6.6, 0, 0, -.9); M(root, box(.5, .12, .2), C.ink, 7.1, 1.5, -6.6);
  for (const x of [-4.2, 4.2]) { M(root, tube(.02, .02, 1.6, 6), C.dark, x, 7.2, -5); M(root, ball(.42, 18), mat(0xffd98a, { glow: .9 }), x, 6.3, -5); }
  return bake(root);
}

addScene({ name: 's98_office', build: office, prop: name => (MADE as Record<string, (() => THREE.Group) | undefined>)[name.replace(/^s98_/, '')]?.() ?? null });
