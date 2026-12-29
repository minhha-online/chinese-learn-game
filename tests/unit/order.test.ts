import { describe, expect, it } from 'vitest';
import lines from '../../data/stages/market_lines.json';
import { slips } from '../../src/game/order';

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
