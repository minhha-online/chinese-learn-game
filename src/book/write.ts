// Writing a word from memory in the book: each stroke is checked, and the next one can be asked for.
import { tune } from '../config';
import { sfx, startAudio } from '../audio';
import { HZ } from '../content/content';
import { fitsCurrent, resample } from '../game/strokes';
import type { Pt } from '../game/types';
import type { Word } from '../game/words';
import { T, V } from '../play/play';
import { el, esc, own } from './ui';

/** Puts the sheet for a word into body. done: 2 written clean, 1 with a hint or a slip or two, 0 with many; helped: a hint was asked for. */
export function writing(w: Word, body: HTMLElement, done: (rating: 0 | 1 | 2, helped: boolean) => void): void {
  const chars = [...w.hanzi];
  let at = 0, cur = 0, misses = 0, hints = 0, guide = false, pts: Pt[] | null = null;
  const canvas = el('canvas', '', { width: 640, height: 640, className: 'sheet' });
  canvas.setAttribute('aria-label', T(V('Ô viết chữ', 'Writing square')));
  const count = el('p', '', { className: 'count' }), said = el('p', '', { className: 'note' });
  said.setAttribute('role', 'status');
  const strokes = (): { s: string[]; m: Pt[][] } => HZ[chars[at]];
  const paint = (): void => {
    const c = canvas.getContext('2d')!, { s, m } = strokes(), K = 640 / 1024, over = at === chars.length - 1 && cur >= s.length;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#fff4d2'; c.fillRect(0, 0, 640, 640);
    c.strokeStyle = '#d99a7a'; c.lineWidth = 2; c.setLineDash([11, 10]); c.beginPath();
    for (const [a, b, d, e] of [[320, 0, 320, 640], [0, 320, 640, 320]]) { c.moveTo(a, b); c.lineTo(d, e); }
    c.stroke(); c.setLineDash([]); c.setTransform(K, 0, 0, -K, 0, 900 * K);
    s.forEach((d, i) => {
      if (i < cur) { c.fillStyle = over ? '#1f7fc0' : '#3a0c16'; c.fill(new Path2D(d)); }
      else if (i === cur && guide) { c.fillStyle = 'rgba(200,90,60,.4)'; c.fill(new Path2D(d)); c.fillStyle = '#d8342b'; c.beginPath(); c.arc(...m[i][0], 28, 0, 7); c.fill(); }
    });
    if (pts && pts.length > 1) { c.strokeStyle = '#3a0c16'; c.lineWidth = 42; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((v, i) => i ? c.lineTo(...v) : c.moveTo(...v)); c.stroke(); }
    count.textContent = `${chars.length > 1 ? `${T(V('Chữ', 'Character'))} ${at + 1}/${chars.length} · ` : ''}${T(V('Nét', 'Stroke'))} ${Math.min(cur + 1, s.length)}/${s.length}`;
  };
  const ink = (): void => {
    sfx.stroke(cur); cur++; guide = false; said.textContent = '';
    if (cur >= strokes().s.length && at < chars.length - 1) { at++; cur = 0; }
    paint();
    if (at === chars.length - 1 && cur >= strokes().s.length) {
      const rating = misses > 2 ? 0 : misses || hints ? 1 : 2;
      said.textContent = `${w.hanzi} · ${w.pinyin} · ${T(w.meaning)}`;
      hint.remove();
      const on = own(esc(T(V('Tiếp', 'Next'))), () => done(rating, hints > 0), 'hot on');
      said.after(on);
      on.focus();
    }
  };
  const hint = own(esc(T(V('Gợi ý nét', 'Show the stroke'))), () => {
    // Once to see it, twice to have it written.
    if (!guide) { guide = true; hints++; said.textContent = T(V('Đồ theo nét mờ, bắt đầu từ chấm đỏ. Bấm lần nữa để viết hộ.', 'Trace the pale stroke from the red dot. Press again to have it written.')); paint(); }
    else ink();
  }, 'hint');
  const at0 = (e: PointerEvent): Pt => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1024, 900 - (e.clientY - r.top) / r.height * 1024]; };
  canvas.onpointerdown = e => { if (!e.isPrimary || cur >= strokes().s.length) return; startAudio(); try { canvas.setPointerCapture(e.pointerId); } catch { /* a scripted pointer */ } pts = [at0(e)]; };
  canvas.onpointermove = e => { if (!pts) return; pts.push(at0(e)); paint(); };
  canvas.onpointercancel = () => { pts = null; paint(); };
  canvas.onpointerup = () => {
    const line = pts; pts = null;
    if (!line || line.length < 2 || resample(line, 4).len < 30) return paint();
    const m = strokes().m;
    if (fitsCurrent(line, m, cur, m.length, tune.stroke_leniency)) return ink();
    misses++; sfx.bad();
    said.textContent = T(V('Chưa đúng nét này. Nhớ lại xem!', 'Not this stroke. Try to remember!'));
    paint();
  };
  body.append(el('div', esc(w.pinyin), { className: 'p' }), el('div', esc(T(w.meaning)), { className: 'm' }), count, canvas, said, hint);
  paint();
}
