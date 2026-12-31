// The children's home of Stage 96, A jar of rain (design/stage-96-plan.md): the room with the rain window, and the pictures of its three chapters.
// It is installed with addScene (src/world/scenes.ts), so world/picnic.ts needs no line for it. A jar here is always painted empty: what is in it can only be heard.
import * as THREE from 'three';
import { fill, moon, oval, scene, sunny } from './breakfast';
import { live, text } from './journey';
import { arrow, dot, omnibus } from './lastbus';
import { C, G, M, bake, ball, box, canvasTex, cone, geo, mat, ring, tube } from './models';
import type { Thing } from './picnic';
import { cross, customer, glad, slab } from './prices';
import { addScene, type Added } from './scenes';
import { line } from './tally';

type Ctx = CanvasRenderingContext2D;
type Draw = (c: Ctx, w: number, h: number) => void;
/** What the four recordings hold, what the four memories tell, and where the four notes send the child. */
type Sound = 'laugh' | 'rain' | 'sea' | 'train';
type Memory = 'home' | 'flood' | 'bird' | 'tape';
type Place = 'bed' | 'friend' | 'mic' | 'window';
type Name = 'dean' | 'hug' | 'kind' | 'moved' | 'film' | 'feel' | 'better' | 'happy' | 'goal' | 'trip' | 'dont' | 'match' | 'envy' | 'exam' | 'stage' | 'slow' | 'face' | 'stuck' | 'rest' | 'missed' | 'spare'
  | `${'q' | 'l'}${Sound | Memory | Place}` | `gift${'sweets' | 'silent' | 'rain'}` | `greet${'wave' | 'hug'}` | `order${'back' | 'right' | 'mixed'}` | `who${'all' | 'one' | 'none'}` | `reply${'throw' | 'again' | 'other'}` | `label${'stupid' | 'heavy' | 'low'}`
  | 'jar' | 'jars' | 'tangle' | 'radio' | 'draft' | 'machine' | 'children' | 'request';
/** The name of a picture on the stage. The spread takes added names too, so the older helpers may be given one. */
export const jar = (name: Name): Thing => `s96_${name}` as unknown as Thing;

const WOODEN = 0xd0a874, FLAT = 0xa8a4b0, STEEL = 0xb8c2cc;
const INK = '#3a2430', RED = '#d8342b', LEAF = '#2f9a4a', DIM = '#4c4860', PALE = '#d8d4e2', GOLD = '#f2b52a', SKY = '#2f78c4', ROSE = '#d85a8a', WHITE = '#ffffff', WATER = '#5ab4e8', BROWN = '#8a5a34', NIGHT = '#26305c', GREY = '#8a96b0', STEELY = '#5a6478', CREAM = '#fff6e4', PLUM = '#7a4a9a', GRASS = '#9fd08a', SKIN = '#f3c89c', HAIR = '#b8b4c0', LILAC = '#8f78c8', MIST = '#dceaf6';

