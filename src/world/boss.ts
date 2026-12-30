// The belly of the Word-Eater (design/land-1-spec.md, Boss): a dark hall with ribs like the beams of a theatre, an ink pool with a
// broken bridge, and the big head behind it. How it all stands is set by the step, so any step can be shown at once.
import * as THREE from 'three';
import { reelBack, squash } from '../game/feel';
import { clamp, ease } from '../game/math';
import type { Loose } from '../game/types';
import { C, G, M, animate, bake, ball, board, box, cone, geo, hanziGeo, kin, lanternOn, many, mat, ramp, ring, tube, type BoardText } from './models';
import { addPlace, cast, things, world } from './scene';
import type { Who } from './models';

/** How the hall is now. dark: 1 when every light is out. lit: wall lamps burning, 0 to 3. planks: of the bridge, 0 to 3. open: how far the
 *  mouth stands open. out: how far the head has come, 0 to 1. fat: how full it is. */
export interface Hall { dark: number; lit: number; planks: number; open: number; out: number; fat: number }
export const REST: Hall = { dark: .12, lit: 3, planks: 3, open: .25, out: 0, fat: .3 };
/** What changes at once. */
export const scenery = { head: true, small: null as null | { x: number; z: number; r: number; mood: '' | 'sad' | 'half' | 'cheer' | 'talk'; y?: number }, gone: [] as Who[], /** A visitor who comes or goes, k of the way. */ guest: null as null | { come: boolean; k: number }, lamps: 0, most: 3, note: false, jolt: 0,
  /** The head thrown back by a won round, 0 to 1; 0 is at rest. */ reel: 0, /** The head going down to a cat's size, 0 to 1, then its landing up to 1.5. */ shrink: null as number | null,
  /** The lamp that has just gone out, k of the way. */ out: null as null | { i: number; k: number }, /** Less movement, as the player's device asks. */ gentle: false };

const live = <T extends THREE.Object3D>(o: T): T => { o.userData.live = true; return o; };
const pack = <T extends THREE.Object3D>(o: T): T => { o.userData.live = false; bake(o); return live(o); };
const HIDE = 0x7a52b0, DEEP = 0x4a3080, TONGUE = 0xc23a5a, EYE = mat(0xffcf3a, { glow: .85 });

