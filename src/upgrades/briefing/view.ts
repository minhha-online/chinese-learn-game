// The briefing on screen. One main button, the rest small; taps are debounced, an older route is never shown again, and focus
// goes back where it was.
import './briefing.css';
import { view, type Action, type Input, type Lang } from './state';

export const DEBOUNCE = 600;
export interface Briefing {
  /** False when the input is older than what is shown. */
  update(input: Input): boolean;
  /** The caller could not do what was asked: the buttons work again at once. */
  reject(): void;
  dispose(): void;
}
export function mountBriefing(parent: HTMLElement, o: { lang: Lang; onIntent: (a: Action) => void; now?: () => number; focus?: boolean }): Briefing {
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text = ''): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
  const now = o.now ?? (() => performance.now());
  const from = document.activeElement as HTMLElement | null;
  const root = el('section', 'u08');
  parent.append(root);
  let version = -Infinity, until = 0, gone = false;
  const back = (): void => { if (from?.isConnected) from.focus(); };
  const button = (a: Action, cls: string): HTMLButtonElement => {
    const b = el('button', cls, a.label);
    b.type = 'button'; b.dataset.intent = a.intent;
    b.addEventListener('click', () => {
      if (now() < until) return;
      until = now() + DEBOUNCE;
      if (a.intent === 'stop') { root.hidden = true; back(); }
      o.onIntent(a);
    });
    return b;
  };
  return {
    update(input) {
      if (gone || input.version < version) return false;
      const news = input.version !== version;
      version = input.version;
      if (news) until = 0;
      const v = view(input, o.lang), held = root.contains(document.activeElement);
      root.hidden = v.kind === 'hidden' || v.kind === 'loading';
      root.dataset.kind = v.kind;
      root.setAttribute('aria-label', v.title);
      const title = el('h2', 'title', v.title), list = el('ul', 'lines'), row = el('div', 'others');
      title.setAttribute('role', 'status');
      for (const text of v.lines) list.append(el('li', '', text));
      for (const a of v.secondary) row.append(button(a, 'other'));
      const primary = v.primary ? button(v.primary, 'primary') : null;
      root.replaceChildren(title, list, ...primary ? [primary] : [], row);
      if (root.hidden) { if (held) back(); } else if (held || o.focus) primary?.focus();
      return true;
    },
    reject() { until = 0; },
    dispose() { if (gone) return; gone = true; const held = root.contains(document.activeElement); root.remove(); if (held) back(); },
  };
}
