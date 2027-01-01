// The page of the errand in errand.ts: it draws the step it is on and passes on what is tapped. It grades nothing itself.
import './errand.css';
import type { Both, Brief, Picture } from './briefs';
import type { Errand } from './errand';

/** A word as it is shown when it is taught, or on a choice. */
export interface Shown { hanzi: string; pinyin: string; meaning: Both }
export interface ViewOptions {
  brief: Brief;
  locale: keyof Both;
  word: (id: string) => Shown;
  /** HTML of a Chinese text, such as the game's characters drawn from strokes. Without it the text stands as it is. */
  glyphs?: (text: string) => string;
  /** Called once, when it is over or has been left. */
  end: (how: 'done' | 'skipped') => void;
}

const V = (vi: string, en: string): Both => ({ vi, en });
const TEXT = {
  title: V('Việc nhỏ trên đường', 'A small errand'), teach: V('Vài từ cần biết trước', 'A few words to know first'), ready: V('Xong, bắt đầu', 'Ready'),
  which: V('Chọn từ cho chỗ trống.', 'Pick the word for the gap.'), again: V('Thử lại nhé. Chọn từ cho chỗ trống.', 'Try again. Pick the word for the gap.'),
  hint: V('Gợi ý', 'Hint'), skip: V('Để sau', 'Not now'), said: V('Bạn vừa nói:', 'You said:'), retry: V('Thử lại', 'Try again'), next: V('Tiếp', 'Next'),
  done: V('Xong việc rồi. Câu chuyện đi tiếp.', 'All done. The story goes on.'), back: V('Về câu chuyện', 'Back to the story'), you: V('Bạn', 'You'), gap: V('chỗ trống', 'gap'),
} as const;

const esc = (s: string): string => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

const GOODS: Record<Picture['goods'], string> = {
  apple: '<circle r="9" fill="#d8392f"/><path d="M0-8q1-7 6-8" stroke="#5b8a3a" stroke-width="3" fill="none"/>',
  milk: '<path d="M-7 10V-4l4-5v-6h6v6l4 5v14z" fill="#fffdf4" stroke="#7fa6bd" stroke-width="2"/>',
  book: '<path d="M-9-11H7q3 0 3 3v18H-6q-3 0-3-3z" fill="#2f7f76" stroke="#163f3a" stroke-width="2"/><path d="M-4-5H5" stroke="#ffe9c4" stroke-width="2"/>',
};
const person = (x: number, coat: string): string => `<g transform="translate(${x} 0)"><path d="M-22 150q0-52 22-52t22 52z" fill="${coat}"/><circle cy="80" r="17" fill="#f0c49a"/><path d="M-17 78q0-20 17-20t17 20q-17-10-34 0z" fill="#2a1512"/></g>`;
/** Who has the goods, and which of the two you are. moved: the trade was made. */
function picture(p: Picture, you: string, moved: boolean): string {
  const at = p.role === 'buyer' ? 70 : 250, goods = (x: number, y: number, n: number): string => Array.from({ length: n }, (_, i) => `<g transform="translate(${x + i * 22} ${y})">${GOODS[p.goods]}</g>`).join('');
  const roof = p.place === 'market' ? Array.from({ length: 6 }, (_, i) => `<path d="M${168 + i * 26} 20h26v18q-13 12-26 0z" fill="${i % 2 ? '#fff1d0' : '#c8402f'}"/>`).join('') : '<path d="M164 38l16-22h132l16 22z" fill="#355f78"/><path d="M168 38h156" stroke="#f2b32c" stroke-width="4"/>';
  return `<svg class="scene" viewBox="0 -16 340 186" aria-hidden="true"><path d="M0 150h340v20H0z" fill="#8a5a35"/><path d="M174 18v132M318 18v132" stroke="#6b3d22" stroke-width="6"/><g transform="translate(0 -18)">${roof}</g>${person(70, '#3f6fa3')}${person(250, '#9a4a7a')}`
    + `<path d="M172 122h148v30H172z" fill="#a8683a" stroke="#6b3d22" stroke-width="3"/>${goods(190, 110, moved ? 3 : 6)}<path d="M100 126h60l-7 26h-46z" fill="#d9a552" stroke="#8a5a20" stroke-width="3"/>${moved ? goods(108, 116, 3) : ''}`
    + `<g transform="translate(${at} 0)"><text y="42" text-anchor="middle">${esc(you)}</text><path d="M-6 47h12l-6 8z" fill="#ffcf5a"/></g></svg>`;
}