/** The big head: an upper half that opens on a hinge, a lower jaw, teeth, a tongue and two lamps for eyes. */
function bigHead(): { root: THREE.Group; top: THREE.Group; jaw: THREE.Group; pupils: THREE.Object3D[] } {
  const root = live(new THREE.Group()), top = live(G(root, 0, 2.5, -1.6)) as THREE.Group, jaw = live(G(root, 0, 2.5, -1.6)) as THREE.Group, half = (a: number, b: number): THREE.BufferGeometry => new THREE.SphereGeometry(3, 34, 18, 0, Math.PI * 2, a, b), both = new THREE.MeshToonMaterial({ color: HIDE, gradientMap: ramp, side: THREE.DoubleSide });
  M(top, half(0, Math.PI / 2), both, 0, 0, 1.6, 0, 0, 0, [1.12, .95, 1]); M(jaw, half(Math.PI / 2, Math.PI / 2), both, 0, 0, 1.6, 0, 0, 0, [1.08, .72, .96]);
  const roof = new THREE.MeshBasicMaterial({ color: 0x12081c, side: THREE.DoubleSide }); M(top, geo('gulp3', () => new THREE.CircleGeometry(3, 34)), roof, 0, .03, 1.6, Math.PI / 2, 0, 0, [1.1, .98, 1]); M(jaw, geo('gulp3', () => new THREE.CircleGeometry(3, 34)), roof, 0, -.03, 1.6, -Math.PI / 2, 0, 0, [1.06, .94, 1]);
  for (let i = 0; i < 11; i++) { const a = (i - 5) * .27, x = Math.sin(a), z = Math.cos(a), big = i % 2 ? 1 : .72; M(top, cone(.24, .8, 7), C.cream, x * 3.1, -.3 * big, 1.6 + z * 2.75, Math.PI, 0, 0, big); M(jaw, cone(.22, .7, 7), C.cream, x * 2.95, .27 * big, 1.6 + z * 2.6, 0, 0, 0, big); }
  M(jaw, ball(1, 18), TONGUE, 0, .06, 2.7, 0, 0, 0, [1.25, .3, 1.7]);
  for (const s of [-1, 1]) for (const [x, y, z, r] of [[2.1, 1.3, .8, .28], [2.5, .7, 1.4, .2], [1.4, 2.1, .3, .22]]) M(top, ball(r, 10), 0x6a4a98, s * x, y, 1.4 + z);
  for (const s of [-1, 1]) M(top, cone(.4, 1.3, 8), DEEP, s * 1.5, 3, .7, -.3, 0, -s * .45);
  bake(top); bake(jaw);
  const pupils = [-1, 1].map(s => { const e = live(G(top, s * 1.05, 2.35, 3.35)); M(e, ball(.62, 20), EYE); const p = live(G(e, 0, 0, .5)); M(p, ball(.24, 12), C.ink, 0, 0, 0, 0, 0, 0, [.55, 1.5, .5]); const lid = M(e, ball(.68, 18), HIDE, 0, .42, -.05, -.25, 0, s * .28, [1.05, .55, 1]); lid.castShadow = false; return p; });
  return { root, top, jaw, pupils };
}
/** What is left of it when the words are out: as small as a cat, all mouth and eyes. */
export function little(): { root: THREE.Group; j: Loose } {
  const root = live(new THREE.Group()), b = live(G(root)); M(b, ball(.55, 22), HIDE, 0, .62, 0, 0, 0, 0, [1.1, 1, 1]); M(b, ball(.36, 16), 0x7a5aa8, 0, .5, .28, 0, 0, 0, [1.05, .8, .85]);
  for (const s of [-1, 1]) { M(b, cone(.13, .36, 7), DEEP, s * .32, 1.2, -.02, 0, 0, -s * .4); M(b, ball(.17, 14), EYE, s * .22, .88, .42); M(b, ball(.075, 10), C.ink, s * .21, .87, .56, 0, 0, 0, [.8, 1.3, .6]); M(b, ball(.14, 10), DEEP, s * .28, .1, .14, 0, 0, 0, [1, .7, 1.4]); M(b, ball(.07, 8), 0xf39ab4, s * .42, .68, .4, 0, 0, 0, [1, .6, .5]); }
  const mouth = live(G(b, 0, .62, .54)); M(mouth, ball(.13, 12), C.ink, 0, 0, 0, 0, 0, 0, [1.5, .7, .4]); for (const s of [-1, 1]) M(mouth, cone(.035, .09, 5), C.cream, s * .1, .03, .04, Math.PI); pack(mouth);
  const arms = [-1, 1].map(s => { const a = live(G(b, s * .52, .62, .1)); M(a, ball(.11, 10), HIDE, s * .06, -.14, .06, 0, 0, 0, [1, 1.7, 1]); return pack(a); }); pack(b);
  return { root, j: { b, mouth, arms } };
}

/** Moves the small one to its mood. */
export function feelLittle(j: Loose, mood: '' | 'sad' | 'half' | 'cheer' | 'talk', t: number): void {
  j.b.rotation.x = mood === 'sad' || mood === 'half' ? .16 : 0; j.b.scale.y = 1 + Math.sin(t * 2.6) * .02; j.mouth.scale.y = mood === 'talk' ? .8 + Math.abs(Math.sin(t * 11)) * 1.4 : mood === 'cheer' ? 1.6 : 1;
  j.arms.forEach((a: Loose, i: number) => { a.rotation.z = mood === 'cheer' ? (i ? 1 : -1) * 2.2 : mood === 'half' && i ? 1.35 : 0; });
}

