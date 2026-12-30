// The tailor's shop of Stage 12 (design/stage-12-plan.md): the room, the clothes that hang in it, and what the Word-Eater puts on.
// The meadow's own code (src/world/picnic.ts) puts all of it out.
import * as THREE from 'three';
import { C, G, M, bake, ball, box, canvasTex, geo, lanternOn, many, mat, pill, ring, tube } from './models';

/** Things for the shop and the lane. coats: a rail with three of them. oldcoat: worn and patched. robe: the one in the window.
 *  goods: the shelves of a supermarket. sign: the shop's old sign, bitten. */
export type Ware = 'coatred' | 'coatblue' | 'coatgreen' | 'coatbig' | 'coatsmall' | 'coats' | 'coatsbig' | 'coatssmall' | 'oldcoat' | 'robe' | 'goods' | 'books' | 'sign' | 'coins';
/** What the Word-Eater can have on. */
export type Wear = 'rags' | 'lent' | 'big' | 'small' | 'new';

const RED = 0xc8324a, BLUE = 0x2f78b8, GREEN = 0x3f9a62, ROSE = 0xe58aa6;
const both = (color: number): THREE.MeshToonMaterial => mat(color, { side: THREE.DoubleSide });
/** One coat with spread sleeves, its hem at y. */
function coat(g: THREE.Object3D, x: number, y: number, z: number, k: number, color: number, trim: number): void {
  const c = G(g, x, y, z); c.scale.setScalar(k);
  M(c, tube(.27, .5, 1.05, 18), color, 0, .55, 0, 0, 0, 0, [1, 1, .55]); M(c, tube(.51, .53, .09, 18), trim, 0, .06, 0, 0, 0, 0, [1, 1, .56]); M(c, ball(.27, 16), color, 0, 1.06, 0, 0, 0, 0, [1, .5, .6]);
  for (const s of [-1, 1]) { M(c, tube(.12, .17, .74, 12), color, s * .47, .82, 0, 0, 0, s * .75); M(c, tube(.18, .18, .09, 12), trim, s * .72, .56, 0, 0, 0, s * .75); M(c, box(.07, .5, .04), trim, s * .07, .95, .17, -.12, 0, s * .32); }
  for (const h of [.3, .52, .74]) M(c, ball(.045, 8), trim, .02, h, .27 - (h - .3) * .16);
}
const stand = (g: THREE.Object3D, y: number): void => { M(g, tube(.38, .44, .08, 18), C.dark, 0, .04, 0); M(g, tube(.035, .035, y, 8), C.wood, 0, y / 2, 0); };
const single = (k: number, color: number, trim: number, low = .42) => (): THREE.Group => { const g = new THREE.Group(); stand(g, low + k * 1.25); coat(g, 0, low, 0, k, color, trim); return g; };
/** Three coats side by side on a rail. */
const rail = (k: number) => (): THREE.Group => {
  const g = new THREE.Group(), top = .4 + k * 1.3; for (const s of [-1, 1]) { M(g, tube(.04, .05, top, 8), C.dark, s * .92, top / 2, -.12); M(g, box(.08, .07, .6), C.dark, s * .92, .04, -.05); } M(g, tube(.035, .035, 1.96, 8), C.gold, 0, top, -.12, 0, 0, Math.PI / 2);
  [[RED, C.gold], [BLUE, C.cream], [GREEN, 0xffe08a]].forEach(([a, b], i) => coat(g, (i - 1) * .56, .36, i % 2 ? .1 : 0, k * .82, a, b)); return g;
};
/** The coat in the window: long, red, with gold stars. */
function robe(g: THREE.Object3D, y: number): void {
  coat(g, 0, y, 0, 1.2, RED, C.gold);
  for (const [x, h, z] of [[-.22, .36, .33], [.24, .62, .28], [-.2, .84, .24], [.3, .25, .32], [-.4, .2, .24]]) M(g, geo('star', () => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * .6283, r = i % 2 ? .035 : .085; if (i) s.lineTo(Math.sin(a) * r, Math.cos(a) * r); else s.moveTo(0, r); } return new THREE.ExtrudeGeometry(s, { depth: .02, bevelEnabled: false }); }), mat(0xffe08a, { glow: .6 }), x, y + h, z);
}
/** The models by name. */
export const WARES: Record<Ware, () => THREE.Group> = {
  coatred: single(1, RED, C.gold), coatblue: single(1, BLUE, C.cream), coatgreen: single(1, GREEN, 0xffe08a), coatbig: single(1.7, BLUE, C.cream, .16), coatsmall: single(.55, ROSE, C.cream, .8),
  coats: rail(.95), coatsbig: rail(1.6), coatssmall: rail(.5),
  oldcoat() { const g = new THREE.Group(); stand(g, 1.6); coat(g, 0, .42, 0, 1, 0x9a8f86, 0x7d736c); for (const [x, y, z, r, c] of [[-.2, .86, .29, .3, 0xc9a35a], [.24, .68, .3, -.2, 0x7f97a8], [.02, 1.2, .24, .1, 0xb77a6a]]) M(g, box(.24, .22, .03), c, x, y, z, 0, 0, r); for (let i = 0; i < 5; i++) M(g, box(.09, .2, .04), 0x9a8f86, (i - 2) * .2, .36, .2, 0, 0, (i % 2 - .5) * .7); return g; },
  robe() { const g = new THREE.Group(); M(g, tube(.7, .8, .2, 24), C.wood, 0, .1, 0); M(g, ring(.72, .04, 26), C.gold, 0, .2, 0, Math.PI / 2); M(g, tube(.04, .04, 1.9, 8), C.dark, 0, 1, 0); robe(g, .5); return g; },
  goods() {
    const g = new THREE.Group(); for (const s of [-1, 1]) M(g, box(.08, 1.9, .7), 0x4a78a8, s * .98, .95, 0); M(g, box(1.96, 1.9, .06), 0xd9ecf4, 0, .95, -.33);
    [.2, .76, 1.32].forEach((y, r) => { M(g, box(1.92, .07, .7), 0xf4f7fa, 0, y, 0); for (let i = 0; i < 5; i++) { const x = (i - 2) * .36, c = [0xf07a4a, 0x8fd06a, 0xf6d05a, 0xd8527a, 0x5aa8d0][(i + r * 2) % 5]; if (r === 0) M(g, tube(.13, .13, .34, 12), c, x, y + .2, .08); else if (r === 1) M(g, box(.24, .34, .24), c, x, y + .2, .08); else M(g, ball(.15, 12), c, x, y + .18, .08); } }); return g;
  },
  books() { const g = new THREE.Group(); M(g, box(1.7, .1, .9), C.wood, 0, .75, 0); for (const x of [-.7, .7]) M(g, box(.12, .75, .7), C.dark, x, .37, 0); const cols = [RED, BLUE, GREEN, C.gold, 0x7a5aa8]; for (let i = 0; i < 9; i++) M(g, box(.13, .56 + (i % 3) * .08, .42), cols[i % 5], -.62 + i * .155, 1.1 + (i % 3) * .04, 0, 0, 0, i === 8 ? -.18 : 0); return g; },
  sign() {
    const g = new THREE.Group(), map = canvasTex(512, 256, c => { c.fillStyle = '#7a4a22'; c.fillRect(0, 0, 512, 256); c.strokeStyle = '#d9a640'; c.lineWidth = 14; c.strokeRect(12, 12, 488, 232); c.fillStyle = '#3a2010'; for (const [x, y, r] of [[60, 0, 62], [150, -6, 50], [512, 90, 76], [470, 190, 58], [250, 256, 60], [340, 262, 44]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.strokeStyle = 'rgba(217,166,64,.4)'; c.lineWidth = 10; c.beginPath(); c.moveTo(170, 90); c.lineTo(200, 160); c.moveTo(300, 80); c.lineTo(330, 90); c.stroke(); });
    M(g, box(2.1, 1.1, .12), C.dark, 0, .75, 0, -.14); M(g, geo('oldsign', () => new THREE.PlaneGeometry(2, 1)), mat(0xffffff, { k: 'oldsign', map }), 0, .76, .075, -.14); for (const s of [-1, 1]) M(g, box(.1, .5, .5), C.wood, s * .7, .14, -.1); return g;
  },
  coins() { const g = new THREE.Group(); M(g, tube(.62, .62, .1, 22), C.wood, 0, .7, 0); M(g, tube(.1, .28, .7, 12), C.dark, 0, .35, 0); for (const [x, z, n] of [[-.2, .1, 2], [.2, -.08, 1], [.1, .26, 1]]) for (let i = 0; i < n; i++) M(g, tube(.13, .13, .05, 16), C.gold, x, .79 + i * .06, z); M(g, ball(.07, 10), RED, -.3, .8, -.2, 0, 0, 0, [1, .4, 1]); return g; },
};

/** A band of cloth around the round body: r how wide, from a to b (shares of the way from its top to its foot). */
const band = (g: THREE.Object3D, r: number, a: number, b: number, color: number): void => { M(g, geo(`band${r}/${a}/${b}`, () => new THREE.SphereGeometry(r, 28, 10, 0, Math.PI * 2, Math.PI * a, Math.PI * (b - a))), both(color), 0, .62, 0, 0, 0, 0, [1.1, 1, 1.04]); };
const hem = (g: THREE.Object3D, r: number, at: number, color: number, fat = .035): void => { M(g, ring(r * Math.sin(Math.PI * at), fat, 30), color, 0, .62 + r * Math.cos(Math.PI * at), 0, Math.PI / 2, 0, 0, [1.1, 1.04, 1]); };
const sleeves = (g: THREE.Object3D, color: number, trim: number): void => { for (const s of [-1, 1]) { M(g, pill(.15, .16), color, s * .64, .48, .12, .2, 0, s * .35); M(g, ring(.13, .035, 14), trim, s * .7, .35, .16, Math.PI / 2 - .2, s * -.35); } };
const buttons = (g: THREE.Object3D, color: number): void => { for (const [y, z] of [[.36, .6], [.24, .5]]) M(g, ball(.045, 8), color, 0, y, z); };
/** Clothes that fit the Word-Eater, more or less: they lie around its body and leave the face free. */
export const WEAR: Record<Wear, () => THREE.Group> = {
  rags() { const g = new THREE.Group(); band(g, .58, .6, .74, 0xb9ae9c); for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283; M(g, box(.2, .2 + (i % 3) * .06, .03), [0xd9cfba, 0xa89c88, 0xc7bca6][i % 3], Math.sin(a) * .6, .28 - (i % 2) * .05, Math.cos(a) * .56, .25 * Math.cos(a), a, (i % 2 - .5) * .5); } for (const a of [-.5, .35, 1.3]) M(g, box(.09, .012, .03), C.ink, Math.sin(a) * .63, .3, Math.cos(a) * .59, 0, a, .3); return g; },
  lent() { const g = new THREE.Group(); band(g, .6, .58, .86, GREEN); hem(g, .6, .58, 0xffe08a); hem(g, .6, .86, 0xffe08a); sleeves(g, GREEN, 0xffe08a); buttons(g, 0xffe08a); return g; },
  big() { const g = new THREE.Group(); band(g, .82, .56, .78, BLUE); hem(g, .82, .56, C.cream, .05); for (const s of [-1, 1]) { M(g, pill(.19, .62), BLUE, s * .88, .34, .34, 1.1, 0, s * .2); M(g, ring(.2, .04, 16), C.cream, s * .95, .16, .72, .4); } for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; M(g, ball(.2, 10), BLUE, Math.sin(a) * .7, .1, Math.cos(a) * .66, 0, 0, 0, [1.2, .5, 1]); } return g; },
  small() { const g = new THREE.Group(); band(g, .59, .6, .69, ROSE); hem(g, .59, .6, C.cream, .025); hem(g, .59, .69, C.cream, .025); for (const s of [-1, 1]) M(g, ball(.12, 10), ROSE, s * .6, .54, .1); M(g, ball(.05, 8), C.gold, .06, .37, .66); return g; },
  new() { const g = new THREE.Group(); band(g, .62, .57, .9, RED); hem(g, .62, .57, C.gold, .05); hem(g, .62, .9, C.gold, .045); sleeves(g, RED, C.gold); buttons(g, C.gold); for (const [a, y] of [[.5, .36], [-.55, .3], [1.2, .28], [-1.25, .38], [2.6, .34], [-2.7, .3]]) M(g, ball(.05, 8), mat(0xffe08a, { glow: .6 }), Math.sin(a) * .67, y, Math.cos(a) * .6, 0, 0, 0, [1, 1, .6]); return g; },
};

