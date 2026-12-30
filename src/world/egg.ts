// The house behind door 七 (design/land-1-spec.md, Stage 7): a room open to the front, and the yard beside it.
// Built when the player first goes in. Who and what stands about is set by the step, so any step can be shown at once.
import { FONT } from '../fonts';
import * as THREE from 'three';
import { makeRng } from '../game/math';
import type { Loose } from '../game/types';
import { talk } from '../audio';
import { C, G, M, animate, bake, ball, box, canvasTex, cone, geo, kin, lanternOn, many, mat, paintHanzi, pill, ring, roofGeo, tube, wire, type Kin } from './models';
import { addPlace, cast, world } from './scene';
import { KINS, feel, type Mood as Feeling } from './house';

/** Everyone who can be in the house. */
export type Body = Kin | 'pigsy' | 'cat' | 'dog' | 'hen';
/** What someone does: a feeling, or: hide, the hands behind the back; think, the head to one side. */
export type Mood = Feeling | 'hide' | 'think';
export interface Actor { x: number; z: number; r?: number; y?: number; mood?: Mood }
/** Who stands where; whoever is not named is not there. */
export const folk: Partial<Record<Body, Actor>> = {};
/** Who is talking now. */
export const voice: { of: Body | null } = { of: null };

/** The things of the house. */
export type Thing = 'table' | 'chair' | 'cup' | 'bigcup' | 'fullcup' | 'shellcup' | 'emptycup' | 'buns1' | 'buns2' | 'buns5' | 'tray' | 'papers' | 'water' | 'plate' | 'eggs' | 'doorway' | 'bell' | 'gong' | 'lamp' | 'bit' | 'mine';
/** What stands where. A second one of the same kind is called table#2. */
export const stuff = new Map<string, { x: number; z: number; r?: number; y?: number; tilt?: number; size?: number }>();
export const show = (k: Thing | `${Thing}#${number}`, x: number, z: number, o: { r?: number; y?: number; tilt?: number; size?: number } = {}): void => { stuff.set(k, { x, z, ...o }); };

/** Where everything has its place. */
export const TABLE = [-3.9, -4.5] as const, CHAIR = [.2, -5] as const, YARD_AT = [4.3, -4.4] as const;
/** The height of the table top, and of the seat of the chair. */
export const TOP = 1.15, SEAT = .72;
/** Where the suspects stand. */
export const PLACES = { cat: [-3.9, -4.3], pigsy: [-1.75, -4.5], dad: [1.45, -4.6], dog: [4.3, -4.4] } as const;

export interface EggPlace { root: THREE.Group; solids: number[][]; bounds: { x: number; z: number; r: number }; draw: (t: number) => void }

const live = <T extends THREE.Object3D>(o: T): T => { o.userData.live = true; return o; };
/** Joins a moving group's own parts into few meshes. */
const pack = <T extends THREE.Object3D>(o: T): T => { o.userData.live = false; bake(o); return live(o); };
const BUN = 0xfff4e2, SHELL = 0xe8b98a;

