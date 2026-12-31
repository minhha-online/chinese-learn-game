// A guest's sums of learning (docs/accounts-and-personal-paths.md, L1), kept among the save's own flags: the game writes
// nothing else on a player's device, and the sums go along when the adventure is taken into an account. Losing them loses
// no progress. An account's sums come from its events instead (src/account/runtime.ts).
import type { Save } from '../game/progress';
import type { LearningEvent } from '../storage/types';
import { isAttempt } from './events';
import { apply, emptySummary, type Summaries } from './mastery';

/** The flag of the save that holds them. */
export const LEARNING_FLAG = 'learn';

const num = (n: number | null): string => n === null ? '' : n.toString(36);
const day = (text: string): number | null => text ? parseInt(text, 36) : null;

/** One line for each word and skill: word and skill, then the counts, the two last days, the newest tries and the days of recall. */
function write(all: Summaries): string {
  return Object.entries(all).map(([key, s]) => `${key}:${[s.attempts, s.unaided, s.assisted, num(s.lastAssisted), num(s.lastIndependent), s.recent.map(o => o.ok).join(''), s.days.map(num).join('.')].join(',')}`).join(';');
}

/** The sums a save carries. A line that cannot be read is left out. */
export function readSums(save: Pick<Save, 'at'>): Summaries {
  const all: Summaries = {};
  for (const line of (save.at[LEARNING_FLAG] ?? '').split(';')) {
    const m = /^(\S+ (?:listen|read|write)):(\d+),(\d+),(\d+),([0-9a-z]*),([0-9a-z]*),([01]*),([0-9a-z.]*)$/.exec(line);
    if (!m) continue;
    const [, key, attempts, unaided, assisted, helped, alone, recent, days] = m as unknown as [string, string, string, string, string, string, string, string, string];
    all[key] = {
      ...emptySummary(), attempts: Number(attempts), unaided: Number(unaided), assisted: Number(assisted), lastAssisted: day(helped), lastIndependent: day(alone),
      // Only their order matters from here on: they all came before whatever happens next.
      recent: [...recent].map((ok, i) => ({ d: 0, at: i, id: '', ok: ok === '1' ? 1 : 0 })),
      days: days ? days.split('.').map(d => parseInt(d, 36)) : [],
    };
  }
  return all;
}

/** Adds an event to the save's sums. true: the save changed and should be written. */
export function noteSum(save: Pick<Save, 'at'>, event: LearningEvent): boolean {
  if (!isAttempt(event) || (event.type !== 'first' && event.type !== 'hint') || !event.skill) return false;
  const all = readSums(save);
  apply(all, event);
  save.at[LEARNING_FLAG] = write(all);
  return true;
}

