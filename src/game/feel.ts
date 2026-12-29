// How hard a moment lands: the shaking of the picture, the short stop, and the squash of something that pops. Only sums, no picture.
import { clamp, ease } from './math';

/** power: what is left of a shake, 0 to 1. t: its own clock. still: seconds the game holds its breath. */
export interface Feel { power: number; t: number; still: number }
export const calm = (): Feel => ({ power: 0, t: 0, still: 0 });

/** Adds to a shake; two at once never pass 1. */
export function rattle(f: Feel, power: number): void { if (!f.power) f.t = 0; f.power = clamp(f.power + power, 0, 1); }
/** Holds everything for s seconds. A second stop inside the first makes it no longer than the longer one. */
export function hold(f: Feel, s: number): void { f.still = Math.max(f.still, s); }
/** One step of real time. True while the game stands still: the shake goes on fading, so it always ends. */
export function tickFeel(f: Feel, dt: number, fade: number): boolean {
  f.t += dt; f.power = Math.max(0, f.power - fade * dt);
  const stood = f.still > 0; f.still = Math.max(0, f.still - dt); if (f.still < 1e-6) f.still = 0; return stood;
}
/** Where the picture is moved now: to the side, up, and turned. Soft waves, never a jump; small powers hardly show. */
export function shakeOf(f: Feel, strength: number): { x: number; y: number; turn: number } {
  const k = f.power * f.power * strength; return { x: Math.sin(f.t * 47) * .3 * k, y: Math.sin(f.t * 61 + 1) * .22 * k, turn: Math.sin(f.t * 37) * .03 * k };
}

/** Something hit, reeling back and coming home: k from 0 to 1, back at once, home slowly. */
export const reelBack = (k: number): number => k <= 0 || k >= 1 ? 0 : k < .15 ? ease(k / .15) : 1 - ease((k - .15) / .85);
/** Something that lands and settles: k from 0 to 1. Flat and wide first, a little too tall, then at rest. */
export function squash(k: number): { wide: number; tall: number } { if (k >= 1) return { wide: 1, tall: 1 }; const s = Math.cos(k * Math.PI * 3) * (1 - k) * (1 - k); return { wide: 1 + s * .3, tall: 1 - s * .35 }; }
