// The two ends of a letter, painted (design/stage-94-plan.md): the old directory, the pictures of the sentences, the halves of the envelope, and who writes to whom.
// The meadow's own code (src/world/picnic.ts) puts them out, at the radio studio on the east bank ('quay') and by the village well ('portrait').
import * as THREE from 'three';
import { fill, scene } from './breakfast';
import { text } from './journey';
import { arrow, dot } from './lastbus';
import { C } from './models';
import { customer, glad, slab } from './prices';
import { line } from './tally';

/** A picture of a sentence, the three cards of the directory, the three replies, the halves of the envelope and the three ways of writing. */
export type BothEndsProp = `tl${'directory' | 'man' | 'male' | 'female' | 'gender' | 'nature' | 'shy' | 'temper' | 'spare' | 'cardlook' | 'cardright' | 'cardswap'
  | 'patient' | 'attitude' | 'friendly' | 'friend' | 'treasure' | 'close' | 'strange' | 'halves' | 'replyslow' | 'replycross' | 'replyoff' | 'well' | 'city' | 'sea' | 'hat' | 'joined'
  | 'mutual' | 'classmate' | 'other' | 'mood' | 'inner' | 'feel' | 'oneway' | 'both' | 'none' | 'letter'}`;

type Ctx = CanvasRenderingContext2D;
const INK = '#3a2430', RED = '#d8342b', LEAF = '#2f9a4a', PALE = '#f4f2f8', GOLD = '#f2b52a', SKY = '#2f78c4', ROSE = '#d85a8a', WHITE = '#ffffff', PAPER = '#f2dfb6', BROWN = '#8a5a34', GREY = '#8a96b0', STEELY = '#5a6478', SKIN = '#f6cda4';
const WOODEN = 0xd0a874;

const who = (c: Ctx, x: number, y: number, r: number, coat: string = SKY, hair = INK): void => { customer(c, x, y, r, coat, hair); glad(c, x, y, r); };
const card = (c: Ctx, x: number, y: number, w: number, h: number, col = WHITE): void => { slab(c, x, y, w, h, Math.min(w, h) * .08, col); };
const tick = (c: Ctx, x: number, y: number, s: number, col = LEAF): void => line(c, col, s * .28, [x - s * .5, y], [x - s * .1, y + s * .4], [x + s * .6, y - s * .4]);
const heart = (c: Ctx, x: number, y: number, s: number, col = RED): void => { dot(c, x - s * .45, y - s * .2, s * .55, col); dot(c, x + s * .45, y - s * .2, s * .55, col); c.fillStyle = col; c.beginPath(); c.moveTo(x - s * .96, y + s * .02); c.lineTo(x, y + s); c.lineTo(x + s * .96, y + s * .02); c.fill(); };
/** ♂ and ♀, drawn. */
const male = (c: Ctx, x: number, y: number, r: number, col = SKY): void => { c.strokeStyle = col; c.lineWidth = r * .32; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); arrow(c, col, r * .3, x + r * .7, y - r * .7, x + r * 1.7, y - r * 1.7); };
const female = (c: Ctx, x: number, y: number, r: number, col = ROSE): void => { c.strokeStyle = col; c.lineWidth = r * .32; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); line(c, col, r * .3, [x, y + r], [x, y + r * 2.2]); line(c, col, r * .3, [x - r * .55, y + r * 1.6], [x + r * .55, y + r * 1.6]); };
const envelope = (c: Ctx, x: number, y: number, w: number, h: number, col = PAPER): void => { card(c, x, y, w, h, col); line(c, BROWN, h * .07, [x, y], [x + w / 2, y + h * .58], [x + w, y]); };
/** A tree with a round top. */
const tree = (c: Ctx, x: number, y: number, r: number): void => { slab(c, x - r * .14, y, r * .28, r * 1.3, 2, BROWN); dot(c, x, y - r * .25, r, '#4a9a50'); dot(c, x - r * .7, y + r * .1, r * .65, '#5aaa58'); dot(c, x + r * .7, y + r * .05, r * .68, '#5aaa58'); };
const wellring = (c: Ctx, x: number, y: number, r: number): void => { slab(c, x - r, y, r * 2, r * .9, r * .12, GREY); for (let i = 0; i < 4; i++) line(c, STEELY, r * .05, [x - r + i * r * .5 + r * .25, y + r * .08], [x - r + i * r * .5 + r * .25, y + r * .82]); slab(c, x - r * .75, y - r * .08, r * 1.5, r * .22, r * .1, '#2a4a78'); line(c, BROWN, r * .14, [x - r * .9, y], [x - r * .9, y - r], [x + r * .9, y - r], [x + r * .9, y]); };