// ---- Small painted things -----------------------------------------------------------------------------------------------------------------
const who = (c: Ctx, x: number, y: number, r: number, coat = SKY, hair = INK): void => { customer(c, x, y, r, coat, hair); glad(c, x, y, r); };
/** The director: lilac, with grey hair in a knot and a heart on the coat. */
const dean = (c: Ctx, x: number, y: number, r: number): void => { dot(c, x, y - r * 1.15, r * .45, HAIR); who(c, x, y, r, LILAC, HAIR); heart(c, x + r * .55, y + r * 1.55, r * .24); };
/** The child of the recordings: a yellow raincoat, so that it is the same child in every picture. */
const child = (c: Ctx, x: number, y: number, r: number, happy = true): void => { (happy ? who : uneasy)(c, x, y, r, GOLD, '#5a3424'); };
const uneasy = (c: Ctx, x: number, y: number, r: number, coat = SKY, hair = INK): void => { customer(c, x, y, r, coat, hair); for (const s of [-1, 1]) { dot(c, x + s * r * .32, y + r * .14, r * .11, INK); line(c, INK, r * .1, [x + s * r * .55, y - r * .06], [x + s * r * .16, y - r * .2]); } line(c, INK, r * .12, [x - r * .28, y + r * .62], [x, y + r * .46], [x + r * .28, y + r * .62]); };
const heart = (c: Ctx, x: number, y: number, r: number, col = RED): void => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.6, y - r * .1, x - r * .8, y - r * 1.2, x, y - r * .4); c.bezierCurveTo(x + r * .8, y - r * 1.2, x + r * 1.6, y - r * .1, x, y + r); c.fill(); };
const drop = (c: Ctx, x: number, y: number, r: number, col = WATER): void => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - r * 1.4); c.quadraticCurveTo(x + r * 1.1, y + r * .1, x, y + r); c.quadraticCurveTo(x - r * 1.1, y + r * .1, x, y - r * 1.4); c.fill(); };
const rain = (c: Ctx, x: number, y: number, w: number, h: number, col = WATER): void => { for (let i = 0; i < 12; i++) { const a = x + w * ((i % 4) + .5 + (i % 3) * .12) / 4.4, b = y + h * (Math.floor(i / 4) + .2) / 3; line(c, col, h * .035, [a, b], [a - w * .02, b + h * .16]); } };
const cloud = (c: Ctx, x: number, y: number, r: number, col = GREY): void => { for (const [dx, k] of [[-.9, .55], [0, .8], [.9, .55]] as const) dot(c, x + dx * r, y, r * k, col); slab(c, x - r * 1.3, y, r * 2.6, r * .55, r * .25, col); };
const house = (c: Ctx, x: number, y: number, w: number, h: number, roof = RED, wall = '#f6e2c0', door = BROWN): void => { c.fillStyle = roof; c.beginPath(); c.moveTo(x - w * .1, y + h * .4); c.lineTo(x + w / 2, y); c.lineTo(x + w * 1.1, y + h * .4); c.fill(); slab(c, x, y + h * .38, w, h * .62, 0, wall); slab(c, x + w * .36, y + h * .62, w * .28, h * .38, 0, door); };
const hill = (c: Ctx, x: number, y: number, w: number, h: number, col: string): void => { c.fillStyle = col; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x, y - h); c.lineTo(x + w / 2, y); c.fill(); };
const waves = (c: Ctx, x: number, y: number, w: number, h: number, col = WHITE): void => { for (let i = 0; i < 3; i++) line(c, col, h * .09, [x + w * (.06 + i * .3), y + h * .3], [x + w * (.13 + i * .3), y + h * .16], [x + w * (.2 + i * .3), y + h * .3], [x + w * (.27 + i * .3), y + h * .16]); };
const flag = (c: Ctx, x: number, y: number, h: number, on = true): void => { line(c, on ? BROWN : DIM, h * .08, [x, y], [x, y - h]); c.fillStyle = on ? RED : DIM; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x + h * .6, y - h * .78); c.lineTo(x, y - h * .55); c.fill(); };
/** A glass jar with a paper lid, nothing in it. */
const glass = (c: Ctx, x: number, y: number, r: number, on = true): void => { slab(c, x - r * .72, y - r * .8, r * 1.44, r * 1.8, r * .3, on ? '#9cc8e0' : HAIR); slab(c, x - r * .6, y - r * .68, r * 1.2, r * 1.56, r * .24, on ? '#e8f6fd' : '#eceaf2'); slab(c, x - r * .62, y - r * 1.06, r * 1.24, r * .32, r * .08, on ? '#c98a4a' : DIM); line(c, WHITE, r * .1, [x - r * .38, y - r * .4], [x - r * .38, y + r * .4]); };
/** Sound that comes out: three arcs. */
const waving = (c: Ctx, x: number, y: number, r: number, side = 1, col = GOLD): void => { c.strokeStyle = col; c.lineWidth = r * .15; c.lineCap = 'round'; for (const k of [.45, .8, 1.15]) { c.beginPath(); c.arc(x, y, r * k, side > 0 ? -.7 : Math.PI - .7, side > 0 ? .7 : Math.PI + .7); c.stroke(); } };
const bird = (c: Ctx, x: number, y: number, r: number, on = true): void => { oval(c, x, y, r, r * .62, on ? SKY : DIM); dot(c, x + r * .85, y - r * .5, r * .46, on ? SKY : DIM); c.fillStyle = on ? GOLD : PALE; c.beginPath(); c.moveTo(x + r * 1.25, y - r * .7); c.lineTo(x + r * 1.75, y - r * .5); c.lineTo(x + r * 1.25, y - r * .32); c.fill(); dot(c, x + r * .95, y - r * .6, r * .1, WHITE); line(c, on ? '#1d5590' : PALE, r * .2, [x - r * .5, y], [x + r * .1, y + r * .1]); line(c, on ? SKY : DIM, r * .3, [x - r * .8, y - r * .1], [x - r * 1.5, y - r * .45]); };
const tree = (c: Ctx, x: number, y: number, r: number, on = true): void => { slab(c, x - r * .16, y, r * .32, r * 1.4, 2, on ? BROWN : DIM); for (const [dx, dy, k] of [[-.55, 0, .6], [.55, 0, .6], [0, -.5, .75]] as const) dot(c, x + dx * r, y + dy * r, r * k, on ? LEAF : HAIR); };
/** The old recorder: two reels and a horn to talk into. */
const recorder = (c: Ctx, x: number, y: number, r: number, on = true): void => { slab(c, x - r * 1.2, y - r * .7, r * 2.4, r * 1.5, r * .15, on ? '#b0603a' : DIM); for (const s of [-1, 1]) { dot(c, x + s * r * .55, y - r * .12, r * .42, on ? CREAM : PALE); dot(c, x + s * r * .55, y - r * .12, r * .13, on ? INK : DIM); } slab(c, x - r * .9, y + r * .42, r * 1.8, r * .18, 2, on ? GOLD : HAIR); };
const mic = (c: Ctx, x: number, y: number, r: number, on = true): void => { line(c, on ? INK : DIM, r * .16, [x, y + r * .5], [x, y + r * 1.8]); slab(c, x - r * .6, y + r * 1.7, r * 1.2, r * .2, 2, on ? INK : DIM); slab(c, x - r * .42, y - r * .8, r * .84, r * 1.4, r * .42, on ? STEELY : DIM); for (const k of [-.4, -.1, .2]) line(c, on ? WHITE : PALE, r * .08, [x - r * .3, y + k * r], [x + r * .3, y + k * r]); };
const bubble = (c: Ctx, x: number, y: number, w: number, h: number, tip = -1): void => { slab(c, x, y, w, h, h * .2, WHITE); c.fillStyle = WHITE; c.beginPath(); c.moveTo(x + w * (.5 + tip * .24), y + h * .95); c.lineTo(x + w * (.5 + tip * .42), y + h * 1.22); c.lineTo(x + w * (.5 + tip * .04), y + h * .95); c.fill(); };
const rows = (c: Ctx, x: number, y: number, w: number, h: number, n: number, col = GREY): void => { for (let i = 0; i < n; i++) line(c, col, h * .05, [x, y + h * i / n], [x + w * (i % 2 ? .7 : 1), y + h * i / n]); };
const bed = (c: Ctx, x: number, y: number, w: number, h: number, on = true): void => { slab(c, x, y, w * .06, h, 2, on ? BROWN : DIM); slab(c, x + w * .94, y + h * .25, w * .06, h * .75, 2, on ? BROWN : DIM); slab(c, x, y + h * .5, w, h * .28, 3, on ? WHITE : PALE); slab(c, x + w * .32, y + h * .38, w * .64, h * .4, 6, on ? SKY : HAIR); slab(c, x + w * .07, y + h * .32, w * .22, h * .2, 5, on ? CREAM : PALE); };
const pane = (c: Ctx, x: number, y: number, w: number, h: number, on = true): void => { slab(c, x, y, w, h, 3, on ? BROWN : DIM); slab(c, x + w * .06, y + h * .06, w * .88, h * .88, 0, on ? '#cfe6f6' : '#eceaf2'); slab(c, x + w * .47, y, w * .06, h, 0, on ? BROWN : DIM); slab(c, x, y + h * .47, w, h * .06, 0, on ? BROWN : DIM); };
const paper = (c: Ctx, x: number, y: number, w: number, h: number): void => { slab(c, x, y, w, h, 4, '#c8b890'); slab(c, x + 3, y + 3, w - 6, h - 6, 3, WHITE); };

