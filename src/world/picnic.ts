// The picnic of The Empty Seat (design/stage-9-plan.md): a meadow behind the village, a cloth under a tree, and a seat nobody sits on yet.
// Built when the player first goes in. What stands about is set by the step, so any step can be shown at once.
import * as THREE from 'three';
import { makeRng } from '../game/math';
import type { Loose } from '../game/types';
import { C, G, M, bake, ball, box, bucket, bunStall, canvasTex, cone, geo, hanziGeo, kin, lanternOn, many, mat, pill, ring, teaTable, tube } from './models';
import { feel, type Mood } from './house';
import { addPlace, cast, world } from './scene';

export type Drink = 'tea' | 'milk' | 'water';
/** drink: what is in the hands. foam: milk above the lip. bite: an apple in the hands. */
export interface Guest { x: number; z: number; r?: number; mood?: Mood; drink?: Drink; foam?: boolean; bite?: boolean }
/** Who stands where; whoever is not named is not there. Pigsy goes with the friends when he is not named. */
export const guests: Partial<Record<'villager' | 'mei' | 'pigsy', Guest>> = {};
export type Thing = Drink | 'apples' | 'buns' | 'cow' | 'spill' | 'hamper0' | 'hamper1' | 'hamper2' | 'hamper3';
/** What stands where. open: a hamper with its lid up. crown: the cow is a guest now. */
export const spread = new Map<Thing, { x: number; z: number; y?: number; r?: number; open?: boolean; crown?: boolean; size?: number }>();
/** The lantern at the end: the word on it, and how far it has risen, 0 to 1. The hour is as in setSky. */
export const evening: { word: string; rise: number; day: number } = { word: '', rise: 0, day: .4 };
/** The empty seat, in the middle of the cloth. */
export const SEAT = { x: 0, z: -3.3 };

export interface PicnicPlace { root: THREE.Group; solids: number[][]; bounds: { x: number; z: number; r: number }; draw: (t: number) => void }

const live = <T extends THREE.Object3D>(o: T): T => { o.userData.live = true; return o; };
/** Joins a moving group's own parts into few meshes. */
const pack = <T extends THREE.Object3D>(o: T): T => { o.userData.live = false; bake(o); return live(o); };
const MILK = 0xfffdf4, WICKER = 0xc99a50, APPLE = 0xd8342b;
const POUR: Record<Drink, number> = { tea: 0xb5722a, milk: MILK, water: C.water };

