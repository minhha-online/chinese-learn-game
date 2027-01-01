// I04 (docs/efficiency/i04/handoff.md): the E06B matrix and the E10B pairs through their modules, which kind of line a step
// shows, and the two switches.
import { describe, expect, it } from 'vitest';
import { help, type Input } from '../../../../src/efficiency/e06a/help';
import { pace, type Input as Wait } from '../../../../src/efficiency/e10a/pace';
import { cardTime } from '../../../../src/efficiency/i04/card';
import { switchedOn } from '../../../../src/efficiency/i04/flag';
import { lineType } from '../../../../src/efficiency/i04/line';
import settings from '../../../../src/efficiency/i04/settings.json';
import matrix from '../../../../tools/efficiency/e06b/matrix.json';
import traces from '../../../../tools/efficiency/e10b/traces.json';

describe('the switches', () => {
  it('are on, and the address can turn one off', () => {
    expect(settings).toEqual({ help: true, speed: true });
    expect([switchedOn('help', undefined, ''), switchedOn('help', undefined, '?help=off'), switchedOn('speed', undefined, '?help=off')]).toEqual([true, false, true]);
  });
  it('are turned on one at a time by the address', () => {
    for (const name of ['help', 'speed'] as const) expect([switchedOn(name, false, ''), switchedOn(name, false, `?${name}=on`)]).toEqual([false, true]);
  });
});

describe('the kind of line', () => {
  const running = { done: false, note: false };
  it.each([
    ['an answer', { ...running, done: true, kind: 'T4', talk: true }, 'teach'],
    ['a word shown for the first time', { ...running, teach: true, kind: 'T4' }, 'teach'],
    ['a note about a word', { ...running, note: true }, 'teach'],
    ['a step that only teaches', { ...running, words: ['水'], talk: true }, 'teach'],
    ['someone talking', { ...running, talk: true }, 'talk'],
    ['a question', { ...running, kind: 'T4', words: ['水'] }, 'question'],
  ] as const)('%s', (_, s, type) => { expect(lineType(s)).toBe(type); });
});

describe('E06B on E06A', () => {
  const cases = matrix as unknown as { input: Input; expected: object }[];
  it('has its 54 cases', () => { expect(cases).toHaveLength(54); });
  it.each(cases.map((c, i) => [i, c] as const))('case %i', (_, c) => { expect(help(c.input)).toMatchObject(c.expected); });
});

describe('E10B on E10A', () => {
  it.each(traces)('$caseId: fast changes only what may change, and saves what it says', t => {
    const fast = t.normal.steps.flatMap(s => {
      const out = pace({ mode: 'fast', actionType: s.type, alreadySeen: s.alreadySeen, required: s.required, audioActive: !!(s as { audioActive?: boolean }).audioActive, pendingInput: false, safeDestination: s.type === 'return' ? 'square' : null, baseMs: s.ms } as Wait);
      return out.action === 'dismiss' ? [] : [{ id: s.id, ms: out.delayMs }];
    });
    expect(fast).toEqual(t.fast.steps.map(s => ({ id: s.id, ms: s.ms })));
    for (const s of t.normal.steps) expect(pace({ mode: 'normal', actionType: s.type, alreadySeen: true, required: false, audioActive: false, pendingInput: false, safeDestination: 'square', baseMs: s.ms } as Wait)).toMatchObject({ action: 'keep', delayMs: s.ms });
  });
});

describe('the wait before a word’s card', () => {
  const card = { mode: 'fast', seen: true, voice: false, t: .3, wait: 1.5 } as const;
  it('ends early once it has been seen and the word is said', () => { expect(cardTime(card)).toBe(1.5); });
  it.each([['the first one', { seen: false }], ['while the word is said', { voice: true }], ['without speed mode', { mode: 'normal' }], ['before the short wait is up', { t: .2 }], ['afterwards', { t: 3 }]] as const)('stays as it is: %s', (_, change) => {
    const c = { ...card, ...change };
    expect(cardTime(c)).toBe(c.t);
  });
});
