// The one reward for coming back (docs/word-review-plan.md, P2): a ribbon on the old tree for each day of practice.
// Nothing is lost by staying away, and it changes nothing in the story or in what is known.
import type { Save } from './progress';

/** How many ribbons the tree can show. The count goes on past it. */
export const SHOWN = 24;
export const ribbons = (save: Save): number => Number(save.at.ribbons) || 0;

/** Marks a day of practice. True when it earned a ribbon: the first time that day, and never for an earlier day. */
export function practised(save: Save, day: number): boolean {
  if (day <= Number(save.at.ribbon_day ?? -1)) return false;
  save.at.ribbons = String(ribbons(save) + 1);
  save.at.ribbon_day = String(day);
  return true;
}
