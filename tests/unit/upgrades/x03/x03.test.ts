import * as THREE from 'three';
import { describe, expect, test } from 'vitest';
import { earnedIn, villageProps } from '../../../../src/upgrades/integration/x03/village';

const PLACES = { well: [0, 0], bunStall: [-5.6, 4.4, .7] } as const;
const DONE = { market: 'done' };

describe('what the village remembers', () => {
  test('nothing during the tutorial or a question, flowers once the village is open, the awning once the market is done', () => {
    expect(earnedIn(DONE, false)).toEqual([]);
    expect(earnedIn({}, true)).toEqual(['earned.well_flowers']);
    expect(earnedIn({ market: 'mk_visit2' }, true)).toEqual(['earned.well_flowers']);
    expect(earnedIn(DONE, true)).toEqual(['earned.well_flowers', 'earned.market_awning']);
    expect(earnedIn({ market: 'mk_visit2', boss_done: '1' }, true)).toContain('earned.market_awning');
    expect(earnedIn(DONE, true, false)).toEqual([]);
  });

  test('puts them out and takes them away without changing the flags', () => {
    const parent = new THREE.Group(), props = villageProps(parent, PLACES), at = Object.freeze({ ...DONE });
    for (let i = 0; i < 10; i++) {
      props.draw(at, true); props.draw(at, true);
      expect(props.owned().props).toBe(2);
      expect(parent.children).toHaveLength(2);
      props.draw(at, false);
      expect(props.owned()).toEqual({ props: 0, geometries: 0, materials: 0, meshes: 0, triangles: 0 });
      expect(parent.children).toHaveLength(0);
    }
  });
});
