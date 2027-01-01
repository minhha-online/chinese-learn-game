// I01 (docs/learning-efficiency.md): the mixed round of the book. The B cases are run against the A chooser before they
// are trusted together, and the picker is tried with made-up sums.
import { describe, expect, it } from 'vitest';
import { chooseExercise, type Input } from '../../../../src/efficiency/e01a/choose';
import type { Case } from '../../../../src/efficiency/e01b/check';
import { evidenceFrom, pickExercise, type Turn } from '../../../../src/efficiency/i01/pick';
import { fitOn } from '../../../../src/efficiency/i01/flag';
import { emptySummary, type Summaries } from '../../../../src/learning/mastery';
import CASES from '../../../../tools/efficiency/e01b/cases.json';

describe('the chooser against the history cases (E01A with E01B)', () => {
  for (const c of CASES as unknown as Case[]) {
    it(c.caseId, () => {
      const { eligible, support, useDefault } = c.expected;
      for (let seed = 0; seed < 40; seed++) {
        const got = chooseExercise({ ...c.input, seed } as unknown as Input);
        expect(got.usedDefault).toBe(useDefault);
        if (c.input.enabled !== false) expect(got.support).toBe(support);
        if (useDefault) expect([null, c.input.hostKind]).toContain(got.kind); else expect(eligible).toContain(got.kind);
      }
    });
  }
});

const WATER = 'hsk1_0193', DAY = 20_000;
const sum = (marks: string, more: object = {}) => ({ ...emptySummary(), attempts: marks.length, lastIndependent: marks.includes('1') ? DAY - 1 : null, recent: [...marks].map((m, i) => ({ d: 0, at: i, id: '', ok: m === '1' ? 1 : 0 } as const)), ...more });
const turn = (more: Partial<Turn> = {}): Turn => ({ wordId: WATER, index: 0, can: ['tone', 'lookalike', 'sentence', 'write'], sums: {}, sound: true, previous: null, seed: 1, day: DAY, ...more });
const exercises = (t: Partial<Turn>): string[] => [...new Set(Array.from({ length: 30 }, (_, seed) => pickExercise(turn({ ...t, seed }))!.exercise))].sort();

describe('the mixed round', () => {
  it('lets the skills take turns', () => {
    expect([0, 1, 2, 3].map(index => pickExercise(turn({ index }))!.exercise)).toEqual(['sentence', 'write', 'tone', 'sentence']);
  });

  it('keeps the book’s own choice for a new player', () => {
    expect(exercises({})).toEqual(['sentence']);
    expect(exercises({ can: ['lookalike'] })).toEqual(['lookalike']);
  });

  it('gives a weak reader the easier exercise and a strong one the harder', () => {
    const sums = (marks: string): Summaries => ({ [`${WATER} read`]: sum(marks) });
    expect(exercises({ sums: sums('00101') })).toEqual(['lookalike']);
    expect(exercises({ sums: sums('111111111') })).toEqual(['sentence']);
    expect(exercises({ sums: sums('11101') })).toEqual(['lookalike', 'sentence']);
    // Never the same as the question before.
    expect(exercises({ sums: sums('11101'), previous: 'sentence' })).toEqual(['lookalike']);
  });

  it('holds the harder exercise back after help', () => {
    const sums = { [`${WATER} read`]: sum('111111111', { lastAssisted: DAY }) };
    expect(exercises({ sums })).toEqual(['lookalike', 'sentence']);
  });

  it('asks no tones with the sound off, and passes the turn on', () => {
    expect(pickExercise(turn({ index: 2, sound: false }))!.exercise).toBe('sentence');
    expect(pickExercise(turn({ can: ['tone'], sound: false }))).toBeNull();
    expect(pickExercise(turn({ can: [] }))).toBeNull();
  });

  it('passes the turn on when the word has nothing for that skill', () => {
    expect(pickExercise(turn({ index: 1, can: ['sentence'] }))!.exercise).toBe('sentence');
  });
});

describe('the events made from the sums', () => {
  it('are none for a word never tried', () => { expect(evidenceFrom({}, WATER, 'read', DAY)).toEqual([]); });

  it('are dated with the newest day the sums know, so old ones are let go', () => {
    const sums = { [`${WATER} read`]: sum('111111111', { lastIndependent: DAY - 60 }) };
    expect(evidenceFrom(sums, WATER, 'read', DAY).every(e => (e as unknown as { day: number }).day === DAY - 60)).toBe(true);
    expect(pickExercise(turn({ sums }))!.choice.support).toBe('unknown');
  });
});

describe('the switch', () => {
  it('follows the setting, on for everyone, unless the address says otherwise', () => {
    expect(fitOn(false, '')).toBe(false);
    expect(fitOn(false, '?fit=on')).toBe(true);
    expect(fitOn(false, '?fit=yes')).toBe(false);
    expect(fitOn(true, '')).toBe(true);
    expect(fitOn(true, '?fit=off')).toBe(false);
    expect(fitOn(undefined, '')).toBe(true);
  });
});
