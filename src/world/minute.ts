// The pharmacy with two clocks of Stage 25 (design/stage-25-plan.md): Pigsy's puppets, the chairs, the washroom, three paper buses and An's watch.
// The meadow's own code (src/world/picnic.ts) puts all of it out.
import * as THREE from 'three';
import { FONT } from '../fonts';
import { turn, type Watch } from '../game/minute';
import { C, G, M, bake, ball, box, canvasTex, cone, geo, house, mat, pill, ring, tube, wire } from './models';

/** hand, head, eyes, ear, ah: the puppet, with that part of it large. hurt: its hand, with stars. cosy: an armchair with a sleeping cat. seat: an empty one. cushions: three, in a pile. chart: a body, all of it well.
 *  bag: medicine, sealed. shop: the pharmacy from outside. basin: a running tap. under: the same, with the watch below. washroom: its door. flour: on somebody's hands.
 *  leaving, moving, gone: a paper bus at three moments. watch: An's, running as `watch` says. broken: another one, in pieces. lid: An's, open, with the first driver in it. maybe: a house, and who knows. bowl: noodles, covered. */
export type MinuteProp = `mn${'hand' | 'head' | 'eyes' | 'ear' | 'ah' | 'hurt' | 'cosy' | 'seat' | 'cushions' | 'chart' | 'bag' | 'shop' | 'basin' | 'under' | 'washroom' | 'flour' | 'leaving' | 'moving' | 'gone' | 'watch' | 'broken' | 'lid' | 'maybe' | 'bowl'}`;

/** How An's watch runs now. Set by the step; the model only follows it. */
export const watch: Watch = { aboard: false, folding: false, held: false };

const MINT = 0x6fc0a4, LEAF = 0x2f9a76, WHITE = 0xf8f4ea, BRASS = 0xd9a441, FELT = 0xf0b48c, PINK = 0xf39a94, PAPER = 0xfff6dc, ROSE = 0xd8646e, BUSRED = 0xd64036;
const live = <T extends THREE.Object3D>(o: T): T => { o.userData.live = true; return o; };
/** A flat picture on something. */
const sheet = (g: THREE.Object3D, id: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, x: number, y: number, z: number, rx = 0): void => { M(g, geo(`mnleaf${w}/${h}`, () => new THREE.PlaneGeometry(w, h)), mat(0xffffff, { k: 'mn' + id, map: canvasTex(Math.round(w * 256), Math.round(h * 256), draw) }), x, y, z, rx).castShadow = false; };
/** The green leaf of the pharmacy. */
const leaf = (g: THREE.Object3D, x: number, y: number, z: number, k: number): void => { M(g, ball(.3 * k, 14), mat(LEAF, { glow: .3 }), x, y, z, 0, 0, -.6, [.6, 1.2, .25]); M(g, tube(.02 * k, .03 * k, .5 * k, 6), mat(LEAF, { glow: .3 }), x - .17 * k, y - .26 * k, z, 0, 0, -.6); };

