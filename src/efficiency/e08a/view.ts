// E08A: the pages on a screen. The host gives the drawing and the sound; buttons only.
import { act, open, output, shelf, type Action, type Input, type State } from './reader';

const WORDS = {
  previous: { vi: 'Trang trước', en: 'Previous' },
  next: { vi: 'Trang sau', en: 'Next' },
  meaning: { vi: 'Nghĩa cả câu', en: 'What it means' },
  replay: { vi: 'Nghe', en: 'Listen' },
  close: { vi: 'Đóng sách', en: 'Close' },
  none: { vi: 'Chưa có trang nào. Hãy đi tiếp câu chuyện.', en: 'No pages yet. Go on with the story.' },
};

export interface Host {
  locale: 'vi' | 'en';
  /** The address of a drawing. */
  art: (name: string) => string;
  /** Plays a recording and calls done at its end. Returns a way to stop it. */
  play?: (name: string, done: () => void) => () => void;
  closed?: (s: State) => void;
}

/** Shows the book in root. keep holds the place for the session. Returns a way to take it down, which stops any sound. */
export function showBook(root: HTMLElement, input: Input, host: Host, keep: { page?: string | null } = {}): () => void {
  const T = (w: { vi: string; en: string }): string => w[host.locale];
  let state = open({ ...input, startPage: keep.page ?? input.startPage }), stop: (() => void) | null = null;
  const hush = (): void => { stop?.(); stop = null; };
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => Object.assign(document.createElement(tag), { textContent: text, className: cls });
  const button = (cls: string, text: string, action: Action): HTMLButtonElement => {
    const b = el('button', text, cls);
    b.type = 'button';
    b.addEventListener('click', () => take(action));
    return b;
  };
  const take = (action: Action): void => {
    const next = act(input, state, action);
    if (next === state) return;
    if (next.playbackState === 'stopped') hush();
    const started = action.type === 'replay' && next.playbackState === 'playing';
    state = next;
    if (state.open) keep.page = state.pageId;
    paint();
    if (started && host.play) {
      const page = shelf(input).find(p => p.pageId === state.pageId)!;
      hush();
      stop = host.play(page.playback!, () => take({ type: 'ended' }));
    }
    if (!state.open) { root.replaceChildren(); host.closed?.(state); }
  };
  const paint = (): void => {
    if (!state.open) {
      if (!shelf(input).length) root.replaceChildren(el('p', T(WORDS.none), 'e08-none'));
      return;
    }
    const focused = (document.activeElement as HTMLElement | null)?.dataset.key;
    const page = shelf(input).find(p => p.pageId === output(input, state).pageId)!;
    const box = el('div', '', 'e08'), art = el('img', '', 'e08-art'), line = el('p', '', 'e08-zh');
    art.src = host.art(page.art);
    art.alt = T(page.alt);
    line.lang = 'zh-CN';
    // The sentence as it is written, with each listed word a button inside it.
    let rest = page.zh;
    for (const w of page.words) {
      const at = rest.indexOf(w.text);
      if (at < 0) continue;
      const b = button('e08-word', w.text, { type: 'word', id: w.id });
      b.dataset.key = w.id;
      b.setAttribute('aria-pressed', String(state.revealState.wordId === w.id));
      line.append(rest.slice(0, at), b);
      rest = rest.slice(at + w.text.length);
    }
    line.append(rest);
    const note = el('p', '', 'e08-note'), word = page.words.find(w => w.id === state.revealState.wordId);
    note.setAttribute('role', 'status');
    note.textContent = word ? `${word.text} · ${word.py} · ${T(word.meaning)}` : '';
    box.append(art, line, note);
    if (state.revealState.meaning) box.append(el('p', T(page.meaning), 'e08-mean'));
    const row = el('div', '', 'e08-actions');
    const add = (key: 'previous' | 'next' | 'meaning' | 'replay' | 'close'): void => {
      const b = button(`e08-${key}`, T(WORDS[key]), { type: key });
      b.dataset.key = key;
      b.disabled = (key === 'previous' || key === 'next') && act(input, state, { type: key }) === state;
      row.append(b);
    };
    add('previous'); add('next'); add('meaning');
    if (input.capabilities.sound && page.playback && host.play) add('replay');
    add('close');
    box.append(row);
    root.replaceChildren(box);
    (box.querySelector<HTMLElement>(`[data-key="${focused}"]:not(:disabled)`) ?? box.querySelector<HTMLElement>('.e08-actions button:not(:disabled)'))?.focus();
  };
  paint();
  return () => { hush(); state = { ...state, open: false }; root.replaceChildren(); };
}
