// The race with two finish lines, painted (design/stage-99-plan.md): the two routes to one door, the pictures of the sentences, the signs and
// markers, and the three ways of choosing between a day route and a lamp route.
// The meadow's own code (src/world/picnic.ts) puts them out, beside the village well ('portrait') and on the east bank ('quay').
import * as THREE from 'three';
import { fill, scene } from './breakfast';
import { text } from './journey';
import { arrow, dot } from './lastbus';
import { C } from './models';
import { customer, glad, slab } from './prices';
import { line } from './tally';

/** A picture of a sentence, the three arrow signs, the three markers, the three letter endings, the four ways to choose, and the reports. */
export type TwoRoutesProp = `ww${'map' | 'same' | 'hobby' | 'opposite' | 'weather' | 'both' | 'fault' | 'culture' | 'spare' | 'start' | 'fast' | 'slow' | 'blank'
  | 'facing' | 'gate' | 'apart' | 'lesson' | 'method' | 'pay' | 'meet' | 'reveal' | 'park' | 'hold' | 'shoes' | 'think' | 'roads' | 'markstay' | 'marklittle' | 'markfar'
  | 'checks' | 'agree' | 'check' | 'intime' | 'answer' | 'learn' | 'tired' | 'found' | 'atdoor' | 'slotdoor' | 'slotwindow' | 'slotbox' | 'day' | 'lamp' | 'switch' | 'gold' | 'reports'}`;

type Ctx = CanvasRenderingContext2D;
const INK = '#3a2430', RED = '#d8342b', LEAF = '#2f9a4a', PALE = '#f4f2f8', GOLD = '#f2b52a', SKY = '#2f78c4', ROSE = '#d85a8a', WHITE = '#ffffff', PAPER = '#f2dfb6', BROWN = '#8a5a34', GREY = '#8a96b0', STEELY = '#5a6478', SKIN = '#f6cda4';
const DAY = '#bfe6ff', NIGHT = '#27315a', ORANGE = '#f08a2c', INDIGO = '#3a4a8a';
const WOODEN = 0xd0a874;

const who = (c: Ctx, x: number, y: number, r: number, coat: string = SKY, hair = INK): void => { customer(c, x, y, r, coat, hair); glad(c, x, y, r); };
const card = (c: Ctx, x: number, y: number, w: number, h: number, col = WHITE): void => { slab(c, x, y, w, h, Math.min(w, h) * .08, col); };
const tick = (c: Ctx, x: number, y: number, s: number, col = LEAF): void => line(c, col, s * .28, [x - s * .5, y], [x - s * .1, y + s * .4], [x + s * .6, y - s * .4]);
const envelope = (c: Ctx, x: number, y: number, w: number, h: number, col = PAPER): void => { card(c, x, y, w, h, col); line(c, BROWN, h * .07, [x, y], [x + w / 2, y + h * .58], [x + w, y]); };
/** A door in a wall, with a letter slot in it. */
const door = (c: Ctx, x: number, y: number, w: number, h: number, slot = true): void => { slab(c, x - w / 2, y, w, h, w * .1, BROWN); slab(c, x - w * .4, y + h * .05, w * .8, h * .9, w * .06, '#b07a48'); if (slot) slab(c, x - w * .24, y + h * .36, w * .48, h * .07, 2, INK); dot(c, x + w * .25, y + h * .62, w * .06, GOLD); };
const sun = (c: Ctx, x: number, y: number, r: number): void => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(c, GOLD, r * .22, [x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35], [x + Math.cos(a) * r * 1.85, y + Math.sin(a) * r * 1.85]); } dot(c, x, y, r, '#ffc23a'); };
const moon = (c: Ctx, x: number, y: number, r: number, back: string): void => { dot(c, x, y, r, '#f6efb8'); dot(c, x + r * .5, y - r * .25, r * .85, back); };
const lamp = (c: Ctx, x: number, y: number, s: number, lit = true): void => { line(c, BROWN, s * .16, [x, y], [x, y + s * 1.7]); if (lit) dot(c, x, y - s * .2, s * .85, 'rgba(255,214,90,.45)'); slab(c, x - s * .35, y - s * .65, s * .7, s * .9, s * .2, lit ? '#ffd65a' : GREY); slab(c, x - s * .45, y - s * .82, s * .9, s * .2, 2, INK); };
/** A bridge: the wide road by day. */
const bridge = (c: Ctx, x0: number, x1: number, y: number, s: number): void => { c.strokeStyle = GREY; c.lineWidth = s * .5; c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo((x0 + x1) / 2, y - s * 2.4, x1, y); c.stroke(); for (let i = 1; i < 5; i++) { const t = i / 5, px = x0 + (x1 - x0) * t, py = y - s * 4.8 * t * (1 - t); line(c, STEELY, s * .12, [px, py], [px, py - s * .9]); } };
/** Stone steps: the back lane. */
const stairs = (c: Ctx, x0: number, x1: number, y: number, s: number, col = '#b7a890'): void => { const n = 6, step = (x1 - x0) / n; for (let i = 0; i < n; i++) slab(c, x0 + i * step, y - i * s * .28, step, s * .5 + i * s * .28, 1, i % 2 ? col : '#9d8e76'); };
/** A dotted way from one point to another, with an arrow at its end. */
const route = (c: Ctx, col: string, w: number, x0: number, y0: number, x1: number, y1: number): void => arrow(c, col, w, x0, y0, x1, y1);

