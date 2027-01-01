// What lies on the warden's table in Stage 89 (design/stage-89-plan.md): the pictures of the survey, the estimate and the report, and the boards that count heads.
// The meadow's own code (src/world/picnic.ts) puts it all out; the survey is taken in the places 'office' and 'gym' there.
import * as THREE from 'three';
import { fill, scene } from './breakfast';
import { text } from './journey';
import { arrow, dot } from './lastbus';
import { C } from './models';
import { customer, glad, slab } from './prices';
import { line } from './tally';

/** A picture of a sentence (svask to svchange), a small scene with a word missing under it (svfew, svmost, svamong as strips), the columns of the sheet, and the counts. */
export type SurveyProp = `sv${'ask' | 'state' | 'now' | 'real' | 'fact' | 'guess' | 'result' | 'count' | 'staff' | 'few' | 'split' | 'most' | 'among' | 'whole' | 'done' | 'arrive' | 'agree' | 'almost' | 'common' | 'change'
  | 'sheet' | 'dotted' | 'colright' | 'coldots' | 'colswap' | 'moveright' | 'movemore' | 'moveless' | 'mutecounted' | 'mutegone' | 'muteyes' | 'hands' | 'sorter' | 'rule' | 'map'}`;

type Ctx = CanvasRenderingContext2D;
const INK = '#3a2430', RED = '#d8342b', LEAF = '#2f9a4a', DIM = '#4c4860', PALE = '#f4f2f8', GOLD = '#f2b52a', SKY = '#2f78c4', ROSE = '#d85a8a', WHITE = '#ffffff', MINT = '#d8f2e6', PAPER = '#f2dfb6', BROWN = '#8a5a34', GREY = '#8a96b0', STEELY = '#5a6478';
const WOODEN = 0xd0a874;
const COATS = [SKY, ROSE, LEAF, GOLD, BROWN, STEELY] as const;

const who = (c: Ctx, x: number, y: number, r: number, coat: string = SKY, hair = INK): void => { customer(c, x, y, r, coat, hair); glad(c, x, y, r); };
/** A head that is only drawn in dots: somebody who is written down and is not there, or is there and is not written down. */
const ghost = (c: Ctx, x: number, y: number, r: number): void => { c.save(); c.setLineDash([r * .34, r * .26]); c.strokeStyle = GREY; c.lineWidth = r * .2; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.beginPath(); c.arc(x, y + r * 2.1, r * 1.35, Math.PI, 0); c.stroke(); c.restore(); };
const card = (c: Ctx, x: number, y: number, w: number, h: number, col = WHITE): void => { slab(c, x, y, w, h, Math.min(w, h) * .08, col); };
const tick = (c: Ctx, x: number, y: number, s: number, col = LEAF): void => line(c, col, s * .28, [x - s * .5, y], [x - s * .1, y + s * .4], [x + s * .6, y - s * .4]);
const cross = (c: Ctx, x: number, y: number, s: number, col = RED): void => { line(c, col, s * .26, [x - s * .4, y - s * .4], [x + s * .4, y + s * .4]); line(c, col, s * .26, [x + s * .4, y - s * .4], [x - s * .4, y + s * .4]); };
const hand = (c: Ctx, x: number, y: number, r: number, up: boolean, col = ROSE): void => { if (up) { line(c, col, r * .42, [x + r * .8, y + r * 1.4], [x + r * 1.5, y - r * .2]); dot(c, x + r * 1.55, y - r * .4, r * .36, '#f6cda4'); } else line(c, col, r * .42, [x + r * .8, y + r * 1.4], [x + r * 1.4, y + r * 2.4]); };
/** A row of heads; n of them, from x to x + w. */
const row = (c: Ctx, n: number, x: number, y: number, w: number, r: number, draw: (i: number, px: number) => void = (i, px) => who(c, px, y, r, COATS[i % 6])): void => { for (let i = 0; i < n; i++) draw(i, x + (n === 1 ? w / 2 : i * w / (n - 1))); };
const house = (c: Ctx, x: number, y: number, w: number, h: number, roof = RED): void => { c.fillStyle = roof; c.beginPath(); c.moveTo(x - w * .1, y + h * .4); c.lineTo(x + w / 2, y); c.lineTo(x + w * 1.1, y + h * .4); c.fill(); slab(c, x, y + h * .38, w, h * .62, 0, '#f6e2c0'); slab(c, x + w * .36, y + h * .62, w * .28, h * .38, 0, BROWN); };
/** A stamp with a wavy edge: what the sorter sends back. */
const stamp = (c: Ctx, x: number, y: number, s: number): void => { slab(c, x, y, s, s * 1.15, 2, PAPER); for (let i = 0; i < 5; i++) { dot(c, x + (i + .5) * s / 5, y, s * .07, WHITE); dot(c, x + (i + .5) * s / 5, y + s * 1.15, s * .07, WHITE); } dot(c, x + s / 2, y + s * .55, s * .22, RED); };