/** Draws the errand into `host` until it ends. Returns what takes it away again, such as when another learner signs in. */
export function showErrand(host: HTMLElement, errand: Errand, o: ViewOptions): () => void {
  const T = (b: Both): string => esc(b[o.locale]), glyphs = (s: string): string => `<span class="zh" lang="zh">${(o.glyphs ?? esc)(s)}</span>`;
  const root = document.createElement('section');
  let over = false;
  root.className = 'u01';
  root.lang = o.locale;
  root.setAttribute('aria-label', TEXT.title[o.locale]);
  const away = (): void => { over = true; root.remove(); };
  const sentence = (text: string, fill?: string): string => `<p class="sentence">${text.split('＿').map(glyphs).join(fill ? `<b class="filled">${glyphs(fill)}</b>` : `<span class="gap" role="img" aria-label="${T(TEXT.gap)}"></span>`)}</p>`;

  function draw(): void {
    const s = errand.step;
    if (s.at === 'skipped') { away(); o.end('skipped'); return; }
    const head = `<header><h2>${T(TEXT.title)}</h2>${s.at === 'done' ? '' : `<span class="count">${errand.count.at}/${errand.count.of}</span><button type="button" data-do="skip">${T(TEXT.skip)}</button>`}</header>`;
    const scene = (moved: boolean): string => 'scene' in s && s.scene.picture ? picture(s.scene.picture, TEXT.you[o.locale], moved) : '';
    let body: string;
    if (s.at === 'teach') {
      body = `<h3>${T(TEXT.teach)}</h3><ul>${s.words.map(id => { const w = o.word(id); return `<li>${glyphs(w.hanzi)}<span class="py">${esc(w.pinyin)}</span><span>${T(w.meaning)}</span></li>`; }).join('')}</ul><button type="button" class="hot" data-do="next">${T(TEXT.ready)}</button>`;
    } else if (s.at === 'ask') {
      body = `${scene(false)}<p>${T(s.scene.situation)}</p>${sentence(s.scene.sentence)}<p class="py">${esc(s.scene.pinyin)}</p><p class="small">${T(s.again ? TEXT.again : TEXT.which)}</p>`
        + `<div class="choices">${s.options.map(id => `<button type="button" data-choice="${esc(id)}">${glyphs(o.word(id).hanzi)}</button>`).join('')}</div>`
        + (s.hinted ? `<p class="hint">${T(s.scene.hint)}</p>` : `<button type="button" data-do="hint">${T(TEXT.hint)}</button>`);
    } else if (s.at === 'wrong' || s.at === 'right') {
      const ok = s.at === 'right', out = s.scene[s.at];
      body = `${scene(ok)}${sentence(s.scene.sentence, o.word(s.chosen).hanzi)}<p><span class="small">${T(TEXT.said)}</span> <b>${T(out.said)}</b></p><p>${T(out.then)}</p>`
        + `<p class="contrast">${T(o.brief.contrast).replace(/\p{Script=Han}+/gu, glyphs)}</p><button type="button" class="hot" data-do="next">${T(ok ? TEXT.next : TEXT.retry)}</button>`;
    } else body = `<p>${T(TEXT.done)}</p><button type="button" class="hot" data-do="end">${T(TEXT.back)}</button>`;
    root.dataset.step = s.at;
    // Read out as one piece, and the keyboard goes on from the new step.
    root.innerHTML = `${head}<div class="body" role="group" tabindex="-1">${body}</div>`;
    root.querySelector<HTMLElement>('.body')!.focus({ preventScroll: true });
    root.scrollTop = 0;
  }

  root.addEventListener('click', e => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button');
    // The second tap of a double tap lands on the next step's buttons: it is not an answer.
    if (!b || over || e.detail > 1) return;
    if (b.dataset.choice) errand.choose(b.dataset.choice);
    else if (b.dataset.do === 'hint') errand.hint();
    else if (b.dataset.do === 'next') errand.next();
    else if (b.dataset.do === 'skip') errand.skip();
    else if (b.dataset.do === 'end') { away(); o.end('done'); return; }
    draw();
  });
  host.append(root);
  draw();
  return away;
}
