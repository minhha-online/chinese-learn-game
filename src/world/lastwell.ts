// The well of Stage 103 (design/stage-103-plan.md) on the night the letters come home: the two banks with their lanterns, the rain that may fall, and the pictures.
// It installs itself as the added scene 's103_well' (world/scenes.ts), so world/picnic.ts needs no line for it. No picture carries a word that the player is about to hear or choose.
import * as THREE from 'three';
import { fill, scene } from './breakfast';
import { live, text } from './journey';
import { arrow, dot } from './lastbus';
import { C, M, bake, ball, box, canvasTex, geo, mat, ring, tube } from './models';
import { customer, glad, slab } from './prices';
import { addScene } from './scenes';
import { line } from './tally';

/** A picture for each sentence, a strip over each sentence with a hole (seq…), the three places of the report (q… grey, l… found) and the things themselves. */
export type WellKey = 'agree' | 'keep' | 'shower' | 'grown'
  | 'mornings' | 'faraway' | 'boxes'
  | 'study' | 'voyage' | 'sit' | 'allwell'
  | 'friend' | 'films' | 'ticket'
  | 'safety' | 'summary' | 'helping'
  | 'roadecho' | 'roadhome' | 'roadlisten' | 'backfoot'
  | 'wished' | 'truefriend' | 'looked' | 'spilt'
  | 'carried' | 'delivered' | 'eaten'
  | `${'q' | 'l'}${'office' | 'village' | 'near'}`
  | 'seqfuture' | 'seqworth' | 'seqamong' | 'seqall'
  | 'solefish' | 'soleleaf' | 'solepaw'
  | 'echo' | 'mirror' | 'answer'
  | 'stamped' | 'heard' | 'folded'
  | 'print' | 'bootfit' | 'slip' | 'rainmap' | 'lanterns' | 'boots';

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
const heart = (c: Ctx, x: number, y: number, r: number, col = ROSE): void => { dot(c, x - r * .5, y - r * .2, r * .56, col); dot(c, x + r * .5, y - r * .2, r * .56, col); c.fillStyle = col; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x, y + r); c.lineTo(x + r, y); c.fill(); };
const house = (c: Ctx, x: number, y: number, w: number, h: number, roof = RED, wall = '#f6e2c0'): void => { c.fillStyle = roof; c.beginPath(); c.moveTo(x - w * .1, y + h * .4); c.lineTo(x + w / 2, y); c.lineTo(x + w * 1.1, y + h * .4); c.fill(); slab(c, x, y + h * .38, w, h * .62, 0, wall); slab(c, x + w * .36, y + h * .62, w * .28, h * .38, 0, BROWN); };
const cloud = (c: Ctx, x: number, y: number, r: number, col = '#9aaac4'): void => { dot(c, x, y, r, col); dot(c, x - r * .9, y + r * .25, r * .7, col); dot(c, x + r * .9, y + r * .25, r * .7, col); slab(c, x - r * 1.5, y + r * .2, r * 3, r * .75, r * .3, col); };
const drops = (c: Ctx, x: number, y: number, r: number, n = 5, col = WATER): void => { for (let i = 0; i < n; i++) line(c, col, r * .18, [x + (i - (n - 1) / 2) * r * .8, y + (i % 2) * r * .5], [x + (i - (n - 1) / 2) * r * .8 - r * .2, y + r * .7 + (i % 2) * r * .5]); };
/** A small fish, painted. */
const fish = (c: Ctx, x: number, y: number, w: number, col: string, eye = INK): void => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, w * .42, w * .22, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - w * .36, y); c.lineTo(x - w * .62, y - w * .22); c.lineTo(x - w * .62, y + w * .22); c.fill(); dot(c, x + w * .22, y - w * .05, w * .045, eye); };
/** The sole of a boot and its heel, with what is cut in it. */
const sole = (c: Ctx, x: number, y: number, r: number, col: string, mark: 'fish' | 'leaf' | 'paw' | 'none' = 'none'): void => {
  c.fillStyle = col; c.beginPath(); c.ellipse(x, y - r * .3, r * .42, r * .68, 0, 0, 7); c.fill(); c.fillRect(x - r * .27, y - r * .1, r * .54, r * .55); c.beginPath(); c.roundRect(x - r * .32, y + r * .56, r * .64, r * .5, r * .18); c.fill();
  if (mark === 'fish') fish(c, x + r * .05, y - r * .42, r * .72, '#ffd25a', col);
  if (mark === 'leaf') { c.fillStyle = '#9bd17a'; c.beginPath(); c.ellipse(x, y - r * .42, r * .24, r * .46, .5, 0, 7); c.fill(); line(c, col, r * .06, [x - r * .2, y - r * .08], [x + r * .18, y - r * .76]); }
  if (mark === 'paw') { dot(c, x, y - r * .25, r * .22, '#f6c0a0'); for (const k of [-1, 0, 1]) dot(c, x + k * r * .25, y - r * .62 + Math.abs(k) * r * .12, r * .11, '#f6c0a0'); }
};
/** A boot, seen from the side. */
const boot = (c: Ctx, x: number, y: number, w: number, h: number, col = '#8a5a34'): void => { slab(c, x, y, w * .46, h * .74, w * .12, col); slab(c, x, y + h * .58, w, h * .34, h * .14, col); slab(c, x, y + h * .86, w * 1.02, h * .12, 2, INK); slab(c, x - w * .02, y, w * .5, h * .1, 3, GOLD); };
/** A paper boat. */
const boat = (c: Ctx, x: number, y: number, w: number): void => { c.fillStyle = WHITE; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.lineTo(x + w * .28, y + w * .22); c.lineTo(x - w * .28, y + w * .22); c.fill(); c.beginPath(); c.moveTo(x, y - w * .36); c.lineTo(x + w * .18, y); c.lineTo(x - w * .18, y); c.fill(); line(c, GREY, w * .02, [x, y - w * .36], [x, y]); };
/** An envelope. */
const envelope = (c: Ctx, x: number, y: number, w: number, h: number, col = WHITE, seal = RED): void => { slab(c, x, y, w, h, 3, col); line(c, GREY, h * .05, [x, y], [x + w / 2, y + h * .55], [x + w, y]); dot(c, x + w / 2, y + h * .58, h * .11, seal); };
/** A lantern that hangs, glowing. */
const lamp = (c: Ctx, x: number, y: number, r: number): void => { line(c, INK, r * .1, [x, y - r * 1.6], [x, y - r * .9]); dot(c, x, y, r * 1.5, 'rgba(255,208,90,.25)'); c.fillStyle = '#e0503a'; c.beginPath(); c.ellipse(x, y, r * .8, r, 0, 0, 7); c.fill(); dot(c, x, y, r * .4, '#ffd25a'); slab(c, x - r * .35, y - r * 1.1, r * .7, r * .2, 2, GOLD); slab(c, x - r * .35, y + r * .9, r * .7, r * .2, 2, GOLD); };
/** The sea of a well or a river, a band across the foot. */
const water = (c: Ctx, w: number, h: number, y = .72): void => { slab(c, 0, h * y, w, h * (1 - y), 0, '#24406a'); for (let i = 0; i < 6; i++) line(c, WATER, h * .018, [w * (.04 + i * .17), h * (y + .1 + (i % 2) * .08)], [w * (.1 + i * .17), h * (y + .1 + (i % 2) * .08)]); };
/** A speech bubble with three dots or a shape in it. */
const bubble = (c: Ctx, x: number, y: number, w: number, h: number, col = WHITE, inside: 'dots' | 'sun' | 'none' = 'dots', tail: 1 | -1 = -1): void => { slab(c, x, y, w, h, h * .4, col); c.fillStyle = col; c.beginPath(); c.moveTo(x + w * (tail < 0 ? .22 : .78), y + h * .9); c.lineTo(x + w * (tail < 0 ? .12 : .88), y + h * 1.3); c.lineTo(x + w * (tail < 0 ? .4 : .6), y + h * .92); c.fill(); if (inside === 'dots') for (const k of [-1, 0, 1]) dot(c, x + w / 2 + k * w * .2, y + h / 2, h * .1, GREY); if (inside === 'sun') sun(c, x + w / 2, y + h / 2, h * .2); };

