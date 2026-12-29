// The floating village behind door 二 (design/land-1-spec.md, Stage 2): two islands in a sea of cloud, and their weather.
// Built when the player first goes in. What changes is set by a Weather state, so any step can be shown at once.
import * as THREE from 'three';
import { clamp, makeRng } from '../game/math';
import type { Loose } from '../game/types';
import { C, G, M, animate, bake, ball, box, bucket, campfire, canvasTex, cone, figure, geo, house, lanternOn, many, mat, pill, ring, sunBall, teaTable, bunStall, tube } from './models';
import { addPlace, world } from './scene';

/** How the village is now: every value from 0 to 1, but day, which runs from -1 (night) to 1. */
export interface Weather {
  day: number; dark: number;
  /** The basin is full; everybody sleeps on their feet. */
  water: number; sleep: number;
  rain: number; snow: number; fish: number;
  /** The villagers read; nod; the heat; the cold. */
  study: number; nod: number; heat: number; cold: number;
}
export const FAIR: Weather = { day: .55, dark: 0, water: 0, sleep: 0, rain: 0, snow: 0, fish: 0, study: 0, nod: 0, heat: 0, cold: 0 };

/** The four villagers' places, the four counters, and what stands on the second island. */
export const FOLK = [[-3.1, -4.9], [-1.15, -5.3], [1.15, -5.3], [3.1, -4.9]] as const;
export const COUNTERS = [-3.75, -1.25, 1.25, 3.75] as const, COUNTER_Z = .4;
export const SPRINGS = { hot: [-5.6, -.6], cold: [5.6, -.6] } as const, BELLS = { four: [-3.6, -6.6], ten: [3.6, -6.6] } as const;
export const BASIN = [0, -2.3] as const;

export interface Isle {
  root: THREE.Group; solids: number[][]; bounds: { x: number; z: number; r: number };
  folk: THREE.Group[]; counters: THREE.Group; draw: (w: Weather, t: number) => void;
}
/** What the running step asks of the villagers: one of them elsewhere, one of them glad, how many lanterns hang. */
export const acting: { first: { x: number; z: number } | null; glad: number; lamps: number; counters: boolean; folk: boolean } = { first: null, glad: -1, lamps: 0, counters: false, folk: true };

const live = <T extends THREE.Object3D>(o: T): T => { o.userData.live = true; return o; };
/** Joins a moving group's own parts into few meshes. */
const pack = <T extends THREE.Object3D>(o: T): T => { o.userData.live = false; bake(o); return live(o); };
const rockGeo = (): THREE.BufferGeometry => geo('rock', () => new THREE.DodecahedronGeometry(1, 0));

/** A sleeping head: down, with the arms loose. */
export function nap(f: THREE.Group, t: number): void {
  animate(f, t, 0, { sad: 1 });
  const j: Loose = f.userData.j, sway = Math.sin(t * 1.1 + f.userData.phase);
  j.head.rotation.set(.62 + sway * .05, 0, .16 * sway); j.body.rotation.set(.1, 0, .05 * sway);
}
/** Someone drinking: a bowl at the mouth. */
export function sip(f: THREE.Group, t: number, bowl: THREE.Object3D): void {
  animate(f, t, 0, {});
  const j: Loose = f.userData.j, up = .5 + .5 * Math.sin(t * 3), r = f.rotation.y;
  j.armL.rotation.set(-1.9 - up * .25, 0, .35); j.head.rotation.set(-.12 - up * .16, 0, 0);
  bowl.visible = true; bowl.position.set(f.position.x + Math.sin(r) * .62, 1.42 + up * .06, f.position.z + Math.cos(r) * .62); bowl.rotation.set(-.5 * up, r, 0);
}
/** Three letters Z over a sleeper. */
function snore(root: THREE.Object3D): THREE.Group {
  const g = live(G(root) as THREE.Group), m = mat(0xffffff, { glow: .7 });
  for (let i = 0; i < 3; i++) { const z = live(G(g) as THREE.Group); for (const y of [0, .3]) M(z, box(.3, .06, .05), m, 0, y, 0); M(z, box(.36, .06, .05), m, 0, .15, 0, 0, 0, .82); pack(z); }
  g.visible = false; return g;
}
/** Moves the Zs over a sleeper's head. */
export function drawSnore(g: THREE.Object3D, x: number, z: number, t: number, high = 2): void {
  g.visible = true; g.position.set(x, high, z);
  g.children.forEach((c, i) => { const k = (t * .45 + i / 3) % 1; c.position.set(.25 + k * .55, k * 1.1, 0); c.scale.setScalar(.45 + k * .75); });
}

