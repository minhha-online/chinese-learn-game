// One puzzle played through its prompts (docs/upgrades/learning.md, U03). Pure: the page is view.ts.
import { makeRng, shuffle } from '../../game/math';
import { evaluate, type GrammarEvent, type Result } from './evaluate';
import { PATTERNS, TILES, needsOf, type Prompt, type Puzzle } from './puzzles';

export interface Step { prompt: Prompt; at: number; of: number; offered: readonly string[]; said: string[]; hinted: boolean; result: Result | null; done: boolean }
export interface Session {
  readonly step: Step;
  /** Puts an offered tile at the end of the sentence; takes the one at a place out again. */
  add(offered: number): void;
  remove(at: number): void;
  hint(): void;
  check(): void;
  /** Goes on after an intro or a right answer; takes the sentence apart after a wrong one. */
  next(): void;
}

export function startPuzzle(puzzle: Puzzle, o: { met: ReadonlySet<string>; seed: number; day: number; emit: (e: GrammarEvent) => void }): Session | { unavailable: string[] } {
  const missing = [...new Set(puzzle.prompts.flatMap(p => needsOf(puzzle, p)))].filter(id => !o.met.has(id));
  // Unknown words are taught first, or something else is offered: they are never counted against the grammar.
  if (missing.length) return { unavailable: missing };
  const rng = makeRng(o.seed);
  let i = 0, offered: string[] = [], used: number[] = [], hinted = false, result: Result | null = null, done = false, answered = false;
  const open = (): void => { offered = shuffle(puzzle.prompts[i].offered, rng); used = []; result = null; answered = false; hinted = puzzle.prompts[i].stage === 'guided'; };
  open();
  const passed = (): boolean => !!result && (result.verdict === 'accepted' || result.verdict === 'guided');
  return {
    get step() { return { prompt: puzzle.prompts[i], at: i + 1, of: puzzle.prompts.length, offered, said: used.map(k => offered[k]), hinted, result, done }; },
    add(k) { if (!done && !result && offered[k] !== undefined && !used.includes(k)) used = [...used, k]; },
    remove(at) { if (!done && !result) used = used.filter((_, j) => j !== at); },
    hint() { if (!done && !result) hinted = true; },
    check() {
      if (done || result) return;
      const prompt = puzzle.prompts[i], pattern = PATTERNS[puzzle.id];
      const got = evaluate(used.map(k => offered[k]), { pattern, intent: prompt.intent, stage: prompt.stage, tiles: TILES, needs: needsOf(puzzle, prompt), met: o.met, helped: hinted && prompt.stage !== 'guided' });
      if (!got) return;
      result = got;
      // Only the first answer to a prompt says anything; a retry after the explanation does not.
      if (!answered) o.emit({ pattern: pattern.id, action: puzzle.action, prompt: prompt.id, day: o.day, result: got });
      answered = true;
    },
    next() {
      if (done || !result) return;
      if (!passed()) { used = []; result = null; hinted = true; return; }
      if (i + 1 >= puzzle.prompts.length) { done = true; return; }
      i++; open();
    },
  };
}