const picture = (k: string, back: string, draw: (c: Ctx, w: number, h: number) => void) => (): THREE.Group => scene('vtsv' + k, WOODEN, C.gold, (c, w, h) => { fill(c, w, h, back); draw(c, w, h); });
/** One column of the clerk's sheet: its heading and what is written under it. */
const column = (c: Ctx, w: number, h: number, i: number, n: number, head: string, col: string, body: (x: number, wide: number) => void): void => { const gap = w * .025, wide = (w - gap * (n + 1)) / n, x = gap + i * (wide + gap); card(c, x, h * .05, wide, h * .9); slab(c, x, h * .05, wide, h * .2, 4, col); text(c, head, x + wide / 2, h * .155, h * .12, WHITE); body(x, wide); };
/** The sheet with the estimate, the report and the result. Where the estimate is written, and what that does. */
const columns = (k: 'right' | 'dots' | 'swap'): (() => THREE.Group) => picture('col' + k, '#eaf4ee', (c, w, h) => {
  column(c, w, h, 0, 3, '估计', SKY, (x, wide) => text(c, k === 'right' ? '20' : k === 'swap' ? '12' : '—', x + wide / 2, h * .52, h * .24, INK));
  column(c, w, h, 1, 3, '实际', LEAF, (x, wide) => text(c, k === 'swap' ? '20' : '12', x + wide / 2, h * .52, h * .24, INK));
  column(c, w, h, 2, 3, '结果', ROSE, (x, wide) => { if (k !== 'dots') { text(c, '?', x + wide / 2, h * .52, h * .24, DIM); return; } text(c, '20', x + wide / 2, h * .36, h * .14, INK); for (let j = 0; j < 9; j++) ghost(c, x + wide * (.2 + (j % 3) * .3), h * (.5 + Math.floor(j / 3) * .14), h * .035); });
});
/** Staff above, guests below, after one of the staff has crossed over, and the number of heads that is written under them. */
const moved = (k: 'right' | 'more' | 'less', total: string): (() => THREE.Group) => picture('move' + k, '#fff6e4', (c, w, h) => {
  slab(c, w * .03, h * .05, w * .94, h * .28, 6, '#d8e8fb'); slab(c, w * .03, h * .36, w * .94, h * .28, 6, '#fde4ee');
  row(c, k === 'less' ? 1 : 2, w * .2, h * .14, w * .25, h * .055, (_, px) => who(c, px, h * .14, h * .055, SKY));
  row(c, k === 'more' ? 6 : 5, w * .14, h * .45, w * .72, h * .052, i => who(c, w * .14 + i * w * .72 / (k === 'more' ? 5 : 4), h * .45, h * .052, i === 0 ? SKY : ROSE));
  arrow(c, INK, h * .03, w * .6, h * .12, w * .6, h * .4);
  text(c, total, w * .5, h * .82, h * .3, INK);
});
/** The second survey: eleven hands, and one person who says nothing. */
const silent = (k: 'counted' | 'gone' | 'yes'): (() => THREE.Group) => picture('mute' + k, '#f4f2f8', (c, w, h) => {
  const r = h * .055, at = (i: number): [number, number] => [w * (.12 + (i % 6) * .15), h * (i < 6 ? .14 : .42)];
  for (let i = 0; i < 12; i++) { const [x, y] = at(i); if (i === 11 && k === 'gone') { ghost(c, x, y, r); continue; } who(c, x, y, r, COATS[i % 6]); if (i !== 11 || k === 'yes') hand(c, x, y, r, true); }
  const [mx, my] = at(11);
  if (k === 'counted') text(c, '?', mx + r * 2.2, my - r * .4, h * .14, RED);
  card(c, w * .06, h * .68, w * .88, h * .27, k === 'counted' ? MINT : WHITE);
  text(c, k === 'counted' ? '12 = 11 ✓ + 1 ?' : k === 'gone' ? '11 = 11 ✓' : '12 = 12 ✓', w * .5, h * .815, h * .15, INK);
});

