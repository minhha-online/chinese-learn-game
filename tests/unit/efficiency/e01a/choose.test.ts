// E01A (docs/learning-efficiency.md, E01): the chooser's own cases. The ids are real words; the histories are made up.
import { describe, expect, it } from 'vitest';
import { chooseExercise, RULES, type Choice, type Input } from '../../../../src/efficiency/e01a/choose';
import { REASONS } from '../../../../src/efficiency/e01a/reasons';
import { KINDS, type KindId, type Skill } from '../../../../src/game/kinds';
import type { Attempt } from '../../../../src/learning/events';
import CASES from '../../../../tools/efficiency/e01a/cases.json';

const WATER = 'hsk1_0193', OTHER = 'hsk1_0252', DAY = 20_000;
const ALL = Object.keys(KINDS) as KindId[];
let n = 0;
/** One graded try for each mark, oldest first: '1' right, '0' missed. */
const tries = (skill: Skill, marks: string, more: Partial<Attempt> = {}): Attempt[] => [...marks].map(m => {
  const i = ++n;
  return { eventId: `e${i}`, question: `q${i}`, type: 'first', word: WATER, skill, kind: skill === 'write' ? 'T12' : skill === 'read' ? 'T5' : 'T9', ok: m === '1', day: DAY - 1, at: i, source: 'practice', content: 'test', ...more };
});
const ask = (more: Partial<Input> = {}): Input => ({
  wordId: WATER, skill: 'read', evidence: [], eligibleKinds: ['T3', 'T4', 'T5'], previousKind: null,
  capabilities: { sound: true, writing: true }, hostKind: 'T5', seed: 1, day: DAY, ...more,
});
const writing = (more: Partial<Input> = {}): Input => ask({ skill: 'write', eligibleKinds: ['T8', 'T12', 'T13'], hostKind: 'T12', ...more });
const SEEDS = Array.from({ length: 50 }, (_, i) => i);
/** Every kind that any seed can give. */
const drawn = (input: Input): (KindId | null)[] => [...new Set(SEEDS.map(seed => chooseExercise({ ...input, seed }).kind))].sort();

describe('the example cases', () => {
  for (const c of CASES) {
    it(c.caseId, () => { expect(chooseExercise({ ...c.input, seed: c.seed } as unknown as Input)).toMatchObject(c.expected); });
  }
  it('have ids of their own', () => { expect(new Set(CASES.map(c => c.caseId)).size).toBe(CASES.length); });
});

describe('what it goes by', () => {
  it('keeps reading hard and helps the writing of the same word', () => {
    const evidence = [...tries('read', '111111111'), ...tries('write', '001001')];
    expect(chooseExercise(ask({ evidence }))).toMatchObject({ kind: 'T3', support: 'less' });
    expect(chooseExercise(writing({ evidence }))).toMatchObject({ kind: 'T8', support: 'more', reason: 'more-help' });
  });

  it('keeps the two readings of a character apart', () => {
    const evidence = tries('read', '111111111', { word: OTHER });
    expect(chooseExercise(ask({ evidence }))).toMatchObject({ kind: 'T5', reason: 'little-history', usedDefault: true });
  });

  it('follows the shipped thresholds at their edges', () => {
    expect(chooseExercise(ask({ evidence: tries('read', '111') })).support).toBe('unknown'); // under 4 tries
    expect(chooseExercise(ask({ evidence: tries('read', '1111') })).support).toBe('usual');
    expect(chooseExercise(ask({ evidence: tries('read', '00111') })).support).toBe('more'); // 0.6 is weak
    expect(chooseExercise(ask({ evidence: tries('read', '1111111') })).support).toBe('usual'); // strong needs 8 tries
    expect(chooseExercise(ask({ evidence: tries('read', '00111111111') })).support).toBe('less'); // 9 of 11
    expect(chooseExercise(ask({ evidence: tries('read', '00001111111111111111') })).support).toBe('less'); // only the newest 12
  });

  it('counts a try once, however often it arrives', () => {
    const once = tries('read', '1111');
    const again = once.map(e => ({ ...e }));
    const synced = once.map(e => ({ ...e, eventId: `${e.eventId}-copy` })); // the same question under a new event id
    expect(chooseExercise(ask({ evidence: [...once, ...again, ...synced] })).support).toBe('usual');
  });

  it('does not take help as doing it alone', () => {
    expect(chooseExercise(ask({ evidence: tries('read', '111111111', { assisted: true }) }))).toMatchObject({ support: 'unknown', reason: 'little-history' });
    const strong = tries('read', '111111111');
    // Help on the newest question holds the harder kind back.
    for (const newest of [tries('read', '1', { assisted: true }), tries('read', '1', { type: 'hint' })]) {
      expect(chooseExercise(ask({ evidence: [...strong, ...newest] }))).toMatchObject({ support: 'less', reason: 'mixed' });
    }
  });

  it('ignores what was only seen, rated or recovered', () => {
    const evidence = (['exposure', 'rating', 'resolved'] as const).flatMap(type => tries('read', '11111111', { type }));
    expect(chooseExercise(ask({ evidence })).support).toBe('unknown');
  });

  it('lets old tries go, and takes a day ahead of the clock as today', () => {
    const old = tries('read', '111111111', { day: DAY - RULES.maxAgeDays - 1 });
    expect(chooseExercise(ask({ evidence: old })).support).toBe('unknown');
    expect(chooseExercise(ask({ evidence: tries('read', '111111111', { day: DAY - RULES.maxAgeDays }) })).support).toBe('less');
    expect(chooseExercise(ask({ evidence: tries('read', '111111111', { day: DAY + 500 }) })).support).toBe('less');
  });
});