const picture = (k: string, back: string, draw: (c: Ctx, w: number, h: number) => void) => (): THREE.Group => scene('vtle' + k, WOODEN, C.gold, (c, w, h) => { fill(c, w, h, back); draw(c, w, h); });
/** A card of the directory: the same portrait on all three, and what is written beside it. */
const listing = (k: 'look' | 'right' | 'swap', back: string): (() => THREE.Group) => picture('card' + k, back, (c, w, h) => {
  card(c, w * .04, h * .08, w * .34, h * .84, PAPER);
  slab(c, w * .1, h * .22, w * .22, h * .42, h * .1, INK); who(c, w * .21, h * .34, h * .12, LEAF);
  card(c, w * .42, h * .08, w * .54, h * .84);
  if (k === 'look') female(c, w * .56, h * .26, h * .09); else male(c, w * .54, h * .3, h * .1);
  // The face that goes with the temper: a blush for the shy, a frown for the cross.
  dot(c, w * .83, h * .28, h * .14, SKIN); for (const s of [-1, 1]) dot(c, w * .83 + s * h * .045, h * .26, h * .016, INK);
  if (k === 'swap') { for (const s of [-1, 1]) line(c, INK, h * .022, [w * .83 + s * h * .08, h * .19], [w * .83 + s * h * .02, h * .23]); line(c, RED, h * .022, [w * .83 - h * .05, h * .355], [w * .83, h * .33], [w * .83 + h * .05, h * .355]); }
  else { for (const s of [-1, 1]) dot(c, w * .83 + s * h * .085, h * .31, h * .028, '#f39a94'); line(c, INK, h * .016, [w * .83 - h * .035, h * .345], [w * .83, h * .36], [w * .83 + h * .035, h * .345]); }
  text(c, k === 'look' ? '王女士' : '王先生', w * .69, h * .66, h * .17, INK);
});
/** Who writes to whom: two at two ends, and the arrows between them. */
const writing = (k: 'oneway' | 'both' | 'none'): (() => THREE.Group) => picture(k, '#eaf4ee', (c, w, h) => {
  who(c, w * .16, h * .4, h * .13, SKY); who(c, w * .84, h * .4, h * .13, ROSE);
  if (k === 'none') { for (const x of [.16, .84]) { card(c, w * x - w * .11, h * .72, w * .22, h * .22, BROWN); envelope(c, w * x - w * .07, h * .75, w * .14, h * .11); } text(c, '…', w * .5, h * .46, h * .28, STEELY); return; }
  arrow(c, INK, h * .04, w * .32, h * .3, w * .68, h * .3); envelope(c, w * .42, h * .06, w * .16, h * .16);
  if (k === 'both') { arrow(c, INK, h * .04, w * .68, h * .62, w * .32, h * .62); envelope(c, w * .42, h * .72, w * .16, h * .16); }
  else text(c, '✗', w * .5, h * .7, h * .24, RED);
});

