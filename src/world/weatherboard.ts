// What hangs on the nurse's weather board in Stage 84 (design/stage-84-plan.md): a paper puppet, two temperature charts, the slips of a checkup and the old radio of the exercise hall.
// The meadow's own code (src/world/picnic.ts) puts it all out; the clinic is the place 'ward' there, and the exercise hall 'gym'.
import * as THREE from 'three';
import { fill, scene } from './breakfast';
import { foot, text } from './journey';
import { arrow, dot } from './lastbus';
import { C, G, M, ball, box, tube } from './models';
import { customer, glad, slab } from './prices';
import { line } from './tally';

/** A part of the puppet, asked for by ear. */
type Part = 'nose' | 'arm' | 'belly' | 'skin';
/** A report that somebody gives in their own words: how much it hurts, and where. */
type Quote = 'little' | 'much' | 'belly' | 'arm';
/** nbnose to nbunbear: a picture for each sentence. qp…, lp…: the puppet with one part marked, grey; and the same, found. qq…, lq…: a report in the same way.
 *  seq…: a small scene with one word missing under it. say…: a way to fill in the two charts. puppet, twonose, radio, riverside, charts: the things themselves. */
export type WeatherboardProp = `nb${'nose' | 'arm' | 'skin' | 'body' | 'belly' | 'blood' | 'heart' | 'temp' | 'check' | 'doctor' | 'nurse' | 'shot' | 'cough' | 'night' | 'head' | 'pain' | 'unwell' | 'hurt' | 'serious' | 'unbear'
  | `${'q' | 'l'}p${Part}` | `${'q' | 'l'}q${Quote}` | `seq${'body' | 'air' | 'year' | 'belly' | 'smog' | 'summer' | 'foot'}` | `say${'swap' | 'same' | 'right'}` | 'puppet' | 'twonose' | 'radio' | 'riverside' | 'charts'}`;

const WOODEN = 0xd0a874, FLAT = 0xa8a4b0, STEEL = 0xb8c2cc, WHITE3 = 0xfbf7ec;
type Ctx = CanvasRenderingContext2D;
const INK = '#3a2430', RED = '#d8342b', LEAF = '#2f9a4a', DIM = '#4c4860', PALE = '#f4f2f8', GOLD = '#f2b52a', SKY = '#2f78c4', ROSE = '#d85a8a', WHITE = '#ffffff', MINT = '#d8f2e6', SKIN = '#f6cda4', PAPER = '#f2dfb6', BROWN = '#8a5a34', NIGHT = '#26305c', GREY = '#8a96b0', STEELY = '#5a6478';

