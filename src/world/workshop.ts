// The Lightning Workshop behind door 五 (design/land-1-spec.md, Stage 5): an open yard on a hill under a thunderstorm, where words
// become machines. What stands about is set by the step, so any step can be shown at once.
import * as THREE from 'three';
import { clamp, ease, makeRng } from '../game/math';
import type { Loose } from '../game/types';
import { C, G, M, animate, bake, ball, box, canvasTex, cone, geo, hanziGeo, kin, lanternOn, many, mat, pill, ring, roofGeo, tube, type Kin } from './models';
import { addPlace, cast, world } from './scene';
import { KINS, feel, type Mood as Feeling } from './house';

/** What someone does: a feeling, or something with the hands. look: a hand over the eyes. */
export type Mood = Feeling | 'look' | 'call' | 'hear' | 'talk' | 'hit' | 'eat' | 'read' | 'mobile' | 'drive' | 'cover' | 'sing' | 'lean';
/** on: rides in this thing. */
export interface Actor { x: number; z: number; r?: number; mood?: Mood; on?: 'car' | 'train' }
/** How the workshop is now. power: 1 when the machines run, 0 when the light is out. */
export interface Shop { day: number; dark: number; power: number }
export const STORM: Shop = { day: -.62, dark: 0, power: 1 };

/** Who stands where; whoever is not named is not there. */
export const people: Partial<Record<Kin | 'pigsy', Actor>> = {};
/** Machines and other things. */
export type Thing = 'phone' | 'tv' | 'computer' | 'film' | 'music' | 'tea' | 'lamp' | 'shade' | 'snow' | 'flower' | 'car' | 'sleeper' | 'train' | 'plane' | 'mobile' | 'mill' | 'gate' | 'cannon' | 'book' | 'noodles' | 'cloth1' | 'cloth2' | 'cloth3' | 'cloth4';
/** on: it runs. own: it runs though the power is out. size: 1 as it was built. to: it goes there, at speed metres a second.
 *  roam: the train and the plane on their usual way round. */
export interface Placed { x: number; z: number; r?: number; y?: number; on?: boolean; own?: boolean; roam?: boolean; size?: number; to?: { x: number; z: number; y?: number; speed: number } }
export const things = new Map<Thing, Placed>();
/** The three houses at the back. open: 0 a dark shutter, 1 lit and open. sign: does the name hang over the door? */
export type House = '饭店' | '电影院' | '书店';
export const houses: Record<House, { there: boolean; open: number; sign: boolean; /** Not in its row but here. */ at?: { x: number; z: number } }> = { 饭店: { there: false, open: 0, sign: true }, 电影院: { there: false, open: 0, sign: true }, 书店: { there: false, open: 0, sign: true } };
export const HOUSE_X: Record<House, number> = { 饭店: -4.9, 电影院: 0, 书店: 4.9 }, HOUSE_Z = -8.6;
/** The coils under the word-parts, and the plate in the middle; empty when nothing is forged. */
export const forgeAt: { coils: { x: number; z: number }[]; plate: { x: number; z: number } | null } = { coils: [], plate: null };
/** Lightning from the cloud to a place, fading. */
export const bolt = { x: 0, y: 0, z: 0, t: 0 };
/** Throws a lightning bolt. */
export function strike(x: number, z: number, y = .3): void { Object.assign(bolt, { x, y, z, t: 1 }); }
/** What the thunder spirit does. */
export const spirit: { there: boolean; mood: 'drum' | 'cheer' | 'sad'; near: boolean; /** Aside, where the houses do not hide it. */ side?: boolean } = { there: true, mood: 'drum', near: false };

export interface WorkshopPlace { root: THREE.Group; solids: number[][]; bounds: { x: number; z: number; r: number }; draw: (s: Shop, t: number) => void }

const live = <T extends THREE.Object3D>(o: T): T => { o.userData.live = true; return o; };
/** Joins a moving group's own parts into few meshes. */
const pack = <T extends THREE.Object3D>(o: T): T => { o.userData.live = false; bake(o); return live(o); };
const joint = (p: THREE.Object3D, x: number, y: number, z: number, build: (g: THREE.Group) => void): THREE.Group => { const g = G(p, x, y, z) as THREE.Group; build(g); return pack(g); };
const COPPER = 0xc9743a, STEEL = 0x6f7690, NIGHT = 0x141226, GLOW = mat(0x9fe8ff, { glow: .9 }), WARM = mat(0xffd98a, { glow: .75 }), PAPER = mat(0xfff6dc, { glow: .55 }), SHADE = new THREE.MeshBasicMaterial({ color: 0x2a1630 });
const legs = (g: THREE.Group, w: number, d: number, h: number, col: number = C.dark): void => { for (const x of [-1, 1]) for (const z of [-1, 1]) M(g, tube(.05, .05, h, 8), col, x * (w / 2 - .08), h / 2, z * (d / 2 - .08)); };
const table = (g: THREE.Group, w: number, d: number, h = .8): void => { M(g, box(w, .1, d), C.wood, 0, h, 0); legs(g, w, d, h); };

/** A thing with moving parts: draw moves them. */
interface Made { g: THREE.Group; draw?: (t: number, on: boolean) => void }
const g0 = (): THREE.Group => new THREE.Group();
/** The dark figure of a rider with a spear, for the films. */
function rider(g: THREE.Group, k = 1): void {
  M(g, pill(.13 * k, .3 * k), SHADE, 0, 0, 0, 0, 0, Math.PI / 2, [1, 1, .1]); for (const x of [-.2, -.08, .1, .22]) M(g, box(.05 * k, .3 * k, .01), SHADE, x * k, -.2 * k, 0, 0, 0, x);
  M(g, ball(.09 * k, 10), SHADE, .32 * k, .2 * k, 0, 0, 0, 0, [1.4, 1, .1]); M(g, box(.07 * k, .22 * k, .01), SHADE, .24 * k, .1 * k, 0, 0, 0, -.6); M(g, pill(.07 * k, .16 * k), SHADE, 0, .25 * k, 0, 0, 0, 0, [1, 1, .1]); M(g, ball(.08 * k, 10), SHADE, 0, .46 * k, 0, 0, 0, 0, [1, 1, .1]); M(g, box(.7 * k, .025 * k, .01), SHADE, .12 * k, .3 * k, 0, 0, 0, .45);
}
/** A film: dark shadows that move over a bright cloth. */
function cloth(g: THREE.Group, w: number, h: number, y: number, z: number): (t: number, on: boolean) => void {
  M(g, box(w + .24, h + .24, .08), C.wood, 0, y, z - .06); M(g, box(w, h, .03), 0x8d86a0, 0, y, z);
  const lit = live(M(g, box(w, h, .03), PAPER, 0, y, z + .012)), k = h / 1.5, a = joint(g, 0, y, z + .05, o => rider(o, k)), b = joint(g, 0, y, z + .05, o => rider(o, k * .8)), hill = joint(g, 0, y - h * .43, z + .045, o => { for (let i = 0; i < 5; i++) M(o, ball(.3 * k, 12), SHADE, (i - 2) * w * .2, -.1 * k, 0, 0, 0, 0, [1.2, .8, .05]); M(o, box(w, .12 * k, .01), SHADE, 0, 0, 0); });
  lit.castShadow = false;
  return (t, on) => { lit.visible = a.visible = b.visible = hill.visible = on; const s = ((t * .22) % 1 - .5) * (w - .7 * k); a.position.set(s, y - .06 * k + Math.abs(Math.sin(t * 7)) * .08 * k, z + .05); b.position.set(clamp(s - .75 * k, -(w / 2 - .4 * k), w), y - .1 * k + Math.abs(Math.sin(t * 7 + 1)) * .07 * k, z + .052); };
}
const NOTE = (g: THREE.Group): void => { M(g, ball(.1, 10), WARM, 0, 0, 0, 0, 0, 0, [1.2, .9, .5]); M(g, box(.035, .42, .035), WARM, .1, .2, 0); M(g, box(.16, .05, .035), WARM, .17, .4, 0, 0, 0, -.4); };

