// My Words: the player's own words, in a window over the game. The story, the walk and every timer stand still while it is open.
import './book.css';
import LINES from '../../data/word_lines.json';
import { canHear, say, startAudio } from '../audio';
import { openActivity, wordActivities } from '../efficiency/i02/host';
import '../efficiency/i03/host';
import '../efficiency/i04/host';
import { about, book, hanVietOf, lineOf } from '../content/content';
import { collected, filtered, isDifficult, isDue, noFilter, star, type Filter } from '../game/collection';
import { queues } from '../game/review';
import type { Word } from '../game/words';
import { BOOK_ICON, PICTURES } from '../play/cards';
import { down, held, hit } from '../play/move';
import { drawn, onPaint } from '../play/panel';
import { T, V, g, q, save, step, store, today } from '../play/play';
import { journey } from './journey';
import { plugPractice, review, setUp } from './practice';
import { stagesSoFar, type Stage } from './stages';
import { dialog, el, esc, own } from './ui';


/** The open view: the list, or one word. only: the ids the list was asked for (a lesson's words). */
let filter: Filter = noFilter(), shown: string | null = null, only: ReadonlySet<string> | null = null, back: HTMLElement | null = null, stages: Stage[] = [], scroll = 0;

/** Is a test going on whose answer the book would give away? */
export const answerAtStake = (): boolean => {
  const s = g.scene === 'play' ? step() : undefined;
  return !!s && !q.done && !!s.words?.length && !s.teach && !!(s.kind || s.go || s.pad);
};
export const bookOpen = (): boolean => dialog.open;

/** Opens My Words. ids: only these words, as at the end of a lesson. */
export function openBook(ids?: readonly string[]): void {
  if (dialog.open) return;
  startAudio();
  back = document.activeElement as HTMLElement | null;
  filter = noFilter(); shown = null; scroll = 0; only = ids ? new Set(ids) : null;
  held.on = true; down.clear(); hit.clear();
  stages = stagesSoFar();
  dismissTip(true);
  dialog.showModal();
  paint();
}
dialog.addEventListener('close', () => {
  held.on = false; down.clear(); hit.clear();
  if (back && back !== document.body && back.isConnected) back.focus({ preventScroll: true });
});

const words = (): Word[] => collected(save, book.byId);
/** Opens straight on the review. */
export function openReview(): void { openBook(); if (!answerAtStake()) review(words().map(w => w.id), paint); }

function head(title: string, left?: HTMLButtonElement): HTMLElement {
  const h = el('header');
  if (left) h.append(left);
  h.append(el('h2', esc(title), { id: 'bookTitle' }), own(esc(T(V('Đóng', 'Close'))), () => dialog.close(), 'shut'));
  return h;
}

function paint(): void {
  dialog.lang = save.lang;
  if (answerAtStake()) {
    dialog.replaceChildren(head(T(V('Sổ từ của tôi', 'My Words'))), el('p', esc(T(V('Đang làm thử thách, nên sổ tạm giấu đáp án. Trả lời xong rồi mở lại nhé!', 'A test is on, so the book keeps its answers hidden. Open it again once you have answered!'))), { className: 'note' }));
    return;
  }
  if (shown) paintWord(book.byId.get(shown)!); else paintList();
}

plugPractice({ head: title => head(title) });

const toJourney = (): void => journey({ head, back: paint, view: n => { filter = noFilter(); filter.stage = n; only = null; paint(); } });

