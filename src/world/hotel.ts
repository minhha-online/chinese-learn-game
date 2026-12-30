// The hotel in the luggage rack (Stage 21, design/stage-21-plan.md): three storeys inside a bag. The stairs are shown with the one who
// speaks at the top or at the bottom, so that 来 and 去 can be read off the picture; no picture carries the word it stands for.
import * as THREE from 'three';
import { FONT } from '../fonts';
import { C, G, M, bake, ball, box, canvasTex, cone, geo, kin, mat, ring, roofGeo, tube } from './models';

export type HotelProp =
  | 'floortwo' | 'floorthree' | 'booktop' | 'catunder' | 'upcome' | 'upgo' | 'downcome' | 'downgo' | 'landing' | 'housefeet' | 'trunk'
  | 'hotelfront' | 'roomtwo' | 'roomone' | 'bedman' | 'bedbig' | 'bedsmall' | 'bigbag' | 'nook' | 'bagshut' | 'bagopen' | 'bagpillows' | 'dooropening' | 'offer' | 'bagonbed' | 'bagunderbed' | 'invites'
  | 'backcome' | 'backgo' | 'getup' | 'asleep' | 'askclock' | 'bagpile' | 'carrytwo' | 'armchair' | 'portersleep' | 'classphoto' | 'thisone';

