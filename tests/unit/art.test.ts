import * as THREE from 'three';
import { describe, expect, test, vi } from 'vitest';
import { doll, foot, live, pack, text } from '../../src/world/art';
import * as old from '../../src/world/journey';

const made = vi.hoisted(() => ({ baked: [] as unknown[] }));
vi.mock('../../src/fonts', () => ({ FONT: 'the game font' }));
vi.mock('../../src/world/models', () => ({
  C: {}, bake: (o: unknown) => { made.baked.push(o); return o; }, canvasTex: () => null, mat: () => null, geo: () => null,
  ball: () => null, box: () => null, cone: () => null, pill: () => null, ring: () => null, tube: () => null, wire: () => null,
  M: (g: THREE.Object3D) => { const m = new THREE.Mesh(); g.add(m); return m; },
  G: (g: THREE.Object3D, x = 0, y = 0, z = 0) => { const n = new THREE.Group(); n.position.set(x, y, z); g.add(n); return n; },
}));

describe('what many stages build their scenery with', () => {
  test('a part that moves is marked, and joined only by itself', () => {
    const o = new THREE.Group(); expect(live(o).userData.live).toBe(true);
    pack(o); expect(made.baked).toEqual([o]); expect(o.userData.live).toBe(true);
  });

  test('a doll stands where it is put, with two arms turned as asked', () => {
    const d = doll(new THREE.Group(), 1, 2, 3, 0xff0000, 0x000000, [.1, .9]);
    expect(d.position.toArray()).toEqual([1, 2, 3]); expect(d.children.filter(c => c instanceof THREE.Group).map(a => a.rotation.z)).toEqual([-.1, .9]);
  });

  test('lettering uses the font the game brings', () => {
    const drawn: unknown[] = [], c = { fillText: (...a: unknown[]) => drawn.push(a) } as unknown as CanvasRenderingContext2D;
    text(c, '北', 4, 5, 30, '#000'); expect([c.font, c.textAlign, drawn]).toEqual(['800 30px the game font', 'center', [['北', 4, 5]]]);
  });

  test('the old place still passes them on, for branches made before', () => {
    expect([old.doll, old.foot, old.live, old.pack, old.text]).toEqual([doll, foot, live, pack, text]);
  });
});
