// Graphics presets (U10): only the picture changes.
import { describe, expect, it } from 'vitest';
import { QUALITIES, change, effectsRandom, graphics, readQuality } from '../../../../src/upgrades/mobile/presets';

const phone = { devicePixelRatio: 3, small: true }, desktop = { devicePixelRatio: 2, small: false };

describe('the presets', () => {
  it('standard is what the game does today', () => {
    expect(graphics('standard', phone)).toEqual({ pixelRatio: 1.5, antialias: true, shadows: true, effects: 1 });
    expect(graphics('standard', desktop).pixelRatio).toBe(2);
  });
  it('lite draws less and high more, never past the screen', () => {
    expect(graphics('lite', phone)).toEqual({ pixelRatio: 1, antialias: false, shadows: false, effects: .35 });
    expect(graphics('high', phone).pixelRatio).toBe(2);
    for (const q of QUALITIES) expect(graphics(q, { devicePixelRatio: .75, small: true }).pixelRatio).toBe(.75);
    expect(graphics('high', { devicePixelRatio: NaN, small: false }).pixelRatio).toBe(1);
  });
  it('waits while a stroke is drawn, and restarts only for antialiasing', () => {
    const s = graphics('standard', phone), l = graphics('lite', phone), h = graphics('high', phone);
    expect([change(s, s, true), change(s, l, true), change(s, h, false), change(s, l, false)]).toEqual(['none', 'wait', 'now', 'restart']);
  });
  it('reads a stored choice safely', () => {
    expect([readQuality('lite'), readQuality('ultra'), readQuality(null), readQuality(undefined)]).toEqual(['lite', 'standard', 'standard', 'standard']);
  });
  it('keeps effect randomness to itself, the same for a seed', () => {
    const a = effectsRandom(7), b = effectsRandom(7), c = effectsRandom(8);
    const take = (r: () => number) => Array.from({ length: 5 }, r);
    const first = take(a);
    expect(take(b)).toEqual(first);
    expect(take(c)).not.toEqual(first);
    expect(first.every(x => x >= 0 && x < 1)).toBe(true);
  });
});
