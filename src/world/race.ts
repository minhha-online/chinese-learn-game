// The school sports field of Stage 23 (design/stage-23-plan.md): the running track, the scoreboard with two sides, height charts,
// the balls and their courts, buses that are fast or slow, and the replay screens of the little girl.
import { FONT } from '../fonts';
import * as THREE from 'three';
import { HZ } from '../content/content';
import { C, G, M, bake, ball, box, canvasTex, cone, geo, mat, paintHanzi, ring, tube } from './models';
import { stopProp } from './stop';

/** How tall somebody is drawn on a chart: high, middle, low. */
type Tall = 'H' | 'M' | 'L';
/** scoreboard: first place on one side, nobody aboard on the other; scorefull: three came. tall: a height chart, names and heights from left to right, as in tall小天H小明L.
 *  drawn: the same, but it is Pigsy who drew it. busnone, bustwo: how many children sit in the bus. mirrorbus: the ribbon on its mirror. shot: a picture of the replay. */
export type RaceProp =
  | 'scoreboard' | 'scorefull' | 'stool' | 'wallmarks' | 'whistle' | 'ribbon' | 'eatery'
  | `tall${string}` | `drawn${string}`
  | 'basketball' | 'football' | 'smallball' | 'lunchball' | 'hoop' | 'goal'
  | 'busfast' | 'busslow' | 'busnone' | 'bustwo' | 'ribbonbus' | 'mirrorbus' | 'tortoise'
  | 'shotfast' | 'shotslow' | 'shotsmile' | 'shotstroll';

