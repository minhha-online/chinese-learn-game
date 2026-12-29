// The Runaway test (T4): characters run about in a ring and shy away from whoever chases them.
// Rules in design/land-1-spec.md; the speeds are in data/config.json.
import { wrapA, type Rng } from './math';

/** One running character. */
export interface Runaway { ch: string; x: number; z: number; /** Where it is heading, in radians. */ a: number; caught: boolean }
/** The ring they run in. */
export interface Ring { x: number; z: number; r: number }
/** speed: metres a second. shy: metres at which it runs from the player. */
export interface RunRules { speed: number; shy: number }

/** Sets characters out evenly in the ring. */
export function release(chars: readonly string[], ring: Ring, rng: Rng): Runaway[] {
  const turn = rng() * Math.PI * 2;
  return chars.map((ch, i) => { const a = turn + i / chars.length * Math.PI * 2, r = ring.r * .6; return { ch, x: ring.x + Math.sin(a) * r, z: ring.z + Math.cos(a) * r, a: rng() * Math.PI * 2, caught: false }; });
}

/** One step of the run. Nobody leaves the ring, and nobody is as fast as Wukong, so each one can be caught. */
export function run(all: readonly Runaway[], hunter: { x: number; z: number }, ring: Ring, rules: RunRules, dt: number, rng: Rng): void {
  for (const o of all) {
    if (o.caught) continue;
    const near = Math.hypot(o.x - hunter.x, o.z - hunter.z) < rules.shy, out = Math.hypot(o.x - ring.x, o.z - ring.z) > ring.r * .85;
    const want = out ? Math.atan2(ring.x - o.x, ring.z - o.z) : near ? Math.atan2(o.x - hunter.x, o.z - hunter.z) : o.a + (rng() - .5) * 6 * dt * 4;
    o.a += wrapA(want - o.a) * Math.min(1, dt * (out ? 7 : 4));
    const v = rules.speed * (near ? 1.35 : .7) * dt;
    o.x += Math.sin(o.a) * v; o.z += Math.cos(o.a) * v;
    for (const p of all) if (p !== o && !p.caught) { const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz); if (d < 1.5 && d > .001) { o.x += dx / d * dt * 2; o.z += dz / d * dt * 2; } }
    const dx = o.x - ring.x, dz = o.z - ring.z, d = Math.hypot(dx, dz);
    if (d > ring.r) { o.x = ring.x + dx / d * ring.r; o.z = ring.z + dz / d * ring.r; }
  }
}
