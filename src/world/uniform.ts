// What stands in the uniform shop in Stage 70 (design/stage-70-plan.md): coats with a fish on them, stands that wait for hats and spectacles, fabrics thick and thin, a barber's chair, and a badge with three fish on its back.
// The shop itself is the tailor's of Stage 12 (src/world/shop.ts). The meadow's own code (src/world/picnic.ts) puts these things out.
import * as THREE from 'three';
import { face, fill, oval, scene } from './breakfast';
import { text } from './journey';
import { arrow, dot } from './lastbus';
import { C } from './models';
import { mark } from './office';
import { cross, customer, glad, scissors, slab } from './prices';
import { line } from './tally';

/** What a dress stand wears: on the head, on the face, on the body or on the feet. */
type Part = 'head' | 'face' | 'body' | 'feet';
/** Where somebody is sent in the last chapter: the barber's chair, the hook, the mirror or the table. */
type Errand = 'chair' | 'hook' | 'glass' | 'table';
/** wind, sunhat: a hat in a gale, a hat under a big sun. glasses: somebody looks for them. sweater: it has turned cold. coat: a coat in the snow. socks: white ones. leather: black leather shoes.
 *  q…, l…: a stand or a corner of the shop, grey and bare; and the same, done. slip: spectacles perched on a hat.
 *  wearleft, wearright: a coat faces us with the fish on the wearer's left, or right. glassleft, glassright: the same seen in a mirror from behind the wearer.
 *  thick, coarse, fine, shoesoff, box, glance, happy: the words of the second chapter. seqa to seqd: a fabric order with one word missing. hook: a coat hangs over the mirror. badge: the coat is off and the badge shows. tangle: threads in a knot.
 *  suit, girl, helper, longhair, hanger, wipe: the words of the third chapter. three: the back of the badge, with three fish. inside: the name sewn inside a coat. mirror: the shop's mirror, where the fish is on the wrong side. */
export type UniformProp = `uf${'wind' | 'sunhat' | 'glasses' | 'sweater' | 'coat' | 'socks' | 'leather' | 'slip' | 'wearleft' | 'wearright' | 'glassleft' | 'glassright'
  | 'thick' | 'coarse' | 'fine' | 'shoesoff' | 'box' | 'glance' | 'happy' | 'seqa' | 'seqb' | 'seqc' | 'seqd' | 'hook' | 'badge' | 'tangle'
  | 'suit' | 'girl' | 'helper' | 'longhair' | 'hanger' | 'wipe' | 'three' | 'inside' | 'mirror' | `${'q' | 'l'}${Part | Errand}`}`;

const WOODEN = 0xd0a874, GRASS = 0x9fc88a, RED = 0xe0523a, BLUE = 0x2f78c4, GREEN = 0x3f9a62, STEEL = 0xb8c2cc, TILE = 0xdfe4ea, FLAT = 0xa8a4b0;
type Ctx = CanvasRenderingContext2D;
type Pt = readonly [number, number];
const INK = '#3a2430', DOT = '#d8342b', LEAF = '#2f9a4a', DIM = '#4c4860', PALE = '#f4f2f8', PAPER = '#fff6dc', GOLD = '#f2b52a', SKY = '#2f78c4', NAVY = '#35507a', WOOL = '#c9503f', LEATHER = '#2a2430', SKIN = '#ffc4a8';

