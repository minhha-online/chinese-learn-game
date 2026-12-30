// The dragon of Stage 15 (design/stage-15-plan.md), the yard of the hospital it does not fit into, and what stands about in both.
// The meadow's own code (src/world/picnic.ts) puts all of it out.
import * as THREE from 'three';
import type { Loose } from '../game/types';
import { C, G, M, bake, ball, box, canvasTex, cloth, cone, geo, house, lanternOn, many, mat, pill, ring, roofGeo, tube, wire } from './models';

/** dragon: ill, its eyes half shut. dragonsleep: fast asleep. dragonwell: green and wide awake. clinic: the hospital, seen from the road.
 *  heatlow, heatmid, heathigh: a large thermometer. fan: one for the hand. bigfan: one for a giant. quilt: folded. bed: made up, with a pillow. */
export type Care = 'dragon' | 'dragonsleep' | 'dragonwell' | 'clinic' | 'heatlow' | 'heatmid' | 'heathigh' | 'fan' | 'bigfan' | 'quilt' | 'bed';

const JADE = 0x2f9a76, WHITE = 0xf8f4ea;
/** A still group inside a moving one, joined into few meshes. */
const joined = (g: THREE.Group): THREE.Group => { g.userData.live = false; bake(g); g.userData.live = true; return g; };
/** Two bars, one across the other: the mark of the hospital, in green. */
const plus = (g: THREE.Object3D, x: number, y: number, z: number, k: number): void => { M(g, box(.62 * k, .2 * k, .08), mat(0x35b88a, { glow: .5 }), x, y, z); M(g, box(.2 * k, .62 * k, .08), mat(0x35b88a, { glow: .5 }), x, y, z); };