// ---- Animals ------------------------------------------------------------------------------------------------------------
/** Each has a head and a tail of its own to move. */
function animal(make: (g: THREE.Group, head: THREE.Group, tail: THREE.Group) => void, head: number[], tail: number[]): THREE.Group {
  const g = new THREE.Group(), h = G(g, ...head as [number, number, number]) as THREE.Group, t = G(g, ...tail as [number, number, number]) as THREE.Group; make(g, h, t); g.userData = { head: h, tail: t }; bake(g); return live(g);
}
export const cat = (): THREE.Group => animal((g, h, t) => {
  const FUR = 0xf0a040, DARK = 0xc9702a;
  M(g, ball(.3, 18), FUR, 0, .3, -.06, 0, 0, 0, [.92, 1.1, 1.05]); M(g, ball(.2, 14), C.cream, 0, .3, .13, 0, 0, 0, [.8, 1.1, .7]); for (const s of [-1, 1]) { M(g, pill(.07, .2), FUR, s * .11, .17, .2); M(g, ball(.085, 10), C.cream, s * .11, .06, .25, 0, 0, 0, [1, .7, 1.2]); M(g, ball(.15, 12), FUR, s * .22, .16, -.02); }
  M(h, ball(.27, 20), FUR, 0, 0, 0, 0, 0, 0, [1.08, .95, .92]); for (const s of [-1, 1]) { M(h, cone(.11, .24, 4), FUR, s * .17, .25, 0, 0, .6, -s * .25); M(h, cone(.06, .15, 4), 0xf7a6a0, s * .17, .24, .045, 0, .6, -s * .25); M(h, ball(.055, 12), 0x3fae5a, s * .105, .04, .225, 0, 0, 0, [1, 1.2, .5]); M(h, ball(.03, 8), C.ink, s * .105, .04, .25, 0, 0, 0, [.6, 1.5, .5]); M(h, ball(.075, 10), C.cream, s * .055, -.08, .215, 0, 0, 0, [1, .75, .8]); for (const y of [-.06, -.1]) M(h, box(.22, .012, .012), C.cream, s * .2, y, .22, 0, 0, s * (y + .08) * 6); }
  M(h, ball(.03, 8), 0xe0707a, 0, -.035, .27); for (const x of [-.08, 0, .08]) M(h, box(.035, .13, .02), DARK, x, .2, .17, -.6); for (const y of [.35, .48]) M(g, ring(.29, .025, 18), DARK, 0, y, -.07, Math.PI / 2);
  M(t, wire('cattail', [[0, 0, 0], [.18, .02, -.12], [.34, .16, -.05], [.36, .4, .02], [.28, .5, .04]], .06), FUR); M(t, ball(.075, 10), DARK, .27, .51, .04);
}, [0, .78, .08], [0, .1, -.28]);
export const dog = (): THREE.Group => animal((g, h, t) => {
  const FUR = 0xb87a4a, PALE = 0xfbe8c8;
  M(g, ball(.38, 18), FUR, 0, .42, -.1, 0, 0, 0, [.9, 1.12, 1]); M(g, ball(.25, 14), PALE, 0, .46, .13, 0, 0, 0, [.85, 1.15, .7]); for (const s of [-1, 1]) { M(g, pill(.09, .34), FUR, s * .15, .26, .24); M(g, ball(.11, 10), PALE, s * .15, .07, .3, 0, 0, 0, [1, .7, 1.3]); M(g, ball(.19, 12), FUR, s * .28, .2, -.05); }
  M(h, ball(.31, 20), FUR, 0, 0, 0, 0, 0, 0, [1, .95, .95]); M(h, ball(.18, 14), PALE, 0, -.09, .25, 0, 0, 0, [1, .75, 1.05]); M(h, ball(.065, 10), C.ink, 0, -.01, .43); M(h, ball(.06, 10), 0xf07a80, .02, -.21, .33, 0, 0, 0, [.8, 1.5, .5]);
  for (const s of [-1, 1]) { M(h, ball(.055, 10), 0xffffff, s * .12, .08, .26, 0, 0, 0, [1, 1.2, .5]); M(h, ball(.035, 8), C.ink, s * .118, .08, .285, 0, 0, 0, [1, 1.3, .5]); M(h, ball(.17, 14), 0x7a4a2a, s * .32, .0, -.02, 0, 0, s * .25, [.42, 1.35, .75]); }
  M(g, ring(.26, .045, 20), C.verm, 0, .74, .02, Math.PI / 2 - .2); M(g, ball(.06, 10), C.gold, 0, .68, .3); M(t, wire('dogtail', [[0, 0, 0], [0, .2, -.16], [0, .42, -.1], [0, .5, .02]], .07), FUR); M(t, ball(.09, 10), PALE, 0, .5, .02);
}, [0, 1.02, .08], [0, .3, -.42]);
const hen = (): THREE.Group => animal((g, h, t) => {
  M(g, ball(.34, 18), 0xfff6e8, 0, .46, 0, 0, 0, 0, [.85, .85, 1.1]); for (const s of [-1, 1]) { M(g, ball(.22, 14), 0xf0dcc0, s * .24, .48, -.03, 0, 0, 0, [.35, .75, 1.1]); M(g, tube(.022, .022, .24, 6), 0xf0a030, s * .1, .13, .04); M(g, box(.12, .02, .16), 0xf0a030, s * .1, .02, .08); }
  M(h, pill(.12, .2), 0xfff6e8, 0, -.05, 0, .2); M(h, ball(.15, 14), 0xfff6e8, 0, .12, .04); for (const [y, z] of [[.28, .08], [.3, .0], [.26, -.07]]) M(h, ball(.055, 8), C.verm, 0, y, z); M(h, cone(.05, .14, 6), 0xf0a030, 0, .1, .23, Math.PI / 2); M(h, ball(.045, 8), C.verm, 0, .0, .18, 0, 0, 0, [.7, 1.3, .7]); for (const s of [-1, 1]) M(h, ball(.024, 8), C.ink, s * .09, .15, .14);
  for (const s of [-1, 0, 1]) M(t, ball(.14, 10), 0xf0dcc0, s * .08, .12, -.06, -.7, 0, s * .3, [.4, 1.3, .7]);
}, [0, .84, .26], [0, .56, -.3]);

