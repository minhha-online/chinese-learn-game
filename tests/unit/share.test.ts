import { describe, expect, it } from 'vitest';
import { partOf } from '../integration/share';

const TOTAL = 20;
/** The tests of each part, by their place in the whole list. */
function parts(tests: number): number[][] {
  const all: number[][] = Array.from({ length: TOTAL }, () => []);
  for (let i = 0; i < tests; i++) all[partOf(i, TOTAL) - 1].push(i);
  return all;
}

describe('sharing the browser tests over the machines', () => {
  it.each([0, 1, 19, 20, 21, 2461])('plays every one of %i tests exactly once', tests => {
    expect(parts(tests).flat().sort((a, b) => a - b)).toEqual(Array.from({ length: tests }, (_, i) => i));
  });

  it('gives no part more than two tests above another', () => {
    const sizes = parts(2461).map(p => p.length);
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(2);
  });

  it.each([2, 4, 5])('gives every part all kinds when each kind comes back every %i tests', every => {
    for (const p of parts(2461)) expect(new Set(p.map(i => i % every)).size).toBe(every);
  });
});
