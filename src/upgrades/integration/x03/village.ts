// The first two things the village remembers (docs/upgrades/release.md, X03): flowers by the well once its story is done,
// and an awning over the bun stall once the market is done. Read from flags the save already has; nothing is written, and
// nothing new is earned. The square calls it every frame.
import type * as THREE from 'three';
import { project } from '../../restoration/milestones';
import { restorer } from '../../restoration/props';

/** false: the village looks as it did. The save is not touched either way. */
export const RESTORE = true;

/**
 * What shows in the village now. free: the player is walking about the village, its own story told, with no question asked
 * and no scene of the story playing — at any other moment nothing is added, so the tutorial's dry well and every test look
 * as they always did.
 */
export function earnedIn(at: Readonly<Record<string, string>>, free: boolean, on = RESTORE): string[] {
  if (!on || !free) return [];
  // The boss opens only after the market, and a replay of the market does not take the awning away again.
  return ['earned.well_flowers', ...at.market === 'done' || at.boss_done === '1' ? ['earned.market_awning'] : []];
}

/** Where the two stand: [x, z, turn], as things in src/world/scene.ts. */
export interface Places { well: readonly [number, number]; bunStall: readonly [number, number, number] }

export function villageProps(parent: THREE.Object3D, places: Places) {
  const scene = restorer(parent, { 'square.well': places.well, 'square.bunStall': places.bunStall });
  let last = '';
  return {
    /** Puts out what is earned now. Doing it again changes nothing. */
    draw(at: Readonly<Record<string, string>>, free: boolean): void {
      const earned = earnedIn(at, free), key = earned.join();
      if (key === last) return;
      last = key;
      // No arrival: which ones were already seen is not kept in the save yet.
      scene.show(project(earned, { region: 'square', mode: 'explore', seen: earned }));
    },
    owned: scene.owned,
  };
}