export interface HallPlace { root: THREE.Group; solids: number[][]; bounds: { x: number; z: number; r: number }; draw: (h: Hall, t: number) => void }
function build(): HallPlace {
  const root = new THREE.Group();
  M(root, geo('bellyfloor', () => new THREE.CircleGeometry(34, 48)), 0x4a2f52, 0, 0, -4, -Math.PI / 2).castShadow = false;
  for (const [r, c] of [[6.6, 0x5a3a5e], [4.6, 0x67456a], [2.6, 0x5a3a5e]]) M(root, geo('bellyring' + r, () => new THREE.CircleGeometry(r, 44)), c, 0, .012 + (6.6 - r) * .003, 2.4, -Math.PI / 2).castShadow = false;
  M(root, geo('ink', () => new THREE.CircleGeometry(1, 44)), mat(0x161030, { glow: .25 }), 0, .03, -7, -Math.PI / 2, 0, 0, [12, 3.2, 1]).castShadow = false;
  const wall = M(root, geo('bellywall', () => new THREE.CylinderGeometry(26, 26, 26, 40, 1, true)), new THREE.MeshToonMaterial({ color: 0x4d2540, gradientMap: ramp, side: THREE.BackSide }), 0, 9, -4); wall.castShadow = false;
  M(root, geo('bellytop', () => new THREE.SphereGeometry(26, 32, 12, 0, 6.3, 0, 1.5)), new THREE.MeshToonMaterial({ color: 0x3a1c36, gradientMap: ramp, side: THREE.BackSide }), 0, 17, -4).castShadow = false;
  // Ribs: the beams of this theatre.
  for (let i = 0; i < 6; i++) M(root, geo('rib', () => new THREE.TorusGeometry(11.5, .55, 8, 34, Math.PI)), i % 2 ? 0xc9a890 : 0xb8937f, 0, -.4, 7 - i * 4.4, 0, 0, 0, [1, .92, 1]);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) M(root, ball(1, 14), 0x6a3a5a, s * (9.8 + (i % 2)), .2, 5 - i * 4.6, 0, 0, 0, [1.6, 1 + (i % 3) * .4, 1.8]);
  // Swallowed things, half sunk.
  M(root, box(1.6, 1.1, .12), C.wood, -8.1, .4, -4.8, .2, .5, .35); M(root, tube(.45, .45, .12, 18), C.verm, 8.3, .3, -4.4, .9, 0, .4); M(root, ball(.5, 14), C.jade, 7.6, .25, 5.6, 0, 0, 0, [1, .85, 1]); M(root, box(1.1, .8, .9), 0xb98a50, -8, .25, 4.4, .2, .7, .1);
  many(root, ball(.12, 8), mat(0x5a4a98, { glow: .5 }), Array.from({ length: 18 }, (_, i) => [Math.sin(i * 2.4) * (5 + i % 5), .05, -7 + Math.cos(i * 1.7) * 2.4, .6 + (i % 3) * .5]));
  bake(root);
  const planks = [-4.75, -6.6, -8.45].map((z, i) => { const p = live(G(root, 0, .18, z)); for (let k = 0; k < 4; k++) M(p, box(2.6, .14, .4), k % 2 ? 0xb9823f : 0xc99350, 0, 0, (k - 1.5) * .45, 0, (k % 2 ? .02 : -.02) * (i + 1), 0); for (const s of [-1, 1]) M(p, tube(.07, .07, 1, 8), C.verm, s * 1.25, .45, 0); return pack(p); });
  const stumps = live(G(root)); for (const z of [-3.75, -5.65, -7.55, -9.35]) for (const s of [-1, 1]) M(stumps, tube(.1, .13, .5, 8), C.dark, s * 1.2, .1, z); pack(stumps);
  const lamp = (x: number, y: number, z: number): THREE.Group => { const g = live(G(root, x, y, z)); lanternOn(g, 0, 0, 0); return pack(g); };
  const walls = [[-7.4, 4.4, -3.4], [0, 8.2, -5.4], [7.4, 4.4, -3.4]].map(([x, y, z]) => { const g = lamp(x, y, z); g.scale.setScalar(2.4); return g; }), dead = walls.map(w => { const d = live(G(root)); d.position.copy(w.position); M(d, ball(.2, 14), 0x4a2a3a, 0, 0, 0, 0, 0, 0, [2.4, 2.8, 2.4]); return pack(d); });
  const mine = Array.from({ length: 5 }, () => { const g = lamp(0, 2, 0); g.scale.setScalar(.6); return g; });
  const smoke = Array.from({ length: 5 }, (_, i) => { const p = M(root, ball(.16, 10), mat(i % 2 ? 0x9a86a8 : 0xc4b4cc, { glow: .25 }), 0, 0, 0); p.castShadow = false; p.visible = false; return live(p); });
  const guest = live(kin('jie')); root.add(guest);
  const head = bigHead(); root.add(head.root); const small = little(); root.add(small.root);
  // The voice it has bitten: a note in its teeth.
  const note = live(G(root)); M(note, ball(.34, 14), mat(0x35d0a0, { glow: .6 }), 0, 0, 0, 0, 0, .3, [1.3, .9, .5]); M(note, tube(.06, .06, 1.5, 8), mat(0x35d0a0, { glow: .6 }), .36, .72, 0); M(note, box(.55, .16, .1), mat(0x35d0a0, { glow: .6 }), .6, 1.35, 0, 0, 0, -.5); pack(note);
  addPlace(root);
  return {
    root, solids: [], bounds: { x: 0, z: 2.4, r: 6.3 },
    draw: (h, t) => {
      planks.forEach((p, i) => { const k = clamp(h.planks - i, 0, 1); p.visible = k > .02; p.position.y = .18 - (1 - ease(k)) * 1.2; p.rotation.z = (1 - k) * .5; });
      walls.forEach((w, i) => { const on = h.lit > i + .5; w.visible = on; dead[i].visible = !on; w.rotation.z = Math.sin(t * 1.2 + i) * .05; });
      const wuk = cast.wukong.position, n = scenery.lamps, full = Math.max(n, scenery.most);
      const gone = scenery.out;
      mine.forEach((g, i) => { const flare = gone?.i === i && gone.k < .3 && !scenery.gentle ? gone.k / .3 : null; g.visible = i < n || flare !== null; g.scale.setScalar(.6 + (flare === null ? 0 : Math.sin(flare * Math.PI * .75) * .8)); const a = (i - (full - 1) / 2) * .62; g.position.set(wuk.x + Math.sin(a * 1.5) * 1.05, .75 + Math.sin(t * 2 + i) * .05, wuk.z + .35 + Math.cos(a * 1.5) * .45); });
      smoke.forEach((p, i) => { const k = gone ? clamp((gone.k - .25 - i * .04) / .55, 0, 1) : 0; p.visible = k > 0 && k < 1; if (!p.visible) return; const at = mine[gone!.i].position; p.position.set(at.x + Math.sin(i * 2.5) * .42 * ease(k), at.y + .1 + k * (.7 + i * .12), at.z + .1 + Math.cos(i * 2.5) * .16); p.scale.setScalar(Math.sin(Math.sqrt(k) * Math.PI) * 1.9); });
      const s = 1 + h.fat * .28, lunge = h.out * h.out * (3 - 2 * h.out), shake = scenery.gentle ? 0 : scenery.jolt * Math.sin(t * 60) * .12, back = reelBack(scenery.reel) * (scenery.gentle ? .35 : 1);
      head.root.visible = scenery.head; head.root.position.set(shake, -.2 + Math.sin(t * 1.1) * .08 + lunge * .35, -12.2 + lunge * 6.2 - back * 4); head.root.rotation.x = -back * .5; head.root.scale.set(s, .92 + h.fat * .2 + Math.sin(t * 1.1) * .012, s);
      head.top.rotation.x = -h.open * .62; head.jaw.rotation.x = h.open * .34; head.root.rotation.y = Math.atan2(wuk.x, 18) + shake * .2;
      head.pupils.forEach(p => { p.position.x = clamp(wuk.x * .05, -.2, .2); p.position.y = -.12 + Math.sin(t * .7) * .05; });
      note.visible = scenery.note && scenery.head; if (note.visible) { note.position.set(1.1 + shake, 2.4 + Math.sin(t * 1.1) * .08, -8.35 + lunge * 6.2); note.rotation.z = -.35 + Math.sin(t * 5) * .1; }
      for (const s of speakers) if (s.visible) { s.userData.glow.emissiveIntensity = s.userData.on ? .85 + Math.sin(t * 7) * .12 : .35; s.userData.ball.rotation.z = s.userData.on ? Math.sin(t * 9) * .08 : 0; }
      const v = scenery.guest; guest.visible = !!v;
      if (v) { const e = v.come ? v.k : 1 - v.k, go = v.k < 1 ? 1 : 0; guest.position.set(e * 1.7, 0, -9.2 + e * 7.4); guest.rotation.y = v.come ? .2 : Math.PI + .2; animate(guest, t, go, {}); }
      const l = scenery.small; small.root.visible = !!l;
      const sh = scenery.shrink;
      if (l && sh !== null && sh < 1) { // the air goes out of it, and it tumbles down to where the small one stands
        const e = ease(sh), size = 1 - e * .84, wild = scenery.gentle ? 0 : Math.sin(sh * Math.PI);
        small.root.visible = false; head.root.visible = true; head.root.position.set(l.x * e + Math.sin(sh * 17) * 1.3 * wild, wild * 1.6, -12.2 + (l.z + 12.2) * e); head.root.scale.set(s * size * (1 + Math.sin(sh * 40) * .1 * wild), size * (1 - Math.sin(sh * 40) * .1 * wild), s * size); head.root.rotation.set(0, l.r * e, Math.sin(sh * 21) * .35 * wild);
      } else head.root.rotation.z = 0;
      const land = squash(sh === null || scenery.gentle ? 1 : (sh - 1) / .5); small.root.scale.set(land.wide, land.tall, land.wide);
      if (l) { const hop = l.mood === 'cheer' ? Math.abs(Math.sin(t * 6)) * .25 : 0; small.root.position.set(l.x, (l.y ?? 0) + hop, l.z); small.root.rotation.y = l.r; feelLittle(small.j, l.mood, t); }
      for (const w of ['pigsy', 'tripitaka', 'sandy'] as Who[]) cast[w].visible = !scenery.gone.includes(w);
    },
  };
}
let built: HallPlace | null = null;
/** The hall, built at the first call. */
export const hall = (): HallPlace => built ??= build();

