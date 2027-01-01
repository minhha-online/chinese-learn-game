// Recall beyond handwriting (U02): what counts, what is left ungraded, and that no skill moves another.
import { describe, expect, it } from 'vitest';
import config from '../../../../data/config.json';
import { learned, readSave, retained, type Rules } from '../../../../src/game/progress';
import { judge, normalize } from '../../../../src/upgrades/recall/answer';
import { chips, chipText, noEvidence, tally, toAttempt } from '../../../../src/upgrades/recall/evidence';
import { startExercise, type Caps, type Outcome } from '../../../../src/upgrades/recall/exercise';
import { ITEMS } from '../../../../src/upgrades/recall/items';
import { TODAY, WATER, lin } from './fixtures';

interface Word { id: string; hanzi: string; example: { hanzi: string } }
const WORDS = new Map(Object.values(import.meta.glob<{ default: Word[] }>('../../../../assets/data/chinese/words_hsk1_*.json', { eager: true })).flatMap(m => m.default).map(w => [w.id, w]));
const CLIPS = Object.keys(import.meta.glob('../../../../assets/audio/voice/hsk1_0{193,252}_ex.mp3'));
const item = (id: string) => ITEMS.find(x => x.id === id)!;
function run(id: string, caps: Partial<Caps> = {}) {
  const out: Outcome[] = [];
  return { x: startExercise(item(id), { audio: true, typing: true, ...caps }, { seed: 3, day: TODAY, emit: o => out.push(o) }), out };
}
const IDS = { event: 'e', question: 'q', at: 1 };

describe('the drafts', () => {
  it('use words of the lists, their own example sentences and recordings that exist', () => {
    for (const i of ITEMS) {
      expect(WORDS.has(i.word), i.id).toBe(true);
      if (i.form !== 'usage') expect(i.zh).toBe(WORDS.get(i.word)!.example.hanzi);
      if (i.clip) expect(CLIPS.some(c => c.endsWith(`/${i.clip}.mp3`)), i.clip).toBe(true);
      if (i.form === 'listening') expect(i.clip).toBeDefined();
      expect(i.answers.accepted.filter(a => i.answers.rejected.map(normalize).includes(normalize(a))), i.id).toEqual([]);
      expect(judge(i.choices[0].label.vi, i.answers), i.id).toBe('right');
    }
  });
  it('neither ask nor hint with the answer in view', () => {
    for (const i of ITEMS) for (const t of [i.prompt.vi, i.prompt.en, i.help.vi, i.help.en]) for (const a of i.answers.accepted) {
      const words = normalize(t).split(/[^\p{L}]+/u);
      // A question may offer both sides (buy or sell); it may not offer only the right one.
      if (!i.answers.rejected.some(r => words.includes(normalize(r)))) expect(words, `${i.id}: ${a}`).not.toContain(normalize(a));
    }
  });
});

describe('a typed answer', () => {
  it('is the same answer in other spacing, marks, capitals and Unicode forms', () => {
    const water = item('listen.water').answers;
    for (const a of ['Nước', '  nước. ', 'nước'.normalize('NFD'), 'MỘT  CỐC NƯỚC!', 'ｗａｔｅｒ', '“water”']) expect(judge(a, water), a).toBe('right');
    expect(judge(' 再 见！', item('use.goodbye').answers)).toBe('right');
    expect(judge('老师，再见', item('use.goodbye').answers)).toBe('right');
  });
  it('keeps diacritics and characters apart, and marks nothing unknown as wrong', () => {
    expect(judge('nuoc', item('listen.water').answers)).toBe('unsure');
    expect(judge('nuớc', item('listen.water').answers)).toBe('unsure');
    expect(judge('再會', item('use.goodbye').answers)).toBe('unsure');
    expect(judge('trà', item('listen.water').answers)).toBe('wrong');
  });
  it('two accepted synonyms count alike', () => {
    const a = run('read.father'), b = run('read.father');
    a.x.submit('trà'); b.x.submit('tea');
    expect(a.out).toEqual(b.out);
    expect(a.out).toEqual([{ item: 'read.father', word: 'hsk1_0017', dimension: 'read', day: TODAY, correct: true, scored: true, independent: true, response: 'recall' }]);
  });
  it('an unknown synonym is left ungraded, and the answer can still be looked at', () => {
    const { x, out } = run('read.father');
    x.submit('thức uống nóng');
    expect([x.view.verdict, x.view.phase, out.length]).toEqual(['unsure', 'answering', 0]);
    x.reveal(); x.finish();
    expect(out).toMatchObject([{ correct: null, scored: false, independent: false }]);
    expect(JSON.stringify(out)).not.toContain('thức uống');
  });
  it('an empty one is none', () => {
    const { x } = run('read.father');
    x.submit('   ');
    expect([x.view.verdict, x.view.phase]).toEqual([null, 'answering']);
  });
});

