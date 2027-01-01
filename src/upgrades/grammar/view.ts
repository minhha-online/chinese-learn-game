// The page of a puzzle (session.ts): tiles are tapped into a sentence. It grades nothing itself, and needs no sound or network.
import './grammar.css';
import type { Key } from './evaluate';
import { TILES, type Puzzle } from './puzzles';
import type { Session } from './session';

type Locale = 'vi' | 'en';
const V = (vi: string, en: string): Record<Locale, string> => ({ vi, en });
const TEXT = {
  check: V('Nói', 'Say it'), hint: V('Gợi ý', 'Hint'), next: V('Tiếp', 'Next'), retry: V('Thử lại', 'Try again'), skip: V('Để sau', 'Not now'),
  done: V('Xong rồi. Bạn đã giúp được việc.', 'All done. That helped.'), end: V('Đóng', 'Close'), yours: V('Câu của bạn', 'Your sentence'), empty: V('Chạm vào các mảnh bên dưới.', 'Tap the tiles below.'),
} as const;
export const FEEDBACK: Record<Key, Record<Locale, string>> = {
  right: V('Đúng rồi!', 'Right!'), paraphrase: V('Được, người nghe hiểu. Câu này dùng cách nói khác.', 'Yes, that is understood. It uses another construction.'),
  two_readings: V('Câu này hiểu được hai cách. Thử nói rõ hơn.', 'This can be understood two ways. Try to say it more clearly.'),
  missing_words: V('Có từ bạn chưa học. Ta học từ đó trước.', 'There is a word you have not met. It comes first.'),
  swapped: V('Đủ người đủ vật, nhưng đổi chỗ nhau nên nghĩa bị ngược.', 'All the pieces are there, but they changed places, so the meaning is turned around.'),
  polarity: V('Câu này nói ngược lại: xem có cần chữ phủ định không.', 'This says the opposite: check whether a word of denial is needed.'),
  vocabulary: V('Cấu trúc đúng, nhưng chọn nhầm từ.', 'The construction is right, but a word is not the one meant.'),
  contrast: V('Một chữ nối dễ nhầm đã đứng vào chỗ đó.', 'A look-alike linking word took its place.'),
  order: V('Đủ chữ rồi, thử xếp lại thứ tự.', 'All the words are there; try another order.'),
  extra: V('Có một mảnh bị thừa.', 'There is one piece too many.'),
  incomplete: V('Câu chưa đủ ý.', 'The sentence is not complete yet.'),
};
const esc = (s: string): string => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Draws the puzzle into `host` until it is closed. Returns what takes it away again. */
export function showPuzzle(host: HTMLElement, session: Session, o: { puzzle: Puzzle; locale: Locale; end: (how: 'done' | 'skipped') => void }): () => void {
  const T = (b: { vi: string; en: string }): string => esc(b[o.locale]);
  const root = document.createElement('section');
  root.className = 'u03';
  root.lang = o.locale;
  root.setAttribute('aria-label', o.puzzle.title[o.locale]);
  let gone = false;
  const away = (): void => { gone = true; root.remove(); };
  function draw(): void {
    const s = session.step, r = s.result, ok = r?.verdict === 'accepted' || r?.verdict === 'guided';
    const head = `<header><h2>${T(o.puzzle.title)}</h2>${s.done ? '' : `<span class="count">${s.at}/${s.of}</span><button type="button" data-do="skip">${T(TEXT.skip)}</button>`}</header>`;
    const tile = (t: string, act: string, n: number, off = false): string => `<button type="button" class="tile" data-${act}="${n}" ${off ? 'disabled' : ''}><b lang="zh">${esc(t)}</b><small>${esc(TILES[t].pinyin)}</small></button>`;
    const inUse = new Set<number>();
    for (const t of s.said) inUse.add(s.offered.findIndex((x, k) => x === t && !inUse.has(k)));
    const body = s.done ? `<p>${T(TEXT.done)}</p><button type="button" class="hot" data-do="end">${T(TEXT.end)}</button>`
      : `<p>${T(s.prompt.situation)}</p>${s.prompt.stage === 'intro' || r ? `<p class="explain">${T(o.puzzle.explain)}</p>` : ''}`
        + `<div class="line" role="group" aria-label="${T(TEXT.yours)}">${s.said.map((t, n) => tile(t, 'remove', n, !!r)).join('') || `<span class="small">${T(TEXT.empty)}</span>`}</div>`
        + (r ? `<p class="verdict" role="status"><b>${T(FEEDBACK[r.key])}</b></p><button type="button" class="hot" data-do="next">${T(ok ? TEXT.next : TEXT.retry)}</button>`
          : `<div class="bank">${s.offered.map((t, k) => tile(t, 'add', k, inUse.has(k))).join('')}</div>${s.hinted ? `<p class="hint">${T(s.prompt.hint)}</p>` : ''}`
            + `<div class="row">${s.hinted ? '' : `<button type="button" data-do="hint">${T(TEXT.hint)}</button>`}<button type="button" class="hot" data-do="check" ${s.said.length ? '' : 'disabled'}>${T(TEXT.check)}</button></div>`);
    root.innerHTML = `${head}<div class="body" tabindex="-1">${body}</div>`;
    root.querySelector<HTMLElement>('.body')!.focus({ preventScroll: true });
  }
  root.addEventListener('click', e => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button');
    if (!b || gone || e.detail > 1) return;
    const { add, remove, do: act } = b.dataset;
    if (add !== undefined) session.add(Number(add));
    else if (remove !== undefined) session.remove(Number(remove));
    else if (act === 'hint') session.hint();
    else if (act === 'check') session.check();
    else if (act === 'next') session.next();
    else { away(); o.end(act === 'end' ? 'done' : 'skipped'); return; }
    draw();
  });
  host.append(root);
  draw();
  return away;
}
