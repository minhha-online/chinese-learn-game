// The account the game is being played on, settled before the game starts (src/boot.ts). null: a guest, or a trial.
import type { Save } from '../game/progress';
import type { Summaries } from '../learning/mastery';
import type { Chosen } from '../missions/prefs';
import type { LearningEvent } from '../storage/types';

export interface Playing {
  /** The live save the game plays on. */
  readonly game: Save;
  /** The game wrote something. urgent: it reached a new step of the story. */
  changed(save: Save): void;
  /** The page came back from the browser's cache: another tab may have gone on. */
  returned(): void;
  /** An event of learning goes with the next write (src/learning/). */
  record(event: LearningEvent): void;
  /** What the events so far say about each word, the server's and this device's. */
  learning(): Summaries;
  /** Where the learner's day begins. */
  readonly timeZone: string;
  /** Goal and daily minutes (src/missions/). */
  chosen(): Chosen;
  choose(c: Chosen): void;
  /** Today's route, as src/learning/recommend.ts left it. */
  keptRoute(): unknown;
  keepRoute(route: unknown): void;
}

export const deviceZone = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
export let account: Playing | null = null;
export const playOn = (p: Playing | null): void => { account = p; };
