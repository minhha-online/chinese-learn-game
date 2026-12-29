// The questioning of Stage 7: every question has a true answer, one suspect alone lies, and the clues leave one thief.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ANSWERS, CLAIMS, CLUES, SHELL, SLOTS, SUSPECTS, arrange, clueIn, holds, judge, lies, misplaced, missing, promising, stillPossible, type Round } from '../../src/game/egg';

const LINES = JSON.parse(readFileSync('data/stages/egg_lines.json', 'utf8')) as Record<string, { zh: string }>;
const spoken = new Set(Object.values(LINES).map(l => l.zh));
/** Every sentence the boards of a round can make, with and without 吗. */
const all = (round: Round): { got: string[]; ma: boolean }[] => SLOTS[round][0].flatMap(a => SLOTS[round][1].flatMap(b => SLOTS[round][2].flatMap(c => [true, false].map(ma => ({ got: [a, b, c], ma })))));
const ROUNDS: Round[] = ['first', 'second'];
const asked = (round: Round): string[] => all(round).flatMap(({ got, ma }) => { const v = judge(got, ma); return v.kind === 'ask' ? [v.q] : []; });

describe('what the boards can say', () => {
  // Written by hand, by someone who reads Chinese, not taken from judge().
  const EXPECTED: [Round, ma: boolean, kind: string, about: string | undefined, sentences: string][] = [
    ['first', false, 'ask', undefined, '你在哪儿 谁在哪儿 鸡蛋在哪儿 你有什么 谁有什么 谁有鸡蛋'], ['first', false, 'tell', '吗', '你有鸡蛋'], ['first', false, 'odd', undefined, '鸡蛋有什么 鸡蛋有鸡蛋'],
    ['first', false, 'place', '在', '你在什么 谁在什么 鸡蛋在什么 你在鸡蛋 谁在鸡蛋 鸡蛋在鸡蛋'], ['first', false, 'where', '哪儿', '你有哪儿 谁有哪儿 鸡蛋有哪儿'],
    ['first', true, 'ask', undefined, '你有鸡蛋'], ['first', true, 'any', undefined, '你有什么'], ['first', true, 'odd', undefined, '鸡蛋有什么 鸡蛋有鸡蛋'], ['first', true, 'double', '吗', '你在哪儿 谁在哪儿 鸡蛋在哪儿 谁有什么 谁有鸡蛋'],
    ['first', true, 'place', '在', '你在什么 谁在什么 鸡蛋在什么 你在鸡蛋 谁在鸡蛋 鸡蛋在鸡蛋'], ['first', true, 'where', '哪儿', '你有哪儿 谁有哪儿 鸡蛋有哪儿'],
    ['second', false, 'ask', undefined, '你有什么 你吃什么 你吃了谁 你吃了什么 你看见了谁 你看见了什么 谁有什么 谁有鸡蛋 谁吃什么 谁吃鸡蛋 谁吃了什么 谁吃了鸡蛋 谁看见了谁 谁看见了什么 谁看见了鸡蛋 杯子里有谁 杯子里有什么'],
    ['second', false, 'tell', '吗', '你有鸡蛋 你吃鸡蛋 你吃了鸡蛋 你看见了鸡蛋 杯子里有鸡蛋'], ['second', false, 'odd', undefined, '你有谁 谁有谁 你吃谁 谁吃谁 谁吃了谁'],
    ['second', true, 'ask', undefined, '你有鸡蛋 你吃鸡蛋 你吃了鸡蛋 你看见了鸡蛋 杯子里有鸡蛋'],
    ['second', true, 'any', undefined, '你有谁 你有什么 你吃谁 你吃什么 你吃了谁 你吃了什么 你看见了谁 你看见了什么 杯子里有谁 杯子里有什么'],
    ['second', true, 'double', '吗', '谁有谁 谁有什么 谁有鸡蛋 谁吃谁 谁吃什么 谁吃鸡蛋 谁吃了谁 谁吃了什么 谁吃了鸡蛋 谁看见了谁 谁看见了什么 谁看见了鸡蛋'],
    ...[false, true].map((ma): [Round, boolean, string, string, string] => ['second', ma, 'inside', '里', '杯子里吃谁 杯子里吃什么 杯子里吃鸡蛋 杯子里吃了谁 杯子里吃了什么 杯子里吃了鸡蛋 杯子里看见了谁 杯子里看见了什么 杯子里看见了鸡蛋']),
  ];
  it('is 36 and 72 sentences, and every one has the right verdict', () => {
    expect(all('first')).toHaveLength(36); expect(all('second')).toHaveLength(72);
    for (const r of ROUNDS) for (const { got, ma } of all(r)) {
      const zh = got.join(''), rows = EXPECTED.filter(e => e[0] === r && e[1] === ma && e[4].split(' ').includes(zh)), v = judge(got, ma);
      expect(rows, zh).toHaveLength(1); expect([v.kind, 'about' in v ? v.about : undefined], zh + (ma ? '吗' : '')).toEqual([rows[0][2], rows[0][3]]);
    }
  });
  it('is a question when it is well built', () => {
    expect(judge(['你', '吃了', '什么'], false)).toEqual({ kind: 'ask', q: '你吃了什么？' });
    expect(judge(['你', '有', '鸡蛋'], true)).toEqual({ kind: 'ask', q: '你有鸡蛋吗？' });
    expect(judge(['鸡蛋', '在', '哪儿'], false)).toEqual({ kind: 'ask', q: '鸡蛋在哪儿？' });
    expect(judge(['杯子里', '有', '谁'], false)).toEqual({ kind: 'ask', q: '杯子里有谁？' });
  });
  it('names the word that went wrong', () => {
    expect(judge(['你', '在', '哪儿'], true)).toEqual({ kind: 'double', about: '吗' });
    expect(judge(['谁', '有', '鸡蛋'], true)).toEqual({ kind: 'double', about: '吗' });
    expect(judge(['你', '有', '鸡蛋'], false)).toEqual({ kind: 'tell', about: '吗' });
    expect(judge(['你', '在', '什么'], false)).toEqual({ kind: 'place', about: '在' });
    expect(judge(['你', '有', '哪儿'], false)).toEqual({ kind: 'where', about: '哪儿' });
    expect(judge(['杯子里', '吃了', '什么'], false)).toEqual({ kind: 'inside', about: '里' });
  });
  it('never blames a word in a sentence that is good Chinese', () => {
    for (const s of [['你', '吃', '谁'], ['谁', '有', '谁'], ['谁', '吃了', '谁'], ['鸡蛋', '有', '什么']]) expect(judge(s, false)).toEqual({ kind: 'odd' });
  });
  it('never has 吗 beside a word that asks', () => { for (const r of ROUNDS) for (const q of asked(r)) if (/谁|什么|哪儿/.test(q)) expect(q).not.toContain('吗'); });
});