const MADE: Record<SurveyProp, () => THREE.Group> = {
  // 89A: estimate first.
  svask: picture('ask', MINT, (c, w, h) => { who(c, w * .2, h * .32, h * .15, '#2a9a92'); card(c, w * .28, h * .46, w * .2, h * .34, PAPER); for (let i = 0; i < 4; i++) line(c, STEELY, h * .02, [w * .31, h * (.54 + i * .07)], [w * .44, h * (.54 + i * .07)]); row(c, 3, w * .62, h * .42, w * .3, h * .08); text(c, '?', w * .77, h * .16, h * .24, RED); card(c, w * .62, h * .72, w * .3, h * .16, WHITE); text(c, '✓ ✗ ✓', w * .77, h * .8, h * .1, INK); }),
  svstate: picture('state', '#e4f1fb', (c, w, h) => { who(c, w * .18, h * .46, h * .17, SKY); card(c, w * .38, h * .1, w * .58, h * .56); for (let i = 0; i < 4; i++) { dot(c, w * .44, h * (.2 + i * .12), h * .025, ROSE); line(c, STEELY, h * .025, [w * .49, h * (.2 + i * .12)], [w * (.88 - (i % 2) * .1), h * (.2 + i * .12)]); } c.strokeStyle = BROWN; c.lineWidth = h * .045; c.beginPath(); c.arc(w * .78, h * .72, h * .13, 0, 7); c.stroke(); line(c, BROWN, h * .06, [w * .84, h * .83], [w * .91, h * .93]); }),
  svnow: picture('now', '#fff6e4', (c, w, h) => { card(c, w * .05, h * .08, w * .42, h * .52); slab(c, w * .05, h * .08, w * .42, h * .14, 3, RED); for (let i = 0; i < 12; i++) { const x = w * (.1 + (i % 4) * .11), y = h * (.3 + Math.floor(i / 4) * .11); dot(c, x, y, h * .02, i === 5 ? RED : GREY); if (i === 5) { c.strokeStyle = RED; c.lineWidth = h * .02; c.beginPath(); c.arc(x, y, h * .055, 0, 7); c.stroke(); } } who(c, w * .7, h * .28, h * .15, LEAF); slab(c, w * .52, h * .68, w * .44, h * .07, 2, BROWN); slab(c, w * .58, h * .46, w * .14, h * .22, 2, PAPER); text(c, '今天', w * .26, h * .76, h * .16, INK); }),
  svreal: picture('real', '#eaf4ee', (c, w, h) => { card(c, w * .04, h * .1, w * .42, h * .62); card(c, w * .54, h * .1, w * .42, h * .62); for (let i = 0; i < 6; i++) ghost(c, w * (.12 + (i % 3) * .13), h * (.24 + Math.floor(i / 3) * .28), h * .05); for (let i = 0; i < 3; i++) who(c, w * (.62 + i * .13), h * .34, h * .055, COATS[i]); text(c, '6?', w * .25, h * .84, h * .16, GREY); text(c, '3', w * .75, h * .84, h * .2, INK); tick(c, w * .9, h * .84, h * .1); }),
  svfact: picture('fact', '#fde4ee', (c, w, h) => { card(c, w * .06, h * .16, w * .4, h * .6, BROWN); for (let i = 0; i < 6; i++) line(c, PAPER, h * .025, [w * .09, h * (.24 + i * .09)], [w * (.2 + (i % 3) * .1), h * (.3 + (i % 2) * .2)], [w * .43, h * (.28 + i * .08)]); text(c, '难?', w * .26, h * .86, h * .17, RED); arrow(c, INK, h * .045, w * .49, h * .46, w * .57, h * .46); card(c, w * .6, h * .16, w * .34, h * .6); dot(c, w * .77, h * .46, h * .15, LEAF); tick(c, w * .77, h * .46, h * .13, WHITE); text(c, '一下!', w * .77, h * .86, h * .15, LEAF); }),
  svguess: picture('guess', '#fff0d0', (c, w, h) => { slab(c, 0, h * .66, w, h * .22, 0, GREY); for (const [x, col] of [[.04, RED], [.28, SKY], [.52, GOLD]] as const) { slab(c, w * x, h * .54, w * .2, h * .18, 6, col); slab(c, w * (x + .04), h * .44, w * .11, h * .12, 4, col); for (const dx of [.04, .16]) dot(c, w * (x + dx), h * .73, h * .045, INK); } dot(c, w * .82, h * .3, h * .2, WHITE); line(c, INK, h * .03, [w * .82, h * .3], [w * .82, h * .17]); line(c, INK, h * .03, [w * .82, h * .3], [w * .9, h * .36]); text(c, '晚?', w * .27, h * .22, h * .22, RED); }),
  svresult: picture('result', '#e4f1fb', (c, w, h) => { card(c, w * .06, h * .24, w * .48, h * .46, PAPER); line(c, BROWN, h * .03, [w * .06, h * .25], [w * .3, h * .5], [w * .54, h * .25]); dot(c, w * .3, h * .5, h * .065, RED); card(c, w * .64, h * .16, w * .3, h * .56); slab(c, w * .64, h * .16, w * .3, h * .15, 3, RED); text(c, '明天', w * .79, h * .52, h * .15, INK); text(c, '?', w * .3, h * .84, h * .2, DIM); }),
  // 89B: a person or a slip.
  svcount: picture('count', '#eaf4ee', (c, w, h) => { for (let i = 0; i < 12; i++) who(c, w * (.1 + (i % 6) * .14), h * (.12 + Math.floor(i / 6) * .26), h * .055, COATS[i % 6]); card(c, w * .2, h * .64, w * .6, h * .3); text(c, '1, 2, 3 … 12', w * .5, h * .79, h * .14, INK); }),
  svstaff: picture('staff', '#fdeee2', (c, w, h) => { who(c, w * .7, h * .3, h * .16, '#e08a2a'); slab(c, w * .62, h * .6, w * .16, h * .08, 2, WHITE); slab(c, w * .5, h * .72, w * .46, h * .2, 3, BROWN); text(c, '工作', w * .73, h * .82, h * .11, WHITE); who(c, w * .2, h * .42, h * .14, SKY); text(c, '?', w * .32, h * .2, h * .24, RED); }),
  svfew: picture('few', '#f4f2f8', (c, w, h) => { for (let i = 0; i < 12; i++) { const x = w * (.1 + (i % 4) * .17), y = h * (.12 + Math.floor(i / 4) * .25); if (i === 7 || i === 11) { who(c, x, y, h * .055, GOLD); continue; } customer(c, x, y, h * .055, GREY, STEELY, false); } card(c, w * .8, h * .26, w * .17, h * .3); text(c, '!', w * .885, h * .41, h * .22, RED); text(c, '2 / 12', w * .5, h * .9, h * .12, INK); }),
  svsplit: picture('split', '#eaf4ee', (c, w, h) => { for (const [i, col] of [SKY, ROSE, LEAF].entries()) { const x = w * (.02 + i * .335); card(c, x, h * .12, w * .29, h * .66); slab(c, x, h * .12, w * .29, h * .12, 3, col); for (let j = 0; j < 4; j++) who(c, x + w * (.08 + (j % 2) * .13), h * (.34 + Math.floor(j / 2) * .24), h * .045, col); text(c, `${i + 1}`, x + w * .145, h * .89, h * .13, INK); } }),
  svmost: picture('most', '#e4f1fb', (c, w, h) => { for (let i = 0; i < 12; i++) { const x = w * (.11 + (i % 4) * .2), y = h * (.12 + Math.floor(i / 4) * .25); if (i === 3 || i === 11) { slab(c, x - h * .08, y + h * .08, h * .16, h * .1, 2, BROWN); continue; } who(c, x, y, h * .057, COATS[i % 6]); } text(c, '10 / 12', w * .5, h * .9, h * .13, INK); }),
  svamong: picture('among', '#fff6e4', (c, w, h) => { for (const [i, col] of [SKY, ROSE, LEAF].entries()) { const x = w * (.1 + i * .29); card(c, x, h * .2, w * .22, h * .52, col); slab(c, x + w * .03, h * .28, w * .16, h * .1, 2, WHITE); if (i === 2) { text(c, '小说', x + w * .11, h * .33, h * .08, INK); c.strokeStyle = RED; c.lineWidth = h * .03; c.beginPath(); c.arc(x + w * .11, h * .46, h * .3, 0, 7); c.stroke(); } } text(c, '3 → 1', w * .5, h * .9, h * .13, INK); }),
  svwhole: picture('whole', '#e4f1fb', (c, w, h) => { slab(c, 0, h * .76, w, h * .24, 0, GREY); c.fillStyle = WHITE; c.beginPath(); c.moveTo(w * .52, h * .2); c.lineTo(w * .92, h * .14); c.lineTo(w * .97, h * .2); c.lineTo(w * .55, h * .3); c.fill(); line(c, WHITE, h * .05, [w * .72, h * .2], [w * .66, h * .06]); for (const [x, r, col] of [[.1, .1, SKY], [.26, .09, ROSE], [.41, .075, GOLD], [.54, .065, LEAF]] as const) who(c, w * x, h * .48, h * r, col); who(c, w * .84, h * .48, h * .1, BROWN); text(c, '！', w * .7, h * .5, h * .18, RED); }),
  // 89C: all but one.
  svdone: picture('done', MINT, (c, w, h) => { for (let i = 0; i < 4; i++) { const y = h * (.12 + i * .19); card(c, w * .1, y, w * .8, h * .15); for (let j = 0; j < 3; j++) line(c, STEELY, h * .018, [w * .16, y + h * (.035 + j * .038)], [w * .6, y + h * (.035 + j * .038)]); tick(c, w * .77, y + h * .08, h * .09); } }),
  svarrive: picture('arrive', '#fff0d0', (c, w, h) => { card(c, w * .05, h * .05, w * .9, h * .18, '#35604a'); text(c, '一班', w * .5, h * .14, h * .12, WHITE); for (let i = 0; i < 10; i++) { const x = w * (.12 + (i % 5) * .19), y = h * (.36 + Math.floor(i / 5) * .3); who(c, x, y, h * .057, COATS[i % 6]); slab(c, x - h * .1, y + h * .18, h * .2, h * .05, 2, BROWN); } }),
  svagree: picture('agree', '#e4f1fb', (c, w, h) => { card(c, w * .2, h * .04, w * .6, h * .22); text(c, '计划', w * .42, h * .15, h * .13, INK); tick(c, w * .66, h * .15, h * .1); for (let i = 0; i < 8; i++) { const x = w * (.1 + (i % 4) * .23), y = h * (.44 + Math.floor(i / 4) * .26); who(c, x, y, h * .06, COATS[i % 6]); hand(c, x, y, h * .06, true); } }),
  svalmost: picture('almost', '#eaf4ee', (c, w, h) => { card(c, w * .08, h * .18, w * .84, h * .24); slab(c, w * .11, h * .23, w * .78 * .9, h * .14, 3, LEAF); text(c, '9 / 10', w * .5, h * .58, h * .2, INK); for (let i = 0; i < 10; i++) { const x = w * (.09 + i * .091); card(c, x, h * .74, w * .075, h * .18, i < 9 ? PAPER : PALE); if (i < 9) tick(c, x + w * .037, h * .83, h * .06); } }),
  svcommon: picture('common', '#fde4ee', (c, w, h) => { for (let i = 0; i < 6; i++) { const x = w * (.14 + (i % 3) * .34), y = h * (.1 + Math.floor(i / 3) * .46); who(c, x, y, h * .07, COATS[i]); slab(c, x + h * .11, y + h * .11, h * .09, h * .16, 3, INK); slab(c, x + h * .125, y + h * .128, h * .06, h * .11, 2, '#9ad8ff'); text(c, '¥', x + h * .155, y + h * .18, h * .07, INK); } }),
  svchange: picture('change', '#e4f1fb', (c, w, h) => { card(c, w * .02, h * .14, w * .42, h * .62, PAPER); house(c, w * .14, h * .42, w * .18, h * .3, BROWN); arrow(c, INK, h * .045, w * .46, h * .45, w * .54, h * .45); card(c, w * .56, h * .14, w * .42, h * .62); for (const [x, y, ht] of [[.58, .3, .42], [.68, .2, .52], [.79, .36, .36], [.89, .26, .46]] as const) { slab(c, w * x, h * y, w * .075, h * ht, 2, COATS[Math.round(x * 30) % 6]); for (let j = 0; j < 3; j++) slab(c, w * (x + .02), h * (y + .05 + j * .09), w * .035, h * .04, 1, WHITE); } }),
  // The sheets and the counts.
  svsheet: picture('sheet', '#eaf4ee', (c, w, h) => { column(c, w, h, 0, 2, '人数', SKY, (x, wide) => text(c, '12', x + wide / 2, h * .56, h * .28, INK)); column(c, w, h, 1, 2, '回信', ROSE, (x, wide) => { text(c, '0', x + wide / 2, h * .46, h * .28, INK); stamp(c, x + wide * .3, h * .66, wide * .18); stamp(c, x + wide * .54, h * .68, wide * .18); }); }),
  svdotted: picture('dotted', '#f4f2f8', (c, w, h) => { for (let i = 0; i < 15; i++) ghost(c, w * (.1 + (i % 5) * .2), h * (.1 + Math.floor(i / 5) * .3), h * .06); text(c, '?', w * .5, h * .52, h * .4, RED); }),
  svcolright: columns('right'), svcoldots: columns('dots'), svcolswap: columns('swap'),
  svmoveright: moved('right', '12'), svmovemore: moved('more', '13'), svmoveless: moved('less', '11'),
  svmutecounted: silent('counted'), svmutegone: silent('gone'), svmuteyes: silent('yes'),
  svhands: picture('hands', '#fff6e4', (c, w, h) => { for (let i = 0; i < 12; i++) { const x = w * (.1 + (i % 6) * .15), y = h * (.18 + Math.floor(i / 6) * .42); who(c, x, y, h * .06, COATS[i % 6]); hand(c, x, y, h * .06, i !== 9); } text(c, '✋ 11', w * .5, h * .93, h * .12, INK); }),
  svsorter: picture('sorter', '#eaf4ee', (c, w, h) => { card(c, w * .1, h * .1, w * .5, h * .8, STEELY); for (let i = 0; i < 9; i++) slab(c, w * (.14 + (i % 3) * .15), h * (.16 + Math.floor(i / 3) * .2), w * .12, h * .15, 2, '#2a2432'); for (const [x, y] of [[.68, .18], [.78, .4], [.66, .62], [.84, .68]]) stamp(c, w * x, h * y, w * .09); text(c, '0 人', w * .35, h * .82, h * .11, WHITE); }),
  svrule: picture('rule', '#f2dfb6', (c, w, h) => { card(c, w * .08, h * .08, w * .84, h * .84, '#fff6dc'); text(c, '12', w * .3, h * .28, h * .2, INK); text(c, '0', w * .7, h * .28, h * .2, INK); line(c, INK, h * .02, [w * .18, h * .44], [w * .82, h * .44]); for (let i = 0; i < 3; i++) line(c, GREY, h * .025, [w * .18, h * (.56 + i * .12)], [w * (.82 - i * .12), h * (.56 + i * .12)]); line(c, BROWN, h * .045, [w * .66, h * .86], [w * .84, h * .66]); }),
  svmap: picture('map', '#dff0d8', (c, w, h) => { slab(c, 0, h * .7, w, h * .3, 0, '#5ab4e8'); for (const [i, x] of [.06, .3, .54, .78].entries()) house(c, w * x, h * (i % 2 ? .4 : .46), w * .15, h * .28); for (const [x, y] of [[.1, .1], [.36, .06], [.6, .1], [.82, .06]]) text(c, '0', w * (x + .04), h * (y + .14), h * .2, RED); }),
};

export const surveyProp = (k: string): THREE.Group | null => (MADE as Record<string, (() => THREE.Group) | undefined>)[k]?.() ?? null;
