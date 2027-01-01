// What stands in the town office in Stage 78 (design/stage-78-plan.md): the doors of the departments, an application with two lines for a name, a copier that fills in the first name twice, folders for the counter, and the carbon sheet underneath.
// The office itself is that of Stage 47 (src/world/office.ts). The meadow's own code (src/world/picnic.ts) puts these things out.
import * as THREE from 'three';
import { fill, oval, scene } from './breakfast';
import { text } from './journey';
import { arrow, dot } from './lastbus';
import { C, M, bake, box, tube } from './models';
import { ground, mark } from './office';
import { cross, slab } from './prices';
import { clock, desk, open, page, school, slate, specs, who } from './rollcall';
import { line } from './tally';

/** A door of the office: where blank forms lie, where cards are made, where papers are kept, where the manager sits. */
type Door = 'tray' | 'card' | 'safe' | 'desk';
/** A line of the form. */
type Field = 'name' | 'addr' | 'phone' | 'date';
/** A button of the copier. small: the one that nobody asks for. */
type Button = 'print' | 'one' | 'two' | 'small';
/** What is in a folder. pig: an application, and a licence that Pigsy made up. */
type Folder = 'apply' | 'proof' | 'both' | 'pig';
/** floor to knock: a picture for each sentence. q…, l…: grey, and the same, found: d… a door, f… a line of the form, c… a button of the copier, b… a folder.
 *  queue: Pigsy at the end of a long queue. family: forms that get smaller and smaller. sheet…: four sheets, of which b is the one written by hand. say…: what one may hand in besides. seq…: a small scene with one word missing under it.
 *  copier: the machine. twice: the form with the first name printed twice. need: what the counter asks for. carbon: the sheet underneath, with both names. */
export type FormProp = `dk${'floor' | 'dept' | 'card' | 'careful' | 'form' | 'fill' | 'doc' | 'mail' | 'print' | 'broken' | 'copy' | 'found' | 'job' | 'living' | 'meets' | 'proof' | 'meeting' | 'homework' | 'late' | 'knock'
  | `${'q' | 'l'}d${Door}` | `${'q' | 'l'}f${Field}` | `${'q' | 'l'}c${Button}` | `${'q' | 'l'}b${Folder}` | 'queue' | 'family' | `sheet${'a' | 'b' | 'c' | 'd'}` | `say${'proof' | 'none' | 'pig'}` | `seq${'broken' | 'apply' | 'copy' | 'living' | 'knock' | 'sorry' | 'hand' | 'open'}` | 'copier' | 'twice' | 'need' | 'carbon'}`;

const WOODEN = 0xd0a874, GRASS = 0x9fc88a, RED = 0xe0523a, BLUE = 0x2f78c4, GREEN = 0x2f7a52, STEEL = 0xb8c2cc, TILE = 0xdfe4ea, FLAT = 0xa8a4b0;
type Ctx = CanvasRenderingContext2D;
const INK = '#3a2430', DOT = '#d8342b', LEAF = '#2f9a4a', DIM = '#4c4860', PAPER = '#fff6dc', GOLD = '#f2b52a', SKY = '#2f78c4', NIGHT = '#26305c', BROWN = '#8a5a34', ROSE = '#d85a8a', GREY = '#d8d4e2', WHITE = '#ffffff', SKIN = '#f3c89c', LINE = '#8a96a8', NAVY = '#2c3e6b', TEAL = '#2a9a92', SILVER = '#8a8794';
/** The village that applied, as it is written on the first line. */
const VILLAGE = '回声村';

