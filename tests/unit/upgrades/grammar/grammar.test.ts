// Grammar puzzles (U03): word order is judged apart from vocabulary, and only what isolates a relation says anything about it.
import { describe, expect, it } from 'vitest';
import { briefs, rejections } from '../../../../src/upgrades/grammar/briefs';
import DATA from '../../../../src/upgrades/grammar/briefs.json';
import { evaluate, summarize, type Asked, type GrammarEvent, type Pattern, type Result, type Stage } from '../../../../src/upgrades/grammar/evaluate';
import { PATTERNS, PUZZLES, TILES, needsOf } from '../../../../src/upgrades/grammar/puzzles';
import { startPuzzle, type Session } from '../../../../src/upgrades/grammar/session';

interface Word { id: string; hanzi: string }
const WORDS = new Map(Object.values(import.meta.glob<{ default: Word[] }>('../../../../assets/data/chinese/words_hsk*.json', { eager: true })).flatMap(m => m.default).map(w => [w.id, w]));
const MET = new Set(WORDS.keys());
const ask = (pattern: Pattern, roles: Record<string, string>, more: Partial<Asked> = {}): Asked =>
  ({ pattern, intent: { roles, negated: false }, stage: 'independent', tiles: TILES, needs: [], met: MET, helped: false, ...more });
const zai = (said: string, roles = { figure: '苹果', place: '书包里' }, more: Partial<Asked> = {}): Result => evaluate(said.split(' '), ask(PATTERNS.zai, roles, more))!;

describe('a sentence', () => {
  it('right and alone proves the construction', () => { expect(zai('苹果 在 书包里')).toEqual({ verdict: 'accepted', key: 'right', grammar: 'right', proves: true }); });
  it('a natural paraphrase is accepted and proves nothing', () => { expect(zai('书包里 有 苹果')).toEqual({ verdict: 'accepted', key: 'paraphrase', grammar: null, proves: false }); });
  it.each<[string, string, Result['key'], Result['grammar']]>([
    ['roles swapped', '书包里 在 苹果', 'swapped', 'wrong'], ['a look-alike word', '苹果 再 书包里', 'contrast', 'wrong'], ['the words out of order', '苹果 书包里 在', 'order', 'wrong'],
    ['a word twice', '苹果 在 在 书包里', 'extra', null], ['another thing', '水 在 书包里', 'vocabulary', null], ['half a sentence', '苹果 在', 'incomplete', null],
    ['a denial that was not asked for', '苹果 不 在 书包里', 'polarity', 'wrong'],
  ])('%s', (_, said, key, grammar) => { expect(zai(said)).toMatchObject({ verdict: 'incorrect', key, grammar, proves: false }); });
  it('swapped people are told apart from wrong words', () => {
    const q = ask(PATTERNS.shi, { subject: '他', identity: '老师' });
    expect(evaluate(['老师', '是', '他'], q)).toMatchObject({ key: 'swapped', grammar: 'wrong' });
    expect(evaluate(['他', '是', '学生'], q)).toMatchObject({ key: 'vocabulary', grammar: null });
    expect(evaluate(['他', '有', '老师'], q)).toMatchObject({ key: 'contrast', grammar: 'wrong' });
  });
  it('denial is its own slot', () => {
    const q = ask(PATTERNS.you, { owner: '书包里', thing: '水' }, { intent: { roles: { owner: '书包里', thing: '水' }, negated: true } });
    expect(evaluate(['书包里', '没有', '水'], q)).toMatchObject({ verdict: 'accepted', proves: true });
    expect(evaluate(['书包里', '有', '水'], q)).toMatchObject({ key: 'polarity', grammar: 'wrong' });
  });
  it('an unmet word is a missing prerequisite, never a grammar mistake', () => {
    const met = new Set(MET); met.delete('hsk1_0271');
    expect(zai('苹果 在 书包里', undefined, { met })).toEqual({ verdict: 'missing_prerequisite', key: 'missing_words', grammar: null, proves: false, missing: ['hsk1_0271'] });
  });
  it.each<[Stage, boolean, Result['verdict']]>([['intro', false, 'accepted'], ['guided', false, 'guided'], ['independent', true, 'guided']])('%s, helped %s, proves nothing', (stage, helped, verdict) => {
    expect(zai('苹果 在 书包里', undefined, { stage, helped })).toMatchObject({ verdict, grammar: null, proves: false });
    expect(zai('书包里 在 苹果', undefined, { stage, helped })).toMatchObject({ grammar: null });
  });
  it('a sentence that can be read two ways is not marked', () => {
    const both: Pattern = { id: 'fixture.both', contrasts: [], templates: [
      { slots: [{ role: 'figure', of: ['who'] }, { lit: '在' }, { role: 'other', of: ['who'] }], negated: false, tested: true },
      { slots: [{ role: 'other', of: ['who'] }, { lit: '在' }, { role: 'figure', of: ['who'] }], negated: false, tested: true },
    ] };
    expect(evaluate(['他', '在', '她'], ask(both, { figure: '他', other: '她' }))).toMatchObject({ verdict: 'ambiguous', grammar: null });
  });
  it('an empty one is no answer', () => { expect(evaluate([], ask(PATTERNS.zai, {}))).toBeNull(); });
});

