// The apology in the sorting tray, painted (design/stage-95-plan.md): a picture for each sentence, who let fall which speech bubble, what belongs
// to the weather jingle, the slips that are proof and the ones that are guesses, the ways to answer, and the trays for a question and a statement.
// The meadow's own code (src/world/picnic.ts) puts them out, on the east bank ('quay'), in the sorting room ('sorting') and by the well ('portrait').
import * as THREE from 'three';
import { fill, scene } from './breakfast';
import { text } from './journey';
import { arrow, dot } from './lastbus';
import { C } from './models';
import { cross, customer, glad, slab } from './prices';
import { line } from './tally';

/** irk to sad: a picture for each sentence. mic, bag, bowl: who speaks, grey and lit. cough to words: the jingle. sealed to hunch: proof or guess.
 *  sorry to again: what to do next. ask, sure: the two trays, grey and lit. agree to deaf: what 嗯 means. */
export type ApologyProp = `apo${'irk' | 'worry' | 'rain' | 'sip' | 'bored' | 'sad' | 'let' | 'spare'
  | 'mic' | 'micfull' | 'bag' | 'bagfull' | 'bowl' | 'bowlfull' | 'cough' | 'drops' | 'words'
  | 'race' | 'late' | 'mix' | 'sorry' | 'forgive' | 'honest' | 'doubt' | 'sealed' | 'rumour' | 'hunch' | 'bow' | 'hide' | 'blame' | 'wait' | 'answer' | 'again' | 'blank'
  | 'found' | 'forgot' | 'what' | 'sure' | 'hard' | 'mm' | 'ask' | 'askfull' | 'tick' | 'tickfull' | 'agree' | 'listen' | 'deaf'}`;

type Ctx = CanvasRenderingContext2D;
const INK = '#3a2430', RED = '#d8342b', LEAF = '#2f9a4a', PALE = '#cfeefb', GOLD = '#f2b52a', SKY = '#2f78c4', ROSE = '#d85a8a', WHITE = '#ffffff', PAPER = '#f2dfb6', BROWN = '#8a5a34', GREY = '#8a96a8', SKIN = '#f3c89c', CREAM = '#fff6dc', NIGHT = '#26305c', DIM = '#c8c6cc', DOT_COAT = '#d8342b';
const WOODEN = 0xd0a874, TILE = 0xdfe4ea, GRASS = 0x9fc88a, FLAT = 0xa8a4b0, BLUE_FRAME = 0x2f78c4, GREEN_FRAME = 0x2f7a52;

