// What stands in the interview room in Stage 77 (design/stage-77-plan.md): the name cards of five kinds of study, the job notices, the interview chairs, what Rui has done and what she hopes for,
// the sorting machine in the applicant's chair, and the sea it sends a letter to.
// The room is the town office of Stage 47 (src/world/office.ts). The meadow's own code (src/world/picnic.ts) puts these things out.
import * as THREE from 'three';
import { fill, oval, scene } from './breakfast';
import { live, text } from './journey';
import { arrow, dot } from './lastbus';
import { C, G, M, bake, ball, box, cone, ring, tube } from './models';
import { ground, mark } from './office';
import { customer, glad, slab } from './prices';
import { line } from './tally';

/** A chair of the panel: for somebody with a bachelor's, a master's or a doctor's degree, or for the professor. */
type Seat = 'bach' | 'master' | 'phd' | 'prof';
/** A side of Rui's table: her work and her journey lie in the past, her dream and the work she wants lie ahead. */
type Side = 'work' | 'trip' | 'dream' | 'role';
/** grad to future: a picture for each word. q…, l…: a chair or a shelf, empty; and the same, taken. walk…: a job notice with one word missing under it.
 *  bot: the sorting machine in the applicant's chair. flop: it has seated the professor upside down. labels: two letters for one village. sea: it throws one of them into the water. */
export type InterviewProp = `iv${'grad' | 'grads' | 'bach' | 'master' | 'phd' | 'post' | 'prof' | 'study' | 'major' | 'job' | 'hire' | 'apply' | 'talk' | 'power' | 'exp' | 'trip' | 'role' | 'ideal' | 'dream' | 'future'
  | `${'q' | 'l'}${Seat | Side}` | `walk${'a' | 'b' | 'c' | 'd'}` | 'bot' | 'flop' | 'labels' | 'sea'}`;

const WOODEN = 0xd0a874, STEEL = 0xb8c2cc, BLUE = 0x2f78c4, GREEN = 0x3f9a62, RED = 0xe0523a, FLAT = 0xa8a4b0, TILE = 0xdfe4ea, WATER3 = 0x3f9fd8;
type Ctx = CanvasRenderingContext2D;
const INK = '#3a2430', DOT = '#d8342b', LEAF = '#2f9a4a', DIM = '#4c4860', SKY = '#2f78c4', BROWN = '#8a5a34', ROSE = '#d85a8a', GOLD = '#f2b52a', WHITE = '#ffffff', SKIN = '#f3c89c', WATER = '#8fd4ff', NIGHT = '#26305c', STEELY = '#8a96a8';

