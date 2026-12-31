// Goal, daily minutes and today's route (docs/accounts-and-personal-paths.md, L2 and L3). An account keeps them in its
// own fields; a guest keeps them among the save's flags, so they go along when the guest's adventure moves to an account.
import type { Save } from '../game/progress';
import type { Goal, Preferences } from '../storage/types';

export interface Chosen { goal: Preferences['goal']; minutes: number }
export const DEFAULT_MINUTES = 10, GOALS: readonly Goal[] = ['everyday', 'travel', 'exam', 'writing'];

export const minutesOf = (text: string | number | undefined): number => { const n = Math.round(Number(text)); return n >= 1 && n <= 180 ? n : DEFAULT_MINUTES; };
export const goalOf = (text: string | undefined): Goal | null => GOALS.find(g => g === text) ?? null;

/** What a guest chose, or null when nothing was. */
export function chosenIn(save: Save): Chosen | null {
  const { path_goal: goal, path_minutes: minutes } = save.at;
  return goal === undefined && minutes === undefined ? null : { goal: goalOf(goal), minutes: minutesOf(minutes) };
}

export function writeChosen(save: Save, c: Chosen): void { save.at.path_goal = c.goal ?? ''; save.at.path_minutes = String(c.minutes); }

/** The activities finished on a day, so the same one is not suggested twice. */
export function doneOn(save: Save, day: number): string[] {
  const [d, list = ''] = (save.at.path_done ?? '').split(':');
  return Number(d) === day ? list.split(',').filter(Boolean) : [];
}
export function markDone(save: Save, day: number, id: string): void { save.at.path_done = `${day}:${[...new Set([...doneOn(save, day), id])].join(',')}`; }
