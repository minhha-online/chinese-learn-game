// E06A: a line of talk with its help, on a page. What is hidden is not in the page at all.
import { help, type Help, type LineType, type Mode } from './help';

export interface Line { zh: string; py: string; vi: string; en: string }
export interface Scene { line: Line; lineType: LineType; baseHelp: Help; testRestrictions: { noPinyin?: boolean; noMeaning?: boolean } }

const WORDS = {
  modes: { auto: { vi: 'Như thường lệ', en: 'Automatic' }, pinyin: { vi: 'Chữ Hán và pinyin', en: 'Chinese and pinyin' }, chinese: { vi: 'Chỉ chữ Hán', en: 'Chinese only' } },
  reveal: { vi: 'Xem trợ giúp', en: 'Show help' },
  back: { vi: 'Trở lại như thường lệ · Back to automatic', en: 'Back to automatic · Trở lại như thường lệ' },
};

export interface Screen {
  /** A new line, or the same one in another language: a reveal stays only for the same line. */
  show(scene: Scene, id: string, locale: 'vi' | 'en'): void;
  /** Whose screen it is: another player starts in automatic with nothing revealed. */
  player(id: string): void;
  readonly assisted: boolean;
  readonly mode: Mode;
}

export function helpScreen(root: HTMLElement): Screen {
  let mode: Mode = 'auto', revealed = false, current: { scene: Scene; id: string; locale: 'vi' | 'en' } | null = null, who = '', assisted = false;
  const el = (tag: string, text: string, cls = ''): HTMLElement => Object.assign(document.createElement(tag), { textContent: text, className: cls });
  const button = (cls: string, text: string, act: () => void): HTMLElement => {
    const b = el('button', text, cls) as HTMLButtonElement;
    b.type = 'button';
    b.addEventListener('click', () => { act(); paint(); });
    return b;
  };
  const paint = (): void => {
    if (!current) return;
    const { scene, locale } = current, out = help({ ...scene, mode, revealed, locale });
    assisted = out.assisted;
    const box = el('div', '', 'e06'), zh = el('p', scene.line.zh, 'e06-zh');
    zh.lang = 'zh-CN';
    box.append(zh);
    if (out.showPinyin) box.append(el('p', scene.line.py, 'e06-py'));
    if (out.showMeaning) box.append(el('p', scene.line[locale], 'e06-mean'));
    if (out.canReveal) box.append(button('e06-reveal', WORDS.reveal[locale], () => { revealed = true; }));
    const modes = el('div', '', 'e06-modes');
    for (const m of Object.keys(WORDS.modes) as Mode[]) {
      const b = button('e06-mode', WORDS.modes[m][locale], () => { mode = m; revealed = false; });
      b.dataset.mode = m;
      b.setAttribute('aria-pressed', String(mode === m));
      modes.append(b);
    }
    box.append(modes);
    if (mode !== 'auto') box.append(button('e06-back', WORDS.back[locale], () => { mode = 'auto'; revealed = false; }));
    root.replaceChildren(box);
  };
  return {
    show: (scene, id, locale) => { if (current?.id !== id) revealed = false; current = { scene, id, locale }; paint(); },
    player: id => { if (id !== who) { who = id; mode = 'auto'; revealed = false; paint(); } },
    get assisted() { return assisted; },
    get mode() { return mode; },
  };
}