describe('after misses', () => {
  it('gives a kind easier than the one missed', () => {
    const evidence = tries('write', '11111100', { kind: 'T13' });
    expect(drawn(writing({ evidence }))).toEqual(['T12', 'T8']);
  });

  it('never a harder one where no easier one is left', () => {
    const evidence = tries('write', '11111100', { kind: 'T8' });
    expect(drawn(writing({ evidence, previousKind: 'T8' }))).toEqual(['T12']);
    expect(chooseExercise(writing({ evidence })).kind).toBe('T8');
  });

  it('is not cleared by a helped success', () => {
    const evidence = [...tries('write', '11111100', { kind: 'T13' }), ...tries('write', '1', { assisted: true })];
    expect(chooseExercise(writing({ evidence })).reason).toBe('after-misses');
  });

  it('is cleared by one success alone', () => {
    expect(chooseExercise(writing({ evidence: tries('write', '111111001') })).reason).toBe('mixed');
  });
});

describe('what the device can do', () => {
  it('never asks a listening question with the sound off', () => {
    for (const marks of ['', '000000', '111111111']) {
      for (const hostKind of ALL) {
        for (const skill of ['listen', 'read', 'write'] as const) {
          for (const kind of drawn(ask({ skill, hostKind, eligibleKinds: ALL, evidence: tries(skill, marks), capabilities: { sound: false, writing: true } }))) {
            if (kind) expect(KINDS[kind].skill).not.toBe('listen');
          }
        }
      }
    }
  });

  it('never asks for writing where one cannot write', () => {
    const input = writing({ evidence: tries('write', '111111111'), capabilities: { sound: true, writing: false } });
    expect(chooseExercise(input)).toEqual<Choice>({ kind: null, support: 'less', reason: 'no-fit', usedDefault: true });
  });
});

describe('the host', () => {
  it('keeps its choice with no history or no eligible kind', () => {
    expect(chooseExercise(ask())).toEqual<Choice>({ kind: 'T5', support: 'unknown', reason: 'little-history', usedDefault: true });
    expect(chooseExercise(ask({ eligibleKinds: [], evidence: tries('read', '111111111') }))).toMatchObject({ kind: 'T5', reason: 'no-fit' });
  });

  it('keeps its choice when only the kind just played fits', () => {
    expect(chooseExercise(ask({ eligibleKinds: ['T3'], previousKind: 'T3', evidence: tries('read', '1111') }))).toMatchObject({ kind: 'T5', reason: 'only-previous' });
  });

  it('gets its own choice back when the feature is off', () => {
    const input = writing({ enabled: false, hostKind: 'T9', capabilities: { sound: false, writing: false }, evidence: tries('write', '111111111') });
    expect(chooseExercise(input)).toMatchObject({ kind: 'T9', reason: 'off' });
  });

  it('never has the kind just played chosen for it', () => {
    for (const previousKind of ['T3', 'T4', 'T5'] as const) expect(drawn(ask({ previousKind, evidence: tries('read', '1111') }))).not.toContain(previousKind);
  });

  it('can even out the kinds it has used', () => {
    expect(drawn(ask({ evidence: tries('read', '1111'), used: { T3: 2, T4: 2 } }))).toEqual(['T5']);
  });
});

describe('the same input', () => {
  it('gives the same answer, in whatever order it comes, and stays as it was', () => {
    const evidence = [...tries('read', '1101'), ...tries('write', '0011')];
    for (const seed of SEEDS) {
      const input = ask({ seed, evidence }), before = structuredClone(input);
      const got = chooseExercise(input);
      expect(chooseExercise(input)).toEqual(got);
      expect(chooseExercise({ ...input, evidence: [...evidence].reverse(), eligibleKinds: ['T5', 'T4', 'T3', 'T4'] })).toEqual(got);
      expect(input).toEqual(before);
    }
  });

  it('has words for every reason', () => {
    for (const r of Object.values(REASONS)) { expect(r.vi).toBeTruthy(); expect(r.en).toBeTruthy(); }
  });
});