// ---- Painted things -------------------------------------------------------------------------------------------------------------------------
const who = (c: Ctx, x: number, y: number, r: number, coat = SKY, hair = INK): void => { customer(c, x, y, r, coat, hair); glad(c, x, y, r); };
/** A flat cap with a tassel: somebody who has finished their studies. */
const cap = (c: Ctx, x: number, y: number, r: number): void => { c.fillStyle = INK; c.beginPath(); c.moveTo(x - r * 1.35, y); c.lineTo(x, y - r * .5); c.lineTo(x + r * 1.35, y); c.lineTo(x, y + r * .42); c.fill(); slab(c, x - r * .6, y + r * .1, r * 1.2, r * .42, r * .1, INK); line(c, GOLD, r * .12, [x, y - r * .1], [x + r * 1.05, y + r * .15], [x + r * 1.1, y + r * .9]); dot(c, x + r * 1.1, y + r, r * .18, GOLD); };
/** A rolled paper with a red ribbon. */
const scroll = (c: Ctx, x: number, y: number, w: number): void => { slab(c, x - w / 2, y - w * .13, w, w * .26, w * .12, '#fff6dc'); slab(c, x - w * .08, y - w * .14, w * .16, w * .28, 0, DOT); };
/** A certificate with this many stars. */
const paper = (c: Ctx, x: number, y: number, w: number, stars: number, band = SKY): void => { slab(c, x - w / 2, y, w, w * .72, w * .05, WHITE); slab(c, x - w / 2, y, w, w * .14, w * .05, band); for (let i = 0; i < 3; i++) line(c, STEELY, w * .03, [x - w * .32, y + w * (.3 + i * .1)], [x + w * .32, y + w * (.3 + i * .1)]); for (let i = 0; i < stars; i++) star(c, x + (i - (stars - 1) / 2) * w * .2, y + w * .62, w * .08, GOLD); };
const star = (c: Ctx, x: number, y: number, r: number, col: string): void => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, k = i % 2 ? r * .45 : r; c.lineTo(x + Math.sin(a) * k, y - Math.cos(a) * k); } c.fill(); };
const book = (c: Ctx, x: number, y: number, w: number, col: string): void => { slab(c, x - w / 2, y - w * .24, w, w * .24, w * .04, col); slab(c, x - w * .42, y - w * .2, w * .84, w * .03, 0, WHITE); };
const laptop = (c: Ctx, x: number, y: number, w: number): void => { slab(c, x - w / 2, y - w * .66, w, w * .62, w * .05, INK); slab(c, x - w * .43, y - w * .6, w * .86, w * .5, w * .03, '#bfe6fb'); slab(c, x - w * .65, y - w * .06, w * 1.3, w * .1, w * .04, STEELY); };
const lens = (c: Ctx, x: number, y: number, r: number): void => { line(c, BROWN, r * .34, [x + r * .7, y + r * .7], [x + r * 1.7, y + r * 1.7]); dot(c, x, y, r, INK); dot(c, x, y, r * .8, '#cfeefb'); line(c, WHITE, r * .14, [x - r * .5, y - r * .2], [x - r * .2, y - r * .5]); };
const bag = (c: Ctx, x: number, y: number, w: number): void => { line(c, INK, w * .08, [x - w * .2, y], [x - w * .2, y - w * .2], [x + w * .2, y - w * .2], [x + w * .2, y]); slab(c, x - w / 2, y, w, w * .66, w * .08, BROWN); dot(c, x, y + w * .26, w * .06, GOLD); };
const folder = (c: Ctx, x: number, y: number, w: number, col = GOLD): void => { slab(c, x - w / 2, y - w * .1, w * .45, w * .16, w * .04, col); slab(c, x - w / 2, y, w, w * .7, w * .05, col); slab(c, x - w * .32, y + w * .2, w * .64, w * .06, 0, WHITE); };
const table = (c: Ctx, x: number, y: number, w: number, h: number): void => { slab(c, x - w / 2, y, w, h * .14, h * .04, BROWN); for (const s of [-1, 1]) slab(c, x + s * w * .4 - h * .03, y + h * .12, h * .06, h * .5, 0, BROWN); };
const cross = (c: Ctx, x: number, y: number, r: number): void => { slab(c, x - r * .3, y - r, r * .6, r * 2, r * .1, DOT); slab(c, x - r, y - r * .3, r * 2, r * .6, r * .1, DOT); };
const crate = (c: Ctx, x: number, y: number, w: number): void => { slab(c, x - w / 2, y - w * .7, w, w * .7, w * .05, '#c98a4a'); line(c, BROWN, w * .05, [x - w / 2, y - w * .7], [x + w / 2, y]); line(c, BROWN, w * .05, [x + w / 2, y - w * .7], [x - w / 2, y]); };
const mountain = (c: Ctx, x: number, y: number, w: number, h: number): void => { c.fillStyle = '#7a9a6a'; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x, y - h); c.lineTo(x + w / 2, y); c.fill(); c.fillStyle = WHITE; c.beginPath(); c.moveTo(x - w * .12, y - h * .76); c.lineTo(x, y - h); c.lineTo(x + w * .12, y - h * .76); c.fill(); };
const sun = (c: Ctx, x: number, y: number, r: number): void => { dot(c, x, y, r, GOLD); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(c, GOLD, r * .22, [x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3], [x + Math.cos(a) * r * 1.75, y + Math.sin(a) * r * 1.75]); } };
const cloud = (c: Ctx, x: number, y: number, r: number): void => { for (const [dx, dy, k] of [[-1, .1, .62], [0, -.2, .85], [1, .1, .62], [0, .3, .8]]) dot(c, x + dx * r, y + dy * r, r * k, WHITE); };
const heart = (c: Ctx, x: number, y: number, r: number): void => { c.fillStyle = ROSE; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.6, y, x - r, y - r, x, y - r * .3); c.bezierCurveTo(x + r, y - r, x + r * 1.6, y, x, y + r); c.fill(); };
/** A year on a wall calendar, ticked. */
const year = (c: Ctx, x: number, y: number, w: number): void => { slab(c, x, y, w, w, w * .1, WHITE); slab(c, x, y, w, w * .24, w * .1, DOT); mark(c, x + w / 2, y + w * .64, w * .28); };
/** A person in a doctor's coat with a red cross. */
const medic = (c: Ctx, x: number, y: number, r: number): void => { who(c, x, y, r, WHITE, BROWN); cross(c, x + r * .35, y + r * 1.5, r * .22); };
/** An envelope. */
const letter = (c: Ctx, x: number, y: number, w: number): void => { slab(c, x - w / 2, y, w, w * .62, w * .05, '#fff6dc'); line(c, BROWN, w * .035, [x - w / 2, y], [x, y + w * .34], [x + w / 2, y]); dot(c, x + w * .3, y + w * .44, w * .09, DOT); };
/** A wave of the sea. */
const waves = (c: Ctx, w: number, h: number, y: number): void => { slab(c, 0, h * y, w, h * (1 - y), 0, '#3f9fd8'); for (let i = 0; i < 6; i++) line(c, WHITE, h * .025, [w * i / 6, h * (y + .06)], [w * (i + .5) / 6, h * (y + .02)], [w * (i + 1) / 6, h * (y + .06)]); };

