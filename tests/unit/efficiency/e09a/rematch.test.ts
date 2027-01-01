// E09A (docs/learning-efficiency.md, E09): the rematch deal, on made-up candidates.
import { describe, expect, it } from 'vitest';
import { rematch, type Input } from '../../../../src/efficiency/e09a/rematch';

const input = (over: Partial<Input> = {}): Input => ({
  bossComplete: true, seed: 5, priorKinds: [], knownIds: ['a', 'b', 'c'], capabilities: { sound: true, writing: true }, skillEvidence: [],
  candidates: [{ wordId: 'a', weakness: 9, kinds: ['T5', 'T3', 'T12', 'T2'] }, { wordId: 'b', weakness: 6, kinds: ['T1', 'T8'] }, { wordId: 'c', weakness: 2, kinds: ['T4', 'T9'] }], ...over,
});

describe('the deal', () => {
  it('is three questions, the weakest words first and the weakest again another way', () => {
    const out = rematch(input());
    expect(out.rounds!.map(r => r.wordId)).toEqual(['a', 'b', 'a']);
    expect(out.rounds![2].kind).not.toBe(out.rounds![0].kind);
    expect(out.reasons).toEqual(['weakest', 'weakest', 'again-another-way']);
  });
  it('starts a word missed again and again in its easiest kind', () => {
    const out = rematch(input({ skillEvidence: [{ wordId: 'a', skill: 'read', misses: 3 }] }));
    expect(out.rounds![0]).toEqual({ wordId: 'a', kind: 'T5' });
    expect(out.reasons[0]).toBe('easier');
    expect(out.rounds!.filter(r => r.wordId === 'a')).toHaveLength(2);
  });
  it('does not believe one miss', () => { expect(rematch(input({ skillEvidence: [{ wordId: 'c', skill: 'read', misses: 1 }] })).rounds![0].wordId).toBe('a'); });
  it('turns to other kinds than last time', () => { expect(rematch(input({ priorKinds: ['T5'] })).rounds![0].kind).toBe('T3'); });
  it('is the same for the same seed, whatever the order', () => {
    for (let seed = 0; seed < 30; seed++) expect(rematch(input({ seed }))).toEqual(rematch(input({ seed, candidates: [...input().candidates].reverse() })));
  });
  it('asks only what can be answered', () => {
    for (let seed = 0; seed < 30; seed++) {
      const out = rematch(input({ seed, capabilities: { sound: false, writing: false }, knownIds: ['a', 'c'] }));
      expect(out.rounds!.every(r => r.wordId !== 'b' && !['T2', 'T9', 'T12'].includes(r.kind))).toBe(true);
      expect(new Set(out.rounds!.map(r => `${r.wordId}:${r.kind}`)).size).toBe(out.rounds!.length);
    }
  });
  it('is shorter with one word that can be asked one way', () => {
    expect(rematch(input({ candidates: [{ wordId: 'a', weakness: 1, kinds: ['T5'] }] })).rounds).toEqual([{ wordId: 'a', kind: 'T5' }]);
  });
});

describe('only the replay', () => {
  it('before the boss is done', () => { expect(rematch(input({ bossComplete: false }))).toEqual({ rounds: null, reasons: ['boss-not-done'] }); });
  it('with nothing legal', () => { expect(rematch(input({ knownIds: [] }))).toEqual({ rounds: null, reasons: ['nothing-legal'] }); });
});
