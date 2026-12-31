// Which words each stage is about, read from the stages themselves, so a new stage is listed with no work of its own.
import page from '../../docs/stages.md?raw';
import doors from '../../data/stages/stages.json';
import { book } from '../content/content';
import { prefixOf, reached, stageRows } from '../game/collection';
import type { Both } from '../game/types';
import { V, allSteps, save } from '../play/play';
import { CHAPTER1 as CLOUD1, CHAPTER2 as CLOUD2 } from '../stages/cloud';
import { CHAPTER1 as DAY1, CHAPTER2 as DAY2 } from '../stages/day';
import { CHAPTER1 as EGG1, CHAPTER2 as EGG2 } from '../stages/egg';
import { CHAPTER1 as HOUSE1, CHAPTER2 as HOUSE2 } from '../stages/house';
import { CHAPTER1 as MARKET1, CHAPTER2 as MARKET2 } from '../stages/market';
import { WORDS as MOUNTAIN } from '../stages/mountain';
import { titleOfStep } from '../stages/picnic';
import { villageWords } from '../stages/square';
import { CHAPTER1 as WORKS1, CHAPTER2 as WORKS2 } from '../stages/workshop';

const ROWS = stageRows(page);
const BY_PREFIX = new Map(ROWS.flatMap(r => r.prefixes.map(p => [p, r.n] as const)));
/** The doors of the village, whose steps are made only when they are played. */
const EARLY: Record<number, () => string[]> = {
  0: villageWords, 1: () => MOUNTAIN, 2: () => [...CLOUD1, ...CLOUD2], 3: () => [...HOUSE1, ...HOUSE2], 4: () => [...MARKET1, ...MARKET2],
  5: () => [...WORKS1, ...WORKS2], 6: () => [...DAY1, ...DAY2], 7: () => [...EGG1, ...EGG2],
};

export const stageOfStep = (step: string): number | undefined => BY_PREFIX.get(prefixOf(step));

export interface Stage { n: number; name: Both; ids: Set<string> }

/** Every stage the player has reached, with the ids of its words. A word no list has is left out, never a crash. */
export function stagesSoFar(): Stage[] {
  const words = new Map<number, Set<string>>(), names = new Map<number, Both>();
  const add = (n: number, keys: readonly string[]): void => {
    const set = words.get(n) ?? words.set(n, new Set()).get(n)!;
    for (const k of keys) { const w = book.find(k); if (w) set.add(w.id); }
  };
  for (const [n, f] of Object.entries(EARLY)) add(Number(n), f());
  for (const [id, s] of allSteps()) {
    const n = stageOfStep(id);
    if (n === undefined) continue;
    const t = titleOfStep(id);
    if (t) names.set(n, t);
    add(n, s.words ?? []);
  }
  return [...words.keys()].sort((a, b) => a - b).filter(n => reached(n, save.at, stageOfStep)).map(n => {
    const door = doors.doors[n - 1], row = ROWS.find(r => r.n === n);
    const name = n === 0 ? V('Quảng trường làng', 'The Village Square') : n <= 7 && door ? V(door.vi, door.en) : names.get(n) ?? V(row?.title ?? '', row?.title ?? '');
    return { n, name, ids: words.get(n)! };
  });
}