/** An open hand, its palm to the front. */
function palm(g: THREE.Object3D, x: number, y: number, k: number, col: THREE.Material | number): void {
  M(g, ball(.3 * k, 18), col, x, y, .1, 0, 0, 0, [1, 1.1, .5]);
  for (const [dx, dy, r, l] of [[-.22, .42, .22, .22], [-.07, .5, .07, .27], [.08, .5, -.07, .26], [.22, .42, -.22, .2], [.38, .08, -1, .17]]) M(g, pill(.075 * k, l * k), col, x + dx * k, y + dy * k, .1, 0, 0, r);
}
/** Pigsy's felt puppet. One part of it is large, and that is what it shows. */
function puppet(part: 'hand' | 'head' | 'eyes' | 'ear' | 'ah'): THREE.Group {
  const g = new THREE.Group(), show = mat(0xffc05a, { glow: .35 }), big = part === 'head' ? .62 : .42, y = part === 'head' ? 1.72 : 1.62;
  M(g, tube(.42, .5, .12, 20), C.wood, 0, .06, 0); M(g, cone(.42, 1.1, 18), MINT, 0, .66, 0); M(g, ball(big, 24), part === 'head' ? show : FELT, 0, y, 0);
  if (part === 'eyes') for (const s of [-1, 1]) { M(g, ball(.25, 20), 0xffffff, s * .25, y + .06, .3, 0, 0, 0, [1, 1.15, .7]); M(g, ball(.13, 14), C.ink, s * .23, y + .04, .45, 0, 0, 0, [1, 1.2, .5]); M(g, ball(.04, 8), 0xffffff, s * .19, y + .11, .51); }
  else for (const s of [-1, 1]) M(g, ball(.045, 10), C.ink, s * .15, y + .05, big * .93);
  if (part === 'ah') { M(g, ball(.23, 18), 0x7a1f2c, 0, y - .13, .3, 0, 0, 0, [1, 1.15, .6]); M(g, ball(.12, 12), PINK, 0, y - .24, .39, 0, 0, 0, [1.1, .6, .5]); for (const [k, x] of [[.17, .72], [.23, .98], [.29, 1.28]]) M(g, geo('mnarc' + k, () => new THREE.TorusGeometry(k, .025, 8, 16, 1.6)), C.verm, x, y - .1, .2, 0, 0, -.8); }
  else M(g, wire('mnsmile' + part, [[-.1, 0, 0], [0, -.05, .02], [.1, 0, 0]], .018), C.verm, 0, y - .12, big * .95);
  if (part === 'ear') for (const s of [-1, 1]) { M(g, ball(.36, 20), show, s * .66, y + .08, 0, 0, 0, s * -.2, [.8, 1.2, .4]); M(g, ball(.2, 16), PINK, s * .66, y + .06, .1, 0, 0, s * -.2, [.75, 1.2, .3]); }
  if (part === 'head') for (let i = 0; i < 5; i++) { const a = (i - 2) * .5; M(g, pill(.035, .16), C.verm, Math.sin(a) * .92, y + Math.cos(a) * .92, 0, 0, 0, -a); }
  if (part === 'hand') { M(g, pill(.11, .4), FELT, .52, 1.1, .05, 0, 0, -.9); palm(g, .98, 1.38, 1.05, show); M(g, pill(.1, .2), FELT, -.42, .95, .05, 0, 0, .7); }
  else for (const s of [-1, 1]) { M(g, pill(.09, .24), FELT, s * .42, .94, .05, 0, 0, s * .8); M(g, ball(.1, 12), FELT, s * .58, .8, .05); }
  return bake(g);
}
/** A star of pain. */
const star = (g: THREE.Object3D, x: number, y: number, k: number): void => { const o = live(G(g, x, y, .35)); for (let i = 0; i < 4; i++) M(o, box(.42 * k, .1 * k, .06), mat(0xe8402c, { glow: .5 }), 0, 0, 0, 0, 0, i * Math.PI / 4); M(o, ball(.09 * k, 10), mat(0xffd23a, { glow: .7 }), 0, 0, .05); bake(o); live(o); };

/** An armchair, wide enough for a customer. */
function chair(g: THREE.Object3D): void {
  M(g, box(1.3, .3, 1.05), ROSE, 0, .33, 0); M(g, box(1.02, .14, .9), 0xf0929a, 0, .52, .06); M(g, box(1.3, 1.15, .24), ROSE, 0, .92, -.45, -.08); M(g, pill(.13, 1.05), ROSE, 0, 1.5, -.5, 0, 0, Math.PI / 2);
  for (const s of [-1, 1]) { M(g, box(.2, .5, 1.05), 0xc45560, s * .62, .62, 0); M(g, pill(.11, .82), 0xc45560, s * .62, .88, 0, Math.PI / 2); for (const z of [-.38, .38]) M(g, tube(.06, .05, .2, 8), C.wood, s * .5, .1, z); }
}
const CUSHIONS = [0xf2b32c, MINT, 0x9a7fc8];
function tap(g: THREE.Group): void {
  M(g, box(1.7, .9, .12), 0xbfe0dc, 0, 1.75, -.5); for (let i = 0; i < 4; i++) M(g, box(.02, .88, .13), WHITE, -.6 + i * .4, 1.75, -.49); M(g, tube(.62, .4, .34, 26), WHITE, 0, 1, 0); M(g, tube(.52, .5, .05, 24), 0x8fd4f2, 0, 1.16, 0); M(g, ring(.62, .05, 26), WHITE, 0, 1.17, 0, Math.PI / 2);
  for (const s of [-1, 1]) M(g, tube(.05, .05, .84, 8), BRASS, s * .4, .42, -.2); M(g, tube(.06, .06, .5, 10), BRASS, 0, 1.55, -.38); M(g, pill(.06, .3), BRASS, 0, 1.8, -.2, Math.PI / 2); M(g, ball(.08, 10), BRASS, 0, 1.88, -.38);
  const run = live(M(g, tube(.045, .06, .56, 8), mat(0x8fd4f2, { glow: .4 }), 0, 1.47, -.02)), foam = Array.from({ length: 6 }, (_, i) => live(M(g, ball(.09 + i % 3 * .03, 10), mat(0xffffff, { glow: .3 }), 0, 1.2, 0)));
  g.userData.breathe = (t: number): void => { run.scale.x = 1 + Math.sin(t * 20) * .12; foam.forEach((o, i) => { const u = (t * .35 + i / 6) % 1; o.position.set(Math.sin(i * 2.1) * .42, 1.2 + u * .5, Math.cos(i * 2.1) * .3 + .1); o.scale.setScalar(.6 + Math.sin(u * Math.PI) * .7); }); };
}

