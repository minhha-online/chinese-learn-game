// Pigsy's yard behind door 三 (design/land-1-spec.md, Stage 3): a house in pieces that comes together, and the family that moves in.
// Built when the player first goes in. What changes is set by a Yard state, so any step can be shown at once.
import * as THREE from 'three';
import { clamp, makeRng } from '../game/math';
import type { Loose } from '../game/types';
import { C, G, M, animate, bake, ball, box, canvasTex, cone, geo, kin, lanternOn, many, mat, pill, ring, roofGeo, tube, type Kin } from './models';
import { addPlace, world } from './scene';
import { nap } from './cloud';

/** How the yard is now. built: pieces of the house in place, 0 to 7. roof: 0 on the ground, 1 in the air, 2 on the house. */
export interface Yard { built: number; roof: number; day: number }
export const RUIN: Yard = { built: 0, roof: 0, day: .35 };
/** The middle of the house, and where the anvil stands. */
export const HOME = { x: 0, z: -6.6 }, ANVIL = { x: 0, z: -2 };
export const KINS: Kin[] = ['ba', 'ma', 'ge', 'jie', 'di', 'mei'];
/** Each one's place in the three rooms. */
export const ROOM: Record<Kin, [number, number]> = { ma: [-3.75, -5.7], ba: [-2.45, -5.9], ge: [-.65, -5.9], di: [.6, -5.6], jie: [2.5, -5.9], mei: [3.75, -5.6] };
/** What one of the family does. */
/** run, walk: on the spot. kick: one foot swings at something in front. */
export type Mood = 'cheer' | 'nap' | 'sad' | 'angry' | 'wave' | 'run' | 'walk' | 'kick' | '';
/** Moves a figure to its mood. */
export function feel(f: THREE.Group, mood: Mood, t: number): void {
  if (mood === 'nap') nap(f, t); else if (mood === 'run' || mood === 'walk') animate(f, mood === 'run' ? t * 1.2 : t * .4, mood === 'run' ? 1 : .5); else animate(f, t, 0, { cheer: mood === 'cheer', sad: mood === 'sad', hurt: mood === 'angry', talk: mood === 'wave' });
  if (mood === 'wave') { const j: Loose = f.userData.j; j.armR.rotation.set(0, 0, 2.5 + Math.sin(t * 9) * .35); }
  if (mood === 'run') f.userData.j.body.rotation.x = .24;
  if (mood === 'kick') { const j: Loose = f.userData.j; j.legR.rotation.x = -.55 - Math.max(0, Math.sin(t * 4)) * .75; j.body.rotation.x = -.12; }
}
export interface Actor { x: number; z: number; r?: number; mood?: Mood }
/** Who stands where; whoever is not named is not there. */
export const actors: Partial<Record<Kin, Actor>> = {};
/** Things beside the family that a step can put out. */
export type Extra = 'hut' | 'horse' | 'crate' | 'anvil';
export const extras: Partial<Record<Extra, { x: number; z: number; r?: number }>> = {};

export interface HousePlace { root: THREE.Group; solids: number[][]; bounds: { x: number; z: number; r: number }; draw: (y: Yard, t: number) => void }

const live = <T extends THREE.Object3D>(o: T): T => { o.userData.live = true; return o; };
/** Joins a moving group's own parts into few meshes. */
const pack = <T extends THREE.Object3D>(o: T): T => { o.userData.live = false; bake(o); return live(o); };
const rock = (): THREE.BufferGeometry => geo('rock', () => new THREE.DodecahedronGeometry(1, 0));
const WALL = 0xf3dcb0;

