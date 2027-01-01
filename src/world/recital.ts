// Stage 81, Applause in an empty hall (design/stage-81-plan.md): an auditorium with a red curtain and empty seats, a piano, two playback machines and the pictures that are read and heard.
// The meadow's own code (src/world/picnic.ts) puts these things out.
import * as THREE from 'three';
import { fill, scene } from './breakfast';
import { text } from './journey';
import { arrow, dot } from './lastbus';
import { C, G, M, bake, ball, box, canvasTex, geo, mat, tube } from './models';
import { customer, glad, slab } from './prices';
import { line } from './tally';

/** A playback machine or the megaphone, asked for by ear. */
type Gear = 'left' | 'call' | 'right';
/** What somebody in the hall feels, asked for in the same way. */
type Feeling = 'pride' | 'moved' | 'smug' | 'bang';
/** rcpiano to rcpride: a picture for each sentence. qg…, lg…: a machine, at rest and then set to work. qf…, lf…: a feeling, grey and then found.
 *  seq…: a small scene with a word missing under it. say…: a chair in three places. stage, lamp, wire, bench: the things themselves. */
export type RecitalProp = `rc${'piano' | 'qin' | 'tan' | 'shou' | 'voice' | 'singer' | 'sing' | 'show' | 'audience' | 'watch' | 'great' | 'play' | 'shout' | 'tai' | 'moved' | 'excite' | 'fierce' | 'bang' | 'smug' | 'pride'
  | `${'q' | 'l'}g${Gear}` | `${'q' | 'l'}f${Feeling}` | `seq${'shou' | 'tan' | 'singer' | 'voice'}` | `say${'behind' | 'front' | 'top'}` | 'stage' | 'lamp' | 'wire' | 'bench'}`;

const WOODEN = 0xd0a874, GRASS = 0x9fc88a, RED = 0xe0523a, BLUE = 0x2f78c4, GREEN = 0x2f7a52, STEEL = 0xb8c2cc, TILE = 0xdfe4ea, FLAT = 0xa8a4b0, DARK = 0x4a2a48;
type Ctx = CanvasRenderingContext2D;
const INK = '#3a2430', DOT = '#d8342b', LEAF = '#2f9a4a', DIM = '#4c4860', PALE = '#f4f2f8', GOLD = '#f2b52a', SKY = '#2f78c4', NIGHT = '#26305c', BROWN = '#8a5a34', ROSE = '#d85a8a', GREY = '#d8d4e2', WHITE = '#ffffff', CURTAIN = '#b4303c', FOLD = '#8a1f30';

