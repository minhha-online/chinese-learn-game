// The one place that shakes the picture or holds the game still, so no two moments fight over it.
import { tune } from '../config';
import { calm, hold, rattle, shakeOf, tickFeel } from '../game/feel';

const now = calm(), wish = matchMedia('(prefers-reduced-motion: reduce)');
/** Whether the player's device asks for less movement: then nothing shakes, flares or tumbles. */
export const gentle = (): boolean => wish.matches;
/** Shakes the picture. power: .3 a snap, .6 a bite, 1 the most there is. */
export const shake = (power: number): void => { if (!gentle()) rattle(now, power); };
/** Everything holds its breath for s seconds. Keys and taps are kept and count afterwards. */
export const stand = (s: number): void => hold(now, s);
/** One step of real time; true while the game stands still. */
export const feelStep = (dt: number): boolean => tickFeel(now, dt, tune.shake_fade);
/** Where the picture is moved now. */
export const shaken = (): { x: number; y: number; turn: number } => shakeOf(now, tune.shake_strength);
/** For the checks. */
export const feeling = (): { shake: number; still: number } => ({ shake: now.power, still: now.still });
