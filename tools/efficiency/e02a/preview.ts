// A page to try E02A on its own: npx vite --host 127.0.0.1, then /tools/efficiency/e02a/index.html. No part of the game.
import lin from 'hanzi-writer-data/林.json';
import nan from 'hanzi-writer-data/男.json';
import guo from 'hanzi-writer-data/国.json';
import '../../../src/efficiency/e02a/puzzle.css';
import type { Puzzle, Result } from '../../../src/efficiency/e02a/puzzle';
import { showPuzzle } from '../../../src/efficiency/e02a/view';
import type { Strokes } from '../../../src/game/words';
import PUZZLES from './puzzles.json';

const data = (d: { strokes: string[]; medians: number[][][] }): Strokes => ({ s: d.strokes, m: d.medians as [number, number][][] });
const strokes: Record<string, Strokes> = { 林: data(lin), 男: data(nan), 国: data(guo) };
const form = document.querySelector<HTMLFormElement>('#controls')!, stage = document.querySelector<HTMLElement>('#stage')!, out = document.querySelector<HTMLElement>('#result')!;
const pick = form.elements.namedItem('puzzle') as HTMLSelectElement, lang = form.elements.namedItem('lang') as HTMLSelectElement;
const puzzles = PUZZLES as unknown as Puzzle[], results: Result[] = [];
for (const p of puzzles) pick.add(new Option(p.glyph));
const show = (): void => {
  out.textContent = '';
  showPuzzle(stage, puzzles.find(p => p.glyph === pick.value)!, { locale: lang.value as 'vi' | 'en', strokes, done: r => { results.push(r); out.textContent = JSON.stringify(r); } });
};
Object.assign(window, { e02a: { results } });
form.addEventListener('change', show);
show();
