import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AGAIN_GAP, AGAIN_MOST, deal, done, newRound, rate, unsure } from '../../src/game/flashcards';
import { collected, filtered, isDue, matches, noFilter, prefixOf, reached, stageRows, star } from '../../src/game/collection';
import { meet, miss, newSave, readSave, right, type Save } from '../../src/game/progress';
import { RECENT, isDue as due, queues, schedule, scheduleOf } from '../../src/game/review';
import { counts, currentStage, skillShares } from '../../src/game/journey';
import { retained } from '../../src/game/progress';
import GROUPS from '../../data/confusions.json';
import { gapped, lookalikes, question, toneVariants } from '../../src/game/drills';
import { practised, ribbons } from '../../src/game/ribbons';
import type { Word } from '../../src/game/words';
import { DAY, RULES } from './fixtures';

const DAYS = RULES.reviewDays;

const word = (id: string, hanzi: string, pinyin: string, vi: string, en: string): Word => ({ id, hanzi, pinyin, meaning: { vi, en }, hsk_level: 1, example: { hanzi, pinyin, meaning: { vi, en } } });
const WATER = word('hsk1_0193', '水', 'shuǐ', 'nước', 'water'), DAUGHTER = word('hsk2_0001', '女儿', "nǚ’ér", 'con gái', 'daughter');
const LONG = word('hsk2_0002', '长', 'cháng', 'dài', 'long'), GROW = word('hsk2_0003', '长', 'zhǎng', 'lớn lên', 'to grow');
const ALL = new Map([WATER, DAUGHTER, LONG, GROW].map(w => [w.id, w]));

describe('search', () => {
  it('finds by hanzi, by pinyin with or without tone marks, and by either meaning', () => {
    for (const q of ['水', 'shui', 'shuǐ', 'SHUI', 'nuoc', 'nước', 'wat']) expect(matches(WATER, q), q).toBe(true);
    for (const q of ['nver', 'nuer', 'nǚ ér', 'con gai']) expect(matches(DAUGHTER, q), q).toBe(true);
    expect(matches(WATER, 'xyz')).toBe(false);
  });
  it('keeps to the tone that was typed', () => {
    expect(matches(LONG, 'cháng')).toBe(true);
    expect(matches(LONG, 'chǎng')).toBe(false);
    expect(matches(GROW, 'zhang')).toBe(true);
  });
});

describe('the collection', () => {
  const save = newSave();
  meet(save, LONG.id); meet(save, WATER.id); meet(save, 'hsk9_9999'); miss(save, GROW.id, 'T5', DAY, RULES);
  Object.assign(save.words[WATER.id], { last: DAY - 1, due: DAY });

  it('holds every met word once, newest first, and keeps two readings apart', () => {
    expect(collected(save, ALL).map(w => w.id)).toEqual([GROW.id, WATER.id, LONG.id]);
  });
  it('narrows by star, difficulty, due day and stage together', () => {
    star(save, WATER.id);
    const words = collected(save, ALL), ids = (f: Partial<ReturnType<typeof noFilter>>, stage: Set<string> | null = null) => filtered(words, save, { ...noFilter(), ...f }, DAY, stage).map(w => w.id);
    expect(ids({ starred: true })).toEqual([WATER.id]);
    expect(ids({ difficult: true })).toEqual([GROW.id]);
    expect(ids({ due: true })).toEqual([WATER.id]);
    expect(ids({}, new Set([LONG.id]))).toEqual([LONG.id]);
    expect(isDue(save, LONG.id, DAY)).toBe(false);
    star(save, WATER.id);
    expect(save.favorites).toEqual([]);
  });
});

describe('favorites in a save', () => {
  it('are none in an older save, and are kept without repeats or junk', () => {
    expect(readSave(JSON.stringify({ v: 1, words: {} })).favorites).toEqual([]);
    expect(readSave(JSON.stringify({ favorites: ['hsk1_0193', 'hsk1_0193', 'nonsense', 4] })).favorites).toEqual(['hsk1_0193']);
  });
});

