import { expect, test } from 'vitest';
import type { Step } from '../../src/play/play';
import { both, halves } from '../../src/play/text';

test('two texts stand one after the other in both languages', () => {
  expect(both({ vi: 'Sai rồi.', en: 'No.' }, { vi: 'Thử lại!', en: 'Try again!' })).toEqual({ vi: 'Sai rồi. Thử lại!', en: 'No. Try again!' });
});

test('a step with two halves is the same step, and keeps what it had', () => {
  const step = { who: 'wukong', next: 'x' } as Step, same = halves(step);
  expect(same).toBe(step); expect(same).toEqual({ who: 'wukong', next: 'x', clauses: true });
});
