// What stands on the square in Stage 71 (design/stage-71-plan.md): photographs of two, a family tree, badges with a fish and the dates of those who carried the letters.
// The square itself is the well square of Stage 54 (src/world/portrait.ts). The meadow's own code (src/world/picnic.ts) puts these things out.
import * as THREE from 'three';
import { fill, oval, scene } from './breakfast';
import { text } from './journey';
import { arrow, dot } from './lastbus';
import { C } from './models';
import { cross, customer, glad, slab } from './prices';
import { line } from './tally';

/** The four photographs of the first chapter: father and daughter, mother and daughter, father and son, both parents. */
type Photo = 'fd' | 'md' | 'fs' | 'pp';
/** The four places of the family tree: a granddaughter, a grandson, two brothers, a relative from another house. */
type Kin = 'sd' | 'gs' | 'br' | 'qq';
/** Whose birth card: Grandma, Dad, Auntie, Xiaoman. */
type Born = 'na' | 'ba' | 'ay' | 'xm';
/** home: a happy family under one roof. visit: both parents at the door. doctor: a father in a white coat. mum: a mother at the door. fdaughter, fson, mdaughter: two who belong together.
 *  walk, pickup, school, relatives, brothers, pals, anyage: the pictures of the second chapter. kids, teen, youth, middle, elders, baby: of the third.
 *  q…, l…: a photograph, a place of the tree or a birth card, grey; and the same, found. sw…: a card of the tree with a heading; swb has a girl among the brothers. badge…: a fish badge with a date. tail: Xiaoman's, with the piece that is missing.
 *  seqa to seqd: an age in big figures. intro: a photograph of two. tree: the family tree. three: three generations of fish. note: the invitation. spare: an empty frame. oops: a photograph that has slipped. */
export type FamilyProp = `kf${'home' | 'visit' | 'doctor' | 'mum' | 'fdaughter' | 'fson' | 'mdaughter' | 'walk' | 'pickup' | 'school' | 'relatives' | 'brothers' | 'pals' | 'anyage' | 'kids' | 'teen' | 'youth' | 'middle' | 'elders' | 'baby'
  | `${'q' | 'l'}${Photo | Kin | Born}` | `sw${'a' | 'b' | 'c' | 'd'}` | `badge${Born}` | 'tail' | `seq${'a' | 'b' | 'c' | 'd'}` | 'intro' | 'tree' | 'three' | 'note' | 'spare' | 'oops'}`;

const WOODEN = 0xd0a874, GRASS = 0x9fc88a, RED = 0xe0523a, BLUE = 0x2f78c4, GREEN = 0x3f9a62, STEEL = 0xb8c2cc, TILE = 0xdfe4ea, FLAT = 0xa8a4b0;
type Ctx = CanvasRenderingContext2D;
const INK = '#3a2430', DOT = '#d8342b', LEAF = '#2f9a4a', DIM = '#4c4860', PALE = '#f4f2f8', PAPER = '#fff6dc', GOLD = '#f2b52a', SKY = '#2f78c4', BROWN = '#8a5a34', ROSE = '#d85a8a', GREY = '#c8c4d0';