/** A tray with this many buns, in rows of five at most. */
function tray(n: number): THREE.Group {
  const g = new THREE.Group(); M(g, box(1.75, .1, .95), C.wood, 0, .8, 0); for (const x of [-.75, .75]) for (const z of [-.36, .36]) M(g, tube(.06, .06, .8, 8), C.dark, x, .4, z);
  for (let i = 0; i < n; i++) { const row = Math.floor(i / 5), inRow = Math.min(5, n - row * 5); M(g, ball(.155, 14), 0xfff4e2, (i % 5 - (inRow - 1) / 2) * .335, .95 + row * .2, .22 - row * .4, 0, 0, 0, [1, .85, 1]); }
  return g;
}
/** A bed mat with a pillow. */
function pillow(): THREE.Group { const g = new THREE.Group(); M(g, box(1.7, .3, 1), C.wood, 0, .3, 0); M(g, box(1.6, .1, .92), 0xcfe0f4, 0, .5, 0); M(g, pill(.22, .7), 0xffffff, 0, .72, -.1, 0, 0, Math.PI / 2); for (const s of [-1, 1]) M(g, ball(.2, 12), 0x6f8fd0, s * .42, .72, -.1); return g; }
function kettle(): THREE.Group { const g = new THREE.Group(); g.add(campfire(.7)); M(g, ball(.42, 18), 0x5a5f78, 0, 1, 0, 0, 0, 0, [1.1, .85, 1.1]); M(g, tube(.05, .08, .4, 8), 0x5a5f78, .5, 1.12, 0, 0, 0, -.9); M(g, ring(.3, .035, 18), C.dark, 0, 1.38, 0); M(g, ball(.07, 8), C.gold, 0, 1.4, 0); return g; }
function iceJar(): THREE.Group { const g = bucket(); g.scale.setScalar(1.3); const ice = mat(0xbfeaff, { glow: .3 }); for (const [x, y, z, r] of [[-.12, .68, .08, .3], [.14, .7, -.06, .8], [.02, .84, .04, 1.3]]) M(g, box(.24, .24, .24), ice, x, y, z, r, r, 0); return g; }
/** Steam, or a cold mist, over something. */
function steam(root: THREE.Object3D, x: number, y: number, z: number, color: number): THREE.Group { const g = live(G(root, x, y, z) as THREE.Group); for (let i = 0; i < 5; i++) { const p = M(g, ball(.2, 10), mat(color, { glow: .55 })); p.castShadow = false; live(p); } return g; }
function drawSteam(g: THREE.Group, t: number, wide = .3): void { g.children.forEach((p, i) => { const k = (t * .4 + i / 5) % 1; p.position.set(Math.sin(i * 2.4 + k * 3) * wide, k * 1.5, Math.cos(i * 2.4) * wide); p.scale.setScalar(Math.sin(k * Math.PI) * (.6 + k * .7) + .01); }); }

