// I02 (docs/efficiency/i02/handoff.md): the book activities, opened inside My Words. A word may offer to be built from its
// parts (E02) or to have its Hán Việt guessed (E03); a finished chapter may be read again (E08). None of them grades or saves.
import '../e02a/puzzle.css';
import '../e03a/hanviet.css';
import '../e08a/reader.css';
import './i02.css';
import { canHear, hush, say, talk } from '../../audio';
import { dialog, el, own } from '../../book/ui';
import { book, HZ, loadLand } from '../../content/content';
import type { Both } from '../../game/types';
import type { Word } from '../../game/words';
import { showPuzzle } from '../e02a/view';
import { showHanViet } from '../e03a/view';
import { showBook } from '../e08a/view';
import { available as buildable } from '../e02a/puzzle';
import { bookWords, hanvietOf, hasBook, pagesOf, puzzleOf } from './data';
import { switchedOn } from './flag';

type Lang = 'vi' | 'en';
/** Puts an activity in a box. Returns a way to take it down, sound and all. */
export type Mount = (box: HTMLElement, lang: Lang, close: () => void) => () => void;
export interface Activity { id: 'build' | 'hanviet'; label: Both; mount: Mount }

/** What My Words can offer on this word, in this language. */
export function wordActivities(w: Word, lang: Lang): Activity[] {
  const out: Activity[] = [];
  const puzzle = switchedOn('build') ? puzzleOf(w) : null;
  // Only when the strokes of every character it uses are loaded.
  if (puzzle && buildable(puzzle, HZ)) out.push({ id: 'build', label: { vi: `Ghép chữ ${puzzle.glyph} từ các mảnh`, en: `Build ${puzzle.glyph} from its parts` }, mount: (box, locale) => showPuzzle(box, puzzle, { locale, strokes: HZ }) || (() => { }) });
  // The Vietnamese reading is for the Vietnamese book, as its Hán Việt line is.
  const item = lang === 'vi' && switchedOn('hanviet') ? hanvietOf(w, [...book.byId.values()].filter(x => x.hanzi === w.hanzi).map(x => x.pinyin)) : null;
  if (item) out.push({ id: 'hanviet', label: { vi: 'Đoán âm Hán Việt', en: 'Guess the Sino-Vietnamese reading' }, mount: (box, locale, close) => showHanViet(box, item, { locale, done: s => { if (s.feedback === 'skipped') close(); } }) });
  return out;
}

const ART = import.meta.glob<string>('../../../tools/efficiency/e08b/art/*.svg', { eager: true, query: '?raw', import: 'default' });
const art = (name: string): string => `data:image/svg+xml,${encodeURIComponent(ART[`../../../tools/efficiency/e08b/${name}`] ?? '')}`;
/** Where each book was left, for this session only. */
const kept = new Map<number, { page?: string | null }>();

/** The book of a finished chapter, or null when it has none. */
export function chapterBook(stage: number, finished: boolean): Mount | null {
  if (!finished || !switchedOn('read') || !hasBook(stage)) return null;
  return (box, locale, close) => {
    let gone = false, down = (): void => { };
    const levels = new Set(bookWords(stage).map(id => Number(/^hsk(\d)_/.exec(id)![1])));
    // A word of a land not yet visited is still looked up; without a connection the page reads as plain text there.
    void Promise.all([...levels].map(l => loadLand(l).catch(() => { }))).then(() => {
      if (gone) return;
      if (!kept.has(stage)) kept.set(stage, {});
      const pages = pagesOf(stage, id => book.byId.get(id));
      down = showBook(box, { completedStages: [stage], pages, capabilities: { sound: pages.some(p => p.playback && canHear(p.playback)) } }, {
        locale, art, closed: close,
        play: (zh, done) => {
          say(zh);
          const end = setTimeout(done, talk.t * 1000 + 500);
          return () => { clearTimeout(end); hush(); };
        },
      }, kept.get(stage));
    });
    return () => { gone = true; down(); };
  };
}

/** Opens an activity in the book's window. back: paints the screen it came from again; focus: what had the keyboard there. */
export function openActivity(o: { head: (title: string, left: HTMLButtonElement) => HTMLElement; title: string; back: string; lang: Lang; mount: Mount; restore: () => void; focus: string }): void {
  let open = true, down = (): void => { };
  const end = (): void => {
    if (!open) return;
    open = false;
    dialog.removeEventListener('close', end);
    down();
  };
  const close = (): void => {
    if (!open) return;
    end();
    o.restore();
    dialog.querySelector<HTMLElement>(o.focus)?.focus();
  };
  const back = own(o.back, close, 'backTo'), box = el('div', '', { className: 'one activity' });
  dialog.replaceChildren(o.head(o.title, back), box);
  dialog.addEventListener('close', end);
  down = o.mount(box, o.lang, close);
  back.focus();
}
