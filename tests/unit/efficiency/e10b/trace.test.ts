// E10B (docs/learning-efficiency.md, E10): the pairs keep their results, and the checker notices when one does not.
import { describe, expect, it } from 'vitest';
import { check, saved, time, type Pair } from '../../../../src/efficiency/e10b/trace';
import TRACES from '../../../../tools/efficiency/e10b/traces.json';

const pairs = TRACES as unknown as Pair[];
const broken = (id: string, change: (p: Pair) => void): string => {
  const copy = structuredClone(pairs);
  change(copy.find(p => p.caseId === id)!);
  return check(copy).join('; ');
};

describe('the pairs', () => {
  it('pass the check', () => { expect(check(pairs)).toEqual([]); });
  it('save nothing on a first visit', () => { expect(saved(pairs[0])).toBe(0); });
  it('save waiting on a repeat and keep the study time', () => {
    for (const p of pairs.slice(1)) {
      expect(saved(p)).toBeGreaterThan(0);
      expect(time(p.fast).study).toBe(time(p.normal).study);
    }
  });
});

describe('the checker notices', () => {
  it('a shorter input window', () => { expect(broken('repeat-visit', p => { p.fast.steps.find(s => s.id === 'order')!.windowMs = 3000; })).toContain('input window'); });
  it('cut-off sound', () => { expect(broken('repeat-visit', p => { p.fast.steps.find(s => s.id === 'voice')!.ms = 200; })).toContain('voice may not change'); });
  it('shorter feedback', () => { expect(broken('review-deck', p => { p.fast.steps.find(s => s.id === 'miss')!.ms = 100; })).toContain('miss may not change'); });
  it('a skipped question', () => { expect(broken('review-deck', p => { p.fast.steps = p.fast.steps.filter(s => s.id !== 'card1'); })).toContain('card1 is gone'); });
  it('another result', () => { expect(broken('return-walk', p => { p.fast = { ...p.fast, position: 'square' }; })).toContain('somewhere else'); });
  it('a dropped save', () => { expect(broken('return-walk', p => { p.fast.steps.pop(); })).toContain('save is gone'); });
});