// ---- Small painted things -----------------------------------------------------------------------------------------------------------------
const who = (c: Ctx, x: number, y: number, r: number, coat = SKY, hair = INK): void => { customer(c, x, y, r, coat, hair); glad(c, x, y, r); };
const heart = (c: Ctx, x: number, y: number, r: number, col = ROSE): void => { dot(c, x - r * .5, y - r * .3, r * .6, col); dot(c, x + r * .5, y - r * .3, r * .6, col); c.fillStyle = col; c.beginPath(); c.moveTo(x - r * 1.05, y - r * .1); c.lineTo(x, y + r); c.lineTo(x + r * 1.05, y - r * .1); c.fill(); };
const star = (c: Ctx, x: number, y: number, r: number, col = GOLD): void => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } c.fill(); };
const note = (c: Ctx, x: number, y: number, r: number, col = INK): void => { dot(c, x, y, r, col); line(c, col, r * .45, [x + r * .8, y], [x + r * .8, y - r * 3], [x + r * 2.1, y - r * 2.3]); };
const moon = (c: Ctx, x: number, y: number, r: number, sky: string): void => { dot(c, x, y, r, '#fff3b0'); dot(c, x + r * .45, y - r * .25, r * .85, sky); };
const calendar = (c: Ctx, x: number, y: number, w: number, h: number): void => { slab(c, x, y, w, h, h * .06, WHITE); slab(c, x, y, w, h * .22, h * .06, DOT); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) slab(c, x + w * (.1 + j * .21), y + h * (.34 + i * .2), w * .14, h * .12, 1, GREY); };
/** A grand piano seen from the front: a black body, a lid and the row of keys. */
const piano = (c: Ctx, x: number, y: number, w: number, h: number): void => {
  slab(c, x, y + h * .1, w, h * .56, h * .08, INK); slab(c, x + w * .1, y - h * .08, w * .8, h * .18, h * .05, '#1c121a');
  slab(c, x + w * .03, y + h * .4, w * .94, h * .18, 2, WHITE); for (let i = 1; i < 11; i++) line(c, GREY, h * .01, [x + w * (.03 + i * .085), y + h * .4], [x + w * (.03 + i * .085), y + h * .58]); for (let i = 0; i < 8; i++) if (i % 4 !== 2) slab(c, x + w * (.09 + i * .11), y + h * .4, w * .045, h * .1, 1, INK);
  for (const s of [.1, .86]) slab(c, x + w * s, y + h * .66, w * .04, h * .34, 2, INK);
};
/** A long flat zither, with its strings. */
const zither = (c: Ctx, x: number, y: number, w: number, h: number): void => { slab(c, x, y, w, h, h * .3, BROWN); for (let i = 0; i < 5; i++) line(c, '#ffe6b0', h * .03, [x + w * .06, y + h * (.2 + i * .15)], [x + w * .94, y + h * (.2 + i * .15)]); for (let i = 0; i < 6; i++) dot(c, x + w * (.14 + i * .14), y + h * .5, h * .06, GOLD); };
/** Two clapping hands. */
const clap = (c: Ctx, x: number, y: number, r: number, col = '#f3c89c'): void => { for (const s of [-1, 1]) { slab(c, x + s * r * .3 - r * .25, y - r * .55, r * .5, r * 1.1, r * .25, col); } for (const s of [-1, 1]) line(c, GOLD, r * .12, [x + s * r * .9, y - r * .8], [x + s * r * 1.3, y - r * 1.15]); };
const curtain = (c: Ctx, w: number, h: number): void => { fill(c, w, h, CURTAIN); for (let i = 0; i < 9; i++) slab(c, w * (i / 9) + w * .01, 0, w * .045, h, 0, FOLD); };
const spotlight = (c: Ctx, w: number, h: number, x: number): void => { c.fillStyle = 'rgba(255,240,170,.42)'; c.beginPath(); c.moveTo(w * x - w * .05, 0); c.lineTo(w * x + w * .05, 0); c.lineTo(w * x + w * .2, h); c.lineTo(w * x - w * .2, h); c.fill(); };
const mic = (c: Ctx, x: number, y: number, r: number): void => { line(c, INK, r * .3, [x, y + r * .4], [x, y + r * 2.2]); dot(c, x, y, r * .55, DIM); dot(c, x - r * .15, y - r * .15, r * .2, GREY); };
const tv = (c: Ctx, x: number, y: number, w: number, h: number): void => { slab(c, x, y, w, h, h * .08, INK); slab(c, x + w * .05, y + h * .07, w * .9, h * .8, 3, '#7ccf72'); line(c, WHITE, h * .025, [x + w * .5, y + h * .09], [x + w * .5, y + h * .85]); dot(c, x + w * .5, y + h * .47, h * .12, WHITE); dot(c, x + w * .5, y + h * .47, h * .06, INK); };
const stairs = (c: Ctx, x: number, y: number, w: number, h: number): void => { for (let i = 0; i < 4; i++) slab(c, x + i * w / 4, y + h - (i + 1) * h / 4, w / 4, (i + 1) * h / 4, 0, BROWN); };
const computer = (c: Ctx, x: number, y: number, w: number, h: number): void => { slab(c, x, y, w, h * .72, 4, INK); slab(c, x + w * .08, y + h * .08, w * .84, h * .54, 2, '#9fdcf5'); line(c, INK, h * .06, [x + w * .5, y + h * .72], [x + w * .5, y + h * .9]); slab(c, x + w * .2, y + h * .9, w * .6, h * .08, 2, INK); };
const pause = (c: Ctx, x: number, y: number, r: number, col: string): void => { slab(c, x - r * .75, y - r, r * .5, r * 2, 2, col); slab(c, x + r * .25, y - r, r * .5, r * 2, 2, col); };
const go = (c: Ctx, x: number, y: number, r: number, col: string): void => { c.fillStyle = col; c.beginPath(); c.moveTo(x - r * .7, y - r); c.lineTo(x + r, y); c.lineTo(x - r * .7, y + r); c.fill(); };

