// Shared test data: the real rules from data/config.json, and a save with chosen words.
import config from '../../data/config.json';
import { newSave, right, type Rules, type Save } from '../../src/game/progress';

export const RULES: Rules = { reviewDays: config.review_days, helpEvery: config.help_fades_every.value, learnKinds: config.learn_kinds.value };
export const DAY = 20000;

/** A save where each id was heard once on a day. */
export function saveWith(ids: readonly string[], day = DAY): Save {
  const s = newSave();
  for (const id of ids) right(s, id, null, day, RULES);
  s.day = day;
  return s;
}

/** hsk1_0001, hsk1_0002, and so on. */
export const ids = (n: number): string[] => Array.from({ length: n }, (_, i) => `hsk1_${String(i + 1).padStart(4, '0')}`);
