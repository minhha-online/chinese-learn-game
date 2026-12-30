// The night market behind door 四 (design/land-1-spec.md, Stage 4): the heroes' stall by the river, and the ferry they save up for.
// Built when the player first goes in. What stands about is set by the step, so any step can be shown at once.
import * as THREE from 'three';
import { clamp, makeRng } from '../game/math';
import type { Loose } from '../game/types';
import { C, G, M, bake, ball, box, canvasTex, cone, geo, house, kin, lanternOn, many, mat, ring, roofGeo, tube, type Kin } from './models';
import { addPlace, cast, world } from './scene';
import { KINS, feel, type Mood as Feeling } from './house';

/** What someone does: a feeling, or something with the hands. */
export type Mood = Feeling | 'eat' | 'drink' | 'pay';
export interface Actor { x: number; z: number; r?: number; mood?: Mood }
/** How the market is now. saved: stacks of ten coins on the stall, 0 to 10. sail: how far the ferry has gone, 0 to 1. */
export interface Market { day: number; dark: number; saved: number; sail: number }
export const EVENING: Market = { day: -.45, dark: 0, saved: 0, sail: 0 };

/** Where customers stand, and the four counters in front of them. */
export const GUESTS = [[-3.6, -3.4], [-1.25, -3.8], [1.25, -3.8], [3.6, -3.4]] as const;
export const COUNTERS = [-3.9, -1.3, 1.3, 3.9] as const, COUNTER_Z = .6;
/** Who stands where; whoever is not named is not there. */
export const people: Partial<Record<Kin | 'pigsy', Actor>> = {};

/** Goods by the number: buns5 is a tray of five buns, coins8 eight coins, coins100 ten stacks of ten. */
export type Thing = `${'buns' | 'eggs' | 'coins'}${number}` | 'tea' | 'gold' | 'stool' | 'broken' | 'rope' | 'price' | 'sale' | 'raw';
/** What stands where. */
export const goods = new Map<Thing, { x: number; z: number; r?: number; y?: number }>();

export interface MarketPlace { root: THREE.Group; solids: number[][]; bounds: { x: number; z: number; r: number }; draw: (m: Market, t: number) => void }

const live = <T extends THREE.Object3D>(o: T): T => { o.userData.live = true; return o; };
/** Joins a moving group's own parts into few meshes. */
const pack = <T extends THREE.Object3D>(o: T): T => { o.userData.live = false; bake(o); return live(o); };
const GOLD = mat(C.gold, { glow: .55 }), BUN = 0xfff4e2, EGG = 0xe8b98a;