// ---- The recordings, the memories and the places: grey while they wait, in colour when they are found --------------------------------------
const board = (k: string, on: boolean, draw: Draw): THREE.Group => scene(`s96${k}${on}`, on ? WOODEN : FLAT, on ? C.gold : STEEL, (c, w, h) => { fill(c, w, h, on ? '#fff0d0' : '#eceaf2'); draw(c, w, h); });
const sound = (k: Sound, on: boolean): THREE.Group => board(k, on, (c, w, h) => {
  glass(c, w * .24, h * .56, h * .27, on); waving(c, w * .36, h * .52, h * .15, 1, on ? GOLD : HAIR); const x = w * .74;
  if (k === 'laugh') { customer(c, x, h * .4, h * .18, on ? GOLD : DIM, on ? '#5a3424' : DIM, on); if (on) glad(c, x, h * .4, h * .18); else glad(c, x, h * .42, h * .16); }
  if (k === 'rain') { cloud(c, x, h * .32, h * .16, on ? GREY : DIM); rain(c, w * .56, h * .5, w * .38, h * .42, on ? WATER : DIM); }
  if (k === 'sea') { slab(c, w * .54, h * .52, w * .4, h * .34, 4, on ? WATER : HAIR); waves(c, w * .55, h * .56, w * .4, h * .28); dot(c, x, h * .28, h * .12, on ? GOLD : HAIR); }
  if (k === 'train') { slab(c, w * .54, h * .34, w * .28, h * .34, 4, on ? LEAF : DIM); slab(c, w * .8, h * .48, w * .15, h * .2, 3, on ? LEAF : DIM); slab(c, w * .87, h * .34, w * .035, h * .16, 0, on ? INK : DIM); for (const k2 of [.57, .69]) slab(c, w * k2, h * .4, w * .09, h * .12, 1, on ? CREAM : PALE); for (const k2 of [.6, .73, .88]) dot(c, w * k2, h * .72, h * .06, on ? INK : DIM); line(c, on ? BROWN : DIM, h * .025, [w * .52, h * .81], [w * .97, h * .81]); }
});
const river: Draw = (c, w, h) => { fill(c, w, h, '#d8eec4'); slab(c, 0, h * .72, w, h * .28, 0, WATER); waves(c, 0, h * .76, w, h * .22); house(c, w * .56, h * .2, w * .28, h * .46); child(c, w * .26, h * .36, h * .13); };
const flood: Draw = (c, w, h) => { fill(c, w, h, '#b8c4d8'); cloud(c, w * .3, h * .16, h * .11, STEELY); cloud(c, w * .7, h * .16, h * .11, STEELY); rain(c, w * .04, h * .28, w * .92, h * .34, SKY); house(c, w * .38, h * .4, w * .24, h * .4, '#a86a5a', '#d8ccb8'); slab(c, 0, h * .66, w, h * .34, 0, SKY); waves(c, 0, h * .7, w, h * .3); };
const memory = (k: Memory, on: boolean): THREE.Group => board(k, on, (c, w, h) => {
  if (k === 'home') { if (on) river(c, w, h); else { slab(c, 0, h * .72, w, h * .28, 0, HAIR); waves(c, 0, h * .76, w, h * .22); house(c, w * .36, h * .18, w * .28, h * .48, DIM, PALE, DIM); } }
  if (k === 'flood') { if (on) flood(c, w, h); else { for (const x of [.3, .7]) cloud(c, w * x, h * .18, h * .12, DIM); rain(c, w * .04, h * .32, w * .92, h * .3, DIM); house(c, w * .38, h * .4, w * .24, h * .4, DIM, PALE, DIM); slab(c, 0, h * .68, w, h * .32, 0, HAIR); waves(c, 0, h * .72, w, h * .28); } }
  if (k === 'bird') { tree(c, w * .68, h * .42, h * .28, on); bird(c, w * .3, h * .3, h * .12, on); waving(c, w * .44, h * .22, h * .1, 1, on ? RED : DIM); }
  if (k === 'tape') { recorder(c, w * .62, h * .56, h * .26, on); customer(c, w * .2, h * .38, h * .14, on ? GOLD : DIM, on ? '#5a3424' : DIM, on); if (on) glad(c, w * .2, h * .38, h * .14); waving(c, w * .32, h * .42, h * .09, 1, on ? RED : DIM); }
});
const spot = (k: Place, on: boolean): THREE.Group => board(k, on, (c, w, h) => {
  if (k === 'bed') { bed(c, w * .14, h * .3, w * .72, h * .56, on); moon(c, w * .82, h * .2, h * .1, on ? '#fff0d0' : '#eceaf2'); text(c, 'z', w * .4, h * .28, h * .2, on ? INK : DIM); }
  if (k === 'friend') for (const [x, col] of [[.32, LEAF], [.68, ROSE]] as const) { customer(c, w * x, h * .36, h * .17, on ? col : DIM, INK, on); if (on) glad(c, w * x, h * .36, h * .17); }
  if (k === 'friend') line(c, on ? SKIN : HAIR, h * .07, [w * .42, h * .82], [w * .58, h * .82]);
  if (k === 'mic') { mic(c, w * .5, h * .34, h * .22, on); for (const s of [-1, 1]) waving(c, w * (.5 + s * .1), h * .34, h * .18, s, on ? GOLD : HAIR); }
  if (k === 'window') { pane(c, w * .26, h * .12, w * .48, h * .72, on); for (const x of [.36, .62]) drop(c, w * x, h * .34, h * .05, on ? WATER : DIM); }
});

