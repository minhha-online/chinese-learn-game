// The first driver's kitchen of Stage 26 (design/stage-26-plan.md): photographs of what is remembered, the covered bowl, the delivery book and the room itself.
// The meadow's own code (src/world/picnic.ts) puts all of it out.
import * as THREE from 'three';
import { FONT } from '../fonts';
import { C, G, M, bake, ball, box, canvasTex, cone, geo, mat, pill, ring, tube } from './models';

/** Photographs. gran, pa: An speaks of her grandmother, of her grandfather. wife: he speaks of the same woman. husb: she speaks of him. small: a child at the door of this house. grow: a child, a girl and a woman, each with a bus.
 *  recall, forget: a face in somebody's thoughts, and an empty place there. cake, year, happy: a birthday, New Year, a laugh. rode: a ride that is over. party: a birthday going on. third: a third visit. school: a visit to a school that is over.
 *  often, some, every, week: calendars. deliver: a walk home with a lantern. news: something that has to be told. waited: the bus outside the hospital at night. mail: the message with a plane. */
type Photo = 'gran' | 'pa' | 'wife' | 'husb' | 'small' | 'grow' | 'recall' | 'forget' | 'cake' | 'year' | 'happy' | 'rode' | 'party' | 'third' | 'school' | 'often' | 'some' | 'every' | 'week' | 'deliver' | 'news' | 'waited' | 'mail';
/** bowl: the largest one, covered. book: of the deliveries. parade: a whole New Year, dancing. back: the return ticket. */
export type KitchenProp = `kn${Photo | 'bowl' | 'book' | 'parade' | 'back'}`;

