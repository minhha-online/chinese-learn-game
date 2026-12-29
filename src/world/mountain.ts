// The mountain behind door 一: four small places in a row (design/land-1-spec.md, Stage 1).
// Built when the player first goes in. What moves is set by a Mountain state, so any step can be shown at once.
import * as THREE from 'three';
import { makeRng } from '../game/math';
import { hanziGeo } from './models';
import { M, G, bake, ball, box, C, canvasTex, cone, geo, many, mat, moonBall, peaches, pill, ramp, ring, roofGeo, sunBall, tube } from './models';
import { addPlace } from './scene';

/** How the mountain is now. Every value runs from 0 to 1 but day, which runs from -1 (night) to 1. */
export interface Mountain {
  /** Scene 1: the gate is up; the stone face has a mouth. */
  gate: number; mouth: number;
  /** Scene 2: the hole has burst open; Pigsy has shrunk; the bridges of one, two and three planks. */
  hole: number; shrink: number; b1: number; b2: number; b3: number;
  /** Scene 3: how high each lift is. */
  lift: number; lift2: number;
  /** Scene 4: the hour; the sun and the moon are in the sky; how far the sky has fallen. */
  day: number; sun: number; moon: number; fall: number;
}
export const FRESH: Mountain = { gate: .3, mouth: 0, hole: 0, shrink: 0, b1: 0, b2: 0, b3: 0, lift: .5, lift2: .5, day: 0, sun: 0, moon: 0, fall: 0 };

export interface Place {
  root: THREE.Group; solids: number[][]; bounds: { x: number; z: number; r: number };
  /** What is in the way until a value is up. */
  shut: { until: (m: Mountain) => boolean; solids: number[][] }[];
  draw: (m: Mountain, t: number) => void;
  /** Walls and towers that would stand between the camera and a player who has gone past them. */
  veils: { z: number; o: THREE.Object3D }[];
}

const gold = new THREE.MeshToonMaterial({ color: 0xffc23a, gradientMap: ramp, emissive: 0xd86a1a, emissiveIntensity: .35 });
/** A character Wukong left standing, made from one of his hairs. */
function copy(root: THREE.Object3D, ch: string, x: number, y: number, z: number, size: number, flat = false): THREE.Mesh { const o = M(root, hanziGeo(ch), gold, x, y, z, flat ? -Math.PI / 2 : 0, 0, 0, size); o.userData.live = true; o.visible = false; return o; }
/** Something that moves by itself. */
const moving = (root: THREE.Object3D, x: number, y: number, z: number): THREE.Group => { const g = G(root, x, y, z) as THREE.Group; g.userData.live = true; return g; };