// ---- Things ---------------------------------------------------------------------------------------------------------------
const cupOf = (g: THREE.Group, r: number, h: number, col: number): void => {
  M(g, geo(`mug${r}`, () => new THREE.CylinderGeometry(r, r * .78, h, 26, 1, true)), mat(col, { side: THREE.DoubleSide }), 0, h / 2, 0); M(g, tube(r * .78, r * .74, .04, 24), col, 0, .02, 0); M(g, ring(r, r * .07, 28), C.cream, 0, h, 0, Math.PI / 2); M(g, ring(h * .28, r * .1, 18), col, r * 1.12, h * .52, 0); M(g, ring(r * .92, r * .05, 28), C.gold, 0, h * .7, 0, Math.PI / 2);
};
/** Half an egg shell, open upwards. */
const half = (g: THREE.Group, x: number, y: number, z: number, s: number, a: number, b: number): void => { M(g, geo('halfshell', () => new THREE.SphereGeometry(1, 16, 9, 0, 6.3, 1.57, 1.57)), mat(0xfff3e4, { side: THREE.DoubleSide }), x, y, z, a, 0, b, [s, s * 1.15, s]); M(g, geo('shellrim', () => new THREE.TorusGeometry(1, .06, 6, 9)), SHELL, x, y, z, a + Math.PI / 2, 0, b, s); };
function trayOf(n: number): THREE.Group {
  const g = new THREE.Group(); M(g, box(1.7, .1, .9), C.wood, 0, .8, 0); for (const x of [-.72, .72]) for (const z of [-.34, .34]) M(g, tube(.06, .06, .8, 8), C.dark, x, .4, z); M(g, tube(.62, .62, .1, 24), 0xc9a34e, 0, .9, 0, 0, 0, 0, [1.25, 1, .66]);
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * .3, z = i % 2 ? -.08 : .1; M(g, ball(.17, 14), BUN, x, 1.05, z, 0, 0, 0, [1, .82, 1]); M(g, ball(.035, 8), 0xe8c9a4, x, 1.19, z); }
  if (!n) for (const [x, z] of [[-.4, .1], [-.1, -.12], [.18, .14], [.42, -.02], [0, .2]]) M(g, ball(.035, 6), BUN, x, .97, z); // only crumbs
  return g;
}
const MADE: Record<Thing, () => THREE.Group> = {
  table() { const g = new THREE.Group(); M(g, box(2.3, .12, 1.25), C.wood, 0, TOP - .06, 0); M(g, box(2.1, .1, .06), C.dark, 0, TOP - .17, .55); for (const x of [-1.02, 1.02]) for (const z of [-.5, .5]) M(g, tube(.07, .07, TOP - .1, 8), C.dark, x, (TOP - .1) / 2, z); return g; },
  chair() { const g = new THREE.Group(); M(g, box(1.05, .1, .95), C.verm, 0, SEAT - .05, 0); for (const x of [-.44, .44]) { for (const z of [-.38, .38]) M(g, tube(.055, .055, SEAT, 8), C.dark, x, SEAT / 2, z); M(g, tube(.055, .055, 1.1, 8), C.dark, x, SEAT + .5, -.4); } for (const y of [.35, .65, .95]) M(g, box(.9, .13, .06), C.verm, 0, SEAT + y, -.4); return g; },
  cup() { const g = new THREE.Group(); cupOf(g, .24, .4, C.blue); return g; },
  bigcup() { const g = new THREE.Group(); cupOf(g, .62, .85, C.blue); return g; },
  emptycup() { const g = MADE.bigcup(); M(g, tube(.5, .5, .02, 24), 0x16324a, 0, .1, 0); return g; },
  /** Something with a red ribbon looks out of it. */
  fullcup() { const g = MADE.bigcup(); M(g, ball(.36, 16), 0x8a5ab0, 0, .78, 0); M(g, ball(.14, 10), C.verm, -.14, 1.14, .06, 0, 0, .5, [1.3, .7, .5]); M(g, ball(.14, 10), C.verm, .14, 1.14, .06, 0, 0, -.5, [1.3, .7, .5]); M(g, ball(.07, 8), C.gold, 0, 1.13, .1); return g; },
  /** Dad's cup, seen from near: egg shell, neatly peeled, and not a drop of tea. */
  shellcup() { const g = MADE.emptycup(); half(g, -.17, .42, .04, .25, .35, .3); half(g, .2, .38, -.06, .23, -.2, -.45); half(g, .04, .5, -.22, .17, .5, 0); half(g, .08, .4, .26, .15, -.5, .2); return g; },
  buns1: () => trayOf(1), buns2: () => trayOf(2), buns5: () => trayOf(5), tray: () => trayOf(0),
  /** Two leaves that buns were wrapped in, and crumbs. */
  papers() { const g = new THREE.Group(); for (const s of [-1, 1]) { M(g, tube(.34, .34, .03, 8), 0x4f8f4a, s * .42, .03, s * .08, .06, 0, s * .08); M(g, box(.05, .035, .6), 0x7ab86a, s * .42, .05, s * .08); for (const [x, z] of [[.1, .1], [-.12, .02], [.02, -.14]]) M(g, ball(.045, 6), BUN, s * .42 + x, .07, z + s * .08); } return g; },
  water() { const g = new THREE.Group(); M(g, tube(.3, .22, .16, 18), C.jade, 0, .08, 0); M(g, tube(.25, .25, .02, 18), mat(C.water, { glow: .4 }), 0, .16, 0); return g; },
  plate() { const g = new THREE.Group(); M(g, tube(.42, .28, .08, 24), C.cream, 0, .04, 0); M(g, ring(.4, .025, 24), C.blue, 0, .08, 0, Math.PI / 2); return g; },
  eggs() { const g = new THREE.Group(); M(g, tube(.95, .7, .4, 24), 0xc9a34e, 0, .2, 0); for (const y of [.1, .25, .4]) M(g, ring(.75 + y * .5, .04, 28), C.wood, 0, y, 0, Math.PI / 2); for (let i = 0; i < 10; i++) { const inner = i > 6, a = inner ? i * 2.09 : i / 7 * 6.283, r = inner ? .24 : .62; M(g, ball(.17, 14), SHELL, Math.sin(a) * r, inner ? .66 : .5, Math.cos(a) * r, 0, 0, 0, [1, 1.25, 1]); } return g; },
  doorway() { const g = new THREE.Group(); for (const s of [-1, 1]) M(g, box(.18, 2.7, .3), C.verm, s * .85, 1.35, 0); M(g, box(2.1, .2, .34), C.verm, 0, 2.75, 0); M(g, roofGeo(.8, 2.4, .35), 0x2b6f68, 0, 2.88, 0, 0, Math.PI / 2); M(g, box(1.55, 2.6, .02), mat(0x6f9fd8, { glow: .35 }), 0, 1.35, -.12); M(g, tube(.26, .26, .03, 20), mat(0xfff3c8, { glow: .9 }), .35, 2.1, -.1, Math.PI / 2); M(g, box(1.55, .5, .04), 0x4f8f4a, 0, .28, -.1); for (const x of [-.5, 0, .45]) M(g, cone(.2, .7, 6), 0x2f6f4a, x, .75, -.09); M(g, box(1.6, .1, .5), C.stone, 0, .05, .1); return g; },
  bell() { const g = new THREE.Group(); for (const s of [-1, 1]) M(g, tube(.06, .08, 2.3, 8), C.verm, s * .7, 1.15, 0); M(g, box(1.7, .12, .14), C.verm, 0, 2.3, 0); M(g, ball(.4, 20), mat(C.gold, { glow: .35 }), 0, 1.72, 0, 0, 0, 0, [1, 1, 1]); M(g, tube(.4, .56, .5, 22), mat(C.gold, { glow: .35 }), 0, 1.48, 0); M(g, ring(.55, .05, 24), C.wood, 0, 1.24, 0, Math.PI / 2); M(g, ball(.11, 10), C.dark, 0, 1.15, 0); M(g, tube(.03, .03, .2, 6), C.dark, 0, 2.16, 0); return g; },
  gong() { const g = new THREE.Group(); for (const s of [-1, 1]) M(g, tube(.06, .08, 2.5, 8), C.dark, s * .95, 1.25, 0); M(g, box(2.2, .14, .16), C.verm, 0, 2.5, 0); M(g, tube(.7, .7, .1, 32), mat(C.gold, { glow: .3 }), 0, 1.45, 0, Math.PI / 2); M(g, tube(.24, .24, .14, 24), C.wood, 0, 1.45, 0, Math.PI / 2); M(g, ring(.7, .05, 32), C.wood, 0, 1.45, 0); for (const s of [-1, 1]) M(g, tube(.02, .02, .5, 6), C.cream, s * .4, 2.25, 0); return g; },
  lamp() { const g = new THREE.Group(); M(g, tube(.05, .2, 1.9, 8), C.dark, 0, .95, 0); lanternOn(g, 0, 2.05, 0); return g; },
  /** A single thing, wrapped up with a ribbon. */
  bit() { const g = new THREE.Group(); M(g, ball(.3, 16), 0x8a5ab0, 0, .28, 0); M(g, ball(.12, 10), C.verm, -.12, .62, .04, 0, 0, .5, [1.3, .7, .5]); M(g, ball(.12, 10), C.verm, .12, .62, .04, 0, 0, -.5, [1.3, .7, .5]); M(g, ball(.06, 8), C.gold, 0, .61, .08); return g; },
  /** The paw print that says: this place is mine. */
  mine() { const g = new THREE.Group(); M(g, tube(.04, .05, 1.5, 8), C.wood, 0, .75, 0); M(g, box(.95, .8, .07), C.cream, 0, 1.5, 0); M(g, ball(.17, 14), C.ink, 0, 1.42, .04, 0, 0, 0, [1.1, .85, .15]); for (const [x, y] of [[-.22, 1.6], [-.08, 1.7], [.08, 1.7], [.22, 1.6]]) M(g, ball(.075, 10), C.ink, x, y, .04, 0, 0, 0, [.8, 1.1, .3]); return g; },
};
const made = new Map<string, THREE.Group>();
/** The model of a thing, made at the first call. */
function model(k: string): THREE.Group {
  let g = made.get(k);
  if (!g) { g = pack(MADE[k.split('#')[0] as Thing]()); g.visible = false; world.add(g); made.set(k, g); }
  return g;
}