describe('the answers', () => {
  it('there are 25 questions, each spoken, and each suspect has a spoken answer', () => {
    const qs = new Set(ROUNDS.flatMap(asked)); expect(qs.size).toBe(25); expect(Object.keys(ANSWERS).sort()).toEqual([...qs].sort());
    for (const q of qs) { expect(spoken, q).toContain(q); for (const s of SUSPECTS) { expect(LINES[ANSWERS[q][s]], `${s}: ${q}`).toBeDefined(); expect(CLAIMS[ANSWERS[q][s]], ANSWERS[q][s]).toBeDefined(); } }
  });
  it('are true, but for one suspect', () => {
    const liars = new Set(Object.values(ANSWERS).flatMap(a => SUSPECTS.filter(s => lies(s, a[s]))));
    expect([...liars]).toEqual(['dad']);
  });
  it('hold a lie that the eye can catch, and it is one the player must find', () => {
    expect(holds(['杯子里', 'holds', '茶'])).toBe(false);
    expect(CLUES.second.some(c => c.lines.some(l => lies(c.who, l)))).toBe(true);
    expect(lies('dad', 'eg_cup_table')).toBe(true);
  });
  it('tell eating from having eaten', () => { expect(ANSWERS['你吃鸡蛋吗？'].pigsy).not.toBe(ANSWERS['你吃了鸡蛋吗？'].pigsy); });
});

describe('the clues', () => {
  it('can all be got, each from its own suspect', () => { for (const r of ROUNDS) for (const c of CLUES[r]) expect(asked(r).some(q => clueIn(r, c.who, ANSWERS[q][c.who])?.id === c.id), c.id).toBe(true); });
  it('need three good questions at most', () => {
    for (const [r, qs] of [['first', ['你有鸡蛋吗？', '你有什么？', '鸡蛋在哪儿？']], ['second', ['你看见了谁？', '你吃了什么？', '杯子里有什么？']]] as const) {
      expect(missing(r, qs.flatMap(q => SUSPECTS.flatMap(s => clueIn(r, s, ANSWERS[q][s])?.id ?? [])))).toEqual([]);
    }
  });
  it('leave one thief, and leave more than one while the look into the cup or the alibi is missing', () => {
    const ids = [...CLUES.first, ...CLUES.second].map(c => c.id);
    expect(stillPossible(ids, true)).toEqual(['dad']);
    expect(stillPossible(ids, false).length).toBeGreaterThan(1);
    expect(stillPossible(ids.filter(i => i !== 'alibi'), true)).toEqual(SHELL);
    expect(stillPossible([], false)).toEqual(SUSPECTS);
  });
  it('lie on a path that starts at any promising board and never at another', () => {
    for (const r of ROUNDS) {
      const good = (got: string[], ma: boolean): boolean => { const v = judge(got, ma); return v.kind === 'ask' && SUSPECTS.some(s => clueIn(r, s, ANSWERS[v.q][s])); };
      for (const a of SLOTS[r][0]) expect(promising(r, [a], null, [])).toBe(all(r).some(x => x.got[0] === a && good(x.got, x.ma)));
      expect(promising(r, [], null, CLUES[r].map(c => c.id))).toBe(false);
    }
  });
});

describe('在 and 有', () => {
  it('both put a thing in its place', () => {
    expect(arrange(['猫', '在', '桌子下'])).toEqual({ kind: 'right', thing: '猫', place: '桌子下' });
    expect(arrange(['桌子下', '有', '猫'])).toEqual({ kind: 'right', thing: '猫', place: '桌子下' });
  });
  it('mean something else turned round', () => {
    expect(arrange(['桌子下', '在', '猫']).kind).toBe('upside'); expect(arrange(['猫', '有', '桌子下']).kind).toBe('owns'); expect(arrange(['猫', '在', '猫']).kind).toBe('same'); expect(arrange(['桌子下', '有', '椅子上']).kind).toBe('same');
  });
  it('blame only what was wrong', () => {
    expect(misplaced(['桌子下', '在', '猫'], '猫', '桌子下')).toEqual(['在']); expect(misplaced(['猫', '有', '桌子下'], '猫', '桌子下')).toEqual(['有']);
    expect(misplaced(['猫', '在', '椅子上'], '猫', '桌子下')).toEqual(['椅子上']); expect(misplaced(['猫', '在', '猫'], '猫', '桌子下')).toEqual(['猫']);
  });
});