// ---- Small painted things -----------------------------------------------------------------------------------------------------------------
/** Rui, grown up, as Stage 76 draws them: a dark blue gown with a gold collar, short black hair and a flat black cap with a gold tassel. */
const rui = (c: Ctx, x: number, y: number, r: number): void => { who(c, x, y, r, NAVY); slab(c, x - r * .5, y + r * .95, r, r * .28, r * .12, GOLD); slab(c, x - r * 1.15, y - r * 1.22, r * 2.3, r * .34, r * .08, INK); slab(c, x + r * .85, y - r * 1.05, r * .14, r * .75, r * .07, GOLD); };
const clerk = (c: Ctx, x: number, y: number, r: number): void => { dot(c, x, y - r * 1.15, r * .45, INK); who(c, x, y, r, TEAL); };
const boss = (c: Ctx, x: number, y: number, r: number): void => { who(c, x, y, r, NAVY, SILVER); specs(c, x, y, r); slab(c, x - r * .13, y + r * 1.05, r * .26, r * .85, 2, DOT); };
const pig = (c: Ctx, x: number, y: number, r: number): void => { slab(c, x - r * 1.3, y + r * .8, r * 2.6, r * 1.6, r * .8, GREEN_COAT); for (const s of [-1, 1]) oval(c, x + s * r * .85, y - r * .55, r * .35, r * .5, '#e88f90'); dot(c, x, y, r, '#f2a5a0'); oval(c, x, y + r * .3, r * .42, r * .3, '#e07a80'); for (const s of [-1, 1]) { dot(c, x + s * r * .15, y + r * .3, r * .08, INK); dot(c, x + s * r * .38, y - r * .15, r * .11, INK); } };
const GREEN_COAT = '#23614f';
/** A sheet of paper: a title bar and n lines to write on. */
const form = (c: Ctx, x: number, y: number, w: number, h: number, n = 3, bar = SKY): void => { slab(c, x - 2, y - 2, w + 4, h + 4, 5, LINE); slab(c, x, y, w, h, 4, WHITE); slab(c, x, y, w, h * .16, 4, bar); for (let i = 0; i < n; i++) line(c, LINE, Math.max(2, h * .025), [x + w * .12, y + h * (.36 + i * .56 / n)], [x + w * .88, y + h * (.36 + i * .56 / n)]); };
const pen = (c: Ctx, x: number, y: number, r: number): void => { line(c, DOT, r * .3, [x + r * .25, y - r * .35], [x + r, y - r * 1.4]); line(c, INK, r * .16, [x, y], [x + r * .25, y - r * .35]); };
const seal = (c: Ctx, x: number, y: number, r: number, col = DOT): void => { c.strokeStyle = col; c.lineWidth = r * .22; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, k = r * (i % 2 ? .24 : .6); c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } c.fill(); };
/** A certificate: a gold frame and a red seal. */
const proof = (c: Ctx, x: number, y: number, w: number, h: number, on = true): void => { slab(c, x, y, w, h, 4, on ? GOLD : DIM); slab(c, x + w * .07, y + h * .07, w * .86, h * .86, 3, on ? PAPER : WHITE); for (let i = 0; i < 2; i++) line(c, LINE, h * .04, [x + w * .22, y + h * (.26 + i * .16)], [x + w * .78, y + h * (.26 + i * .16)]); seal(c, x + w * .5, y + h * .69, h * .15, on ? DOT : DIM); };
const printer = (c: Ctx, x: number, y: number, w: number, h: number, col = LINE): void => { slab(c, x + w * .2, y, w * .6, h * .4, 3, WHITE); slab(c, x, y + h * .3, w, h * .45, h * .08, col); slab(c, x + w * .12, y + h * .56, w * .76, h * .08, 2, INK); dot(c, x + w * .87, y + h * .42, h * .05, '#7be08a'); slab(c, x + w * .2, y + h * .62, w * .6, h * .38, 3, WHITE); for (let i = 0; i < 2; i++) line(c, LINE, h * .035, [x + w * .28, y + h * (.74 + i * .12)], [x + w * .72, y + h * (.74 + i * .12)]); };
const screen = (c: Ctx, x: number, y: number, w: number, h: number): void => { slab(c, x, y, w, h, h * .06, INK); slab(c, x + w * .05, y + h * .07, w * .9, h * .78, 3, '#bfe6fb'); slab(c, x + w * .42, y + h, w * .16, h * .14, 0, INK); slab(c, x + w * .25, y + h * 1.12, w * .5, h * .07, 2, INK); };
const folder = (c: Ctx, x: number, y: number, w: number, h: number, col: string): void => { slab(c, x, y - h * .12, w * .4, h * .3, h * .06, col); slab(c, x, y, w, h, h * .06, col); };
const bubble = (c: Ctx, x: number, y: number, w: number, h: number, say: string, size: number, col = INK): void => { slab(c, x, y, w, h, h * .3, WHITE); c.fillStyle = WHITE; c.beginPath(); c.moveTo(x + w * .2, y + h * .9); c.lineTo(x + w * .16, y + h * 1.3); c.lineTo(x + w * .42, y + h * .9); c.fill(); text(c, say, x + w / 2, y + h * .54, size, col); };
const fish = (c: Ctx, x: number, y: number, r: number, col = SKY): void => { oval(c, x, y, r, r * .55, col); c.fillStyle = col; c.beginPath(); c.moveTo(x + r * .7, y); c.lineTo(x + r * 1.5, y - r * .55); c.lineTo(x + r * 1.5, y + r * .55); c.fill(); dot(c, x - r * .5, y - r * .1, r * .1, WHITE); };
const handset = (c: Ctx, x: number, y: number, r: number, col: string): void => { c.strokeStyle = col; c.lineWidth = r * .42; c.lineCap = 'round'; c.beginPath(); c.arc(x, y + r * .7, r, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); for (const s of [-1, 1]) slab(c, x + s * r * .95 - r * .32, y + r * .2, r * .64, r * .6, r * .15, col); };
/** The application itself, large: two lines for the name. */
const application = (c: Ctx, w: number, h: number, first: string, second: string | null, ink = INK): void => { fill(c, w, h, '#fffdf4'); slab(c, 0, 0, w, h * .2, 0, SKY); text(c, '申请', w * .5, h * .11, h * .15, WHITE); for (const [i, s] of [first, second].entries()) { const y = h * (.44 + i * .32); text(c, String(i + 1), w * .1, y, h * .13, LINE); line(c, LINE, h * .012, [w * .2, y + h * .12], [w * .92, y + h * .12]); if (s) text(c, s, w * .56, y, h * .2, ink); } };

