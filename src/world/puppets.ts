// The puppet workshop of Stage 37 (design/stage-37-plan.md): a lit paper screen, a rack of puppets, clothes on their stands, paper figures to
// measure, and two cloth cats. The meadow's own code (src/world/picnic.ts) puts all of it out. It borrows its small makers from Stage 27.
import * as THREE from 'three';
import { doll, foot, live, pack, sheet, text } from './journey';
import { C, G, M, bake, ball, box, canvasTex, cone, geo, mat, pill, ring, tube, wire } from './models';

/** How long a coat of the fitting is, from too short to too long, and its cloth. */
export type Cut = 's' | 'm' | 'l' | 'x';
export type Cloth = 'y' | 'b' | 'g';
/** shirt, coat, top, shorts, skirt, mini: clothes on a stand. shoe: one shoe alone. pairone, pairtwo, pairthree: a shelf with so many pairs. barefoot: somebody who looks for their shoes. hop: the pair, together again.
 *  pattern: the paper with a person cut out of it. try: somebody at the mirror with a coat. fit: a coat that fits. short, long: trousers. height, heighttall: a paper figure at the measure. low, high: a table beside a chair.
 *  yellow, blue: a coat of that colour. hang..: a coat of the fitting on its peg. sil..: the paper silhouette a (small) or b (tall), with a coat or n, nothing.
 *  hair, hairshort: a puppet's hair. face: a face that is being washed. like, unlike: a cat before a picture of a cat, or of a dog. ugly: the crooked picture.
 *  fat, thin: the two cloth cats. fatcoat, thincoat: the same in the coat. face..: the painted puppet, hair s or l, face o (long) or r (round). cut: the outline it has to fit. comb, brush, frame: what the puppet is changed and compared with. paw: the coat inside out. */
export type PuppetProp = `tl${'shirt' | 'coat' | 'top' | 'shorts' | 'skirt' | 'mini' | 'shoe' | 'pairone' | 'pairtwo' | 'pairthree' | 'barefoot' | 'hop' | 'pattern' | 'try' | 'fit' | 'short' | 'long' | 'height' | 'heighttall' | 'low' | 'high' | 'yellow' | 'blue' | 'hair' | 'hairshort' | 'face' | 'like' | 'unlike' | 'ugly' | 'fat' | 'thin' | 'fatcoat' | 'thincoat' | 'cut' | 'comb' | 'brush' | 'frame' | 'paw' | `hang${Cut}${Cloth}` | `sil${'a' | 'b'}${'n' | `${Cut}${Cloth}`}` | `face${'s' | 'l'}${'o' | 'r'}`}`;

const RED = 0xc8324a, BLUE = 0x2f78d0, YELLOW = 0xf6c52e, GREEN = 0x3f9a62, WHITE = 0xfaf6ec, PAPER = 0xf3e3c0, STEEL = 0x8a94a8, SHOE = 0xb23a2a, CAMEL = 0xb07a4a;
const CLOTH: Record<Cloth, number> = { y: YELLOW, b: BLUE, g: GREEN };
type Ctx = CanvasRenderingContext2D;

