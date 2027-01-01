// The page of one exercise (exercise.ts): it draws the state and passes on what is done. It grades nothing and keeps nothing.
import './recall.css';
import type { Exercise } from './exercise';
import type { Both, Item } from './items';

export interface ViewOptions {
  item: Item;
  locale: keyof Both;
  /** Plays the recording; false when it cannot be heard. */
  play: () => Promise<boolean>;
  muted: () => boolean;
  /** HTML of a Chinese text, such as the game's characters drawn from strokes. Without it the text stands as it is. */
  glyphs?: (text: string) => string;
  end: (how: 'done' | 'skipped') => void;
}
const V = (vi: string, en: string): Both => ({ vi, en });
const TEXT = {
  listening: V('Nghe rồi trả lời', 'Listen and answer'), reading: V('Đọc rồi trả lời', 'Read and answer'), usage: V('Nói điều bạn muốn', 'Say what you mean'),
  play: V('Nghe', 'Play'), again: V('Nghe lại', 'Hear again'), silent: V('Không có âm thanh, nên câu được viết ra. Lần này không tính là nghe.', 'There is no sound, so the line is written out. This one does not count as listening.'),
  answer: V('Câu trả lời của bạn', 'Your answer'), send: V('Trả lời', 'Answer'), unsure: V('Tôi chưa chắc câu này khớp. Thử cách nói khác, hoặc xem đáp án. Không bị tính là sai.', 'I am not sure this one matches. Try other words, or look at the answer. It is not counted as wrong.'),
  choose: V('Chọn trong các đáp án', 'Choose from answers'), help: V('Gợi ý', 'Hint'), reveal: V('Xem đáp án', 'Show the answer'), skip: V('Để sau', 'Not now'),
  right: V('Đúng rồi!', 'Right!'), wrong: V('Chưa đúng.', 'Not quite.'), retry: V('Thử lại', 'Try again'), done: V('Xong', 'Done'),
  self: V('Bạn đã nghĩ ra đúng không? (chỉ để luyện)', 'Did you have it? (practice only)'), yes: V('Có', 'Yes'), no: V('Chưa', 'No'),
} as const;
const esc = (s: string): string => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Draws the exercise into `host` until it ends. Returns what takes it away again. */
export function showExercise(host: HTMLElement, x: Exercise, o: ViewOptions): () => void {
  const T = (b: Both): string => esc(b[o.locale]), { item } = o;
  const glyphs = o.glyphs ?? esc;
  const root = document.createElement('section');
  root.className = 'u02';
  root.lang = o.locale;
  let gone = false, typed = '';
  const away = (): void => { gone = true; root.remove(); };
  const button = (act: string, label: string, cls = ''): string => `<button type="button" data-do="${act}"${cls && ` class="${cls}"`}>${label}</button>`;
  function draw(): void {
    const v = x.view;
    if (v.phase === 'done' || v.phase === 'skipped') { away(); o.end(v.phase); return; }
    const head = `<header><h2>${T(TEXT[item.form])}</h2>${button('skip', T(TEXT.skip))}</header>`;
    const zh = (gap: boolean): string => item.zh ? `<p class="zh" lang="zh">${item.zh.split('＿').map(glyphs).join(gap ? '<span class="gap"></span>' : glyphs(item.choices[0].label.vi))}</p>` : '';
    let body = `<p>${T(item.prompt)}</p>`;
    if (v.phase === 'answering') {
      if (item.form === 'listening') body += v.silent ? `<p class="small">${T(TEXT.silent)}</p>${zh(false)}` : button('play', T(v.heard ? TEXT.again : TEXT.play), 'hot');
      else body += zh(true);
      if (v.helped) body += `<p class="hint">${T(item.help)}</p>`;
      if (v.verdict === 'unsure') body += `<p class="hint" role="status">${T(TEXT.unsure)}</p>`;
      const ready = item.form !== 'listening' || v.heard || v.silent;
      if (v.mode === 'recall') body += `<form><input type="text" aria-label="${T(TEXT.answer)}" placeholder="${T(TEXT.answer)}" autocomplete="off" autocapitalize="off" spellcheck="false" ${ready ? '' : 'disabled'}><button type="submit" class="hot" ${ready ? '' : 'disabled'}>${T(TEXT.send)}</button></form>`;
      else body += `<div class="choices">${v.choices.map(c => `<button type="button" data-choice="${esc(c.id)}" ${ready ? '' : 'disabled'}>${T(c.label)}</button>`).join('')}</div>`;
      body += `<div class="row">${v.mode === 'recall' ? button('choices', T(TEXT.choose)) : ''}${v.helped ? '' : button('help', T(TEXT.help))}${button('reveal', T(TEXT.reveal))}</div>`;
    } else {
      if (v.verdict && !v.revealed) body += `<p class="verdict" role="status"><b>${T(v.verdict === 'right' ? TEXT.right : TEXT.wrong)}</b></p>`;
      body += `${zh(false)}<p class="explain">${T(item.explain).replace(/\p{Script=Han}+/gu, glyphs)}</p>`;
      if (v.revealed && !v.verdict) body += `<p>${T(TEXT.self)}</p><div class="row">${button('yes', T(TEXT.yes))}${button('no', T(TEXT.no))}</div>`;
      body += `<div class="row">${v.verdict === 'wrong' && !v.revealed ? button('retry', T(TEXT.retry)) : ''}${button('finish', T(TEXT.done), 'hot')}</div>`;
    }
    root.dataset.phase = v.phase;
    root.setAttribute('aria-label', TEXT[item.form][o.locale]);
    root.innerHTML = `${head}<div class="body" tabindex="-1">${body}</div>`;
    const input = root.querySelector('input');
    if (input) { input.value = typed; input.addEventListener('input', () => { typed = input.value; }); }
    (input && !input.disabled ? input : root.querySelector<HTMLElement>('.body'))!.focus({ preventScroll: true });
  }
  /** Muted since the last look: a listening question stops counting. */
  const checkSound = (): void => { if (item.form === 'listening' && o.muted()) x.soundLost(); };
  async function play(): Promise<void> {
    checkSound();
    if (!x.view.silent) {
      const ok = await o.play();
      // A late reply of a recording belongs to nobody once the exercise is gone.
      if (gone) return;
      if (ok) x.played(); else x.soundLost();
    }
    draw();
  }
  let composing = false;
  root.addEventListener('compositionstart', () => { composing = true; });
  root.addEventListener('compositionend', () => { composing = false; });
  // The Enter that ends a Chinese or Vietnamese input method's word is not an answer.
  root.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.isComposing || composing || e.keyCode === 229)) e.preventDefault(); });
  root.addEventListener('submit', e => {
    e.preventDefault();
    if (composing) return;
    checkSound();
    x.submit(typed);
    if (x.view.verdict !== 'unsure') typed = '';
    draw();
  });
  root.addEventListener('click', e => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button');
    if (!b || gone || b.type === 'submit' || e.detail > 1) return;
    const act = b.dataset.do;
    if (act === 'play') { void play(); return; }
    checkSound();
    if (b.dataset.choice) x.choose(b.dataset.choice);
    else if (act === 'choices') x.useChoices();
    else if (act === 'help') x.help();
    else if (act === 'reveal') x.reveal();
    else if (act === 'yes' || act === 'no') x.selfCheck(act === 'yes');
    else if (act === 'retry') x.retry();
    else if (act === 'finish') x.finish();
    else if (act === 'skip') x.skip();
    draw();
  });
  host.append(root);
  draw();
  return away;
}