/** Where the head lies, in front of the coils. */
export const HEAD = 1.75;
function dragon(state: 'ill' | 'sleep' | 'well'): THREE.Group {
  const g = new THREE.Group(), well = state === 'well', skin = well ? 0x2fae7c : 0x92b39a, pale = well ? '#2fae7c' : '#92b39a', dark = well ? '#1c8a5e' : '#7d9f88', fin = well ? C.gold : 0xd8c48a, belly = well ? 0xffe9a8 : 0xe6e2c4, scales = cloth(`scale${well}`, pale, dark, 'moon', 12, 3);
  const coils = [[1.5, .44, .44, 0], [1.08, .4, 1.08, -.12], [.62, .34, 1.62, -.2]];
  coils.forEach(([r, thick, y, z], i) => {
    M(g, ring(r, thick, 40), scales, 0, y, z, Math.PI / 2);
    for (let k = 0, n = 13 - i * 3; k < n; k++) { const a = k / n * 6.283 + i * .4; if (Math.cos(a) > .82) continue; M(g, cone(.11, .3, 6), fin, Math.sin(a) * (r + thick * .8), y + .24, z + Math.cos(a) * (r + thick * .8), Math.cos(a) * .7, 0, -Math.sin(a) * .7); }
  });
  M(g, ball(.42, 16), skin, 0, 1.75, -.2, 0, 0, 0, [1, .5, 1]); M(g, wire('dragontail', [[.2, 1.8, -.2], [.55, 2.15, -.3], [.35, 2.5, -.35], [.62, 2.72, -.35]], .13), skin); for (const [x, y, r] of [[.62, 2.86, 0], [.8, 2.76, -.7], [.47, 2.82, .6]]) M(g, cone(.12, .4, 8), fin, x, y, -.35, 0, 0, r);
  // From afar it was taken for a hill: grass and flowers have come to grow on it.
  if (!well) for (const [x, y, z] of [[-1.05, .86, 1], [1.2, .86, .85], [-1.5, .86, -.2], [.85, 1.46, .4], [-.8, 1.46, .45], [-.45, 1.94, .1]]) { for (const k of [-1, 0, 1]) M(g, cone(.035, .24, 5), 0x5f9a4a, x + k * .07, y + .08, z, 0, 0, -k * .3); M(g, ball(.06, 8), x > 0 ? 0xffffff : 0xf28fae, x + .04, y + .22, z); }
  M(g, wire('dragonneck', [[-.95, 1.05, .5], [-.72, 1.02, 1.05], [-.35, .72, 1.4], [0, .55, HEAD - .15]], .33), skin);
  const h = g.userData.head = joined(((): THREE.Group => {
    const o = new THREE.Group(); M(o, ball(.52, 22), skin, 0, .12, 0, 0, 0, 0, [1.08, .86, .95]); M(o, ball(.4, 20), skin, 0, -.02, .5, 0, 0, 0, [1.08, .66, 1]); M(o, ball(.37, 18), belly, 0, -.16, .46, 0, 0, 0, [1.12, .5, 1.02]);
    for (const s of [-1, 1]) {
      M(o, ball(.1, 12), skin, s * .2, .19, .74); M(o, ball(.045, 8), C.ink, s * .2, .2, .84);
      M(o, wire(`whisker${s}`, [[s * .34, .02, .72], [s * .72, .12, .8], [s * .98, -.12, .7], [s * 1.18, -.05, .62]], .026), fin);
      M(o, wire(`antler${s}`, [[s * .2, .48, -.08], [s * .3, .85, -.2], [s * .52, 1.12, -.26]], .055), 0xe8d3a0); M(o, wire(`tine${s}`, [[s * .29, .8, -.18], [s * .2, 1.0, -.12], [s * .24, 1.16, -.08]], .042), 0xe8d3a0);
      M(o, cone(.13, .36, 8), skin, s * .58, .22, -.12, 0, 0, -s * 1.15); for (const [y, z] of [[.34, -.3], [.06, -.36], [-.16, -.3]]) M(o, ball(.19, 10), fin, s * .42, y, z);
      if (state === 'sleep') M(o, wire(`lid${s}`, [[s * .4, .3, .36], [s * .28, .22, .47], [s * .16, .28, .46]], .025), C.ink);
      else { M(o, ball(.15, 16), 0xffffff, s * .26, .33, .34, 0, 0, 0, [1, 1.1, .7]); M(o, ball(.075, 12), C.ink, s * .25, .33, .435, 0, 0, 0, [.8, 1.2, .5]); if (state === 'ill') M(o, ball(.165, 16), 0x7d9f88, s * .26, .4, .335, .25, 0, 0, [1.05, .8, .8]); M(o, pill(.035, .2), dark === '#1c8a5e' ? 0x1c8a5e : 0x6f8f7a, s * .27, .55, .36, 0, 0, Math.PI / 2 + s * (state === 'ill' ? -.35 : .25)); }
      if (state !== 'well') M(o, ball(.12, 12), 0xf08a7a, s * .4, .1, .4, 0, 0, 0, [1, .7, .6]);
    }
    M(o, wire(`dragonmouth${state === 'ill'}`, state === 'ill' ? [[-.3, -.14, .74], [0, -.06, .9], [.3, -.14, .74]] : [[-.32, -.02, .72], [0, -.12, .9], [.32, -.02, .72]], .02), C.ink);
    if (state === 'ill') M(o, ball(.09, 10), mat(0x8fd4f2, { glow: .3 }), .46, .55, .2, 0, 0, 0, [.8, 1.25, .8]);
    return o;
  })()); h.position.set(0, .6, HEAD); g.add(h);
  h.userData.live = true;
  g.userData.breathe = (t: number): void => { const slow = state === 'sleep' ? 1.1 : state === 'ill' ? 2 : 1.6; h.position.y = (well ? .82 : .6) + Math.sin(t * slow) * (well ? .07 : .04); h.rotation.set(state === 'ill' ? .08 : 0, Math.sin(t * .7) * (well ? .16 : .06), Math.sin(t * slow * .5) * .04 + (state === 'sleep' ? .12 : 0)); };
  return g;
}