const picture = (k: string, back: string, draw: (c: Ctx, w: number, h: number) => void) => (): THREE.Group => scene('vtww' + k, WOODEN, C.gold, (c, w, h) => { fill(c, w, h, back); draw(c, w, h); });

/** Two couriers, the orange one of the day and the indigo one of the night. */
const two = (c: Ctx, x0: number, x1: number, y: number, r: number): void => { who(c, x0, y, r, ORANGE); who(c, x1, y, r, INDIGO); };

/** A way to the door: over the bridge in the sun, up the lamp-lit steps, or both. kind decides which of them is drawn. */
const way = (k: 'day' | 'lamp' | 'switch'): (() => THREE.Group) => picture(k, k === 'lamp' ? NIGHT : k === 'day' ? DAY : '#f7c48a', (c, w, h) => {
  if (k === 'day') { sun(c, w * .16, h * .16, h * .07); bridge(c, w * .08, w * .66, h * .76, h * .14); route(c, ORANGE, h * .04, w * .16, h * .92, w * .62, h * .92); }
  else if (k === 'lamp') { moon(c, w * .14, h * .16, h * .09, NIGHT); stairs(c, w * .06, w * .66, h * .84, h * .2, '#8a80a0'); for (const [x, y] of [[.2, .5], [.42, .4], [.6, .28]]) lamp(c, w * x, h * y, h * .11); }
  else { sun(c, w * .14, h * .5, h * .06); bridge(c, w * .04, w * .34, h * .8, h * .1); stairs(c, w * .36, w * .66, h * .84, h * .15); for (const [x, y] of [[.46, .46], [.6, .34]]) lamp(c, w * x, h * y, h * .09); route(c, RED, h * .035, w * .24, h * .2, w * .46, h * .2); text(c, '⇄', w * .34, h * .1, h * .16, RED); }
  door(c, w * .84, h * .3, w * .17, h * .6);
});

