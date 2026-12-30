// The Chinese the game holds right now: words, strokes, lines. One land is loaded at a time.
import { lands } from 'virtual:lands';
import hanViet from '../../data/han_viet.json';
import { Book, type Strokes } from '../game/words';
import type { Both } from '../game/types';

/** Every loaded word. */
export const book = new Book();

/** The strokes of every loaded character. */
export const HZ: Record<string, Strokes> = {};

/** A line a character says. */
export interface Line extends Both { zh: string; py: string; words: string[] }

/** Every data/stages/*_lines.json: a new stage's file is found by its name. */
const LINES: Record<string, Line> = Object.assign({}, ...Object.values(import.meta.glob<Record<string, Line>>('../../data/stages/*_lines.json', { eager: true, import: 'default' })));
const byText = new Map(Object.entries(LINES).map(([key, l]) => [l.zh, { key, ...l }]));
const loaded = new Map<number, Promise<void>>();

/** Loads a land's words and strokes, once. */
export function loadLand(land: number): Promise<void> {
  let p = loaded.get(land);
  if (!p) {
    p = lands[land]().then(m => { book.add(m.default.words); Object.assign(HZ, m.default.strokes); });
    p.catch(() => loaded.delete(land)); // a lost connection may be tried again
    loaded.set(land, p);
  }
  return p;
}

/** The text of a line, by its key. */
export const lineOf = (key: string): string => LINES[key].zh;

/** Every line of every stage, with its key. */
export const linesOfStages = (): (Line & { key: string })[] => [...byText.values()];

/** Pinyin, meaning and words of a text: a line, a word, or a word's example. */
export function about(zh: string, id?: string): { py: string; mean: Both; words: string[]; voice: string } | null {
  if (id) {
    const byId = book.byId.get(id);
    if (byId && byId.hanzi === zh) return { py: byId.pinyin, mean: byId.meaning, words: [zh], voice: byId.id };
  }
  const l = byText.get(zh);
  if (l) return { py: l.py, mean: { vi: l.vi, en: l.en }, words: l.words, voice: l.key };
  const w = book.find(zh);
  if (w) return { py: w.pinyin, mean: w.meaning, words: [zh], voice: w.id };
  for (const e of book.byId.values()) if (e.example.hanzi === zh) return { py: e.example.pinyin, mean: e.example.meaning, words: [e.hanzi], voice: `${e.id}_ex` };
  return null;
}

/** The Sino-Vietnamese reading, for the words that have one written down. */
export const hanVietOf = (hanzi: string): string | undefined => (hanViet as Record<string, string>)[hanzi];