/** A hanger on a stand; the clothes hang from height y. */
const hanger = (g: THREE.Object3D, y = 2.2): void => { foot(g, .55); M(g, tube(.04, .05, y, 8), C.wood, 0, y / 2, -.12); M(g, pill(.05, .85), C.wood, 0, y, -.04, 0, 0, Math.PI / 2); M(g, wire('tlhook', [[0, 2.2, -.04], [.02, 2.34, -.04], [.12, 2.4, -.04], [.16, 2.3, -.04]], .02), STEEL, 0, y - 2.2, 0); };
/** Something with sleeves, its shoulders at y, so long, so wide at the foot. */
function coat(g: THREE.Object3D, y: number, long: number, col: number, trim: number, o: { wide?: number; sleeve?: number; buttons?: number } = {}): void {
  const wide = o.wide ?? .5, sl = o.sleeve ?? .75; M(g, tube(.32, wide, long, 22), col, 0, y - long / 2, 0, 0, 0, 0, [1, 1, .5]); M(g, ball(.32, 18), col, 0, y, 0, 0, 0, 0, [1, .42, .5]); M(g, tube(wide + .01, wide + .02, .08, 22), trim, 0, y - long + .04, 0, 0, 0, 0, [1, 1, .52]);
  for (const s of [-1, 1]) { M(g, tube(.12, .16, sl, 12), col, s * (.33 + sl * .24), y - sl * .42, 0, 0, 0, s * .52); M(g, tube(.165, .17, .08, 12), trim, s * (.33 + sl * .49), y - sl * .85, 0, 0, 0, s * .52); M(g, box(.07, .3, .04), trim, s * .08, y - .03, .17, -.15, 0, s * .42); }
  for (let i = 0; i < (o.buttons ?? 3); i++) M(g, ball(.045, 8), trim, .03, y - .32 - i * .24, .19 + i * .035);
}
/** Two trouser legs from the waist at y. */
const legs = (g: THREE.Object3D, y: number, long: number, col: number, trim: number): void => { M(g, tube(.38, .42, .3, 20), col, 0, y - .12, 0, 0, 0, 0, [1, 1, .55]); M(g, tube(.39, .39, .09, 20), trim, 0, y, 0, 0, 0, 0, [1, 1, .56]); for (const s of [-1, 1]) { M(g, tube(.2, .24, long, 14), col, s * .22, y - .2 - long / 2, 0, 0, 0, s * .06, [1, 1, .8]); M(g, tube(.245, .25, .07, 14), trim, s * (.22 + long * .03), y - .2 - long + .03, 0, 0, 0, s * .06, [1, 1, .82]); } };
/** One shoe, toe to the front. */
function shoe(g: THREE.Object3D, x: number, y: number, z: number, k: number, col = SHOE, turn = 0): THREE.Object3D { const s = G(g, x, y, z); s.scale.setScalar(k); s.rotation.y = turn; M(s, box(.34, .08, .84), C.dark, 0, .04, .06); M(s, ball(.2, 16), col, 0, .17, .3, 0, 0, 0, [.9, .75, 1.2]); M(s, tube(.17, .2, .4, 16), col, 0, .3, -.14, 0, 0, 0, [.95, 1, 1.15]); M(s, ring(.165, .035, 18), C.cream, 0, .5, -.14, Math.PI / 2, 0, 0, [.95, 1.15, 1]); for (const z1 of [.05, .16]) M(s, box(.2, .03, .04), C.cream, 0, .34 - z1 * .5, z1, .5); return s; }
const pairAt = (g: THREE.Object3D, x: number, y: number, k: number, col: number): void => { for (const s of [-1, 1]) shoe(g, x + s * .2 * k, y, 0, k, col, s * .08); };
/** Shelves with one, two or three pairs, a card with a frame under each pair so that they can be counted. */
function shelf(n: 1 | 2 | 3): THREE.Group {
  const g = new THREE.Group(); for (const s of [-1, 1]) M(g, box(.08, 2.5, .62), C.wood, s * .8, 1.25, 0); M(g, box(1.6, 2.5, .05), 0xd9b98a, 0, 1.25, -.3); const cols = [SHOE, BLUE, GREEN];
  for (let i = 0; i < 3; i++) { M(g, box(1.56, .07, .62), C.wood, 0, .12 + i * .8, 0); if (i < n) { pairAt(g, 0, .16 + i * .8, .9, cols[i]); } } M(g, box(1.7, .08, .68), C.wood, 0, 2.52, 0); return bake(g);
}
/** A flat paper person, its head's top at height h. hair: its colour. */
function paper(g: THREE.Object3D, h: number, z = 0, col = PAPER): void {
  const r = .23, body = h - r * 2; M(g, tube(.24, .24, .05, 26), col, 0, h - r, z, Math.PI / 2); M(g, box(.14, .16, .05), col, 0, body - .02, z); M(g, box(.56, body * .42, .05), col, 0, body * .76, z);
  for (const s of [-1, 1]) { M(g, box(.2, body * .56, .05), col, s * .16, body * .28, z); M(g, box(.14, body * .44, .05), col, s * .4, body * .74, z, 0, 0, s * .28); M(g, box(.26, .08, .05), col, s * .19, .04, z); M(g, ball(.026, 8), C.ink, s * .08, h - r + .03, z + .035); }
}
/** The measuring post: marks for every ten centimetres; a red pointer at the head. */
function measure(id: string, metres: number): THREE.Group {
  const g = new THREE.Group(), K = 1.35, h = metres * K; M(g, box(1.7, .08, .9), C.wood, 0, .04, 0); M(g, box(.62, 2.75, .07), 0xf8f4ea, .62, 1.42, -.2);
  sheet(g, id, .56, 2.7, (c, w, H) => { c.fillStyle = '#fffdf4'; c.fillRect(0, 0, w, H); for (let i = 0; i <= 19; i++) { const y = H - i * .1 * K * 256; c.fillStyle = '#2f4a78'; c.fillRect(0, y - 2, i % 2 ? 22 : 42, 4); if (i && i % 2 === 0) text(c, (i / 10).toFixed(1), w * .64, y, 40, Math.abs(i / 10 - metres) < .01 ? '#d8342b' : '#2f4a78'); } }, .62, 1.43, -.15);
  const f = G(g, -.2, .08, 0); paper(f, h - .02, 0); M(f, geo('tldress', () => new THREE.CylinderGeometry(.24, .44, .8, 18)), 0xd8486a, 0, h * .5, 0, 0, 0, 0, [1, 1, .28]); M(g, box(.95, .05, .1), RED, .16, .08 + h, -.02); return bake(g);
}
/** A long coat of the fitting. Its shoulders are at y on the wearer. */
const LONG: Record<Cut, number> = { s: .62, m: .95, l: 1.32, x: 1.72 };
/** a, b: the small and the tall silhouette: how high the shoulders are, and where the hem should end. The cut m fits a, and l fits b. */
const FIGURE = { a: { h: 1.95, y: 1.46, hem: 1.46 - LONG.m }, b: { h: 2.55, y: 2.06, hem: 2.06 - LONG.l } } as const;
function silhouette(which: 'a' | 'b', cut?: Cut, cloth?: Cloth): THREE.Group {
  const g = new THREE.Group(), f = FIGURE[which]; M(g, box(2.1, .1, .8), C.wood, 0, .05, 0); const p = G(g, 0, .1, -.05); paper(p, f.h, 0, 0xcfe0ee);
  M(g, tube(.03, .03, 2.7, 8), C.dark, -.98, 1.4, -.1); for (let i = 1; i < 14; i++) M(g, box(i % 2 ? .1 : .18, .02, .03), i % 2 ? STEEL : RED, -.9, .1 + i * .19, -.08);
  const y = .1 + f.hem; for (let i = 0; i < 9; i++) M(g, box(.14, .045, .04), mat(RED, { glow: .4 }), -.86 + i * .215, y, .36); // where the coat should end
  if (cut && cloth) { const c = G(g, 0, .1, .04); coat(c, f.y, LONG[cut], CLOTH[cloth], C.cream, { wide: .42 + LONG[cut] * .1, sleeve: .42 + LONG[cut] * .3 }); } return bake(g);
}