// ---- Small painted things ---------------------------------------------------------------------------------------------------------------------
const who = (c: Ctx, x: number, y: number, r: number, coat = SKY, hair = INK): void => { customer(c, x, y, r, coat, hair); glad(c, x, y, r); };
/** Somebody whose mouth turns down. */
const low = (c: Ctx, x: number, y: number, r: number, coat = SKY, hair = BROWN): void => { customer(c, x, y, r, coat, hair); for (const s of [-1, 1]) dot(c, x + s * r * .34, y + r * .08, r * .12, INK); c.strokeStyle = INK; c.lineWidth = r * .13; c.lineCap = 'round'; c.beginPath(); c.arc(x, y + r * .85, r * .36, Math.PI + .3, -.3); c.stroke(); };
const area = (c: Ctx, x: number, y: number, w: number, h: number, col: string): void => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const tick = (c: Ctx, x: number, y: number, r: number): void => line(c, LEAF, r * .36, [x - r * .7, y], [x - r * .15, y + r * .55], [x + r * .8, y - r * .6]);
const paper = (c: Ctx, x: number, y: number, w: number, h: number, col = WHITE): void => { slab(c, x, y, w, h, 3, col); for (let i = 1; i < 5; i++) line(c, GREY, h * .04, [x + w * .12, y + h * i * .19], [x + w * .88, y + h * i * .19]); };
const envelope = (c: Ctx, x: number, y: number, w: number, h: number, col = PAPER): void => { slab(c, x, y, w, h, h * .06, col); line(c, BROWN, h * .07, [x, y], [x + w / 2, y + h * .58], [x + w, y]); };
const drop = (c: Ctx, x: number, y: number, r: number, col = SKY): void => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - r * 1.7); c.quadraticCurveTo(x + r * 1.2, y - r * .2, x + r, y + r * .1); c.arc(x, y + r * .1, r, 0, Math.PI); c.quadraticCurveTo(x - r * 1.2, y - r * .2, x, y - r * 1.7); c.fill(); };
const cloud = (c: Ctx, x: number, y: number, r: number, col = GREY): void => { for (const [dx, dy, k] of [[-.9, .2, .7], [0, -.1, 1], [.9, .2, .75]] as const) dot(c, x + dx * r, y + dy * r, r * k, col); };
const bubble = (c: Ctx, x: number, y: number, w: number, h: number, col = WHITE): void => { slab(c, x - w / 2, y - h / 2, w, h, h * .4, col); c.fillStyle = col; c.beginPath(); c.moveTo(x - w * .2, y + h * .4); c.lineTo(x - w * .32, y + h * .85); c.lineTo(x + w * .04, y + h * .45); c.fill(); };
const clock = (c: Ctx, x: number, y: number, r: number, hour = 0): void => { dot(c, x, y, r, INK); dot(c, x, y, r * .85, WHITE); const a = hour * Math.PI / 6 - Math.PI / 2; line(c, INK, r * .12, [x, y], [x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5]); line(c, INK, r * .08, [x, y], [x, y - r * .7]); };
const moon = (c: Ctx, x: number, y: number, r: number, sky: string): void => { dot(c, x, y, r, '#f6e08a'); dot(c, x + r * .45, y - r * .25, r * .85, sky); };
const cup = (c: Ctx, x: number, y: number, r: number): void => { slab(c, x - r, y - r, r * 2, r * 1.9, r * .3, SKY); c.strokeStyle = SKY; c.lineWidth = r * .25; c.beginPath(); c.arc(x + r, y - r * .1, r * .55, -1.4, 1.4); c.stroke(); for (const s of [-1, 1]) line(c, GREY, r * .1, [x + s * r * .3, y - r * 1.2], [x + s * r * .5, y - r * 1.6], [x + s * r * .2, y - r * 2]); };
const bowlShape = (c: Ctx, x: number, y: number, r: number, col: string): void => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI); c.fill(); c.fillRect(x - r * .4, y + r * .9, r * .8, r * .16); };
const mic = (c: Ctx, x: number, y: number, r: number): void => { slab(c, x - r * .5, y - r * 1.4, r, r * 1.8, r * .5, GREY); for (const k of [-.9, -.5, -.1]) line(c, INK, r * .07, [x - r * .4, y + r * k], [x + r * .4, y + r * k]); c.strokeStyle = INK; c.lineWidth = r * .16; c.beginPath(); c.arc(x, y - r * .1, r * .8, .1, Math.PI - .1); c.stroke(); line(c, INK, r * .16, [x, y + r * .7], [x, y + r * 1.3]); slab(c, x - r * .7, y + r * 1.25, r * 1.4, r * .22, r * .1, INK); };

