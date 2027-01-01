// E03A (docs/learning-efficiency.md, E03): the steps of the Hán Việt exercise, on its own two words.
import { describe, expect, it } from 'vitest';
import { available, choose, next, showMe, skip, start, type Item } from '../../../../src/efficiency/e03a/hanviet';
import ITEMS from '../../../../tools/efficiency/e03a/items.json';

const [student, careful] = ITEMS as unknown as Item[];

describe('the steps in Vietnamese', () => {
  it('guesses, reveals, checks the meaning and ends', () => {
    let s = choose(student, start('vi'), 'a');
    expect(s).toMatchObject({ step: 'reveal', selectedId: 'a', feedback: 'right', assisted: false });
    s = choose(student, next(s), 'c');
    expect(s).toMatchObject({ step: 'check', feedback: 'right', assisted: false });
    expect(next(s).step).toBe('done');
  });
  it('goes on to the reveal after a wrong guess, and holds at a wrong meaning', () => {
    let s = choose(careful, start('vi'), 'a');
    expect(s).toMatchObject({ step: 'reveal', feedback: 'not-yet' });
    s = choose(careful, next(s), 'c');
    expect(s).toMatchObject({ step: 'check', feedback: 'not-yet', assisted: true });
    expect(next(s)).toBe(s);
    expect(choose(careful, s, 'd')).toMatchObject({ feedback: 'right', assisted: true });
  });
  it('marks "not sure" as help', () => { expect(showMe(start('vi'))).toMatchObject({ step: 'reveal', assisted: true, selectedId: null }); });
  it('can be left at any point', () => { expect(skip(next(choose(student, start('vi'), 'a')))).toMatchObject({ step: 'done', feedback: 'skipped' }); });
  it('ignores a choice of another step', () => { const s = start('vi'); expect(choose(student, s, 'c')).toBe(s); });
});

describe('in English', () => {
  it('shows the readings with no Vietnamese test', () => {
    const s = start('en');
    expect(s.step).toBe('reveal');
    expect(next(s).step).toBe('done');
  });
});

describe('what is not shown', () => {
  it('a word with no Hán Việt', () => { expect(available({ ...student, hanViet: '' })).toBe(false); });
  it('characters that are read two ways', () => { expect(available(student, ['xuésheng', 'xuéshēng'])).toBe(false); });
  it('two right answers or twin options', () => {
    expect(available({ ...student, choices: { ...student.choices, match: student.choices.match.map(c => ({ ...c, right: true })) } })).toBe(false);
    expect(available({ ...student, choices: { ...student.choices, meaning: [student.choices.meaning[0], { id: 'x', text: 'người đi học' }] } })).toBe(false);
  });
  it('but both example words are', () => { expect([available(student), available(careful)]).toEqual([true, true]); });
});