interface Land { root: THREE.Group; solids: number[][]; rnd: () => number; veils: Place['veils'] }
/** The ground, a path, rocks around the edge, trees and far peaks. tone: the grass. */
function land(seed: number, tone: string, path: number[][], river?: [number, number]): Land {
  const root = new THREE.Group(), rnd = makeRng(seed), solids: number[][] = [], px = (v: number): number => (v + 20) * 25.6, pz = (v: number): number => (v + 22) * 25.6;
  const map = canvasTex(1024, 1024, c => {
    c.fillStyle = tone; c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 500; i++) { c.fillStyle = ['rgba(190,210,130,.25)', 'rgba(60,90,80,.2)', 'rgba(240,210,130,.14)'][i % 3]; c.beginPath(); c.ellipse(rnd() * 1024, rnd() * 1024, 10 + rnd() * 34, 8 + rnd() * 20, rnd() * 3, 0, 7); c.fill(); }
    for (const [w, col] of [[96, '#a98a62'], [80, '#d2b07c'], [48, '#e2c592']] as [number, string][]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); path.forEach((p, i) => i ? c.lineTo(px(p[0]), pz(p[1])) : c.moveTo(px(p[0]), pz(p[1]))); c.stroke(); }
    if (river) { const [a, b] = river, y = pz(b), h = pz(a) - pz(b); c.fillStyle = '#6b5a4a'; c.fillRect(0, y - 14, 1024, h + 28); c.fillStyle = '#2f86bd'; c.fillRect(0, y, 1024, h); c.strokeStyle = 'rgba(200,240,255,.6)'; c.lineWidth = 4; for (let i = 0; i < 26; i++) { const x = rnd() * 1000, v = y + 10 + rnd() * (h - 20); c.beginPath(); c.moveTo(x, v); c.quadraticCurveTo(x + 22, v - 9, x + 46, v); c.stroke(); } }
  });
  M(root, geo('mground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: 'mg' + seed, map }), 0, 0, -2, -Math.PI / 2).castShadow = false;
  M(root, geo('mplain', () => new THREE.CircleGeometry(95, 40)), new THREE.Color(tone).getHex(), 0, -.05, 0, -Math.PI / 2).castShadow = false;
  const rocks: number[][] = [], pines: number[][] = [];
  for (let i = 0; i < 58; i++) { const a = i / 58 * 6.283, r = 18.4 + rnd() * 1.6 + Math.max(0, Math.cos(a) - .55) * 30; rocks.push([Math.sin(a) * r, .7, Math.cos(a) * r - 2, 1.5 + rnd() * .9, rnd() * 6, 1.6 + rnd() * 1.8]); }
  for (let i = 0; i < 400 && pines.length < 34; i++) { const a = rnd() * 6.283, r = 10 + rnd() * 16, x = Math.sin(a) * r, z = Math.cos(a) * r - 2, s = .8 + rnd() * .6; if (Math.abs(x) < 8.5 && (r < 21 || z > 0) || Math.abs(r - 19) < 1.6 || river && z > river[1] - 1.5 && z < river[0] + 1.5 || pines.some(p => Math.hypot(p[0] - x, p[2] - z) < 2.2)) continue; pines.push([x, 0, z, s, rnd() * 6]); if (r < 18) solids.push([x, z, .45 * s]); }
  const rock = geo('rock', () => new THREE.DodecahedronGeometry(1, 0)); many(root, rock, 0x8f8aa8, rocks, 1);
  const up = (y: number): number[][] => pines.map(p => [p[0], y * p[3], p[2], p[3], p[4]]);
  many(root, tube(.13, .22, 1.5, 7), C.wood, up(.75), 1); ([[1.25, 1.7, 1.9, 0x2a6f66], [1, 1.5, 2.75, 0x36857a], [.7, 1.3, 3.5, 0x58a08e]] as const).forEach(([r, h, y, c]) => many(root, cone(r, h, 9), c, up(y), 1));
  const tuft: number[][] = []; for (let i = 0; i < 260; i++) { const x = rnd() * 34 - 17, z = rnd() * 34 - 19; if (Math.abs(x) > 3 && !(river && z > river[1] - .6 && z < river[0] + .6)) tuft.push([x, .14, z, .7 + rnd() * .7, rnd() * 6]); } many(root, cone(.09, .36, 4), 0x6fa05a, tuft);
  const peak = geo('mpeak', () => new THREE.ConeGeometry(6, 18, 7)); for (const [n, rad, col] of [[13, 40, 0x6f7fa8], [15, 58, 0x93a0c4]]) many(root, peak, col, Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + rnd() * .3, s = .8 + rnd() * .8; return [Math.sin(a) * (rad + rnd() * 8), 5, Math.cos(a) * (rad + rnd() * 8), s, rnd() * 3, s * (.8 + rnd() * .7)]; }));
  const puff: number[][] = []; for (let i = 0; i < 12; i++) { const a = i * .524, r = 30 + (i % 3) * 7; for (const [x, k] of [[-2.6, .7], [0, 1.1], [2.8, .8]]) puff.push([Math.sin(a) * r + Math.cos(a) * x, 3 + (i % 4) * 3, Math.cos(a) * r - Math.sin(a) * x, 3 * k, 0, 1.1 * k]); } many(root, ball(1, 12), mat(0xffffff, { glow: .3 }), puff);
  return { root, solids, rnd, veils: [] };
}
/** A group that steps out of the picture when the player is past it. */
function veil(p: Land, z: number): THREE.Group { const g = moving(p.root, 0, 0, 0); p.veils.push({ z, o: g }); return g; }
/** A wall of rocks across the place, with a gap in the middle. */
function wall(p: Land, z: number, gap: number): void {
  const rows: number[][] = [], rock = geo('rock', () => new THREE.DodecahedronGeometry(1, 0));
  for (const s of [-1, 1]) for (let x = gap / 2 + .95; x < 18.5; x += 1.25) { rows.push([s * x, .8, z + (p.rnd() - .5) * .5, 1.15, p.rnd() * 6, 1.5], [s * (x + .4), 2.3, z + (p.rnd() - .5) * .4, .95, p.rnd() * 6, 1 + p.rnd() * .5]); p.solids.push([s * x, z, .95]); }
  many(veil(p, z), rock, 0x9b93ad, rows, 1);
}
const across = (z: number, half: number, r = .8, skip: readonly number[] = []): number[][] => { const out: number[][] = []; for (let x = -half; x <= half; x += r * 1.2) if (!skip.some(s => Math.abs(s - x) < 1.45)) out.push([x, z, r]); return out; };
const done = (p: Land, shut: Place['shut'], draw: Place['draw']): Place => { bake(p.root); addPlace(p.root); return { root: p.root, solids: p.solids, bounds: { x: 0, z: -2, r: 16.6 }, veils: p.veils, shut, draw }; };
const bakeAll = (...list: THREE.Object3D[]): void => { for (const o of list) { const live = o.userData.live; o.userData.live = false; bake(o); o.userData.live = live; } };

