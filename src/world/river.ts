// The bank of the river of Stage 18 (design/stage-18-plan.md), and what comes up it: lanterns that float, with somebody on board.
// The meadow's own code (src/world/picnic.ts) puts all of it out.
import * as THREE from 'three';
import { makeRng } from '../game/math';
import { cat, dog } from './egg';
import { C, G, M, bake, ball, box, canvasTex, geo, house, lanternOn, many, mat, pill, roofGeo, tube, wire } from './models';

/** float: a paper lantern on a little raft. floatcat, floatdog: with one of them on board. rainday, rainnight, snowday: a window with this weather in it. notes: what a song looks like. */
export type Afloat = `${'float' | 'floatcat' | 'floatdog'}${'' | 1 | 2 | 3 | 4 | 5}` | 'rainday' | 'rainnight' | 'snowday' | `notes${'' | 1 | 2}`;

const live = <T extends THREE.Object3D>(o: T): T => { o.userData.live = true; return o; };
/** Where the water begins. */
export const SHORE = -7.2;

function raft(rider: 'cat' | 'dog' | null): THREE.Group {
  const g = new THREE.Group(), x = rider ? -.42 : 0; M(g, box(rider ? 1.7 : 1.05, .12, .95), C.wood, 0, .06, 0); M(g, box(rider ? 1.74 : 1.09, .05, .12), C.dark, 0, .12, .42); M(g, box(rider ? 1.74 : 1.09, .05, .12), C.dark, 0, .12, -.42);
  M(g, box(.62, .72, .62), mat(0xffb75a, { glow: .75 }), x, .5, 0); for (const y of [.15, .86]) M(g, box(.7, .06, .7), C.verm, x, y, 0); for (const s of [-1, 1]) for (const z of [-.32, .32]) M(g, box(.05, .72, .05), C.verm, x + s * .32, .5, z);
  M(g, ball(.13, 12), mat(0xfff3b8, { glow: 1 }), x, .98, 0, 0, 0, 0, [.7, 1.4, .7]);
  if (rider) { const a = rider === 'cat' ? cat() : dog(); a.position.set(.42, .12, .02); a.scale.setScalar(rider === 'cat' ? .92 : .8); a.rotation.y = -.15; g.add(a); }
  return g;
}
/** A window on two legs, with the weather in it. */
function weather(night: boolean, falls: 'rain' | 'snow'): THREE.Group {
  const g = new THREE.Group(), y = 2.35, sky = night ? 0x26305e : falls === 'snow' ? 0xc4d6ea : 0x8fa6bd; M(g, box(2.1, 1.9, .14), C.wood, 0, y, 0); M(g, box(1.86, 1.66, .1), mat(sky, { glow: .5 }), 0, y, .05); for (const s of [-1, 1]) M(g, tube(.06, .07, 1.5, 8), C.wood, s * .85, .75, 0);
  if (night) { M(g, ball(.2, 18), mat(0xfff3c8, { glow: 1 }), .66, y + .6, .1, 0, 0, 0, [1, 1, .12]); M(g, ball(.17, 18), mat(0x26305e, { glow: .5 }), .75, y + .65, .12, 0, 0, 0, [1, 1, .12]); }
  const cloud = night ? 0x6f7aa8 : falls === 'snow' ? 0xffffff : 0x5f6f86; for (const [x, u, r] of [[-.42, .4, .24], [-.12, .5, .3], [.22, .42, .24]]) M(g, ball(r, 14), cloud, x, y + u, .12, 0, 0, 0, [1.15, .8, .25]);
  for (let i = 0; i < 15; i++) { const x = -.7 + (i % 5) * .32 + (i / 5 | 0) * .08, v = y + .05 - (i / 5 | 0) * .3; if (falls === 'rain') M(g, pill(.026, .15), mat(0xbfe8ff, { glow: .9 }), x, v, .13, 0, 0, -.2); else M(g, ball(.055, 8), mat(0xffffff, { glow: 1 }), x, v, .13, 0, 0, 0, [1, 1, .5]); }
  if (falls === 'snow') M(g, box(1.86, .2, .08), 0xffffff, 0, y - .74, .1); M(g, box(.07, 1.66, .08), C.wood, 0, y, .14); M(g, box(2.3, .1, .36), C.wood, 0, y - .98, .1); return g;
}
/** Notes that hang in the air, over whoever sings. */
function notes(): THREE.Group {
  const g = new THREE.Group(); for (const [x, y, c, two] of [[-.55, 0, 0xffc23a, 0], [.08, .42, 0xff6a4a, 1], [.72, .08, 0x5fd0a8, 0]]) {
    const m = mat(c, { glow: .8 }); M(g, ball(.15, 14), m, x, y, 0, 0, 0, .4, [1.25, .85, .5]); M(g, box(.05, .56, .05), m, x + .15, y + .28, 0);
    if (two) { M(g, ball(.15, 14), m, x + .42, y, 0, 0, 0, .4, [1.25, .85, .5]); M(g, box(.05, .56, .05), m, x + .57, y + .28, 0); M(g, box(.47, .1, .05), m, x + .36, y + .54, 0); } else M(g, wire(`flag${x}`, [[x + .16, y + .54, 0], [x + .32, y + .42, 0], [x + .3, y + .2, 0]], .035), m);
  }
  return g;
}
const MADE: Record<string, () => THREE.Group> = { float: () => raft(null), floatcat: () => raft('cat'), floatdog: () => raft('dog'), rainday: () => weather(false, 'rain'), rainnight: () => weather(true, 'rain'), snowday: () => weather(false, 'snow'), notes };
/** The model of one of these things, or null when it is none. */
export const afloat = (what: string): THREE.Group | null => MADE[what]?.() ?? null;