function table(g: THREE.Group, w: number, d: number, col: number = C.wood): void { M(g, box(w, .1, d), col, 0, .8, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) M(g, tube(.06, .06, .8, 8), C.dark, x * (w / 2 - .1), .4, z * (d / 2 - .1)); }
const coin = (g: THREE.Object3D, x: number, y: number, z: number, lying = false): void => { M(g, tube(.17, .17, .05, 18), GOLD, x, y, z, lying ? 0 : Math.PI / 2); if (!lying) M(g, box(.09, .09, .06), C.dark, x, y, z); };
/** Things to count, standing in rows of five, the front row lowest. */
function counted(what: string, n: number): THREE.Group {
  const g = new THREE.Group(); table(g, 1.9, .95);
  if (n >= 100) { for (let i = 0; i < 10; i++) for (let k = 0; k < 10; k++) coin(g, (i % 5 - 2) * .37, .88 + k * .055, i < 5 ? .2 : -.2, true); return g; }
  const step = what === 'coins' ? .37 : .36;
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / 5), inRow = Math.min(5, n - row * 5), x = (i % 5 - (inRow - 1) / 2) * step, y = .97 + row * .36, z = .24 - row * .34;
    if (row && i % 5 === 0) M(g, box(1.85, .36 * row, .32), C.dark, 0, .84 + .18 * row, z);
    if (what === 'coins') coin(g, x, y + .06, z); else if (what === 'buns') { M(g, ball(.165, 14), BUN, x, y, z, 0, 0, 0, [1, .85, 1]); M(g, ball(.035, 8), 0xe8c9a4, x, y + .14, z); } else M(g, ball(.135, 14), EGG, x, y + .03, z, 0, 0, 0, [1, 1.3, 1]);
  }
  return g;
}
const MADE: Record<string, () => THREE.Group> = {
  tea() { const g = new THREE.Group(); table(g, 1.9, .95); M(g, ball(.3, 18), C.jade, -.3, 1.12, 0, 0, 0, 0, [1, .85, 1]); M(g, tube(.03, .06, .34, 8), C.jade, .06, 1.17, 0, 0, 0, -.9); M(g, ring(.16, .03, 16), C.jade, -.64, 1.13, 0); M(g, ball(.05, 8), C.gold, -.3, 1.4, 0); for (const x of [.38, .7]) { M(g, tube(.13, .08, .18, 14), C.cream, x, .95, .16); M(g, tube(.11, .11, .01, 14), 0x9a5a1c, x, 1.04, .16); } return g; },
  /** Something nobody can pay for: a golden pig. */
  gold() { const g = new THREE.Group(); M(g, tube(.7, .8, .6, 18), C.verm, 0, .3, 0); M(g, ball(.48, 20), GOLD, 0, 1.05, 0, 0, 0, 0, [1, .85, 1.15]); M(g, ball(.3, 18), GOLD, 0, 1.4, .42); M(g, tube(.1, .12, .16, 14), GOLD, 0, 1.36, .74, Math.PI / 2); for (const s of [-1, 1]) { M(g, cone(.11, .24, 5), GOLD, s * .2, 1.68, .36, 0, 0, -s * .4); M(g, ball(.04, 8), C.ink, s * .12, 1.46, .68); } for (const [x, y, z] of [[.7, 1.8, .2], [-.72, 1.5, .3], [.3, 2.05, -.1]]) M(g, geo('star', () => new THREE.OctahedronGeometry(.12)), mat(0xffffff, { glow: .9 }), x, y, z); return g; },
  stool() { const g = new THREE.Group(); M(g, tube(.42, .42, .1, 18), C.verm, 0, .62, 0); for (let i = 0; i < 3; i++) M(g, tube(.05, .06, .62, 8), C.dark, Math.sin(i * 2.09) * .28, .3, Math.cos(i * 2.09) * .28); return g; },
  broken() { const g = new THREE.Group(); M(g, tube(.42, .42, .1, 18), 0x8a7a6a, 0, .3, 0, .5, 0, .3); M(g, tube(.05, .06, .62, 8), C.dark, -.35, .16, .2, 0, 0, 1.2); M(g, tube(.05, .06, .62, 8), C.dark, .3, .1, .35, Math.PI / 2, 0, .6); M(g, box(.3, .02, .3), C.cream, .1, .37, .1, .5, .4, .3); return g; },
  rope() { const g = new THREE.Group(); table(g, 1.5, .9); for (let i = 0; i < 4; i++) M(g, ring(.36, .07, 22), 0xc9a34e, 0, .92 + i * .11, 0, Math.PI / 2); return g; },
  price() { const g = new THREE.Group(); M(g, tube(.07, .1, 1.9, 8), C.wood, 0, .95, 0); M(g, box(1.5, .95, .1), C.dark, 0, 1.55, 0); M(g, box(1.36, .8, .04), C.cream, 0, 1.55, .06); for (const [x, y] of [[-.4, 1.72], [0, 1.72], [.4, 1.72], [-.4, 1.38], [0, 1.38]]) coin(g, x, y, .1); return g; },
  /** Scissors for cutting a price. */
  sale() { const g = new THREE.Group(); table(g, 1.5, .9, 0xb03a4a); for (const s of [-1, 1]) { M(g, box(.1, 1.1, .05), 0xc8d2ef, s * .02, 1.65, 0, 0, 0, s * .3); M(g, ring(.17, .05, 18), C.verm, s * .24, 1.02, 0); } M(g, ball(.06, 10), C.gold, 0, 1.5, .04); return g; },
  /** An egg somebody swallowed raw: a puddle and the shells. */
  raw() { const g = new THREE.Group(); M(g, tube(.4, .4, .02, 18), 0xfffaf0, 0, .03, 0); M(g, ball(.16, 12), 0xffc23a, .05, .06, 0, 0, 0, 0, [1, .4, 1]); for (const s of [-1, 1]) M(g, geo('shell', () => new THREE.SphereGeometry(.17, 12, 8, 0, 6.3, 0, 1.6)), EGG, s * .45, .1, .1, s, 0, s); return g; },
};
const made = new Map<Thing, THREE.Group>();
/** The model of a thing, made at the first call. */
function model(k: Thing): THREE.Group {
  let g = made.get(k);
  if (!g) { const [, what, n] = /^([a-z]+)(\d*)$/.exec(k)!; g = pack(n ? counted(what, Number(n)) : MADE[what]()); g.visible = false; world.add(g); made.set(k, g); }
  return g;
}

