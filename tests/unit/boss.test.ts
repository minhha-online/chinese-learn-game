// The Word-Eater's fight: which words it takes, how each can be asked, and that no question can be solved or lost unfairly.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import config from '../../data/config.json';
import table from '../../data/stages/boss_words.json';
import { ALL, ROUNDS, STAGES, TAUGHT, akin, askable, deal, dealAgain, finished, near, pose, readDeal, unfinished, weakness, written, type Bite, type Facts, type Sentence, type Stage } from '../../src/game/boss';
import { SPLIT } from '../../src/game/forge';
import { KINDS, type KindId } from '../../src/game/kinds';
import { makeRng } from '../../src/game/math';
import type { WordRecord } from '../../src/game/progress';
import { tonesOf } from '../../src/game/tones';
import { WORDS } from '../../src/game/wordforge';
import type { Word } from '../../src/game/words';
import { DAY } from './fixtures';

const read = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;
interface Line { zh: string; vi: string; en: string; words: string[] }
const words = new Map<string, Word>(); for (const f of readdirSync('assets/data/chinese').filter(f => f.startsWith('words_hsk1_')).sort()) for (const w of read<Word[]>(`assets/data/chinese/${f}`)) if (!words.has(w.hanzi)) words.set(w.hanzi, w);
const cards = readFileSync('src/play/cards.ts', 'utf8'), PARTS = new Set([...cards.slice(cards.indexOf('export const PARTS')).matchAll(/([\u4e00-\u9fff]): \[\d/g)].map(m => m[1]));
const strokes = (c: string): number => { const p = `node_modules/hanzi-writer-data/${c}.json`; return existsSync(p) ? read<{ strokes: string[] }>(p).strokes.length : 99; };
const bare = (s: string): string => s.replace(/[^\u4e00-\u9fff]/g, '');
const sentences: Sentence[] = readdirSync('data/stages').filter(f => f.endsWith('_lines.json') && !f.startsWith('boss')).flatMap(f => Object.values(read<Record<string, Line>>(`data/stages/${f}`))).filter(l => l.words.length > 1 && l.words.join('') === bare(l.zh)).map(l => ({ zh: l.zh, words: l.words, mean: { vi: l.vi, en: l.en } }));
const short = config.write_max_strokes.value, most = new Map<string, number>(), count = (c: string): number => { if (!most.has(c)) most.set(c, strokes(c)); return most.get(c)!; };
const f: Facts = {
  pinyin: w => words.get(w)!.pinyin, mean: w => words.get(w)!.meaning, single: w => w.length === 1, whole: w => [...w].every(c => count(c) <= short), part: w => [...w].every(c => count(c) <= short || PARTS.has(c)),
  flies: w => w.length === 1 && tonesOf(words.get(w)!.pinyin).length === 1, parts: w => SPLIT[w] ?? (WORDS.includes(w) ? [w[0], w[1]] : null), thing: w => ['水', '茶', '包子', '一', '二', '三', '日', '月', '猫', '鸡蛋', '火车', '飞机', '书', '桌子', '椅子', '杯子'].includes(w), heard: () => true, sentences,
};
const CAN = new Map<string, readonly KindId[]>();
/** askable, worked out once for each set of words. */
const canOf = (known: readonly string[]) => { const set = new Set(known), name = known.length; return (w: string): readonly KindId[] => { const k = `${name} ${w}`; if (!CAN.has(k)) CAN.set(k, askable(w, set, f)); return CAN.get(k)!; }; };

const record = (change: Partial<WordRecord> = {}): WordRecord => ({ met: true, heard: 1, read: 1, used: 1, remembered: 0, kinds: ['T5', 'T9', 'T8'], streak: 4, misses: 0, missed_in: null, escaped: false, last: DAY - 2, due: DAY + 1, step: 0, ...change });
type Recs = Record<string, WordRecord>;
const ago: Record<Stage, number> = { mountain: 9, cloud: 8, house: 6, market: 5, workshop: 3, day: 2, egg: 0 };
const perfect: Recs = Object.fromEntries(STAGES.flatMap(s => TAUGHT[s].map(w => [w, record({ last: DAY - ago[s], due: DAY - ago[s] + 1 })])));
const HARD: Record<string, KindId> = { 买: 'T7', 卖: 'T7', 睡: 'T2', 四: 'T2', 哪儿: 'T6', 晚: 'T8', 没有: 'T6' };
const weak: Recs = Object.fromEntries(ALL.map((w, i) => [w, HARD[w] ? record({ kinds: [], misses: 2, missed_in: HARD[w], escaped: true, streak: 0 }) : i % 7 === 0 ? record({ kinds: ['T5'], misses: 1, missed_in: 'T5', escaped: true, streak: 0 }) : record({ kinds: i % 3 ? ['T5', 'T9'] : ['T5', 'T9', 'T8'], streak: 1 })]));
const three: Recs = Object.fromEntries(Object.entries(perfect).filter(([w]) => (['mountain', 'cloud', 'house'] as Stage[]).some(s => TAUGHT[s].includes(w))));
const few: Recs = Object.fromEntries(Object.entries(perfect).slice(0, 24));
const k = { escaped: config.bite_escaped.value, miss: config.bite_miss.value, due: config.bite_due.value, kind: config.bite_kind.value, memory: config.bite_memory.value, day: config.bite_day.value, streak: config.bite_streak.value };
const fight = (recs: Recs, seed: number, silent = false): Bite[][] => { const known = Object.keys(recs); return deal({ known, can: canOf(known), weak: w => weakness(recs[w], DAY, 3, k), missedIn: w => recs[w].missed_in, lost: w => recs[w].escaped || recs[w].misses > 0, rng: makeRng(seed), silent }); };
const flat = (d: Bite[][]): Bite[] => d.flat();

describe('the words of the seven stages', () => {
  it('are 132, all in the list, each once and each in a class', () => {
    expect(ALL).toHaveLength(132); expect(new Set(ALL).size).toBe(132);
    expect(ALL.filter(w => !words.has(w))).toEqual([]);
    const classed = new Set(Object.values(table.classes).flat()); expect(ALL.filter(w => !classed.has(w))).toEqual([]);
    expect(table.near.flat().filter(w => !words.has(w))).toEqual([]);
  });
  it('can each be asked in at least two kinds; the small words of grammar, which need a sentence, in at least one', () => {
    const can = canOf(ALL), small = new Set(table.in_sentences);
    expect(ALL.filter(w => can(w).length < (small.has(w) ? 1 : 2)).map(w => `${w} ${can(w)}`)).toEqual([]);
  });
});

describe('near: words that could pass for each other', () => {
  it('knows shared meanings in either language, same sounds and the listed pairs', () => {
    for (const [a, b] of [['二', '两'], ['早上', '上午'], ['他', '她'], ['睡', '睡觉'], ['好看', '好听'], ['车', '火车'], ['电话', '手机']]) { expect(near(a, b, f), `${a} ${b}`).toBe(true); expect(near(b, a, f)).toBe(true); }
    for (const [a, b] of [['买', '卖'], ['早', '晚'], ['大', '小'], ['猫', '狗'], ['冷', '热'], ['这', '那'], ['我', '你']]) expect(near(a, b, f), `${a} ${b}`).toBe(false);
  });
});

describe('the deal', () => {
  for (const [name, recs] of [['a perfect player', perfect], ['a weak player', weak], ['a player of three stages', three], ['24 words', few]] as const) it(`gives ${name} 18 tests, never a kind twice in a row, only words they met`, () => {
    for (let seed = 1; seed <= 250; seed++) {
      const all = flat(fight(recs, seed));
      expect(all).toHaveLength(18);
      all.forEach((b, i) => { if (i) expect(b.k, `seed ${seed} at ${i}`).not.toBe(all[i - 1].k); expect(recs[b.w], b.w).toBeDefined(); expect(canOf(Object.keys(recs))(b.w)).toContain(b.k); });
      expect(new Set(all.map(b => b.w)).size).toBe(18);
    }
  });
  it('keeps to the theme of each round, with twelve kinds or more', () => {
    for (let seed = 1; seed <= 60; seed++) { const d = fight(perfect, seed); d.forEach((r, i) => r.forEach((b, j) => expect(ROUNDS[i][j], `${seed} ${i} ${j}`).toContain(b.k))); expect(new Set(flat(d).map(b => b.k)).size).toBeGreaterThanOrEqual(12); }
  });
  it('takes words from every stage of a perfect player', () => {
    for (let seed = 1; seed <= 60; seed++) for (const s of STAGES) expect(flat(fight(perfect, seed)).some(b => TAUGHT[s].includes(b.w)), s).toBe(true);
  });
  it('takes every word a weak player missed twice, in another kind than the one missed', () => {
    for (let seed = 1; seed <= 100; seed++) { const all = flat(fight(weak, seed)); for (const [w, kind] of Object.entries(HARD)) { const b = all.find(x => x.w === w); expect(b, `${w}, seed ${seed}`).toBeDefined(); expect(b!.k).not.toBe(kind); } }
  });
  it('asks nothing by ear when there is no sound', () => {
    for (let seed = 1; seed <= 60; seed++) for (const b of flat(fight(perfect, seed, true))) expect(KINDS[b.k].skill).not.toBe('listen');
  });
  it('goes through the save and back, and anything broken is dealt anew', () => {
    const d = fight(perfect, 5); expect(readDeal(written(d))).toEqual(d);
    for (const bad of [undefined, '', 'x', written(d).slice(0, 40), written(d).replace(/:T\d+/, ':T99')]) expect(readDeal(bad)).toBeNull();
  });
});

describe('a lost round', () => {
  it('asks the same words again in other kinds, easier when missed, and fits between its neighbours', () => {
    const can = canOf(ALL);
    for (let seed = 1; seed <= 80; seed++) {
      const d = fight(weak, seed);
      d.forEach((round, i) => {
        const before = round[1].k, after = d[i + 1]?.[0].k ?? null, missed = new Set([round[1].w]), now = dealAgain({ r: i, round, can, missed, before, after });
        expect(new Set(now.map(b => b.w))).toEqual(new Set(round.map(b => b.w)));
        [before, ...now.map(b => b.k), after].forEach((x, j, l) => { if (j) expect(x).not.toBe(l[j - 1]); });
        const was = round[1], is = now.find(b => b.w === was.w)!; if (can(was.w).length > 3) expect(is.k).not.toBe(was.k);
      });
    }
  });
  const players = [['a perfect player', perfect], ['a weak player', weak], ['a player of three stages', three], ['24 words', few]] as const;
  it.each(players)('never asks %s by ear while the sound is swallowed, nor Pigsy before he is back', (_, recs) => {
    const can = canOf(Object.keys(recs));
    for (let seed = 1; seed <= 200; seed++) { const d = fight(recs, seed); for (let r = 2; r < 4; r++) for (let hit = 0; hit < 3; hit++) {
      const now = dealAgain({ r, round: d[r], can, missed: new Set([d[r][hit].w]), before: d[r][hit].k, after: d[r + 1][0].k }), tag = `seed ${seed}: ${written([now])}`;
      if (r === 2) for (const b of now) expect(KINDS[b.k].skill, tag).not.toBe('listen'); else expect(['T6', 'T14'], tag).not.toContain(now[0].k);
    } }
  });
  it.each(players)('asks %s nothing by ear once they play without sound', (_, recs) => {
    const can = canOf(Object.keys(recs));
    for (let seed = 1; seed <= 200; seed++) { const d = fight(recs, seed); d.forEach((round, r) => { for (const before of [null, 'T5', 'T14', 'T6'] as const) { const now = dealAgain({ r, round, can, missed: new Set(), before, after: null, silent: true }); for (const b of now) expect(KINDS[b.k].skill, `seed ${seed}: ${written([round])} to ${written([now])}`).not.toBe('listen'); } }); }
  });
});

describe('a question', () => {
  const known = new Set(ALL), can = canOf(ALL);
  it('puts only words beside the right one that must be told apart: same class or look-alikes, never near ones', { timeout: 30_000 }, () => { // every word in every kind, among all sentences: pure work, and more with each stage
    for (const w of ALL) for (const kind of can(w)) for (let seed = 1; seed <= 12; seed++) {
      const z = pose({ w, k: kind }, known, ['茶', '我', '大', '买'], f, makeRng(seed)), tag = `${w} ${kind}`, side = [w, ...z.others];
      if (['T1', 'T7', 'T10'].includes(kind)) expect(z.others.length, tag).toBe(2);
      if (kind === 'T5') expect(z.others.length, tag).toBeGreaterThan(1); // a third one lends the liar its meaning
      if (kind === 'T4') expect(z.others.length, tag).toBeGreaterThanOrEqual(3);
      side.forEach((a, i) => side.slice(i + 1).forEach(b => expect(near(a, b, f), `${tag}: ${a} ${b}`).toBe(false)));
      if (kind !== 'T7') for (const x of z.others) expect(akin(w, x, f), `${tag}: ${x}`).toBe(true);
      if (kind === 'T6') { expect(z.holes!.map(h => z.sentence!.words[h.at])).toContain(w); for (const h of z.holes!) { const right = z.sentence!.words[h.at]; expect(h.boards).toContain(right); expect(h.boards.length).toBeGreaterThanOrEqual(3); for (const x of h.boards) if (x !== right) expect(near(x, right, f), `${tag}: ${x} for ${right}`).toBe(false); } }
      if (kind === 'T14') { const { a, b, at } = z.twin!; expect(a.words[at]).toBe(w); expect(near(w, b.words[at], f)).toBe(false); expect(a.mean.vi).not.toBe(b.mean.vi); expect(a.mean.en).not.toBe(b.mean.en); expect(a.words.length).toBeLessThanOrEqual(4); }
      if (kind === 'T9') for (const r of z.rounds!) { const s = sentences.find(x => x.zh === r.say), truth = s?.mean ?? f.mean(w); expect(r.show.vi === truth.vi, `${tag}: ${r.say}`).toBe(r.honest); expect(r.show.en === truth.en).toBe(r.honest); }
      if (kind === 'T12') { expect(z.sentence!.words.filter(x => x === w)).toHaveLength(1); expect([...z.sentence!.zh].filter(c => w.includes(c))).toHaveLength(w.length); }
      if (kind === 'T7') { expect(z.calls).toHaveLength(4); expect(new Set(z.calls)).toEqual(new Set(side)); z.calls!.forEach((c, i) => { if (i) expect(c).not.toBe(z.calls![i - 1]); }); }
    }
  });
  it('no fixed row of answers gets a player past the Lie Detector', () => {
    const rows = new Map<string, number>(), N = 400;
    for (let seed = 1; seed <= N; seed++) { const rng = makeRng(seed), row = [0, 1].flatMap(() => pose({ w: '买', k: 'T9' }, known, [], f, rng).rounds!.map(r => Number(r.honest))).join(''); rows.set(row, (rows.get(row) ?? 0) + 1); }
    expect(rows.size).toBe(16); expect(Math.max(...rows.values()) / N).toBeLessThan(.15);
  });
});

describe('the mouth', () => {
  it('opens when every stage was finished or all its words were tested', () => {
    const none = (): boolean => false, all = (): boolean => true;
    expect(unfinished({}, none)).toEqual(STAGES); expect(unfinished({}, all)).toEqual([]);
    expect(unfinished(Object.fromEntries(STAGES.map(s => [s, 'done'])), none)).toEqual([]);
    expect(finished('egg', { egg: 'ea_end' }, w => w !== '对')).toBe(false);
    expect(unfinished({ egg: 'done' }, w => !TAUGHT.egg.includes(w) && !TAUGHT.day.includes(w))).toEqual(['day']);
  });
});

describe('the lines of the fight and the film', () => {
  const lines = read<Record<string, Line>>('data/stages/boss_lines.json'), known = new Set<string>([...ALL, ...table.glue]);
  it('use only words the player was taught', () => { for (const [k, l] of Object.entries(lines)) expect(l.words.filter(w => !known.has(w)), k).toEqual([]); });
  it('name every character of the sentence, but for the name 八戒', () => { for (const [k, l] of Object.entries(lines)) expect(bare(l.zh).replaceAll('八戒', ''), k).toBe(l.words.join('')); });
  it('never show 再见 before the player says it', () => { for (const [k, l] of Object.entries(lines)) expect(l.zh.includes('再见'), k).toBe(false); });
});