/** A horse, for the ones who read 马 in 妈. */
function horse(): THREE.Group {
  const g = new THREE.Group(), coat = 0xa8653a;
  M(g, pill(.42, .8), coat, 0, 1.05, 0, Math.PI / 2); for (const x of [-.22, .22]) for (const z of [-.5, .5]) { M(g, tube(.1, .08, .75, 10), coat, x, .42, z); M(g, tube(.1, .11, .14, 10), C.ink, x, .07, z); }
  M(g, pill(.2, .62), coat, 0, 1.62, .72, .55); M(g, pill(.17, .36), coat, 0, 2, 1.08, 1.25); M(g, ball(.16, 12), 0xd9a878, 0, 1.92, 1.34, 0, 0, 0, [1, .9, 1]);
  for (const s of [-1, 1]) { M(g, cone(.07, .22, 6), coat, s * .11, 2.3, .86); M(g, ball(.045, 8), C.ink, s * .16, 2.08, 1.06); }
  for (let i = 0; i < 6; i++) M(g, ball(.13, 8), C.ink, 0, 2.22 - i * .16, .78 - i * .1, 0, 0, 0, [.6, 1, 1]); M(g, pill(.08, .5), C.ink, 0, 1, -.95, -.35); return g;
}
/** A small whole house, the size of a dog kennel. */
function hut(): THREE.Group {
  const g = new THREE.Group(); M(g, box(1.7, 1.15, 1.3), WALL, 0, .6, 0); M(g, roofGeo(2, 2.2, .75), 0x2b6f68, 0, 1.22, 0, 0, Math.PI / 2); M(g, box(2.25, .08, .1), C.gold, 0, 1.97, 0); M(g, box(.46, .78, .06), C.verm, 0, .42, .66);
  for (const s of [-1, 1]) M(g, box(.32, .32, .05), mat(0xffd98a, { glow: .55 }), s * .56, .7, .66); return g;
}
/** A chair, a jar and a wheel, all broken. */
function crate(): THREE.Group {
  const g = new THREE.Group(); M(g, ball(.42, 14), 0x7a5a9a, -.4, .28, .1, 0, 0, 1.1, [1, .8, 1]); M(g, cone(.2, .4, 5), 0x7a5a9a, .1, .2, .5, 1.2, .4, 0); M(g, ring(.42, .06, 18), C.wood, .55, .3, 0, 1.1, .3, 0); for (const a of [0, 1.05, 2.1]) M(g, box(.8, .05, .05), C.wood, .55, .3, 0, 1.1, .3, a);
  for (const [x, z, r] of [[-.1, -.35, .5], [.2, .25, 1.4], [-.6, .5, 2.4]]) M(g, box(1, .08, .14), C.dark, x, .08, z, 0, r, .1); return g;
}
function anvil(): THREE.Group {
  const g = new THREE.Group(); M(g, tube(.5, .62, .5, 9), C.wood, 0, .25, 0); M(g, box(1.1, .16, .5), 0x4d536e, 0, .8, 0); M(g, box(.5, .3, .36), 0x4d536e, 0, .62, 0); M(g, cone(.2, .5, 10), 0x4d536e, .78, .8, 0, 0, 0, -Math.PI / 2); M(g, box(1.12, .03, .52), mat(0xffa94a, { glow: .5 }), 0, .895, 0).castShadow = false; return g;
}

