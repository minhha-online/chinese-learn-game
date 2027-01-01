// A page to try E03A on its own: npx vite --host 127.0.0.1, then /tools/efficiency/e03a/index.html. No part of the game.
import '../../../src/efficiency/e03a/hanviet.css';
import { available, type Item, type State } from '../../../src/efficiency/e03a/hanviet';
import { showHanViet } from '../../../src/efficiency/e03a/view';
import ITEMS from './items.json';

const form = document.querySelector<HTMLFormElement>('#controls')!, stage = document.querySelector<HTMLElement>('#stage')!, out = document.querySelector<HTMLElement>('#result')!;
const pick = form.elements.namedItem('word') as HTMLSelectElement, lang = form.elements.namedItem('lang') as HTMLSelectElement;
const items = (ITEMS as Partial<Item>[]).filter(x => available(x)) as Item[], results: State[] = [];
for (const i of items) pick.add(new Option(i.hanzi, i.wordId));
const show = (): void => {
  out.textContent = '';
  showHanViet(stage, items.find(i => i.wordId === pick.value)!, { locale: lang.value as 'vi' | 'en', done: s => { results.push(s); out.textContent = JSON.stringify(s); } });
};
Object.assign(window, { e03a: { results } });
form.addEventListener('change', show);
show();