const picture = (k: string, base: number, frame: number, back: string, draw: (c: Ctx, w: number, h: number) => void) => (): THREE.Group => scene('vtapo' + k, base, frame, (c, w, h) => { fill(c, w, h, back); draw(c, w, h); });
/** A speaker, a tray: grey until it has its bubble or slip, lit after. */
const lit = (k: string, on: boolean, draw: (c: Ctx, w: number, h: number) => void) => (): THREE.Group => scene(`vtapo${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : 0xb8c2cc, (c, w, h) => { fill(c, w, h, on ? CREAM : DIM); draw(c, w, h); if (on) tick(c, w * .9, h * .84, h * .09); });
const MIC = (c: Ctx, w: number, h: number): void => { mic(c, w * .34, h * .48, h * .22); for (const r of [.16, .26, .36]) { c.strokeStyle = SKY; c.lineWidth = h * .025; c.beginPath(); c.arc(w * .46, h * .4, h * r, -.8, .8); c.stroke(); } };
const BAG = (c: Ctx, w: number, h: number): void => { slab(c, w * .24, h * .38, w * .44, h * .46, h * .08, '#2f7a52'); c.strokeStyle = BROWN; c.lineWidth = h * .05; c.beginPath(); c.arc(w * .46, h * .4, h * .22, Math.PI, 0); c.stroke(); envelope(c, w * .36, h * .2, w * .22, h * .24); slab(c, w * .4, h * .52, w * .12, h * .1, 3, GOLD); };
const BOWL = (c: Ctx, w: number, h: number): void => { bowlShape(c, w * .46, h * .46, h * .28, RED); for (const x of [.34, .46, .58]) line(c, GOLD, h * .035, [w * x, h * .46], [w * (x + .03), h * .2]); line(c, BROWN, h * .04, [w * .66, h * .12], [w * .5, h * .46]); };
const ASK = (c: Ctx, w: number, h: number): void => { slab(c, w * .14, h * .56, w * .72, h * .28, h * .06, BROWN); text(c, '?', w * .5, h * .34, h * .46, SKY); };
const TICKED = (c: Ctx, w: number, h: number): void => { slab(c, w * .14, h * .56, w * .72, h * .28, h * .06, BROWN); tick(c, w * .5, h * .34, h * .22); };

const MADE: Record<string, () => THREE.Group> = {
  // ---- The words of the first chapter
  apoirk: picture('irk', TILE, 0xe0523a, '#ffe6ee', (c, w, h) => { low(c, w * .2, h * .34, h * .18, DOT_COAT); for (let i = 0; i < 4; i++) paper(c, w * (.52 + i * .03), h * (.6 - i * .14), w * .3, h * .28, i % 2 ? CREAM : WHITE); for (const [x, y] of [[.34, .2], [.4, .12], [.3, .1]] as const) line(c, RED, h * .03, [w * x, h * y], [w * (x + .04), h * (y - .05)]); }),
  apoworry: picture('worry', TILE, BLUE_FRAME, NIGHT, (c, w, h) => { moon(c, w * .84, h * .18, h * .1, NIGHT); slab(c, w * .08, h * .66, w * .84, h * .2, h * .06, BROWN); low(c, w * .3, h * .4, h * .15, ROSE); slab(c, w * .4, h * .62, w * .48, h * .14, h * .06, PALE); cloud(c, w * .64, h * .3, h * .14); for (const [x, q] of [[.58, '?'], [.7, '!']] as const) text(c, q, w * x, h * .31, h * .17, INK); }),
  aporain: picture('rain', GRASS, GREEN_FRAME, '#8a96b0', (c, w, h) => { area(c, 0, h * .8, w, h * .2, '#7aa86a'); cloud(c, w * .6, h * .18, h * .15, '#5a6478'); for (const [x, y] of [[.5, .42], [.64, .5], [.78, .4], [.58, .62], [.86, .6], [.72, .68]] as const) drop(c, w * x, h * y, h * .04, WHITE); slab(c, w * .08, h * .22, w * .2, h * .58, 4, BROWN); low(c, w * .34, h * .34, h * .14, GOLD); }),
  aposip: picture('sip', WOODEN, C.gold, '#fff0d0', (c, w, h) => { low(c, w * .24, h * .28, h * .19, DOT_COAT, INK); for (const s of [-1, 1]) line(c, RED, h * .03, [w * (.24 + s * .07), h * .2], [w * (.24 + s * .02), h * .24]); who(c, w * .78, h * .3, h * .16, LEAF); line(c, SKIN, h * .06, [w * .72, h * .62], [w * .52, h * .62]); cup(c, w * .48, h * .56, h * .1); }),
  apobored: picture('bored', WOODEN, C.gold, '#eceaf6', (c, w, h) => { low(c, w * .34, h * .34, h * .18, SKY, BROWN); slab(c, w * .12, h * .72, w * .46, h * .12, h * .04, BROWN); clock(c, w * .76, h * .34, h * .22, 2); text(c, 'z z', w * .54, h * .16, h * .14, GREY); }),
  aposad: picture('sad', TILE, BLUE_FRAME, PALE, (c, w, h) => { low(c, w * .34, h * .32, h * .2, ROSE); for (const s of [-1, 1]) drop(c, w * .34 + s * h * .1, h * .52, h * .035); envelope(c, w * .6, h * .3, w * .3, h * .28); }),
  apolet: picture('let', TILE, 0xe0523a, '#ffe6ee', (c, w, h) => { for (const [i, col] of [SKY, LEAF, GOLD].entries()) low(c, w * (.18 + i * .3), h * .38, h * .13, col); slab(c, w * .26, h * .06, w * .48, h * .2, 4, NIGHT); text(c, '0 : 3', w * .5, h * .165, h * .16, CREAM); }),
  apospare: picture('spare', TILE, C.gold, '#eceaf6', (c, w, h) => { slab(c, w * .3, h * .16, w * .4, h * .68, 6, WHITE); text(c, '?', w * .5, h * .5, h * .4, GREY); }),
  // ---- Whose bubble is it
  apomic: lit('mic', false, MIC), apomicfull: lit('mic', true, MIC),
  apobag: lit('bag', false, BAG), apobagfull: lit('bag', true, BAG),
  apobowl: lit('bowl', false, BOWL), apobowlfull: lit('bowl', true, BOWL),
  // ---- What the jingle is made of
  apocough: picture('cough', WOODEN, C.gold, '#fff0d0', (c, w, h) => { low(c, w * .3, h * .32, h * .2, LEAF, INK); for (const r of [.1, .18, .26]) { c.strokeStyle = GREY; c.lineWidth = h * .03; c.beginPath(); c.arc(w * .42, h * .48, h * r, -.6, .6); c.stroke(); } text(c, '咳！', w * .74, h * .4, h * .22, INK); }),
  apodrops: picture('drops', TILE, BLUE_FRAME, PALE, (c, w, h) => { cloud(c, w * .4, h * .28, h * .18, WHITE); for (const [x, y] of [[.28, .6], [.4, .72], [.52, .6], [.36, .84]] as const) drop(c, w * x, h * y, h * .05); text(c, '♪ ♪', w * .78, h * .4, h * .24, GOLD); }),
  apowords: picture('words', WOODEN, C.gold, '#e4f6dc', (c, w, h) => { who(c, w * .24, h * .38, h * .17, ROSE); bubble(c, w * .68, h * .36, w * .44, h * .42); text(c, '对不起', w * .68, h * .36, h * .17, INK); }),
  // ---- The words of the second chapter
  aporace: picture('race', GRASS, GREEN_FRAME, PALE, (c, w, h) => { area(c, 0, h * .72, w, h * .28, '#d8a868'); who(c, w * .34, h * .28, h * .17, SKY); dot(c, w * .34, h * .62, h * .08, GOLD); line(c, RED, h * .03, [w * .28, h * .48], [w * .34, h * .58], [w * .4, h * .48]); for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) area(c, w * (.68 + i * .05), h * (.14 + k * .1), w * .05, h * .1, (i + k) % 2 ? INK : WHITE); line(c, BROWN, h * .03, [w * .68, h * .14], [w * .68, h * .72]); }),
  apolate: picture('late', GRASS, GREEN_FRAME, PALE, (c, w, h) => { area(c, 0, h * .76, w, h * .24, '#9fd08a'); slab(c, w * .1, h * .4, w * .46, h * .3, h * .07, GOLD); for (const x of [.15, .28, .4]) slab(c, w * x, h * .45, w * .09, h * .11, 2, PALE); for (const x of [.2, .46]) dot(c, w * x, h * .72, h * .06, INK); line(c, INK, h * .025, [w * .46, h * .74], [w * .56, h * .84]); clock(c, w * .78, h * .3, h * .2, 9); low(c, w * .78, h * .6, h * .09, SKY); }),
  apomix: picture('mix', WOODEN, C.gold, '#fff0d0', (c, w, h) => { who(c, w * .2, h * .38, h * .16, LEAF); low(c, w * .8, h * .38, h * .16, ROSE); arrow(c, SKY, h * .04, w * .34, h * .34, w * .6, h * .34); arrow(c, RED, h * .04, w * .66, h * .5, w * .4, h * .5); text(c, '?', w * .5, h * .16, h * .2, INK); }),
  apobow: picture('bow', TILE, BLUE_FRAME, PALE, (c, w, h) => { slab(c, w * .58, h * .12, w * .34, h * .28, 2, '#2f7a52'); who(c, w * .76, h * .46, h * .16, NIGHT); c.save(); c.translate(w * .28, h * .56); c.rotate(.55); low(c, 0, -h * .16, h * .13, SKY, INK); c.restore(); }),
  apoforgive: picture('forgive', WOODEN, C.gold, '#ffe6ee', (c, w, h) => { who(c, w * .24, h * .36, h * .17, SKY); who(c, w * .76, h * .36, h * .17, ROSE); line(c, SKIN, h * .05, [w * .32, h * .7], [w * .5, h * .66]); line(c, SKIN, h * .05, [w * .68, h * .7], [w * .5, h * .66]); text(c, '♥', w * .5, h * .24, h * .22, RED); }),
  apohonest: picture('honest', WOODEN, GREEN_FRAME, '#e4f6dc', (c, w, h) => { who(c, w * .28, h * .34, h * .17, LEAF); slab(c, w * .5, h * .5, w * .22, h * .2, h * .05, BROWN); slab(c, w * .57, h * .54, w * .08, h * .06, 2, GOLD); arrow(c, INK, h * .03, w * .52, h * .34, w * .76, h * .34); who(c, w * .86, h * .4, h * .11, GOLD); tick(c, w * .5, h * .18, h * .1); }),
  apodoubt: picture('doubt', TILE, 0xe0523a, '#eceaf6', (c, w, h) => { who(c, w * .2, h * .4, h * .16, SKY); paper(c, w * .5, h * .18, w * .32, h * .5); c.strokeStyle = INK; c.lineWidth = h * .04; c.beginPath(); c.arc(w * .72, h * .46, h * .14, 0, 7); c.stroke(); line(c, INK, h * .05, [w * .8, h * .6], [w * .9, h * .78]); text(c, '?', w * .72, h * .47, h * .16, RED); }),
  // ---- Proof or guess
  aposealed: picture('sealed', WOODEN, C.gold, '#f2e4c0', (c, w, h) => { slab(c, w * .1, h * .6, w * .8, h * .22, h * .04, BROWN); envelope(c, w * .26, h * .22, w * .48, h * .44); dot(c, w * .5, h * .52, h * .06, RED); }),
  aporumour: picture('rumour', TILE, BLUE_FRAME, PALE, (c, w, h) => { who(c, w * .22, h * .42, h * .16, ROSE); who(c, w * .76, h * .42, h * .16, LEAF); bubble(c, w * .48, h * .2, w * .26, h * .22); text(c, '…', w * .48, h * .18, h * .18, INK); }),
  apohunch: picture('hunch', TILE, C.gold, '#eceaf6', (c, w, h) => { who(c, w * .34, h * .46, h * .17, SKY); bubble(c, w * .68, h * .3, w * .4, h * .38); text(c, '?!', w * .68, h * .3, h * .24, INK); }),
  aposorry: picture('sorry', WOODEN, GREEN_FRAME, '#e4f6dc', (c, w, h) => { who(c, w * .26, h * .42, h * .17, ROSE); bubble(c, w * .68, h * .36, w * .46, h * .4); text(c, '对不起', w * .68, h * .36, h * .17, INK); }),
  apohide: picture('hide', TILE, 0xb8c2cc, '#eceaf6', (c, w, h) => { slab(c, w * .5, h * .34, w * .38, h * .5, 6, BROWN); line(c, INK, h * .02, [w * .69, h * .34], [w * .69, h * .84]); low(c, w * .24, h * .38, h * .16, SKY); envelope(c, w * .34, h * .62, w * .14, h * .14); arrow(c, INK, h * .03, w * .42, h * .58, w * .56, h * .5); }),
  apoblame: picture('blame', TILE, 0xe0523a, '#ffe6ee', (c, w, h) => { low(c, w * .24, h * .34, h * .18, DOT_COAT, INK); line(c, SKIN, h * .05, [w * .34, h * .58], [w * .54, h * .42]); line(c, SKIN, h * .03, [w * .54, h * .42], [w * .66, h * .4]); low(c, w * .82, h * .4, h * .12, LEAF); cross(c, w * .52, h * .18, h * .1); }),
  apowait: picture('wait', WOODEN, C.gold, '#eceaf6', (c, w, h) => { who(c, w * .26, h * .42, h * .17, LEAF); clock(c, w * .72, h * .42, h * .24, 3); }),
  apoanswer: picture('answer', WOODEN, GREEN_FRAME, '#e4f6dc', (c, w, h) => { who(c, w * .24, h * .42, h * .17, SKY); envelope(c, w * .5, h * .3, w * .34, h * .34, WHITE); arrow(c, INK, h * .03, w * .5, h * .78, w * .84, h * .78); }),
  apoagain: picture('again', WOODEN, BLUE_FRAME, '#fff0d0', (c, w, h) => { mic(c, w * .26, h * .46, h * .16); c.strokeStyle = SKY; c.lineWidth = h * .06; c.beginPath(); c.arc(w * .66, h * .48, h * .22, .5, Math.PI * 1.85); c.stroke(); c.fillStyle = SKY; c.beginPath(); c.moveTo(w * .76, h * .3); c.lineTo(w * .82, h * .5); c.lineTo(w * .7, h * .46); c.fill(); }),
  apoblank: picture('blank', TILE, 0xb8c2cc, '#f4f2f8', (c, w, h) => paper(c, w * .28, h * .14, w * .44, h * .72)),
  // ---- The words of the third chapter
  apofound: picture('found', GRASS, C.gold, PALE, (c, w, h) => { area(c, 0, h * .78, w, h * .22, '#9fd08a'); who(c, w * .2, h * .38, h * .15, SKY); arrow(c, RED, h * .045, w * .34, h * .5, w * .62, h * .46); who(c, w * .78, h * .34, h * .18, ROSE); for (const [x, y] of [[.66, .14], [.9, .14], [.9, .6]] as const) text(c, '★', w * x, h * y, h * .12, GOLD); }),
  apoforgot: picture('forgot', TILE, BLUE_FRAME, '#eceaf6', (c, w, h) => { low(c, w * .34, h * .4, h * .2, SKY, INK); line(c, SKIN, h * .06, [w * .48, h * .7], [w * .46, h * .28]); bubble(c, w * .74, h * .26, w * .3, h * .3); text(c, '？', w * .74, h * .26, h * .22, INK); }),
  apowhat: picture('what', TILE, 0xe0523a, '#ffe6ee', (c, w, h) => { slab(c, w * .1, h * .64, w * .36, h * .1, 3, BROWN); slab(c, w * .14, h * .4, w * .12, h * .24, 2, SKY); c.save(); c.translate(w * .34, h * .56); c.rotate(1.2); slab(c, -h * .06, -h * .12, h * .12, h * .24, 2, ROSE); c.restore(); text(c, '?', w * .72, h * .46, h * .54, INK); }),
  aposure: picture('sure', GRASS, GREEN_FRAME, PALE, (c, w, h) => { area(c, 0, h * .76, w, h * .24, '#9fd08a'); dot(c, w * .2, h * .24, h * .13, '#ffc23a'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(c, GOLD, h * .025, [w * .2 + Math.cos(a) * h * .17, h * .24 + Math.sin(a) * h * .17], [w * .2 + Math.cos(a) * h * .23, h * .24 + Math.sin(a) * h * .23]); } who(c, w * .66, h * .4, h * .15, SKY); arrow(c, INK, h * .03, w * .92, h * .72, w * .72, h * .72); }),
  apohard: picture('hard', TILE, 0xe0523a, '#fff0d0', (c, w, h) => { paper(c, w * .5, h * .12, w * .38, h * .76); text(c, '?', w * .69, h * .5, h * .3, RED); low(c, w * .24, h * .4, h * .18, SKY, INK); for (const [x, y] of [[.36, .24], [.12, .24]] as const) drop(c, w * x, h * y, h * .035); }),
  apomm: picture('mm', WOODEN, C.gold, '#fff0d0', (c, w, h) => { who(c, w * .3, h * .42, h * .18, LEAF); bubble(c, w * .7, h * .32, w * .34, h * .34); tick(c, w * .7, h * .31, h * .1); for (const y of [.72, .8]) line(c, GREY, h * .025, [w * .42, h * y], [w * .52, h * (y - .05)]); }),
  // ---- A question and a statement
  apoask: lit('ask', false, ASK), apoaskfull: lit('ask', true, ASK),
  apotick: lit('tick', false, TICKED), apotickfull: lit('tick', true, TICKED),
  // ---- What 嗯 may mean
  apoagree: picture('agree', WOODEN, GREEN_FRAME, '#e4f6dc', (c, w, h) => { who(c, w * .24, h * .34, h * .16, ROSE); who(c, w * .76, h * .34, h * .16, SKY); line(c, SKIN, h * .08, [w * .34, h * .68], [w * .5, h * .66]); line(c, SKIN, h * .08, [w * .66, h * .68], [w * .5, h * .66]); tick(c, w * .5, h * .2, h * .12); }),
  apolisten: picture('listen', WOODEN, BLUE_FRAME, '#fff0d0', (c, w, h) => { who(c, w * .24, h * .42, h * .17, LEAF); bubble(c, w * .68, h * .36, w * .44, h * .42); text(c, '…?', w * .68, h * .36, h * .24, INK); }),
  apodeaf: picture('deaf', TILE, 0xb8c2cc, '#eceaf6', (c, w, h) => { low(c, w * .34, h * .42, h * .19, SKY, INK); for (const s of [-1, 1]) dot(c, w * .34 + s * h * .2, h * .42, h * .07, GREY); cross(c, w * .74, h * .42, h * .16); }),
};

/** The model of one thing of this stage, or null when the name is not one of its things. */
export const apologyProp = (k: string): THREE.Group | null => MADE[k]?.() ?? null;