// ---- Things only this fight puts out --------------------------------------------------------------------------------------
/** A sheet of paper with a light behind it, so its writing can be read in the dark. */
const paper = board({}); paper.visible = false; world.add(paper);
paper.traverse((o: Loose) => { if (o.material?.map) { o.material = new THREE.MeshBasicMaterial({ map: o.material.map }); o.material.color.set(0xfff2dc); } });
/** Puts the lit paper out, facing a point. */
export function putPaper(text: BoardText, x: number, z: number, lift = 0): void { paper.show(text); paper.position.set(x, lift, z); paper.rotation.set(0, 0, 0); paper.visible = true; }
/** Three lanterns that each know one word. */
export const speakers = Array.from({ length: 4 }, () => { const g = new THREE.Group(); M(g, tube(.05, .07, 1.5, 8), C.dark, 0, .75, 0); const glow = new THREE.MeshToonMaterial({ color: 0xff8a4a, gradientMap: ramp, emissive: 0xff6a2a, emissiveIntensity: .25 }); const o = M(g, ball(.42, 18), glow, 0, 1.85, 0, 0, 0, 0, [1, 1.12, 1]); for (const y of [2.32, 1.38]) M(g, tube(.2, .2, .1, 12), C.gold, 0, y, 0); g.userData.glow = glow; g.userData.ball = o; g.visible = false; world.add(g); return g; });
/** One character on its way: Wukong as a plank, or a word spat out. */
export const flying = M(world, hanziGeo('人'), new THREE.MeshToonMaterial({ color: 0xffb43a, gradientMap: ramp, emissive: 0xff7a1a, emissiveIntensity: .55 }), 0, 0, 0); flying.visible = false;
/** Shows a character where it is wanted now. */
export function putFlying(ch: string, x: number, y: number, z: number, size: number, rx = 0, rz = 0): void { flying.geometry = hanziGeo(ch); flying.position.set(x, y, z); flying.rotation.set(rx, 0, rz); flying.scale.setScalar(size); flying.visible = true; }
/** A round of ink rings where something fell in. */
const splash = M(world, ring(1, .07, 30), mat(0x7a6ad0, { glow: .5 }), 0, .06, 0, Math.PI / 2); splash.visible = false; splash.castShadow = false;
/** k: 0 when it falls in, 1 when the rings are gone. */
export function putSplash(x: number, z: number, k: number): void { splash.visible = k < 1; splash.position.set(x, .07, z); splash.scale.setScalar(.4 + k * 2.4); }
/** Takes away what the fight put out. */
export function clearHall(): void { paper.visible = flying.visible = splash.visible = false; for (const s of speakers) s.visible = false; }