/** A piece of the house: how it lies in the ruin, and from which count of pieces it stands. */
interface Piece { o: THREE.Group; at: number; ruin: [number, number, number, number, number, number]; k: number }
/** The house, piece by piece. The front is open, like a doll's house. */
function pieces(root: THREE.Object3D): Piece[] {
  const list: Piece[] = [], piece = (at: number, ruin: Piece['ruin'], build: (g: THREE.Group) => void): void => { const o = live(G(root)) as THREE.Group; build(o); list.push({ o: pack(o), at, ruin, k: 0 }); };
  piece(1, [0, -.32, .3, 0, 0, 0], g => { M(g, box(10.2, .3, 4.6), C.stone, 0, .03, 0); M(g, box(9.7, .06, 4.2), 0xc98f58, 0, .19, 0); for (const x of [-4.8, -1.6, 1.6, 4.8]) M(g, tube(.13, .13, 2.9, 10), C.verm, x, 1.6, x === -4.8 || x === 4.8 ? 1.9 : 1.75); });
  piece(2, [-.6, -1.2, -1.6, -1.35, .06, .05], g => { M(g, box(9.6, 2.9, .16), WALL, 0, 1.6, -1.95); for (const x of [-3.2, 0, 3.2]) { M(g, box(1.2, 1, .08), mat(0xffe6a8, { glow: .4 }), x, 1.95, -1.85); for (const i of [-1, 0, 1]) M(g, box(.05, 1, .1), C.dark, x + i * .36, 1.95, -1.84); M(g, box(1.3, .06, .1), C.dark, x, 1.95, -1.84); } });
  piece(3, [-4.4, -.5, 2.6, 0, .5, 1.45], g => { M(g, box(.16, 2.9, 3.8), 0xf0cfa0, -4.8, 1.6, 0); });
  piece(4, [4.6, -.5, 2.4, 0, -.4, -1.45], g => { M(g, box(.16, 2.9, 3.8), 0xf0cfa0, 4.8, 1.6, 0); });
  piece(5, [1.4, -2.7, 1, .1, .7, .08], g => { for (const x of [-1.6, 1.6]) M(g, box(.12, 2.8, 2.6), 0xf6e4c4, x, 1.6, -.6); });
  piece(6, [-1.2, -2.6, 1.4, 0, .3, 0], g => {
    M(g, box(2.1, .4, 1.1), C.wood, -3.2, .4, -1.25); M(g, box(2, .14, 1), 0xd8527a, -3.2, .66, -1.25); M(g, pill(.16, .5), 0xffffff, -3.8, .82, -1.3, 0, 0, Math.PI / 2);
    M(g, box(1.5, .4, .9), C.wood, 3.2, .4, -1.3); M(g, box(1.4, .14, .82), 0x5aa8d0, 3.2, .66, -1.3); M(g, box(1.3, .08, .7), C.wood, 0, .95, -1.35); for (const x of [-.55, .55]) M(g, box(.08, .8, .6), C.dark, x, .55, -1.35); M(g, ball(.16, 12), C.jade, -.2, 1.12, -1.3); M(g, tube(.1, .07, .14, 12), C.cream, .25, 1.06, -1.25);
  });
  piece(7, [0, -3.6, 2, 0, 0, 0], g => { for (const x of [-3.2, 0, 3.2]) lanternOn(g, x, 2.65, 2.15); for (const s of [-1, 1]) { M(g, tube(.26, .2, .4, 12), 0xb9603a, s * 5.35, .2, 2.4); for (const [x, y, z] of [[0, .62, 0], [.16, .52, .1], [-.15, .55, -.08]]) M(g, ball(.17, 10), s < 0 ? 0xf28fae : 0xf2b32c, s * 5.35 + x, y, 2.4 + z); } });
  return list;
}

