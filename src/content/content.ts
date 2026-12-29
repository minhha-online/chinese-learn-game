// The Chinese the game holds right now: words, strokes, lines. One land is loaded at a time.
import { lands } from 'virtual:lands';
import squareLines from '../../data/stages/square_lines.json';
import mountainLines from '../../data/stages/mountain_lines.json';
import cloudLines from '../../data/stages/cloud_lines.json';
import houseLines from '../../data/stages/house_lines.json';
import marketLines from '../../data/stages/market_lines.json';
import hanViet from '../../data/han_viet.json';
import { Book, type Strokes } from '../game/words';
import type { Both } from '../game/types';

/** Every loaded word. */
export const book = new Book();

/** The strokes of every loaded character. */
export const HZ: Record<string, Strokes> = {};

/** A line a character says. */
export interface Line extends Both { zh: string; py: string; words: string[] }

const LINES: Record<string, Line> = { ...squareLines, ...mountainLines, ...cloudLines, ...houseLines, ...marketLines };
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

/** Pinyin, meaning and words of a text: a line, a word, or a word's example. */
export function about(zh: string): { py: string; mean: Both; words: string[]; voice: string } | null {
  const l = byText.get(zh);
  if (l) return { py: l.py, mean: { vi: l.vi, en: l.en }, words: l.words, voice: l.key };
  const w = book.find(zh);
  if (w) return { py: w.pinyin, mean: w.meaning, words: [zh], voice: w.id };
  for (const e of book.byId.values()) if (e.example.hanzi === zh) return { py: e.example.pinyin, mean: e.example.meaning, words: [e.hanzi], voice: `${e.id}_ex` };
  return null;
}

/** The Sino-Vietnamese reading, for the words that have one written down. */
export const hanVietOf = (hanzi: string): string | undefined => (hanViet as Record<string, string>)[hanzi];
