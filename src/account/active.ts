// The account the game is being played on, settled before the game starts (src/boot.ts). null: a guest, or a trial.
import type { Save } from '../game/progress';

export interface Playing {
  /** The live save the game plays on. */
  readonly game: Save;
  /** The game wrote something. urgent: it reached a new step of the story. */
  changed(save: Save): void;
  /** The page came back from the browser's cache: another tab may have gone on. */
  returned(): void;
}

export let account: Playing | null = null;
export const playOn = (p: Playing | null): void => { account = p; };