/** Three arrow signs: two that face each other from two ends, two that leave one gate, and two that start at two gates. */
const signs = (k: 'facing' | 'gate' | 'apart'): (() => THREE.Group) => picture(k, '#eaf4ee', (c, w, h) => {
  const gate = (x: number): void => { line(c, BROWN, h * .05, [x, h * .24], [x, h * .86]); slab(c, x - w * .06, h * .18, w * .12, h * .09, 2, BROWN); };
  if (k === 'facing') { gate(w * .1); gate(w * .9); route(c, ORANGE, h * .06, w * .16, h * .42, w * .46, h * .42); route(c, INDIGO, h * .06, w * .84, h * .66, w * .54, h * .66); }
  else if (k === 'gate') { gate(w * .14); route(c, ORANGE, h * .06, w * .2, h * .46, w * .8, h * .26); route(c, INDIGO, h * .06, w * .2, h * .56, w * .8, h * .76); }
  else { gate(w * .1); gate(w * .46); route(c, ORANGE, h * .06, w * .16, h * .42, w * .42, h * .42); route(c, INDIGO, h * .06, w * .52, h * .66, w * .88, h * .66); }
});

/** The marker on the path to the door: not moved, moved a little, or carried to the far end. */
const marker = (k: 'markstay' | 'marklittle' | 'markfar', at: number): (() => THREE.Group) => picture(k, '#eaf4ee', (c, w, h) => {
  line(c, '#d8c8a0', h * .1, [w * .06, h * .74], [w * .72, h * .74]); door(c, w * .86, h * .24, w * .16, h * .56);
  // Where the marker began stays as a ghost.
  const flag = (x: number, col: string, pole: string): void => { line(c, pole, h * .03, [x, h * .3], [x, h * .74]); c.fillStyle = col; c.beginPath(); c.moveTo(x, h * .3); c.lineTo(x + w * .1, h * .37); c.lineTo(x, h * .45); c.fill(); };
  flag(w * .34, 'rgba(216,52,43,.28)', 'rgba(58,36,48,.3)'); flag(w * at, RED, INK);
  if (at !== .34) route(c, INK, h * .024, w * .36, h * .2, w * Math.min(at + .02, .7), h * .2); else text(c, '●', w * .34, h * .84, h * .08, INK);
});

/** Where the letter ends: on the mat at the door, at the window, or in the slot. */
const slot = (k: 'slotdoor' | 'slotwindow' | 'slotbox'): (() => THREE.Group) => picture(k, '#fff0d0', (c, w, h) => {
  door(c, w * .62, h * .08, w * .3, h * .82);
  slab(c, w * .84, h * .2, w * .12, h * .24, 3, '#9ad8ff'); line(c, BROWN, h * .02, [w * .9, h * .2], [w * .9, h * .44]);
  if (k === 'slotdoor') { slab(c, w * .46, h * .88, w * .32, h * .07, 3, '#6a5140'); envelope(c, w * .52, h * .78, w * .2, h * .11); route(c, RED, h * .03, w * .1, h * .7, w * .46, h * .86); }
  else if (k === 'slotwindow') { envelope(c, w * .8, h * .26, w * .16, h * .1); route(c, RED, h * .03, w * .12, h * .68, w * .76, h * .34); }
  else { envelope(c, w * .54, h * .34, w * .17, h * .11); route(c, RED, h * .03, w * .1, h * .7, w * .5, h * .46); tick(c, w * .2, h * .24, h * .15); }
});

