// The exercises in the book: tones, lookalike characters and gapped sentences, answered by choosing.
import GROUPS from '../../data/confusions.json';
import { canHear, say } from '../audio';
import { book, HZ } from '../content/content';
import { gapped, question, type Drill, type Pool, type Question } from '../game/drills';
import { deal, done, newRound, rate, type Round } from '../game/flashcards';
import { practised } from '../game/ribbons';
import type { Word } from '../game/words';
import { drawn, rich } from '../play/panel';
import { RULES, T, V, recorder, save, store, today } from '../play/play';
import { dialog, el, esc, own } from './ui';
import { writing } from './write';
import { choiceOf, type Choice } from '../upgrades/integration/x01/choice';
import { FIT_NAME, fitRound, freshFor } from '../efficiency/i01/host';
import type { Fresh } from '../efficiency/i01/fresh';

export const DRILLS = [
  ['tone', V('Thanh điệu', 'Tones')], ['lookalike', V('Chữ dễ nhầm', 'Lookalike characters')],
  ['sentence', V('Điền vào câu', 'Finish the sentence')], ['write', V('Viết từ trí nhớ', 'Write from memory')],
] as const;
export type Exercise = typeof DRILLS[number][0];
/** The most words one go at an exercise asks; writing has no such limit. */
export const ROUND = 10;

const poolOf = (): Pool => {
  const met: Word[] = [], others: Word[] = [];
  for (const w of book.byId.values()) (save.words[w.id] ? met : others).push(w);
  return { groups: GROUPS, met, others };
};

/** Those of these words that an exercise can ask about. */
export function eligible(drill: Exercise, ids: readonly string[]): string[] {
  const pool = poolOf();
  return ids.filter(id => {
    const w = book.byId.get(id)!;
    return drill === 'write' ? [...w.hanzi].every(c => HZ[c]) : !!question(drill, w, pool);
  });
}

export interface Ways {
  head: (title: string) => HTMLElement;
  /** Shows the end of a round; retry starts again with the words missed, goOn takes up a writing round that was stopped. */
  end: (round: Round, retry: (ids: readonly string[]) => void, goOn?: () => void) => void;
}

/** Every exercise this word can have. */
const waysFor = (id: string): Exercise[] => DRILLS.map(d => d[0]).filter(kind => eligible(kind, [id]).length);

/** The words that some exercise can ask about. With no sound a word that has only its tones stays out of a mixed round. */
export const fitting = (ids: readonly string[]): string[] => ids.filter(id => {
  const w = book.byId.get(id)!;
  return waysFor(id).some(kind => kind !== 'tone' || canHear(book.key(w)));
});

/** Runs an exercise over the least known of these words. Writing takes them all, each once, as the player chose them. fit: each word gets the exercise that suits it (I01). */
export function drill(way: Exercise | 'fit', ids: readonly string[], ways: Ways): void {
  const writes = way === 'write';
  const round = newRound(deal(way === 'fit' ? fitting(ids) : eligible(way, ids), save, writes ? Infinity : ROUND), writes);
  const title = T(way === 'fit' ? FIT_NAME : DRILLS.find(d => d[0] === way)![1]);
  const suit = way === 'fit' ? fitRound(waysFor) : null;
  const finish = (): void => ways.end(round, missed => drill(way, missed, ways), writes && round.queue.length ? next : undefined);
  const settle = (rating: 0 | 1 | 2, helped = false): void => { rate(round, save, rating, today(), RULES.reviewDays, writes && helped); practised(save, today()); store(); };
  const next = (): void => {
    const id = round.queue[0];
    if (id === undefined) return finish();
    const w = book.byId.get(id)!, body = el('div', '', { className: 'one card drill' });
    const kind: Exercise = suit ? suit(w) : way as Exercise;
    body.dataset.asks = kind;
    body.append(el('p', `${done(round) + 1}/${round.total}`, { className: 'count' }));
    // What the exercise asked, for the record of learning: a tone picked with no sound is read, not heard.
    if (kind === 'write') writing(w, body, (r, helped) => { recorder.exercised(id, 'T13', r === 2, r === 1); settle(r, helped); next(); });
    // E05 (I01): a word of the gap sentence may be met somewhere new; with none that fits, its own example is asked.
    else {
      const other = kind === 'sentence' ? freshFor(w) : null;
      choosing(kind, w, other?.question ?? question(kind, w, poolOf())!, body, (right, choice) => { recorder.exercised(id, kind === 'tone' ? canHear(book.key(w)) ? 'T2' : 'T5' : kind === 'lookalike' ? 'T5' : 'T4', right, false, choice); settle(right ? 2 : 0); }, next, other);
    }
    body.append(own(esc(T(V('Dừng lại', 'Stop'))), finish, 'stop'));
    dialog.replaceChildren(ways.head(title), body);
    (body.querySelector<HTMLElement>('[data-choice], .hint') ?? body.querySelector<HTMLElement>('button'))?.focus();
    if (kind === 'tone') { const key = book.key(w); if (canHear(key)) say(key); }
  };
  next();
}

