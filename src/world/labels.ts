// What stands by the river of Stage 87 (design/stage-87-plan.md): a narrow water channel that runs into a river full of floating name tags,
// a picture for each sentence, the bins of the model, three reaches of the river, the counts of one label and the two charts.
// The meadow's own code (src/world/picnic.ts) puts it all out, and the riverside is the place 'channel' there.
import * as THREE from 'three';
import { fill, scene } from './breakfast';
import { live, pack, text } from './journey';
import { arrow, dot } from './lastbus';
import { C, G, M, bake, ball, box, canvasTex, cone, geo, mat, tube, wire } from './models';
import { cross, customer, glad, slab } from './prices';
import { line } from './tally';

/** The bins of the model. */
type Bin = 'plastic' | 'paper' | 'again' | 'food';
/** nljiang to nlincome: a picture for each sentence. qb…, lb…: a bin of the model, grey; and the same, lit. reach…: a stretch of the river with its depth.
 *  count…: how often one label was written down. up…, back…: two charts with their own axes, first way round and reversed. map, boat, model, tags, warn, radio: the things themselves. */
export type LabelsProp = `nl${'jiang' | 'liu' | 'shen' | 'ocean' | 'earth' | 'global' | 'air' | 'smog' | 'eco' | 'plastic' | 'throw' | 'pail' | 'save' | 'waste' | 'check' | 'price' | 'science' | 'away' | 'tourist' | 'income'
  | `${'qb' | 'lb'}${Bin}` | `reach${'shallow' | 'deep' | 'swirl'}` | `count${'once' | 'twice' | 'none'}` | `${'up' | 'back'}${'fit' | 'both' | 'turned'}` | 'map' | 'boat' | 'model' | 'tags' | 'warn' | 'radio'}`;

const WOODEN = 0xd0a874, GRASS = 0x9fc88a, RED = 0xe0523a, BLUE = 0x2f78c4, GREEN = 0x2f7a52, STEEL = 0xb8c2cc, TILE = 0xdfe4ea, FLAT = 0xa8a4b0;
type Ctx = CanvasRenderingContext2D;
const INK = '#3a2430', DOT = '#d8342b', LEAF = '#2f9a4a', DIM = '#4c4860', GOLD = '#f2b52a', SKY = '#2f78c4', NIGHT = '#26305c', BROWN = '#8a5a34', ROSE = '#d85a8a', WHITE = '#ffffff', WATER = '#5ab4e8', GREY = '#8a96a8', PALE = '#cfeefb', SKIN = '#f3c89c';