function paintList(): void {
  const all = words(), list = el('ul', '', { className: 'words' }), count = el('p', '', { className: 'count' });
  count.setAttribute('role', 'status');
  let listed: string[] = [];
  const practise = own(esc(T(V('Ôn thẻ các từ này', 'Practice these words'))), () => setUp(listed, paint), 'hot practise');
  const fill = (): void => {
    const inStage = filter.stage === null ? null : stages.find(s => s.n === filter.stage)?.ids ?? new Set<string>();
    const found = filtered(only ? all.filter(w => only!.has(w.id)) : all, save, filter, today(), inStage);
    listed = found.map(w => w.id); practise.hidden = !found.length;
    count.textContent = !all.length ? T(V('Sổ còn trống. Chơi tiếp, gặp chữ nào là chữ ấy tự vào sổ.', 'The book is empty still. Play on: every word you meet writes itself in here.'))
      : !found.length ? T(V('Không có chữ nào khớp.', 'No word matches.')) : `${found.length} ${T(V('từ', found.length === 1 ? 'word' : 'words'))}`;
    list.replaceChildren(...found.map(w => {
      const li = el('li'), starred = save.favorites.includes(w.id);
      const open = own(`<b lang="zh">${drawn(w.hanzi)}</b><span class="p">${esc(w.pinyin)}</span><span class="m">${esc(T(w.meaning))}</span>`, () => { scroll = list.scrollTop; shown = w.id; paint(); }, 'word');
      open.dataset.id = w.id;
      const s = own(starred ? '★' : '☆', () => { star(save, w.id); store(); fill(); list.querySelector<HTMLElement>(`[data-star="${w.id}"]`)?.focus(); }, 'star');
      s.dataset.star = w.id; s.setAttribute('aria-pressed', String(starred)); s.setAttribute('aria-label', `${T(V('Đánh dấu sao', 'Star'))} ${w.hanzi}`);
      li.append(open, s);
      return li;
    }));
  };
  const search = el('input', '', { type: 'search', value: filter.query, placeholder: T(V('Tìm: chữ Hán, pinyin hoặc nghĩa', 'Search: hanzi, pinyin or meaning')), autocomplete: 'off' });
  search.setAttribute('aria-label', T(V('Tìm từ', 'Search words')));
  search.oninput = () => { filter.query = search.value; fill(); };
  const chips = el('div', '', { className: 'chips' });
  for (const [key, label] of [['starred', V('★ Đã đánh sao', '★ Starred')], ['difficult', V('Hay sai', 'Difficult')], ['due', V('Đến hạn ôn', 'Due')], ['recent', V('Mới gặp', 'Recent')]] as const) {
    const b = own(esc(T(label)), () => { filter[key] = !filter[key]; b.setAttribute('aria-pressed', String(filter[key])); fill(); });
    b.setAttribute('aria-pressed', String(filter[key]));
    chips.append(b);
  }
  const met = new Set(all.map(w => w.id)), select = el('select');
  select.setAttribute('aria-label', T(V('Chặng', 'Stage')));
  select.append(el('option', esc(T(V('Mọi chặng', 'All stages'))), { value: '' }), ...stages.filter(s => [...s.ids].some(id => met.has(id))).map(s =>
    el('option', esc(`${s.n ? `${T(V('Chặng', 'Stage'))} ${s.n} · ` : ''}${T(s.name)}`), { value: String(s.n), selected: filter.stage === s.n })));
  select.onchange = () => { filter.stage = select.value === '' ? null : Number(select.value); note.hidden = filter.stage === null; fill(); };
  const note = el('p', esc(T(V('Các từ trong chặng này mà bạn đã gặp.', 'Words in this stage that you have met.'))), { className: 'note', hidden: filter.stage === null });
  const tools = el('div', '', { className: 'tools', hidden: !all.length });
  const levels = el('select');
  levels.setAttribute('aria-label', 'HSK');
  levels.append(el('option', esc(T(V('Mọi cấp HSK', 'All HSK levels'))), { value: '' }), ...[...new Set(all.map(w => w.hsk_level))].sort((a, b) => a - b).map(n => el('option', `HSK ${n}`, { value: String(n), selected: filter.hsk === n })));
  levels.onchange = () => { filter.hsk = levels.value === '' ? null : Number(levels.value); fill(); };
  tools.append(search, select, levels, chips);
  const rows: HTMLElement[] = [head(T(only ? V('Chữ của bài này', 'This lesson’s words') : V('Sổ từ của tôi', 'My Words'))), tools, note, count, practise, list];
  if (!only && all.length) rows.splice(1, 0, own(`${esc(T(V('Ôn tập', 'Review')))} (${queues(save, all.map(w => w.id), today()).due.length} ${esc(T(V('đến hạn', 'due')))})`, () => review(all.map(w => w.id), paint), 'toReview'));
  if (!only && all.length) rows.splice(1, 0, own(esc(T(V('Hành trình', 'Journey'))), toJourney, 'toJourney'));
  if (only) rows.splice(1, 0, own(esc(T(V('Xem cả sổ', 'See the whole book'))), () => { only = null; paint(); }, 'all'));
  dialog.replaceChildren(...rows);
  fill();
  list.scrollTop = scroll;
}