describe('what counts', () => {
  it('grades the first answer only', () => {
    const { x, out } = run('read.father');
    x.submit('nước'); x.retry(); x.submit('trà'); x.finish();
    expect(out).toMatchObject([{ correct: false }]);
    expect(out).toHaveLength(1);
  });
  it('a hint leaves no unaided credit', () => {
    const { x, out } = run('read.father');
    x.help(); x.submit('trà');
    expect(out).toMatchObject([{ correct: true, independent: false }]);
    expect(tally(noEvidence(), out[0], IDS).sums['hsk1_0017 read']).toMatchObject({ attempts: 1, unaided: 0, assisted: 1 });
  });
  it('a self-check and a shown answer are practice', () => {
    const { x, out } = run('read.father');
    x.reveal(); x.selfCheck(true); x.finish();
    expect(out).toMatchObject([{ correct: null, scored: false }]);
    expect(tally(noEvidence(), out[0], IDS)).toEqual(noEvidence());
  });
  it('a choice is recognition, also where typing is not possible', () => {
    const { x, out } = run('read.father', { typing: false });
    x.submit('trà'); expect(out).toHaveLength(0);
    x.choose('tea');
    expect(out).toMatchObject([{ correct: true, response: 'recognition' }]);
    expect(toAttempt(out[0], IDS)).not.toHaveProperty('memory');
  });
  it('leaving records nothing', () => {
    const { x, out } = run('use.drink');
    x.help(); x.skip();
    expect([x.view.phase, out]).toEqual(['skipped', []]);
  });
});

describe('listening', () => {
  it('takes no answer before the recording was played', () => {
    const { x, out } = run('listen.water');
    x.submit('nước'); expect(out).toHaveLength(0);
    x.played(); x.submit('nước');
    expect(out).toMatchObject([{ dimension: 'listen', scored: true, correct: true }]);
  });
  it.each<[string, (x: ReturnType<typeof run>['x']) => void, Partial<Caps>]>([
    ['the sound is muted after it started', x => { x.played(); x.soundLost(); }, {}],
    ['there is no sound from the start', () => {}, { audio: false }],
    ['the recording is missing or cut off', x => x.soundLost(), {}],
  ])('counts nothing when %s', (_, act, caps) => {
    const { x, out } = run('listen.water', caps);
    act(x); x.submit('nước'); x.finish();
    expect(x.view.silent).toBe(true);
    expect(out).toMatchObject([{ correct: null, scored: false }]);
    expect(tally(noEvidence(), out[0], IDS)).toEqual(noEvidence());
  });
});

describe('the evidence', () => {
  it('Lin: strong hearing, weaker writing, without drawing first; the hint changes neither count', () => {
    const shown = chips(lin(), WATER, null);
    expect(shown.map(c => [c.skill, c.unaided, c.tries])).toEqual([['listen', 9, 10], ['read', 0, 0], ['write', 2, 6], ['use', 0, 0]]);
    expect(shown.map(c => chipText(c, TODAY, 'en'))).toEqual(['Hearing: 9 of 10 on your own, last time 3 days ago', 'Reading: not assessed', 'Writing: 2 of 6 on your own, last time 7 days ago', 'Use: not assessed']);
    expect(chipText(shown[1], TODAY, 'vi')).toBe('Đọc: chưa đánh giá');
  });
  it('a goal changes the order and nothing else', () => {
    const e = lin(), plain = chips(e, WATER, null), writing = chips(e, WATER, 'writing');
    expect([writing[0].skill, chips(e, WATER, 'travel')[0].skill]).toEqual(['write', 'listen']);
    for (const c of writing) expect(c).toEqual(plain.find(x => x.skill === c.skill));
  });
  it('a second skill leaves the first as it was', () => {
    const before = lin(), { x, out } = run('use.drink');
    x.submit('喝');
    const after = tally(before, { ...out[0], word: WATER }, IDS);
    expect(after.sums).toEqual(before.sums);
    expect(after.use[WATER]).toEqual({ tries: 1, unaided: 1, lastIndependent: TODAY });
    expect(toAttempt(out[0], IDS)).toBeNull();
  });
  it('a v1 save keeps its labels, and gets no credit for what it did before', () => {
    const save = readSave(JSON.stringify({ v: 1, words: { [WATER]: { heard: 4, read: 2, used: 3, kinds: ['T2', 'T4', 'T5', 'T13'], recalled: 3, recalledDay: 1, last: 1 }, hsk1_0017: { heard: 2, read: 1, kinds: ['T2', 'T5'], last: 1 } } }));
    const rules: Rules = { reviewDays: config.review_days, helpEvery: config.help_fades_every.value, learnKinds: config.learn_kinds.value };
    expect([learned(save.words[WATER], rules), retained(save.words[WATER], rules, config.retained_days), learned(save.words.hsk1_0017, rules)]).toEqual([true, true, false]);
    for (const c of chips(noEvidence(), WATER, null)) expect(c.tries).toBe(0);
  });
});
