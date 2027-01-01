// What stands in the courtyard in Stage 73 (design/stage-73-plan.md): the wash kit and its shelves, a day from morning to goodnight, a rope on the wall, four moments of one night, and the bell that rings while Pigsy sleeps.
// The courtyard itself is that of Stage 54 (src/world/portrait.ts). The meadow's own code (src/world/picnic.ts) puts these things out.
import * as THREE from 'three';
import { bowl, fill, oval, scene } from './breakfast';
import { live, text } from './journey';
import { arrow, dot } from './lastbus';
import { C, G, M, bake, ball, box, cone, ring, tube } from './models';
import { ground, mark } from './office';
import { customer, glad, slab } from './prices';
import { line } from './tally';

/** A shelf of the wash kit, or the bowl of dirty water by the toilet. */
type Shelf = 'towel' | 'tissue' | 'paste' | 'wc';
/** yard to lie: a picture for each word. q…, l…: a shelf, empty; and the same, filled. walk…: a small scene with one word missing under it. clock…: Pigsy lies awake, sleeps, dreams and wakes.
 *  tower: towels fall off the wrong shelf. hook: the post with its empty hook. rope: the rope that runs from the post to a pillow. pig: Pigsy asleep on his mat. bell: the bell, ringing. */
export type BellProp = `sl${'yard' | 'tidy' | 'sort' | 'towel' | 'tissue' | 'paste' | 'wc' | 'clean' | 'daily' | 'usual' | 'stroll' | 'out' | 'night' | 'morning' | 'wake' | 'asleep' | 'dreaming' | 'dream' | 'sleepy' | 'lie'
  | `${'q' | 'l'}${Shelf}` | `walk${'a' | 'b' | 'c' | 'd'}` | `clock${'a' | 'b' | 'c' | 'd'}` | 'tower' | 'hook' | 'rope' | 'pig' | 'bell'}`;

const WOODEN = 0xd0a874, GRASS = 0x9fc88a, RED = 0xe0523a, BLUE = 0x2f78c4, GREEN = 0x3f9a62, STEEL = 0xb8c2cc, TILE = 0xdfe4ea, FLAT = 0xa8a4b0, PINKSKIN = 0xf6b8b0;
type Ctx = CanvasRenderingContext2D;
const INK = '#3a2430', DOT = '#d8342b', LEAF = '#2f9a4a', DIM = '#4c4860', SKY = '#2f78c4', NIGHT = '#26305c', BROWN = '#8a5a34', ROSE = '#d85a8a', GOLD = '#f2b52a', WHITE = '#ffffff', SKIN = '#f3c89c', HOG = '#f6b8b0', SNOUT = '#e8948c', WATER = '#8fd4ff';