/** Says a word or its example by its recording, else by the device. */
function hear(box: HTMLElement, key: string, label: string): void {
  if (!canHear(key)) return;
  const normal = own(esc(label), () => say(key));
  box.append(normal);
  if (about(key)) box.append(own(esc(T(V('Chậm', 'Slowly'))), () => say(key, true)));
}

function paintWord(w: Word): void {
  const key = book.key(w), body = el('div', '', { className: 'one' }), hv = hanVietOf(w.hanzi);
  const backTo = own(esc(T(V('← Danh sách', '← List'))), () => { shown = null; paint(); dialog.querySelector<HTMLElement>(`[data-id="${w.id}"]`)?.focus(); }, 'backTo');
  body.append(el('div', drawn(w.hanzi), { className: 'big', lang: 'zh' }), el('div', esc(w.pinyin), { className: 'p' }), el('div', esc(T(w.meaning)), { className: 'm' }));
  if (save.lang === 'vi' && hv) body.append(el('div', `Hán Việt: ${esc(hv)}`, { className: 'v' }));
  const sound = el('div', '', { className: 'sound' });
  hear(sound, key, T(V('Nghe', 'Hear')));
  if (!sound.childElementCount) sound.append(el('p', esc(T(V('Chữ này chưa nghe được: tiếng đang tắt, hoặc máy không có giọng đọc.', 'No sound for this one: it is muted, or the device has no voice for it.'))), { className: 'note' }));
  const starred = save.favorites.includes(w.id);
  const s = own(starred ? `★ ${esc(T(V('Đã đánh sao', 'Starred')))}` : `☆ ${esc(T(V('Đánh sao', 'Star')))}`, () => { star(save, w.id); store(); paint(); dialog.querySelector<HTMLElement>('.sound .star')?.focus(); }, 'star');
  s.setAttribute('aria-pressed', String(starred));
  sound.append(s);
  body.append(sound, own(esc(T(V('Ôn thẻ từ này', 'Practice this word'))), () => setUp([w.id], paint), 'practise'));
  // I02: extra activities a word may have. Switched off unless asked for.
  for (const a of wordActivities(w, save.lang)) {
    const b = own(esc(T(a.label)), () => openActivity({ head, title: T(V('Sổ từ của tôi', 'My Words')), back: esc(T(V('← Quay lại', '← Back'))), lang: save.lang, mount: a.mount, restore: paint, focus: `[data-activity="${a.id}"]` }), 'activity');
    b.dataset.activity = a.id;
    body.append(b);
  }
  const flags = [isDifficult(save, w.id) ? T(V('Hay sai', 'Difficult')) : '', isDue(save, w.id, today()) ? T(V('Đến hạn ôn', 'Due')) : ''].filter(Boolean);
  if (flags.length) body.append(el('p', esc(flags.join(' · ')), { className: 'note' }));
  const sentence = (title: string, zh: string, py: string, mean: string): void => {
    const box = el('section', `<h3>${esc(title)}</h3><div class="zh" lang="zh">${drawn(zh)}</div><div class="p">${esc(py)}</div><div>${esc(mean)}</div>`);
    const buttons = el('div', '', { className: 'sound' });
    hear(buttons, zh, T(V('Nghe câu', 'Hear the sentence')));
    box.append(buttons);
    body.append(box);
  };
  const line = (LINES as Record<string, string>)[w.id], told = line ? about(lineOf(line)) : null;
  if (line && told) sentence(T(V('Trong truyện', 'In the story')), lineOf(line), told.py, T(told.mean));
  sentence(T(V('Ví dụ', 'Example')), w.example.hanzi, w.example.pinyin, T(w.example.meaning));
  const p = PICTURES[w.hanzi];
  body.append(el('section', p
    ? `<h3>${esc(T(p.whole ? V('Ghép từ', 'Made of') : p.real ? V('Gốc chữ', 'Real origin') : V('Mẹo nhớ', 'Memory trick')))}</h3><svg class="draw" viewBox="0 0 100 100" aria-hidden="true">${p.draw}</svg><div>${drawn(p.text)}</div>`
    : `<p class="note">${esc(T(V('Chữ này chưa có hình minh họa.', 'There is no picture for this word yet.')))}</p>`, { className: 'picture' }));
  dialog.replaceChildren(head(T(V('Sổ từ của tôi', 'My Words')), backTo), body);
  backTo.focus();
}

