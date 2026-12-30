// The word lists, as the game uses them: found by id for saving, by hanzi for showing.
import type { Both } from './types';

/** One entry of assets/data/chinese/*.json. */
export interface Word {
  id: string;
  hanzi: string;
  pinyin: string;
  meaning: Both;
  hsk_level: number;
  example: { hanzi: string; pinyin: string; meaning: Both };
}

/** The strokes of one character: outlines to fill (s) and centre lines to follow (m). */
export interface Strokes { s: string[]; m: [number, number][][] }

/** Everything one land needs. */
export interface LandData { words: Word[]; strokes: Record<string, Strokes> }

/** The word files of one land among a folder's file names, in order. A new file is found by its name alone. */
export function filesOfLand(names: readonly string[], land: number): string[] {
  return names.filter(n => new RegExp(`^words_hsk${land}_\\d+\\.json$`).test(n)).sort();
}

/** The lands a folder has files for. */
export function landsIn(names: readonly string[]): number[] {
  const found = names.map(n => /^words_hsk(\d)_\d+\.json$/.exec(n)?.[1]).filter(n => n !== undefined).map(Number);
  return [...new Set(found)].sort((a, b) => a - b);
}

/** The characters of a key: 过 for both 过 and 过:hsk2_0047 (Book.key). */
export const spelled = (key: string): string => key.split(':')[0];

/** The loaded words. A word that is written twice (two readings) keeps its first entry under hanzi; the others are found by their key. */
export class Book {
  readonly byId = new Map<string, Word>();
  private readonly byHanzi = new Map<string, Word>();

  /** Adds a land's words to those already here. */
  add(words: readonly Word[]): void {
    for (const w of words) {
      this.byId.set(w.id, w);
      if (!this.byHanzi.has(w.hanzi)) this.byHanzi.set(w.hanzi, w);
    }
  }

  /** The word written so, or with this key, or undefined. */
  find(key: string): Word | undefined { return this.byHanzi.get(key) ?? this.byId.get(key.split(':')[1] ?? ''); }

  /** What a stage and its tests call a word: its characters, and for a later entry of the same characters also its id, as in 过:hsk2_0047. */
  key(w: Word): string { return this.byHanzi.get(w.hanzi)?.id === w.id ? w.hanzi : `${w.hanzi}:${w.id}`; }

  /** Is another word written the same? Then its characters alone do not tell which one is meant. */
  shared(w: Word): boolean { for (const x of this.byId.values()) if (x.hanzi === w.hanzi && x.id !== w.id) return true; return false; }

  /** The word written so, or with this key. A stage that names a word no list has is a mistake in the stage: fail loudly. */
  get(hanzi: string): Word {
    const w = this.find(hanzi);
    if (!w) throw new Error(`No word list loaded has ${hanzi}`);
    return w;
  }
}

/** The characters of a text, without its punctuation. */
export const hanziOf = (text: string): string[] => [...text].filter(c => /\p{Script=Han}/u.test(c));