/** A watch as tall as a child, on a cushion. hands: moving parts to turn, or the time they stand at. */
function bigWatch(g: THREE.Object3D, y: number, k: number, crack = false): { long: THREE.Group; short: THREE.Group } {
  const f = G(g, 0, y, 0); f.scale.setScalar(k);
  if (crack) f.rotation.z = .55;
  for (const s of crack ? [-1] : [-1, 1]) { M(f, box(.52, .72, .1), 0x3a8aa8, 0, s * .86, -.06, s * -.12); M(f, box(.4, .06, .12), 0xe6f5fa, 0, s * .98, -.05, s * -.12); }
  M(f, tube(.62, .62, .2, 32), crack ? 0x77728a : BRASS, 0, 0, 0, Math.PI / 2); M(f, box(.12, .16, .12), BRASS, .68, 0, 0);
  M(f, geo('mnface', () => new THREE.CircleGeometry(.54, 36)), mat(0xffffff, { k: 'mnface' + crack, map: canvasTex(256, 256, c => {
    c.fillStyle = crack ? '#ded8c8' : '#fff8e6'; c.fillRect(0, 0, 256, 256); c.translate(128, 128); c.fillStyle = '#3a2430'; for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * Math.PI / 6); c.fillRect(-5, -116, 10, i % 3 ? 14 : 28); c.restore(); }
    if (crack) { c.strokeStyle = '#3a2430'; c.lineWidth = 6; for (const l of [[[-20, -10], [-70, -60], [-60, -110]], [[-20, -10], [40, -50], [100, -40]], [[-20, -10], [10, 60], [-20, 112]], [[10, 60], [70, 80]]]) { c.beginPath(); l.forEach(([x, z], i) => i ? c.lineTo(x, z) : c.moveTo(x, z)); c.stroke(); } }
  }) }), 0, 0, .11).castShadow = false;
  const hand = (len: number, w: number, col: number): THREE.Group => { const h = G(f, 0, 0, .15); M(h, box(w, len, .03), col, 0, len / 2 - .05, 0); return h; }, short = hand(.3, .08, C.ink), long = hand(.48, .05, C.verm);
  M(f, ball(.055, 10), BRASS, 0, 0, .18); return { long, short };
}
const stand = (g: THREE.Object3D): void => { M(g, tube(.5, .6, .16, 24), C.wood, 0, .08, 0); M(g, ball(.46, 20), ROSE, 0, .26, 0, 0, 0, 0, [1.1, .42, .9]); };

/** The road of a paper bus, its stop at the left end. */
const road = (g: THREE.Object3D): void => { M(g, box(2.7, .12, 1.1), PAPER, 0, .06, 0); M(g, box(2.5, .03, .7), 0x6a6478, 0, .13, .08); for (let i = 0; i < 5; i++) M(g, box(.26, .02, .05), PAPER, -1 + i * .5, .15, .08); M(g, tube(.03, .03, 1.15, 8), C.wood, -1.12, .68, -.38); M(g, tube(.2, .2, .05, 20), 0x2f6fa4, -1.12, 1.24, -.36, Math.PI / 2); M(g, tube(.13, .13, .06, 18), PAPER, -1.12, 1.24, -.355, Math.PI / 2); };
/** A small bus, folded of red paper. Returns its wheels. */
function paperBus(g: THREE.Object3D, k = 1): THREE.Object3D[] {
  const s = G(g, 0, 0, 0); s.scale.setScalar(k); M(s, box(1.15, .56, .5), BUSRED, 0, .48, 0); M(s, box(1.17, .1, .52), WHITE, 0, .4, 0); for (let i = 0; i < 4; i++) M(s, box(.2, .2, .52), 0xc8e4f5, -.4 + i * .27, .6, 0); M(s, box(1.1, .06, .46), WHITE, 0, .79, 0); M(s, ball(.05, 8), mat(0xfff1a0, { glow: .8 }), .58, .4, .15);
  return [-.34, .34].flatMap(x => [-.26, .26].map(z => { const w = live(G(s, x, .2, z)); M(w, tube(.15, .15, .06, 14), C.ink, 0, 0, 0, Math.PI / 2); M(w, box(.2, .05, .08), BRASS, 0, 0, 0); return w; }));
}
const puffs = (g: THREE.Object3D, n: number): THREE.Mesh[] => Array.from({ length: n }, () => live(M(g, ball(.12, 10), 0xe6e0e8, 0, 0, 0)) as THREE.Mesh);

