// Mistake patterns (U01): a direction needs two separate first misses, and nothing unclear ever names a pair.
import { describe, expect, it } from 'vitest';
import { makeRng, shuffle } from '../../../../src/game/math';
import type { Attempt } from '../../../../src/learning/events';
import { makeRecorder } from '../../../../src/learning/recorder';
import { summarizeConfusions as sum, type Evidence } from '../../../../src/upgrades/mistakes/confusions';
import { AGAIN, AT, BUY, CONTENT, GOOD, HE, LIKE, SELL, SHE, TODAY, an, anLater, answer, miss } from './fixtures';

const of = (list: readonly Evidence[], today = TODAY) => sum(list, CONTENT, today);
const review = (list: readonly Evidence[], today = TODAY): string | undefined => of(list, today).confusions[0]?.review;

describe('a pair', () => {
  it('An: two directed misses, one candidate and nothing the other way', () => {
    expect(of(an())).toEqual({
      confusions: [{ expected: BUY, selected: SELL, modality: 'read', tests: 'word', opportunities: 2, misses: 2, lastMissDay: TODAY - 4, review: 'candidate', later: { right: 0, wrong: 0, days: 0 }, explain: 'buy-sell' }],
      generic: [], skipped: {},
    });
  });
  it('is the same in any order of arrival, with every event delivered twice', () => {
    const all = [...an(), anLater(TODAY - 2), miss({ word: SELL, selected: BUY }), answer({ word: SELL })], want = JSON.stringify(of(all));
    for (let seed = 1; seed <= 20; seed++) expect(JSON.stringify(of(shuffle([...all, ...structuredClone(all)], makeRng(seed)).map(e => ({ ...e, offered: shuffle(e.offered!, makeRng(seed)) }))))).toBe(want);
  });
  it('needs two misses in the same direction, from two questions', () => {
    const one = miss();
    expect(review([one])).toBe('watching');
    expect(of([one, miss({ word: SELL, selected: BUY })]).confusions.map(c => [c.expected, c.misses, c.review])).toEqual([[SELL, 1, 'watching'], [BUY, 1, 'watching']]);
    expect(of([one, { ...one, eventId: 'again', at: one.at + 1 }]).confusions).toMatchObject([{ misses: 1, review: 'watching' }]);
  });
  it('counts a question by its earliest answer, whatever came later', () => {
    const right = answer();
    expect(of([{ ...right, eventId: 'late', at: right.at + 1, ok: false, selected: SELL }, right]).confusions).toEqual([]);
  });
  it('looks at the last eight prompts that offered both, right ones too', () => {
    const misses = [miss(), miss()], right = (k: number) => Array.from({ length: k }, () => answer());
    expect(of([...misses, ...right(6)]).confusions).toMatchObject([{ opportunities: 8, misses: 2, review: 'candidate' }]);
    expect(of([...misses, ...right(7)]).confusions).toMatchObject([{ opportunities: 8, misses: 1, review: 'watching' }]);
    // 卖 was no option, so these say nothing about taking 买 for 卖.
    expect(of([...misses, ...right(7).map(e => ({ ...e, offered: [BUY, AT] }))]).confusions).toMatchObject([{ opportunities: 2, misses: 2, review: 'candidate' }]);
  });
  it('looks back thirty days, today included', () => {
    expect(review([miss({ day: TODAY - 29 }), miss({ day: TODAY })])).toBe('candidate');
    expect(review([miss({ day: TODAY - 30 }), miss({ day: TODAY })])).toBe('watching');
    expect(of([miss({ day: TODAY - 40 }), miss({ day: TODAY - 30 })]).confusions).toEqual([]);
  });
  it('takes other limits, and refuses ones that mean nothing', () => {
    expect(sum([miss()], CONTENT, TODAY, { misses: 1 }).confusions[0].review).toBe('candidate');
    expect(() => sum([], CONTENT, TODAY, { prompts: 0 })).toThrow(RangeError);
  });
  it('keeps what is heard apart from what is read', () => {
    expect(of([miss(), miss({ skill: 'listen' })]).confusions.map(c => [c.modality, c.misses])).toEqual([['listen', 1], ['read', 1]]);
  });
});

