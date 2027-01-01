// What stands in the law office of Stage 90 (design/stage-90-plan.md): a picture for each sentence, the papers of the noticeboard,
// the three receipts, the people who may get the free pass, the two clauses of the rule and the ways to settle a vote.
// The meadow's own code (src/world/picnic.ts) puts them all out.
import * as THREE from 'three';
import { fill, scene } from './breakfast';
import { text } from './journey';
import { arrow, dot } from './lastbus';
import { C } from './models';
import { cross, customer, glad, slab } from './prices';
import { line } from './tally';

/** The two clauses of the rule, and two boards that are no part of it. */
type Clause = 'free' | 'rain' | 'lunch' | 'clap';
/** mqlaw to mqunhappy: a picture for each sentence. torule to diary: papers for the noticeboard. margin: the old page with a word squeezed in.
 *  paid, blank, zero and their second prices: receipts. ask to skip: what to do with a blank price. p…: who may get the pass.
 *  qc…, lc…: a clause, grey; and the same, lit. vclap to think: how a vote is settled, and the player's own view. */
export type MarginProp = `mq${'law' | 'box' | 'lawyer' | 'public' | 'rules' | 'time' | 'strict' | 'work' | 'slow' | 'travel' | 'park' | 'museum' | 'refuse' | 'accept' | 'oppose' | 'support' | 'respect' | 'view' | 'regard' | 'unhappy'
  | 'torule' | 'rulepaper' | 'tonotice' | 'tome' | 'toruledone' | 'tonoticedone' | 'tomedone' | 'lunch' | 'diary' | 'margin' | 'paid' | 'blank' | 'zero' | 'paidnow' | 'zeronow' | 'ask' | 'take' | 'skip' | 'pdeclined' | 'ppaid' | 'ptook'
  | `${'qc' | 'lc'}${Clause}` | 'vclap' | 'vcount' | 'vloud' | 'yes' | 'no' | 'think'}`;

const WOODEN = 0xd0a874, GRASS = 0x9fc88a, RED = 0xe0523a, BLUE = 0x2f78c4, GREEN = 0x2f7a52, STEEL = 0xb8c2cc, TILE = 0xdfe4ea, FLAT = 0xa8a4b0;
type Ctx = CanvasRenderingContext2D;
const INK = '#3a2430', DOT = '#d8342b', LEAF = '#2f9a4a', DIM = '#4c4860', GOLD = '#f2b52a', SKY = '#2f78c4', NIGHT = '#26305c', BROWN = '#8a5a34', ROSE = '#d85a8a', WHITE = '#ffffff', PALE = '#cfeefb', GREY = '#8a96a8', SKIN = '#f3c89c', CREAM = '#fff6dc';