// ---- Small painted things -----------------------------------------------------------------------------------------------------------------
const who = (c: Ctx, x: number, y: number, r: number, coat = SKY, hair = INK): void => { customer(c, x, y, r, coat, hair); glad(c, x, y, r); };
const area = (c: Ctx, x: number, y: number, w: number, h: number, col: string): void => { c.fillStyle = col; c.fillRect(x, y, w, h); };
/** Water from y down, with its ripples. */
const water = (c: Ctx, x: number, y: number, w: number, h: number, col = WATER): void => { area(c, x, y, w, h, col); c.strokeStyle = WHITE; c.lineWidth = h * .025; for (let i = 0; i < 6; i++) { const X = x + w * (.08 + (i % 3) * .3), Y = y + h * (.2 + (i / 3 | 0) * .4); c.beginPath(); c.arc(X, Y, w * .04, .3, Math.PI - .3); c.arc(X + w * .075, Y, w * .04, .3, Math.PI - .3); c.stroke(); } };
const drop = (c: Ctx, x: number, y: number, r: number, col = WATER): void => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - r * 1.7); c.quadraticCurveTo(x + r * 1.2, y - r * .2, x + r, y + r * .1); c.arc(x, y + r * .1, r, 0, Math.PI); c.quadraticCurveTo(x - r * 1.2, y - r * .2, x, y - r * 1.7); c.fill(); };
const fish = (c: Ctx, x: number, y: number, r: number, col = GOLD): void => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r, r * .55, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - r * .8, y); c.lineTo(x - r * 1.6, y - r * .6); c.lineTo(x - r * 1.6, y + r * .6); c.fill(); dot(c, x + r * .45, y - r * .1, r * .12, INK); };
const tree = (c: Ctx, x: number, y: number, r: number, col = LEAF): void => { slab(c, x - r * .18, y, r * .36, r * 1.6, 0, BROWN); dot(c, x, y - r * .3, r, col); };
const sun = (c: Ctx, x: number, y: number, r: number): void => { dot(c, x, y, r, GOLD); for (let i = 0; i < 8; i++) { const a = i * .785; line(c, GOLD, r * .2, [x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3], [x + Math.cos(a) * r * 1.7, y + Math.sin(a) * r * 1.7]); } };
const cloud = (c: Ctx, x: number, y: number, r: number, col = GREY): void => { for (const [dx, dy, k] of [[-.9, .2, .7], [0, -.1, 1], [.9, .2, .75]] as const) dot(c, x + dx * r, y + dy * r, r * k, col); };
const globe = (c: Ctx, x: number, y: number, r: number): void => { dot(c, x, y, r, SKY); c.fillStyle = '#6ac07a'; for (const [dx, dy, a, b] of [[-.35, -.35, .42, .3], [.3, .05, .35, .45], [-.3, .45, .28, .2]] as const) { c.beginPath(); c.ellipse(x + dx * r, y + dy * r, a * r, b * r, .4, 0, 7); c.fill(); } c.strokeStyle = WHITE; c.lineWidth = r * .04; c.beginPath(); c.ellipse(x, y, r * .45, r, 0, 0, 7); c.stroke(); };
const bin = (c: Ctx, x: number, y: number, w: number, h: number, col: string): void => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w * .88, y + h); c.lineTo(x + w * .12, y + h); c.fill(); slab(c, x - w * .06, y - h * .09, w * 1.12, h * .12, h * .04, INK); for (const k of [.3, .5, .7]) line(c, WHITE, w * .035, [x + w * k, y + h * .22], [x + w * k, y + h * .84]); };
const bottle = (c: Ctx, x: number, y: number, r: number, col = '#bfe3f4'): void => { slab(c, x - r * .5, y - r * .6, r, r * 1.7, r * .3, col); slab(c, x - r * .22, y - r, r * .44, r * .45, 2, col); slab(c, x - r * .26, y - r * 1.18, r * .52, r * .22, 2, SKY); slab(c, x - r * .5, y, r, r * .45, 0, WHITE); };
const paper = (c: Ctx, x: number, y: number, w: number, h: number): void => { slab(c, x, y, w, h, 2, WHITE); for (let i = 1; i < 5; i++) line(c, GREY, h * .05, [x + w * .14, y + h * i * .19], [x + w * .86, y + h * i * .19]); };
/** A thin bag of plastic with two handles, and a sturdy one of cloth. */
const bag = (c: Ctx, x: number, y: number, r: number, cloth = false): void => { c.strokeStyle = cloth ? BROWN : '#9fb4c8'; c.lineWidth = r * .16; for (const s of [-.45, .45]) { c.beginPath(); c.arc(x + s * r, y - r * .55, r * .34, Math.PI, 0); c.stroke(); } slab(c, x - r, y - r * .6, r * 2, r * 1.6, r * (cloth ? .12 : .5), cloth ? '#d9b878' : '#dbe8f4'); if (cloth) dot(c, x, y + r * .2, r * .4, LEAF); };
const drum = (c: Ctx, x: number, y: number, w: number, h: number): void => { slab(c, x, y, w, h, w * .12, '#b98a52'); for (const k of [.22, .76]) slab(c, x - w * .03, y + h * k, w * 1.06, h * .09, 2, BROWN); c.fillStyle = INK; c.beginPath(); c.ellipse(x + w / 2, y, w / 2, h * .08, 0, 0, 7); c.fill(); };
const tap = (c: Ctx, x: number, y: number, r: number): void => { slab(c, x - r * 1.4, y - r * .25, r * 1.5, r * .45, r * .1, GREY); slab(c, x - r * .1, y - r * .25, r * .45, r * .9, r * .15, GREY); slab(c, x - r * .8, y - r * .8, r * .6, r * .2, r * .08, DOT); slab(c, x - r * .58, y - r * .7, r * .16, r * .5, 1, GREY); };
const clock = (c: Ctx, x: number, y: number, r: number): void => { dot(c, x, y, r, INK); dot(c, x, y, r * .84, WHITE); line(c, INK, r * .12, [x, y - r * .6], [x, y], [x + r * .45, y + r * .2]); };
const tick = (c: Ctx, x: number, y: number, r: number): void => line(c, LEAF, r * .36, [x - r * .7, y], [x - r * .15, y + r * .55], [x + r * .8, y - r * .6]);
/** A tag on a string, as they float in the river. */
const tag = (c: Ctx, x: number, y: number, r: number, col = '#fff6dc'): void => { c.fillStyle = col; c.beginPath(); c.moveTo(x - r * 1.3, y); c.lineTo(x - r * .6, y - r * .75); c.lineTo(x + r * 1.3, y - r * .75); c.lineTo(x + r * 1.3, y + r * .75); c.lineTo(x - r * .6, y + r * .75); c.fill(); dot(c, x - r * .7, y, r * .16, BROWN); for (const k of [-.25, .2]) line(c, GREY, r * .12, [x - r * .2, y + r * k], [x + r * .95, y + r * k]); };
const coin = (c: Ctx, x: number, y: number, r: number): void => { c.fillStyle = GOLD; c.beginPath(); c.ellipse(x, y, r, r * .42, 0, 0, 7); c.fill(); c.strokeStyle = BROWN; c.lineWidth = r * .1; c.stroke(); };
const person = (c: Ctx, x: number, y: number, r: number, col: string): void => who(c, x, y, r, col, BROWN);
const house = (c: Ctx, x: number, y: number, r: number, wall = '#f6e2c0'): void => { slab(c, x - r * .8, y, r * 1.6, r * 1.2, 0, wall); c.fillStyle = DOT; c.beginPath(); c.moveTo(x - r * 1.1, y + r * .1); c.lineTo(x, y - r * .8); c.lineTo(x + r * 1.1, y + r * .1); c.fill(); slab(c, x - r * .28, y + r * .35, r * .56, r * .5, 1, '#ffe36a'); };
const lantern = (c: Ctx, x: number, y: number, r: number): void => { line(c, BROWN, r * .14, [x, y - r * 1.5], [x, y - r]); c.fillStyle = DOT; c.beginPath(); c.ellipse(x, y, r, r * .85, 0, 0, 7); c.fill(); for (const s of [-1, 1]) slab(c, x - r * .5, y + s * r * .85 - r * .12, r, r * .24, 2, GOLD); line(c, GOLD, r * .12, [x, y + r], [x, y + r * 1.5]); };