/** A stone figure as a picture of its character. */
function stone(root: THREE.Object3D, kind: 'person' | 'giant' | 'mouth', x: number, z: number, r: number): void {
  const g = G(root, x, 0, z), s = 0xb9b3cc; g.rotation.y = r; M(g, tube(.95, 1.05, .22, 18), 0x7f7a96, 0, .11, 0);
  if (kind === 'mouth') { M(g, ball(.72, 18), s, 0, .92, 0, 0, 0, 0, [1.15, 1, .8]); M(g, ball(.42, 18), 0x3a0c16, 0, .85, .38, 0, 0, 0, [1.15, 1, .5]); M(g, ring(.44, .1), 0xd8545a, 0, .85, .54, 0, 0, 0, [1.12, 1, 1]); for (const k of [-1, 1]) M(g, ball(.07, 8), C.ink, k * .3, 1.42, .48); return; }
  const giant = kind === 'giant', h = giant ? 1 : .62, wide = giant ? 1.35 : .1; M(g, ball(.24, 14), s, 0, .22 + 1.5 * h, 0); M(g, pill(.2, .5 * h), s, 0, .22 + .98 * h, 0);
  for (const k of [-1, 1]) { M(g, pill(.09, .62 * h), s, k * (giant ? .3 : .16), .22 + .38 * h, 0, 0, 0, k * (giant ? .42 : .2)); M(g, pill(.08, .5 * (giant ? 1.3 : h)), s, k * (giant ? .56 : .24), .22 + (giant ? 1.2 : .92) * h, 0, 0, 0, k * (Math.PI / 2 * (giant ? 1 : 0) + wide * (giant ? 0 : 1))); }
}
export const STATUES = { person: [-3.7, -5.2], giant: [0, -6.4], mouth: [3.7, -5.2] } as const;