// ---- Small painted things -----------------------------------------------------------------------------------------------------------------
const who = (c: Ctx, x: number, y: number, r: number, coat = SKY, hair = INK): void => { customer(c, x, y, r, coat, hair); glad(c, x, y, r); };
/** Somebody whose mouth turns down. */
const cross2 = (c: Ctx, x: number, y: number, r: number, coat = SKY): void => { customer(c, x, y, r, coat, BROWN); for (const s of [-1, 1]) dot(c, x + s * r * .34, y + r * .08, r * .12, INK); c.strokeStyle = INK; c.lineWidth = r * .13; c.lineCap = 'round'; c.beginPath(); c.arc(x, y + r * .85, r * .36, Math.PI + .3, -.3); c.stroke(); };
const area = (c: Ctx, x: number, y: number, w: number, h: number, col: string): void => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const tick = (c: Ctx, x: number, y: number, r: number): void => line(c, LEAF, r * .36, [x - r * .7, y], [x - r * .15, y + r * .55], [x + r * .8, y - r * .6]);
const paper = (c: Ctx, x: number, y: number, w: number, h: number, col = WHITE): void => { slab(c, x, y, w, h, 3, col); for (let i = 1; i < 5; i++) line(c, GREY, h * .04, [x + w * .12, y + h * i * .19], [x + w * .88, y + h * i * .19]); };
const coin = (c: Ctx, x: number, y: number, r: number): void => { dot(c, x, y, r, GOLD); c.strokeStyle = BROWN; c.lineWidth = r * .14; c.beginPath(); c.arc(x, y, r * .7, 0, 7); c.stroke(); };
const clock = (c: Ctx, x: number, y: number, r: number, hour = 0): void => { dot(c, x, y, r, INK); dot(c, x, y, r * .85, WHITE); const a = hour * Math.PI / 6 - Math.PI / 2; line(c, INK, r * .12, [x, y], [x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5]); line(c, INK, r * .08, [x, y], [x, y - r * .7]); };
const house = (c: Ctx, x: number, y: number, r: number, wall = '#f6e2c0'): void => { slab(c, x - r * .8, y, r * 1.6, r * 1.2, 0, wall); c.fillStyle = DOT; c.beginPath(); c.moveTo(x - r * 1.1, y + r * .1); c.lineTo(x, y - r * .8); c.lineTo(x + r * 1.1, y + r * .1); c.fill(); slab(c, x - r * .28, y + r * .55, r * .56, r * .65, 1, BROWN); };
const radio = (c: Ctx, x: number, y: number, r: number): void => { line(c, GREY, r * .12, [x + r * .5, y - r * .7], [x + r, y - r * 1.4]); slab(c, x - r, y - r * .7, r * 2, r * 1.5, r * .25, DOT); dot(c, x - r * .42, y + r * .05, r * .45, INK); slab(c, x + r * .2, y - r * .35, r * .55, r * .3, 2, CREAM); };
const bubble = (c: Ctx, x: number, y: number, w: number, h: number, col = WHITE): void => { slab(c, x - w / 2, y - h / 2, w, h, h * .4, col); c.fillStyle = col; c.beginPath(); c.moveTo(x - w * .2, y + h * .4); c.lineTo(x - w * .32, y + h * .85); c.lineTo(x + w * .04, y + h * .45); c.fill(); };
const drop = (c: Ctx, x: number, y: number, r: number, col = SKY): void => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - r * 1.7); c.quadraticCurveTo(x + r * 1.2, y - r * .2, x + r, y + r * .1); c.arc(x, y + r * .1, r, 0, Math.PI); c.quadraticCurveTo(x - r * 1.2, y - r * .2, x, y - r * 1.7); c.fill(); };
const cloud = (c: Ctx, x: number, y: number, r: number, col = GREY): void => { for (const [dx, dy, k] of [[-.9, .2, .7], [0, -.1, 1], [.9, .2, .75]] as const) dot(c, x + dx * r, y + dy * r, r * k, col); };
/** A thumb up, or down when flip. */
const thumb = (c: Ctx, x: number, y: number, r: number, flip = false): void => { c.save(); c.translate(x, y); if (flip) c.scale(1, -1); slab(c, -r, -r * .1, r * .42, r * 1.1, r * .1, SKY); slab(c, -r * .5, -r * .2, r * 1.4, r * 1.2, r * .35, SKIN); slab(c, -r * .3, -r, r * .5, r * 1.1, r * .25, SKIN); for (const k of [.2, .48, .76]) line(c, BROWN, r * .06, [r * .25, r * k], [r * .85, r * k]); c.restore(); };
const scales = (c: Ctx, x: number, y: number, r: number): void => { line(c, BROWN, r * .14, [x, y - r], [x, y + r]); line(c, BROWN, r * .14, [x - r, y - r * .6], [x + r, y - r * .6]); slab(c, x - r * .5, y + r, r, r * .2, 2, BROWN); for (const s of [-1, 1]) { line(c, GREY, r * .06, [x + s * r, y - r * .6], [x + s * r, y]); c.fillStyle = GOLD; c.beginPath(); c.arc(x + s * r, y, r * .42, 0, Math.PI); c.fill(); } };
/** A sheet with a price on it, or with nothing where the price should be. */
const receipt = (c: Ctx, w: number, h: number, price: string, col: string): void => { slab(c, w * .26, h * .06, w * .48, h * .88, 4, WHITE); for (const y of [.18, .28, .38]) line(c, GREY, h * .025, [w * .32, h * y], [w * .68, h * y]); line(c, INK, h * .012, [w * .3, h * .5], [w * .7, h * .5]); if (price) text(c, price, w * .5, h * .68, h * .2, col); else { c.setLineDash([h * .05, h * .04]); line(c, INK, h * .025, [w * .34, h * .72], [w * .66, h * .72]); c.setLineDash([]); text(c, '¥', w * .34, h * .62, h * .13, INK); } };

