// What stands in the old classroom of Stage 76 (design/stage-76-plan.md): the pages of an exam file, three results, and two marks for two different things, the exam and the post.
// The classroom is that of Stage 22 (src/world/school.ts). The meadow's own code (src/world/picnic.ts) puts these things out.
import * as THREE from 'three';
import { fill, oval, scene } from './breakfast';
import { text } from './journey';
import { arrow, dot } from './lastbus';
import { C } from './models';
import { mark } from './office';
import { cross, customer, glad, slab } from './prices';
import { line } from './tally';

/** A page of the file: the registration form, the application, the written paper, the score sheet. */
type Page = 'reg' | 'app' | 'wri' | 'sco';
/** A term board: the midterm (m) or the final (f), praised (p) or criticised (c). */
type Term = 'mp' | 'mc' | 'fp' | 'fc';
/** A pair of outcomes: the exam, then the post. s: succeeded, f: failed. */
type Pair = 'ss' | 'sf' | 'fs' | 'ff';
/** gaokao to excellent: a picture for each word. page…, q…, l…: a page of the file, and the same, filled in. term…: a board of one term. out…: the exam and the post. cert…: a certificate with a name on it.
 *  doc…: a paper on the desk. seqa to seqd: a small scene with one word missing under it. form: the old exam form with its stamp. queue: Pigsy at the back of the registration queue. desk: the examiner's desk. machine: the sorting machine. */
export type ExamProp = `xa${'gaokao' | 'apply' | 'signup' | 'crowd' | 'written' | 'questions' | 'score' | 'midterm' | 'final' | 'award' | 'nervous' | 'pressure' | 'scold' | 'praise' | 'perform' | 'success' | 'fail' | 'win' | 'achieve' | 'excellent'
  | `${'q' | 'l'}${Page}` | `term${Term}` | `out${Pair}` | `cert${'rui' | 'man' | 'an' | 'yu'}` | `doc${'a' | 'b' | 'c' | 'd'}` | `seq${'a' | 'b' | 'c' | 'd'}` | 'form' | 'queue' | 'desk' | 'machine'}`;

const WOODEN = 0xd0a874, GRASS = 0x9fc88a, RED = 0xe0523a, BLUE = 0x2f78c4, TILE = 0xdfe4ea, STEEL = 0xb8c2cc, FLAT = 0xa8a4b0;
type Ctx = CanvasRenderingContext2D;
const INK = '#3a2430', DOT = '#d8342b', LEAF = '#2f9a4a', DIM = '#4c4860', PAPER = '#fff6dc', GOLD = '#f2b52a', SKY = '#2f78c4', BROWN = '#8a5a34', ROSE = '#d85a8a', WHITE = '#ffffff', SKIN = '#f3c89c';

