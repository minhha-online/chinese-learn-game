// Which words to write from memory: all of them, the ones not known yet, a few, or the player's own pick.
import { book } from '../content/content';
import { filtered, noFilter } from '../game/collection';
import { deal, unsure } from '../game/flashcards';
import { drawn } from '../play/panel';
import { T, V, save, today } from '../play/play';
import { dialog, el, esc, own } from './ui';

/** How many words a quick go at writing asks. */
export const FEW = 10;

export interface Choosing {
  head: (title: string) => HTMLElement;
  /** Back to the page this one was opened from. */
  back: () => void;
  /** Starts writing exactly these words. */
  start: (ids: readonly string[]) => void;
}

const TITLE = V('Viết từ trí nhớ', 'Write from memory');
/** The words picked by hand, kept until the page is loaded again. */
const picked = new Set<string>();

/** Asks which of these words to write. ids: words that can be written. */
export function chooseWriting(ids: readonly string[], o: Choosing): void {
  const body = el('div', '', { className: 'one setup' }), weak = unsure(ids, save);
  const way = (name: string, label: string, press: () => void, hot = false): void => { const b = own(esc(label), press, hot ? 'hot' : ''); b.dataset.write = name; body.append(b); };
  body.append(el('p', esc(T(V('Bạn muốn viết những từ nào?', 'Which words do you want to write?'))), { className: 'm' }));
  way('all', `${T(V('Viết tất cả', 'Write them all'))} (${ids.length})`, () => o.start(deal(ids, save)), true);
  if (weak.length) way('unsure', `${T(V('Chỉ từ chưa thuộc', 'Only words not known yet'))} (${weak.length})`, () => o.start(deal(weak, save)));
  if (ids.length > FEW) way('few', T(V(`Nhanh ${FEW} từ`, `Quick ${FEW}`)), () => o.start(deal(ids, save, FEW)));
  way('pick', T(V('Tự chọn từ', 'Choose the words myself')), () => pick(ids, o));
  body.append(el('p', esc(T(V('Viết hết một lượt, rồi viết lại riêng những từ sai hoặc phải xem gợi ý.', 'Write every word once, then write again only the ones you missed or needed a hint for.'))), { className: 'note' }),
    own(esc(T(V('Quay lại', 'Back'))), o.back));
  dialog.replaceChildren(o.head(T(TITLE)), body);
  dialog.querySelector<HTMLElement>('.hot')?.focus();
}

/** The list to pick words from; a search narrows what is shown and never drops a pick. */
function pick(ids: readonly string[], o: Choosing): void {
  const words = ids.map(id => book.byId.get(id)!), list = el('ul', '', { className: 'words pick' });
  let shown = words;
  const chosen = (): string[] => ids.filter(id => picked.has(id));
  const go = own('', () => o.start(chosen()), 'hot go');
  const count = (): void => { const n = chosen().length; go.textContent = `${T(V('Viết các từ đã chọn', 'Write the chosen words'))} (${n})`; go.disabled = !n; };
  const fill = (): void => {
    shown = filtered(words, save, { ...noFilter(), query: search.value }, today(), null);
    list.replaceChildren(...shown.map(w => {
      const b = own(`<b lang="zh">${drawn(w.hanzi)}</b><span class="p">${esc(w.pinyin)}</span><span class="m">${esc(T(w.meaning))}</span>`, () => {
        if (!picked.delete(w.id)) picked.add(w.id);
        b.setAttribute('aria-pressed', String(picked.has(w.id))); count();
      }, 'word');
      b.dataset.pick = w.id; b.setAttribute('aria-pressed', String(picked.has(w.id)));
      const li = el('li'); li.append(b);
      return li;
    }));
    count();
  };
  const search = el('input', '', { type: 'search', placeholder: T(V('Tìm: chữ Hán, pinyin hoặc nghĩa', 'Search: hanzi, pinyin or meaning')), autocomplete: 'off', oninput: fill });
  search.setAttribute('aria-label', T(V('Tìm từ', 'Search words')));
  const tools = el('div', '', { className: 'tools' });
  tools.append(search, own(esc(T(V('Chọn hết', 'Select all'))), () => { for (const w of shown) picked.add(w.id); fill(); }, 'every'),
    own(esc(T(V('Bỏ chọn', 'Clear'))), () => { for (const w of shown) picked.delete(w.id); fill(); }, 'none'),
    own(esc(T(V('Quay lại', 'Back'))), () => chooseWriting(ids, o)));
  dialog.replaceChildren(o.head(T(V('Tự chọn từ', 'Choose words'))), tools, list, go);
  fill();
  list.querySelector<HTMLElement>('button')?.focus();
}