/** A cloth cat, sewn from patches. w: how wide its body is. */
function clothCat(w: number, tall: number, col: number, patch: number, dress = false): THREE.Group {
  const g = new THREE.Group(), all = live(G(g)) as THREE.Group, b = G(all), y = .1 + tall * .5;
  M(b, ball(.5, 26), col, 0, y, 0, 0, 0, 0, [w, tall, w * .85]); const H = .1 + tall * .92 + .22, head = G(b, 0, H, .05);
  M(head, ball(.36, 24), col, 0, 0, 0, 0, 0, 0, [1.08, .92, .95]); for (const s of [-1, 1]) { M(head, cone(.15, .3, 4), col, s * .22, .34, 0, 0, .78, s * -.2); M(head, cone(.085, .18, 4), 0xf6b8b0, s * .22, .33, .05, 0, .78, s * -.2); M(head, tube(.055, .055, .03, 14), C.ink, s * .14, .05, .335, Math.PI / 2); for (const k of [-1, 1]) M(head, box(.018, .018, .02), C.cream, s * .14 + k * .018, .05, .352); for (const k of [0, 1]) M(head, box(.24, .014, .014), C.cream, s * .33, -.07 - k * .07, .25, 0, s * .5, s * (k * -.2)); }
  M(head, ball(.04, 10), C.verm, 0, -.05, .355); M(head, wire('tlmew', [[-.09, -.13, .33], [-.04, -.16, .34], [0, -.11, .35], [.04, -.16, .34], [.09, -.13, .33]], .012), C.ink);
  M(head, box(.2, .16, .03), patch, -.17, .22, .25, -.6, -.35, .2); for (const s of [-1, 1]) { M(b, pill(.11, .16), col, s * (w * .32 + .03), .13, w * .3 + .06, Math.PI / 2.3); M(b, pill(.095, .22), col, s * w * .47, y + tall * .12, .14, .5, 0, s * .5); }
  if (!dress) { M(b, box(.3 * w, .26, .04), patch, w * .16, y - .02, w * .415, .05, .2, .15); for (let i = 0; i < 6; i++) M(b, box(.1, .022, .02), C.cream, -w * .12, y + tall * .28 - i * tall * .11, w * .425 - Math.abs(i - 2.4) * .025, 0, -.1, i % 2 ? .3 : -.3); }
  else { M(b, tube(w * .42 + .06, w * .56 + .12, tall * .62, 24), CAMEL, 0, y - tall * .02, 0, 0, 0, 0, [1, 1, .88]); M(b, tube(w * .56 + .13, w * .56 + .14, .07, 24), C.gold, 0, y - tall * .3, 0, 0, 0, 0, [1, 1, .88]); }
  const tail = live(G(all, 0, .3, -w * .38)) as THREE.Group; M(tail, wire('tltail', [[0, 0, 0], [.2, .05, -.2], [.42, .3, -.2], [.4, .62, -.12]], .06), patch); pack(tail); bake(b);
  g.userData.breathe = (t: number): void => { all.scale.set(1 + Math.sin(t * 2.1) * .012, 1 - Math.sin(t * 2.1) * .012, 1); tail.rotation.y = Math.sin(t * 1.7 + w * 5) * .35; }; return g;
}
const FAT = (dress = false): THREE.Group => clothCat(1.5, 1.05, 0xf0a35a, 0x5fa8b8, dress), THIN = (dress = false): THREE.Group => clothCat(.52, 1.35, 0x9aa7c4, 0xd8697a, dress);

