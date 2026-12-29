import { describe, expect, it } from 'vitest';
import { calm, hold, rattle, reelBack, shakeOf, squash, tickFeel } from '../../src/game/feel';

const DT = 1 / 60, FADE = 1.6;

describe('the shake of the picture', () => {
  it('ends by itself, also while the game stands still', () => {
    const f = calm(); rattle(f, 1); hold(f, 9);
    for (let i = 0; i < Math.ceil(60 / FADE) + 1; i++) tickFeel(f, DT, FADE);
    expect(f.power).toBe(0); expect(shakeOf(f, 1)).toEqual({ x: expect.closeTo(0), y: expect.closeTo(0), turn: expect.closeTo(0) });
  });
  it('never passes its limit when several come together', () => { const f = calm(); for (let i = 0; i < 5; i++) rattle(f, .6); expect(f.power).toBe(1); });
  it('does not move the picture at strength 0', () => { const f = calm(); rattle(f, 1); tickFeel(f, DT, FADE); const s = shakeOf(f, 0); expect(Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.turn)).toBe(0); });
  it('hardly shows a small hit beside a big one', () => {
    const most = (p: number): number => { const f = calm(); rattle(f, p); let m = 0; for (let i = 0; i < 60; i++) { tickFeel(f, DT, FADE); m = Math.max(m, Math.abs(shakeOf(f, 1).x)); } return m; };
    expect(most(.2)).toBeLessThan(most(1) * .1);
  });
});

describe('the short stop', () => {
  it('ends when it should, and a second one does not add up', () => {
    const f = calm(); hold(f, .12); tickFeel(f, DT, FADE); tickFeel(f, DT, FADE); hold(f, .1);
    let n = 2; while (tickFeel(f, DT, FADE)) n++;
    expect(n).toBeGreaterThanOrEqual(7); expect(n).toBeLessThanOrEqual(9); expect(tickFeel(f, DT, FADE)).toBe(false);
  });
});

describe('things that move when hit', () => {
  it('start and end at rest', () => { expect([reelBack(0), reelBack(1)]).toEqual([0, 0]); expect(squash(1)).toEqual({ wide: 1, tall: 1 }); expect(squash(.9999).tall).toBeCloseTo(1); });
  it('go back fast and come home slowly', () => { expect(reelBack(.15)).toBeCloseTo(1); expect(reelBack(.5)).toBeGreaterThan(.4); });
  it('are flat first when they land', () => { const s = squash(0); expect(s.wide).toBeGreaterThan(1.2); expect(s.tall).toBeLessThan(.8); });
});
