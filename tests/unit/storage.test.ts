// Stored saves that cannot be read, and stores that cannot be written (docs/accounts-and-personal-paths.md, A0).
import { describe, expect, it } from 'vitest';
import { comeBack, miss, newSave, right } from '../../src/game/progress';
import { makeKeeper, type Box } from '../../src/storage/keeper';
import { inspect } from '../../src/storage/legacy';
import OLD from '../integration/old_saves.json' with { type: 'json' };
import { DAY, RULES } from './fixtures';

const W = 'hsk1_0193', KEY = 'stolen-words';
const WORD = { met: true, heard: 1, read: 0, used: 0, remembered: 0, kinds: ['T5'], streak: 1, misses: 0, missed_in: null, escaped: false, last: 1, due: 2, step: 0 };
const GOOD = { v: 1, lang: 'en', words: { [W]: WORD }, at: { square: 'free', a_flag_of_a_later_stage: '1' }, day: 5, gates: [{ day: 5, asked: 2, right: 1 }] };
const text = (change: object = {}): string => JSON.stringify({ ...GOOD, ...change });

/** A store in memory. full: writes fail. blocked: reads fail. */
function fakeBox(start: Record<string, string> = {}) {
  const items = new Map(Object.entries(start)), fail = { full: false, blocked: false };
  const box: Box = {
    getItem: k => { if (fail.blocked) throw new Error('blocked'); return items.get(k) ?? null; },
    setItem: (k, v) => { if (fail.full) throw new Error('full'); items.set(k, v); },
  };
  return { items, fail, keeper: makeKeeper(() => box) };
}

describe('inspect', () => {
  it('tells a missing save from one that is there', () => {
    expect(inspect(null).state).toBe('missing');
    expect(inspect(text()).state).toBe('ok');
  });

  it.each([
    ['an empty string', ''],
    ['truncated JSON', text().slice(0, 40)],
    ['not an object', '[1,2]'],
    ['no version', JSON.stringify({ words: {}, at: {} })],
    ['a version that is no number', text({ v: '2' })],
    ['no words', JSON.stringify({ v: 1, at: {} })],
    ['words that are a list', text({ words: [] })],
    ['no place', JSON.stringify({ v: 1, words: {} })],
  ])('finds %s damaged', (_, raw) => { expect(inspect(raw).state).toBe('damaged'); });

  it('knows a save from a newer game', () => { expect(inspect(text({ v: 2 })).state).toBe('future'); });

  it.each([
    ['one broken word', { words: { [W]: WORD, hsk1_0017: 'gone' } }],
    ['a count that is no number', { words: { [W]: { ...WORD, heard: 'many' } } }],
    ['a kind of test this game does not know', { words: { [W]: { ...WORD, kinds: ['T5', 'T99'] } } }],
    ['a field of a word this game does not know', { words: { [W]: { ...WORD, shine: 3 } } }],
    ['a step that is no text', { at: { square: 7 } }],
    ['a field this game does not know', { pets: ['dog'] }],
    ['a broken gate', { gates: [{ day: 5, asked: 2, right: 1 }, 'x'] }],
    ['a favorite that is no word id', { favorites: ['water'] }],
    ['a skill that is no record of tries', { skills: { listen: 'yes' } }],
  ])('sees that writing back would lose %s', (_, change) => { expect(inspect(text(change)).state).toBe('partial'); });

  it('takes every older save as whole', () => {
    for (const [name, o] of Object.entries(OLD)) expect(inspect(JSON.stringify(o.save)).state, name).toBe('ok');
  });

  it('takes what the game itself writes as whole', () => {
    const s = newSave();
    for (const k of ['T5', 'T9', 'T8'] as const) right(s, W, k, DAY, RULES);
    miss(s, 'hsk1_0017', 'T8', DAY, RULES); comeBack(s, 'hsk1_0008', DAY, RULES);
    s.at.square = 'free'; s.day = DAY; s.gates.push({ day: DAY, asked: 3, right: 2 }); s.favorites.push(W); s.practice[W] = { rating: 2, day: DAY, due: DAY + 1, step: 1 }; s.skills.write = '01';
    expect(inspect(JSON.stringify(s)).state).toBe('ok');
    expect(inspect(JSON.stringify(newSave())).state).toBe('ok');
  });
});

