// The street that unrolls at lunchtime (Stage 24, design/stage-24-plan.md): a cook's noodle as long as the road, cloth in four colours,
// the window of a restaurant, and one long bowl. Every colour has a picture of its own in the cloth, so nobody needs to see colours:
// snowflakes on white, moon and stars on black, hearts on red, leaves on green. No picture carries the word it stands for.
import * as THREE from 'three';
import { FONT } from '../fonts';
import { C, G, M, bake, ball, box, canvasTex, cone, geo, lanternOn, mat, ring, roofGeo, tube, wire } from './models';

export type Hue = 'white' | 'black' | 'red' | 'green';
export type NoodleProp =
  | `swatch${Hue}` | 'swatches' | 'palette' | 'longnoodle' | 'mallfront' | 'pantsmine' | `${'pantsone' | 'pantstwo'}${'' | Hue}` | 'pantstangled' | 'pantsfree' | 'noodleend'
  | 'noodleshop' | 'nomeat' | 'meat' | 'fish' | 'redtea' | 'greentea' | 'coffee' | 'milktea' | 'milkandtea' | 'trayfishgreen' | 'trayfishcoffee' | 'traymeatmilk' | 'traymeatgreen' | 'hatch' | 'hatchshut'
  | 'eitheror' | 'teaorwater' | 'endlessroad' | 'flowertable' | 'flowerwhite' | 'booktable' | 'undertable' | 'goodeatery' | 'shortbowl' | 'longbowl' | 'bowllongred' | 'bowllongwhite' | 'bowlshortred' | 'ricered' | 'bowbowl' | 'coveredbowl' | 'watch';