// ---- Small painted things -----------------------------------------------------------------------------------------------------------------
const who = (c: Ctx, x: number, y: number, r: number, coat = SKY, hair = INK): void => { customer(c, x, y, r, coat, hair); glad(c, x, y, r); };
/** Somebody who does not feel well: brows up in the middle, and a mouth that turns down. */
const poorly = (c: Ctx, x: number, y: number, r: number, coat = SKY, hair = INK): void => { customer(c, x, y, r, coat, hair); for (const s of [-1, 1]) { dot(c, x + s * r * .32, y + r * .14, r * .11, INK); line(c, INK, r * .1, [x + s * r * .55, y - r * .06], [x + s * r * .16, y - r * .2]); } line(c, INK, r * .12, [x - r * .28, y + r * .62], [x, y + r * .46], [x + r * .28, y + r * .62]); };
/** A red star that shows where it hurts; more points for more pain. */
const ache = (c: Ctx, x: number, y: number, r: number, col = RED): void => { for (let i = 0; i < 8; i++) { const a = i * .785; line(c, col, r * .22, [x + Math.cos(a) * r * .35, y + Math.sin(a) * r * .35], [x + Math.cos(a) * r, y + Math.sin(a) * r]); } dot(c, x, y, r * .3, GOLD); };
const drop = (c: Ctx, x: number, y: number, r: number, col = SKY): void => { dot(c, x, y, r, col); c.fillStyle = col; c.beginPath(); c.moveTo(x - r * .9, y - r * .4); c.lineTo(x, y - r * 2.2); c.lineTo(x + r * .9, y - r * .4); c.fill(); };
const bubble = (c: Ctx, x: number, y: number, w: number, h: number, say: string, col = INK, tip = -1): void => { slab(c, x, y, w, h, h * .3, WHITE); c.fillStyle = WHITE; c.beginPath(); c.moveTo(x + w * (.5 + tip * .28), y + h * .9); c.lineTo(x + w * (.5 + tip * .44), y + h * 1.3); c.lineTo(x + w * (.5 + tip * .08), y + h * .9); c.fill(); text(c, say, x + w / 2, y + h * .54, Math.min(h * .62, w / Math.max(1, [...say].length) * .86), col); };
/** A thermometer standing up, red up to here. */
const thermo = (c: Ctx, x: number, y: number, h: number, up = .6, on = true): void => { const w = h * .14; slab(c, x - w / 2, y, w, h, w / 2, WHITE); slab(c, x - w * .2, y + h * (1 - up), w * .4, h * up, w * .2, on ? RED : DIM); dot(c, x, y + h, w * .85, WHITE); dot(c, x, y + h, w * .58, on ? RED : DIM); for (let i = 1; i < 6; i++) line(c, STEELY, h * .012, [x + w * .5, y + h * i / 7], [x + w * .9, y + h * i / 7]); };
const sun = (c: Ctx, x: number, y: number, r: number): void => { dot(c, x, y, r, GOLD); for (let i = 0; i < 8; i++) { const a = i * .785; line(c, GOLD, r * .2, [x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3], [x + Math.cos(a) * r * 1.7, y + Math.sin(a) * r * 1.7]); } };
const moon = (c: Ctx, x: number, y: number, r: number, sky: string): void => { dot(c, x, y, r, '#f6e08a'); dot(c, x + r * .5, y - r * .25, r * .85, sky); };
const cloud = (c: Ctx, x: number, y: number, r: number, col = GREY): void => { for (const [dx, dy, k] of [[-.9, .2, .7], [0, -.1, 1], [.9, .2, .75]] as const) dot(c, x + dx * r, y + dy * r, r * k, col); };
const house = (c: Ctx, x: number, y: number, w: number, h: number, roof = RED): void => { c.fillStyle = roof; c.beginPath(); c.moveTo(x - w * .1, y + h * .4); c.lineTo(x + w / 2, y); c.lineTo(x + w * 1.1, y + h * .4); c.fill(); slab(c, x, y + h * .38, w, h * .62, 0, '#f6e2c0'); slab(c, x + w * .36, y + h * .62, w * .28, h * .38, 0, BROWN); };
const nurse = (c: Ctx, x: number, y: number, r: number): void => { who(c, x, y, r, '#8fd0b8', '#5a3424'); slab(c, x - r * .75, y - r * 1.45, r * 1.5, r * .55, r * .18, WHITE); line(c, LEAF, r * .16, [x - r * .2, y - r * 1.18], [x + r * .2, y - r * 1.18]); line(c, LEAF, r * .16, [x, y - r * 1.38], [x, y - r * .98]); };
const doctor = (c: Ctx, x: number, y: number, r: number): void => { who(c, x, y, r, WHITE, '#2a2024'); line(c, STEELY, r * .14, [x - r * .7, y + r * 1.3], [x - r * .2, y + r * 2.1], [x + r * .3, y + r * 2.1]); dot(c, x + r * .45, y + r * 2.1, r * .24, STEELY); };

