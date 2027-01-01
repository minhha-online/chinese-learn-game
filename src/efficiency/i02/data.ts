// I02: which words and chapters have an activity. Pure: it reads the authored examples of E02B, E03B and E08B.
import { available as hanvietFits, type Item } from '../e03a/hanviet';
import type { Page } from '../e08a/reader';
import type { Puzzle } from '../e02a/puzzle';
import PUZZLES from '../../../tools/efficiency/e02b/puzzles.json';
import EXAMPLES from '../../../tools/efficiency/e03b/examples.json';
import BOOKS from '../../../tools/efficiency/e08b/books.json';

/** What the book knows of a word. */
export interface Told { id: string; hanzi: string; pinyin: string; meaning: { vi: string; en: string } }

/** The puzzle for one character of a word, if one was written for it. */
export const puzzleOf = (w: Told): Puzzle | null => (PUZZLES as unknown as (Puzzle & { word: string })[]).find(p => p.word === w.id && w.hanzi.includes(p.glyph)) ?? null;

/** The Hán Việt example of a word. readings: every pinyin the loaded lists give its characters. */
export function hanvietOf(w: Told, readings: readonly string[]): Item | null {
  const e = (EXAMPLES as unknown as Item[]).find(x => x.wordId === w.id);
  return e && e.hanzi === w.hanzi && e.pinyin === w.pinyin && hanvietFits(e, readings) ? e : null;
}

interface Written { pageId: string; book: string; order: number; needsStage: number; zh: string; meaning: { vi: string; en: string }; art: string; alt: { vi: string; en: string }; playback?: string; words: { id: string; text: string }[] }
const PAGES = BOOKS.pages as Written[];

export const hasBook = (stage: number): boolean => PAGES.some(p => p.needsStage === stage);
/** The word ids a stage's book looks up: their lists must be loaded before it opens. */
export const bookWords = (stage: number): string[] => [...new Set(PAGES.filter(p => p.needsStage === stage).flatMap(p => p.words.map(w => w.id)))];
/** The pages of a stage, as the reader wants them. A word the lists do not give is left as plain text. */
export function pagesOf(stage: number, word: (id: string) => Told | undefined): Page[] {
  return PAGES.filter(p => p.needsStage === stage).map(p => ({
    ...p,
    // The recording is found by what is written.
    playback: p.playback ? p.zh : undefined,
    words: p.words.flatMap(w => { const t = word(w.id); return t ? [{ id: w.id, text: w.text, py: t.pinyin, meaning: t.meaning }] : []; }),
  }));
}