function apple(g: THREE.Object3D, x: number, y: number, z: number, r = .19): void { M(g, ball(r, 14), APPLE, x, y, z, 0, 0, 0, [1.05, .95, 1.05]); M(g, tube(.015, .015, .1, 5), C.dark, x, y + r, z, .2); M(g, ball(.05, 8), 0x6fae4a, x + .06, y + r + .03, z, 0, 0, 0, [1.4, .4, .8]); }
function hamper(): THREE.Group {
  const g = new THREE.Group(); M(g, box(1.5, .8, 1), WICKER, 0, .4, 0); for (const y of [.2, .42, .64]) M(g, box(1.54, .05, 1.04), 0xa87a38, 0, y, 0); for (const x of [-.5, 0, .5]) M(g, box(.05, .8, 1.03), 0xa87a38, x, .4, 0);
  pack(g); const lid = g.userData.lid = live(G(g, 0, .82, -.5)) as THREE.Group; M(lid, box(1.58, .12, 1.08), 0xb98842, 0, .04, .5); M(lid, box(.3, .1, .08), C.verm, 0, .02, 1.05); pack(lid); return g;
}
/** A cow that has no idea why it was invited. */
function cow(): THREE.Group {
  const g = new THREE.Group(), white = 0xfbf5ea, black = 0x3a2a30, pink = 0xf2a8a0;
  M(g, pill(.62, 1.05), white, 0, 1.25, 0, Math.PI / 2); for (const [x, y, z, r] of [[.45, 1.5, .2, .36], [-.48, 1.35, -.35, .4], [.2, 1.72, -.5, .32]]) M(g, ball(r, 14), black, x, y, z, 0, 0, 0, [.7, .75, 1]);
  for (const x of [-.32, .32]) for (const z of [-.6, .6]) { M(g, tube(.13, .11, .85, 10), white, x, .5, z); M(g, tube(.12, .13, .16, 10), C.ink, x, .08, z); }
  M(g, ball(.24, 14), pink, 0, .72, -.45, 0, 0, 0, [1, .7, 1]); M(g, tube(.03, .03, .8, 6), white, 0, 1.2, -1.2, .25); M(g, ball(.1, 10), black, 0, .8, -1.32); pack(g);
  const h = g.userData.head = live(G(g, 0, 1.75, 1.05)) as THREE.Group;
  M(h, ball(.4, 18), white, 0, 0, .1, 0, 0, 0, [.9, 1.05, .95]); M(h, ball(.3, 16), pink, 0, -.2, .42, 0, 0, 0, [1.1, .75, .8]); for (const s of [-1, 1]) { M(h, ball(.04, 8), black, s * .1, -.18, .66); M(h, ball(.07, 10), C.ink, s * .19, .1, .43, 0, 0, 0, [1, 1.4, .6]); M(h, ball(.18, 12), s < 0 ? black : white, s * .47, .1, .02, 0, 0, s * -.4, [1.3, .6, .5]); M(h, cone(.07, .26, 8), 0xe6d3a8, s * .2, .47, .05, 0, 0, s * -.35); }
  pack(h); const crown = g.userData.crown = live(G(h, 0, .4, .1)) as THREE.Group; M(crown, ring(.31, .05, 20), 0x5fa85a, 0, 0, 0, Math.PI / 2); for (let i = 0; i < 8; i++) { const a = i * .785; M(crown, ball(.1, 8), [0xf28fae, 0xf2b32c, 0xffffff][i % 3], Math.sin(a) * .31, .04, Math.cos(a) * .31); } pack(crown);
  return g;
}
const table = (g: THREE.Group): void => { M(g, tube(.62, .62, .1, 22), C.wood, 0, .7, 0); M(g, tube(.1, .28, .7, 12), C.dark, 0, .35, 0); };
const MADE: Record<string, () => THREE.Group> = {
  tea: teaTable, buns: bunStall, cow, hamper,
  spill() { const g = new THREE.Group(); for (const [x, z] of [[-1.1, .1], [-.75, .75], [-.3, .35], [.35, .8], [.7, .2], [1.15, .65], [.1, 1.2]]) apple(g, x, .19, z); return g; },
  water() { const g = new THREE.Group(); table(g); const b = bucket(); b.position.y = .75; g.add(b); return g; },
  milk() { const g = new THREE.Group(); table(g); M(g, tube(.2, .3, .5, 18), 0xe8eef6, -.12, 1, 0); M(g, tube(.24, .2, .16, 18), 0xe8eef6, -.12, 1.3, 0); M(g, tube(.21, .21, .03, 18), MILK, -.12, 1.38, 0); M(g, ring(.17, .035, 16), C.blue, -.44, 1.08, 0); M(g, tube(.13, .1, .24, 14), 0xe8eef6, .34, .87, .15); M(g, tube(.11, .11, .02, 14), MILK, .34, .99, .15); return g; },
  apples() { const g = new THREE.Group(); table(g); M(g, tube(.5, .36, .26, 20), WICKER, 0, .87, 0); for (const [x, y, z] of [[0, 1.06, 0], [.27, 1.04, .1], [-.27, 1.04, .08], [.08, 1.04, -.28], [-.05, 1.05, .28], [.02, 1.32, .03]]) apple(g, x, y, z); return g; },
};
const made = new Map<Thing, THREE.Group>();
/** The model of a thing, made at the first call. */
function model(k: Thing): THREE.Group {
  let g = made.get(k);
  if (!g) { const what = k.replace(/\d/, ''); g = MADE[what](); if (what !== 'cow' && what !== 'hamper') pack(g); g.visible = false; world.add(g); made.set(k, g); }
  return g;
}