// ---- The machines and the feelings -----------------------------------------------------------------------------------------------------------
const gear = (k: Gear, on: boolean): THREE.Group => scene(`vtrcg${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => {
  fill(c, w, h, on ? '#fff0d0' : '#eceaf2');
  if (k === 'call') {
    who(c, w * .2, h * .48, h * .13, on ? DOT : DIM, INK); c.fillStyle = on ? GOLD : DIM; c.beginPath(); c.moveTo(w * .36, h * .46); c.lineTo(w * .78, h * .2); c.lineTo(w * .78, h * .78); c.lineTo(w * .36, h * .58); c.fill(); slab(c, w * .32, h * .46, w * .08, h * .14, 3, INK);
    if (on) for (let i = 1; i < 4; i++) line(c, DOT, h * .03, [w * (.79 + i * .05), h * (.42 - i * .07)], [w * (.82 + i * .05), h * .49], [w * (.79 + i * .05), h * (.56 + i * .07)]);
    return;
  }
  // The two machines look the same until one is set to work: only where each stands, and what is heard, tells them apart.
  slab(c, w * .2, h * .14, w * .6, h * .72, 8, on ? '#4a4470' : DIM); for (const s of [.34, .66]) { dot(c, w * s, h * .38, h * .12, WHITE); dot(c, w * s, h * .38, h * .04, INK); }
  if (!on) { for (let i = 0; i < 3; i++) dot(c, w * (.38 + i * .12), h * .68, h * .05, GREY); return; }
  if (k === 'right') pause(c, w * .5, h * .68, h * .1, GOLD); else { go(c, w * .5, h * .68, h * .11, GOLD); note(c, w * .72, h * .7, h * .035, WHITE); }
});
const feeling = (k: Feeling, on: boolean): THREE.Group => scene(`vtrcf${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => {
  fill(c, w, h, on ? '#fff0d0' : '#eceaf2'); const col = (x: string): string => on ? x : DIM;
  if (k === 'pride') { who(c, w * .2, h * .34, h * .15, col(SKY)); who(c, w * .8, h * .34, h * .15, col(ROSE), col(BROWN)); who(c, w * .5, h * .5, h * .12, col(LEAF)); dot(c, w * .5, h * .78, h * .07, col(GOLD)); heart(c, w * .5, h * .14, h * .09, col(DOT)); }
  if (k === 'moved') { who(c, w * .5, h * .4, h * .2, col(ROSE), col(BROWN)); for (const s of [-1, 1]) dot(c, w * (.5 + s * .08), h * .48, h * .035, col(SKY)); for (const s of [-1, 1]) heart(c, w * (.5 + s * .34), h * .26, h * .09, col(DOT)); }
  if (k === 'smug') { who(c, w * .42, h * .4, h * .2, col(LEAF)); line(c, col(INK), h * .03, [w * .33, h * .18], [w * .46, h * .1]); slab(c, w * .62, h * .16, w * .24, h * .5, 5, WHITE); slab(c, w * .65, h * .2, w * .18, h * .42, 3, col('#bfe6fb')); for (const [x, y] of [[.18, .28], [.9, .76]] as const) star(c, w * x, h * y, h * .07, col(GOLD)); }
  if (k === 'bang') { who(c, w * .22, h * .45, h * .16, col(SKY)); slab(c, w * .5, h * .4, w * .26, h * .34, 8, col('#f3c89c')); slab(c, w * .54, h * .14, w * .08, h * .3, h * .06, col('#f3c89c')); for (let i = 0; i < 3; i++) line(c, col(INK), h * .015, [w * .53, h * (.5 + i * .08)], [w * .75, h * (.5 + i * .08)]); for (const [x, y] of [[.82, .2], [.9, .5]] as const) star(c, w * x, h * y, h * .09, col(GOLD)); }
});

/** Where the chair is put: behind the piano, before the keys, or on the lid. */
const bench = (k: 'behind' | 'front' | 'top'): THREE.Group => scene('vtrcsay' + k, WOODEN, C.gold, (c, w, h) => {
  fill(c, w, h, '#fffdf4'); const chair = (x: number, y: number): void => { slab(c, x - w * .07, y, w * .14, h * .06, 2, DOT); slab(c, x - w * .07, y - h * .2, w * .03, h * .22, 2, DOT); for (const s of [-1, 1]) slab(c, x + s * w * .055 - w * .01, y + h * .06, w * .02, h * .12, 1, DOT); };
  if (k === 'behind') chair(w * .5, h * .14);
  piano(c, w * .2, h * .18, w * .6, h * .66);
  if (k === 'front') chair(w * .5, h * .82);
  if (k === 'top') chair(w * .5, h * .06);
});

const MADE: Record<string, () => THREE.Group> = {
  rcpiano: () => scene('vtrcpiano', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); slab(c, w * .04, h * .08, w * .16, h * .4, 3, '#bfe6fb'); slab(c, w * .8, h * .56, w * .17, h * .2, 8, ROSE); slab(c, w * .8, h * .44, w * .17, h * .16, 6, ROSE); piano(c, w * .24, h * .22, w * .52, h * .68); star(c, w * .84, h * .2, h * .09); }),
  rcqin: () => scene('vtrcqin', TILE, BLUE, (c, w, h) => { fill(c, w, h, '#dff0fb'); slab(c, w * .08, h * .34, w * .4, h * .62, 3, '#e8c9a0'); c.fillStyle = DOT; c.beginPath(); c.moveTo(w * .05, h * .36); c.lineTo(w * .28, h * .08); c.lineTo(w * .51, h * .36); c.fill(); slab(c, w * .18, h * .4, w * .2, h * .2, 2, '#ffe36a'); slab(c, w * .12, h * .72, w * .1, h * .24, 2, BROWN); zither(c, w * .52, h * .66, w * .44, h * .2); note(c, w * .48, h * .36, h * .05, SKY); note(c, w * .62, h * .24, h * .05, DOT); note(c, w * .76, h * .46, h * .05, LEAF); }),
  rctan: () => scene('vtrctan', TILE, RED, (c, w, h) => { fill(c, w, h, NIGHT); moon(c, w * .82, h * .2, h * .12, NIGHT); slab(c, w * .08, h * .55, w * .84, h * .35, 6, INK); slab(c, w * .11, h * .62, w * .78, h * .22, 3, WHITE); for (let i = 1; i < 12; i++) line(c, GREY, h * .01, [w * (.11 + i * .065), h * .62], [w * (.11 + i * .065), h * .84]); for (const x of [.34, .62]) { slab(c, w * x - w * .06, h * .44, w * .12, h * .2, h * .08, '#f3c89c'); for (let i = 0; i < 4; i++) slab(c, w * x - w * .055 + i * w * .03, h * .58, w * .022, h * .16, h * .03, '#f3c89c'); } note(c, w * .2, h * .34, h * .05, GOLD); }),
  rcshou: () => scene('vtrcshou', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff0d0'); slab(c, w * .34, h * .1, w * .36, h * .8, 4, WHITE); for (let i = 0; i < 4; i++) { line(c, GREY, h * .012, [w * .38, h * (.3 + i * .15)], [w * .66, h * (.3 + i * .15)]); note(c, w * (.42 + i * .06), h * (.3 + i * .15), h * .028, INK); } text(c, '1', w * .86, h * .26, h * .3, DOT); who(c, w * .17, h * .46, h * .15, ROSE, BROWN); line(c, INK, h * .03, [w * .1, h * .46], [w * .1, h * .3], [w * .24, h * .3], [w * .24, h * .46]); calendar(c, w * .76, h * .5, w * .2, h * .4); }),
  rcvoice: () => scene('vtrcvoice', TILE, GREEN, (c, w, h) => { fill(c, w, h, '#e4f6dc'); slab(c, w * .1, h * .24, w * .6, h * .66, 4, '#f2dcb4'); c.fillStyle = BROWN; c.fillRect(w * .06, h * .18, w * .68, h * .08); for (const [x, col] of [[.2, DOT], [.38, SKY], [.56, LEAF]] as const) { slab(c, w * (x - .07), h * .4, w * .14, h * .32, 2, '#9fdcf5'); who(c, w * x, h * .55, h * .08, col); } note(c, w * .78, h * .42, h * .05, DOT); note(c, w * .86, h * .24, h * .06, SKY); note(c, w * .9, h * .66, h * .05, LEAF); }),
  rcsinger: () => scene('vtrcsinger', TILE, C.gold, (c, w, h) => { fill(c, w, h, '#ffe6ee'); who(c, w * .5, h * .32, h * .17, ROSE, INK); mic(c, w * .66, h * .4, h * .1); for (const [x, col] of [[.14, SKY], [.32, LEAF], [.82, GOLD]] as const) { who(c, w * x, h * .72, h * .09, col); heart(c, w * x, h * .5, h * .07); } note(c, w * .2, h * .24, h * .05, DOT); }),
  rcsing: () => scene('vtrcsing', WOODEN, C.gold, (c, w, h) => { curtain(c, w, h); spotlight(c, w, h, .45); slab(c, 0, h * .84, w, h * .16, 0, BROWN); who(c, w * .45, h * .44, h * .17, '#7a3a8a', INK); mic(c, w * .58, h * .52, h * .09); note(c, w * .66, h * .34, h * .05, GOLD); note(c, w * .24, h * .4, h * .05, GOLD); dot(c, w * .83, h * .34, h * .2, INK); dot(c, w * .83, h * .34, h * .07, DOT); dot(c, w * .83, h * .34, h * .02, WHITE); }),
  rcshow: () => scene('vtrcshow', WOODEN, RED, (c, w, h) => { curtain(c, w, h); slab(c, w * .14, h * .12, w * .72, h * .76, 6, WHITE); slab(c, w * .18, h * .18, w * .64, h * .14, 3, DOT); star(c, w * .5, h * .25, h * .07); text(c, '8:00', w * .5, h * .52, h * .24, INK); who(c, w * .3, h * .7, h * .07, SKY); who(c, w * .7, h * .7, h * .07, LEAF); who(c, w * .5, h * .7, h * .07, ROSE); }),
  rcaudience: () => scene('vtrcaudience', TILE, C.gold, (c, w, h) => { fill(c, w, h, '#3a2a54'); for (const [y, xs] of [[.24, [.18, .4, .62, .84]], [.62, [.3, .52, .74]]] as const) for (const [i, x] of xs.entries()) { who(c, w * x, h * y, h * .1, [SKY, DOT, LEAF, GOLD][i], i % 2 ? BROWN : INK); clap(c, w * x, h * (y + .27), h * .07); } }),
  rcwatch: () => scene('vtrcwatch', WOODEN, BLUE, (c, w, h) => { fill(c, w, h, '#dff0fb'); tv(c, w * .24, h * .06, w * .52, h * .46); moon(c, w * .9, h * .16, h * .1, '#dff0fb'); slab(c, w * .1, h * .72, w * .8, h * .26, 10, ROSE); for (const [x, col, hair] of [[.28, DOT, INK], [.5, LEAF, BROWN], [.72, SKY, INK]] as const) { c.fillStyle = col; c.beginPath(); c.arc(w * x, h * .9, h * .15, Math.PI, 0); c.fill(); dot(c, w * x, h * .7, h * .09, hair); } }),
  rcgreat: () => scene('vtrcgreat', GRASS, BLUE, (c, w, h) => { fill(c, w, h, '#7ccf72'); line(c, WHITE, h * .025, [w * .64, h * .16], [w * .92, h * .16], [w * .92, h * .8], [w * .64, h * .8]); for (let i = 0; i < 4; i++) line(c, WHITE, h * .008, [w * .64, h * (.3 + i * .14)], [w * .92, h * (.3 + i * .14)]); who(c, w * .2, h * .46, h * .14, DOT); line(c, INK, h * .05, [w * .22, h * .72], [w * .36, h * .78]); dot(c, w * .52, h * .38, h * .09, WHITE); dot(c, w * .52, h * .38, h * .035, INK); line(c, WHITE, h * .02, [w * .34, h * .68], [w * .45, h * .5]); for (const [x, y] of [[.4, .14], [.56, .72], [.82, .5]] as const) star(c, w * x, h * y, h * .11); }),
  rcplay: () => scene('vtrcplay', TILE, BLUE, (c, w, h) => { fill(c, w, h, '#eef4ee'); tv(c, w * .12, h * .14, w * .6, h * .68); line(c, INK, h * .04, [w * .42, h * .82], [w * .42, h * .94]); slab(c, w * .28, h * .92, w * .28, h * .05, 2, INK); go(c, w * .42, h * .48, h * .17, 'rgba(216,52,43,.9)'); for (let i = 1; i < 4; i++) line(c, SKY, h * .03, [w * (.74 + i * .05), h * (.34 - i * .06)], [w * (.77 + i * .05), h * .44], [w * (.74 + i * .05), h * (.54 + i * .06)]); }),
  rcshout: () => scene('vtrcshout', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff0d0'); stairs(c, w * .34, h * .34, w * .34, h * .66); who(c, w * .17, h * .48, h * .15, ROSE, BROWN); for (let i = 1; i < 4; i++) line(c, DOT, h * .03, [w * (.27 + i * .045), h * (.38 - i * .05)], [w * (.3 + i * .045), h * .46], [w * (.27 + i * .045), h * (.54 + i * .05)]); who(c, w * .76, h * .16, h * .09, SKY); who(c, w * .9, h * .16, h * .09, LEAF); slab(c, w * .02, h * .86, w * .28, h * .06, 3, BROWN); dot(c, w * .1, h * .84, h * .06, WHITE); dot(c, w * .22, h * .84, h * .06, WHITE); }),
  rctai: () => scene('vtrctai', TILE, GREEN, (c, w, h) => { fill(c, w, h, '#e4f6dc'); for (const x of [.08, .36, .64]) computer(c, w * x, h * .42, w * .24, h * .5); text(c, '3', w * .5, h * .2, h * .3, DOT); for (const x of [.2, .8]) star(c, w * x, h * .18, h * .09); }),
  rcmoved: () => scene('vtrcmoved', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#ffe6ee'); who(c, w * .3, h * .38, h * .19, ROSE, BROWN); for (const s of [-1, 1]) dot(c, w * .3 + s * h * .12, h * .5, h * .035, SKY); slab(c, w * .56, h * .3, w * .34, h * .46, 4, WHITE); c.strokeStyle = DOT; c.lineWidth = h * .025; c.beginPath(); c.moveTo(w * .56, h * .32); c.lineTo(w * .73, h * .52); c.lineTo(w * .9, h * .32); c.stroke(); heart(c, w * .73, h * .64, h * .08, DOT); star(c, w * .9, h * .16, h * .08); }),
  rcexcite: () => scene('vtrcexcite', TILE, RED, (c, w, h) => { fill(c, w, h, '#fff6e4'); slab(c, w * .3, h * .06, w * .4, h * .3, 4, INK); text(c, '3 : 0', w * .5, h * .22, h * .18, '#ffe36a'); for (const [x, y, col] of [[.18, .52, DOT], [.5, .46, SKY], [.82, .54, LEAF]] as const) { who(c, w * x, h * y, h * .11, col); for (const s of [-1, 1]) line(c, col, h * .05, [w * x + s * h * .12, h * (y + .2)], [w * x + s * h * .24, h * (y - .06)]); line(c, BROWN, h * .02, [w * (x - .05), h * .96], [w * (x + .05), h * .96]); } }),
  rcfierce: () => scene('vtrcfierce', GRASS, C.gold, (c, w, h) => { fill(c, w, h, '#cfeefb'); for (const x of [.14, .86]) who(c, w * x, h * .6, h * .13, LEAF, INK); who(c, w * .5, h * .56, h * .15, SKY, '#e8b040'); slab(c, w * .32, h * .08, w * .36, h * .28, h * .12, WHITE); for (let i = 0; i < 2; i++) line(c, INK, h * .03, [w * .39, h * (.17 + i * .1)], [w * .61, h * (.17 + i * .1)]); star(c, w * .8, h * .22, h * .1); }),
  rcbang: () => scene('vtrcbang', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff0d0'); slab(c, w * .1, h * .52, w * .42, h * .34, 8, '#f0b0c8'); slab(c, w * .12, h * .46, w * .38, h * .12, 6, WHITE); for (const x of [.2, .31, .42]) { slab(c, w * x, h * .3, w * .02, h * .16, 1, SKY); dot(c, w * x + w * .01, h * .27, h * .035, GOLD); } slab(c, w * .64, h * .46, w * .2, h * .32, 8, '#f3c89c'); slab(c, w * .67, h * .2, w * .07, h * .3, h * .06, '#f3c89c'); star(c, w * .9, h * .26, h * .1); }),
  rcsmug: () => scene('vtrcsmug', TILE, C.gold, (c, w, h) => { fill(c, w, h, '#eef4ee'); slab(c, w * .54, h * .1, w * .32, h * .74, 4, WHITE); text(c, '100', w * .7, h * .28, h * .18, DOT); for (let i = 0; i < 4; i++) line(c, '#8a96a8', h * .02, [w * .59, h * (.46 + i * .09)], [w * .81, h * (.46 + i * .09)]); who(c, w * .25, h * .46, h * .2, SKY); line(c, INK, h * .03, [w * .18, h * .24], [w * .3, h * .14]); star(c, w * .42, h * .16, h * .08); }),
  rcpride: () => scene('vtrcpride', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); who(c, w * .16, h * .36, h * .15, SKY); who(c, w * .84, h * .36, h * .15, ROSE, BROWN); who(c, w * .5, h * .46, h * .13, LEAF); c.strokeStyle = DOT; c.lineWidth = h * .03; c.beginPath(); c.moveTo(w * .45, h * .64); c.lineTo(w * .5, h * .78); c.lineTo(w * .55, h * .64); c.stroke(); dot(c, w * .5, h * .82, h * .08, GOLD); for (const s of [-1, 1]) heart(c, w * (.5 + s * .2), h * .14, h * .08, DOT); }),
  rcseqshou: () => scene('vtrcseqshou', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); slab(c, w * .3, h * .1, w * .4, h * .8, 4, WHITE); for (let i = 0; i < 4; i++) { line(c, GREY, h * .012, [w * .36, h * (.3 + i * .15)], [w * .64, h * (.3 + i * .15)]); note(c, w * (.4 + i * .06), h * (.3 + i * .15), h * .028, INK); } text(c, '1', w * .82, h * .3, h * .3, DOT); }),
  rcseqtan: () => scene('vtrcseqtan', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, NIGHT); moon(c, w * .8, h * .22, h * .12, NIGHT); piano(c, w * .14, h * .22, w * .52, h * .68); who(c, w * .84, h * .56, h * .12, ROSE, BROWN); }),
  rcseqsinger: () => scene('vtrcseqsinger', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#ffe6ee'); who(c, w * .5, h * .36, h * .18, ROSE); mic(c, w * .68, h * .46, h * .1); for (const x of [.16, .84]) heart(c, w * x, h * .5, h * .12); }),
  rcseqvoice: () => scene('vtrcseqvoice', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#e4f6dc'); slab(c, w * .26, h * .3, w * .48, h * .56, 4, '#f2dcb4'); c.fillStyle = BROWN; c.fillRect(w * .22, h * .24, w * .56, h * .08); for (const x of [.38, .62]) who(c, w * x, h * .56, h * .09, SKY); note(c, w * .1, h * .46, h * .06, DOT); note(c, w * .86, h * .34, h * .07, LEAF); }),
  /** The stage, with its curtain half drawn back and nobody on it. */
  rcstage: () => scene('vtrcstage', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, NIGHT); spotlight(c, w, h, .5); slab(c, 0, h * .82, w, h * .18, 0, BROWN); for (const s of [0, .8]) { c.save(); c.translate(w * s, 0); curtain(c, w * .2, h * .86); c.restore(); } slab(c, 0, 0, w, h * .12, 0, FOLD); line(c, GOLD, h * .02, [0, h * .12], [w, h * .12]); }),
  /** The answering lamp of the post office, blinking a cue. */
  rclamp: () => scene('vtrclamp', TILE, BLUE, (c, w, h) => { fill(c, w, h, '#26305c'); slab(c, w * .38, h * .72, w * .24, h * .2, 4, DIM); dot(c, w * .5, h * .5, h * .2, '#5fc8ff'); dot(c, w * .46, h * .45, h * .07, '#dff6ff'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(c, '#9fdcf5', h * .025, [w * .5 + Math.cos(a) * h * .28, h * .5 + Math.sin(a) * h * .28], [w * .5 + Math.cos(a) * h * .38, h * .5 + Math.sin(a) * h * .38]); } }),
  /** The wire under the curtain, leading out of the hall to the next room. */
  rcwire: () => scene('vtrcwire', WOODEN, C.gold, (c, w, h) => { curtain(c, w, h); slab(c, 0, h * .66, w, h * .34, 0, BROWN); line(c, INK, h * .045, [w * .1, h * .7], [w * .3, h * .84], [w * .52, h * .72], [w * .74, h * .86], [w * .98, h * .74]); arrow(c, '#ffe36a', h * .03, w * .66, h * .56, w * .94, h * .66); }),
  rcbench: () => bench('front'),
};

