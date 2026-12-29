import { describe, expect, it } from 'vitest';
import lines from '../../data/stages/market_lines.json';
import { blamed, holding, slips } from '../../src/game/order';

describe('slips', () => {
  it('names nothing when the order is right', () => { expect(slips(['卖', '两个', '包子'], ['卖', '两个', '包子'])).toEqual([]); });
  it('names only the words that were chosen wrongly', () => {
    expect(slips(['买', '两个', '包子'], ['卖', '两个', '包子'])).toEqual(['卖']);
    expect(slips(['买', '五个', '包子'], ['卖', '两个', '包子'])).toEqual(['卖', '两', '个']);
  });
});

describe('the lines of the Night Market', () => {
  it('say 两 before a counting word, never 二', () => { for (const l of Object.values(lines)) expect(l.zh).not.toMatch(/二[个块]/); });
});

describe('the words a slip costs', () => {
  const road = ['开', '开车', '车', '火车', '电视'];
  it('a word of the step costs itself, and not the longer words that hold it', () => {
    expect(blamed(road, ['车'])).toEqual(['车']);
    expect(blamed(['书店', '书'], ['书'])).toEqual(['书']);
    expect(blamed(road, ['开', '电视'])).toEqual(['开', '电视']);
  });
  it('a character that is no word of the step costs the words that hold it', () => { expect(blamed(['打电话', '电视'], ['打'])).toEqual(['打电话']); });
  it('a name that fits nothing, or no name at all, costs every word', () => { expect(blamed(road, ['茶'])).toEqual(road); expect(blamed(road)).toEqual(road); });
  it('a character that cannot be written costs each word it is written in', () => { expect(holding(road, '车')).toEqual(['开车', '车', '火车']); });
});