/** Scene 1: the falling gate, three statues, and a stone face without a mouth. */
function gate(): Place {
  const p = land(11, '#8fa870', [[0, 14], [0, -14]]), { root } = p; wall(p, 2, 5.2); wall(p, -13, 5);
  const frame = veil(p, 2);
  for (const s of [-1, 1]) { M(frame, tube(.24, .28, 5.6, 12), C.verm, s * 2.5, 2.8, 2); p.solids.push([s * 2.55, 2, .4]); } M(frame, box(6, .3, .5), C.verm, 0, 5.5, 2); M(frame, roofGeo(1.8, 6.6, .9), 0x2b6f68, 0, 5.8, 2, 0, Math.PI / 2);
  bakeAll(frame); const slab = moving(frame, 0, 0, 2); M(slab, box(4.6, .3, .34), C.gold, 0, .15, 0); M(slab, box(4.6, .3, .34), C.gold, 0, 2.5, 0); for (let i = 0; i < 9; i++) { M(slab, box(.3, 2.4, .22), i % 2 ? 0x7a2a3a : 0x9c3a48, -2 + i * .5, 1.3, 0); M(slab, cone(.14, .3, 6), C.dark, -2 + i * .5, -.12, 0, Math.PI); } bakeAll(slab);
  const held = copy(frame, '大', 1.15, 1.45, 2, 3.1);
  for (const [k, [x, z]] of Object.entries(STATUES)) { stone(root, k as keyof typeof STATUES, x, z, Math.atan2(-x, 1 - z)); p.solids.push([x, z, .95]); }
  const f = G(root, 0, 0, -13.6); M(f, geo('rock', () => new THREE.DodecahedronGeometry(1, 0)), 0xa79fbd, 0, 2.7, -.8, .2, .4, 0, [3.6, 3.6, 1.7]); for (const s of [-1, 1]) { M(f, ball(.55, 16), C.cream, s * 1.1, 3.9, .75, 0, 0, 0, [1, 1.1, .5]); M(f, ball(.26, 12), C.ink, s * 1.05, 3.8, 1.0, 0, 0, 0, [1, 1.2, .5]); M(f, pill(.12, .9), 0x6f6888, s * 1.15, 4.75, .8, 0, 0, Math.PI / 2 + s * .25); } M(f, cone(.42, 1, 6), 0x8f87a8, 0, 3.25, 1, -.25);
  const lips = moving(root, 0, 1.35, -12.35); M(lips, geo('gulp1', () => new THREE.CircleGeometry(1.15, 30)), new THREE.MeshBasicMaterial({ color: 0x2a0818 }), 0, 0, .12); M(lips, ring(1.2, .2, 34), 0xd8545a, 0, 0, .14); for (const s of [-1, 1]) M(lips, box(.36, .34, .1), C.cream, s * .22, .92, .22); bakeAll(lips);
  return done(p, [{ until: m => m.gate > .9, solids: across(2, 1.9, .7) }, { until: m => m.mouth > .9, solids: across(-12.6, 2, .7) }, { until: m => m.gate < .9, solids: [[1.45, 2, .8]] }],
    (m, t) => { slab.position.y = .16 + m.gate * 2.75 + (m.gate < .9 ? Math.sin(t * 23) * .015 : 0); held.visible = m.gate > .97; lips.visible = m.mouth > .01; lips.scale.set(1, Math.max(.01, m.mouth), 1); });
}

