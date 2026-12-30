// The notebook: what the suspects said, in Chinese, always in sight while the player thinks. Tap a line to hear it again.
import type { Both } from '../game/types';
import { T, save } from './play';
import { drawn } from './panel';

/** One line of the notebook: who said it, and what. */
export interface Note { id: string; who: Both; zh: string }
const box = document.createElement('div'); box.id = 'notes'; box.hidden = true; document.body.append(box);
const style = document.createElement('style');
style.textContent = `#notes { position: fixed; z-index: 2; left: 10px; top: 62px; max-width: min(370px, calc(100% - 20px)); padding: 7px 10px 8px; background: #fff4d2; color: #3a0c16; border: 2px solid var(--gold); border-radius: 9px; font-size: 16px; line-height: 1.25; }
#notes[hidden] { display: none; } #notes b { display: block; font-size: 14px; color: #8a2a1a; } #notes button { all: unset; box-sizing: border-box; display: block; width: 100%; padding: 2px 0; cursor: pointer; } #notes button:focus-visible { outline: 2px solid #c32738; }
#notes i { font-style: normal; color: #8a5a2a; margin-right: 5px; } #notes .hz { width: 1.22em; height: 1.22em; vertical-align: -.24em; fill: #3a0c16; } #notes .new { background: #ffe08a; border-radius: 5px; }
@media (max-width: 640px) { #notes { top: 64px; padding: 4px 8px 5px; font-size: 14px; line-height: 1.15; } #notes b { display: none; } #notes button { padding: 1px 0; } #notes.fold button:not(.last) { display: none; } }`;
document.head.append(style);

let painted = '';
/** Shows the notebook, or hides it when there is nothing to show. fresh: the line found last. fold: on a phone, only that line. */
export function showNotes(title: Both, list: readonly Note[] | null, hear: (n: Note) => void, fresh?: string, fold = false): void {
  box.className = fold ? 'fold' : '';
  const key = list ? save.lang + title.vi + list.map(n => n.id).join() + fresh : ''; if (key === painted) return; painted = key;
  box.hidden = !list; box.replaceChildren(); if (!list) return;
  const head = document.createElement('b'); head.textContent = T(title); box.append(head);
  for (const n of list) { const b = document.createElement('button'); b.innerHTML = `<i>${T(n.who)}:</i>${drawn(n.zh)}`; if (n.id === fresh || !list.some(o => o.id === fresh) && n === list.at(-1)) b.className = n.id === fresh ? 'new last' : 'last'; b.onclick = () => { hear(n); b.blur(); }; box.append(b); }
}
