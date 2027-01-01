// E04A (docs/learning-efficiency.md, E04): the talk's rules, on its own toy shop.
import { describe, expect, it } from 'vitest';
import { choose, faults, leave, replies, retry, start, type Graph } from '../../../../src/efficiency/e04a/talk';
import SHOP from '../../../../tools/efficiency/e04a/shop.json';

const shop = SHOP as Graph;

describe('a talk', () => {
  it('has no faults', () => { expect(faults(shop)).toEqual([]); });
  it('lets two different things reach the end', () => {
    for (const [id, coins] of [['tea', 1], ['water', 2]] as const) expect(choose(shop, start(shop), id, 0)).toMatchObject({ node: 'sold', coins, outcome: 'done' });
  });
  it('says why a dear thing is not sold, and the talk goes on', () => {
    const s = choose(shop, start(shop), 'cake', 0);
    expect(s).toMatchObject({ node: 'hello', coins: 3, outcome: null, turn: 1 });
    expect(s.feedback?.en).toContain('5 coins');
    expect(choose(shop, s, 'water', 1).outcome).toBe('done');
  });
  it('ignores the second tap of a double tap', () => {
    const once = choose(shop, start(shop), 'cake', 0);
    expect(choose(shop, once, 'tea', 0)).toBe(once);
  });
  it('ignores an unknown choice, and any choice after the end', () => {
    const s = start(shop);
    expect(choose(shop, s, 'nothing', 0)).toBe(s);
    const over = leave(s);
    expect(choose(shop, over, 'tea', over.turn)).toBe(over);
    expect(replies(shop, over)).toEqual([]);
  });
  it('can be left and started again', () => {
    const over = leave(start(shop));
    expect(over).toMatchObject({ outcome: 'left', coins: 3 });
    expect(retry(shop, over)).toMatchObject({ node: 'hello', coins: 3, outcome: null, turn: 2 });
  });
  it('is not run with faults', () => {
    const bad = structuredClone(shop);
    bad.nodes.hello.choices[0].to = 'nowhere';
    bad.nodes.sold.line = 'nothing';
    expect(faults(bad)).toHaveLength(2);
  });
});