// ---- The puppet and what it says ----------------------------------------------------------------------------------------------------------
/** A paper puppet: a head, a body and jointed limbs, pinned with brass. noses: how many noses it has. mark: the part with a ring round it. */
function puppet(c: Ctx, x: number, y: number, h: number, mark?: Part, noses = 1, on = true): void {
  const paper = on ? PAPER : PALE, edge = on ? BROWN : DIM, r = h * .14, neck = y + r * 2;
  for (const s of [-1, 1]) { line(c, edge, h * .085, [x + s * h * .07, neck + h * .34], [x + s * h * .13, neck + h * .66]); line(c, paper, h * .06, [x + s * h * .07, neck + h * .34], [x + s * h * .13, neck + h * .66]); line(c, edge, h * .075, [x + s * h * .11, neck + h * .06], [x + s * h * .27, neck + h * .2], [x + s * h * .33, neck + h * .38]); line(c, paper, h * .05, [x + s * h * .11, neck + h * .06], [x + s * h * .27, neck + h * .2], [x + s * h * .33, neck + h * .38]); }
  slab(c, x - h * .13, neck - h * .02, h * .26, h * .4, h * .07, edge); slab(c, x - h * .115, neck - h * .005, h * .23, h * .37, h * .06, paper);
  for (const [px, py] of [[-.11, .06], [.11, .06], [-.07, .34], [.07, .34]]) dot(c, x + h * px, neck + h * py, h * .016, GOLD);
  dot(c, x, y + r, r * 1.08, edge); dot(c, x, y + r, r, paper); for (const s of [-1, 1]) dot(c, x + s * r * .36, y + r * .72, r * .11, INK); line(c, INK, r * .1, [x - r * .3, y + r * 1.55], [x, y + r * 1.66], [x + r * .3, y + r * 1.55]);
  for (let i = 0; i < noses; i++) dot(c, x + (noses > 1 ? (i - .5) * r * .55 : 0), y + r * 1.14, r * .2, on ? RED : DIM);
  if (!mark) return;
  const [mx, my, mr] = mark === 'nose' ? [0, r * 1.14, r * .5] : mark === 'arm' ? [-h * .27, r * 2 + h * .2, h * .11] : mark === 'belly' ? [0, r * 2 + h * .24, h * .11] : [h * .27, r * 2 + h * .2, h * .08];
  if (mark === 'skin') { for (const [dx, dy] of [[-.3, .24], [-.26, .2], [-.22, .16], [-.28, .28], [-.2, .22]]) dot(c, x - h * dx, neck + h * dy, h * .013, on ? ROSE : DIM); }
  c.strokeStyle = on ? SKY : DIM; c.lineWidth = h * .028; c.beginPath(); c.arc(x + mx, y + my, mr, 0, 7); c.stroke();
}
const mark = (k: Part, on: boolean): THREE.Group => scene(`vtnbp${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => { fill(c, w, h, on ? '#fff0d0' : '#eceaf2'); puppet(c, w * .5, h * .06, h * .9, k, 1, on); });
/** What somebody reports: who, where it hurts and how much. One small star is a little, and three large ones a lot. */
const quote = (k: Quote, on: boolean): THREE.Group => scene(`vtnbq${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => {
  fill(c, w, h, on ? '#fff0d0' : '#eceaf2'); const red = on ? RED : DIM;
  poorly(c, w * .32, h * .34, h * .16, on ? SKY : DIM, on ? INK : DIM);
  if (k === 'little') ache(c, w * .68, h * .26, h * .09, red);
  if (k === 'much') for (const [x, y] of [[.64, .22], [.83, .36], [.68, .54]]) ache(c, w * x, h * y, h * .14, red);
  if (k === 'belly') { ache(c, w * .32, h * .76, h * .13, red); ache(c, w * .72, h * .5, h * .11, red); ache(c, w * .72, h * .76, h * .11, red); }
  if (k === 'arm') { line(c, on ? SKIN : DIM, h * .11, [w * .5, h * .72], [w * .86, h * .5]); slab(c, w * .6, h * .55, w * .14, h * .12, 3, WHITE); ache(c, w * .72, h * .34, h * .11, red); }
});

// ---- The pictures, one for each sentence ---------------------------------------------------------------------------------------------------
const small = (k: string, draw: (c: Ctx, w: number, h: number) => void) => (): THREE.Group => scene('vtnbseq' + k, WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); draw(c, w, h); });
const picture = (k: string, back: string, draw: (c: Ctx, w: number, h: number) => void) => (): THREE.Group => scene('vtnb' + k, WOODEN, C.gold, (c, w, h) => { fill(c, w, h, back); draw(c, w, h); });
/** A chart on the wall: a house with a thermometer for the weather, or a bed for somebody's body. */
const chart = (c: Ctx, w: number, h: number, i: number, body: boolean, num: string): void => { const x = w * (.05 + i * .47), W = w * .43; slab(c, x, h * .08, W, h * .84, 6, WHITE); slab(c, x, h * .08, W, h * .2, 6, i ? SKY : LEAF);
  if (body) who(c, x + W * .3, h * .5, h * .1, ROSE); else { sun(c, x + W * .28, h * .42, h * .07); house(c, x + W * .12, h * .55, W * .34, h * .3); } thermo(c, x + W * .74, h * .34, h * .42, body ? .72 : .66); text(c, num, x + W / 2, h * .18, h * .15, WHITE); };
