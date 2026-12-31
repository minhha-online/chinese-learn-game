import { describe, expect, it } from 'vitest';
import { FIRST_STEP, RETIRED, current, resumeStep } from '../../src/story/resume';

const known = (id: string): boolean => ['pc_intro', 'na_intro', 'l3s31a_end'].includes(id);

describe('where a saved story goes on from', () => {
  it('begins at the first step with nothing saved', () => {
    expect(resumeStep(undefined, known)).toBe(FIRST_STEP);
    expect(resumeStep('', known)).toBe(FIRST_STEP);
  });
  it('keeps a step it knows, however far on, so a later save never starts again', () => {
    for (const id of ['pc_intro', 'na_intro', 'l3s31a_end']) expect(resumeStep(id, known)).toBe(id);
  });
  it('falls back to the first step for a name nothing knows', () => {
    for (const id of ['gone_step', 'constructor', '__proto__']) expect(resumeStep(id, known)).toBe(FIRST_STEP);
  });
  it('looks up a retired name before anything else', () => {
    const retired = new Map([['old_name', 'na_intro'], ['pc_intro', 'l3s31a_end']]);
    expect(resumeStep('old_name', known, retired)).toBe('na_intro');
    expect(resumeStep('pc_intro', known, retired)).toBe('l3s31a_end');
    expect(current('na_intro', retired)).toBe('na_intro');
  });
  it('has retired nothing yet', () => expect(RETIRED.size).toBe(0));
});
