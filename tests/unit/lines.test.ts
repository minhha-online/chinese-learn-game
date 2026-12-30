// The lines of every stage: each is spoken by its own clip, found by its own name.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { spelled, type Word } from '../../src/game/words';

const read = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;
interface Line { zh: string; py: string; vi: string; en: string; words: string[] }
const files = readdirSync('data/stages').filter(f => f.endsWith('_lines.json')), all = files.flatMap(f => Object.entries(read<Record<string, Line>>(`data/stages/${f}`)).map(([key, line]) => ({ f, key, line })));
const lands = read<{ lands: number[] }>('data/stages/stages.json').lands;
const vocab = new Map(lands.flatMap(n => readdirSync('assets/data/chinese').filter(f => f.startsWith(`words_hsk${n}_`)).sort()).flatMap(f => read<Word[]>(`assets/data/chinese/${f}`)).flatMap(w => [[w.hanzi, w], [`${w.hanzi}:${w.id}`, w]] as [string, Word][]));

describe('the lines of all stages', () => {
  it('never use a key twice, as one would hide the other', () => {
    const seen = new Set<string>();
    expect(all.filter(({ key }) => seen.has(key) || !seen.add(key)).map(x => `${x.f}: ${x.key}`)).toEqual([]);
  });
  it('are whole: pinyin, both languages, and words that are in the loaded HSK lists', () => {
    for (const { key, line } of all) {
      expect([line.zh, line.py, line.vi, line.en].every(s => s.trim().length > 0), key).toBe(true);
      expect(line.words.filter(w => !vocab.has(w)), key).toEqual([]);
      expect(line.words.filter(w => !line.zh.includes(spelled(w))), key).toEqual([]);
    }
  });
});