const way = (k: 'swap' | 'same' | 'right'): THREE.Group => scene('vtnbsay' + k, WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#eaf4ee'); chart(c, w, h, 0, true, k === 'swap' ? '35°' : '37°'); chart(c, w, h, 1, k === 'same', k === 'swap' ? '37°' : '35°'); });

const MADE: Record<WeatherboardProp, () => THREE.Group> = {
  nbnose: picture('nose', MINT, (c, w, h) => { poorly(c, w * .5, h * .44, h * .26, SKY); dot(c, w * .5, h * .53, h * .075, RED); drop(c, w * .66, h * .62, h * .035); slab(c, w * .68, h * .68, w * .2, h * .18, 3, WHITE); }),
  nbarm: picture('arm', MINT, (c, w, h) => { poorly(c, w * .7, h * .34, h * .16, LEAF); line(c, SKIN, h * .11, [w * .58, h * .68], [w * .38, h * .58], [w * .2, h * .3]); ache(c, w * .38, h * .58, h * .13); dot(c, w * .16, h * .2, h * .08, GOLD); }),
  nbskin: picture('skin', '#e4f1fb', (c, w, h) => { who(c, w * .34, h * .42, h * .2, ROSE, BROWN); slab(c, w * .64, h * .28, w * .2, h * .56, h * .08, SKY); slab(c, w * .69, h * .18, w * .1, h * .12, 3, WHITE); for (const [x, y] of [[.14, .2], [.88, .22], [.9, .6]]) drop(c, w * x, h * y, h * .045); }),
  nbbody: picture('body', '#fff0d0', (c, w, h) => { sun(c, w * .84, h * .2, h * .08); who(c, w * .45, h * .3, h * .15, RED); line(c, INK, h * .06, [w * .45, h * .72], [w * .3, h * .9]); line(c, INK, h * .06, [w * .45, h * .72], [w * .62, h * .84]); for (const [x, y] of [[.3, .24], [.6, .2], [.24, .52], [.66, .5], [.32, .74], [.62, .68]]) drop(c, w * x, h * y, h * .035); }),
  nbbelly: picture('belly', '#fdeee2', (c, w, h) => { who(c, w * .3, h * .32, h * .17, GOLD); dot(c, w * .3, h * .7, h * .07, WHITE); text(c, '…', w * .3, h * .7, h * .12, INK); slab(c, w * .56, h * .7, w * .34, h * .05, 2, BROWN); c.fillStyle = WHITE; c.beginPath(); c.arc(w * .73, h * .58, h * .15, 0, Math.PI); c.fill(); dot(c, w * .73, h * .57, h * .025, LEAF); }),
  nbblood: picture('blood', '#fdeee2', (c, w, h) => { line(c, SKIN, h * .24, [w * .08, h * .5], [w * .56, h * .5]); dot(c, w * .6, h * .5, h * .15, SKIN); for (const dy of [-.09, 0, .09]) line(c, SKIN, h * .07, [w * .62, h * (.5 + dy)], [w * .86, h * (.5 + dy)]); line(c, RED, h * .04, [w * .52, h * .46], [w * .68, h * .52]); drop(c, w * .6, h * .76, h * .045, RED); drop(c, w * .64, h * .9, h * .03, RED); }),
  nbheart: picture('heart', '#fde4ee', (c, w, h) => { who(c, w * .26, h * .36, h * .17, ROSE, BROWN); who(c, w * .8, h * .56, h * .11, SKY); for (const s of [-1, 1]) dot(c, w * .53 + s * h * .09, h * .3, h * .11, RED); c.fillStyle = RED; c.beginPath(); c.moveTo(w * .53 - h * .19, h * .34); c.lineTo(w * .53, h * .62); c.lineTo(w * .53 + h * .19, h * .34); c.fill(); arrow(c, LEAF, h * .05, w * .53, h * .68, w * .53, h * .9); }),
  nbtemp: picture('temp', MINT, (c, w, h) => { doctor(c, w * .22, h * .32, h * .16); who(c, w * .78, h * .46, h * .13, GOLD); line(c, STEELY, h * .035, [w * .7, h * .56], [w * .5, h * .5]); thermo(c, w * .46, h * .16, h * .5, .7); }),
  nbcheck: picture('check', MINT, (c, w, h) => { who(c, w * .18, h * .44, h * .14, BROWN, GREY); who(c, w * .42, h * .48, h * .13, ROSE, GREY); slab(c, w * .6, h * .14, w * .32, h * .72, 5, WHITE); for (let i = 0; i < 4; i++) { line(c, STEELY, h * .025, [w * .66, h * (.3 + i * .14)], [w * .8, h * (.3 + i * .14)]); line(c, LEAF, h * .035, [w * .83, h * (.3 + i * .14)], [w * .855, h * (.33 + i * .14)], [w * .895, h * (.25 + i * .14)]); } }),
  nbdoctor: picture('doctor', '#e4f1fb', (c, w, h) => { doctor(c, w * .2, h * .36, h * .18); bubble(c, w * .4, h * .06, w * .5, h * .24, '…', INK, -1); slab(c, w * .46, h * .7, w * .46, h * .14, 3, SKY); slab(c, w * .5, h * .58, w * .14, h * .14, 6, WHITE); who(c, w * .57, h * .58, h * .09, GOLD); text(c, 'z z', w * .82, h * .52, h * .14, STEELY); }),
  nbnurse: picture('nurse', '#fde4ee', (c, w, h) => { nurse(c, w * .3, h * .36, h * .18); who(c, w * .74, h * .5, h * .13, SKY, GREY); for (const s of [-1, 1]) dot(c, w * .53 + s * h * .05, h * .24, h * .06, ROSE); c.fillStyle = ROSE; c.beginPath(); c.moveTo(w * .53 - h * .105, h * .26); c.lineTo(w * .53, h * .41); c.lineTo(w * .53 + h * .105, h * .26); c.fill(); }),
  nbshot: picture('shot', MINT, (c, w, h) => { poorly(c, w * .72, h * .4, h * .17, GOLD); thermo(c, w * .9, h * .08, h * .36, .8); line(c, STEELY, h * .02, [w * .3, h * .66], [w * .58, h * .74]); slab(c, w * .08, h * .56, w * .24, h * .14, 3, WHITE); slab(c, w * .1, h * .59, w * .15, h * .08, 2, SKY); line(c, STEELY, h * .05, [w * .08, h * .63], [w * .03, h * .63]); }),
  nbcough: picture('cough', '#fdeee2', (c, w, h) => { poorly(c, w * .3, h * .4, h * .2, SKY); for (const [x, y, r] of [[.55, .42, .07], [.66, .34, .09]] as const) cloud(c, w * x, h * y, h * r, '#c8ccd8'); text(c, '×2', w * .82, h * .66, h * .22, RED); }),
  nbnight: picture('night', NIGHT, (c, w, h) => { moon(c, w * .82, h * .22, h * .12, NIGHT); slab(c, w * .08, h * .68, w * .62, h * .18, 4, ROSE); who(c, w * .24, h * .5, h * .13, SKY); for (const [x, y] of [[.42, .42], [.52, .3], [.62, .2]]) cloud(c, w * x, h * y, h * .05, '#c8ccd8'); slab(c, w * .76, h * .6, w * .18, h * .26, 3, '#f6e2c0'); }),
  nbhead: picture('head', '#fdeee2', (c, w, h) => { moon(c, w * .84, h * .2, h * .09, '#fdeee2'); poorly(c, w * .42, h * .46, h * .24, GOLD); ache(c, w * .64, h * .26, h * .09); line(c, SKIN, h * .08, [w * .2, h * .82], [w * .26, h * .5]); }),
  nbpain: picture('pain', '#fdeee2', (c, w, h) => { poorly(c, w * .5, h * .26, h * .16, SKY); ache(c, w * .5, h * .68, h * .2); for (const s of [-1, 1]) line(c, SKIN, h * .08, [w * .5 + s * h * .36, h * .56], [w * .5 + s * h * .1, h * .72]); for (const x of [.14, .86]) text(c, '!', w * x, h * .34, h * .3, RED); }),
  nbunwell: picture('unwell', '#e4f1fb', (c, w, h) => { poorly(c, w * .46, h * .4, h * .23, LEAF); dot(c, w * .46, h * .48, h * .06, RED); slab(c, w * .34, h * .64, w * .24, h * .1, 5, RED); cloud(c, w * .76, h * .22, h * .1); for (let i = 0; i < 4; i++) line(c, SKY, h * .02, [w * (.68 + i * .06), h * .36], [w * (.66 + i * .06), h * .48]); }),
  nbhurt: picture('hurt', '#dff0d8', (c, w, h) => { slab(c, 0, h * .76, w, h * .24, 0, '#8fbc60'); poorly(c, w * .4, h * .4, h * .15, SKY); line(c, INK, h * .06, [w * .4, h * .76], [w * .62, h * .78]); ache(c, w * .64, h * .72, h * .1); dot(c, w * .84, h * .72, h * .09, WHITE); dot(c, w * .84, h * .72, h * .035, INK); }),
  nbserious: picture('serious', '#d8d4cc', (c, w, h) => { for (const [x, ht] of [[.12, .44], [.34, .58], [.66, .5]] as const) { slab(c, w * x, h * (.92 - ht), w * .14, h * ht, 2, STEELY); cloud(c, w * (x + .09), h * (.82 - ht), h * .09, '#6a6460'); } cloud(c, w * .5, h * .16, h * .13, '#8a8078'); arrow(c, RED, h * .05, w * .86, h * .7, w * .92, h * .2); }),
  nbunbear: picture('unbear', '#ffe3b0', (c, w, h) => { sun(c, w * .76, h * .28, h * .16); poorly(c, w * .34, h * .46, h * .2, RED); for (const [x, y] of [[.16, .3], [.52, .42], [.14, .62]]) drop(c, w * x, h * y, h * .04); line(c, BROWN, h * .03, [w * .5, h * .84], [w * .66, h * .66]); c.fillStyle = WHITE; c.beginPath(); c.arc(w * .72, h * .6, h * .13, 0, 7); c.fill(); }),
  nbqpnose: () => mark('nose', false), nblpnose: () => mark('nose', true), nbqparm: () => mark('arm', false), nblparm: () => mark('arm', true), nbqpbelly: () => mark('belly', false), nblpbelly: () => mark('belly', true), nbqpskin: () => mark('skin', false), nblpskin: () => mark('skin', true),
  nbqqlittle: () => quote('little', false), nblqlittle: () => quote('little', true), nbqqmuch: () => quote('much', false), nblqmuch: () => quote('much', true), nbqqbelly: () => quote('belly', false), nblqbelly: () => quote('belly', true), nbqqarm: () => quote('arm', false), nblqarm: () => quote('arm', true),
  nbseqbody: small('body', (c, w, h) => { doctor(c, w * .22, h * .36, h * .17); poorly(c, w * .76, h * .48, h * .14, GOLD); thermo(c, w * .52, h * .18, h * .52, .72); }),
  nbseqair: small('air', (c, w, h) => { sun(c, w * .22, h * .28, h * .13); house(c, w * .1, h * .56, w * .24, h * .34); slab(c, w * .5, h * .12, w * .36, h * .76, 6, BROWN); thermo(c, w * .68, h * .2, h * .54, .66); }),
  nbseqyear: small('year', (c, w, h) => { who(c, w * .18, h * .46, h * .14, BROWN, GREY); who(c, w * .4, h * .5, h * .13, ROSE, GREY); slab(c, w * .6, h * .16, w * .3, h * .66, 5, WHITE); slab(c, w * .6, h * .16, w * .3, h * .16, 5, RED); text(c, '1', w * .75, h * .58, h * .34, INK); arrow(c, LEAF, h * .05, w * .92, h * .72, w * .92, h * .3); }),
  nbseqbelly: small('belly', (c, w, h) => { poorly(c, w * .5, h * .28, h * .17, ROSE, BROWN); ache(c, w * .5, h * .7, h * .2); text(c, '!', w * .8, h * .4, h * .4, RED); }),
  nbseqsmog: small('smog', (c, w, h) => { for (const [x, ht] of [[.1, .4], [.38, .56], [.68, .46]] as const) { slab(c, w * x, h * (.9 - ht), w * .16, h * ht, 2, STEELY); cloud(c, w * (x + .1), h * (.8 - ht), h * .1, '#8a8078'); } arrow(c, RED, h * .05, w * .9, h * .66, w * .95, h * .16); }),
  nbseqsummer: small('summer', (c, w, h) => { sun(c, w * .72, h * .3, h * .18); poorly(c, w * .3, h * .46, h * .19, SKY); for (const [x, y] of [[.12, .28], [.48, .4], [.1, .6]]) drop(c, w * x, h * y, h * .04); }),
  nbseqfoot: small('foot', (c, w, h) => { slab(c, 0, h * .78, w, h * .22, 0, '#8fbc60'); poorly(c, w * .36, h * .4, h * .15, RED); line(c, INK, h * .06, [w * .36, h * .76], [w * .6, h * .8]); ache(c, w * .62, h * .74, h * .1); dot(c, w * .82, h * .72, h * .09, WHITE); dot(c, w * .82, h * .72, h * .035, INK); }),
  nbsayswap: () => way('swap'), nbsaysame: () => way('same'), nbsayright: () => way('right'),
  // The paper puppet itself, on a stick.
  nbpuppet: () => scene('vtnbpuppet', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#e4f1ea'); puppet(c, w * .5, h * .06, h * .9); }),
  nbtwonose: () => scene('vtnbtwonose', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fdeee2'); puppet(c, w * .42, h * .06, h * .9, undefined, 2); text(c, '?!', w * .8, h * .34, h * .3, RED); }),
  // The village as the nurse's list has it: the houses by the river have no tick.
  nbriverside: () => scene('vtnbriverside', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#dff0d8'); slab(c, 0, h * .68, w, h * .32, 0, '#5ab4e8'); for (const [i, x] of [.06, .3, .54, .78].entries()) house(c, w * x, h * (i % 2 ? .42 : .48), w * .15, h * .26); for (const [x, y] of [[.1, .12], [.36, .08]]) { slab(c, w * x, h * y, w * .16, h * .2, 4, WHITE); line(c, LEAF, h * .045, [w * (x + .035), h * (y + .11)], [w * (x + .07), h * (y + .16)], [w * (x + .13), h * (y + .05)]); } for (const x of [.58, .84]) text(c, '?', w * x, h * .24, h * .26, RED); }),
  nbcharts: () => scene('vtnbcharts', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#eaf4ee'); chart(c, w, h, 0, true, '?'); chart(c, w, h, 1, false, '?'); }),
  // The old radio relay of the exercise hall, on its stool, its red lamp still on.
  nbradio: () => { const g = new THREE.Group(); foot(g, .8); for (const s of [-1, 1]) M(g, tube(.05, .06, .6, 8), C.wood, s * .5, .36, 0); M(g, box(1.6, .1, .8), C.wood, 0, .68, 0); M(g, box(1.45, .92, .6), 0x3a5a6a, 0, 1.2, 0); M(g, box(.62, .62, .04), 0x2a2432, -.34, 1.2, .31); for (let i = 0; i < 5; i++) M(g, box(.58, .03, .03), STEEL, -.34, 1 + i * .1, .34); M(g, box(.56, .26, .04), WHITE3, .34, 1.4, .31); M(g, box(.02, .22, .03), 0xd64036, .4, 1.4, .34); for (const x of [.18, .5]) M(g, tube(.09, .09, .1, 16), 0x2a2432, x, 1.02, .33, Math.PI / 2); M(g, ball(.08, 12), 0xff4a3a, .58, 1.62, .3); const a = G(g, -.55, 1.66, 0); a.rotation.z = .4; M(a, tube(.018, .018, 1.1, 6), STEEL, 0, .55, 0); M(a, ball(.05, 8), STEEL, 0, 1.1, 0); return g; },
};
export const weatherboardProp = (k: string): THREE.Group | null => (MADE as Record<string, (() => THREE.Group) | undefined>)[k]?.() ?? null;
