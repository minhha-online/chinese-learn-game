import { describe, expect, it } from 'vitest';
import config from '../../data/config.json';
import { gateIsDue, planGate, wordsForGate } from '../../src/game/gate';
import { KINDS, pickKind, type KindId } from '../../src/game/kinds';
import { makeRng } from '../../src/game/math';
import { meet, miss, newSave, right } from '../../src/game/progress';
import { DAY, RULES, ids, saveWith } from './fixtures';

const never = (): boolean => false, easierAfter = config.easier_after.value;

describe('gateIsDue', () => {
  it('opens on a later day only, and only when a word was taught', () => {
    const s = saveWith(ids(3));
    expect(gateIsDue(s, DAY)).toBe(false);
    expect(gateIsDue(s, DAY + 1)).toBe(true);
    const seen = newSave(); seen.day = DAY; meet(seen, 'hsk1_0001');
    expect(gateIsDue(seen, DAY + 1)).toBe(false);
    expect(gateIsDue(newSave(), DAY)).toBe(false);
  });
});

describe('wordsForGate', () => {
  it('puts due words first, then escaped ones, and keeps to the size', () => {
    const list = ids(14), s = saveWith(list);
    miss(s, list[9], 'T5', DAY, RULES);
    for (const k of ['T5', 'T9', 'T8'] as const) right(s, list[12], k, DAY, RULES);
    const got = wordsForGate(s, DAY + 1, () => true, config.gate_size.value);
    expect(got.slice(0, 2)).toEqual([list[12], list[9]]);
    expect(got).toHaveLength(config.gate_size.value);
  });

  it('leaves out words no loaded list has', () => {
    const s = saveWith(ids(3));
    expect(wordsForGate(s, DAY + 1, id => id !== 'hsk1_0002', 10)).toEqual(['hsk1_0001', 'hsk1_0003']);
  });
});

describe('planGate', () => {
  const all: KindId[] = ['T5', 'T8', 'T9', 'T12', 'T13'];
  const plan = (n: number, can: (id: string) => KindId[], seed: number) => {
    const list = ids(n);
    return planGate({ ids: list, can, pool: list, alike: never, easierAfter, save: saveWith(list), rng: makeRng(seed) });
  };

  it('asks every word once, never the same kind twice in a row, for many seeds', () => {
    for (let seed = 1; seed <= 200; seed++) {
      // Every third word can only be asked with choices, as a word with too many strokes to write.
      const qs = plan(10, id => Number(id.slice(-1)) % 3 ? all : ['T5', 'T9'], seed);
      expect(new Set(qs.map(q => q.id)).size).toBe(10);
      qs.forEach((q, i) => { if (i) expect(q.kind).not.toBe(qs[i - 1].kind); });
      expect(new Set(qs.map(q => q.kind)).size).toBeGreaterThanOrEqual(4);
    }
  });

  it('shows a true sign and a false one both, for the Lie Detector', () => {
    const lies = Array.from({ length: 40 }, (_, i) => plan(1, () => ['T9'], i + 1)[0]);
    expect(plan(4, () => ['T9'], 1)).toHaveLength(1); // the same kind would follow itself, so the rest wait for another day
    expect(new Set(lies.map(q => q.shown === q.id)).size).toBe(1); // one word alone has no other to lie with
    const two = Array.from({ length: 40 }, (_, i) => plan(2, id => id.endsWith('1') ? ['T9'] : ['T8'], i + 1).find(q => q.kind === 'T9')!);
    expect(new Set(two.map(q => q.shown === q.id)).size).toBe(2);
  });

  it('never offers a word that could be taken for the right one', () => {
    const list = ids(6), alike = (a: string, b: string): boolean => new Set([a, b]).has('hsk1_0001') && new Set([a, b]).has('hsk1_0002');
    for (let seed = 1; seed < 50; seed++) {
      const qs = planGate({ ids: list, can: () => all, pool: list, alike, easierAfter, save: saveWith(list), rng: makeRng(seed) });
      expect(qs.find(q => q.id === 'hsk1_0001')!.others).not.toContain('hsk1_0002');
    }
  });
});

describe('pickKind', () => {
  const rng = makeRng(3);
  it('comes back easier after enough misses', () => {
    for (let i = 0; i < 30; i++) {
      const got = pickKind(['T5', 'T8', 'T12', 'T13'], { prev: 'T13', missedIn: 'T12', misses: easierAfter, easierAfter, rng })!;
      expect(KINDS[got].hard).toBeLessThan(KINDS.T12.hard);
    }
  });

  it('asks from memory once choices are gone, and gives null when only the last kind is left', () => {
    for (let i = 0; i < 30; i++) expect(KINDS[pickKind(['T5', 'T9', 'T13'], { fromMemory: true, easierAfter, rng })!].memory).toBe(true);
    expect(pickKind(['T5'], { prev: 'T5', easierAfter, rng })).toBeNull();
  });
});
