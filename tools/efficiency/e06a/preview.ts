// A page to try E06A on its own: npx vite --host 127.0.0.1, then /tools/efficiency/e06a/index.html. No part of the game.
import '../../../src/efficiency/e06a/help.css';
import { helpScreen, type Scene } from '../../../src/efficiency/e06a/view';
import SCENES from './scenes.json';

const form = document.querySelector<HTMLFormElement>('#controls')!;
const field = (name: string): HTMLSelectElement => form.elements.namedItem(name) as HTMLSelectElement;
const screen = helpScreen(document.querySelector<HTMLElement>('#stage')!);
const show = (): void => {
  screen.player(field('player').value);
  const id = field('scene').value;
  screen.show((SCENES as Record<string, Scene>)[id], id, field('lang').value as 'vi' | 'en');
};
Object.assign(window, { e06a: screen });
form.addEventListener('change', show);
show();
