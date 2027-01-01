// E02A: the puzzle on a page. Every part is a button, so a tap, Tab with Enter, and the number keys all work.
import type { Both } from '../../game/types';
import type { Strokes } from '../../game/words';
import { available, hint, place, reset, result, select, solved, start, undo, type Piece, type Puzzle, type Result, type State } from './puzzle';

export const WORDS = {
  ask: { vi: 'Ghép lại chữ. Chạm một mảnh, rồi chạm một ô.', en: 'Put the character together. Tap a part, then a place.' },
  undo: { vi: 'Lùi lại', en: 'Undo' }, reset: { vi: 'Làm lại', en: 'Start over' }, hint: { vi: 'Gợi ý', en: 'Hint' },
  right: { vi: 'Đúng rồi!', en: 'That is it!' }, helped: { vi: 'Đúng rồi, có gợi ý.', en: 'That is it, with a hint.' },
  wrong: { vi: 'Chưa đúng. Chạm một ô để lấy mảnh ra.', en: 'Not yet. Tap a place to take its part back.' },
  part: { vi: 'Mảnh', en: 'Part' }, empty: { vi: 'còn trống', en: 'empty' },
} satisfies Record<string, Both>;

const NS = 'http://www.w3.org/2000/svg';
/** The outlines of some strokes. crop: only their own box, so that a part does not give away where it goes. */
function picture(strokes: Strokes, which: readonly number[], crop: boolean): SVGSVGElement {
  const svg = document.createElementNS(NS, 'svg'), g = document.createElementNS(NS, 'g');
  const points = which.flatMap(i => strokes.m[i]), xs = points.map(q => q[0]), ys = points.map(q => 900 - q[1]), PAD = 60;
  const x = Math.min(...xs) - PAD, y = Math.min(...ys) - PAD;
  svg.setAttribute('viewBox', crop ? `${x} ${y} ${Math.max(...xs) + PAD - x} ${Math.max(...ys) + PAD - y}` : '0 0 1024 1024');
  svg.setAttribute('aria-hidden', 'true');
  g.setAttribute('transform', 'scale(1,-1) translate(0,-900)');
  for (const i of which) { const path = document.createElementNS(NS, 'path'); path.setAttribute('d', strokes.s[i]); g.append(path); }
  svg.append(g);
  return svg;
}

export interface Options { locale: 'vi' | 'en'; strokes: Readonly<Record<string, Strokes | undefined>>; done?: (r: Result) => void }

/** Shows the puzzle in root. false: its strokes are not there, and nothing is shown. Returns a way to take it down. */
export function showPuzzle(root: HTMLElement, p: Puzzle, o: Options): (() => void) | false {
  root.replaceChildren();
  if (!available(p, o.strokes)) return false;
  const T = (w: Both): string => w[o.locale];
  let state: State = start(p), told = false;
  const box = document.createElement('div'), frame = document.createElement('div'), tray = document.createElement('div'), tools = document.createElement('div');
  const said = document.createElement('p');
  box.className = 'e02'; frame.className = 'e02-frame'; tray.className = 'e02-tray'; tools.className = 'e02-tools';
  said.setAttribute('role', 'status');
  const button = (cls: string, name: string, act: () => void, text?: string): HTMLButtonElement => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.setAttribute('aria-label', name);
    if (text !== undefined) b.textContent = text;
    b.addEventListener('click', act);
    return b;
  };
  const piece = (id: string): Piece => p.pieces.find(x => x.id === id)!;
  const number = (id: string): number => p.pieces.findIndex(x => x.id === id) + 1;
  const paint = (focus?: string): void => {
    const end = solved(p, state.layout);
    frame.replaceChildren(...p.slots.map(s => {
      const held = state.layout[s.id], b = button('e02-slot', `${T(s.label)}: ${held ? `${T(WORDS.part)} ${number(held)}` : T(WORDS.empty)}`, () => { state = place(p, state, s.id); paint(`slot:${s.id}`); });
      b.dataset.slot = s.id; b.disabled = end;
      const [left, top, width, height] = s.rect.map(v => `${v * 100}%`);
      Object.assign(b.style, { left, top, width, height });
      if (held) b.append(picture(o.strokes[piece(held).from]!, piece(held).strokes, true));
      return b;
    }));
    // The finished character, as it is really drawn, laid over the frame.
    if (end) { const whole = picture(o.strokes[p.glyph]!, o.strokes[p.glyph]!.s.map((_, i) => i), false); whole.classList.add('e02-whole'); frame.append(whole); }
    const used = new Set(Object.values(state.layout));
    tray.replaceChildren(...p.pieces.filter(x => !used.has(x.id)).map(x => {
      const b = button('e02-piece', `${T(WORDS.part)} ${number(x.id)}`, () => { state = select(p, state, x.id); paint(`piece:${x.id}`); });
      b.dataset.piece = x.id; b.disabled = end; b.setAttribute('aria-pressed', String(state.selected === x.id));
      b.append(picture(o.strokes[x.from]!, x.strokes, true));
      return b;
    }));
    const full = Object.values(state.layout).every(x => x !== null);
    said.textContent = end ? `${T(state.assisted ? WORDS.helped : WORDS.right)} ${p.glyph}` : full ? T(WORDS.wrong) : '';
    const acts = [['undo', (): State => undo(p, state)], ['reset', (): State => reset(p, state)], ['hint', (): State => hint(p, state)]] as const;
    tools.replaceChildren(...acts.map(([key, act]) => { const b = button(`e02-${key}`, T(WORDS[key]), () => { state = act(); paint(`act:${key}`); }, T(WORDS[key])); b.disabled = end; return b; }));
    // The page keeps the keyboard's place after it is painted again.
    if (focus) box.querySelector<HTMLElement>(focus.startsWith('slot:') ? `[data-slot="${focus.slice(5)}"]` : focus.startsWith('piece:') ? `[data-piece="${focus.slice(6)}"]` : `.e02-${focus.slice(4)}`)?.focus();
    if (end && !told) { told = true; o.done?.(result(p, state)); }
  };
  const keys = (e: KeyboardEvent): void => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const n = Number(e.key);
    if (n >= 1 && n <= p.pieces.length) { const id = p.pieces[n - 1].id; state = select(p, state, id); paint(`piece:${id}`); e.preventDefault(); }
    else if (e.key === 'Backspace') { state = undo(p, state); paint('act:undo'); e.preventDefault(); }
  };
  const ask = document.createElement('p');
  ask.textContent = T(WORDS.ask);
  box.addEventListener('keydown', keys);
  box.append(ask, frame, tray, said, tools);
  root.append(box);
  paint();
  return () => { root.replaceChildren(); };
}