describe('keeper', () => {
  it('reads, writes and has nothing to report on a good save', () => {
    const { items, keeper } = fakeBox({ [KEY]: text() });
    const save = keeper.load(KEY)!;
    expect(save.words[W].heard).toBe(1);
    expect(keeper.write(KEY, save)).toBe(true);
    expect(keeper.problem()).toBeNull();
    expect([...items.keys()]).toEqual([KEY]);
  });

  it.each([['damaged', text().slice(0, 40)], ['future', text({ v: 2 })]])('never writes over a %s save', (state, raw) => {
    const { items, keeper } = fakeBox({ [KEY]: raw });
    expect(keeper.load(KEY)).toBeNull();
    expect(keeper.write(KEY, newSave())).toBe(false);
    expect(keeper.problem()).toBe(state);
    expect(keeper.original()).toBe(raw);
    expect(items.get(KEY)).toBe(raw);
  });

  it('writes nothing when the browser will not let it read', () => {
    const { items, fail, keeper } = fakeBox({ [KEY]: text() });
    fail.blocked = true;
    expect(keeper.load(KEY)).toBeNull();
    fail.blocked = false;
    expect(keeper.write(KEY, newSave())).toBe(false);
    expect(keeper.problem()).toBe('blocked');
    expect(items.get(KEY)).toBe(text());
  });

  it('reports a failed write until one succeeds', () => {
    const { items, fail, keeper } = fakeBox({ [KEY]: text() }), save = keeper.load(KEY)!;
    let calls = 0;
    keeper.watch(() => calls++);
    fail.full = true; save.day = 9;
    expect(keeper.write(KEY, save)).toBe(false);
    expect(keeper.write(KEY, save)).toBe(false);
    expect(keeper.problem()).toBe('unsaved');
    expect(calls).toBe(1);
    expect(items.get(KEY)).toBe(text());
    fail.full = false;
    expect(keeper.write(KEY, save)).toBe(true);
    expect(keeper.problem()).toBeNull();
    expect(calls).toBe(2);
    expect(JSON.parse(items.get(KEY)!).day).toBe(9);
  });

  it('copies a save before writing back less than it held', () => {
    const raw = text({ pets: ['dog'] }), { items, keeper } = fakeBox({ [KEY]: raw }), save = keeper.load(KEY)!;
    expect(items.get(`${KEY}-kept`)).toBe(raw);
    expect(keeper.problem()).toBe('partial');
    expect(keeper.write(KEY, save)).toBe(true);
    expect(items.get(KEY)).not.toContain('pets');
    expect(items.get(`${KEY}-kept`)).toBe(raw);
  });

  it('leaves such a save alone when no copy can be made', () => {
    const raw = text({ pets: ['dog'] }), { items, fail, keeper } = fakeBox({ [KEY]: raw });
    fail.full = true;
    const save = keeper.load(KEY)!;
    fail.full = false;
    expect(save.words[W].heard).toBe(1);
    expect(keeper.write(KEY, save)).toBe(false);
    expect(keeper.problem()).toBe('damaged');
    expect(items.get(KEY)).toBe(raw);
  });

  it('never writes a copy over an older copy', () => {
    const raw = text({ pets: ['dog'] }), { items, keeper } = fakeBox({ [KEY]: raw, [`${KEY}-kept`]: 'an older one' });
    keeper.load(KEY);
    expect(items.get(`${KEY}-kept`)).toBe('an older one');
    expect(items.get(`${KEY}-kept-2`)).toBe(raw);
  });

  it('starts a new save only when asked, and after a copy', () => {
    const raw = 'not a save', { items, fail, keeper } = fakeBox({ [KEY]: raw });
    keeper.load(KEY);
    fail.full = true;
    expect(keeper.startAnew()).toBe(false);
    expect(keeper.write(KEY, newSave())).toBe(false);
    fail.full = false;
    expect(keeper.startAnew()).toBe(true);
    expect(keeper.write(KEY, newSave())).toBe(true);
    expect(items.get(`${KEY}-kept`)).toBe(raw);
  });

  it('does not write over a newer save that another tab made', () => {
    const { items, keeper } = fakeBox({ [KEY]: text() }), save = keeper.load(KEY)!, newer = text({ v: 2 });
    items.set(KEY, newer);
    expect(keeper.write(KEY, save)).toBe(false);
    expect(keeper.problem()).toBe('future');
    expect(items.get(KEY)).toBe(newer);
  });

  it('takes over a good save of another tab, and not a broken or newer one', () => {
    const { items, keeper } = fakeBox({ [KEY]: text() });
    keeper.load(KEY);
    items.set(KEY, text({ day: 8 }));
    expect(keeper.changed(KEY)).toBe(text({ day: 8 }));
    items.set(KEY, 'broken');
    expect(keeper.changed(KEY)).toBeNull();
    items.set(KEY, text({ v: 2 }));
    expect(keeper.changed(KEY)).toBeNull();
    expect(keeper.problem()).toBe('future');
  });

  it('keeps a trial apart from a save it cannot read', () => {
    const { items, keeper } = fakeBox({ [KEY]: 'broken' });
    keeper.load(KEY);
    expect(keeper.load(`${KEY}-picnic`)).toBeNull();
    expect(keeper.write(`${KEY}-picnic`, newSave())).toBe(true);
    expect(keeper.problem()).toBeNull();
    expect(items.get(KEY)).toBe('broken');
  });
});
