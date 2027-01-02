// Flashcards in the My Words window: a few cards or all of a list, asked by sight, by meaning or by ear.
import { canHear, say } from '../audio';
import { book, hanVietOf } from '../content/content';
import { deal, done, newRound, rate, type Mode, type Rating, type Round } from '../game/flashcards';
import { queues } from '../game/review';
import { practised, ribbons } from '../game/ribbons';
import { chooseWriting } from './choose';
import { DRILLS, drill, eligible, fitting } from './drills';
import { fitOn } from '../efficiency/i01/flag';
import { FIT_NAME } from '../efficiency/i01/host';
import type { Word } from '../game/words';
import { drawn } from '../play/panel';
import { RULES, T, V, recorder, save, store, today } from '../play/play';
import { dialog, el, esc, own } from './ui';

export const QUICK = 5;
const RATINGS = [V('Chưa nhớ', 'Again'), V('Khó', 'Hard'), V('Được', 'Good'), V('Dễ', 'Easy')];

let pool: string[] = [], mode: Mode = 'hanzi', round: Round | null = null, open = false, spoke = '';
/** Where Back goes, and how the window's head is made, as book.ts has it. */
let leave: () => void = () => {}, head: (title: string) => HTMLElement;
export function plugPractice(o: { head: typeof head }): void { head = o.head; }

/** The review's own page: what is due, and the other lists worth a look. ids: every word met, the newest first. */
export function review(ids: readonly string[], back: () => void): void {
  const q = queues(save, ids.filter(id => book.byId.has(id)), today()), body = el('div', '', { className: 'one setup' });
  const paintReview = (): void => review(ids, back);
  body.append(el('p', esc(q.due.length ? T(V(`${q.due.length} từ đến hạn ôn hôm nay.`, `${q.due.length} ${q.due.length === 1 ? 'word is' : 'words are'} due today.`)) : T(V('Hôm nay không còn từ đến hạn. Muốn ôn thêm thì cứ chọn.', 'Nothing is due today. Practice more if you like.'))), { className: 'm' }));
  for (const [key, label] of [['due', V('Đến hạn', 'Due')], ['difficult', V('Hay sai', 'Difficult')], ['recent', V('Mới gặp', 'Recent')], ['starred', V('Đã đánh sao', 'Starred')], ['all', V('Tất cả', 'All words')]] as const) {
    const b = own(`${esc(T(label))} (${q[key].length})`, () => setUp(q[key], paintReview), key === 'due' && q.due.length ? 'hot' : '');
    b.dataset.queue = key; b.disabled = !q[key].length;
    body.append(b);
  }
  body.append(own(esc(T(V('Xem sổ từ', 'See the book'))), back));
  dialog.replaceChildren(head(T(V('Ôn tập', 'Review'))), body);
  dialog.querySelector<HTMLElement>('.one button:not([disabled])')?.focus();
}

/** Asks how to practice these words. back: what the window shows when the player steps out. */
export function setUp(ids: readonly string[], back: () => void): void { pool = [...new Set(ids)].filter(id => book.byId.has(id)); leave = back; round = null; paintSetUp(); }

function start(ids: readonly string[]): void { round = newRound(ids); open = false; spoke = ''; paintCard(); }

function paintSetUp(): void {
  const rows: HTMLElement[] = [head(T(V('Ôn thẻ', 'Flashcards')))];
  const body = el('div', '', { className: 'one setup' });
  if (!pool.length) body.append(el('p', esc(T(V('Chưa có chữ nào để ôn. Chơi tiếp, gặp chữ nào là chữ ấy tự vào sổ.', 'There is nothing to practice yet. Play on: every word you meet writes itself into the book.'))), { className: 'note' }));
  else {
    body.append(el('p', `${pool.length} ${esc(T(V('từ', pool.length === 1 ? 'word' : 'words')))}`, { className: 'note' }));
    const modes = el('div', '', { className: 'chips' });
    for (const [m, label] of [['hanzi', V('Chữ Hán → nghĩa', 'Characters → meaning')], ['meaning', V('Nghĩa → chữ Hán', 'Meaning → characters')], ['audio', V('Nghe → từ', 'Sound → word')]] as const) {
      const b = own(esc(T(label)), () => { mode = m; for (const x of modes.children) x.setAttribute('aria-pressed', String(x === b)); });
      b.setAttribute('aria-pressed', String(mode === m));
      modes.append(b);
    }
    const go = el('div', '', { className: 'sound' });
    if (pool.length > QUICK) go.append(own(esc(T(V(`Nhanh ${QUICK} thẻ`, `Quick ${QUICK}`))), () => start(deal(pool, save, QUICK)), 'hot'));
    go.append(own(`${esc(T(V('Ôn tất cả', 'Practice all')))} (${pool.length})`, () => start(deal(pool, save)), pool.length > QUICK ? '' : 'hot'));
    const more = el('div', '', { className: 'sound drills' });
    if (fitOn()) {
      const n = fitting(pool).length, b = own(`${esc(T(FIT_NAME))} (${n})`, () => drill('fit', pool, { head, end: paintEnd }));
      b.dataset.drill = 'fit'; b.disabled = !n;
      more.append(b);
    }
    for (const [kind, label] of DRILLS) {
      const can = eligible(kind, pool), n = can.length, start = (ids: readonly string[]): void => drill(kind, ids, { head, end: paintEnd });
      const b = own(`${esc(T(label))} (${n})`, () => kind === 'write' && n > 1 ? chooseWriting(can, { head, back: paintSetUp, start }) : start(pool));
      b.dataset.drill = kind; b.disabled = !n;
      more.append(b);
    }
    body.append(modes, go, el('h3', esc(T(V('Bài tập', 'Exercises')))), more);
  }
  body.append(own(esc(T(V('Quay lại', 'Back'))), leave));
  rows.push(body);
  dialog.replaceChildren(...rows);
  dialog.querySelector<HTMLElement>('.hot')?.focus();
}

