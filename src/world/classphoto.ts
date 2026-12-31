// An's school of Stage 22 (design/stage-22-plan.md): the classroom by day with a pupil outside its window who is far too big for the door,
// what lies about on the desks, the test, the register and the class photograph. The meadow's own code (src/world/picnic.ts) puts all of it out.
import { FONT } from '../fonts';
import * as THREE from 'three';
import { C, G, M, bake, ball, box, canvasTex, cone, geo, mat, paintHanzi, ring, roofGeo, tube } from './models';

/** gate: the high school. room: a classroom seen from above. group: ten pupils, one class. day: the first day of school. note, pen, bag: what a pupil needs; bagon, bagoff: the bag on the table, or under it.
 *  word: a word that nobody reads yet. mean: a word and what it means. got: a pupil with a light bulb over the head, who has understood. quiz: the first question of a page. sheet: a test that is handed out. eve: a day before the exam. wrong: a page with a cross.
 *  cat, dog: a drawing. name: a card of the register, whole, or with _ for what is still empty. before, after: the class photograph, without and with its biggest pupil. */
export type Classy = `cls${'gate' | 'room' | 'group' | 'day' | 'note' | 'pen' | 'bag' | 'bagon' | 'bagoff' | 'word' | 'mean' | 'got' | 'quiz' | 'sheet' | 'eve' | 'wrong' | 'cat' | 'dog' | 'before' | 'after'}` | `clsname${string}`;
/** How the pupil outside is seen. 0: only a shadow. 1: the shadow has put its wiper up. 2: the bus itself looks in. 3: the wall is folded away, and there is room for everybody. 4: nobody is outside (Stage 50). */
export type Pupil = 0 | 1 | 2 | 3 | 4;