const MADE: Record<TwoRoutesProp, () => THREE.Group> = {
  wwmap: picture('map', PAPER, (c, w, h) => { card(c, w * .04, h * .06, w * .92, h * .88, '#fff6e4'); sun(c, w * .14, h * .18, h * .05); bridge(c, w * .14, w * .6, h * .4, h * .08); route(c, ORANGE, h * .025, w * .62, h * .4, w * .72, h * .46); stairs(c, w * .12, w * .6, h * .82, h * .13); lamp(c, w * .3, h * .58, h * .06); lamp(c, w * .48, h * .52, h * .06); route(c, INDIGO, h * .025, w * .62, h * .74, w * .72, h * .62); moon(c, w * .14, h * .64, h * .06, '#fff6e4'); door(c, w * .82, h * .34, w * .16, h * .46); }),
  wwspare: picture('spare', PALE, (c, w, h) => { card(c, w * .28, h * .2, w * .44, h * .62, PAPER); text(c, '?', w * .5, h * .5, h * .4, STEELY); }),
  wwblank: picture('blank', PALE, (c, w, h) => { card(c, w * .2, h * .12, w * .6, h * .76); for (let i = 0; i < 5; i++) line(c, GREY, h * .016, [w * .28, h * (.3 + i * .12)], [w * (.72 - (i % 2) * .12), h * (.3 + i * .12)]); }),
  // 99A: comparing.
  wwsame: picture('same', '#fde4ee', (c, w, h) => { for (const [x, col] of [[.24, ORANGE], [.74, INDIGO]] as const) { c.save(); c.translate(w * x, h * .45); c.rotate(-.55); who(c, 0, -h * .12, h * .13, col); c.restore(); slab(c, w * x - w * .09, h * .82, w * .18, h * .05, h * .02, '#f6d02a'); text(c, '!', w * x + w * .1, h * .18, h * .22, RED); } line(c, INK, h * .02, [w * .5, h * .1], [w * .5, h * .9]); }),
  wwhobby: picture('hobby', DAY, (c, w, h) => { who(c, w * .24, h * .56, h * .13, ORANGE); who(c, w * .76, h * .56, h * .13, INDIGO); for (const [x, col] of [[.3, RED], [.7, LEAF]] as const) { c.fillStyle = col; c.beginPath(); c.moveTo(w * x, h * .08); c.lineTo(w * x + w * .09, h * .24); c.lineTo(w * x, h * .4); c.lineTo(w * x - w * .09, h * .24); c.fill(); line(c, INK, h * .01, [w * x, h * .4], [w * (x < .5 ? .26 : .74), h * .7]); } }),
  wwopposite: picture('opposite', '#eaf4ee', (c, w, h) => { who(c, w * .36, h * .46, h * .14, ORANGE); who(c, w * .64, h * .46, h * .14, INDIGO); route(c, ORANGE, h * .05, w * .3, h * .3, w * .06, h * .3); route(c, INDIGO, h * .05, w * .7, h * .3, w * .94, h * .3); text(c, '✗', w * .5, h * .18, h * .24, RED); }),
  wwweather: picture('weather', PALE, (c, w, h) => { for (const [x, col, label] of [[.05, '#dce8f8', '去年'], [.53, '#ffe9bc', '今年']] as const) { card(c, w * x, h * .1, w * .42, h * .8, col); text(c, label, w * (x + .21), h * .8, h * .13, INK); } for (let i = 0; i < 9; i++) dot(c, w * (.1 + (i % 3) * .11 + (i > 5 ? .04 : 0)), h * (.2 + Math.floor(i / 3) * .13), h * .025, WHITE); who(c, w * .26, h * .47, h * .09, SKY); sun(c, w * .74, h * .3, h * .11); who(c, w * .74, h * .5, h * .09, LEAF); }),
  wwboth: picture('both', '#e4f1fb', (c, w, h) => { who(c, w * .5, h * .36, h * .17, SKY); card(c, w * .05, h * .18, w * .24, h * .4, '#dff3d6'); tick(c, w * .17, h * .38, h * .18); card(c, w * .71, h * .18, w * .24, h * .4, '#fbdede'); text(c, '✗', w * .83, h * .38, h * .26, RED); line(c, INK, h * .03, [w * .29, h * .5], [w * .4, h * .62]); line(c, INK, h * .03, [w * .71, h * .5], [w * .6, h * .62]); }),
  wwfault: picture('fault', '#fff6e4', (c, w, h) => { who(c, w * .24, h * .34, h * .15, LEAF); card(c, w * .48, h * .14, w * .44, h * .68); text(c, '✗', w * .62, h * .34, h * .22, RED); slab(c, w * .66, h * .28, w * .16, h * .13, h * .03, ROSE); line(c, GREY, h * .02, [w * .54, h * .56], [w * .84, h * .56]); tick(c, w * .68, h * .68, h * .15); }),
  wwculture: picture('culture', '#fde4ee', (c, w, h) => { for (let i = 0; i < 3; i++) { const y = h * (.68 - i * .2), half = w * (.17 - i * .035); slab(c, w * .5 - half * .6, y - h * .12, half * 1.2, h * .14, 2, '#f6dcb4'); c.fillStyle = RED; c.beginPath(); c.moveTo(w * .5 - half * 1.15, y - h * .1); c.quadraticCurveTo(w * .5, y - h * .22, w * .5 + half * 1.15, y - h * .1); c.lineTo(w * .5 + half * .7, y - h * .13); c.lineTo(w * .5 - half * .7, y - h * .13); c.fill(); } slab(c, w * .2, h * .84, w * .6, h * .07, 3, BROWN); for (const x of [.12, .26, .74, .88]) { line(c, INK, h * .01, [w * x, h * .06], [w * x, h * .24]); dot(c, w * x, h * .31, h * .075, RED); line(c, GOLD, h * .02, [w * x - h * .05, h * .31], [w * x + h * .05, h * .31]); } }),
  wwstart: picture('start', DAY, (c, w, h) => { line(c, BROWN, h * .05, [w * .14, h * .14], [w * .14, h * .86]); slab(c, w * .09, h * .1, w * .1, h * .09, 2, BROWN); two(c, w * .34, w * .58, h * .46, h * .13); route(c, INK, h * .03, w * .68, h * .62, w * .9, h * .62); }),
  wwfast: picture('fast', DAY, (c, w, h) => { bridge(c, w * .1, w * .9, h * .82, h * .16); who(c, w * .62, h * .28, h * .12, ORANGE); for (let i = 0; i < 3; i++) line(c, INK, h * .025, [w * (.2 - i * .02), h * (.22 + i * .12)], [w * (.44 - i * .02), h * (.22 + i * .12)]); }),
  wwslow: picture('slow', '#eaf4ee', (c, w, h) => { stairs(c, w * .06, w * .94, h * .88, h * .2); dot(c, w * .46, h * .34, h * .16, LEAF); dot(c, w * .64, h * .37, h * .075, '#8ac870'); dot(c, w * .66, h * .35, h * .015, INK); for (const x of [.36, .54]) slab(c, w * x, h * .46, w * .05, h * .07, 3, '#8ac870'); text(c, '…', w * .84, h * .2, h * .24, STEELY); }),
  wwfacing: signs('facing'), wwgate: signs('gate'), wwapart: signs('apart'),
  // 99B: how the old way went.
  wwlesson: picture('lesson', PAPER, (c, w, h) => { card(c, w * .12, h * .06, w * .76, h * .88, '#fff6e4'); who(c, w * .28, h * .34, h * .1, INDIGO, GREY); stairs(c, w * .24, w * .68, h * .82, h * .13); lamp(c, w * .5, h * .46, h * .07); lamp(c, w * .68, h * .34, h * .07); door(c, w * .78, h * .5, w * .12, h * .3); }),
  wwmethod: picture('method', '#eaf4ee', (c, w, h) => { who(c, w * .2, h * .3, h * .13, ORANGE); who(c, w * .8, h * .3, h * .13, INDIGO); card(c, w * .34, h * .4, w * .32, h * .3, PAPER); line(c, BROWN, h * .025, [w * .34, h * .4], [w * .5, h * .56], [w * .66, h * .4]); tick(c, w * .5, h * .18, h * .2); slab(c, w * .1, h * .78, w * .8, h * .06, 3, BROWN); }),
  wwpay: picture('pay', '#fff0d0', (c, w, h) => { slab(c, w * .1, h * .1, w * .8, h * .12, 3, RED); card(c, w * .07, h * .38, w * .24, h * .34, PALE); for (const [dx, dy] of [[0, 0], [.06, .06], [-.05, .1]]) dot(c, w * (.19 + dx), h * (.5 + dy), h * .065, GOLD); card(c, w * .38, h * .42, w * .24, h * .28, SKY); slab(c, w * .38, h * .48, w * .24, h * .06, 0, INK); card(c, w * .7, h * .32, w * .18, h * .46, INK); card(c, w * .72, h * .36, w * .14, h * .34, DAY); tick(c, w * .79, h * .53, h * .1); }),
  wwmeet: picture('meet', '#fde4ee', (c, w, h) => { who(c, w * .26, h * .3, h * .15, LEAF); who(c, w * .74, h * .3, h * .15, ROSE); slab(c, w * .08, h * .72, w * .84, h * .07, 3, BROWN); for (const x of [.3, .7]) { c.fillStyle = SKY; c.beginPath(); c.arc(w * x, h * .66, h * .09, 0, Math.PI); c.fill(); } text(c, '!', w * .44, h * .2, h * .26, RED); text(c, '!', w * .56, h * .2, h * .26, RED); }),
  wwreveal: picture('reveal', '#e4f1fb', (c, w, h) => { who(c, w * .64, h * .42, h * .17, SKY); slab(c, w * .5, h * .12, w * .28, h * .06, h * .02, BROWN); slab(c, w * .56, h * .06, w * .16, h * .08, h * .02, BROWN); route(c, INK, h * .02, w * .5, h * .12, w * .38, h * .04); who(c, w * .2, h * .46, h * .13, GOLD); text(c, '?!', w * .26, h * .2, h * .24, RED); }),
  wwpark: picture('park', DAY, (c, w, h) => { sun(c, w * .82, h * .18, h * .09); for (const [x, r] of [[.14, .17], [.34, .12]] as const) { slab(c, w * x - h * .02, h * .5, h * .04, h * .3, 2, BROWN); dot(c, w * x, h * .46, h * r, '#4a9a50'); } slab(c, 0, h * .8, w, h * .2, 0, '#8ac870'); line(c, '#e8d4a8', h * .09, [w * .3, h * .96], [w * .9, h * .82]); two(c, w * .62, w * .78, h * .5, h * .1); }),
  wwhold: picture('hold', '#fff6e4', (c, w, h) => { who(c, w * .34, h * .36, h * .16, LEAF); line(c, SKIN, h * .09, [w * .44, h * .66], [w * .56, h * .36]); dot(c, w * .57, h * .3, h * .085, SKIN); slab(c, w * .72, h * .2, w * .18, h * .05, 2, BROWN); slab(c, w * .72, h * .72, w * .18, h * .05, 2, BROWN); c.fillStyle = GOLD; c.beginPath(); c.moveTo(w * .74, h * .25); c.lineTo(w * .88, h * .25); c.lineTo(w * .81, h * .48); c.lineTo(w * .88, h * .72); c.lineTo(w * .74, h * .72); c.lineTo(w * .81, h * .48); c.fill(); }),
  wwshoes: picture('shoes', '#eaf4ee', (c, w, h) => { for (const x of [.14, .52]) { slab(c, w * x, h * .56, w * .34, h * .2, h * .09, RED); slab(c, w * x + w * .02, h * .4, w * .16, h * .24, h * .07, SKIN); line(c, INK, h * .016, [w * x + w * .04, h * .58], [w * x + w * .16, h * .58]); } text(c, '>.<', w * .5, h * .2, h * .2, INK); slab(c, w * .08, h * .8, w * .84, h * .05, 2, BROWN); }),
  wwthink: picture('think', '#fde4ee', (c, w, h) => { who(c, w * .32, h * .36, h * .16, ROSE); slab(c, w * .58, h * .34, w * .1, h * .34, w * .04, SKIN); slab(c, w * .62, h * .2, w * .06, h * .2, w * .03, SKIN); for (let i = 0; i < 4; i++) slab(c, w * .66, h * (.38 + i * .075), w * .14, h * .06, h * .03, SKIN); tick(c, w * .86, h * .24, h * .16); }),
  wwroads: picture('roads', DAY, (c, w, h) => { slab(c, 0, h * .24, w, h * .26, 0, '#c8c8d4'); for (let i = 0; i < 6; i++) slab(c, w * (.04 + i * .17), h * .36, w * .08, h * .025, 0, WHITE); route(c, ORANGE, h * .04, w * .08, h * .3, w * .92, h * .3); c.strokeStyle = '#d8c8a0'; c.lineWidth = h * .08; c.beginPath(); c.moveTo(w * .06, h * .86); c.bezierCurveTo(w * .26, h * .56, w * .42, h * 1.02, w * .6, h * .76); c.bezierCurveTo(w * .72, h * .6, w * .82, h * .9, w * .94, h * .68); c.stroke(); who(c, w * .5, h * .64, h * .06, INDIGO); }),
  wwmarkstay: marker('markstay', .34), wwmarklittle: marker('marklittle', .5), wwmarkfar: marker('markfar', .08),
  // 99C: the check.
  wwchecks: picture('checks', PAPER, (c, w, h) => { card(c, w * .08, h * .08, w * .6, h * .84, '#fff6e4'); stairs(c, w * .14, w * .56, h * .78, h * .12); bridge(c, w * .14, w * .56, h * .36, h * .07); c.strokeStyle = INK; c.lineWidth = h * .04; c.beginPath(); c.arc(w * .72, h * .44, h * .18, 0, 7); c.stroke(); line(c, INK, h * .07, [w * .78, h * .62], [w * .92, h * .86]); }),
  wwagree: picture('agree', '#fff0d0', (c, w, h) => { who(c, w * .2, h * .28, h * .14, ORANGE); who(c, w * .8, h * .28, h * .14, INDIGO); line(c, SKIN, h * .09, [w * .27, h * .62], [w * .46, h * .66]); line(c, SKIN, h * .09, [w * .73, h * .62], [w * .54, h * .66]); dot(c, w * .5, h * .66, h * .09, SKIN); for (const x of [.36, .5, .64]) tick(c, w * x, h * .18, h * .12); }),
  wwcheck: picture('check', '#e4f1fb', (c, w, h) => { card(c, w * .1, h * .06, w * .54, h * .88); for (let i = 0; i < 4; i++) { line(c, GREY, h * .018, [w * .16, h * (.22 + i * .18)], [w * .46, h * (.22 + i * .18)]); tick(c, w * .55, h * (.2 + i * .18), h * .08); } c.strokeStyle = INK; c.lineWidth = h * .04; c.beginPath(); c.arc(w * .74, h * .46, h * .17, 0, 7); c.stroke(); line(c, INK, h * .07, [w * .8, h * .63], [w * .93, h * .84]); }),
  wwintime: picture('intime', '#fde4ee', (c, w, h) => { slab(c, w * .06, h * .1, w * .24, h * .72, 4, BROWN); slab(c, w * .09, h * .14, w * .18, h * .64, 2, '#b07a48'); who(c, w * .2, h * .34, h * .12, LEAF); slab(c, w * .4, h * .66, w * .54, h * .07, 3, BROWN); for (const x of [.52, .68, .83]) { c.fillStyle = SKY; c.beginPath(); c.arc(w * x, h * .58, h * .08, 0, Math.PI); c.fill(); line(c, GREY, h * .016, [w * x - h * .03, h * .5], [w * x, h * .4], [w * x - h * .03, h * .3]); } text(c, '♪', w * .4, h * .2, h * .18, GOLD); }),
  wwanswer: picture('answer', '#eaf4ee', (c, w, h) => { card(c, w * .14, h * .06, w * .72, h * .88); text(c, '1 + 2 = ?', w * .5, h * .24, h * .15, INK); for (const [y, t] of [[.46, '2'], [.66, '3'], [.84, '4']] as const) text(c, t, w * .36, h * y, h * .13, INK); c.strokeStyle = RED; c.lineWidth = h * .025; c.beginPath(); c.arc(w * .36, h * .66, h * .09, 0, 7); c.stroke(); tick(c, w * .62, h * .66, h * .16); }),
  wwlearn: picture('learn', '#fff6e4', (c, w, h) => { for (const s of [-1, 1]) card(c, w * (s < 0 ? .12 : .5), h * .56, w * .38, h * .32); line(c, BROWN, h * .03, [w * .5, h * .56], [w * .5, h * .9]); for (let i = 0; i < 3; i++) { line(c, GREY, h * .016, [w * .17, h * (.64 + i * .07)], [w * .45, h * (.64 + i * .07)]); line(c, GREY, h * .016, [w * .55, h * (.64 + i * .07)], [w * .83, h * (.64 + i * .07)]); } dot(c, w * .5, h * .25, h * .13, '#ffd65a'); slab(c, w * .46, h * .36, w * .08, h * .08, 2, GREY); for (const [x, y] of [[.3, .14], [.7, .14], [.28, .36], [.72, .36]] as const) text(c, '✦', w * x, h * y, h * .12, GOLD); }),
  wwtired: picture('tired', NIGHT, (c, w, h) => { moon(c, w * .84, h * .2, h * .1, NIGHT); c.save(); c.translate(w * .4, h * .46); c.rotate(.5); who(c, 0, 0, h * .15, GREY); c.restore(); slab(c, w * .08, h * .7, w * .84, h * .08, 3, BROWN); card(c, w * .64, h * .5, w * .24, h * .2, PAPER); card(c, w * .66, h * .44, w * .24, h * .08); text(c, 'z z', w * .2, h * .2, h * .18, WHITE); }),
  wwfound: picture('found', DAY, (c, w, h) => { door(c, w * .82, h * .28, w * .18, h * .6); line(c, '#e8d4a8', h * .1, [w * .08, h * .86], [w * .4, h * .7], [w * .72, h * .84]); two(c, w * .2, w * .44, h * .36, h * .12); tick(c, w * .6, h * .34, h * .2); }),
  wwatdoor: picture('atdoor', '#fff0d0', (c, w, h) => { door(c, w * .7, h * .1, w * .28, h * .8); route(c, ORANGE, h * .05, w * .08, h * .82, w * .53, h * .82); who(c, w * .38, h * .34, h * .13, INDIGO); }),
  wwslotdoor: slot('slotdoor'), wwslotwindow: slot('slotwindow'), wwslotbox: slot('slotbox'),
  wwday: way('day'), wwlamp: way('lamp'), wwswitch: way('switch'),
  wwgold: picture('gold', '#fde4ee', (c, w, h) => { who(c, w * .28, h * .34, h * .17, '#8a6ab0', '#e0a090'); dot(c, w * .28, h * .42, h * .055, '#f39a94'); for (const x of [.56, .8]) { line(c, RED, h * .05, [w * x - w * .06, h * .1], [w * x, h * .46], [w * x + w * .06, h * .1]); dot(c, w * x, h * .58, h * .15, GOLD); text(c, '★', w * x, h * .59, h * .17, WHITE); } }),
  wwreports: picture('reports', '#eaf4ee', (c, w, h) => { slab(c, w * .06, h * .72, w * .88, h * .08, 3, BROWN); for (const [x, col, k] of [[.18, ORANGE, 0], [.54, INDIGO, 1]] as const) { card(c, w * x, h * .18, w * .28, h * .54, col); card(c, w * (x + .03), h * .24, w * .22, h * .44); if (k) { moon(c, w * (x + .14), h * .36, h * .07, WHITE); } else sun(c, w * (x + .14), h * .36, h * .05); for (let i = 0; i < 2; i++) line(c, GREY, h * .018, [w * (x + .06), h * (.52 + i * .08)], [w * (x + .22), h * (.52 + i * .08)]); } }),
};
/** The prop of this stage with the name, or nothing. */
export const twoRoutesProp = (what: string): THREE.Group | null => MADE[what as TwoRoutesProp]?.() ?? null;
