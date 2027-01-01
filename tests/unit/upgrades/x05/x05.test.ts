import { describe, expect, test } from 'vitest';
import { chosen, label, rendererFor } from '../../../../src/upgrades/integration/x05/graphics';

describe('the graphics choice', () => {
  test('standard is what the game did before', () => {
    for (const [devicePixelRatio, small, ratio] of [[3, true, 1.5], [1, false, 1], [2.5, false, 2]] as const)
      expect(rendererFor('standard', { devicePixelRatio, small })).toMatchObject({ pixelRatio: ratio, antialias: true, shadows: true });
    expect(rendererFor('lite', { devicePixelRatio: 3, small: true })).toMatchObject({ pixelRatio: 1, antialias: false, shadows: false });
  });

  test('is lite only when that was chosen, and standard when nothing can be read', () => {
    expect(chosen(null, () => null)).toBe('standard');
    expect(chosen(null, () => 'lite')).toBe('lite');
    expect(chosen(null, () => 'high')).toBe('standard');
    expect(chosen(null, () => { throw new Error('blocked'); })).toBe('standard');
    expect(chosen('standard', () => 'lite')).toBe('standard');
    expect(chosen('lite', () => null)).toBe('lite');
    expect(chosen('lite', () => 'lite', false)).toBe('standard');
  });

  test('says which in both languages', () => {
    expect([label('lite', 'vi'), label('standard', 'en')]).toEqual(['Đồ họa nhẹ: bật', 'Lighter graphics: off']);
  });
});
