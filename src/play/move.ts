// Walking, the friends, the camera and the player's hands on it all.
import * as THREE from 'three';
import { tune } from '../config';
import { clamp, wrapA } from '../game/math';
import { findPath, type Spot2 } from '../game/path';
import { pluck, startAudio } from '../audio';
import type { Who } from '../world/models';
import { bounds, cam, canvas, cast, crowd, rng, solids } from '../world/scene';
import { busy, choose, g, me, q, step, targets, type Focus } from './play';

export const FRIENDS: Who[] = ['pigsy', 'tripitaka', 'sandy'];
/** The camera: where it looks, from how far, turned how. */
export const view = { yaw: 0, pitch: tune.camera_height, zoom: 1, idle: 9, x: 0, y: 1.4, z: 13.4, d: 9, side: 0, up: -.12 };

// ---- Hands ----------------------------------------------------------------------------------------------------
/** On while a window of its own (My Words) has the keys and the game stands still. */
export const held = { on: false };
/** A window of another module that the whole game stands still under; it says itself whether it is open. */
export const modal = { open: (): boolean => false };
export const down = new Set<string>(), hit = new Set<string>();
const ptrs = new Map<number, { x: number; y: number; sx: number; sy: number; far: boolean }>();
let tap: { x: number; y: number } | null = null, pinch = 0;
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  startAudio();
  const on = e.target as HTMLElement;
  if (held.on || on.dataset?.own !== undefined) return; // that window's own keys, or a button that answers to Enter itself
  if ((e.code === 'Enter' || e.code === 'Space') && on.tagName === 'BUTTON') on.blur();
  if (!e.repeat) { down.add(e.code); hit.add(e.code); }
  if (e.code === 'Space' || e.code === 'Enter' || e.code.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', e => down.delete(e.code));
addEventListener('blur', () => { down.clear(); ptrs.clear(); });
// A phone may hide the game without a blur: a finger or key that was down must not go on walking when it comes back.
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { down.clear(); ptrs.clear(); tap = null; } });
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => { startAudio(); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, far: false }); try { canvas.setPointerCapture(e.pointerId); } catch { /* a scripted pointer */ } });
canvas.addEventListener('pointermove', e => {
  const p = ptrs.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (Math.hypot(p.x - p.sx, p.y - p.sy) > 9) p.far = true;
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y); a.far = b.far = true; if (pinch) view.zoom = clamp(view.zoom * pinch / d, .6, 1.8); pinch = d; }
  else if (p.far) { view.yaw -= dx * .0065; view.pitch = clamp(view.pitch + dy * .005, .14, 1.25); view.idle = 0; }
});
const lift = (e: PointerEvent): void => { const p = ptrs.get(e.pointerId); ptrs.delete(e.pointerId); pinch = 0; if (p && !p.far && e.type === 'pointerup') tap = { x: e.clientX, y: e.clientY }; };
canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift);
canvas.addEventListener('wheel', e => { view.zoom = clamp(view.zoom * Math.exp(e.deltaY * .001), .6, 1.8); e.preventDefault(); }, { passive: false });

