// A speech bubble that can be closed at once. Everything is set as plain text.
import './dialogue.css';
import type { Greeting } from './select';

const NAMES = { villager: { vi: 'Dân làng', en: 'Villager' }, merchant: { vi: 'Người bán hàng', en: 'Merchant' }, guide: { vi: 'Người dẫn đường', en: 'Guide' }, seller: { vi: 'Bà bán trà', en: 'Tea seller' } };
const CLOSE = { vi: 'Đóng', en: 'Close' };

export function showGreeting(parent: HTMLElement, g: Greeting, lang: 'vi' | 'en', closed: () => void = () => {}): () => void {
  const part = (tag: string, cls: string, text: string): HTMLElement => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
  const box = part('aside', 'u06', '');
  box.setAttribute('role', 'status');
  const zh = part('p', 'zh', g.zh); zh.lang = 'zh';
  const close = part('button', 'close', CLOSE[lang]) as HTMLButtonElement;
  close.type = 'button';
  const done = (): void => { if (!box.isConnected) return; box.remove(); removeEventListener('keydown', key); closed(); };
  const key = (e: KeyboardEvent): void => { if (e.key === 'Escape') done(); };
  close.addEventListener('click', done);
  addEventListener('keydown', key);
  box.append(part('p', 'who', NAMES[g.speaker][lang]), zh, part('p', 'meaning', g.text[lang]), close);
  parent.append(box);
  return done;
}