describe('getting over it', () => {
  it('takes two later days, unaided and in a new situation', () => {
    expect(of([...an(), anLater(TODAY - 2)]).confusions[0]).toMatchObject({ review: 'candidate', later: { right: 1, wrong: 0, days: 1 } });
    expect(of([...an(), anLater(TODAY - 2), anLater(TODAY - 1)]).confusions[0]).toMatchObject({ review: 'retired', later: { right: 2, wrong: 0, days: 2 } });
  });
  it.each<[string, (day: number) => Evidence]>([
    ['help', day => ({ ...anLater(day), assisted: true })],
    ['the same situation', day => ({ ...anLater(day), context: 'market.buyer' })],
    ['a situation nobody named', day => ({ ...anLater(day), context: undefined })],
    ['one and the same day', () => anLater(TODAY - 1)],
    ['the day of the miss', () => anLater(TODAY - 4)],
    ['a prompt without the other word', day => ({ ...anLater(day), offered: [BUY, AT] })],
  ])('does not count %s', (_, later) => { expect(review([...an(), later(TODAY - 2), later(TODAY - 1)])).toBe('candidate'); });
  it('does not count an answer after a hint, known only from the hint event', () => {
    const helped = [anLater(TODAY - 2), anLater(TODAY - 1)];
    expect(review([...an(), ...helped, ...helped.map(e => ({ ...e, eventId: `${e.eventId}-hint`, type: 'hint', ok: undefined }))])).toBe('candidate');
  });
  it('starts again after a new miss, and comes back after two', () => {
    const over = [...an(), anLater(TODAY - 3), anLater(TODAY - 2)], again = miss({ day: TODAY - 1 });
    expect(review([...an(), anLater(TODAY - 3), miss({ day: TODAY - 2 }), anLater(TODAY - 1)])).toBe('candidate');
    expect(review([...over, again])).toBe('retired');
    expect(review([...over, again, miss({ day: TODAY })])).toBe('candidate');
  });
});

describe('what says nothing', () => {
  it.each<[string, Partial<Evidence>, string]>([
    ['help', { assisted: true }, 'help'], ['a guess', { scored: false }, 'unscored'], ['time running out', { timedOut: true }, 'timeout'],
    ['two options that could both be right', { ambiguous: true }, 'ambiguous'], ['a listening prompt with no sound', { skill: 'listen', muted: true }, 'muted'],
    ['an unknown word', { word: 'hsk9_0001' }, 'unknown_content'], ['a day still to come', { day: TODAY + 1 }, 'future'],
    ['two words that sound the same, by ear', { skill: 'listen', word: HE, selected: SHE, offered: [HE, SHE] }, 'ambiguous'],
    ['在 and 再, by ear', { skill: 'listen', word: AT, selected: AGAIN, offered: [AT, AGAIN] }, 'ambiguous'],
    ['one character with two readings, by eye', { word: GOOD, selected: LIKE, offered: [GOOD, LIKE] }, 'ambiguous'],
    ['a right answer marked wrong', { selected: BUY, ok: false }, 'invalid'],
  ])('%s', (_, more, why) => { expect(of([miss(more), miss(more)])).toEqual({ confusions: [], generic: [], skipped: { [why]: 2 } }); });
  it('a choice that is missing, was not offered or is no word: ordinary practice at most', () => {
    for (const more of [{ selected: undefined, ok: false }, { offered: [BUY, AT] }, { offered: undefined }, { selected: 'hsk9_0001', offered: [BUY, 'hsk9_0001'] }] as Partial<Evidence>[]) {
      const got = of([miss(more), miss(more)]);
      expect(got.confusions).toEqual([]);
      expect(got.generic).toEqual([{ expected: BUY, modality: 'read', misses: 2, lastMissDay: TODAY - 5 }]);
    }
  });
  it('a sentence with one slot wrong names that slot; with two wrong it names none', () => {
    const slots = (sell: string): Evidence[] => [0, 1].flatMap(k => [miss({ question: `s${k}` }), answer({ question: `s${k}`, word: SELL, selected: sell })]);
    expect(of(slots(SELL)).confusions).toMatchObject([{ expected: BUY, misses: 2, review: 'candidate' }]);
    const both = of(slots(BUY));
    expect(both.confusions).toEqual([]);
    expect(both.skipped).toEqual({ several_slots: 4 });
  });
  it("today's own records, which do not name the choice, give ordinary practice only", () => {
    const got: Attempt[] = []; let id = 0;
    const rec = makeRecorder({ emit: e => got.push(e), newId: () => `r${++id}`, now: () => id, day: () => TODAY, content: '1' });
    for (let k = 0; k < 2; k++) rec.exercised(BUY, 'T5', false);
    expect(of(got)).toEqual({ confusions: [], generic: [{ expected: BUY, modality: 'read', misses: 2, lastMissDay: TODAY }], skipped: {} });
  });
});