const MADE: Record<MinuteProp, () => THREE.Group> = {
  mnhand: () => puppet('hand'), mnhead: () => puppet('head'), mneyes: () => puppet('eyes'), mnear: () => puppet('ear'), mnah: () => puppet('ah'),
  mnhurt() {
    const g = new THREE.Group(); M(g, tube(.42, .5, .12, 20), C.wood, 0, .06, 0); M(g, pill(.2, .5), MINT, 0, .5, .05); palm(g, 0, 1.2, 1.35, 0xf08a72); M(g, box(.62, .15, .36), WHITE, 0, .92, .08); star(g, .62, 1.72, 1); star(g, -.62, 1.5, .8);
    g.userData.breathe = (t: number): void => g.children.forEach((o, i) => { if (o.userData.live) o.scale.setScalar(1 + Math.sin(t * 3 + i) * .16); }); return bake(g);
  },
  mncosy() {
    const g = new THREE.Group(); chair(g); M(g, ball(.36, 20), 0xf2a13c, 0, .82, .1, 0, 0, 0, [1.3, .75, 1]); M(g, ball(.23, 18), 0xf2a13c, -.36, .92, .34); for (const s of [-1, 1]) { M(g, cone(.08, .16, 6), 0xf2a13c, -.36 + s * .13, 1.13, .32); M(g, wire('mnlid', [[-.05, 0, 0], [0, -.03, 0], [.05, 0, 0]], .012), C.ink, -.36 + s * .09, .94, .56); }
    M(g, ball(.03, 8), PINK, -.36, .88, .57); M(g, wire('mntail', [[.4, .7, .2], [.3, .68, .5], [0, .68, .55]], .06), 0xd87f22); M(g, pill(.18, .4), 0xffd98a, .3, .98, -.24, 0, 0, 1.3); return bake(g);
  },
  mnseat() { const g = new THREE.Group(); chair(g); return bake(g); },
  mncushions() { const g = new THREE.Group(); CUSHIONS.forEach((col, i) => { M(g, ball(.5, 18), col, (i - 1) * .06, .18 + i * .32, 0, 0, i * .5, (i - 1) * .1, [1.05, .38, .85]); M(g, ball(.05, 8), C.gold, (i - 1) * .06, .36 + i * .32, 0); }); return bake(g); },
  mnchart() {
    const g = new THREE.Group(); for (const s of [-1, 1]) M(g, tube(.05, .07, 2.3, 8), C.wood, s * .62, 1.15, -.1); M(g, box(1.5, 2.1, .08), C.wood, 0, 1.4, -.03);
    sheet(g, 'chart', 1.36, 1.96, (c, w, h) => { c.fillStyle = '#fff8e6'; c.fillRect(0, 0, w, h); c.fillStyle = '#7fd0a8'; c.strokeStyle = '#2f9a76'; c.lineWidth = 10; c.lineCap = 'round'; const x = w / 2; c.lineWidth = 58; c.strokeStyle = '#7fd0a8'; c.beginPath(); c.moveTo(x, 170); c.lineTo(x, 300); c.moveTo(x, 190); c.lineTo(x - 88, 262); c.moveTo(x, 190); c.lineTo(x + 88, 262); c.moveTo(x - 6, 300); c.lineTo(x - 46, 430); c.moveTo(x + 6, 300); c.lineTo(x + 46, 430); c.stroke(); c.beginPath(); c.arc(x, 90, 50, 0, 7); c.fill(); c.fillStyle = '#e0402a'; c.beginPath(); c.moveTo(x + 14, 246); c.bezierCurveTo(x - 40, 210, x - 4, 176, x + 14, 202); c.bezierCurveTo(x + 32, 176, x + 68, 210, x + 14, 246); c.fill(); }, 0, 1.4, .02);
    return bake(g);
  },
  mnbag() {
    const g = new THREE.Group(); M(g, tube(.6, .6, .1, 22), C.wood, 0, .7, 0); M(g, tube(.1, .28, .7, 12), C.dark, 0, .35, 0); M(g, box(.84, .9, .46), 0xf0dcb0, 0, 1.2, 0); M(g, box(.86, .2, .4), 0xdcc28c, 0, 1.7, 0); M(g, tube(.13, .13, .04, 18), C.verm, 0, 1.66, .22, Math.PI / 2); leaf(g, .04, 1.2, .25, .8);
    M(g, tube(.14, .14, .3, 14), 0xd9772c, .62, .92, .1); M(g, tube(.15, .15, .08, 14), WHITE, .62, 1.1, .1); return bake(g);
  },
  mnshop() {
    const g = new THREE.Group(); M(g, box(2.3, 1.6, 1), WHITE, 0, .8, 0); M(g, box(2.5, .14, 1.3), MINT, 0, 1.68, .06); for (let i = 0; i < 6; i++) M(g, box(.38, .06, .5), i % 2 ? WHITE : LEAF, -.95 + i * .38, 1.44, .68, .4); M(g, box(.62, 1.05, .08), MINT, .62, .53, .5); M(g, ball(.04, 8), BRASS, .42, .52, .56);
    M(g, box(1.1, .62, .06), 0xc8ecdf, -.45, .8, .5); for (const x of [-.8, -.55, -.3, -.05]) { M(g, tube(.08, .08, .2, 10), [0xd9772c, 0x5a9ad0, C.verm, LEAF][Math.round((x + .8) * 4)], x, .64, .56); M(g, tube(.05, .05, .06, 10), WHITE, x, .77, .56); } M(g, tube(.4, .4, .1, 24), WHITE, 0, 2.12, .3, Math.PI / 2); leaf(g, .03, 2.14, .38, .8); return bake(g);
  },
  mnbasin() { const g = new THREE.Group(); tap(g); return bake(g); },
  mnunder() { const g = new THREE.Group(); tap(g); const w = G(g, .1, .1, .5); w.rotation.set(-1.1, 0, .5); const { long, short } = bigWatch(w, 0, .42); long.rotation.z = 1; short.rotation.z = -1; return bake(g); },
  mnwashroom() {
    const g = new THREE.Group(); M(g, box(1.6, 2.35, .14), WHITE, 0, 1.18, -.06); M(g, box(1.24, 2.1, .12), 0x7fb8c8, 0, 1.06, .04); M(g, ball(.06, 10), BRASS, .48, .95, .14);
    sheet(g, 'wc', 1, .8, (c, w, h) => { c.fillStyle = '#fff8e6'; c.fillRect(0, 0, w, h); const one = (x: number, col: string, skirt: boolean): void => { c.fillStyle = c.strokeStyle = col; c.beginPath(); c.arc(x, 42, 21, 0, 7); c.fill(); c.lineWidth = 17; c.lineCap = 'round'; c.beginPath(); if (skirt) { c.moveTo(x, 70); c.lineTo(x - 32, 142); c.lineTo(x + 32, 142); c.fill(); c.beginPath(); } else c.fillRect(x - 21, 70, 42, 72); c.moveTo(x - 10, 142); c.lineTo(x - 10, 182); c.moveTo(x + 10, 142); c.lineTo(x + 10, 182); c.stroke(); }; one(w * .3, '#2f6fa4', false); one(w * .7, '#d8564a', true); c.fillStyle = '#8a9aa8'; c.fillRect(w / 2 - 2, 20, 4, h - 40); }, 0, 1.55, .11);
    return bake(g);
  },
  mnflour() { const g = new THREE.Group(); for (const s of [-1, 1]) for (const [x, y, z, r] of [[0, 0, 0, .2], [.13, .1, .04, .12], [-.12, .08, .05, .13], [.02, -.13, .08, .11]]) M(g, ball(r, 10), 0xffffff, s * .62 + x, 1 + y, .5 + z); const fall = puffs(g, 4); g.userData.breathe = (t: number): void => fall.forEach((o, i) => { const u = (t * .4 + i / 4) % 1; o.position.set((i % 2 ? 1 : -1) * .62, .9 - u * .8, .6); o.scale.setScalar(.5 * (1 - u * .5)); }); return bake(g); },
  mnleaving() {
    const g = new THREE.Group(); road(g); const b = live(G(g, -.42, .14, .08)); paperBus(b); const flash = live(M(b, ball(.09, 10), mat(0xffb020, { glow: 1 }), .56, .62, .22)), smoke = puffs(g, 4); bake(b); live(b);
    g.userData.breathe = (t: number): void => { b.position.y = .14 + Math.abs(Math.sin(t * 16)) * .03; b.rotation.z = Math.sin(t * 9) * .02; flash.visible = Math.sin(t * 5) > 0; smoke.forEach((o, i) => { const u = (t * .7 + i / 4) % 1; o.position.set(-1.08 - u * .3, .3 + u * .55, .1); o.scale.setScalar(.4 + u); }); }; return bake(g);
  },
  mnmoving() {
    const g = new THREE.Group(); road(g); const b = live(G(g, 0, .14, .08)), wheels = paperBus(b); bake(b); live(b); const wind = Array.from({ length: 4 }, (_, i) => live(M(g, box(.5, .035, .035), mat(0xffffff, { glow: .6 }), 0, .4 + i * .16, .42)));
    g.userData.breathe = (t: number): void => { const x = -.55 + (t * .45 % 1) * 1.35; b.position.x = x; b.position.y = .14 + Math.abs(Math.sin(t * 7)) * .02; for (const w of wheels) w.rotation.z = -t * 9; wind.forEach((o, i) => { o.position.x = x - .85 - (t * 2.2 + i * .37) % .4; }); }; return bake(g);
  },
  mngone() {
    const g = new THREE.Group(); road(g); for (const z of [-.08, .24]) M(g, box(1.7, .012, .06), 0x2c2838, -.05, .155, z); const b = G(g, 1.1, .5, -.5); paperBus(b, .3); M(g, box(.7, .4, .3), 0x8fb860, 1.1, .3, -.5); const dust = puffs(g, 5);
    g.userData.breathe = (t: number): void => dust.forEach((o, i) => { const u = (t * .3 + i / 5) % 1; o.position.set(-.5 + i * .2, .24 + u * .3, .1); o.scale.setScalar(.35 + Math.sin(u * Math.PI) * .6); }); return bake(g);
  },
  mnwatch() {
    const g = new THREE.Group(); stand(g); const { long, short } = bigWatch(g, 1.35, .95), arrow = live(G(g, 0, 1.35, .3)); live(long); live(short); let last = -1, m = 0; long.rotation.z = -.6;
    M(arrow, geo('mnturn', () => new THREE.TorusGeometry(.76, .035, 8, 30, 1.3)), mat(0xff8a2a, { glow: .7 }), 0, 0, 0, 0, 0, .15); M(arrow, cone(.12, .26, 10), mat(0xff8a2a, { glow: .7 }), .755, .06, 0, 0, 0, Math.PI);
    g.userData.breathe = (t: number): void => { const dt = last < 0 ? 0 : Math.min(.1, Math.max(0, t - last)), way = turn(watch); last = t; m += dt * way * (way < 0 ? 2.4 : 1.1); long.rotation.z = -.6 - m; short.rotation.z = 1.1 - m / 12; arrow.visible = way !== 0; arrow.scale.x = way < 0 ? -1 : 1; }; return bake(g);
  },
  mnbroken() { const g = new THREE.Group(); stand(g); const { long, short } = bigWatch(g, 1.35, .95, true); long.rotation.z = 2.6; long.position.y -= .2; short.rotation.z = 1; M(g, wire('mnspring', Array.from({ length: 22 }, (_, i) => [.25 + i * .012 + Math.sin(i * 1.3) * .17, 1.75 + i * .045, .12 + Math.cos(i * 1.3) * .1]), .034), 0x55506a); for (const [x, z, r] of [[-.7, .5, .13], [.66, .6, .1], [.1, .72, .08]]) M(g, geo('mncog' + r, () => new THREE.TorusGeometry(r, r * .35, 6, 9)), BRASS, x, .06, z, Math.PI / 2); return bake(g); },
  mnlid() {
    const g = new THREE.Group(); stand(g); const { long, short } = bigWatch(g, 1.3, .95); long.rotation.z = -.5; short.rotation.z = 1; const l = G(g, -1.2, 1.36, .12); l.rotation.y = .35; M(l, tube(.64, .64, .1, 32), BRASS, 0, 0, -.06, Math.PI / 2);
    M(l, geo('mnport', () => new THREE.CircleGeometry(.56, 36)), mat(0xffffff, { k: 'mnport', map: canvasTex(512, 512, c => {
      // The first driver when she was young: a cap, a round face like An's, and the wheel of this bus.
      c.fillStyle = '#f6e2b4'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#d64036'; c.fillRect(0, 330, 512, 182); c.fillStyle = '#c8e4f5'; c.fillRect(56, 90, 400, 200); c.strokeStyle = '#d64036'; c.lineWidth = 18; c.strokeRect(56, 90, 400, 200);
      c.fillStyle = '#2e1c28'; c.beginPath(); c.ellipse(256, 218, 92, 96, 0, 0, 7); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(256 + s * 92, 282, 25, 58, s * -.2, 0, 7); c.fill(); }
      c.fillStyle = '#f9cda4'; c.beginPath(); c.arc(256, 236, 74, 0, 7); c.fill(); c.fillStyle = '#2f5f8a'; c.beginPath(); c.ellipse(256, 168, 88, 42, 0, Math.PI, 0); c.fill(); c.fillRect(164, 164, 184, 16); c.fillStyle = '#ffc23a'; c.beginPath(); c.arc(256, 148, 12, 0, 7); c.fill();
      c.fillStyle = '#2e1c28'; for (const s of [-1, 1]) { c.beginPath(); c.arc(256 + s * 28, 236, 8, 0, 7); c.fill(); } c.strokeStyle = '#c83e32'; c.lineWidth = 7; c.beginPath(); c.arc(256, 250, 26, .4, 2.74); c.stroke(); c.fillStyle = '#f39a94'; for (const s of [-1, 1]) { c.beginPath(); c.arc(256 + s * 48, 262, 12, 0, 7); c.fill(); }
      c.fillStyle = '#3a8aa8'; c.beginPath(); c.moveTo(156, 420); c.quadraticCurveTo(256, 280, 356, 420); c.fill(); c.strokeStyle = '#2c2838'; c.lineWidth = 20; c.beginPath(); c.arc(256, 424, 92, 0, 7); c.stroke(); c.beginPath(); c.moveTo(168, 424); c.lineTo(344, 424); c.stroke(); c.fillStyle = '#f9cda4'; for (const s of [-1, 1]) { c.beginPath(); c.arc(256 + s * 82, 380, 20, 0, 7); c.fill(); }
    }) }), 0, 0, 0).castShadow = false; return bake(g);
  },
  mnmaybe() {
    const g = new THREE.Group(), h = house(0xf3dcb0); h.scale.setScalar(.36); g.add(h);
    const o = live(G(g, 1, 1.9, .5)); M(o, ball(.42, 20), 0xffffff, 0, 0, 0, 0, 0, 0, [1.1, 1, .5]); for (const [x, y, r] of [[-.42, -.42, .11], [-.6, -.62, .07]]) M(o, ball(r, 10), 0xffffff, x, y, 0);
    sheet(o, 'q', .5, .6, (c, w, h2) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h2); c.fillStyle = '#c8324a'; c.font = `800 140px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', w / 2, h2 / 2); }, 0, .02, .22); bake(o); live(o);
    g.userData.breathe = (t: number): void => { o.position.y = 1.9 + Math.sin(t * 1.8) * .07; }; return bake(g);
  },
  mnbowl() { const g = new THREE.Group(); M(g, tube(.62, .62, .1, 22), C.wood, 0, .7, 0); M(g, tube(.1, .28, .7, 12), C.dark, 0, .35, 0); M(g, tube(.5, .28, .36, 24), C.verm, 0, .93, 0); M(g, ball(.5, 22), 0xe8eef6, 0, 1.1, 0, 0, 0, 0, [1.02, .5, 1.02]); M(g, ball(.09, 12), C.gold, 0, 1.4, 0); M(g, tube(.52, .52, .06, 24), C.gold, 0, 1.12, 0); return bake(g); },
};
/** The model of one of these things, or null when it is none. */
export const minuteProp = (what: string): THREE.Group | null => MADE[what as MinuteProp]?.() ?? null;

/** Inside the pharmacy: drawers for herbs up to the ceiling, a counter, two clocks that disagree, and a window past which the village edges.
 *  userData.run(t, still): the clocks and the window, still while the Word-Eater has its paw on them or the player stops them. */
export function pharmacy(): THREE.Group {
  const root = new THREE.Group(), map = canvasTex(1024, 1024, c => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { c.fillStyle = (x + y) % 2 ? '#e8efe2' : '#c5ddd0'; c.fillRect(x * 64, y * 64, 64, 64); c.strokeStyle = 'rgba(80,120,105,.25)'; c.lineWidth = 2; c.strokeRect(x * 64, y * 64, 64, 64); } });
  M(root, geo('fairground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: 'mnfloor', map }), 0, 0, 0, -Math.PI / 2).castShadow = false; M(root, geo('mplain', () => new THREE.CircleGeometry(95, 40)), 0x3f5a52, 0, -.05, 0, -Math.PI / 2).castShadow = false;
  const wall = 0xf4ead0; M(root, box(23, 9, .3), wall, 0, 4.5, -9.8); for (const s of [-1, 1]) { M(root, box(.3, 9, 20), wall, s * 11.3, 4.5, 0); M(root, box(.1, 1.3, 20), MINT, s * 11.1, .65, 0); } M(root, box(23, .2, 21), 0x9a7a58, 0, 8.9, .5).castShadow = false;
  // Rows of small drawers, each with a brass knob and a paper label.
  for (const s of [-1, 1]) { M(root, box(6.2, 4.8, .8), C.wood, s * 6.6, 2.4, -9.3); for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) { const X = s * 6.6 + (x - 2.5) * .98, Y = .6 + y * .9; M(root, box(.88, .8, .1), 0xb9793e, X, Y, -8.88); M(root, box(.4, .2, .03), PAPER, X, Y + .14, -8.81); M(root, ball(.06, 8), BRASS, X, Y - .14, -8.8); } M(root, box(6.5, .16, 1), 0x7a4a2a, s * 6.6, 4.88, -9.25); for (let i = 0; i < 7; i++) { const X = s * 6.6 - 2.6 + i * .86; M(root, tube(.24, .28, .52, 14), [0x5a9ad0, WHITE, 0xd9772c, MINT][i % 4], X, 5.24, -9.2); M(root, tube(.2, .2, .1, 12), C.wood, X, 5.54, -9.2); } }
  M(root, box(6.6, 1.15, .8), 0xb9793e, 0, .58, -7.6); M(root, box(6.9, .12, 1), WHITE, 0, 1.2, -7.6); for (const x of [-2.2, 0, 2.2]) M(root, box(1.9, .8, .06), MINT, x, .58, -7.18);
  // A pair of scales and a mortar on the counter.
  M(root, tube(.04, .05, .8, 8), BRASS, 2.3, 1.66, -7.6); M(root, box(1, .05, .05), BRASS, 2.3, 2.05, -7.6); for (const s of [-1, 1]) M(root, tube(.24, .14, .08, 16), BRASS, 2.3 + s * .46, 1.6, -7.6); M(root, tube(.26, .18, .36, 16), 0x8a8aa0, -2.4, 1.44, -7.6); M(root, tube(.04, .06, .6, 8), WHITE, -2.3, 1.72, -7.6, 0, 0, -.4);
  // The window, and the village that goes by.
  const pane = G(root, 0, 3.05, -9.6); M(pane, box(4.4, 2.5, .12), C.wood, 0, 0, 0); M(pane, box(4.1, 2.2, .06), mat(0xbfe4f7, { glow: .35 }), 0, 0, .06); const outside = live(G(pane, 0, 0, .12)); for (const [x, h, col] of [[-1.15, .8, 0xf3dcb0], [.05, .62, 0xf0c8a0], [1.15, .9, 0xf3dcb0]]) { M(outside, box(.7, h, .02), col, x, -1.08 + h / 2, 0); M(outside, cone(.56, .4, 4), C.verm, x, -1.08 + h + .2, 0, 0, Math.PI / 4, 0, [1, 1, .06]); } M(outside, box(3.6, .16, .02), 0x8fb860, 0, -1.02, .01); M(pane, box(.1, 2.3, .14), C.wood, 0, 0, .14); M(pane, box(4.2, .1, .14), C.wood, 0, 0, .14); bake(outside); live(outside);
  M(root, tube(.75, .75, .14, 30), WHITE, 0, 5.4, -9.55, Math.PI / 2); leaf(root, .06, 5.44, -9.42, 1.6); for (const x of [-4, 4]) M(root, box(2.6, .12, .5), mat(0xfff3c8, { glow: .9 }), x, 8.7, -3);
  const hands = [-2.05, 2.05].map(x => { const f = G(root, x, 5.6, -9.5); M(f, tube(.74, .74, .16, 32), x < 0 ? BRASS : ROSE, 0, 0, 0, Math.PI / 2); M(f, tube(.64, .64, .18, 32), 0xfff8e6, 0, 0, 0, Math.PI / 2); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; M(f, box(.05, i % 3 ? .08 : .15, .03), C.ink, Math.sin(a) * .54, Math.cos(a) * .54, .1, 0, 0, -a); } const h = live(G(f, 0, 0, .13)), m = live(G(f, 0, 0, .16)); M(h, box(.08, .36, .03), C.ink, 0, .15, 0); M(m, box(.05, .54, .03), C.verm, 0, .22, 0); return [h, m]; });
  let last = -1, spent = 0;
  root.userData.run = (t: number, still: boolean): void => { if (last >= 0 && !still) spent += Math.min(.1, Math.max(0, t - last)); last = t; hands.forEach(([h, m], i) => { const way = i ? 1 : -1; m.rotation.z = way * spent * .7 - 1.2; h.rotation.z = way * spent * .06 + 1; }); outside.position.x = Math.sin(spent * .5) * .22; };
  return bake(root);
}
