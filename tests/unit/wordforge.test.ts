import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BENCHES, DUDS, REAL, WORDS, mix, pairsOf, type Bench } from '../../src/game/wordforge';
import type { Word } from '../../src/game/words';

const lists = readdirSync('assets/data/chinese').filter(f => /^words_hsk\d_\d+\.json$/.test(f)).flatMap(f => JSON.parse(readFileSync(`assets/data/chinese/${f}`, 'utf8')) as Word[]);
const all = new Set(lists.map(w => w.hanzi)), hsk1 = new Set(lists.filter(w => w.hsk_level === 1).map(w => w.hanzi));
const flip = (w: string): string => [...w].reverse().join('');

describe('mix', () => {
  it('joins two parts in either order, and writes the word the right way round', () => {
    expect(mix('电', '话')).toMatchObject({ word: '电话', known: true });
    expect(mix('话', '电')).toMatchObject({ word: '电话', known: true });
    expect(mix('车', '火').word).toBe('火车');
    expect(mix('火', '开')).toMatchObject({ word: '开火', real: REAL.开火 });
  });
  it('claims nothing about a pair nobody wrote down', () => { expect(mix('马', '家')).toEqual({ word: '马家' }); });
});

describe('the benches', () => {
  it('know every pair a player can make on them', () => {
    for (const b of Object.keys(BENCHES) as Bench[]) for (const [x, y] of pairsOf(b)) { const m = mix(x, y); expect(m.known || !!m.real || !!m.dud, `${b}: ${x} + ${y}`).toBeTruthy(); }
  });
  it('use every pair that is written down', () => {
    const made = new Set((Object.keys(BENCHES) as Bench[]).flatMap(pairsOf).map(([x, y]) => mix(x, y).word));
    for (const w of [...WORDS, ...Object.keys(REAL), ...Object.keys(DUDS)]) expect(made, w).toContain(w);
  });
});

it('no pair called a dud is in any word list of the project, in either order', () => {
  for (const w of Object.keys(DUDS)) { expect(all.has(w), w).toBe(false); expect(all.has(flip(w)), flip(w)).toBe(false); }
});
it('the words of the stage are HSK 1 words, and no pair is written down twice', () => {
  for (const w of WORDS) expect(hsk1.has(w), w).toBe(true);
  const keys = [...WORDS, ...Object.keys(REAL), ...Object.keys(DUDS)].map(w => [...w].sort().join(''));
  expect(new Set(keys).size).toBe(keys.length);
});