describe('readings, tones and word order', () => {
  it('says the reading where one character has several', () => {
    const more = { skill: 'listen' as const, word: GOOD, selected: LIKE, offered: [GOOD, LIKE] };
    expect(of([miss(more), miss(more)]).confusions).toMatchObject([{ expectedReading: 'hǎo', selectedReading: 'hào', tests: 'word', explain: 'general.word' }]);
  });
  const tone = { word: 'fixture.tea.tone2', selected: 'fixture.tea.tone1', offered: ['fixture.tea.tone2', 'fixture.tea.tone1'], skill: 'listen' as const };
  const order = { word: 'fixture.order.cat_sees_dog', selected: 'fixture.order.dog_sees_cat', offered: ['fixture.order.cat_sees_dog', 'fixture.order.dog_sees_cat'] };
  it('reports a tone or an order only when the prompt tests it', () => {
    expect(of([miss({ ...tone, tests: 'tone' }), miss({ ...tone, tests: 'tone' })]).confusions).toMatchObject([{ tests: 'tone', expectedReading: 'chá', selectedReading: 'chā', explain: 'general.tone' }]);
    expect(of([miss({ ...order, tests: 'order' }), miss({ ...order, tests: 'order' })]).confusions).toMatchObject([{ tests: 'order', explain: 'general.order' }]);
    expect(of([miss(tone), miss(order)])).toEqual({ confusions: [], generic: [], skipped: { invalid: 2 } });
    expect(of([miss({ ...tone, tests: 'tone', muted: true })])).toEqual({ confusions: [], generic: [], skipped: { muted: 1 } });
  });
  it('卖 for 买 by ear stays a mix-up of words, though only the tone differs', () => {
    expect(of([miss({ skill: 'listen' }), miss({ skill: 'listen' })]).confusions).toMatchObject([{ tests: 'word', explain: 'buy-sell' }]);
  });
});

it('10,000 events give the same small answer every time, with nothing in it that came from one event', () => {
  const rng = makeRng(1), ids = [BUY, SELL, AT, AGAIN, GOOD, HE], all = Array.from({ length: 10_000 }, (_, k): Evidence => {
    const word = ids[Math.floor(rng() * ids.length)], selected = rng() < 0.7 ? word : ids[Math.floor(rng() * ids.length)];
    return { eventId: `secret-${k}`, question: `secret-${k}`, type: rng() < 0.9 ? 'first' : 'hint', word, selected, ok: selected === word, skill: rng() < 0.5 ? 'read' : 'listen', offered: ids, day: TODAY - Math.floor(rng() * 60), at: k, context: `secret-${k % 7}` };
  });
  const text = JSON.stringify(of(all));
  expect(JSON.stringify(of(shuffle(all, rng)))).toBe(text);
  expect(text).not.toContain('secret');
  expect(of(all).confusions.length).toBeLessThanOrEqual(ids.length * (ids.length - 1) * 2);
  expect(text).toMatchSnapshot();
});
