// A page to try U02 on its own: npx vite --host 127.0.0.1, then /tools/upgrades/recall/index.html. No part of the game, and it saves nothing.
import '../../../src/fonts.css';
import { chips, chipText, tally } from '../../../src/upgrades/recall/evidence';
import { startExercise, type Outcome } from '../../../src/upgrades/recall/exercise';
import { ITEMS } from '../../../src/upgrades/recall/items';
import { showExercise } from '../../../src/upgrades/recall/view';
import { TODAY, lin } from '../../../tests/unit/upgrades/recall/fixtures';

const CLIPS = import.meta.glob<string>('../../../assets/audio/voice/hsk1_0{193,252}_ex.mp3', { query: '?url', import: 'default', eager: true });
const form = document.querySelector<HTMLFormElement>('#controls')!, stage = document.querySelector<HTMLElement>('#stage')!;
const list = document.querySelector<HTMLElement>('#chips')!, result = document.querySelector<HTMLElement>('#result')!;
const field = <T extends HTMLElement>(name: string): T => form.elements.namedItem(name) as unknown as T;
const pick = field<HTMLSelectElement>('item'), muted = field<HTMLInputElement>('muted');
for (const i of ITEMS) pick.add(new Option(i.id, i.id));

// Lin, a made-up learner, and what is answered here on top of it.
let evidence = lin(), away = (): void => {}, n = 0;
const outcomes: Outcome[] = [];
const show = (): void => {
  const word = ITEMS.find(i => i.id === pick.value)!.word, locale = field<HTMLSelectElement>('lang').value as 'vi' | 'en';
  list.replaceChildren(...chips(evidence, word, (field<HTMLSelectElement>('goal').value || null) as never).map(c => Object.assign(document.createElement('li'), { textContent: chipText(c, TODAY, locale) })));
  result.textContent = JSON.stringify(outcomes);
};
Object.assign(window, { u02: { outcomes, leave: () => away() } });
form.addEventListener('change', show);
show();

form.addEventListener('submit', e => {
  e.preventDefault();
  away();
  const item = ITEMS.find(i => i.id === pick.value)!;
  const exercise = startExercise(item, { audio: !muted.checked, typing: field<HTMLInputElement>('typing').checked }, {
    seed: ++n, day: TODAY, emit: x => { outcomes.push(x); evidence = tally(evidence, x, { event: `p${n}`, question: `p${n}`, at: Date.now() }); show(); },
  });
  show();
  away = showExercise(stage, exercise, {
    item, locale: field<HTMLSelectElement>('lang').value as 'vi' | 'en', muted: () => muted.checked,
    // Played to the end of loading, so a missing or refused recording is reported.
    play: async () => {
      const url = Object.entries(CLIPS).find(([path]) => path.endsWith(`/${item.clip}.mp3`))?.[1];
      if (!url) return false;
      try { await new Audio(url).play(); return true; } catch { return false; }
    },
    end: how => { stage.dataset.end = how; },
  });
});