// ---- The pictures ---------------------------------------------------------------------------------------------------------------------------
const picture = (k: string, base: number, frame: number, back: string, draw: (c: Ctx, w: number, h: number) => void) => (): THREE.Group => scene('vtnl' + k, base, frame, (c, w, h) => { fill(c, w, h, back); draw(c, w, h); });
/** A board that is grey until the right thing is thrown into it. What goes in is painted large and in its own colours, for that is how the bins are told apart. */
const binBoard = (k: Bin, on: boolean): THREE.Group => scene(`vtnlb${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => {
  fill(c, w, h, on ? '#fff0d0' : '#eceaf2');
  bin(c, w * .34, h * .66, w * .32, h * .3, { plastic: SKY, paper: GOLD, again: LEAF, food: BROWN }[k]);
  if (k === 'plastic') { bottle(c, w * .36, h * .34, h * .2); bottle(c, w * .66, h * .38, h * .17); }
  if (k === 'paper') { paper(c, w * .2, h * .08, w * .42, h * .48); paper(c, w * .42, h * .16, w * .4, h * .46); }
  if (k === 'again') bag(c, w * .5, h * .36, h * .23, true);
  if (k === 'food') { dot(c, w * .34, h * .36, h * .18, DOT); line(c, LEAF, h * .05, [w * .34, h * .18], [w * .42, h * .08]); fish(c, w * .68, h * .38, h * .14, GREY); }
  if (on) tick(c, w * .86, h * .18, h * .13);
});
/** A stretch of the river seen from the side, with how deep it is. */
const reach = (k: 'shallow' | 'deep' | 'swirl'): THREE.Group => scene('vtnlreach' + k, WOODEN, BLUE, (c, w, h) => {
  fill(c, w, h, PALE); const top = h * .34, bed = k === 'shallow' ? h * .56 : k === 'deep' ? h * .96 : h * .72;
  water(c, 0, top, w, bed - top, k === 'deep' ? '#2f6aa8' : WATER); area(c, 0, bed, w, h - bed, '#c99455');
  if (k === 'shallow') { person(c, w * .5, h * .2, h * .11, ROSE); for (const s of [-1, 1]) line(c, SKIN, h * .045, [w * .5 + s * h * .05, h * .42], [w * .5 + s * h * .06, h * .55]); }
  if (k === 'deep') { fish(c, w * .62, h * .72, h * .09); slab(c, w * .08, h * .05, w * .2, h * .24, 4, WHITE); dot(c, w * .18, h * .17, h * .095, DOT); dot(c, w * .18, h * .17, h * .07, WHITE); dot(c, w * .18, h * .14, h * .025, INK); water(c, w * .13, h * .18, w * .1, h * .04); line(c, DOT, h * .025, [w * .18 - h * .07, h * .1], [w * .18 + h * .07, h * .24]); }
  if (k === 'swirl') { c.strokeStyle = WHITE; c.lineWidth = h * .025; c.beginPath(); for (let a = 0; a < 16; a += .3) { const r = a * h * .011; const X = w * .5 + Math.cos(a) * r, Y = h * .5 + Math.sin(a) * r * .45; if (a) c.lineTo(X, Y); else c.moveTo(X, Y); } c.stroke(); arrow(c, INK, h * .025, w * .72, h * .26, w * .56, h * .36); }
  text(c, k === 'shallow' ? '0.3米' : k === 'deep' ? '3米' : '1米', w * .84, h * .16, h * .16, INK);
});
/** One bag with its label, and how often the label stands on the list. */
const count = (k: 'once' | 'twice' | 'none'): THREE.Group => scene('vtnlcount' + k, WOODEN, C.gold, (c, w, h) => {
  fill(c, w, h, '#fff6e4'); bag(c, w * .26, h * .5, h * .2, true); tag(c, w * .38, h * .66, h * .08);
  slab(c, w * .54, h * .12, w * .38, h * .76, 3, WHITE); const n = k === 'once' ? 1 : k === 'twice' ? 2 : 0;
  for (let i = 0; i < n; i++) { tag(c, w * .7, h * (.3 + i * .24), h * .09); tick(c, w * .85, h * (.3 + i * .24), h * .05); }
  text(c, String(n), w * .73, h * .76, h * .2, INK);
});
/** Two charts side by side, each with its own name and axes: the river in metres of height, and the labels in a count. */
const charts = (k: string, waterUp: boolean, tagsUp: boolean): THREE.Group => scene('vtnlchart' + k, WOODEN, BLUE, (c, w, h) => {
  fill(c, w, h, WHITE);
  for (const [i, up, name, col] of [[0, waterUp, '水', SKY], [1, tagsUp, '标签', ROSE]] as const) {
    const x = w * (.06 + i * .48); text(c, name, x + w * .2, h * .13, h * .16, col);
    line(c, INK, h * .025, [x, h * .24], [x, h * .88], [x + w * .4, h * .88]);
    for (let n = 0; n < 4; n++) { const tall = h * (.14 + (up ? n : 3 - n) * .14); slab(c, x + w * (.04 + n * .09), h * .87 - tall, w * .06, tall, 1, col); }
    arrow(c, INK, h * .025, x + w * .1, h * (up ? .38 : .28), x + w * .34, h * (up ? .28 : .38));
  }
  line(c, GREY, h * .015, [w * .5, h * .06], [w * .5, h * .94]);
});

const MADE: Record<string, () => THREE.Group> = {
  nljiang: picture('jiang', WOODEN, C.gold, '#ffe2b4', (c, w, h) => { sun(c, w * .82, h * .2, h * .09); water(c, 0, h * .46, w, h * .36, '#4a9ad8'); area(c, 0, h * .82, w, h * .18, '#9fd08a'); tree(c, w * .1, h * .5, h * .15); person(c, w * .42, h * .6, h * .1, DOT); person(c, w * .6, h * .6, h * .1, SKY); }),
  nlliu: picture('liu', TILE, RED, '#fff0d0', (c, w, h) => { who(c, w * .42, h * .36, h * .2, DOT); for (const [x, y] of [[.25, .3], [.59, .28], [.62, .5], [.23, .55], [.66, .72]] as const) drop(c, w * x, h * y, h * .035); for (const y of [.5, .64, .78]) line(c, GREY, h * .025, [w * .72, h * y], [w * .92, h * y]); }),
  nlshen: picture('shen', TILE, BLUE, PALE, (c, w, h) => { water(c, 0, h * .3, w, h * .7, '#2f6aa8'); area(c, 0, h * .3, w * .16, h * .7, '#c99455'); fish(c, w * .5, h * .68, h * .09); fish(c, w * .72, h * .88, h * .06, ROSE); arrow(c, WHITE, h * .03, w * .88, h * .36, w * .88, h * .92); slab(c, w * .34, h * .04, w * .24, h * .24, 4, WHITE); water(c, w * .39, h * .16, w * .14, h * .07); dot(c, w * .46, h * .13, h * .035, INK); cross(c, w * .46, h * .16, h * .09); }),
  nlocean: picture('ocean', WOODEN, GREEN, PALE, (c, w, h) => { water(c, 0, h * .28, w, h * .72, '#2f78c4'); fish(c, w * .3, h * .6, h * .12); fish(c, w * .68, h * .78, h * .09, ROSE); for (const s of [-1, 1]) { slab(c, w * .5 + s * w * .34 - w * .09, h * .34, w * .18, h * .08, h * .04, SKIN); } text(c, '♥', w * .5, h * .14, h * .22, DOT); }),
  nlearth: picture('earth', TILE, GREEN, '#dff2ea', (c, w, h) => { globe(c, w * .5, h * .48, h * .3); for (const s of [-1, 1]) { line(c, SKIN, h * .09, [w * .5 + s * w * .38, h * .95], [w * .5 + s * h * .26, h * .78]); person(c, w * (.5 + s * .38), h * .34, h * .1, s < 0 ? DOT : SKY); } }),
  nlglobal: picture('global', TILE, C.gold, '#eceaf6', (c, w, h) => { globe(c, w * .62, h * .5, h * .34); slab(c, w * .06, h * .5, w * .2, h * .28, 3, '#c99455'); line(c, BROWN, h * .025, [w * .16, h * .5], [w * .16, h * .78]); for (const [x, y] of [[.48, .2], [.84, .38], [.6, .76]] as const) { arrow(c, DOT, h * .03, w * .28, h * .56, w * x, h * y); dot(c, w * x, h * y, h * .035, DOT); } }),
  nlair: picture('air', GRASS, GREEN, PALE, (c, w, h) => { area(c, 0, h * .72, w, h * .28, '#9fd08a'); tree(c, w * .14, h * .42, h * .2); tree(c, w * .86, h * .46, h * .17); person(c, w * .5, h * .5, h * .14, GOLD); c.strokeStyle = WHITE; c.lineWidth = h * .03; for (const y of [.18, .3]) { c.beginPath(); c.moveTo(w * .28, h * y); c.bezierCurveTo(w * .4, h * (y - .12), w * .56, h * (y + .12), w * .72, h * y); c.stroke(); } drop(c, w * .3, h * .62, h * .03); drop(c, w * .72, h * .6, h * .03); }),
  nlsmog: picture('smog', TILE, RED, '#c8c2bc', (c, w, h) => { area(c, 0, h * .78, w, h * .22, '#8a8478'); for (const x of [.18, .4]) { slab(c, w * x, h * .36, w * .1, h * .46, 2, BROWN); cloud(c, w * (x + .08), h * .24, h * .11, '#6a6470'); cloud(c, w * (x + .2), h * .12, h * .08, '#8a8490'); } who(c, w * .76, h * .5, h * .14, SKY); slab(c, w * .69, h * .52, w * .14, h * .1, 4, WHITE); }),
  nleco: picture('eco', WOODEN, GREEN, '#e4f6dc', (c, w, h) => { who(c, w * .22, h * .34, h * .14, LEAF); bag(c, w * .54, h * .56, h * .24, true); dot(c, w * .47, h * .34, h * .08, DOT); slab(c, w * .57, h * .2, w * .05, h * .2, 3, '#e6b46a'); tick(c, w * .83, h * .38, h * .12); }),
  nlplastic: picture('plastic', TILE, BLUE, '#eceaf6', (c, w, h) => { for (const [x, y] of [[.2, .36], [.46, .6], [.26, .74]] as const) bag(c, w * x, h * y, h * .13); bottle(c, w * .66, h * .34, h * .13); arrow(c, DOT, h * .05, w * .86, h * .3, w * .86, h * .74); }),
  nlthrow: picture('throw', TILE, C.gold, '#fff0d0', (c, w, h) => { who(c, w * .18, h * .46, h * .15, DOT); line(c, SKIN, h * .05, [w * .26, h * .68], [w * .36, h * .48]); c.setLineDash([h * .04, h * .04]); c.strokeStyle = INK; c.lineWidth = h * .018; c.beginPath(); c.moveTo(w * .38, h * .46); c.quadraticCurveTo(w * .56, h * .02, w * .74, h * .44); c.stroke(); c.setLineDash([]); dot(c, w * .56, h * .24, h * .07, '#c8c2bc'); bin(c, w * .62, h * .54, w * .26, h * .38, SKY); }),
  nlpail: picture('pail', WOODEN, BLUE, '#ffe6ee', (c, w, h) => { drum(c, w * .34, h * .4, w * .32, h * .52); paper(c, w * .4, h * .08, w * .18, h * .24); arrow(c, INK, h * .03, w * .66, h * .14, w * .54, h * .36); }),
  nlsave: picture('save', TILE, GREEN, '#e4f0f6', (c, w, h) => { tap(c, w * .52, h * .24, h * .16); drop(c, w * .54, h * .5, h * .03); who(c, w * .8, h * .4, h * .14, GOLD); line(c, SKIN, h * .045, [w * .72, h * .58], [w * .46, h * .1]); bin(c, w * .42, h * .68, w * .24, h * .24, GREY); }),
  nlwaste: picture('waste', TILE, RED, '#ffe6ee', (c, w, h) => { clock(c, w * .7, h * .42, h * .28); who(c, w * .22, h * .54, h * .15, SKY); text(c, 'z z z', w * .36, h * .2, h * .14, INK); }),
  nlcheck: picture('check', WOODEN, C.gold, '#e4f0f6', (c, w, h) => { who(c, w * .18, h * .42, h * .15, LEAF); paper(c, w * .4, h * .1, w * .5, h * .8); for (const [y, ok] of [[.25, 1], [.44, 1], [.63, 0]] as const) { if (ok) tick(c, w * .84, h * y, h * .05); else cross(c, w * .84, h * y, h * .05); } line(c, BROWN, h * .06, [w * .34, h * .82], [w * .44, h * .66]); dot(c, w * .48, h * .6, h * .09, INK); dot(c, w * .48, h * .6, h * .065, PALE); }),
  nlprice: picture('price', TILE, C.gold, '#fff0d0', (c, w, h) => { slab(c, w * .1, h * .2, w * .44, h * .6, 6, WHITE); text(c, '¥90', w * .32, h * .36, h * .18, GREY); line(c, DOT, h * .025, [w * .18, h * .36], [w * .46, h * .36]); text(c, '¥60', w * .32, h * .62, h * .24, DOT); arrow(c, LEAF, h * .08, w * .74, h * .18, w * .74, h * .8); }),
  nlscience: picture('science', WOODEN, BLUE, '#dff2ea', (c, w, h) => { who(c, w * .24, h * .4, h * .17, WHITE); c.fillStyle = '#8fd0b8'; c.beginPath(); c.moveTo(w * .62, h * .3); c.lineTo(w * .68, h * .3); c.lineTo(w * .68, h * .5); c.lineTo(w * .82, h * .86); c.lineTo(w * .48, h * .86); c.lineTo(w * .62, h * .5); c.fill(); for (const [x, y, r] of [[.66, .2, .035], [.72, .1, .025], [.6, .12, .02]] as const) dot(c, w * x, h * y, h * r, LEAF); text(c, '★', w * .86, h * .24, h * .16, GOLD); }),
  nlaway: picture('away', TILE, RED, '#ffe9c4', (c, w, h) => { dot(c, w * .8, h * .5, h * .24, NIGHT); slab(c, w * .74, h * .34, w * .12, h * .3, 4, '#dff0fb'); for (const x of [.72, .86]) dot(c, w * x, h * .7, h * .07, GOLD); cross(c, w * .8, h * .5, h * .24); who(c, w * .2, h * .42, h * .15, LEAF); arrow(c, INK, h * .045, w * .5, h * .56, w * .32, h * .56); }),
  nltourist: picture('tourist', GRASS, GREEN, PALE, (c, w, h) => { area(c, 0, h * .66, w, h * .34, '#9fd08a'); house(c, w * .82, h * .36, h * .16); for (const [x, col] of [[.1, DOT], [.26, SKY], [.42, GOLD], [.58, ROSE]] as const) { person(c, w * x, h * .5, h * .09, col); slab(c, w * x + h * .08, h * .72, h * .09, h * .11, 2, BROWN); } arrow(c, DOT, h * .05, w * .2, h * .22, w * .56, h * .12); }),
  nlincome: picture('income', TILE, C.gold, '#e4f6dc', (c, w, h) => { for (const [i, n] of [2, 3, 5, 7].entries()) for (let k = 0; k < n; k++) coin(c, w * (.18 + i * .2), h * (.86 - k * .08), h * .09); arrow(c, DOT, h * .045, w * .12, h * .5, w * .8, h * .1); }),
  /** A warning on one tag: it calls the lanterns of the village a fire. */
  nlwarn: () => scene('vtnlwarn', WOODEN, RED, (c, w, h) => { fill(c, w, h, NIGHT); slab(c, w * .16, h * .06, w * .68, h * .36, 8, '#fff6dc'); text(c, '起火了！', w * .5, h * .25, h * .18, DOT); for (const x of [.14, .38, .62, .86]) lantern(c, w * x, h * .56, h * .08); for (const x of [.2, .5, .8]) house(c, w * x, h * .7, h * .13); }),
  /** The radio that breaks in. */
  nlradio: () => scene('vtnlradio', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff0d0'); line(c, GREY, h * .03, [w * .66, h * .3], [w * .82, h * .06]); slab(c, w * .16, h * .3, w * .68, h * .58, h * .08, DOT); dot(c, w * .36, h * .59, h * .2, INK); dot(c, w * .36, h * .59, h * .12, GREY); slab(c, w * .55, h * .42, w * .22, h * .14, 3, '#fff6dc'); for (const x of [.6, .72]) dot(c, w * x, h * .72, h * .05, GOLD); }),
  /** The table map: the channel into the river, with three stretches marked. */
  nlmap: () => scene('vtnlmap', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#cfe6b8'); c.strokeStyle = WATER; c.lineCap = 'round'; c.lineWidth = h * .08; c.beginPath(); c.moveTo(0, h * .2); c.lineTo(w * .3, h * .34); c.stroke(); c.lineWidth = h * .2; c.beginPath(); c.moveTo(w * .28, h * .36); c.bezierCurveTo(w * .5, h * .8, w * .7, h * .2, w, h * .66); c.stroke(); for (let i = 0; i < 6; i++) tag(c, w * (.36 + i * .11), h * [.5, .62, .48, .4, .48, .6][i], h * .045); for (const x of [.16, .5, .86]) house(c, w * x, h * .7, h * .09); }),
  /** A folded paper boat on its stand. */
  nlboat: () => { const g = new THREE.Group(); M(g, tube(.7, .8, .1, 24), WOODEN, 0, .05, 0); M(g, box(1, .26, .46), 0xfff6e4, 0, .34, 0); for (const s of [-1, 1]) M(g, cone(.23, .5, 4), 0xfff6e4, s * .68, .36, 0, 0, 0, -s * Math.PI / 2); M(g, cone(.34, .72, 4), 0xffffff, 0, .82, 0); bake(g); g.userData.breathe = (t: number): void => { g.rotation.z = Math.sin(t * 1.7) * .05; }; return g; },
  /** The model of the riverbank, with its little bins and loose labels. */
  nlmodel: () => { const g = new THREE.Group(); M(g, box(3.2, .12, 1.6), WOODEN, 0, .7, 0); for (const [x, z] of [[-1.4, -.65], [1.4, -.65], [-1.4, .65], [1.4, .65]]) M(g, box(.14, .7, .14), C.wood, x, .35, z); M(g, box(3, .04, .5), 0x5ab4e8, 0, .78, .35); for (const [i, col] of [BLUE, C.gold, GREEN].entries()) { M(g, tube(.24, .19, .5, 14), col, -1 + i, 1.02, -.35); } for (let i = 0; i < 9; i++) M(g, box(.22, .03, .13), [0xfff6dc, 0xf2b8c8, 0xdff0fb][i % 3], -1.2 + i * .3, .82, .3 + (i % 2) * .14, 0, i * .7); return bake(g); },
  /** A heap of name tags that all say they were delivered. */
  nltags: () => scene('vtnltags', WOODEN, BLUE, (c, w, h) => { fill(c, w, h, '#4a9ad8'); for (const [x, y] of [[.2, .22], [.56, .18], [.82, .36], [.3, .5], [.62, .52], [.18, .76], [.52, .82], [.82, .72]] as const) { slab(c, w * x - w * .14, h * y - h * .08, w * .28, h * .16, 4, '#fff6dc'); text(c, '已经送到', w * x, h * y + h * .005, h * .085, DOT); } }),
};

/** The model of one thing of this stage, or null when the name is not one of its things. */
export function labelsProp(what: string): THREE.Group | null {
  const made = MADE[what]; if (made) return made();
  const b = /^nl(?:([ql])b(plastic|paper|again|food)|reach(shallow|deep|swirl)|count(once|twice|none)|(up|back)(fit|both|turned))$/.exec(what); if (!b) return null;
  if (b[2]) return binBoard(b[2] as Bin, b[1] === 'l');
  if (b[3]) return reach(b[3] as 'shallow' | 'deep' | 'swirl');
  if (b[4]) return count(b[4] as 'once' | 'twice' | 'none');
  // first way round the river falls and the labels pile up; reversed, the river rises and the labels go. 'both' moves them together, 'turned' is the other way round.
  const back = b[5] === 'back', fits = b[6] === 'fit';
  return charts(b[5] + b[6], b[6] === 'both' ? !back : fits ? back : !back, b[6] === 'both' ? !back : fits ? !back : back);
}

/** The riverside at the end of the day: the narrow channel that brings the light, the wide river below it, and name tags that float and barely move. userData.run(t): the tags bob and the light runs down the channel. */
export function channel(): THREE.Group {
  const root = new THREE.Group();
  const grass = canvasTex(1024, 1024, c => { fill(c, 1024, 1024, '#8fbc72'); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if ((x + y) % 2) { c.fillStyle = '#97c47a'; c.fillRect(x * 64, y * 64, 64, 64); } });
  M(root, geo('nlground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: 'nlgrass', map: grass }), 0, 0, 0, -Math.PI / 2).castShadow = false; M(root, geo('nlplain', () => new THREE.CircleGeometry(95, 40)), 0x7aa862, 0, -.05, 0, -Math.PI / 2).castShadow = false;
  // The river behind the meadow, and the far bank.
  M(root, box(60, .04, 5.2), 0x4a92c8, 0, .02, -12.4); for (const s of [-1, 1]) M(root, box(60, .3, .4), 0xb8925a, 0, .1, -12.4 + s * 2.8);
  const view = canvasTex(1024, 384, c => { const sky = c.createLinearGradient(0, 0, 0, 384); sky.addColorStop(0, '#5a6ab0'); sky.addColorStop(.6, '#f0a878'); sky.addColorStop(1, '#ffe0a0'); c.fillStyle = sky; c.fillRect(0, 0, 1024, 384); dot(c, 840, 90, 38, '#fff1cf'); for (const [x, r, col] of [[140, 190, '#5a7a68'], [520, 240, '#4f6e62'], [900, 200, '#5a7a68']] as const) { c.fillStyle = col; c.beginPath(); c.ellipse(x, 400, r * 1.4, r, 0, 0, 7); c.fill(); } for (const x of [180, 330, 700, 850]) house(c, x, 290 + (x % 5) * 6, 30); });
  M(root, geo('nlview', () => new THREE.PlaneGeometry(40, 9)), mat(0xffffff, { k: 'nlhills', map: view }), 0, 4.3, -16).castShadow = false;
  // The channel comes down from the left, between two low walls.
  M(root, box(9, .05, .7), 0x5ab4e8, -10.2, .04, -8.4, 0, .55); for (const s of [-1, 1]) M(root, box(9, .28, .16), 0xc8c2b4, -10.2 + s * .3, .12, -8.4 + s * .48, 0, .55);
  // Reeds, stones and two willows.
  for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) M(root, cone(.09, 1.2 + (i % 3) * .3, 6), i % 2 ? GREEN : 0x4aa06a, s * (6.8 + i * .42), .65, -9.4 + Math.sin(i * 2.1) * .35); M(root, tube(.22, .32, 2.6, 10), C.wood, s * 11.2, 1.3, -7.6); M(root, ball(1.3, 18), 0x6a9a52, s * 11.2, 3.2, -7.6, 0, 0, 0, [1, .85, 1]); for (let i = 0; i < 6; i++) M(root, tube(.03, .03, 1.6, 6), 0x7aaa5a, s * 11.2 + Math.cos(i) * 1.15, 2.3, -7.6 + Math.sin(i) * 1.15); M(root, ball(.4, 12), 0xb0aca0, s * 8.6, .18, -5.6, 0, 0, 0, [1.3, .6, 1]); }
  const floats = Array.from({ length: 22 }, (_, i) => { const x = -10 + i * .95, z = -11 - (i * 7 % 9) * .34, o = live(G(root, x, .14, z)) as THREE.Group; o.rotation.y = (i % 5 - 2) * .35; M(o, box(.52, .05, .3), [0xfff6dc, 0xf2b8c8, 0xdff0fb][i % 3], 0, 0, 0); M(o, box(.3, .02, .05), RED, .02, .04, 0); M(o, wire('nlstring', [[-.26, 0, 0], [-.4, .02, .06], [-.5, 0, 0]], .012), C.wood); pack(o); return o; });
  const glints = Array.from({ length: 4 }, () => live(M(root, ball(.1, 10), mat(0xfff1a0, { glow: 1 }), 0, .2, -8.4)) as THREE.Object3D);
  root.userData.run = (t: number): void => { floats.forEach((o, i) => { o.position.y = .14 + Math.sin(t * 1.6 + i) * .03; o.position.x = -10 + i * .95 + Math.sin(t * .2 + i) * .12; });
    glints.forEach((o, i) => { const k = (t * .16 + i / 4) % 1; o.position.set(-13.9 + k * 7.4, .2, -6.15 - k * 4.5); }); }; return bake(root);
}
