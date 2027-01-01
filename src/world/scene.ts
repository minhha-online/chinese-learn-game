// The 3D village: the renderer, the light, everything that stands in it, and how one frame is drawn.
import '../content/land1';
import * as THREE from 'three';
import doorsData from '../../data/stages/stages.json';
import { CONFIG } from '../config';
import { params, seedFrom } from '../hook';
import { clamp, makeRng } from '../game/math';
import { STORED, chosen, rendererFor, type Choice } from '../upgrades/integration/x05/graphics';
import type { Loose } from '../game/types';
import type { Ring, Runaway } from '../game/crowd';
import { M, G, bake, board, boulder, bucket, bunStall, cone, cup, door, figure, hanziGeo, lanternOn, mat, mouth, oldTree, peaches, ramp, ring, scenery, sign, skyDome, skyLamp, spring, teaTable, tube, well, type BoardText, type Who } from './models';

/** ?render=cheap: smaller and with no shadows, for the checks. */
const CHEAP = params.get('render') === 'cheap';
/** The game's one source of chance. */
export const rng = makeRng(seedFrom(CONFIG.seed));

export const canvas = document.getElementById('game') as HTMLCanvasElement;
const small = Math.min(innerWidth, innerHeight) < 600;
/** What the player chose for this device (title screen), and what the picture is then made with. */
export const graphicsChoice: Choice = chosen(params.get('quality'), () => localStorage.getItem(STORED));
const look = rendererFor(graphicsChoice, { devicePixelRatio, small });
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: !CHEAP && look.antialias, powerPreference: 'high-performance' });
renderer.setPixelRatio(CHEAP ? .5 : look.pixelRatio);
renderer.shadowMap.enabled = !CHEAP && look.shadows; renderer.shadowMap.type = THREE.PCFShadowMap;

export const world = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, .1, 260);
world.fog = new THREE.Fog(0xf2a878, 32, 88);
export const dome = skyDome(); world.add(dome);
const air = new THREE.HemisphereLight(0xffe2c4, 0x7a6a9c, 1.7); world.add(air);
export const sun = new THREE.DirectionalLight(0xffd09a, 2.5);
sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 70 });
sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; world.add(sun, sun.target);

const lit = (hex: number): THREE.Color => new THREE.Color(hex);
const SKY = { fog: [lit(0x2a2a5c), lit(0xf2a878), lit(0xcfe6f2)], sun: [lit(0x9fb4ff), lit(0xffd09a), lit(0xfff3d6)], air: [lit(0x8a93d8), lit(0xffe2c4), lit(0xf4f8ff)], power: [.7, 2.5, 3], fill: [1.05, 1.7, 1.9] };
const BLACK = lit(0x070816);
/** The hour: -1 night, 0 the village's dusk, 1 bright day. dark: 1 when every light is out. */
export function setSky(day: number, dark = 0): void {
  const i = day < 0 ? 0 : 1, k = day < 0 ? day + 1 : day, mix = (l: number[]): number => l[i] + (l[i + 1] - l[i]) * k;
  (world.fog as THREE.Fog).color.lerpColors(SKY.fog[i], SKY.fog[i + 1], k); sun.color.lerpColors(SKY.sun[i], SKY.sun[i + 1], k); air.color.lerpColors(SKY.air[i], SKY.air[i + 1], k);
  (world.fog as THREE.Fog).color.lerp(BLACK, dark);
  sun.intensity = mix(SKY.power) * (1 - .9 * dark); air.intensity = mix(SKY.fill) * (1 - .72 * dark); (dome.material as THREE.ShaderMaterial).uniforms.day.value = day;
}

/** Everything that is only in the village. Other places have a group of their own (src/world/mountain.ts). */
export const village = G(world);
/** Round things nobody walks through, here and now: x, z, radius, and the height when the camera must not look through it either. */
export const solids: number[][] = scenery(village, rng);
/** How far one can walk from the middle of the place. */
export const bounds = { x: 0, z: -1, r: 30 };
let villageSolids: number[][] | null = null;
/** Shows one place and hides the others: null for the village. */
export function showPlace(place: { root: THREE.Object3D; solids: number[][]; bounds: { x: number; z: number; r: number } } | null): void {
  villageSolids ??= solids.slice();
  village.visible = cast.villager.visible = !place; token.visible = runaway.visible = false;
  for (const o of elsewhere) o.visible = o === place?.root;
  Object.assign(bounds, place?.bounds ?? { x: 0, z: -1, r: 30 });
  setSolids(place?.solids ?? villageSolids);
  if (!place) { setSky(0); cast.villager.position.set(BY_WELL.x, 0, BY_WELL.z); } // the picnic has moved the old villager
}
const elsewhere = new Set<THREE.Object3D>();
/** Adds a place's group to the world, hidden. */
export function addPlace(root: THREE.Object3D): void { root.visible = false; world.add(root); elsewhere.add(root); }
/** Changes what is in the way, such as when a gate opens. */
export function setSolids(list: readonly number[][]): void { solids.splice(0, solids.length, ...list); }
function place<T extends THREE.Object3D>(o: T, x: number, z: number, r = 0, solid = 0): T {
  o.position.set(x, 0, z); o.rotation.y = r; village.add(o.userData.keep ? o : bake(o));
  if (solid) solids.push([x, z, solid]);
  return o;
}
const facing = (x: number, z: number, tx: number, tz: number): number => Math.atan2(tx - x, tz - z);

