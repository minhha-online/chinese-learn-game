// Graphics quality, decided from what the screen can do and what the player chose (docs/upgrades/delivery.md, U10). Pure.
// It changes only how the picture is drawn: never timing, the game's random numbers, what is seen as a clue, or a grade.

export type Quality = 'lite' | 'standard' | 'high';
export const QUALITIES: readonly Quality[] = ['lite', 'standard', 'high'];
export interface Device {
  devicePixelRatio: number;
  /** As src/world/scene.ts decides it: a small screen. */
  small: boolean;
}
export interface Graphics {
  pixelRatio: number;
  antialias: boolean;
  shadows: boolean;
  /** The share of decorative particles and distant details drawn, 0 to 1. Things a puzzle is about are not among them. */
  effects: number;
}

export function graphics(quality: Quality, d: Device): Graphics {
  const dpr = Number.isFinite(d.devicePixelRatio) && d.devicePixelRatio > 0 ? d.devicePixelRatio : 1;
  // 'standard' is what the game does today.
  if (quality === 'lite') return { pixelRatio: Math.min(dpr, 1), antialias: false, shadows: false, effects: .35 };
  if (quality === 'high') return { pixelRatio: Math.min(dpr, d.small ? 2 : 2.5), antialias: true, shadows: true, effects: 1 };
  return { pixelRatio: Math.min(dpr, d.small ? 1.5 : 2), antialias: true, shadows: true, effects: 1 };
}

/** A saved choice that makes no sense is the standard one. */
export const readQuality = (stored: unknown): Quality => QUALITIES.includes(stored as Quality) ? stored as Quality : 'standard';

/** What can change in place, and what needs the renderer made again. Never while a stroke is being drawn. */
export function change(from: Graphics, to: Graphics, drawing: boolean): 'none' | 'wait' | 'now' | 'restart' {
  const same = (['pixelRatio', 'antialias', 'shadows', 'effects'] as const).every(k => from[k] === to[k]);
  if (same) return 'none';
  if (drawing) return 'wait';
  return from.antialias !== to.antialias ? 'restart' : 'now';
}

/** Random numbers for effects alone, so that drawing fewer of them never shifts the game's own. */
export function effectsRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = a + 0x6d2b79f5 >>> 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