const MADE: Record<Thing, () => Made> = {
  phone() {
    const g = g0(), RED = 0xd8342b; table(g, 1.5, .9, .75); M(g, box(1.02, .16, .62), RED, 0, .9, .02); M(g, geo('phonebody', () => new THREE.CylinderGeometry(.3, .52, .42, 4)), RED, 0, 1.12, 0, 0, Math.PI / 4, 0, [1, 1, .8]);
    M(g, tube(.23, .23, .05, 22), C.cream, 0, 1.12, .3, Math.PI / 2 - .5); for (let i = 0; i < 9; i++) { const a = i * .62; M(g, ball(.035, 8), C.ink, Math.sin(a) * .16, 1.13 + Math.cos(a) * .145, .335 - Math.cos(a) * .075); }
    for (const s of [-1, 1]) M(g, box(.08, .2, .2), RED, s * .25, 1.36, 0);
    const top = joint(g, 0, 1.48, 0, o => { M(o, pill(.085, .7), RED, 0, .05, 0, 0, 0, Math.PI / 2); for (const s of [-1, 1]) M(o, tube(.17, .13, .17, 16), RED, s * .44, -.05, 0); });
    const waves = [-1, 1].flatMap(s => [.42, .62].map(r => { const w = live(M(g, geo('arc' + r, () => new THREE.TorusGeometry(r, .03, 6, 14, 1.5)), WARM, s * .42, 1.5, 0, 0, 0, s > 0 ? -.75 : Math.PI - .75)); w.castShadow = false; return w; }));
    return { g, draw: (t, on) => { const k = on && Math.sin(t * 2.4) > -.3 ? 1 : 0; top.position.set(Math.sin(t * 46) * .035 * k, 1.48 + Math.abs(Math.sin(t * 23)) * .1 * k, 0); top.rotation.z = Math.sin(t * 39) * .09 * k; waves.forEach((w, i) => { w.visible = k > 0 && Math.sin(t * 9 - (i % 2) * 1.4) > -.4; }); } };
  },
  tv() {
    const g = g0(); legs(g, 1.5, .7, .7); M(g, box(1.95, 1.45, .7), C.wood, 0, 1.4, 0); M(g, box(1.5, 1.14, .06), NIGHT, -.14, 1.42, .34); for (const y of [1.72, 1.42]) M(g, tube(.08, .08, .06, 12), C.gold, .8, y, .37, Math.PI / 2); M(g, box(.18, .28, .03), C.dark, .8, 1.06, .36);
    for (const s of [-1, 1]) M(g, tube(.02, .02, .9, 6), STEEL, s * .26, 2.5, 0, 0, 0, s * -.55);
    const show = joint(g, -.14, 1.42, .38, o => { M(o, box(1.42, 1.06, .01), mat(0x7fd0f0, { glow: .7 }), 0, 0, 0); M(o, box(1.42, .3, .012), mat(0x7ac05a, { glow: .5 }), 0, -.38, .003); M(o, ball(.13, 12), WARM, .46, .3, .01, 0, 0, 0, [1, 1, .1]); });
    const pig = joint(g, -.14, 1.36, .43, o => { M(o, ball(.23, 16), 0xf2a5a0, 0, 0, 0, 0, 0, 0, [1, .95, .2]); M(o, ball(.09, 12), 0xd87a80, 0, -.03, .05, 0, 0, 0, [1.1, .8, .3]); for (const s of [-1, 1]) { M(o, ball(.03, 8), C.ink, s * .1, .09, .05); M(o, cone(.08, .16, 5), 0xe88f90, s * .16, .23, 0, 0, 0, -s * .4); } });
    return { g, draw: (t, on) => { show.visible = pig.visible = on; pig.position.x = -.14 + Math.sin(t * 1.6) * .4; pig.position.y = 1.36 + Math.abs(Math.sin(t * 6)) * .12; pig.rotation.z = Math.sin(t * 6) * .12; } };
  },
  /** A television with nothing but snow. */
  snow() {
    const { g } = MADE.tv(), dots = joint(g, -.14, 1.42, .39, o => { M(o, box(1.42, 1.06, .01), 0x7a7a88, 0, 0, 0); const rnd = makeRng(5); for (let i = 0; i < 150; i++) M(o, box(.07, .045, .01), rnd() < .5 ? 0xe8e8f0 : 0x26262e, (rnd() - .5) * 1.34, (rnd() - .5) * 1, .008); });
    for (const o of g.children) if (o.userData.live && o !== dots) o.visible = false;
    return { g, draw: t => { const k = Math.floor(t * 14); dots.rotation.z = k % 2 ? Math.PI : 0; dots.scale.x = k % 4 > 1 ? -1 : 1; } };
  },
  computer() {
    const g = g0(); table(g, 1.9, 1.05, .75); M(g, box(1.24, .98, .7), 0xe6dcc0, 0, 1.42, -.16); M(g, box(1.02, .74, .04), NIGHT, 0, 1.46, .2); M(g, box(.6, .1, .5), 0xcabf9f, 0, .85, -.14); M(g, box(1.16, .08, .36), 0xd8cdae, 0, .85, .34);
    const lines = joint(g, 0, 1.46, .23, o => { for (let i = 0; i < 6; i++) { let x = -.42; for (const w of [[.3, .18, .2], [.14, .36], [.42, .12, .1], [.2, .2, .26], [.1, .44], [.34, .16]][i]) { M(o, box(w, .055, .01), mat(0x7dff9a, { glow: .9 }), x + w / 2, .27 - i * .11, 0); x += w + .06; } } });
    const keys = [0, 1].map(k => joint(g, 0, .91, .34, o => { for (let i = 0; i < 24; i++) if (i % 2 === k) M(o, box(.1, .05, .08), i % 5 ? 0xffffff : 0xf2b32c, ((i % 8) - 3.5) * .135, 0, (Math.floor(i / 8) - 1) * .105); }));
    M(g, ball(.05, 8), mat(0xff5a34, { glow: .9 }), .48, 1.0, .2);
    return { g, draw: (t, on) => { lines.visible = on; lines.scale.x = .55 + (t * .9 % 1) * .45; lines.position.x = -.42 * (1 - lines.scale.x); keys.forEach((k, i) => { k.position.y = .91 - (on ? Math.max(0, Math.sin(t * 17 + i * 3)) * .045 : 0); }); } };
  },
  film() {
    const g = g0(), show = cloth(g, 2.3, 1.5, 1.75, -.5); for (const s of [-1, 1]) M(g, tube(.06, .08, 2.5, 8), C.dark, s * 1.28, 1.25, -.56);
    legs(g, .7, .5, .6); g.children.slice(-4).forEach(o => { o.position.x -= 1.1; o.position.z += .85; }); M(g, box(.62, .42, .46), STEEL, -1.1, .82, .85); M(g, tube(.1, .13, .24, 12), C.gold, -.86, .86, .58, Math.PI / 2, 0, -.6);
    const reels = [[-1.28, 1.2], [-.94, 1.24]].map(([x, y]) => joint(g, x, y, .85, o => { M(o, tube(.2, .2, .07, 18), C.ink, 0, 0, 0, Math.PI / 2); for (let i = 0; i < 5; i++) M(o, tube(.045, .045, .08, 8), C.cream, Math.sin(i * 1.257) * .11, Math.cos(i * 1.257) * .11, 0, Math.PI / 2); }));
    const beam = live(M(g, geo('beam5', () => { const q = new THREE.BufferGeometry(), a = [-.82, .88, .5], [x0, x1, y0, y1, z] = [-1.1, 1.1, 1.05, 2.45, -.45]; const c = [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]]; q.setAttribute('position', new THREE.Float32BufferAttribute(c.flatMap((p, i) => [...a, ...p, ...c[(i + 1) % 4]]), 3)); q.computeVertexNormals(); return q; }), new THREE.MeshBasicMaterial({ color: 0xfff2b8, transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide, fog: false }))); beam.castShadow = beam.receiveShadow = false;
    return { g, draw: (t, on) => { show(t, on); beam.visible = on; reels.forEach(r => { r.rotation.z = on ? -t * 5 : 0; }); } };
  },
  music() {
    const g = g0(); table(g, 1.3, 1, .7); M(g, box(.95, .32, .8), 0x8f3a2a, 0, .92, 0); M(g, box(1, .06, .85), C.gold, 0, 1.1, 0);
    const disc = joint(g, 0, 1.16, 0, o => { M(o, tube(.36, .36, .03, 24), C.ink, 0, 0, 0); M(o, tube(.12, .12, .035, 16), C.verm, 0, .003, 0); M(o, box(.05, .04, .2), C.cream, 0, .004, .2); });
    M(g, tube(.045, .045, .8, 8), C.gold, .36, 1.5, -.28); const horn = joint(g, .3, 1.95, -.2, o => { M(o, geo('horn', () => new THREE.CylinderGeometry(.52, .06, .85, 20, 1, true)), mat(0xf2b32c, { side: THREE.DoubleSide, glow: .12 }), -.1, .2, .3, 1.05, 0, .25); });
    const notes = [0, 1, 2].map(() => joint(g, 0, 0, 0, NOTE));
    return { g, draw: (t, on) => { disc.rotation.y = on ? t * 3 : 0; horn.scale.setScalar(1 + (on ? Math.sin(t * 9) * .035 : 0)); notes.forEach((n, i) => { const k = (t * .45 + i / 3) % 1; n.visible = on; n.position.set(.1 - k * .5 + Math.sin(t * 3 + i * 2) * .22, 2.3 + k * 1.1, .7 + k * .3); n.scale.setScalar(Math.sin(k * Math.PI) + .01); }); } };
  },
  tea() {
    const g = g0(); M(g, tube(.5, .58, .7, 16), 0xa8543a, 0, .35, 0); M(g, box(.5, .28, .1), mat(0xff8a2a, { glow: .9 }), 0, .3, .54); M(g, ball(.42, 18), C.jade, 0, 1.02, 0, 0, 0, 0, [1, .8, 1]); M(g, tube(.045, .09, .5, 8), C.jade, .48, 1.14, 0, 0, 0, -.8); M(g, ring(.26, .035, 18), C.dark, 0, 1.4, 0); M(g, ball(.06, 8), C.gold, 0, 1.38, 0);
    const steam = [0, 1, 2].map(() => { const s = live(M(g, ball(.15, 10), mat(0xffffff, { glow: .4 }))); s.castShadow = false; return s; });
    return { g, draw: (t, on) => steam.forEach((s, i) => { const k = (t * .7 + i / 3) % 1; s.visible = on; s.position.set(.72 + k * .3, 1.4 + k * .95, 0); s.scale.setScalar(.35 + k * .9); }) };
  },
  /** Light, and no shadow to look at. */
  lamp() { const g = g0(); M(g, tube(.28, .36, .16, 14), C.dark, 0, .08, 0); M(g, tube(.06, .08, 2.1, 10), STEEL, 0, 1.1, 0); M(g, ball(.42, 20), mat(0xfff0a8, { glow: 1 }), 0, 2.35, 0); M(g, tube(.2, .24, .16, 12), C.gold, 0, 1.96, 0); for (let i = 0; i < 8; i++) { const a = i * .785; M(g, box(.05, .24, .05), WARM, Math.sin(a) * .68, 2.35 + Math.cos(a) * .68, 0, 0, 0, -a).castShadow = false; } return { g }; },
  /** A tree and its shade: a shadow without any electricity. */
  shade() { const g = g0(); M(g, tube(.13, .22, 1.7, 8), C.wood, -.5, .85, -.4); const i = geo('ico', () => new THREE.IcosahedronGeometry(1, 1)); for (const [x, y, z, s, c] of [[-.5, 2.2, -.4, .8, 0x3f8f5a], [0, 2.05, -.2, .6, 0x57a86a], [-1, 2.05, -.3, .6, 0x4a9a62]]) M(g, i, c, x, y, z, 0, 0, 0, s); M(g, geo('shadeon', () => new THREE.CircleGeometry(1.15, 24)), new THREE.MeshBasicMaterial({ color: 0x120c22, transparent: true, opacity: .62 }), .25, .02, .35, -Math.PI / 2, 0, 0, [1.1, .7, 1]).castShadow = false; return { g }; },
  flower() { const g = g0(); M(g, tube(.42, .3, .5, 16), 0xb9603a, 0, .25, 0); M(g, tube(.04, .05, 1.2, 8), 0x3f8f5a, 0, 1, 0); for (const s of [-1, 1]) M(g, ball(.2, 10), 0x57a86a, s * .22, .85, 0, 0, 0, s * .7, [1.3, .5, .3]); for (let i = 0; i < 8; i++) { const a = i * .785; M(g, ball(.24, 12), i % 2 ? 0xf28fae : 0xf7b0c4, Math.sin(a) * .36, 1.75 + Math.cos(a) * .36, .02, 0, 0, -a, [.7, 1, .35]); } M(g, ball(.2, 14), C.gold, 0, 1.75, .08, 0, 0, 0, [1, 1, .6]); return { g }; },
  car() { return motor(false); },
  /** A car whose driver sleeps beside it. */
  sleeper() { return motor(true); },
  train() {
    const g = g0(), wheels: THREE.Group[] = [], wheel = (x: number, r: number): void => { for (const z of [-.5, .5]) wheels.push(joint(g, x, r, z, o => { M(o, tube(r, r, .1, 18), C.verm, 0, 0, 0, Math.PI / 2); M(o, box(r * 1.7, .07, .12), C.gold, 0, 0, 0); M(o, box(.07, r * 1.7, .12), C.gold, 0, 0, 0); })); };
    M(g, box(2.5, .2, 1), C.dark, 2.1, .5, 0); M(g, tube(.46, .46, 1.5, 20), 0x1f7a52, 2.5, 1.05, 0, 0, 0, Math.PI / 2); M(g, tube(.4, .4, .08, 20), C.gold, 3.27, 1.05, 0, 0, 0, Math.PI / 2); M(g, tube(.22, .13, .6, 14), C.ink, 2.95, 1.75, 0); M(g, ball(.17, 12), C.gold, 2.35, 1.54, 0); M(g, ball(.13, 12), WARM, 3.3, 1.45, 0);
    M(g, box(.95, 1.5, 1.05), 0x1f7a52, 1.35, 1.3, 0); M(g, box(1.15, .1, 1.25), C.verm, 1.35, 2.08, 0); for (const z of [-.54, .54]) M(g, box(.5, .5, .03), WARM, 1.35, 1.6, z); M(g, cone(.4, .5, 4), C.verm, 3.45, .4, 0, 0, 0, -Math.PI / 2); wheel(1.4, .36); wheel(2.2, .36); wheel(2.95, .28);
    for (const [k, c] of [[-.5, 0xd8342b], [-2.65, 0x2f6fa8]]) { M(g, box(1.95, 1.2, 1.05), c, k, 1.15, 0); M(g, box(2.1, .12, 1.2), C.cream, k, 1.8, 0); M(g, box(1.95, .12, 1.08), C.gold, k, .84, 0); for (const z of [-.54, .54]) for (const x of [-.6, 0, .6]) M(g, box(.42, .46, .03), WARM, k + x, 1.36, z); wheel(k - .6, .26); wheel(k + .6, .26); }
    const smoke = [0, 1, 2, 3].map(() => { const s = live(M(g, ball(.24, 10), mat(0xe8e4f0, { glow: .25 }))); s.castShadow = false; return s; });
    return { g, draw: (t, on) => { wheels.forEach(w => { w.rotation.z = on ? -t * 6 : 0; }); smoke.forEach((s, i) => { const k = (t * .8 + i / 4) % 1; s.visible = on; s.position.set(2.95 - k * 1.9, 2.1 + k * .9, 0); s.scale.setScalar(.4 + k * 1.1); }); } };
  },
  plane() {
    const g = g0(); M(g, pill(.42, 1.7), 0xf0f4ff, 0, 1.05, 0, Math.PI / 2); M(g, box(3.7, .09, .75), 0x4fb0e0, 0, 1.12, .25); M(g, box(1.5, .07, .4), 0x4fb0e0, 0, 1.2, -1.15); M(g, box(.08, .75, .5), C.verm, 0, 1.6, -1.15); M(g, ball(.3, 16), mat(0x9fe8ff, { glow: .4 }), 0, 1.42, .45, 0, 0, 0, [.8, .8, 1.2]); M(g, box(.86, .1, 2), C.verm, 0, .98, 0, 0, 0, 0, [1, .5, 1]);
    for (const s of [-1, 1]) { M(g, tube(.04, .04, .5, 6), STEEL, s * .5, .68, .5); M(g, tube(.2, .2, .12, 14), C.ink, s * .5, .3, .5, 0, 0, Math.PI / 2); M(g, ball(.06, 8), mat(s > 0 ? 0x35d0a0 : 0xff5a34, { glow: 1 }), s * 1.85, 1.14, .25); } M(g, tube(.12, .12, .08, 10), C.ink, 0, .12, -1.1, 0, 0, Math.PI / 2); M(g, tube(.03, .03, .6, 6), STEEL, 0, .5, -1.1);
    const prop = joint(g, 0, 1.05, 1.34, o => { M(o, cone(.14, .24, 12), C.gold, 0, 0, .08, Math.PI / 2); for (const s of [-1, 1]) M(o, box(.72, .13, .04), C.ink, s * .4, 0, 0, s * .4); });
    return { g, draw: (t, on) => { prop.rotation.z = on ? t * 24 : .5; } };
  },
  mobile() {
    const g = g0(); M(g, tube(.5, .6, .3, 18), C.stone, 0, .15, 0); M(g, box(1.02, 1.95, .16), C.ink, 0, 1.3, 0, -.06); const face = joint(g, 0, 1.3, .1, o => { M(o, box(.9, 1.7, .01), mat(0x5fb8e8, { glow: .55 }), 0, 0, 0); for (let i = 0; i < 9; i++) M(o, box(.2, .2, .02), mat([0xf2b32c, 0x35d0a0, 0xf28fae, 0xffffff, 0xff7a4a, 0x8a7af0][i % 6], { glow: .5 }), (i % 3 - 1) * .27, .5 - Math.floor(i / 3) * .3, .01); M(o, tube(.1, .1, .02, 16), 0xffffff, 0, -.62, .01, Math.PI / 2); }); face.rotation.x = -.06;
    return { g, draw: (t, on) => { face.scale.setScalar(on ? 1 + Math.max(0, Math.sin(t * 18)) * .03 : 1); } };
  },
  /** A machine that no hand could hold. */
  mill() {
    const g = g0(); M(g, box(2, 1.3, .9), 0x55607c, 0, .75, -.1); M(g, box(2.2, .16, 1.1), C.dark, 0, .08, -.1); M(g, tube(.16, .2, .9, 12), COPPER, .65, 1.8, -.2); M(g, box(.5, .3, .05), mat(0xffa94a, { glow: .6 }), -.65, 1.05, .37);
    const gears = [[-.3, .75, .42, 1], [.42, .95, .3, -1.4]].map(([x, y, r, w]) => ({ w, o: joint(g, x, y, .42, o => { M(o, tube(r, r, .12, 20), C.gold, 0, 0, 0, Math.PI / 2); for (let i = 0; i < 8; i++) { const a = i * .785; M(o, box(.13, .14, .12), C.gold, Math.sin(a) * (r + .05), Math.cos(a) * (r + .05), 0, 0, 0, -a); } M(o, tube(r * .35, r * .35, .14, 12), C.dark, 0, 0, 0, Math.PI / 2); }) }));
    return { g, draw: (t, on) => { for (const { o, w } of gears) o.rotation.z = on ? t * 1.6 * w : 0; } };
  },
  /** Two door leaves in a frame: they swing open. */
  gate() {
    const g = g0(); for (const s of [-1, 1]) M(g, box(.24, 2.7, .3), C.verm, s * 1.5, 1.35, 0); M(g, box(3.5, .28, .4), C.verm, 0, 2.75, 0); M(g, roofGeo(1, 3.9, .5), 0x2b6f68, 0, 2.98, 0, 0, Math.PI / 2);
    const leaves = [-1, 1].map(s => ({ s, o: joint(g, s * 1.38, 0, 0, o => { M(o, box(1.34, 2.5, .1), C.wood, -s * .67, 1.3, 0); for (const y of [.6, 2]) M(o, box(1.34, .12, .13), C.dark, -s * .67, y, 0); M(o, ball(.08, 10), C.gold, -s * 1.2, 1.3, .1); }) })); let k = 0;
    return { g, draw: (_t, on) => { k += clamp(Number(on) - k, -.05, .025); for (const { s, o } of leaves) o.rotation.y = s * ease(k) * 1.75; } };
  },
  cannon() {
    const g = g0(); M(g, tube(.3, .4, 1.5, 18), 0x3a4058, 0, .95, .2, Math.PI / 2 - .3); M(g, ring(.31, .06, 20), C.gold, 0, 1.16, .92, -.3); M(g, ball(.38, 16), 0x3a4058, 0, .74, -.5); for (const s of [-1, 1]) { M(g, ring(.42, .07, 20), C.wood, s * .5, .46, 0, 0, Math.PI / 2); for (const a of [0, 1.05, 2.1]) M(g, box(.05, .8, .05), C.wood, s * .5, .46, 0, a); }
    const puff = [0, 1, 2, 3].map(() => { const s = live(M(g, ball(.3, 10), mat(0xffc070, { glow: .6 }))); s.castShadow = false; return s; }); return { g, draw: (t, on) => puff.forEach((s, i) => { const k = (t * .9 + i / 4) % 1; s.visible = on; s.position.set((i - 1.5) * .25 * k, 1.3 + k * .9, 1.1 + k * .9); s.scale.setScalar(.3 + k); }) };
  },
  book() {
    const g = g0(); M(g, tube(.1, .3, .9, 12), C.wood, 0, .45, 0); M(g, box(1.7, .08, 1), C.dark, 0, .98, .05, .45); const page = (s: number): void => { M(g, box(.95, .09, 1.15), C.verm, s * .48, 1.12, .05, .45, 0, s * .1); M(g, box(.88, .12, 1.05), C.cream, s * .46, 1.18, .05, .45, 0, s * .1); for (let i = 0; i < 5; i++) M(g, box(.6, .02, .05), C.ink, s * .46, 1.41 - i * .075, -.19 + i * .155, .45, 0, s * .1); }; page(-1); page(1);
    const leaf = joint(g, 0, 1.2, .05, o => M(o, box(.84, .015, 1), 0xffffff, .42, 0, 0)); return { g, draw: (t, on) => { const k = on ? ease((t * .5) % 1.3) : 0; leaf.rotation.set(.45, 0, k * 2.95 + .1, 'XYZ'); } };
  },
  noodles() { const g = g0(); table(g, 1.4, .9, .75); M(g, tube(.44, .25, .36, 20), 0x3f7fc0, 0, .98, 0); M(g, tube(.4, .4, .03, 20), 0xffe2a0, 0, 1.15, 0); for (const x of [-.15, .1]) M(g, ball(.1, 10), x > 0 ? 0x57a86a : 0xfff6e4, x, 1.19, .08, 0, 0, 0, [1, .5, 1]); for (const s of [-1, 1]) M(g, tube(.02, .02, 1, 6), C.wood, .3 + s * .05, 1.4, -.05, .3, 0, -.55); const steam = [0, 1].map(() => { const s = live(M(g, ball(.13, 8), mat(0xffffff, { glow: .4 }))); s.castShadow = false; return s; }); return { g, draw: t => steam.forEach((s, i) => { const k = (t * .5 + i / 2) % 1; s.position.set(-.1 + i * .2, 1.3 + k * .7, 0); s.scale.setScalar(.4 + k * .7); }) }; },
  cloth1: () => covered(0x5a4a8a), cloth2: () => covered(0x4a5a8a), cloth3: () => covered(0x6a4a7a), cloth4: () => covered(0x4a4a7a),
};
/** An open car: whoever drives can be seen. */
function motor(asleep: boolean): Made {
  const g = g0(), red = asleep ? 0x4f8fb8 : 0xe0483a; M(g, box(1.35, .42, 2.6), red, 0, .55, 0); M(g, box(1.22, .3, .95), red, 0, .87, .78); M(g, box(1.22, .34, .5), red, 0, .9, -1.03); M(g, box(1.2, .5, .05), mat(0x9fe8ff, { glow: .3 }), 0, 1.2, .3, -.3); M(g, box(1.42, .12, .16), STEEL, 0, .42, 1.34); M(g, box(1.42, .12, .16), STEEL, 0, .42, -1.34); M(g, box(1.1, .16, .7), C.cream, 0, .74, -.4); M(g, box(1.1, .5, .14), C.cream, 0, 1, -.74); M(g, ring(.2, .035, 16), C.ink, 0, 1.12, .12, -.6);
  for (const s of [-1, 1]) M(g, ball(.15, 12), WARM, s * .42, .84, 1.27);
  const wheels = [-1, 1].flatMap(s => [-.82, .82].map(z => joint(g, s * .68, .34, z, o => { M(o, tube(.34, .34, .2, 20), C.ink, 0, 0, 0, 0, 0, Math.PI / 2); M(o, tube(.16, .16, .22, 14), C.cream, 0, 0, 0, 0, 0, Math.PI / 2); M(o, box(.23, .3, .06), C.gold, 0, 0, 0); })));
  return { g, draw: (t, on) => { wheels.forEach(w => { w.rotation.x = on ? t * 8 : 0; }); } };
}
/** Something under a cloth: nobody sees what. */
function covered(col: number): Made {
  const g = g0(); M(g, geo('drape', () => { const q = new THREE.CylinderGeometry(.62, 1.02, 1.75, 40, 8, false), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getX(i), p.getZ(i)), k = 1 + Math.sin(a * 9) * .07 * (.9 - y); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } q.computeVertexNormals(); return q; }), col, 0, .88, 0); M(g, ball(.62, 20), col, 0, 1.74, 0, 0, 0, 0, [1, .35, 1]);
  const aura = live(M(g, ring(1.12, .05, 36), GLOW, 0, .08, 0, Math.PI / 2)); aura.castShadow = false; return { g, draw: (t, on) => { aura.visible = on; aura.scale.setScalar(1 + Math.sin(t * 6) * .05); g.children[0].rotation.y = on ? Math.sin(t * 22) * .012 : 0; } };
}
const made = new Map<Thing, Made>();
function model(k: Thing): Made { let m = made.get(k); if (!m) { m = MADE[k](); pack(m.g); m.g.visible = false; world.add(m.g); made.set(k, m); } return m; }