const NOODLE = 0xffe08a, BOWL = 0xd8342b, PLATE = 0xe8eef6, SKIN = 0xf6c49a, SOUP = 0xc98a3a, WALL = 0xf3dcb0, WOOD = 0x9a6236, MEAT = 0xa04a2c, FISH = 0x5f9fc8;
const HUES: Record<Hue, [string, string]> = { white: ['#fbfaf4', '#8fb4d8'], black: ['#2b2630', '#ffe08a'], red: ['#d8342b', '#ffd2c4'], green: ['#3f9a55', '#c9efb0'] };
type Pen = CanvasRenderingContext2D;
/** The small picture that goes with a colour. */
const motif: Record<Hue, (c: Pen, x: number, y: number, r: number) => void> = {
  white(c, x, y, r) { c.lineWidth = r * .22; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.beginPath(); c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); } },
  black(c, x, y, r) { c.beginPath(); c.arc(x, y, r * .85, .6, 5); c.quadraticCurveTo(x - r * .3, y, x + r * .7, y + r * .48); c.fill(); c.beginPath(); c.arc(x + r * .75, y - r * .5, r * .2, 0, 7); c.fill(); },
  red(c, x, y, r) { c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.7, y - r * .2, x - r * .7, y - r * 1.3, x, y - r * .35); c.bezierCurveTo(x + r * .7, y - r * 1.3, x + r * 1.7, y - r * .2, x, y + r); c.fill(); },
  green(c, x, y, r) { c.beginPath(); c.moveTo(x - r, y + r * .7); c.quadraticCurveTo(x - r * .8, y - r, x + r, y - r * .8); c.quadraticCurveTo(x + r * .9, y + r * .9, x - r, y + r * .7); c.fill(); },
};
const woven = (h: Hue): THREE.MeshToonMaterial => mat(0xffffff, { k: `weave${h}`, side: THREE.DoubleSide, map: geo(`weavetex${h}`, () => canvasTex(256, 256, c => {
  c.fillStyle = HUES[h][0]; c.fillRect(0, 0, 256, 256); c.fillStyle = c.strokeStyle = HUES[h][1]; c.lineCap = 'round'; for (const [x, y] of [[64, 64], [192, 64], [64, 192], [192, 192]]) motif[h](c, x, y, 36);
})) });
const leaf = (g: THREE.Object3D, id: string, w: number, h: number, draw: (c: Pen, w: number, h: number) => void, x: number, y: number, z: number, rx = 0): void => {
  M(g, geo(`noodleleaf${w}/${h}`, () => new THREE.PlaneGeometry(w, h)), mat(0xffffff, { k: `noodle${id}`, map: canvasTex(Math.round(w * 256), Math.round(h * 256), draw) }), x, y, z, rx).castShadow = false;
};
/** A question mark on a round sign: somebody may choose. */
const ask = (g: THREE.Object3D, x: number, y: number, z: number): void => { M(g, tube(.27, .27, .07, 24), C.gold, x, y, z, Math.PI / 2); leaf(g, 'ask', .36, .36, (c, w, h) => { c.fillStyle = '#f2b32c'; c.fillRect(0, 0, w, h); c.fillStyle = '#5a1020'; c.font = `800 ${Math.round(h * .95)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', w / 2, h * .54); }, x, y, z + .045); };
/** The golden one, who says the line, with a speech bubble. */
function speaker(g: THREE.Object3D, x: number, y: number, z: number, good = false): void {
  const gold = mat(0xffc23a, { glow: .35 }); M(g, tube(.12, .2, .5, 14), gold, x, y + .25, z); M(g, ball(.17, 14), SKIN, x, y + .64, z);
  M(g, ball(.3, 18), 0xffffff, x + .3, y + 1.2, z, 0, 0, 0, [1.15, .8, .4]); M(g, cone(.09, .26, 8), 0xffffff, x + .12, y + .95, z, 0, 0, 2.6);
  if (good) { M(g, box(.09, .12, .05), C.jade, x + .2, y + 1.15, z + .13); M(g, box(.2, .15, .05), 0xffc23a, x + .34, y + 1.15, z + .13); M(g, box(.08, .2, .05), 0xffc23a, x + .3, y + 1.27, z + .13, 0, 0, -.2); } // a thumb up
  else for (const d of [-.14, 0, .14]) M(g, ball(.04, 8), C.ink, x + .3 + d, y + 1.2, z + .12);
}
const table = (g: THREE.Object3D, w = 1.4): void => { M(g, box(w, .1, .95), C.wood, 0, .7, 0); for (const s of [-1, 1]) for (const z of [-.36, .36]) M(g, box(.09, .68, .09), C.dark, s * (w / 2 - .1), .34, z); };
const round = (g: THREE.Object3D): void => { M(g, tube(.66, .66, .1, 24), C.wood, 0, .7, 0); M(g, tube(.1, .28, .7, 12), C.dark, 0, .35, 0); };

// ---- Cloth ---------------------------------------------------------------------------------------------------------------------
/** A square of cloth on a wooden stand. */
function swatch(h: Hue): THREE.Group { const g = new THREE.Group(); M(g, box(1.5, .1, .7), C.dark, 0, .05, 0); for (const s of [-1, 1]) M(g, tube(.05, .06, 1.9, 8), WOOD, s * .72, .95, 0); M(g, tube(.05, .05, 1.6, 8), C.gold, 0, 1.84, 0, 0, 0, Math.PI / 2); M(g, box(1.24, 1.42, .06), woven(h), 0, 1.1, .02); return g; }
function rack(): THREE.Group {
  const g = new THREE.Group(); M(g, tube(.05, .05, 5.2, 8), C.gold, 0, 2, 0, 0, 0, Math.PI / 2); for (const x of [-2.6, 2.6]) M(g, tube(.06, .08, 2, 8), WOOD, x, 1, 0);
  (['white', 'black', 'red', 'green'] as const).forEach((h, i) => M(g, box(1.05, 1.2, .06), woven(h), (i - 1.5) * 1.22, 1.36, 0)); return g;
}
/** A pair of trousers whose waist is at y. */
function trousers(g: THREE.Object3D, x: number, y: number, z: number, k: number, m: THREE.Material | number): void {
  M(g, box(.62 * k, .3 * k, .3 * k), m, x, y - .15 * k, z); for (const s of [-1, 1]) M(g, tube(.16 * k, .2 * k, .95 * k, 14), m, x + s * .17 * k, y - .7 * k, z, 0, 0, s * .07); M(g, box(.66 * k, .08 * k, .33 * k), C.gold, x, y, z);
}
const BLUE = 0x3f6fa8;
/** One or two pairs on a rail. */
function rail(n: 1 | 2, h?: Hue): THREE.Group {
  const g = new THREE.Group(), w = n * .95 + .2; M(g, tube(.045, .045, w + .2, 8), C.gold, 0, 1.75, 0, 0, 0, Math.PI / 2); for (const s of [-1, 1]) { M(g, tube(.05, .06, 1.75, 8), WOOD, s * w / 2, .87, 0); M(g, box(.1, .08, .7), C.dark, s * w / 2, .04, 0); }
  for (let i = 0; i < n; i++) trousers(g, (i - (n - 1) / 2) * .9, 1.6, .02, 1.05, h ? woven(h) : BLUE); return g;
}
/** The noodle, thick as a rope, through these points. */
const strand = (g: THREE.Object3D, id: string, pts: number[][], r = .06): void => { M(g, wire(`noodle${id}`, pts, r), NOODLE, 0, 0, 0); };
const coil = (g: THREE.Object3D, x: number, y: number, z: number, k = 1): void => { for (const [r, h] of [[.42, 0], [.34, .1], [.25, .19], [.15, .27]]) M(g, ring(r * k, .06, 26), NOODLE, x, y + .07 + h * k, z, Math.PI / 2 + h * .3, h); };

// ---- Food and drink ------------------------------------------------------------------------------------------------------------
const plate = (g: THREE.Object3D, x: number, y: number, z: number, k = 1): void => { M(g, tube(.6 * k, .42 * k, .08, 26), PLATE, x, y, z); M(g, ring(.6 * k, .022, 26), C.blue, x, y + .04, z, Math.PI / 2); };
/** Ribs and a leg on a plate. */
function meat(g: THREE.Object3D, x: number, y: number, z: number, k = 1): void { plate(g, x, y, z, k); M(g, ball(.27 * k, 16), MEAT, x - .14 * k, y + .2 * k, z, 0, 0, .3, [1.25, .9, 1]); M(g, tube(.045 * k, .045 * k, .4 * k, 8), 0xfff6e0, x + .26 * k, y + .33 * k, z, 0, 0, -1.1); for (const d of [-1, 1]) M(g, ball(.075 * k, 10), 0xfff6e0, x + .45 * k, y + (.42 + d * .04) * k, z + d * .04 * k); M(g, box(.36 * k, .13 * k, .24 * k), 0x7d3420, x + .06 * k, y + .13 * k, z + .32 * k, 0, .3); }
/** A whole fish on a plate. */
function fish(g: THREE.Object3D, x: number, y: number, z: number, k = 1): void { plate(g, x, y, z, k * 1.08); M(g, ball(.3 * k, 18), FISH, x - .05 * k, y + .2 * k, z, 0, 0, 0, [1.55, .72, .5]); M(g, cone(.23 * k, .32 * k, 4), FISH, x + .5 * k, y + .22 * k, z, 0, 0, Math.PI / 2, [1, 1, .35]); M(g, cone(.13 * k, .22 * k, 4), 0x3f7a9a, x - .05 * k, y + .44 * k, z, 0, 0, -.4, [1, 1, .4]); M(g, ball(.05 * k, 10), 0xffffff, x - .34 * k, y + .27 * k, z + .11 * k); M(g, ball(.028 * k, 8), C.ink, x - .35 * k, y + .275 * k, z + .15 * k); for (const d of [0, .16, .32]) M(g, ring(.09 * k, .014, 12), 0xcfe8f4, x + (d - .16) * k, y + .2 * k, z + .14 * k); M(g, ball(.1 * k, 10), 0x5fa85a, x + .1 * k, y + .08, z + .4 * k, 0, 0, 0, [1.5, .5, .7]); }
type Cup = 'redtea' | 'greentea' | 'coffee' | 'milktea';
/** Four drinks, each in a cup of its own shape. */
function cup(g: THREE.Object3D, what: Cup, x: number, y: number, z: number, k = 1): void {
  const o = G(g, x, y, z); o.scale.setScalar(k);
  if (what === 'redtea') { M(o, tube(.36, .24, .3, 20), PLATE, 0, .2, 0); M(o, tube(.32, .32, .02, 20), 0xa8321c, 0, .355, 0); M(o, tube(.42, .3, .05, 22), PLATE, 0, .03, 0); M(o, ring(.12, .03, 14), PLATE, .42, .2, 0); M(o, box(.015, .3, .015), 0xffffff, -.3, .32, .24, .3); M(o, box(.16, .2, .02), C.verm, -.3, .16, .38); }
  if (what === 'greentea') { M(o, tube(.3, .25, .46, 20), C.jade, 0, .24, 0); M(o, tube(.27, .27, .02, 20), 0xb9d96a, 0, .475, 0); for (const [a, r] of [[0, .3], [1.9, -.4]]) M(o, ball(.13, 10), 0x4f9a3a, Math.sin(a) * .1, .52, Math.cos(a) * .08, r, a, 0, [1.7, .35, .8]); }
  if (what === 'coffee') { M(o, tube(.3, .3, .5, 22), 0x5a3420, 0, .27, 0); M(o, ring(.17, .045, 16), 0x5a3420, .36, .28, 0); M(o, tube(.27, .27, .02, 20), 0x2e1a10, 0, .53, 0); for (const [a, b] of [[-.42, .3], [-.2, .46], [.12, .48]]) M(o, ball(.08, 10), 0x4a2412, a, .05, b, 0, .5, 0, [1.4, .7, 1]); }
  if (what === 'milktea') { M(o, tube(.31, .23, .72, 22), 0xe0b88a, 0, .38, 0); M(o, tube(.34, .34, .06, 22), 0xffffff, 0, .76, 0); M(o, tube(.045, .045, .62, 10), C.verm, .08, 1, 0, 0, 0, -.16); for (let i = 0; i < 9; i++) { const a = i * .7; M(o, ball(.055, 8), 0x2e1a10, Math.sin(a) * .235, .12 + (i % 3) * .1, Math.cos(a) * .235); } }
}
const drink = (what: Cup) => (): THREE.Group => { const g = new THREE.Group(); round(g); cup(g, what, 0, .75, 0, 1.25); return g; };
/** One dish and one drink on a tray. */
const tray = (dish: 'meat' | 'fish', what: Cup) => (): THREE.Group => { const g = new THREE.Group(); table(g, 1.9); M(g, box(1.8, .07, .9), C.verm, 0, .79, 0); (dish === 'meat' ? meat : fish)(g, -.36, .87, 0, .78); cup(g, what, .6, .83, .08, .8); return g; };
const bowl = (g: THREE.Object3D, y: number, k = 1): void => { M(g, tube(.5 * k, .28 * k, .34 * k, 24), BOWL, 0, y + .17 * k, 0); M(g, ring(.5 * k, .025, 26), C.gold, 0, y + .34 * k, 0, Math.PI / 2); M(g, tube(.45 * k, .45 * k, .03, 24), SOUP, 0, y + .32 * k, 0); for (const [x, z, r] of [[0, 0, .33], [.1, .06, .22], [-.1, .02, .24]]) M(g, ring(r * k, .035, 22), NOODLE, x * k, y + (.36 + r * .1) * k, z * k, Math.PI / 2 + x); };
/** One noodle that hangs over the edge of the bowl, runs down the table and away along the ground. */
const trail = (g: THREE.Object3D): void => strand(g, 'trail', [[.1, 1.16, .1], [.42, 1.2, .2], [.6, .95, .36], [.62, .4, .58], [.5, .07, .75], [-.2, .06, .95], [-.8, .06, .75], [-.95, .06, 1.1], [-.2, .06, 1.3], [.9, .06, 1.12]], .08);
/** A flower in a small vase. */
function flower(g: THREE.Object3D, x: number, y: number, z: number, h: 'red' | 'white', k = 1): void { const o = G(g, x, y, z); o.scale.setScalar(k); M(o, tube(.09, .14, .3, 14), C.blue, 0, .15, 0); M(o, tube(.02, .02, .4, 6), 0x3f8a4a, 0, .46, 0); M(o, ball(.09, 8), 0x3f8a4a, .1, .42, 0, 0, 0, .5, [1.5, .4, .8]); for (let i = 0; i < 6; i++) { const a = i * 1.047; M(o, ball(.1, 10), h === 'red' ? C.verm : 0xffffff, Math.cos(a) * .13, .72 + Math.sin(a) * .13, .02, 0, 0, a, [1.15, .8, .5]); } M(o, ball(.08, 10), C.gold, 0, .72, .07); }
const served = (long: boolean, h: 'red' | 'white') => (): THREE.Group => { const g = new THREE.Group(); table(g, 1.7); const b = G(g, -.2, 0, 0); bowl(b, .75, .95); if (long) trail(b); flower(g, .6, .75, -.1, h, 1.15); return g; };
/** The front of a restaurant: a bowl with chopsticks over the door. */
function eatery(g: THREE.Object3D, x = 0, k = 1): void {
  const o = G(g, x, 0, 0); o.scale.setScalar(k); M(o, box(2, .1, 1.1), 0xc89a62, 0, .05, 0); M(o, box(1.8, 1.25, .8), WALL, 0, .72, -.1); M(o, roofGeo(1.1, 2.1, .42), 0x3f7a5a, 0, 1.34, -.1, 0, Math.PI / 2);
  M(o, box(.5, .82, .06), 0x7a3a22, -.5, .51, .32); M(o, box(.8, .5, .05), mat(0xffd35a, { glow: .6 }), .38, .78, .32); for (const d of [.2, .56]) M(o, tube(.1, .06, .1, 14), BOWL, d, .6, .4); M(o, box(.9, .07, .24), WOOD, .38, .52, .42);
  M(o, tube(.36, .18, .26, 20), BOWL, 0, 1.72, .34); M(o, ball(.32, 18), 0xffffff, 0, 1.85, .34, 0, 0, 0, [1, .4, 1]); for (const d of [.12, .24]) M(o, tube(.02, .026, .8, 6), C.dark, d, 2.15, .36, 0, 0, -.5); lanternOn(o, -.84, 1.28, .44); lanternOn(o, .84, 1.28, .44);
}
/** The window through which the cook hands things out to the bus. */
function hatch(open: boolean): THREE.Group {
  const g = new THREE.Group(); M(g, box(3.4, 2.6, .3), WALL, 0, 1.3, 0); M(g, box(3.7, .16, .9), 0x3f7a5a, 0, 2.66, .2, .16); M(g, box(2.3, 1.3, .1), C.dark, 0, 1.55, .12); M(g, box(2.5, .12, .6), WOOD, 0, .92, .34);
  if (open) { M(g, box(2.1, 1.12, .06), mat(0xffd35a, { glow: .6 }), 0, 1.56, .16); for (const x of [-.7, 0, .7]) M(g, tube(.13, .1, .3, 12), [BOWL, PLATE, C.jade][Math.round(x / .7) + 1], x, 1.13, .4); }
  else { for (let i = 0; i < 6; i++) M(g, box(2.1, .16, .08), i % 2 ? 0xb98a50 : 0xa87a42, 0, 1.06 + i * .2, .19); M(g, ball(.06, 10), C.gold, 0, 1.12, .27); }
  return g;
}
const both = (left: (g: THREE.Group) => void, right: (g: THREE.Group) => void) => (): THREE.Group => { const g = new THREE.Group(); table(g, 2.1); left(G(g, -.6, 0, 0) as THREE.Group); right(G(g, .6, 0, 0) as THREE.Group); ask(g, 0, 1.75, .1); return g; };
const riceBowl = (g: THREE.Object3D, k = 1): void => { M(g, tube(.44 * k, .24 * k, .3 * k, 22), PLATE, 0, .75 + .15 * k, 0); M(g, ring(.44 * k, .022, 24), C.blue, 0, .75 + .3 * k, 0, Math.PI / 2); M(g, ball(.4 * k, 20), 0xffffff, 0, .75 + .28 * k, 0, 0, 0, 0, [1, .7, 1]); };

const HUED = ['white', 'black', 'red', 'green'] as const;
const MADE = {
  ...Object.fromEntries(HUED.flatMap(h => [[`swatch${h}`, () => swatch(h)], [`pantsone${h}`, () => rail(1, h)], [`pantstwo${h}`, () => rail(2, h)]])),
  pantsone: () => rail(1), pantstwo: () => rail(2), swatches: () => rack(),
  /** Which colour? Somebody asks, before a fan of all four. */
  palette() { const g = new THREE.Group(); M(g, box(1.9, .1, .9), C.dark, 0, .05, 0); HUED.forEach((h, i) => { const a = (i - 1.5) * .42, o = G(g, .25, .15, -.05 + i * .03); o.rotation.z = -a; M(o, box(.44, 1.25, .04), woven(h), 0, .8, 0); }); speaker(g, -.72, .1, .3); ask(g, .25, 1.75, .2); return g; },
  longnoodle() { const g = new THREE.Group(); strand(g, 'road', [[-7, .07, .6], [-5, .07, -.4], [-3.2, .07, .5], [-1.4, .07, -.3], [.4, .07, .5], [2.2, .07, -.3], [4, .07, .5], [5.8, .07, -.3], [7.4, .07, .5]], .14); return g; },
  noodleend() { const g = new THREE.Group(); coil(g, 0, 0, 0, 1.5); strand(g, 'tip', [[.6, .08, .1], [.95, .1, .35], [1.2, .5, .3], [1.05, .8, .1]], .07); return g; },
  mallfront() {
    const g = new THREE.Group(); M(g, box(2.2, .1, 1.2), 0xc9c4d8, 0, .05, 0); [0x5a8fb8, 0x6aa0c8, 0x7ab0d4].forEach((col, i) => { const w = 2 - i * .22, y = .1 + i * .62; M(g, box(w, .6, .86), col, 0, y + .3, -.1); M(g, box(w + .1, .06, .96), 0xf4f7fa, 0, y + .61, -.1); if (i) for (let k = 0; k < 4; k++) M(g, box(w * .17, .36, .04), mat(0xffe9b0, { glow: .5 }), (k - 1.5) * w * .23, y + .3, .34); });
    M(g, box(.7, .5, .06), 0xe8f6ff, 0, .36, .35); M(g, box(.03, .5, .08), 0x3a5a78, 0, .36, .36); for (const s of [-1, 1]) M(g, box(.42, .34, .05), mat(0xffd35a, { glow: .6 }), s * .68, .36, .34);
    M(g, box(.42, .4, .16), C.verm, 0, 2.24, .1); M(g, ring(.12, .028, 14), C.gold, 0, 2.46, .1); return g; // a shopping bag on the roof
  },
  pantsmine() { const g = new THREE.Group(); M(g, box(1.8, .1, .9), C.dark, 0, .05, 0); speaker(g, -.5, .1, .1); trousers(g, .42, 1.3, .12, 1, BLUE); for (const y of [1.18, 1.24]) M(g, tube(.045, .045, .6, 8), 0xffc23a, -.12, y - .5, .16, 0, 0, -1.05); M(g, ball(.08, 10), SKIN, .12, .9, .2); return g; },
  pantstangled() { const g = rail(1, 'green'); strand(g, 'tangle', [[-1.6, .07, .7], [-.7, .07, .6], [-.2, .5, .32], [.35, .8, .3], [.1, 1.1, .32], [-.35, .75, .3], [.1, .35, .32], [.55, .1, .5]], .07); return g; },
  pantsfree() { const g = rail(1, 'green'); coil(g, 1.35, 0, .4, 1.1); strand(g, 'loose', [[.2, .2, .2], [.3, .08, .45], [.7, .07, .6], [.95, .1, .4]], .06); return g; },
  noodleshop() { const g = new THREE.Group(); eatery(g); return g; },
  goodeatery() { const g = new THREE.Group(); eatery(g, .35, .88); speaker(g, -.95, 0, .55, true); return g; },
  /** The golden one pushes a dish away. */
  nomeat() { const g = new THREE.Group(); table(g, 1.7); meat(g, .35, .8, 0, .95); speaker(g, -.62, .62, .1); M(g, tube(.05, .05, .5, 8), 0xffc23a, -.36, .98, .2, 0, 0, -1.25); const x = G(g, .38, 1.62, .1); for (const s of [-1, 1]) M(x, box(.62, .13, .06), C.verm, 0, 0, 0, 0, 0, s * .785); return g; },
  meat() { const g = new THREE.Group(); round(g); meat(g, 0, .8, 0, 1.05); return g; }, fish() { const g = new THREE.Group(); round(g); fish(g, 0, .8, 0, 1.05); return g; },
  redtea: drink('redtea'), greentea: drink('greentea'), coffee: drink('coffee'), milktea: drink('milktea'),
  /** Pigsy's idea of milk tea: a glass of milk, and a pot of tea. */
  milkandtea() { const g = new THREE.Group(); table(g, 1.9); M(g, tube(.24, .19, .6, 18), 0xffffff, -.5, 1.06, 0); M(g, tube(.25, .25, .03, 18), PLATE, -.5, 1.37, 0); M(g, ball(.34, 18), C.jade, .4, 1.05, 0, 0, 0, 0, [1.1, .85, 1]); M(g, cone(.09, .4, 10), C.jade, .86, 1.14, 0, 0, 0, -.9); M(g, ring(.17, .04, 14), C.jade, .04, 1.08, 0); M(g, ball(.07, 10), C.gold, .4, 1.38, 0); for (const s of [0, Math.PI / 2]) M(g, box(.28, .07, .06), C.ink, -.06, 1.62, 0, 0, 0, s); return g; },
  trayfishgreen: tray('fish', 'greentea'), trayfishcoffee: tray('fish', 'coffee'), traymeatmilk: tray('meat', 'milktea'), traymeatgreen: tray('meat', 'greentea'), hatch: () => hatch(true), hatchshut: () => hatch(false),
  eitheror: both(g => { bowl(g, .75, .8); }, g => riceBowl(g, .9)),
  teaorwater: both(g => { M(g, ball(.3, 18), C.jade, 0, 1.02, 0, 0, 0, 0, [1.1, .85, 1]); M(g, cone(.08, .36, 10), C.jade, .38, 1.1, 0, 0, 0, -.9); M(g, ball(.06, 10), C.gold, 0, 1.31, 0); }, g => { M(g, tube(.22, .18, .5, 18), 0xd8f0fa, 0, 1.01, 0); M(g, tube(.2, .2, .03, 18), C.water, 0, 1.22, 0); }),
  /** A road that winds away over the hills until it is only a line. */
  endlessroad() { const g = new THREE.Group(); M(g, box(2.2, .1, 1.1), 0x7fae58, 0, .05, 0); M(g, box(2.2, 1.7, .08), 0xbfe3f2, 0, .95, -.5); for (const [x, y, r] of [[-.7, .35, .62], [.75, .3, .7], [0, .5, .6]]) M(g, ball(r, 16), 0x6fa05a, x, y, -.42, 0, 0, 0, [1.1, 1, .2]); leaf(g, 'endlessroad', 2, 1.5, (c, w, h) => { c.fillStyle = '#bfe3f2'; c.fillRect(0, 0, w, h); c.fillStyle = '#7fae58'; c.fillRect(0, h * .3, w, h); c.strokeStyle = '#5c5b6e'; c.lineCap = 'round'; const p: [number, number][] = [[.5, 1], [.15, .86], [.8, .72], [.24, .6], [.7, .5], [.36, .42], [.6, .36], [.5, .31]]; p.slice(1).forEach(([x, y], i) => { c.lineWidth = 62 * (1 - i / 8.2); c.beginPath(); c.moveTo(p[i][0] * w, p[i][1] * h); c.lineTo(x * w, y * h); c.stroke(); }); }, 0, .92, -.2); return g; },
  flowertable() { const g = new THREE.Group(); table(g, 1.5); flower(g, 0, .75, 0, 'red', 1.5); return g; }, flowerwhite() { const g = new THREE.Group(); table(g, 1.5); flower(g, 0, .75, 0, 'white', 1.5); return g; },
  undertable() { const g = new THREE.Group(); table(g, 1.7); M(g, ball(.36, 16), 0xf28fae, 0, .08, .1, 0, 0, 0, [1.3, .25, .8]); return g; }, // nothing but a cushion
  booktable() { const g = new THREE.Group(); table(g, 1.5); M(g, box(.66, .14, .5), C.blue, 0, .83, 0, 0, .2); M(g, box(.6, .1, .51), 0xfff6e0, .03, .83, .01, 0, .2); return g; },
  shortbowl() { const g = new THREE.Group(); round(g); M(g, tube(.5, .28, .34, 24), BOWL, 0, .92, 0); M(g, tube(.45, .45, .03, 24), SOUP, 0, 1.08, 0); for (let i = 0; i < 9; i++) { const a = i * 2.4; M(g, tube(.035, .035, .16, 8), NOODLE, Math.sin(a) * .26, 1.12, Math.cos(a) * .26, Math.PI / 2, 0, a); } return g; }, // cut into crumbs
  longbowl() { const g = new THREE.Group(); round(g); bowl(g, .75); trail(g); return g; },
  bowllongred: served(true, 'red'), bowllongwhite: served(true, 'white'), bowlshortred: served(false, 'red'),
  ricered() { const g = new THREE.Group(); table(g, 1.7); riceBowl(G(g, -.2, 0, 0), 1.05); flower(g, .6, .75, -.1, 'red', 1.15); return g; },
  /** The cook ties the end of the noodle into a bow. */
  bowbowl() { const g = new THREE.Group(); round(g); bowl(g, .75, 1.05); for (const s of [-1, 1]) { M(g, ring(.24, .06, 20), NOODLE, s * .27, 1.55, .1, 0, s * .3, 0, [1.15, .8, 1]); M(g, tube(.055, .055, .36, 8), NOODLE, s * .12, 1.28, .12, 0, 0, s * .35); } M(g, ball(.1, 12), NOODLE, 0, 1.5, .14); flower(g, .5, .75, -.32, 'red', .9); return g; },
  coveredbowl() { const g = new THREE.Group(); M(g, tube(.62, .34, .42, 26), BOWL, 0, .23, 0); M(g, ring(.62, .035, 28), C.gold, 0, .44, 0, Math.PI / 2); M(g, ball(.6, 24), 0x3f7a5a, 0, .44, 0, 0, 0, 0, [1, .52, 1]); M(g, ball(.09, 12), C.gold, 0, .8, 0); for (const s of [-1, 1]) M(g, ring(.14, .05, 14), NOODLE, s * .16, .92, 0, 0, 0, 0, [1.15, .8, 1]); return g; },
  /** An's wristwatch, on its edge, its hands going backwards. */
  watch() { const g = new THREE.Group(); M(g, tube(.34, .34, .12, 26), 0x3a8aa8, 0, .4, 0, Math.PI / 2); M(g, tube(.28, .28, .14, 26), 0xfff8e6, 0, .4, 0, Math.PI / 2); M(g, box(.04, .2, .02), C.ink, 0, .48, .08); M(g, box(.15, .04, .02), C.ink, -.06, .4, .08); for (const s of [-1, 1]) M(g, box(.2, .34, .05), C.verm, 0, .4 + s * .44, -.02, s * -.25); M(g, ring(.44, .025, 20), C.gold, 0, .4, 0, 0, 0, 0); M(g, cone(.09, .18, 8), C.gold, -.44, .36, 0); return g; },
} as unknown as Record<NoodleProp, () => THREE.Group>;
/** A thing of the noodle street, or null when it is none. */
export function noodleProp(what: string): THREE.Group | null { return Object.hasOwn(MADE, what) ? MADE[what as NoodleProp]() : null; }

/** The street at lunchtime: shops on both sides, awnings, and the paved road that has rolled itself out of the bus's way. */
export function noodleStreet(): THREE.Group {
  const root = new THREE.Group();
  M(root, geo('noodleground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: 'noodleground', map: canvasTex(1024, 1024, c => {
    c.fillStyle = '#c9a182'; c.fillRect(0, 0, 1024, 1024); for (let y = 0; y < 32; y++) for (let x = 0; x < 16; x++) { c.fillStyle = ['#cfa98b', '#c39a79', '#caa384'][(x * 5 + y * 3) % 3]; c.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28); }
    c.fillStyle = '#6a687c'; c.fillRect(0, 214, 1024, 112); c.fillStyle = '#fff3d4'; for (let x = 0; x < 16; x++) c.fillRect(x * 64 + 10, 266, 36, 8);
  }) }), 0, 0, 0, -Math.PI / 2).castShadow = false;
  M(root, geo('mplain', () => new THREE.CircleGeometry(95, 40)), 0xc9a182, 0, -.05, 0, -Math.PI / 2).castShadow = false;
  // A row of shops, each with an awning of its own; no signs, so that nothing there can be read as an answer.
  [[-11, 0xf0cfa0, 0xb8323a, 4.4], [-6.7, 0xe8dcc0, 0x3f7a5a, 5.2], [-2.3, 0xf3dcb0, 0xd08a3c, 4.6], [2.2, 0xe6cfc0, 0x3a6a9a, 5.4], [6.6, 0xf0d8b0, 0xb8323a, 4.5], [11, 0xe8dcc0, 0x3f7a5a, 5]].forEach(([x, wall, awning, high], i) => {
    M(root, box(4.1, high, 2), wall, x, high / 2, -10.6); M(root, box(4.3, .24, 2.3), 0x8a5a3a, x, high + .1, -10.6); for (let k = 0; k < 6; k++) M(root, box(.6, .1, 1.3), k % 2 ? 0xfff1cf : awning, x - 1.5 + k * .6, 2.5, -9.1, .35);
    M(root, box(2.2, 1.3, .1), mat(0xffd98a, { glow: .35 }), x - .5, 1.4, -9.55); M(root, box(.8, 1.9, .1), C.dark, x + 1.35, .95, -9.55); for (const d of [-1, 1]) M(root, box(.8, .9, .1), 0x7a9ab0, x + d, 3.5, -9.55); if (i % 2) lanternOn(root, x - 1.8, 2.5, -8.7);
  });
  for (const s of [-1, 1]) { M(root, tube(.09, .12, 4.6, 8), C.wood, s * 8.6, 2.3, -6.6); for (let i = 0; i < 4; i++) lanternOn(root, s * (7.6 - i * 1.5), 4.4 - Math.sin((i + .5) / 4 * 1.57) * .5, -6.7); }
  bake(root); return root;
}
