// What the scenery of many stages is made with: flat pictures and their lettering, a stand, a doll, a small plane, a computer, and parts that move.
import * as THREE from 'three';
import { FONT } from '../fonts';
import { C, G, M, bake, ball, box, canvasTex, cone, geo, mat, pill, tube, wire } from './models';

/** Colours that the makers here and the scenery share. */
export const WHITE = 0xf8f4ea, STEEL = 0x8a94a8, NAVY = 0x2f4a78, BUSRED = 0xd64036;
export const SKIN = 0xf6c49a;
/** Marks a part that moves, so that it is not joined to the rest. */
export const live = <T extends THREE.Object3D>(o: T): T => { o.userData.live = true; return o; };
/** Joins a moving group's own parts, and lets it move. */
export const pack = (o: THREE.Object3D): void => { o.userData.live = false; bake(o); live(o); };
/** Draws a flat picture. */
export type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;
/** A flat picture on something. */
export const sheet = (g: THREE.Object3D, id: string, w: number, h: number, draw: Draw, x: number, y: number, z: number, rx = 0): THREE.Mesh => { const m = M(g, geo(`jyleaf${w}/${h}`, () => new THREE.PlaneGeometry(w, h)), mat(0xffffff, { k: 'jy' + id, map: canvasTex(Math.round(w * 256), Math.round(h * 256), draw) }), x, y, z, rx); m.castShadow = false; return m; };
/** Letters on a picture, in the game's own font. */
export const text = (c: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string): void => { c.fillStyle = col; c.font = `800 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
/** The round wooden foot of a stand. */
export const foot = (g: THREE.Object3D, r = .7): void => { M(g, tube(r, r + .1, .12, 24), C.wood, 0, .06, 0); };
/** A wooden doll with a round head: whoever it is, shows in what it wears and does. arms: their turns, left and right. */
export function doll(g: THREE.Object3D, x: number, y: number, z: number, coat: number, hair: number, arms: [number, number] = [.4, .4]): THREE.Group {
  const d = G(g, x, y, z) as THREE.Group; M(d, cone(.34, .95, 18), coat, 0, .5, 0); M(d, ball(.29, 20), SKIN, 0, 1.18, 0); M(d, ball(.3, 20), hair, 0, 1.25, -.06, 0, 0, 0, [1.02, .95, .95]);
  for (const s of [-1, 1]) { M(d, ball(.035, 8), C.ink, s * .1, 1.2, .27); const a = G(d, s * .2, .86, .02); a.rotation.z = s * arms[s < 0 ? 0 : 1]; M(a, pill(.075, .34), coat, 0, -.22, 0); M(a, ball(.08, 10), SKIN, 0, -.46, 0); }
  M(d, wire('jysmile', [[-.08, 1.1, .275], [0, 1.06, .285], [.08, 1.1, .275]], .015), C.verm); return d;
}
/** A small plane, nose to the right. */
export function plane(g: THREE.Object3D, k = 1): void {
  const p = G(g); p.scale.setScalar(k); M(p, pill(.24, 1.3), WHITE, 0, 0, 0, 0, 0, Math.PI / 2); M(p, box(1.35, .07, .5), BUSRED, 0, -.12, 0); M(p, box(.5, .06, 1.9), STEEL, -.02, -.05, 0, 0, .1); M(p, box(.3, .55, .06), BUSRED, -.78, .34, 0, 0, 0, .3); M(p, box(.26, .05, .8), STEEL, -.8, .08, 0);
  for (let i = 0; i < 5; i++) M(p, ball(.055, 8), 0x5a9ad0, -.45 + i * .2, .07, .22); M(p, ball(.12, 12), 0x5a9ad0, .72, .1, 0, 0, 0, 0, [1, .8, 1.3]);
}
/** A computer on a desk. */
export function computer(id: string, draw: Draw): THREE.Group {
  const g = new THREE.Group(); M(g, box(1.9, .1, .9), C.wood, 0, .78, 0); for (const x of [-.82, .82]) for (const z of [-.34, .34]) M(g, tube(.05, .05, .76, 8), C.dark, x, .38, z); M(g, box(1.7, 1.15, .1), NAVY, 0, 1.62, -.14); M(g, box(.3, .22, .1), NAVY, 0, .94, -.14); M(g, box(.62, .05, .34), NAVY, 0, .85, -.1); M(g, box(.95, .05, .28), WHITE, 0, .86, .26);
  sheet(g, id, 1.56, 1.02, draw, 0, 1.62, -.08); return bake(g);
}