/** A pool with rocks around it. */
function pool(root: THREE.Object3D, x: number, z: number, color: number, hot: boolean): void {
  const g = G(root, x, 0, z); M(g, geo('pool', () => new THREE.CircleGeometry(1.25, 26)), mat(color, { glow: .55 }), 0, .1, 0, -Math.PI / 2).castShadow = false;
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; M(g, rockGeo(), hot ? 0x9a6f5f : 0x8fb4d0, Math.sin(a) * 1.42, .14, Math.cos(a) * 1.42, i, i, 0, .3 + (i % 3) * .07); }
  if (!hot) for (const [a, h] of [[2.5, 1.5], [3.1, 2], [3.8, 1.3], [4.3, .9], [1.9, .8]]) M(g, cone(.22, h, 5), mat(0xbfeaff, { glow: .3 }), Math.sin(a) * 1.55, h / 2, Math.cos(a) * 1.55);
}
/** A frame with bells to count. */
function bells(root: THREE.Object3D, x: number, z: number, n: number): void {
  const g = G(root, x, 0, z), wide = 2.9, cols = Math.min(n, 5); for (const s of [-1, 1]) M(g, tube(.09, .11, 3.1, 8), C.verm, s * wide / 2, 1.55, 0);
  for (let r = 0; r < Math.ceil(n / 5); r++) { const y = 2.95 - r * .95; M(g, box(wide + .3, .1, .12), C.wood, 0, y, 0); for (let i = 0; i < cols; i++) { const bx = (i - (cols - 1) / 2) * .54; M(g, cone(.17, .36, 12), mat(C.gold, { glow: .65 }), bx, y - .3, 0); M(g, ball(.05, 8), C.verm, bx, y - .5, 0); } }
}

