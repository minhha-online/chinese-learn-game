// The account's window: what every account screen is drawn with. It knows nothing of the game, so it can ask before the game
// is loaded (src/boot.ts). Text is in the player's language, with a switch in the window.
import './account.css';
import type { Both } from '../game/types';

export const V = (vi: string, en: string): Both => ({ vi, en });
let lang: keyof Both = 'vi';
export const setLang = (l: keyof Both): void => { lang = l; };
export const T = (b: Both): string => b[lang];

export const make = <K extends keyof HTMLElementTagNameMap>(tag: K, o: Partial<HTMLElementTagNameMap[K]> = {}, ...inside: (Node | string)[]): HTMLElementTagNameMap[K] => {
  const e = Object.assign(document.createElement(tag), o);
  e.append(...inside);
  return e;
};
/** A button or a field keeps the keyboard to itself, so the game never takes its Enter or Space. */
export const own = <E extends HTMLElement>(e: E): E => { e.dataset.own = ''; return e; };
export const button = (text: Both, press: () => void, o: { hot?: boolean; id?: string } = {}): HTMLButtonElement =>
  own(make('button', { type: 'button', textContent: T(text), className: o.hot ? 'hot' : '', onclick: press, ...o.id ? { id: o.id } : {} }));
export const para = (text: Both, className = ''): HTMLParagraphElement => make('p', { textContent: T(text), className });

const dialog = own(make('dialog', { id: 'account' }));
dialog.setAttribute('aria-labelledby', 'accountTitle');
document.body.append(dialog);

export const accountOpen = (): boolean => dialog.open;
let onToggle: (open: boolean) => void = () => {};
/** The game stands still under the window. */
export const whileOpen = (f: (open: boolean) => void): void => { onToggle = f; if (dialog.open) f(true); };
/** Is this screen the one in the window? */
export const showing = (s: Screen): boolean => current === s;

export interface Screen {
  title: Both;
  /** Built anew at every drawing, so that the language switch reaches it. */
  body: () => Node[];
  /** Escape, or the close button, may leave it. Absent: a choice has to be made. */
  dismiss?: () => void;
}
let current: Screen | null = null;

export function paint(): void {
  if (!current) return;
  dialog.lang = lang;
  const head = make('header', {}, make('h2', { id: 'accountTitle', textContent: T(current.title) }),
    own(make('button', { type: 'button', className: 'lang', textContent: lang === 'vi' ? 'VI | en' : 'vi | EN', onclick: () => { lang = lang === 'vi' ? 'en' : 'vi'; paint(); } })));
  if (current.dismiss) head.append(button(V('Đóng', 'Close'), current.dismiss, { id: 'accountClose' }));
  // What is typed stays when the window is drawn anew.
  const typed = [...dialog.querySelectorAll('input')].map(i => [i.name, i.value]);
  dialog.replaceChildren(head, ...current.body());
  for (const [name, value] of typed) { const i = dialog.querySelector<HTMLInputElement>(`input[name="${name}"]`); if (i) i.value = value; }
}

export function show(screen: Screen): void {
  current = screen;
  paint();
  if (!dialog.open) { dialog.showModal(); onToggle(true); }
}
export function hide(): void { current = null; if (dialog.open) dialog.close(); }
dialog.addEventListener('cancel', e => { if (!current?.dismiss) e.preventDefault(); else current.dismiss(); });
dialog.addEventListener('close', () => {
  // The event comes a moment after the closing: by then the window may already be open again with the next screen.
  if (dialog.open) return;
  // A second Escape closes a window that may not be left: it opens again.
  if (current && !current.dismiss) { dialog.showModal(); return; }
  current = null; onToggle(false);
});

/** Asks and waits for one of the buttons. */
export function ask<K extends string>(title: Both, lines: Both[], choices: { key: K; text: Both; hot?: boolean }[]): Promise<K> {
  return new Promise(done => show({ title, body: () => [...lines.map(l => para(l)), make('div', { className: 'btns' }, ...choices.map(c => button(c.text, () => { hide(); done(c.key); }, { hot: c.hot, id: `account-${c.key}` })))] }));
}