describe('stages', () => {
  const rows = stageRows(readFileSync('docs/stages.md', 'utf8'));
  const stageOf = (step: string): number | undefined => rows.find(r => r.prefixes.includes(prefixOf(step)))?.n;

  it('are read from the table of docs/stages.md', () => {
    expect(rows.map(r => r.n)).toEqual(rows.map((_, i) => i + 1));
    expect(stageOf('na_intro')).toBe(10);
    expect(stageOf('l3s29b_end')).toBe(29);
    expect(prefixOf('rv_s54a_intro')).toBe('rv_s54a');
  });
  it('cover every chapter of the story test', () => {
    const list = /^const CHAPTERS = (\[\[.*\]\]);$/m.exec(readFileSync('tests/integration/story.spec.ts', 'utf8'))![1];
    for (const [, step] of list.matchAll(/'(\w+_intro)'/g)) expect(stageOf(step), step).toBeGreaterThanOrEqual(9);
  });
  it('are not opened before the player gets there', () => {
    expect(reached(0, {}, stageOf)).toBe(true);
    expect(reached(2, { mountain: 'x' }, stageOf)).toBe(false);
    expect(reached(1, { mountain: 'x' }, stageOf)).toBe(true);
    expect(reached(7, { picnic: 'na_intro' }, stageOf)).toBe(true);
    expect(reached(10, { picnic: 'na_intro' }, stageOf)).toBe(true);
    expect(reached(11, { picnic: 'na_intro' }, stageOf)).toBe(false);
  });
});

describe('flashcards', () => {
  const ids = ['hsk1_0001', 'hsk1_0002', 'hsk1_0003', 'hsk1_0004', 'hsk1_0005', 'hsk1_0006'];
  it('deal the least known first, at most as many as asked, each once', () => {
    const save = newSave();
    save.practice = { [ids[0]]: { rating: 3, day: DAY }, [ids[1]]: { rating: 1, day: DAY }, [ids[2]]: { rating: 2, day: DAY - 1 } };
    expect(deal([...ids, ids[0]], save)).toEqual([ids[3], ids[4], ids[5], ids[1], ids[2], ids[0]]);
    expect(deal(ids, save, 5)).toHaveLength(5);
    expect(deal(ids.slice(0, 2), save, 5)).toHaveLength(2);
  });
  it('bring a missed card back a few cards later, and let it go after enough misses', () => {
    const save = newSave(), r = newRound(ids.slice(0, 5));
    rate(r, save, 0, DAY, DAYS);
    expect(r.queue.indexOf(ids[0])).toBe(AGAIN_GAP);
    for (let i = 0; i < 40 && r.queue.length; i++) rate(r, save, r.queue[0] === ids[0] ? 0 : 2, DAY, DAYS);
    expect(r.queue).toEqual([]);
    expect(r.misses[ids[0]]).toBe(AGAIN_MOST);
    expect(r.missed).toEqual([ids[0]]);
    expect(done(r)).toBe(5);
  });
  it('a round that asks each word once keeps the missed and the helped ones for its end', () => {
    const save = newSave(), [a, b, c] = ids, r = newRound([a, b, c], true);
    rate(r, save, 0, DAY, DAYS); rate(r, save, 1, DAY, DAYS, true); rate(r, save, 1, DAY, DAYS);
    expect(r.queue).toEqual([]);
    expect(r.missed).toEqual([a, b]);
    expect(done(r)).toBe(3);
    expect(unsure(ids, save)).toEqual([a, b, c]);
    rate(newRound([a], true), save, 2, DAY, DAYS);
    expect(unsure(ids, save)).toEqual([b, c]);
  });

  it('never touch what the tests found out', () => {
    const save = newSave();
    miss(save, ids[0], 'T5', DAY, RULES);
    const before = structuredClone({ words: save.words, skills: save.skills, gates: save.gates, at: save.at, day: save.day });
    const r = newRound([ids[0]]);
    rate(r, save, 3, DAY + 9, DAYS);
    expect({ words: save.words, skills: save.skills, gates: save.gates, at: save.at, day: save.day }).toEqual(before);
    expect(readSave(JSON.stringify(save)).practice).toEqual(save.practice);
    expect(readSave(JSON.stringify({ practice: { [ids[0]]: { rating: 9, day: 1 }, junk: { rating: 1, day: 1 } } })).practice).toEqual({});
  });
});