/** One island. first: the village of Chapter 1; else the one with the springs, where the weather broke. */
function isle(first: boolean): Isle {
  const root = new THREE.Group(), rnd = makeRng(first ? 61 : 67), solids: number[][] = [], tone = first ? '#8fb070' : '#a3b07c';
  const map = canvasTex(1024, 1024, c => {
    c.fillStyle = tone; c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 420; i++) { c.fillStyle = ['rgba(200,215,140,.25)', 'rgba(70,110,80,.18)', 'rgba(240,220,150,.16)'][i % 3]; c.beginPath(); c.ellipse(rnd() * 1024, rnd() * 1024, 10 + rnd() * 34, 8 + rnd() * 20, rnd() * 3, 0, 7); c.fill(); }
    for (const [r, col] of [[330, '#b79a6c'], [312, '#dcc08c'], [230, '#e7cf9d']] as [number, string][]) { c.fillStyle = col; c.beginPath(); c.ellipse(512, 512, r, r * .92, 0, 0, 7); c.fill(); }
  });
  M(root, geo('isle', () => new THREE.CircleGeometry(13, 48)), mat(0xffffff, { k: 'isle' + first, map }), 0, 0, -1, -Math.PI / 2).castShadow = false;
  M(root, geo('under', () => new THREE.ConeGeometry(13, 11, 14, 1, true)), 0x8f7f86, 0, -5.52, -1, Math.PI).castShadow = false;
  const rim: number[][] = []; for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283; rim.push([Math.sin(a) * 12.9, -.25, Math.cos(a) * 12.9 - 1, .9 + rnd() * .5, rnd() * 6, .7 + rnd() * .5]); } many(root, rockGeo(), 0x9d93a8, rim, 1);
  for (const [x, z, r, col] of [[-7.6, -9, .55, 0xf3dcb0], [7.6, -9, -.55, 0xf0cfa0], [0, -11, 0, 0xf6e4c4]]) { const h = house(col); h.position.set(x, 0, z); h.rotation.y = r; h.scale.setScalar(.72); root.add(bake(h)); solids.push([x, z, 2.7]); }
  const pines = [[-10.4, -4.5], [10.4, -4.5], [-9.6, 3.6], [9.6, 3.6], [-10.9, -.6], [10.9, -.4], [-4, -11.4], [4, -11.4]].map(([x, z]) => [x, 0, z, .8 + rnd() * .4, rnd() * 6]), up = (y: number): number[][] => pines.map(p => [p[0], y * p[3], p[2], p[3], p[4]]);
  many(root, tube(.13, .22, 1.5, 7), C.wood, up(.75), 1); ([[1.25, 1.7, 1.9, 0xe58fae], [1, 1.5, 2.75, 0xf0a6c0], [.7, 1.3, 3.5, 0xf8c4d4]] as const).forEach(([r, h, y, c]) => many(root, first ? ball(r * .85, 10) : cone(r, h, 9), first ? c : 0x3b8a72, up(y), 1)); for (const p of pines) solids.push([p[0], p[2], .5]);
  // The sea of cloud, and more islands far off.
  const puff: number[][] = []; for (let i = 0; i < 64; i++) { const a = rnd() * 6.283, r = 17 + rnd() * 42, s = 1.6 + rnd() * 2.6; puff.push([Math.sin(a) * r, -4.5 - rnd() * 3 + r * .05, Math.cos(a) * r - 1, s * 1.6, rnd() * 6, s * .7]); } many(root, ball(1, 12), mat(0xffffff, { glow: .28 }), puff);
  for (const [x, y, z, s] of [[-24, 1, -30, 1], [27, 3, -34, 1.3], [4, 7, -52, 1.5], [-36, 6, -8, .9], [38, 2, -6, 1]]) { M(root, cone(4 * s, 6 * s, 9), 0x8f86a8, x, y - 3 * s, z, Math.PI).castShadow = false; M(root, tube(4.1 * s, 4 * s, .6, 18), 0x86a878, x, y + .2, z).castShadow = false; M(root, cone(1.3 * s, 2.6 * s, 8), 0x4f9a86, x + .8, y + 1.7 * s, z).castShadow = false; }

  const [bx, bz] = BASIN; M(root, tube(.98, 1.06, .55, 24), C.stone, bx, .27, bz); M(root, ring(.98, .1, 28), 0xc4bed6, bx, .55, bz, Math.PI / 2); solids.push([bx, bz, 1.1]);
  const water = live(M(root, geo('basin', () => new THREE.CircleGeometry(.92, 26)), mat(C.water, { glow: .5 }), bx, .57, bz, -Math.PI / 2)); water.castShadow = false;

  const folk = FOLK.map(([x, z], i) => { const f = figure('villager'); f.userData.live = true; f.userData.phase = 300 + i * 217; f.scale.setScalar([1, .9, 1.04, .94][i]); f.position.set(x, 0, z); root.add(f); return f; });
  const snores = folk.map(() => snore(root));
  const books = folk.map(() => { const b = live(G(root) as THREE.Group); for (const s of [-1, 1]) { M(b, box(.34, .03, .44), C.verm, s * .17, -.015, 0, 0, 0, s * .22); M(b, box(.31, .05, .4), C.cream, s * .17, .025, 0, 0, 0, s * .22); } return pack(b); });

  const counters = live(G(root) as THREE.Group);
  const goods = first ? [Object.assign(bucket(), { size: 1.35 }), teaTable(), bunStall(), pillow()] : [kettle(), iceJar(), tray(4), tray(10)];
  goods.forEach((o: Loose, i) => { o.position.set(COUNTERS[i], 0, COUNTER_Z); if (o.size) o.scale.setScalar(o.size); counters.add(o); }); bake(counters); live(counters);
  const steams: THREE.Group[] = [];
  if (!first) {
    steams.push(steam(counters, COUNTERS[0] + .1, 1.45, COUNTER_Z, 0xffd9b8));
    pool(root, SPRINGS.hot[0], SPRINGS.hot[1], 0xff8a3a, true); pool(root, SPRINGS.cold[0], SPRINGS.cold[1], 0x5ac8ff, false); // no solids: one steps in
    steams.push(steam(root, SPRINGS.hot[0], .2, SPRINGS.hot[1], 0xffc9a0));
    bells(root, BELLS.four[0], BELLS.four[1] - .2, 4); bells(root, BELLS.ten[0], BELLS.ten[1] - .2, 10);
    for (const [x, z] of Object.values(BELLS)) for (const s of [-1.45, 0, 1.45]) solids.push([x + s, z - .2, .35]);
  }
  /** Lanterns that light up as many as a number says. */
  const lamps = Array.from({ length: 10 }, (_, i) => { const l = live(G(root) as THREE.Group); lanternOn(l, (i % 5 - 2) * 1.05, 4.5 - Math.floor(i / 5) * .75, -4.4); l.scale.setScalar(1); return pack(l); });

  const drops = Array.from({ length: 190 }, () => [rnd() * 18 - 9, rnd() * 9, rnd() * 13 - 9.5, rnd()]), fall = new THREE.Object3D();
  const shower = (g: THREE.BufferGeometry, m: THREE.Material, n: number): THREE.InstancedMesh => { const im = live(new THREE.InstancedMesh(g, m, n)); im.frustumCulled = false; root.add(im); return im; };
  const rain = shower(box(.025, .5, .025), mat(0xa8dcff, { glow: .6 }), 190), snow = shower(ball(.07, 7), mat(0xffffff, { glow: .6 }), 190);
  const pour = (im: THREE.InstancedMesh, k: number, t: number, speed: number, drift: number): void => {
    im.visible = k > .02; if (!im.visible) return;
    im.count = Math.round(k * drops.length);
    drops.forEach(([x, y, z, o], i) => { fall.position.set(x + Math.sin(t * 1.3 + o * 9) * drift, 9 - (t * speed * (.8 + o * .4) + y) % 9, z); fall.updateMatrix(); im.setMatrixAt(i, fall.matrix); });
    im.instanceMatrix.needsUpdate = true;
  };
  const fish = Array.from({ length: 12 }, (_, i) => { const f = live(G(root) as THREE.Group), c = [0xff8a3a, 0xf25a5a, 0xffc23a][i % 3]; M(f, ball(.24, 12), c, 0, 0, 0, 0, 0, 0, [.55, .8, 1.35]); M(f, cone(.2, .32, 4), c, 0, 0, -.42, -Math.PI / 2, 0, 0, [.4, 1, 1]); for (const s of [-1, 1]) M(f, ball(.04, 8), C.ink, s * .11, .07, .2); return pack(f); });
  const white = live(M(root, geo('isle', () => new THREE.CircleGeometry(13, 48)), new THREE.MeshToonMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }), 0, .03, -1, -Math.PI / 2)); white.castShadow = false;
  const sunny = live(sunBall()); sunny.scale.setScalar(1.8); sunny.position.set(0, 9, -17); root.add(sunny);
  const icicles = live(G(root) as THREE.Group); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = 7.4 + (i % 3) * 1.1, h = .7 + (i % 4) * .35; if (Math.cos(a) < .5) M(icicles, cone(.17, h, 5), mat(0xbfeaff, { glow: .3 }), Math.sin(a) * r, h / 2, Math.cos(a) * r - 1.5); } pack(icicles);

  bake(root); addPlace(root);
  return {
    root, solids, bounds: { x: 0, z: -1, r: 10.4 }, folk, counters,
    draw: (w, t) => {
      water.visible = w.water > .02; water.position.y = .12 + .44 * w.water + Math.sin(t * 2.3) * .012;
      folk.forEach((f, i) => {
        const at = !i && acting.first ? acting.first : { x: FOLK[i][0], z: FOLK[i][1] }, asleep = w.sleep > .5, glad = acting.glad === i || acting.glad === 9;
        f.visible = acting.folk || (!i && !!acting.first); f.position.set(at.x, 0, at.z); f.rotation.y = Math.atan2(-at.x * .5, 5 - at.z);
        if (asleep) nap(f, t); else {
          animate(f, t, 0, { cheer: glad, hurt: w.cold > .5 && !glad, sad: w.heat > .5 && !glad });
          const j: Loose = f.userData.j;
          if (w.nod > .5) j.head.rotation.x = .25 + Math.sin(t * 9 + i * .2) * .34;
          if (w.study > .5) { j.head.rotation.set(.42, Math.sin(t * 2 + i) * .12, 0); j.armL.rotation.x = -1.15; j.armR.rotation.x = -1.15; }
          if (j.staff) j.staff.visible = w.study < .5;
        }
        if (asleep && f.visible) drawSnore(snores[i], at.x, at.z, t + i * .7); else snores[i].visible = false;
        const b = books[i]; b.visible = w.study > .5 && !asleep && f.visible; b.position.set(at.x + Math.sin(f.rotation.y) * .55, 1.02, at.z + Math.cos(f.rotation.y) * .55); b.rotation.set(.55, f.rotation.y, 0);
      });
      counters.visible = acting.counters;
      steams.forEach((s, i) => drawSteam(s, t, i ? .8 : .12));
      lamps.forEach((l, i) => { l.visible = i < acting.lamps; if (l.visible) l.position.x = acting.lamps < 5 ? .52 : 0; });
      pour(rain, w.rain, t, 13, 0); pour(snow, w.snow, t, 1.7, .5);
      fish.forEach((f, i) => { const o = i * .37 % 1; f.visible = w.fish > .3; f.position.set((i % 6 - 2.5) * 1.9 + o, 8 - (t * 4.2 + i * 1.9) % 8, -5.6 + Math.floor(i / 6) * 3 + o); f.rotation.set(t * 3 + i, t * 2 + i * 2, 0); });
      white.visible = w.snow + w.cold > .05; (white.material as THREE.MeshToonMaterial).opacity = clamp(w.snow * .75 + w.cold * .45, 0, .85);
      icicles.visible = w.cold > .05; icicles.scale.set(1, Math.max(.05, w.cold), 1);
      sunny.visible = w.heat > .05; sunny.scale.setScalar(.8 + 1.7 * w.heat + Math.sin(t * 3) * .05); sunny.rotation.z = t * .3;
    },
  };
}