export const things = {
  well: place(well(), 0, 0, 0, 1.45),
  bucket: place(bucket(), 5, 2.4, 0, .55),
  tea: place(teaTable(), 7.4, 5.6, -.6, 1.1),
  buns: place(bunStall(), -5.6, 4.4, .7, 1),
  stone: place(boulder(), -8.6, 2.6, 0, .95),
  spring: place(spring(), 9, -20.8, -.4, 0),
  oldTree: place(oldTree(), 0, -25.2, 0, 1.5),
  signEaten: place(sign('', -1), -2.7, -9.4, .12, .3),
  signWater: place(sign('水', 1), 2.7, -9.4, -.12, .3),
  mouth: place(mouth(), -9, -20.6, .35, 0),
};
solids.push([9.8, -22.4, 1.6], [-10.6, -20, .3], [-7.4, -21.2, .3], [-9, -20.6, .34]);

/** The doors to the stages, around the square, with where to stand in front of each. */
const DOOR_AT = [[-4.3, 10.8], [-7.8, 8], [-7.7, -5], [-4.4, -7.7], [4.4, -7.7], [7.7, -5], [4.3, 10.8]];
const DOOR_TONES = [0x9c2f3f, 0x4f8fb8, 0xc97f7a, 0x7a4a8f, 0x4a5aa0, 0xd09a3a, 0x3f8a68];
const doorModels: THREE.Object3D[] = [];
export const doors = doorsData.doors.map((d, i) => {
  const [x, z] = DOOR_AT[i], r = facing(x, z, 0, 1);
  doorModels.push(place(door(d.number, DOOR_TONES[i]), x, z, r));
  for (const k of [-1.15, 0, 1.15]) solids.push([x + Math.cos(r) * k, z - Math.sin(r) * k, .34]);
  return { ...d, x: x + Math.sin(r) * 1.1, z: z + Math.cos(r) * 1.1 };
});
export const mouthAt = { x: -8.4, z: -18.6 };

export const cast: Record<Who, THREE.Group & { userData: Loose }> = { wukong: figure('wukong'), pigsy: figure('pigsy'), tripitaka: figure('tripitaka'), sandy: figure('sandy'), villager: figure('villager') };
for (const g of Object.values(cast)) world.add(g);
const BY_WELL = { x: 2.6, z: 1.9 };
cast.villager.position.set(BY_WELL.x, 0, BY_WELL.z); solids.push([BY_WELL.x, BY_WELL.z, .5]);

/** The stolen word itself, in the air. */
const glow = (): THREE.MeshToonMaterial => new THREE.MeshToonMaterial({ color: 0x5fd0ff, gradientMap: ramp, emissive: 0x2a9fe0, emissiveIntensity: .7 });
export const token = M(world, hanziGeo('水'), glow(), 9, 1.5, -20.2, 0, 0, 0, 1.5); token.visible = false;
/** An escaped word, hiding. */
export const runaway = M(world, hanziGeo('水'), new THREE.MeshToonMaterial({ color: 0xffb43a, gradientMap: ramp, emissive: 0xff7a1a, emissiveIntensity: .6 }), 0, 1.4, 0, 0, 0, 0, 1.1); runaway.visible = false;

const beamMat = new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide, fog: false });
/** As many as the square may mark at once: seven doors, the mouth, and one more. */
export const markers = Array.from({ length: 10 }, () => {
  const g = G(world);
  M(g, ring(.95, .06, 36), mat(0xffcf3a, { glow: .8 }), 0, .06, 0, Math.PI / 2).castShadow = false;
  g.userData.tip = M(g, cone(.24, .5, 4), mat(0xffcf3a, { glow: .8 }), 0, 2.4, 0, Math.PI);
  const beam = M(g, tube(.5, .8, 9, 20), beamMat, 0, 4.5, 0);
  beam.castShadow = beam.receiveShadow = false; g.visible = false;
  return g;
});
/** Pigsy's finger: a jade arrow over the thing being talked about. */
export const finger = M(world, cone(.34, .8, 5), mat(0x35d0a0, { glow: .7 }), 0, 3, 0, Math.PI); finger.visible = false;
export const goalRing = M(world, ring(.32, .04, 20), mat(0xffffff, { glow: .8 }), 0, .06, 0, Math.PI / 2); goalRing.visible = goalRing.castShadow = false;