// ---- The pictures ----------------------------------------------------------------------------------------------------------------------------
const picture = (k: string, back: string, draw: Draw) => (): THREE.Group => scene('vtlw' + k, WOODEN, C.gold, (c, w, h) => { fill(c, w, h, back); draw(c, w, h); });
/** The three places of the report: grey until the right line has been set in it. */
const place = (k: 'office' | 'village' | 'near', on: boolean): THREE.Group => scene(`vtlwp${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => {
  fill(c, w, h, on ? WARM : PALE); const coat = on ? SKY : DIM, hair = on ? INK : DIM;
  if (k === 'office') { slab(c, w * .1, h * .72, w * .8, h * .1, 3, on ? BROWN : DIM); for (let i = 0; i < 3; i++) sheet(c, w * (.16 + i * .1), h * (.3 + i * .03), w * .22, h * .38, on ? GREY : DIM); slab(c, w * .66, h * .22, w * .24, h * .44, 3, on ? PAPER : '#dedbe6'); for (let i = 0; i < 4; i++) slab(c, w * (.7 + i * .04), h * (.56 - i * .08), w * .03, h * (.06 + i * .08), 0, on ? LEAF : DIM); }
  if (k === 'village') { house(c, w * .08, h * .34, w * .26, h * .48, on ? RED : DIM, on ? '#f6e2c0' : '#dedbe6'); house(c, w * .66, h * .34, w * .26, h * .48, on ? SKY : DIM, on ? '#f6e2c0' : '#dedbe6'); cloud(c, w * .5, h * .2, h * .1, on ? '#9aaac4' : DIM); drops(c, w * .5, h * .38, h * .1, 5, on ? WATER : DIM); }
  if (k === 'near') { who(c, w * .22, h * .34, h * .13, coat, hair); who(c, w * .5, h * .4, h * .13, on ? ROSE : DIM, hair); who(c, w * .78, h * .34, h * .13, on ? LEAF : DIM, hair); heart(c, w * .5, h * .18, h * .1, on ? RED : DIM); }
});
const MADE: Record<WellKey, () => THREE.Group> = {
  ...Object.fromEntries((['office', 'village', 'near'] as const).flatMap(k => [[`q${k}`, () => place(k, false)], [`l${k}`, () => place(k, true)]])),
  agree: picture('agree', WARM, (c, w, h) => { who(c, w * .2, h * .3, h * .13, SKY); who(c, w * .8, h * .3, h * .13, LEAF, BROWN); bubble(c, w * .3, h * .08, w * .16, h * .14, WHITE, 'dots', -1); bubble(c, w * .54, h * .12, w * .16, h * .14, WHITE, 'dots', 1); sheet(c, w * .4, h * .42, w * .2, h * .4, GOLD); tick(c, w * .5, h * .66, h * .09); }),
  keep: picture('keep', '#fdeef4', (c, w, h) => { slab(c, w * .26, h * .14, w * .48, h * .62, 6, BROWN); slab(c, w * .3, h * .19, w * .4, h * .52, 3, CREAM); sun(c, w * .42, h * .3, h * .05); who(c, w * .42, h * .42, h * .08, SKY); who(c, w * .6, h * .44, h * .08, ROSE, BROWN); heart(c, w * .84, h * .24, h * .1); heart(c, w * .14, h * .7, h * .08); }),
  shower: picture('shower', '#e4f1fb', (c, w, h) => { who(c, w * .2, h * .46, h * .13, SKY); house(c, w * .72, h * .46, w * .2, h * .42, LEAF); arrow(c, GREY, h * .05, w * .34, h * .72, w * .66, h * .72); cloud(c, w * .34, h * .2, h * .12); drops(c, w * .34, h * .4, h * .13); }),
  grown: picture('grown', CREAM, (c, w, h) => { who(c, w * .18, h * .52, h * .1, ROSE, BROWN); arrow(c, GOLD, h * .06, w * .32, h * .6, w * .54, h * .6); who(c, w * .74, h * .28, h * .17, WHITE, BROWN); slab(c, w * .64, h * .66, w * .2, h * .24, 4, WHITE); line(c, RED, h * .05, [w * .74, h * .7], [w * .74, h * .86]); line(c, RED, h * .05, [w * .68, h * .78], [w * .8, h * .78]); }),
  mornings: picture('mornings', '#e4f1fb', (c, w, h) => { sun(c, w * .14, h * .24, h * .09); who(c, w * .52, h * .28, h * .14, LEAF, INK); line(c, INK, h * .07, [w * .46, h * .7], [w * .34, h * .82]); line(c, INK, h * .07, [w * .58, h * .7], [w * .7, h * .84]); for (let i = 0; i < 3; i++) line(c, GREY, h * .03, [w * .14, h * (.54 + i * .1)], [w * .3, h * (.54 + i * .1)]); slab(c, w * .76, h * .18, w * .18, h * .4, 3, WHITE); for (let i = 0; i < 6; i++) tick(c, w * (.81 + (i % 2) * .08), h * (.28 + Math.floor(i / 2) * .11), h * .03); }),
  faraway: picture('faraway', '#eceaf2', (c, w, h) => { who(c, w * .16, h * .44, h * .13, SKY); for (const [x, k] of [[.64, .4], [.73, .58], [.82, .48]] as const) slab(c, w * x, h * (.8 - k), w * .07, h * k, 2, GREY); arrow(c, GREY, h * .04, w * .3, h * .54, w * .56, h * .54); cross(c, w * .44, h * .54, h * .11); question(c, w * .28, h * .2, h * .22); }),
  boxes: picture('boxes', PAPER, (c, w, h) => { who(c, w * .18, h * .24, h * .13, SKY); who(c, w * .82, h * .24, h * .13, LEAF, BROWN); line(c, '#f3c89c', h * .08, [w * .3, h * .52], [w * .5, h * .56], [w * .7, h * .52]); for (const [x, y] of [[.36, .72], [.5, .72], [.43, .57]] as const) { slab(c, w * x, h * y, w * .13, h * .18, 2, '#c98a4a'); line(c, BROWN, h * .025, [w * (x + .065), h * y], [w * (x + .065), h * (y + .18)]); } }),
  study: picture('study', CREAM, (c, w, h) => { who(c, w * .22, h * .3, h * .14, ROSE, BROWN); slab(c, w * .08, h * .72, w * .84, h * .08, 3, BROWN); slab(c, w * .44, h * .56, w * .24, h * .16, 3, SKY); slab(c, w * .47, h * .59, w * .18, h * .1, 2, PAPER); for (const [i, k] of [.14, .24, .36].entries()) slab(c, w * (.74 + i * .08), h * (.54 - k), w * .06, h * k, 2, LEAF); arrow(c, GOLD, h * .05, w * .72, h * .2, w * .94, h * .08); }),
  voyage: picture('voyage', '#dff0fb', (c, w, h) => { slab(c, 0, h * .7, w, h * .3, 0, '#c8e0a0'); c.fillStyle = BROWN; c.beginPath(); c.moveTo(w * .1, h * .82); c.lineTo(w * .9, h * .62); c.lineTo(w * .9, h * .72); c.lineTo(w * .1, h * .92); c.fill(); who(c, w * .26, h * .3, h * .13, GOLD); slab(c, w * .36, h * .52, w * .14, h * .18, 4, RED); sun(c, w * .8, h * .18, h * .08); tick(c, w * .62, h * .34, h * .11); }),
  sit: picture('sit', WARM, (c, w, h) => { house(c, w * .04, h * .2, w * .22, h * .6, LEAF); for (const [x, col] of [[.42, SKY], [.62, ROSE], [.82, GOLD]] as const) { slab(c, w * (x - .07), h * .64, w * .14, h * .08, 2, BROWN); line(c, BROWN, h * .03, [w * (x - .05), h * .72], [w * (x - .05), h * .88]); line(c, BROWN, h * .03, [w * (x + .05), h * .72], [w * (x + .05), h * .88]); who(c, w * x, h * .34, h * .09, col, x > .6 ? BROWN : INK); } }),
  allwell: picture('allwell', '#e4f4e0', (c, w, h) => { house(c, w * .06, h * .36, w * .24, h * .5, RED); house(c, w * .68, h * .36, w * .24, h * .5, SKY); who(c, w * .5, h * .34, h * .14, LEAF, BROWN); for (const x of [.22, .5, .8]) tick(c, w * x, h * .16, h * .07); }),
  friend: picture('friend', '#fdeef4', (c, w, h) => { who(c, w * .3, h * .3, h * .16, SKY); who(c, w * .7, h * .3, h * .16, ROSE, BROWN); heart(c, w * .5, h * .24, h * .1); line(c, '#f3c89c', h * .08, [w * .4, h * .62], [w * .6, h * .62]); }),
  films: picture('films', NIGHT, (c, w, h) => { slab(c, w * .1, h * .12, w * .8, h * .48, 4, WHITE); for (let i = 0; i < 4; i++) { slab(c, w * (.14 + i * .19), h * .17, w * .15, h * .36, 2, [SKY, ROSE, LEAF, GOLD][i]); } heart(c, w * .52, h * .34, h * .1, RED); for (let i = 0; i < 5; i++) dot(c, w * (.18 + i * .16), h * .84, h * .08, GREY); }),
  ticket: picture('ticket', NIGHT, (c, w, h) => { slab(c, w * .12, h * .14, w * .76, h * .46, 4, WHITE); sun(c, w * .72, h * .28, h * .07); c.fillStyle = LEAF; c.beginPath(); c.moveTo(w * .16, h * .56); c.lineTo(w * .36, h * .26); c.lineTo(w * .58, h * .56); c.fill(); for (let i = 0; i < 4; i++) { const x = w * (.3 + i * .13); c.fillStyle = GOLD; c.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, r = h * (k % 2 ? .045 : .09); c.lineTo(x + Math.cos(a) * r, h * .8 + Math.sin(a) * r); } c.fill(); } }),
  safety: picture('safety', '#e4f4e0', (c, w, h) => { house(c, w * .56, h * .14, w * .36, h * .66, RED, '#f6e2c0'); slab(c, 0, h * .8, w, h * .2, 0, GREY); for (let i = 0; i < 5; i++) slab(c, w * (.14 + i * .07), h * .82, w * .045, h * .14, 0, WHITE); who(c, w * .2, h * .36, h * .11, SKY); who(c, w * .42, h * .42, h * .08, GOLD, BROWN); c.fillStyle = GOLD; c.beginPath(); c.arc(w * .28, h * .2, h * .12, Math.PI, 0); c.fill(); slab(c, w * .26, h * .2, w * .04, h * .08, 1, GOLD); }),
  summary: picture('summary', CREAM, (c, w, h) => { who(c, w * .16, h * .34, h * .13, INK); slab(c, w * .34, h * .1, w * .58, h * .6, 4, LEAF); for (let i = 0; i < 3; i++) { dot(c, w * .4, h * (.22 + i * .15), h * .03, WHITE); line(c, WHITE, h * .03, [w * .46, h * (.22 + i * .15)], [w * (.84 - i % 2 * .12), h * (.22 + i * .15)]); } line(c, GOLD, h * .05, [w * .34, h * .64], [w * .92, h * .64]); tick(c, w * .82, h * .82, h * .1); }),
  helping: picture('helping', WARM, (c, w, h) => { who(c, w * .28, h * .3, h * .14, SKY); who(c, w * .72, h * .46, h * .12, ROSE, BROWN); line(c, '#f3c89c', h * .08, [w * .38, h * .6], [w * .64, h * .66]); slab(c, w * .74, h * .74, w * .2, h * .18, 3, '#c98a4a'); heart(c, w * .52, h * .2, h * .09); }),
  roadecho: picture('roadecho', NIGHT, (c, w, h) => { water(c, w, h); bubble(c, w * .08, h * .16, w * .22, h * .2); bubble(c, w * .36, h * .26, w * .2, h * .17, '#cfd6e8'); bubble(c, w * .62, h * .34, w * .17, h * .15, '#a8b2d0'); arrow(c, GOLD, h * .04, w * .9, h * .58, w * .2, h * .66); }),
  roadhome: picture('roadhome', '#e4f2d4', (c, w, h) => { house(c, w * .72, h * .3, w * .2, h * .56, RED); for (let i = 0; i < 7; i++) fish(c, w * (.1 + i * .09), h * (.82 - i * .05), h * .18, GOLD); lamp(c, w * .82, h * .18, h * .08); }),
  roadlisten: picture('roadlisten', '#fdeee2', (c, w, h) => { who(c, w * .26, h * .3, h * .17, GOLD, BROWN); line(c, INK, h * .045, [w * .36, h * .26], [w * .4, h * .34], [w * .36, h * .42]); for (let i = 0; i < 3; i++) line(c, SKY, h * .04, [w * (.46 + i * .08), h * .22], [w * (.5 + i * .08), h * .34], [w * (.46 + i * .08), h * .46]); bubble(c, w * .7, h * .22, w * .22, h * .22, WHITE, 'sun', 1); }),
  backfoot: picture('backfoot', '#eceaf2', (c, w, h) => { for (let i = 0; i < 4; i++) sole(c, w * (.18 + i * .2), h * (.62 - (i % 2) * .1), h * .18, DIM); arrow(c, RED, h * .06, w * .78, h * .14, w * .2, h * .14); question(c, w * .9, h * .2, h * .22); }),
  wished: picture('wished', '#dff0fb', (c, w, h) => { who(c, w * .24, h * .34, h * .14, SKY); bubble(c, w * .46, h * .1, w * .34, h * .34, WHITE, 'sun', -1); slab(c, w * .5, h * .66, w * .1, h * .12, 3, RED); arrow(c, LEAF, h * .05, w * .5, h * .86, w * .92, h * .86); }),
  truefriend: picture('truefriend', '#fdeef4', (c, w, h) => { who(c, w * .3, h * .3, h * .16, SKY); who(c, w * .7, h * .3, h * .16, GOLD, BROWN); heart(c, w * .5, h * .72, h * .17, RED); }),
  looked: picture('looked', CREAM, (c, w, h) => { who(c, w * .2, h * .36, h * .13, LEAF); envelope(c, w * .42, h * .3, w * .4, h * .36); tick(c, w * .84, h * .24, h * .1); }),
  spilt: picture('spilt', '#eceaf2', (c, w, h) => { bubble(c, w * .1, h * .12, w * .3, h * .26, WHITE, 'none'); question(c, w * .25, h * .25, h * .2); slab(c, w * .46, h * .7, w * .46, h * .1, h * .05, WATER); slab(c, w * .5, h * .46, w * .18, h * .2, 4, RED); line(c, WATER, h * .05, [w * .6, h * .56], [w * .74, h * .76]); }),
  carried: picture('carried', '#fdeee2', (c, w, h) => { eater(c, w * .3, h * .6, h * .22); envelope(c, w * .46, h * .52, w * .28, h * .26); arrow(c, LEAF, h * .05, w * .76, h * .64, w * .95, h * .64); tick(c, w * .7, h * .24, h * .1); }),
  delivered: picture('delivered', '#e4f4e0', (c, w, h) => { house(c, w * .66, h * .2, w * .24, h * .62, SKY); envelope(c, w * .4, h * .48, w * .24, h * .22); eater(c, w * .2, h * .6, h * .18); heart(c, w * .5, h * .24, h * .1); }),
  eaten: picture('eaten', '#eceaf2', (c, w, h) => { eater(c, w * .48, h * .52, h * .34, true); slab(c, w * .72, h * .46, w * .2, h * .14, 2, WHITE); question(c, w * .84, h * .24, h * .22); }),
  seqfuture: picture('seqfuture', CREAM, (c, w, h) => { who(c, w * .22, h * .3, h * .14, SKY); slab(c, w * .38, h * .52, w * .26, h * .2, 3, SKY); arrow(c, LEAF, h * .06, w * .66, h * .58, w * .93, h * .3); sun(c, w * .86, h * .18, h * .07); }),
  seqworth: picture('seqworth', CREAM, (c, w, h) => { slab(c, w * .12, h * .12, w * .76, h * .5, 4, NIGHT); slab(c, w * .18, h * .18, w * .64, h * .38, 2, WHITE); heart(c, w * .5, h * .34, h * .14, RED); for (let i = 0; i < 5; i++) dot(c, w * (.2 + i * .15), h * .82, h * .08, DIM); }),
  seqamong: picture('seqamong', CREAM, (c, w, h) => { for (let i = 0; i < 4; i++) slab(c, w * (.08 + i * .22), h * .2, w * .18, h * .5, 3, [SKY, ROSE, LEAF, GOLD][i]); c.strokeStyle = RED; c.lineWidth = h * .05; c.strokeRect(w * .28, h * .15, w * .22, h * .6); heart(c, w * .39, h * .86, h * .09); }),
  seqall: picture('seqall', CREAM, (c, w, h) => { house(c, w * .08, h * .3, w * .2, h * .56, RED); house(c, w * .4, h * .3, w * .2, h * .56, LEAF); house(c, w * .72, h * .3, w * .2, h * .56, SKY); for (const x of [.18, .5, .82]) tick(c, w * x, h * .18, h * .08); }),
  solefish: picture('solefish', PAPER, (c, w, h) => sole(c, w / 2, h * .46, h * .44, '#4a3226', 'fish')),
  soleleaf: picture('soleleaf', PAPER, (c, w, h) => sole(c, w / 2, h * .46, h * .44, '#4a3226', 'leaf')),
  solepaw: picture('solepaw', PAPER, (c, w, h) => sole(c, w / 2, h * .46, h * .44, '#4a3226', 'paw')),
  echo: picture('echo', NIGHT, (c, w, h) => { water(c, w, h); for (const [x, y, k] of [[.08, .12, 1], [.4, .24, .8], [.68, .36, .62]] as const) bubble(c, w * x, h * y, w * .24 * k, h * .22 * k, '#cfd6e8'); }),
  mirror: picture('mirror', '#dff0fb', (c, w, h) => { who(c, w * .26, h * .34, h * .14, SKY); line(c, GREY, h * .06, [w * .5, h * .1], [w * .5, h * .9]); c.globalAlpha = .45; who(c, w * .74, h * .34, h * .14, SKY); c.globalAlpha = 1; bubble(c, w * .18, h * .08, w * .22, h * .15); }),
  answer: picture('answer', '#fdeee2', (c, w, h) => { who(c, w * .2, h * .42, h * .13, SKY); who(c, w * .8, h * .42, h * .13, ROSE, BROWN); bubble(c, w * .1, h * .08, w * .28, h * .22, WHITE, 'dots', -1); bubble(c, w * .62, h * .08, w * .28, h * .22, '#fff0c0', 'sun', 1); }),
  stamped: picture('stamped', CREAM, (c, w, h) => { envelope(c, w * .14, h * .22, w * .72, h * .56, WHITE, PAPER); c.strokeStyle = RED; c.lineWidth = h * .045; c.beginPath(); c.arc(w * .6, h * .5, h * .25, 0, 7); c.stroke(); fish(c, w * .62, h * .5, h * .34, RED, WHITE); }),
  heard: picture('heard', '#e4f1fb', (c, w, h) => { dot(c, w * .42, h * .48, h * .3, '#f3c89c'); c.strokeStyle = '#b87a5a'; c.lineWidth = h * .05; c.beginPath(); c.arc(w * .44, h * .48, h * .18, -1.8, 1.8); c.stroke(); for (let i = 0; i < 3; i++) line(c, SKY, h * .05, [w * (.62 + i * .09), h * .3], [w * (.67 + i * .09), h * .48], [w * (.62 + i * .09), h * .66]); }),
  folded: picture('folded', PAPER, (c, w, h) => { envelope(c, w * .2, h * .24, w * .6, h * .5, WHITE, GREY); arrow(c, GREY, h * .05, w * .3, h * .86, w * .74, h * .86); question(c, w * .9, h * .2, h * .24); }),
  print: picture('print', '#cfd8c4', (c, w, h) => { water(c, w, h, .78); sole(c, w * .5, h * .42, h * .34, '#4a7a9a'); c.fillStyle = '#cfd8c4'; fish(c, w * .51, h * .277, h * .245, '#cfd8c4', '#4a7a9a'); }),
  bootfit: picture('bootfit', '#cfd8c4', (c, w, h) => { sole(c, w * .34, h * .46, h * .34, '#4a7a9a', 'fish'); boot(c, w * .58, h * .2, w * .28, h * .62); tick(c, w * .88, h * .16, h * .09); }),
  slip: picture('slip', NIGHT, (c, w, h) => { envelope(c, w * .2, h * .2, w * .6, h * .54, CREAM, GREY); question(c, w * .5, h * .12, h * .16, GOLD); line(c, INK, h * .035, [w * .34, h * .84], [w * .66, h * .84]); lamp(c, w * .86, h * .32, h * .08); }),
  rainmap: picture('rainmap', PAPER, (c, w, h) => { slab(c, w * .46, 0, w * .08, h, 0, WATER); for (const [x, y] of [[.08, .14], [.24, .5], [.66, .18], [.78, .54]] as const) house(c, w * x, h * y, w * .16, h * .32); cloud(c, w * .2, h * .12, h * .07); cloud(c, w * .76, h * .12, h * .07); drops(c, w * .2, h * .24, h * .07, 4); drops(c, w * .76, h * .24, h * .07, 4); }),
  lanterns: picture('lanterns', NIGHT, (c, w, h) => { water(c, w, h, .6); for (const [x, y] of [[.16, .26], [.4, .18], [.64, .3], [.86, .2]] as const) { lamp(c, w * x, h * y, h * .11); fish(c, w * x, h * (y + .56), h * .22, 'rgba(255,208,90,.75)'); } }),
  boots: picture('boots', '#dff0fb', (c, w, h) => { sun(c, w * .14, h * .2, h * .1); slab(c, 0, h * .8, w, h * .2, 0, '#c8e0a0'); boot(c, w * .22, h * .3, w * .28, h * .54); boot(c, w * .56, h * .3, w * .28, h * .54); boat(c, w * .7, h * .44, h * .3); }),
} as Record<WellKey, () => THREE.Group>;

/** The Word-Eater in a picture: a round red thing with big eyes and a wide mouth, open when it is about to bite. */
function eater(c: Ctx, x: number, y: number, r: number, open = false): void {
  dot(c, x, y, r, '#e0503a'); for (const s of [-1, 1]) { dot(c, x + s * r * .38, y - r * .34, r * .24, WHITE); dot(c, x + s * r * .38, y - r * .34, r * .11, INK); }
  if (open) { c.fillStyle = INK; c.beginPath(); c.arc(x, y + r * .2, r * .5, 0, Math.PI); c.fill(); } else line(c, INK, r * .1, [x - r * .35, y + r * .32], [x, y + r * .46], [x + r * .35, y + r * .32]);
  for (const s of [-1, 1]) line(c, '#e0503a', r * .22, [x + s * r * .5, y - r * .8], [x + s * r * .68, y - r * 1.15]);
}

// ---- The well at night ------------------------------------------------------------------------------------------------------------------------
let raining = false;
/** Makes the rain fall on the two banks, or stops it. */
export function setRain(on: boolean): void { raining = on; }
function well(): THREE.Group {
  const root = new THREE.Group(), floor = canvasTex(512, 512, c => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? '#7a9a6a' : '#6f8f62'; c.fillRect(x * 64, y * 64, 64, 64); } }, 5, 5);
  M(root, geo('fairground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: 'lwfloor', map: floor }), 0, 0, 0, -Math.PI / 2).castShadow = false;
  M(root, geo('mplain', () => new THREE.CircleGeometry(95, 40)), 0x41573f, 0, -.05, 0, -Math.PI / 2).castShadow = false;
  // The river behind the well, and a bank of houses with their lamps at each side.
  M(root, box(23, .06, 2.4), 0x2c5a8c, 0, .04, -8.4);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const x = s * (4.6 + i * 2.6), z = -10.6 + (i % 2) * .7;
    M(root, box(2, 1.9, 1.6), [0xf6e2c0, 0xe8c9a0, 0xd8dfee][i], x, .95, z); M(root, tube(0, 1.6, .9, 4), [0xd8564a, 0x5a9ad0, 0x3f7a70][(i + (s > 0 ? 1 : 0)) % 3], x, 2.35, z, 0, Math.PI / 4);
    M(root, box(.5, .9, .1), 0x8a5a34, x - .4, .45, z + .82); M(root, box(.5, .5, .1), mat(0xffd98a, { glow: .9 }), x + .45, 1.1, z + .82);
    M(root, ball(.3, 14), mat(0xff9a5a, { glow: .9 }), s * (3.6 + i * 2.6), 2.9 - (i % 2) * .4, -8.4);
  }
  // The well itself, at the back and in the middle, with its dark water.
  M(root, tube(1.05, 1.1, .8, 28), 0x9aa4ae, 0, .42, -7); for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const a = -1.4 + (i + r * .5) * .33; M(root, box(.3, .3, .1), (i + r) % 2 ? 0xb4bac0 : 0x848c96, Math.sin(a) * 1.08, .24 + r * .36, -7 + Math.cos(a) * 1.08, 0, a); }
  M(root, tube(.9, .9, .04, 28), 0x24406a, 0, .84, -7); M(root, ring(.98, .1, 30), 0xb4bac0, 0, .84, -7, Math.PI / 2);
  for (const s of [-1, 1]) M(root, box(.16, 2.6, .16), C.wood, s * 1.1, 1.3, -7); M(root, box(2.8, .16, .4), C.wood, 0, 2.65, -7);
  const out = bake(root);
  // Lanterns that float on the river, and the rain that may fall.
  const lanterns = [0, 1, 2, 3, 4].map(i => live(M(out, ball(.22, 12), mat(0xffc25a, { glow: .9 }), -3.4 + i * 1.7, .26, -8.4 + (i % 2) * .5)));
  const rain = new THREE.Group(); out.add(rain); const dropsGeo = box(.03, .42, .03), dropsMat = mat(0x9ad8ff, { glow: .5 });
  const falling = Array.from({ length: 110 }, (_, i) => { const d = M(rain, dropsGeo, dropsMat, ((i * 37) % 97) / 97 * 17 - 8.5, 0, ((i * 53) % 89) / 89 * 11 - 8.5); d.castShadow = false; return d; });
  out.userData.run = (t: number): void => {
    lanterns.forEach((l, i) => { l.position.y = .26 + Math.sin(t * 1.3 + i) * .05; });
    rain.visible = raining; if (raining) falling.forEach((d, i) => { d.position.y = 6.5 - ((t * 7 + i * 1.37) % 6.5); });
  };
  return out;
}

addScene({ name: 's103_well', build: well, run: (root, t) => root.userData.run?.(t), prop: name => (MADE as Record<string, (() => THREE.Group) | undefined>)[name.replace(/^s103_/, '')]?.() ?? null });