// ---- Doors, lines of the form, buttons, folders ------------------------------------------------------------------------------------------
const SIGN: Record<Door, string> = { tray: '表格', card: '身份证', safe: '文件', desk: '经理' };
/** A door with its sign above it, and what is behind it. */
const door = (k: Door, on: boolean): THREE.Group => scene(`vtdkd${k}${on}`, on ? TILE : FLAT, on ? C.gold : STEEL, (c, w, h) => {
  fill(c, w, h, on ? '#dff2ea' : '#eceaf2'); slab(c, w * .08, h * .05, w * .84, h * .28, h * .05, on ? DOT : DIM); text(c, SIGN[k], w * .5, h * .2, h * .2, WHITE); const col = (x: string): string => on ? x : DIM;
  if (k === 'tray') for (let i = 0; i < 3; i++) form(c, w * (.24 + i * .08), h * (.44 + i * .05), w * .34, h * .42, 3, col(SKY));
  if (k === 'card') { slab(c, w * .22, h * .44, w * .56, h * .46, h * .05, col(TEAL)); slab(c, w * .25, h * .48, w * .5, h * .38, h * .03, WHITE); dot(c, w * .36, h * .6, h * .07, col(BROWN)); slab(c, w * .3, h * .69, w * .12, h * .1, h * .04, col(SKY)); for (let i = 0; i < 3; i++) line(c, LINE, h * .03, [w * .48, h * (.57 + i * .1)], [w * .7, h * (.57 + i * .1)]); }
  if (k === 'safe') { slab(c, w * .28, h * .4, w * .44, h * .56, 4, col(BROWN)); for (let i = 0; i < 3; i++) { slab(c, w * .31, h * (.43 + i * .17), w * .38, h * .14, 3, on ? '#f0d9a8' : GREY); slab(c, w * .45, h * (.48 + i * .17), w * .1, h * .03, 2, INK); } }
  if (k === 'desk') { if (on) boss(c, w * .5, h * .52, h * .11); else { dot(c, w * .5, h * .52, h * .11, DIM); slab(c, w * .4, h * .65, w * .2, h * .2, h * .08, DIM); } desk(c, w * .5, h * .78, w * .6, h * .22); }
});
/** One line of the form, by its picture. on: it is written in. */
const field = (k: Field, on: boolean): THREE.Group => scene(`vtdkf${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => {
  fill(c, w, h, on ? '#fffdf4' : '#eceaf2'); const col = (x: string): string => on ? x : DIM, y = h * .36;
  if (k === 'name') { dot(c, w * .5, y - h * .1, h * .13, col(SKIN)); slab(c, w * .36, y + h * .05, w * .28, h * .2, h * .08, col(GOLD)); }
  if (k === 'addr') { slab(c, w * .38, y - h * .04, w * .24, h * .28, 0, col('#f6e4c4')); c.fillStyle = col(DOT); c.beginPath(); c.moveTo(w * .33, y - h * .02); c.lineTo(w * .5, y - h * .25); c.lineTo(w * .67, y - h * .02); c.fill(); slab(c, w * .47, y + h * .08, w * .07, h * .16, 0, on ? BROWN : WHITE); }
  if (k === 'phone') handset(c, w * .5, y - h * .1, h * .19, col(DOT));
  if (k === 'date') { slab(c, w * .36, y - h * .24, w * .28, h * .48, 4, WHITE); slab(c, w * .36, y - h * .24, w * .28, h * .12, 4, col(DOT)); for (let i = 0; i < 6; i++) slab(c, w * (.39 + i % 3 * .08), y - h * .06 + Math.floor(i / 3) * h * .14, w * .05, h * .08, 2, i === 4 ? col(DOT) : GREY); }
  line(c, col(INK), h * .02, [w * .12, h * .92], [w * .88, h * .92]); text(c, on ? { name: '姓名', addr: '地址', phone: '电话', date: '今天' }[k] : '？', w * .5, h * .78, h * .2, col(INK));
});
/** A button of the copier, with what comes out. */
const button = (k: Button, on: boolean): THREE.Group => scene(`vtdkc${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => {
  fill(c, w, h, on ? '#dff0fb' : '#eceaf2'); const bar = on ? SKY : DIM;
  if (k === 'print') { screen(c, w * .06, h * .22, w * .36, h * .42); form(c, w * .14, h * .28, w * .2, h * .26, 2, bar); } else form(c, w * .1, h * .26, w * .24, h * .5, 3, bar);
  arrow(c, on ? DOT : DIM, h * .045, w * .45, h * .5, w * .56, h * .5);
  if (k === 'two') { form(c, w * .62, h * .16, w * .22, h * .46, 3, bar); form(c, w * .7, h * .32, w * .22, h * .46, 3, bar); } else if (k === 'small') form(c, w * .7, h * .42, w * .1, h * .2, 1, bar); else form(c, w * .66, h * .26, w * .24, h * .5, 3, bar);
  if (k !== 'print') text(c, k === 'two' ? '×2' : k === 'one' ? '×1' : '↓', w * .5, h * .88, h * .17, on ? INK : DIM);
});
const inside = (k: Folder, on: boolean): THREE.Group => scene(`vtdkb${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => {
  fill(c, w, h, on ? '#fff0d0' : '#eceaf2'); const two = k === 'both' || k === 'pig', bar = on ? SKY : DIM;
  if (k !== 'proof') { form(c, w * (two ? .1 : .33), h * .08, w * .34, h * .62, 3, bar); text(c, '申请', w * (two ? .27 : .5), h * .42, h * .15, on ? INK : DIM); }
  if (k === 'proof' || k === 'both') { const x = w * (two ? .54 : .32); proof(c, x, h * .1, w * .36, h * .6, on); }
  if (k === 'pig') { slab(c, w * .54, h * .1, w * .36, h * .6, 4, on ? '#ffd0d8' : WHITE); pig(c, w * .72, h * .28, h * .13); }
  folder(c, w * .06, h * .76, w * .88, h * .22, on ? GOLD : DIM);
});
const SHEET: Record<'a' | 'b' | 'c' | 'd', (c: Ctx, w: number, h: number) => void> = {
  a(c, w, h) { application(c, w, h, VILLAGE, VILLAGE, DIM); },
  b(c, w, h) { application(c, w, h, VILLAGE, null, SKY); line(c, '#d8cfb4', h * .012, [w * .5, h * .2], [w * .5, h]); seal(c, w * .82, h * .8, h * .12); pen(c, w * .2, h * .84, h * .13); },
  c(c, w, h) { application(c, w, h, VILLAGE, VILLAGE, DIM); seal(c, w * .82, h * .8, h * .12, SILVER); },
  d(c, w, h) { fill(c, w, h, '#eceaf2'); form(c, w * .4, h * .34, w * .2, h * .36, 2, DIM); },
};
const pigCard = (c: Ctx, w: number, h: number): void => { fill(c, w, h, '#fff0d0'); slab(c, w * .16, h * .08, w * .68, h * .84, 6, '#ffd0d8'); pig(c, w * .5, h * .36, h * .18); };

const MADE: Record<string, () => THREE.Group> = {
  dkfloor: () => scene('vtdkfloor', TILE, BLUE, (c, w, h) => { fill(c, w, h, '#cfeefb'); slab(c, w * .3, h * .04, w * .64, h * .96, 0, '#f6e4c4'); for (let i = 0; i < 3; i++) { line(c, BROWN, h * .02, [w * .3, h * (.35 + i * .31)], [w * .94, h * (.35 + i * .31)]); text(c, String(3 - i), w * .16, h * (.2 + i * .31), h * .2, i ? LINE : DOT); if (i) for (const x of [.4, .58, .76]) slab(c, w * x, h * (.1 + i * .31), w * .1, h * .15, 2, '#8fd4ff'); } who(c, w * .52, h * .12, h * .075, SKY); desk(c, w * .62, h * .24, w * .34, h * .1); screen(c, w * .66, h * .1, w * .13, h * .1); }),
  dkdept: () => scene('vtdkdept', TILE, C.gold, (c, w, h) => { fill(c, w, h, '#dff2ea'); slab(c, w * .1, h * .04, w * .8, h * .2, 5, NAVY); text(c, '我们部门', w * .5, h * .145, h * .13, WHITE); boss(c, w * .5, h * .46, h * .15); who(c, w * .17, h * .56, h * .1, ROSE, BROWN); who(c, w * .83, h * .56, h * .1, LEAF); arrow(c, DOT, h * .035, w * .26, h * .7, w * .37, h * .62); }),
  dkcard: () => scene('vtdkcard', TILE, RED, (c, w, h) => { fill(c, w, h, '#fff0d0'); slab(c, w * .52, h * .06, w * .42, h * .22, 4, DOT); text(c, '银行', w * .73, h * .175, h * .15, WHITE); slab(c, w * .52, h * .28, w * .42, h * .34, 0, '#bfe6fb'); clerk(c, w * .73, h * .42, h * .09); slab(c, w * .48, h * .6, w * .5, h * .4, 3, BROWN); who(c, w * .18, h * .4, h * .15, SKY); slab(c, w * .32, h * .62, w * .22, h * .22, 5, TEAL); slab(c, w * .32, h * .67, w * .22, h * .045, 0, INK); slab(c, w * .35, h * .75, w * .06, h * .05, 2, GOLD); }),
  dkcareful: () => scene('vtdkcareful', WOODEN, GREEN, (c, w, h) => { fill(c, w, h, '#ffe9c4'); who(c, w * .3, h * .36, h * .16, LEAF); specs(c, w * .3, h * .36, h * .16); desk(c, w * .5, h * .76, w * .84, h * .24); slab(c, w * .52, h * .08, w * .4, h * .58, 5, WHITE); for (let i = 0; i < 4; i++) { mark(c, w * .6, h * (.17 + i * .13), h * .05); line(c, LINE, h * .03, [w * .67, h * (.17 + i * .13)], [w * .87, h * (.17 + i * .13)]); } }),
  dkform: () => scene('vtdkform', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff0d0'); form(c, w * .22, h * .06, w * .56, h * .88, 0); text(c, '名字', w * .36, h * .44, h * .13, INK); slab(c, w * .48, h * .33, w * .26, h * .22, 3, GOLD); slab(c, w * .495, h * .355, w * .23, h * .17, 2, WHITE); text(c, '1', w * .61, h * .45, h * .15, DOT); cross(c, w * .5, h * .76, h * .07); }),
  dkfill: () => scene('vtdkfill', WOODEN, BLUE, (c, w, h) => { fill(c, w, h, '#dff0fb'); form(c, w * .3, h * .1, w * .46, h * .82); for (let i = 0; i < 2; i++) line(c, SKY, h * .045, [w * .36, h * (.35 + i * .15)], [w * (.58 - i * .1), h * (.33 + i * .15)]); pen(c, w * .5, h * .49, h * .22); dot(c, w * .15, h * .26, h * .13, DOT); text(c, '1', w * .15, h * .27, h * .17, WHITE); }),
  dkdoc: () => scene('vtdkdoc', TILE, RED, (c, w, h) => { fill(c, w, h, '#eef4ee'); form(c, w * .07, h * .24, w * .28, h * .56, 3, DOT); text(c, '★', w * .21, h * .66, h * .2, GOLD); arrow(c, DOT, h * .05, w * .41, h * .52, w * .53, h * .52); slab(c, w * .58, h * .14, w * .36, h * .74, 6, DIM); slab(c, w * .61, h * .19, w * .3, h * .64, 4, LINE); dot(c, w * .76, h * .5, h * .12, INK); dot(c, w * .76, h * .5, h * .08, GOLD); }),
  dkmail: () => scene('vtdkmail', WOODEN, BLUE, (c, w, h) => { fill(c, w, h, '#dff0fb'); open(c, w * .05, h * .36, w * .34, h * .32); arrow(c, DOT, h * .045, w * .43, h * .5, w * .53, h * .5); screen(c, w * .57, h * .2, w * .39, h * .52); slab(c, w * .65, h * .32, w * .23, h * .22, 3, WHITE); line(c, DOT, h * .025, [w * .65, h * .33], [w * .765, h * .45], [w * .88, h * .33]); }),
  dkprint: () => scene('vtdkprint', TILE, C.gold, (c, w, h) => { fill(c, w, h, '#fff0d0'); screen(c, w * .05, h * .2, w * .36, h * .44); form(c, w * .11, h * .26, w * .11, h * .26, 1); form(c, w * .24, h * .26, w * .11, h * .26, 1); arrow(c, DOT, h * .045, w * .44, h * .44, w * .53, h * .44); printer(c, w * .57, h * .16, w * .38, h * .7); }),
  dkbroken: () => scene('vtdkbroken', TILE, RED, (c, w, h) => { fill(c, w, h, '#ffe3dc'); printer(c, w * .22, h * .24, w * .56, h * .7, SILVER); line(c, INK, h * .025, [w * .42, h * .46], [w * .5, h * .55], [w * .46, h * .62], [w * .55, h * .72]); for (const [x, r] of [[.36, .07], [.46, .1], [.6, .08]] as const) dot(c, w * x, h * .16, h * r, '#b9b6c4'); cross(c, w * .87, h * .24, h * .09); }),
  dkcopy: () => scene('vtdkcopy', TILE, GREEN, (c, w, h) => { fill(c, w, h, '#e4f6dc'); form(c, w * .07, h * .26, w * .22, h * .46); arrow(c, DOT, h * .05, w * .35, h * .48, w * .47, h * .48); for (const [x, y] of [[.54, .12], [.72, .34]] as const) form(c, w * x, h * y, w * .22, h * .46); text(c, '×2', w * .87, h * .18, h * .18, DOT); }),
  dkfound: () => scene('vtdkfound', WOODEN, GREEN, (c, w, h) => { fill(c, w, h, '#e4f6dc'); who(c, w * .24, h * .38, h * .16, ROSE, BROWN); for (const [i, col] of [SKY, GOLD, LEAF].entries()) slab(c, w * .5, h * (.72 - i * .13), w * (.38 - i % 2 * .04), h * .12, 3, col); form(c, w * .56, h * .1, w * .22, h * .3, 2); mark(c, w * .88, h * .2, h * .11); line(c, SKIN, h * .05, [w * .36, h * .68], [w * .5, h * .52]); }),
  dkjob: () => scene('vtdkjob', WOODEN, BLUE, (c, w, h) => { fill(c, w, h, '#dff0fb'); who(c, w * .2, h * .4, h * .15, LEAF); screen(c, w * .42, h * .14, w * .52, h * .6); form(c, w * .48, h * .22, w * .16, h * .4, 2); arrow(c, DOT, h * .035, w * .67, h * .42, w * .73, h * .42); slab(c, w * .76, h * .34, w * .13, h * .18, 4, BROWN); slab(c, w * .8, h * .28, w * .05, h * .07, 2, BROWN); }),
  dkliving: () => scene('vtdkliving', GRASS, C.gold, (c, w, h) => { fill(c, w, h, '#cfeefb'); dot(c, w * .13, h * .18, h * .1, GOLD); school(c, w * .22, h * .16, w * .42, h * .8); for (const [x, s] of [[.8, .2], [.8, .46], [.8, .72]] as const) { dot(c, w * x, h * s, h * .11, WHITE); mark(c, w * x, h * s, h * .07); } dot(c, w * .1, h * .72, h * .14, LEAF); slab(c, w * .085, h * .78, w * .03, h * .2, 0, BROWN); }),
  dkmeets: () => scene('vtdkmeets', TILE, GREEN, (c, w, h) => { fill(c, w, h, '#e4f6dc'); who(c, w * .24, h * .38, h * .16, SKY); slab(c, w * .48, h * .08, w * .44, h * .84, 5, WHITE); slab(c, w * .48, h * .08, w * .44, h * .2, 5, LEAF); text(c, '要求', w * .7, h * .19, h * .14, WHITE); for (let i = 0; i < 3; i++) { line(c, LINE, h * .035, [w * .53, h * (.42 + i * .18)], [w * .73, h * (.42 + i * .18)]); mark(c, w * .84, h * (.42 + i * .18), h * .07); } }),
  dkproof: () => scene('vtdkproof', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#ffe9c4'); who(c, w * .24, h * .42, h * .16, GOLD); bubble(c, w * .28, h * .04, w * .26, h * .2, '想法', h * .11); proof(c, w * .58, h * .16, w * .34, h * .66); mark(c, w * .92, h * .18, h * .1); }),
  dkmeeting: () => scene('vtdkmeeting', TILE, RED, (c, w, h) => { fill(c, w, h, '#dff0fb'); dot(c, w * .22, h * .3, h * .2, INK); dot(c, w * .22, h * .3, h * .175, WHITE); line(c, INK, h * .03, [w * .22, h * .3], [w * .22, h * .17]); line(c, DOT, h * .03, [w * .22, h * .3], [w * .145, h * .3]); slate(c, w * .5, h * .08, w * .4, h * .22, '会议', .62); boss(c, w * .7, h * .46, h * .1); for (const [x, col] of [[.4, ROSE], [.9, LEAF]] as const) who(c, w * x, h * .54, h * .09, col); slab(c, w * .3, h * .76, w * .68, h * .1, 3, BROWN); }),
  dkhomework: () => scene('vtdkhomework', TILE, C.gold, (c, w, h) => { fill(c, w, h, '#fff0d0'); who(c, w * .18, h * .44, h * .13, SKY); slab(c, w * .3, h * .56, w * .16, h * .24, 3, DOT); slab(c, w * .32, h * .59, w * .12, h * .18, 2, WHITE); arrow(c, DOT, h * .04, w * .49, h * .66, w * .59, h * .66); who(c, w * .8, h * .3, h * .13, '#3a4a86', '#b9b6c4'); specs(c, w * .8, h * .3, h * .13); desk(c, w * .79, h * .62, w * .36, h * .38); }),
  dklate: () => scene('vtdklate', TILE, RED, (c, w, h) => { fill(c, w, h, '#ffe3dc'); clock(c, w * .8, h * .24, h * .17); who(c, w * .32, h * .44, h * .16, LEAF); for (const s of [-1, 1]) oval(c, w * .32 + s * h * .28, h * .32, h * .03, h * .05, '#5fb4e8'); for (let i = 0; i < 3; i++) line(c, LINE, h * .025, [w * .03, h * (.5 + i * .14)], [w * .12, h * (.5 + i * .14)]); slab(c, w * .62, h * .5, w * .32, h * .34, 3, WHITE); text(c, '9:00', w * .78, h * .6, h * .12, LINE); text(c, '9:20', w * .78, h * .75, h * .13, DOT); }),
  dkknock: () => scene('vtdkknock', TILE, BLUE, (c, w, h) => { fill(c, w, h, '#dff2ea'); slab(c, w * .4, h * .08, w * .05, h * .92, 0, BROWN); rui(c, w * .2, h * .42, h * .15); line(c, SKIN, h * .05, [w * .29, h * .7], [w * .39, h * .5]); for (const s of [-.14, 0, .14]) line(c, GOLD, h * .025, [w * .47, h * (.46 + s)], [w * .51, h * (.46 + s * 1.5)]); clerk(c, w * .74, h * .4, h * .13); desk(c, w * .74, h * .74, w * .42, h * .26); for (let i = 0; i < 3; i++) slab(c, w * .84, h * (.68 - i * .06), w * .12, h * .05, 1, i % 2 ? GREY : WHITE); }),
  dkqueue: () => scene('vtdkqueue', FLAT, RED, (c, w, h) => { fill(c, w, h, '#ffe3dc'); for (const [i, col] of [SKY, LEAF, ROSE, TEAL].entries()) who(c, w * (.12 + i * .15), h * .5, h * .08, col); pig(c, w * .8, h * .42, h * .15); text(c, '99', w * .8, h * .14, h * .18, DOT); }),
  dkfamily: () => scene('vtdkfamily', FLAT, RED, (c, w, h) => { fill(c, w, h, '#ffe3dc'); let x = w * .04; for (const k of [.34, .24, .17, .11, .07]) { form(c, x, h * .9 - w * k * .95, w * k * .72, w * k * .95, 1); for (const s of [.3, .7]) dot(c, x + w * k * .72 * s, h * .9 - w * k * .5, w * k * .045, INK); x += w * k * .72 + w * .04; } }),
  dksayproof: () => scene('vtdksayproof', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff0d0'); proof(c, w * .22, h * .06, w * .56, h * .64); text(c, '证明', w * .5, h * .85, h * .22, INK); }),
  dksaynone: () => scene('vtdksaynone', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff0d0'); folder(c, w * .26, h * .26, w * .48, h * .38, GREY); text(c, '没有了', w * .5, h * .85, h * .2, INK); }),
  dksaypig: () => scene('vtdksaypig', WOODEN, C.gold, pigCard),
  // Small scenes with one word missing under them.
  dkseqbroken: () => scene('vtdkseqbroken', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); printer(c, w * .1, h * .14, w * .46, h * .74, SILVER); cross(c, w * .33, h * .46, h * .16); clerk(c, w * .8, h * .44, h * .13); }),
  dkseqapply: () => scene('vtdkseqapply', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); who(c, w * .18, h * .42, h * .14, LEAF); screen(c, w * .36, h * .16, w * .38, h * .5); form(c, w * .43, h * .23, w * .12, h * .32, 2); pen(c, w * .52, h * .46, h * .1); slab(c, w * .82, h * .42, w * .14, h * .2, 4, BROWN); slab(c, w * .865, h * .36, w * .05, h * .07, 2, BROWN); }),
  dkseqcopy: () => scene('vtdkseqcopy', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); form(c, w * .06, h * .3, w * .2, h * .42); arrow(c, DOT, h * .04, w * .31, h * .5, w * .4, h * .5); form(c, w * .47, h * .3, w * .2, h * .42); form(c, w * .73, h * .3, w * .2, h * .42); }),
  dkseqliving: () => scene('vtdkseqliving', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#cfeefb'); school(c, w * .1, h * .2, w * .36, h * .74); for (let i = 0; i < 3; i++) { slab(c, w * .58, h * (.12 + i * .28), w * .34, h * .22, 4, WHITE); mark(c, w * .84, h * (.23 + i * .28), h * .06); } dot(c, w * .67, h * .23, h * .055, GOLD); slab(c, w * .64, h * .47, w * .06, h * .08, 2, SKY); dot(c, w * .67, h * .79, h * .055, LEAF); }),
  dkseqknock: () => scene('vtdkseqknock', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); rui(c, w * .2, h * .42, h * .14); clerk(c, w * .74, h * .42, h * .14); handset(c, w * .92, h * .34, h * .07, DOT); desk(c, w * .74, h * .76, w * .4, h * .24); }),
  dkseqsorry: () => scene('vtdkseqsorry', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); form(c, w * .34, h * .08, w * .56, h * .84, 0); text(c, '1', w * .42, h * .42, h * .12, LINE); text(c, VILLAGE, w * .66, h * .42, h * .15, INK); text(c, '2', w * .42, h * .7, h * .12, LINE); c.setLineDash([6, 6]); line(c, DOT, h * .02, [w * .5, h * .76], [w * .84, h * .76]); c.setLineDash([]); clerk(c, w * .16, h * .44, h * .13); }),
  dkseqhand: () => scene('vtdkseqhand', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); rui(c, w * .16, h * .42, h * .13); form(c, w * .32, h * .4, w * .15, h * .32, 2); proof(c, w * .49, h * .4, w * .17, h * .32); arrow(c, DOT, h * .035, w * .38, h * .84, w * .6, h * .84); clerk(c, w * .84, h * .42, h * .13); }),
  dkseqopen: () => scene('vtdkseqopen', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); dot(c, w * .22, h * .36, h * .2, INK); dot(c, w * .22, h * .36, h * .175, WHITE); line(c, INK, h * .03, [w * .22, h * .36], [w * .22, h * .23]); line(c, DOT, h * .03, [w * .22, h * .36], [w * .145, h * .36]); slab(c, w * .46, h * .1, w * .46, h * .86, 0, BROWN); slab(c, w * .5, h * .16, w * .38, h * .8, 0, '#ffe9a0'); clerk(c, w * .69, h * .48, h * .13); }),
  /** The copier: a big grey machine with a tray, on the floor. */
  dkcopier: () => { const g = new THREE.Group(); ground(g, 2.6, 1.6, TILE); M(g, box(1.8, 1.1, 1), 0xd6dde4, 0, .65, 0); M(g, box(1.9, .3, 1.06), 0x3a4a5c, 0, 1.34, 0); M(g, box(1.8, .12, 1), 0xf2f4f8, 0, 1.56, -.06, -.16); M(g, box(.5, .05, .3), 0x8fd0ee, .5, 1.5, .45, .5); for (const [i, col] of [RED, 0xf6c62c, GREEN].entries()) M(g, tube(.06, .06, .06, 14), col, -.65 + i * .2, 1.52, .46, .5);
    for (let i = 0; i < 2; i++) { M(g, box(1.5, .34, .04), 0xb8c2cc, 0, .36 + i * .44, .51); M(g, box(.4, .06, .05), C.dark, 0, .4 + i * .44, .54); } M(g, box(.8, .05, .8), 0xb8c2cc, 1.2, 1.12, .05, 0, 0, .2); for (let i = 0; i < 4; i++) M(g, box(.62, .03, .5), i % 2 ? 0xffffff : 0xfff6dc, 1.2, 1.18 + i * .035, .05, 0, i * .07, .2); return bake(g); },
  dktwice: () => scene('vtdktwice', WOODEN, C.gold, (c, w, h) => application(c, w, h, VILLAGE, VILLAGE)),
  dkneed: () => scene('vtdkneed', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fffdf4'); slab(c, 0, 0, w, h * .24, 0, DOT); text(c, '材料', w * .5, h * .13, h * .17, WHITE); for (const [i, s] of ['申请', '证明'].entries()) { const y = h * (.44 + i * .32); text(c, s, w * .38, y, h * .22, INK); slab(c, w * .7, y - h * .1, h * .2, h * .2, 3, LINE); slab(c, w * .7 + 4, y - h * .1 + 4, h * .2 - 8, h * .2 - 8, 2, WHITE); if (!i) mark(c, w * .7 + h * .1, y, h * .09); } }),
  /** The blue carbon sheet that lay underneath: it took down both lines. */
  dkcarbon: () => scene('vtdkcarbon', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, NIGHT); for (const [i] of [0, 1].entries()) { const y = h * (.3 + i * .4); text(c, String(i + 1), w * .12, y, h * .14, LINE); line(c, LINE, h * .012, [w * .22, y + h * .15], [w * .92, y + h * .15]); } text(c, VILLAGE, w * .56, h * .3, h * .24, '#bfe0ff'); fish(c, w * .52, h * .7, h * .15, '#bfe0ff'); }),
};

/** The model of one thing of this stage, or null when the name is not one of its things. */
export function formProp(what: string): THREE.Group | null {
  const made = MADE[what]; if (made) return made();
  const b = /^dk(?:([ql])(?:d(tray|card|safe|desk)|f(name|addr|phone|date)|c(print|one|two|small)|b(apply|proof|both|pig))|sheet([a-d]))$/.exec(what); if (!b) return null;
  const on = b[1] === 'l';
  return b[2] ? door(b[2] as Door, on) : b[3] ? field(b[3] as Field, on) : b[4] ? button(b[4] as Button, on) : b[5] ? inside(b[5] as Folder, on) : scene('vtdksheet' + b[6], WOODEN, C.gold, SHEET[b[6] as 'a']);
}
