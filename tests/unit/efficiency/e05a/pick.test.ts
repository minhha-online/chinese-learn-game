// E05A (docs/learning-efficiency.md, E05): a due word somewhere new, on made-up sentences.
import { describe, expect, it } from 'vitest';
import { pickContext, type Input, type Variant } from '../../../../src/efficiency/e05a/pick';
import CASES from '../../../../tools/efficiency/e05a/cases.json';

const v = (id: string, scene: string, pattern: string, over: Partial<Variant> = {}): Variant => ({ variantId: id, contextId: `c-${id}`, wordId: 'w', pinyin: 'mǎi', skill: 'read', scene, pattern, requires: [], ...over });
const input = (over: Partial<Input> = {}): Input => ({ wordId: 'w', pinyin: 'mǎi', skill: 'read', variants: [v('a', 'stall', 'want'), v('b', 'stall', 'want'), v('c', 'station', 'go')], knownIds: [], recentContextIds: ['c-a'], capabilities: { sound: true, writing: true }, seed: 3, ...over });

describe('the example', () => {
  it.each(CASES)('$caseId', c => { expect(pickContext({ ...c.input, seed: c.seed } as Input)).toMatchObject(c.expected); });
});

describe('what is picked', () => {
  it('a new setting over a changed noun', () => {
    for (let seed = 0; seed < 30; seed++) expect(pickContext(input({ seed }))).toEqual({ variantId: 'c', contextId: 'c-c', reason: 'new-setting' });
  });
  it('a new pattern when no setting is new', () => {
    const variants = [v('a', 'stall', 'want'), v('b', 'stall', 'want'), v('c', 'stall', 'ask')];
    expect(pickContext(input({ variants }))).toMatchObject({ variantId: 'c', reason: 'new-pattern' });
  });
  it('the one seen longest ago when all were seen', () => {
    expect(pickContext(input({ recentContextIds: ['c-c', 'c-b', 'c-a'] }))).toMatchObject({ variantId: 'c', reason: 'longest-ago' });
  });
  it('the only one that fits, seen or not', () => {
    expect(pickContext(input({ variants: [v('a', 'stall', 'want')] }))).toMatchObject({ variantId: 'a', reason: 'only-one' });
  });
  it('the same one for the same seed, whatever the order of the list', () => {
    const variants = [v('a', 'x', 'p'), v('b', 'y', 'q'), v('c', 'z', 'r')];
    for (let seed = 0; seed < 20; seed++) {
      expect(pickContext(input({ variants, recentContextIds: [], seed }))).toEqual(pickContext(input({ variants: [...variants].reverse(), recentContextIds: [], seed })));
    }
    expect(new Set(Array.from({ length: 40 }, (_, seed) => pickContext(input({ variants, recentContextIds: [], seed })).variantId)).size).toBeGreaterThan(1);
  });
  it('looks back no further than five', () => {
    expect(pickContext(input({ variants: [v('a', 'stall', 'want'), v('b', 'station', 'go')], recentContextIds: ['c-b', 'x', 'x', 'x', 'x', 'c-a'] }))).toMatchObject({ variantId: 'b', reason: 'new-setting' });
  });
});

describe('the host keeps its own question', () => {
  const none = { variantId: null, contextId: null, reason: 'default' };
  it('for another reading', () => { expect(pickContext(input({ pinyin: 'mài' }))).toEqual(none); });
  it('for another skill', () => { expect(pickContext(input({ skill: 'listen' }))).toEqual(none); });
  it('with a word not met yet', () => { expect(pickContext(input({ variants: [v('a', 'x', 'p', { requires: ['new-word'] })] }))).toEqual(none); });
  it('with no sound for a heard sentence', () => { expect(pickContext(input({ variants: [v('a', 'x', 'p', { needs: { sound: true } })], capabilities: { sound: false, writing: true } }))).toEqual(none); });
});