// ---- Painted people: the head is at (x, y), and r is its size. on is false while a picture is still grey ----------------------------------
type Who = 'man' | 'woman' | 'boy' | 'girl' | 'old' | 'gran' | 'baby';
const LOOK: Record<Who, [coat: string, hair: string, size: number]> = { man: [SKY, INK, 1], woman: [ROSE, BROWN, 1], boy: ['#3f9a62', INK, .78], girl: [GOLD, BROWN, .78], old: ['#5a7a9a', GREY, .95], gran: ['#8a5fb0', GREY, .95], baby: ['#8fd4ff', BROWN, .55] };
/** One of the family. A woman has a bun, a girl two tails, the old have glasses. */
const who = (c: Ctx, k: Who, x: number, y: number, r: number, on = true, coat = LOOK[k][0]): void => {
  const [, hair, size] = LOOK[k], s = r * size, col = on ? hair : DIM;
  if (k === 'woman' || k === 'gran') dot(c, x, y - s * 1.15, s * .46, col);
  if (k === 'girl') for (const d of [-1, 1]) dot(c, x + d * s * 1.1, y + s * .1, s * .42, col);
  customer(c, x, y, s, coat, hair, on); if (!on) return;
  glad(c, x, y, s);
  if (k === 'old' || k === 'gran') { c.strokeStyle = INK; c.lineWidth = s * .09; for (const d of [-1, 1]) { c.beginPath(); c.arc(x + d * s * .36, y + s * .08, s * .27, 0, 7); c.stroke(); } }
  if (k === 'man') line(c, INK, s * .1, [x - s * .55, y - s * .5], [x + s * .55, y - s * .5]);
};
const heart = (c: Ctx, x: number, y: number, r: number, col = DOT): void => { dot(c, x - r * .5, y, r * .58, col); dot(c, x + r * .5, y, r * .58, col); c.fillStyle = col; c.beginPath(); c.moveTo(x - r * 1.06, y + r * .2); c.lineTo(x, y + r * 1.25); c.lineTo(x + r * 1.06, y + r * .2); c.fill(); };
/** The fish with which every carrier of the family signed. cut: a small crescent is missing from its tail. */
const fish = (c: Ctx, x: number, y: number, r: number, col: string, cut = false): void => {
  oval(c, x - r * .25, y, r, r * .55, col);
  c.fillStyle = col; c.beginPath(); c.moveTo(x + r * .55, y); c.lineTo(x + r * 1.45, y - r * .72); c.lineTo(x + r * 1.45, y + r * .72); c.fill();
  if (cut) dot(c, x + r * 1.5, y - r * .28, r * .36, PAPER);
  dot(c, x - r * .72, y - r * .12, r * .12, '#ffffff');
};
/** A house with a red roof. */
const house = (c: Ctx, x: number, y: number, w: number, h: number): void => { c.fillStyle = DOT; c.beginPath(); c.moveTo(x - w * .1, y + h * .34); c.lineTo(x + w * .5, y); c.lineTo(x + w * 1.1, y + h * .34); c.fill(); slab(c, x, y + h * .33, w, h * .67, 0, PAPER); };
const door = (c: Ctx, x: number, y: number, w: number, h: number): void => { slab(c, x, y, w, h, w * .1, BROWN); dot(c, x + w * .8, y + h * .55, w * .07, GOLD); };
const bag = (c: Ctx, x: number, y: number, r: number): void => { slab(c, x - r, y, r * 2, r * 1.6, r * .3, BROWN); c.strokeStyle = BROWN; c.lineWidth = r * .25; c.beginPath(); c.arc(x, y, r * .6, Math.PI, 0); c.stroke(); };
const sunny = (c: Ctx, x: number, y: number, r: number): void => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(c, GOLD, r * .22, [x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3], [x + Math.cos(a) * r * 1.75, y + Math.sin(a) * r * 1.75]); } dot(c, x, y, r, GOLD); };
const tree = (c: Ctx, x: number, y: number, r: number): void => { line(c, BROWN, r * .3, [x, y], [x, y + r * 1.6]); dot(c, x, y, r * .8, LEAF); dot(c, x - r * .55, y + r * .35, r * .55, LEAF); dot(c, x + r * .55, y + r * .35, r * .55, LEAF); };
const school = (c: Ctx, x: number, y: number, w: number, h: number): void => { slab(c, x, y + h * .28, w, h * .72, 0, '#f6c65a'); slab(c, x - w * .05, y + h * .2, w * 1.1, h * .12, 2, DOT); for (const i of [.14, .66]) slab(c, x + w * i, y + h * .45, w * .2, h * .2, 2, '#cfeefb'); door(c, x + w * .4, y + h * .62, w * .2, h * .38); text(c, '学校', x + w / 2, y + h * .1, h * .19, INK); };
const lantern = (c: Ctx, x: number, y: number, r: number): void => { line(c, INK, r * .14, [x, y - r * 1.7], [x, y - r]); oval(c, x, y, r, r * .85, DOT); slab(c, x - r * .5, y - r, r, r * .25, 2, GOLD); slab(c, x - r * .5, y + r * .72, r, r * .25, 2, GOLD); };
/** A photograph in a white border, with what draw puts into it. */
const photo = (c: Ctx, x: number, y: number, w: number, h: number, on: boolean, draw: () => void): void => { slab(c, x, y, w, h, h * .03, '#ffffff'); slab(c, x + w * .05, y + h * .06, w * .9, h * .82, 0, on ? '#cfeefb' : '#e6e3ec'); draw(); };

