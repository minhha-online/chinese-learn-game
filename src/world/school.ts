// The night school of Stage 13 (design/stage-13-plan.md): the classroom, and the things that stand about in it and at its gate.
// The meadow's own code (src/world/picnic.ts) puts all of it out.
import { FONT } from '../fonts';
import * as THREE from 'three';
import { HZ } from '../content/content';
import { C, G, M, bake, ball, box, canvasTex, cone, geo, lanternOn, mat, paintHanzi, ring, tube } from './models';

/** schoolhouse: seen from the lane, its windows lit. desk: a low one, with a sheet of paper, ink and a brush. ball: what one plays with in the break. doorway: an open door with the night outside.
 *  pages: the old rags, smoothed and sewn into a book. opened: the same book, open at its page.
 *  slate: a board on legs with these characters on it in chalk. tome: a book that stands up, with this on its cover.
 *  row: a shelf of four books, x where one is lit up and lifted, . where not. */
export type Gear = 'office' | 'map' | 'schoolhouse' | 'desk' | 'ball' | 'doorway' | 'pages' | 'opened' | `slate${string}` | `tome${string}` | `row${string}`;

const RED = 0xc8324a, BLUE = 0x2f78b8, GREEN = 0x3f9a62, VIOLET = 0x7a5aa8, PAPER = 0xfff8e6;
/** Characters in a row; anything that is none is written as letters. */
function line(c: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string): void {
  if ([...text].every(ch => HZ[ch])) { [...text].forEach((ch, i, l) => paintHanzi(c, ch, x + (i - (l.length - 1) / 2) * size * 1.04, y, size, color)); return; }
  c.fillStyle = color; c.font = `700 ${size * .8}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y);
}
/** A flat picture on something. */
const sheet = (g: THREE.Object3D, id: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, x: number, y: number, z: number, rx = 0, ry = 0): void => { M(g, geo(`sheet${w}/${h}`, () => new THREE.PlaneGeometry(w, h)), mat(0xffffff, { k: id, map: canvasTex(Math.round(w * 256), Math.round(h * 256), draw) }), x, y, z, rx, ry).castShadow = false; };

function slate(text: string): THREE.Group {
  const g = new THREE.Group(), n = Math.max(1, [...text].length), w = n > 2 ? 2 : 1.5;
  for (const s of [-1, 1]) M(g, tube(.045, .05, 2.1, 8), C.wood, s * (w / 2 - .1), 1, -.12, .1); M(g, box(w + .16, 1.26, .1), C.wood, 0, 1.4, 0);
  sheet(g, 'slate' + text, w, 1.1, c => { c.fillStyle = '#2c4a44'; c.fillRect(0, 0, 999, 999); c.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 5; i++) c.fillRect(0, i * 62 + 14, 999, 18); if (text) line(c, text, w * 128, 141, Math.min(210, w * 236 / n), '#fffdf0'); }, 0, 1.4, .06);
  M(g, box(w * .7, .05, .14), C.wood, 0, .8, .1); M(g, box(.16, .05, .05), 0xffffff, -.2, .85, .12); M(g, box(.12, .05, .05), 0xffe08a, .15, .85, .12); return g;
}
function tome(text: string): THREE.Group {
  const g = new THREE.Group(), cover = [...text].every(ch => HZ[ch]) ? RED : BLUE;
  M(g, tube(.6, .66, .5, 22), C.wood, 0, .25, 0); M(g, box(1.3, 1.62, .1), cover, 0, 1.34, .14, -.1); M(g, box(1.22, 1.52, .22), PAPER, .03, 1.32, 0, -.1); M(g, box(1.3, 1.62, .1), cover, 0, 1.3, -.16, -.1);
  sheet(g, 'tome' + text, 1.1, .8, c => { c.fillStyle = '#fff4d2'; c.fillRect(0, 0, 999, 999); c.strokeStyle = '#c9a34e'; c.lineWidth = 10; c.strokeRect(8, 8, 266, 189); line(c, text, 141, 104, 118, '#5a1020'); }, 0, 1.45, .205, -.1); return g;
}
function row(marks: string): THREE.Group {
  const g = new THREE.Group(), wide = marks.length * .46 + .3; M(g, box(wide, .1, .62), C.wood, 0, .72, 0); for (const s of [-1, 1]) M(g, box(.1, .72, .56), C.dark, s * (wide / 2 - .1), .36, 0);
  [...marks].forEach((m, i) => {
    const x = (i - (marks.length - 1) / 2) * .46, lit = m === 'x', y = lit ? 1.42 : 1.2;
    M(g, box(.34, .86, .5), lit ? mat(0xffc23a, { glow: .75 }) : 0x6f7f96, x, y, 0); M(g, box(.35, .1, .51), lit ? 0xd8342b : 0x56657c, x, y + .24, 0); M(g, box(.28, .8, .42), PAPER, x, y + .05, 0);
  });
  return g;
}
const PAGE = (c: CanvasRenderingContext2D): void => { c.fillStyle = '#f0e2bd'; c.fillRect(0, 0, 999, 999); c.fillStyle = 'rgba(150,110,60,.16)'; for (const [x, y, r] of [[60, 250, 60], [330, 40, 74], [250, 200, 40]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.strokeStyle = 'rgba(120,80,40,.35)'; c.lineWidth = 3; for (const [a, b, d, e] of [[0, 120, 999, 96], [130, 0, 150, 999], [300, 0, 286, 999]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); } };
const GEAR: Record<string, () => THREE.Group> = {
  office() {
    const g = new THREE.Group(); M(g, box(2.1, 3.2, 1.2), 0xcfd8e6, 0, 1.6, 0); M(g, box(2.3, .16, 1.4), C.dark, 0, 3.28, 0); M(g, box(.56, .86, .06), C.wood, 0, .43, .62);
    for (const x of [-.66, 0, .66]) for (const y of [1.35, 2.05, 2.75]) { M(g, box(.42, .46, .05), C.dark, x, y, .61); M(g, box(.34, .38, .05), mat(0xffd98a, { glow: .8 }), x, y, .63); } return g;
  },
  map() {
    const g = new THREE.Group(); for (const x of [-.85, .85]) M(g, box(.1, 1.9, .1), C.wood, x, .95, 0); M(g, box(1.9, .1, .14), C.wood, 0, 2.05, 0);
    sheet(g, 'landmap', 1.7, 1.25, c => { c.fillStyle = '#f0e2bd'; c.fillRect(0, 0, 999, 999); c.fillStyle = '#8fc47a'; c.beginPath(); [[40, 90], [120, 45], [210, 70], [290, 40], [360, 75], [320, 130], [345, 190], [280, 250], [200, 235], [140, 270], [95, 215], [45, 180]].forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.fill(); c.strokeStyle = '#3f8ab8'; c.lineWidth = 7; c.beginPath(); c.moveTo(60, 130); c.bezierCurveTo(150, 90, 190, 180, 340, 160); c.stroke(); c.fillStyle = '#c8324a'; c.beginPath(); c.arc(255, 100, 11, 0, 7); c.fill(); }, 0, 1.4, .02); return g;
  },
  schoolhouse() {
    const g = new THREE.Group(); M(g, box(2.5, 1.5, 1.5), 0xe8d3ae, 0, .85, 0); M(g, box(2.7, .16, 1.7), C.stone, 0, .08, 0); M(g, box(2.52, .12, 1.52), C.wood, 0, 1.56, 0);
    for (const s of [-1, 1]) { M(g, box(3, .1, 1.18), 0x2f6f78, 0, 1.96, s * .48, s * .62); M(g, box(.66, .74, .06), C.dark, s * .82, .98, .76); M(g, box(.56, .64, .06), mat(0xffd98a, { glow: .95 }), s * .82, .98, .78); M(g, box(.04, .64, .08), C.dark, s * .82, .98, .79); M(g, box(.56, .04, .08), C.dark, s * .82, .98, .79); }
    M(g, box(.58, 1.06, .06), C.verm, 0, .69, .77); M(g, ball(.035, 8), C.gold, .19, .68, .82); M(g, box(3.04, .1, .12), C.gold, 0, 2.31, 0); for (const s of [-1, 1]) M(g, geo('gable', () => { const t = new THREE.Shape(); t.moveTo(-.75, 0); t.lineTo(.75, 0); t.lineTo(0, .66); return new THREE.ShapeGeometry(t); }), mat(0xd9c29a, { side: THREE.DoubleSide }), s * 1.24, 1.6, 0, 0, Math.PI / 2);
    M(g, box(.5, .06, .5), C.dark, 0, 2.38, 0); for (const x of [-.19, .19]) M(g, box(.06, .46, .06), C.wood, x, 2.6, 0); M(g, cone(.42, .3, 4), 0x2f6f78, 0, 2.96, 0, 0, Math.PI / 4); M(g, cone(.14, .24, 14), C.gold, 0, 2.62, 0); M(g, ball(.045, 8), C.dark, 0, 2.5, 0); return g;
  },
  desk() {
    const g = new THREE.Group(); M(g, box(1.5, .09, .72), 0xb9793e, 0, .62, 0); for (const x of [-.64, .64]) M(g, box(.1, .6, .6), C.dark, x, .3, 0);
    M(g, box(.62, .015, .46), PAPER, -.12, .675, .06, 0, .08); M(g, tube(.1, .12, .09, 12), C.ink, .5, .71, -.1); M(g, tube(.018, .018, .5, 6), C.wood, .36, .74, .16, 0, .6, 1.35); M(g, box(.3, .1, .4), RED, -.56, .71, -.05, 0, .2); return g;
  },
  ball() { const g = new THREE.Group(); M(g, ball(.34, 20), C.verm, 0, .34, 0); M(g, ring(.335, .035, 26), C.cream, 0, .34, 0, .5, .4); M(g, ring(.335, .035, 26), C.gold, 0, .34, 0, Math.PI / 2, .3); return g; },
  doorway() {
    const g = new THREE.Group(); for (const s of [-1, 1]) M(g, box(.18, 2.5, .3), C.wood, s * .82, 1.25, 0); M(g, box(1.82, .2, .34), C.wood, 0, 2.55, 0); M(g, box(1.5, 2.4, .05), mat(0x26305e, { glow: .5 }), 0, 1.25, -.1); M(g, box(1.8, .08, .7), C.stone, 0, .04, .2);
    M(g, ball(.2, 14), mat(0xfff3c8, { glow: .9 }), .36, 2, -.06, 0, 0, 0, [1, 1, .1]); for (const [x, y] of [[-.4, 2.1], [-.1, 1.7], [.5, 1.4], [-.5, 1.3]]) M(g, ball(.03, 6), mat(0xffffff, { glow: 1 }), x, y, -.05); M(g, box(.1, 2.3, 1.1), C.verm, -.98, 1.25, .5, 0, -.35); M(g, ball(.06, 8), C.gold, -1.06, 1.2, .95); return g;
  },
  pages() {
    const g = new THREE.Group(); M(g, tube(.5, .56, .5, 20), C.wood, 0, .25, 0); for (let i = 0; i < 6; i++) M(g, box(1.02 - (i % 3) * .05, .04, .78 - (i % 2) * .06), [0xd9cfba, 0xf0e2bd, 0xc7bca6][i % 3], (i % 2 - .5) * .05, .54 + i * .045, 0, 0, (i % 3 - 1) * .09); for (const z of [-.22, 0, .22]) M(g, box(.07, .32, .05), C.verm, -.48, .66, z); return g;
  },
  opened() {
    const g = new THREE.Group(); M(g, box(3.5, .12, .7), C.wood, 0, .5, 0); for (const s of [-1, 1]) M(g, box(.14, .5, .6), C.dark, s * 1.4, .25, 0); M(g, box(3.5, 1.72, .1), 0x9a8f86, 0, 1.42, -.1, -.12); M(g, box(3.3, 1.56, .1), PAPER, 0, 1.44, -.03, -.12);
    for (const [s, text, id] of [[-1, ['第一课'], 'left'], [1, ['我们都', '是同学'], 'right']] as const) sheet(g, 'opened' + id, 1.58, 1.46, c => { PAGE(c); text.forEach((t, i) => line(c, t, 202, text.length > 1 ? 122 + i * 130 : 187, 118, '#4a1420')); }, s * .81, 1.45, .035, -.12);
    M(g, box(.05, 1.5, .05), C.verm, 0, 1.45, .04, -.12); return g;
  },
};
/** The model of one of these things, or null when it is none. */
export function gear(what: string): THREE.Group | null { return what.startsWith('slate') ? slate(what.slice(5)) : what.startsWith('tome') ? tome(what.slice(4)) : what.startsWith('row') ? row(what.slice(3)) : GEAR[what]?.() ?? null; }
/** An open book, small enough to hold. */
export function reader(): THREE.Group { const g = new THREE.Group(); for (const s of [-1, 1]) { M(g, box(.26, .34, .03), RED, s * .125, 0, -.02, -.5, s * -.35); M(g, box(.23, .3, .03), PAPER, s * .12, .012, -.045, -.5, s * -.35); } return g; }

/** The classroom: wooden floor, a wide blackboard, desks along the walls, and windows with the night behind them. */
export function school(): THREE.Group {
  const root = new THREE.Group(), map = canvasTex(1024, 1024, c => { for (let i = 0; i < 26; i++) { c.fillStyle = ['#c9a06c', '#d0a874', '#c39763', '#d6b07e'][i * 7 % 4]; c.fillRect(i * 40, 0, 40, 1024); c.fillStyle = 'rgba(90,50,25,.4)'; c.fillRect(i * 40, 0, 3, 1024); for (let k = 0; k < 4; k++) c.fillRect(i * 40, (i * 173 + k * 290) % 1024, 40, 4); } });
  M(root, geo('fairground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: 'schoolfloor', map }), 0, 0, 0, -Math.PI / 2).castShadow = false;
  M(root, geo('mplain', () => new THREE.CircleGeometry(95, 40)), 0x3a3448, 0, -.05, 0, -Math.PI / 2).castShadow = false;
  const wall = 0xf0dcb4, low = 0x5f8a8c; M(root, box(23, 11, .3), wall, 0, 5.5, -9.8); M(root, box(23, 1.4, .1), low, 0, .7, -9.6); for (const s of [-1, 1]) { M(root, box(.3, 11, 20), wall, s * 11.3, 5.5, 0); M(root, box(.1, 1.4, 20), low, s * 11.1, .7, 0); }
  // The blackboard, with the numbers the children were reading, and a low platform before it.
  M(root, box(7.6, 3.5, .16), C.wood, 0, 3.5, -9.55); M(root, box(7.2, .1, .4), C.wood, 0, 1.72, -9.35); M(root, box(8.4, .16, 1.5), 0xa5673a, 0, .08, -8.9);
  sheet(root, 'bigboard', 7.2, 3.1, c => { c.fillStyle = '#2c4a44'; c.fillRect(0, 0, 1999, 999); c.fillStyle = 'rgba(255,255,255,.045)'; for (let i = 0; i < 9; i++) c.fillRect(0, i * 92 + 20, 1999, 30); ['一', '二', '三'].forEach((ch, i) => paintHanzi(c, ch, 330 + i * 590, 390, 380, '#dfe9df')); }, 0, 3.5, -9.45);
  for (const s of [-1, 1]) {
    // A window on each side of the board, with a moonlit sky.
    M(root, box(2.6, 3.1, .2), C.wood, s * 7.4, 3.7, -9.58); M(root, box(2.3, 2.8, .1), mat(0x26305e, { glow: .5 }), s * 7.4, 3.7, -9.46); M(root, box(.1, 2.8, .14), C.wood, s * 7.4, 3.7, -9.42); M(root, box(2.3, .1, .14), C.wood, s * 7.4, 3.7, -9.42); for (const [x, y] of [[-.7, .9], [.5, .5], [-.4, -.6], [.8, -.9]]) M(root, ball(.05, 6), mat(0xffffff, { glow: 1 }), s * 7.4 + x, 3.7 + y, -9.4);
    // Desks along the wall, with stools and books.
    for (const z of [-5.6, -2.6, .4]) { const d = G(root, s * 9.5, 0, z); d.rotation.y = -s * Math.PI / 2; M(d, box(1.7, .1, .8), 0xb9793e, 0, .8, 0); for (const x of [-.72, .72]) M(d, box(.1, .8, .66), C.dark, x, .4, 0); M(d, tube(.26, .3, .48, 14), low, 0, .24, -.8); M(d, box(.36, .1, .46), [RED, BLUE, GREEN, VIOLET][Math.abs(z * 10 + s) % 4 | 0], -.4, .9, 0, 0, .2); M(d, box(.5, .02, .4), PAPER, .3, .86, .05, 0, -.1); }
  }
  M(root, ball(.8, 24), 0x5aa8d0, 5.9, 1.75, -7.4); for (const [x, y, z, r] of [[.42, .3, .56, .34], [-.3, -.1, .68, .3], [.1, -.5, .6, .24], [-.6, .4, .3, .26]]) M(root, ball(r, 12), 0x8fd06a, 5.9 + x, 1.75 + y, -7.4 + z, 0, 0, 0, [1, 1, .5]); M(root, ring(.95, .05, 30), C.gold, 5.9, 1.75, -7.4, 0, .4, .4); M(root, tube(.05, .05, .5, 8), C.gold, 5.9, .75, -7.4); M(root, tube(.4, .5, .5, 18), C.wood, 5.9, .25, -7.4); // a globe, where the tree of the meadow stands
  M(root, box(23, .2, 21), 0x6a4a38, 0, 8.75, .5).castShadow = false; for (const z of [-7, -1.5, 4]) M(root, box(22.6, .4, .4), C.dark, 0, 8.4, z);
  for (const [x, z] of [[-5.2, -6.8], [5.2, -6.8], [-9.6, -1], [9.6, -1]]) { M(root, tube(.015, .015, 3, 5), C.dark, x, 6.8, z); lanternOn(root, x, 5.2, z); }
  M(root, tube(.02, .02, 1.1, 5), C.dark, -4.6, 7.7, -8.8); M(root, cone(.42, .66, 18), C.gold, -4.6, 6.9, -8.8); M(root, ball(.11, 10), C.dark, -4.6, 6.5, -8.8); // the bell
  return bake(root);
}