// ---- The mouth in the village ------------------------------------------------------------------------------------------------------
const teeth = Array.from({ length: 7 }, (_, i) => { const a = (i - 3) * .42, top = i % 2 === 0, t = M(things.mouth, cone(.3, 1.5, 7), C.cream, Math.sin(a) * 1.35, 1.9 + (top ? .75 : -.75), .3, top ? Math.PI : 0); t.userData.live = true; return t; });
/** What became of the mouth: a tiny cinema with a lit screen, lanterns, a ticket stool, and the Word-Eater beside it. */
const cinema = G(things.mouth), mate = little();
M(cinema, geo('gulp', () => new THREE.CircleGeometry(1.8, 30)), new THREE.MeshBasicMaterial({ color: 0xffdc94 }), 0, 1.9, .06).castShadow = false; M(cinema, box(3.4, .5, .12), C.verm, 0, .55, .3); for (const s of [-1, 1]) M(cinema, box(.42, 3, .14), 0x9c2030, s * 1.5, 1.95, .3);
for (let i = 0; i < 5; i++) lanternOn(cinema, (i - 2) * .85, 4.75 - Math.abs(i - 2) * .22, .5); M(cinema, tube(.42, .48, .62, 16), C.gold, -2.35, .31, 1.1); cinema.add(mate.root); mate.root.position.set(2.3, 0, 1.3); mate.root.scale.setScalar(1.25);
/** left: how many doors are still to do, one tooth each. won: the fight is over. */
export function dressMouth(left: number, won: boolean, t: number): void {
  teeth.forEach((o, i) => { o.visible = i < left && !won; }); cinema.visible = won;
  if (won) { mate.j.b.scale.y = 1 + Math.sin(t * 2.6) * .02; mate.j.arms[1].rotation.z = 1.9 + Math.sin(t * 6) * .35; }
}
