// The explanation panel. Plain text only; the owner of the activity pauses, records help, replays and resumes.
import './guide.css';
import type { Both } from './content';
import type { Answer } from './select';

export interface Calls {
  /** The same question again at the expanded level. */
  expand: () => void;
  replay: (zh: string) => void;
  tryAgain: () => void;
  /** Record that help is given, then ask again with assisted: true. */
  askHelp: () => void;
  dismiss: () => void;
}
const LABELS: Record<'expand' | 'replay' | 'try_again' | 'dismiss' | 'ask_help', Both> = {
  expand: { vi: 'Nói kỹ hơn', en: 'Tell me more' }, replay: { vi: 'Nghe lại', en: 'Hear it' }, try_again: { vi: 'Thử lại', en: 'Try again' },
  dismiss: { vi: 'Đóng', en: 'Close' }, ask_help: { vi: 'Xem giải thích', en: 'Show the explanation' },
};

/** Draws the answer into parent, in place of what was there. null clears it. */
export function showGuide(parent: HTMLElement, a: Answer | null, lang: keyof Both, calls: Calls): void {
  parent.querySelector('.u12')?.remove();
  if (!a) return;
  const el = (tag: string, cls: string, text = ''): HTMLElement => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
  const box = el('aside', 'u12');
  box.dataset.kind = a.kind;
  const text = el('p', 'text', a.text);
  text.setAttribute('role', 'status');
  box.append(text);
  if (a.example) { const zh = el('p', 'zh', a.example.zh); zh.lang = 'zh'; box.append(zh, el('p', 'meaning', a.example.text)); }
  const row = el('div', 'row');
  const button = (name: keyof typeof LABELS, go: () => void): void => {
    const b = el('button', name, LABELS[name][lang]) as HTMLButtonElement;
    b.type = 'button';
    b.addEventListener('click', go);
    row.append(b);
  };
  const close = (): void => { box.remove(); calls.dismiss(); };
  if (a.kind === 'ask_help') button('ask_help', calls.askHelp);
  if (a.actions.includes('expand')) button('expand', calls.expand);
  if (a.actions.includes('replay')) button('replay', () => calls.replay(a.example!.zh));
  if (a.actions.includes('try_again')) button('try_again', () => { box.remove(); calls.tryAgain(); });
  button('dismiss', close);
  box.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  box.append(row);
  parent.append(box);
}