// ---- The pictures, one for each sentence -----------------------------------------------------------------------------------------------------
const picture = (k: string, back: string, draw: Draw) => (): THREE.Group => scene('s96' + k, WOODEN, C.gold, (c, w, h) => { fill(c, w, h, back); draw(c, w, h); });
/** Three small photographs in the order in which a jar plays them. */
const played = (k: string, order: readonly ('home' | 'flood' | 'jar')[]) => picture('order' + k, '#e8e4d4', (c, w, h) => { order.forEach((what, i) => {
  const x = w * (.03 + i * .325), y = h * .2, a = w * .29, b = h * .58; slab(c, x, y, a, b, 3, WHITE); c.save(); c.beginPath(); c.rect(x + 4, y + 4, a - 8, b - 8); c.clip(); c.translate(x + 4, y + 4);
  if (what === 'jar') { fill(c, a, b, '#fbe6c0'); glass(c, a * .5, b * .55, b * .28); } else if (what === 'home') { fill(c, a, b, '#d8eec4'); slab(c, 0, b * .74, a, b * .26, 0, WATER); house(c, a * .22, b * .16, a * .56, b * .56); } else { fill(c, a, b, '#b8c4d8'); cloud(c, a * .5, b * .22, b * .13, STEELY); rain(c, a * .06, b * .4, a * .9, b * .32, SKY); slab(c, 0, b * .74, a, b * .26, 0, SKY); }
  c.restore(); text(c, String(i + 1), x + a / 2, h * .89, h * .14, INK); if (i) arrow(c, RED, h * .025, x - w * .035, h * .1, x + w * .02, h * .1);
}); });
const crowd = (k: 'all' | 'one' | 'none') => picture('who' + k, '#dce6d4', (c, w, h) => {
  slab(c, 0, h * .84, w, h * .16, 0, GRASS); const stay = k === 'all' ? 3 : k === 'one' ? 1 : 0;
  if (stay) recorder(c, w * .2, h * .74, h * .13); else cross(c, w * .2, h * .7, h * .1);
  if (stay) child(c, w * .2, h * .3, h * .12);
  for (const [i, col] of [SKY, ROSE].entries()) { const x = w * (.56 + i * .26); if (k === 'all') { who(c, x, h * .3, h * .12, col); recorder(c, x, h * .74, h * .13); } else { customer(c, x, h * .4, h * .12, col); dot(c, x, h * .4, h * .13, INK); arrow(c, GREY, h * .03, x - w * .05, h * .16, x + w * .07, h * .16); } }
});
const tag = (c: Ctx, w: number, h: number, say: string, col: string): void => { line(c, BROWN, h * .02, [w * .5, h * .62], [w * .5, h * .7]); slab(c, w * .14, h * .7, w * .72, h * .24, 5, col); text(c, say, w * .5, h * .825, h * .19, WHITE); };
const MADE: Record<Name, () => THREE.Group> = {
  dean: picture('dean', '#e6e0f2', (c, w, h) => { slab(c, w * .06, h * .06, w * .4, h * .3, 4, SKY); text(c, '会议室', w * .26, h * .22, h * .15, WHITE); dean(c, w * .68, h * .32, h * .15); slab(c, w * .5, h * .66, w * .36, h * .3, 3, BROWN); mic(c, w * .57, h * .5, h * .07); for (const x of [.1, .24, .38]) { dot(c, w * x, h * .78, h * .09, INK); slab(c, w * x - h * .11, h * .87, h * .22, h * .13, 4, STEELY); } }),
  hug: picture('hug', '#fdeedc', (c, w, h) => { who(c, w * .4, h * .36, h * .17, LEAF); who(c, w * .6, h * .38, h * .17, ROSE); line(c, LEAF, h * .1, [w * .32, h * .74], [w * .62, h * .7]); line(c, ROSE, h * .1, [w * .7, h * .84], [w * .42, h * .86]); for (const s of [.16, .84]) heart(c, w * s, h * .3, h * .08); }),
  kind: picture('kind', '#fbe0e4', (c, w, h) => { who(c, w * .3, h * .36, h * .16, SKY); heart(c, w * .3, h * .82, h * .15); uneasy(c, w * .8, h * .5, h * .11, GREY, HAIR); slab(c, w * .46, h * .62, w * .18, h * .16, 3, GOLD); line(c, RED, h * .03, [w * .55, h * .62], [w * .55, h * .78]); arrow(c, RED, h * .03, w * .46, h * .52, w * .66, h * .52); }),
  moved: picture('moved', '#e2ecf8', (c, w, h) => { who(c, w * .7, h * .34, h * .18, PLUM); drop(c, w * .755, h * .42, h * .04); for (const s of [-1, 1]) { c.fillStyle = WHITE; c.beginPath(); c.moveTo(w * .28, h * .56); c.lineTo(w * (.28 + s * .2), h * .5); c.lineTo(w * (.28 + s * .2), h * .82); c.lineTo(w * .28, h * .9); c.fill(); rows(c, w * (s < 0 ? .12 : .32), h * .62, w * .12, h * .16, 2); } line(c, BROWN, h * .02, [w * .28, h * .56], [w * .28, h * .9]); heart(c, w * .28, h * .28, h * .13); }),
  film: picture('film', NIGHT, (c, w, h) => { slab(c, w * .12, h * .06, w * .76, h * .56, 3, WHITE); slab(c, w * .14, h * .09, w * .72, h * .5, 0, '#fbd9c8'); who(c, w * .4, h * .24, h * .09, SKY); who(c, w * .6, h * .24, h * .09, ROSE); heart(c, w * .5, h * .16, h * .05); for (const x of [.16, .39, .62, .85]) { dot(c, w * x, h * .8, h * .09, '#10142c'); slab(c, w * x - h * .13, h * .88, h * .26, h * .12, 5, RED); } for (const x of [.21, .67]) drop(c, w * x, h * .74, h * .035); }),
  feel: picture('feel', '#dff0e4', (c, w, h) => { who(c, w * .24, h * .4, h * .15, LEAF); slab(c, w * .04, h * .76, w * .16, h * .2, 3, BROWN); slab(c, w * .09, h * .7, w * .06, h * .07, 2, INK); bubble(c, w * .42, h * .08, w * .54, h * .56); hill(c, w * .56, h * .56, w * .22, h * .3, '#6a9a5a'); heart(c, w * .76, h * .34, h * .13); text(c, '？', w * .89, h * .34, h * .2, INK); }),
  better: picture('better', '#fff0d0', (c, w, h) => { sunny(c, w * .84, h * .24, h * .1); bed(c, w * .06, h * .5, w * .56, h * .44); who(c, w * .48, h * .3, h * .14, SKY); for (const s of [-1, 1]) line(c, SKIN, h * .05, [w * .48 + s * h * .15, h * .54], [w * .48 + s * h * .28, h * .26]); }),
  happy: picture('happy', '#fdeedc', (c, w, h) => { house(c, w * .1, h * .02, w * .8, h * .96, RED, '#f6e2c0', '#f6e2c0'); for (const [x, y, r, col, hair] of [[.3, .56, .11, SKY, INK], [.7, .56, .11, ROSE, INK], [.5, .66, .09, GOLD, '#5a3424']] as const) who(c, w * x, h * y, h * r, col, hair); heart(c, w * .5, h * .26, h * .08, WHITE); }),
  goal: picture('goal', '#d8ecf8', (c, w, h) => { hill(c, w * .7, h, w * .8, h * .76, LEAF); c.strokeStyle = CREAM; c.lineWidth = h * .06; c.beginPath(); c.moveTo(w * .28, h * .96); c.bezierCurveTo(w * .7, h * .9, w * .5, h * .6, w * .7, h * .34); c.stroke(); flag(c, w * .7, h * .3, h * .24); who(c, w * .18, h * .5, h * .13, SKY); }),
  trip: picture('trip', '#efe2cc', (c, w, h) => { slab(c, w * .08, h * .1, w * .84, h * .8, 6, PLUM); for (const x of [.12, .52]) slab(c, w * x, h * .16, w * .36, h * .68, 2, CREAM); hill(c, w * .3, h * .62, w * .28, h * .34, '#6a9a5a'); sunny(c, w * .4, h * .28, h * .045); who(c, w * .7, h * .32, h * .1, HAIR, HAIR); rows(c, w * .56, h * .7, w * .28, h * .12, 2); heart(c, w * .3, h * .74, h * .05); }),
  dont: picture('dont', '#dfe8f4', (c, w, h) => { c.fillStyle = STEELY; c.beginPath(); c.moveTo(w * .2, h); c.lineTo(w * .62, h * .26); c.lineTo(w, h * .26); c.lineTo(w, h); c.fill(); flag(c, w * .84, h * .26, h * .2); who(c, w * .3, h * .36, h * .12, RED); line(c, SKIN, h * .05, [w * .38, h * .5], [w * .5, h * .4]); line(c, GOLD, h * .02, [w * .5, h * .4], [w * .62, h * .24]); drop(c, w * .2, h * .24, h * .035); }),
  match: picture('match', '#d4ecd0', (c, w, h) => { slab(c, w * .26, h * .06, w * .48, h * .28, 4, INK); text(c, '1 : 3', w * .5, h * .21, h * .2, GOLD); who(c, w * .3, h * .52, h * .14, SKY); line(c, SKIN, h * .055, [w * .38, h * .76], [w * .46, h * .56]); dot(c, w * .46, h * .53, h * .045, SKIN); dot(c, w * .72, h * .8, h * .13, WHITE); for (const [a, b] of [[0, 0], [-.05, -.06], [.05, .06], [.05, -.06], [-.05, .06]] as const) dot(c, w * .72 + a * h, h * .8 + b * h, h * .025, INK); }),
  envy: picture('envy', '#fbeed8', (c, w, h) => { who(c, w * .62, h * .56, h * .13, LEAF); for (const [x, y, say, col] of [[.42, .06, '你好', RED], [.7, .06, 'Hello', SKY], [.76, .34, 'Chào', PLUM]] as const) { slab(c, w * x, h * y, w * .24, h * .22, 6, WHITE); text(c, say, w * (x + .12), h * (y + .12), h * .12, col); } customer(c, w * .2, h * .52, h * .13, GREY); for (const s of [-1, 1]) heart(c, w * .2 + s * h * .05, h * .53, h * .035); c.fillStyle = INK; c.beginPath(); c.arc(w * .2, h * .6, h * .03, 0, 7); c.fill(); }),
  exam: picture('exam', '#e6eef6', (c, w, h) => { who(c, w * .26, h * .34, h * .16, SKY); slab(c, w * .04, h * .78, w * .5, h * .07, 2, BROWN); for (const [y, col] of [[.72, RED], [.66, LEAF], [.6, GOLD]] as const) slab(c, w * .06, h * y, w * .12, h * .05, 1, col); paper(c, w * .58, h * .12, w * .34, h * .74); text(c, '考试', w * .75, h * .26, h * .15, INK); for (const y of [.42, .56, .7]) line(c, LEAF, h * .03, [w * .64, h * y], [w * .67, h * (y + .04)], [w * .73, h * (y - .05)]); }),
  stage: picture('stage', '#5a2438', (c, w, h) => { c.fillStyle = 'rgba(255,240,190,.35)'; c.beginPath(); c.moveTo(w * .5, 0); c.lineTo(w * .2, h * .84); c.lineTo(w * .8, h * .84); c.fill(); for (const s of [0, .86]) slab(c, w * s, 0, w * .14, h, 0, RED); slab(c, 0, h * .82, w, h * .18, 0, BROWN); who(c, w * .5, h * .34, h * .16, GOLD); mic(c, w * .66, h * .42, h * .09); for (const x of [.24, .76]) dot(c, w * x, h * .18, h * .04, GOLD); }),
  slow: picture('slow', '#e4f0dc', (c, w, h) => { who(c, w * .24, h * .32, h * .15, LEAF); slab(c, w * .06, h * .74, w * .4, h * .06, 2, BROWN); slab(c, w * .14, h * .62, w * .2, h * .12, 2, WHITE); slab(c, 0, h * .9, w, h * .1, 0, GRASS); dot(c, w * .72, h * .7, h * .17, '#b8803a'); c.strokeStyle = '#7a4a1c'; c.lineWidth = h * .03; c.beginPath(); c.arc(w * .72, h * .7, h * .09, 0, 5); c.stroke(); slab(c, w * .6, h * .84, w * .32, h * .07, 8, '#f0d0a0'); line(c, '#f0d0a0', h * .05, [w * .9, h * .86], [w * .92, h * .66]); flag(c, w * .95, h * .5, h * .2); }),
  face: picture('face', '#dfe6ee', (c, w, h) => { for (const [x, col] of [[.12, SKY], [.32, ROSE]] as const) who(c, w * x, h * .44, h * .12, col); slab(c, w * .54, h * .08, w * .38, h * .84, 6, PLUM); text(c, '?', w * .73, h * .52, h * .6, WHITE); }),
  stuck: picture('stuck', '#ece4d8', (c, w, h) => { slab(c, 0, h * .84, w, h * .16, 0, '#c8a878'); dot(c, w * .7, h * .52, h * .34, STEELY); dot(c, w * .64, h * .42, h * .08, GREY); uneasy(c, w * .24, h * .4, h * .13, RED); line(c, SKIN, h * .055, [w * .32, h * .6], [w * .47, h * .54]); line(c, SKIN, h * .055, [w * .32, h * .72], [w * .48, h * .66]); drop(c, w * .12, h * .24, h * .035); }),
  rest: picture('rest', '#e2f0f2', (c, w, h) => { slab(c, w * .06, h * .08, w * .26, h * .34, 3, WHITE); slab(c, w * .06, h * .08, w * .26, h * .1, 3, RED); text(c, '周末', w * .19, h * .31, h * .15, INK); slab(c, w * .3, h * .5, w * .64, h * .34, 10, LEAF); slab(c, w * .26, h * .6, w * .1, h * .3, 6, '#217a38'); slab(c, w * .88, h * .6, w * .1, h * .3, 6, '#217a38'); customer(c, w * .6, h * .42, h * .13, GOLD); for (const s of [-1, 1]) line(c, INK, h * .016, [w * .6 + s * h * .07, h * .44], [w * .6 + s * h * .025, h * .445]); text(c, 'z', w * .74, h * .26, h * .16, INK); text(c, 'z', w * .82, h * .14, h * .2, INK); }),
  missed: picture('missed', '#2c2a4c', (c, w, h) => { slab(c, w * .4, h * .06, w * .54, h * .2, 4, GOLD); text(c, '电影院', w * .67, h * .17, h * .15, INK); slab(c, w * .46, h * .3, w * .42, h * .6, 2, RED); slab(c, w * .665, h * .3, w * .01, h * .6, 0, INK); cross(c, w * .67, h * .56, h * .13); uneasy(c, w * .2, h * .44, h * .15, SKY, '#8a5a34'); slab(c, w * .06, h * .78, w * .18, h * .1, 2, CREAM); }),
  spare: picture('spare', '#e8e6ee', (c, w, h) => { glass(c, w * .5, h * .54, h * .34); text(c, '?', w * .5, h * .58, h * .34, PLUM); }),
  qlaugh: () => sound('laugh', false), llaugh: () => sound('laugh', true), qrain: () => sound('rain', false), lrain: () => sound('rain', true), qsea: () => sound('sea', false), lsea: () => sound('sea', true), qtrain: () => sound('train', false), ltrain: () => sound('train', true),
  qhome: () => memory('home', false), lhome: () => memory('home', true), qflood: () => memory('flood', false), lflood: () => memory('flood', true), qbird: () => memory('bird', false), lbird: () => memory('bird', true), qtape: () => memory('tape', false), ltape: () => memory('tape', true),
  qbed: () => spot('bed', false), lbed: () => spot('bed', true), qfriend: () => spot('friend', false), lfriend: () => spot('friend', true), qmic: () => spot('mic', false), lmic: () => spot('mic', true), qwindow: () => spot('window', false), lwindow: () => spot('window', true),
  giftsweets: picture('giftsweets', '#fbe6ee', (c, w, h) => { glass(c, w * .5, h * .56, h * .34); for (const [x, y, col] of [[-.12, .2, RED], [.02, .22, LEAF], [.14, .18, GOLD], [-.06, .08, SKY], [.09, .06, ROSE], [-.13, -.04, PLUM], [.03, -.06, RED]] as const) dot(c, w * .5 + x * h, h * (.58 + y), h * .06, col); }),
  giftsilent: picture('giftsilent', '#e8e4d4', (c, w, h) => { glass(c, w * .42, h * .56, h * .34); for (const k of [.4, .56]) line(c, HAIR, h * .03, [w * .7, h * k], [w * .86, h * k]); cross(c, w * .78, h * .48, h * .14); }),
  giftrain: picture('giftrain', '#d8e6f6', (c, w, h) => { glass(c, w * .3, h * .56, h * .34); waving(c, w * .46, h * .52, h * .16); cloud(c, w * .8, h * .26, h * .11); rain(c, w * .66, h * .42, w * .28, h * .4, SKY); }),
  greetwave: picture('greetwave', '#e2f0e0', (c, w, h) => { dean(c, w * .7, h * .4, h * .16); who(c, w * .28, h * .4, h * .15, RED); line(c, RED, h * .07, [w * .38, h * .7], [w * .45, h * .42]); dot(c, w * .455, h * .37, h * .05, SKIN); for (const s of [-1, 1]) line(c, GOLD, h * .022, [w * .455 + s * h * .09, h * .3], [w * .455 + s * h * .13, h * .38]); }),
  greethug: picture('greethug', '#fbe4e0', (c, w, h) => { dean(c, w * .59, h * .38, h * .17); who(c, w * .41, h * .4, h * .15, RED); line(c, LILAC, h * .09, [w * .7, h * .8], [w * .36, h * .78]); heart(c, w * .5, h * .12, h * .07); }),
  orderback: played('back', ['jar', 'flood', 'home']), orderright: played('right', ['home', 'flood', 'jar']), ordermixed: played('mixed', ['flood', 'home', 'jar']),
  whoall: crowd('all'), whoone: crowd('one'), whonone: crowd('none'),
  replythrow: picture('replythrow', '#f4d8d0', (c, w, h) => { dean(c, w * .24, h * .38, h * .15); slab(c, w * .64, h * .56, w * .26, h * .36, 3, STEELY); slab(c, w * .61, h * .5, w * .32, h * .08, 3, INK); recorder(c, w * .76, h * .3, h * .12); arrow(c, RED, h * .035, w * .42, h * .16, w * .62, h * .2); }),
  replyagain: picture('replyagain', '#fff0cc', (c, w, h) => { sunny(c, w * .5, h * .18, h * .08); dean(c, w * .2, h * .4, h * .15); child(c, w * .8, h * .46, h * .13); recorder(c, w * .5, h * .72, h * .15); }),
  replyother: picture('replyother', '#dce0ec', (c, w, h) => { dean(c, w * .3, h * .4, h * .14); who(c, w * .54, h * .48, h * .12, SKY); recorder(c, w * .42, h * .84, h * .1); uneasy(c, w * .88, h * .54, h * .11, GOLD, '#5a3424'); }),
  labelstupid: picture('labelstupid', '#f0e4d8', (c, w, h) => { recorder(c, w * .5, h * .34, h * .27); tag(c, w, h, '笨机器', RED); }),
  labelheavy: picture('labelheavy', '#f0e4d8', (c, w, h) => { recorder(c, w * .5, h * .34, h * .27); tag(c, w, h, '太重了', PLUM); }),
  labellow: picture('labellow', '#f0e4d8', (c, w, h) => { recorder(c, w * .5, h * .34, h * .27); tag(c, w, h, '声音太小', LEAF); }),
  // The jar with its label, and the shelf it came from.
  jar: picture('jar', '#dcd4ee', (c, w, h) => { glass(c, w * .5, h * .54, h * .38); slab(c, w * .36, h * .5, w * .28, h * .24, 3, CREAM); text(c, '家乡', w * .5, h * .625, h * .15, INK); }),
  jars: picture('jars', '#e8dcc8', (c, w, h) => { for (const y of [.46, .92]) slab(c, w * .04, h * y, w * .92, h * .05, 1, BROWN); for (const y of [.29, .75]) for (const x of [.16, .39, .62, .85]) { glass(c, w * x, h * y, h * .15); } waving(c, w * .7, h * .28, h * .07); }),
  // What a wrong jar plays: a tape that runs out in loops.
  tangle: picture('tangle', '#fde4e0', (c, w, h) => { c.strokeStyle = '#6a4a3a'; c.lineWidth = h * .03; c.beginPath(); c.moveTo(w * .3, h * .5); for (let i = 1; i < 26; i++) c.quadraticCurveTo(w * (.5 + .4 * Math.sin(i * 1.9)), h * (.5 + .4 * Math.cos(i * 2.7)), w * (.5 + .34 * Math.sin(i * 1.3)), h * (.5 + .34 * Math.cos(i * 1.7))); c.stroke(); recorder(c, w * .5, h * .54, h * .18); }),
  radio: picture('radio', MIST, (c, w, h) => { slab(c, w * .16, h * .3, w * .68, h * .56, 10, '#a8552e'); dot(c, w * .36, h * .58, h * .18, CREAM); for (const k of [.05, .1, .15]) { c.strokeStyle = BROWN; c.lineWidth = h * .014; c.beginPath(); c.arc(w * .36, h * .58, h * k, 0, 7); c.stroke(); } slab(c, w * .54, h * .42, w * .24, h * .14, 3, '#ffe9a8'); line(c, RED, h * .02, [w * .68, h * .42], [w * .68, h * .56]); for (const x of [.59, .73]) dot(c, w * x, h * .7, h * .055, GOLD); line(c, STEELY, h * .022, [w * .74, h * .3], [w * .9, h * .06]); waving(c, w * .12, h * .3, h * .1, -1); }),
  draft: picture('draft', '#e4dccc', (c, w, h) => { paper(c, w * .18, h * .06, w * .64, h * .88); text(c, '我太笨了', w * .5, h * .28, h * .15, INK); rows(c, w * .28, h * .46, w * .42, h * .26, 3); for (const [x, y] of [[.34, .8], [.62, .74]] as const) drop(c, w * x, h * y, h * .045); line(c, RED, h * .025, [w * .26, h * .32], [w * .74, h * .24]); }),
  machine: picture('machine', '#f0e4d8', (c, w, h) => { recorder(c, w * .5, h * .5, h * .34); }),
  children: picture('children', '#d8e8f8', (c, w, h) => { rain(c, w * .04, h * .02, w * .92, h * .3); for (const [x, col, hair] of [[.16, RED, INK], [.38, GOLD, '#5a3424'], [.62, LEAF, INK], [.84, ROSE, '#7a4020']] as const) who(c, w * x, h * .54, h * .11, col, hair); slab(c, w * .4, h * .84, w * .2, h * .14, 3, '#a8552e'); }),
  request: picture('request', NIGHT, (c, w, h) => { moon(c, w * .88, h * .16, h * .08, NIGHT); paper(c, w * .08, h * .2, w * .4, h * .66); text(c, '雨声', w * .28, h * .4, h * .15, INK); rows(c, w * .14, h * .56, w * .26, h * .2, 3); arrow(c, GOLD, h * .035, w * .52, h * .52, w * .66, h * .52); slab(c, w * .7, h * .4, w * .22, h * .3, 5, '#a8552e'); dot(c, w * .78, h * .55, h * .075, CREAM); waving(c, w * .84, h * .34, h * .08); omnibus(c, w * .82, h * .88, h * .09); }),
};