/** A thermometer as tall as a child. level: how far up it is red, 0 to 1. */
const heat = (level: number, color: number) => (): THREE.Group => {
  const g = new THREE.Group(), low = .62, tall = 1.5; M(g, tube(.42, .5, .12, 20), C.wood, 0, .06, 0); M(g, box(.62, 2.1, .12), 0xfff4d2, 0, 1.3, -.06); M(g, box(.7, .1, .16), C.wood, 0, 2.36, -.06); M(g, box(.7, .1, .16), C.wood, 0, .24, -.06);
  M(g, tube(.09, .09, tall + .1, 14), 0xffffff, 0, low + tall / 2, .04); M(g, ball(.19, 18), mat(color, { glow: .6 }), 0, low - .1, .06); M(g, tube(.065, .065, tall * level, 12), mat(color, { glow: .6 }), 0, low + tall * level / 2, .085);
  for (let i = 0; i <= 6; i++) M(g, box(i % 3 ? .1 : .17, .025, .03), C.ink, .23 - (i % 3 ? .02 : .05), low + .12 + i * .21, .02); return g;
};
const MADE: Record<Care, () => THREE.Group> = {
  dragon: () => dragon('ill'), dragonsleep: () => dragon('sleep'), dragonwell: () => dragon('well'),
  heatlow: heat(.18, 0x46a5e8), heatmid: heat(.52, 0xf2952c), heathigh: heat(.98, 0xe0342b),
  clinic() {
    const g = new THREE.Group(); M(g, box(2.7, .16, 1.8), C.stone, 0, .08, 0); M(g, box(2.4, 1.6, 1.5), WHITE, 0, .9, 0); M(g, box(2.44, .16, 1.54), JADE, 0, .32, 0); M(g, roofGeo(2.1, 2.9, .8), JADE, 0, 1.72, 0, 0, Math.PI / 2); M(g, box(3, .09, .12), C.gold, 0, 2.54, 0);
    M(g, box(.62, 1.05, .06), 0x6b8f9a, 0, .69, .77); M(g, box(.03, 1.05, .08), WHITE, 0, .69, .78); for (const s of [-1, 1]) { M(g, box(.5, .5, .06), C.dark, s * .8, 1, .76); M(g, box(.42, .42, .06), mat(0xffe2a0, { glow: .7 }), s * .8, 1, .78); }
    M(g, tube(.4, .4, .08, 26), WHITE, 0, 2.02, .98, Math.PI / 2); M(g, ring(.4, .04, 26), JADE, 0, 2.02, 1.02); plus(g, 0, 2.02, 1.06, .85); return g;
  },
  fan() { const g = new THREE.Group(); M(g, tube(.4, .46, .5, 20), C.wood, 0, .25, 0); M(g, tube(.03, .035, .5, 8), C.dark, 0, .72, 0, 0, 0, .2); M(g, tube(.34, .34, .03, 26), 0xfff1cf, -.1, 1.18, 0, Math.PI / 2, 0, 0); M(g, ring(.34, .03, 26), C.verm, -.1, 1.18, 0); for (const [x, y] of [[-.12, 1.3], [-.2, 1.12], [0, 1.14]]) M(g, ball(.06, 10), 0xf28fae, x, y, .03, 0, 0, 0, [1, 1, .3]); return g; },
  bigfan() { const g = new THREE.Group(); M(g, tube(.5, .6, .16, 20), C.stone, 0, .08, 0); M(g, tube(.06, .07, 1.3, 8), C.wood, 0, .75, 0); for (let i = -4; i <= 4; i++) { const a = i * .29; M(g, pill(.13, 1), i % 2 ? 0x5fa85a : 0x86c46a, Math.sin(a) * .85, 1.45 + Math.cos(a) * .85, -Math.abs(i) * .012, 0, 0, -a, [1, 1, .3]); } M(g, ball(.17, 12), C.gold, 0, 1.42, .06); return g; },
  quilt() { const g = new THREE.Group(); M(g, box(1.5, .1, .9), C.wood, 0, .55, 0); for (const x of [-.62, .62]) M(g, box(.1, .55, .75), C.dark, x, .27, 0); [0xc8527a, 0xf6d6e0, 0xc8527a].forEach((c, i) => M(g, pill(.13, 1.02), c, 0, .73 + i * .19, 0, 0, 0, Math.PI / 2, [1, 1, 2.6])); return g; },
  bed() { const g = new THREE.Group(); M(g, box(1.5, .14, 2), C.wood, 0, .42, 0); for (const x of [-.65, .65]) for (const z of [-.88, .88]) M(g, tube(.06, .06, .42, 8), C.dark, x, .21, z); M(g, box(1.4, .16, 1.9), WHITE, 0, .56, 0); M(g, box(1.46, .14, 1.2), 0x7fb8a8, 0, .67, .36); M(g, box(1.47, .05, .14), WHITE, 0, .74, -.18); M(g, pill(.16, .6), WHITE, 0, .76, -.66, 0, 0, Math.PI / 2, [1, 1, 1.4]); M(g, box(1.5, .8, .1), C.wood, 0, .75, -.98); return g; },
};
/** The model of one of these things, or null when it is none. */
export const care = (what: string): THREE.Group | null => (MADE as Record<string, () => THREE.Group>)[what]?.() ?? null;