describe('the three puzzles', () => {
  it('go from an introduction to a new object or speaker, with words of the lists', () => {
    for (const p of PUZZLES) {
      expect(p.prompts.map(x => x.stage)).toEqual(['intro', 'guided', 'independent', 'transfer']);
      expect(new Set(p.prompts.map(x => JSON.stringify(x.intent))).size).toBe(4);
      for (const x of p.prompts) {
        for (const id of needsOf(p, x)) expect(WORDS.has(id), id).toBe(true);
        // Every prompt can be solved with the tiles on the table.
        const t = PATTERNS[p.id].templates.find(y => y.tested && y.negated === x.intent.negated)!, answer = t.slots.map(s => 'lit' in s ? s.lit : x.intent.roles[s.role]);
        for (const tile of answer) expect(x.offered, `${x.id} ${tile}`).toContain(tile);
        expect(evaluate(answer, ask(PATTERNS[p.id], x.intent.roles, { intent: x.intent, stage: x.stage, needs: needsOf(p, x) }))).toMatchObject({ verdict: expect.stringMatching(/accepted|guided/) });
        expect(x.situation.vi).not.toMatch(/\p{Script=Han}/u);
      }
    }
  });
  it('a tile says the words it is made of', () => {
    for (const t of Object.values(TILES)) expect(t.words.map(w => WORDS.get(w)!.hanzi).join('')).toBe(t.text);
  });
  const play = (id: string, answers: (s: Session) => string[]) => {
    const events: GrammarEvent[] = [], puzzle = PUZZLES.find(p => p.id === id)!;
    const s = startPuzzle(puzzle, { met: MET, seed: 1, day: 10, emit: e => events.push(e) }) as Session;
    const say = (words: string[]): void => { for (const w of words) s.add(s.step.offered.findIndex((x, k) => x === w && !s.step.said.includes(w))); s.check(); };
    return { s, events, say, puzzle, answers };
  };
  it('the first answer of a prompt is the one kept; retries and unmet words are not counted against it', () => {
    const { s, events, say } = play('shi', () => []);
    say(['我', '是', '学生']); s.next();
    say(['他', '是', '老师']); s.next();
    say(['她', '医生', '是']); expect(s.step.result?.verdict).toBe('incorrect');
    s.next(); say(['她', '是', '医生']); s.next();
    say(['他', '不', '是', '医生']); s.next();
    expect(s.step.done).toBe(true);
    expect(events).toHaveLength(4);
    expect(summarize(events)).toEqual({ 'fixture.identity identify': { tries: 2, right: 1, wrong: 1, lastDay: 10, slips: { order: 1 } } });
    // Delivered twice, or in another order, it is the same.
    expect(summarize([...events, ...events].reverse())).toEqual(summarize(events));
  });
  it('is not offered with unmet words, and judging changes nothing', () => {
    expect(startPuzzle(PUZZLES[0], { met: new Set(), seed: 1, day: 1, emit: () => {} })).toHaveProperty('unavailable');
    const freeze = (x: unknown): void => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } };
    freeze(PUZZLES); freeze(PATTERNS); freeze(TILES);
    const { s, say } = play('zai', () => []);
    say(['书', '在', '桌子上']);
    expect(s.step.result?.verdict).toBe('accepted');
  });
});

describe('the ten briefs', () => {
  it('are ten, complete, and none is reviewed', () => {
    expect(briefs.map(b => b.name)).toEqual(['是', '有 / 没有', '在', '想 / 要', '比', '了', '把', '被', '如果…就…', '虽然…但是…']);
    expect(rejections(DATA as never, MET)).toEqual([]);
    for (const b of briefs) expect(b.review).toBe('awaiting');
  });
  it('report a missing relation, an unknown version and half a text', () => {
    const b = { ...briefs[0], words: ['hsk9_9999'], explain: { vi: 'có', en: ' ' }, topic: '' };
    expect(rejections({ version: 1, briefs: [b] }, MET).map(r => `${r.why} ${r.field}`)).toEqual(['missing_relation topic', 'missing_relation words:hsk9_9999', 'incomplete_text explain']);
    expect(rejections({ version: 2, briefs: [b] }, MET)).toMatchObject([{ why: 'unsupported_version' }]);
  });
});
