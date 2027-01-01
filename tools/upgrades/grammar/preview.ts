// A page to try U03 on its own: npx vite --host 127.0.0.1, then /tools/upgrades/grammar/index.html. No part of the game, and it saves nothing.
import '../../../src/fonts.css';
import { summarize, type GrammarEvent } from '../../../src/upgrades/grammar/evaluate';
import { PUZZLES, TILES } from '../../../src/upgrades/grammar/puzzles';
import { startPuzzle } from '../../../src/upgrades/grammar/session';
import { showPuzzle } from '../../../src/upgrades/grammar/view';

const form = document.querySelector<HTMLFormElement>('#controls')!, stage = document.querySelector<HTMLElement>('#stage')!, result = document.querySelector<HTMLElement>('#result')!;
const field = (name: string): string => (form.elements.namedItem(name) as HTMLSelectElement).value;
const events: GrammarEvent[] = [];
let away = (): void => {}, seed = 0;
Object.assign(window, { u03: { events, leave: () => away() } });
form.addEventListener('submit', e => {
  e.preventDefault();
  away();
  const puzzle = PUZZLES.find(p => p.id === field('puzzle'))!, met = new Set(Object.values(TILES).flatMap(t => t.words));
  const session = startPuzzle(puzzle, { met, seed: ++seed, day: 100, emit: x => { events.push(x); result.textContent = JSON.stringify(summarize(events), null, 1); } });
  if ('unavailable' in session) { result.textContent = session.unavailable.join(); return; }
  away = showPuzzle(stage, session, { puzzle, locale: field('lang') as 'vi' | 'en', end: how => { stage.dataset.end = how; } });
});