export type IsleId = 'cliff' | 'springs';
let built: Record<IsleId, Isle> | null = null;
/** Both islands, built at the first call. */
export function isles(): Record<IsleId, Isle> { return built ??= { cliff: isle(true), springs: isle(false) }; }

/** Wukong's cloud. */
export const nimbus = new THREE.Group();
for (const [x, y, z, s] of [[0, 0, 0, .62], [-.5, .02, .05, .44], [.5, .02, .05, .44], [0, .02, .38, .42], [-.85, .08, -.12, .28], [.8, .06, -.16, .3]]) M(nimbus, ball(1, 14), mat(0xffffff, { glow: .35 }), x, y, z, 0, 0, 0, [s, s * .5, s * .8]);
bake(nimbus); nimbus.visible = false; world.add(nimbus);
/** The bowl someone drinks from. */
export const bowl = new THREE.Group();
M(bowl, geo('sipbowl', () => new THREE.CylinderGeometry(.24, .13, .2, 18)), 0xf4f0ff); M(bowl, geo('sipwater', () => new THREE.CircleGeometry(.21, 18)), mat(C.water, { glow: .5 }), 0, .105, 0, -Math.PI / 2);
bake(bowl); bowl.visible = false; world.add(bowl);
/** Zs for whoever is no villager. */
export const zeds = snore(world);
/** How long a customer still waits: a bar over the head. */
export const bar = new THREE.Group();
M(bar, box(1.3, .2, .04), 0x2a0a14); const fill = M(bar, box(1.2, .12, .05), mat(0x35d0a0, { glow: .7 }), 0, 0, .02); bar.visible = false; world.add(bar);
/** Sets the bar: left from 1 (just came) to 0 (calls again). */
export function setBar(x: number, y: number, z: number, left: number): void { bar.visible = true; bar.position.set(x, y, z); fill.scale.x = Math.max(.01, left); fill.position.x = -.6 * (1 - left); }