/** Where the three bridges are, by how many planks they miss. */
export const BRIDGES: Record<string, number> = { 一: -4.6, 二: 0, 三: 4.6 };
export const BASKETS = [[-4, -11.2, 2], [0, -12, 3], [4, -11.2, 1]] as const;
/** Scene 2: the mouse hole, the river with three broken bridges, the peach baskets. */
function river(): Place {
  const p = land(23, '#86a878', [[0, 14], [0, -2]], [-3, -7]), { root } = p; wall(p, 5, 4.4);
  const plug = moving(veil(p, 5), 0, 0, 5), rock = geo('rock', () => new THREE.DodecahedronGeometry(1, 0));
  for (const [x, y, s] of [[-1.45, .8, 1.15], [1.45, .8, 1.15], [-1.1, 2.3, 1.1], [1.1, 2.3, 1.1], [0, 2.2, 1.15], [0, 3.2, .9]]) M(plug, rock, 0xa79fbd, x, y, 0, x, y, 0, [s, s, .8]);
  M(plug, geo('hole', () => new THREE.CircleGeometry(.52, 22)), new THREE.MeshBasicMaterial({ color: 0x1a0a18 }), 0, .5, .86); M(plug, ring(.54, .1, 24), 0x6f6888, 0, .5, .86); bakeAll(plug);
  const mouse = moving(root, 1.6, 0, 7.4); M(mouse, ball(.26, 14), 0x9aa0b8, 0, .26, 0, 0, 0, 0, [1, .9, 1.35]); for (const s of [-1, 1]) { M(mouse, ball(.13, 10), 0xf0b8c0, s * .17, .5, .16, 0, 0, 0, [1, 1, .4]); M(mouse, ball(.035, 8), C.ink, s * .09, .34, .33); } M(mouse, ball(.04, 8), 0xe8737f, 0, .26, .37); M(mouse, tube(.02, .03, .6, 6), 0xf0b8c0, 0, .16, -.55, 1.3); bakeAll(mouse);
  const flat: Record<string, THREE.Mesh> = {};
  for (const [ch, x] of Object.entries(BRIDGES)) {
    const n = '一二三'.indexOf(ch) + 1;
    for (const s of [-1, 1]) M(root, tube(.1, .12, 1.3, 8), C.verm, x + s * 1.3, .5, -2.7), M(root, tube(.1, .12, 1.3, 8), C.verm, x + s * 1.3, .5, -7.3);
    for (let i = 0; i < 5; i++) { const z = -3.4 - i * .8, gone = Math.abs(i - 2) <= (n - 1) / 2 + (n === 2 && i === 3 ? 1 : 0) && !(n === 2 && i === 1); if (gone) { for (const [w, d, dx, dz] of [[2.3, .07, 0, .3], [2.3, .07, 0, -.3], [.07, .6, 1.12, 0], [.07, .6, -1.12, 0]]) M(root, box(w, .02, d), mat(0xffffff, { glow: .8 }), x + dx, .05, z + dz).castShadow = false; } else M(root, box(2.4, .12, .68), 0xb9824a, x, .06, z); }
    flat[ch] = copy(root, ch, x, .09, n === 2 ? -5.4 : -5, 2.9, true);
  }
  for (const [x, z, n] of BASKETS) { const b = peaches(n); b.position.set(x, 0, z); b.rotation.y = Math.atan2(-x, -7 - z); root.add(b); p.solids.push([x, z, .85]); }
  M(root, tube(.12, .12, 3.4, 10), C.verm, -1.6, 1.7, -15.4); M(root, tube(.12, .12, 3.4, 10), C.verm, 1.6, 1.7, -15.4); M(root, box(4.2, .2, .26), C.verm, 0, 3.3, -15.4);
  const open: [keyof Mountain, string][] = [['b1', '一'], ['b2', '二'], ['b3', '三']];
  return done(p, [{ until: m => m.hole > .9, solids: across(5, 2, .8) }, { until: m => m.b1 > .9 && m.b2 > .9 && m.b3 > .9, solids: across(-3.7, 18, .8) }, { until: () => false, solids: across(-5, 18, 1.7, []).filter(([x]) => Object.values(BRIDGES).every(b => Math.abs(x - b) > 2.4)) }],
    (m, t) => { plug.position.y = -4.6 * m.hole; mouse.position.y = Math.abs(Math.sin(t * 5)) * .12; mouse.rotation.y = -.5 + Math.sin(t * 1.4) * .5; for (const [k, ch] of open) flat[ch].visible = m[k] > .97; });
}