const who = (c: Ctx, x: number, y: number, r: number, coat = SKY, hair = INK): void => { customer(c, x, y, r, coat, hair); glad(c, x, y, r); };
/** A face that is not glad. */
const glum = (c: Ctx, x: number, y: number, r: number, coat = SKY): void => { customer(c, x, y, r, coat); for (const s of [-1, 1]) dot(c, x + s * r * .34, y + r * .1, r * .12, INK); c.strokeStyle = INK; c.lineWidth = r * .13; c.lineCap = 'round'; c.beginPath(); c.arc(x, y + r * .72, r * .3, Math.PI + .3, Math.PI * 2 - .3); c.stroke(); };
/** A sheet of paper with a heading and ruled lines. */
const paper = (c: Ctx, x: number, y: number, w: number, h: number, head: string, size = .2, col = INK): void => { slab(c, x, y, w, h, h * .04, WHITE); c.strokeStyle = DIM; c.lineWidth = h * .015; c.strokeRect(x, y, w, h); text(c, head, x + w / 2, y + h * .2, h * size, col); for (let i = 0; i < 3; i++) line(c, '#9aa6b8', h * .02, [x + w * .12, y + h * (.45 + i * .16)], [x + w * .88, y + h * (.45 + i * .16)]); };
const pen = (c: Ctx, x: number, y: number, k: number): void => { line(c, SKY, k * .18, [x, y], [x + k * .7, y - k * .7]); line(c, INK, k * .07, [x - k * .12, y + k * .12], [x, y]); };
const star = (c: Ctx, x: number, y: number, r: number, col = GOLD): void => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } c.fill(); };
const bubble = (c: Ctx, x: number, y: number, w: number, h: number, say: string, col = INK): void => { slab(c, x - w / 2, y - h / 2, w, h, h * .4, WHITE); c.fillStyle = WHITE; c.beginPath(); c.moveTo(x - w * .1, y + h * .4); c.lineTo(x - w * .28, y + h * .85); c.lineTo(x + w * .1, y + h * .45); c.fill(); text(c, say, x, y + h * .03, h * .55, col); };
/** A calendar page: its head in red, and one of its three thirds ringed. */
const calendar = (c: Ctx, x: number, y: number, w: number, h: number, head: string, at: number): void => { slab(c, x, y, w, h, h * .05, WHITE); slab(c, x, y, w, h * .26, h * .05, DOT); text(c, head, x + w / 2, y + h * .14, h * .18, WHITE); for (let i = 0; i < 3; i++) { slab(c, x + w * (.08 + i * .31), y + h * .46, w * .22, h * .34, 3, '#e8ecf2'); } c.strokeStyle = DOT; c.lineWidth = h * .05; c.beginPath(); c.arc(x + w * (.19 + at * .31), y + h * .63, h * .23, 0, 7); c.stroke(); };
const trophy = (c: Ctx, x: number, y: number, r: number): void => { c.fillStyle = GOLD; c.beginPath(); c.moveTo(x - r * .7, y - r); c.lineTo(x + r * .7, y - r); c.quadraticCurveTo(x + r * .55, y + r * .25, x, y + r * .25); c.quadraticCurveTo(x - r * .55, y + r * .25, x - r * .7, y - r); c.fill(); line(c, GOLD, r * .16, [x, y + r * .2], [x, y + r * .7]); slab(c, x - r * .45, y + r * .65, r * .9, r * .25, 3, BROWN); };
const envelope = (c: Ctx, x: number, y: number, w: number, h: number): void => { slab(c, x - w / 2, y - h / 2, w, h, 4, PAPER); c.strokeStyle = BROWN; c.lineWidth = h * .06; c.strokeRect(x - w / 2, y - h / 2, w, h); line(c, BROWN, h * .06, [x - w / 2, y - h / 2], [x, y + h * .06], [x + w / 2, y - h / 2]); };
const desk = (c: Ctx, x: number, y: number, w: number, h: number): void => { slab(c, x, y, w, h * .14, 3, BROWN); for (const s of [.06, .86]) slab(c, x + w * s, y + h * .1, w * .08, h * .86, 0, BROWN); };