// ---- The room -------------------------------------------------------------------------------------------------------------------------------
/** The rain that falls behind the window: how many drops, and how far each falls. */
const DROPS = 26, FALL = 3.3;
function room(): THREE.Group {
  const root = new THREE.Group(), wall = 0xbcd4e4, low = 0x7f9cc0;
  const map = canvasTex(512, 512, c => { for (let y = 0; y < 8; y++) { c.fillStyle = y % 2 ? '#d8ac78' : '#cc9c68'; c.fillRect(0, y * 64, 512, 64); c.fillStyle = 'rgba(90,50,30,.28)'; c.fillRect(0, y * 64, 512, 3); c.fillRect((y * 197) % 512, y * 64, 3, 64); } });
  map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(5, 5);
  M(root, geo('fairground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: 's96floor', map }), 0, 0, 0, -Math.PI / 2).castShadow = false;
  M(root, geo('mplain', () => new THREE.CircleGeometry(95, 40)), 0x5a6a88, 0, -.05, 0, -Math.PI / 2).castShadow = false;
  M(root, box(23, 9, .3), wall, 0, 4.5, -9.8); M(root, box(23, 1.6, .1), low, 0, .8, -9.6); M(root, box(23, .14, .2), 0xffffff, 0, 1.66, -9.58);
  for (const s of [-1, 1]) { M(root, box(.3, 9, 20), wall, s * 11.3, 4.5, 0); M(root, box(.1, 1.6, 20), low, s * 11.1, .8, 0); }
  // The window the rain is always listened to at.
  const pane = G(root, 0, 4, -9.6); M(pane, box(6.6, 3.8, .12), 0xffffff, 0, 0, 0); M(pane, box(6.2, 3.4, .06), mat(0x8fb0cc, { glow: .3 }), 0, 0, .06); M(pane, box(6.2, .7, .02), 0x6f9a6a, 0, -1.35, .1);
  for (const x of [-3.05, 0, 3.05]) M(pane, box(.14, 3.5, .14), 0xffffff, x, 0, .26); M(pane, box(6.2, .12, .14), 0xffffff, 0, .4, .26); M(root, box(7.2, .18, 1), C.wood, 0, 2.02, -9.2);
  for (const s of [-1, 1]) M(root, box(1, 4.3, .2), 0xf0c860, s * 3.9, 4.05, -9.35);
  const drops = Array.from({ length: DROPS }, (_, i) => { const o = live(M(pane, tube(.018, .018, .3, 5), mat(0xe4f4ff, { glow: .5 }), -2.9 + (i * 2.37) % 5.8, 0, .16)); o.castShadow = false; return o; });
  // The shelf of jars, on the right.
  for (const y of [2.1, 3.5, 4.9]) { M(root, box(5, .14, .9), C.wood, 7, y, -9.2); for (let i = 0; i < 5; i++) { const x = 5.1 + i * .95; M(root, tube(.26, .26, .62, 16), mat(0xd4ecf6, { glow: .15 }), x, y + .38, -9.15); M(root, tube(.22, .22, .12, 16), [C.verm, C.gold, 0x5a9ad0][(i + Math.round(y)) % 3], x, y + .74, -9.15); } }
  // Little coats on their pegs over little boots, on the left.
  M(root, box(5, .2, .16), C.wood, -7.2, 4.4, -9.55);
  for (const [i, col] of [0xf2b52a, 0xd8486a, 0x3f9a62, 0x2f78c4].entries()) { const x = -9 + i * 1.2; M(root, ball(.07, 10), C.gold, x, 4.36, -9.4); M(root, cone(.42, 1.3, 14), col, x, 3.6, -9.35, 0, 0, 0, [1, 1, .5]); M(root, ball(.2, 12), col, x, 4.1, -9.35, 0, 0, 0, [1, .8, .6]); for (const s of [-1, 1]) { M(root, tube(.12, .13, .34, 12), col, x + s * .17, .2, -9.1); M(root, ball(.14, 10), col, x + s * .17, .1, -8.98, 0, 0, 0, [.9, .7, 1.3]); } }
  // The old radio on its cupboard, and two lamps.
  M(root, box(2.6, 1.5, 1.2), 0x9a6238, 7.2, .75, -8.9); M(root, box(1.5, .9, .7), 0xa8552e, 7.2, 1.95, -8.9); 
  for (const x of [-4, 4]) { M(root, tube(.02, .02, 1.6, 6), C.dark, x, 8, -4); M(root, ball(.5, 20), mat(0xffe2a0, { glow: .9 }), x, 7.1, -4); M(root, ring(.5, .05), C.gold, x, 7.1, -4, Math.PI / 2); }
  root.userData.rain = (t: number): void => drops.forEach((o, i) => { o.visible = weather.rain; o.position.y = FALL / 2 - .1 - ((t * 1.5 + i * .39) % 1) * (FALL - .3); });
  return bake(root);
}
/** Whether it rains behind the window. */
export const weather = { rain: true };
const prop = (what: string): THREE.Group | null => { const k = what.slice(4); return what.startsWith('s96_') && k in MADE ? MADE[k as Name]() : null; };
/** The children's home. */
export const HOME: Added = 's96_home';
addScene({ name: HOME, build: room, prop, run: (root, t) => (root.userData.rain as (t: number) => void)(t) });
