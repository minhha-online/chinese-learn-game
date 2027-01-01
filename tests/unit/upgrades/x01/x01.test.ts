import { describe, expect, test } from 'vitest';
import type { Attempt } from '../../../../src/learning/events';
import { noteSum } from '../../../../src/learning/local';
import { reduce } from '../../../../src/learning/mastery';
import { makeRecorder, type Asked } from '../../../../src/learning/recorder';
import type { Scope } from '../../../../src/storage/types';
import { choiceOf, fitting } from '../../../../src/upgrades/integration/x01/choice';
import { confusions, grammar, read, skills } from '../../../../src/upgrades/integration/x01/views';

const BUY = 'hsk1_0116', SELL = 'hsk1_0115', WATER = 'hsk1_0193';
const CONTENT = { items: [{ id: BUY, hanzi: '买', reading: 'mǎi' }, { id: SELL, hanzi: '卖', reading: 'mài' }] };

/** The game's own recorder, with a clock and ids of the test's. */
function player() {
  const events: Attempt[] = [];
  let n = 0, now = 20_000 * 86_400_000;
  const r = makeRecorder({ emit: e => events.push(e), newId: () => `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`, now: () => now += 1000, day: at => Math.floor(at / 86_400_000), content: 'test' });
  return { r, events, later: (days: number) => { now += days * 86_400_000; }, today: () => Math.floor(now / 86_400_000) };
}
const among = (selected: string, context = 'gate.T4'): Asked => ({ kind: 'T4', source: 'gate', choice: choiceOf(selected, [BUY, SELL], context) });

/** Asks for 买; `picked` is what is chosen first. */
function ask(p: ReturnType<typeof player>, picked: string, context?: string): void {
  p.r.open();
  if (picked !== BUY) p.r.missed([BUY], among(picked, context));
  p.r.solved([BUY], picked === BUY ? [] : [BUY], among(BUY, context));
}

describe('the choice that is noted', () => {
  test('is ids only, and needs a word chosen among two or more', () => {
    expect(choiceOf(SELL, [BUY, undefined, SELL, SELL], 'book.sentence')).toEqual({ selected: SELL, offered: [SELL, BUY].sort(), context: 'book.sentence' });
    expect(choiceOf(undefined, [BUY, SELL], 'x')).toBeUndefined();
    expect(choiceOf(SELL, [SELL], 'x')).toBeUndefined();
    expect(choiceOf('hsk1_0001', [BUY, SELL], 'x')).toBeUndefined();
    expect(choiceOf(SELL, [BUY, SELL], 'x', false)).toBeUndefined();
  });

  test('says nothing for a sentence of several words, or when it does not agree with the grade', () => {
    const c = choiceOf(SELL, [BUY, SELL], 'x');
    expect(fitting(c, [BUY], false)).toMatchObject({ selected: SELL });
    expect(fitting(c, [BUY, WATER], false)).toEqual({});
    expect(fitting(c, [BUY], true)).toEqual({});
    expect(fitting(c, [WATER], false)).toEqual({});
  });

  test('adds three fields to the first answer and changes nothing else', () => {
    const run = (choice: boolean): Attempt[] => {
      const p = player(), a = (id: string): Asked => choice ? among(id) : { kind: 'T4', source: 'gate' };
      p.r.open(); p.r.missed([BUY], a(SELL)); p.r.solved([BUY], [BUY], a(BUY)); p.r.open(); p.r.solved([BUY], [], a(BUY));
      return p.events;
    };
    const before = run(false), after = run(true);
    expect(after.map(({ selected: _, offered: __, context: ___, ...e }) => e)).toEqual(before);
    expect(after.map(e => e.selected)).toEqual([SELL, undefined, BUY]);
    expect(reduce(after)).toEqual(reduce(before));
    const saves = [before, after].map(events => { const save = { at: {} as Record<string, string> }; for (const e of events) noteSum(save, e); return save; });
    expect(saves[1]).toEqual(saves[0]);
  });
});

describe('the three learners', () => {
  test('An takes 卖 for 买 twice: one candidate in that direction, whatever order and however often the events arrive', () => {
    const p = player();
    ask(p, SELL); p.later(1); ask(p, SELL);
    const report = confusions(p.events, CONTENT, p.today());
    expect(report.status).toBe('known');
    expect(report.status === 'known' && report.value.confusions.map(c => [c.expected, c.selected, c.misses, c.review])).toEqual([[BUY, SELL, 2, 'candidate']]);
    expect(confusions([...p.events, p.events[0]!].reverse(), CONTENT, p.today())).toEqual(report);

    p.later(1); ask(p, BUY, 'book.sentence'); p.later(1); ask(p, BUY, 'story.T4');
    const after = confusions(p.events, CONTENT, p.today());
    expect(after.status === 'known' && after.value.confusions.map(c => c.review)).toEqual(['retired']);
  });

  test('Lin hears 水 well and writes it less well: the two stay apart', () => {
    const p = player();
    for (let i = 0; i < 10; i++) p.r.exercised(WATER, 'T9', i > 0);
    for (let i = 0; i < 6; i++) p.r.exercised(WATER, 'T8', i < 2, false);
    p.r.open(); p.r.hint([WATER], { kind: 'T8', source: 'practice' }); p.r.solved([WATER], [WATER], { kind: 'T8', source: 'practice' });
    const got = skills([...p.events, ...p.events.slice(3, 5)], WATER);
    expect(got.status === 'known' && got.value.map(c => [c.skill, c.unaided, c.tries])).toEqual([['listen', 9, 10], ['read', 0, 0], ['write', 2, 7]]);
  });

  test('Minh brings a v1 save and no events: unknown, not zero', () => {
    expect(skills([], WATER)).toEqual({ status: 'unknown', why: 'no_history' });
    expect(confusions([], CONTENT, 20_000)).toEqual({ status: 'unknown', why: 'no_history' });
    expect(grammar()).toEqual({ status: 'unknown', why: 'no_activity' });
  });
});

test('a choice that was not offered never makes a pair', () => {
  const p = player();
  for (let i = 0; i < 3; i++) { p.r.open(); p.r.missed([BUY], { kind: 'T4', source: 'gate' }); p.later(1); }
  const forged = p.events.map(e => ({ ...e, selected: SELL, offered: [BUY], context: 'gate.T4' }));
  const got = confusions(forged, CONTENT, p.today());
  expect(got.status === 'known' && got.value.confusions).toEqual([]);
});

test('events that arrive after someone else has started playing are dropped', async () => {
  let scope: Scope = 'account:a';
  const source = { scope: () => scope, events: async () => { return []; } };
  expect(await read(source)).toEqual([]);
  const late = read(source); scope = 'account:b';
  expect(await late).toBeNull();
});