/** The room: wooden floor, rolls of cloth on the shelves, and a window at the back. userData.robe is the coat in that window, with its price tag. */
export function shop(): THREE.Group {
  const root = new THREE.Group(), map = canvasTex(1024, 1024, c => { for (let i = 0; i < 26; i++) { c.fillStyle = ['#b98256', '#c18b5e', '#b07a4e', '#c79266'][i * 7 % 4]; c.fillRect(0, i * 40, 1024, 40); c.fillStyle = 'rgba(70,35,20,.45)'; c.fillRect(0, i * 40, 1024, 3); for (let k = 0; k < 4; k++) c.fillRect((i * 173 + k * 290) % 1024, i * 40, 4, 40); } });
  M(root, geo('fairground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: 'shopfloor', map }), 0, 0, 0, -Math.PI / 2).castShadow = false;
  M(root, geo('mplain', () => new THREE.CircleGeometry(95, 40)), 0x4a3038, 0, -.05, 0, -Math.PI / 2).castShadow = false;
  // A carpet, the walls, and beams.
  M(root, box(11, .03, 6.4), 0x8f3048, 0, .015, .6).castShadow = false; M(root, box(10.4, .032, 5.8), 0xb4566a, 0, .017, .6).castShadow = false;
  const wall = 0x9fc0a8, low = 0x6d8f7c; for (const s of [-1, 1]) { M(root, box(8.6, 11, .3), wall, s * 7, 5.5, -9.6); M(root, box(8.6, 1.5, .1), low, s * 7, .75, -9.4); M(root, box(.3, 11, 20), wall, s * 11.3, 5.5, 0); M(root, box(.1, 1.5, 20), low, s * 11.1, .75, 0); }
  M(root, box(5.6, 5.6, .3), wall, 0, 8.2, -9.6); M(root, box(5.6, .9, .5), low, 0, .45, -9.5);
  M(root, geo('nightpane', () => new THREE.PlaneGeometry(5.6, 4.6)), mat(0x26305e, { glow: .45 }), 0, 3.2, -9.7); M(root, ball(.42, 18), mat(0xfff3c8, { glow: .9 }), 1.7, 4.5, -9.66, 0, 0, 0, [1, 1, .1]);
  for (const [x, w, h, y] of [[-2.75, .22, 4.8, 3.2], [2.75, .22, 4.8, 3.2], [0, 5.7, .22, 5.5], [0, 5.7, .22, .92]]) M(root, box(w, h, .4), C.wood, x, y, -9.45);
  for (const z of [-7, -1.5, 4]) M(root, box(22.6, .4, .4), C.dark, 0, 8.4, z);
  M(root, box(23, .2, 21), 0x5a3a2c, 0, 8.75, .5).castShadow = false; // the ceiling, which must not darken the room
  // Shelves with rolls of cloth on both sides of the window.
  const rolls: Record<number, number[][]> = {}, cols = [RED, BLUE, GREEN, C.gold, ROSE, 0x7a5aa8, 0xf3e7cf];
  for (const s of [-1, 1]) { for (const x of [3.6, 7, 10.4]) M(root, box(.14, 4.6, .9), C.wood, s * x, 2.3, -8.9); for (const [r, y] of [[0, .55], [1, 1.75], [2, 2.95], [3, 4.15]]) { M(root, box(6.9, .12, .95), 0xa5673a, s * 7, y, -8.9); for (let i = 0; i < 14; i++) if ((i * 5 + r * 3) % 11) (rolls[cols[(i * 3 + r * 2 + (s > 0 ? 1 : 0)) % 7]] ??= []).push([s * (3.95 + i * .47), y + .56, -8.8, 1]); } }
  for (const [c, at] of Object.entries(rolls)) many(root, tube(.19, .19, .95, 12), Number(c), at);
  // A cutting table on the left, a mirror on the right, and lamps.
  M(root, box(1.5, .12, 4), 0xc98f58, -9.3, 1.1, -3.4); for (const x of [-9.9, -8.7]) for (const z of [-5.2, -1.6]) M(root, box(.14, 1.1, .14), C.dark, x, .55, z); M(root, box(.9, .05, 1.8), ROSE, -9.3, 1.19, -3.8, 0, .12); M(root, pill(.13, 1.1), BLUE, -9.2, 1.3, -2.1, Math.PI / 2, 0, .3);
  M(root, geo('mirror', () => new THREE.CircleGeometry(1, 34)), mat(0xd6e8f2, { glow: .3 }), 9.2, 2.2, -5.2, 0, -.9, 0, [.85, 1.35, 1]); M(root, ring(1, .09, 34), C.gold, 9.2, 2.2, -5.2, 0, -.9, 0, [.87, 1.37, 1]); M(root, box(.9, .9, .3), C.dark, 9.3, .45, -5.3, 0, -.9);
  M(root, tube(.05, .05, 2.2, 8), C.dark, 5.9, 1.1, -7.4); M(root, ball(.3, 16), 0xe9d7b8, 5.9, 2.1, -7.4, 0, 0, 0, [1, 1.3, .8]); M(root, tube(.3, .46, .7, 16), 0xe9d7b8, 5.9, 1.5, -7.4, 0, 0, 0, [1, 1, .8]); // where the tree of the meadow stands
  for (const [x, z] of [[-6.4, -6.8], [-3.4, -6.8], [3.4, -6.8], [6.4, -6.8], [-9.6, 0], [9.6, 0]]) { M(root, tube(.015, .015, 3.2, 5), C.dark, x, 6.7, z); lanternOn(root, x, 5, z); }
  const inWindow = new THREE.Group(); M(inWindow, tube(1.1, 1.2, .5, 26), C.wood, 0, .25, 0); M(inWindow, ring(1.1, .05, 30), C.gold, 0, .5, 0, Math.PI / 2); M(inWindow, tube(.04, .04, 1.9, 8), C.dark, 0, 1.4, 0); robe(inWindow, .85); M(inWindow, box(.34, .22, .03), 0xfffdf4, .62, 1.12, .42, 0, .2, -.2); M(inWindow, tube(.008, .008, .3, 4), C.ink, .56, 1.36, .4, 0, 0, .25);
  bake(root); bake(inWindow); inWindow.userData.live = true; inWindow.position.set(0, 0, -7.6); inWindow.scale.setScalar(1.25); root.add(inWindow); root.userData.robe = inWindow; return root;
}