const drawCat = (c: Ctx, x: number, y: number, r: number, col: string, dog = false): void => {
  c.lineWidth = r * .09; c.strokeStyle = '#2a0c18'; c.lineJoin = 'round'; c.fillStyle = col; if (!dog) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * r * .95, y - r * .3); c.lineTo(x + s * r * .8, y - r * 1.4); c.lineTo(x + s * r * .2, y - r * .85); c.closePath(); c.fill(); c.stroke(); }
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); if (dog) for (const s of [-1, 1]) { c.fillStyle = '#7a4a24'; c.beginPath(); c.ellipse(x + s * r * 1.02, y + r * .1, r * .3, r * .75, s * -.2, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = '#2a0c18'; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r * .38, y - r * .12, r * .11, 0, 7); c.fill(); } c.beginPath(); c.arc(x, y + r * .2, r * (dog ? .18 : .09), 0, 7); c.fill(); if (dog) { c.fillStyle = '#e8324a'; c.beginPath(); c.ellipse(x, y + r * .62, r * .15, r * .26, 0, 0, 7); c.fill(); } else for (const s of [-1, 1]) for (const k of [0, .2]) { c.beginPath(); c.moveTo(x + s * r * .4, y + r * (.25 + k)); c.lineTo(x + s * r * 1.4, y + r * (.15 + k * 1.7)); c.stroke(); }
};
/** A picture in a frame. crooked: how far it hangs askew. */
function framed(id: string, w: number, h: number, draw: (c: Ctx, w: number, h: number) => void, o: { x?: number; z?: number; crooked?: number } = {}): THREE.Group {
  const g = new THREE.Group(), y = .7 + h / 2, z = o.z ?? 0, x = o.x ?? 0; for (const s of [-1, 1]) M(g, tube(.045, .055, y + h * .4, 8), C.wood, x + s * w * .32, (y + h * .4) / 2, z - .12, .05); const f = G(g, x, y, z); f.rotation.z = o.crooked ?? 0; M(f, box(w + .16, h + .16, .08), C.gold, 0, 0, -.02);
  sheet(f, id, w, h, draw, 0, 0, .03); return g;
}
/** A puppet's head and shoulders. hair: long or short. face: round or long. */
function bust(hair: 'l' | 's', face: 'r' | 'o', y = .75): THREE.Group {
  const g = new THREE.Group(); foot(g, .6); M(g, tube(.05, .07, y, 8), C.wood, 0, y / 2, 0); const b = G(g, 0, y, 0); M(b, cone(.62, .7, 22), 0x8a5ab0, 0, .32, 0, 0, 0, 0, [1, 1, .6]); M(b, tube(.12, .13, .2, 12), 0xfbd9b8, 0, .7, 0);
  const k = face === 'r' ? [1.12, .98, .9] : [.78, 1.28, .85], hy = 1.16; M(b, ball(.42, 26), 0xfbd9b8, 0, hy, 0, 0, 0, 0, k); for (const s of [-1, 1]) { M(b, ball(.05, 10), C.ink, s * .15, hy + .06, .37); M(b, ball(.07, 10), 0xf39a94, s * (face === 'r' ? .28 : .2), hy - .08, .3, 0, 0, 0, [1, .7, .5]); } M(b, wire('tlgrin', [[-.1, 1.0, .375], [0, .95, .39], [.1, 1.0, .375]], .016), C.verm);
  M(b, ball(.46, 26), 0x2e1c28, 0, hy + .14, -.1, 0, 0, 0, [k[0] * 1.02, k[1] * .95, .95]); if (hair === 'l') for (const s of [-1, 1]) { M(b, pill(.15, .95), 0x2e1c28, s * .47 * (face === 'r' ? 1.05 : .84), hy - .48, -.04, 0, 0, s * .06); M(b, ball(.07, 10), RED, s * .5, hy - 1, .08); } return g;
}
const cutout = (c: Ctx, w: number, h: number): void => { c.fillStyle = '#efe0bb'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(47,74,120,.35)'; c.lineWidth = 3; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(0, i * h / 8); c.lineTo(w, i * h / 8); c.stroke(); } };

type Plain = Exclude<PuppetProp, `tl${`hang${Cut}` | `sil${'a' | 'b'}` | `face${'s' | 'l'}`}${string}`>;
const MADE: Record<Plain, () => THREE.Group> = {
  tlshirt() { const g = new THREE.Group(); hanger(g); coat(g, 2.12, .92, WHITE, 0x9ab8d8, { wide: .38, sleeve: .72, buttons: 3 }); for (const s of [-1, 1]) M(g, box(.2, .11, .05), WHITE, s * .12, 2.2, .17, -.3, 0, s * -.5); M(g, box(.18, .16, .02), 0x9ab8d8, -.17, 1.72, .2, -.1); return bake(g); },
  tlcoat() { const g = new THREE.Group(); hanger(g, 2.35); coat(g, 2.27, 1.85, CAMEL, C.dark, { wide: .62, sleeve: .95, buttons: 5 }); M(g, tube(.44, .46, .1, 22), C.dark, 0, 1.42, 0, 0, 0, 0, [1, 1, .54]); M(g, box(.14, .14, .04), C.gold, 0, 1.42, .25); for (const s of [-1, 1]) { M(g, box(.2, .2, .04), 0x9a683c, s * .24, 1.05, .25, -.06); M(g, ball(.2, 14), 0xe9d7b8, s * .14, 2.29, .06, 0, 0, 0, [1, .6, .8]); } return bake(g); },
  tltop() { const g = new THREE.Group(); hanger(g, 1.95); coat(g, 1.87, .72, GREEN, 0xffe08a, { wide: .42, sleeve: .58, buttons: 0 }); M(g, geo('tlstar', () => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * .6283, r = i % 2 ? .08 : .19; if (i) s.lineTo(Math.sin(a) * r, Math.cos(a) * r); else s.moveTo(0, r); } return new THREE.ExtrudeGeometry(s, { depth: .02, bevelEnabled: false }); }), 0xffe08a, 0, 1.5, .2); M(g, tube(.008, .008, .3, 4), C.ink, .52, 1.16, .14, 0, 0, .2); const tag = G(g, .58, .92, .16); tag.rotation.z = .12; M(tag, box(.4, .3, .03), WHITE, 0, 0, 0); M(tag, box(.4, .07, .035), RED, 0, .1, 0); for (const [x, y] of [[-.75, 2.2], [.8, 2.05], [-.7, 1.05]]) for (const r of [0, Math.PI / 2]) M(g, box(.05, .26, .02), mat(0xffe08a, { glow: .7 }), x, y, .1, 0, 0, r); return bake(g); },
  tlshorts() { const g = new THREE.Group(); hanger(g, 1.75); legs(g, 1.66, .42, 0xe2783a, C.cream); return bake(g); },
  tlskirt() { const g = new THREE.Group(); hanger(g, 2.1); M(g, tube(.28, .72, 1.75, 24), 0xd8486a, 0, 1.15, 0, 0, 0, 0, [1, 1, .6]); M(g, tube(.3, .3, .1, 24), C.gold, 0, 2.02, 0, 0, 0, 0, [1, 1, .62]); for (const y of [.42, .72]) M(g, tube(.73 - (y - .28) * .25, .73 - (y - .33) * .25, .06, 24), C.cream, 0, y, 0, 0, 0, 0, [1, 1, .61]); return bake(g); },
  tlmini() { const g = new THREE.Group(); hanger(g, 1.75); M(g, tube(.3, .5, .5, 24), 0xd8486a, 0, 1.42, 0, 0, 0, 0, [1, 1, .6]); M(g, tube(.31, .31, .1, 24), C.gold, 0, 1.67, 0, 0, 0, 0, [1, 1, .62]); return bake(g); },
  tlshoe() { const g = new THREE.Group(); foot(g, .75); M(g, tube(.5, .62, .5, 20), 0xd9b98a, 0, .36, 0); shoe(g, 0, .61, -.05, 1.5, SHOE, .75); return bake(g); },
  tlpairone: () => shelf(1), tlpairtwo: () => shelf(2), tlpairthree: () => shelf(3),
  tlbarefoot() { const g = new THREE.Group(); M(g, box(2, .06, 1.2), 0xc9b89a, 0, .03, 0); const d = doll(g, 0, .5, -.1, 0x4f9ad8, 0x4a2a1c, [2.4, 2.4]); d.scale.setScalar(1.05); for (const s of [-1, 1]) { M(g, tube(.08, .07, .42, 10), 0xf6c49a, s * .15, .36, -.1); M(g, ball(.12, 12), 0xf6c49a, s * .16, .12, .02, 0, 0, 0, [.8, .55, 1.5]); } for (let i = 0; i < 3; i++) for (const s of [-1, 1]) M(g, ball(.055, 8), 0x9a8a6a, .55 + i * .16, .07, .5 - i * .3 + s * .06, 0, 0, 0, [1, .2, 1.5]); sheet(g, 'tlwhere', .7, .8, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#fffdf4'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 40); c.fill(); text(c, '?', w / 2, h * .54, 170, '#d8342b'); }, .82, 1.95, 0); return bake(g); },
  tlhop() { const g = new THREE.Group(), two = [-1, 1].map(s => { const p = live(G(g, s * .32, 0, 0)) as THREE.Group; shoe(p, 0, 0, 0, 1.3, SHOE, s * .1); pack(p); return p; }); g.userData.breathe = (t: number): void => two.forEach(p => { p.position.y = Math.abs(Math.sin(t * 5)) * .45; p.rotation.x = Math.sin(t * 10) * .12; }); return g; },
  tlpattern() {
    const g = framed('tlpattern', 2.3, 2.1, (c, w, h) => { cutout(c, w, h); c.fillStyle = '#2a2038'; c.beginPath(); c.arc(w / 2, h * .22, 58, 0, 7); c.fill(); c.beginPath(); c.moveTo(w * .4, h * .34); c.lineTo(w * .6, h * .34); c.lineTo(w * .78, h * .6); c.lineTo(w * .7, h * .64); c.lineTo(w * .62, h * .5); c.lineTo(w * .66, h * .93); c.lineTo(w * .34, h * .93); c.lineTo(w * .38, h * .5); c.lineTo(w * .3, h * .64); c.lineTo(w * .22, h * .6); c.fill(); c.strokeStyle = '#d8342b'; c.setLineDash([16, 12]); c.lineWidth = 6; c.strokeRect(w * .1, h * .06, w * .8, h * .9); c.setLineDash([]); });
    pairAt(g, 0, .02, .8, 0xf3e3c0); return bake(g);
  },
  tltry() { const g = new THREE.Group(); M(g, box(2.3, .08, 1.1), C.wood, 0, .04, 0); M(g, geo('tlglass', () => new THREE.CircleGeometry(1, 40)), mat(0xd6ecf5, { glow: .3 }), .55, 1.35, -.4, 0, -.25, 0, [.55, 1.05, 1]); M(g, ring(1, .08, 40), C.gold, .55, 1.35, -.42, 0, -.25, 0, [.56, 1.06, 1]); M(g, box(.1, .5, .3), C.wood, .55, .25, -.42); doll(g, -.55, .08, .05, 0x5a6a9a, 0x4a2a1c, [.3, 1.9]).rotation.y = .35; const c = G(g, .12, .22, .32); c.scale.setScalar(.62); coat(c, 1.75, 1.2, CAMEL, C.dark, {}); return bake(g); },
  tlfit() { const g = new THREE.Group(); M(g, tube(.85, .9, .1, 28), C.wood, 0, .05, 0); const d = G(g, 0, .1, 0); paper(d, 2, 0, 0xfbd9b8); M(d, ball(.25, 18), 0x4a2a1c, 0, 1.86, -.05, 0, 0, 0, [1, .85, .6]); coat(d, 1.5, 1.05, CAMEL, C.dark, { wide: .5, sleeve: .72, buttons: 4 }); const k = G(g, .85, 2.05, .1); M(k, tube(.3, .3, .06, 26), GREEN, 0, 0, 0, Math.PI / 2); M(k, box(.08, .18, .03), WHITE, -.1, -.05, .04, 0, 0, .7); M(k, box(.08, .34, .03), WHITE, .05, .02, .04, 0, 0, -.6); return bake(g); },
  tlshort: () => trousers('short', .5), tllong: () => trousers('long', .98),
  tlheight: () => measure('tlsix', 1.6), tlheighttall: () => measure('tleight', 1.8),
  tllow: () => tables(.42), tlhigh: () => tables(1.35),
  tlyellow: () => coloured(YELLOW), tlblue: () => coloured(BLUE),
  tlhair() { const g = bust('l', 'r', .62); M(g, box(.5, .09, .05), C.gold, .82, 1.32, .16, 0, 0, 1.2); for (let i = 0; i < 6; i++) M(g, box(.03, .16, .03), C.gold, .73 + i * .02, 1.12 + i * .075, .16, 0, 0, 1.2); return bake(g); },
  tlhairshort: () => bake(bust('s', 'r', .62)),
  tlface() { const g = new THREE.Group(); M(g, box(1.7, .1, .8), C.wood, 0, .62, .1); for (const s of [-1, 1]) M(g, box(.1, .62, .6), C.dark, s * .72, .31, .1); M(g, tube(.48, .34, .26, 26), 0x7ac0dc, .1, .8, .2); M(g, tube(.43, .43, .03, 26), mat(0xc8ecf8, { glow: .3 }), .1, .92, .2); const d = doll(g, .05, .35, -.42, 0xf2b32c, 0x2e1c28, [2.6, 2.6]); d.scale.setScalar(1.25); for (const [x, y, z, r] of [[-.12, 1.68, 0, .1], [.24, 1.66, 0, .11], [.04, 1.56, .04, .1], [.34, 1.82, -.06, .07], [-.22, 1.84, -.04, .07]]) M(g, ball(r, 12), mat(0xffffff, { glow: .35 }), x, y, z); M(g, box(.34, .5, .05), 0xffffff, -.66, .75, .52); return bake(g); },
  tllike: () => beforePicture('tlliked', false), tlunlike: () => beforePicture('tlunliked', true),
  tlugly() { const g = framed('tluglypic', 1.8, 1.5, (c, w, h) => { c.fillStyle = '#d8c79a'; c.fillRect(0, 0, w, h); c.fillStyle = '#9a8a3a'; c.beginPath(); c.moveTo(w * .22, h * .3); c.lineTo(w * .7, h * .14); c.lineTo(w * .84, h * .78); c.lineTo(w * .3, h * .9); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(w * .42, h * .42, 46, 0, 7); c.arc(w * .68, h * .3, 25, 0, 7); c.fill(); c.fillStyle = '#2a0c18'; c.beginPath(); c.arc(w * .39, h * .46, 16, 0, 7); c.arc(w * .7, h * .28, 11, 0, 7); c.fill(); c.strokeStyle = '#a02a24'; c.lineWidth = 15; c.beginPath(); c.moveTo(w * .4, h * .72); c.lineTo(w * .5, h * .62); c.lineTo(w * .58, h * .74); c.lineTo(w * .72, h * .56); c.stroke(); c.fillStyle = '#4a5a2a'; for (const [x, y, r] of [[.14, .7, 26], [.9, .4, 18], [.12, .22, 14], [.5, .95, 20]]) { c.beginPath(); c.arc(w * x, h * y, r, 0, 7); c.fill(); } }, { crooked: -.16 }); for (let i = 0; i < 7; i++) M(g, box(.03, .2, .03), RED, -.75 + i * .25, .5 + (i % 2) * .12 - i * .04, .1, 0, 0, i % 2 ? .6 : -.5); return bake(g); },
  tlfat: () => FAT(), tlthin: () => THIN(), tlfatcoat: () => FAT(true),
  tlthincoat() { const g = THIN(), c = new THREE.Group(); coat(c, 1.18, 1.1, CAMEL, C.dark, { wide: .78, sleeve: 1.05, buttons: 3 }); M(c, tube(.4, .5, .3, 20), CAMEL, 0, 1.2, 0, 0, 0, 0, [1.1, 1, .9]); pack(c); g.add(c); return g; },
  tlcut() { const g = framed('tlcutout', 1.7, 2, (c, w, h) => { cutout(c, w, h); c.fillStyle = '#2a2038'; const x = w / 2, y = h * .36; c.beginPath(); c.ellipse(x, y, 118, 104, 0, 0, 7); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.roundRect(x + s * 118 - 36, y - 40, 72, 300, 36); c.fill(); } c.beginPath(); c.moveTo(x - 30, y + 60); c.lineTo(x + 30, y + 60); c.lineTo(x + 150, h); c.lineTo(x - 150, h); c.fill(); }); return bake(g); },
  tlcomb() { const g = new THREE.Group(); foot(g, .42); M(g, box(.8, .14, .1), C.gold, 0, .62, 0); for (let i = 0; i < 9; i++) M(g, box(.045, .34, .06), C.gold, -.36 + i * .09, .4, 0); return bake(g); },
  tlbrush() { const g = new THREE.Group(); foot(g, .42); M(g, tube(.24, .2, .34, 18), WHITE, 0, .29, 0); M(g, tube(.2, .2, .03, 18), 0xfbb8a8, 0, .46, 0); const b = G(g, .06, .46, 0); b.rotation.z = -.35; M(b, tube(.035, .035, .6, 8), C.verm, 0, .3, 0); M(b, cone(.07, .2, 10), C.ink, 0, .68, 0); return bake(g); },
  tlframe() { const g = new THREE.Group(); foot(g, .42); M(g, ring(.28, .05, 26), C.dark, 0, .62, 0); M(g, geo('tllens', () => new THREE.CircleGeometry(.27, 26)), mat(0xd6ecf5, { glow: .3 }), 0, .62, 0); M(g, tube(.045, .045, .36, 8), C.wood, 0, .24, 0); return bake(g); },
  tlpaw() {
    const g = framed('tlpawprint', 2.1, 2.2, (c, w, h) => { c.fillStyle = '#b07a4a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f0dcae'; c.beginPath(); c.moveTo(w * .3, h * .06); c.lineTo(w * .7, h * .06); c.lineTo(w * .9, h * .96); c.lineTo(w * .1, h * .96); c.fill(); c.strokeStyle = '#a0522a'; c.lineWidth = 5; c.setLineDash([14, 10]); c.stroke(); c.setLineDash([]); c.fillStyle = '#2a2038'; const x = w * .5, y = h * .4; c.beginPath(); c.ellipse(x, y + 26, 54, 42, 0, 0, 7); c.fill(); for (const [dx, dy] of [[-62, -20], [-24, -52], [24, -52], [62, -20]]) { c.beginPath(); c.ellipse(x + dx, y + dy, 19, 25, 0, 0, 7); c.fill(); }
      c.fillStyle = '#fffdf4'; c.strokeStyle = '#2f8f6a'; c.lineWidth = 9; c.beginPath(); c.roundRect(w * .28, h * .66, w * .44, h * .22, 14); c.fill(); c.stroke(); c.fillStyle = '#2f8f6a'; c.beginPath(); c.arc(w * .5, h * .83, 46, Math.PI, 0); c.fill(); c.fillStyle = '#fffdf4'; c.beginPath(); c.arc(w * .5, h * .83, 28, Math.PI, 0); c.fill(); for (const s of [-1, 1]) { c.fillStyle = '#6aa84f'; c.beginPath(); c.arc(w * .5 + s * 78, h * .78, 22, 0, 7); c.fill(); c.fillStyle = '#7a4a24'; c.fillRect(w * .5 + s * 78 - 4, h * .78 + 16, 8, 24); } });
    return bake(g);
  },
};
/** Somebody in trousers that end so far down the leg. */
function trousers(id: string, long: number): THREE.Group { const g = new THREE.Group(); M(g, tube(.85, .9, .1, 28), C.wood, 0, .05, 0); const d = G(g, 0, .1, 0); paper(d, 2.15, 0, 0xfbd9b8); M(d, ball(.25, 18), 0x2e1c28, 0, 2.01, -.05, 0, 0, 0, [1, .85, .6]); coat(d, 1.62, .55, WHITE, 0x9ab8d8, { wide: .36, sleeve: .66, buttons: 0 }); legs(d, 1.14, long - .2, BLUE, C.cream); for (const s of [-1, 1]) shoe(d, s * .22, 0, .06, .55, C.dark); if (id === 'short') for (const s of [-1, 1]) M(g, box(.08, .42, .03), mat(RED, { glow: .4 }), .72, .42 + (s > 0 ? 0 : .02), .1); return bake(g); }
/** A table of that height beside a chair. */
function tables(h: number): THREE.Group { const g = new THREE.Group(); M(g, box(1.35, .1, .9), 0xb9793e, -.4, h, 0); for (const x of [-1, .2]) for (const z of [-.34, .34]) M(g, box(.1, h, .1), C.dark, x, h / 2, z); M(g, tube(.13, .1, .2, 14), WHITE, -.4, h + .15, 0); const c = G(g, .82, 0, 0); M(c, box(.62, .08, .62), GREEN, 0, .72, 0); for (const x of [-.26, .26]) for (const z of [-.26, .26]) M(c, box(.07, .72, .07), C.wood, x, .36, z); M(c, box(.62, .75, .07), C.wood, 0, 1.12, -.28); return bake(g); }
const coloured = (col: number): THREE.Group => { const g = new THREE.Group(); hanger(g, 2.2); coat(g, 2.12, 1.3, col, C.cream, { wide: .52, sleeve: .8, buttons: 4 }); return bake(g); };
/** The orange cloth cat beside a picture: of a cat like itself, or of a dog. */
function beforePicture(id: string, dog: boolean): THREE.Group { const g = framed(id, 1.25, 1.25, (c, w, h) => { c.fillStyle = '#d6ecf5'; c.fillRect(0, 0, w, h); drawCat(c, w / 2, h * .56, w * .27, dog ? '#c08a54' : '#f0a35a', dog); }, { x: .55, z: -.25 }), cat = FAT(); cat.scale.setScalar(.72); cat.position.set(-.55, 0, .2); bake(g); g.add(live(cat)); g.userData.breathe = cat.userData.breathe; return g; }