// ---- Painted things -----------------------------------------------------------------------------------------------------------------------
const poly = (c: Ctx, col: string, ...pts: Pt[]): void => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
/** The fish of the letter carriers, r long to each side, looking left. notch: a small crescent is missing from its tail. */
const fish = (c: Ctx, x: number, y: number, r: number, col: string = GOLD, notch = false): void => {
  oval(c, x - r * .25, y, r * .75, r * .45, col); poly(c, col, [x + r * .35, y], [x + r, y - r * .5], [x + r, y + r * .5]); dot(c, x - r * .6, y - r * .1, r * .1, INK);
  if (notch) dot(c, x + r, y - r * .02, r * .24, PAPER);
};
/** A hat with a brim. */
const hat = (c: Ctx, x: number, y: number, r: number, col: string = WOOL): void => { oval(c, x, y, r * 1.35, r * .3, col); c.fillStyle = col; c.beginPath(); c.arc(x, y, r * .8, Math.PI, 0); c.fill(); slab(c, x - r * .8, y - r * .28, r * 1.6, r * .2, r * .05, GOLD); };
const specs = (c: Ctx, x: number, y: number, r: number, col: string = INK): void => { c.strokeStyle = col; c.lineWidth = r * .18; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r * .72, y, r * .52, 0, 7); c.stroke(); line(c, col, r * .14, [x + s * r * 1.22, y], [x + s * r * 1.65, y - r * .25]); } line(c, col, r * .14, [x - r * .2, y - r * .1], [x + r * .2, y - r * .1]); };
/** A knitted sweater, r from its middle to its hem. */
const sweater = (c: Ctx, x: number, y: number, r: number, col: string = WOOL): void => {
  poly(c, col, [x - r * .35, y - r * .9], [x + r * .35, y - r * .9], [x + r * 1.25, y - r * .35], [x + r * 1.05, y + r * .75], [x + r * .7, y + r * .7], [x + r * .62, y - r * .05], [x + r * .62, y + r], [x - r * .62, y + r], [x - r * .62, y - r * .05], [x - r * .7, y + r * .7], [x - r * 1.05, y + r * .75], [x - r * 1.25, y - r * .35]);
  oval(c, x, y - r * .88, r * .32, r * .15, PAPER); for (let i = 0; i < 3; i++) line(c, '#ffe0c0', r * .06, ...[-.5, -.25, 0, .25, .5].map((dx, j) => [x + dx * r, y + r * (i * .3) - (j % 2) * r * .14] as [number, number]));
};
/** A coat that is buttoned down the middle. badge: the side of the picture the fish is on, -1 left and 1 right. */
const coat = (c: Ctx, x: number, y: number, r: number, col: string = NAVY, badge: -1 | 0 | 1 = 0, thick = 0): void => {
  const w = 1 + thick;
  poly(c, col, [x - r * .4, y - r], [x + r * .4, y - r], [x + r * 1.15 * w, y - r * .6], [x + r * 1.2 * w, y + r * .55], [x + r * .82 * w, y + r * .58], [x + r * .72 * w, y - r * .1], [x + r * .8 * w, y + r * 1.15], [x - r * .8 * w, y + r * 1.15], [x - r * .72 * w, y - r * .1], [x - r * .82 * w, y + r * .58], [x - r * 1.2 * w, y + r * .55], [x - r * 1.15 * w, y - r * .6]);
  poly(c, PAPER, [x - r * .3, y - r], [x, y - r * .5], [x + r * .3, y - r]); line(c, INK, r * .05, [x, y - r * .5], [x, y + r * 1.12]);
  for (let i = 0; i < 3; i++) dot(c, x + r * .1, y - r * .25 + i * r * .42, r * .07, GOLD);
  if (badge) { dot(c, x + badge * r * .5, y - r * .2, r * .38, PAPER); fish(c, x + badge * r * .5, y - r * .2, r * .31, DOT); }
};
const sock = (c: Ctx, x: number, y: number, r: number, col = '#ffffff'): void => { c.save(); c.translate(x, y); slab(c, -r * .35, -r, r * .7, r * 1.5, r * .12, col); slab(c, -r * .35, r * .15, r * 1.25, r * .7, r * .34, col); line(c, SKY, r * .1, [-r * .35, -r * .78], [r * .35, -r * .78]); line(c, SKY, r * .1, [-r * .35, -r * .55], [r * .35, -r * .55]); c.restore(); };
/** A leather shoe that points right. */
const shoe = (c: Ctx, x: number, y: number, r: number, col: string = LEATHER): void => { c.fillStyle = col; c.beginPath(); c.moveTo(x - r, y - r * .5); c.lineTo(x - r * .25, y - r * .5); c.quadraticCurveTo(x, y - r * .05, x + r, y + r * .05); c.quadraticCurveTo(x + r * 1.2, y + r * .45, x + r * .9, y + r * .45); c.lineTo(x - r, y + r * .45); c.closePath(); c.fill(); slab(c, x - r, y + r * .42, r * 2, r * .16, r * .06, '#8a5a34'); line(c, '#ffffff', r * .08, [x - r * .1, y - r * .18], [x + r * .2, y - r * .28]); };
const snow = (c: Ctx, x: number, y: number, r: number): void => { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; line(c, '#6fa8dc', r * .18, [x - Math.cos(a) * r, y - Math.sin(a) * r], [x + Math.cos(a) * r, y + Math.sin(a) * r]); } };
const sun = (c: Ctx, x: number, y: number, r: number): void => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(c, GOLD, r * .2, [x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25], [x + Math.cos(a) * r * 1.7, y + Math.sin(a) * r * 1.7]); } dot(c, x, y, r, '#ffd257'); };
/** Somebody from head to foot, h the height of the picture. */
const body = (c: Ctx, x: number, y: number, r: number, col: string, hair = INK): void => { for (const s of [-1, 1]) line(c, INK, r * .28, [x + s * r * .4, y + r * 2.4], [x + s * r * .4, y + r * 3.5]); slab(c, x - r * .85, y + r * .9, r * 1.7, r * 1.7, r * .4, col); face(c, x, y, r, col, hair); glad(c, x, y, r); };
const frame = (c: Ctx, x: number, y: number, w: number, h: number): void => { slab(c, x - w * .04, y - h * .03, w * 1.08, h * 1.06, w * .2, '#c99a3a'); slab(c, x, y, w, h, w * .18, '#d6e8f2'); line(c, '#ffffff', w * .05, [x + w * .12, y + h * .3], [x + w * .4, y + h * .08]); line(c, '#ffffff', w * .03, [x + w * .14, y + h * .42], [x + w * .28, y + h * .31]); };
const chair = (c: Ctx, x: number, y: number, r: number, col = DOT): void => { slab(c, x - r * .7, y - r * 1.5, r * .4, r * 1.6, r * .15, col); slab(c, x - r * .7, y - r * .15, r * 1.6, r * .45, r * .15, col); slab(c, x + r * .1, y + r * .3, r * .25, r * .7, r * .05, '#8a96a8'); oval(c, x + r * .22, y + r * 1.05, r * .7, r * .16, '#5a6a7c'); };
const mirrorGlass = (c: Ctx, x: number, y: number, w: number, h: number, dirty: boolean): void => { frame(c, x, y, w, h); if (dirty) for (const [dx, dy, r] of [[.3, .5, .16], [.66, .32, .12], [.56, .72, .19], [.26, .22, .08]] as const) oval(c, x + w * dx, y + h * dy, w * r, h * r * .6, '#a89c88'); };
const hook = (c: Ctx, x: number, y: number, r: number): void => { line(c, '#8a96a8', r * .18, [x, y - r], [x, y], [x + r * .35, y + r * .15], [x + r * .45, y - r * .2]); };

