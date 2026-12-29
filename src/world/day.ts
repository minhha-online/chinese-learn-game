// The village of the day that never ends, behind door 六 (design/land-1-spec.md, Stage 6): a clock tower, a sun and a moon that go round
// with the hour, a long house where everyone lives by it, and three calendar lanterns. Built when the player first goes in.
// What stands about is set by the step, so any step can be shown at any hour.
import * as THREE from 'three';
import { HZ } from '../content/content';
import { clamp, makeRng, wrapA } from '../game/math';
import { FOLK, doesAt, lightAt, skyAt, toStop, type Does, type Folk } from '../game/day';
import type { Loose } from '../game/types';
import { C, G, M, animate, bake, ball, box, canvasTex, cone, geo, kin, lanternOn, many, mat, pill, ring, roofGeo, tube } from './models';
import { addPlace, cast, dome, setSky, sun as sunlight, world } from './scene';
import { drawSnore, nap } from './cloud';

/** What someone does: a feeling, or something with the whole body. lie: asleep in a bed; up: stretches; go: walks on the spot. */
export type Mood = '' | 'cheer' | 'sad' | 'angry' | 'wave' | 'nap' | 'lie' | 'up' | 'eat' | 'hammer' | 'juggle' | 'go';
export interface Actor { x: number; z: number; r?: number; mood?: Mood; y?: number }
/** The three calendar lanterns, left to right: what is written on each, and how it is. */
export type Lamp = 'burnt' | 'lit' | 'bitten' | 'whole';
/** How the village is now. h: the hour, 0 to 24. dark: 1 with every light out. life: everyone goes by their routine. links: favours done, 0 to 4, -1 before the chain.
 *  rise: the first new sunrise, 0 to 1. town: the bridge and the gong are out. */
export interface Day { h: number; dark: number; life: boolean; links: number; rise: number; town: boolean; lamps: [Lamp, Lamp, Lamp]; names: [string, string, string]; hand: Carried | null }
export type Carried = 'tea' | 'fire' | 'paper' | 'lantern';
export const STUCK: Day = { h: 12, dark: 0, life: false, links: -1, rise: 0, town: false, lamps: ['burnt', 'lit', 'bitten'], names: ['', '', ''], hand: null };

/** Who a step puts somewhere; the others go by their routine, or are not there. */
export const people: Partial<Record<Folk | 'pigsy', Actor>> = {};
/** Things a step puts out. Two of a kind differ by what follows #: bed#1. */
export type Thing = `${'bed' | 'dawn' | 'noon' | 'moon' | 'breakfast' | 'lunch' | 'dinner' | 'empty' | 'bench' | 'gate' | 'hammock' | 'tea' | 'fire' | 'paper' | 'lantern' | 'bowl' | 'shards' | 'early' | 'late' | 'nowclock' | 'post' | 'glass'}${'' | `#${number}`}` | `${'clock' | 'buns' | 'eggs' | 'lamp'}${number}` ;
export const things = new Map<Thing, { x: number; z: number; r?: number; y?: number; size?: number }>();
/** Where the calendar lanterns hang, the notices stand, and where one meets each of them. */
export const LAMPS = [[1.35, 5.35, -6.2], [3.45, 5.35, -6.2], [5.55, 5.35, -6.2]] as const;
export const ROOMS = { ma: -4.8, ba: -1.6, ge: 1.6, jie: 4.8 } as const;
export const BRIDGE = { x: 4.7, z: .9 }, GONG = { x: -4.9, z: .7 }, TOWER = { x: -4.4, y: 7.35, z: -10.6 };

const GOLD = mat(C.gold, { glow: .55 }), BUN = 0xfff4e2, EGG = 0xe8b98a;
const live = <T extends THREE.Object3D>(o: T): T => { o.userData.live = true; return o; };
/** Joins a moving group's own parts into few meshes. */
const pack = <T extends THREE.Object3D>(o: T): T => { o.userData.live = false; bake(o); return live(o); };
const flat = (color: number, o: object = {}): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ color, fog: false, ...o });
const disc = (r: number): THREE.BufferGeometry => geo('disc' + r, () => new THREE.CircleGeometry(r, 40));

// ---- Writing on wood --------------------------------------------------------------------------------------------------
const ink = (c: CanvasRenderingContext2D, ch: string, x: number, y: number, size: number, col: string, missing: readonly number[] = []): void => { if (!HZ[ch]) return; c.save(); c.translate(x - size / 2, y - size / 2); c.scale(size / 1024, -size / 1024); c.translate(0, -900); c.fillStyle = col; HZ[ch].s.forEach((d, i) => { if (!missing.includes(i)) c.fill(new Path2D(d)); }); c.restore(); };
const FONT = '"Be Vietnam Pro","Segoe UI","Helvetica Neue",Roboto,"Noto Sans","DejaVu Sans",sans-serif';
/** One line of a notice. gone: characters that are bitten out; bits: strokes of one that are; cap: small text under it. */
export interface Row { zh: string; gone?: number[]; bits?: Record<number, readonly number[]>; cap?: string; glow?: boolean }
export interface Notice extends THREE.Group { show: (rows: Row[]) => void }
/** A wooden notice on two posts, w wide and h high, its middle at height y. */
function notice(w: number, h: number, y: number): Notice {
  const g = new THREE.Group() as Notice, a = document.createElement('canvas'); a.width = 1024; a.height = Math.round(1024 * h / w);
  for (const s of [-1, 1]) M(g, tube(.06, .08, y + h / 2, 8), C.verm, s * (w / 2 - .12), (y + h / 2) / 2, -.07);
  M(g, box(w + .16, h + .14, .1), C.dark, 0, y, 0); M(g, roofGeo(.6, w + .5, .26), 0x2b6f68, 0, y + h / 2 + .08, 0, 0, Math.PI / 2);
  const t = new THREE.CanvasTexture(a); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const face = live(M(g, geo('note' + [w, h], () => new THREE.PlaneGeometry(w, h)), new THREE.MeshToonMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .28 }), 0, y, .06)); face.castShadow = false; pack(g);
  let last = '';
  g.show = rows => {
    const key = JSON.stringify(rows); if (key === last) return; last = key;
    const c = a.getContext('2d')!, W = a.width, H = a.height, n = rows.length; c.fillStyle = '#e9bd62'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8a4a1c'; c.lineWidth = 14; c.strokeRect(13, 13, W - 26, H - 26);
    rows.forEach((r, i) => {
      const chars = [...r.zh].filter(ch => HZ[ch]), top = 34 + (H - 68) * i / n, high = (H - 68) / n, size = Math.min(high * (r.cap ? .66 : .86), (W - 90) / chars.length), y0 = top + high * (r.cap ? .36 : .5);
      if (r.glow) { c.fillStyle = '#fff3b0'; c.fillRect(28, top + 3, W - 56, high - 6); }
      if (i) { c.strokeStyle = 'rgba(138,74,28,.4)'; c.lineWidth = 4; c.beginPath(); c.moveTo(50, top); c.lineTo(W - 50, top); c.stroke(); }
      chars.forEach((ch, k) => {
        const x = W / 2 + (k - (chars.length - 1) / 2) * size;
        if (r.gone?.includes(k)) { c.strokeStyle = '#b5402c'; c.lineWidth = 7; c.setLineDash([16, 11]); c.strokeRect(x - size * .4, y0 - size * .4, size * .8, size * .8); c.setLineDash([]); if (r.bits?.[k]) ink(c, ch, x, y0, size, '#5a1020', r.bits[k]); } else ink(c, ch, x, y0, size, '#5a1020');
      });
      if (r.cap) { let px = high * .25; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2a0a14'; for (; px > 12; px -= 2) { c.font = `700 ${px}px ${FONT}`; if (c.measureText(r.cap).width < W - 90) break; } c.fillText(r.cap, W / 2, top + high * .84); }
    });
    t.needsUpdate = true;
  };
  g.visible = false; return g;
}