/** The model of one of these things, or null when it is none. */
export function puppetProp(what: string): THREE.Group | null {
  if (!what.startsWith('tl')) return null; const name = what as Plain; if (MADE[name]) return MADE[name]();
  const hang = /^tlhang([smlx])([ybg])$/.exec(what), sil = /^tlsil([ab])(?:n|([smlx])([ybg]))$/.exec(what), face = /^tlface([sl])([or])$/.exec(what);
  if (hang) { const g = new THREE.Group(), cut = hang[1] as Cut; hanger(g, 2.3); coat(g, 2.22, LONG[cut], CLOTH[hang[2] as Cloth], C.cream, { wide: .42 + LONG[cut] * .1, sleeve: .42 + LONG[cut] * .3 }); return bake(g); }
  if (sil) return silhouette(sil[1] as 'a' | 'b', sil[2] as Cut | undefined, sil[3] as Cloth | undefined);
  return face ? bake(bust(face[1] as 'l' | 's', face[2] as 'r' | 'o')) : null;
}

/** The workshop: a lit paper screen where shadows play, puppets on a rack on either side, and rolls of cloth. userData.run(t): the shadows and the puppets move. */
export function workshopRoom(): THREE.Group {
  const root = new THREE.Group(), map = canvasTex(1024, 1024, c => { for (let i = 0; i < 20; i++) { c.fillStyle = ['#8a5a44', '#93624a', '#83543f'][i % 3]; c.fillRect(0, i * 52, 1024, 52); c.fillStyle = 'rgba(40,16,20,.4)'; c.fillRect(0, i * 52, 1024, 4); for (let k = 0; k < 4; k++) c.fillRect((i * 211 + k * 270) % 1024, i * 52, 4, 52); } });
  M(root, geo('tlground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: 'tlboards', map }), 0, 0, 0, -Math.PI / 2).castShadow = false; M(root, geo('mplain', () => new THREE.CircleGeometry(95, 40)), 0x3e2438, 0, -.05, 0, -Math.PI / 2).castShadow = false;
  M(root, box(11.4, .03, 6.6), 0x2f5f6a, 0, .016, .6).castShadow = false; M(root, box(10.8, .032, 6), 0x46808a, 0, .018, .6).castShadow = false;
  const wall = 0x7a4a6a, low = 0x5a3450; M(root, box(23, 9.6, .3), wall, 0, 4.8, -9.8); M(root, box(23, 7, .3), wall, 0, 13.1, -9.8).castShadow = false; M(root, box(23, 1.3, .1), low, 0, .65, -9.6); for (const s of [-1, 1]) { M(root, box(.3, 9.6, 20), wall, s * 11.4, 4.8, 0); M(root, box(.3, 7, 20), wall, s * 11.4, 13.1, 0).castShadow = false; M(root, box(.1, 1.3, 20), low, s * 11.2, .65, 0); }
  // The screen, in a red frame with a little roof, on a table of its own.
  M(root, box(8.6, 1, .8), 0x8a2436, 0, .5, -9); M(root, box(8.8, .12, 1), C.gold, 0, 1.04, -9); M(root, box(8.2, 4.6, .14), 0x8a2436, 0, 3.4, -9.3); M(root, geo('tlscreen', () => new THREE.PlaneGeometry(7.4, 3.8)), mat(0xffe3a0, { glow: .55 }), 0, 3.4, -9.2).castShadow = false; M(root, box(9, .3, .7), C.gold, 0, 5.85, -9.1); M(root, box(8.4, .3, .6), 0x8a2436, 0, 6.12, -9.1);
  for (const s of [-1, 1]) { M(root, tube(.13, .13, 5, 12), C.gold, s * 4.2, 3.4, -9); M(root, ball(.3, 16), mat(0xffb45a, { glow: .7 }), s * 4.75, 4.6, -8.8, 0, 0, 0, [1, 1.2, 1]); }
  // Shadows on the screen: somebody with nobody inside, and two cats.
  const flat = 0x7a3a34, shades = [-2.3, 0, 2.3].map((x, i) => { const p = live(G(root, x, 1.65, -9.12)) as THREE.Group; if (i === 1) { M(p, tube(.26, .26, .02, 24), flat, 0, 2.5, 0, Math.PI / 2); M(p, geo('tlrobe', () => new THREE.CylinderGeometry(.3, .75, 1.9, 4, 1)), flat, 0, 1.2, 0, 0, Math.PI / 4, 0, [1, 1, .02]); for (const s of [-1, 1]) M(p, box(.2, 1.1, .02), flat, s * .55, 1.55, 0, 0, 0, s * .5); } else { const w = i ? .32 : .8; M(p, ball(.5, 20), flat, 0, .55, 0, 0, 0, 0, [w * 1.5, 1, .02]); M(p, ball(.32, 18), flat, 0, 1.2, 0, 0, 0, 0, [1, .9, .03]); for (const s of [-1, 1]) M(p, cone(.12, .28, 4), flat, s * .19, 1.52, 0, 0, 0, s * -.2, [1, 1, .05]); } pack(p); p.traverse(o => { o.castShadow = false; }); return p; });
  // Racks with paper puppets on strings, and rolls of cloth.
  const hung: THREE.Group[] = [], cols = [RED, YELLOW, BLUE, GREEN, 0x9a6ad0, 0xe2783a]; for (const s of [-1, 1]) {
    for (const x of [5.3, 9.9]) M(root, tube(.08, .1, 4.6, 10), C.wood, s * x, 2.3, -8); M(root, tube(.07, .07, 4.9, 10), C.wood, s * 7.6, 4.5, -8, 0, 0, Math.PI / 2);
    for (let i = 0; i < 4; i++) { const p = live(G(root, s * (6 + i * 1.08), 4.5, -7.95)) as THREE.Group; M(p, tube(.012, .012, .9, 4), C.cream, 0, -.45, 0); M(p, tube(.2, .2, .04, 20), 0xfbd9b8, 0, -1.1, 0, Math.PI / 2); M(p, geo('tlskirtlet', () => new THREE.CylinderGeometry(.12, .36, 1.05, 4, 1)), cols[(i + (s > 0 ? 2 : 0)) % 6], 0, -1.82, 0, 0, Math.PI / 4, 0, [1, 1, .12]); for (const k of [-1, 1]) { M(p, box(.1, .62, .04), cols[(i + (s > 0 ? 3 : 1)) % 6], k * .27, -1.62, 0, 0, 0, k * .4); M(p, box(.1, .5, .04), C.dark, k * .11, -2.55, 0); } pack(p); hung.push(p); }
    M(root, box(1.6, .12, 5), 0xb9793e, s * 10.1, 1, -3.6); for (const z of [-5.8, -1.4]) M(root, box(1.3, 1, .14), C.dark, s * 10.1, .5, z); for (let i = 0; i < 6; i++) { M(root, tube(.2, .2, 1.4, 14), cols[(i * 2 + (s > 0 ? 1 : 0)) % 6], s * 10.1, 1.27, -5.5 + i * .75, 0, 0, Math.PI / 2); M(root, tube(.06, .06, 1.6, 8), C.cream, s * 10.1, 1.27, -5.5 + i * .75, 0, 0, Math.PI / 2); }
  }
  root.userData.run = (t: number): void => { shades.forEach((p, i) => { p.rotation.z = Math.sin(t * .9 + i * 2) * .05; p.position.x = (i - 1) * 2.3 + Math.sin(t * .4 + i) * .16; }); hung.forEach((p, i) => { p.rotation.z = Math.sin(t * .8 + i * 1.3) * .05; }); }; return bake(root);
}