/** A dress stand: a shape with the part it waits for painted bright and ringed, and, once it is done, what was put there. */
const stand = (part: Part, on: boolean): THREE.Group => scene(`vtuf${part}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => {
  fill(c, w, h, on ? '#fff0d0' : '#ffffff'); const x = w * .5, form = '#8a86a0', lit = (p: Part): string => !on && p === part ? '#f28c28' : form;
  for (const s of [-1, 1]) { line(c, lit('feet'), h * .07, [x + s * h * .08, h * .66], [x + s * h * .09, h * .88]); oval(c, x + s * h * .12, h * .9, h * .08, h * .04, lit('feet')); }
  poly(c, lit('body'), [x - h * .22, h * .39], [x + h * .22, h * .39], [x + h * .13, h * .68], [x - h * .13, h * .68]);
  dot(c, x, h * .22, h * .15, form);
  if (!on) {
    if (part === 'head') { c.fillStyle = lit('head'); c.beginPath(); c.arc(x, h * .22, h * .15, Math.PI, 0); c.fill(); }
    if (part === 'face') oval(c, x, h * .24, h * .12, h * .06, lit('face'));
    for (const s of [-1, 1]) dot(c, x + s * h * .055, h * .235, h * .022, INK);
    const at: Record<Part, [number, number, number]> = { head: [.09, .22, .09], face: [.235, .2, .09], body: [.53, .31, .2], feet: [.88, .24, .11] }, [y, rx, ry] = at[part];
    c.strokeStyle = DOT; c.lineWidth = h * .035; c.beginPath(); c.ellipse(x, h * y, h * rx, h * ry, 0, 0, 7); c.stroke();
    return;
  }
  for (const s of [-1, 1]) dot(c, x + s * h * .055, h * .235, h * .022, INK);
  if (part === 'head') hat(c, x, h * .13, h * .15); else if (part === 'face') specs(c, x, h * .23, h * .09); else if (part === 'body') { sweater(c, x, h * .53, h * .19); coat(c, w * .82, h * .5, h * .2); } else { for (const s of [-1, 1]) { sock(c, x + s * h * .1, h * .76, h * .11); shoe(c, x + s * h * .13, h * .89, h * .1); } }
});
/** A coat that faces us, on somebody: mirrored, it is seen in a glass from behind the one who wears it. left: the fish is on the wearer's left. */
const worn = (left: boolean, mirrored: boolean): THREE.Group => scene(`vtufw${left}${mirrored}`, WOODEN, mirrored ? C.gold : STEEL, (c, w, h) => {
  fill(c, w, h, mirrored ? '#efe6f6' : '#fff6e4');
  /* Somebody who faces us has their left on our right. In a mirror, seen from behind them, their left stays on our left. */
  const side: -1 | 1 = left !== mirrored ? 1 : -1;
  if (mirrored) frame(c, w * .2, h * .04, w * .6, h * .92);
  face(c, w * .5, h * .24, h * .11, NAVY, INK); glad(c, w * .5, h * .24, h * .11); coat(c, w * .5, h * .61, h * .26, NAVY, side);
  if (mirrored) { dot(c, w * .13, h * .66, h * .12, DIM); slab(c, w * .02, h * .76, h * .34, h * .24, h * .1, DIM); }
});
/** A fabric order: the cloth, and what a scale says of it where that matters. */
const order = (key: string, draw: (c: Ctx, w: number, h: number) => void) => (): THREE.Group => scene('vtufseq' + key, WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); draw(c, w, h); });
/** A thread from side to side, so thick. */
const thread = (c: Ctx, w: number, y: number, t: number, col: string): void => { c.strokeStyle = col; c.lineWidth = t; c.lineCap = 'round'; c.beginPath(); c.moveTo(w * .08, y); c.bezierCurveTo(w * .35, y - w * .14, w * .65, y + w * .14, w * .92, y); c.stroke(); };
const needle = (c: Ctx, x: number, y: number, r: number): void => { line(c, '#8a96a8', r * .12, [x, y - r], [x, y + r]); c.strokeStyle = '#8a96a8'; c.lineWidth = r * .08; c.beginPath(); c.ellipse(x, y - r, r * .1, r * .24, 0, 0, 7); c.stroke(); };
/** A corner of the shop: a chair, a hook, a mirror or a table, waiting or done. */
const corner = (k: Errand, on: boolean): THREE.Group => scene(`vtufc${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => {
  fill(c, w, h, on ? '#dff2ea' : '#ffffff');
  if (k === 'chair') { chair(c, w * .4, h * .66, h * .34, DOT); if (on) { face(c, w * .43, h * .26, h * .13, PAPER, '#5a3424'); glad(c, w * .43, h * .26, h * .13); slab(c, w * .31, h * .42, w * .26, h * .26, h * .06, '#e4eef8'); } scissors(c, w * .77, h * .34, h * .18); }
  else if (k === 'hook') { slab(c, w * .12, h * .1, w * .76, h * .09, h * .03, '#8a5a34'); hook(c, w * .5, h * .27, h * .16); if (on) coat(c, w * .5, h * .57, h * .28); else { coat(c, w * .5, h * .66, h * .22, '#b8c4dc'); arrow(c, DOT, h * .04, w * .82, h * .72, w * .82, h * .34); } }
  else if (k === 'glass') { mirrorGlass(c, w * .24, h * .07, w * .52, h * .86, !on); if (on) for (const [x, y] of [[.86, .2], [.13, .34], [.87, .66]] as const) mark(c, w * x, h * y, h * .08); else { slab(c, w * .66, h * .62, w * .3, h * .24, h * .06, SKY); } }
  else { slab(c, w * .06, h * .68, w * .88, h * .1, h * .02, '#8a5a34'); for (const x of [.16, .84]) slab(c, w * x - h * .035, h * .76, h * .07, h * .22, 0, '#8a5a34'); if (on) { face(c, w * .5, h * .3, h * .15, '#8a5fb0', INK); glad(c, w * .5, h * .3, h * .15); specs(c, w * .5, h * .32, h * .08); } else specs(c, w * .5, h * .54, h * .18, DOT); }
});
const MADE: Record<string, () => THREE.Group> = {
  ufwind: () => scene('vtufwind', GRASS, BLUE, (c, w, h) => { fill(c, w, h, '#d4e6f4'); body(c, w * .55, h * .36, h * .12, LEAF); hat(c, w * .55, h * .24, h * .12); line(c, SKIN, h * .045, [w * .62, h * .55], [w * .65, h * .3], [w * .58, h * .2]); for (const y of [.16, .42, .66]) { line(c, SKY, h * .03, [w * .06, h * y], [w * .2, h * (y - .03)], [w * .3, h * y]); } for (const [x, y] of [[.82, .34], [.88, .62], [.16, .8]]) oval(c, w * x, h * y, h * .05, h * .025, '#c98a3a'); }),
  ufsunhat: () => scene('vtufsunhat', GRASS, RED, (c, w, h) => { fill(c, w, h, '#cfeefb'); sun(c, w * .2, h * .26, h * .12); face(c, w * .62, h * .56, h * .2, SKY); glad(c, w * .62, h * .56, h * .2); hat(c, w * .62, h * .36, h * .22); }),
  ufglasses: () => scene('vtufglasses', TILE, C.gold, (c, w, h) => { fill(c, w, h, '#fff0d0'); face(c, w * .42, h * .46, h * .24, '#8a5fb0'); for (const s of [-1, 1]) dot(c, w * .42 + s * h * .08, h * .49, h * .03, INK); oval(c, w * .42, h * .59, h * .04, h * .03, INK); specs(c, w * .42, h * .24, h * .09); text(c, '?', w * .8, h * .34, h * .4, DOT); arrow(c, DOT, h * .025, w * .77, h * .7, w * .62, h * .84); }),
  ufsweater: () => scene('vtufsweater', WOODEN, BLUE, (c, w, h) => { fill(c, w, h, '#e6f2fb'); sweater(c, w * .56, h * .52, h * .34); for (const [x, y, r] of [[.14, .2, .08], [.2, .62, .06], [.9, .24, .06], [.88, .74, .08]] as const) snow(c, w * x, h * y, h * r); }),
  ufcoat: () => scene('vtufcoat', TILE, BLUE, (c, w, h) => { fill(c, w, h, '#dfeaf6'); coat(c, w * .5, h * .5, h * .36); for (const [x, y, r] of [[.14, .22, .07], [.18, .66, .09], [.86, .3, .09], [.84, .76, .06]] as const) snow(c, w * x, h * y, h * r); }),
  ufsocks: () => scene('vtufsocks', WOODEN, GREEN, (c, w, h) => { fill(c, w, h, '#8fb8a8'); sock(c, w * .3, h * .5, h * .3); sock(c, w * .62, h * .5, h * .3); }),
  ufleather: () => scene('vtufleather', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff0d0'); shoe(c, w * .34, h * .46, h * .22); shoe(c, w * .62, h * .68, h * .22); for (const [x, y] of [[.82, .24], [.16, .76]] as const) line(c, GOLD, h * .03, [w * x - h * .06, h * y], [w * x + h * .06, h * y]); }),
  ufslip: () => scene('vtufslip', FLAT, RED, (c, w, h) => { fill(c, w, h, '#ffe6ee'); hat(c, w * .48, h * .66, h * .3); specs(c, w * .48, h * .3, h * .14); text(c, '!?', w * .85, h * .3, h * .26, DOT); }),
  ufwearleft: () => worn(true, false), ufwearright: () => worn(false, false), ufglassleft: () => worn(true, true), ufglassright: () => worn(false, true),
  ufthick: () => scene('vtufthick', WOODEN, BLUE, (c, w, h) => { fill(c, w, h, '#e6f2fb'); coat(c, w * .5, h * .5, h * .34, WOOL, 0, .35); for (const [x, y, r] of [[.1, .2, .08], [.9, .22, .08], [.12, .76, .06], [.9, .72, .06]] as const) snow(c, w * x, h * y, h * r); }),
  ufcoarse: () => scene('vtufcoarse', WOODEN, RED, (c, w, h) => { fill(c, w, h, '#fff0d0'); thread(c, w, h * .56, h * .2, '#b07a4e'); for (let i = 0; i < 9; i++) line(c, '#7a4a2a', h * .012, [w * (.16 + i * .08), h * .48], [w * (.19 + i * .08), h * .64]); needle(c, w * .82, h * .22, h * .14); cross(c, w * .66, h * .22, h * .07); }),
  uffine: () => scene('vtuffine', WOODEN, GREEN, (c, w, h) => { fill(c, w, h, '#e4f6dc'); slab(c, w * .06, h * .2, w * .88, h * .68, h * .08, '#c98a4a'); for (let i = 0; i < 26; i++) { const x = w * (.18 + (i % 9) * .045 + (i % 4) * .008), y = h * (.36 + (i / 9 | 0) * .15); line(c, '#ffe08a', h * .012, [x, y], [x + w * .09, y + h * ((i % 5) - 2) * .02]); } oval(c, w * .76, h * .5, h * .14, h * .11, '#d8b070'); poly(c, '#c8d0da', [w * .66, h * .7], [w * .86, h * .62], [w * .88, h * .72]); slab(c, w * .85, h * .63, w * .1, h * .09, h * .02, INK); }),
  ufshoesoff: () => scene('vtufshoesoff', TILE, C.gold, (c, w, h) => { fill(c, w, h, '#efe6f6'); slab(c, w * .58, h * .08, w * .34, h * .84, h * .02, '#8a5a34'); dot(c, w * .63, h * .52, h * .03, GOLD); slab(c, w * .5, h * .9, w * .5, h * .06, 0, '#8f3048'); shoe(c, w * .18, h * .84, h * .11); shoe(c, w * .4, h * .87, h * .11); body(c, w * .33, h * .26, h * .1, SKY); arrow(c, DOT, h * .025, w * .14, h * .56, w * .16, h * .72); }),
  ufbox: () => scene('vtufbox', GRASS, BLUE, (c, w, h) => { fill(c, w, h, '#cfeefb'); body(c, w * .35, h * .34, h * .11, '#f2a01c'); slab(c, w * .55, h * .12, w * .26, h * .28, h * .02, '#c98a4a'); slab(c, w * .66, h * .12, w * .04, h * .28, 0, '#e8cfa0'); line(c, SKIN, h * .045, [w * .42, h * .52], [w * .56, h * .4]); oval(c, w * .86, h * .66, h * .04, h * .12, '#ffffff'); line(c, '#8a96a8', h * .012, [w * .86, h * .52], [w * .86, h * .8]); }),
  ufglance: () => scene('vtufglance', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); frame(c, w * .56, h * .08, w * .34, h * .84); face(c, w * .73, h * .34, h * .11, LEAF, INK); glad(c, w * .73, h * .34, h * .11); body(c, w * .27, h * .34, h * .11, LEAF); }),
  ufhappy: () => scene('vtufhappy', GRASS, RED, (c, w, h) => { fill(c, w, h, '#ffe6ee'); face(c, w * .36, h * .46, h * .25, '#f2a01c'); glad(c, w * .36, h * .46, h * .25); for (const s of [-1, 1]) oval(c, w * .36 + s * h * .15, h * .53, h * .04, h * .025, '#ff9a8a'); slab(c, w * .64, h * .14, w * .3, h * .24, h * .04, '#ffffff'); line(c, SKY, h * .018, [w * .66, h * .17], [w * .79, h * .28], [w * .92, h * .17]); text(c, '?', w * .79, h * .66, h * .34, DOT); }),
  ufseqa: order('a', (c, w, h) => { sweater(c, w * .38, h * .52, h * .34); for (let i = 0; i < 6; i++) slab(c, w * .72, h * (.24 + i * .085), w * .2, h * .06, h * .02, i % 2 ? WOOL : '#a83a2c'); }),
  ufseqb: order('b', (c, w, h) => { thread(c, w, h * .52, h * .22, '#b07a4e'); needle(c, w * .5, h * .18, h * .1); }),
  ufseqc: order('c', (c, w, h) => { thread(c, w, h * .56, h * .014, DOT); needle(c, w * .9, h * .46, h * .16); }),
  ufseqd: order('d', (c, w, h) => { coat(c, w * .3, h * .5, h * .33, LEAF, 0, .35); slab(c, w * .58, h * .66, w * .36, h * .24, h * .04, '#8a96a8'); slab(c, w * .62, h * .71, w * .28, h * .14, h * .02, '#22303a'); text(c, '200 g', w * .76, h * .79, h * .11, '#a8f0b0'); oval(c, w * .76, h * .36, h * .04, h * .13, '#ffffff'); line(c, '#8a96a8', h * .012, [w * .76, h * .2], [w * .76, h * .52]); }),
  ufhook: () => scene('vtufhook', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#d9cfe6'); frame(c, w * .24, h * .1, w * .52, h * .82); hook(c, w * .5, h * .2, h * .12); coat(c, w * .5, h * .56, h * .3, '#7a6a58', 0, .2); poly(c, GOLD, [w * .56, h * .9], [w * .66, h * .84], [w * .66, h * .96]); }),
  ufbadge: () => scene('vtufbadge', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#d9cfe6'); frame(c, w * .24, h * .1, w * .52, h * .82); dot(c, w * .5, h * .52, h * .24, '#8a5a34'); dot(c, w * .5, h * .52, h * .21, PAPER); fish(c, w * .5, h * .52, h * .16, DOT); for (const [x, y] of [[.3, .26], [.72, .34], [.34, .78]] as const) mark(c, w * x, h * y, h * .05); }),
  uftangle: () => scene('vtuftangle', FLAT, RED, (c, w, h) => { fill(c, w, h, '#ffe6ee'); for (let i = 0; i < 7; i++) { c.strokeStyle = [DOT, SKY, LEAF, GOLD][i % 4]; c.lineWidth = h * .025; c.beginPath(); c.ellipse(w * (.42 + (i % 3) * .08), h * (.46 + (i % 2) * .1), h * .28, h * .13, i * .9, 0, 7); c.stroke(); } text(c, '!?', w * .86, h * .24, h * .24, DOT); }),
  ufsuit: () => scene('vtufsuit', WOODEN, BLUE, (c, w, h) => { fill(c, w, h, '#efe6f6'); body(c, w * .5, h * .24, h * .13, LEATHER, '#5a3424'); poly(c, '#ffffff', [w * .5 - h * .08, h * .37], [w * .5 + h * .08, h * .37], [w * .5, h * .56]); poly(c, DOT, [w * .5, h * .4], [w * .5 + h * .03, h * .5], [w * .5, h * .58], [w * .5 - h * .03, h * .5]); for (const [x, y] of [[.22, .24], [.78, .3], [.8, .7]] as const) mark(c, w * x, h * y, h * .06); }),
  ufgirl: () => scene('vtufgirl', GRASS, RED, (c, w, h) => { fill(c, w, h, '#e4f6dc'); slab(c, w * .08, h * .14, w * .3, h * .78, h * .02, '#8a5a34'); dot(c, w * .33, h * .55, h * .03, GOLD); body(c, w * .62, h * .3, h * .12, '#8a5fb0'); for (const s of [-1, 1]) dot(c, w * .62 + s * h * .13, h * .28, h * .055, INK); text(c, '♪', w * .84, h * .26, h * .24, DOT); }),
  ufhelper: () => scene('vtufhelper', GRASS, GREEN, (c, w, h) => { fill(c, w, h, '#cfeefb'); body(c, w * .3, h * .24, h * .12, SKY, '#5a3424'); slab(c, w * .4, h * .46, w * .2, h * .22, h * .02, '#c98a4a'); line(c, SKIN, h * .045, [w * .34, h * .5], [w * .46, h * .55]); body(c, w * .76, h * .32, h * .1, '#8a5fb0', '#c9c6d2'); text(c, '♥', w * .56, h * .24, h * .2, '#ff7a9a'); }),
  uflonghair: () => scene('vtuflonghair', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff0d0'); slab(c, w * .26, h * .28, h * .5, h * .66, h * .18, '#5a3424'); face(c, w * .26 + h * .25, h * .32, h * .19, SKY, '#5a3424'); glad(c, w * .26 + h * .25, h * .32, h * .19); scissors(c, w * .76, h * .52, h * .15); line(c, DOT, h * .014, [w * .18, h * .7], [w * .72, h * .7]); }),
  ufhanger: () => scene('vtufhanger', WOODEN, GREEN, (c, w, h) => { fill(c, w, h, '#e4f6dc'); slab(c, w * .54, h * .06, w * .34, h * .9, h * .02, '#8a5a34'); dot(c, w * .6, h * .52, h * .03, GOLD); line(c, '#5a3424', h * .035, [w * .28, h * .2], [w * .28, h * .94]); hook(c, w * .28, h * .24, h * .08); coat(c, w * .28, h * .52, h * .22); }),
  ufwipe: () => scene('vtufwipe', WOODEN, BLUE, (c, w, h) => { fill(c, w, h, '#e6f2fb'); slab(c, w * .06, h * .56, w * .88, h * .14, h * .03, '#c98a4a'); for (const x of [.12, .84]) slab(c, w * x, h * .68, w * .04, h * .26, 0, '#8a5a34'); slab(c, w * .5, h * .44, w * .2, h * .13, h * .05, SKY); dot(c, w * .63, h * .4, h * .07, SKIN); line(c, SKIN, h * .07, [w * .63, h * .4], [w * .8, h * .14]); for (const [x, y] of [[.16, .46], [.3, .36], [.4, .5]] as const) mark(c, w * x, h * y, h * .05); }),
  ufthree: () => scene('vtufthree', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#dff2ea'); dot(c, w * .5, h * .5, h * .46, '#8a5a34'); dot(c, w * .5, h * .5, h * .42, PAPER); fish(c, w * .5, h * .25, h * .2, DOT); fish(c, w * .5, h * .51, h * .16, SKY); fish(c, w * .5, h * .75, h * .12, LEAF, true); }),
  ufinside: () => scene('vtufinside', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#ead9c4'); coat(c, w * .5, h * .52, h * .38, '#7a6a58'); poly(c, '#d8b890', [w * .5, h * .34], [w * .72, h * .28], [w * .66, h * .84], [w * .5, h * .9]); slab(c, w * .47, h * .48, w * .3, h * .2, h * .02, PAPER); text(c, '小满', w * .62, h * .55, h * .09, INK); text(c, '奶奶', w * .62, h * .64, h * .09, DOT); }),
  ufmirror: () => scene('vtufmirror', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#d9cfe6'); frame(c, w * .1, h * .07, w * .8, h * .86); for (const [x, col] of [[.27, NAVY], [.5, LEAF], [.73, WOOL]] as const) { hook(c, w * x, h * .22, h * .08); coat(c, w * x, h * .54, h * .2, col, 1); } text(c, '?', w * .5, h * .86, h * .14, DOT); }),
};
/** One of the things of the uniform shop, or nothing if it is not one of them. */
export function uniformProp(what: string): THREE.Group | null {
  const made = MADE[what]; if (made) return made();
  const b = /^uf([ql])(?:(head|face|body|feet)|(chair|hook|glass|table))$/.exec(what); if (!b) return null;
  const on = b[1] === 'l'; return b[2] ? stand(b[2] as Part, on) : corner(b[3] as Errand, on);
}