const MADE: Record<BothEndsProp, () => THREE.Group> = {
  tlspare: picture('spare', PALE, (c, w, h) => { card(c, w * .28, h * .2, w * .44, h * .62, PAPER); text(c, '?', w * .5, h * .5, h * .4, STEELY); }),
  // 94A: the introductions.
  tldirectory: picture('directory', '#e4f1fb', (c, w, h) => { card(c, w * .1, h * .08, w * .8, h * .84, BROWN); for (let i = 0; i < 6; i++) { const x = w * (.15 + (i % 3) * .25), y = h * (.16 + Math.floor(i / 3) * .38); card(c, x, y, w * .2, h * .3); who(c, x + w * .1, y + h * .08, h * .05, [SKY, ROSE, LEAF, GOLD, STEELY, BROWN][i]); line(c, GREY, h * .014, [x + w * .03, y + h * .25], [x + w * .17, y + h * .25]); } }),
  tlman: picture('man', '#fff6e4', (c, w, h) => { who(c, w * .5, h * .28, h * .17, '#2a3a5a'); slab(c, w * .44, h * .15 - h * .06, w * .12, h * .06, 2, INK); slab(c, w * .41, h * .14, w * .18, h * .025, 2, INK); line(c, RED, h * .05, [w * .5, h * .54], [w * .5, h * .68]); slab(c, w * .2, h * .76, w * .6, h * .18, 4, BROWN); text(c, '经理', w * .5, h * .85, h * .12, WHITE); }),
  tlmale: picture('male', '#e4f1fb', (c, w, h) => { card(c, w * .06, h * .05, w * .88, h * .22); male(c, w * .3, h * .17, h * .055); text(c, '✚', w * .55, h * .16, h * .14, LEAF); male(c, w * .76, h * .17, h * .055); for (let i = 0; i < 3; i++) who(c, w * (.22 + i * .28), h * .5, h * .12, [SKY, LEAF, STEELY][i]); }),
  tlfemale: picture('female', '#fde4ee', (c, w, h) => { female(c, w * .5, h * .14, h * .08); for (let i = 0; i < 4; i++) { const x = w * (.14 + i * .24); slab(c, x - h * .1, h * .46, h * .2, h * .12, h * .05, INK); who(c, x, h * .53, h * .085, [ROSE, LEAF, GOLD, SKY][i]); slab(c, x - w * .1, h * .8, w * .2, h * .08, 2, BROWN); } }),
  tlgender: picture('gender', '#eaf4ee', (c, w, h) => { card(c, w * .14, h * .05, w * .72, h * .9); text(c, '姓名 ____', w * .5, h * .25, h * .13, INK); card(c, w * .22, h * .46, w * .24, h * .34, PALE); male(c, w * .31, h * .65, h * .065); card(c, w * .54, h * .46, w * .24, h * .34, PALE); female(c, w * .66, h * .58, h * .065); }),
  tlnature: picture('nature', '#fff0d0', (c, w, h) => { who(c, w * .5, h * .28, h * .2, '#e07a2a'); line(c, '#e07a2a', h * .07, [w * .37, h * .62], [w * .16, h * .42]); line(c, '#e07a2a', h * .07, [w * .63, h * .62], [w * .84, h * .42]); for (const [x, y] of [[.14, .18], [.84, .14], [.88, .7], [.1, .74]]) heart(c, w * x, h * y, h * .06, GOLD); }),
  tlshy: picture('shy', '#fde4ee', (c, w, h) => { who(c, w * .66, h * .4, h * .15, '#d85a8a'); for (const s of [-1, 1]) dot(c, w * .66 + s * h * .09, h * .45, h * .045, '#f39a94'); slab(c, w * .5, h * .4, w * .06, h * .6, 2, BROWN); who(c, w * .2, h * .24, h * .17, STEELY); text(c, '你好!', w * .33, h * .1, h * .11, INK); }),
  tltemper: picture('temper', '#eaf4ee', (c, w, h) => { who(c, w * .34, h * .32, h * .18, LEAF); slab(c, w * .56, h * .56, w * .14, h * .2, 3, WHITE); line(c, WHITE, h * .045, [w * .7, h * .6], [w * .76, h * .66], [w * .7, h * .72]); for (const s of [0, 1, 2]) line(c, GREY, h * .02, [w * (.59 + s * .04), h * .5], [w * (.61 + s * .04), h * .42], [w * (.59 + s * .04), h * .34]); slab(c, w * .1, h * .8, w * .8, h * .07, 3, BROWN); heart(c, w * .82, h * .22, h * .09, ROSE); }),
  tlcardlook: listing('look', '#fde4ee'), tlcardright: listing('right', '#e4f1fb'), tlcardswap: listing('swap', '#fff0d0'),
  // 94B: the handwriting.
  tlpatient: picture('patient', '#e4f1fb', (c, w, h) => { who(c, w * .26, h * .26, h * .15, '#7a5aa0'); who(c, w * .68, h * .5, h * .11, GOLD); card(c, w * .56, h * .76, w * .24, h * .18); text(c, '1+1=?', w * .68, h * .85, h * .09, INK); dot(c, w * .84, h * .2, h * .14, WHITE); line(c, INK, h * .022, [w * .84, h * .2], [w * .84, h * .09]); line(c, INK, h * .022, [w * .84, h * .2], [w * .9, h * .24]); heart(c, w * .5, h * .2, h * .06, ROSE); }),
  tlattitude: picture('attitude', '#eaf4ee', (c, w, h) => { who(c, w * .32, h * .26, h * .15, ROSE); slab(c, w * .08, h * .68, w * .84, h * .07, 3, BROWN); card(c, w * .54, h * .2, w * .32, h * .44); for (let i = 0; i < 3; i++) { tick(c, w * .6, h * (.3 + i * .12), h * .06); line(c, GREY, h * .018, [w * .66, h * (.3 + i * .12)], [w * .8, h * (.3 + i * .12)]); } card(c, w * .46, h * .58, w * .2, h * .1, PAPER); }),
  tlfriendly: picture('friendly', '#fff0d0', (c, w, h) => { for (const [x, ht] of [[.04, .42], [.16, .56], [.8, .5], [.9, .36]] as const) slab(c, w * x, h * (.9 - ht), w * .09, h * ht, 2, STEELY); who(c, w * .36, h * .32, h * .14, LEAF); who(c, w * .66, h * .4, h * .13, SKY); slab(c, w * .7, h * .62, w * .11, h * .12, 3, INK); dot(c, w * .755, h * .68, h * .03, '#9ad8ff'); line(c, LEAF, h * .06, [w * .42, h * .62], [w * .52, h * .52]); heart(c, w * .51, h * .2, h * .07, ROSE); }),
  tlfriend: picture('friend', '#e4f1fb', (c, w, h) => { slab(c, w * .42, 0, w * .16, h, 0, '#5ab4e8'); who(c, w * .18, h * .3, h * .14, SKY); who(c, w * .82, h * .3, h * .14, ROSE); line(c, RED, h * .03, [w * .24, h * .62], [w * .5, h * .7], [w * .76, h * .62]); heart(c, w * .5, h * .7, h * .09); }),
  tltreasure: picture('treasure', '#fff6e4', (c, w, h) => { who(c, w * .18, h * .26, h * .13, LEAF); who(c, w * .82, h * .26, h * .13, GOLD); line(c, SKIN, h * .08, [w * .24, h * .58], [w * .42, h * .68]); line(c, SKIN, h * .08, [w * .76, h * .58], [w * .58, h * .68]); c.fillStyle = '#6ad0f0'; c.beginPath(); c.moveTo(w * .38, h * .5); c.lineTo(w * .44, h * .36); c.lineTo(w * .56, h * .36); c.lineTo(w * .62, h * .5); c.lineTo(w * .5, h * .7); c.fill(); for (const [x, y] of [[.34, .24], [.66, .24], [.5, .16]]) text(c, '✦', w * x, h * y, h * .12, GOLD); }),
  tlclose: picture('close', '#eaf4ee', (c, w, h) => { who(c, w * .3, h * .3, h * .16, STEELY, GREY); who(c, w * .56, h * .3, h * .16, BROWN, GREY); line(c, BROWN, h * .06, [w * .48, h * .6], [w * .36, h * .56]); card(c, w * .72, h * .14, w * .22, h * .56); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) line(c, RED, h * .018, [w * (.76 + j * .055), h * (.2 + i * .12)], [w * (.76 + j * .055), h * (.28 + i * .12)]); slab(c, w * .1, h * .82, w * .8, h * .06, 3, BROWN); }),
  tlstrange: picture('strange', '#fde4ee', (c, w, h) => { for (const [x, ht] of [[.44, .6], [.56, .74], [.68, .5], [.8, .66], [.9, .46]] as const) slab(c, w * x, h * (.94 - ht), w * .09, h * ht, 2, GREY); who(c, w * .2, h * .46, h * .15, LEAF); card(c, w * .28, h * .66, w * .2, h * .24, PAPER); line(c, BROWN, h * .016, [w * .31, h * .72], [w * .38, h * .84], [w * .45, h * .74]); text(c, '?', w * .26, h * .2, h * .3, RED); }),
  tlhalves: picture('halves', '#f4f2f8', (c, w, h) => { for (const [x, col] of [[.04, PAPER], [.56, '#fbe9c4']] as const) { card(c, w * x, h * .24, w * .4, h * .5, col); text(c, '亲爱的朋友', w * (x + .2), h * .38, h * .1, INK); for (let i = 0; i < 2; i++) line(c, GREY, h * .018, [w * (x + .05), h * (.52 + i * .1)], [w * (x + .34), h * (.52 + i * .1)]); } line(c, RED, h * .02, [w * .48, h * .24], [w * .52, h * .36], [w * .48, h * .5], [w * .52, h * .62], [w * .48, h * .74]); }),
  // The words fill the board, as they are read on a phone; the face stands small under them.
  tlreplyslow: picture('replyslow', '#eaf4ee', (c, w, h) => { card(c, w * .04, h * .05, w * .92, h * .64); text(c, '好的，', w * .5, h * .22, h * .24, INK); text(c, '我慢慢说。', w * .5, h * .5, h * .22, INK); who(c, w * .5, h * .83, h * .1, LEAF); }),
  tlreplycross: picture('replycross', '#fde4ee', (c, w, h) => { card(c, w * .04, h * .05, w * .92, h * .64); text(c, '我说过了！', w * .5, h * .37, h * .22, RED); who(c, w * .5, h * .83, h * .1, RED); for (const s of [-1, 1]) line(c, INK, h * .022, [w * .5 + s * h * .08, h * .76], [w * .5 + s * h * .02, h * .8]); }),
  tlreplyoff: picture('replyoff', '#fff0d0', (c, w, h) => { card(c, w * .04, h * .05, w * .92, h * .64); text(c, '今天很热。', w * .5, h * .37, h * .22, INK); who(c, w * .42, h * .83, h * .1, SKY); dot(c, w * .66, h * .83, h * .09, GOLD); }),
  tlwell: picture('well', '#dff0d8', (c, w, h) => { slab(c, 0, h * .76, w, h * .24, 0, '#8ac070'); tree(c, w * .28, h * .34, h * .26); wellring(c, w * .72, h * .56, h * .22); slab(c, w * .36, h * .72, w * .2, h * .05, 2, BROWN); for (const x of [.38, .53]) slab(c, w * x, h * .75, w * .02, h * .12, 1, BROWN); }),
  tlcity: picture('city', '#e4f1fb', (c, w, h) => { slab(c, 0, h * .8, w, h * .2, 0, GREY); for (const [x, ht] of [[.06, .5], [.22, .7], [.4, .42], [.58, .66], [.76, .54]] as const) { slab(c, w * x, h * (.8 - ht), w * .13, h * ht, 2, STEELY); for (let i = 0; i < 4; i++) slab(c, w * (x + .02), h * (.84 - ht + i * .1), w * .09, h * .05, 1, GOLD); } }),
  tlsea: picture('sea', '#bfe4fb', (c, w, h) => { dot(c, w * .8, h * .2, h * .12, GOLD); slab(c, 0, h * .54, w, h * .46, 0, '#3a8fd0'); for (let i = 0; i < 6; i++) line(c, WHITE, h * .02, [w * (.05 + i * .16), h * (.66 + (i % 2) * .14)], [w * (.1 + i * .16), h * (.63 + (i % 2) * .14)], [w * (.15 + i * .16), h * (.66 + (i % 2) * .14)]); c.fillStyle = WHITE; c.beginPath(); c.moveTo(w * .34, h * .52); c.lineTo(w * .34, h * .2); c.lineTo(w * .52, h * .52); c.fill(); slab(c, w * .26, h * .52, w * .3, h * .08, h * .04, BROWN); }),
  tlhat: picture('hat', '#fff6e4', (c, w, h) => { c.fillStyle = PAPER; c.beginPath(); c.moveTo(w * .5, h * .06); c.lineTo(w * .86, h * .7); c.lineTo(w * .14, h * .7); c.fill(); slab(c, w * .12, h * .66, w * .76, h * .16, h * .03, '#e8cf9a'); line(c, BROWN, h * .016, [w * .5, h * .06], [w * .4, h * .66]); line(c, BROWN, h * .016, [w * .5, h * .06], [w * .66, h * .66]); }),
  tljoined: picture('joined', '#eaf4ee', (c, w, h) => { envelope(c, w * .14, h * .24, w * .72, h * .52); line(c, RED, h * .018, [w * .5, h * .55], [w * .53, h * .64], [w * .47, h * .72]); tick(c, w * .83, h * .2, h * .18); }),
  // 94C: both directions.
  tlmutual: picture('mutual', '#fff0d0', (c, w, h) => { who(c, w * .22, h * .34, h * .15, SKY); who(c, w * .78, h * .34, h * .15, ROSE); arrow(c, LEAF, h * .04, w * .36, h * .28, w * .64, h * .28); arrow(c, LEAF, h * .04, w * .64, h * .46, w * .36, h * .46); heart(c, w * .5, h * .74, h * .1); }),
  tlclassmate: picture('classmate', '#e4f1fb', (c, w, h) => { card(c, w * .1, h * .05, w * .8, h * .18, '#35604a'); text(c, '一班', w * .5, h * .14, h * .12, WHITE); who(c, w * .26, h * .36, h * .13, LEAF); who(c, w * .74, h * .36, h * .13, GOLD); for (const x of [.3, .56]) { card(c, w * x, h * .68, w * .14, h * .22, x < .5 ? SKY : ROSE); slab(c, w * (x + .02), h * .72, w * .1, h * .04, 1, WHITE); } arrow(c, INK, h * .03, w * .42, h * .42, w * .58, h * .42); arrow(c, INK, h * .03, w * .58, h * .56, w * .42, h * .56); }),
  tlother: picture('other', '#eaf4ee', (c, w, h) => { who(c, w * .16, h * .42, h * .13, STEELY); slab(c, w * .52, h * .04, w * .04, h * .92, 2, BROWN); who(c, w * .84, h * .42, h * .13, ROSE); card(c, w * .28, h * .2, w * .18, h * .36); for (let i = 0; i < 4; i++) line(c, GREY, h * .016, [w * .3, h * (.27 + i * .07)], [w * .43, h * (.27 + i * .07)]); arrow(c, RED, h * .045, w * .44, h * .68, w * .7, h * .68); }),
  tlmood: picture('mood', '#fff6e4', (c, w, h) => { who(c, w * .3, h * .3, h * .2, GOLD); card(c, w * .56, h * .16, w * .34, h * .56); text(c, '95', w * .73, h * .38, h * .22, RED); tick(c, w * .73, h * .6, h * .11); for (const [x, y] of [[.08, .14], [.5, .1], [.94, .08], [.5, .8]]) text(c, '✦', w * x, h * y, h * .13, GOLD); }),
  tlinner: picture('inner', '#e4f1fb', (c, w, h) => { customer(c, w * .5, h * .24, h * .18, STEELY); for (const s of [-1, 1]) dot(c, w * .5 + s * h * .06, h * .255, h * .022, INK); line(c, INK, h * .022, [w * .5 - h * .06, h * .33], [w * .5 + h * .06, h * .33]); for (const r of [.19, .14]) { c.strokeStyle = GOLD; c.lineWidth = h * .014; c.beginPath(); c.arc(w * .5, h * .74, h * r, 0, 7); c.stroke(); } heart(c, w * .5, h * .74, h * .09); }),
  tlfeel: picture('feel', '#fde4ee', (c, w, h) => { who(c, w * .3, h * .34, h * .16, SKY, GREY); who(c, w * .7, h * .34, h * .16, ROSE, GREY); heart(c, w * .5, h * .2, h * .12); line(c, RED, h * .022, [w * .36, h * .72], [w * .5, h * .82], [w * .64, h * .72]); }),
  tloneway: writing('oneway'), tlboth: writing('both'), tlnone: writing('none'),
  tlletter: picture('letter', '#f2dfb6', (c, w, h) => { envelope(c, w * .18, h * .2, w * .64, h * .6, '#fff6dc'); dot(c, w * .5, h * .6, h * .09, RED); text(c, '?', w * .5, h * .9, h * .14, STEELY); }),
};

export const bothEndsProp = (k: string): THREE.Group | null => (MADE as Record<string, (() => THREE.Group) | undefined>)[k]?.() ?? null;