function build(): PicnicPlace {
  const root = new THREE.Group(), rnd = makeRng(97), px = (v: number): number => (v + 20) * 25.6;
  const map = canvasTex(1024, 1024, c => {
    c.fillStyle = '#8fb860'; c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 560; i++) { c.fillStyle = ['rgba(210,225,130,.25)', 'rgba(70,125,70,.18)', 'rgba(245,220,130,.14)'][i % 3]; c.beginPath(); c.ellipse(rnd() * 1024, rnd() * 1024, 10 + rnd() * 34, 8 + rnd() * 20, rnd() * 3, 0, 7); c.fill(); }
    // The cloth: red and cream squares.
    const s = 26; for (let y = 0; y < 6; y++) for (let x = 0; x < 13; x++) { c.fillStyle = (x + y) % 2 ? '#fff1cf' : '#d8564a'; c.fillRect(px(-6.6) + x * s * 1.02, px(-5.9) + y * s, s * 1.03, s + 1); }
    c.strokeStyle = '#a93a34'; c.lineWidth = 5; c.strokeRect(px(-6.6), px(-5.9), 13 * s * 1.02, 6 * s);
  });
  M(root, geo('pcground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: 'picnic', map }), 0, 0, 0, -Math.PI / 2).castShadow = false;
  M(root, geo('mplain', () => new THREE.CircleGeometry(95, 40)), 0x8fb860, 0, -.05, 0, -Math.PI / 2).castShadow = false;
  // The old tree over the cloth, flowers, a wood around the meadow, and hills.
  M(root, tube(.34, .55, 3.6, 10), C.wood, 5.9, 1.8, -7.4); for (const [x, y, z, r] of [[5.9, 4.6, -7.4, 2], [4.4, 4.2, -7, 1.4], [7.5, 4.1, -7.7, 1.5], [5.6, 5.8, -7.9, 1.4]]) M(root, ball(r, 14), 0x5fa85a, x, y, z);
  const bloom: number[][] = []; for (let i = 0; i < 130; i++) { const a = rnd() * 6.283, r = 7.4 + rnd() * 9; bloom.push([Math.sin(a) * r, .12, Math.cos(a) * r, .07 + rnd() * .06]); } [0xffffff, 0xf2b32c, 0xf28fae].forEach((col, k) => many(root, ball(1, 7), col, bloom.filter((_, i) => i % 3 === k)));
  const trees: number[][] = []; for (let i = 0; i < 300 && trees.length < 36; i++) { const a = rnd() * 6.283, r = 15 + rnd() * 14, x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > 6 && Math.abs(x) < 9 || trees.some(p => Math.hypot(p[0] - x, p[2] - z) < 2.4)) continue; trees.push([x, 0, z, .9 + rnd() * .6, rnd() * 6]); }
  const up = (y: number, k = 1): number[][] => trees.map(p => [p[0], y * p[3], p[2], p[3] * k, p[4]]); many(root, tube(.13, .22, 1.6, 7), C.wood, up(.8), 1); many(root, geo('ico', () => new THREE.IcosahedronGeometry(1, 1)), 0x5fa85a, up(2.4, 1.35), 1); many(root, geo('ico', () => new THREE.IcosahedronGeometry(1, 1)), 0x86c46a, up(3.2, .9), 1);
  many(root, ball(1, 14), 0x7fa86a, Array.from({ length: 15 }, (_, i) => { const a = i / 15 * 6.283 + rnd() * .3; return [Math.sin(a) * (48 + rnd() * 9), -3, Math.cos(a) * (48 + rnd() * 9), 11 + rnd() * 5, 0, 8 + rnd() * 6]; }));
  // Lanterns on a string, and the seat.
  for (let i = 0; i < 8; i++) lanternOn(root, -6.4 + i * 1.75, 4.5 - Math.sin((i + .5) / 8 * Math.PI) * .7, -6.3); for (const x of [-7.4, 7.2]) M(root, tube(.07, .09, 4.9, 8), C.wood, x, 2.45, -6.3);
  M(root, tube(.62, .7, .22, 24), 0x8a3a6a, SEAT.x, .12, SEAT.z); M(root, ring(.62, .06, 26), C.gold, SEAT.x, .22, SEAT.z, Math.PI / 2);
  bake(root);

  const girl = live(kin('mei')); root.add(girl);
  const cups = Object.fromEntries((Object.keys(POUR) as Drink[]).map(k => { const g = live(new THREE.Group()); M(g, tube(.17, .11, .22, 14), C.cream, 0, 0, 0); M(g, tube(.15, .15, .02, 14), POUR[k], 0, .11, 0); root.add(pack(g)); return [k, g]; })) as unknown as Record<Drink, THREE.Group>;
  const bite = live(new THREE.Group()); apple(bite, 0, 0, 0, .24); root.add(pack(bite));
  const foam = live(new THREE.Group()); M(foam, pill(.075, .26), MILK, 0, 0, 0, 0, 0, Math.PI / 2); root.add(pack(foam));
  const steam = Array.from({ length: 3 }, () => { const p = live(M(root, ball(.075, 8), mat(0xffffff, { glow: .3 }))); p.castShadow = false; return p; });
  const lamp = live(new THREE.Group()); lanternOn(lamp, 0, 0, 0); pack(lamp); lamp.scale.setScalar(3.4); root.add(lamp);
  const words = new Map<string, THREE.Group>();
  const written = (w: string): THREE.Group => { let g = words.get(w); if (!g) { g = live(new THREE.Group()); [...w].forEach((ch, i, l) => M(g!, hanziGeo(ch), mat(0xfff1cf, { glow: .8 }), (i - (l.length - 1) / 2) * .62, 0, 0, 0, 0, 0, .62)); root.add(g); words.set(w, g); } return g; };
  addPlace(root);

  return {
    root, solids: [[5.9, -7.4, .7]], bounds: { x: 0, z: 0, r: 8.6 },
    draw: t => {
      for (const o of [...Object.values(cups), ...steam, bite, foam, lamp, ...words.values()]) o.visible = false;
      for (const k of ['villager', 'mei', 'pigsy'] as const) {
        const a = guests[k], f = k === 'mei' ? girl : cast[k]; if (k !== 'pigsy') f.visible = !!a; if (!a) continue;
        const r = a.r ?? 0, size = f.scale.x, j: Loose = f.userData.j, out = (d: number, y: number, o: THREE.Object3D): void => { o.visible = true; o.position.set(a.x + Math.sin(r) * d * size, y * size, a.z + Math.cos(r) * d * size); o.rotation.y = r; o.scale.setScalar(Math.max(size, .72)); };
        f.position.set(a.x, 0, a.z); f.rotation.y = r; feel(f, a.mood ?? '', t);
        if (a.drink || a.bite) { j.armL.rotation.set(-1.5, 0, .45); if (!j.staff) j.armR.rotation.set(-1.5, 0, -.45); out(.62, (a.foam ? .92 : 1.12) + Math.sin(t * 2) * .02, a.drink ? cups[a.drink] : bite); }
        if (a.drink === 'tea' && a.mood === 'cheer') steam.forEach((p, i) => { const u = (t * .5 + i / 3) % 1; p.visible = true; p.position.set(a.x + Math.sin(r) * .62 * size + Math.sin(t * 2 + i * 2) * .06, (1.35 + u * .8) * size, a.z + Math.cos(r) * .62 * size); p.scale.setScalar(.4 + u * .8); });
        if (a.foam) { f.rotation.y = r + Math.sin(t * 6) * .28; out(.5, 1.36, foam); foam.position.x = a.x + Math.sin(f.rotation.y) * .5 * size; foam.position.z = a.z + Math.cos(f.rotation.y) * .5 * size; foam.rotation.y = f.rotation.y; }
      }
      for (const o of made.values()) o.visible = false;
      for (const [k, at] of spread) {
        const o = model(k), u = o.userData; o.visible = true; o.position.set(at.x, at.y ?? 0, at.z); o.rotation.y = at.r ?? 0; o.scale.setScalar(at.size ?? 1);
        if (u.lid) u.lid.rotation.x = at.open ? -2.75 : 0;
        if (u.crown) { u.crown.visible = !!at.crown; u.head.rotation.set(Math.sin(t * 1.3) * .08, Math.sin(t * .7) * .25, Math.sin(t * 6) * .02); }
      }
      if (evening.word) { const y = 1.6 + evening.rise * 3.1, sway = Math.sin(t * .9) * .15 * evening.rise, w = written(evening.word); for (const o of [lamp, w]) { o.visible = true; o.position.set(SEAT.x + sway, y, SEAT.z); } w.position.z += .82; }
    },
  };
}
let built: PicnicPlace | null = null;
/** The meadow, built at the first call. */
export const picnic = (): PicnicPlace => built ??= build();
/** Takes everybody and everything away: what a step needs, it puts out itself. */
export function clearCloth(): void { spread.clear(); for (const k of ['villager', 'mei', 'pigsy'] as const) delete guests[k]; }