export const TOWER = { first: 1.5, second: -12.4 };
export const PERCH = [[-4, -5.6], [0, -6.8], [4, -5.6]] as const;
/** Where the lift stops: 0 the ground, .5 half-way, 1 the top. */
const liftY = (v: number): number => .3 + v * 3.7;
function bird(g: THREE.Object3D): void { M(g, ball(.3, 14), 0x4aa3d8, 0, .3, 0, 0, 0, 0, [.9, .9, 1.2]); M(g, ball(.2, 12), 0x4aa3d8, 0, .62, .2); M(g, cone(.07, .2, 6), C.gold, 0, .6, .45, Math.PI / 2); for (const s of [-1, 1]) { M(g, ball(.035, 8), C.ink, s * .1, .68, .36); M(g, ball(.2, 10), 0x2f7fb0, s * .26, .32, -.04, 0, 0, s * .3, [.3, .8, 1.2]); } M(g, cone(.14, .45, 5), 0x2f7fb0, 0, .3, -.5, -Math.PI / 2); }
function frog(g: THREE.Object3D): void { M(g, ball(.34, 14), 0x5cb85a, 0, .24, 0, 0, 0, 0, [1.1, .75, 1]); for (const s of [-1, 1]) { M(g, ball(.12, 10), 0x5cb85a, s * .17, .5, .14); M(g, ball(.06, 8), C.ink, s * .17, .54, .23); M(g, ball(.14, 10), 0x3f9a48, s * .34, .1, .08, 0, 0, 0, [.8, .7, 1.4]); } M(g, wire3(), C.ink, 0, 0, 0); }
const wire3 = (): THREE.BufferGeometry => geo('frogsmile', () => new THREE.TorusGeometry(.17, .014, 6, 14, Math.PI)).clone().rotateZ(Math.PI).translate(0, .3, .33) as THREE.BufferGeometry;
/** Scene 3: a lift tower, three perches, and a second lift for the bird and the frog. */
function lifts(): Place {
  const p = land(37, '#93a67e', [[0, 14], [0, -8], [0, -15]]), { root } = p, decks: THREE.Group[] = [], tower = (z: number): THREE.Group => {
    const root = veil(p, z);
    for (const x of [-1.3, 1.3]) for (const d of [-.9, .9]) M(root, tube(.09, .11, 5.4, 8), C.wood, x, 2.7, z + d); M(root, box(3, .16, 2.2), C.verm, 0, 5.4, z); for (const s of [-1, 1]) M(root, tube(.03, .03, 5.2, 6), C.cream, s * 1.1, 2.7, z);
    p.solids.push([-1, z, .8], [0, z, 1], [1, z, .8]);
    bakeAll(root); const d = moving(root, 0, 0, z); M(d, box(2.3, .16, 1.6), 0xd0a05a, 0, 0, 0); for (const s of [-1, 1]) M(d, box(.08, .4, 1.6), C.gold, s * 1.1, .24, 0); bakeAll(d); decks.push(d); return root;
  };
  const near = tower(TOWER.first), by = G(near); tower(TOWER.second);
  // Beside the first tower: a shelf with peaches at the top, a key in the grass at the bottom.
  const shelf = peaches(3); shelf.position.set(2.5, 4.02, TOWER.first); shelf.scale.setScalar(.7); by.add(shelf); M(by, box(1.7, .12, 1.4), C.wood, 2.4, 3.95, TOWER.first); M(by, tube(.08, .1, 3.9, 8), C.wood, 3.1, 1.95, TOWER.first);
  const key = G(root, -2.4, .12, TOWER.first + .3); M(key, ring(.22, .06, 18), C.gold, 0, 0, 0, Math.PI / 2); M(key, box(.08, .08, .7), C.gold, 0, 0, .5); for (const z of [.6, .78]) M(key, box(.22, .08, .07), C.gold, .12, 0, z); M(root, tube(.7, .75, .12, 18), 0x7f7a96, -2.4, .03, TOWER.first + .45);
  // Beside the second: a nest up, a pond down.
  M(root, tube(.1, .13, 4, 8), C.wood, 2.6, 2, TOWER.second); M(root, tube(.75, .5, .4, 14), 0x9a7038, 2.5, 4.15, TOWER.second); for (const x of [-.2, .2]) M(root, ball(.16, 10), C.cream, 2.5 + x, 4.4, TOWER.second); M(root, geo('pond', () => new THREE.CircleGeometry(1.15, 24)), mat(C.water, { glow: .3 }), -2.6, .04, TOWER.second + .5, -Math.PI / 2); M(root, ring(1.18, .12, 26), C.stone, -2.6, .06, TOWER.second + .5, Math.PI / 2);
  const flyer = moving(root, 0, 0, TOWER.second), hopper = moving(root, 0, 0, TOWER.second); bird(flyer); frog(hopper); bakeAll(flyer, hopper);
  return done(p, [], (m, t) => {
    decks[0].position.y = liftY(m.lift); decks[1].position.y = liftY(m.lift2);
    const y = liftY(m.lift2) + .1, b = birdUp(m), f = frogDown(m), hop = Math.abs(Math.sin(t * 4)) * .08;
    flyer.position.set(.5 + b * 2, (b ? 4.3 : y) + hop, TOWER.second); hopper.position.set(-.5 - f * 2.1, (f ? .1 : y) + hop * .6, TOWER.second + f * .5);
  });
}
// The bird is home once the lift has been up, the frog once it has been down: kept by the stage in these two.
export const cargo = { bird: 0, frog: 0 };
const birdUp = (_: Mountain): number => cargo.bird, frogDown = (_: Mountain): number => cargo.frog;
/** The three perches of the lying signs: a bird up a pole, a kite up a pole, a frog below. */
let perches: THREE.Group | null = null;
export function showPerches(on: boolean): void {
  if (!perches) {
    if (!on) return;
    perches = new THREE.Group(); const [a, b, c] = PERCH;
    for (const [x, z] of [a, c]) M(perches, tube(.07, .1, 4.2, 8), C.wood, x, 2.1, z);
    const top = G(perches, a[0], 4.15, a[1]); bird(top); const low = G(perches, b[0], 0, b[1]); frog(low); low.scale.setScalar(1.35); M(perches, tube(1, 1.05, .1, 20), 0x5f9a5a, b[0], .04, b[1]);
    const kite = G(perches, c[0], 4.5, c[1]); M(kite, box(1, 1, .06), C.verm, 0, 0, 0, 0, 0, Math.PI / 4); M(kite, box(.5, .5, .1), C.gold, 0, 0, 0, 0, 0, Math.PI / 4); for (let i = 0; i < 3; i++) M(kite, ball(.09, 8), C.jade, 0, -.9 - i * .25, 0);
    places().lifts.root.add(bake(perches));
  }
  perches.visible = on;
}