/** The model of one thing of this stage, or null when the name is not one of its things. */
export function recitalProp(what: string): THREE.Group | null {
  const made = MADE[what]; if (made) return made();
  const b = /^rc(?:([ql])g(left|call|right)|([ql])f(pride|moved|smug|bang)|say(behind|front|top))$/.exec(what); if (!b) return null;
  return b[2] ? gear(b[2] as Gear, b[1] === 'l') : b[4] ? feeling(b[4] as Feeling, b[3] === 'l') : bench(b[5] as 'behind' | 'front' | 'top');
}

/** The auditorium: a wooden floor, the red curtain behind, a gold edge above it and rows of empty seats at the sides. */
export function auditorium(): THREE.Group {
  const root = new THREE.Group(), map = canvasTex(1024, 1024, c => { for (let i = 0; i < 24; i++) { c.fillStyle = ['#b4875a', '#bd9062', '#a97c50'][i * 5 % 3]; c.fillRect(i * 43, 0, 43, 1024); c.fillStyle = 'rgba(70,40,20,.35)'; c.fillRect(i * 43, 0, 3, 1024); for (let k = 0; k < 3; k++) c.fillRect(i * 43, (i * 211 + k * 340) % 1024, 43, 3); } });
  M(root, geo('rcplain', () => new THREE.CircleGeometry(95, 40)), 0x6a4a52, 0, -.06, 0, -Math.PI / 2).castShadow = false;
  M(root, geo('rcfloor', () => new THREE.PlaneGeometry(26, 42)), mat(0xffffff, { k: 'rcfloor', map }), 0, .01, 9, -Math.PI / 2).castShadow = false;
  for (let i = -12; i <= 12; i++) M(root, box(1.02, 7.4, .3), i % 2 ? 0xa82c3a : 0x8a1f30, i, 3.7, -9.4 + (i % 2 ? .16 : 0));
  M(root, box(26, .9, .7), 0x6a1426, 0, 7.6, -9.1); M(root, box(26, .12, .75), C.gold, 0, 7.12, -9.05); M(root, box(26, .5, .5), DARK, 0, .25, -8.9);
  for (const s of [-1, 1]) for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) { const c = G(root, s * (7.6 + i * 1.05), 0, -5.8 + r * 2); M(c, box(.86, .18, .7), 0x9a2a3a, 0, .5, 0); M(c, box(.86, .9, .16), 0xb4303c, 0, 1.05, .32); for (const a of [-1, 1]) M(c, box(.1, .5, .6), DARK, a * .46, .25, 0); }
  for (const x of [-5.4, 5.4]) { M(root, tube(.05, .05, 5.6, 8), DARK, x, 2.8, -8.4); M(root, ball(.3, 14), mat(0xfff1cf, { glow: .7 }), x, 5.8, -8.4); }
  return bake(root);
}