/** A house of the street: its front is open when the shutter is up. */
function house(name: House): { g: THREE.Group; draw: (open: number, sign: boolean, t: number) => void } {
  const g = live(g0()), w = name === '电影院' ? 4.7 : 3.9, [wall, roof, shut] = ({ 饭店: [0xe6b27a, 0xb03a3a, 0x7a4a2a], 电影院: [0x8a6ac0, 0x3a2f7a, 0x4a3a7a], 书店: [0x7fb8a8, 0x2b6f68, 0x3f5f5a] } as Record<House, number[]>)[name], h = 3.1;
  M(g, box(w, h, .16), wall, 0, h / 2, -1.3); for (const s of [-1, 1]) { M(g, box(.16, h, 2.6), wall, s * w / 2, h / 2, 0); M(g, tube(.12, .12, h, 10), C.verm, s * w / 2, h / 2, 1.35); } M(g, box(w + .3, .2, 3), C.stone, 0, .02, .1); M(g, roofGeo(3.7, w + .8, 1.15), roof, 0, h + .05, 0, 0, Math.PI / 2); M(g, box(w - .1, .06, 2.5), WARM, 0, h - .08, 0).castShadow = false;
  M(g, box(w * .82, 1.16, .14), C.dark, 0, h + .46, 1.72); M(g, box(w * .82 + .16, .1, .22), C.gold, 0, h + 1.08, 1.72); M(g, box(w * .82 + .16, .1, .22), C.gold, 0, h - .16, 1.72);
  let show: ((t: number, on: boolean) => void) | null = null;
  if (name === '饭店') { M(g, box(2.7, .85, .6), C.wood, 0, .5, .55); M(g, box(2.8, .08, .75), C.cream, 0, .95, .55); for (const x of [-.95, 0, .95]) { M(g, tube(.26, .15, .22, 16), 0x3f7fc0, x, 1.1, .55); M(g, tube(.23, .23, .02, 16), 0xffe2a0, x, 1.2, .55); } M(g, box(1.1, 1, .6), 0x9a4a3a, -1.1, .5, -.8); M(g, tube(.42, .3, .3, 18), C.ink, -1.1, 1.15, -.8); for (let i = 0; i < 4; i++) M(g, ball(.16, 12), 0xfff4e2, .5 + i * .33, 1.75, -1.05, 0, 0, 0, [1, .8, 1]); M(g, box(1.6, .08, .4), C.dark, 1, 1.6, -1.05); }
  if (name === '书店') { const rnd = makeRng(11); for (const y of [.55, 1.25, 1.95]) { M(g, box(w - .4, .08, .5), C.wood, 0, y - .28, -.95); for (let i = 0, x = -w / 2 + .38; x < w / 2 - .35; i++) { const b = .09 + rnd() * .08, t = .38 + rnd() * .2; M(g, box(b, t, .34), [0xd8342b, 0xf2b32c, 0x2f8f9a, 0xf28fae, 0x5a4ab0, 0xfff1cf][Math.floor(rnd() * 6)], x + b / 2, y - .24 + t / 2, -.92); x += b + .012; } } M(g, box(1.7, .7, .7), C.wood, 0, .42, .55); for (const [x, c] of [[-.5, 0xd8342b], [0, 0x2f8f9a], [.5, 0xf2b32c]]) { M(g, box(.4, .1, .5), c, x, .83, .55); M(g, box(.36, .1, .46), C.cream, x, .91, .55); M(g, box(.4, .04, .5), c, x, .98, .55); } }
  if (name === '电影院') { show = cloth(g, 3.4, 1.75, 1.75, -1.1); for (const z of [.2, .85]) for (let i = 0; i < 5; i++) M(g, box(.5, .5, .14), 0xd8342b, (i - 2) * .68, .38, z); for (let i = 0; i < 12; i++) M(g, ball(.07, 8), WARM, -w * .41 + i * w * .82 / 11, h + 1.18, 1.76); }
  const shutter = joint(g, 0, h, 1.38, o => { M(o, box(w - .2, h - .05, .08), shut, 0, -h / 2, 0); for (let i = 0; i < 9; i++) M(o, box(w - .2, .05, .12), C.ink, 0, -.2 - i * .33, 0); });
  const letters = [...name].map((ch, i, l) => { const o = live(M(g, hanziGeo(ch), mat(0xffd45a, { glow: .75 }), (i - (l.length - 1) / 2) * .92, h + .45, 1.86, 0, 0, 0, .84)); o.castShadow = false; return o; });
  pack(g); g.visible = false;
  return { g, draw: (open, sign, t) => { const k = clamp(open, 0, 1); shutter.scale.y = 1.02 - k * .96; for (const o of letters) o.visible = sign && k > .5; show?.(t, k > .5); } };
}

