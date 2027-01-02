// P3.2: who is asked to help with the tea, and in which order (src/walks/offer.ts).
import { describe, expect, it } from 'vitest';
import { meet, newSave, type Save } from '../../src/game/progress';
import { teaErrand } from '../../src/walks/offer';
import { switchedOn } from '../../src/walks/flag';
import { DAY } from './fixtures';

const WATER = 'hsk1_0193', TEA = 'hsk1_0017';
/** A player at rest in the village who has met the words given. */
function player(words: readonly string[] = [WATER, TEA], at: Record<string, string> = {}): Save {
  const save = newSave();
  Object.assign(save.at, { square: 'free', here: 'square', ...at });
  for (const id of words) meet(save, id);
  return save;
}

describe('the tea errand', () => {
  it('is offered at rest after the well story, water first', () => {
    expect(teaErrand(player(), DAY)).toEqual({ order: ['水', '茶'], due: [] });
  });
  it('is not offered before the story is told, or with a word not yet met', () => {
    expect(teaErrand(player([WATER, TEA], { square: 'offer' }), DAY)).toBeNull();
    expect(teaErrand(player([WATER]), DAY)).toBeNull();
    expect(teaErrand(player([TEA]), DAY)).toBeNull();
  });
  it('is not offered once the well’s own secret is open', () => {
    expect(teaErrand(player([WATER, TEA], { mountain: 'done', market: 'done' }), DAY)).toBeNull();
  });
  it('asks in the other order when the review says a word is due, and changes nothing', () => {
    const save = player();
    Object.assign(save.words[WATER], { kinds: ['T5'], last: DAY - 2, due: DAY - 1 });
    const before = structuredClone(save);
    expect(teaErrand(save, DAY)).toEqual({ order: ['茶', '水'], due: [WATER] });
    expect(save).toEqual(before);
  });
});

describe('the walks’ switches', () => {
  it('are off unless the address or the settings turn one on', () => {
    expect(switchedOn('tea', false, '')).toBe(false);
    expect(switchedOn('tea', false, '?tea=on')).toBe(true);
    expect(switchedOn('tea', true, '?tea=off')).toBe(false);
    expect(switchedOn('clues', false, '?tea=on')).toBe(false);
  });
});
