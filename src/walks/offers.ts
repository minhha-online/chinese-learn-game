// What an optional walk of the village (src/walks/) offers while the square is at rest. The square reads this list, so that
// a walk, which is shared by no stage, never imports a stage's file.
import type { Both } from '../game/types';
import type { Target } from '../play/play';

/** Its places are marked below the story's own, in place of what stood on the same spot, and its line follows what Wukong
 *  says about the open doors. */
export interface Offer {
  places?: () => Target[]; line?: () => Both | null;
  /** Things that only show a prompt from near them (P5.1). Each takes the place of a marker on the same spot, and they are
   *  listed after everything else, so they never crowd out a place of the story. */
  looks?: () => Target[];
}
export const offers: Offer[] = [];
export function addOffer(o: Offer): void { offers.push(o); }
