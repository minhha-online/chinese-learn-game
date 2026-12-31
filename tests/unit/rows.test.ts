import { beforeEach, describe, expect, test, vi } from 'vitest';
import type { Target } from '../../src/play/play';
import { told, counted } from '../../src/play/feedback';
import { one, readTo, type Notice } from '../../src/play/rows';

const state = vi.hoisted(() => ({ q: { done: false, t: 0, look: 1 }, solved: [] as string[], rounds: [] as unknown[] }));
vi.mock('../../src/audio', () => ({ say: () => {}, sfx: {} }));
vi.mock('../../src/content/content', () => ({ lineOf: (k: string) => k }));
vi.mock('../../src/world/picnic', () => ({ clearCloth: () => {} }));
vi.mock('../../src/world/scene', () => ({ burst: () => {} }));
vi.mock('../../src/play/craft', () => ({ byEar: () => ({}), WIDE: {} }));
vi.mock('../../src/play/listen', () => ({ readable: (s: unknown) => s }));
vi.mock('../../src/play/props', () => ({ show: () => {} }));
vi.mock('../../src/play/play', () => ({
  V: (vi: string, en: string) => ({ vi, en }), q: state.q, paint: () => {},
  solved: (zh: string) => { state.solved.push(zh); }, nextRound: (said: unknown) => { state.rounds.push(said); },
}));

const said = { vi: 'Đúng.', en: 'Right.' }, meant = { vi: 'Cần cái kia.', en: 'The other one was meant.' };
const notices: Notice[] = [{ line: 'first', words: ['猫'], need: 'cat', meant, said }, { line: 'second', words: ['狗'], need: 'dog', meant, said }];
const waiting: (() => void)[] = [], places: number[][] = [];
const step = () => readTo({ later: (_, f) => { waiting.push(f); }, place: (x, z) => { places.push([x, z]); } }, {
  who: 'wukong', name: said, label: said, button: said, words: ['猫', '狗'], notices, next: 'x', say: said, after: said,
  row: { cat: one(0, 'cat' as never, 'con mèo', 'a cat'), dog: one(1, 'dog' as never, 'con chó', 'a dog') },
});

beforeEach(() => { state.q.done = false; state.solved.length = 0; state.rounds.length = 0; waiting.length = 0; });

describe('a notice and four places', () => {
  test('a wrong place says what it is, and the notice stays', () => {
    const s = step(); s.enter!(); const wrong = (s.go!() as Target[]).find(t => t.id === 'dog')!;
    expect(wrong.no).toEqual({ vi: 'con chó Cần cái kia.', en: 'a dog The other one was meant.' }); wrong.act!(); expect(s.line).toBe('first');
  });

  test('the right place brings the next notice, and the last one ends the step', () => {
    const s = step(); s.enter!(); (s.go!() as Target[]).find(t => t.id === 'cat')!.act!();
    expect(state.rounds).toEqual([said]); expect(s.go!()).toEqual([]); waiting[0](); expect(s.line).toBe('second'); expect(places.at(-1)).toEqual([2.8, 4.8]);
    (s.go!() as Target[]).find(t => t.id === 'dog')!.act!(); expect(state.solved).toEqual(['second']);
  });
});

test('a wrong order is told by its first wrong word, and a count begins again with its step', () => {
  expect(told('喝水', 'uống nước', 'drink water', [meant, said], ['喝', '茶'], ['喝', '水']).en).toBe('喝水: “drink water” Right.');
  const log: string[] = [], s = counted(() => log.push('reset'), { who: 'wukong', enter: () => log.push('enter') } as never); s.enter!(); expect(log).toEqual(['reset', 'enter']);
});
