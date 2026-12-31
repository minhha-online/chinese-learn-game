// Who stands where and what lies on the cloth, on the meadow that the stages share. For every stage.
import { guests, spread, type Guest, type Thing } from '../world/picnic';
import { burst } from '../world/scene';

const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];
/** Puts somebody on the meadow. */
export const put = (k: keyof typeof guests, x: number, z: number, more: Partial<Guest> = {}): void => { guests[k] = { x, z, ...more }; };
/** Puts a thing on the cloth. */
export const show = (k: Thing, x: number, z: number, size = 1): void => { spread.set(k, { x, z, size }); };
/** show for one kind of thing, to hand on to a test that says where. */
export const thing = (k: Thing, size = 1) => (x: number, z: number): void => show(k, x, z, size);
/** A gold sparkle where something has changed. */
export const shine = (y = 1.6): void => burst(0, y, -2, 28, GOLD);
/** Xiaoming and his mother (Stage 11 on). */
export const child = (x: number, z: number, more: Partial<Guest> = {}): void => put('di', x, z, more), mother = (x: number, z: number, more: Partial<Guest> = {}): void => put('mama', x, z, more);