const face = (cls: string, html: string): HTMLElement => el('div', html, { className: cls });

function paintCard(): void {
  const r = round!, id = r.queue[0];
  if (id === undefined) { paintEnd(r, retryCards); return; }
  const w: Word = book.byId.get(id)!, key = book.key(w), audible = canHear(key);
  // With no sound, a card that asks by ear asks by meaning instead.
  const asks: Mode = mode === 'audio' && !audible ? 'meaning' : mode, body = el('div', '', { className: 'one card' });
  body.append(el('p', `${done(r) + 1}/${r.total}`, { className: 'count' }));
  if (mode === 'audio' && !audible) body.append(face('note', esc(T(V('Không nghe được, nên thẻ này hỏi bằng nghĩa.', 'No sound, so this card asks by meaning.')))));
  const sound = el('div', '', { className: 'sound' });
  if (asks === 'audio' || open) {
    if (audible) sound.append(own(esc(T(V('Nghe lại', 'Hear again'))), () => say(key)), own(esc(T(V('Nghe chậm', 'Slowly'))), () => say(key, true)));
  }
  if (!open) {
    if (asks === 'hanzi') body.append(face('big', drawn(w.hanzi)));
    else if (asks === 'meaning') body.append(face('m', esc(T(w.meaning))));
    else body.append(face('m', esc(T(V('Nghe và đoán xem đó là từ nào.', 'Listen: which word is it?')))));
    const show = own(esc(T(V('Xem đáp án', 'Show answer'))), () => { open = true; paintCard(); }, 'hot show');
    body.append(sound, show);
  } else {
    const hv = hanVietOf(w.hanzi);
    body.append(face('big', drawn(w.hanzi)), face('p', esc(w.pinyin)), face('m', esc(T(w.meaning))));
    if (save.lang === 'vi' && hv) body.append(face('v', `Hán Việt: ${esc(hv)}`));
    body.append(sound, face('note', esc(T(V('Bạn nhớ chữ này đến đâu?', 'How well did you know it?')))));
    const rates = el('div', '', { className: 'rates' });
    RATINGS.forEach((label, i) => { const b = own(`${esc(T(label))} <small>${i + 1}</small>`, () => answer(i as Rating)); b.dataset.rate = String(i); rates.append(b); });
    body.append(rates);
  }
  body.append(own(esc(T(V('Dừng lại', 'Stop'))), () => paintEnd(r, retryCards), 'stop'));
  dialog.replaceChildren(head(T(V('Ôn thẻ', 'Flashcards'))), body);
  dialog.querySelector<HTMLElement>(open ? '[data-rate="2"]' : '.show')?.focus();
  if (asks === 'audio' && !open && spoke !== `${id}:${r.queue.length}`) { spoke = `${id}:${r.queue.length}`; say(key); }
}

function answer(rating: Rating): void {
  if (!round || !open) return;
  recorder.rated(round.queue[0], rating);
  rate(round, save, rating, today(), RULES.reviewDays); practised(save, today()); store();
  open = false; paintCard();
}

const retryCards = (ids: readonly string[]): void => start(deal(ids, save));

/** The end of a round of cards or of an exercise. retry: starts again with the words missed. goOn: takes up the words left when it was stopped. */
function paintEnd(r: Round, retry: (ids: readonly string[]) => void, goOn?: () => void): void {
  const body = el('div', '', { className: 'one end' }), seen = done(r);
  body.append(el('p', esc(T(r.once ? V(`Đã viết ${seen}/${r.total} từ.`, `${seen} of ${r.total} words written.`) : V(`Đã xong ${seen}/${r.total} thẻ.`, `${seen} of ${r.total} cards done.`))), { className: 'm' }));
  if (seen && save.at.ribbon_day === String(today())) body.append(el('p', esc(T(V(`Hôm nay bạn đã ôn: cây cổ thụ có thêm một dải ruy băng (tất cả ${ribbons(save)}).`, `You practiced today: the old tree has a new ribbon (${ribbons(save)} in all).`))), { className: 'note ribbon' }));
  if (goOn) body.append(own(`${esc(T(V('Viết tiếp các từ còn lại', 'Go on with the rest')))} (${r.queue.length})`, goOn, 'hot goOn'));
  if (r.missed.length) {
    body.append(el('p', `${esc(T(V('Chưa nhớ', 'Missed')))}: ${r.missed.map(id => `<span lang="zh">${drawn(book.byId.get(id)!.hanzi)}</span>`).join(' · ')}`));
    body.append(own(`${esc(T(r.once ? V('Viết lại chữ sai', 'Write the missed ones again') : V('Ôn lại chữ chưa nhớ', 'Retry missed')))}${r.once ? ` (${r.missed.length})` : ''}`, () => retry(r.missed), goOn ? 'retry' : 'hot retry'));
  }
  body.append(own(esc(T(V('Về câu chuyện', 'Back to story'))), () => dialog.close(), r.missed.length || goOn ? '' : 'hot'), own(esc(T(V('Quay lại sổ', 'Back to the book'))), leave));
  round = null;
  dialog.replaceChildren(head(T(r.once ? V('Viết từ trí nhớ', 'Write from memory') : V('Ôn thẻ', 'Flashcards'))), body);
  dialog.querySelector<HTMLElement>('.hot')?.focus();
}

/** 1 to 4 rate the card once its answer is shown. */
dialog.addEventListener('keydown', e => {
  const n = ['1', '2', '3', '4'].indexOf(e.key);
  if (n >= 0 && round && open && !e.repeat) { e.preventDefault(); answer(n as Rating); }
});
