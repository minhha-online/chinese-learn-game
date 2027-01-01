// A page to try E04A on its own: npx vite --host 127.0.0.1, then /tools/efficiency/e04a/index.html. No part of the game.
import '../../../src/efficiency/e04a/talk.css';
import { type Graph, type State } from '../../../src/efficiency/e04a/talk';
import { showTalk } from '../../../src/efficiency/e04a/view';
import SHOP from './shop.json';

const form = document.querySelector<HTMLFormElement>('#controls')!, stage = document.querySelector<HTMLElement>('#stage')!, out = document.querySelector<HTMLElement>('#result')!;
const lang = form.elements.namedItem('lang') as HTMLSelectElement, results: State[] = [];
const show = (): void => {
  out.textContent = '';
  showTalk(stage, SHOP as Graph, { locale: lang.value as 'vi' | 'en', done: s => { results.push(s); out.textContent = JSON.stringify(s); } });
};
Object.assign(window, { e04a: { results } });
form.addEventListener('change', show);
show();
