// Which words each stage is about, read from the stages themselves, so a new stage is listed with no work of its own.
import page from '../../docs/stages.md?raw';
import doors from '../../data/stages/stages.json';
import { book } from '../content/content';
import { prefixOf, reached, stageRows } from '../game/collection';
import type { Both } from '../game/types';
import { V, allSteps, save } from '../play/play';
const ROWS = stageRows(page);
const BY_PREFIX = new Map(ROWS.flatMap(r => r.prefixes.map(p => [p, r.n] as const)));
/** What only the stages know, handed over by main.ts, as shared code imports no stage. */
export interface Sources {
  /** The words of the village (0) and of the doors, whose steps are made only when they are played. */
  early: Record<number, () => readonly string[]>;
  titleOfStep: (step: string) => Both | undefined;
}
let from: Sources = { early: {}, titleOfStep: () => undefined };
export function plugStages(sources: Sources): void { from = sources; }

export const stageOfStep = (step: string): number | undefined => BY_PREFIX.get(prefixOf(step));

export interface Stage { n: number; name: Both; ids: Set<string> }

/** Every stage the player has reached, with the ids of its words. A word no list has is left out, never a crash. */
export function stagesSoFar(): Stage[] {
  const words = new Map<number, Set<string>>(), names = new Map<number, Both>();
  const add = (n: number, keys: readonly string[]): void => {
    const set = words.get(n) ?? words.set(n, new Set()).get(n)!;
    for (const k of keys) { const w = book.find(k); if (w) set.add(w.id); }
  };
  for (const [n, f] of Object.entries(from.early)) add(Number(n), f());
  for (const [id, s] of allSteps()) {
    const n = stageOfStep(id);
    if (n === undefined) continue;
    const t = from.titleOfStep(id);
    if (t) names.set(n, t);
    add(n, s.words ?? []);
  }
  return [...words.keys()].sort((a, b) => a - b).filter(n => reached(n, save.at, stageOfStep)).map(n => {
    const door = doors.doors[n - 1], row = ROWS.find(r => r.n === n);
    const name = n === 0 ? V('Quảng trường làng', 'The Village Square') : n <= 7 && door ? V(door.vi, door.en) : names.get(n) ?? V(row?.title ?? '', row?.title ?? '');
    return { n, name, ids: words.get(n)! };
  });
}