type Ctx = CanvasRenderingContext2D;
const ORANGE = 0xe8772e, RED = 0xc8402f, GRASS = 0x86b85c, NAVY = '#24345c', INK = '#3a1a20';
/** A flat picture on something. */
const sheet = (g: THREE.Object3D, id: string, w: number, h: number, draw: (c: Ctx, w: number, h: number) => void, x: number, y: number, z: number, rx = 0): void => {
  M(g, geo(`rcsheet${w}/${h}`, () => new THREE.PlaneGeometry(w, h)), mat(0xffffff, { k: 'race' + id, map: canvasTex(Math.round(w * 256), Math.round(h * 256), draw) }), x, y, z, rx).castShadow = false;
};
const text = (c: Ctx, s: string, x: number, y: number, size: number, color: string): void => {
  if ([...s].every(ch => HZ[ch])) { [...s].forEach((ch, i, l) => paintHanzi(c, ch, x + (i - (l.length - 1) / 2) * size * 1.04, y, size, color)); return; }
  c.fillStyle = color; c.font = `700 ${size * .8}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y);
};
const disc = (c: Ctx, x: number, y: number, rx: number, ry: number, color: string): void => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
const stroke = (c: Ctx, pts: number[][], width: number, color: string): void => { c.strokeStyle = color; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };

// ---- Height charts -----------------------------------------------------------------------------------------------
/** The children as their figures look: the colour of the coat, and a girl's hair. */
const KIDS: Record<string, { coat: string; girl: boolean }> = { 小天: { coat: '#1f8a6a', girl: false }, 小雨: { coat: '#2f8fb0', girl: true }, 小明: { coat: '#f08a2a', girl: false }, 小雪: { coat: '#e0a322', girl: true } };
const HEIGHT: Record<Tall, number> = { H: .72, M: .54, L: .38 };
function kid(c: Ctx, name: string, x: number, foot: number, h: number): void {
  const { coat, girl } = KIDS[name], r = 27, head = foot - h + r;
  for (const s of [-1, 1]) stroke(c, [[x + s * 10, foot - h * .3], [x + s * 11, foot - 5]], 13, '#4a3a52');
  c.fillStyle = coat; c.beginPath(); c.moveTo(x - 15, head + r - 4); c.lineTo(x + 15, head + r - 4); c.lineTo(x + (girl ? 31 : 23), foot - h * .2); c.lineTo(x - (girl ? 31 : 23), foot - h * .2); c.closePath(); c.fill();
  for (const s of [-1, 1]) stroke(c, [[x + s * 17, head + r + 6], [x + s * 31, head + r + h * .24]], 10, coat);
  disc(c, x, head - 5, r + 3, r + 1, '#2a141c'); if (girl) for (const s of [-1, 1]) disc(c, x + s * 27, head - 15, 11, 11, '#2a141c');
  disc(c, x, head + 3, r - 3, r - 5, '#fbdcb6'); for (const s of [-1, 1]) disc(c, x + s * 9, head + 1, 3.2, 4.6, INK); stroke(c, [[x - 6, head + 12], [x, head + 15], [x + 6, head + 12]], 3, '#a8323a');
}
/** Who is how tall, beside a ruler, each with the name below: only its second character, so that a phone shows it large enough. */
function chart(what: string, pigsy: boolean): THREE.Group {
  const g = new THREE.Group(), all = [...what.matchAll(/(小.)([HML])/g)].map(([, name, h]) => ({ name, h: h as Tall })), W = 2.2, H = 1.9;
  for (const s of [-1, 1]) M(g, tube(.05, .06, 2.3, 8), C.wood, s * (W / 2 - .1), 1.12, -.12, .06);
  M(g, box(W + .16, H + .16, .1), pigsy ? 0xe88f90 : C.wood, 0, 1.42, -.06);
  sheet(g, (pigsy ? 'drawn' : 'tall') + what, W, H, (c, w, h) => {
    const foot = h * .7, span = h * .86;
    c.fillStyle = pigsy ? '#ffe9e2' : '#fff8e6'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) stroke(c, [[16, foot - i * span * .1], [i % 2 ? 40 : 58, foot - i * span * .1]], 5, '#b98842');
    stroke(c, [[16, foot], [w - 16, foot]], 7, '#b98842');
    all.forEach(({ name, h: t }, i) => {
      const x = 66 + (w - 82) * (i + .5) / all.length, tall = HEIGHT[t] * span;
      c.setLineDash([10, 10]); stroke(c, [[60, foot - tall - 5], [x, foot - tall - 5]], 3, 'rgba(200,64,47,.75)'); c.setLineDash([]);
      kid(c, name, x, foot, tall); text(c, name[1], x, h * .855, 142, INK);
    });
    if (pigsy) { const x = 44, y = 40; for (const s of [-1, 1]) disc(c, x + s * 26, y - 20, 12, 10, '#e88f90'); disc(c, x, y, 30, 27, '#f2a5a0'); disc(c, x, y + 6, 15, 11, '#e06f72'); for (const s of [-1, 1]) { disc(c, x + s * 6, y + 6, 3, 4.6, INK); disc(c, x + s * 12, y - 11, 3.2, 4.4, INK); } }
  }, 0, 1.42, .005);
  return g;
}

// ---- The replay: one runner, four pictures --------------------------------------------------------------------------
/** The little girl on a screen. run: in the air, with long steps. smile: she laughs. marks: what shows how fast she is. */
function shot(id: string, o: { run: boolean; smile: boolean; marks: 'fast' | 'slow' | '' }): THREE.Group {
  const g = new THREE.Group(), W = 2.2, H = 1.66;
  for (const s of [-1, 1]) M(g, tube(.05, .07, .6, 8), C.dark, s * .6, .3, -.05);
  M(g, box(W + .22, H + .22, .16), 0x3a3448, 0, 1.38, -.09); M(g, ball(.06, 10), mat(0xff5a4a, { glow: .8 }), W / 2, .52, .02);
  sheet(g, id, W, H, (c, w, h) => {
    c.fillStyle = '#bfe4f7'; c.fillRect(0, 0, w, h); c.fillStyle = '#8fc46a'; c.fillRect(0, h * .6, w, h); c.fillStyle = '#d0573f'; c.fillRect(0, h * .72, w, h * .28); for (const y of [.73, .97]) { c.fillStyle = '#fff4e0'; c.fillRect(0, h * y, w, 6); }
    const x = w * (o.marks === 'slow' ? .4 : .54), up = o.run ? 26 : 0, foot = h * .93 - up, hip = foot - 92, neck = hip - 82, face = neck - 52;
    disc(c, x, h * .945, o.run ? 58 : 46, 9, 'rgba(60,20,20,.35)');
    if (o.marks === 'fast') {
      for (const [y, a, b] of [[.2, .04, .3], [.33, .01, .24], [.47, .05, .32], [.6, .02, .25], [.74, .06, .28]]) stroke(c, [[w * a, h * y], [w * b, h * y]], 11, '#ffffff');
      for (const [dx, dy, r] of [[-.31, .9, 22], [-.38, .86, 16], [-.25, .93, 15]]) disc(c, x + dx * w * .8, h * dy, r, r * .8, '#f4e4cf');
    }
    // Legs, long and bent in a run, straight and close in a walk.
    const legs = o.run ? [[[x - 8, hip], [x - 46, hip + 34], [x - 96, hip + 20]], [[x + 8, hip], [x + 50, hip + 24], [x + 62, foot]]] : [[[x - 10, hip], [x - 15, foot]], [[x + 10, hip], [x + 21, foot]]];
    for (const l of legs) { stroke(c, l, 21, '#fff1cf'); const [ex, ey] = l.at(-1)!; disc(c, ex + 7, ey, 17, 11, '#d8342b'); }
    const arms = o.run ? [[[x - 20, neck + 18], [x - 58, neck + 44], [x - 34, neck + 70]], [[x + 20, neck + 18], [x + 62, neck + 38], [x + 74, neck]]] : [[[x - 22, neck + 18], [x - 36, neck + 72]], [[x + 22, neck + 18], [x + 38, neck + 72]]];
    for (const a of arms) { stroke(c, a, 17, '#e0a322'); const [ex, ey] = a.at(-1)!; disc(c, ex, ey, 10, 10, '#fbdcb6'); }
    c.fillStyle = '#f2b32c'; c.beginPath(); c.moveTo(x - 22, neck); c.lineTo(x + 22, neck); c.lineTo(x + 46, hip + 18); c.lineTo(x - 46, hip + 18); c.closePath(); c.fill(); stroke(c, [[x - 32, neck + 46], [x + 32, neck + 46]], 9, '#d8342b');
    for (const s of [-1, 1]) { disc(c, x + s * 47, face - 42, 22, 22, '#2a141c'); stroke(c, [[x + s * 32, face - 32], [x + s * 42, face - 26]], 8, '#d8342b'); }
    disc(c, x, face - 7, 58, 54, '#2a141c'); disc(c, x, face + 7, 51, 45, '#fbdcb6');
    if (o.smile) {
      for (const s of [-1, 1]) { stroke(c, [[x + s * 20 - 11, face + 4], [x + s * 20, face - 7], [x + s * 20 + 11, face + 4]], 6, INK); disc(c, x + s * 34, face + 17, 10, 7, '#f39a94'); }
      c.fillStyle = '#a8323a'; c.beginPath(); c.arc(x, face + 14, 23, 0, Math.PI); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.fillRect(x - 17, face + 14, 34, 7);
    } else {
      for (const s of [-1, 1]) { disc(c, x + s * 19, face + 3, 6, 9, INK); stroke(c, [[x + s * 9, face - 13], [x + s * 30, face - (o.marks === 'fast' ? 21 : 15)]], 5, INK); }
      stroke(c, [[x - 10, face + 30], [x + 10, face + 30]], 6, '#a8323a');
    }
    if (o.marks === 'slow') { // a snail walks beside her, and is as fast
      const sx = w * .76, sy = h * .89; stroke(c, [[sx - 48, sy + 12], [sx + 52, sy + 12], [sx + 62, sy - 20]], 20, '#d9b27a'); disc(c, sx - 4, sy - 16, 40, 36, '#a8623a'); c.strokeStyle = '#6b3a18'; c.lineWidth = 6; for (const r of [10, 20, 30]) { c.beginPath(); c.arc(sx - 4, sy - 16, r, 0, 5); c.stroke(); } for (const s of [-1, 1]) { stroke(c, [[sx + 61, sy - 22], [sx + 61 + s * 9, sy - 46]], 4, '#d9b27a'); disc(c, sx + 61 + s * 9, sy - 48, 5, 5, INK); }
    }
  }, 0, 1.38, .005);
  return g;
}

// ---- Balls and courts -------------------------------------------------------------------------------------------------
function basket(g: THREE.Object3D, r: number, x = 0, y = r, z = 0): void { M(g, ball(r, 22), ORANGE, x, y, z); for (const [rx, ry] of [[0, 0], [0, Math.PI / 2], [Math.PI / 2, 0]]) M(g, ring(r, r * .045, 30), C.ink, x, y, z, rx, ry); }
function foot(g: THREE.Object3D, r: number, x = 0, y = r, z = 0): void {
  M(g, ball(r, 22), 0xffffff, x, y, z); const d = new THREE.Vector3(), f = (1 + Math.sqrt(5)) / 2;
  for (const [a, b] of [[1, f], [-1, f], [1, -f], [-1, -f]]) for (const v of [[0, a, b], [a, b, 0], [b, 0, a]]) { d.set(v[0], v[1], v[2]).normalize().multiplyScalar(r * .82); M(g, ball(r * .27, 10), C.ink, x + d.x, y + d.y, z + d.z); }
}
/** The bus of Stage 19, with more on it. The front is on the right. */
const bus = (): THREE.Group => stopProp('bus')!;
/** Its windows, with this many children behind them. */
function seats(g: THREE.Group, n: number): void {
  sheet(g, `seats${n}`, 2.45, .56, (c, w, h) => {
    c.fillStyle = '#d5edf9'; c.fillRect(0, 0, w, h);
    const who = ['小天', '小明', '小雪'];
    for (let i = 0; i < n; i++) { const x = (i + .5) * w / 4, { coat, girl } = KIDS[who[i]]; c.fillStyle = coat; c.fillRect(x - 36, h * .74, 72, h); disc(c, x, h * .44, 41, 40, '#2a141c'); if (girl) for (const s of [-1, 1]) disc(c, x + s * 37, h * .2, 15, 15, '#2a141c'); disc(c, x, h * .5, 34, 32, '#fbdcb6'); for (const s of [-1, 1]) disc(c, x + s * 12, h * .47, 4, 6, INK); stroke(c, [[x - 11, h * .61], [x, h * .66], [x + 11, h * .61]], 5, '#a8323a'); }
    c.strokeStyle = '#7a1f1c'; c.lineWidth = 9; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * w / 4, 0); c.lineTo(i * w / 4, h); c.stroke(); } c.strokeRect(0, 0, w, h);
  }, 0, 1.32, .625);
}
function bow(g: THREE.Object3D, x: number, y: number, z: number, k = 1): void { for (const s of [-1, 1]) { M(g, cone(.13 * k, .26 * k, 10), C.gold, x + s * .15 * k, y, z, 0, 0, s * Math.PI / 2); M(g, box(.08 * k, .42 * k, .03), C.gold, x + s * .09 * k, y - .26 * k, z, 0, 0, s * .25); } M(g, ball(.075 * k, 10), C.verm, x, y, z + .03); }
function board(id: string, left: string, right: string): THREE.Group {
  const g = new THREE.Group(); for (const s of [-1, 1]) M(g, tube(.07, .09, 2.4, 8), C.dark, s * 1.3, 1.2, -.1); M(g, box(3.3, 1.5, .14), 0x24345c, 0, 2.05, -.04);
  for (const [s, t, col] of [[-1, left, '#ffcf54'], [1, right, '#ffffff']] as const) sheet(g, id + s, 1.5, 1.24, (c, w, h) => { c.fillStyle = NAVY; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffcf54'; c.lineWidth = 9; c.strokeRect(5, 5, w - 10, h - 10); text(c, t, w / 2, h / 2, 158, col); }, s * .79, 2.05, .04);
  M(g, box(.08, 1.3, .1), C.gold, 0, 2.05, .02); return g;
}

const MADE: Record<string, () => THREE.Group> = {
  scoreboard: () => board('none', '第一', '零人'), scorefull: () => board('full', '第一', '三人'),
  stool() { const g = new THREE.Group(); M(g, box(1.05, .1, .8), 0xb9793e, 0, .8, 0); for (const x of [-.4, .4]) for (const z of [-.28, .28]) M(g, box(.11, .78, .11), C.dark, x, .39, z); M(g, box(.8, .08, .08), C.dark, 0, .35, .28); return g; },
  wallmarks() {
    const g = new THREE.Group(); M(g, box(3.2, 2.7, .24), 0xf0dcb4, 0, 1.35, -.12); M(g, box(3.4, .14, .36), 0x8a5a3a, 0, 2.74, -.12);
    sheet(g, 'marks', 3, 2.5, (c, w, h) => {
      c.fillStyle = '#f6e6c2'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) stroke(c, [[14, h - 24 - i * 70], [i % 2 ? 42 : 64, h - 24 - i * 70]], 6, '#b98842');
      for (const [name, y] of [['小天', .2], ['小雨', .4], ['小明', .62], ['小雪', .84]] as const) { stroke(c, [[90, h * y], [w * .5, h * y]], 10, KIDS[name].coat); text(c, name[1], w * .72, h * y, 150, INK); }
    }, 0, 1.36, .01); return g;
  },
  whistle() { const g = new THREE.Group(); M(g, tube(.5, .58, .5, 20), C.wood, 0, .25, 0); M(g, tube(.34, .34, .3, 22), C.gold, -.1, .9, 0, Math.PI / 2); M(g, box(.62, .22, .28), C.gold, .3, 1.12, 0); M(g, tube(.1, .1, .32, 14), C.ink, -.1, .92, 0, Math.PI / 2); M(g, ring(.12, .03, 16), C.verm, -.5, 1.05, 0); return g; },
  ribbon() { const g = new THREE.Group(); for (const s of [-1, 1]) { M(g, tube(.07, .09, 2.3, 10), C.cream, s * 1.3, 1.15, 0); for (let i = 0; i < 4; i++) M(g, tube(.08, .1, .28, 10), RED, s * 1.3, .4 + i * .56, 0); M(g, ball(.13, 12), C.gold, s * 1.3, 2.36, 0); } M(g, box(2.6, .2, .04), C.gold, 0, 1.25, 0); bow(g, 0, 1.25, .06, 1.3); return g; },
  /** The window of the restaurant in the next street: a cook leans out and calls. */
  eatery() {
    const g = new THREE.Group(); M(g, box(3, 2.7, .7), 0xe8d3ae, 0, 1.35, -.4); M(g, box(3.3, .16, 1.1), RED, 0, 2.62, 0, .3); for (let i = 0; i < 5; i++) M(g, box(.3, .17, 1.12), C.cream, -1.3 + i * .65, 2.63, 0, .3); M(g, box(2, .12, .5), C.wood, 0, .92, .1);
    sheet(g, 'cook', 1.8, 1.24, (c, w, h) => {
      c.fillStyle = '#ffd98a'; c.fillRect(0, 0, w, h); const x = w * .5, y = h * .46; c.fillStyle = '#ffffff'; c.fillRect(x - 92, y + 62, 184, h); disc(c, x, y + 6, 66, 62, '#f3c89c'); c.fillStyle = '#fff'; c.fillRect(x - 58, y - 82, 116, 46); for (const d of [-38, 0, 38]) disc(c, x + d, y - 88, 36, 28, '#ffffff');
      for (const s of [-1, 1]) { disc(c, x + s * 23, y - 4, 7, 10, INK); stroke(c, [[x + s * 80, y + 84], [x + s * 118, y + 36], [x + s * 64, y + 32]], 28, '#ffffff'); disc(c, x + s * 60, y + 30, 16, 16, '#f3c89c'); } disc(c, x, y + 35, 19, 24, '#8f2a30'); c.strokeStyle = '#8a4a1c'; c.lineWidth = 18; c.strokeRect(0, 0, w, h);
    }, 0, 1.6, .0); sheet(g, 'eaterysign', 1.1, .42, (c, w, h) => { c.fillStyle = '#a82e24'; c.fillRect(0, 0, w, h); text(c, '饭店', w / 2, h / 2, 88, '#ffe7a8'); }, 0, 2.98, .1); return g;
  },
  basketball() { const g = new THREE.Group(); basket(g, .55); return g; }, football() { const g = new THREE.Group(); foot(g, .5); return g; },
  smallball() { const g = new THREE.Group(); M(g, ball(.3, 18), C.verm, 0, .3, 0); M(g, ring(.3, .03, 24), C.cream, 0, .3, 0, .5, .4); return g; },
  /** Pigsy's lunch, after the kick. */
  lunchball() { const g = new THREE.Group(); M(g, tube(.62, .62, .1, 22), C.wood, 0, .7, 0); M(g, tube(.1, .28, .7, 12), C.dark, 0, .35, 0); M(g, tube(.62, .4, .3, 22), 0xe8eef6, 0, .9, 0); basket(g, .4, 0, 1.24); for (let i = 0; i < 9; i++) { const a = i * .7; M(g, ball(.075, 8), 0xffffff, Math.sin(a) * (.62 + (i % 3) * .14), .82 + (i % 2) * .34, Math.cos(a) * (.6 + (i % 2) * .16)); } return g; },
  hoop() { const g = new THREE.Group(); M(g, tube(.08, .1, 3, 10), 0x5c5b6e, 0, 1.5, -.3); M(g, box(1.5, 1, .08), C.cream, 0, 2.9, -.2); M(g, box(.56, .42, .02), RED, 0, 2.78, -.15); M(g, box(.46, .34, .03), C.cream, 0, 2.78, -.145); M(g, ring(.32, .035, 22), ORANGE, 0, 2.52, .17, Math.PI / 2); for (let i = 0; i < 10; i++) { const a = i * .628; M(g, tube(.012, .012, .5, 5), 0xffffff, Math.sin(a) * .27, 2.27, .17 + Math.cos(a) * .27, 0, 0, Math.sin(a) * -.2); } return g; },
  goal() { const g = new THREE.Group(); for (const s of [-1, 1]) M(g, tube(.06, .06, 1.7, 10), 0xffffff, s * 1.05, .85, 0); M(g, tube(.06, .06, 2.2, 10), 0xffffff, 0, 1.7, 0, 0, 0, Math.PI / 2); for (let i = 0; i < 9; i++) M(g, tube(.012, .012, 1.8, 5), 0xe8eef6, -1 + i * .25, .8, -.3, .36); for (let i = 0; i < 6; i++) M(g, tube(.012, .012, 2.1, 5), 0xe8eef6, 0, .15 + i * .29, -.56 + i * .11, 0, 0, Math.PI / 2); return g; },
  busfast() { const g = bus(); for (const [y, x, l] of [[1.75, -2, .9], [1.35, -2.15, 1.2], [.95, -1.95, .8], [.55, -2.1, 1.1]]) M(g, box(l, .1, .1), 0xffffff, x, y, .2); for (const [x, y, r] of [[-1.6, .2, .22], [-1.95, .26, .16], [-2.25, .18, .12]]) M(g, ball(r, 10), 0xf4e4cf, x, y, .3); return g; },
  busslow() { const g = bus(), s = G(g, .85, .02, 1.25); shell(s, 1.35); return g; },
  busnone() { const g = bus(); seats(g, 0); return g; }, bustwo() { const g = bus(); seats(g, 2); return g; },
  ribbonbus() { const g = stopProp('busopen')!; for (const x of [.42, 1.46]) M(g, tube(.05, .05, 1.5, 8), C.cream, x, .75, .95); M(g, box(1.04, .16, .04), C.gold, .94, 1.1, .97); bow(g, .94, 1.1, 1.02, .9); return g; },
  mirrorbus() { const g = bus(); seats(g, 3); M(g, tube(.03, .03, .5, 8), C.ink, 1.52, 1.62, .62, 0, 0, -1.1); M(g, box(.12, .5, .36), C.ink, 1.78, 1.62, .66); M(g, box(.02, .42, .3), 0xcfeaf8, 1.85, 1.62, .66); bow(g, 1.76, 1.28, .88, 1.2); return g; },
  tortoise() { const g = new THREE.Group(); shell(g, 1.5); return g; },
  shotfast: () => shot('fast', { run: true, smile: false, marks: 'fast' }), shotslow: () => shot('slow', { run: false, smile: false, marks: 'slow' }), shotsmile: () => shot('smile', { run: true, smile: true, marks: '' }), shotstroll: () => shot('stroll', { run: false, smile: true, marks: '' }),
};
/** A tortoise: nobody is slower. */
function shell(g: THREE.Object3D, k: number): void {
  M(g, ball(.34 * k, 18), 0x4f8a4a, 0, .24 * k, 0, 0, 0, 0, [1.15, .75, 1]); M(g, tube(.4 * k, .42 * k, .07 * k, 20), 0xc9a868, 0, .17 * k, 0); for (const [x, z] of [[-.12, .2], [.12, .2], [0, .02], [-.2, 0], [.2, 0]]) M(g, ball(.08 * k, 8), 0x86c46a, x * k, (.45 - Math.hypot(x, z) * .4) * k, z * k, 0, 0, 0, [1.2, .4, 1.2]);
  M(g, ball(.13 * k, 14), 0xa8c46a, .48 * k, .3 * k, .06 * k); for (const s of [-1, 1]) { M(g, ball(.024 * k, 8), C.ink, .55 * k, .34 * k, (.06 + s * .07) * k); for (const x of [-.24, .24]) M(g, ball(.1 * k, 10), 0xa8c46a, x * k, .08 * k, s * .28 * k); }
}
/** The model of one of these things, or null when it is none. */
export function raceProp(what: string): THREE.Group | null { return what.startsWith('tall') ? chart(what.slice(4), false) : what.startsWith('drawn') ? chart(what.slice(5), true) : MADE[what]?.() ?? null; }

/** The sports field behind the school: a red track with white lanes, grass, the school and a row of flags. */
export function sportsField(): THREE.Group {
  const root = new THREE.Group(), map = canvasTex(1024, 1024, c => {
    c.fillStyle = '#93c266'; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 16; i += 2) { c.fillStyle = 'rgba(255,255,255,.09)'; c.fillRect(i * 64, 0, 64, 1024); }
    c.fillStyle = '#cf6a4c'; c.fillRect(0, 262, 1024, 210); c.fillStyle = '#fff4e0'; for (let i = 0; i < 6; i++) c.fillRect(0, 262 + i * 41, 1024, 5);
  });
  M(root, geo('raceground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: 'raceground', map }), 0, 0, 0, -Math.PI / 2).castShadow = false;
  M(root, geo('mplain', () => new THREE.CircleGeometry(95, 40)), GRASS, 0, -.05, 0, -Math.PI / 2).castShadow = false;
  // The school at the back, low, so that nothing in front of it is lost against its windows.
  M(root, box(15, 4, 1.4), 0xf0dcb4, 0, 2, -15); M(root, box(15.6, .5, 2), 0x2f6f78, 0, 4.2, -15); for (let i = 0; i < 7; i++) if (i !== 3) { M(root, box(1.1, 1.3, .1), C.wood, -6 + i * 2, 2.3, -14.28); M(root, box(.9, 1.1, .12), 0xbfe4f7, -6 + i * 2, 2.3, -14.26); } M(root, box(1.5, 2.4, .12), C.verm, 0, 1.2, -14.26);
  for (const s of [-1, 1]) { M(root, tube(.24, .36, 2.8, 8), C.wood, s * 10.5, 1.4, -11); M(root, ball(1.9, 12), 0x5fa85a, s * 10.5, 3.8, -11); M(root, ball(1.3, 12), 0x86c46a, s * 11.6, 3.2, -10.4); }
  for (let i = 0; i < 13; i++) M(root, cone(.2, .5, 3), [C.verm, C.gold, 0x2f8f9a, 0xffffff][i % 4], -7.2 + i * 1.2, 5 - Math.sin((i + .5) / 13 * Math.PI) * .7, -9.6, Math.PI); for (const s of [-1, 1]) M(root, tube(.07, .09, 5.4, 8), C.wood, s * 7.9, 2.7, -9.6);
  return bake(root);
}