/** How the bank is now. rain: it falls. roof: the ferryman's shelter stands over the middle, or further back, behind the boards of a test. fleet: lights far out on the water. */
export interface Bank { rain: boolean; roof: '' | 'over' | 'behind'; fleet: boolean }
/** The grassy bank, a landing stage, and the wide river behind. userData.flow(t, how it is now) moves the water, the lights and the rain. */
export function riverbank(): THREE.Group {
  const root = new THREE.Group(), rnd = makeRng(181), map = canvasTex(1024, 1024, c => {
    c.fillStyle = '#7fa862'; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 520; i++) { c.fillStyle = ['rgba(190,215,120,.22)', 'rgba(50,100,70,.2)', 'rgba(230,215,140,.12)'][i % 3]; c.beginPath(); c.ellipse(rnd() * 1024, rnd() * 1024, 10 + rnd() * 32, 6 + rnd() * 16, rnd() * 3, 0, 7); c.fill(); }
    const z = (SHORE + 20) * 25.6; c.fillStyle = '#c9b184'; c.fillRect(0, 0, 1024, z + 26); for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(i * 27, z + 26, 12 + (i * 7) % 9, 0, 7); c.fill(); }
  });
  M(root, geo('fairground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: 'riverbank', map }), 0, 0, 0, -Math.PI / 2).castShadow = false; M(root, geo('mplain', () => new THREE.CircleGeometry(95, 40)), 0x5f8a5a, 0, -.05, 0, -Math.PI / 2).castShadow = false;
  // The water: a wide band with light on its waves, which slides by.
  const waves = canvasTex(512, 256, c => { c.fillStyle = '#3f78a8'; c.fillRect(0, 0, 512, 256); for (let i = 0; i < 70; i++) { c.strokeStyle = ['rgba(150,205,235,.5)', 'rgba(28,70,120,.45)', 'rgba(255,215,140,.28)'][i % 3]; c.lineWidth = 3 + (i % 3); const x = rnd() * 512, y = rnd() * 256, w = 24 + rnd() * 60; for (const k of [-512, 0, 512]) { c.beginPath(); c.moveTo(x + k, y); c.quadraticCurveTo(x + k + w / 2, y - 7, x + k + w, y); c.stroke(); } } }, 6, 2);
  const water = live(M(root, geo('river', () => new THREE.PlaneGeometry(120, 26)), mat(0xffffff, { k: 'riverwater', map: waves }), 0, .03, SHORE - 13, -Math.PI / 2)); water.castShadow = false;
  M(root, box(120, .5, 6), 0x5a8a5c, 0, .1, SHORE - 28); many(root, ball(1, 14), 0x4f7a68, Array.from({ length: 13 }, (_, i) => [(i - 6) * 11, -2, -56 - (i * 7) % 9, 10 + (i * 5) % 4, 0, 8 + (i * 3) % 7]));
  for (const [x, z, r] of [[-15, SHORE - 27, .2], [-8, SHORE - 28, 0], [13, SHORE - 27.5, -.2]]) { const h = house(0xe6d0ae); h.position.set(x, .3, z); h.rotation.y = r; root.add(h); } // somebody lives over there
  // The landing stage, the ferryman's boat, reeds and willows.
  for (let i = 0; i < 9; i++) M(root, box(2, .12, .42), i % 2 ? 0xa9713a : 0xb9803f, -8.4, .3, SHORE + 1.4 - i * .48); for (const z of [SHORE + 1.4, SHORE - 2.4]) for (const s of [-1, 1]) M(root, tube(.1, .12, 1.3, 8), C.dark, -8.4 + s * .95, .5, z);
  M(root, box(1.1, .4, 3.2), C.wood, -10.4, .25, SHORE - 1.6); M(root, box(.86, .1, 2.9), C.dark, -10.4, .47, SHORE - 1.6); M(root, box(1.1, .1, .3), 0xb9803f, -10.4, .52, SHORE - 1.2);
  const reeds: number[][] = [], heads: number[][] = []; for (let i = 0; i < 90; i++) { const x = (i % 2 ? 1 : -1) * (5.6 + rnd() * 13), z = SHORE + .5 - rnd() * 1.2, h = .8 + rnd() * .5; if (x < -7 && x > -11.4) continue; reeds.push([x, h * .5, z, h]); if (i % 3 === 0) heads.push([x, h, z, 1]); }
  many(root, tube(.02, .035, 1, 5), 0x6f9a4a, reeds); many(root, pill(.05, .16), 0x7a4a22, heads);
  for (const [x, z, k] of [[5.9, -7.4, 1], [-13, -4, 1.25], [12.6, -5, 1.2]]) { // the first stands where the tree of the meadow stands
    M(root, tube(.2 * k, .34 * k, 3.2 * k, 9), C.wood, x, 1.6 * k, z); for (const [dx, dy, dz, r] of [[0, 3.6, 0, 1.25], [-.9, 3.3, .2, .9], [.95, 3.2, 0, .95]]) M(root, ball(r, 14), 0x6fa65a, x + dx * k, dy * k, z + dz * k, 0, 0, 0, [k, .7 * k, k]);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; M(root, pill(.05, 1.3), i % 2 ? 0x86bc66 : 0x6fa65a, x + Math.sin(a) * 1.55 * k, 2.55 * k, z + Math.cos(a) * 1.3 * k); }
  }
  for (let i = 0; i < 6; i++) lanternOn(root, 7.6 + i * .95, 3.3 - Math.sin((i + .5) / 6 * Math.PI) * .5, -3.2); for (const x of [7.2, 13]) M(root, tube(.07, .09, 3.6, 8), C.wood, x, 1.8, -3.2);

  // The ferryman's shelter: four posts and a straw roof.
  const roof = live(new THREE.Group()); roof.userData.live = false; for (const s of [-1, 1]) for (const z of [-1.9, -5.9]) M(roof, tube(.11, .13, 4.2, 10), C.wood, s * 4.7, 2.1, z); for (const z of [-1.9, -5.9]) M(roof, box(9.9, .18, .18), C.dark, 0, 4.2, z);
  M(roof, roofGeo(5.6, 11, 1.7), 0xc9a24a, 0, 4.25, -3.9, 0, Math.PI / 2); M(roof, box(11.2, .16, .2), 0x9a7430, 0, 5.98, -3.9); for (const x of [-3, 0, 3]) lanternOn(roof, x, 3.55, -1.95); bake(roof); live(roof); root.add(roof);

  // Lights far out, and rain.
  const fleet = live(new THREE.Group()), glow: number[][] = [], paper: number[][] = []; for (let i = 0; i < 26; i++) { const x = (i * 37 % 26 - 13) * 1.5, z = SHORE - 9 - (i * 17 % 13), y = .42; glow.push([x, y, z, 1]); paper.push([x, .12, z, 1]); }
  many(fleet, box(.55, .7, .55), mat(0xffa94a, { glow: 1 }), glow); many(fleet, box(.8, .1, .8), C.dark, paper); root.add(fleet);
  const N = 260, drops = live(new THREE.InstancedMesh(tube(.014, .014, .62, 4), new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: .62 }), N)) as unknown as THREE.InstancedMesh, at = Array.from({ length: N }, () => [(rnd() - .5) * 26, rnd() * 9, SHORE - 6 + rnd() * 15]), m = new THREE.Matrix4(); drops.frustumCulled = false; root.add(drops);
  root.userData.flow = (t: number, how: Bank): void => {
    waves.offset.x = t * .012 % 1; fleet.visible = how.fleet; fleet.position.set(Math.sin(t * .11) * 1.2, Math.sin(t * 1.3) * .05, 0); roof.visible = !!how.roof; const back = how.roof === 'behind' ? 3.1 : 0; roof.position.z = -back; drops.visible = how.rain; if (!how.rain) return;
    // Under the shelter it is dry.
    at.forEach(([x, y, z], i) => { const h = ((y - t * 11) % 9 + 9) % 9, dry = how.roof && Math.abs(x) < 5.5 && z > -7 - back && z < -1.2 - back; m.makeTranslation(x, dry ? -9 : h, z); drops.setMatrixAt(i, m); }); drops.instanceMatrix.needsUpdate = true;
  };
  return bake(root);
}