// ---- The ways in -------------------------------------------------------------------------------------------
const top = document.getElementById('top')!, title = document.getElementById('title')!;
const button = own(BOOK_ICON, () => { button.blur(); openBook(); });
button.id = 'bBook';
top.prepend(button);
const entries = el('div', '', { className: 'bookEntries' });
const myWords = own('', () => openBook()), toReview = own('', openReview);
myWords.id = 'bWords'; toReview.id = 'bReview';
entries.append(myWords, toReview);
document.getElementById('bStart')!.after(entries);

document.getElementById('sheet')!.addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-book], [data-practise]');
  if (!b) return;
  openBook(b.dataset.book?.split(' '));
  if (b.dataset.practise && !answerAtStake()) setUp(b.dataset.practise.split(' '), paint);
});

// The first word met: say once where it went.
let tip: HTMLElement | null = null, tipAt = '', moves = 0;
// Kept in the save itself: the game writes nothing else on the player's device.
const told = (): boolean => save.at.book_tip === '1';
function dismissTip(forGood: boolean): void {
  if (forGood && Object.keys(save.words).length && !told()) { save.at.book_tip = '1'; store(); }
  tip?.remove(); tip = null;
}

onPaint(() => {
  const label = T(V('Sổ từ của tôi', 'My Words'));
  button.hidden = g.scene !== 'play';
  button.setAttribute('aria-label', `${label} (J)`); button.title = `${label} (J)`;
  const due = queues(save, collected(save, book.byId).map(w => w.id), today()).due.length;
  myWords.textContent = label; toReview.textContent = `${T(V('Ôn tập', 'Review'))}${due ? ` (${due})` : ''}`;
  if (g.scene !== 'play') return;
  // Never over a writing sheet or a card: it waits until the way is clear.
  const busy = !!q.pad || !!step().card;
  if (busy) dismissTip(false);
  if (tip && tipAt !== q.id) { tipAt = q.id; if (++moves > 2) dismissTip(true); }
  if (!tip && !busy && !told() && Object.keys(save.words).length && !answerAtStake()) {
    tip = el('div', '', { id: 'bookTip' }); tip.setAttribute('role', 'status'); tipAt = q.id; moves = 0;
    tip.append(el('span'), own('×', () => dismissTip(true)));
    document.body.append(tip);
  }
  if (tip) {
    tip.firstElementChild!.textContent = T(V('Chữ mới đã vào Sổ từ. Bấm quyển sách (phím J) để xem lại.', 'A new word is in My Words. Press the book (key J) to look it up.'));
    tip.lastElementChild!.setAttribute('aria-label', T(V('Đóng', 'Close')));
  }
});

addEventListener('keydown', e => {
  if (e.code !== 'KeyJ' || e.ctrlKey || e.metaKey || e.altKey || e.repeat || (e.target as HTMLElement).tagName === 'INPUT') return;
  if (dialog.open) dialog.close(); else openBook();
});
