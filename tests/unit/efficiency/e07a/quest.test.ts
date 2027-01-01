// E07A (docs/learning-efficiency.md, E07): the quest's states, on its own small world.
import { describe, expect, it } from 'vitest';
import { act, actions, idle, output, resume, type State, type World } from '../../../../src/efficiency/e07a/quest';
import WORLD from '../../../../tools/efficiency/e07a/world.json';

const world = WORLD as World;
const seek = (): State => act(world, idle(), 'discover');
const finish = (): State => act(world, act(world, act(world, seek(), 'go', 'gate'), 'next'), 'go', 'bridge');

describe('the chain', () => {
  it('goes clue by clue to the end and leaves a picture that can be put away', () => {
    expect(output(world, seek())).toMatchObject({ clueId: 'one', availableActions: ['hint', 'go', 'alt', 'cancel'] });
    const end = finish();
    expect(end).toMatchObject({ step: 'ended', outcome: 'finished', reveal: true });
    expect(act(world, end, 'hide').reveal).toBe(false);
    expect(act(world, end, 'return')).toMatchObject({ step: 'idle', destination: 'square' });
  });
  it('says a wrong place is wrong and goes on', () => { expect(act(world, seek(), 'go', 'pond')).toMatchObject({ step: 'seeking', clueId: 'one', outcome: 'wrong-place' }); });
  it('has a way without walking', () => { expect(act(world, seek(), 'alt').step).toBe('found'); });
  it('gives a hint once', () => { const s = act(world, seek(), 'hint'); expect(s.hinted).toBe(true); expect(actions(world, s)).not.toContain('hint'); });
  it('can be left from every step, back to where the player was', () => {
    let s = seek();
    expect(act(world, s, 'cancel')).toMatchObject({ step: 'idle', outcome: 'cancelled', destination: 'square' });
    s = act(world, s, 'go', 'gate');
    expect(act(world, s, 'return')).toMatchObject({ step: 'idle', destination: 'square' });
  });
  it('ignores what is not offered', () => { const s = idle(); expect(act(world, s, 'go', 'gate')).toBe(s); });
});

describe('what is not offered', () => {
  it.each([
    ['a beginner', { completedStages: [], knownIds: [] }],
    ['a word of the last clue not known', { knownIds: ['w-door'] }],
    ['a place of the last clue missing', { landmarks: ['gate'] }],
  ])('%s sees no quest', (_, less) => { expect(actions({ ...world, ...less }, idle())).toEqual([]); });
});

describe('after an interruption', () => {
  it('goes on where it was', () => { const s = act(world, seek(), 'go', 'gate'); expect(resume(world, s)).toEqual(s); });
  it('ends safely when the place has gone', () => {
    const s = seek();
    expect(resume({ ...world, landmarks: [] }, s)).toMatchObject({ step: 'idle', outcome: 'unavailable', destination: 'square' });
    expect(act({ ...world, landmarks: [] }, s, 'alt')).toMatchObject({ step: 'idle', outcome: 'unavailable' });
  });
});
