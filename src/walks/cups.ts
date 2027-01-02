// P3.2: the two cups of the tea errand. They stand on the tea table, and go over Wukong's head while they are carried.
import * as THREE from 'three';
import { G, M, mat, ring, tube } from '../world/models';
import { things, village } from '../world/scene';

export type Filled = 'empty' | 'water' | 'tea';
const WATER = mat(0x46b5e8, { glow: .35 }), TEA = mat(0xc9862a, { glow: .35 });

const pair = [0, 1].map(() => {
  const g = G(village);
  M(g, tube(.27, .17, .26, 18), 0xf4f0ff, 0, .13, 0); M(g, ring(.27, .03, 20), 0x4f8fb8, 0, .27, 0, Math.PI / 2);
  const drink = M(g, new THREE.CircleGeometry(.24, 20), WATER, 0, .285, 0, -Math.PI / 2);
  g.visible = drink.visible = false;
  return { g, drink };
});
/** Where each stands on the table, from the table's middle, turned as the table is. */
const ON_TABLE = [[-.45, -.1], [.15, .45]];

/** Shows the cups, or takes them away with null. over: the place they are carried above. */
export function showCups(filled: Filled | null, over?: { x: number; z: number }): void {
  const t = things.tea, sn = Math.sin(t.rotation.y), cs = Math.cos(t.rotation.y);
  pair.forEach(({ g, drink }, i) => {
    g.visible = filled !== null;
    if (filled === null) return;
    drink.visible = filled !== 'empty';
    drink.material = filled === 'tea' ? TEA : WATER;
    if (over) g.position.set(over.x + (i ? .35 : -.35), 2.75, over.z);
    else { const [x, z] = ON_TABLE[i]; g.position.set(t.position.x + x * cs + z * sn, .79, t.position.z - x * sn + z * cs); }
  });
}