/** A stall with a striped roof. */
export function stall(w: number, a: number, b: number): THREE.Group {
  const g = new THREE.Group(); M(g, box(w, .95, .9), C.wood, 0, .48, 0); M(g, box(w + .2, .1, 1.1), 0xc98f58, 0, 1, 0);
  for (const x of [-1, 1]) for (const z of [.5, -1.2]) M(g, tube(.07, .08, 3, 8), C.dark, x * w / 2, 1.5, z);
  const n = Math.round(w / .6); for (let i = 0; i < n; i++) M(g, box(w / n, .07, 2.5), i % 2 ? a : b, (i - (n - 1) / 2) * w / n, 3.05, -.3, .24);
  for (const s of [-1, 1]) lanternOn(g, s * w * .42, 2.45, .95); return g;
}

function build(): MarketPlace {
  const root = new THREE.Group(), rnd = makeRng(79), solids: number[][] = [];
  const map = canvasTex(1024, 1024, c => {
    c.fillStyle = '#6f7f6a'; c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 380; i++) { c.fillStyle = ['rgba(150,170,130,.22)', 'rgba(50,80,70,.2)'][i % 2]; c.beginPath(); c.ellipse(rnd() * 1024, rnd() * 1024, 10 + rnd() * 34, 8 + rnd() * 20, rnd() * 3, 0, 7); c.fill(); }
    c.fillStyle = '#a58f88'; c.beginPath(); c.ellipse(512, 500, 318, 290, 0, 0, 7); c.fill(); c.fillRect(440, 700, 144, 324);
    c.save(); c.beginPath(); c.ellipse(512, 500, 306, 278, 0, 0, 7); c.rect(450, 700, 124, 324); c.clip();
    for (let y = 0; y < 34; y++) for (let x = 0; x < 26; x++) { c.fillStyle = ['#cdb7a4', '#c2a996', '#d8c4ae', '#b9a294'][Math.floor(rnd() * 4)]; c.fillRect(x * 42 + (y % 2) * 21 - 20, y * 32, 38, 28); } c.restore();
  });
  M(root, geo('mktground', () => new THREE.PlaneGeometry(40, 27)), mat(0xffffff, { k: 'market', map }), 0, 0, 2.5, -Math.PI / 2).castShadow = false;
  M(root, geo('mplain', () => new THREE.CircleGeometry(95, 40)), 0x3f5a5c, 0, -.35, 0, -Math.PI / 2).castShadow = false;
  // The river, its bank, and the hills on the other side.
  M(root, geo('river', () => new THREE.PlaneGeometry(120, 26)), mat(0x2f5f9a, { glow: .3 }), 0, -.3, -24, -Math.PI / 2).castShadow = false; M(root, box(40, .5, .5), C.stone, 0, -.1, -11.1);
  many(root, tube(.09, .11, 1, 8), C.wood, Array.from({ length: 21 }, (_, i) => [(i - 10) * 1.8, .35, -10.9]), 1); M(root, box(36, .08, .08), C.wood, 0, .72, -10.9);
  many(root, ball(1, 14), 0x38506a, Array.from({ length: 13 }, (_, i) => [(i - 6) * 11 + rnd() * 5, -2, -46 - rnd() * 8, 9 + rnd() * 4, 0, 7 + rnd() * 7]));
  const glints: number[][] = []; for (let i = 0; i < 42; i++) glints.push([rnd() * 60 - 30, -.27, -13 - rnd() * 20, .5 + rnd()]); many(root, box(1.1, .01, .07), mat(0x9fc8f0, { glow: .5 }), glints);
  // Stalls and houses around the square.
  for (const [x, z, r, w, a, b] of [[-9.2, -4.6, 1.15, 3.6, 0xd8527a, 0xffe3ea], [9.2, -4.6, -1.15, 3.6, 0x2f8f9a, 0xd9f4f0], [-10, 1.6, 1.6, 3.6, 0xf2b32c, 0xfff1cf], [10, 1.6, -1.6, 3.6, 0x6a5ab0, 0xe4defa]]) {
    const s = stall(w, a, b); s.position.set(x, 0, z); s.rotation.y = r; root.add(s); for (const k of [-1.1, 0, 1.1]) solids.push([x + Math.cos(r) * k, z - Math.sin(r) * k, .85]);
    for (let i = 0; i < 9; i++) M(s, ball(.15, 10), [0xf07a4a, 0x8fd06a, 0xf6d05a][Math.floor(i / 3)], (i % 3 - 1) * .32 + (Math.floor(i / 3) - 1) * 1.1, 1.16, (i % 2) * .26 - .1);
  }
  for (const [x, z, r, c] of [[-15.5, -5, 1.3, 0xd8c0a8], [15.5, -5, -1.3, 0xcfb8a8], [-15.5, 6, 1.7, 0xcfb8a8], [15.5, 6, -1.7, 0xd8c0a8]]) { const h = house(c); h.position.set(x, 0, z); h.rotation.y = r; root.add(bake(h)); }
  // Their own stall, at the river.
  const mine = stall(6.4, 0xd8342b, 0xfff1cf); mine.position.set(0, 0, -7.6); root.add(mine); for (const x of [-2.6, -1.3, 0, 1.3, 2.6]) solids.push([x, -7.6, .85]);
  M(mine, tube(.5, .5, .22, 20), 0xc9a34e, -2.3, 1.16, 0); for (const [x, z] of [[0, 0], [.26, .1], [-.26, .08], [.05, -.27]]) M(mine, ball(.15, 12), BUN, -2.3 + x, 1.33, z);
  // Lanterns on strings, over the heads.
  const lamp: number[][] = [], cap: number[][] = []; for (const [x0, z0, x1, z1] of [[-9, -6, 9, -6.4], [-10, 3.4, -3.4, -7], [10, 3.4, 3.4, -7]]) for (let i = 1; i < 9; i++) { const k = i / 9, y = 5.6 - Math.sin(k * Math.PI) * .9; lamp.push([x0 + (x1 - x0) * k, y, z0 + (z1 - z0) * k, 1]); cap.push([x0 + (x1 - x0) * k, y + .24, z0 + (z1 - z0) * k, 1]); }
  many(root, ball(.22, 12), mat(0xff6a3a, { glow: .9 }), lamp); many(root, tube(.1, .1, .08, 8), C.gold, cap);
  const moon = M(root, geo('fullmoon', () => new THREE.CircleGeometry(3.2, 36)), new THREE.MeshBasicMaterial({ color: 0xfff3c8, fog: false }), -13, 21, -60); moon.castShadow = false;
  bake(root);

  const boat = live(G(root)) as THREE.Group; M(boat, geo('hull', () => { const s = new THREE.Shape(); s.moveTo(-3, .9); s.quadraticCurveTo(-2.4, 0, -1.4, 0); s.lineTo(1.4, 0); s.quadraticCurveTo(2.4, 0, 3, .9); s.lineTo(2.5, .75); s.lineTo(-2.5, .75); const g = new THREE.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: false }); g.translate(0, 0, -.85); return g; }), 0x7a3f1c, 0, 0, 0);
  for (const x of [-1, 1]) for (const z of [-.7, .7]) M(boat, tube(.05, .05, 1.5, 8), C.verm, x, 1.4, z); M(boat, roofGeo(1.9, 2.7, .7), 0x2b6f68, 0, 2.1, 0, 0, Math.PI / 2); lanternOn(boat, -2.6, 1.5, .5); lanternOn(boat, 2.6, 1.5, .5); pack(boat);
  const floats = Array.from({ length: 9 }, () => { const f = live(G(root)) as THREE.Group; M(f, box(.36, .3, .36), mat(0xffb45a, { glow: .9 }), 0, .18, 0); M(f, cone(.34, .16, 8), 0xf6a6b8, 0, 0, 0, Math.PI); return pack(f); });
  const stacks = Array.from({ length: 10 }, (_, i) => { const s = live(G(root, (i - 4.5) * .42 + .75, 1.08, -7.35)) as THREE.Group; for (let k = 0; k < 10; k++) coin(s, 0, k * .055, 0, true); return pack(s); });

  const folk = Object.fromEntries(KINS.map(k => { const f = live(kin(k)); root.add(f); return [k, f]; })) as Record<Kin, THREE.Group>;
  const pool = <T extends THREE.Object3D>(n: number, f: () => T): T[] => Array.from({ length: n }, () => { const o = live(f()); root.add(o); return o; });
  const buns = pool(3, () => { const g = new THREE.Group(); M(g, ball(.23, 14), BUN, 0, 0, 0, 0, 0, 0, [1, .8, 1]); return pack(g); }), cups = pool(2, () => { const g = new THREE.Group(); M(g, tube(.17, .1, .22, 14), C.cream, 0, 0, 0); return pack(g); }), coins = pool(3, () => { const g = new THREE.Group(); M(g, tube(.27, .27, .07, 20), GOLD, 0, 0, 0, Math.PI / 2); M(g, box(.14, .14, .09), C.dark, 0, 0, 0); return pack(g); });
  addPlace(root);

  return {
    root, solids, bounds: { x: 0, z: 0, r: 9 },
    draw: (m, t) => {
      stacks.forEach((s, i) => { s.visible = m.saved > i + .02; s.scale.y = clamp(m.saved - i, .05, 1); });
      boat.position.set(6.5 - 22 * m.sail, -.35 + Math.sin(t * 1.4) * .06, -14.5 - m.sail * 5); boat.rotation.set(Math.sin(t * 1.1) * .02, m.sail ? .15 : 0, Math.sin(t * .9) * .025);
      floats.forEach((f, i) => { f.position.set((i * 7.3 + t * .35) % 44 - 22, -.24 + Math.sin(t * 1.6 + i) * .04, -13 - (i * 3.7) % 9); f.rotation.y = t * .2 + i; });
      const used = { eat: 0, drink: 0, pay: 0 }; for (const o of [...buns, ...cups, ...coins]) o.visible = false;
      for (const k of [...KINS, 'pigsy'] as const) {
        const a = people[k], f = k === 'pigsy' ? cast.pigsy : folk[k]; if (k !== 'pigsy') f.visible = !!a; if (!a) continue;
        const r = a.r ?? 0, does = a.mood === 'eat' || a.mood === 'drink' || a.mood === 'pay' ? a.mood : null, j: Loose = f.userData.j, size = f.scale.x;
        f.position.set(a.x, 0, a.z); f.rotation.y = r; feel(f, does ? '' : a.mood as Feeling ?? '', t);
        if (!does) continue;
        const o = { eat: buns, drink: cups, pay: coins }[does][used[does]++]; if (!o) continue;
        const out = does === 'pay' ? .8 : k === 'pigsy' ? .74 : .5, y = does === 'pay' ? 1.15 : 1.42;
        j.armL.rotation.set(does === 'pay' ? -1.45 : -1.95, 0, does === 'pay' ? .1 : .35); j.head.rotation.x = does === 'pay' ? 0 : Math.sin(t * 8) * .07;
        o.visible = true; o.position.set(a.x + Math.sin(r) * out * size, (y + Math.sin(t * 6) * .04) * size, a.z + Math.cos(r) * out * size); o.rotation.y = r; o.scale.setScalar(size);
      }
      for (const o of made.values()) o.visible = false;
      for (const [k, at] of goods) { const o = model(k); o.visible = true; o.position.set(at.x, at.y ?? 0, at.z); o.rotation.y = at.r ?? 0; }
    },
  };
}
let built: MarketPlace | null = null;
/** The night market, built at the first call. */
export const market = (): MarketPlace => built ??= build();
/** Takes the things away when the player leaves: they stand in the open, not in the market's own group. */
export function packUp(): void { goods.clear(); for (const o of made.values()) o.visible = false; for (const k of [...KINS, 'pigsy'] as const) delete people[k]; }
