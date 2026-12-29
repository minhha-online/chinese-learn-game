import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import stages from '../../data/stages/stages.json';
import { SPLIT, joinOf, strayParts } from '../../src/game/forge';

describe('joinOf', () => {
  it('joins two parts in either order', () => {
    expect(joinOf('宀', '豕')).toBe('家');
    expect(joinOf('豕', '宀')).toBe('家');
    expect(joinOf('女', '子')).toBe('好');
  });
  it('makes another character from another pair, and nothing from strangers', () => {
    expect(joinOf('宀', '女')).toBe('安');
    expect(joinOf('田', '也')).toBeNull();
    expect(joinOf('女', '女')).toBeNull();
  });
  it('never gives one pair to two characters', () => {
    const pairs = Object.values(SPLIT).map(p => [...p].sort().join(''));
    expect(new Set(pairs).size).toBe(pairs.length);
  });
});

describe('strayParts', () => {
  it('never offers a part that is needed, nor one twice', () => {
    for (const ch of Object.keys(SPLIT)) for (let turn = 0; turn < 10; turn++) {
      const stray = strayParts(ch, 2, turn);
      expect(stray).toHaveLength(2);
      expect(new Set([...stray, ...SPLIT[ch]]).size).toBe(4);
    }
  });
});

it('every part can be drawn from its strokes', () => {
  for (const p of new Set(Object.values(SPLIT).flat())) {
    expect(existsSync(`node_modules/hanzi-writer-data/${p}.json`), p).toBe(true);
    expect(stages.extra_characters + '口女日月', p).toContain(p);
  }
});