const RED = 0xd64036, CREAM = 0xfff3d8, PAPER = 0xfffaf0, BLUE = 0x2f78b8, GREEN = 0x3f9a62, INK = '#3a2030', CROSS = '#d8342b';
const COATS = [0x2f78b8, 0xe07a2a, 0x3f9a62, 0xc8405a, 0x7a5aa8, 0xf2b32c, 0x2f8f9a, 0xd8342b, 0x5f7f4a, 0xb4476b], HAIR = [0x2a1a24, 0x4a2412, 0x3a2030];
const css = (c: number): string => '#' + c.toString(16).padStart(6, '0');
const live = <T extends THREE.Object3D>(o: T): T => { o.userData.live = true; return o; };
type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;
const sheet = (g: THREE.Object3D, id: string, w: number, h: number, draw: Draw, x: number, y: number, z: number, rx = 0, ry = 0): THREE.Mesh => {
  const m = M(g, geo(`clsleaf${w}/${h}`, () => new THREE.PlaneGeometry(w, h)), mat(0xffffff, { k: 'cls' + id, map: canvasTex(Math.round(w * 256), Math.round(h * 256), draw) }), x, y, z, rx, ry);
  m.castShadow = false; return m;
};
const write = (c: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color = INK): void => [...text].forEach((ch, i, l) => paintHanzi(c, ch, x + (i - (l.length - 1) / 2) * size * 1.06, y, size, color));
const letters = (c: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color = INK): void => { c.fillStyle = color; c.font = `800 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y); };

/** A picture on an easel. */
function easel(id: string, draw: Draw, w = 1.9, h = 1.5): THREE.Group {
  const g = new THREE.Group(), y = .62 + h / 2;
  for (const s of [-1, 1]) M(g, tube(.045, .055, y + h / 2 + .1, 8), C.wood, s * w * .34, (y + h / 2) / 2, -.1, .06); M(g, box(w + .14, h + .14, .08), C.wood, 0, y, 0); M(g, box(w * .8, .07, .2), C.wood, 0, .56, .06);
  sheet(g, id, w, h, (c, a, b) => { c.fillStyle = css(PAPER); c.fillRect(0, 0, a, b); draw(c, a, b); }, 0, y, .05); return g;
}
function pet(c: CanvasRenderingContext2D, w: number, h: number, cat: boolean): void {
  const x = w / 2, y = h * .56, r = h * .27, fur = cat ? '#f08a2a' : '#a8703c'; c.lineWidth = 9; c.lineJoin = 'round'; c.strokeStyle = INK; c.fillStyle = fur;
  if (cat) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * r * .95, y - r * .3); c.lineTo(x + s * r * .85, y - r * 1.55); c.lineTo(x + s * r * .15, y - r * .9); c.closePath(); c.fill(); c.stroke(); }
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke();
  if (!cat) { for (const s of [-1, 1]) { c.fillStyle = '#6a4020'; c.beginPath(); c.ellipse(x + s * r * 1.05, y + r * .05, r * .3, r * .75, s * -.25, 0, 7); c.fill(); c.stroke(); } c.fillStyle = '#f6dfc0'; c.beginPath(); c.ellipse(x, y + r * .42, r * .5, r * .38, 0, 0, 7); c.fill(); c.fillStyle = '#e8324a'; c.beginPath(); c.ellipse(x, y + r * .92, r * .16, r * .28, 0, 0, 7); c.fill(); }
  c.fillStyle = INK; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r * .4, y - r * .15, r * .12, 0, 7); c.fill(); } c.beginPath(); c.ellipse(x, y + r * .2, r * (cat ? .1 : .2), r * (cat ? .08 : .14), 0, 0, 7); c.fill();
  if (cat) { c.lineWidth = 5; for (const s of [-1, 1]) for (const k of [-.12, .06, .24]) { c.beginPath(); c.moveTo(x + s * r * .45, y + r * .3 + k * r * .4); c.lineTo(x + s * r * 1.5, y + r * .25 + k * r * 1.6); c.stroke(); } }
}
/** A little stop sign, as a picture on a card. */
function stopSign(c: CanvasRenderingContext2D, x: number, y: number, s: number): void { c.fillStyle = '#6a5a50'; c.fillRect(x - s * .06, y - s * .2, s * .12, s * .9); c.fillStyle = '#2f6fa4'; c.beginPath(); c.roundRect(x - s * .5, y - s * .75, s, s * .72, s * .12); c.fill(); c.fillStyle = css(RED); c.fillRect(x - s * .3, y - s * .56, s * .6, s * .3); c.fillStyle = '#fff'; for (const k of [-.2, 0, .2]) c.fillRect(x + s * (k - .07), y - s * .51, s * .14, s * .12); c.fillStyle = INK; for (const k of [-.17, .17]) { c.beginPath(); c.arc(x + s * k, y - s * .24, s * .07, 0, 7); c.fill(); } }
const cross = (c: CanvasRenderingContext2D, x: number, y: number, s: number): void => { c.strokeStyle = CROSS; c.lineWidth = s * .3; c.lineCap = 'round'; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x - s, y - s * k); c.lineTo(x + s, y + s * k); c.stroke(); } c.lineCap = 'butt'; };
/** A leaf of the calendar: today on the left, tomorrow on the right. */
function leaf(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, on: boolean): void { c.fillStyle = on ? '#fff' : '#e4ddd0'; c.strokeStyle = on ? CROSS : '#a39a8c'; c.lineWidth = on ? 12 : 7; c.beginPath(); c.roundRect(x, y, w, h, 16); c.fill(); c.stroke(); c.fillStyle = on ? CROSS : '#a39a8c'; c.fillRect(x, y, w, h * .2); }

/** Somebody small. */
function pupil(g: THREE.Object3D, i: number, x: number, y: number, z: number, k = 1): void {
  const long = i % 2 === 1, hair = HAIR[i % 3]; M(g, long ? cone(.17 * k, .46 * k, 12) : tube(.11 * k, .15 * k, .42 * k, 12), COATS[i % 10], x, y + .25 * k, z); M(g, ball(.13 * k, 14), 0xf8cfa6, x, y + .56 * k, z); M(g, ball(.137 * k, 14), hair, x, y + .59 * k, z - .025 * k);
  if (long) for (const s of [-1, 1]) M(g, ball(.055 * k, 8), hair, x + s * .14 * k, y + .55 * k, z);
}
const table = (g: THREE.Group): void => { M(g, box(1.7, .1, .9), 0xb9793e, 0, .84, 0); for (const x of [-.74, .74]) for (const z of [-.34, .34]) M(g, box(.09, .84, .09), C.dark, x, .42, z); };
function bag(g: THREE.Object3D, y: number, k = 1, z = 0): void { const b = G(g, 0, y, z); b.scale.setScalar(k); M(b, box(.9, .82, .42), RED, 0, .45, 0); M(b, box(.94, .4, .46), 0xb52a32, 0, .7, .02); M(b, box(.62, .34, .12), 0xe8685a, 0, .24, .24); M(b, box(.16, .14, .06), C.gold, 0, .52, .28); M(b, ring(.15, .035, 16), C.dark, 0, .96, 0); for (const s of [-1, 1]) M(b, box(.1, .7, .08), C.gold, s * .3, .5, -.23); }
function book(g: THREE.Object3D, x: number, y: number, z: number, k = 1): void { const b = G(g, x, y, z); b.scale.setScalar(k); b.rotation.x = -.16; M(b, box(1.16, 1.5, .14), GREEN, 0, .75, 0); M(b, box(1.08, 1.42, .16), PAPER, .06, .75, 0); M(b, box(1.16, 1.5, .03), GREEN, 0, .75, .09); M(b, box(.16, 1.5, .18), C.dark, -.54, .75, .01); M(b, box(.72, .4, .02), PAPER, .06, .98, .115); for (const d of [.07, -.05]) M(b, box(.52, .025, .02), 0x8a8294, .06, .98 + d, .13); }

const FACES = (c: CanvasRenderingContext2D, x: number, y: number, k: number, i: number): void => { c.fillStyle = css(COATS[i % 10]); c.beginPath(); c.roundRect(x - k * .55, y + k * .55, k * 1.1, k * 1.3, k * .3); c.fill(); c.fillStyle = css(HAIR[i % 3]); c.beginPath(); c.arc(x, y - k * .08, k * .68, 0, 7); c.fill(); c.fillStyle = '#f8cfa6'; c.beginPath(); c.arc(x, y + k * .1, k * .55, 0, 7); c.fill(); c.fillStyle = INK; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * k * .2, y + k * .05, k * .07, 0, 7); c.fill(); } c.strokeStyle = '#a93a34'; c.lineWidth = Math.max(3, k * .08); c.beginPath(); c.arc(x, y + k * .18, k * .2, .3, 2.84); c.stroke(); };
/** The class photograph. Ten pupils stand to the left; the right half is empty, or full of a bus. The line for the caption stays blank: another stage may write on it. */
const photograph = (whole: boolean) => (): THREE.Group => {
  const g = new THREE.Group(), w = 3.3, h = 2.1, y = 1.72; for (const s of [-1, 1]) M(g, tube(.06, .07, 1.5, 8), C.wood, s * 1.2, .7, -.12); M(g, box(w + .22, h + .22, .1), C.gold, 0, y, -.02);
  sheet(g, 'photo' + whole, w, h, (c, a, b) => {
    c.fillStyle = '#fffaf0'; c.fillRect(0, 0, a, b); const fw = a - 48, fh = b * .74; c.save(); c.beginPath(); c.rect(24, 24, fw, fh); c.clip(); c.fillStyle = '#cdeaf6'; c.fillRect(0, 0, a, b); c.fillStyle = '#e8d6b0'; c.fillRect(0, 24 + fh * .74, a, b);
    if (whole) { const x = a * .47, W = a * .47, H = fh * .74, t = 24 + fh * .12; c.fillStyle = css(RED); c.beginPath(); c.roundRect(x, t, W, H, 36); c.fill(); c.fillStyle = css(CREAM); c.fillRect(x, t + H * .6, W, H * .1); c.fillStyle = '#bfe3f5'; c.beginPath(); c.roundRect(x + 26, t + 34, W - 52, H * .42, 20); c.fill(); c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(x + W * .36, t + H * .5); c.lineTo(x + W * .2, t + 6); c.moveTo(x + W * .64, t + H * .5); c.lineTo(x + W * .8, t + 6); c.stroke(); for (const k of [.2, .8]) { c.fillStyle = '#fff1a0'; c.beginPath(); c.arc(x + W * k, t + H * .8, 24, 0, 7); c.fill(); c.fillStyle = INK; c.fillRect(x + W * k - 26, t + H * .96, 52, 40); } c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.arc(x + W / 2, t + H * .74, 42, .35, 2.79); c.stroke(); }
    else { c.strokeStyle = 'rgba(58,32,48,.45)'; c.lineWidth = 7; c.setLineDash([24, 18]); c.strokeRect(a * .49, 24 + fh * .12, a * .43, fh * .74); c.setLineDash([]); }
    for (let i = 0; i < 10; i++) FACES(c, 82 + (i % 5) * 66 + (i > 4 ? 8 : 0), 24 + fh * (i > 4 ? .56 : .34), 27, i); c.restore();
    c.strokeStyle = '#b9ad98'; c.lineWidth = 6; c.beginPath(); c.moveTo(a * .2, b - 34); c.lineTo(a * .8, b - 34); c.stroke();
  }, 0, y, .04); return g;
};
/** A card of the register: one box for each character, _ for an empty one. */
function nameCard(text: string): THREE.Group {
  const g = new THREE.Group(); for (const s of [-1, 1]) M(g, tube(.05, .06, 1.1, 8), C.wood, s * .6, .5, -.08); M(g, box(2.02, 1.26, .1), BLUE, 0, 1.4, 0);
  sheet(g, 'name' + text, 1.86, 1.1, (c, w, h) => { c.fillStyle = css(PAPER); c.fillRect(0, 0, w, h); [...text].forEach((ch, i, l) => { const s = 196, x = w / 2 + (i - (l.length - 1) / 2) * (s + 18), empty = ch === '_'; c.strokeStyle = empty ? '#b9ad98' : CROSS; c.lineWidth = 8; if (empty) c.setLineDash([20, 14]); c.strokeRect(x - s / 2, h / 2 - s / 2, s, s); c.setLineDash([]); if (!empty) paintHanzi(c, ch, x, h / 2, 170, INK); }); }, 0, 1.4, .06); return g;
}

const MADE: Record<string, () => THREE.Group> = {
  gate() {
    const g = new THREE.Group(); for (let f = 0; f < 3; f++) { M(g, box(2.3, .72, .9), f % 2 ? 0xf0dcb4 : 0xe9cf9e, 0, .4 + f * .74, -.3); M(g, box(2.4, .07, 1), C.wood, 0, .78 + f * .74, -.3); for (const x of [-.8, -.27, .27, .8]) if (f || Math.abs(x) > .5) M(g, box(.34, .4, .05), 0x9fd2ea, x, .42 + f * .74, .17); }
    M(g, box(.66, .64, .06), RED, 0, .33, .18); M(g, roofGeo(2.7, .6, 1.3), 0x8a4236, 0, 2.27, -.3); M(g, tube(.025, .025, .8, 6), C.dark, .9, 2.9, -.3); M(g, box(.42, .26, .02), RED, 1.12, 3.14, -.3);
    for (const s of [-1, 1]) { M(g, box(.2, .9, .2), C.stone, s * 1.02, .45, .62); M(g, ball(.14, 12), C.gold, s * 1.02, .98, .62); } pupil(g, 0, -.36, 0, .75, 1.35); pupil(g, 3, .36, 0, .75, 1.35); return g;
  },
  room() {
    const g = new THREE.Group(); M(g, box(2.5, .1, 1.9), 0xd0a874, 0, .05, 0); M(g, box(2.5, 1.7, .1), 0xf0dcb4, 0, .9, -.92); M(g, box(.1, 1.7, 1.9), 0xe4cda2, -1.22, .9, 0); M(g, box(1.6, .78, .06), C.wood, 0, 1.12, -.86); M(g, box(1.48, .66, .06), 0x2c6a54, 0, 1.12, -.84);
    for (const [x, z] of [[-.6, -.1], [.2, -.1], [1, -.1], [-.6, .58], [.2, .58], [1, .58]]) { M(g, box(.5, .06, .3), 0xb9793e, x, .42, z); for (const s of [-1, 1]) M(g, box(.05, .34, .24), C.dark, x + s * .2, .24, z); M(g, box(.24, .2, .2), BLUE, x, .2, z + .28); } return g;
  },
  got() {
    const g = new THREE.Group(); M(g, tube(.7, .76, .3, 22), C.wood, 0, .15, 0); pupil(g, 5, 0, .3, 0, 1.9); M(g, ball(.27, 18), 0xffd84a, 0, 2.28, 0); M(g, tube(.13, .11, .2, 14), 0x8d97a8, 0, 1.98, 0);
    for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 3.6; M(g, box(.05, .22, .05), C.gold, Math.sin(a) * .48, 2.3 + Math.cos(a) * .48, 0, 0, 0, -a); } return g;
  },
  group() { const g = new THREE.Group(); for (let i = 0; i < 10; i++) pupil(g, i, (i % 5 - 2) * .46, i > 4 ? 0 : .42, i > 4 ? .3 : -.3, 1.18); M(g, box(2.4, .42, .5), 0xb9793e, 0, .21, -.3); return g; },
  day() {
    const g = easel('day', (c, w, h) => { c.fillStyle = CROSS; c.fillRect(0, 0, w, h * .22); letters(c, '9', w / 2, h * .12, 66, '#fff'); for (let i = 0; i < 12; i++) letters(c, String(i + 1), w * (.14 + (i % 4) * .24), h * (.37 + Math.floor(i / 4) * .22), 54, i ? '#a39a8c' : CROSS); c.strokeStyle = CROSS; c.lineWidth = 10; c.beginPath(); c.arc(w * .14, h * .365, 42, 0, 7); c.stroke(); });
    for (const [x, y, k] of [[-1.06, 2.5, 0], [-.72, 2.84, 1], [1.06, 2.55, 2], [.74, 2.86, 3]]) { M(g, ball(.23, 14), [C.gold, RED, BLUE, GREEN][k], x, y, .05, 0, 0, 0, [1, 1.15, 1]); M(g, tube(.01, .01, 1, 4), C.dark, x * .96, y - .7, .05); } return g;
  },
  note() { const g = new THREE.Group(); M(g, tube(.7, .76, .3, 22), C.wood, 0, .15, 0); book(g, 0, .32, 0, 1.05); return g; },
  pen() { const g = new THREE.Group(); M(g, tube(.5, .56, .3, 20), C.wood, 0, .15, 0); const p = G(g, 0, .3, 0); p.rotation.z = -.2; M(p, cone(.17, .4, 16), C.gold, 0, .2, 0, Math.PI); M(p, ball(.05, 8), C.ink, 0, .02, 0); M(p, tube(.19, .17, 1.15, 16), BLUE, 0, .97, 0); M(p, tube(.2, .2, .12, 16), C.gold, 0, 1.55, 0); M(p, tube(.17, .2, .5, 16), 0x1f4f86, 0, 1.85, 0); M(p, box(.06, .52, .05), C.gold, 0, 1.78, .21); return g; },
  bag() { const g = new THREE.Group(); M(g, tube(.7, .76, .3, 22), C.wood, 0, .15, 0); bag(g, .3, 1.4); return g; },
  bagon() { const g = new THREE.Group(); table(g); bag(g, .89, 1); return g; },
  bagoff() { const g = new THREE.Group(); table(g); bag(g, 0, .74, .1); return g; },
  word: () => easel('word', (c, w, h) => { write(c, '车站', w / 2, h * .4, 170); c.fillStyle = '#e8edf6'; c.beginPath(); c.roundRect(w * .1, h * .7, w * .8, h * .2, 18); c.fill(); c.fillStyle = '#2f78b8'; const x = w * .2, y = h * .8; c.fillRect(x - 24, y - 12, 18, 24); c.beginPath(); c.moveTo(x - 8, y - 12); c.lineTo(x + 14, y - 28); c.lineTo(x + 14, y + 28); c.lineTo(x - 8, y + 12); c.fill(); letters(c, '? ? ?', w * .6, y + 2, 56, '#2f78b8'); }),
  mean: () => easel('mean', (c, w, h) => { write(c, '车站', w * .27, h * .5, 100); c.fillStyle = '#c9a34e'; c.beginPath(); c.moveTo(w * .53, h * .42); c.lineTo(w * .62, h * .5); c.lineTo(w * .53, h * .58); c.fill(); c.fillStyle = '#e4f2fa'; c.strokeStyle = '#2f78b8'; c.lineWidth = 8; c.beginPath(); c.ellipse(w * .8, h * .48, w * .165, h * .38, 0, 0, 7); c.fill(); c.stroke(); stopSign(c, w * .8, h * .54, 104); }),
  quiz: () => easel('quiz', (c, w, h) => { letters(c, '1', w * .14, h * .27, 118, CROSS); letters(c, '3 + 4 = ?', w * .6, h * .28, 80); c.globalAlpha = .4; letters(c, '2', w * .14, h * .63, 70); letters(c, '3', w * .14, h * .86, 70); c.fillStyle = INK; for (const y of [.63, .86]) c.fillRect(w * .27, h * y - 5, w * .6, 10); c.globalAlpha = 1; }),
  sheet: () => easel('sheet', (c, w, h) => { letters(c, '?', w * .32, h * .52, 250, '#2f78b8'); c.strokeStyle = INK; c.lineWidth = 13; c.fillStyle = '#fff'; c.beginPath(); c.arc(w * .74, h * .5, 88, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(w * .74, h * .5 - 56); c.lineTo(w * .74, h * .5); c.lineTo(w * .74 + 42, h * .5 + 22); c.stroke(); }),
  eve: () => easel('eve', (c, w, h) => { leaf(c, w * .05, h * .16, w * .3, h * .66, false); c.fillStyle = '#c9a34e'; c.beginPath(); c.moveTo(w * .39, h * .4); c.lineTo(w * .48, h * .5); c.lineTo(w * .39, h * .6); c.fill(); leaf(c, w * .53, h * .08, w * .41, h * .82, true); c.fillStyle = '#e8edf6'; c.fillRect(w * .61, h * .33, w * .25, h * .47); letters(c, '100', w * .735, h * .45, 52, CROSS); c.fillStyle = INK; for (const y of [.58, .66, .74]) c.fillRect(w * .645, h * y, w * .18, 7); }),
  wrong: () => easel('wrong', (c, w, h) => { letters(c, '2 + 2 = 5', w / 2, h * .5, 92); cross(c, w * .5, h * .5, 112); }),
  cat: () => easel('cat', (c, w, h) => pet(c, w, h, true)), dog: () => easel('dog', (c, w, h) => pet(c, w, h, false)),
  before: photograph(false), after: photograph(true),
};
/** The model of one of these things, or null when it is none. */
export const classy = (what: string): THREE.Group | null => !what.startsWith('cls') ? null : what.startsWith('clsname') ? nameCard(what.slice(7)) : MADE[what.slice(3)]?.() ?? null;

/** The front of the bus as it stands before the window. dark: only its shadow. Its wipers are parts of their own, to be moved. */
function face(dark: boolean): { g: THREE.Group; wipers: THREE.Object3D[] } {
  const g = live(new THREE.Group()), body = dark ? 0x4a5570 : RED, glass = dark ? 0x6a7898 : 0xc8e4f5, trim = dark ? 0x55617e : CREAM; const still = new THREE.Group();
  M(still, box(6.2, 5.6, 1.4), body, 0, 2.8, 0); M(still, box(6.3, .5, 1.44), trim, 0, 2.35, 0); M(still, box(5.3, 2.1, .1), glass, 0, 3.95, .72); M(still, box(2.6, .5, .2), dark ? 0x3d4762 : C.ink, 0, 5.36, .7);
  for (const s of [-1, 1]) { M(still, ball(.36, 16), mat(0xfff1a0, { glow: .85 }), s * 2.2, 1.45, .74, 0, 0, 0, [1, 1, .4]); M(still, tube(.6, .6, .5, 18), dark ? 0x3d4762 : C.ink, s * 2.2, .5, .3, Math.PI / 2); M(still, box(.3, .8, .2), dark ? 0x3d4762 : C.ink, s * 3.35, 4, .5); }
  bake(still); g.add(still); const wipers = [-1, 1].map(s => { const w = live(G(g, s * .55, 2.95, .84)); M(w, box(.13, 1.75, .06), C.ink, 0, .87, 0); M(w, box(.2, .9, .05), C.dark, 0, 1.45, 0); return w; }); return { g, wipers };
}
/** The classroom by day. userData.pupil(t, how) shows who is outside, and folds the wall away for the photograph. */
export function dayroom(): THREE.Group {
  const root = new THREE.Group(), map = canvasTex(1024, 1024, c => { for (let i = 0; i < 26; i++) { c.fillStyle = ['#e0bd88', '#e6c694', '#d9b47e', '#ebcd9d'][i * 7 % 4]; c.fillRect(i * 40, 0, 40, 1024); c.fillStyle = 'rgba(120,75,35,.3)'; c.fillRect(i * 40, 0, 3, 1024); for (let k = 0; k < 4; k++) c.fillRect(i * 40, (i * 173 + k * 290) % 1024, 40, 3); } });
  const still = new THREE.Group(), wall = 0xfaeccb, low = 0x7fb0a4;
  M(still, geo('clsfloor', () => new THREE.PlaneGeometry(24, 18)), mat(0xffffff, { k: 'clsfloor', map }), 0, .01, -.8, -Math.PI / 2).castShadow = false; M(still, geo('mplain', () => new THREE.CircleGeometry(95, 40)), 0xdcc9a0, 0, -.05, 0, -Math.PI / 2).castShadow = false;
  for (const s of [-1, 1]) for (const z of [-5.6, -2.6, .4]) { const d = G(still, s * 9.6, 0, z); d.rotation.y = -s * Math.PI / 2; M(d, box(1.7, .1, .8), 0xb9793e, 0, .8, 0); for (const x of [-.72, .72]) M(d, box(.1, .8, .66), C.dark, x, .4, 0); M(d, tube(.26, .3, .48, 14), low, 0, .24, -.8); M(d, box(.4, .1, .5), [RED, BLUE, GREEN][Math.abs(z | 0) % 3], -.4, .9, 0, 0, .2); }
  M(still, tube(.42, .34, .6, 16), 0xc8693a, 5.9, .3, -7.4); for (const [x, y, r] of [[0, 1.2, .5], [-.36, .95, .34], [.36, 1, .36], [.06, 1.62, .34]]) M(still, ball(r, 12), 0x5fa85a, 5.9 + x, y, -7.4); // a plant, where the tree of the meadow stands
  bake(still); root.add(still);
  // The wall with its window: a slab on each side of the opening, one above and one below.
  const front = live(new THREE.Group()); for (const s of [-1, 1]) M(front, box(7.4, 8.4, .3), wall, s * 7.6, 4.2, -8.6); M(front, box(7.8, 1.5, .3), wall, 0, .75, -8.6); M(front, box(7.8, 1.6, .3), wall, 0, 7.6, -8.6); M(front, box(22.6, 1.1, .1), low, 0, .55, -8.4); for (const y of [1.5, 6.8]) M(front, box(8, .2, .5), C.wood, 0, y, -8.5); for (const x of [-3.9, 3.9]) M(front, box(.2, 5.5, .5), C.wood, x, 4.15, -8.5); M(front, box(.12, 5.3, .16), C.wood, 0, 4.15, -8.5);
  M(front, box(3.6, 2.4, .12), C.wood, -7, 3.6, -8.4); sheet(front, 'board', 3.3, 2.1, (c, w, h) => { c.fillStyle = '#2c6a54'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 6; i++) c.fillRect(0, i * 92 + 20, w, 30); write(c, '你好', w / 2, h / 2, 250, '#eef6ea'); }, -7, 3.6, -8.32);
  M(front, box(2, 4, .1), RED, 7, 2, -8.42); M(front, box(1.7, 3.7, .12), 0xb52a32, 7, 1.95, -8.38); M(front, ball(.09, 10), C.gold, 6.4, 1.9, -8.28); bake(front); root.add(front);
  // The yard outside: sky, hills, a low wall, and the pupil itself.
  const yard = new THREE.Group(); M(yard, box(60, 24, .2), mat(0xcdeaf6, { glow: .4 }), 0, 11, -22).castShadow = false; for (const [x, r] of [[-16, 6], [-7, 4.5], [9, 5], [18, 7]]) M(yard, ball(r, 14), 0x8fc47a, x, -.6, -19.5); M(yard, box(40, 1.2, .3), 0xe4cda2, 0, .6, -16); for (const x of [-9.5, 9.5]) { M(yard, tube(.24, .36, 2.8, 8), C.wood, x, 1.4, -13.5); M(yard, ball(1.9, 12), 0x5fa85a, x, 3.8, -13.5); } bake(yard); root.add(yard);
  const shade = face(true), bus = face(false); for (const f of [shade, bus]) { f.g.position.set(0, 0, -11); root.add(f.g); }
  root.userData.pupil = (t: number, how: Pupil): void => {
    front.visible = how !== 3; shade.g.visible = how < 2; bus.g.visible = how === 2 || how === 3; const now = how < 2 ? shade : bus, up = how > 0;
    now.g.position.y = Math.sin(t * 2.2) * .05; now.wipers.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.z = up ? s * -.12 + Math.sin(t * 5 + i) * .16 : s * -1.45; });
  };
  return root;
}
