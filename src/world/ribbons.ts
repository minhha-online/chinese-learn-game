// The streams of wind in Tone Flight (T2): each has the shape of a tone, drawn from left to right between a high and a low line.
import * as THREE from 'three';
import { shapeKey, shapeOf, type Tone } from '../game/tones';
import { M, ball, box, canvasTex, cone, mat, ramp } from './models';
import { alsoCleared, world } from './scene';

/** How high a ribbon is for a width of 1. */
export const TALL = .62;
/** pick: one to choose. ride: the right one, big, under the cloud. flown: a wrong one the cloud rode. right: the one the word has, shown beside a wrong one. */
export type Role = 'pick' | 'ride' | 'flown' | 'right';
const glow = (color: number, light: number): THREE.MeshToonMaterial => new THREE.MeshToonMaterial({ color, gradientMap: ramp, emissive: color, emissiveIntensity: light });
const PAINT: Record<Role, THREE.MeshToonMaterial> = { pick: glow(0x37b6ea, .55), ride: glow(0x37b6ea, .55), flown: glow(0xff7a4a, .5), right: glow(0xffc23a, .6) };
interface Ribbon extends THREE.Group { caption: THREE.Mesh; write: (text: string) => void }
const made = new Map<string, Ribbon>();

function make(tones: readonly Tone[], role: Role): Ribbon {
  const g = new THREE.Group() as Ribbon, m = PAINT[role], thick = role === 'pick' ? .045 : .022;
  for (const line of shapeOf(tones)) {
    const pts = line.map(([x, y]) => new THREE.Vector3(x - .5, y * TALL, 0)), a = pts[pts.length - 2], b = pts[pts.length - 1];
    M(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, thick, 8), m);
    M(g, ball(1, 12), m, pts[0].x, pts[0].y, 0, 0, 0, 0, thick * 1.7);
    M(g, cone(1, 2.1, 12), m, b.x, b.y, 0, 0, 0, Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2, thick * 2.3);
  }
  const rail = mat(0xffffff, { glow: .5 });
  if (role !== 'right') for (const y of [0, TALL]) M(g, box(1.06, .008, .008), rail, 0, y, -.02);
  const tex = canvasTex(512, 112, () => {}), c = (tex.image as HTMLCanvasElement).getContext('2d')!;
  g.caption = M(g, new THREE.PlaneGeometry(1.14, .25), new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false }), 0, -.24, .02);
  g.write = text => {
    c.clearRect(0, 0, 512, 112); c.fillStyle = '#2a0a14'; c.beginPath(); c.roundRect(4, 4, 504, 104, 26); c.fill();
    let px = 64; do { c.font = `700 ${px}px "Be Vietnam Pro","Segoe UI","Helvetica Neue",Roboto,"Noto Sans","DejaVu Sans",sans-serif`; px -= 3; } while (px > 20 && c.measureText(text).width > 470);
    c.fillStyle = '#ffe9c4'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 256, 60); tex.needsUpdate = true;
  };
  g.traverse(o => { o.castShadow = o.receiveShadow = false; });
  world.add(g); alsoCleared.push(g);
  return g;
}

/** Hangs a ribbon up: x, y, z is the middle of its low line, size its width, turn the way it faces. */
export function putRibbon(tones: readonly Tone[], role: Role, x: number, y: number, z: number, size: number, o: { turn?: number; caption?: string } = {}): THREE.Object3D {
  const key = role + shapeKey(tones), g = made.get(key) ?? make(tones, role);
  made.set(key, g);
  g.position.set(x, y, z); g.rotation.y = o.turn ?? 0; g.scale.setScalar(size); g.visible = true;
  g.caption.visible = !!o.caption; if (o.caption) g.write(o.caption);
  return g;
}
/** Takes the ribbons of one role down, or all of them. */
export function dropRibbons(role?: Role): void { for (const [k, g] of made) if (!role || k.startsWith(role)) g.visible = false; }