/** The thunder spirit on its cloud: blue, winged, with a beak, a hammer and a ring of drums. */
function thunder(): { g: THREE.Group; draw: (t: number) => void } {
  const g = live(g0()), BLUE = 0x4a78c8; for (const [x, y, z, s] of [[0, 0, 0, 1.1], [-1.1, -.1, .1, .8], [1.1, -.1, .1, .8], [-.5, .1, .5, .8], [.6, 0, .5, .8]]) M(g, ball(1, 14), 0x9a94c0, x, y, z, 0, 0, 0, [s, s * .55, s * .8]);
  M(g, ball(.55, 20), BLUE, 0, 1.05, 0, 0, 0, 0, [1, 1.1, .85]); M(g, ring(.5, .07, 22), C.gold, 0, .82, 0, Math.PI / 2); M(g, ball(.4, 16), 0xb8cdf0, 0, 1.1, .2, 0, 0, 0, [1, 1.1, .8]);
  const head = joint(g, 0, 1.85, .05, o => { M(o, ball(.42, 22), BLUE, 0, .1, 0); M(o, cone(.17, .42, 10), C.gold, 0, .02, .5, Math.PI / 2 + .25); for (const s of [-1, 1]) { M(o, ball(.11, 12), 0xffffff, s * .17, .2, .34); M(o, ball(.055, 10), C.ink, s * .16, .2, .44); M(o, box(.2, .05, .06), C.ink, s * .18, .36, .38, 0, 0, s * -.25); } for (const [x, a] of [[-.2, .4], [0, 0], [.2, -.4]]) M(o, cone(.12, .45, 6), mat(0xff8a2a, { glow: .5 }), x, .55, -.05, 0, 0, a); });
  const wings = [-1, 1].map(s => ({ s, o: joint(g, s * .4, 1.3, -.3, o => { for (let i = 0; i < 4; i++) M(o, ball(.5, 12), i % 2 ? 0x2f5aa8 : 0x3a68b8, s * (.45 + i * .16), .3 - i * .22, -.05, 0, 0, s * (.7 - i * .3), [1.1, .3, .15]); }) }));
  const arms = [-1, 1].map(s => ({ s, o: joint(g, s * .5, 1.35, .1, o => { M(o, pill(.11, .4), BLUE, 0, -.28, 0); M(o, ball(.13, 12), 0xb8cdf0, 0, -.58, 0); M(o, tube(.04, .04, .5, 8), C.wood, 0, -.62, .18, Math.PI / 2); M(o, ball(.15, 12), C.verm, 0, -.62, .48); }) }));
  for (let i = 0; i < 7; i++) { const a = (i - 3) * .52, x = Math.sin(a) * 1.45, y = 1.25 + Math.cos(a) * 1.35; M(g, tube(.27, .27, .24, 18), C.verm, x, y, -.4, Math.PI / 2); M(g, tube(.22, .22, .26, 18), C.cream, x, y, -.4, Math.PI / 2); } M(g, geo('drumring', () => new THREE.TorusGeometry(1.4, .04, 6, 30, 3.4)), C.gold, 0, 1.25, -.44, 0, 0, -.13);
  pack(g);
  return { g, draw: t => { const { mood } = spirit, hit = mood === 'drum' ? Math.sin(t * 5) : 0; head.rotation.set(mood === 'sad' ? .4 : 0, Math.sin(t * .9) * .15, 0); for (const { s, o } of wings) o.rotation.z = s * Math.sin(t * (mood === 'cheer' ? 9 : 2.4)) * .22; for (const { s, o } of arms) o.rotation.set(mood === 'cheer' ? -2.7 + Math.sin(t * 10) * .2 : mood === 'sad' ? -.2 : -1.1 - Math.max(0, hit * s) * .9, 0, s * .3); } };
}