/** What can be seen only at the end. */
export const reveal = { yolk: false };
/** The sentence the player is building, on a wide scroll. □ is a place still open. */
export const banner: { text: string | null; x: number; y: number; z: number } = { text: null, x: 0, y: 4, z: -2.6 };
const scroll = document.createElement('canvas'); scroll.width = 1280; scroll.height = 250;
const scrollTex = new THREE.CanvasTexture(scroll); scrollTex.colorSpace = THREE.SRGBColorSpace; scrollTex.anisotropy = 4;
let written = '';
function write(text: string): void {
  if (text === written) return; written = text;
  const c = scroll.getContext('2d')!, chars = [...text], size = Math.min(205, 1190 / chars.length);
  c.fillStyle = '#fff1cf'; c.fillRect(0, 0, 1280, 250); c.strokeStyle = '#c9a34e'; c.lineWidth = 8; c.strokeRect(10, 10, 1260, 230);
  chars.forEach((ch, i) => { const x = 640 + (i - (chars.length - 1) / 2) * size;
    if (ch === '□') { c.strokeStyle = '#c98a5a'; c.lineWidth = 7; c.setLineDash([22, 14]); c.strokeRect(x - size * .4, 125 - size * .4, size * .8, size * .8); c.setLineDash([]); }
    else if (ch === '？' || ch === '，') { c.fillStyle = '#c32738'; c.font = `700 ${size * .85}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch === '？' ? '?' : ',', x, 130); } else paintHanzi(c, ch, x, 125, size, '#5a1020'); });
  scrollTex.needsUpdate = true;
}
const scrollModel = (): THREE.Group => { const g = new THREE.Group(); M(g, box(5.7, 1.12, .06), new THREE.MeshBasicMaterial({ map: scrollTex, fog: false })); for (const s of [-1, 1]) { M(g, tube(.09, .09, 1.5, 10), C.verm, s * 2.95, 0, 0); for (const y of [-.8, .8]) M(g, ball(.12, 10), C.gold, s * 2.95, y, 0); } g.traverse(o => { o.castShadow = false; }); return live(g); };

function build(): EggPlace {
  const root = new THREE.Group(), rnd = makeRng(83), solids: number[][] = [];
  const floor = canvasTex(1024, 1024, c => {
    c.fillStyle = '#7fae58'; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 700; i++) { c.fillStyle = ['rgba(150,190,90,.35)', 'rgba(80,130,70,.25)', 'rgba(230,200,110,.16)'][i % 3]; c.beginPath(); c.ellipse(rnd() * 1024, rnd() * 1024, 8 + rnd() * 22, 5 + rnd() * 12, rnd() * 3, 0, 7); c.fill(); }
    // 30 by 30 metres, x from -15, z from -12. The room is all boards; the yard at the right has a path of stones.
    const X = (x: number): number => (x + 15) / 30 * 1024, Z = (z: number): number => (z + 12) / 30 * 1024;
    c.fillStyle = '#6f4526'; c.fillRect(X(-6.6), Z(-7), X(2.7) - X(-6.6), Z(7.4) - Z(-7)); for (let z = -7; z < 7.4; z += .6) for (let i = 0; i < 4; i++) { c.fillStyle = ['#a8744a', '#9e6b42', '#b07c50', '#98663e'][Math.floor(rnd() * 4)]; const w = 9.1 / 4; c.fillRect(X(-6.5 + i * w) + 1.5, Z(z) + 1.5, X(w) - X(0) - 2, Z(.6) - Z(0) - 2.5); }
    for (let i = 0; i < 26; i++) { c.fillStyle = ['#d9cdb8', '#c9bba4'][i % 2]; c.beginPath(); c.ellipse(X(3.6 + rnd() * 3.4), Z(-6 + i * .5), 17, 12, rnd() * 3, 0, 7); c.fill(); }
  });
  M(root, geo('eggfloor', () => new THREE.PlaneGeometry(30, 30)), mat(0xffffff, { k: 'eggfloor', map: floor }), 0, 0, 3, -Math.PI / 2).castShadow = false;
  M(root, geo('plain', () => new THREE.CircleGeometry(95, 40)), 0x7fae58, 0, -.04, 0, -Math.PI / 2).castShadow = false;
  // The room: back wall with two windows, a side wall at the left, the edge of a wall to the yard, and a slice of roof.
  const WALL = 0xf3dcb0; M(root, box(9.4, 3.6, .2), WALL, -1.95, 1.8, -7); M(root, box(.2, 3.6, 3.6), WALL, -6.6, 1.8, -5.3); M(root, box(.2, 3.6, 2.4), WALL, 2.7, 1.8, -5.9); M(root, box(9.4, .5, .24), C.wood, -1.95, .25, -6.96);
  for (const x of [-6.6, -1.95, 2.7]) M(root, tube(.14, .14, 3.8, 10), C.verm, x, 1.9, -6.9); for (const [x, z] of [[-6.6, -3.5], [2.7, -4.7]]) M(root, tube(.14, .14, 3.8, 10), C.verm, x, 1.9, z);
  M(root, box(9.8, .2, .3), C.verm, -1.95, 3.75, -6.8); M(root, roofGeo(3.4, 10.4, 1.3), 0x2b6f68, -1.95, 3.85, -6.9, 0, Math.PI / 2); M(root, box(10.5, .14, .18), C.gold, -1.95, 5.14, -6.9);
  for (const x of [-4.4, .5]) { M(root, box(1.7, 1.2, .1), mat(0xcfe6f2, { glow: .4 }), x, 2.35, -6.88); for (let i = -1; i < 2; i++) { M(root, box(.06, 1.2, .14), C.dark, x + i * .5, 2.35, -6.86); M(root, box(1.7, .06, .14), C.dark, x, 2.35 + i * .4, -6.86); } }
  M(root, box(1.5, 1.7, .5), C.wood, -5.6, .85, -6.5); M(root, box(1.6, .1, .6), C.dark, -5.6, 1.72, -6.5); for (const [x, c] of [[-6, C.jade], [-5.55, C.verm], [-5.15, C.gold]]) M(root, ball(.17, 12), c, x, 1.93, -6.45, 0, 0, 0, [1, 1.15, 1]);
  lanternOn(root, -2, 3.2, -6.2);
  // The yard: a fence, the hen house, a tree, washing on a line.
  const pale: number[][] = []; for (let x = 3.2; x < 11; x += .42) pale.push([x, .5, -7.4]); many(root, box(.1, 1, .06), 0xc9a34e, pale, 1); for (const y of [.35, .75]) M(root, box(8, .07, .07), 0xb98d3c, 7, y, -7.4);
  M(root, box(1.7, 1.1, 1.2), 0xd8a05a, 7.1, .95, -5.9); M(root, roofGeo(1.7, 2.1, .7), 0xb0402f, 7.1, 1.55, -5.9, 0, Math.PI / 2); M(root, tube(.32, .32, .06, 20), C.ink, 7.1, .95, -5.29, Math.PI / 2); M(root, box(.5, .06, 1.1), C.wood, 7.1, .28, -4.9, .45); for (const x of [6.4, 7.8]) M(root, box(.1, .5, 1), C.dark, x, .22, -5.9);
  for (const [x, z, s] of [[9.8, -9.5, 1.5], [4.6, -10.4, 1.2], [13, -5, 1.4], [-11, -9, 1.6], [-9.5, 2, 1.2], [12, 3, 1.3], [-13.5, -3, 1.4], [0, -13, 1.7], [-6, -13.5, 1.4]]) { M(root, tube(.15 * s, .24 * s, 1.8 * s, 7), C.wood, x, .9 * s, z); for (const [dx, y, r, c] of [[0, 2.5, 1.1, 0x5fa85a], [.6, 2.1, .75, 0x7fbf66], [-.6, 2.2, .7, 0x4f9850]]) M(root, geo('ico', () => new THREE.IcosahedronGeometry(1, 1)), c, x + dx * s, y * s, z, 0, 0, 0, r * s); if (Math.hypot(x, z) < 11) solids.push([x, z, .5 * s]); }
  const tuft: number[][] = []; for (let i = 0; i < 130; i++) { const x = rnd() * 26 - 13, z = rnd() * 24 - 11; if (x < -7 || x > 3.3 || z < -8) tuft.push([x, .14, z, .7 + rnd() * .7, rnd() * 6]); } many(root, cone(.09, .36, 4), 0x5c9a48, tuft);
  many(root, ball(1, 14), 0x7fa86a, Array.from({ length: 15 }, (_, i) => { const a = i / 15 * 6.283 + rnd() * .3; return [Math.sin(a) * (48 + rnd() * 9), -3, Math.cos(a) * (48 + rnd() * 9), 11 + rnd() * 5, 0, 8 + rnd() * 6]; }));
  bake(root);
  for (let x = -6.4; x <= 2.6; x += 1.2) solids.push([x, -7, .6]); for (const z of [-6.4, -5.4, -4.6]) solids.push([2.7, z, .3], [-6.6, z, .3]); solids.push([-5.6, -6.3, .8], [7.1, -5.7, 1.1], [TABLE[0], TABLE[1], 1], [CHAIR[0], CHAIR[1], .55]);

  const family = Object.fromEntries(KINS.map(k => { const f = live(kin(k)); root.add(f); return [k, f]; })) as Record<Kin, THREE.Group>;
  // A spot of yolk on Dad's moustache, seen only once he has owned up: nobody should know him without reading.
  const yolk = live(M((family.ba.userData.j as Loose).head, ball(.042, 10), mat(0xffc21a, { glow: .35 }), .13, .15, .375, 0, 0, 0, [1.3, .8, .6])); yolk.castShadow = false;
  const beasts = { cat: cat(), dog: dog(), hen: hen() }; for (const o of Object.values(beasts)) root.add(o);
  const paper = scrollModel(); root.add(paper);
  addPlace(root);

  return {
    root, solids, bounds: { x: 0, z: 0, r: 9 },
    draw: t => {
      for (const k of [...KINS, 'pigsy'] as const) {
        const a = folk[k], f = k === 'pigsy' ? cast.pigsy : family[k]; if (k !== 'pigsy') f.visible = !!a; if (!a) continue;
        f.position.set(a.x, a.y ?? 0, a.z); f.rotation.y = a.r ?? 0;
        const j: Loose = f.userData.j;
        if (a.mood === 'hide' || a.mood === 'think') { animate(f, t, 0, {}); if (a.mood === 'hide') { j.armL.rotation.set(.75, 0, -.12); j.armR.rotation.set(.75, 0, .12); if (j.staff) j.staff.visible = false; } else j.head.rotation.z = .28; } else feel(f, a.mood ?? '', t);
        if (voice.of === k && talk.t > 0) j.head.rotation.x += Math.sin(t * 15) * .09;
      }
      for (const [k, o] of Object.entries(beasts) as ['cat' | 'dog' | 'hen', THREE.Group][]) {
        const a = folk[k]; o.visible = !!a; if (!a) continue;
        const { head, tail } = o.userData as Record<string, THREE.Object3D>, says = voice.of === k && talk.t > 0, glad = a.mood === 'cheer', n = k.charCodeAt(0);
        o.position.set(a.x, (a.y ?? 0) + (glad ? Math.abs(Math.sin(t * 7 + n)) * .3 : 0), a.z); o.rotation.y = a.r ?? 0; o.scale.setScalar(k === 'dog' ? 1.05 : k === 'cat' ? 1.02 : 1);
        head.rotation.set(a.mood === 'sad' ? .5 : a.mood === 'nap' ? .55 : says ? Math.sin(t * 15) * .16 : Math.sin(t * 1.4 + n) * .05, Math.sin(t * .9 + n) * .18, a.mood === 'think' ? .35 : a.mood === 'angry' ? Math.sin(t * 26) * .12 : 0);
        tail.rotation.set(0, Math.sin(t * (k === 'dog' ? 11 : 2.2)) * (k === 'dog' ? .5 : .25), 0);
      }
      yolk.visible = reveal.yolk; paper.visible = banner.text !== null; if (banner.text !== null) { write(banner.text); paper.position.set(banner.x, banner.y + Math.sin(t * 1.6) * .03, banner.z); }
      for (const o of made.values()) o.visible = false;
      for (const [k, at] of stuff) { const o = model(k); o.visible = true; o.position.set(at.x, at.y ?? 0, at.z); o.rotation.set(at.tilt ?? 0, at.r ?? 0, 0); o.scale.setScalar(at.size ?? 1); }
    },
  };
}
let built: EggPlace | null = null;
/** The house, built at the first call. */
export const house = (): EggPlace => built ??= build();
/** Takes everyone and everything away: things stand in the open, not in the place's own group. */
export function clearHouse(): void { stuff.clear(); voice.of = null; banner.text = null; for (const o of made.values()) o.visible = false; for (const k of [...KINS, 'pigsy', 'cat', 'dog', 'hen'] as const) delete folk[k]; }