// ---- Painted things -------------------------------------------------------------------------------------------------------------------------
const who = (c: Ctx, x: number, y: number, r: number, coat = SKY, hair = INK): void => { customer(c, x, y, r, coat, hair); glad(c, x, y, r); };
const moon = (c: Ctx, x: number, y: number, r: number, sky = NIGHT): void => { dot(c, x, y, r, '#ffe9a0'); dot(c, x + r * .48, y - r * .22, r * .86, sky); };
const sun = (c: Ctx, x: number, y: number, r: number): void => { dot(c, x, y, r, GOLD); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(c, GOLD, r * .22, [x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3], [x + Math.cos(a) * r * 1.75, y + Math.sin(a) * r * 1.75]); } };
const towel = (c: Ctx, x: number, y: number, w: number, col = SKY): void => { slab(c, x - w / 2, y, w, w * 1.15, w * .1, col); slab(c, x - w / 2, y + w * .72, w, w * .12, 0, WHITE); slab(c, x - w / 2, y + w * .92, w, w * .12, 0, WHITE); };
const tissue = (c: Ctx, x: number, y: number, w: number): void => { slab(c, x - w / 2, y, w, w * .55, w * .08, '#f6c6d0'); c.fillStyle = WHITE; c.beginPath(); c.moveTo(x - w * .2, y + w * .06); c.quadraticCurveTo(x - w * .1, y - w * .4, x + w * .06, y - w * .18); c.quadraticCurveTo(x + w * .3, y - w * .3, x + w * .2, y + w * .06); c.fill(); };
const paste = (c: Ctx, x: number, y: number, h: number): void => { slab(c, x - h * .17, y - h, h * .34, h * .82, h * .08, WHITE); slab(c, x - h * .17, y - h * .66, h * .34, h * .2, 0, DOT); slab(c, x - h * .08, y - h * .18, h * .16, h * .18, 2, SKY); };
const bucket = (c: Ctx, x: number, y: number, r: number, water = '#9a9488'): void => { c.fillStyle = STEELY; c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x - r * .72, y + r * .5); c.lineTo(x + r * .72, y + r * .5); c.lineTo(x + r, y - r); c.fill(); oval(c, x, y - r, r, r * .28, water); };
const STEELY = '#8a96a8';
/** A door with WC on it. */
const toilet = (c: Ctx, x: number, y: number, w: number, h: number): void => { slab(c, x, y, w, h, w * .06, BROWN); slab(c, x + w * .08, y + h * .07, w * .84, h * .93, w * .03, '#bfe6fb'); text(c, 'WC', x + w / 2, y + h * .34, h * .2, INK); dot(c, x + w * .78, y + h * .62, w * .05, GOLD); };
/** A clock face with these hands. */
const face = (c: Ctx, x: number, y: number, r: number, hour: number): void => { dot(c, x, y, r, INK); dot(c, x, y, r * .86, WHITE); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; dot(c, x + Math.sin(a) * r * .7, y - Math.cos(a) * r * .7, r * .05, INK); } const a = hour * Math.PI / 6; line(c, DOT, r * .12, [x, y], [x + Math.sin(a) * r * .44, y - Math.cos(a) * r * .44]); line(c, INK, r * .08, [x, y], [x, y - r * .68]); };
/** Pigsy's head. eyes: open, shut (asleep) or wide (just awake). */
const hog = (c: Ctx, x: number, y: number, r: number, eyes: 'open' | 'shut' | 'wide'): void => {
  for (const s of [-1, 1]) oval(c, x + s * r * .85, y - r * .65, r * .38, r * .5, SNOUT); dot(c, x, y, r, HOG); oval(c, x, y + r * .36, r * .48, r * .33, SNOUT); for (const s of [-1, 1]) dot(c, x + s * r * .18, y + r * .36, r * .08, INK);
  for (const s of [-1, 1]) if (eyes === 'shut') line(c, INK, r * .1, [x + s * r * .42 - r * .15, y - r * .18], [x + s * r * .42 + r * .15, y - r * .18]); else dot(c, x + s * r * .42, y - r * .2, r * (eyes === 'wide' ? .17 : .1), INK);
};
/** A mat, a pillow and Pigsy under a green cover. */
const sleeper = (c: Ctx, w: number, h: number, eyes: 'open' | 'shut'): void => { slab(c, w * .08, h * .7, w * .84, h * .2, h * .06, BROWN); slab(c, w * .1, h * .56, w * .24, h * .18, h * .08, WHITE); slab(c, w * .36, h * .54, w * .54, h * .24, h * .12, LEAF); hog(c, w * .25, h * .5, h * .16, eyes); };
const zs = (c: Ctx, x: number, y: number, s: number): void => { text(c, 'z', x, y, s * .7, WHITE); text(c, 'Z', x + s * .55, y - s * .55, s, WHITE); };
const cloud = (c: Ctx, x: number, y: number, r: number): void => { for (const [dx, dy, k] of [[-1, .1, .62], [0, -.2, .85], [1, .1, .62], [0, .3, .8]]) dot(c, x + dx * r, y + dy * r, r * k, WHITE); };
const broom = (c: Ctx, x: number, y: number, h: number): void => { line(c, BROWN, h * .07, [x + h * .25, y - h], [x, y - h * .32]); c.fillStyle = GOLD; c.beginPath(); c.moveTo(x - h * .05, y - h * .38); c.lineTo(x + h * .08, y - h * .32); c.lineTo(x + h * .02, y); c.lineTo(x - h * .34, y - h * .06); c.fill(); };
const house = (c: Ctx, x: number, y: number, w: number, h: number): void => { slab(c, x, y - h, w, h, 0, '#f6e4c4'); c.fillStyle = DOT; c.beginPath(); c.moveTo(x - w * .12, y - h); c.lineTo(x + w / 2, y - h * 1.55); c.lineTo(x + w * 1.12, y - h); c.fill(); slab(c, x + w * .38, y - h * .6, w * .24, h * .6, 0, BROWN); };
const tree = (c: Ctx, x: number, y: number, r: number): void => { slab(c, x - r * .15, y - r * 1.2, r * .3, r * 1.2, 0, BROWN); dot(c, x, y - r * 1.6, r * .8, LEAF); };
/** Water drops on hands. */
const drops = (c: Ctx, x: number, y: number, r: number): void => { for (const [dx, dy] of [[-1, 0], [0, -.5], [1, .1], [.4, .8], [-.5, .7]]) oval(c, x + dx * r, y + dy * r, r * .14, r * .22, WATER); };
/** The rope that once hung the bell, along the top of a wall. */
const cord = (c: Ctx, w: number, h: number, y = .16): void => { line(c, BROWN, h * .025, [0, h * y], [w * .3, h * (y + .05)], [w * .65, h * (y - .03)], [w, h * (y + .02)]); for (const x of [.3, .65]) dot(c, w * x, h * (y + (x === .3 ? .05 : -.03)), h * .025, GOLD); };
/** A bell. */
const gong = (c: Ctx, x: number, y: number, r: number): void => { c.fillStyle = GOLD; c.beginPath(); c.moveTo(x - r, y + r * .7); c.quadraticCurveTo(x - r * .7, y + r * .4, x - r * .65, y - r * .2); c.quadraticCurveTo(x - r * .55, y - r, x, y - r); c.quadraticCurveTo(x + r * .55, y - r, x + r * .65, y - r * .2); c.quadraticCurveTo(x + r * .7, y + r * .4, x + r, y + r * .7); c.fill(); dot(c, x, y + r * .85, r * .22, BROWN); };

