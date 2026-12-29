// Small sums the whole game shares. No browser here, so Vitest runs them in Node.

/** Keeps v between a and b. */
export const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));

/** Smooth start and stop for a value from 0 to 1. */
export const ease = (v: number): number => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };

/** The same angle, between -PI and PI. */
export const wrapA = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

/** A source of numbers from 0 to 1 that repeats for the same seed. */
export type Rng = () => number;

/** Makes the game's own source of chance: the same seed gives the same game. */
export function makeRng(seed: number): Rng {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A shuffled copy. */
export function shuffle<T>(list: readonly T[], rng: Rng): T[] {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