/** A clock's face: twelve numbers and two hands on one board, or without hands. */
function faceTex(h: number | null): THREE.CanvasTexture {
  return canvasTex(512, 512, c => {
    c.translate(256, 256); c.fillStyle = '#fff4d2'; c.beginPath(); c.arc(0, 0, 254, 0, 7); c.fill(); c.strokeStyle = '#c9862a'; c.lineWidth = 16; c.beginPath(); c.arc(0, 0, 244, 0, 7); c.stroke();
    c.fillStyle = '#3a0c16'; c.font = `800 66px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; c.fillText(String(i), Math.sin(a) * 194, -Math.cos(a) * 194 + 4); }
    if (h === null) return;
    const hand = (a: number, len: number, w: number, col: string): void => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(a) * len, -Math.cos(a) * len); c.stroke(); };
    hand(h * Math.PI / 6, 96, 24, '#7a1220'); hand(h * Math.PI * 2, 158, 13, '#c32738'); c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fillStyle = '#3a0c16'; c.fill();
  });
}
/** Two hands that turn, for a face of radius r. */
function hands(g: THREE.Object3D, r: number): (h: number) => void {
  const short = live(G(g, 0, 0, .08)) as THREE.Group, long = live(G(g, 0, 0, .11)) as THREE.Group;
  M(short, box(r * .13, r * .46, .03), flat(0x7a1220), 0, r * .2, 0); M(long, box(r * .07, r * .74, .03), flat(0xc32738), 0, r * .32, 0); M(long, geo('hub' + r, () => new THREE.CircleGeometry(r * .09, 20)), flat(0x3a0c16), 0, 0, .03);
  for (const o of [short, long]) for (const c of o.children) c.castShadow = false;
  return h => { short.rotation.z = -h * Math.PI / 6; long.rotation.z = -h * Math.PI * 2; };
}
function clockOn(g: THREE.Object3D, r: number, map: THREE.Texture, k: string): void { M(g, tube(r * 1.1, r * 1.1, .14, 36), C.dark, 0, 0, -.06, Math.PI / 2); const f = M(g, geo('face' + r, () => new THREE.CircleGeometry(r, 40)), mat(0xffffff, { k, map, glow: 0 }), 0, 0, .03); f.castShadow = false; }

// ---- Things for one test ----------------------------------------------------------------------------------------------
function table(g: THREE.Group, w: number, d: number, col: number = C.wood, z = 0): void { M(g, box(w, .1, d), col, 0, .8, z); for (const x of [-1, 1]) for (const s of [-1, 1]) M(g, tube(.06, .06, .8, 8), C.dark, x * (w / 2 - .1), .4, z + s * (d / 2 - .1)); }
/** A little stage of sky on a stand: the sun coming up behind a rooster, the sun at its highest, or the moon. */
function arch(g: THREE.Group, kind: 'dawn' | 'noon' | 'moon', y: number, z: number, r: number): void {
  const half = geo('half' + r, () => new THREE.CircleGeometry(r, 40, 0, Math.PI)), back = { dawn: 0xffb38a, noon: 0x5fb4ea, moon: 0x1c2150 }[kind];
  M(g, half, mat(back, { glow: kind === 'moon' ? .25 : .45, side: THREE.DoubleSide }), 0, y, z); M(g, geo('hoop' + r, () => new THREE.TorusGeometry(r, .07, 8, 30, Math.PI)), C.gold, 0, y, z); M(g, box(r * 2.2, .1, .3), C.dark, 0, y - .03, z);
  if (kind === 'dawn') { M(g, geo('halfsun' + r, () => new THREE.CircleGeometry(r * .46, 30, 0, Math.PI)), mat(0xffd23a, { glow: .9 }), 0, y + .02, z + .03); for (let i = 1; i < 6; i++) { const a = i * Math.PI / 6; M(g, box(.06, r * .26, .02), mat(0xffd23a, { glow: .9 }), Math.cos(a) * r * .7, y + Math.sin(a) * r * .7, z + .03, 0, 0, a - Math.PI / 2); } rooster(g, r * .72, y, z + .22, .5 * r); }
  if (kind === 'noon') { M(g, disc(.24), mat(0xfff08a, { glow: 1 }), 0, y + r * .66, z + .03, 0, 0, 0, r / .95); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; M(g, box(.05, .13, .02), mat(0xfff08a, { glow: 1 }), Math.cos(a) * .34 * r, y + r * .66 + Math.sin(a) * .34 * r, z + .03, 0, 0, a - Math.PI / 2); } }
  if (kind === 'moon') { M(g, geo('cres' + r, () => { const s = new THREE.Shape(); s.absarc(0, 0, r * .36, .5, 5.8, false); s.absarc(r * .17, 0, r * .3, 5.35, .95, true); return new THREE.ShapeGeometry(s, 24); }), mat(0xfff0b0, { glow: 1 }), 0, y + r * .5, z + .03); for (const [a, b] of [[-.62, .3], [.62, .34], [.45, .7], [-.4, .72]]) M(g, ball(.035, 6), mat(0xffffff, { glow: 1 }), a * r, y + b * r, z + .04); }
}
function rooster(g: THREE.Object3D, x: number, y: number, z: number, s: number): void {
  const b = G(g, x, y, z) as THREE.Group; b.scale.setScalar(s); M(b, ball(.3, 14), 0xc9502a, 0, .5, 0, 0, 0, .4, [1.2, 1, .8]); M(b, ball(.17, 12), 0xf2a03a, -.24, .92, 0); M(b, cone(.07, .18, 6), C.gold, -.44, .9, 0, 0, 0, Math.PI / 2); for (const k of [-.07, .04]) M(b, ball(.08, 8), C.verm, -.24 + k, 1.1, 0);
  M(b, ball(.03, 6), C.ink, -.34, .97, .13); for (const a of [.5, .9, 1.3]) M(b, pill(.06, .4), [0x1f7a6a, 0x2c6fa8, 0x7a1220][Math.round((a - .5) / .4)], .42, .72, 0, 0, 0, -a); for (const k of [-.08, .1]) M(b, tube(.025, .025, .3, 6), C.gold, k, .14, 0);
}
/** Round things to count, in rows of five, the front row lowest. */
function counted(what: 'buns' | 'eggs', n: number): THREE.Group {
  const g = new THREE.Group(); table(g, 1.9, .95);
  for (let i = 0; i < n; i++) { const row = Math.floor(i / 5), inRow = Math.min(5, n - row * 5), x = (i % 5 - (inRow - 1) / 2) * .36, y = .97 + row * .34, z = .24 - row * .34; if (row && i % 5 === 0) M(g, box(1.85, .34 * row, .32), C.dark, 0, .84 + .17 * row, z); if (what === 'buns') { M(g, ball(.165, 14), BUN, x, y, z, 0, 0, 0, [1, .85, 1]); M(g, ball(.035, 8), 0xe8c9a4, x, y + .14, z); } else M(g, ball(.135, 14), EGG, x, y + .03, z, 0, 0, 0, [1, 1.3, 1]); }
  return g;
}
const GLOBE = (kind: Lamp): THREE.BufferGeometry => kind === 'bitten' ? geo('globebit', () => { // a paper lantern with a bite out of its right side, seen from the front
  const g = new THREE.SphereGeometry(.62, 40, 26), p = g.attributes.position, keep: number[] = [], ix = g.index!; for (let i = 0; i < ix.count; i += 3) { const v = [0, 1, 2].map(k => ix.getX(i + k)), x = v.reduce((s, k) => s + p.getX(k), 0) / 3, y = v.reduce((s, k) => s + p.getY(k), 0) / 3; if (![[.62, .3, .3], [.6, -.05, .3], [.42, .52, .22], [.5, -.36, .22]].some(([a, b, r]) => Math.hypot(x - a, y - b) < r)) keep.push(...v); } g.setIndex(keep); return g;
}) : ball(.62, 26);
/** A calendar lantern. Its paper is burnt, lit, bitten or whole. */
function lamp(kind: Lamp): THREE.Group {
  const g = new THREE.Group(), paper = { burnt: mat(0x4a3d3a), lit: mat(0xffa93a, { glow: .8 }), bitten: mat(0xe8dcc4, { side: THREE.DoubleSide }), whole: mat(0xffe9b0, { glow: .8 }) }[kind];
  M(g, GLOBE(kind), paper, 0, 0, 0, 0, 0, 0, [1, .92, 1]); for (const s of [-1, 1]) M(g, tube(.26, .26, .1, 18), kind === 'burnt' ? 0x2a2422 : C.gold, 0, s * .58, 0);
  if (kind !== 'bitten') for (const y of [-.3, 0, .3]) M(g, ring(Math.sqrt(.62 ** 2 - y * y) + .005, .014, 28), kind === 'burnt' ? 0x2a2422 : 0xd8702a, 0, y * .92, 0, Math.PI / 2);
  if (kind === 'burnt') { M(g, geo('hole', () => new THREE.CircleGeometry(.2, 9)), 0x120a0c, -.16, .1, .6, -.1, -.25, 0); M(g, geo('hole2', () => new THREE.CircleGeometry(.13, 7)), 0x120a0c, .24, -.18, .55, .2, .4, 0); for (const [x, y] of [[.04, .72], [.1, .9], [.02, 1.08]]) M(g, ball(.07, 8), 0x8a8088, x, y, 0); }
  if (kind === 'bitten') { M(g, tube(.03, .03, 1.1, 6), C.wood, 0, 0, 0); M(g, tube(.08, .1, .22, 10), C.cream, 0, -.38, 0); }
  M(g, tube(.02, .02, .3, 6), C.verm, 0, -.78, 0); M(g, cone(.09, .26, 10), C.verm, 0, -.98, 0); return g;
}
const MADE: Record<string, () => THREE.Group> = {
  bed() { const g = new THREE.Group(); M(g, box(2.2, .3, 1.1), C.wood, 0, .28, 0); M(g, box(2.1, .16, 1), C.cream, 0, .48, 0); M(g, box(.1, 1, 1.1), C.verm, -1.12, .55, 0); M(g, box(.1, .6, 1.1), C.verm, 1.12, .4, 0); M(g, box(.45, .16, .8), 0xffffff, -.8, .6, 0); return g; },
  dawn() { const g = new THREE.Group(); M(g, box(.3, .9, .3), C.wood, 0, .45, 0); arch(g, 'dawn', .95, 0, 1.05); return g; }, noon() { const g = new THREE.Group(); M(g, box(.3, .9, .3), C.wood, 0, .45, 0); arch(g, 'noon', .95, 0, 1.05); return g; }, moon() { const g = new THREE.Group(); M(g, box(.3, .9, .3), C.wood, 0, .45, 0); arch(g, 'moon', .95, 0, 1.05); return g; },
  breakfast: () => meal('dawn'), lunch: () => meal('noon'), dinner: () => meal('moon'),
  empty() { const g = new THREE.Group(); table(g, 1.9, 1, 0xa86a3a); for (const x of [-.55, .55]) { M(g, tube(.2, .1, .15, 16), 0x9fc8e8, x, .93, .1); for (const k of [0, .07]) M(g, tube(.014, .014, .5, 5), C.verm, x + .32 + k, .87, .1, Math.PI / 2); } M(g, tube(.4, .3, .14, 20), C.cream, 0, .92, -.2); return g; },
  /** Dad's bench: half a lantern on it, and wood to cut. */
  bench() { const g = new THREE.Group(); table(g, 1.9, .85); for (const y of [1, 1.2, 1.4]) M(g, ring(.26 - Math.abs(y - 1.2) * .5, .02, 20), 0xc9a34e, .45, y, 0, Math.PI / 2); for (let i = 0; i < 4; i++) M(g, tube(.015, .015, .6, 5), 0xc9a34e, .45 + Math.sin(i * 1.57) * .2, 1.2, Math.cos(i * 1.57) * .2); M(g, box(.5, .1, .16), 0xd9b070, -.45, .9, .1, 0, .3, 0); M(g, box(.14, .24, .14), 0x8f8aa8, -.15, .97, -.2); return g; },
  /** The way home: a small house with a light over its door. */
  gate() { const g = new THREE.Group(); M(g, box(1.9, 1.7, .5), 0xe8cfa8, 0, .85, -.5); M(g, roofGeo(1.2, 2.5, .6), 0x2b6f68, 0, 1.75, -.5, 0, Math.PI / 2); M(g, box(.75, 1.3, .06), mat(0xffd98a, { glow: .7 }), 0, .66, -.23); M(g, box(.1, 1.3, .1), C.verm, -.43, .66, -.21); M(g, box(.1, 1.3, .1), C.verm, .43, .66, -.21); lanternOn(g, .75, 1.35, -.1); for (let i = 0; i < 3; i++) M(g, tube(.24, .24, .05, 12), C.stone, (i % 2) * .16 - .08, .03, .15 + i * .42); return g; },
  hammock() { const g = new THREE.Group(); for (const s of [-1, 1]) M(g, tube(.07, .1, 1.7, 8), C.wood, s * 1.35, .85, 0); M(g, geo('sling', () => new THREE.CylinderGeometry(1.6, 1.6, 1, 24, 1, true, -.72, 1.44).rotateX(Math.PI / 2)), mat(0x3f9ac8, { side: THREE.DoubleSide }), 0, 2.15, 0); for (const s of [-1, 1]) M(g, tube(.02, .02, .5, 5), C.cream, s * 1.2, 1.15, 0, 0, 0, s * -.9); return g; },
  tea() { const g = new THREE.Group(); M(g, tube(.42, .36, .06, 20), C.wood, 0, .03, 0); M(g, ball(.24, 18), C.jade, 0, .28, 0, 0, 0, 0, [1, .85, 1]); M(g, tube(.025, .05, .28, 8), C.jade, .28, .32, 0, 0, 0, -.9); M(g, ring(.13, .025, 16), C.jade, -.27, .3, 0); M(g, ball(.04, 8), C.gold, 0, .5, 0); for (const [x, y] of [[.05, .66], [-.04, .82], [.06, .98]]) M(g, ball(.06, 8), mat(0xffffff, { glow: .5 }), x, y, 0); return g; },
  fire() { const g = new THREE.Group(); M(g, tube(.22, .16, .16, 14), C.dark, 0, .08, 0); for (const [r, h, c, z] of [[.2, .62, 0xff5a24, 0], [.13, .44, 0xffa02e, .07], [.07, .28, 0xffe27a, .11]]) M(g, cone(r, h, 9), mat(c, { glow: .95 }), 0, .14 + h / 2, z).castShadow = false; return g; },
  paper() { const g = new THREE.Group(); for (const [x, y, c] of [[-.12, .12, 0xfff1cf], [.12, .12, 0xffc9a8], [0, .32, 0xfff8e8]]) { M(g, tube(.12, .12, .8, 16), c, x, y, 0, Math.PI / 2); M(g, tube(.13, .13, .06, 16), C.verm, x, y, 0, Math.PI / 2); } return g; },
  /** The glass that keeps the wind off a flame: a clear chimney on a ring of brass. */
  glass() { const g = new THREE.Group(), clear = mat(0xcfefff, { glow: .25, side: THREE.DoubleSide, transparent: true, opacity: .42, depthWrite: false }); M(g, geo('chimney', () => new THREE.LatheGeometry([[.24, 0], [.36, .2], [.38, .36], [.28, .62], [.19, .8], [.18, 1.02]].map(([x, y]) => new THREE.Vector2(x, y)), 24)), clear, 0, .1, 0).castShadow = false; M(g, tube(.29, .32, .12, 20), C.gold, 0, .05, 0); M(g, ring(.18, .025, 20), C.gold, 0, 1.12, 0, Math.PI / 2); M(g, box(.05, .5, .02), mat(0xffffff, { glow: .8 }), -.2, .55, .26, 0, -.6, .1); return g; },
  lantern() { return lamp('bitten'); }, post() { const g = new THREE.Group(); M(g, tube(.06, .1, 2.4, 8), C.dark, .7, 1.2, 0); M(g, box(.8, .08, .08), C.dark, .35, 2.38, 0); return g; },
  bowl() { const g = new THREE.Group(); M(g, tube(.62, .5, .9, 14), C.wood, 0, .45, 0); M(g, tube(.34, .18, .3, 20), 0x4f9ad0, 0, 1.05, 0); M(g, tube(.3, .3, .02, 20), 0x9a5a1c, 0, 1.2, 0); return g; },
  shards() { const g = new THREE.Group(); M(g, tube(.62, .5, .9, 14), C.wood, 0, .45, 0); M(g, tube(.7, .7, .02, 24), 0xb06a2c, .75, .02, .75, 0, 0, 0, [1, 1, .7]); for (const [x, z, r] of [[.5, .6, 0], [.9, .9, 1.4], [1.1, .55, 2.6], [.65, 1, 4]]) M(g, geo('shard', () => new THREE.CylinderGeometry(.32, .2, .3, 6, 1, true, 0, 1.2)), mat(0x4f9ad0, { side: THREE.DoubleSide }), x, .12, z, .6, r, .8); return g; },
  /** The two sunstones. The gold one pulls the sun back to the morning, the blue one pushes it on to the evening. */
  early: () => stone('dawn'), late: () => stone('moon'),
  /** The clock that shows the hour it is now. Its hands are turned in draw. */
  nowclock() { const g = new THREE.Group(); M(g, tube(.1, .14, 1.2, 8), C.verm, 0, .6, 0); const f = G(g, 0, 1.75, 0) as THREE.Group; M(f, tube(.86, .86, .1, 32), GOLD, 0, 0, -.07, Math.PI / 2); clockOn(f, .68, faceTex(null), 'nowface'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; M(f, cone(.09, .24, 5), GOLD, Math.sin(a) * .95, Math.cos(a) * .95, -.05, 0, 0, -a); }
    // The sun goes over it from left to right, so morning and afternoon look different.
    M(f, geo('way', () => new THREE.TorusGeometry(1.28, .025, 6, 36, Math.PI)), C.cream, 0, 0, -.1); const sun = live(M(f, ball(.2, 16), mat(0xffd23a, { glow: .95 }))), turn = hands(f, .68);
    g.userData.turn = (h: number): void => { turn(h); const a = Math.PI * (18 - h % 24) / 12; sun.visible = a >= -.01 && a <= Math.PI + .01; sun.position.set(Math.cos(a) * 1.28, Math.sin(a) * 1.28, -.02); }; return g;
  },
};
function meal(kind: 'dawn' | 'noon' | 'moon'): THREE.Group { const g = new THREE.Group(); table(g, 1.9, .95, C.wood, .1); arch(g, kind, .98, -.42, .92); for (const x of [-.45, .45]) { M(g, tube(.24, .12, .18, 18), 0x4f9ad0, x, .95, .28); M(g, ball(.2, 14), 0xffffff, x, 1.03, .28, 0, 0, 0, [1, .55, 1]); for (const k of [0, .06]) M(g, tube(.013, .013, .46, 5), C.verm, x + .32 + k, .87, .28, Math.PI / 2); } return g; }
function stone(kind: 'dawn' | 'moon'): THREE.Group { const g = new THREE.Group(), gold = kind === 'dawn'; M(g, geo('rock', () => new THREE.DodecahedronGeometry(1, 0)), gold ? 0xc9a06a : 0x7a86b8, 0, .25, 0, .3, .5, 0, [.95, .42, .8]); M(g, box(1.5, 1.7, .26), gold ? 0xe0b070 : 0x8f9ad0, 0, 1.2, 0); M(g, box(1.24, 1.0, .02), 0xfff1cf, 0, .95, .14); arch(g, kind, 1.62, .14, .55); return g; }
const made = new Map<string, THREE.Group>();
/** The model of a thing, made at the first call. */
function model(k: Thing): THREE.Group {
  let g = made.get(k);
  if (!g) {
    const [, what, n] = /^([a-z]+)([\d.]*)/.exec(k)!;
    if (what === 'clock') { g = new THREE.Group(); M(g, tube(.08, .12, 1.2, 8), C.wood, 0, .6, 0); const f = G(g, 0, 1.75, 0) as THREE.Group; clockOn(f, .74, faceTex(Number(n)), 'clock' + n); }
    else if (what === 'buns' || what === 'eggs') g = counted(what, Number(n));
    else if (what === 'lamp') { g = new THREE.Group(); M(g, tube(.06, .1, 2.35, 8), C.dark, -.85, 1.17, 0); M(g, box(1, .08, .08), C.dark, -.4, 2.33, 0); const l = lamp((['burnt', 'lit', 'bitten'] as const)[Number(n) % 10]); l.position.y = 1.62; g.add(l); }
    else g = MADE[what]();
    const turn = g.userData.turn as unknown; pack(g); g.userData.turn = turn; g.visible = false; world.add(g); made.set(k, g);
  }
  return g;
}

// ---- The place itself ---------------------------------------------------------------------------------------------------
export interface DayPlace { root: THREE.Group; solids: number[][]; bounds: { x: number; z: number; r: number }; big: Notice; notes: Record<'ma' | 'ba' | 'ge' | 'jie' | 'mei', Notice>; draw: (d: Day, t: number) => void }

/** Where everyone's routine takes them. */
function spotOf(who: Folk, does: Does): Actor {
  const home = who === 'di' || who === 'mei' ? 'ma' : who, X = ROOMS[home], kid = who === 'di' ? 1 : who === 'mei' ? 2 : 0;
  if (does === 'play') return { x: BRIDGE.x, z: BRIDGE.z - .2, y: .42, mood: 'wave', r: -.5 };
  if (does === 'sleep') return kid ? { x: X + (kid === 1 ? .1 : 1), z: -6.9 + (kid === 1 ? .1 : .5), mood: 'nap', r: 0 } : { x: X - .75, z: -6.7, y: .55, mood: 'lie' };
  if (does === 'work') return who === 'ge' ? { x: GONG.x + .9, z: GONG.z, mood: 'hammer', r: -.9 } : who === 'ba' ? { x: X + .35, z: -4.95, mood: 'hammer' } : { x: X + .2, z: -4.95, mood: 'wave' };
  if (does === 'breakfast' || does === 'lunch' || does === 'dinner') return { x: X + [.75, .15, 1.2][kid], z: [-6.35, -5.4, -5.5][kid], mood: 'eat', r: [0, 1.2, -1.2][kid] };
  if (does === 'up') return { x: X - .3 + kid * .6, z: -5.3, mood: 'up' };
  return kid ? { x: X + (kid === 1 ? 1.1 : -.7), z: -4.1, mood: kid === 1 ? 'cheer' : 'wave', r: .3 } : { x: X + .1, z: -4.3, mood: '' };
}

function build(): DayPlace {
  const root = new THREE.Group(), rnd = makeRng(61), solids: number[][] = [];
  const map = canvasTex(1024, 1024, c => {
    c.fillStyle = '#86b060'; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 520; i++) { c.fillStyle = ['rgba(160,200,100,.35)', 'rgba(80,130,70,.28)', 'rgba(230,210,120,.18)'][i % 3]; c.beginPath(); c.ellipse(rnd() * 1024, rnd() * 1024, 8 + rnd() * 26, 6 + rnd() * 16, rnd() * 3, 0, 7); c.fill(); }
    c.fillStyle = '#c79a62'; c.beginPath(); c.ellipse(512, 520, 262, 214, 0, 0, 7); c.fill(); c.fillRect(456, 640, 112, 384); c.fillStyle = '#e0bd84'; c.beginPath(); c.ellipse(512, 520, 248, 200, 0, 0, 7); c.fill(); c.fillRect(468, 640, 88, 384);
    c.strokeStyle = 'rgba(150,100,55,.4)'; c.lineWidth = 4; for (const r of [60, 118, 176]) { c.beginPath(); c.ellipse(512, 520, r, r * .8, 0, 0, 7); c.stroke(); } for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(512 + Math.cos(a) * 60, 520 + Math.sin(a) * 48); c.lineTo(512 + Math.cos(a) * 176, 520 + Math.sin(a) * 141); c.stroke(); }
  });
  M(root, geo('dayground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: 'day', map }), 0, 0, 0, -Math.PI / 2).castShadow = false; M(root, geo('dplain', () => new THREE.CircleGeometry(95, 40)), 0x86b060, 0, -.05, 0, -Math.PI / 2).castShadow = false;
  // The long house: four rooms open to the square, each with a bed and a table, and the sign of its owner over it.
  M(root, box(13.6, .12, 3.7), C.stone, 0, .06, -6.3); M(root, box(13.2, 3, .16), 0xf0d9b0, 0, 1.5, -8.05); for (const x of [-6.5, -3.2, 0, 3.2, 6.5]) { M(root, box(.14, 3, 2.9), Math.abs(x) > 6 ? 0xe8cfa0 : 0xd8b888, x, 1.5, -6.6); M(root, tube(.13, .13, 3.1, 10), C.verm, x, 1.55, -4.75); }
  M(root, box(13.4, .2, .24), C.verm, 0, 3.08, -4.75); M(root, roofGeo(4.6, 14.4, 1.05), 0x2b6f68, 0, 3.15, -6.4, 0, Math.PI / 2); M(root, box(14.4, .14, .2), C.gold, 0, 4.2, -6.4);
  const tones = { ma: 0xd8527a, ba: 0x2f5f94, ge: 0x1f8a6a, jie: 0x2f8f9a };
  for (const [k, x] of Object.entries(ROOMS) as [keyof typeof ROOMS, number][]) {
    M(root, box(1.7, .3, .9), C.wood, x - .65, .3, -6.9); M(root, box(1.6, .14, .84), C.cream, x - .65, .5, -6.9); M(root, box(.34, .13, .6), 0xffffff, x - 1.25, .62, -6.9); M(root, box(.8, .16, .86), tones[k], x - .25, .55, -6.9);
    M(root, tube(.42, .42, .07, 18), C.wood, x + .85, .72, -5.75); M(root, tube(.07, .16, .7, 8), C.dark, x + .85, .36, -5.75); for (const s of [-1, 1]) M(root, tube(.13, .07, .1, 12), 0x4f9ad0, x + .85 + s * .18, .8, -5.7);
    M(root, box(1.1, .66, .1), tones[k], x, 3.05, -4.58); const s = G(root, x, 2.86, -4.46) as THREE.Group; s.scale.setScalar(.62);
    if (k === 'ma') { M(s, ball(.24, 16), C.cream, 0, .28, 0, 0, 0, 0, [1, .85, .5]); M(s, tube(.03, .05, .28, 8), C.cream, .28, .34, 0, 0, 0, -.9); M(s, ring(.12, .03, 14), C.cream, -.27, .3, 0); M(s, ball(.05, 8), C.gold, 0, .52, 0); }
    if (k === 'ba') { M(s, ball(.25, 16), mat(0xffa93a, { glow: .7 }), 0, .3, 0, 0, 0, 0, [1, 1, .5]); for (const y of [.04, .56]) M(s, box(.24, .07, .12), C.gold, 0, y, 0); }
    if (k === 'ge') { M(s, tube(.27, .27, .06, 22), GOLD, 0, .3, 0, Math.PI / 2); M(s, tube(.09, .09, .1, 12), C.gold, 0, .3, .02, Math.PI / 2); }
    if (k === 'jie') { for (const d of [-1, 1]) M(s, box(.34, .44, .05), C.cream, d * .17, .3, 0, 0, d * -.25, 0); M(s, box(.04, .46, .08), C.verm, 0, .3, .02); }
  }
  for (let x = -6.6; x <= 6.6; x += 1.1) solids.push([x, -6.5, .75]);
  // What stands before each room: the tea counter, the workbench, the blackboard.
  const front = G(root) as THREE.Group; M(front, box(1.9, .85, .5), C.wood, ROOMS.ma, .43, -4.15); M(front, box(2, .08, .62), 0xc98f58, ROOMS.ma, .88, -4.15); for (const x of [-.6, 0, .55]) M(front, tube(.09, .06, .12, 10), C.cream, ROOMS.ma + x, .98, -4.1);
  const b = MADE.bench(); b.position.set(ROOMS.ba, 0, -4.15); front.add(b); M(front, box(1.5, .9, .08), 0x2f5a48, ROOMS.jie + .1, 1.75, -5.75); M(front, box(1.6, 1, .05), C.wood, ROOMS.jie + .1, 1.75, -5.79);
  solids.push([ROOMS.ma - .5, -4.15, .4], [ROOMS.ma + .5, -4.15, .4], [ROOMS.ba - .5, -4.15, .4], [ROOMS.ba + .5, -4.15, .4]);
  // The tower.
  const T = G(root, TOWER.x, 0, TOWER.z) as THREE.Group; M(T, box(2.7, 5.4, 2.4), 0xd8b080, 0, 2.7, 0); M(T, box(3.7, 4.1, 1.7), 0xc9603a, 0, TOWER.y, 0); for (const x of [-1.75, 1.75]) M(T, box(.24, 4.2, 1.8), C.gold, x, TOWER.y, 0); M(T, roofGeo(3, 4.9, 1.3), 0x2b6f68, 0, TOWER.y + 2.15, 0, 0, Math.PI / 2); M(T, box(4.9, .12, .2), C.gold, 0, TOWER.y + 3.42, 0);
  const F = G(T, 0, TOWER.y, .93) as THREE.Group; M(F, tube(1.92, 1.92, .16, 44), GOLD, 0, 0, -.06, Math.PI / 2); const face = M(F, geo('bigface', () => new THREE.CircleGeometry(1.78, 48)), new THREE.MeshBasicMaterial({ map: faceTex(null), fog: false }), 0, 0, .04); face.castShadow = false; live(F); const turn = hands(F, 1.78);
  // The frame of the calendar lanterns, on the roof.
  for (const x of [.4, 6.5]) M(root, tube(.09, .11, 2.9, 8), C.verm, x, 5.1, -6.4); M(root, box(6.9, .16, .2), C.verm, 3.45, 6.5, -6.4); for (const x of [.1, 6.8]) M(root, ball(.16, 12), C.gold, x, 6.55, -6.4); for (const [x] of LAMPS) M(root, tube(.02, .02, .55, 6), C.dark, x, 6.2, -6.25);
  // Trees, hills and clouds.
  const pines: number[][] = []; for (let i = 0; i < 400 && pines.length < 46; i++) { const a = rnd() * 6.283, r = 11.5 + rnd() * 15, x = Math.sin(a) * r, z = Math.cos(a) * r - 2; if (Math.abs(x) < 8.5 && z > -11 || Math.abs(x) < 4 && z > 0 || Math.abs(x) < 13 && z < -9 && z > -17 || pines.some(p => Math.hypot(p[0] - x, p[2] - z) < 2.2)) continue; pines.push([x, 0, z, .8 + rnd() * .6, rnd() * 6]); }
  const up = (y: number): number[][] => pines.map(p => [p[0], y * p[3], p[2], p[3], p[4]]); many(root, tube(.13, .22, 1.5, 7), C.wood, up(.75), 1); for (const [r, h, y, c] of [[1.25, 1.7, 1.9, 0x2f7d5a], [1, 1.5, 2.75, 0x3b9168], [.7, 1.3, 3.5, 0x55a877]]) many(root, cone(r, h, 9), c, up(y), 1);
  many(root, ball(1, 16), 0x5f9a78, Array.from({ length: 15 }, (_, i) => [(i - 7) * 8.5 + rnd() * 4, -2.5, -42 - rnd() * 7, 7 + rnd() * 3, 0, 5.5 + rnd() * 3]));
  const cock = live(G(root, ROOMS.ba + 1.55, 4.27, -6.4)) as THREE.Group; rooster(cock, 0, 0, 0, .95); pack(cock); cock.rotation.y = -.3;
  bake(root);

  // The bridge where Little Sister plays, and Big Brother's gong: out only when the whole village is in play.
  const town = live(G(root)) as THREE.Group; M(town, geo('brook', () => new THREE.PlaneGeometry(1.5, 5.2)), mat(0x59b7e6, { glow: .3 }), BRIDGE.x + .1, .03, BRIDGE.z - .3, -Math.PI / 2, 0, -.25).castShadow = false;
  for (let i = 0; i < 7; i++) { const k = (i - 3) / 3; M(town, box(.42, .12, 1.2), 0xc98f58, BRIDGE.x + k * 1.25, .12 + .3 * (1 - k * k), BRIDGE.z - .3, 0, 0, -k * .42); } for (const s of [-1, 1]) M(town, geo('rail', () => new THREE.TorusGeometry(1.9, .05, 6, 20, 1.5)), C.verm, BRIDGE.x, -1.02, BRIDGE.z - .3 + s * .58, 0, 0, .82);
  for (const s of [-1, 1]) M(town, tube(.06, .08, 1.9, 8), C.verm, GONG.x + s * .55, .95, GONG.z - .5); M(town, box(1.4, .1, .1), C.verm, GONG.x, 1.9, GONG.z - .5); M(town, tube(.42, .42, .07, 24), GOLD, GONG.x, 1.3, GONG.z - .48, Math.PI / 2); M(town, tube(.12, .12, .1, 14), C.gold, GONG.x, 1.3, GONG.z - .45, Math.PI / 2); pack(town);
  const notes = Object.fromEntries((['ma', 'ba', 'ge', 'jie', 'mei'] as const).map(k => { const n = live(notice(1.5, k === 'ba' ? 1.2 : 1, 1.25)); root.add(n); const [x, z, r] = k === 'mei' ? [BRIDGE.x - 1.9, BRIDGE.z - .9, .15] : [ROOMS[k] + (k === 'jie' ? -1.05 : 1.05), k === 'ma' || k === 'ba' ? -3.75 : -4.2, 0]; n.position.set(x, 0, z); n.rotation.y = r; return [k, n]; })) as DayPlace['notes'];
  const big = live(notice(4.9, 2.75, 1.95)); root.add(big);

  // The sky's own lights. The dome's painted sun is turned away: this one moves.
  const orb = live(G(root)) as THREE.Group; M(orb, disc(2.3), flat(0xfff0a0), 0, 0, 0); M(orb, disc(3.4), flat(0xffd070, { transparent: true, opacity: .32, depthWrite: false }), 0, 0, -.2); for (const c of orb.children) c.castShadow = c.receiveShadow = false;
  const lune = live(M(root, disc(1.9), flat(0xfff6d0))); lune.castShadow = false; const bite = live(M(root, disc(1.65), flat(0x1a1c48))); bite.castShadow = false;
  // The first new sunrise: bands of light behind the hills, a great sun with rays, and what flies up with it.
  const glow = live(G(root, 0, 0, -58)) as THREE.Group, shine = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): THREE.MeshBasicMaterial => { const a = document.createElement('canvas'); a.width = w; a.height = h; draw(a.getContext('2d')!); const t = new THREE.CanvasTexture(a); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, opacity: 0 }); };
  const band = shine(16, 512, c => { const l = c.createLinearGradient(0, 512, 0, 0); for (const [k, col] of [[0, 'rgba(255,236,150,1)'], [.16, 'rgba(255,196,104,1)'], [.34, 'rgba(255,128,96,.95)'], [.55, 'rgba(226,92,140,.8)'], [.78, 'rgba(120,90,190,.45)'], [1, 'rgba(60,60,150,0)']] as [number, string][]) l.addColorStop(k, col); c.fillStyle = l; c.fillRect(0, 0, 16, 512); });
  const rays = shine(1024, 1024, c => { c.translate(512, 512); for (let i = 0; i < 28; i++) { c.rotate(Math.PI / 14); const l = c.createLinearGradient(0, 0, 0, -500); l.addColorStop(.12, 'rgba(255,236,150,.85)'); l.addColorStop(1, 'rgba(255,200,110,0)'); c.fillStyle = l; c.beginPath(); c.moveTo(-9, -60); c.lineTo(-(i % 2 ? 34 : 60), -500); c.lineTo(i % 2 ? 34 : 60, -500); c.lineTo(9, -60); c.fill(); } });
  const sheet = M(glow, geo('band', () => new THREE.PlaneGeometry(170, 46)), band, 0, 19, 0), star = live(G(glow, 7, 0, 1)) as THREE.Group; const fan = M(star, geo('fan', () => new THREE.PlaneGeometry(80, 80)), rays, 0, 0, 0); M(star, disc(6), flat(0xfff3b8), 0, 0, .4); M(star, disc(7.4), flat(0xffd870, { transparent: true, opacity: .4, depthWrite: false }), 0, 0, .2); for (const o of [sheet, ...star.children] as Loose[]) o.castShadow = o.receiveShadow = false;
  const clouds = live(G(glow, 0, 0, 3)) as THREE.Group, puff: number[][] = []; for (let i = 0; i < 8; i++) { const x = (i - 3.5) * 13 + rnd() * 5, y = 13 + (i % 3) * 5; for (const [a, k] of [[-2.6, .7], [0, 1.05], [2.8, .75]]) puff.push([x + a, y, 0, 2.6 * k, 0, .8 * k]); } many(clouds, ball(1, 12), new THREE.MeshBasicMaterial({ color: 0xffd9a8, fog: false }), puff);
  const fly = Array.from({ length: 14 }, (_, i) => { const f = live(G(root)) as THREE.Group; if (i < 8) { M(f, ball(.24, 12), mat(0xffa040, { glow: .95 }), 0, 0, 0, 0, 0, 0, [1, 1.2, 1]); M(f, tube(.1, .1, .06, 8), C.gold, 0, .28, 0); } else for (const s of [-1, 1]) M(f, box(.5, .03, .16), flat(0x3a2036), s * .22, .06, 0, 0, 0, s * .4); for (const c of f.children) c.castShadow = false; f.visible = false; return f; });

  const folk = Object.fromEntries(FOLK.map(k => { const f = live(kin(k)); root.add(f); return [k, f]; })) as Record<Folk, THREE.Group>, was: Partial<Record<Folk, { x: number; z: number; walk: number; at: number }>> = {};
  const hung = [0, 1, 2].map(i => { const g = live(G(root, LAMPS[i][0], LAMPS[i][1], LAMPS[i][2])) as THREE.Group, all = Object.fromEntries((['burnt', 'lit', 'bitten', 'whole'] as const).map(k => { const l = pack(lamp(k)); g.add(l); return [k, l]; })) as Record<Lamp, THREE.Group>; const a = document.createElement('canvas'); a.width = 512; a.height = 256; const tex = new THREE.CanvasTexture(a); tex.colorSpace = THREE.SRGBColorSpace; const tag = live(M(g, geo('tag', () => new THREE.PlaneGeometry(1.7, .85)), new THREE.MeshBasicMaterial({ map: tex }), 0, -1.12, 1.15)); tag.castShadow = false; let last = '-'; return { g, all, write: (s: string) => { tag.visible = !!s; if (s === last) return; last = s; const c = a.getContext('2d')!; c.fillStyle = '#e9bd62'; c.fillRect(0, 0, 512, 256); c.strokeStyle = '#8a4a1c'; c.lineWidth = 12; c.strokeRect(8, 8, 496, 240); const l = [...s]; l.forEach((ch, k) => ch === '□' ? (c.strokeStyle = '#b5402c', c.lineWidth = 6, c.strokeRect(256 + (k - (l.length - 1) / 2) * 220 - 84, 44, 168, 168)) : ink(c, ch, 256 + (k - (l.length - 1) / 2) * 220, 128, 214, '#5a1020')); tex.needsUpdate = true; } }; });
  const charms = [0, 1, 2, 3].map(i => { const g = live(G(root, 1.35 + i * 1.4, 6.72, -6.4)) as THREE.Group, off = live(M(g, ball(.17, 12), 0x5a4a5a)), on = live(M(g, ball(.22, 14), mat(0x5fffc0, { glow: .9 }))); return { off, on }; });
  const pots = Array.from({ length: 4 }, (_, i) => { const p = live(G(root)) as THREE.Group; M(p, tube(.2, .13, .2, 14), [0x4f9ad0, C.verm, C.gold, C.jade][i], 0, 0, 0); return pack(p); });
  const tools = Array.from({ length: 2 }, () => { const p = live(G(root)) as THREE.Group; M(p, tube(.03, .03, .55, 6), C.wood, 0, .2, 0); M(p, box(.3, .16, .16), 0x6f7fae, 0, .48, 0); return pack(p); });
  const quilts = Array.from({ length: 3 }, (_, i) => { const p = live(G(root)) as THREE.Group; M(p, geo('quilt', () => new THREE.CapsuleGeometry(.36, .55, 6, 16).rotateZ(Math.PI / 2)), [0xd8527a, 0x3f7ac0, 0x5a9a6a][i], 0, 0, 0, 0, 0, 0, [1, .9, 1.25]); return pack(p); });
  const zz = Array.from({ length: 5 }, () => { const g = live(G(root)) as THREE.Group, m = mat(0xffffff, { glow: .8 }); for (let i = 0; i < 3; i++) { const z = live(G(g)) as THREE.Group; for (const y of [0, .3]) M(z, box(.3, .06, .05), m, 0, y, 0); M(z, box(.36, .06, .05), m, 0, .15, 0, 0, 0, .82); pack(z); } return g; });
  addPlace(root);

  const lying = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0));
  /** One figure doing something. */
  const act = (f: THREE.Group, a: Actor, t: number, used: Record<string, number>): void => {
    const m = a.mood ?? '', r = a.r ?? 0, j: Loose = f.userData.j, size = f.scale.x, y = a.y ?? 0; f.position.set(a.x, y, a.z); f.rotation.set(0, r, 0);
    if (m === 'lie') { animate(f, t * .5, 0, {}); f.setRotationFromMatrix(lying); f.position.set(a.x + .95 * size, y + .28, a.z); j.legL.rotation.set(0, 0, 0); j.legR.rotation.set(0, 0, 0); for (const k of [j.armL, j.armR]) k.rotation.x = 0; if (j.staff) j.staff.visible = false; const s = quilts[used.quilt++]; if (s) { s.visible = true; s.position.set(a.x + .5, y + .3, a.z); s.scale.setScalar(size > .8 ? 1 : .8); } const z = zz[used.z++]; if (z) drawSnore(z, a.x - .55, a.z + .1, t, y + .75); return; }
    if (j.staff) j.staff.visible = !['up', 'eat', 'juggle', 'hammer'].includes(m);
    if (m === 'nap') { nap(f, t); const z = zz[used.z++]; if (z) drawSnore(z, a.x + .1, a.z, t, 1.7 * size); return; }
    animate(f, t, m === 'go' ? 1 : 0, { cheer: m === 'cheer', sad: m === 'sad', hurt: m === 'angry', talk: m === 'wave' });
    if (m === 'wave') j.armR.rotation.set(0, 0, 2.5 + Math.sin(t * 9) * .35);
    if (m === 'up') { const k = .5 + .5 * Math.sin(t * 1.8); j.armL.rotation.set(0, 0, -2.45 - k * .45); j.armR.rotation.set(0, 0, 2.45 + k * .45); j.head.rotation.set(-.32 - k * .15, 0, 0); j.body.rotation.x = -.08 * k; }
    if (m === 'eat') { j.armL.rotation.set(-1.75 + Math.sin(t * 7) * .35, 0, .3); j.armR.rotation.set(-1.1, 0, -.25); j.head.rotation.x = .12 + Math.sin(t * 7) * .06; }
    if (m === 'hammer') { const k = Math.abs(Math.sin(t * 5)); j.armR.rotation.set(-2.5 + k * 1.5, 0, -.1); const h = tools[used.tool++]; if (h) { h.visible = true; const reach = .62 * size; h.position.set(a.x + Math.sin(r) * reach + Math.cos(r) * .3 * size, y + (1.75 - k * .75) * size, a.z + Math.cos(r) * reach - Math.sin(r) * .3 * size); h.rotation.set(.4 + k * 1.1, r, 0, 'YXZ'); h.scale.setScalar(size); } }
    if (m === 'juggle') { j.armL.rotation.set(-1.5 + Math.sin(t * 8) * .3, 0, -.2); j.armR.rotation.set(-1.5 - Math.sin(t * 8) * .3, 0, .2); pots.forEach((p, i) => { const k = (t * .8 + i / 4) % 1; p.visible = true; p.position.set(a.x + Math.cos(k * Math.PI) * .62, y + (1.25 + Math.sin(k * Math.PI) * 1.05) * size, a.z + .45); p.rotation.z = k * 9; }); }
  };

  return {
    root, solids, bounds: { x: 0, z: 0, r: 8.4 }, big, notes,
    draw: (d, t) => {
      const day = d.rise ? -1 + d.rise * 1.25 : lightAt(d.h), s = skyAt(d.h), l = skyAt(d.h, true), k = Math.max(0, s.up);
      setSky(day, d.dark); dome.rotation.y = Math.PI;
      orb.visible = s.up > -.16 && !d.rise; orb.position.set(1.5 + s.across * 17, 1.5 + s.up * 14, -56); (orb.children[0] as Loose).material.color.setHex(s.up > .45 ? 0xfff6c0 : 0xffc060);
      lune.visible = bite.visible = l.up > -.1 && d.rise < .3; lune.position.set(1.5 + l.across * 15, 2 + l.up * 13 - d.rise * 40, -57); bite.position.set(lune.position.x + 1, lune.position.y + .35, -56.8);
      // Light and shadow: long in the morning and the evening, short at noon.
      const across = d.rise ? .35 : s.up > 0 ? s.across : l.across * .6, high = d.rise ? .25 + d.rise * .5 : s.up > 0 ? k : .8; sunlight.position.set(sunlight.target.position.x + across * 21, 4.5 + high * 19, sunlight.target.position.z + (d.rise ? -10 : 9)); if (d.rise) sunlight.intensity = .3 + d.rise * 2.4;
      turn(d.rise ? 24 + d.rise * 6.5 : d.h); cock.position.y = 4.27 + (d.h > 5.9 && d.h < 7.6 || d.rise > .4 ? Math.abs(Math.sin(t * 7)) * .22 : 0);
      glow.visible = d.rise > 0; band.opacity = clamp(d.rise * 1.7, 0, 1); rays.opacity = clamp((d.rise - .35) * 2, 0, .9); star.position.y = -8 + clamp((d.rise - .25) / .75, 0, 1) * 22; fan.rotation.z = t * .05; clouds.visible = d.rise > .15; clouds.position.x = -4 + d.rise * 6;
      fly.forEach((f, i) => { const u = clamp((d.rise - .4) * 1.7 - i * .035, 0, 1); f.visible = u > 0; f.position.set((i - 6.5) * 1.5 + Math.sin(t * .7 + i) * .5, 1 + u * (9 + i % 4) + (d.rise >= 1 ? Math.sin(t * .8 + i) * .3 : 0), -9 - (i % 3) * 3); f.rotation.set(0, i, i < 8 ? Math.sin(t + i) * .1 : 0); if (i >= 8) f.scale.y = 1 + Math.sin(t * 9 + i) * 2; });
      town.visible = d.town; hung.forEach((h, i) => { for (const n of Object.keys(h.all) as Lamp[]) h.all[n].visible = d.lamps[i] === n; h.write(d.names[i]); h.g.rotation.z = Math.sin(t * 1.1 + i) * .04; });
      charms.forEach((c, i) => { c.on.visible = i < d.links; c.off.visible = d.links >= 0 && i >= d.links; c.on.scale.setScalar(1 + Math.sin(t * 3 + i) * .08); });

      for (const o of [...pots, ...tools, ...quilts, ...zz]) o.visible = false;
      const used = { quilt: 0, tool: 0, z: 0 }, h = toStop(d.h) % 24;
      for (const who of FOLK) {
        const f = folk[who], set = people[who], a = set ?? (d.life ? spotOf(who, doesAt(who, h)) : null); f.visible = !!a && !(!set && !d.town && doesAt(who, h) === (who === 'mei' ? 'play' : who === 'ge' ? 'work' : '')); if (!a) { delete was[who]; continue; }
        const w = was[who], far = w ? Math.hypot(a.x - w.x, a.z - w.z) : 0;
        if (set || !w || far > 4.5 || a.mood === 'lie') { was[who] = { x: a.x, z: a.z, walk: 0, at: t }; act(f, a, t, used); continue; }
        if (far > .06) { const go = Math.min(far, clamp(t - w.at, 0, .1) * 3.2), dx = (a.x - w.x) / far, dz = (a.z - w.z) / far; w.x += dx * go; w.z += dz * go; w.at = t; act(f, { x: w.x, z: w.z, r: Math.atan2(dx, dz), mood: 'go' }, t, used); } else { w.at = t; act(f, { ...a, x: w.x, z: w.z }, t, used); }
      }
      if (people.pigsy) { const p = people.pigsy; act(cast.pigsy, p, t, used); } else { cast.pigsy.rotation.set(0, wrapA(cast.pigsy.rotation.y), 0); if (cast.pigsy.userData.j.staff) cast.pigsy.userData.j.staff.visible = true; }
      for (const o of made.values()) o.visible = false;
      for (const [name, at] of things) { const o = model(name); o.visible = true; o.position.set(at.x, at.y ?? 0, at.z); o.rotation.y = at.r ?? 0; o.scale.setScalar(at.size ?? 1); (o.userData.turn as ((h: number) => void) | undefined)?.(d.h); }
    },
  };
}
let built: DayPlace | null = null;
/** The village of the stuck day, built at the first call. */
export const dayPlace = (): DayPlace => built ??= build();
/** Takes the things and the people of a step away. When the player leaves, the village square gets its own sky back. */
export function clearDay(leave = false): void { things.clear(); for (const o of made.values()) o.visible = false; for (const k of [...FOLK, 'pigsy'] as const) delete people[k]; if (built) built.big.visible = false; if (leave) { if (built) for (const n of Object.values(built.notes)) n.visible = false; dome.rotation.y = 0; cast.pigsy.rotation.set(0, 0, 0); if (cast.pigsy.userData.j.staff) cast.pigsy.userData.j.staff.visible = true; } }
