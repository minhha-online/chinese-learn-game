import { describe, expect, it } from 'vitest';
import { adopt, dayOf, helpGone, learned, miss, newSave, readSave, right } from '../../src/game/progress';
import { DAY, RULES } from './fixtures';

const W = 'hsk1_0193';

describe('learned', () => {
  it('needs enough different kinds of test, one from memory', () => {
    const s = newSave();
    right(s, W, 'T5', DAY, RULES); right(s, W, 'T9', DAY, RULES); right(s, W, 'T5', DAY, RULES);
    expect(learned(s.words[W], RULES)).toBe(false);
    right(s, W, 'T4', DAY, RULES); // three kinds, all with choices
    expect(learned(s.words[W], RULES)).toBe(false);
    right(s, W, 'T8', DAY, RULES);
    expect(learned(s.words[W], RULES)).toBe(true);
  });
});

describe('comebacks', () => {
  it('follow the configured days, each counted from the day it was remembered', () => {
    const s = newSave();
    for (const k of ['T5', 'T9', 'T8'] as const) right(s, W, k, DAY, RULES);
    let day = DAY;
    for (const wait of [...RULES.reviewDays, RULES.reviewDays.at(-1)!]) {
      expect(s.words[W].due).toBe(day + wait);
      day += wait;
      right(s, W, 'T13', day, RULES);
    }
    expect(s.words[W].remembered).toBe(RULES.reviewDays.length + 1);
  });

  it('do not move when the word is practised early', () => {
    const s = newSave();
    for (const k of ['T5', 'T9', 'T8', 'T13'] as const) right(s, W, k, DAY, RULES);
    expect(s.words[W].due).toBe(DAY + RULES.reviewDays[0]);
    expect(s.words[W].remembered).toBe(0);
  });

  it('start again after a miss', () => {
    const s = newSave();
    for (const k of ['T5', 'T9', 'T8'] as const) right(s, W, k, DAY, RULES);
    right(s, W, 'T13', DAY + 1, RULES);
    miss(s, W, 'T13', DAY + 4, RULES);
    expect(s.words[W]).toMatchObject({ step: 0, due: DAY + 4 + RULES.reviewDays[0], escaped: true, streak: 0, misses: 1, missed_in: 'T13' });
  });
});

describe('escaped words', () => {
  it('are caught by one right answer', () => {
    const s = newSave();
    miss(s, W, 'T5', DAY, RULES);
    expect(s.words[W].escaped).toBe(true);
    right(s, W, 'T9', DAY, RULES);
    expect(s.words[W]).toMatchObject({ escaped: false, misses: 0, missed_in: null });
  });

  it('do not come from a teaching scene, which is no test', () => {
    const s = newSave();
    miss(s, W, null, DAY, RULES);
    expect(s.words[W].escaped).toBe(false);
  });
});

describe('helpGone', () => {
  it('takes one kind of help away after each run of right answers, three at most', () => {
    const s = newSave(), at = (): number => helpGone(s.words[W], RULES);
    expect(at()).toBe(0);
    for (let step = 1; step <= 4; step++) {
      for (let i = 0; i < RULES.helpEvery; i++) right(s, W, 'T9', DAY, RULES);
      expect(at()).toBe(Math.min(step, 3));
    }
    miss(s, W, 'T9', DAY, RULES);
    expect(at()).toBe(0);
  });
});

describe('readSave', () => {
  it('gives back what was stored', () => {
    const s = newSave();
    s.lang = 'en'; s.day = DAY; s.at.square = 'ink'; s.gates.push({ day: DAY, asked: 8, right: 6 });
    right(s, W, 'T8', DAY, RULES); miss(s, 'hsk1_0017', 'T12', DAY, RULES);
    expect(readSave(JSON.stringify(s))).toEqual(s);
  });

  it('starts fresh on nothing, broken text or a wrong shape', () => {
    for (const t of [null, '', '{', '[]', '7', 'null', '"x"']) expect(readSave(t)).toEqual(newSave());
  });

  it('drops only the broken entry', () => {
    const s = newSave();
    right(s, W, 'T8', DAY, RULES);
    const text = JSON.stringify({ ...s, words: { ...s.words, hsk1_0001: 5, junk: {}, hsk1_0002: { heard: 'x', kinds: ['T99', 'T5', 'T5'] } } });
    const back = readSave(text);
    expect(Object.keys(back.words)).toEqual([W, 'hsk1_0002']);
    expect(back.words[W]).toEqual(s.words[W]);
    expect(back.words.hsk1_0002).toMatchObject({ heard: 0, kinds: ['T5'] });
  });
});

describe('adopt', () => {
  it('takes over what another tab saved, but not its language', () => {
    const mine = newSave(), theirs = newSave();
    right(theirs, W, 'T8', DAY, RULES);
    theirs.lang = 'en'; theirs.day = DAY; theirs.at.square = 'free'; theirs.gates.push({ day: DAY, asked: 8, right: 7 });
    adopt(mine, JSON.stringify(theirs));
    expect(mine).toEqual({ ...theirs, lang: 'vi' });
  });

  it('keeps this tab\'s progress when the store was emptied or is broken', () => {
    const mine = newSave();
    right(mine, W, 'T8', DAY, RULES);
    const before = structuredClone(mine);
    for (const t of [null, '', '{', '[]', 'null']) { adopt(mine, t); expect(mine).toEqual(before); }
  });
});

describe('dayOf', () => {
  it('changes at the player\'s own midnight and never skips', () => {
    expect(dayOf(new Date(2026, 11, 30, 0, 0)) - dayOf(new Date(2026, 11, 29, 23, 59))).toBe(1);
    expect(dayOf(new Date(2027, 0, 1)) - dayOf(new Date(2026, 11, 31))).toBe(1);
  });
});
