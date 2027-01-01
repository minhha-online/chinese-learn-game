// A page to try E08A on its own: npx vite --host 127.0.0.1, then /tools/efficiency/e08a/index.html. No part of the game.
import '../../../src/efficiency/e08a/reader.css';
import { type Page } from '../../../src/efficiency/e08a/reader';
import { showBook } from '../../../src/efficiency/e08a/view';
import PAGES from './pages.json';

const form = document.querySelector<HTMLFormElement>('#controls')!;
const field = (name: string): HTMLSelectElement => form.elements.namedItem(name) as HTMLSelectElement;
const keep: { page?: string | null } = {}, log: string[] = [];
let down = (): void => { };
const show = (): void => {
  down();
  down = showBook(document.querySelector<HTMLElement>('#stage')!, { completedStages: field('done').value === '1' ? [1] : [], pages: PAGES as Page[], capabilities: { sound: true } }, {
    locale: field('lang').value as 'vi' | 'en',
    art: name => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 60"><rect width="100" height="60" fill="#cfe8ff"/><circle cx="${name === 'one' ? 30 : 60}" cy="35" r="10" fill="#d99a00"/></svg>`)}`,
    // No sound here: the log says what would have been played and stopped.
    play: name => { log.push(`play ${name}`); return () => log.push(`stop ${name}`); },
    closed: () => log.push('closed'),
  }, keep);
};
Object.assign(window, { e08a: { log, keep } });
form.addEventListener('change', show);
(form.elements.namedItem('openbook') as HTMLButtonElement).addEventListener('click', show);
show();