/** The pages of the file, painted pale until they are filled in. */
const PAGES: Record<Page, string> = { reg: '报名表', app: '报考表', wri: '笔试', sco: '分数' };
const page = (k: Page, on: boolean): THREE.Group => scene(`vtxa${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => {
  fill(c, w, h, on ? '#fff0d0' : '#eceaf2'); paper(c, w * .2, h * .06, w * .6, h * .88, PAGES[k], .2);
  if (k === 'reg') who(c, w * .5, h * .55, h * .09, on ? SKY : DIM);
  if (k === 'app') { slab(c, w * .32, h * .5, w * .36, h * .26, 3, on ? SKY : DIM); text(c, '大学', w * .5, h * .63, h * .15, WHITE); }
  if (k === 'wri') pen(c, w * .48, h * .74, h * .34);
  if (k === 'sco') text(c, '98', w * .5, h * .64, h * .32, on ? DOT : DIM);
  if (on) mark(c, w * .72, h * .8, h * .13);
});
/** One term: the calendar says which, and the teacher's face and thumb say the rest. */
const term = (k: Term): THREE.Group => scene(`vtxa${k}`, WOODEN, k[1] === 'p' ? C.gold : BLUE, (c, w, h) => {
  const good = k[1] === 'p'; fill(c, w, h, good ? '#fff0d0' : '#e6eaf2'); calendar(c, w * .05, h * .1, w * .46, h * .56, k[0] === 'm' ? '期中' : '期末', k[0] === 'm' ? 1 : 2);
  if (good) { who(c, w * .74, h * .36, h * .17, LEAF, '#e4e2ea'); star(c, w * .9, h * .2, h * .12); }
  else { glum(c, w * .74, h * .36, h * .17, LEAF); bubble(c, w * .74, h * .12, w * .22, h * .18, '！', DOT); }
  if (good) mark(c, w * .28, h * .82, h * .14); else cross(c, w * .28, h * .82, h * .1);
});
/** The exam at the top, the post at the bottom, each with its own tick or cross. */
const outcome = (k: Pair): THREE.Group => scene(`vtxaout${k}`, WOODEN, C.gold, (c, w, h) => {
  fill(c, w, h, '#f4f6fb'); paper(c, w * .12, h * .06, w * .42, h * .42, '考试', .12); envelope(c, w * .33, h * .72, w * .4, h * .36);
  for (const [s, y] of [[k[0], .28], [k[1], .72]] as const) if (s === 's') mark(c, w * .76, h * y, h * .17); else cross(c, w * .76, h * y, h * .13);
});
const cert = (name: string, id: string): THREE.Group => scene(`vtxacert${id}`, WOODEN, C.gold, (c, w, h) => {
  fill(c, w, h, '#ffe6bd'); slab(c, w * .08, h * .08, w * .84, h * .84, 6, PAPER); c.strokeStyle = GOLD; c.lineWidth = h * .04; c.strokeRect(w * .11, h * .12, w * .78, h * .76);
  text(c, name, w * .5, h * .34, h * .26, INK); line(c, '#9aa6b8', h * .025, [w * .32, h * .68], [w * .68, h * .68]); dot(c, w * .8, h * .72, h * .1, DOT);
});
const doc = (k: 'a' | 'b' | 'c' | 'd', head: string, seal: boolean): THREE.Group => scene(`vtxadoc${k}`, WOODEN, C.gold, (c, w, h) => {
  fill(c, w, h, '#fff0d0'); paper(c, w * .2, h * .06, w * .6, h * .88, head, .17); if (seal) { dot(c, w * .68, h * .74, h * .13, DOT); star(c, w * .68, h * .74, h * .08); }
});

const MADE: Record<string, () => THREE.Group> = {
  xagaokao: () => scene('vtxagaokao', TILE, RED, (c, w, h) => { fill(c, w, h, '#cfeefb'); slab(c, w * .08, h * .06, w * .84, h * .24, 4, DOT); text(c, '高考', w * .5, h * .19, h * .2, GOLD); desk(c, w * .2, h * .66, w * .46, h * .34); who(c, w * .42, h * .44, h * .13, SKY); paper(c, w * .32, h * .56, w * .16, h * .16, '', .1); text(c, '6月', w * .82, h * .56, h * .2, INK); }),
  xaapply: () => scene('vtxaapply', WOODEN, BLUE, (c, w, h) => { fill(c, w, h, '#e6f2fb'); who(c, w * .2, h * .4, h * .16, ROSE, BROWN); paper(c, w * .4, h * .08, w * .52, h * .84, '报考表', .16); slab(c, w * .46, h * .46, w * .4, h * .2, 3, SKY); text(c, '北京大学', w * .66, h * .56, h * .11, WHITE); pen(c, w * .36, h * .82, h * .24); }),
  xasignup: () => scene('vtxasignup', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff0d0'); paper(c, w * .06, h * .08, w * .46, h * .84, '汉语比赛', .12, DOT); pen(c, w * .3, h * .66, h * .3); for (const [x, col] of [[.66, SKY], [.84, LEAF]] as const) who(c, w * x, h * .42, h * .12, col); arrow(c, DOT, h * .035, w * .72, h * .14, w * .56, h * .3); }),
  xacrowd: () => scene('vtxacrowd', TILE, BLUE, (c, w, h) => { fill(c, w, h, '#eaf6ff'); for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { who(c, w * (.12 + i * .19), h * (.18 + r * .42), h * .1, [SKY, ROSE, LEAF, GOLD, BROWN][(i + r * 2) % 5]); slab(c, w * (.05 + i * .19), h * (.42 + r * .42), w * .14, h * .07, 2, BROWN); } }),
  xawritten: () => scene('vtxawritten', WOODEN, BLUE, (c, w, h) => { fill(c, w, h, '#e6f2fb'); paper(c, w * .05, h * .1, w * .36, h * .8, '笔试', .16); pen(c, w * .2, h * .74, h * .28); arrow(c, DOT, h * .04, w * .46, h * .5, w * .58, h * .5); slab(c, w * .63, h * .18, w * .32, h * .7, 4, BROWN); text(c, '面试', w * .79, h * .34, h * .15, PAPER); who(c, w * .79, h * .54, h * .11, ROSE); }),
  xaquestions: () => scene('vtxaquestions', TILE, C.gold, (c, w, h) => { fill(c, w, h, '#f4f6fb'); paper(c, w * .2, h * .04, w * .6, h * .92, '数学试题', .12); text(c, '1 + 1 = ?', w * .5, h * .52, h * .12, INK); text(c, '2 × 4 = ?', w * .5, h * .72, h * .12, INK); who(c, w * .1, h * .5, h * .09, SKY); }),
  xascore: () => scene('vtxascore', WOODEN, RED, (c, w, h) => { fill(c, w, h, '#fff0d0'); who(c, w * .2, h * .42, h * .16, ROSE, BROWN); paper(c, w * .42, h * .08, w * .5, h * .84, '分数', .15); text(c, '96', w * .67, h * .62, h * .4, DOT); arrow(c, DOT, h * .035, w * .34, h * .8, w * .34, h * .18); }),
  xamidterm: () => scene('vtxamidterm', WOODEN, BLUE, (c, w, h) => { fill(c, w, h, '#e6f2fb'); calendar(c, w * .08, h * .1, w * .56, h * .78, '期中考试', 1); who(c, w * .82, h * .5, h * .13, SKY); }),
  xafinal: () => scene('vtxafinal', WOODEN, RED, (c, w, h) => { fill(c, w, h, '#ffe6ee'); calendar(c, w * .08, h * .1, w * .56, h * .78, '期末考试', 2); who(c, w * .82, h * .5, h * .13, ROSE); }),
  xaaward: () => scene('vtxaaward', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff0d0'); who(c, w * .22, h * .42, h * .16, SKY); envelope(c, w * .65, h * .5, w * .46, h * .5); text(c, '奖学金', w * .65, h * .64, h * .14, DOT); star(c, w * .84, h * .18, h * .12); }),
  xanervous: () => scene('vtxanervous', TILE, RED, (c, w, h) => { fill(c, w, h, '#3a3560'); slab(c, 0, h * .8, w, h * .2, 0, BROWN); c.fillStyle = 'rgba(255,240,180,.35)'; c.beginPath(); c.moveTo(w * .5, 0); c.lineTo(w * .2, h * .8); c.lineTo(w * .8, h * .8); c.fill(); glum(c, w * .5, h * .36, h * .17, SKY); for (const [x, y] of [[.34, .28], [.32, .46], [.67, .3], [.69, .48]] as const) oval(c, w * x, h * y, h * .025, h * .045, '#8fd4ff'); for (const x of [.12, .88]) who(c, w * x, h * .7, h * .08, ROSE); }),
  xapressure: () => scene('vtxapressure', WOODEN, BLUE, (c, w, h) => { fill(c, w, h, '#e6eaf2'); glum(c, w * .44, h * .62, h * .14, SKY); for (let i = 0; i < 4; i++) slab(c, w * (.3 + (i % 2) * .03), h * (.42 - i * .1), w * .27, h * .09, 2, [DOT, GOLD, LEAF, SKY][i]); text(c, '工作', w * .76, h * .3, h * .18, INK); arrow(c, DOT, h * .05, w * .76, h * .45, w * .76, h * .78); }),
  xascold: () => scene('vtxascold', TILE, RED, (c, w, h) => { fill(c, w, h, '#e6f2fb'); glum(c, w * .22, h * .54, h * .14, SKY); who(c, w * .76, h * .34, h * .16, LEAF, '#e4e2ea'); line(c, SKIN, h * .045, [w * .64, h * .6], [w * .42, h * .5]); bubble(c, w * .46, h * .18, w * .3, h * .2, '迟到！', DOT); dot(c, w * .1, h * .2, h * .12, WHITE); line(c, INK, h * .025, [w * .1, h * .12], [w * .1, h * .2], [w * .15, h * .24]); }),
  xapraise: () => scene('vtxapraise', GRASS, C.gold, (c, w, h) => { fill(c, w, h, '#fff0d0'); who(c, w * .22, h * .46, h * .15, SKY); who(c, w * .76, h * .34, h * .16, LEAF, '#e4e2ea'); slab(c, w * .46, h * .46, h * .2, h * .24, h * .06, SKIN); slab(c, w * .47, h * .26, h * .09, h * .26, h * .05, SKIN); for (const [x, y] of [[.22, .14], [.5, .12], [.92, .14]] as const) star(c, w * x, h * y, h * .09); }),
  xaperform: () => scene('vtxaperform', GRASS, BLUE, (c, w, h) => { fill(c, w, h, '#cfeefb'); slab(c, 0, h * .76, w, h * .24, 0, '#c8604a'); who(c, w * .5, h * .34, h * .15, DOT); line(c, SKIN, h * .05, [w * .4, h * .56], [w * .28, h * .34]); line(c, SKIN, h * .05, [w * .6, h * .56], [w * .72, h * .34]); for (const x of [.1, .9]) who(c, w * x, h * .52, h * .09, LEAF); for (const x of [.22, .78]) star(c, w * x, h * .16, h * .08); }),
  xasuccess: () => scene('vtxasuccess', WOODEN, RED, (c, w, h) => { fill(c, w, h, '#ffe6ee'); slab(c, w * .1, h * .06, w * .8, h * .22, 4, DOT); text(c, '成功', w * .5, h * .175, h * .18, GOLD); for (let i = 0; i < 4; i++) who(c, w * (.2 + i * .2), h * .52, h * .11, [SKY, ROSE, LEAF, BROWN][i]); for (let i = 0; i < 12; i++) dot(c, w * (.06 + i * .08), h * (.34 + (i % 3) * .05), h * .025, [GOLD, DOT, LEAF, SKY][i % 4]); }),
  xafail: () => scene('vtxafail', TILE, BLUE, (c, w, h) => { fill(c, w, h, '#eceaf2'); slab(c, 0, h * .88, w, h * .12, 0, BROWN); for (const [x, y, a, col] of [[.56, .76, 0, DOT], [.68, .78, .3, GOLD], [.8, .77, -.4, SKY], [.66, .64, .9, LEAF]] as const) { c.save(); c.translate(w * x, h * y); c.rotate(a); slab(c, -w * .06, -h * .09, w * .12, h * .18, 3, col); c.restore(); } glum(c, w * .26, h * .42, h * .17, SKY); cross(c, w * .72, h * .26, h * .12); }),
  xawin: () => scene('vtxawin', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff0d0'); who(c, w * .24, h * .4, h * .16, ROSE, BROWN); trophy(c, w * .6, h * .48, h * .28); text(c, '第一名', w * .76, h * .86, h * .14, DOT); }),
  xaachieve: () => scene('vtxaachieve', WOODEN, BLUE, (c, w, h) => { fill(c, w, h, '#e6f2fb'); who(c, w * .2, h * .42, h * .15, SKY); for (let i = 0; i < 3; i++) slab(c, w * (.44 + i * .17), h * (.66 - i * .2), w * .12, h * (.26 + i * .2), 3, [SKY, LEAF, GOLD][i]); arrow(c, DOT, h * .035, w * .44, h * .44, w * .84, h * .1); text(c, '好成绩', w * .2, h * .84, h * .13, INK); }),
  xaexcellent: () => scene('vtxaexcellent', GRASS, RED, (c, w, h) => { fill(c, w, h, '#fff0d0'); who(c, w * .3, h * .38, h * .17, ROSE, BROWN); slab(c, w * .54, h * .16, w * .38, h * .5, 3, '#2a5a48'); text(c, 'ABC', w * .73, h * .4, h * .18, WHITE); for (const x of [.1, .5]) star(c, w * x, h * .14, h * .1); text(c, '优', w * .73, h * .84, h * .22, DOT); }),
  // Small scenes with one word missing under them.
  xaseqa: () => scene('vtxaseqa', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); desk(c, w * .2, h * .66, w * .4, h * .34); who(c, w * .4, h * .42, h * .14, ROSE, BROWN); paper(c, w * .31, h * .56, w * .18, h * .16, '', .1); for (const x of [.74, .9]) star(c, w * x, h * .24, h * .1); }),
  xaseqb: () => scene('vtxaseqb', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); paper(c, w * .12, h * .1, w * .36, h * .8, '考试', .14); mark(c, w * .72, h * .5, h * .24); }),
  xaseqc: () => scene('vtxaseqc', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); envelope(c, w * .4, h * .5, w * .44, h * .44); arrow(c, DOT, h * .04, w * .74, h * .76, w * .66, h * .34); cross(c, w * .84, h * .3, h * .12); }),
  xaseqd: () => scene('vtxaseqd', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fff6e4'); who(c, w * .24, h * .4, h * .16, ROSE, BROWN); envelope(c, w * .64, h * .5, w * .4, h * .46); text(c, '奖学金', w * .64, h * .64, h * .13, DOT); arrow(c, DOT, h * .035, w * .58, h * .14, w * .4, h * .3); }),
  xaform: () => scene('vtxaform', WOODEN, RED, (c, w, h) => { fill(c, w, h, '#fff0d0'); paper(c, w * .16, h * .04, w * .68, h * .92, '报名表', .14); text(c, '小瑞', w * .4, h * .39, h * .13, INK); c.save(); c.translate(w * .62, h * .68); c.rotate(-.25); c.strokeStyle = DOT; c.lineWidth = h * .03; c.strokeRect(-w * .18, -h * .12, w * .36, h * .24); text(c, '不成功', 0, h * .01, h * .14, DOT); c.restore(); }),
  xaqueue: () => scene('vtxaqueue', TILE, BLUE, (c, w, h) => { fill(c, w, h, '#eaf6ff'); slab(c, w * .04, h * .1, w * .2, h * .66, 4, BROWN); text(c, '报名', w * .14, h * .24, h * .13, PAPER); for (const [x, col] of [[.36, SKY], [.52, LEAF], [.68, ROSE]] as const) who(c, w * x, h * .42, h * .11, col); const x = w * .86, y = h * .44, r = h * .13, skin = '#f6b8b0'; c.fillStyle = BROWN; c.beginPath(); c.ellipse(x, y + r * 2.3, r * 1.4, r * 1.3, 0, 0, 7); c.fill(); for (const s of [-1, 1]) oval(c, x + s * r * .85, y - r * .6, r * .4, r * .5, '#e8948c'); dot(c, x, y, r, skin); oval(c, x, y + r * .35, r * .5, r * .34, '#e8948c'); for (const s of [-1, 1]) { dot(c, x + s * r * .16, y + r * .35, r * .08, INK); dot(c, x + s * r * .4, y - r * .15, r * .1, INK); } }),
  xadesk: () => scene('vtxadesk', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#f6dcb4'); desk(c, w * .08, h * .5, w * .84, h * .5); for (let i = 0; i < 3; i++) slab(c, w * (.16 + i * .02), h * (.42 - i * .07), w * .28, h * .07, 2, [SKY, DOT, LEAF][i]); paper(c, w * .56, h * .16, w * .26, h * .34, '档案', .16); }),
  xamachine: () => scene('vtxamachine', TILE, BLUE, (c, w, h) => { fill(c, w, h, '#e6f2fb'); slab(c, w * .26, h * .26, w * .48, h * .6, 8, '#8a96a8'); slab(c, w * .34, h * .34, w * .32, h * .18, 4, INK); for (const x of [.44, .56]) dot(c, w * x, h * .43, h * .035, '#8fd4ff'); slab(c, w * .36, h * .62, w * .28, h * .05, 2, INK); envelope(c, w * .13, h * .4, w * .18, h * .2); arrow(c, DOT, h * .03, w * .15, h * .56, w * .27, h * .64); envelope(c, w * .87, h * .72, w * .18, h * .2); for (const s of [-1, 1]) line(c, '#8a96a8', h * .04, [w * (.5 + s * .12), h * .86], [w * (.5 + s * .16), h * .98]); }),
  xacertrui: () => cert('小瑞', 'rui'), xacertman: () => cert('小满', 'man'), xacertan: () => cert('安安', 'an'), xacertyu: () => cert('小雨', 'yu'),
  xadoca: () => doc('a', '奖学金', true), xadocb: () => doc('b', '期中', false), xadocc: () => doc('c', '期末', false), xadocd: () => doc('d', '时间表', false),
};
for (const k of ['reg', 'app', 'wri', 'sco'] as const) { MADE[`xaq${k}`] = () => page(k, false); MADE[`xal${k}`] = () => page(k, true); }
for (const k of ['mp', 'mc', 'fp', 'fc'] as const) MADE[`xaterm${k}`] = () => term(k);
for (const k of ['ss', 'sf', 'fs', 'ff'] as const) MADE[`xaout${k}`] = () => outcome(k);

/** The model of one thing of this stage, or null when the name is not one of its things. */
export function examProp(what: string): THREE.Group | null { return MADE[what]?.() ?? null; }