const pic = (k: string, col: number, frame: number, back: string, draw: (c: Ctx, w: number, h: number) => void): [string, () => THREE.Group] => [k, () => scene('vt' + k, col, frame, (c, w, h) => { fill(c, w, h, back); draw(c, w, h); })];
const PICTURED = Object.fromEntries([
  // ---- Kinds of study ----
  pic('ivgrad', WOODEN, C.gold, '#ffe9c4', (c, w, h) => { who(c, w * .34, h * .44, h * .17, INK); cap(c, w * .34, h * .25, h * .15); scroll(c, w * .7, h * .56, w * .28); for (const [x, y, col] of [[.62, .2, DOT], [.76, .3, SKY], [.88, .18, LEAF], [.54, .34, GOLD]] as const) star(c, w * x, h * y, h * .05, col); }),
  pic('ivgrads', TILE, BLUE, '#e6f2fb', (c, w, h) => { for (const [i, col] of [SKY, ROSE, LEAF].entries()) { who(c, w * (.14 + i * .2), h * .46, h * .12, col, i === 1 ? BROWN : INK); cap(c, w * (.14 + i * .2), h * .33, h * .11); } slab(c, w * .7, h * .14, w * .25, h * .72, 4, WHITE); for (let i = 0; i < 4; i++) { bag(c, w * .76, h * (.24 + i * .15), h * .1); line(c, STEELY, h * .025, [w * .82, h * (.28 + i * .15)], [w * .91, h * (.28 + i * .15)]); } arrow(c, DOT, h * .035, w * .12, h * .9, w * .64, h * .9); }),
  pic('ivbach', WOODEN, GREEN, '#e4f6dc', (c, w, h) => { paper(c, w * .66, h * .2, w * .5, 1, LEAF); who(c, w * .22, h * .46, h * .15, LEAF, BROWN); cap(c, w * .22, h * .3, h * .13); }),
  pic('ivmaster', TILE, BLUE, '#e6f2fb', (c, w, h) => { paper(c, w * .72, h * .18, w * .4, 2); laptop(c, w * .3, h * .82, w * .26); who(c, w * .3, h * .24, h * .11, SKY); cap(c, w * .3, h * .13, h * .1); }),
  pic('ivphd', WOODEN, RED, '#fff0d0', (c, w, h) => { who(c, w * .3, h * .42, h * .15, DOT, BROWN); for (const [i, col] of [SKY, LEAF, DOT, GOLD, ROSE].entries()) book(c, w * .66, h * (.88 - i * .11), w * .26, col); paper(c, w * .82, h * .04, w * .24, 3, DOT); table(c, w * .3, h * .76, w * .4, h * .4); book(c, w * .3, h * .76, w * .2, SKY); }),
  pic('ivpost', TILE, GREEN, '#e4f6dc', (c, w, h) => { who(c, w * .26, h * .34, h * .15, SKY); table(c, w * .5, h * .7, w * .86, h * .5); book(c, w * .28, h * .7, w * .22, LEAF); lens(c, w * .56, h * .46, h * .13); for (let i = 0; i < 3; i++) folder(c, w * .84, h * (.54 - i * .18), h * .2, [GOLD, SKY, ROSE][i]); }),
  pic('ivprof', WOODEN, C.gold, '#e8def2', (c, w, h) => { slab(c, w * .5, h * .12, w * .44, h * .44, 4, '#2c6a54'); line(c, WHITE, h * .025, [w * .56, h * .28], [w * .86, h * .28]); line(c, GOLD, h * .025, [w * .56, h * .42], [w * .76, h * .42]); who(c, w * .26, h * .3, h * .15, NIGHT, '#e4e2ea'); slab(c, w * .16, h * .62, w * .2, h * .34, 3, BROWN); for (const x of [.54, .7, .86]) who(c, w * x, h * .7, h * .08, [SKY, ROSE, LEAF][Math.round((x - .54) / .16)]); }),
  // ---- Work ----
  pic('ivstudy', TILE, BLUE, '#e6f2fb', (c, w, h) => { who(c, w * .2, h * .4, h * .15, WHITE, BROWN); text(c, '?', w * .82, h * .4, h * .46, DOT); lens(c, w * .56, h * .4, h * .2); for (let i = 0; i < 3; i++) slab(c, w * (.36 + i * .13), h * .76, w * .1, h * .16, 3, [SKY, LEAF, GOLD][i]); }),
  pic('ivmajor', WOODEN, C.gold, '#fff6e4', (c, w, h) => { for (let i = 0; i < 3; i++) { slab(c, w * (.06 + i * .31), h * .26, w * .26, h * .62, 6, [SKY, LEAF, ROSE][i]); slab(c, w * (.1 + i * .31), h * .34, w * .18, h * .34, 3, WHITE); } cross(c, w * .19, h * .5, h * .09); line(c, INK, h * .035, [w * .44, h * .58], [w * .5, h * .42], [w * .56, h * .58]); star(c, w * .81, h * .5, h * .1, GOLD); arrow(c, DOT, h * .04, w * .5, h * .06, w * .5, h * .22); }),
  pic('ivjob', TILE, GREEN, '#e4f6dc', (c, w, h) => { medic(c, w * .18, h * .4, h * .14); who(c, w * .5, h * .4, h * .14, BROWN); book(c, w * .5, h * .92, w * .18, SKY); who(c, w * .82, h * .4, h * .14, WHITE, INK); slab(c, w * .74, h * .14, w * .16, h * .14, h * .06, WHITE); heart(c, w * .1, h * .14, h * .08); }),
  pic('ivhire', WOODEN, RED, '#ffe9c4', (c, w, h) => { slab(c, w * .08, h * .1, w * .5, h * .8, 6, WHITE); who(c, w * .33, h * .28, h * .12, '#c8c5d0', '#c8c5d0'); text(c, '?', w * .33, h * .3, h * .24, DOT); bag(c, w * .33, h * .62, w * .18); who(c, w * .76, h * .42, h * .14, GOLD, BROWN); line(c, SKIN, h * .06, [w * .66, h * .62], [w * .58, h * .46]); }),
  pic('ivapply', TILE, BLUE, '#e6f2fb', (c, w, h) => { slab(c, w * .58, h * .08, w * .3, h * .92, 4, BROWN); slab(c, w * .62, h * .16, w * .22, h * .3, 3, '#bfe6fb'); dot(c, w * .83, h * .6, h * .04, GOLD); who(c, w * .3, h * .38, h * .16, INK, BROWN); folder(c, w * .4, h * .66, w * .2); arrow(c, DOT, h * .04, w * .14, h * .92, w * .5, h * .92); }),
  pic('ivtalk', WOODEN, C.gold, '#fff0d0', (c, w, h) => { who(c, w * .2, h * .4, h * .15, ROSE, BROWN); who(c, w * .8, h * .4, h * .15, INK, '#e4e2ea'); table(c, w * .5, h * .72, w * .5, h * .4); folder(c, w * .5, h * .55, w * .14, SKY); for (const s of [-1, 1]) { oval(c, w * (.5 + s * .11), h * .2, h * .12, h * .09, WHITE); text(c, s < 0 ? '!' : '?', w * (.5 + s * .11), h * .24, h * .13, INK); } }),
  pic('ivpower', TILE, GREEN, '#e4f6dc', (c, w, h) => { who(c, w * .36, h * .44, h * .17, SKY); for (let i = 0; i < 3; i++) crate(c, w * .36, h * (.3 - i * .11), w * .12); for (let i = 0; i < 5; i++) star(c, w * (.66 + (i % 2) * .14), h * (.2 + i * .15), h * .08, GOLD); for (const s of [-1, 1]) line(c, SKIN, h * .06, [w * .36 + s * h * .2, h * .66], [w * .36 + s * h * .26, h * .34]); }),
  // ---- Then and later ----
  pic('ivexp', WOODEN, BLUE, '#fff6e4', (c, w, h) => { for (let i = 0; i < 5; i++) year(c, w * (.05 + i * .186), h * .1, w * .15); who(c, w * .22, h * .56, h * .12, SKY, BROWN); for (const [x, zh, col] of [[.5, '中', DOT], [.76, 'A', SKY]] as const) { oval(c, w * x, h * .66, w * .1, h * .14, WHITE); text(c, zh, w * x, h * .71, h * .18, col); } arrow(c, DOT, h * .03, w * .6, h * .66, w * .66, h * .66); }),
  pic('ivtrip', WOODEN, GREEN, '#cfeefb', (c, w, h) => { mountain(c, w * .7, h * .86, w * .5, h * .62); sun(c, w * .14, h * .18, h * .08); slab(c, 0, h * .84, w, h * .16, 0, '#8fc47a'); who(c, w * .26, h * .42, h * .13, ROSE, BROWN); bag(c, w * .4, h * .66, w * .14); star(c, w * .7, h * .14, h * .08, GOLD); }),
  pic('ivrole', TILE, RED, '#e6f2fb', (c, w, h) => { who(c, w * .22, h * .56, h * .11, GOLD, INK); slab(c, w * .54, h * .06, w * .38, h * .88, w * .06, GOLD); slab(c, w * .57, h * .11, w * .32, h * .78, w * .05, '#cfeefb'); medic(c, w * .73, h * .36, h * .15); arrow(c, DOT, h * .04, w * .34, h * .6, w * .5, h * .6); }),
  pic('ivideal', WOODEN, C.gold, NIGHT, (c, w, h) => { star(c, w * .62, h * .3, h * .24, GOLD); who(c, w * .24, h * .56, h * .14, SKY); heart(c, w * .24, h * .2, h * .1); line(c, GOLD, h * .02, [w * .33, h * .56], [w * .54, h * .42]); }),
  pic('ivdream', TILE, BLUE, '#4a5488', (c, w, h) => { cloud(c, w * .64, h * .3, h * .24); medic(c, w * .64, h * .2, h * .09); dot(c, w * .42, h * .5, h * .045, WHITE); dot(c, w * .36, h * .58, h * .03, WHITE); who(c, w * .22, h * .64, h * .13, ROSE, BROWN); slab(c, w * .08, h * .86, w * .34, h * .12, h * .06, LEAF); }),
  pic('ivfuture', WOODEN, RED, '#ffd9a0', (c, w, h) => { sun(c, w * .72, h * .46, h * .17); slab(c, 0, h * .6, w, h * .4, 0, '#8fc47a'); c.fillStyle = '#d8c090'; c.beginPath(); c.moveTo(w * .18, h); c.lineTo(w * .7, h * .6); c.lineTo(w * .76, h * .6); c.lineTo(w * .6, h); c.fill(); who(c, w * .24, h * .4, h * .13, SKY); text(c, '?', w * .46, h * .3, h * .24, DOT); }),
]);