function build(): WorkshopPlace {
  const root = new THREE.Group(), rnd = makeRng(91);
  const map = canvasTex(1024, 1024, c => {
    c.fillStyle = '#59607e'; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 420; i++) { c.fillStyle = ['rgba(120,130,170,.2)', 'rgba(40,40,75,.22)'][i % 2]; c.beginPath(); c.ellipse(rnd() * 1024, rnd() * 1024, 10 + rnd() * 34, 8 + rnd() * 20, rnd() * 3, 0, 7); c.fill(); }
    c.fillStyle = '#8f8aa6'; c.beginPath(); c.ellipse(512, 470, 330, 300, 0, 0, 7); c.fill(); c.fillRect(438, 700, 148, 324); c.save(); c.beginPath(); c.ellipse(512, 470, 318, 288, 0, 0, 7); c.rect(448, 700, 128, 324); c.clip();
    for (let y = 0; y < 34; y++) for (let x = 0; x < 26; x++) { c.fillStyle = ['#b3adc4', '#a7a1ba', '#bdb7cc', '#9d97b2'][Math.floor(rnd() * 4)]; c.fillRect(x * 42 + (y % 2) * 21 - 20, y * 32, 39, 29); } c.restore();
    c.strokeStyle = '#d99a5a'; c.lineWidth = 7; for (const r of [120, 205]) { c.beginPath(); c.arc(512, 470, r, 0, 7); c.stroke(); } c.lineWidth = 4; for (let i = 0; i < 12; i++) { const a = i * .5236; c.beginPath(); c.moveTo(512 + Math.cos(a) * 120, 470 + Math.sin(a) * 120); c.lineTo(512 + Math.cos(a + .1) * 165, 470 + Math.sin(a + .1) * 165); c.lineTo(512 + Math.cos(a - .05) * 165, 470 + Math.sin(a - .05) * 165); c.lineTo(512 + Math.cos(a + .05) * 205, 470 + Math.sin(a + .05) * 205); c.stroke(); }
  });
  M(root, geo('wsground', () => new THREE.PlaneGeometry(40, 32)), mat(0xffffff, { k: 'workshop', map }), 0, 0, 1.4, -Math.PI / 2).castShadow = false; M(root, geo('mplain', () => new THREE.CircleGeometry(95, 40)), 0x3a4262, 0, -.06, 0, -Math.PI / 2).castShadow = false;
  // The viaduct behind the yard, hills, and clouds of the storm.
  M(root, box(70, .4, 2.2), C.stone, 0, 3.4, -14.2); M(root, box(70, .3, .12), 0x8f89a6, 0, 3.72, -13.15); many(root, box(.8, 3.4, 1.7), 0x8f89a6, Array.from({ length: 17 }, (_, i) => [(i - 8) * 4, 1.7, -14.2]), 1); for (const z of [-14.6, -13.8]) M(root, box(70, .08, .08), STEEL, 0, 3.64, z);
  many(root, ball(1, 14), 0x4a5680, Array.from({ length: 15 }, (_, i) => { const a = i / 15 * 6.283 + rnd() * .3; return [Math.sin(a) * (48 + rnd() * 8), -3, Math.cos(a) * (48 + rnd() * 8), 11 + rnd() * 5, 0, 8 + rnd() * 8]; }));
  const puff: number[][] = []; for (let i = 0; i < 15; i++) { const a = i * .42 - 3, r = 42 + (i % 3) * 7, y = 15 + (i % 4) * 3; for (const [x, k] of [[-3.4, .8], [0, 1.2], [3.4, .9]]) puff.push([Math.sin(a) * r + Math.cos(a) * x, y, -Math.abs(Math.cos(a) * r) - Math.sin(a) * x, 3.4 * k, 0, 1.5 * k]); } many(root, ball(1, 12), mat(0x5a527e, { glow: .25 }), puff);
  // Lightning masts around the yard, with copper balls and wires.
  const masts = [[-9.6, 2.6], [9.6, 2.6], [-10, -3.6], [10, -3.6]]; for (const [x, z] of masts) { M(root, tube(.12, .2, 4.4, 10), C.dark, x, 2.2, z); for (const y of [2.6, 3, 3.4, 3.8]) M(root, ring(.26, .06, 18), COPPER, x, y, z, Math.PI / 2); M(root, ball(.32, 16), COPPER, x, 4.6, z); lanternOn(root, x * .955, 2.1, z + .25); }
  for (const s of [-1, 1]) { const k = 9, pts = Array.from({ length: k }, (_, i) => new THREE.Vector3(s * (9.6 + .4 * i / (k - 1)), 4.6 - Math.sin(i / (k - 1) * Math.PI) * .8, 2.6 - 6.2 * i / (k - 1))); M(root, geo('wire5' + s, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, .03, 6)), C.ink, 0, 0, 0); }
  bake(root);

  const pool = <T extends THREE.Object3D>(n: number, f: () => T): T[] => Array.from({ length: n }, () => { const o = live(f()); root.add(o); return o; });
  const coils = pool(5, () => { const g = g0(); M(g, tube(.44, .56, .18, 18), C.dark, 0, .09, 0); M(g, tube(.14, .18, .8, 12), 0x55607c, 0, .5, 0); for (let i = 0; i < 5; i++) M(g, ring(.24, .055, 18), COPPER, 0, .28 + i * .13, 0, Math.PI / 2); M(g, tube(.42, .3, .1, 18), C.gold, 0, .96, 0); M(g, tube(.34, .34, .03, 18), GLOW, 0, 1.02, 0).castShadow = false; return pack(g); });
  const plate = pool(1, () => { const g = g0(); M(g, tube(1.55, 1.75, .14, 32), C.dark, 0, .07, 0); M(g, ring(1.5, .07, 36), COPPER, 0, .15, 0, Math.PI / 2); M(g, ring(1.1, .04, 36), GLOW, 0, .15, 0, Math.PI / 2).castShadow = false; return pack(g); })[0];
  const street = Object.fromEntries((Object.keys(houses) as House[]).map(k => { const s = house(k); s.g.position.set(HOUSE_X[k], 0, HOUSE_Z); root.add(s.g); return [k, s]; })) as Record<House, ReturnType<typeof house>>;
  const god = thunder(); root.add(god.g);
  const zig = pool(3, () => { const m = M(new THREE.Group(), geo('zig', () => { const s = new THREE.Shape(); [[-.05, 1], [.2, 1], [.06, .62], [.24, .62], [-.02, .28], [.12, .28], [-.08, 0], [-.05, .22], [-.2, .22], [.0, .54], [-.17, .54]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return new THREE.ShapeGeometry(s); }), new THREE.MeshBasicMaterial({ color: 0xe8fbff, side: THREE.DoubleSide, fog: false, transparent: true })); m.castShadow = m.receiveShadow = false; return m; });
  const folk = Object.fromEntries(KINS.map(k => { const f = live(kin(k)); root.add(f); return [k, f]; })) as Record<Kin, THREE.Group>;
  const hand = {
    bun: pool(2, () => { const g = g0(); M(g, ball(.23, 14), 0xfff4e2, 0, 0, 0, 0, 0, 0, [1, .8, 1]); return pack(g); }), receiver: pool(3, () => { const g = g0(); M(g, pill(.07, .42), C.verm, 0, 0, 0); for (const s of [-1, 1]) M(g, tube(.13, .1, .14, 12), C.verm, 0, s * .25, .06, Math.PI / 2); return pack(g); }),
    book: pool(4, () => { const g = g0(); for (const s of [-1, 1]) { M(g, box(.3, .03, .4), C.verm, s * .15, 0, 0, 0, 0, s * .2); M(g, box(.27, .05, .36), C.cream, s * .15, .03, 0, 0, 0, s * .2); } return pack(g); }), slab: pool(4, () => { const g = g0(); M(g, box(.3, .54, .06), C.ink, 0, 0, 0); M(g, box(.25, .45, .02), GLOW, 0, 0, .035); return pack(g); }),
    talk: pool(3, () => { const g = g0(); M(g, ball(.34, 14), 0xffffff, 0, 0, 0, 0, 0, 0, [1.35, .85, .3]); M(g, cone(.12, .3, 8), 0xffffff, -.24, -.28, 0, 0, 0, Math.PI - .5, [1, 1, .4]); for (const x of [-.2, 0, .2]) M(g, ball(.065, 8), C.ink, x, 0, .1); return pack(g); }), note: pool(2, () => { const g = g0(); NOTE(g); return pack(g); }),
  };
  addPlace(root);
  const reset = (): void => { for (const l of Object.values(hand)) for (const o of l) o.visible = false; };
  const riding = new THREE.Vector3();
  return {
    root, bounds: { x: 0, z: 0, r: 9 }, solids: [...masts.map(([x, z]) => [x, z, .4]), ...[-5.9, -4, -1.2, 1.2, 4, 5.9].map(x => [x, -8.4, 1.5])],
    draw: (s, t) => {
      coils.forEach((c, i) => { const at = forgeAt.coils[i]; c.visible = !!at; if (at) c.position.set(at.x, 0, at.z); });
      plate.visible = !!forgeAt.plate; if (forgeAt.plate) plate.position.set(forgeAt.plate.x, 0, forgeAt.plate.z);
      for (const k of Object.keys(street) as House[]) { const at = houses[k].at; street[k].g.visible = houses[k].there; street[k].g.position.set(at?.x ?? HOUSE_X[k], 0, at?.z ?? HOUSE_Z); street[k].draw(houses[k].open * s.power, houses[k].sign, t); }
      god.g.visible = spirit.there; const low = spirit.near; god.g.position.set(low ? 3.1 : spirit.side ? 9.6 : 5, (low ? 1.5 : 3.7) + Math.sin(t * .8) * .18, low ? -3.2 : -12); god.g.rotation.y = low ? -.3 : -.28; god.g.scale.setScalar(low ? 1.15 : 1); god.draw(t);
      zig.forEach((z, i) => { z.visible = bolt.t > .02 && (i === 0 || Math.sin(t * 60 + i * 2) > 0); if (!z.visible) return; const top = god.g.position, dx = top.x - bolt.x, dy = top.y - bolt.y, dz = top.z - bolt.z; z.position.set(bolt.x, bolt.y, bolt.z); z.scale.set((i ? 1.6 : 2.6) * (i === 1 ? -1 : 1), Math.hypot(dx, dy, dz), 1); z.rotation.set(Math.atan2(dz, dy), 0, -Math.atan2(dx, Math.hypot(dy, dz)) + (i ? (i === 1 ? .07 : -.07) : 0)); (z.material as THREE.MeshBasicMaterial).opacity = Math.min(1, bolt.t * 1.6); });
      for (const m of made.values()) m.g.visible = false;
      for (const [k, at] of things) { const m = model(k), size = at.size ?? 1; m.g.visible = true; m.g.position.set(at.x, at.y ?? 0, at.z); m.g.rotation.y = at.r ?? 0; m.g.scale.setScalar(size); m.draw?.(t, !!at.on && (s.power > .5 || !!at.own)); }
      reset(); const used = { bun: 0, receiver: 0, book: 0, slab: 0, talk: 0, note: 0 };
      /** Something held in front of someone, out metres ahead and side metres to the right. */
      const give = (what: keyof typeof hand, f: THREE.Object3D, out: number, side: number, y: number, r = 0): THREE.Object3D | null => { const o = hand[what][used[what]++]; if (!o) return null; const a = f.rotation.y, n = f.scale.x; o.visible = true; o.position.set(f.position.x + (Math.sin(a) * out - Math.cos(a) * side) * n, f.position.y + y * n, f.position.z + (Math.cos(a) * out + Math.sin(a) * side) * n); o.rotation.set(0, a + r, 0); o.scale.setScalar(n); return o; };
      for (const k of [...KINS, 'pigsy'] as const) {
        const a = people[k], pig = k === 'pigsy', f = pig ? cast.pigsy : folk[k]; if (!pig) f.visible = !!a; if (!a) { if (pig) f.scale.setScalar(1); continue; }
        const mood = a.mood ?? '', j: Loose = f.userData.j, car = a.on ? things.get(a.on) : undefined, plain = ['', 'cheer', 'nap', 'sad', 'angry', 'wave'].includes(mood);
        if (car) { const n = car.size ?? 1; (a.on === 'car' ? riding.set(0, .34, -.36) : riding.set(1.35, 2.1, 0)).multiplyScalar(n).applyAxisAngle(THREE.Object3D.DEFAULT_UP, car.r ?? 0); f.position.set(car.x + riding.x, (car.y ?? 0) + riding.y + Math.sin(t * 16) * .012, car.z + riding.z); f.rotation.y = (car.r ?? 0) + (a.on === 'train' ? Math.PI / 2 : 0); }
        else { f.position.set(a.x, 0, a.z); f.rotation.y = a.r ?? 0; }
        if (pig) f.scale.setScalar(car ? (a.on === 'car' ? .72 : 1.05) * (car.size ?? 1) : 1);
        if (plain) feel(f, mood as Feeling, t); else animate(f, t, 0, { talk: mood === 'talk' });
        if (j.staff) j.staff.visible = plain && !car; const wide = pig ? .5 : .3, out = pig ? .36 : .22;
        if (mood === 'look') { j.armL.rotation.set(-2.55, 0, .5); j.head.rotation.x = -.05; j.head.rotation.z = Math.sin(t * 2) * .06; }
        if (mood === 'lean') { j.armL.rotation.set(-2.3, 0, -.2); j.head.rotation.set(0, 0, -.45); j.body.rotation.set(.22, 0, -.12); }
        if (mood === 'call' || mood === 'hear') { j.armL.rotation.set(-2.35, 0, -.35); j.head.rotation.z = mood === 'hear' ? -.16 : Math.sin(t * 5) * .07; const o = give('receiver', f, out - .05, wide - .04, 1.55); if (o) o.rotation.z = .12; }
        if (mood === 'call' || mood === 'talk') { const o = give('talk', f, .5, -.75, 2.2); if (o) { o.scale.multiplyScalar(1 + Math.sin(t * 8) * .06); o.rotation.y = 0; } j.head.rotation.x = Math.sin(t * 13) * .1; }
        if (mood === 'sing') { j.armL.rotation.set(-2.2, 0, -.9); j.armR.rotation.set(-2.2, 0, .9); j.head.rotation.x = -.4 + Math.sin(t * 11) * .12; }
        if (mood === 'cover') { j.armL.rotation.set(-2.7, 0, .75); j.armR.rotation.set(-2.7, 0, -.75); j.head.rotation.set(.25, Math.sin(t * 20) * .08, 0); }
        if (mood === 'hit') { j.armR.rotation.set(-1.6 - Math.sin(t * 13) * .9, 0, 0); j.body.rotation.x = .12; }
        if (mood === 'eat') { j.armL.rotation.set(-1.95, 0, .35); j.head.rotation.x = Math.sin(t * 8) * .07; give('bun', f, pig ? .74 : .5, 0, 1.42 + Math.sin(t * 6) * .04); }
        if (mood === 'read') { j.armL.rotation.set(-1.2, 0, .2); j.armR.rotation.set(-1.2, 0, -.2); j.head.rotation.x = .3; const o = give('book', f, pig ? .82 : .55, 0, 1.12); if (o) o.rotation.x = .75; }
        if (mood === 'mobile') { j.armL.rotation.set(-1.75, 0, .1); give('slab', f, pig ? .72 : .52, wide - .06, 1.36, .2); }
        if (mood === 'drive') { j.armL.rotation.set(-1.35, 0, .2); j.armR.rotation.set(-1.35, 0, -.2); j.head.rotation.y = Math.sin(t * 2) * .12; }
      }
    },
  };
}
let built: WorkshopPlace | null = null;
/** The workshop, built at the first call. */
export const workshop = (): WorkshopPlace => built ??= build();
let going = 5;
/** One step of whatever drives, flies or rolls. */
export function moveThings(dt: number): void {
  bolt.t = Math.max(0, bolt.t - dt * 1.7);
  going += dt; const train = things.get('train'), plane = things.get('plane');
  if (train?.roam) Object.assign(train, { x: (going * 5) % 64 - 32, y: 3.6, z: -14.2, r: 0, size: 1 });
  if (plane?.roam) { const a = going * .32; Object.assign(plane, { x: Math.sin(a) * 9, y: 8.4 + Math.sin(a * 2) * .5, z: -16 + Math.cos(a) * 4, r: a + Math.PI / 2, size: 1 }); }
  for (const p of things.values()) if (p.to) { const { x, z, y = p.y ?? 0, speed } = p.to, dx = x - p.x, dz = z - p.z, dy = y - (p.y ?? 0), d = Math.hypot(dx, dy, dz), m = Math.min(d, speed * dt); if (d < .02) { delete p.to; continue; } p.x += dx / d * m; p.z += dz / d * m; p.y = (p.y ?? 0) + dy / d * m; }
}
/** Takes away everything that does not belong to the place itself. */
export function packUp(): void { things.clear(); for (const m of made.values()) m.g.visible = false; for (const k of [...KINS, 'pigsy'] as const) delete people[k]; cast.pigsy.scale.setScalar(1); for (const h of Object.values(houses)) delete h.at; Object.assign(forgeAt, { coils: [], plate: null }); Object.assign(spirit, { there: true, mood: 'drum', near: false }); }
export type { Kin };