function choosing(kind: Drill, w: Word, q: Question, body: HTMLElement, answer: (right: boolean, choice?: Choice) => void, next: () => void, other?: Fresh | null): void {
  const key = book.key(w), mean = esc(T(w.meaning));
  /** The id an option stands for, unless it is no word of the lists, or characters that are two words. */
  const idFor = (option: string): string | undefined => { const x = option === w.hanzi ? w : book.find(option); return x && (x === w || !book.shared(x)) ? x.id : undefined; };
  if (kind === 'tone') {
    const heard = canHear(key);
    body.append(el('div', drawn(w.hanzi), { className: 'big', lang: 'zh' }), el('div', mean, { className: 'm' }),
      el('p', esc(T(heard ? V('Nghe rồi chọn đúng thanh điệu.', 'Listen, then pick the right tones.') : V('Chọn đúng thanh điệu.', 'Pick the right tones.'))), { className: 'note' }));
    if (heard) body.append(own(esc(T(V('Nghe lại', 'Hear again'))), () => say(key)));
  } else if (kind === 'lookalike') {
    body.append(el('div', esc(w.pinyin), { className: 'p' }), el('div', mean, { className: 'm' }), el('p', esc(T(V('Chữ nào đúng?', 'Which one is it?'))), { className: 'note' }));
  } else {
    body.append(el('div', rich(other?.sentence ?? gapped(w)!), { className: 'sentence', lang: 'zh' }), el('div', esc(T(other?.meaning ?? w.example.meaning)), { className: 'm' }));
    if (other) body.dataset.context = other.id;
  }
  const choices = el('div', '', { className: 'choices' }), said = el('p', '', { className: 'note' });
  said.setAttribute('role', 'status');
  let chosen = false;
  q.options.forEach((option, i) => {
    const b = own(kind === 'tone' ? esc(option) : drawn(option), () => {
      if (chosen) return;
      chosen = true;
      answer(i === q.right, kind === 'tone' ? undefined : choiceOf(idFor(option), q.options.map(idFor), `book.${kind}`));
      for (const x of choices.querySelectorAll('button')) x.disabled = true;
      choices.children[q.right].classList.add('right');
      if (i !== q.right) b.classList.add('wrong');
      said.textContent = `${T(i === q.right ? V('Đúng rồi!', 'Right!') : V('Chưa đúng.', 'Not quite.'))} ${w.hanzi} · ${w.pinyin} · ${T(w.meaning)}`;
      const on = own(esc(T(V('Tiếp', 'Next'))), next, 'hot on');
      said.after(on);
      on.focus();
      if (canHear(key)) say(key);
    });
    b.dataset.choice = String(i);
    if (i === q.right) b.dataset.answer = '';
    choices.append(b);
  });
  body.append(choices, said);
}

/** 1 to 4 pick an option. */
dialog.addEventListener('keydown', e => {
  const n = ['1', '2', '3', '4'].indexOf(e.key);
  if (n >= 0 && !e.repeat) { const b = dialog.querySelector<HTMLButtonElement>(`[data-choice="${n}"]`); if (b) { e.preventDefault(); b.click(); } }
});