/** A chair of the panel: a card on it says who it is kept for. */
const seat = (k: Seat, on: boolean): THREE.Group => scene(`vtivs${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => {
  fill(c, w, h, on ? '#e4f6dc' : '#eceaf2');
  slab(c, w * .22, h * .34, w * .56, h * .36, h * .06, on ? '#c83a4a' : DIM); slab(c, w * .16, h * .68, w * .68, h * .1, h * .03, BROWN); for (const x of [.2, .76]) slab(c, w * x, h * .76, w * .05, h * .22, 0, BROWN);
  if (on) who(c, w * .5, h * .32, h * .14, k === 'prof' ? NIGHT : k === 'phd' ? DOT : k === 'master' ? SKY : LEAF, k === 'prof' ? '#e4e2ea' : BROWN);
  if (k === 'prof') { slab(c, w * .7, h * .06, w * .26, h * .26, 3, '#2c6a54'); line(c, WHITE, h * .025, [w * .74, h * .16], [w * .9, h * .16]); line(c, BROWN, h * .03, [w * .62, h * .46], [w * .72, h * .22]); } else paper(c, w * .82, h * .06, w * .28, k === 'bach' ? 1 : k === 'master' ? 2 : 3, k === 'phd' ? DOT : k === 'master' ? SKY : LEAF);
});
/** A side of Rui's table. */
const side = (k: Side, on: boolean): THREE.Group => scene(`vtivd${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => {
  const past = k === 'work' || k === 'trip';
  fill(c, w, h, on ? '#e4f6dc' : past ? '#e6dccb' : '#dcecf8');
  slab(c, w * .08, h * .76, w * .84, h * .08, 3, BROWN); for (const x of [.14, .82]) slab(c, w * x, h * .82, w * .04, h * .18, 0, BROWN);
  if (past) { dot(c, w * .16, h * .2, h * .12, BROWN); dot(c, w * .16, h * .2, h * .09, WHITE); line(c, INK, h * .025, [w * .16, h * .2], [w * .16, h * .13]); line(c, INK, h * .025, [w * .16, h * .2], [w * .11, h * .2]); } else sun(c, w * .16, h * .2, h * .07);
  arrow(c, past ? BROWN : SKY, h * .03, w * (past ? .62 : .38), h * .2, w * (past ? .38 : .62), h * .2);
  if (!on) return;
  if (k === 'work') { folder(c, w * .4, h * .46, w * .28); year(c, w * .62, h * .44, w * .24); }
  if (k === 'trip') { bag(c, w * .36, h * .52, w * .22); mountain(c, w * .68, h * .76, w * .34, h * .36); }
  if (k === 'dream') { cloud(c, w * .5, h * .54, h * .16); star(c, w * .5, h * .54, h * .1, GOLD); }
  if (k === 'role') { who(c, w * .5, h * .4, h * .14, WHITE, INK); cross(c, w * .72, h * .56, h * .08); }
});
/** A job notice: a picture of who is wanted, with a word missing under it. */
const notice = (k: 'a' | 'b' | 'c' | 'd'): THREE.Group => scene('vtivwalk' + k, WOODEN, C.gold, (c, w, h) => {
  fill(c, w, h, '#fff6e4'); slab(c, w * .04, h * .05, w * .92, h * .9, 6, WHITE); dot(c, w * .5, h * .1, h * .045, DOT);
  if (k === 'a') { waves(c, w, h, .62); who(c, w * .5, h * .42, h * .15, SKY); for (const s of [-1, 1]) line(c, SKIN, h * .06, [w * .5 + s * h * .18, h * .62], [w * .5 + s * h * .4, h * .46]); text(c, '?', w * .8, h * .4, h * .3, DOT); }
  if (k === 'b') { who(c, w * .24, h * .4, h * .15, ROSE, BROWN); book(c, w * .6, h * .76, w * .34, DOT); book(c, w * .6, h * .66, w * .3, SKY); text(c, '中', w * .6, h * .48, h * .28, INK); }
  if (k === 'c') { slab(c, w * .54, h * .2, w * .36, h * .4, 4, '#2c6a54'); line(c, WHITE, h * .025, [w * .6, h * .34], [w * .84, h * .34]); who(c, w * .3, h * .34, h * .14, LEAF); for (const x of [.3, .52, .74]) who(c, w * x, h * .68, h * .08, [SKY, ROSE, GOLD][Math.round((x - .3) / .22)]); }
  if (k === 'd') { who(c, w * .5, h * .42, h * .15, DOT, BROWN); crate(c, w * .18, h * .8, w * .2); laptop(c, w * .8, h * .76, w * .2); broom(c, w * .2, h * .5, h * .36); star(c, w * .82, h * .28, h * .09, GOLD); }
});
const broom = (c: Ctx, x: number, y: number, h: number): void => { line(c, BROWN, h * .07, [x + h * .25, y - h], [x, y - h * .32]); c.fillStyle = GOLD; c.beginPath(); c.moveTo(x - h * .05, y - h * .38); c.lineTo(x + h * .08, y - h * .32); c.lineTo(x + h * .02, y); c.lineTo(x - h * .34, y - h * .06); c.fill(); };

// ---- The machine, in the round --------------------------------------------------------------------------------------------------------------
/** The sorting machine: a squat box with a screen for a face, a slot for letters and two long arms. */
const machine = (g: THREE.Object3D, x: number, y: number, z: number): THREE.Group => {
  const m = live(G(g, x, y, z)) as THREE.Group;
  M(m, box(.9, .86, .62), STEEL, 0, .43, 0); M(m, box(.62, .4, .05), 0x26305c, 0, .58, .33); for (const s of [-1, 1]) M(m, ball(.06, 10), 0x8fd4ff, s * .14, .64, .37); M(m, box(.26, .04, .04), 0x8fd4ff, 0, .5, .37);
  M(m, box(.5, .06, .06), C.ink, 0, .2, .32); M(m, tube(.025, .025, .24, 8), C.ink, 0, .98, 0); M(m, ball(.08, 10), RED, 0, 1.14, 0);
  for (const s of [-1, 1]) { M(m, tube(.05, .05, .5, 8), 0x7a8494, s * .62, .5, .1, 0, 0, s * 1.05); M(m, ball(.1, 10), STEEL, s * .84, .7, .12); }
  return m;
};
const chairAt = (g: THREE.Object3D, x: number, z: number): void => { M(g, box(.9, .1, .7), 0xc83a4a, x, .52, z); M(g, box(.9, .7, .1), 0xc83a4a, x, .92, z - .34); for (const a of [-.36, .36]) for (const b of [-.26, .26]) M(g, box(.08, .5, .08), 0x8a5a34, x + a, .26, z + b); };
const envelope = (g: THREE.Object3D, x: number, y: number, z: number): THREE.Group => { const e = live(G(g, x, y, z)) as THREE.Group; M(e, box(.46, .3, .03), 0xfff6dc, 0, 0, 0); M(e, box(.34, .025, .04), 0x8a5a34, -.07, .03, .01, 0, 0, -.55); M(e, box(.34, .025, .04), 0x8a5a34, .07, .03, .01, 0, 0, .55); M(e, ball(.04, 8), RED, .12, -.07, .03); return e; };

const MADE: Record<string, () => THREE.Group> = {
  ...PICTURED,
  ivwalka: () => notice('a'), ivwalkb: () => notice('b'), ivwalkc: () => notice('c'), ivwalkd: () => notice('d'),
  /** The machine sits where the applicant should, and waves. */
  ivbot: () => { const g = new THREE.Group(); ground(g, 2.4, 1.3, WOODEN); chairAt(g, 0, -.05); const m = machine(g, 0, .57, 0); const done = bake(g); done.userData.breathe = (t: number): void => { m.position.y = .57 + Math.abs(Math.sin(t * 2.2)) * .06; m.rotation.z = Math.sin(t * 3) * .05; }; return done; },
  /** A wrong choice: the chair is on top of the machine. */
  ivflop: () => { const g = new THREE.Group(); ground(g, 2.4, 1.3, WOODEN); const m = machine(g, -.1, .12, 0); const c = G(g, .2, 1.9, 0); c.rotation.z = Math.PI + .25; chairAt(c, 0, 0); for (let i = 0; i < 4; i++) envelope(g, -.8 + i * .5, .2 + (i % 2) * .1, .55).rotation.x = -1.4; const done = bake(g); done.userData.breathe = (t: number): void => { m.rotation.z = Math.sin(t * 9) * .08; }; return done; },
  /** Two letters that say the same village, on a small table. */
  ivlabels: () => { const g = new THREE.Group(); ground(g, 2.8, 1.4, WOODEN); M(g, box(2.2, .1, .8), 0x8a5a34, 0, .66, 0); for (const x of [-.95, .95]) M(g, box(.1, .62, .6), 0x8a5a34, x, .32, 0); for (const x of [-.55, .55]) envelope(g, x, .9, .1).rotation.x = -.45; return bake(g); },
  /** The machine flings one letter far into the sea, and keeps the other. */
  ivsea: () => { const g = new THREE.Group(); ground(g, 3.6, 1.5, WOODEN); M(g, box(1.4, .14, 1.2), WATER3, 1.15, .18, 0); for (const [x, z] of [[.8, .2], [1.4, -.25], [1.65, .35]] as const) M(g, ring(.14, .03, 16), 0xffffff, x, .27, z, Math.PI / 2); machine(g, -1.1, .12, 0); envelope(g, -1.1, 1.55, .3);
    const fly = envelope(g, -.4, 1.2, .1); const done = bake(g); done.userData.breathe = (t: number): void => { const u = (t * .55) % 1; fly.position.set(-.6 + u * 1.9, 1.1 + Math.sin(u * Math.PI) * 1.1 - u * .75, .1); fly.rotation.z = -u * 7; }; return done; },
};
export function interviewProp(what: string): THREE.Group | null {
  const made = MADE[what]; if (made) return made();
  const m = /^iv([ql])(bach|master|phd|prof|work|trip|dream|role)$/.exec(what); if (!m) return null;
  const on = m[1] === 'l', k = m[2];
  return k === 'work' || k === 'trip' || k === 'dream' || k === 'role' ? side(k, on) : seat(k as Seat, on);
}
