// P3: the real places of the village that a walk can name, shared by the tea errand (P3.2) and the clue walk (P3.3).
import type { Both } from '../game/types';
import type { Focus } from '../play/play';

export type PlaceId = 'well' | 'buns' | 'tea' | 'old-tree';
export interface Place {
  /** Where a walk to it ends, how close counts, and how high its marker stands. */
  x: number; z: number; reach: number; y: number;
  /** Where someone stands who is put there without walking, looking at it. */
  stand: readonly [number, number];
  name: Both;
}
// The same spots as the things in world/scene.ts and the tree's in stages/square.ts; the browser checks walk to each one.
export const PLACES: Readonly<Record<PlaceId, Place>> = {
  well: { x: 0, z: 0, reach: 2.5, y: 4.6, stand: [0, 3], name: { vi: 'Giếng', en: 'Well' } },
  buns: { x: -5.6, z: 4.4, reach: 2, y: 2.4, stand: [-4.1, 5], name: { vi: 'Bánh bao', en: 'Buns' } },
  tea: { x: 7.4, z: 5.6, reach: 2.2, y: 2.4, stand: [5.8, 5], name: { vi: 'Quán trà', en: 'Tea stall' } },
  'old-tree': { x: 0, z: -22.6, reach: 1.7, y: 3.6, stand: [0, -21.4], name: { vi: 'Cây cổ thụ', en: 'Old tree' } },
};

/** A phone held upright shows only a narrow slice of the village. */
export const upright = (): boolean => innerHeight > innerWidth * 1.05;
/** From here the well side's three things, the bun stall, the bucket and the tea table, are all seen on an upright phone. */
export const THREE_THINGS: Focus = { x: 3, y: 1, z: 4, d: 14, yaw: 1.18, pitch: .6 };
/** The same for a walk, whose panel is a tall one: framed a little higher. */
export const WALK_VIEW: Focus = { ...THREE_THINGS, up: .15 };