const ray = new THREE.Raycaster(), flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
/** Where something is on the screen, in pixels; null when it is behind the camera. The checks tap there. */
export function onScreen(x: number, y: number, z: number): { x: number; y: number } | null { const v = new THREE.Vector3(x, y, z).project(cam); return v.z > 1 ? null : { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; }
/** Walks where the player tapped: to a marked thing when the tap is near it, else to that spot. */
export function takeTap(): void {
  const p = tap; tap = null;
  if (!p || g.scene !== 'play' || busy()) return;
  ray.setFromCamera(new THREE.Vector2(p.x / innerWidth * 2 - 1, 1 - p.y / innerHeight * 2), cam);
  const v = new THREE.Vector3(); let best = null, bd = 74;
  for (const o of targets()) for (const y of [.4, 1.2, (1.2 + o.y) / 2, o.y]) { v.set(o.x, y, o.z).project(cam); if (v.z > 1) continue; const d = Math.hypot((v.x + 1) / 2 * innerWidth - p.x, (1 - v.y) / 2 * innerHeight - p.y); if (d < bd) { bd = d; best = o; } }
  if (best) { me.goal = { x: best.x, z: best.z, o: best }; return; }
  if (ray.ray.intersectPlane(flat, v)) { const b = bounds, dx = v.x - b.x, dz = v.z - b.z, k = Math.min(1, (b.r - 1) / (Math.hypot(dx, dz) || 1)); v.x = b.x + dx * k; v.z = b.z + dz * k; me.goal = { x: v.x, z: v.z }; }
}

// ---- Legs -----------------------------------------------------------------------------------------------------
function push(p: { x: number; z: number }, r: number): void {
  for (const [x, z, s] of solids) { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz), m = s + r; if (d < m) { const k = d > .001 ? m / d : 1; p.x = x + (d > .001 ? dx * k : m); p.z = z + dz * k; } }
  const b = bounds, r0 = Math.hypot(p.x - b.x, p.z - b.z); if (r0 > b.r) { p.x = b.x + (p.x - b.x) * b.r / r0; p.z = b.z + (p.z - b.z) * b.r / r0; }
}
const BODY = .4;
let planned: typeof me.goal = null, way: Spot2[] = [];
/** One step of Wukong's walk, by keys or to the tapped place. */
export function walk(dt: number): void {
  let dx = 0, dz = 0; const on = (...k: string[]): boolean => k.some(c => down.has(c));
  if (!busy()) {
    const f = Number(on('KeyW', 'ArrowUp')) - Number(on('KeyS', 'ArrowDown')), r = Number(on('KeyD', 'ArrowRight')) - Number(on('KeyA', 'ArrowLeft'));
    if (f || r) { me.goal = null; const sn = Math.sin(view.yaw), cs = Math.cos(view.yaw); dx = -sn * f + cs * r; dz = -cs * f - sn * r; }
  } else me.goal = null;
  const goal = me.goal;
  if (goal) {
    if (goal.o?.follow) { goal.x = goal.o.follow.x; goal.z = goal.o.follow.z; planned = goal; way = [{ x: goal.x, z: goal.z }]; }
    else if (goal !== planned) { planned = goal; way = findPath(me, goal, solids, BODY + .05, goal.o ? goal.o.reach * .9 : .3); }
    const d = Math.hypot(goal.x - me.x, goal.z - me.z);
    if (goal.o && d < goal.o.reach) { me.r = Math.atan2(goal.x - me.x, goal.z - me.z); me.goal = null; choose(goal.o); }
    else {
      while (way.length && Math.hypot(way[0].x - me.x, way[0].z - me.z) < .2) way.shift();
      if (way.length) { dx = way[0].x - me.x; dz = way[0].z - me.z; } else me.goal = null;
    }
  } else planned = null;
  const n = Math.hypot(dx, dz), ox = me.x, oz = me.z;
  if (n > .01) { me.x += dx / n * tune.walk_speed * dt; me.z += dz / n * tune.walk_speed * dt; push(me, BODY); me.r += wrapA(Math.atan2(dx, dz) - me.r) * Math.min(1, tune.turn_speed * dt); }
  const moved = Math.hypot(me.x - ox, me.z - oz); me.walk += (Number(moved > .02) - me.walk) * Math.min(1, dt * 10);
  if (me.goal) { me.stuck = moved < .03 ? me.stuck + dt : 0; if (me.stuck > .7) { me.goal = null; me.stuck = 0; } }
  if (moved > .02 && Math.floor(g.t * 3.4) !== Math.floor((g.t - dt) * 3.4)) pluck(95 + rng() * 25, .07, 'sine', .1);
}
/** The friends walk at Wukong's sides as the camera sees him, never between the two; wide of the parts at the forge. */
export function follow(dt: number): void {
  FRIENDS.forEach((n, i) => {
    const u = cast[n].userData;
    if (g.scene === 'title') { u.x = [-1.7, 1.6, 3.3][i]; u.z = 13.2 - Number(i === 2) * .4; u.r = 0; u.walk = 0; return; }
    const gap = tune.friend_gap * (step().kind === 'T3' ? 2.5 : 1), sn = Math.sin(view.yaw), cs = Math.cos(view.yaw), [ax, back] = [[-1, .3], [1, .3], [-2.1, 0]][i];
    let x = me.x + cs * ax * gap + sn * back, z = me.z - sn * ax * gap + cs * back;
    if (crowd.all.length) { // around the ring, out of the way
      const r = crowd.ring, a = [-1.25, 1.25, -1.75][i], far = r.r + 2; x = r.x + Math.sin(a) * far; z = r.z + Math.cos(a) * far;
    } else if (step().apart) { const w = [-5.3, 5.3, -6.8][i]; x = bounds.x + w; z = me.z + .6; }
    else if (step().aside) { x = me.x + cs * 1.4 * (i + 1); z = me.z - sn * 1.4 * (i + 1); }
    else if (step().focus) { const a = view.yaw + Math.PI + (i - 1) * .8; x = me.x + Math.sin(a) * 2; z = me.z + Math.cos(a) * 2; }
    const dx = x - u.x, dz = z - u.z, d = Math.hypot(dx, dz), ox = u.x, oz = u.z;
    if (d > .12) { const m = Math.min(d, (.55 + d * .7) * tune.walk_speed * dt), p = { x: u.x + dx / d * m, z: u.z + dz / d * m }; push(p, .3); u.x = p.x; u.z = p.z; }
    const moving = Math.hypot(u.x - ox, u.z - oz) > .02; u.walk += (Number(moving) - u.walk) * .15;
    u.r += wrapA((moving ? Math.atan2(dx, dz) : Math.atan2(me.x - u.x, me.z - u.z)) - u.r) * .18;
  });
}
/** Puts everyone somewhere at once. */
export function standAt(x: number, z: number, r: number): void {
  Object.assign(me, { x, z, r, walk: 0, goal: null, stuck: 0 });
  const yaw = wrapA(r + Math.PI);
  Object.assign(view, { yaw, pitch: tune.camera_height, zoom: 1, idle: 9, x, y: 1.4, z, d: 9, side: 0 });
  FRIENDS.forEach((n, i) => Object.assign(cast[n].userData, { x: x + Math.cos(yaw) * [-1.5, 1.5, -3][i], z: z - Math.sin(yaw) * [-1.5, 1.5, -3][i], r, walk: 0 }));
}