/** The yard in front of the hospital, by day: pale paving, beds under awnings, herbs that dry in the sun, and a cupboard of a hundred drawers. */
export function yard(): THREE.Group {
  const root = new THREE.Group(), map = canvasTex(1024, 1024, c => { c.fillStyle = '#e4dcc6'; c.fillRect(0, 0, 1024, 1024); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { c.fillStyle = ['#eee7d4', '#e8dfca', '#f2ecdb', '#e2d8c0'][(x * 7 + y * 5) % 4]; c.fillRect(x * 64 + (y % 2) * 32 - 30, y * 64 + 2, 60, 60); } });
  M(root, geo('fairground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: 'yardstones', map }), 0, 0, 0, -Math.PI / 2).castShadow = false;
  M(root, geo('mplain', () => new THREE.CircleGeometry(95, 40)), 0x9cbf74, 0, -.05, 0, -Math.PI / 2).castShadow = false;
  // The hospital itself, across the whole back, with a door that is far too small for a dragon.
  M(root, box(17, 5, 3), WHITE, 0, 2.5, -11.6); M(root, box(17.1, .9, 3.1), JADE, 0, .45, -11.6); M(root, roofGeo(4.6, 18.4, 1.9), JADE, 0, 5.1, -11.6, 0, Math.PI / 2); M(root, box(18.6, .18, .2), C.gold, 0, 7.05, -11.6);
  M(root, box(2, 3, .1), C.wood, 0, 1.5, -10.06); M(root, box(1.7, 2.8, .1), 0x6b8f9a, 0, 1.4, -10); M(root, box(.06, 2.8, .14), WHITE, 0, 1.4, -9.98); M(root, tube(.95, .95, .16, 32), WHITE, 0, 5.2, -9.6, Math.PI / 2); M(root, ring(.95, .08, 32), JADE, 0, 5.2, -9.52); plus(root, 0, 5.2, -9.46, 2);
  for (const s of [-1, 1]) for (const x of [3.2, 6]) { M(root, box(1.6, 1.5, .1), C.wood, s * x, 2.6, -10.04); M(root, box(1.36, 1.26, .1), mat(0xffe9b8, { glow: .45 }), s * x, 2.6, -9.99); M(root, box(.07, 1.26, .12), C.wood, s * x, 2.6, -9.97); }
  for (const s of [-1, 1]) {
    // Beds under an awning.
    for (const z of [-5, -1.6]) { const b = MADE.bed(); b.position.set(s * 9.2, 0, z); b.rotation.y = -s * Math.PI / 2; root.add(b); }
    for (const z of [-6.8, .2]) for (const x of [8, 10.4]) M(root, tube(.07, .08, 3, 8), C.wood, s * x, 1.5, z); M(root, box(3, .08, 7.6), s < 0 ? 0xbfe0d2 : 0xf6d6c0, s * 9.2, 3.05, -3.3, 0, 0, s * .1); lanternOn(root, s * 7.6, 2.5, -6.6);
  }
  // The cupboard, and herbs on a rack.
  M(root, box(2.6, 2.2, .7), C.wood, -5.2, 1.1, -8.6); many(root, box(.34, .28, .06), 0xd9a765, Array.from({ length: 30 }, (_, i) => [-6.3 + (i % 6) * .44, .42 + Math.floor(i / 6) * .38, -8.22, 1])); many(root, ball(.035, 6), C.gold, Array.from({ length: 30 }, (_, i) => [-6.3 + (i % 6) * .44, .42 + Math.floor(i / 6) * .38, -8.16, 1]));
  for (const x of [4.2, 6.4]) M(root, tube(.05, .06, 2, 8), C.wood, x, 1, -8.4); M(root, tube(.03, .03, 2.3, 6), C.wood, 5.3, 1.95, -8.4, 0, 0, Math.PI / 2); for (let i = 0; i < 6; i++) { const x = 4.45 + i * .34; M(root, cone(.13, .5, 8), [0x5fa85a, 0x9a7ac0, 0xd9a640][i % 3], x, 1.62, -8.4); M(root, ball(.05, 6), C.verm, x, 1.9, -8.4); }
  for (const [x, z, k] of [[-12.5, -8.5, 1.3], [12.8, -8, 1.4], [-13, 1, 1.2], [13.2, 1.5, 1.1]]) { M(root, tube(.13 * k, .22 * k, 1.6 * k, 7), C.wood, x, .8 * k, z); M(root, geo('ico', () => new THREE.IcosahedronGeometry(1, 1)), 0x5fa85a, x, 2.4 * k, z, 0, 0, 0, 1.4 * k); M(root, geo('ico', () => new THREE.IcosahedronGeometry(1, 1)), 0x86c46a, x, 3.2 * k, z, 0, 0, 0, k); }
  for (const [x, z, r] of [[-17, -13, .4], [17, -13, -.4]]) { const h = house(0xf0dcc0); h.position.set(x, 0, z); h.rotation.y = r; root.add(h); }
  many(root, ball(1, 14), 0x7fa86a, Array.from({ length: 11 }, (_, i) => [(i - 5) * 12, -3, -54 - (i * 7) % 9, 11 + (i * 5) % 4, 0, 9 + (i * 3) % 6]));
  return bake(root);
}
