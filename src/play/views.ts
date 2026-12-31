// Where the camera looks on the meadow that the stages share.
import { WIDE } from './craft';
import type { Focus } from './play';

/** The cloth and who sits round it. */
export const CLOTH: Focus = { x: 0, y: 1.5, z: -2.6, d: 7.6, yaw: 0, pitch: .2, tall: { y: 1, d: 11 } };
/** Close to whoever tastes something: what a choice did is the joke, and the reward. */
export const near = (x: number, d = 4.7): Focus => ({ x, y: 1.25, z: -3.1, d, yaw: 0, pitch: .1, tall: { y: .7, d: d + .4 } });
/** A little closer. An upright phone steps back, so that nobody is cut off at its edges. */
export const close = (x: number, d = 5.6): Focus => ({ ...near(x, d), tall: { y: .9, d: d + 3.4 } });
/** The whole room. */
export const ROOM: Focus = { ...CLOTH, d: 8.8, tall: { y: 1, d: 13 } };
/** Four things side by side, and a room with a long text under it. */
export const FOUR: Focus = { ...WIDE, y: 1.5, d: 12.2, tall: { y: 1, d: 20.5 } };
export const LONG: Focus = { ...ROOM, tall: { ...ROOM.tall, y: .25 } };
