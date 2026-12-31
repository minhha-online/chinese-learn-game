import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Word } from '../../src/game/words';

const list = JSON.parse(readFileSync('data/voice_list.json', 'utf8')) as { words: string[]; examples: string[] };
const ids: Record<string, string> = {};
for (const f of readdirSync('assets/data/chinese').filter(n => /^words_hsk[12345]_/.test(n)).sort()) for (const w of JSON.parse(readFileSync(`assets/data/chinese/${f}`, 'utf8')) as Word[]) ids[w.hanzi in ids ? `${w.hanzi}:${w.id}` : w.hanzi] = w.id;
const missing = (keys: string[]): string[] => keys.filter(k => !existsSync(`assets/audio/voice/${k}.mp3`));

describe('the recorded voice', () => {
  // A word without a clip is read by the device, or by nobody, and nothing complains (found in Stage 25).
  it('says every word by itself that it says in an example', () => expect(list.examples.filter(w => !list.words.includes(w))).toEqual([]));
  it('has a clip of every word and example on its list', () => expect(missing([...list.words.map(w => ids[w]), ...list.examples.map(w => `${ids[w]}_ex`)])).toEqual([]));
  it('has a clip of every line of every stage', () => expect(missing(readdirSync('data/stages').filter(f => f.endsWith('_lines.json')).flatMap(f => Object.keys(JSON.parse(readFileSync(`data/stages/${f}`, 'utf8')) as object)))).toEqual([]));
});
