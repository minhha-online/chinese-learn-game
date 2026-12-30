import { describe, expect, it } from 'vitest';
import { turn } from '../../src/game/minute';

describe('the hands of the watch', () => {
  it('run forwards on the pavement, folding or not', () => { for (const folding of [true, false]) expect(turn({ aboard: false, folding, held: false })).toBe(1); });
  it('run forwards on board while the road lies still', () => expect(turn({ aboard: true, folding: false, held: false })).toBe(1));
  it('run backwards on board while the paper folds', () => expect(turn({ aboard: true, folding: true, held: false })).toBe(-1));
  it('stand still whenever the player holds the clocks', () => { for (const aboard of [true, false]) for (const folding of [true, false]) expect(turn({ aboard, folding, held: true })).toBe(0); });
});
