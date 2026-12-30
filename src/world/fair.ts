// The lantern festival of Stage 11 (design/stage-11-plan.md), and the quiet lane behind it. Sceneries only: who and what stands in them is
// put out by the meadow's own code (src/world/picnic.ts), which shows one scenery at a time.
import * as THREE from 'three';
import { makeRng } from '../game/math';
import { stall } from './market';
import { C, M, bake, ball, box, canvasTex, geo, house, kin, many, mat, tube, type Kin } from './models';

/** Paving stones on the ground, in two or more colours. */
function paving(root: THREE.Group, id: string, base: string, stones: string[]): void {
  const rnd = makeRng(113), map = canvasTex(1024, 1024, c => {
    c.fillStyle = base; c.fillRect(0, 0, 1024, 1024);
    for (let y = 0; y < 34; y++) for (let x = 0; x < 27; x++) { c.fillStyle = stones[Math.floor(rnd() * stones.length)]; c.fillRect(x * 42 + (y % 2) * 21 - 20, y * 32, 38, 28); }
  });
  M(root, geo('fairground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: id, map }), 0, 0, 0, -Math.PI / 2).castShadow = false;
  M(root, geo('mplain', () => new THREE.CircleGeometry(95, 40)), 0x3f4a5c, 0, -.05, 0, -Math.PI / 2).castShadow = false;
}
/** Lanterns on strings from one place to another, over the heads. */
function strings(root: THREE.Group, lines: number[][]): void {
  const lamp: number[][] = [], cap: number[][] = [];
  for (const [x0, y0, z0, x1, y1, z1, n] of lines) for (let i = 0; i < n; i++) { const k = (i + .5) / n, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * .8, z = z0 + (z1 - z0) * k; lamp.push([x, y, z, 1]); cap.push([x, y + .27, z, 1]); }
  [0xff6a3a, 0xffb43a, 0xf28fae].forEach((col, k) => many(root, ball(.25, 12), mat(col, { glow: .85 }), lamp.filter((_, i) => i % 3 === k)));
  many(root, tube(.1, .1, .08, 8), C.gold, cap);
}

/** The square full of light: stalls, lanterns, a gate, and a crowd that keeps to the back. */
export function festival(): THREE.Group {
  const root = new THREE.Group(); paving(root, 'fairstones', '#8a6f78', ['#c9a79a', '#bd998e', '#d3b5a4', '#b38f88']);
  for (const [x, z, r, w, a, b] of [[-9.6, -5, 1.05, 3.8, 0xd8527a, 0xffe3ea], [9.6, -5, -1.05, 3.8, 0x2f8f9a, 0xd9f4f0], [-10.4, 1.4, 1.6, 3.6, 0xf2b32c, 0xfff1cf], [10.4, 1.4, -1.6, 3.6, 0x6a5ab0, 0xe4defa], [-6.3, -10.6, .35, 4, 0x3f8a4a, 0xe6f4d8], [6.3, -10.6, -.35, 4, 0xd8342b, 0xfff1cf]]) {
    const s = stall(w, a, b); s.position.set(x, 0, z); s.rotation.y = r; root.add(s);
    for (let i = 0; i < 9; i++) M(s, ball(.15, 10), [0xf07a4a, 0x8fd06a, 0xf6d05a][Math.floor(i / 3)], (i % 3 - 1) * .32 + (Math.floor(i / 3) - 1) * 1.1, 1.16, (i % 2) * .26 - .1);
  }
  M(root, tube(.12, .16, 3.4, 10), C.verm, 5.9, 1.7, -7.4); M(root, ball(.75, 18), mat(0xff5a34, { glow: .75 }), 5.9, 3.7, -7.4, 0, 0, 0, [1, .85, 1]); // where the tree of the meadow stands
  // The gate the crowd comes through.
  for (const x of [-2.6, 2.6]) { M(root, tube(.2, .24, 5.4, 12), C.verm, x, 2.7, -12.4); M(root, ball(.32, 12), C.gold, x, 5.6, -12.4); } M(root, box(6.6, .5, .5), C.verm, 0, 4.9, -12.4); M(root, box(5.6, .24, .4), C.gold, 0, 4.4, -12.4);
  many(root, ball(1, 14), 0x34406a, Array.from({ length: 13 }, (_, i) => [(i - 6) * 11, -2, -52 - (i * 7) % 9, 10 + (i * 5) % 4, 0, 8 + (i * 3) % 7]));
  strings(root, [[-10, 6, -6, 10, 6, -6, 11], [-10, 5.6, 2, -3, 6, -11, 9], [10, 5.6, 2, 3, 6, -11, 9]]);
  const crowd: [Kin, number, number, number][] = [['jie', -4.6, -8.6, .5], ['ba', -3.5, -9.2, -.6], ['ge', -1.2, -10.4, .2], ['ma', .3, -11, 0], ['mei', 1.2, -9.8, -.3], ['jie', 3.7, -9, .7], ['ge', 4.8, -8.5, -.5], ['ma', -8, -2.6, 1.4], ['ba', 8.1, -2.4, -1.4], ['mei', -7.7, -1.4, 1.9], ['ge', 8.4, 3.6, -1.6]];
  for (const [k, x, z, r] of crowd) { const f = kin(k); f.position.set(x, 0, z); f.rotation.y = r; root.add(f); }
  return bake(root);
}

/** Behind the festival: a few houses, a fence, one string of lanterns, and the glow of the square far away. */
export function backLane(): THREE.Group {
  const root = new THREE.Group(); paving(root, 'lanestones', '#4f5f58', ['#7d8c7c', '#74836f', '#879680', '#6d7b70']);
  for (const [x, z, r, c] of [[-9.8, -9.5, .5, 0xd8c0a8], [0, -12.5, 0, 0xcfb8a8], [9.8, -9.5, -.5, 0xe0cbb0], [-13.5, 0, 1.4, 0xcfb8a8], [13.5, 0, -1.4, 0xd8c0a8]]) { const h = house(c); h.position.set(x, 0, z); h.rotation.y = r; root.add(h); }
  many(root, tube(.07, .09, .9, 7), C.wood, Array.from({ length: 27 }, (_, i) => [(i - 13) * .8, .45, -7.6, 1])); M(root, box(21, .08, .08), C.wood, 0, .7, -7.6);
  const trees = [[5.9, 0, -7.4, 1.1], [-5.4, 0, -10.6, 1.2], [-10.4, 0, -3.6, 1], [10.6, 0, -3.8, 1.1]], up = (y: number, k: number): number[][] => trees.map(p => [p[0], y * p[3], p[2], p[3] * k]);
  many(root, tube(.13, .22, 1.6, 7), C.wood, up(.8, 1)); many(root, geo('ico', () => new THREE.IcosahedronGeometry(1, 1)), 0x3f7a58, up(2.4, 1.35)); many(root, geo('ico', () => new THREE.IcosahedronGeometry(1, 1)), 0x5a9a68, up(3.2, .9));
  many(root, ball(1, 14), 0x34406a, Array.from({ length: 13 }, (_, i) => [(i - 6) * 11, -2, -52 - (i * 7) % 9, 10 + (i * 5) % 4, 0, 8 + (i * 3) % 7]));
  strings(root, [[-7.5, 4.6, -7.6, 7.5, 4.6, -7.6, 7]]); for (const x of [-7.5, 7.5]) M(root, tube(.07, .09, 4.8, 8), C.wood, x, 2.4, -7.6);
  const moon = M(root, geo('fullmoon', () => new THREE.CircleGeometry(3.2, 36)), new THREE.MeshBasicMaterial({ color: 0xfff3c8, fog: false }), 13, 20, -60); moon.castShadow = false;
  return bake(root);
}