function build(): HousePlace {
  const root = new THREE.Group(), rnd = makeRng(73), solids: number[][] = [], px = (v: number): number => (v + 20) * 25.6;
  const map = canvasTex(1024, 1024, c => {
    c.fillStyle = '#86ac5a'; c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 520; i++) { c.fillStyle = ['rgba(200,215,130,.25)', 'rgba(70,115,70,.2)', 'rgba(240,215,130,.15)'][i % 3]; c.beginPath(); c.ellipse(rnd() * 1024, rnd() * 1024, 10 + rnd() * 34, 8 + rnd() * 20, rnd() * 3, 0, 7); c.fill(); }
    for (const [r, col] of [[196, '#a98a5c'], [184, '#d3b27e'], [150, '#dfc190']] as [number, string][]) { c.fillStyle = col; c.beginPath(); c.ellipse(px(0), px(0), r, r * .82, 0, 0, 7); c.fill(); }
    c.strokeStyle = '#d3b27e'; c.lineWidth = 78; c.beginPath(); c.moveTo(px(0), px(4)); c.lineTo(px(0), 1024); c.stroke();
    for (let r = 0; r < 5; r++) for (const s of [-1, 1]) { c.fillStyle = '#8a6540'; c.fillRect(px(s * 11.4) - 74, px(-3 + r * 1.5), 148, 20); }
  });
  M(root, geo('yground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: 'yard', map }), 0, 0, 0, -Math.PI / 2).castShadow = false;
  M(root, geo('mplain', () => new THREE.CircleGeometry(95, 40)), 0x86ac5a, 0, -.05, 0, -Math.PI / 2).castShadow = false;
  // Cabbages in the two beds, a fence, trees, and hills far off.
  const beds: number[][] = []; for (let r = 0; r < 5; r++) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) beds.push([s * 11.4 + (i - 2.5) * .95, .16, -2.6 + r * 1.5, .26 + rnd() * .1, rnd() * 6]); many(root, ball(1, 8), 0x6fbf6a, beds, 1); many(root, ball(1, 8), 0xd8f0b0, beds.map(b => [b[0], .32, b[2], b[3] * .55]));
  const posts: number[][] = []; for (let i = 0; i < 64; i++) { const a = i / 64 * 6.283, x = Math.sin(a) * 16.4, z = Math.cos(a) * 14.4 - 1; if (z > 10 && Math.abs(x) < 2.4) continue; posts.push([x, .5, z]); } many(root, tube(.07, .08, 1, 6), 0xc9a34e, posts, 1); many(root, box(1.62, .07, .07), 0xb98d3c, posts.map(p => [p[0], .68, p[2], 1, Math.atan2(p[0] / 16.4, (p[2] + 1) / 14.4)]));
  const trees: number[][] = []; for (let i = 0; i < 300 && trees.length < 34; i++) { const a = rnd() * 6.283, r = 18.5 + rnd() * 13, x = Math.sin(a) * r, z = Math.cos(a) * r - 1; if (Math.abs(x) < 5 && z > 0 || trees.some(p => Math.hypot(p[0] - x, p[2] - z) < 2.4)) continue; trees.push([x, 0, z, .9 + rnd() * .6, rnd() * 6]); }
  const up = (y: number, k = 1): number[][] => trees.map(p => [p[0], y * p[3], p[2], p[3] * k, p[4]]); many(root, tube(.13, .22, 1.6, 7), C.wood, up(.8), 1); many(root, geo('ico', () => new THREE.IcosahedronGeometry(1, 1)), 0x5fa85a, up(2.4, 1.35), 1); many(root, geo('ico', () => new THREE.IcosahedronGeometry(1, 1)), 0x86c46a, up(3.2, .9), 1);
  many(root, ball(1, 14), 0x7fa86a, Array.from({ length: 15 }, (_, i) => { const a = i / 15 * 6.283 + rnd() * .3; return [Math.sin(a) * (48 + rnd() * 9), -3, Math.cos(a) * (48 + rnd() * 9), 11 + rnd() * 5, 0, 8 + rnd() * 6]; }));
  const puff: number[][] = []; for (let i = 0; i < 11; i++) { const a = i * .57, r = 46 + (i % 3) * 8, y = 14 + (i % 4) * 4; for (const [x, k] of [[-3, .7], [0, 1.1], [3.2, .8]]) puff.push([Math.sin(a) * r + Math.cos(a) * x, y, Math.cos(a) * r - Math.sin(a) * x, 3 * k, 0, 1.1 * k]); } many(root, ball(1, 12), mat(0xffffff, { glow: .3 }), puff);
  bake(root);

  const home = live(G(root, HOME.x, 0, HOME.z)) as THREE.Group, list = pieces(home);
  const roof = live(G(root)) as THREE.Group; M(roof, roofGeo(5.6, 10.8, 1.9), 0x2b6f68, 0, 0, 0, 0, Math.PI / 2); M(roof, box(10.9, .16, .2), C.gold, 0, 1.89, 0); for (const s of [-1, 1]) M(roof, cone(.14, .5, 6), C.gold, s * 5.4, 2.05, 0, 0, 0, s * -.5); pack(roof);
  const rubble = live(G(root, HOME.x, 0, HOME.z)) as THREE.Group; for (let i = 0; i < 26; i++) { const x = rnd() * 11 - 5.5, z = rnd() * 5 - 1.6; M(rubble, i % 3 ? rock() : box(.9, .1, .16), [C.stone, 0x8f89a6, C.wood][i % 3], x, .1, z, i, i * 2, 0, i % 3 ? .16 + rnd() * .2 : 1); } pack(rubble);
  const smoke = Array.from({ length: 4 }, () => { const p = live(M(root, ball(.3, 10), mat(0xffffff, { glow: .3 }))); p.castShadow = false; return p; });
  const family = Object.fromEntries(KINS.map(k => { const f = live(kin(k)); root.add(f); return [k, f]; })) as Record<Kin, THREE.Group>;
  const more: Record<Extra, THREE.Object3D> = { hut: hut(), horse: horse(), crate: crate(), anvil: anvil() }; for (const o of Object.values(more)) { pack(o as THREE.Group); root.add(o); }
  for (let x = -4; x <= 4; x += 1.6) solids.push([x, -6.9, 2.2]); solids.push([ANVIL.x, ANVIL.z, .7]);
  addPlace(root);

  const ease = (k: number): number => k * k * (3 - 2 * k);
  return {
    root, solids, bounds: { x: 0, z: 0, r: 9.4 },
    draw: (y, t) => {
      for (const p of list) {
        const k = ease(clamp(y.built - p.at + 1, 0, 1)), [a, b, c, d, e, f] = p.ruin, l = 1 - k, hop = Math.sin(k * Math.PI) * 1.6;
        p.o.position.set(a * l, b * l + hop, c * l); p.o.rotation.set(d * l, e * l, f * l); p.o.visible = p.at < 5 || k > .02;
      }
      const drop = clamp(y.roof - 1, 0, 1), lift = ease(clamp(y.roof, 0, 1)), high = 6.4 - 3.25 * drop * drop;
      roof.position.set(HOME.x + 2.2 * (1 - lift), .1 + (high - .1) * lift + (lift > .9 && drop < .05 ? Math.sin(t * 5) * .08 : 0), HOME.z + 1.2 * (1 - lift)); roof.rotation.set(.14 * (1 - lift), .3 * (1 - lift), -.12 * (1 - lift));
      rubble.visible = y.built < 5.5; rubble.scale.setScalar(clamp(1.2 - y.built * .12, .4, 1));
      smoke.forEach((p, i) => { const k = (t * .16 + i / 4) % 1; p.visible = y.built > 6.9; p.position.set(3.4 + Math.sin(t * .7 + i) * .15 + k * .8, 4.9 + k * 2.4, HOME.z - .6); p.scale.setScalar(.4 + k * 1.1); });
      for (const k of KINS) {
        const f = family[k], a = actors[k]; f.visible = !!a; if (!a) continue;
        f.position.set(a.x, a.z < -4.4 ? .22 : 0, a.z); f.rotation.y = a.r ?? 0;
        feel(f, a.mood ?? '', t);
      }
      for (const [k, o] of Object.entries(more) as [Extra, THREE.Object3D][]) { const at = extras[k]; o.visible = !!at; if (at) { o.position.set(at.x, 0, at.z); o.rotation.y = at.r ?? 0; } }
    },
  };
}
let built: HousePlace | null = null;
/** Pigsy's yard, built at the first call. */
export const yard = (): HousePlace => built ??= build();
/** A bun in Pigsy's hands. */
export const treat = new THREE.Group(); M(treat, ball(.24, 16), 0xfff4e2, 0, 0, 0, 0, 0, 0, [1, .8, 1]); M(treat, ball(.05, 8), 0xe8c9a4, 0, .19, 0); bake(treat); treat.visible = false; world.add(treat);