const picture = (k: string, base: number, frame: number, back: string, draw: (c: Ctx, w: number, h: number) => void) => (): THREE.Group => scene('vtmq' + k, base, frame, (c, w, h) => { fill(c, w, h, back); draw(c, w, h); });

/** A clause of the rule, or a board that is none: grey until a view is pinned to it, lit after that. */
const clause = (k: Clause, on: boolean): THREE.Group => scene(`vtmqc${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => {
  fill(c, w, h, on ? CREAM : '#c8c6cc');
  if (k === 'free') { bubble(c, w * .36, h * .36, w * .46, h * .36, SKY); text(c, '↩', w * .36, h * .36, h * .22, WHITE); text(c, '¥0', w * .76, h * .46, h * .26, on ? LEAF : DIM); }
  if (k === 'rain') { radio(c, w * .24, h * .58, h * .18); arrow(c, INK, h * .03, w * .42, h * .5, w * .56, h * .5); cloud(c, w * .74, h * .34, h * .13); for (const x of [.64, .74, .84]) drop(c, w * x, h * .68, h * .05); }
  if (k === 'lunch') { slab(c, w * .26, h * .46, w * .48, h * .3, h * .14, DOT); for (const x of [.36, .5, .64]) line(c, GOLD, h * .03, [w * x, h * .46], [w * x, h * .26]); }
  if (k === 'clap') { for (const s of [-1, 1]) thumb(c, w * (.5 + s * .18), h * .5, h * .17); for (const x of [.18, .5, .82]) line(c, GOLD, h * .03, [w * x, h * .2], [w * x, h * .08]); }
  if (on) { dot(c, w * .1, h * .12, h * .07, DOT); tick(c, w * .9, h * .86, h * .08); }
});

/** The same picture once its paper is pinned up. */
const done = (draw: (c: Ctx, w: number, h: number) => void) => (c: Ctx, w: number, h: number): void => { draw(c, w, h); slab(c, w * .72, h * .68, w * .24, h * .28, h * .12, WHITE); tick(c, w * .84, h * .82, h * .1); };
const TORULE = (c: Ctx, w: number, h: number): void => { dot(c, w * .84, h * .18, h * .09, CREAM); for (const [x, y] of [[.12, .66], [.34, .72]] as const) house(c, w * x, h * y, h * .14, '#c8b890'); clock(c, w * .68, h * .46, h * .2, 10); text(c, 'z z', w * .34, h * .3, h * .14, CREAM); };
const TONOTICE = (c: Ctx, w: number, h: number): void => { area(c, 0, h * .76, w, h * .24, '#9fd08a'); for (let x = .1; x <= .5; x += .08) line(c, BROWN, h * .035, [w * x, h * .36], [w * x, h * .8]); line(c, BROWN, h * .035, [w * .08, h * .5], [w * .52, h * .5]); clock(c, w * .76, h * .36, h * .22, 9); dot(c, w * .76, h * .74, h * .08, NIGHT); };
const TOME = (c: Ctx, w: number, h: number): void => { house(c, w * .16, h * .42, h * .2); arrow(c, INK, h * .03, w * .32, h * .62, w * .46, h * .62); who(c, w * .64, h * .3, h * .15, LEAF); slab(c, w * .5, h * .64, w * .3, h * .2, 2, WHITE); line(c, GOLD, h * .04, [w * .84, h * .5], [w * .72, h * .72]); };
const MADE: Record<string, () => THREE.Group> = {
  // ---- The words of the first chapter
  mqlaw: picture('law', WOODEN, C.gold, '#fff0d0', (c, w, h) => { slab(c, w * .1, h * .22, w * .34, h * .6, 6, DOT); slab(c, w * .14, h * .26, w * .06, h * .52, 2, GOLD); text(c, '§', w * .3, h * .52, h * .26, CREAM); scales(c, w * .72, h * .5, h * .24); }),
  mqbox: picture('box', TILE, RED, '#ffe6ee', (c, w, h) => { slab(c, w * .42, h * .38, w * .46, h * .52, 4, '#c99455'); line(c, BROWN, h * .03, [w * .65, h * .38], [w * .65, h * .9]); cross2(c, w * .22, h * .3, h * .15, LEAF); line(c, SKIN, h * .05, [w * .28, h * .58], [w * .44, h * .6]); for (const [x, y] of [[.34, .2], [.1, .2], [.36, .34]] as const) drop(c, w * x, h * y, h * .03); }),
  mqlawyer: picture('lawyer', WOODEN, BLUE, '#e4f0f6', (c, w, h) => { who(c, w * .26, h * .3, h * .17, NIGHT); line(c, DOT, h * .04, [w * .26, h * .66], [w * .26, h * .9]); for (const s of [-1, 1]) dot(c, w * .26 + s * h * .07, h * .31, h * .045, 'rgba(255,255,255,.0)'); paper(c, w * .58, h * .16, w * .3, h * .66); dot(c, w * .73, h * .7, h * .08, DOT); }),
  mqpublic: picture('public', GRASS, GREEN, PALE, (c, w, h) => { area(c, 0, h * .72, w, h * .28, '#9fd08a'); slab(c, w * .08, h * .3, w * .3, h * .44, 0, '#f6e2c0'); for (const x of [.11, .19, .27]) slab(c, w * x, h * .42, w * .05, h * .2, 1, SKY); slab(c, w * .06, h * .24, w * .34, h * .08, 2, DOT); who(c, w * .66, h * .34, h * .14, ROSE); line(c, SKIN, h * .045, [w * .66, h * .5], [w * .66, h * .7]); who(c, w * .86, h * .4, h * .12, GOLD); }),
  mqrules: picture('rules', TILE, RED, '#fff0d0', (c, w, h) => { house(c, w * .2, h * .46, h * .2); slab(c, w * .46, h * .1, w * .46, h * .8, 6, WHITE); slab(c, w * .58, h * .34, w * .22, h * .14, h * .06, GOLD); slab(c, w * .58, h * .48, w * .22, h * .1, 2, BROWN); cross(c, w * .69, h * .44, h * .16); for (const y of [.2, .7, .8]) line(c, GREY, h * .025, [w * .52, h * y], [w * .86, h * y]); }),
  mqtime: picture('time', WOODEN, GREEN, '#e4f6dc', (c, w, h) => { clock(c, w * .26, h * .46, h * .26, 7); slab(c, w * .5, h * .14, w * .42, h * .72, 4, WHITE); for (const [i, col] of [SKY, GOLD, LEAF].entries()) { slab(c, w * .55, h * (.22 + i * .2), w * .1, h * .12, 2, col); line(c, GREY, h * .025, [w * .68, h * (.28 + i * .2)], [w * .86, h * (.28 + i * .2)]); } }),
  mqstrict: picture('strict', TILE, C.gold, '#fff0d0', (c, w, h) => { cross2(c, w * .22, h * .26, h * .17, ROSE); line(c, SKIN, h * .05, [w * .3, h * .54], [w * .46, h * .36]); line(c, SKIN, h * .03, [w * .46, h * .36], [w * .46, h * .2]); who(c, w * .7, h * .44, h * .13, LEAF); slab(c, w * .56, h * .72, w * .28, h * .12, 2, WHITE); line(c, INK, h * .015, [w * .7, h * .72], [w * .7, h * .84]); }),
  // ---- The words of the second chapter
  mqwork: picture('work', TILE, BLUE, PALE, (c, w, h) => { area(c, 0, h * .84, w, h * .16, '#c8c2b4'); slab(c, w * .28, h * .14, w * .46, h * .72, 2, '#6a86a8'); for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) slab(c, w * (.33 + i * .1), h * (.22 + k * .18), w * .05, h * .1, 1, CREAM); who(c, w * .12, h * .5, h * .12, NIGHT); slab(c, w * .15, h * .76, w * .08, h * .1, 2, BROWN); }),
  mqslow: picture('slow', TILE, RED, '#ffe6ee', (c, w, h) => { clock(c, w * .72, h * .4, h * .27, 4); who(c, w * .2, h * .3, h * .15, SKY); c.strokeStyle = ROSE; c.lineWidth = h * .025; c.beginPath(); c.moveTo(w * .14, h * .74); c.bezierCurveTo(w * .6, h * .5, w * .1, h * .96, w * .5, h * .84); c.bezierCurveTo(w * .7, h * .78, w * .2, h * .66, w * .46, h * .92); c.stroke(); }),
  mqtravel: picture('travel', GRASS, GREEN, PALE, (c, w, h) => { area(c, 0, h * .74, w, h * .26, '#9fd08a'); slab(c, w * .1, h * .34, w * .5, h * .36, h * .08, GOLD); for (const x of [.15, .27, .39]) slab(c, w * x, h * .4, w * .09, h * .14, 2, PALE); for (const x of [.2, .48]) dot(c, w * x, h * .72, h * .07, INK); for (const [x, y] of [[.74, .7], [.84, .7], [.79, .55]] as const) coin(c, w * x, h * y, h * .085); arrow(c, INK, h * .025, w * .62, h * .24, w * .9, h * .24); }),
  mqpark: picture('park', TILE, C.gold, NIGHT, (c, w, h) => { area(c, 0, h * .76, w, h * .24, '#6a6470'); dot(c, w * .84, h * .2, h * .1, CREAM); dot(c, w * .8, h * .17, h * .085, NIGHT); slab(c, w * .08, h * .14, w * .2, h * .34, 6, SKY); text(c, 'P', w * .18, h * .31, h * .24, WHITE); line(c, GREY, h * .03, [w * .18, h * .48], [w * .18, h * .78]); slab(c, w * .38, h * .5, w * .34, h * .2, h * .08, DOT); slab(c, w * .46, h * .4, w * .18, h * .14, 6, DOT); for (const x of [.45, .65]) dot(c, w * x, h * .72, h * .07, INK); slab(c, w * .72, h * .5, w * .24, h * .2, 4, CREAM); text(c, '¥0', w * .84, h * .6, h * .14, LEAF); }),
  mqmuseum: picture('museum', WOODEN, BLUE, '#fff0d0', (c, w, h) => { c.fillStyle = BROWN; c.beginPath(); c.moveTo(w * .1, h * .34); c.lineTo(w * .4, h * .1); c.lineTo(w * .7, h * .34); c.fill(); for (const x of [.16, .3, .44, .58]) slab(c, w * x, h * .36, w * .06, h * .44, 1, CREAM); slab(c, w * .1, h * .8, w * .6, h * .08, 1, BROWN); slab(c, w * .74, h * .46, w * .2, h * .24, 4, WHITE); text(c, '¥0', w * .84, h * .58, h * .14, LEAF); }),
  mqrefuse: picture('refuse', TILE, RED, '#ffe6ee', (c, w, h) => { who(c, w * .2, h * .3, h * .15, SKY); slab(c, w * .34, h * .44, w * .26, h * .22, 3, WHITE); line(c, ROSE, h * .03, [w * .34, h * .44], [w * .47, h * .57], [w * .6, h * .44]); who(c, w * .8, h * .3, h * .15, LEAF); slab(c, w * .65, h * .36, w * .07, h * .24, h * .03, SKIN); cross(c, w * .47, h * .24, h * .1); }),
  mqaccept: picture('accept', WOODEN, GREEN, '#e4f6dc', (c, w, h) => { who(c, w * .22, h * .3, h * .16, ROSE); who(c, w * .78, h * .3, h * .16, SKY); slab(c, w * .4, h * .46, w * .2, h * .24, 3, WHITE); line(c, SKIN, h * .05, [w * .3, h * .62], [w * .42, h * .58]); line(c, SKIN, h * .05, [w * .7, h * .62], [w * .58, h * .58]); tick(c, w * .5, h * .24, h * .12); }),
  // ---- The words of the third chapter
  mqoppose: picture('oppose', TILE, RED, '#ffe6ee', (c, w, h) => { cross2(c, w * .24, h * .3, h * .17, DOT); slab(c, w * .5, h * .2, w * .4, h * .34, 6, WHITE); cross(c, w * .7, h * .37, h * .12); line(c, BROWN, h * .04, [w * .7, h * .54], [w * .7, h * .86]); }),
  mqsupport: picture('support', WOODEN, GREEN, '#e4f6dc', (c, w, h) => { who(c, w * .5, h * .16, h * .14, GOLD); for (const s of [-1, 1]) { line(c, SKIN, h * .08, [w * .5 + s * w * .34, h * .9], [w * .5 + s * h * .14, h * .56]); who(c, w * (.5 + s * .38), h * .34, h * .1, s < 0 ? ROSE : SKY); } tick(c, w * .5, h * .78, h * .1); }),
  mqrespect: picture('respect', WOODEN, C.gold, '#fff0d0', (c, w, h) => { who(c, w * .24, h * .42, h * .16, LEAF); who(c, w * .74, h * .24, h * .16, ROSE); bubble(c, w * .56, h * .2, w * .18, h * .2); line(c, GREY, h * .03, [w * .5, h * .2], [w * .62, h * .2]); line(c, INK, h * .03, [w * .36, h * .2], [w * .3, h * .3]); }),
  mqview: picture('view', TILE, BLUE, '#eceaf6', (c, w, h) => { who(c, w * .24, h * .44, h * .18, SKY); bubble(c, w * .66, h * .3, w * .44, h * .4); paper(c, w * .54, h * .18, w * .24, h * .24); text(c, '?', w * .84, h * .76, h * .2, INK); }),
  mqregard: picture('regard', WOODEN, BLUE, '#dff2ea', (c, w, h) => { for (const [i, col] of [ROSE, LEAF, GOLD].entries()) { who(c, w * (.18 + i * .32), h * .56, h * .11, col); bubble(c, w * (.18 + i * .32), h * .24, w * .24, h * .26); } tick(c, w * .18, h * .24, h * .07); cross(c, w * .5, h * .24, h * .06); text(c, '?', w * .82, h * .25, h * .18, INK); slab(c, w * .1, h * .9, w * .8, h * .06, 2, BROWN); }),
  mqunhappy: picture('unhappy', TILE, RED, '#ffe6ee', (c, w, h) => { cross2(c, w * .24, h * .34, h * .18, SKY); slab(c, w * .5, h * .2, w * .42, h * .4, 4, NIGHT); text(c, '0 : 5', w * .71, h * .4, h * .2, CREAM); line(c, GREY, h * .03, [w * .71, h * .6], [w * .71, h * .86]); }),
  // ---- Papers for the noticeboard
  mqtorule: picture('torule', WOODEN, C.gold, NIGHT, TORULE),
  mqtoruledone: picture('toruledone', WOODEN, C.gold, NIGHT, done(TORULE)),
  mqtonotice: picture('tonotice', GRASS, GREEN, PALE, TONOTICE),
  mqtonoticedone: picture('tonoticedone', GRASS, C.gold, PALE, done(TONOTICE)),
  mqtome: picture('tome', TILE, BLUE, '#fff0d0', TOME),
  mqtomedone: picture('tomedone', TILE, C.gold, '#fff0d0', done(TOME)),
  mqrulepaper: picture('rulepaper', WOODEN, C.gold, '#f2e4c0', (c, w, h) => { paper(c, w * .2, h * .08, w * .6, h * .84, CREAM); house(c, w * .34, h * .14, h * .07); dot(c, w * .66, h * .76, h * .11, DOT); text(c, '★', w * .66, h * .765, h * .12, CREAM); for (const y of [.06, .92]) slab(c, w * .16, h * (y - .02), w * .68, h * .06, h * .03, BROWN); }),
  mqlunch: picture('lunch', TILE, STEEL, '#fff6dc', (c, w, h) => { paper(c, w * .24, h * .06, w * .52, h * .88); slab(c, w * .34, h * .46, w * .32, h * .26, h * .12, DOT); for (const x of [.42, .5, .58]) line(c, GOLD, h * .025, [w * x, h * .46], [w * x, h * .3]); line(c, BROWN, h * .03, [w * .62, h * .2], [w * .46, h * .46]); }),
  mqdiary: picture('diary', WOODEN, STEEL, '#eceaf6', (c, w, h) => { slab(c, w * .28, h * .12, w * .44, h * .76, 6, ROSE); slab(c, w * .32, h * .16, w * .36, h * .68, 3, CREAM); text(c, '♥', w * .5, h * .5, h * .3, DOT); slab(c, w * .68, h * .42, w * .08, h * .16, 2, GOLD); }),
  /** The old page: two lines of the rule, and a small word squeezed between them in red. */
  mqmargin: picture('margin', WOODEN, C.gold, '#f2e4c0', (c, w, h) => { for (const y of [.3, .7]) { slab(c, w * .1, h * (y - .07), w * .8, h * .14, 2, CREAM); line(c, INK, h * .03, [w * .16, h * y], [w * .84, h * y]); } slab(c, w * .46, h * .44, w * .14, h * .12, 3, DOT); line(c, DOT, h * .02, [w * .48, h * .62], [w * .53, h * .55], [w * .58, h * .62]); }),
  // ---- Receipts, and what to do with them
  mqpaid: picture('paid', TILE, STEEL, '#e4f0f6', (c, w, h) => receipt(c, w, h, '¥5', DOT)),
  mqblank: picture('blank', TILE, STEEL, '#e4f0f6', (c, w, h) => receipt(c, w, h, '', INK)),
  mqzero: picture('zero', TILE, STEEL, '#e4f0f6', (c, w, h) => receipt(c, w, h, '¥0', LEAF)),
  mqpaidnow: picture('paidnow', TILE, STEEL, '#e4f0f6', (c, w, h) => { receipt(c, w, h, '¥3', DOT); line(c, INK, h * .02, [w * .38, h * .6], [w * .62, h * .76]); text(c, '¥0', w * .66, h * .56, h * .09, GREY); }),
  mqzeronow: picture('zeronow', TILE, STEEL, '#e4f0f6', (c, w, h) => { receipt(c, w, h, '¥0', LEAF); line(c, DOT, h * .02, [w * .56, h * .54], [w * .68, h * .6]); text(c, '¥5', w * .62, h * .57, h * .09, GREY); }),
  mqask: picture('ask', WOODEN, GREEN, '#e4f6dc', (c, w, h) => { who(c, w * .26, h * .42, h * .18, SKY); bubble(c, w * .68, h * .32, w * .4, h * .4); text(c, '¥ ?', w * .68, h * .32, h * .22, INK); }),
  mqtake: picture('take', WOODEN, RED, '#ffe6ee', (c, w, h) => { who(c, w * .22, h * .34, h * .16, GOLD); line(c, SKIN, h * .07, [w * .3, h * .62], [w * .54, h * .56]); slab(c, w * .54, h * .3, w * .32, h * .46, 3, WHITE); c.setLineDash([h * .05, h * .04]); line(c, INK, h * .025, [w * .59, h * .6], [w * .8, h * .6]); c.setLineDash([]); arrow(c, DOT, h * .03, w * .6, h * .2, w * .28, h * .12); }),
  mqskip: picture('skip', WOODEN, STEEL, '#eceaf6', (c, w, h) => { who(c, w * .26, h * .34, h * .16, LEAF); arrow(c, INK, h * .045, w * .42, h * .6, w * .08, h * .84); slab(c, w * .6, h * .3, w * .28, h * .44, 3, WHITE); cross(c, w * .74, h * .52, h * .12); }),
  mqpdeclined: picture('pdeclined', TILE, GREEN, '#fff0d0', (c, w, h) => { who(c, w * .34, h * .32, h * .18, LEAF); slab(c, w * .52, h * .4, w * .08, h * .26, h * .035, SKIN); slab(c, w * .68, h * .24, w * .22, h * .38, 3, WHITE); text(c, '¥5', w * .79, h * .4, h * .14, DOT); cross(c, w * .79, h * .43, h * .14); }),
  mqppaid: picture('ppaid', TILE, C.gold, '#e4f0f6', (c, w, h) => { who(c, w * .34, h * .32, h * .18, DOT); for (const [x, y] of [[.66, .66], [.76, .66], [.71, .52]] as const) coin(c, w * x, h * y, h * .08); arrow(c, INK, h * .03, w * .52, h * .34, w * .86, h * .34); }),
  mqptook: picture('ptook', TILE, BLUE, '#e4f6dc', (c, w, h) => { who(c, w * .34, h * .32, h * .18, SKY); slab(c, w * .6, h * .4, w * .28, h * .2, 4, GOLD); text(c, '★', w * .74, h * .5, h * .14, DOT); tick(c, w * .74, h * .22, h * .1); }),
  // ---- Settling a vote
  mqvclap: picture('vclap', WOODEN, RED, '#fff0d0', (c, w, h) => { who(c, w * .5, h * .2, h * .15, ROSE); for (const s of [-1, 1]) { line(c, SKIN, h * .09, [w * (.5 + s * .2), h * .8], [w * (.5 + s * .03), h * .62]); for (const y of [.4, .52, .64]) line(c, GOLD, h * .02, [w * (.5 + s * .24), h * y], [w * (.5 + s * .34), h * (y - .03)]); } }),
  mqvcount: picture('vcount', WOODEN, GREEN, PALE, (c, w, h) => { for (const [i, ok] of [true, false, true].entries()) { house(c, w * (.18 + i * .32), h * .3, h * .15); if (ok) tick(c, w * (.18 + i * .32), h * .72, h * .11); else cross(c, w * (.18 + i * .32), h * .72, h * .09); } slab(c, w * .08, h * .86, w * .84, h * .07, 2, BROWN); }),
  mqvloud: picture('vloud', WOODEN, STEEL, '#ffe6ee', (c, w, h) => { who(c, w * .18, h * .44, h * .15, DOT); c.fillStyle = GOLD; c.beginPath(); c.moveTo(w * .3, h * .52); c.lineTo(w * .58, h * .3); c.lineTo(w * .58, h * .78); c.fill(); for (const r of [.1, .18, .26]) { c.strokeStyle = INK; c.lineWidth = h * .025; c.beginPath(); c.arc(w * .6, h * .54, h * r, -.9, .9); c.stroke(); } }),
  mqyes: picture('yes', WOODEN, GREEN, '#e4f6dc', (c, w, h) => thumb(c, w * .5, h * .5, h * .3)),
  mqno: picture('no', WOODEN, RED, '#ffe6ee', (c, w, h) => thumb(c, w * .5, h * .5, h * .3, true)),
  mqthink: picture('think', WOODEN, BLUE, '#eceaf6', (c, w, h) => { who(c, w * .3, h * .46, h * .18, SKY); bubble(c, w * .7, h * .32, w * .34, h * .38); text(c, '…', w * .7, h * .3, h * .28, INK); }),
};

/** The model of one thing of this stage, or null when the name is not one of its things. */
export function marginProp(what: string): THREE.Group | null {
  const made = MADE[what]; if (made) return made();
  const b = /^mq([ql])c(free|rain|lunch|clap)$/.exec(what); if (!b) return null;
  return clause(b[2] as Clause, b[1] === 'l');
}