// ---- Eyes -----------------------------------------------------------------------------------------------------
/** Whether a house or a tree crown would fill the view from this far back. */
const blocked = (d: number): boolean => [1, .9, .8, .7, .6].some(k => covered(d * k));
function covered(d: number): boolean {
  const x = view.x + Math.sin(view.yaw) * Math.cos(view.pitch) * d, y = view.y + Math.sin(view.pitch) * d, z = view.z + Math.cos(view.yaw) * Math.cos(view.pitch) * d;
  return y < 5.2 && solids.some(([a, b, s]) => s > 3 ? Math.hypot(x - a, z - b) < s + .6 : s < .7 && s > .35 && y > .9 && Math.hypot(x - a, z - b) < 2.1);
}
/** Someone and Wukong seen from the side, so both show their faces. */
export function beside(who: Who): Focus {
  const v = cast[who].position, a = Math.atan2(v.x - me.x, v.z - me.z), m = { x: (v.x + me.x) / 2, z: (v.z + me.z) / 2 }, far = (k: number): number => Math.hypot(m.x + Math.sin(a + k) * 5, m.z + Math.cos(a + k) * 5);
  return { ...m, y: 1.35, side: 0, yaw: a + (far(-1.85) > far(1.85) ? -1.85 : 1.85), d: 5 };
}
/** Follows Wukong, or frames what matters. */
export function camera(dt: number): void {
  const title = g.scene === 'title', aim = g.scene === 'play' ? step().focus?.() ?? step().watch?.() ?? null : null, f = aim?.tall && innerHeight > innerWidth * 1.05 ? { ...aim, ...aim.tall } : aim, k = 1 - Math.exp(-dt * (f ? 3 : 6));
  view.idle += dt;
  if (q.look !== null && g.scene === 'play') { const m = wrapA(q.look - view.yaw); view.yaw += m * Math.min(1, dt * 3); if (Math.abs(m) < .02 || me.walk > .4 && q.t > .5 || view.idle < .1) q.look = null; }
  if (!f && !title && q.look === null && view.idle > 1.6 && me.walk > .5) { const turn = wrapA(me.r + Math.PI - view.yaw); if (Math.abs(turn) < 2.5) view.yaw += turn * Math.min(1, dt * tune.camera_follow); }
  if (f && f.yaw !== undefined && view.idle > 1.5) { view.yaw += wrapA(f.yaw - view.yaw) * k * .8; view.pitch += ((f.pitch ?? .3) - view.pitch) * k; }
  if (!f && step().pitch !== undefined && view.idle > 1.6 && !title) view.pitch += (step().pitch! - view.pitch) * k * .5;
  else if (view.idle > 4 && !f) view.pitch += (tune.camera_height - view.pitch) * dt;
  const [tx, ty, tz] = f ? [f.x, f.y, f.z] : [me.x, 1.45, me.z];
  view.x += (tx - view.x) * k; view.y += (ty - view.y) * k; view.z += (tz - view.z) * k;
  let wd = f ? f.d : tune.camera_distance * view.zoom * (title ? .82 : 1);
  if (g.scene === 'play' && !f) while (wd > 3.4 && blocked(wd)) wd -= .4;
  view.d += (wd - view.d) * k; view.up += ((f?.up ?? (title ? -.12 : .1)) - view.up) * k; view.side += ((f?.side ?? 0) - view.side) * k;
}
