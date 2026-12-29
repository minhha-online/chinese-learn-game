import { describe, expect, it } from 'vitest';
import { release, run } from '../../src/game/crowd';
import { makeRng } from '../../src/game/math';

const RING = { x: 3, z: -4, r: 4 }, RULES = { speed: 2.6, shy: 3 }, DT = 1 / 60;

describe('the running crowd', () => {
  it('stays inside its ring, chased or not', () => {
    const rng = makeRng(5), all = release(['日', '月', '口', '二', '三'], RING, rng);
    for (let i = 0; i < 3600; i++) {
      run(all, { x: 3 + Math.sin(i / 50) * 3, z: -4 + Math.cos(i / 70) * 3 }, RING, RULES, DT, rng);
      for (const o of all) expect(Math.hypot(o.x - RING.x, o.z - RING.z)).toBeLessThanOrEqual(RING.r + 1e-9);
    }
  });

  it('can always be caught by someone who walks at the game\'s pace', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const rng = makeRng(seed), all = release(['天', '大', '人'], RING, rng), me = { x: 3, z: 4 };
      let steps = 0;
      for (; steps < 900 && Math.hypot(all[0].x - me.x, all[0].z - me.z) > 1.1; steps++) {
        const a = Math.atan2(all[0].x - me.x, all[0].z - me.z);
        me.x += Math.sin(a) * 6.2 * DT; me.z += Math.cos(a) * 6.2 * DT;
        run(all, me, RING, RULES, DT, rng);
      }
      expect(steps, `seed ${seed}`).toBeLessThan(900);
    }
  });

  it('leaves a caught one where it is', () => {
    const rng = makeRng(2), all = release(['人', '口'], RING, rng), was = { ...all[0], caught: true };
    all[0].caught = true;
    for (let i = 0; i < 60; i++) run(all, was, RING, RULES, DT, rng);
    expect(all[0]).toEqual(was);
  });
});