describe('the daily review', () => {
  const W = 'hsk1_0193';
  /** A word taught on DAY that is due the next day. */
  const taughtWord = (): Save => { const s = newSave(); meet(s, W); Object.assign(s.words[W], { last: DAY, due: DAY + 1 }); return s; };
  const card = (s: Save, rating: 0 | 1 | 2 | 3, day: number): void => { s.practice[W] = { rating, day, ...schedule(s, W, rating, day, DAYS) }; };

  it('turns due at the day, not before, and stays due after a long break', () => {
    const s = taughtWord();
    expect([due(s, W, DAY), due(s, W, DAY + 1), due(s, W, DAY + 400)]).toEqual([false, true, true]);
  });
  it('moves a due word on by one wait for Good and two for Easy, up to the longest', () => {
    const good = taughtWord(); card(good, 2, DAY + 1);
    expect(scheduleOf(good, W)).toEqual({ due: DAY + 1 + DAYS[1], step: 1 });
    const easy = taughtWord(); card(easy, 3, DAY + 1);
    expect(scheduleOf(easy, W).step).toBe(2);
    let day = DAY + 1;
    for (let i = 0; i < 9; i++) { card(easy, 3, day); day = scheduleOf(easy, W).due!; }
    expect(scheduleOf(easy, W).step).toBe(DAYS.length - 1);
  });
  it('earns nothing from replaying a card the same day', () => {
    const s = taughtWord(); card(s, 2, DAY + 1);
    const once = scheduleOf(s, W);
    for (let i = 0; i < 20; i++) card(s, 3, DAY + 1);
    expect(scheduleOf(s, W)).toEqual(once);
  });
  it('brings Again and Hard back tomorrow', () => {
    for (const rating of [0, 1] as const) { const s = taughtWord(); card(s, 3, DAY + 1); card(s, rating, DAY + 2); expect(scheduleOf(s, W)).toEqual({ due: DAY + 2 + DAYS[0], step: 0 }); }
  });
  it('lets a later miss in a test bring the word back promptly', () => {
    const s = taughtWord(); card(s, 3, DAY + 1);
    miss(s, W, 'T5', DAY + 2, RULES);
    expect(due(s, W, DAY + 3)).toBe(true);
  });
  it('lets a test after the cards speak, and leaves the test record alone', () => {
    const s = taughtWord(), before = structuredClone(s.words);
    card(s, 2, DAY + 1);
    expect(s.words).toEqual(before);
    right(s, W, 'T5', DAY + 2, RULES);
    expect(scheduleOf(s, W).due).toBe(s.words[W].due);
  });
  it('lists each word once, however many lists it is on', () => {
    const s = taughtWord(); s.favorites = [W]; miss(s, W, 'T5', DAY, RULES);
    const q = queues(s, [W, W], DAY + 9);
    for (const list of Object.values(q)) expect(list).toEqual([W]);
    expect(queues(s, Array.from({ length: 30 }, (_, i) => `hsk1_${String(i).padStart(4, '0')}`), DAY).recent).toHaveLength(RECENT);
  });
});

