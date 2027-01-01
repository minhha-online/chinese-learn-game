// E03A: the exercise on a page. Buttons only, so taps and the keyboard both work.
import { choose, next, showMe, skip, start, type Choice, type Item, type State } from './hanviet';

const WORDS = {
  guess: { vi: 'Từ này đọc theo âm Hán Việt là gì?', en: '' },
  unsure: { vi: 'Chưa biết', en: 'Not sure' },
  pinyin: { vi: 'Tiếng Trung (pinyin)', en: 'Mandarin (pinyin)' },
  hanViet: { vi: 'Âm Hán Việt', en: 'Sino-Vietnamese reading' },
  today: { vi: 'Tiếng Việt thường nói', en: 'Meaning' },
  same: { vi: 'Nghĩa giống âm Hán Việt.', en: '' },
  near: { vi: 'Nghĩa gần với âm Hán Việt.', en: '' },
  misleading: { vi: 'Cẩn thận: nghĩa khác với âm Hán Việt!', en: '' },
  ask: { vi: 'Vậy từ này nghĩa là gì?', en: '' },
  right: { vi: 'Đúng rồi!', en: 'Right!' },
  notYet: { vi: 'Chưa đúng, thử lại.', en: 'Not yet, try again.' },
  guessed: { vi: 'Bạn đoán đúng!', en: '' },
  missed: { vi: 'Chưa đúng. Xem âm bên dưới.', en: '' },
  on: { vi: 'Tiếp', en: 'Next' },
  skip: { vi: 'Bỏ qua', en: 'Skip' },
  done: { vi: 'Xong.', en: 'Done.' },
};

/** Shows the exercise in root. done is told how it ended. Returns a way to take it down. */
export function showHanViet(root: HTMLElement, item: Item, o: { locale: 'vi' | 'en'; done?: (s: State) => void }): () => void {
  const T = (w: { vi: string; en: string }): string => w[o.locale];
  let state = start(o.locale), told = false;
  const box = document.createElement('div');
  box.className = 'e03';
  const el = (tag: string, text: string, cls = ''): HTMLElement => Object.assign(document.createElement(tag), { textContent: text, className: cls });
  const button = (cls: string, text: string, act: () => State): HTMLButtonElement => {
    const b = el('button', text, cls) as HTMLButtonElement;
    b.type = 'button';
    b.addEventListener('click', () => { state = act(); paint(); });
    return b;
  };
  const options = (list: readonly Choice[]): HTMLElement => {
    const wrap = el('div', '', 'e03-choices');
    for (const c of list) {
      const b = button('e03-choice', c.text, () => choose(item, state, c.id));
      b.dataset.choice = c.id;
      b.setAttribute('aria-pressed', String(state.selectedId === c.id));
      wrap.append(b);
    }
    return wrap;
  };
  const paint = (): void => {
    const word = el('p', item.hanzi, 'e03-hanzi'), said = el('p', '', 'e03-said');
    word.lang = 'zh-CN';
    said.setAttribute('role', 'status');
    const parts: HTMLElement[] = [word];
    if (state.step === 'match') parts.push(el('p', T(WORDS.guess)), options(item.choices.match), button('e03-unsure', T(WORDS.unsure), () => showMe(state)));
    if (state.step === 'reveal' || state.step === 'check') {
      const list = el('dl', '');
      for (const [key, value] of [['pinyin', item.pinyin], ['hanViet', item.hanViet], ['today', item.meaning[o.locale]]] as const) {
        const term = el('dt', T(WORDS[key])), fact = el('dd', value);
        fact.dataset.field = key;
        // In the check the meaning is the question.
        if (!(state.step === 'check' && key === 'today')) list.append(term, fact);
      }
      parts.push(list);
    }
    if (state.step === 'reveal') {
      if (o.locale === 'vi') parts.push(el('p', T(WORDS[item.relation]), 'e03-relation'));
      said.textContent = state.feedback === 'right' ? T(WORDS.guessed) : state.feedback === 'not-yet' ? T(WORDS.missed) : '';
      parts.push(button('e03-next', T(WORDS.on), () => next(state)));
    }
    if (state.step === 'check') {
      parts.push(el('p', T(WORDS.ask)), options(item.choices.meaning));
      said.textContent = state.feedback === 'right' ? T(WORDS.right) : state.feedback === 'not-yet' ? T(WORDS.notYet) : '';
      if (state.feedback === 'right') parts.push(button('e03-next', T(WORDS.on), () => next(state)));
    }
    if (state.step === 'done') said.textContent = T(WORDS.done);
    parts.push(said);
    if (state.step !== 'done') parts.push(button('e03-skip', T(WORDS.skip), () => skip(state)));
    box.replaceChildren(...parts);
    box.querySelector<HTMLElement>('button')?.focus();
    if (state.step === 'done' && !told) { told = true; o.done?.(state); }
  };
  root.replaceChildren(box);
  paint();
  return () => { root.replaceChildren(); };
}