type Ctx = CanvasRenderingContext2D;
const INK = '#3a2430', RED = '#d64036', GOLD = '#f2b32c', SKIN = '#f9cda4', BLUE = '#2f5f8a', GREEN = '#5fa85a';
const S = 512;
const live = <T extends THREE.Object3D>(o: T): T => { o.userData.live = true; return o; };
const dot = (c: Ctx, x: number, y: number, r: number, col: string): void => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const block = (c: Ctx, x: number, y: number, w: number, h: number, col: string): void => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const line = (c: Ctx, col: string, w: number, ...p: [number, number][]): void => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
const mark = (c: Ctx, text: string, x: number, y: number, size: number, col: string): void => { c.fillStyle = col; c.font = `800 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y); };
const tick = (c: Ctx, x: number, y: number, k: number, col = RED): void => line(c, col, 15 * k, [x - 26 * k, y], [x - 6 * k, y + 22 * k], [x + 32 * k, y - 26 * k]);

/** A head: An, the first driver with her cap, her husband, or An when she was little. */
function face(c: Ctx, who: 'an' | 'gran' | 'pa', x: number, y: number, k: number, mood: 'smile' | 'laugh' | 'puzzled' = 'smile'): void {
  c.save(); c.translate(x, y); c.scale(k, k);
  const hair = { an: '#2e1c28', gran: '#c9c4d0', pa: '#f6efe0' }[who];
  c.fillStyle = { an: '#3a8aa8', gran: BLUE, pa: '#8a5a34' }[who]; c.beginPath(); c.ellipse(0, 122, 82, 58, 0, Math.PI, 0); c.fill();
  if (who === 'pa') { for (const s of [-1, 1]) dot(c, s * 66, 6, 22, hair); } else { dot(c, 0, -10, 80, hair); for (const s of [-1, 1]) dot(c, s * (who === 'an' ? 74 : 52), who === 'an' ? -58 : 48, who === 'an' ? 32 : 30, hair); }
  dot(c, 0, 10, 66, SKIN);
  if (who === 'gran') { c.fillStyle = BLUE; c.beginPath(); c.ellipse(0, -36, 78, 44, 0, Math.PI, 0); c.fill(); block(c, -84, -42, 168, 15, '#1f4468'); dot(c, 0, -58, 11, GOLD); }
  if (who === 'an') { for (const s of [-1, 1]) dot(c, s * 60, -34, 12, RED); c.fillStyle = hair; c.beginPath(); c.ellipse(0, -30, 62, 28, 0, Math.PI, 0); c.fill(); }
  for (const s of [-1, 1]) { if (mood === 'laugh') { c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.arc(s * 25, 8, 11, Math.PI, 0); c.stroke(); } else dot(c, s * 25, 4, 8, INK); dot(c, s * 42, 28, 11, '#f39a94'); if (who === 'gran') { c.strokeStyle = '#6a5a48'; c.lineWidth = 5; c.beginPath(); c.arc(s * 25, 4, 19, 0, 7); c.stroke(); } if (who === 'pa') line(c, hair, 11, [s * 14, -20], [s * 38, -16]); }
  if (who === 'pa') { c.fillStyle = hair; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 19, 32, 24, 10, s * .3, 0, 7); c.fill(); } }
  c.strokeStyle = '#c83e32'; c.lineWidth = 7; c.beginPath();
  if (mood === 'laugh') { c.fillStyle = '#c83e32'; c.arc(0, 28, 24, 0, Math.PI); c.fill(); } else if (mood === 'puzzled') { c.moveTo(-16, 46); c.lineTo(16, 40); c.stroke(); } else { c.arc(0, who === 'pa' ? 32 : 22, 24, .5, 2.64); c.stroke(); }
  c.restore();
}
/** What somebody says or thinks: a white cloud, and a tail or a few bubbles down to the head. */
function cloud(c: Ctx, thought: boolean, x = 318, y = 172, rx = 172, ry = 148): void {
  c.fillStyle = '#fffdf6'; c.strokeStyle = '#8a6a50'; c.lineWidth = 7;
  if (thought) for (const [bx, by, r] of [[176, 318, 17], [206, 290, 23]]) { c.beginPath(); c.arc(bx, by, r, 0, 7); c.fill(); c.stroke(); }
  else { c.beginPath(); c.moveTo(214, 268); c.lineTo(166, 334); c.lineTo(270, 296); c.fill(); c.stroke(); }
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); c.stroke(); if (!thought) { c.beginPath(); c.moveTo(222, 262); c.lineTo(186, 316); c.lineTo(262, 284); c.fill(); }
}
const speaks = (who: 'an' | 'gran' | 'pa', of: 'gran' | 'pa') => (c: Ctx): void => { cloud(c, false); face(c, of, 318, 158, 1.02); face(c, who, 118, 386, .92); };
function bus(c: Ctx, x: number, y: number, k: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = RED; c.beginPath(); c.roundRect(-110, -70, 220, 120, 22); c.fill(); for (let i = 0; i < 4; i++) block(c, -94 + i * 49, -50, 38, 42, '#c8e4f5'); block(c, -110, 10, 220, 12, '#fff8e6'); for (const s of [-1, 1]) { dot(c, s * 62, 50, 25, INK); dot(c, s * 62, 50, 10, '#d9d2c4'); } dot(c, 104, 28, 8, '#fff1a0'); c.restore();
}
function cakeOn(c: Ctx, x: number, y: number, k: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); block(c, -130, 20, 260, 90, '#f7b6c4'); block(c, -92, -58, 184, 80, '#fff1cf'); for (let i = 0; i < 6; i++) dot(c, -110 + i * 44, 24, 23, '#fffdf6'); for (let i = 0; i < 4; i++) dot(c, -69 + i * 46, -54, 23, '#e4687e');
  for (const [i, col] of [GOLD, '#5a9ad0', GREEN].entries()) { block(c, -58 + i * 52, -138, 13, 66, col); c.fillStyle = '#ff8a2a'; c.beginPath(); c.ellipse(-51 + i * 52, -156, 10, 19, 0, 0, 7); c.fill(); } block(c, -160, 108, 320, 14, '#8a6a50'); c.restore();
}
function lanternOf(c: Ctx, x: number, y: number, r: number): void { line(c, '#8a6a50', 5, [x, 0], [x, y]); c.fillStyle = RED; c.beginPath(); c.ellipse(x, y, r * 1.15, r, 0, 0, 7); c.fill(); block(c, x - r * .5, y - r - 6, r, 12, GOLD); block(c, x - r * .5, y + r - 6, r, 12, GOLD); line(c, GOLD, 6, [x, y + r], [x, y + r + 34]); }
/** A house with its door, w wide. */
function home(c: Ctx, x: number, y: number, w: number, col = '#f3dcb0'): void { block(c, x - w / 2, y - w * .62, w, w * .62, col); c.fillStyle = '#b8442e'; c.beginPath(); c.moveTo(x - w * .64, y - w * .58); c.lineTo(x, y - w * 1.08); c.lineTo(x + w * .64, y - w * .58); c.fill(); block(c, x - w * .12, y - w * .36, w * .24, w * .36, '#7a4a2a'); }
/** Four whole weeks. on: the days with a bowl on them. band: a week that is pointed at. */
const month = (on: (day: number) => boolean, band = -1) => (c: Ctx): void => {
  block(c, 26, 26, 460, 460, '#fffdf6'); block(c, 26, 26, 460, 64, RED); for (const x of [120, 256, 392]) dot(c, x, 28, 13, '#d9d2c4'); if (band >= 0) block(c, 34, 100 + band * 96, 444, 90, '#ffd98a');
  for (let d = 0; d < 28; d++) { const x = 66 + d % 7 * 63.5, y = 145 + Math.floor(d / 7) * 96; c.strokeStyle = '#d6c8ae'; c.lineWidth = 3; c.strokeRect(x - 28, y - 40, 56, 80); if (on(d)) { c.fillStyle = RED; c.beginPath(); c.arc(x, y, 22, 0, Math.PI); c.fill(); block(c, x - 26, y - 5, 52, 8, GOLD); for (const s of [-1, 1]) line(c, '#b9a68c', 4, [x + s * 8, y - 14], [x + s * 8 + 5, y - 27]); } }
};
const small = (c: Ctx, x: number, y: number, k: number, col: string): void => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - 118 * k); c.lineTo(x + 48 * k, y); c.lineTo(x - 48 * k, y); c.fill(); face(c, 'an', x, y - 140 * k, .55 * k); };

const DRAW: Record<Photo, (c: Ctx) => void> = {
  gran: speaks('an', 'gran'), pa: speaks('an', 'pa'), wife: speaks('pa', 'gran'), husb: speaks('gran', 'pa'),
  small(c) { block(c, 0, 380, S, 132, '#9cc06a'); home(c, 320, 392, 290); small(c, 118, 440, .95, '#e8903a'); dot(c, 208, 432, 24, '#5a9ad0'); },
  grow(c) { block(c, 0, 420, S, 92, '#e2cfa8'); [[88, .62], [226, .95], [402, 1.36]].forEach(([x, k], i) => { small(c, x, 400, k, ['#e8903a', '#3a8aa8', '#8a5aa8'][i]); bus(c, x, 446, .3 + i * .09); }); for (const x of [150, 300]) line(c, INK, 8, [x - 16, 130], [x + 16, 130], [x + 4, 118], [x + 16, 130], [x + 4, 142]); },
  recall(c) { cloud(c, true); face(c, 'gran', 318, 160, 1.02, 'laugh'); face(c, 'pa', 116, 392, .9); },
  forget(c) { cloud(c, true); c.setLineDash([22, 18]); c.strokeStyle = '#a99cb0'; c.lineWidth = 9; c.beginPath(); c.arc(318, 168, 84, 0, 7); c.stroke(); c.setLineDash([]); mark(c, '?', 318, 174, 130, '#a99cb0'); face(c, 'pa', 116, 392, .9, 'puzzled'); },
  cake(c) { cakeOn(c, 256, 316, 1.25); for (let i = 0; i < 16; i++) dot(c, 24 + i * 151 % 470, 26 + i * 67 % 90, 8, [RED, GOLD, '#5a9ad0', GREEN][i % 4]); },
  year(c) { block(c, 0, 0, S, S, '#2c2a5a'); for (const [x, y, col] of [[120, 250, GOLD], [390, 226, '#f28fae'], [256, 330, '#8fd4f2']] as const) for (let i = 0; i < 10; i++) { const a = i * .628; line(c, col, 8, [x + Math.cos(a) * 20, y + Math.sin(a) * 20], [x + Math.cos(a) * 62, y + Math.sin(a) * 62]); } for (const x of [76, 256, 436]) lanternOf(c, x, 96, 50); home(c, 120, 500, 150, '#d8b080'); home(c, 392, 500, 150, '#d8b080'); block(c, 0, 490, S, 22, '#fffdf6'); },
  happy(c) { block(c, 0, 0, S, S, '#ffe9a8'); for (let i = 0; i < 12; i++) { const a = i * .5236; line(c, GOLD, 14, [256 + Math.cos(a) * 196, 252 + Math.sin(a) * 196], [256 + Math.cos(a) * 236, 252 + Math.sin(a) * 236]); } face(c, 'an', 256, 240, 1.7, 'laugh'); },
  rode(c) { block(c, 0, 330, S, 182, '#cfc6b4'); line(c, '#fffdf6', 10, [20, 420], [492, 420]); bus(c, 330, 300, 1.15); face(c, 'an', 104, 336, .8); for (let i = 0; i < 3; i++) line(c, '#8a8498', 9, [186 - i * 8, 250 + i * 34], [206 - i * 8, 250 + i * 34]); dot(c, 410, 108, 72, '#fffdf6'); tick(c, 408, 110, 1.5); },
  party(c) { block(c, 0, 400, S, 112, '#a86a3a'); face(c, 'pa', 98, 238, .82, 'laugh'); face(c, 'gran', 414, 238, .82, 'laugh'); cakeOn(c, 256, 318, .78); for (let i = 0; i < 7; i++) { c.fillStyle = [RED, GOLD, '#5a9ad0', GREEN][i % 4]; c.beginPath(); c.moveTo(18 + i * 70, 16); c.lineTo(74 + i * 70, 16); c.lineTo(46 + i * 70, 76); c.fill(); } },
  third(c) { home(c, 344, 420, 260); block(c, 0, 418, S, 94, '#9cc06a'); small(c, 100, 420, .84, '#3a8aa8'); [[70, 88], [162, 88], [254, 88]].forEach(([x, y], i) => { dot(c, x, y, 40, i < 2 ? '#d9d2c4' : RED); mark(c, String(i + 1), x, y + 3, 52, i < 2 ? '#8a8498' : '#fffdf6'); }); },
  school(c) { block(c, 0, 420, S, 92, '#d8c49a'); block(c, 150, 200, 330, 222, '#f3dcb0'); block(c, 136, 172, 358, 34, '#b8442e'); for (let i = 0; i < 3; i++) block(c, 178 + i * 104, 240, 64, 62, '#c8e4f5'); block(c, 286, 326, 58, 96, '#7a4a2a'); line(c, '#8a6a50', 9, [316, 172], [316, 40]); block(c, 318, 42, 92, 56, RED); face(c, 'an', 84, 372, .72); dot(c, 92, 106, 70, '#fffdf6'); tick(c, 90, 108, 1.45); },
  often: month(d => ![4, 9, 20, 23].includes(d)), some: month(d => [2, 12, 19, 25].includes(d)), every: month(() => true),
  week(c) { month(d => d === 9, 2)(c); line(c, BLUE, 18, [420, 238], [466, 286], [420, 336]); line(c, BLUE, 18, [392, 336], [420, 336], [420, 308]); },
  deliver(c) { block(c, 0, 0, S, S, '#3c4a7a'); dot(c, 88, 74, 34, '#fff1cf'); block(c, 0, 420, S, 92, '#6a8a5a'); home(c, 404, 424, 170); block(c, 384, 362, 40, 62, '#ffd23a'); face(c, 'gran', 104, 306, .86); face(c, 'an', 250, 340, .66); line(c, '#8a6a50', 8, [160, 372], [178, 330]); dot(c, 178, 316, 27, '#ff8a2a'); line(c, '#fff1cf', 9, [292, 454], [350, 454], [336, 440], [350, 454], [336, 468]); },
  news(c) { cloud(c, false); mark(c, '!', 318, 166, 210, RED); for (const s of [-1, 1]) for (const y of [120, 170, 220]) line(c, '#b9a68c', 11, [318 + s * 50, y], [318 + s * 110, y]); face(c, 'pa', 118, 386, .92, 'laugh'); },
  waited(c) { block(c, 0, 0, S, S, '#252a52'); for (let i = 0; i < 14; i++) dot(c, 20 + i * 173 % 480, 18 + i * 59 % 150, 4, '#fff1cf'); dot(c, 80, 84, 38, '#fff1cf'); dot(c, 98, 74, 34, '#252a52'); block(c, 240, 130, 250, 290, '#dfe6ee'); block(c, 340, 156, 50, 14, RED); block(c, 358, 138, 14, 50, RED); for (const [x, y, on] of [[266, 214, 0], [344, 214, 1], [422, 214, 0], [266, 296, 0], [422, 296, 0]]) block(c, x, y, 46, 50, on ? '#ffd23a' : '#4a5684'); block(c, 0, 420, S, 92, '#4a4a62'); bus(c, 128, 394, .98); },
  mail(c) { block(c, 26, 60, 460, 392, '#fffdf6'); for (let i = 0; i < 12; i++) { block(c, 26 + i * 39, 60, 20, 20, i % 2 ? RED : BLUE); block(c, 26 + i * 39, 432, 20, 20, i % 2 ? BLUE : RED); } c.fillStyle = '#5a9ad0'; c.save(); c.translate(180, 236); c.rotate(-.3); c.beginPath(); c.ellipse(0, 0, 118, 24, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(22, 0); c.lineTo(-44, 96); c.lineTo(-74, 96); c.lineTo(-32, 0); c.lineTo(-74, -86); c.lineTo(-44, -86); c.fill(); c.beginPath(); c.moveTo(-90, 0); c.lineTo(-134, -52); c.lineTo(-106, 4); c.fill(); c.restore(); dot(c, 384, 264, 66, INK); dot(c, 384, 264, 56, '#fff8e6'); line(c, INK, 9, [384, 264], [422, 264]); line(c, RED, 7, [384, 264], [384, 222]); for (const y of [360, 394]) line(c, '#b9a68c', 10, [80, y], [300, y]); },
};
/** One photograph in a wooden frame, on a stand. */
function photo(id: Photo): THREE.Group {
  const g = new THREE.Group(); for (const s of [-1, 1]) M(g, tube(.05, .07, .72, 8), C.wood, s * .62, .34, -.02, 0, 0, s * .1); M(g, tube(.04, .05, 1.5, 8), C.dark, 0, .7, -.42, .3); M(g, box(2.24, 2.24, .12), C.wood, 0, 1.66, 0); M(g, box(2.08, 2.08, .1), 0xf6e2b4, 0, 1.66, .03);
  for (const x of [-1, 1]) for (const y of [-1, 1]) M(g, ball(.07, 10), C.gold, x * 1.05, 1.66 + y * 1.05, .06);
  M(g, geo('knphoto', () => new THREE.PlaneGeometry(1.94, 1.94)), mat(0xffffff, { k: 'kn' + id, map: canvasTex(S, S, c => { block(c, 0, 0, S, S, '#f6ead0'); DRAW[id](c); }) }), 0, 1.66, .09).castShadow = false; return bake(g);
}
function bigBowl(g: THREE.Object3D): void { M(g, tube(.78, .4, .56, 28), C.verm, 0, .32, 0); M(g, ring(.78, .05, 28), C.gold, 0, .6, 0, Math.PI / 2); M(g, ball(.77, 26), 0xe8eef6, 0, .6, 0, 0, 0, 0, [1, .5, 1]); M(g, ball(.12, 14), C.gold, 0, 1.03, 0); }

const MADE: Record<Exclude<KitchenProp, `kn${Photo}`>, () => THREE.Group> = {
  knbowl() { const g = new THREE.Group(); M(g, tube(.72, .72, .1, 24), C.wood, 0, .7, 0); M(g, tube(.12, .32, .7, 12), C.dark, 0, .35, 0); bigBowl(G(g, 0, .72, 0)); return bake(g); },
  knbook() {
    const g = new THREE.Group(); M(g, tube(.1, .34, 1, 12), C.wood, 0, .5, 0); const b = G(g, 0, 1.25, .05); b.rotation.x = .75; M(b, box(2, .1, 1.3), 0x9a3a34, 0, 0, 0);
    for (const s of [-1, 1]) M(b, geo('knpage', () => new THREE.PlaneGeometry(.92, 1.18)), mat(0xffffff, { k: 'knpage' + s, map: canvasTex(256, 320, c => { block(c, 0, 0, 256, 320, '#fff8e6'); for (let i = 0; i < 6; i++) { line(c, '#c8b48c', 5, [84, 40 + i * 48], [228, 40 + i * 48]); c.fillStyle = RED; c.beginPath(); c.arc(44, 34 + i * 48, 17, 0, Math.PI); c.fill(); } }) }), s * .47, .06, 0, -Math.PI / 2).castShadow = false;
    return bake(g);
  },
  knparade() {
    // A lion of cloth, two drummers' drums and a string of lanterns: all of New Year in one small kitchen.
    const g = new THREE.Group(), head = live(G(g, -.9, 1.15, .5)), body = Array.from({ length: 4 }, (_, i) => live(G(g, -.2 + i * .52, .85, .2)));
    M(head, ball(.52, 22), C.verm, 0, 0, 0, 0, 0, 0, [1.1, .9, 1]); M(head, box(.86, .12, .5), 0xfff1cf, 0, -.26, .3); for (const s of [-1, 1]) { M(head, ball(.16, 14), 0xffffff, s * .24, .16, .42); M(head, ball(.08, 10), C.ink, s * .24, .16, .56); M(head, ball(.18, 12), C.gold, s * .46, .4, 0, 0, 0, 0, [.8, 1.2, .5]); } M(head, ball(.12, 12), C.gold, 0, -.02, .54); M(head, cone(.1, .3, 8), C.gold, 0, .58, .1); bake(head); live(head);
    body.forEach((o, i) => { M(o, ball(.44, 18), i % 2 ? C.gold : C.verm, 0, 0, 0, 0, 0, 0, [.9, .75, .9]); for (const s of [-1, 1]) M(o, pill(.08, .4), 0xfff1cf, s * .1, -.52, s * .16); bake(o); live(o); });
    const lamps = [-1.2, 0, 1.2].map(x => { const o = live(G(g, x, 2.5, -.3)); M(o, ball(.27, 16), mat(0xff5a34, { glow: .8 }), 0, 0, 0, 0, 0, 0, [1.1, .9, 1.1]); for (const y of [-.24, .24]) M(o, tube(.13, .13, .07, 12), C.gold, 0, y, 0); bake(o); return live(o); });
    M(g, tube(.4, .34, .5, 20), C.verm, 1.75, .3, .8); M(g, tube(.42, .42, .05, 20), 0xfff1cf, 1.75, .57, .8);
    g.userData.breathe = (t: number): void => { head.position.y = 1.15 + Math.abs(Math.sin(t * 5)) * .28; head.rotation.set(Math.sin(t * 5) * .15, Math.sin(t * 2.5) * .5, 0); body.forEach((o, i) => { o.position.y = .85 + Math.abs(Math.sin(t * 5 - (i + 1) * .6)) * .22; }); lamps.forEach((o, i) => { o.rotation.z = Math.sin(t * 2.2 + i) * .2; }); }; return bake(g);
  },
  knback() {
    const g = new THREE.Group(); M(g, tube(.07, .3, .8, 12), C.wood, 0, .4, 0); M(g, geo('knticket', () => new THREE.BoxGeometry(2, 1.1, .05)), 0xfff6dc, 0, 1.4, 0, -.12);
    M(g, geo('knticketface', () => new THREE.PlaneGeometry(1.9, 1)), mat(0xffffff, { k: 'knback', map: canvasTex(608, 320, c => { block(c, 0, 0, 608, 320, '#fff6dc'); c.setLineDash([18, 14]); c.strokeStyle = RED; c.lineWidth = 9; c.strokeRect(16, 16, 576, 288); c.setLineDash([]); bus(c, 150, 176, .84); home(c, 480, 236, 134); line(c, BLUE, 13, [268, 136], [384, 136], [362, 114], [384, 136], [362, 158]); line(c, BLUE, 13, [384, 202], [268, 202], [290, 180], [268, 202], [290, 224]); }) }), 0, 1.4, .04, -.12).castShadow = false; return bake(g);
  },
};
/** The model of one of these things, or null when it is none. */
export function kitchenProp(what: string): THREE.Group | null {
  if (!what.startsWith('kn')) return null;
  return MADE[what as keyof typeof MADE]?.() ?? (what.slice(2) in DRAW ? photo(what.slice(2) as Photo) : null);
}

/** Inside the kitchen at the end of the paper street: a stove, shelves of bowls, and a window with the covered bowl on its sill.
 *  userData.run(t, unfold): the steam, and how much of the street outside has unrolled, 0 to 3. */
export function kitchen(): THREE.Group {
  const root = new THREE.Group(), wall = 0xf6dfae, map = canvasTex(1024, 1024, c => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { c.fillStyle = (x + y) % 2 ? '#f0cf9c' : '#d99a68'; c.fillRect(x * 64, y * 64, 64, 64); c.strokeStyle = 'rgba(120,70,40,.25)'; c.lineWidth = 2; c.strokeRect(x * 64, y * 64, 64, 64); } });
  M(root, geo('fairground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: 'knfloor', map }), 0, 0, 0, -Math.PI / 2).castShadow = false; M(root, geo('mplain', () => new THREE.CircleGeometry(95, 40)), 0x7a5a48, 0, -.05, 0, -Math.PI / 2).castShadow = false;
  M(root, box(23, 9, .3), wall, 0, 4.5, -9.8); for (const s of [-1, 1]) { M(root, box(.3, 9, 20), wall, s * 11.3, 4.5, 0); M(root, box(.1, 1.3, 20), 0x5f8f8a, s * 11.1, .65, 0); } M(root, box(23, 1.6, .1), 0x5f8f8a, 0, .8, -9.6); M(root, box(23, .2, 21), 0x9a6a48, 0, 8.9, .5).castShadow = false;
  // The stove, two pots on it, and a hood.
  M(root, box(5, 1.5, 1.6), 0xc9654a, -6.4, .75, -8.7); M(root, box(5.2, .16, 1.8), 0xfff1cf, -6.4, 1.56, -8.7); for (const x of [-7.6, -5.2]) { M(root, box(.9, .7, .06), C.ink, x, .7, -7.88); M(root, cone(.24, .46, 8), mat(0xff8a2a, { glow: .9 }), x, .6, -7.84); M(root, tube(.62, .44, .62, 24), 0x55506a, x, 1.95, -8.7); M(root, ball(.6, 20), 0x77728a, x, 2.26, -8.7, 0, 0, 0, [1, .3, 1]); M(root, ball(.09, 10), C.gold, x, 2.46, -8.7); } M(root, cone(2.4, 1.4, 4), 0x5f8f8a, -6.4, 5.6, -8.9, 0, Math.PI / 4, 0, [1, 1, .6]);
  const steam = Array.from({ length: 6 }, (_, i) => { const o = live(M(root, ball(.2, 10), mat(0xffffff, { glow: .3 }), i % 2 ? -5.2 : -7.6, 2.6, -8.6)); o.castShadow = false; return o; });
  // Shelves: a bowl for everybody who ever missed the bus.
  for (const y of [2.1, 3.5, 4.9]) { M(root, box(5.4, .14, .9), C.wood, 6.6, y, -9.2); for (let i = 0; i < 7; i++) { const x = 4.4 + i * .73; M(root, tube(.28, .15, .3, 16), [C.verm, 0xe8eef6, 0x5a9ad0, C.gold][(i + Math.round(y)) % 4], x, y + .22, -9.1); if (i % 3 === 1) M(root, tube(.28, .15, .3, 16), 0xe8eef6, x, y + .4, -9.1); } } M(root, box(5.4, 1.5, .9), 0xb9793e, 6.6, .75, -9.1); for (const x of [5.3, 7.9]) M(root, ball(.08, 10), C.gold, x, .9, -8.62);
  // The window on the paper street. What is not remembered yet is still folded under.
  const pane = G(root, 0, 3.75, -9.6); M(pane, box(6.2, 3.5, .12), C.wood, 0, 0, 0); M(pane, box(5.8, 3.1, .06), mat(0xbfe4f7, { glow: .35 }), 0, 0, .06); M(pane, box(5.8, .7, .02), 0x9cc06a, 0, -1.2, .1);
  const parts = [-1.9, 0, 1.9].map((x, i) => { const o = live(G(pane, x, -1.5, .12)); M(o, box(1.8, .3, .02), 0xfff6dc, 0, .2, .02); M(o, box(.5, .04, .02), 0xd6c8ae, 0, .2, .04); M(o, box(.9, .85, .02), [0xf3dcb0, 0xf0c8a0, 0xf6e2c0][i], 0, .78, 0); M(o, cone(.74, .5, 4), C.verm, 0, 1.44, 0, 0, Math.PI / 4, 0, [1, 1, .05]); M(o, box(.22, .42, .03), C.wood, 0, .56, .02); bake(o); return live(o); });
  for (const x of [-2.95, 0, 2.95]) M(pane, box(.12, 3.3, .14), C.wood, x, 0, .2); M(pane, box(6, .1, .14), C.wood, 0, .5, .2); M(root, box(6.8, .18, 1.2), 0xfff1cf, 0, 1.95, -9.1); const sill = G(root, 0, 2.04, -8.95); bigBowl(sill); for (const s of [-1, 1]) M(root, box(1, 3.7, .12), 0xd8564a, s * 3.3, 3.8, -9.3, 0, 0, s * .06);
  for (const x of [-4, 4]) { M(root, tube(.02, .02, 1.6, 6), C.dark, x, 8, -4); M(root, ball(.5, 20), mat(0xffd98a, { glow: .9 }), x, 7.1, -4); }
  root.userData.run = (t: number, unfold: number): void => { steam.forEach((o, i) => { const u = (t * .3 + i / 6) % 1; o.position.y = 2.5 + u * 1.9; o.scale.setScalar(.4 + u); }); parts.forEach((o, i) => { const on = Math.max(.02, Math.min(1, unfold - i)); o.scale.y = on; o.visible = on > .03; }); };
  return bake(root);
}