describe('the journal', () => {
  const W = 'hsk1_0193', SKILL = { window: 12, few: 4, sure: 8, weak: .6, strong: .8 };
  const learn = (s: Save, day: number): void => { for (const k of ['T5', 'T9', 'T8'] as const) right(s, W, k, day, RULES); };

  it('calls a word retained only after unaided recall on different days, and a miss starts over', () => {
    const s = newSave();
    learn(s, DAY); learn(s, DAY);
    expect(retained(s.words[W], RULES, 2)).toBe(false);
    right(s, W, 'T8', DAY + 1, RULES);
    expect(retained(s.words[W], RULES, 2)).toBe(true);
    expect(readSave(JSON.stringify(s)).words[W]).toEqual(s.words[W]);
    miss(s, W, 'T5', DAY + 2, RULES);
    expect(retained(s.words[W], RULES, 2)).toBe(false);
  });
  it('is not moved by tests with choices or by any number of easy cards', () => {
    const s = newSave();
    learn(s, DAY);
    for (let day = DAY + 1; day < DAY + 9; day++) { right(s, W, 'T5', day, RULES); rate(newRound([W]), s, 3, day, DAYS); }
    expect(retained(s.words[W], RULES, 2)).toBe(false);
  });
  it('counts met, practicing, learned and retained, and shows a skill only with enough tries', () => {
    const s = newSave();
    meet(s, 'hsk1_0001'); learn(s, DAY);
    expect(counts(s, [W, 'hsk1_0001', 'hsk1_0999'], RULES, 2)).toEqual({ discovered: 2, practicing: 1, learned: 1, retained: 0 });
    s.skills = { listen: '1101', read: '11', write: '' };
    expect(skillShares(s, SKILL)).toEqual([{ skill: 'listen', share: .75, tries: 4 }]);
  });
  it('knows the stage the player is on', () => {
    const of = (step: string): number | undefined => step === 'na_intro' ? 10 : undefined;
    expect(currentStage({}, of)).toBe(0);
    expect(currentStage({ here: 'cloud' }, of)).toBe(2);
    expect(currentStage({ here: 'square', picnic: 'na_intro' }, of)).toBe(10);
  });
});

describe('the exercises', () => {
  const word = (id: string, hanzi: string, pinyin: string, ex: string): Word => ({ id, hanzi, pinyin, meaning: { vi: id, en: id }, hsk_level: 1, example: { hanzi: ex, pinyin: '', meaning: { vi: '', en: '' } } });
  const buy = word('a', '买', 'mǎi', '我想买水。'), water = word('b', '水', 'shuǐ', '我想喝水。'), tea = word('c', '茶', 'chá', '请喝茶。'), pool = { groups: GROUPS, met: [buy, water, tea], others: [] };

  it('changes one tone at a time, and has nothing to ask of a toneless word', () => {
    expect(toneVariants('hǎo').sort()).toEqual(['hāo', 'háo', 'hào'].sort());
    expect(toneVariants('nǐ hǎo')).toHaveLength(6);
    expect(toneVariants('ma')).toEqual([]);
    expect(question('tone', word('d', '吗', 'ma', ''), pool)).toBeNull();
  });
  it('never offers another reading of the same characters as wrong', () => {
    const hao = word('e', '好', 'hǎo', ''), like = word('f', '好', 'hào', '');
    for (let i = 0; i < 20; i++) expect(question('tone', hao, { ...pool, met: [hao, like] })!.options).not.toContain('hào');
  });
  it('swaps a character for its lookalike', () => {
    expect(lookalikes('买', GROUPS)).toContain('卖');
    const q = question('lookalike', buy, pool)!;
    expect(q.options[q.right]).toBe('买');
    expect(new Set(q.options).size).toBe(q.options.length);
  });
  it('takes the word out of its example, and offers no word that is already there', () => {
    expect(gapped(water)).toBe('我想喝＿＿。');
    const q = question('sentence', water, pool)!;
    expect(q.options[q.right]).toBe('水');
    expect(q.options.sort()).toEqual(['买', '水', '茶'].sort());
    expect(gapped(word('g', '猫', 'māo', '你好。'))).toBeNull();
  });
});

describe('the ribbons', () => {
  it('adds one for each new day of practice, never twice and never for an earlier day', () => {
    const s = newSave();
    expect(practised(s, DAY)).toBe(true);
    expect(practised(s, DAY)).toBe(false);
    expect(practised(s, DAY + 5)).toBe(true);
    expect(practised(s, DAY + 1)).toBe(false);
    expect(ribbons(readSave(JSON.stringify(s)))).toBe(2);
  });
});