export const FLOWERS = { sun: [-5, -1.5], moon: [5, -1.5] } as const;
/** Scene 4: the top of the mountain, its flowers, the sun, the moon, and the sky that comes down. */
function summit(): Place {
  const p = land(41, '#9aa888', [[0, 14], [0, -9]]), { root } = p, blooms: { day: THREE.Group[]; night: THREE.Group[] } = { day: [], night: [] };
  for (const [kind, [cx, cz], col, mid] of [['day', FLOWERS.sun, 0xffc23a, 0x6b3a18], ['night', FLOWERS.moon, 0xdfe6ff, 0xffe27a]] as const) for (const [x, z, s] of [[0, 0, 1], [-1, .5, .75], [1, .4, .8], [-.4, -.9, .7], [.7, -.8, .65]]) {
    M(root, tube(.05, .07, 1.5 * s, 7), 0x3f8a4a, cx + x, .75 * s, cz + z); const f = moving(root, cx + x, 1.5 * s, cz + z); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; M(f, ball(.2, 10), col, Math.sin(a) * .34, Math.cos(a) * .34, .02, 0, 0, -a, [.62, 1.25, .3]); } M(f, ball(.22, 12), mid, 0, 0, .06, 0, 0, 0, [1, 1, .5]); f.userData.size = s; bakeAll(f); blooms[kind].push(f); p.solids.push([cx + x, cz + z, .4 + .001]);
  }
  const cock = moving(root, -7.6, 0, 2.2); M(cock, geo('rock', () => new THREE.DodecahedronGeometry(1, 0)), 0x8d8aa6, 0, .4, 0, .3, .5, 0, .9); M(cock, ball(.4, 14), 0xf4ead2, 0, 1.5, 0, 0, 0, 0, [.85, .95, 1.15]); M(cock, ball(.22, 12), 0xf4ead2, 0, 2.05, .28); M(cock, cone(.07, .22, 6), C.gold, 0, 2.03, .55, Math.PI / 2); for (const [y, z] of [[2.28, .34], [2.3, .22], [2.24, .1]]) M(cock, ball(.08, 8), C.verm, 0, y, z); for (let i = 0; i < 4; i++) M(cock, ball(.3, 10), [0x2f8f6a, C.verm, C.gold, 0x2c6fa8][i], 0, 1.75 + i * .13, -.55 - (i % 2) * .1, .9 - i * .2, 0, 0, [.22, 1.2, .4]); cock.rotation.y = 1.2; p.solids.push([-7.6, 2.2, 1]); bakeAll(cock);
  const sunny = sunBall(), moony = moonBall(); for (const o of [sunny, moony]) { o.userData.live = true; o.position.set(0, 7.6, -17); o.scale.setScalar(1.7); root.add(o); }
  const cloth = moving(root, 0, 12, -5), cloud = mat(0xffffff, { glow: .35 }); M(cloth, tube(4.9, 4.9, .3, 40), mat(0x5aa8e0, { glow: .25 }), 0, 0, 0); M(cloth, ring(4.9, .22, 48), C.gold, 0, 0, 0, Math.PI / 2); for (let i = 0; i < 12; i++) { const a = i * .5236, r = i % 2 ? 4.6 : 2.6; for (const [x, k] of [[-.7, .6], [0, .9], [.7, .65]]) M(cloth, ball(1, 12), cloud, Math.sin(a) * r + Math.cos(a) * x, i % 2 ? 0 : -.1, Math.cos(a) * r - Math.sin(a) * x, 0, 0, 0, [k, .4 * k, k]); } bakeAll(cloth);
  const held = copy(root, '天', 0, 2.55, -5, 5.6);
  return done(p, [], (m, t) => {
    blooms.day.forEach((f, i) => { const k = .28 + .72 * Math.max(0, m.day); f.scale.setScalar(k * (f.userData.size as number)); f.rotation.x = -.15 + (1 - k) * 1.1 + Math.sin(t * 1.6 + i) * .05; });
    blooms.night.forEach((f, i) => { const k = .28 + .72 * Math.max(0, -m.day); f.scale.setScalar(k * (f.userData.size as number)); f.rotation.x = -.15 + (1 - k) * 1.1 + Math.sin(t * 1.4 + i) * .05; });
    sunny.visible = m.sun > .02; sunny.position.y = -2 + 9.6 * m.sun; sunny.rotation.z = t * .25; moony.visible = m.moon > .02; moony.position.y = -2 + 9.6 * m.moon;
    cloth.visible = m.fall > .02; cloth.position.y = 14 - 8.4 * m.fall + Math.sin(t * 1.7) * .05; held.visible = skyHeld.on;
    cock.position.y = Math.abs(Math.sin(t * 9)) * .16 * Math.max(0, m.day);
  });
}
/** Whether the 天 Wukong left behind holds the sky. */
export const skyHeld = { on: false };

export type SceneId = 'gate' | 'river' | 'lifts' | 'summit';
let built: Record<SceneId, Place> | null = null;
/** The four places, built at the first call. */
export function places(): Record<SceneId, Place> { return built ??= { gate: gate(), river: river(), lifts: lifts(), summit: summit() }; }
/** Wukong as a character: one golden shape, wherever it is needed. */
export const shape = new THREE.Mesh<THREE.BufferGeometry, THREE.MeshToonMaterial>(new THREE.BufferGeometry(), gold.clone()); shape.castShadow = true; shape.visible = false;