const WALL = 0xf0d6a4, WOOD = 0x9a6236, RED = 0xb8323a, LEATHER = 0x8a5230, SHEET = 0xf7f1e4, GREY = 0x6b7a90, SKIN = 0xf6c49a, PATH = 0x3e7cc0;
/** How high the upper floor of 'landing' is: whoever stands up there is put at this height. */
export const UPSTAIRS = 1.2;
const leaf = (g: THREE.Object3D, id: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, x: number, y: number, z: number, rx = 0): void => {
  M(g, geo(`hoteleaf${w}/${h}`, () => new THREE.PlaneGeometry(w, h)), mat(0xffffff, { k: `hotel${id}`, map: canvasTex(Math.round(w * 256), Math.round(h * 256), draw) }), x, y, z, rx).castShadow = false;
};
/** A number plate: which floor this is. */
const plate = (g: THREE.Object3D, n: string, x: number, y: number, z: number, s = .3): void => leaf(g, `floor${n}`, s, s, (c, w, h) => {
  c.fillStyle = '#4a2412'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe08a'; c.font = `800 ${Math.round(h * .8)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, w / 2, h * .54);
}, x, y, z);
/** A small person of wood. speaks: the golden one with a speech bubble, who says the line. */
function peg(g: THREE.Object3D, x: number, y: number, z: number, speaks = false, coat = GREY): void {
  M(g, tube(.1, .17, .4, 14), speaks ? mat(0xffc23a, { glow: .35 }) : coat, x, y + .2, z); M(g, ball(.14, 14), SKIN, x, y + .52, z);
  if (!speaks) return;
  M(g, ball(.26, 18), 0xffffff, x + .3, y + 1, z, 0, 0, 0, [1.15, .75, .4]); M(g, cone(.09, .24, 8), 0xffffff, x + .14, y + .79, z, 0, 0, 2.6);
  for (const d of [-.13, 0, .13]) M(g, ball(.035, 8), C.ink, x + .3 + d, y + 1, z + .11);
}
/** An arrow from one point to another, in front of everything. */
function arrow(g: THREE.Object3D, [x, y]: [number, number], [tx, ty]: [number, number], z: number): void {
  const a = Math.atan2(ty - y, tx - x), l = Math.hypot(tx - x, ty - y) - .2; const o = G(g, x, y, z); o.rotation.z = a;
  M(o, box(l, .13, .08), PATH, l / 2, 0, 0); M(o, cone(.2, .34, 4), PATH, l + .1, 0, 0, 0, 0, -Math.PI / 2);
}
/** Six stairs between floor 1 and floor 2. */
function flight(g: THREE.Object3D, high: number): void {
  M(g, box(2.2, .1, 1.1), 0xc89a62, 0, .05, 0); for (let i = 0; i < 6; i++) { const h = high * (i + 1) / 6; M(g, box(.17, h, .9), i % 2 ? RED : 0xcf4a4a, -.36 + i * .17, h / 2, 0); }
  M(g, box(.52, high, .94), WOOD, .83, high / 2, 0); plate(g, '2', .83, high - .22, .48); plate(g, '1', -.86, .2, .56, .26);
}
/** Somebody goes up or down, and somebody else (or they themselves) speaks: at the top, or at the bottom. */
function stairs(way: 'up' | 'down', speaker: 'top' | 'bottom', itself = false): THREE.Group {
  const g = new THREE.Group(), high = 1.02, at = { top: [.78, high] as [number, number], bottom: [-.86, .1] as [number, number] }; flight(g, high);
  peg(g, at[speaker][0], at[speaker][1], .1, true);
  // Who walks has just set out: at the foot of the stairs, or on the highest step.
  if (!itself) { if (way === 'up') peg(g, -.5, .1, .62); else peg(g, .42, high * .98, .1); }
  if (way === 'up') arrow(g, [-.4, .5], [.5, 1.36], .7); else arrow(g, [.5, 1.3], [-.4, .44], .7);
  return g;
}
/** A big flight of stairs for real people: they stand on the platform at UPSTAIRS. */
function landing(): THREE.Group {
  const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const h = UPSTAIRS * (i + 1) / 6; M(g, box(.34, h, 1.3), i % 2 ? RED : 0xcf4a4a, -1.36 + i * .34, h / 2, 0); }
  M(g, box(1.5, UPSTAIRS, 1.4), WOOD, 1.26, UPSTAIRS / 2, 0); plate(g, '2', 1.26, UPSTAIRS - .4, .71, .5); plate(g, '1', -1.36, .1, .66, .18);
  for (const x of [.6, 1.92]) M(g, tube(.05, .06, .9, 8), C.gold, x, UPSTAIRS + .45, -.6); M(g, box(1.4, .08, .08), C.gold, 1.26, UPSTAIRS + .9, -.6);
  return g;
}
/** The house with its three floors; at: the floor on which somebody looks out. */
function storeys(at: 2 | 3): THREE.Group {
  const g = new THREE.Group(); M(g, box(1.9, .1, 1.1), 0xc89a62, 0, .05, 0);
  for (let f = 1; f < 4; f++) {
    const y = .1 + (f - 1) * .62; M(g, box(1.6, .58, .8), f === at ? 0xffe9b0 : WALL, 0, y + .29, 0); M(g, box(1.72, .06, .92), WOOD, 0, y + .6, 0); plate(g, String(f), -.62, y + .29, .41, .28);
    if (f === at) { M(g, box(.62, .44, .04), mat(0xffd35a, { glow: .7 }), .2, y + .28, .41); M(g, tube(.1, .15, .22, 12), C.verm, .2, y + .17, .48); M(g, ball(.12, 14), SKIN, .2, y + .38, .48); arrow(g, [1.35, y + .29], [.62, y + .29], .5); }
    else for (const x of [-.12, .4]) M(g, box(.3, .34, .04), 0x5a6a86, x, y + .29, .41);
  }
  M(g, roofGeo(1.1, 1.9, .4), RED, 0, 2, 0, 0, Math.PI / 2); return g;
}
function desk(g: THREE.Object3D, w = 1.5): void { M(g, box(w, .1, .85), WOOD, 0, .9, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) M(g, box(.1, .86, .1), C.dark, x * (w / 2 - .1), .43, z * .32); }
function puss(g: THREE.Object3D, x: number, y: number, z: number): void {
  M(g, ball(.24, 16), 0xe8953a, x, y + .2, z, 0, 0, 0, [1.3, .85, .85]); M(g, ball(.17, 14), 0xe8953a, x + .3, y + .36, z + .04); for (const s of [-1, 1]) { M(g, cone(.06, .13, 6), 0xe8953a, x + .3 + s * .1, y + .53, z + .04); M(g, ball(.025, 8), C.ink, x + .3 + s * .06, y + .39, z + .19); } M(g, tube(.035, .03, .4, 8), 0xe8953a, x - .36, y + .34, z, 0, 0, .7);
}
/** A suitcase that stands. */
function suitcase(g: THREE.Object3D, x: number, y: number, z: number, s: number, col: number): void {
  M(g, box(1.1 * s, .72 * s, .4 * s), col, x, y + .36 * s, z); for (const d of [-.32, .32]) M(g, box(.1 * s, .75 * s, .43 * s), C.gold, x + d * s, y + .36 * s, z); M(g, ring(.14 * s, .035 * s, 14), C.dark, x, y + .76 * s, z);
}
/** A suitcase that lies open, with something in it. */
function opened(what: 'invites' | 'pillows'): THREE.Group {
  const g = new THREE.Group(); M(g, box(1.5, .34, .9), LEATHER, 0, .17, .1); M(g, box(1.36, .06, .76), 0xf0c9a0, 0, .33, .1); M(g, box(1.5, .9, .16), LEATHER, 0, .72, -.42, -.2); M(g, box(1.34, .74, .04), 0xf0c9a0, 0, .74, -.32, -.2);
  if (what === 'invites') { for (let i = 0; i < 5; i++) M(g, box(.7, .05, .46), i % 2 ? 0xfff6dc : 0xffe3e0, (i % 3 - 1) * .05, .4 + i * .055, .12, 0, (i - 2) * .12); leaf(g, 'invite', .62, .4, (c, w, h) => { c.fillStyle = '#fff6dc'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d8342b'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); c.beginPath(); c.moveTo(8, 8); c.lineTo(w / 2, h * .6); c.lineTo(w - 8, 8); c.stroke(); }, .1, .86, .2, -.35); }
  else for (const [x, y, z, r] of [[-.4, .5, .1, .3], [.35, .52, .15, -.4], [0, .8, .05, .1], [-.75, .2, .75, .8], [.8, .2, .7, -.6], [.15, .2, .95, .2], [.35, 1.12, 0, .5]]) M(g, ball(.36, 16), SHEET, x, y, z, 0, r, r * .5, [1.15, .5, .8]);
  return g;
}
/** A bed. w: how wide. who: somebody lies in it. on, under: where a bag is. */
function bed(w: number, o: { who?: boolean; bag?: 'on' | 'under' } = {}): THREE.Group {
  const g = new THREE.Group(), y = o.bag === 'under' ? .72 : .5; M(g, box(w, .14, 1.15), WOOD, 0, y, 0); for (const s of [-1, 1]) for (const z of [-.5, .5]) M(g, box(.1, y, .1), C.dark, s * (w / 2 - .06), y / 2, z); M(g, box(w * .96, .2, 1.08), SHEET, 0, y + .16, 0);
  M(g, box(.12, y + .75, 1.15), WOOD, -w / 2, (y + .75) / 2, 0); M(g, ball(.3, 16), 0xffffff, -w / 2 + .36, y + .34, 0, 0, 0, 0, [.75, .4, w > 1.5 ? 1.5 : 1.2]); M(g, box(w * .58, .1, 1.12), 0x4a86c0, w * .19, y + .28, 0);
  if (o.who) { M(g, ball(.2, 16), SKIN, -w / 2 + .42, y + .52, .05); M(g, ball(.44, 18), 0x4a86c0, .12, y + .32, 0, 0, 0, 0, [1.25, .5, .8]); }
  if (o.bag === 'on') suitcase(g, .2, y + .32, .05, .72, LEATHER); if (o.bag === 'under') suitcase(g, .1, .02, .25, .6, 0x5f7f4a);
  return g;
}
const doorway = (g: THREE.Object3D, x: number, w: number, h: number, col: number): void => { M(g, box(w + .16, h + .1, .16), C.dark, x, .1 + h / 2, -.06); M(g, box(w, h, .12), col, x, .08 + h / 2, .02); M(g, ball(.05, 10), C.gold, x + w * .32, h * .5, .1); M(g, box(w * .5, .05, .02), C.gold, x, h * .82, .09); };
const house = (g: THREE.Object3D, x: number): void => { M(g, box(.62, .56, .6), WALL, x, .38, -.1); M(g, roofGeo(.5, .8, .34), 0x3f7a9a, x, .78, -.1, 0, Math.PI / 2); M(g, box(.18, .3, .04), C.dark, x, .26, .21); };
const counter = (g: THREE.Object3D, x: number): void => { M(g, box(.6, .62, .6), WOOD, x, .41, -.12); M(g, box(.7, .08, .7), C.dark, x, .74, -.12); M(g, ball(.12, 14), C.gold, x + .08, .8, .02, 0, 0, 0, [1, .8, 1]); M(g, ball(.03, 8), C.verm, x + .08, .9, .02); };
/** Away from the desk and back again, or from the desk back home. */
function turnBack(kind: 'come' | 'go'): THREE.Group {
  const g = new THREE.Group(); M(g, box(2.2, .1, 1.2), 0xd8c08a, 0, .05, 0); counter(g, -.78); house(g, .78);
  peg(g, -.42, .1, .3, true); if (kind === 'come') peg(g, .5, .1, .42);
  if (kind === 'come') arrow(g, [.36, .42], [-.24, .42], .62); else arrow(g, [-.24, .42], [.62, .42], .62);
  return g;
}
/** Somebody who sleeps in a chair, or stands up from it. */
function chair(g: THREE.Object3D): void { M(g, box(.9, .3, .8), RED, 0, .38, 0); M(g, box(.9, .9, .2), RED, 0, .75, -.36); for (const s of [-1, 1]) { M(g, box(.18, .56, .8), 0xcf4a4a, s * .5, .46, 0); M(g, tube(.06, .05, .24, 8), C.dark, s * .4, .12, .3); } }

const MADE: Record<HotelProp, () => THREE.Group> = {
  floortwo: () => storeys(2), floorthree: () => storeys(3),
  booktop() { const g = new THREE.Group(); desk(g); M(g, box(.62, .13, .46), C.verm, 0, 1.03, .05, 0, .2); M(g, box(.56, .09, .47), 0xfff6e0, .03, 1.03, .06, 0, .2); arrow(g, [0, 1.95], [0, 1.25], .05); return g; },
  catunder() { const g = new THREE.Group(); desk(g); puss(g, -.05, 0, .1); arrow(g, [1.2, .32], [.55, .32], .4); return g; },
  upcome: () => stairs('up', 'top'), upgo: () => stairs('up', 'bottom'), downcome: () => stairs('down', 'bottom'), downgo: () => stairs('down', 'top', true),
  landing,
/* A pair of open slippers: a sole, a strap over the toes and a bow. */
  housefeet() { const g = new THREE.Group(); for (const s of [-1, 1]) { const o = G(g, s * .26, 0, s * .1); o.rotation.y = s * -.15; M(o, ball(.24, 16), 0xffe3ea, 0, .06, 0, 0, 0, 0, [.8, .25, 1.6]); M(o, ball(.22, 16), 0xe0457a, 0, .1, .16, 0, 0, 0, [.95, .8, .8]); M(o, ball(.07, 10), C.gold, 0, .27, .2, 0, 0, 0, [1.4, .8, .8]); } return g; },
  trunk() { const g = new THREE.Group(); suitcase(g, 0, 0, 0, 1.15, LEATHER); M(g, box(.34, .22, .03), 0xfff1cf, .3, .5, .27, 0, 0, -.2); return g; },
  hotelfront() {
    const g = new THREE.Group(); M(g, box(2, .1, 1.1), 0xc89a62, 0, .05, 0); M(g, box(1.8, 1.5, .8), WALL, 0, .85, -.1); M(g, box(1.96, .12, .96), RED, 0, 1.64, -.1); M(g, box(.62, .82, .06), 0x3b6ca8, 0, .51, .32); M(g, box(.9, .08, .5), RED, 0, 1, .5);
    for (const x of [-.62, .62]) for (const y of [.62, 1.25]) M(g, box(.32, .34, .05), mat(0xffd35a, { glow: .6 }), x, y, .32);
    leaf(g, 'sign', 1.5, .44, (c, w, h) => { c.fillStyle = '#5a1020'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe08a'; c.font = `800 ${Math.round(h * .62)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('HOTEL', w / 2, h * .54); }, 0, 1.94, .1); M(g, box(1.6, .52, .08), C.gold, 0, 1.94, .04); return g;
  },
  roomtwo() { const g = new THREE.Group(); M(g, box(2.2, .1, .8), 0xc89a62, 0, .05, 0); doorway(g, -.5, .9, 1.75, 0x3f7a9a); doorway(g, .62, .54, 1.05, 0xd08a3c); return g; },
  roomone() { const g = new THREE.Group(); M(g, box(1.5, .1, .8), 0xc89a62, 0, .05, 0); doorway(g, 0, .9, 1.75, 0x3f7a9a); return g; },
  bedman: () => bed(1.7, { who: true }), bedbig: () => bed(2.2), bedsmall: () => bed(1.15), bagonbed: () => bed(1.8, { bag: 'on' }), bagunderbed: () => bed(1.8, { bag: 'under' }),
  bigbag() { const g = new THREE.Group(); suitcase(g, 0, 0, 0, 1.7, 0x5f7f4a); return g; },
  nook() { const g = new THREE.Group(); desk(g, 1.7); M(g, ball(.4, 16), 0xf28fae, 0, .08, .1, 0, 0, 0, [1.3, .25, .8]); return g; },
  bagshut() { const g = new THREE.Group(); suitcase(g, 0, 0, 0, 1.3, LEATHER); return g; },
  bagopen: () => opened('invites'), bagpillows: () => opened('pillows'),
  dooropening() { const g = new THREE.Group(); M(g, box(1.7, .1, 1.1), 0xc89a62, 0, .05, 0); for (const x of [-.55, .55]) M(g, box(.14, 1.9, .16), C.dark, x, 1.05, -.2); M(g, box(1.24, .14, .16), C.dark, 0, 1.98, -.2); M(g, box(.98, 1.8, .04), mat(0xffd35a, { glow: .6 }), 0, 1, -.26); const l = G(g, -.48, 1, -.12); l.rotation.y = -.95; M(l, box(.96, 1.76, .1), 0x3f7a9a, .48, 0, 0); M(l, ball(.06, 10), C.gold, .84, -.05, .1); arrow(g, [.4, .45], [-.1, .45], .55); return g; },
  offer() { const g = new THREE.Group(); M(g, tube(.2, .34, .9, 16), 0x7a3f8a, -.45, .45, 0); M(g, ball(.27, 18), SKIN, -.45, 1.16, 0); M(g, ball(.28, 16), C.ink, -.45, 1.25, -.06, 0, 0, 0, [1, .8, 1]); for (const z of [-.16, .16]) { M(g, tube(.07, .07, .6, 8), 0x7a3f8a, -.05, .78, z, 0, 0, Math.PI / 2); M(g, ball(.09, 10), SKIN, .28, .78, z); } M(g, ball(.36, 16), SHEET, .52, .92, 0, 0, 0, 0, [1.1, .55, 1]); return g; },
  invites() { const g = new THREE.Group(); for (let i = 0; i < 7; i++) M(g, box(.8, .07, .54), i % 2 ? 0xfff6dc : 0xffd9d2, (i % 3 - 1) * .05, .06 + i * .075, 0, 0, (i - 3) * .1); M(g, box(.1, .04, .56), C.verm, 0, .59, 0); M(g, ball(.08, 10), C.verm, 0, .63, 0, 0, 0, 0, [1.6, .6, 1]); return g; },
  backcome: () => turnBack('come'), backgo: () => turnBack('go'),
  getup() { const g = new THREE.Group(); chair(g); M(g, tube(.17, .28, .8, 14), 0x2f7a5a, 0, .85, .55); M(g, ball(.23, 16), 0xf2a5a0, 0, 1.45, .55); for (const s of [-1, 1]) M(g, tube(.05, .05, .5, 8), 0x2f7a5a, s * .3, 1.35, .55, 0, 0, s * -.5); arrow(g, [.95, .5], [.95, 1.7], .5); return g; },
  asleep() { const g = new THREE.Group(); chair(g); M(g, ball(.3, 16), 0x2f7a5a, 0, .72, .05, 0, 0, 0, [1, 1.1, .9]); M(g, ball(.23, 16), 0xf2a5a0, .12, 1.16, .08); leaf(g, 'zzz', .7, .5, (c, w, h) => { c.fillStyle = '#dfe9ff'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a4a86'; c.font = `800 ${Math.round(h * .5)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Zzz', w / 2, h / 2); }, .62, 1.62, .1); return g; },
  askclock() { const g = new THREE.Group(); M(g, tube(.06, .08, 1.5, 8), C.dark, .55, .75, -.1); M(g, tube(.4, .4, .12, 26), C.gold, .55, 1.6, -.1, Math.PI / 2); M(g, tube(.34, .34, .14, 26), 0xfff8e6, .55, 1.6, -.1, Math.PI / 2); M(g, box(.05, .26, .02), C.ink, .55, 1.7, 0); M(g, box(.18, .05, .02), C.ink, .62, 1.59, 0); const p = G(g, -.4, 0, .1); p.rotation.z = -.22; M(p, tube(.18, .3, .85, 14), 0x7a3f8a, 0, .43, 0); M(p, ball(.25, 16), SKIN, 0, 1.08, 0); M(p, ball(.26, 16), C.ink, -.02, 1.17, -.05, 0, 0, 0, [1, .8, 1]); M(p, tube(.05, .05, .5, 8), 0x7a3f8a, .28, 1.02, .05, 0, 0, -.6); for (const y of [1.25, 1.42]) M(p, ball(.05, 8), 0x7ad0f5, -.36, y, .1, 0, 0, 0, [.8, 1.3, .8]); return g; },
  bagpile() { const g = new THREE.Group(); suitcase(g, -.35, 0, 0, 1, LEATHER); suitcase(g, .5, 0, .05, .8, 0x5f7f4a); suitcase(g, -.1, .8, 0, .85, 0x3f7a9a); suitcase(g, .1, 1.45, 0, .55, 0xd08a3c); M(g, ball(.2, 14), SKIN, .95, .62, .25); M(g, tube(.2, .2, .13, 16), RED, .95, .8, .25); for (const s of [-1, 1]) M(g, tube(.045, .045, .42, 8), RED, .95 + s * .22, .82, .25, 0, 0, s * -.4); return g; },
  carrytwo() { const g = new THREE.Group(); suitcase(g, 0, .55, 0, .85, LEATHER); peg(g, -.78, 0, .05, true); M(g, tube(.13, .22, .58, 14), RED, .78, .29, .05); M(g, ball(.18, 14), SKIN, .78, .74, .05); M(g, tube(.16, .16, .1, 16), RED, .78, .92, .05); for (const s of [-1, 1]) M(g, tube(.045, .045, .34, 8), SKIN, s * .6, .55, .12, 0, 0, Math.PI / 2 - s * .3); return g; },
  armchair() { const g = new THREE.Group(); chair(g); return g; },
  /** The golden one points at a guest of honour, who stands on a small stage. */
  thisone() { const g = new THREE.Group(); peg(g, -.72, 0, .2, true); M(g, tube(.5, .55, .14, 24), RED, .55, .07, 0); M(g, ring(.5, .035), C.gold, .55, .15, 0, Math.PI / 2); const t = kin('teacher'); t.scale.multiplyScalar(.72); t.position.set(.55, .14, 0); g.add(t); arrow(g, [-.5, .4], [.12, .4], .5); return g; },
  portersleep() {
    const g = new THREE.Group(); M(g, box(2.3, .14, 1), C.gold, 0, .34, 0); for (const x of [-.9, .9]) for (const z of [-.4, .4]) M(g, tube(.14, .14, .1, 14), C.ink, x, .16, z, Math.PI / 2); for (const z of [-.42, .42]) M(g, tube(.04, .04, 1.3, 8), C.gold, 1.1, .95, z); M(g, box(.06, .06, .9), C.gold, 1.1, 1.58, 0);
    M(g, box(.6, .14, .7), 0x2f7fc0, -.74, .48, 0); M(g, box(.56, .1, .72), 0xfff6e0, -.72, .48, 0); const p = kin('porter'), lie = G(g, .62, .68, 0); lie.rotation.z = Math.PI / 2; p.rotation.y = Math.PI / 2; lie.add(p);
    return g;
  },
  classphoto() {
    const g = new THREE.Group(); M(g, box(2.5, 1.7, .08), C.wood, 0, 1.25, -.05); for (const x of [-.8, .8]) M(g, tube(.05, .06, .9, 8), C.dark, x, .3, -.1);
    leaf(g, 'photo', 2.3, 1.5, (c, w, h) => {
      c.fillStyle = '#f3e6c6'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9dce6'; c.fillRect(18, 18, w - 36, h - 36); c.fillStyle = '#d8b98a'; c.fillRect(18, h * .72, w - 36, h * .28 - 18);
      // The one who is missing: much too big for the picture.
      c.fillStyle = '#f3e6c6'; c.strokeStyle = '#8a6a4a'; c.lineWidth = 6; c.setLineDash([16, 12]); c.beginPath(); c.roundRect(w * .5, 34, w * .42, h * .62, 40); c.fill(); c.stroke(); c.setLineDash([]);
      ['#d8342b', '#3a8aa8', '#f2b32c', '#2f9a76'].forEach((col, i) => { const x = w * (.1 + i * .105), y = h * .56; c.fillStyle = col; c.beginPath(); c.roundRect(x - 24, y + 22, 48, 78, 12); c.fill(); c.fillStyle = '#f6c49a'; c.beginPath(); c.arc(x, y, 25, 0, 7); c.fill(); c.fillStyle = '#2a0c18'; c.beginPath(); c.arc(x, y - 6, 26, Math.PI, 0); c.fill(); c.beginPath(); c.arc(x - 9, y + 4, 3, 0, 7); c.arc(x + 9, y + 4, 3, 0, 7); c.fill(); });
    }, 0, 1.25, 0); return g;
  },
};
/** A thing of the hotel, or null when it is none. */
export function hotelProp(what: string): THREE.Group | null { return (MADE as Record<string, (() => THREE.Group) | undefined>)[what]?.() ?? null; }

/** Inside the bag: a leather sky with a zip, and three floors of doors behind their rails. */
export function hotelHall(): THREE.Group {
  const root = new THREE.Group();
  M(root, geo('hotelground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: 'hotelground', map: canvasTex(1024, 1024, c => {
    c.fillStyle = '#c98f56'; c.fillRect(0, 0, 1024, 1024); for (let y = 0; y < 32; y++) { c.fillStyle = y % 2 ? '#c28650' : '#cf975e'; c.fillRect(0, y * 32, 1024, 30); }
    c.fillStyle = '#a83540'; c.fillRect(300, 330, 424, 400); c.strokeStyle = '#f2c65a'; c.lineWidth = 10; c.strokeRect(316, 346, 392, 368); c.fillStyle = '#c04a50'; for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) { c.beginPath(); c.arc(355 + x * 63, 385 + y * 72, 14, 0, 7); c.fill(); }
  }) }), 0, 0, 0, -Math.PI / 2).castShadow = false;
  // The bag itself: its sides, with a row of stitches, and the zip above.
  M(root, box(30, 15, .4), LEATHER, 0, 7.5, -10.4); for (const s of [-1, 1]) M(root, box(.4, 15, 24), 0x7a4628, s * 14, 7.5, 0); for (let i = 0; i < 28; i++) for (const y of [8.6, 9.2]) M(root, box(.5, .1, .06), 0xf2c65a, -13.5 + i, y, -10.15);
  for (let i = 0; i < 26; i++) M(root, box(.5, .34, .3), i % 2 ? C.gold : 0xd9a441, -12.5 + i, 10 + (i % 2) * .22, -10); M(root, box(.7, 1.5, .2), C.gold, 6.2, 9.2, -9.8, 0, 0, .15);
  M(root, box(17, 7.6, .5), WALL, 0, 3.8, -9.2);
  for (let f = 0; f < 3; f++) {
    const y = f * 2.5; if (f) { M(root, box(17.4, .22, 1.5), WOOD, 0, y, -8.5); M(root, box(17.2, .1, .1), C.gold, 0, y + .85, -7.8); for (let i = 0; i < 24; i++) M(root, tube(.035, .035, .8, 6), C.gold, -8.4 + i * .73, y + .45, -7.8); }
    for (const x of [-6.6, -3.3, 3.3, 6.6]) { M(root, box(1.24, 2, .1), C.dark, x, y + 1.08, -8.92); M(root, box(1.06, 1.84, .1), [0x3f7a9a, 0x5f8f6a, 0xb86a4a][f], x, y + 1.02, -8.86); M(root, ball(.07, 8), C.gold, x + .36, y + 1, -8.78); }
    plate(root, String(f + 1), 0, y + 1.5, -8.93, 1); for (const x of [-1.6, 1.6]) M(root, ball(.2, 12), mat(0xffe08a, { glow: .9 }), x, y + 1.7, -8.75);
  }
  bake(root); return root;
}
