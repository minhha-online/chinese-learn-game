// A page to try E07A on its own: npx vite --host 127.0.0.1, then /tools/efficiency/e07a/index.html. No part of the game.
import '../../../src/efficiency/e07a/quest.css';
import { type State, type World } from '../../../src/efficiency/e07a/quest';
import { showQuest } from '../../../src/efficiency/e07a/view';
import WORLD from './world.json';

const form = document.querySelector<HTMLFormElement>('#controls')!;
const field = (name: string): HTMLSelectElement => form.elements.namedItem(name) as HTMLSelectElement;
const seen: State[] = [];
Object.assign(window, { e07a: { seen } });
const show = (): void => {
  const world: World = field('who').value === 'ready' ? WORLD : { ...WORLD, completedStages: [], knownIds: [] };
  showQuest(document.querySelector<HTMLElement>('#stage')!, world, { locale: field('lang').value as 'vi' | 'en', changed: s => { seen.push(s); } });
};
form.addEventListener('change', show);
show();