/** The two of a photograph. */
const PAIR: Record<Photo, [Who, Who]> = { fd: ['man', 'girl'], md: ['woman', 'girl'], fs: ['man', 'boy'], pp: ['man', 'woman'] };
const taken = (k: Photo, on: boolean): THREE.Group => scene(`vtkf${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => {
  fill(c, w, h, on ? '#fff0d0' : '#eceaf2'); photo(c, w * .1, h * .06, w * .8, h * .88, on, () => { const [a, b] = PAIR[k]; who(c, a, w * .35, h * .4, h * .15, on); who(c, b, w * .65, b === 'woman' ? h * .4 : h * .5, h * .15, on); });
});
/** A place of the family tree: Grandma on top, and below her whoever is meant. */
const branch = (k: Kin, on: boolean): THREE.Group => scene(`vtkf${k}${on}`, on ? GRASS : FLAT, on ? C.gold : STEEL, (c, w, h) => {
  fill(c, w, h, on ? '#e4f6dc' : '#eceaf2'); const ink = on ? BROWN : DIM, under = k === 'qq' ? .8 : .5;
  who(c, 'gran', w * .2, h * .2, h * .11, on); line(c, ink, h * .025, [w * .2, h * .48], [w * .2, h * .52], [w * under, h * .52], [w * under, h * .57]);
  if (k === 'br') { line(c, ink, h * .025, [w * .33, h * .57], [w * .67, h * .57]); who(c, 'boy', w * .33, h * .7, h * .14, on); who(c, 'boy', w * .67, h * .7, h * .14, on, on ? SKY : DIM); }
  else who(c, k === 'sd' ? 'girl' : k === 'gs' ? 'boy' : 'woman', w * under, h * .72, h * .15, on);
  if (k === 'qq') { house(c, w * .66, h * .06, w * .24, h * .34); }
});
/** A birth card: the year and the month, big enough to be read at a glance, and a fish once it is matched. */
const DATES: Record<Born, [year: string, month: string, col: string]> = { na: ['1956', '5月', '#8a5fb0'], ba: ['1986', '5月', SKY], ay: ['1988', '8月', LEAF], xm: ['2016', '8月', ROSE] };
const birth = (k: Born, on: boolean): THREE.Group => scene(`vtkf${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => {
  const [y, m, col] = DATES[k]; fill(c, w, h, on ? PAPER : PALE); c.strokeStyle = on ? col : DIM; c.lineWidth = h * .035; c.strokeRect(w * .04, h * .05, w * .92, h * .9);
  text(c, y, w * .5, h * .3, h * .34, on ? INK : DIM); text(c, m, on ? w * .34 : w * .5, h * .7, h * .28, on ? DOT : DIM); if (on) fish(c, w * .68, h * .7, h * .13, col);
});
/** A badge: a round brass plate with the carrier's year and fish. */
const badge = (k: Born): THREE.Group => scene(`vtkfbadge${k}`, WOODEN, STEEL, (c, w, h) => {
  const [y, m] = DATES[k]; fill(c, w, h, '#ead9c4'); dot(c, w * .5, h * .52, h * .45, '#b8801c'); dot(c, w * .5, h * .52, h * .39, PAPER); fish(c, w * .48, h * .38, h * .15, INK); text(c, y, w * .5, h * .62, h * .17, INK); text(c, m, w * .5, h * .8, h * .14, DOT);
});
/** A card of the tree: a heading in Chinese, and who is pinned under it. */
const HEAD: Record<'a' | 'b' | 'c' | 'd', [say: string, k: Who]> = { a: ['兄弟', 'boy'], b: ['兄弟', 'girl'], c: ['孙女', 'girl'], d: ['亲戚', 'woman'] };
const card = (k: keyof typeof HEAD): THREE.Group => scene(`vtkfsw${k}`, TILE, BLUE, (c, w, h) => {
  const [say, p] = HEAD[k]; fill(c, w, h, '#fffdf4'); slab(c, w * .04, h * .05, w * .92, h * .3, h * .05, SKY); text(c, say, w * .5, h * .205, h * .23, '#ffffff'); who(c, p, w * .38, h * .58, h * .16); if (k === 'a' || k === 'b') fish(c, w * .72, h * .66, h * .12, GOLD);
});
/** An age in big figures, and a badge that waits for its word. No face: the number is all there is to go by. */
const age = (k: string, n: string): (() => THREE.Group) => () => scene(`vtkfseq${k}`, WOODEN, C.gold, (c, w, h) => {
  fill(c, w, h, '#fff6e4'); slab(c, w * .05, h * .1, w * .5, h * .8, h * .06, SKY); text(c, n, w * .24, h * .5, h * .46, '#ffffff'); text(c, '岁', w * .45, h * .56, h * .24, '#ffffff'); dot(c, w * .77, h * .5, h * .3, '#b8801c'); dot(c, w * .77, h * .5, h * .25, PAPER); text(c, '?', w * .77, h * .52, h * .34, DOT);
});

const MADE: Record<string, () => THREE.Group> = {
  kfhome: () => scene('vtkfhome', GRASS, RED, (c, w, h) => { fill(c, w, h, '#e6f2fb'); house(c, w * .12, h * .04, w * .76, h * .92); who(c, 'man', w * .28, h * .56, h * .13); who(c, 'woman', w * .72, h * .56, h * .13); who(c, 'girl', w * .5, h * .68, h * .13); heart(c, w * .5, h * .38, h * .07); }),
  kfvisit: () => scene('vtkfvisit', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff0d0'); door(c, w * .5, h * .06, w * .3, h * .94); who(c, 'man', w * .58, h * .34, h * .14); who(c, 'woman', w * .84, h * .38, h * .14); who(c, 'girl', w * .18, h * .52, h * .15, true, SKY); bag(c, w * .34, h * .7, h * .08); arrow(c, INK, h * .03, w * .3, h * .46, w * .43, h * .46); }),
  kfdoctor: () => scene('vtkfdoctor', TILE, GREEN, (c, w, h) => { fill(c, w, h, '#dff2ea'); who(c, 'man', w * .34, h * .32, h * .18, true, '#ffffff'); c.strokeStyle = INK; c.lineWidth = h * .022; c.beginPath(); c.arc(w * .34, h * .62, h * .1, 0, Math.PI); c.stroke(); dot(c, w * .34, h * .75, h * .04, '#8a96a8'); slab(c, w * .62, h * .16, w * .3, h * .68, h * .06, '#ffffff'); line(c, DOT, h * .09, [w * .77, h * .34], [w * .77, h * .66]); line(c, DOT, h * .09, [w * .71, h * .5], [w * .83, h * .5]); }),
  kfmum: () => scene('vtkfmum', WOODEN, BLUE, (c, w, h) => { fill(c, w, h, '#ffe6ee'); door(c, w * .56, h * .06, w * .3, h * .94); who(c, 'woman', w * .68, h * .36, h * .15); who(c, 'girl', w * .2, h * .52, h * .15, true, SKY); bag(c, w * .37, h * .7, h * .08); heart(c, w * .45, h * .24, h * .08); }),
  kffdaughter: () => scene('vtkffdaughter', GRASS, C.gold, (c, w, h) => { fill(c, w, h, '#e4f6dc'); who(c, 'man', w * .32, h * .3, h * .17); who(c, 'girl', w * .68, h * .46, h * .17); line(c, '#f3c89c', h * .05, [w * .42, h * .7], [w * .6, h * .76]); heart(c, w * .52, h * .18, h * .1); }),
  kffson: () => scene('vtkffson', GRASS, BLUE, (c, w, h) => { fill(c, w, h, '#e6f2fb'); who(c, 'man', w * .24, h * .3, h * .17); who(c, 'boy', w * .76, h * .46, h * .17); dot(c, w * .5, h * .42, h * .12, '#f08a3a'); line(c, INK, h * .018, [w * .5 - h * .12, h * .42], [w * .5 + h * .12, h * .42]); line(c, INK, h * .018, [w * .5, h * .3], [w * .5, h * .54]); arrow(c, INK, h * .025, w * .36, h * .62, w * .64, h * .62); }),
  kfmdaughter: () => scene('vtkfmdaughter', TILE, RED, (c, w, h) => { fill(c, w, h, '#ffe6ee'); who(c, 'woman', w * .25, h * .34, h * .18); who(c, 'woman', w * .75, h * .45, h * .15, true, ROSE); for (const [x, y] of [[.25, .14], [.75, .27]]) { dot(c, w * x - h * .06, h * y, h * .045, DOT); dot(c, w * x + h * .06, h * y, h * .045, DOT); } text(c, '=', w * .5, h * .4, h * .36, DOT); }),
  kfwalk: () => scene('vtkfwalk', GRASS, GREEN, (c, w, h) => { fill(c, w, h, '#dff2ea'); tree(c, w * .86, h * .3, h * .18); c.fillStyle = '#d0ae86'; c.fillRect(0, h * .84, w, h * .16); who(c, 'woman', w * .24, h * .36, h * .15); who(c, 'boy', w * .54, h * .5, h * .15); line(c, '#f3c89c', h * .045, [w * .32, h * .7], [w * .47, h * .74]); arrow(c, INK, h * .025, w * .62, h * .7, w * .74, h * .7); }),
  kfpickup: () => scene('vtkfpickup', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff0d0'); school(c, w * .55, h * .05, w * .4, h * .9); who(c, 'old', w * .14, h * .38, h * .15); who(c, 'girl', w * .42, h * .54, h * .15); bag(c, w * .5, h * .66, h * .055); line(c, '#f3c89c', h * .045, [w * .21, h * .72], [w * .36, h * .76]); }),
  kfschool: () => scene('vtkfschool', TILE, RED, (c, w, h) => { fill(c, w, h, '#e6f2fb'); school(c, w * .04, h * .05, w * .4, h * .9); who(c, 'boy', w * .57, h * .52, h * .15); who(c, 'gran', w * .83, h * .42, h * .15); heart(c, w * .7, h * .16, h * .08); }),
  kfrelatives: () => scene('vtkfrelatives', WOODEN, RED, (c, w, h) => { fill(c, w, h, '#ffe9c4'); for (const x of [.12, .88]) lantern(c, w * x, h * .24, h * .11); text(c, '春节', w * .5, h * .18, h * .24, DOT); for (const [i, k] of (['old', 'woman', 'man', 'girl'] as const).entries()) who(c, k, w * (.14 + i * .24), h * .55, h * .13); }),
  kfbrothers: () => scene('vtkfbrothers', GRASS, C.gold, (c, w, h) => { fill(c, w, h, '#e4f6dc'); for (const x of [.3, .7]) { who(c, 'boy', w * x, h * .42, h * .2); fish(c, w * x, h * .84, h * .07, GOLD); } text(c, '=', w * .5, h * .42, h * .3, DOT); }),
  kfpals: () => scene('vtkfpals', TILE, BLUE, (c, w, h) => { fill(c, w, h, '#efe6f6'); who(c, 'man', w * .18, h * .4, h * .15); who(c, 'woman', w * .46, h * .42, h * .15); heart(c, w * .32, h * .16, h * .07, GOLD); slab(c, w * .64, h * .12, w * .31, h * .76, h * .06, '#ffffff'); slab(c, w * .64, h * .12, w * .31, h * .2, h * .06, DOT); text(c, '10年', w * .795, h * .62, h * .25, INK); }),
  kfanyage: () => scene('vtkfanyage', WOODEN, GREEN, (c, w, h) => { fill(c, w, h, '#dff2ea'); slab(c, w * .05, h * .04, w * .9, h * .24, h * .05, LEAF); text(c, '报名', w * .5, h * .165, h * .18, '#ffffff'); who(c, 'girl', w * .2, h * .58, h * .14); who(c, 'man', w * .46, h * .5, h * .14); who(c, 'gran', w * .72, h * .54, h * .14); text(c, '岁', w * .9, h * .62, h * .2, INK); cross(c, w * .9, h * .62, h * .11); }),
  kfkids: () => scene('vtkfkids', GRASS, C.gold, (c, w, h) => { fill(c, w, h, '#dff2ea'); sunny(c, w * .9, h * .16, h * .08); c.fillStyle = '#8fc47a'; c.fillRect(0, h * .82, w, h * .18); for (const [x, y, k] of [[.18, .46, 'boy'], [.44, .36, 'girl'], [.72, .5, 'boy']] as const) who(c, k, w * x, h * y, h * .15); dot(c, w * .58, h * .24, h * .1, DOT); }),
  kfteen: () => scene('vtkfteen', WOODEN, BLUE, (c, w, h) => { fill(c, w, h, '#fff0d0'); who(c, 'boy', w * .3, h * .34, h * .22); slab(c, 0, h * .76, w, h * .24, 0, BROWN); for (const s of [-1, 1]) slab(c, w * .3 + s * w * .09 - w * .09, h * .68, w * .18, h * .1, 3, '#ffffff'); dot(c, w * .72, h * .3, h * .15, '#ffe9a0'); slab(c, w * .72 - h * .06, h * .42, h * .12, h * .1, 3, '#8a96a8'); for (let i = 0; i < 6; i++) { const a = -Math.PI + i * Math.PI / 5; line(c, GOLD, h * .025, [w * .72 + Math.cos(a) * h * .2, h * .3 + Math.sin(a) * h * .2], [w * .72 + Math.cos(a) * h * .27, h * .3 + Math.sin(a) * h * .27]); } }),
  kfyouth: () => scene('vtkfyouth', TILE, RED, (c, w, h) => { fill(c, w, h, '#cfeefb'); for (const [x, top, col] of [[.56, .3, '#7a9ad8'], [.71, .14, '#8a7ab8'], [.86, .4, '#5a7ab0']] as const) { slab(c, w * x, h * top, w * .12, h * (.92 - top), 2, col); for (let y = top + .06; y < .84; y += .12) slab(c, w * (x + .035), h * y, w * .05, h * .06, 0, '#ffe9a0'); } who(c, 'man', w * .14, h * .34, h * .16); who(c, 'woman', w * .36, h * .38, h * .16); bag(c, w * .25, h * .74, h * .09); }),
  kfmiddle: () => scene('vtkfmiddle', WOODEN, GREEN, (c, w, h) => { fill(c, w, h, '#e4f6dc'); who(c, 'man', w * .3, h * .3, h * .18, true, '#5a7a9a'); for (const s of [-1, 1]) line(c, GREY, h * .035, [w * .3 + s * h * .2, h * .24], [w * .3 + s * h * .17, h * .34]); slab(c, w * .18, h * .62, w * .24, h * .28, 4, '#c98a4a'); who(c, 'gran', w * .76, h * .44, h * .15); heart(c, w * .55, h * .28, h * .09); }),
  kfelders: () => scene('vtkfelders', GRASS, C.gold, (c, w, h) => { fill(c, w, h, '#ffe9c4'); sunny(c, w * .85, h * .18, h * .1); tree(c, w * .1, h * .36, h * .15); c.fillStyle = '#d0ae86'; c.fillRect(0, h * .84, w, h * .16); who(c, 'old', w * .36, h * .42, h * .15); who(c, 'gran', w * .64, h * .44, h * .15); line(c, BROWN, h * .03, [w * .76, h * .62], [w * .8, h * .92]); arrow(c, INK, h * .025, w * .44, h * .16, w * .6, h * .16); }),
  kfbaby: () => scene('vtkfbaby', TILE, RED, (c, w, h) => { fill(c, w, h, '#ffe6ee'); who(c, 'woman', w * .28, h * .3, h * .18); slab(c, w * .26, h * .58, w * .24, h * .2, h * .08, '#ffffff'); who(c, 'baby', w * .42, h * .56, h * .17); slab(c, w * .62, h * .14, w * .32, h * .66, h * .06, '#ffffff'); slab(c, w * .62, h * .14, w * .32, h * .2, h * .06, DOT); text(c, '上个月', w * .78, h * .6, h * .16, INK); }),
  kfswa: () => card('a'), kfswb: () => card('b'), kfswc: () => card('c'), kfswd: () => card('d'),
  kfbadgena: () => badge('na'), kfbadgeba: () => badge('ba'), kfbadgeay: () => badge('ay'), kfbadgexm: () => badge('xm'),
  kftail: () => scene('vtkftail', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, PAPER); fish(c, w * .4, h * .5, h * .3, INK, true); c.strokeStyle = DOT; c.lineWidth = h * .025; c.beginPath(); c.arc(w * .4 + h * .45, h * .42, h * .15, 0, 7); c.stroke(); text(c, '小满', w * .82, h * .82, h * .17, DOT); }),
  kfseqa: age('a', '15'), kfseqb: age('b', '25'), kfseqc: age('c', '45'), kfseqd: age('d', '70'),
  // The photograph of two that both sides tell about.
  kfintro: () => scene('vtkfintro', WOODEN, BLUE, (c, w, h) => { fill(c, w, h, '#fff0d0'); photo(c, w * .12, h * .06, w * .76, h * .88, true, () => { who(c, 'gran', w * .36, h * .38, h * .16); who(c, 'girl', w * .63, h * .52, h * .16); }); }),
  kftree: () => scene('vtkftree', GRASS, GREEN, (c, w, h) => { fill(c, w, h, '#e4f6dc'); who(c, 'gran', w * .5, h * .14, h * .09); line(c, BROWN, h * .022, [w * .5, h * .37], [w * .5, h * .4], [w * .25, h * .4], [w * .25, h * .46]); line(c, BROWN, h * .022, [w * .5, h * .4], [w * .75, h * .4], [w * .75, h * .46]); who(c, 'man', w * .25, h * .54, h * .09); who(c, 'woman', w * .75, h * .54, h * .09); for (const [x, p] of [[.13, 'boy'], [.37, 'boy'], [.63, 'girl'], [.87, 'boy']] as const) who(c, p, w * x, h * .82, h * .09); }),
  kfthree: () => scene('vtkfthree', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#ead9c4'); for (const [i, k] of (['gran', 'man', 'girl'] as const).entries()) { who(c, k, w * (.2 + i * .3), h * .24, h * .13); fish(c, w * (.19 + i * .3), h * .78, h * .11 * (1 - i * .12), INK, i === 2); } }),
  kfnote: () => scene('vtkfnote', WOODEN, RED, (c, w, h) => { fill(c, w, h, DOT); c.strokeStyle = GOLD; c.lineWidth = h * .04; c.strokeRect(w * .05, h * .07, w * .9, h * .86); text(c, '星期六', w * .5, h * .34, h * .26, GOLD); text(c, '请来吃饭', w * .5, h * .68, h * .24, '#ffffff'); }),
  kfspare: () => scene('vtkfspare', TILE, FLAT, (c, w, h) => { fill(c, w, h, PALE); photo(c, w * .16, h * .08, w * .68, h * .84, false, () => text(c, '?', w * .5, h * .5, h * .5, DIM)); }),
  kfoops: () => scene('vtkfoops', WOODEN, FLAT, (c, w, h) => { fill(c, w, h, '#fff0d0'); c.save(); c.translate(w * .5, h * .52); c.rotate(2.9); photo(c, -w * .3, -h * .36, w * .6, h * .72, false, () => { text(c, '?', 0, -h * .02, h * .36, DIM); }); c.restore(); text(c, '！', w * .9, h * .22, h * .3, DOT); }),
};
for (const k of ['fd', 'md', 'fs', 'pp'] as const) { MADE[`kfq${k}`] = () => taken(k, false); MADE[`kfl${k}`] = () => taken(k, true); }
for (const k of ['sd', 'gs', 'br', 'qq'] as const) { MADE[`kfq${k}`] = () => branch(k, false); MADE[`kfl${k}`] = () => branch(k, true); }
for (const k of ['na', 'ba', 'ay', 'xm'] as const) { MADE[`kfq${k}`] = () => birth(k, false); MADE[`kfl${k}`] = () => birth(k, true); }

/** The model of a thing of Stage 71, or null when the thing is of another stage. */
export const familyProp = (what: string): THREE.Group | null => MADE[what]?.() ?? null;