/** A shelf that waits, or holds what was brought to it. The last one is not a shelf but the toilet with a bucket. */
const shelf = (k: Shelf, on: boolean): THREE.Group => scene(`vtsl${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => {
  fill(c, w, h, on ? '#e4f6dc' : '#eceaf2');
  if (k === 'wc') { toilet(c, w * .5, h * .06, w * .4, h * .94); bucket(c, w * .24, h * .72, h * .2, on ? '#bfe6fb' : '#7a6a54'); if (on) mark(c, w * .26, h * .28, h * .14); else arrow(c, DIM, h * .035, w * .2, h * .34, w * .46, h * .34); return; }
  slab(c, w * .08, h * .72, w * .84, h * .08, 3, BROWN); for (const x of [.14, .82]) slab(c, w * x, h * .8, w * .04, h * .18, 0, BROWN);
  if (k === 'towel') { line(c, STEELY, h * .04, [w * .18, h * .16], [w * .82, h * .16]); if (on) towel(c, w * .5, h * .14, h * .42); else line(c, DIM, h * .02, [w * .4, h * .26], [w * .6, h * .26]); }
  if (k === 'tissue') { if (on) tissue(c, w * .5, h * .46, h * .5); else slab(c, w * .36, h * .66, w * .28, h * .06, 3, DIM); }
  if (k === 'paste') { slab(c, w * .4, h * .5, w * .2, h * .22, 4, on ? SKY : DIM); line(c, on ? LEAF : DIM, h * .04, [w * .46, h * .52], [w * .36, h * .2]); if (on) paste(c, w * .56, h * .6, h * .52); }
});
/** One of four moments of a night, with the clock on the wall. */
const moment = (k: 'a' | 'b' | 'c' | 'd'): THREE.Group => scene('vtslclock' + k, WOODEN, C.gold, (c, w, h) => {
  fill(c, w, h, k === 'd' ? '#ffd9a0' : NIGHT); face(c, w * .8, h * .26, h * .2, { a: 9, b: 10, c: 11, d: 7 }[k]);
  if (k === 'd') { sun(c, w * .14, h * .2, h * .1); slab(c, w * .08, h * .72, w * .84, h * .2, h * .06, BROWN); slab(c, w * .34, h * .66, w * .5, h * .14, h * .07, LEAF); hog(c, w * .4, h * .42, h * .18, 'wide'); for (const s of [-1, 1]) line(c, HOG, h * .08, [w * .4 + s * h * .2, h * .62], [w * .4 + s * h * .4, h * .3]); return; }
  moon(c, w * .1, h * .16, h * .09); sleeper(c, w, h, k === 'a' ? 'open' : 'shut');
  if (k === 'b') zs(c, w * .34, h * .34, h * .18);
  if (k === 'c') { dot(c, w * .34, h * .38, h * .03, WHITE); dot(c, w * .39, h * .32, h * .045, WHITE); cloud(c, w * .52, h * .22, h * .13); house(c, w * .495, h * .29, w * .05, h * .09); }
});
/** A small scene with a word missing under it, along the old rope's way. */
const walk = (k: 'a' | 'b' | 'c' | 'd'): THREE.Group => scene('vtslwalk' + k, WOODEN, C.gold, (c, w, h) => {
  fill(c, w, h, k === 'd' ? '#cfeefb' : '#fff6e4'); cord(c, w, h, .12);
  if (k === 'a') { who(c, w * .22, h * .42, h * .15, ROSE, '#e4e2ea'); bowl(c, w * .62, h * .74, h * .18, SKY, WATER); drops(c, w * .62, h * .44, h * .16); }
  if (k === 'b') { slab(c, w * .55, h * .24, w * .34, h * .66, 4, WHITE); for (let i = 0; i < 4; i++) { line(c, STEELY, h * .03, [w * .6, h * (.36 + i * .14)], [w * .74, h * (.36 + i * .14)]); mark(c, w * .82, h * (.36 + i * .14), h * .05); } who(c, w * .2, h * .42, h * .14, ROSE, '#e4e2ea'); broom(c, w * .4, h * .92, h * .6); }
  if (k === 'c') { for (let i = 0; i < 4; i++) { slab(c, w * (.04 + i * .24), h * .32, w * .2, h * .46, 4, WHITE); slab(c, w * (.04 + i * .24), h * .32, w * .2, h * .1, 4, DOT); gong(c, w * (.14 + i * .24), h * .62, h * .1); } }
  if (k === 'd') { tree(c, w * .88, h * .92, h * .24); slab(c, 0, h * .9, w, h * .1, 0, '#8fc47a'); who(c, w * .22, h * .52, h * .12, ROSE, '#e4e2ea'); who(c, w * .48, h * .58, h * .1, SKY); hog(c, w * .7, h * .6, h * .13, 'open'); }
});

const pic = (k: string, col: number, frame: number, back: string, draw: (c: Ctx, w: number, h: number) => void): [string, () => THREE.Group] => [k, () => scene('vt' + k, col, frame, (c, w, h) => { fill(c, w, h, back); draw(c, w, h); })];
const PICTURED = Object.fromEntries([
  pic('slyard', GRASS, GREEN, '#cfeefb', (c, w, h) => { slab(c, 0, h * .7, w, h * .3, 0, '#8fc47a'); for (let i = 0; i < 9; i++) slab(c, w * (.02 + i * .112), h * .5, w * .06, h * .26, 2, BROWN); for (const [x, col] of [[.2, DOT], [.36, GOLD], [.52, ROSE], [.68, WHITE]] as const) { line(c, LEAF, h * .025, [w * x, h * .9], [w * x, h * .74]); dot(c, w * x, h * .72, h * .06, col); dot(c, w * x, h * .72, h * .022, INK); } who(c, w * .84, h * .42, h * .13, ROSE, '#e4e2ea'); tree(c, w * .12, h * .72, h * .2); }),
  pic('sltidy', WOODEN, C.gold, '#fff0d0', (c, w, h) => { who(c, w * .24, h * .4, h * .15, SKY); broom(c, w * .48, h * .9, h * .62); slab(c, w * .66, h * .46, w * .26, h * .42, 4, '#c98a4a'); slab(c, w * .63, h * .4, w * .32, h * .1, 3, BROWN); for (const [x, y] of [[.54, .9], [.6, .84], [.55, .78]] as const) dot(c, w * x, h * y, h * .025, STEELY); }),
  pic('slsort', TILE, BLUE, '#e6f2fb', (c, w, h) => { who(c, w * .18, h * .4, h * .15, INK, BROWN); for (const [i, col] of [DOT, GOLD, SKY].entries()) { slab(c, w * (.4 + i * .2), h * .28, w * .16, h * .56, 4, col); slab(c, w * (.42 + i * .2), h * .36, w * .12, h * .12, 2, WHITE); text(c, String(i + 1), w * (.48 + i * .2), h * .43, h * .1, INK); } arrow(c, DOT, h * .035, w * .32, h * .16, w * .86, h * .16); }),
  pic('sltowel', TILE, BLUE, '#e4f6dc', (c, w, h) => { who(c, w * .26, h * .4, h * .18, SKY); drops(c, w * .26, h * .34, h * .26); line(c, STEELY, h * .04, [w * .52, h * .2], [w * .94, h * .2]); towel(c, w * .73, h * .18, h * .46); }),
  pic('sltissue', WOODEN, C.gold, '#ffe6ee', (c, w, h) => { who(c, w * .24, h * .42, h * .16, ROSE, BROWN); line(c, SKIN, h * .06, [w * .34, h * .72], [w * .48, h * .56]); slab(c, w * .47, h * .42, h * .18, h * .18, 3, WHITE); tissue(c, w * .76, h * .6, h * .42); }),
  pic('slpaste', TILE, RED, '#e6f2fb', (c, w, h) => { paste(c, w * .3, h * .88, h * .7); line(c, LEAF, h * .07, [w * .48, h * .76], [w * .86, h * .4]); for (let i = 0; i < 4; i++) line(c, WHITE, h * .03, [w * (.78 + i * .025), h * (.46 - i * .032)], [w * (.75 + i * .025), h * (.36 - i * .032)]); line(c, DOT, h * .06, [w * .75, h * .3], [w * .86, h * .2]); }),
  pic('slwc', TILE, BLUE, '#fff6dc', (c, w, h) => { toilet(c, w * .52, h * .06, w * .38, h * .94); who(c, w * .22, h * .44, h * .15, GOLD); text(c, '?', w * .4, h * .24, h * .3, DOT); }),
  pic('slclean', GRASS, GREEN, '#e4f6dc', (c, w, h) => { who(c, w * .2, h * .4, h * .15, SKY); bowl(c, w * .55, h * .76, h * .2, SKY, '#f8fbff'); steamLines(c, w * .55, h * .48, h); slab(c, w * .72, h * .3, w * .2, h * .5, 6, WHITE); mark(c, w * .82, h * .54, h * .14); }),
  pic('sldaily', WOODEN, C.gold, '#fff6e4', (c, w, h) => { slab(c, w * .08, h * .1, w * .84, h * .8, 6, WHITE); slab(c, w * .08, h * .1, w * .84, h * .16, 6, DOT); for (let i = 0; i < 7; i++) { const x = w * (.14 + i * .12); gong(c, x, h * .42, h * .06); mark(c, x, h * .66, h * .07); } }),
  pic('slusual', WOODEN, C.gold, '#ffe9c4', (c, w, h) => { face(c, w * .74, h * .42, h * .3, 7.5); sun(c, w * .12, h * .18, h * .09); hog(c, w * .34, h * .56, h * .18, 'wide'); slab(c, w * .12, h * .76, w * .5, h * .14, h * .07, LEAF); }),
  pic('slstroll', GRASS, GREEN, '#4a5488', (c, w, h) => { moon(c, w * .12, h * .16, h * .1, '#4a5488'); slab(c, 0, h * .84, w, h * .16, 0, '#8fc47a'); tree(c, w * .88, h * .86, h * .26); bowl(c, w * .14, h * .6, h * .1, DOT, WHITE); arrow(c, WHITE, h * .03, w * .22, h * .6, w * .32, h * .6); who(c, w * .46, h * .46, h * .13, ROSE, '#e4e2ea'); who(c, w * .68, h * .5, h * .11, SKY); }),
  pic('slout', WOODEN, BLUE, '#cfeefb', (c, w, h) => { house(c, w * .1, h * .9, w * .26, h * .42); who(c, w * .66, h * .4, h * .16, INK, INK); slab(c, w * .76, h * .62, w * .13, h * .2, 4, BROWN); arrow(c, DOT, h * .04, w * .42, h * .86, w * .92, h * .9); }),
  pic('slnight', TILE, RED, NIGHT, (c, w, h) => { moon(c, w * .84, h * .2, h * .13); who(c, w * .22, h * .56, h * .14, ROSE, '#e4e2ea'); line(c, SKIN, h * .05, [w * .3, h * .8], [w * .38, h * .6]); face(c, w * .6, h * .34, h * .17, 11); slab(c, w * .58, h * .72, w * .36, h * .16, h * .08, LEAF); slab(c, w * .5, h * .66, w * .12, h * .14, h * .06, WHITE); }),
  pic('slmorning', GRASS, C.gold, '#ffd9a0', (c, w, h) => { sun(c, w * .76, h * .34, h * .16); slab(c, 0, h * .66, w, h * .34, 0, '#8fc47a'); tree(c, w * .14, h * .78, h * .24); who(c, w * .44, h * .46, h * .13, SKY); for (const s of [-1, 1]) line(c, SKIN, h * .045, [w * .44 + s * h * .15, h * .7], [w * .44 + s * h * .3, h * .46]); for (const y of [.5, .6]) line(c, WHITE, h * .025, [w * .56, h * y], [w * .66, h * (y - .03)]); }),
  pic('slwake', WOODEN, RED, '#ffd9a0', (c, w, h) => { face(c, w * .74, h * .4, h * .28, 7); for (const s of [-1, 1]) { dot(c, w * .74 + s * h * .24, h * .14, h * .09, DOT); line(c, DOT, h * .03, [w * .74 + s * h * .38, h * .26], [w * .74 + s * h * .46, h * .18]); } hog(c, w * .26, h * .52, h * .22, 'wide'); }),
  pic('slasleep', TILE, BLUE, NIGHT, (c, w, h) => { moon(c, w * .88, h * .18, h * .1); sleeper(c, w, h, 'shut'); zs(c, w * .42, h * .34, h * .22); }),
  pic('sldreaming', TILE, GREEN, NIGHT, (c, w, h) => { sleeper(c, w, h, 'shut'); dot(c, w * .38, h * .42, h * .03, WHITE); dot(c, w * .45, h * .36, h * .05, WHITE); cloud(c, w * .66, h * .28, h * .2); house(c, w * .615, h * .4, w * .09, h * .14); tree(c, w * .76, h * .41, h * .09); }),
  pic('sldream', WOODEN, C.gold, '#4a5488', (c, w, h) => { cloud(c, w * .5, h * .46, h * .3); hog(c, w * .44, h * .46, h * .12, 'open'); for (const s of [-1, 1]) oval(c, w * .44 + s * h * .3, h * .42, h * .16, h * .08, WATER); text(c, '?!', w * .66, h * .46, h * .2, DOT); }),
  pic('slsleepy', WOODEN, C.gold, '#e8def2', (c, w, h) => { hog(c, w * .34, h * .52, h * .26, 'shut'); oval(c, w * .34, h * .7, h * .09, h * .11, '#8a3a4a'); face(c, w * .76, h * .3, h * .18, 12); line(c, SKIN, h * .08, [w * .5, h * .86], [w * .42, h * .7]); }),
  pic('sllie', GRASS, GREEN, '#cfeefb', (c, w, h) => { sun(c, w * .84, h * .2, h * .11); tree(c, w * .1, h * .7, h * .22); sleeper(c, w, h, 'open'); }),
]);
/** Lines of warm air over a clean basin. */
function steamLines(c: Ctx, x: number, y: number, h: number): void { for (const s of [-1, 0, 1]) line(c, WATER, h * .025, [x + s * h * .09, y + h * .08], [x + s * h * .06, y], [x + s * h * .09, y - h * .08]); }

/** The post in the courtyard with its arm; live things hang on it. */
const post = (g: THREE.Group, x: number): void => { M(g, box(.18, 2.2, .18), 0x8a5a34, x, 1.1, 0); M(g, box(.9, .12, .12), 0x8a5a34, x + .36, 2.14, 0); M(g, tube(.32, .36, .14, 20), STEEL, x, .14, 0); };
const hooked = (g: THREE.Group, x: number): void => { M(g, ring(.09, .022, 18), C.gold, x + .72, 1.98, 0); };
/** Pigsy asleep on a mat, his head to the left. */
const mat = (g: THREE.Group, x: number): void => {
  M(g, box(2.2, .1, 1.1), 0xc98a4a, x, .15, 0); M(g, box(.55, .18, .8), 0xffffff, x - .75, .29, 0); M(g, ball(.55, 22), 0x3f9a62, x + .25, .32, 0, 0, 0, 0, [1.45, .65, .9]);
  M(g, ball(.34, 22), PINKSKIN, x - .66, .58, .05); for (const s of [-1, 1]) M(g, cone(.11, .24, 10), 0xe8948c, x - .66 + s * .22, .9, -.05, 0, 0, s * -.5); M(g, ball(.14, 16), 0xe8948c, x - .66, .54, .36, 0, 0, 0, [1.2, .85, .7]);
  for (const s of [-1, 1]) { M(g, ball(.028, 8), C.ink, x - .66 + s * .06, .54, .46); M(g, box(.11, .022, .03), C.ink, x - .66 + s * .14, .69, .35); }
};

const MADE: Record<string, () => THREE.Group> = {
  ...PICTURED,
  slwalka: () => walk('a'), slwalkb: () => walk('b'), slwalkc: () => walk('c'), slwalkd: () => walk('d'),
  slclocka: () => moment('a'), slclockb: () => moment('b'), slclockc: () => moment('c'), slclockd: () => moment('d'),
  /** Towels tumble off the wrong shelf. */
  sltower: () => scene('vtsltower', WOODEN, RED, (c, w, h) => { fill(c, w, h, '#fff0d0'); [SKY, ROSE, GOLD, LEAF, DOT].forEach((col, i) => { c.save(); c.translate(w * (.5 + (i - 2) * .055 * i), h * (.82 - i * .15)); c.rotate((i - 1) * .16 * i * .5); slab(c, -w * .16, -h * .07, w * .32, h * .13, h * .05, col); slab(c, -w * .1, -h * .07, w * .04, h * .13, 0, WHITE); c.restore(); }); text(c, '!', w * .12, h * .26, h * .34, DOT); hog(c, w * .14, h * .7, h * .14, 'wide'); }),
  /** The post with a hook that holds nothing. */
  slhook: () => { const g = new THREE.Group(); ground(g, 2, 1.2, GRASS); post(g, -.36); hooked(g, -.36); for (let i = 0; i < 3; i++) M(g, ball(.035, 8), C.gold, .1 + i * .26, 2.3 - (i % 2) * .1, .06); return bake(g); },
  /** The rope runs from the hook down to a pillow. */
  slrope: () => { const g = new THREE.Group(); ground(g, 3.4, 1.3, GRASS); post(g, -1.4); hooked(g, -1.4); mat(g, .5);
    const a = new THREE.Vector3(-.68, 1.96, 0), b = new THREE.Vector3(-.3, .4, .42), d = b.clone().sub(a); const rope = M(g, tube(.028, .028, d.length(), 8), 0x6a3a24, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return bake(g); },
  /** Pigsy sleeps, and a Z floats up. */
  slpig: () => { const g = new THREE.Group(); ground(g, 2.6, 1.4, WOODEN); mat(g, 0); const z = live(G(g, -.3, 1.3, 0)) as THREE.Group; for (const [dx, dy, k] of [[0, 0, .7], [.3, .32, 1]] as const) { M(z, box(.26 * k, .06 * k, .05), C.ink, dx, dy + .13 * k, 0); M(z, box(.34 * k, .06 * k, .05), C.ink, dx, dy, 0, 0, 0, .7); M(z, box(.26 * k, .06 * k, .05), C.ink, dx, dy - .13 * k, 0); }
    const done = bake(g); done.userData.breathe = (t: number): void => { z.position.y = 1.3 + Math.sin(t * 2) * .09; }; return done; },
  /** The bell on its post. It swings, and gold marks leave it: the ring can be seen with the sound off. */
  slbell: () => { const g = new THREE.Group(); ground(g, 2.2, 1.3, GRASS); post(g, -.36); const bell = live(G(g, .36, 2.08, 0)) as THREE.Group; M(bell, tube(.025, .025, .18, 8), C.ink, 0, -.08, 0); M(bell, tube(.15, .34, .44, 24), C.gold, 0, -.38, 0); M(bell, ball(.155, 16), C.gold, 0, -.17, 0); M(bell, ring(.33, .035, 24), C.gold, 0, -.6, 0, Math.PI / 2); M(bell, ball(.09, 12), 0x8a5a34, 0, -.66, 0);
    const waves = live(G(g, .36, 1.6, 0)) as THREE.Group; for (const s of [-1, 1]) for (const [i, r] of [.55, .8].entries()) for (const a of [-.45, 0, .45]) M(waves, box(.16, .05, .05), C.gold, s * Math.cos(a) * r, Math.sin(a) * r, 0, 0, 0, s * a + Math.PI / 2, [1 - i * .25, 1, 1]);
    const done = bake(g); done.userData.breathe = (t: number): void => { bell.rotation.z = Math.sin(t * 7) * .32; waves.scale.setScalar(1 + (t * 1.4 % 1) * .3); }; return done; },
};
export function bellProp(what: string): THREE.Group | null {
  const made = MADE[what]; if (made) return made();
  const m = /^sl([ql])(towel|tissue|paste|wc)$/.exec(what); return m ? shelf(m[2] as Shelf, m[1] === 'l') : null;
}
