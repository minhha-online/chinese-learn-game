// E10A (docs/learning-efficiency.md, E10): what is shortened, and what never is.
import { describe, expect, it } from 'vitest';
import { pace, type ActionType, type Input } from '../../../../src/efficiency/e10a/pace';

const input = (over: Partial<Input> = {}): Input => ({ mode: 'fast', actionType: 'transition', alreadySeen: true, required: false, audioActive: false, pendingInput: false, safeDestination: 'village', baseMs: 3000, ...over });
const ALL: ActionType[] = ['direction', 'transition', 'return', 'teaching', 'question', 'feedback', 'writing', 'timed', 'audio', 'save'];

describe('speed mode', () => {
  it('dismisses a repeated direction, shortens a fade, walks back at once', () => {
    expect(pace(input({ actionType: 'direction' }))).toEqual({ action: 'dismiss', delayMs: 0, reason: 'seen' });
    expect(pace(input())).toEqual({ action: 'shorten', delayMs: 250, reason: 'seen' });
    expect(pace(input({ actionType: 'return' }))).toEqual({ action: 'travel', delayMs: 200, reason: 'seen' });
  });
  it('never makes a wait longer', () => { expect(pace(input({ baseMs: 100 })).delayMs).toBe(100); });
  it.each([
    ['a first time', { alreadySeen: false }, 'first-time'], ['a required one', { required: true }, 'required'], ['while sound plays', { audioActive: true }, 'sound'],
    ['with input waiting', { pendingInput: true }, 'input'], ['one the player moves on', { baseMs: null }, 'manual'],
  ] as const)('leaves %s alone', (_, over, reason) => {
    for (const actionType of ['direction', 'transition', 'return'] as const) expect(pace(input({ actionType, ...over }))).toMatchObject({ action: 'keep', reason });
  });
  it('does not travel with no safe stop', () => { expect(pace(input({ actionType: 'return', safeDestination: null }))).toMatchObject({ action: 'keep', reason: 'no-safe-stop' }); });
  it('leaves study, play and saving alone', () => {
    for (const actionType of ALL.slice(3)) expect(pace(input({ actionType }))).toEqual({ action: 'keep', delayMs: 3000, reason: 'not-eligible' });
  });
});

describe('normal mode', () => {
  it('is what the game does today', () => {
    for (const actionType of ALL) for (const baseMs of [null, 0, 900]) expect(pace(input({ mode: 'normal', actionType, baseMs }))).toEqual({ action: 'keep', delayMs: baseMs, reason: 'normal' });
  });
});