// ---- Boards and things put out for one test, and taken away after it ------------------------------------
const spare = Array.from({ length: 4 }, () => { const b = board({}); b.visible = false; world.add(b); return b; });
export type Prop = 'water' | 'tea' | 'buns' | 'cup' | 'one' | 'two' | 'three' | 'sun' | 'moon';
export const props: Record<Prop, THREE.Object3D> = { water: bucket(), tea: teaTable(), buns: bunStall(), cup: cup(), one: peaches(1), two: peaches(2), three: peaches(3), sun: skyLamp('sun'), moon: skyLamp('moon') };
/** Characters that stand or run in the world as solid things: the choices of Shape Shift, the crowd of Runaway. */
export const glyphs = Array.from({ length: 5 }, () => { const o = M(world, hanziGeo('人'), new THREE.MeshToonMaterial({ color: 0xffb43a, gradientMap: ramp, emissive: 0xff7a1a, emissiveIntensity: .45 }), 0, 0, 0); o.visible = false; return o; });
export function putGlyph(i: number, ch: string, x: number, y: number, z: number, size = 1.7): void { const o = glyphs[i]; o.geometry = hanziGeo(ch); o.position.set(x, y, z); o.rotation.set(0, 0, 0); o.scale.setScalar(size); o.visible = true; }
/** The characters running about now. */
export const crowd: { all: Runaway[]; ring: Ring } = { all: [], ring: { x: 0, z: 0, r: 1 } };
for (const p of Object.values(props)) { bake(p); p.visible = false; world.add(p); }
/** Other things that tests put out, such as the ribbons of Tone Flight. */
export const alsoCleared: THREE.Object3D[] = [];
/** Takes everything away that a test put out. */
export function clearProps(): void { crowd.all = []; for (const o of alsoCleared) o.visible = false; for (const o of [...spare, ...glyphs, ...Object.values(props)]) o.visible = false; finger.visible = false; }
/** Puts out board i, facing a point. */
export function putBoard(i: number, text: BoardText, x: number, z: number, tx: number, tz: number, lift = 0): void {
  const b = spare[i]; b.show(text); b.position.set(x, lift, z); b.rotation.y = facing(x, z, tx, tz); b.visible = true;
}
/** Doors and boards right in front of the camera would fill the screen: they step aside for that moment. */
export function clearView(): void {
  for (const [list, near] of [[doorModels, 5], [spare, 3.8]] as const) for (const o of list) { const far = Math.hypot(o.position.x - cam.position.x, o.position.z - cam.position.z) > near; for (const c of o.children) c.visible = far; }
}
/** Puts out a thing. */
export function putProp(p: Prop, x: number, z: number): THREE.Object3D { const o = props[p]; o.position.set(x, 0, z); o.visible = true; return o; }

/** One more lantern on the village gate for every Morning Gate walked through. */
const lanterns = G(village);
export function hangLanterns(n: number): void {
  lanterns.clear();
  for (let i = 0; i < Math.min(n, 14); i++) lanternOn(lanterns, (i % 7 - 3) * .62, 2.72 - Math.floor(i / 7) * .55, 23.35);
}

const BITS = 240, dummy = new THREE.Object3D();
export const bits: Loose[] = Array.from({ length: BITS }, () => ({ t: 0 }));
export const bitsMesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.09), new THREE.MeshBasicMaterial({ color: 0xffffff }), BITS);
bitsMesh.frustumCulled = false; world.add(bitsMesh);
let bitAt = 0;
/** Throws n bright bits into the air. */
export function burst(x: number, y: number, z: number, n: number, cols: number[], up = 5): void {
  for (let i = 0; i < n; i++) {
    const b = bits[bitAt = (bitAt + 1) % BITS], a = rng() * 6.283, v = .6 + rng() * 2.6;
    Object.assign(b, { x, y, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: up * (.6 + rng() * .7), t: 1 + rng() * .8, s: .6 + rng() });
    bitsMesh.setColorAt(bitAt, new THREE.Color(cols[i % cols.length]));
  }
  if (bitsMesh.instanceColor) bitsMesh.instanceColor.needsUpdate = true;
}
/** One step of the bits' flight. */
export function moveBits(dt: number): void {
  for (const b of bits) if (b.t > 0) { b.t -= dt; b.vy -= 9.5 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < .06) { b.y = .06; b.vy *= -.3; b.vx *= .6; b.vz *= .6; } }
}
/** Shows the bits where they are now. */
export function drawBits(t: number): void {
  bits.forEach((b, i) => { const on = b.t > 0; dummy.position.set(on ? b.x : 0, on ? b.y : -9, on ? b.z : 0); dummy.rotation.set(t * 5 + i, t * 4 + i, 0); dummy.scale.setScalar(on ? b.s * clamp(b.t * 2, 0, 1) : .001); dummy.updateMatrix(); bitsMesh.setMatrixAt(i, dummy.matrix); });
  bitsMesh.instanceMatrix.needsUpdate = true;
}
