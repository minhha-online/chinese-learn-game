// The last party of the bus, Stage 28 (design/stage-28-plan.md): short films on small screens, the birthday table, the school photo,
// the paper bus that comes as the last guest, and the ticket with no destination.
// The meadow's own code (src/world/picnic.ts) puts all of it out.
import * as THREE from 'three';
import { FONT } from '../fonts';
import { C, G, M, bake, ball, box, canvasTex, cone, geo, mat, paintHanzi, pill, ring, tube, wire } from './models';
import { person as puppet, type Pose } from './shadow';

/** Films. Two boxes and an arrow: what lights up is what is talked about. why, because, so, though, but, butcar, near (nobody speaks of it).
 *  thoughall, soall: both boxes lit. empty: the fastest run, nobody there. full: the run that waited a minute. invite: 8:00 and 8:01.
 *  this, that: a long road here, a far one there. like, unlike: a neat fold here, a crumpled one there. just, late: she smiles at once, or after a long time.
 *  start, done: a film that opens, and one that is over. ready, unready, self, together, hope, rest, wait, rush: before the party.
 *  screen: the big one, on which a minute goes by. */
const FILMS = ['why', 'because', 'so', 'though', 'but', 'butcar', 'near', 'thoughall', 'empty', 'full', 'invite', 'this', 'that', 'like', 'unlike', 'just', 'late', 'start', 'done', 'ready', 'unready', 'self', 'together', 'hope', 'rest', 'wait', 'rush'] as const;
type Film = typeof FILMS[number];
/** table: laid, with candles that burn. tableout: after the bus blew them out. guest: the bus itself, folded of paper. photobare, photo: the class, without and with its caption. ticket: the smudged one. ticketwait: with 等 on it. blank: a clean one at the well. */
export type OnemoreProp = `om${Film | 'screen' | 'table' | 'tableout' | 'guest' | 'photobare' | 'photo' | 'ticket' | 'ticketwait' | 'blank'}`;

type Ctx = CanvasRenderingContext2D;
const W = 480, H = 400, FLOOR = 352, TAU = Math.PI * 2, INK = '#2a1018', RED = '#d64036', CREAM = '#fff3d8', GLASS = '#c8e4f5', GREEN = '#2f9a5a', BLUE = '#2f6fa4', GOLD = '#ffc23a', SKIN = '#f6c890';
const live = <T extends THREE.Object3D>(o: T): T => { o.userData.live = true; return o; };

// ---- Drawing ------------------------------------------------------------------------------------------------------------------------------
function cut(c: Ctx, fill: string, path: () => void, edge = 4): void { c.beginPath(); path(); c.fillStyle = fill; c.fill(); if (edge) { c.strokeStyle = INK; c.lineWidth = edge; c.lineJoin = c.lineCap = 'round'; c.stroke(); } }
const oval = (c: Ctx, fill: string, x: number, y: number, rx: number, ry = rx, edge = 4): void => cut(c, fill, () => c.ellipse(x, y, rx, ry, 0, 0, TAU), edge);
const rect = (c: Ctx, fill: string, x: number, y: number, w: number, h: number, edge = 4): void => cut(c, fill, () => c.rect(x, y, w, h), edge);
const poly = (c: Ctx, fill: string, p: number[], edge = 4): void => cut(c, fill, () => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); }, edge);
const line = (c: Ctx, w: number, p: number[], col = INK): void => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
const at = (c: Ctx, x: number, y: number, s: number, f: () => void, turn = 0, flip = false): void => { c.save(); c.translate(x, y); c.rotate(turn); c.scale(flip ? -s : s, s); f(); c.restore(); };
const mark = (c: Ctx, s: string, x: number, y: number, size: number, col: string): void => { c.fillStyle = col; c.font = `800 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
const paper = (c: Ctx, w = W, h = H): void => { const l = c.createRadialGradient(w / 2, h * .5, 10, w / 2, h * .5, w * .7); l.addColorStop(0, '#fff6d8'); l.addColorStop(1, '#ffd890'); c.fillStyle = l; c.fillRect(0, 0, w, h); };
const ground = (c: Ctx, y = FLOOR): void => { c.fillStyle = '#c98f4e'; c.fillRect(0, y, 2000, 400); };
/** A bus from the side, its nose to the right. face: how it looks, if anybody ever drew it a face. */
function bus(c: Ctx, x: number, y: number, s: number, o: { turn?: number; open?: boolean; lid?: boolean; ghost?: boolean } = {}): void {
  at(c, x, y, s, () => {
    if (o.ghost) { c.setLineDash([12, 11]); c.beginPath(); c.roundRect(-100, -108, 200, 84, 14); c.moveTo(-34, -16); c.arc(-56, -16, 22, 0, TAU); c.moveTo(78, -16); c.arc(56, -16, 22, 0, TAU); c.strokeStyle = '#8a6a5a'; c.lineWidth = 7; c.stroke(); c.setLineDash([]); return; }
    cut(c, RED, () => c.roundRect(-104, -114, 208, 96, 16)); c.fillStyle = CREAM; c.fillRect(-101, -54, 202, 12); for (let i = 0; i < 4; i++) rect(c, GLASS, -90 + i * 44, -100, 34, 34, 3);
    if (o.open) { rect(c, '#2c2234', 42, -100, 38, 80, 3); c.fillStyle = '#ffdf88'; c.fillRect(48, -52, 26, 30); }
    oval(c, '#fff1a0', 100, -36, 7, 9, 3); for (const k of [-56, 56]) { oval(c, INK, k, -16, 21); oval(c, GOLD, k, -16, 8, 8, 0); const a = o.turn ?? 0; line(c, 4, [k - Math.cos(a) * 15, -16 - Math.sin(a) * 15, k + Math.cos(a) * 15, -16 + Math.sin(a) * 15], '#efe6d0'); }
    if (o.lid) line(c, 5, [84, -84, 92, -80, 100, -84]);
  });
}
/** A stop: a pole with a round sign. */
const stop = (c: Ctx, x: number, y: number, s = 1): void => at(c, x, y, s, () => { line(c, 8, [0, 0, 0, -120]); oval(c, BLUE, 0, -138, 26); rect(c, CREAM, -14, -146, 28, 15, 0); });
/** A clock, its long hand at a. */
const clock = (c: Ctx, x: number, y: number, r: number, a: number, h = 1): void => { oval(c, '#fffaf0', x, y, r, r, 6); for (let i = 0; i < 4; i++) { const k = i * TAU / 4; line(c, 4, [x + Math.cos(k) * r * .76, y + Math.sin(k) * r * .76, x + Math.cos(k) * r * .86, y + Math.sin(k) * r * .86]); } line(c, 6, [x, y, x + Math.sin(h) * r * .42, y - Math.cos(h) * r * .42]); line(c, 5, [x, y, x + Math.sin(a) * r * .7, y - Math.cos(a) * r * .7], RED); };
const snooze = (c: Ctx, x: number, y: number, t: number): void => { for (let i = 0; i < 3; i++) { const k = (t * .35 + i / 3) % 1, s = 6 + k * 11; c.globalAlpha = 1 - k; line(c, 4, [x + k * 34 - s, y - k * 60 - s, x + k * 34 + s, y - k * 60 - s, x + k * 34 - s, y - k * 60 + s, x + k * 34 + s, y - k * 60 + s], BLUE); } c.globalAlpha = 1; };
/** What somebody thinks of. */
const cloud = (c: Ctx, x: number, y: number, r: number, f: () => void): void => { for (const [dx, dy, k] of [[-.75, 1.05, .15], [-.55, .85, .22]]) oval(c, '#fff', x + dx * r, y + dy * r, r * k, r * k, 3); cut(c, '#fff', () => c.ellipse(x, y, r * 1.1, r * .8, 0, 0, TAU)); f(); };
/** A house at the end of a road. */
const hut = (c: Ctx, x: number, y: number, s: number): void => at(c, x, y, s, () => { rect(c, '#f3dcb0', -30, -44, 60, 44); poly(c, RED, [-42, -44, 0, -80, 42, -44]); rect(c, '#8a4a2a', -9, -26, 18, 26, 3); });
const yes = (c: Ctx, x: number, y: number, s: number): void => line(c, 13 * s, [x - 20 * s, y, x - 5 * s, y + 17 * s, x + 24 * s, y - 20 * s], GREEN), no = (c: Ctx, x: number, y: number, s: number): void => { line(c, 13 * s, [x - 20 * s, y - 20 * s, x + 20 * s, y + 20 * s], RED); line(c, 13 * s, [x + 20 * s, y - 20 * s, x - 20 * s, y + 20 * s], RED); };
const gift = (c: Ctx, x: number, y: number, s: number, col: string): void => at(c, x, y, s, () => { rect(c, col, -26, -40, 52, 40); rect(c, GOLD, -6, -40, 12, 40, 0); line(c, 6, [0, -42, -14, -56, -4, -58, 0, -42, 14, -56, 4, -58, 0, -42], GOLD); });
const who = (c: Ctx, r: Parameters<typeof puppet>[1], x: number, y: number, p: Pose = {}): void => puppet(c, r, x, y, p);
/** The face of the girl from the race, large in a window. */
const girl = (c: Ctx, x: number, y: number, r: number, smile: boolean): void => { for (const s of [-1, 1]) oval(c, INK, x + s * r * .95, y - r * .3, r * .3, r * .5, 0); oval(c, SKIN, x, y, r); cut(c, INK, () => { c.arc(x, y - r * .1, r, Math.PI, TAU); c.quadraticCurveTo(x, y - r * .7, x - r, y - r * .1); }, 0); for (const s of [-1, 1]) if (smile) { c.beginPath(); c.arc(x + s * r * .38, y + r * .08, r * .16, Math.PI, TAU); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); } else oval(c, INK, x + s * r * .38, y, r * .09, r * .13, 0);
  if (smile) { cut(c, '#8f1d28', () => { c.arc(x, y + r * .3, r * .42, 0, Math.PI); c.closePath(); }, 3); for (const s of [-1, 1]) oval(c, '#f39a94', x + s * r * .68, y + r * .32, r * .15, r * .1, 0); } else line(c, 5, [x - r * .28, y + r * .56, x, y + r * .48, x + r * .28, y + r * .56]); };
/** A sheet folded like the road: neat, or crumpled. */
const folded = (c: Ctx, x: number, y: number, s: number): void => at(c, x, y, s, () => { for (let i = 0; i < 4; i++) { const a = i % 2 ? 0 : -34, b = i % 2 ? -34 : 0; poly(c, i % 2 ? '#fff' : '#f2ddb0', [-72 + i * 36, a, -36 + i * 36, b, -36 + i * 36, b + 44, -72 + i * 36, a + 44]); } });
const crumpled = (c: Ctx, x: number, y: number, s: number): void => at(c, x, y, s, () => { poly(c, '#f2ddb0', [-44, 6, -52, -20, -26, -26, -14, -48, 12, -34, 38, -44, 40, -14, 56, 4, 32, 22, 6, 14, -18, 28]); line(c, 3, [-26, -26, -4, -4, 12, -34]); line(c, 3, [-4, -4, 6, 14]); line(c, 3, [38, -44, 18, -8, 32, 22]); });

/** Two boxes with an arrow between them, in the order things happened. turn: the arrow turns back, as after 虽然. lit: which box shines. */
function pair(c: Ctx, t: number, first: (c: Ctx, t: number) => void, then: (c: Ctx, t: number) => void, lit: 0 | 1 | 2, turn = false): void {
  c.fillStyle = '#4a2c3a'; c.fillRect(0, 0, W, H);
  [first, then].forEach((f, i) => {
    c.save(); c.translate(i ? 254 : 12, 12); c.beginPath(); c.roundRect(0, 0, 214, 300, 14); c.clip(); const on = lit === 2 || lit === i;
    paper(c, 214, 300); ground(c, 262); f(c, t); if (!on) { c.fillStyle = 'rgba(46,24,40,.66)'; c.fillRect(0, 0, 214, 300); } c.restore();
    if (on) { c.beginPath(); c.roundRect(i ? 254 : 12, 12, 214, 300, 14); c.strokeStyle = GOLD; c.lineWidth = 9 + Math.sin(t * 4) * 2; c.stroke(); }
  });
  if (turn) { line(c, 13, [96, 342, 330, 342], '#ff8a5a'); c.beginPath(); c.arc(330, 361, 19, -Math.PI / 2, Math.PI / 2); c.strokeStyle = '#ff8a5a'; c.lineWidth = 13; c.stroke(); line(c, 13, [330, 380, 214, 380], '#ff8a5a'); poly(c, '#ff8a5a', [224, 362, 194, 380, 224, 398], 0); }
  else { line(c, 13, [106, 358, 352, 358], '#8fe0a0'); poly(c, '#8fe0a0', [346, 334, 388, 358, 346, 382], 0); }
}
type Box = (c: Ctx, t: number) => void;
/** What stands in the boxes: 214 wide, the floor at 262. */
const question: Box = (c, t) => mark(c, '?', 107, 150 + Math.sin(t * 3) * 6, 190, RED);
const leaves: Box = (c, t) => { rect(c, '#b5623a', 10, 70, 74, 192); rect(c, '#2c2234', 24, 96, 46, 166); who(c, 'ge', 100 + (t * 34) % 130, 262, { t, walk: 1, s: .95 }); };
const tired: Box = (c, t) => { const b = Math.sin(t * 2) * 4; who(c, 'ba', 92, 262 + b, { t, s: 1.05 }); for (const [x, k] of [[128, 0], [142, .5]]) { const u = (t * .7 + k) % 1; cut(c, '#5ab0e8', () => { c.moveTo(x, 88 + u * 50); c.quadraticCurveTo(x + 13, 112 + u * 50, x, 114 + u * 50); c.quadraticCurveTo(x - 13, 112 + u * 50, x, 88 + u * 50); }, 2); } rect(c, '#fff', 146, 22, 48, 26); rect(c, '#fff', 194, 30, 6, 10); if (Math.sin(t * 6) > -.3) { c.fillStyle = RED; c.fillRect(151, 27, 9, 16); } };
const rests: Box = (c, t) => { rect(c, '#8a5a34', 16, 236, 182, 14); for (const x of [30, 184]) line(c, 9, [x, 248, x, 262]); who(c, 'ba', 178, 236, { t, lie: true, s: .92 }); snooze(c, 60, 130, t); };
const farRoad: Box = c => { c.fillStyle = '#9ac07a'; c.fillRect(0, 120, 214, 200); for (const [w, col] of [[30, INK], [22, '#e8d2a0']] as const) { c.beginPath(); c.moveTo(60, 300); c.bezierCurveTo(260, 240, -60, 200, 110, 160); c.bezierCurveTo(200, 140, 120, 124, 156, 112); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } hut(c, 160, 112, .5); };
const nearHome: Box = c => { hut(c, 142, 262, 1.5); line(c, 14, [14, 270, 92, 270], '#e8d2a0'); };
const arrives: Box = (c, t) => { hut(c, 160, 262, 1.25); who(c, 'you', 66, 262, { t, arm: .9 + Math.sin(t * 6) * .12, s: 1 }); };
const longsTo: Box = c => { who(c, 'mei', 66, 262, { s: 1.05 }); cloud(c, 138, 76, 58, () => hut(c, 138, 112, .8)); };
const noTime: Box = (c, t) => { clock(c, 107, 92, 62, t * 5, t * .4); who(c, 'mei', 107 + Math.sin(t * 5) * 32, 262, { t, walk: 1, s: .85, flip: Math.cos(t * 5) < 0 }); };
const longsForBus: Box = c => { who(c, 'ge', 62, 262, { s: .95 }); cloud(c, 138, 72, 60, () => bus(c, 138, 106, .48)); };
const noBus: Box = (c, t) => { stop(c, 34, 262, 1); at(c, 134, 262, .72, () => { c.globalAlpha = .65 + Math.sin(t * 3) * .3; bus(c, 0, 0, 1, { ghost: true }); c.globalAlpha = 1; }); };

const DRAW: Record<Film, (c: Ctx, t: number) => void> = {
  why: (c, t) => pair(c, t, question, leaves, 0), because: (c, t) => pair(c, t, tired, rests, 0), so: (c, t) => pair(c, t, tired, rests, 1),
  though: (c, t) => pair(c, t, farRoad, arrives, 0, true), thoughall: (c, t) => pair(c, t, farRoad, arrives, 2, true), but: (c, t) => pair(c, t, longsTo, noTime, 1, true), butcar: (c, t) => pair(c, t, longsForBus, noBus, 1, true), near: (c, t) => pair(c, t, nearHome, arrives, 2),
  empty(c, t) { paper(c); ground(c); stop(c, 70, FLOOR, 1.35); const u = (t * .45) % 1.6; bus(c, 250 + u * 420, FLOOR, 1.15, { turn: t * 14 }); for (let i = 0; i < 3; i++) line(c, 7, [118 + u * 330 - i * 14, 240 + i * 34, 60 + u * 300 - i * 14, 240 + i * 34], '#fff'); if (u > .5) { c.globalAlpha = Math.min(1, (u - .5) * 3); mark(c, '0', 260, 150, 130, RED); who(c, 'ba', 250, FLOOR + 6, { s: .001 }); c.globalAlpha = 1; } },
  full(c, t) { paper(c); ground(c); stop(c, 46, FLOOR, 1.15); bus(c, 322, FLOOR, 1.4, { open: true }); clock(c, 180, 74, 48, t * 1.2, .4); const u = (t * .3) % 1; (['mei', 'ge', 'ma'] as const).forEach((k, i) => who(c, k, 90 + i * 84 + u * 40, FLOOR + 26, { t: t + i, walk: 1, s: .9 })); },
  invite(c) { paper(c); rect(c, '#fffaf0', 34, 26, 412, 348, 6); poly(c, '#ffe0c0', [34, 26, 240, 132, 446, 26], 5); oval(c, RED, 240, 126, 24); bus(c, 142, 232, .72, { turn: 1 }); gift(c, 340, 232, 1.35, BLUE); mark(c, '8:00', 142, 298, 76, INK); mark(c, '8:01', 340, 298, 76, RED); line(c, 9, [292, 344, 388, 344], RED); },
  this(c, t) { paper(c); ground(c, 330); for (const [w, col] of [[58, INK], [48, '#fff6dc']] as const) { c.beginPath(); c.moveTo(212, 330); c.bezierCurveTo(560, 330, 470, 210, 330, 220); c.bezierCurveTo(210, 228, 300, 120, 500, 128); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); } who(c, 'you', 122, 356, { t, arm: .42 + Math.sin(t * 4) * .06, s: 1.55 }); poly(c, RED, [262, 250 + Math.sin(t * 4) * 8, 238, 214 + Math.sin(t * 4) * 8, 286, 214 + Math.sin(t * 4) * 8]); },
  that(c, t) { c.fillStyle = '#cfeaf5'; c.fillRect(0, 0, W, H); c.fillStyle = '#9ac07a'; c.fillRect(0, 150, W, 300); poly(c, '#7fa86a', [200, 152, 310, 84, 480, 152], 0); line(c, 9, [330, 150, 356, 128, 384, 136, 410, 112, 440, 118], '#fff6dc'); hut(c, 440, 116, .5); who(c, 'you', 96, 372, { t, arm: .78 + Math.sin(t * 4) * .05, s: 1.55 }); c.setLineDash([4, 18]); line(c, 8, [186, 226, 320, 152], RED); c.setLineDash([]); poly(c, RED, [336, 142, 306, 148, 318, 170]); },
  like(c, t) { paper(c); ground(c); who(c, 'you', 120, FLOOR + 6, { t, arm: .42, s: 1.5 }); folded(c, 300, 212 + Math.sin(t * 3) * 6, 1.55); yes(c, 400, 84, 1.7); },
  unlike(c, t) { paper(c); ground(c); who(c, 'you', 80, FLOOR + 6, { t, arm: .75, s: 1.2 }); c.setLineDash([4, 16]); line(c, 7, [146, 226, 262, 226], RED); c.setLineDash([]); who(c, 'pigsy', 392, FLOOR + 6, { t, flip: true, arm: .4, s: 1.1 }); crumpled(c, 308, 226 + Math.sin(t * 9) * 4, 1.05); no(c, 420, 70, 1.6); },
  just(c, t) { paper(c); ground(c); const u = t % 3.4, on = u > 1.1; rect(c, RED, 150, 36, 340, 316); c.fillStyle = CREAM; c.fillRect(152, 250, 336, 26); rect(c, GLASS, 300, 66, 160, 160); rect(c, '#2c2234', 176, 74, 96, 278); if (!on) who(c, 'mei', 40 + u * 150, FLOOR, { t, walk: 1, s: 1.5 }); else { girl(c, 380, 156, 58, true); poly(c, GOLD, [262, 26, 226, 88, 250, 88, 238, 134, 282, 70, 256, 70]); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t; line(c, 6, [380 + Math.cos(a) * 76, 146 + Math.sin(a) * 76, 380 + Math.cos(a) * 90, 146 + Math.sin(a) * 90], GOLD); } } },
  late(c, t) { paper(c); ground(c); rect(c, RED, 150, 36, 340, 316); c.fillStyle = CREAM; c.fillRect(152, 250, 336, 26); rect(c, GLASS, 300, 66, 160, 160); girl(c, 380, 156, 58, false); clock(c, 128, 150, 88, t * 3, t * .25); },
  start(c, t) { c.fillStyle = '#3a2030'; c.fillRect(0, 0, W, H); rect(c, '#fff6d8', 40, 30, 400, 250, 0); const u = Math.min(1, (t % 3.2) / 1.4), w = 205 * (1 - u * .78); who(c, 'pigsy', 240, 276, { t, arm: .9, s: 1.25 }); rect(c, RED, 36, 24, w, 262); rect(c, RED, 444 - w, 24, w, 262); rect(c, '#6a4a5a', 40, 330, 400, 22, 0); rect(c, GOLD, 40, 330, 30, 22, 0); oval(c, '#fff', 70, 341, 18); poly(c, GREEN, [222, 300, 222, 392, 288, 346]); },
  done(c, t) { c.fillStyle = '#3a2030'; c.fillRect(0, 0, W, H); rect(c, RED, 36, 24, 206, 262); rect(c, RED, 238, 24, 206, 262); for (let i = 1; i < 5; i++) for (const x of [36, 238]) line(c, 3, [x + i * 41, 30, x + i * 41, 280], '#a82a24'); rect(c, GOLD, 40, 330, 400, 22, 0); oval(c, '#fff', 440, 341, 18); rect(c, CREAM, 200, 304, 74, 74); who(c, 'mei', 150, 326, { t, arm: .7 + Math.sin(t * 10) * .2, s: 1.15 }); who(c, 'ge', 316, 326, { t, arm: .7 + Math.cos(t * 10) * .2, s: 1.15, flip: true }); },
  ready(c, t) { paper(c); ground(c); rect(c, '#a5682f', 30, 250, 280, 18); for (const x of [54, 286]) line(c, 12, [x, 268, x, FLOOR]); gift(c, 84, 250, 1.2, BLUE); gift(c, 164, 250, 1.5, '#8a5ac0'); gift(c, 252, 250, 1.2, GREEN); rect(c, '#fffaf0', 330, 60, 126, 250, 5); for (let i = 0; i < 3; i++) { yes(c, 364, 108 + i * 72, .8); line(c, 8, [396, 112 + i * 72, 438, 112 + i * 72], '#8a7a7a'); } for (let i = 0; i < 6; i++) poly(c, [RED, GOLD, GREEN][i % 3], [26 + i * 50, 40 + Math.sin(t * 2 + i) * 4, 66 + i * 50, 40 + Math.sin(t * 2 + i) * 4, 46 + i * 50, 80], 3); },
  unready(c, t) { paper(c); ground(c); rect(c, '#a5682f', 30, 250, 280, 18); for (const x of [54, 286]) line(c, 12, [x, 268, x, FLOOR]); crumpled(c, 110, 240, .8); rect(c, '#e0c8a0', 190, 206, 70, 44); line(c, 5, [190, 206, 176, 184]); line(c, 5, [260, 206, 278, 186]); rect(c, '#fffaf0', 330, 60, 126, 250, 5); for (let i = 0; i < 3; i++) { rect(c, '#fff', 348, 92 + i * 72, 32, 32); line(c, 8, [396, 112 + i * 72, 438, 112 + i * 72], '#8a7a7a'); } mark(c, '...', 170, 120 + Math.sin(t * 3) * 5, 100, RED); },
  self(c, t) { paper(c); ground(c); const y = Math.sin(t * 5) * 4; who(c, 'ge', 230, FLOOR + 4, { t, arm: .55, s: 1.65 }); gift(c, 330, 226 + y, 1.7, RED); c.beginPath(); c.arc(222, 92, 92, Math.PI * 1.1, Math.PI * .1 + TAU * .82, false); c.strokeStyle = BLUE; c.lineWidth = 10; c.stroke(); poly(c, BLUE, [136, 46, 118, 92, 162, 78]); },
  together(c, t) { paper(c); ground(c); (['ma', 'mei', 'you', 'ge'] as const).forEach((k, i) => who(c, k, 74 + i * 108, FLOOR + 4, { t: t + i * .3, walk: .7, arm: .35, s: 1.2 })); c.beginPath(); c.moveTo(40, 230); for (let x = 40; x < 460; x += 12) c.lineTo(x, 236 + Math.sin(x * .05 + t * 5) * 10); c.strokeStyle = INK; c.lineWidth = 19; c.stroke(); c.strokeStyle = '#ffe08a'; c.lineWidth = 12; c.stroke(); },
  hope(c, t) { c.fillStyle = '#33407a'; c.fillRect(0, 0, W, H); ground(c); for (const [x, y] of [[40, 50], [150, 36], [446, 220], [52, 160]]) mark(c, '★', x, y + Math.sin(t * 3 + x) * 3, 34, GOLD); who(c, 'mei', 104, FLOOR + 4, { t, arm: .6, s: 1.7 }); cloud(c, 326, 128, 118, () => { rect(c, '#a5682f', 262, 166, 128, 12); gift(c, 290, 166, .7, BLUE); who(c, 'you', 356, 206, { t, arm: .9, s: .72 }); }); },
  rest(c, t) { c.fillStyle = '#33407a'; c.fillRect(0, 0, W, H); ground(c); oval(c, '#fff1cf', 420, 60, 30, 30, 0); bus(c, 300, FLOOR, 1.35, { lid: true }); cut(c, '#6fc0a4', () => { c.moveTo(150, 344); c.lineTo(150, 232); c.quadraticCurveTo(230, 210 + Math.sin(t * 1.6) * 7, 340, 238); c.lineTo(352, 344); c.closePath(); }); for (const [x, y] of [[190, 270], [240, 304], [290, 268]]) oval(c, CREAM, x, y, 10, 10, 0); snooze(c, 380, 170, t); who(c, 'mei', 66, FLOOR + 6, { t, arm: .4, s: 1.15 }); },
  wait(c, t) { paper(c); ground(c); stop(c, 440, FLOOR, 1.4); clock(c, 84, 78, 52, t * .9, .6); rect(c, '#8a5a34', 60, 288, 320, 16); for (const x of [84, 356]) line(c, 12, [x, 300, x, FLOOR]); (['ma', 'mei', 'you'] as const).forEach((k, i) => who(c, k, 124 + i * 96, 330, { t, s: 1.15, arm: k === 'you' ? .3 : 0 })); rect(c, '#8a5a34', 60, 300, 320, 14); },
  rush(c, t) { paper(c); ground(c); bus(c, 240 + Math.sin(t * 9) * 10, FLOOR, 1.7, { turn: t * 16 }); for (let i = 0; i < 4; i++) { const x = 90 - (t * 260 + i * 60) % 130; line(c, 8, [x, 190 + i * 38, x + 60, 190 + i * 38], '#fff'); } for (const x of [170, 250, 330]) line(c, 9, [x, 50, x - 26, 120], RED); },
};
/** The big film: a minute goes by, and at the end of it somebody rolls into the light. */
function minute(c: Ctx, t: number): void {
  const u = Math.min(1, (t % 9) / 6); paper(c, 880, 480); ground(c, 420); clock(c, 440, 130, 96, u * TAU, .5); stop(c, 90, 420, 1.5); (['ma', 'mei', 'ge', 'you'] as const).forEach((k, i) => who(c, k, 200 + i * 86, 430, { t, s: 1.15, arm: u > .9 ? .95 : 0 }));
  if (u > .55) bus(c, 1010 - (u - .55) / .45 * 270, 424, .8, { turn: -t * 6 });
}

// ---- The things -----------------------------------------------------------------------------------------------------------------------------
/** A canvas that is drawn again ten times a second while it is out. */
function screen(g: THREE.Object3D, w: number, h: number, px: number, py: number, y: number, z: number, draw: (c: Ctx, t: number) => void): (t: number) => void {
  const a = document.createElement('canvas'); a.width = px; a.height = py; const c = a.getContext('2d')!, tex = new THREE.CanvasTexture(a); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  live(M(g, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }), 0, y, z)).castShadow = false; let last = -1;
  const run = (t: number): void => { if (last >= 0 && t >= last && t - last < .1) return; last = t; c.setTransform(1, 0, 0, 1, 0, 0); draw(c, t); tex.needsUpdate = true; }; run(0); return run;
}
function film(k: Film): THREE.Group {
  const g = new THREE.Group(); M(g, box(2.56, 2.18, .1), C.verm, 0, 1.62, 0); M(g, box(2.44, 2.06, .12), C.dark, 0, 1.62, 0); for (const s of [-1, 1]) { M(g, tube(.06, .08, .6, 8), C.wood, s * .95, .3, 0); M(g, box(.16, .1, .7), C.wood, s * .95, .05, 0); M(g, ball(.09, 10), C.gold, s * 1.26, 2.7, 0); }
  g.userData.breathe = screen(g, 2.36, 1.967, W, H, 1.62, .075, DRAW[k]); return bake(g);
}
/** A flat picture that never changes. */
const sheet = (g: THREE.Object3D, id: string, w: number, h: number, draw: (c: Ctx, w: number, h: number) => void, x: number, y: number, z: number, rx = 0): void => { M(g, geo(`omleaf${w}/${h}`, () => new THREE.PlaneGeometry(w, h)), mat(0xffffff, { k: 'om' + id, map: canvasTex(Math.round(w * 220), Math.round(h * 220), draw) }), x, y, z, rx).castShadow = false; };

/** The ticket of the last fold, leaning on the edge of the well. */
function ticket(what: 'ticket' | 'ticketwait' | 'blank'): THREE.Group {
  const g = new THREE.Group(), clean = what === 'blank';
  M(g, tube(1.05, 1.15, .62, 26), 0x9a96a4, 0, .31, -.35); M(g, tube(.82, .82, .64, 26), 0x3a4a6a, 0, .33, -.35); for (let i = 0; i < 10; i++) { const a = i * TAU / 10; M(g, box(.5, .2, .24), i % 2 ? 0xb6b2be : 0x8a8696, Math.sin(a) * .98, .56, -.35 + Math.cos(a) * .98, 0, a); }
  const l = G(g, 0, 1.42, .3); l.rotation.x = -.12; M(l, box(2.3, 1.3, .05), clean ? 0xfffaf0 : 0xf0dcae, 0, 0, 0); for (let i = 0; i < 7; i++) M(l, tube(.05, .05, .07, 10), 0x6a6478, -.72, -.54 + i * .18, 0, Math.PI / 2);
  sheet(l, what, 2.2, 1.2, (c, w, h) => {
    c.fillStyle = clean ? '#fffdf6' : '#f6e6bd'; c.fillRect(0, 0, w, h); c.strokeStyle = clean ? '#e0b85a' : '#b98a4a'; c.lineWidth = 6; c.strokeRect(10, 10, w - 20, h - 20); c.setLineDash([9, 9]); c.beginPath(); c.moveTo(w * .22, 14); c.lineTo(w * .22, h - 14); c.stroke(); c.setLineDash([]); bus(c, w * .115, h * .62, .4, {});
    if (clean) { c.setLineDash([16, 12]); c.strokeStyle = '#c9a86a'; c.lineWidth = 6; c.strokeRect(w * .3, h * .24, w * .6, h * .52); c.setLineDash([]); return; }
    c.fillStyle = 'rgba(120,80,60,.18)'; for (const [x, y, r] of [[.45, .4, 40], [.62, .62, 52], [.76, .4, 30]]) { c.beginPath(); c.arc(w * x, h * y, r, 0, 7); c.fill(); }
    if (what === 'ticketwait') paintHanzi(c, '等', w * .61, h * .5, h * .78, '#c32738');
  }, 0, 0, .032);
  if (clean) for (const [x, y, k] of [[-1.05, .72, .1], [1.1, .6, .13], [.95, -.62, .08]]) { const s = live(M(l, geo('omstar', () => new THREE.OctahedronGeometry(1)), mat(0xffe08a, { glow: .9 }), x, y, .12, 0, 0, 0, k)); s.castShadow = false; }
  return bake(g);
}
/** The birthday table: the long noodle out of its bowl, a cake, and candles. */
function table(burning: boolean): THREE.Group {
  const g = new THREE.Group(); M(g, box(3.7, .12, 1.25), C.wood, 0, .86, 0); M(g, box(3.72, .05, .9), C.verm, 0, .94, 0); for (const x of [-1.6, 1.6]) for (const z of [-.45, .45]) M(g, tube(.07, .06, .84, 8), C.dark, x, .42, z);
  M(g, tube(.46, .25, .34, 24), C.verm, -1.05, 1.14, 0); M(g, tube(.43, .43, .06, 24), 0xb5722a, -1.05, 1.3, 0);
  M(g, wire('omnoodle', Array.from({ length: 70 }, (_, i) => i < 34 ? [-1.05 + Math.cos(i * .75) * (.12 + i * .008), 1.33 + i * .002, Math.sin(i * .75) * (.12 + i * .008)] : [-.68 + (i - 34) * .068, 1 + Math.max(0, .34 - (i - 34) * .12) + (i > 66 ? (66 - i) * .12 : 0), .34 + Math.sin(i * .8) * .1]), .05), 0xffe08a);
  M(g, tube(.52, .52, .34, 28), CREAM_3D, .55, 1.14, -.1); M(g, tube(.54, .54, .1, 28), 0xf39ab0, .55, 1.32, -.1); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; M(g, ball(.06, 8), C.verm, .55 + Math.sin(a) * .42, 1.4, -.1 + Math.cos(a) * .42); }
  const tips: THREE.Object3D[] = []; for (const [x, z] of [[-.22, 0], [0, -.16], [.22, 0], [0, .18]]) { M(g, tube(.035, .035, .34, 8), 0x7ab8e0, .55 + x, 1.54, -.1 + z); tips.push(burning ? live(M(g, cone(.06, .18, 8), mat(0xffb030, { glow: 1 }), .55 + x, 1.8, -.1 + z)) : live(M(g, ball(.07, 8), 0xe6e0e8, .55 + x, 1.8, -.1 + z))); }
  g.userData.breathe = (t: number): void => tips.forEach((o, i) => { if (burning) { o.scale.set(1, 1 + Math.sin(t * 12 + i * 2) * .22, 1); o.rotation.z = Math.sin(t * 7 + i) * .14; } else { const u = (t * .5 + i / 4) % 1; o.position.y = 1.75 + u * .7; o.scale.setScalar(.5 + u); } }); return bake(g);
}
const CREAM_3D = 0xfff3d8;
/** The bus as the children drew it, folded of paper and as small as they are. Its doors flap. */
function guest(): THREE.Group {
  const g = new THREE.Group(); M(g, tube(.5, .56, .5, 20), C.wood, 0, .25, 0); const b = live(G(g, 0, .52, 0)); M(b, box(1.5, .84, .7), 0xd64036, 0, .56, 0); for (const x of [-.45, .45]) for (const z of [-.36, .36]) { M(b, tube(.19, .19, .08, 16), C.ink, x, .17, z, Math.PI / 2); M(b, tube(.08, .08, .1, 10), C.gold, x, .17, z, Math.PI / 2); }
  sheet(b, 'guest', 1.46, .8, (c, w, h) => {
    c.fillStyle = '#d64036'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,190,170,.4)'; c.lineWidth = 5; for (let i = -6; i < 40; i++) { c.beginPath(); c.moveTo(i * 13, h); c.lineTo(i * 13 + 60 + (i % 3) * 7, 0); c.stroke(); }
    c.strokeStyle = '#fff3d8'; c.lineWidth = 9; c.beginPath(); c.moveTo(4, h * .66); for (let x = 4; x < w; x += 20) c.lineTo(x, h * .66 + Math.sin(x) * 4); c.stroke();
    for (const s of [-1, 1]) { oval(c, '#fff', w / 2 + s * 46, h * .32, 27, 27, 5); oval(c, INK, w / 2 + s * 42, h * .35, 11, 13, 0); } c.beginPath(); c.arc(w / 2, h * .56, 34, .25, Math.PI - .25); c.strokeStyle = INK; c.lineWidth = 8; c.stroke();
    for (const x of [.1, .9]) rect(c, GLASS, w * x - 19, h * .16, 38, 42, 5);
  }, 0, .57, .355);
  M(b, box(1.4, .08, .64), CREAM_3D, 0, 1.02, 0); M(b, cone(.2, .46, 14), 0xf2b32c, .1, 1.28, 0, 0, 0, -.14); M(b, ball(.07, 10), C.verm, .13, 1.53, 0);
  const doors = [-1, 1].map(s => { const d = live(G(b, s * .76, .56, .28)); M(d, box(.05, .62, .32), 0xf2bc2c, 0, 0, .14); bake(d); return live(d); }); bake(b); live(b);
  g.userData.breathe = (t: number): void => { b.position.y = .52 + Math.abs(Math.sin(t * 3)) * .06; b.rotation.z = Math.sin(t * 3) * .03; doors.forEach((d, i) => { d.rotation.y = (i ? 1 : -1) * (.5 + Math.sin(t * 6) * .4); }); }; return bake(g);
}
/** The class photo of Stage 21, whole at last: the blank space has its pupil. */
function photo(caption: boolean): THREE.Group {
  const g = new THREE.Group(); M(g, box(3.5, 2.5, .1), C.wood, 0, 1.75, -.04); M(g, box(3.3, 2.3, .12), C.gold, 0, 1.75, -.04); for (const s of [-1, 1]) M(g, tube(.06, .08, 1.7, 8), C.dark, s * 1.2, .8, -.3, .25);
  sheet(g, 'photo' + caption, 3.2, 2.2, (c, w, h) => {
    c.fillStyle = '#d5ecf5'; c.fillRect(0, 0, w, h); rect(c, '#f3dcb0', 90, 40, w - 180, 170); poly(c, '#b8483a', [60, 52, w / 2, -14, w - 60, 52]); for (let i = 0; i < 5; i++) rect(c, GLASS, 122 + i * 104, 82, 50, 60); c.fillStyle = '#8fb860'; c.fillRect(0, 210, w, h); bus(c, w / 2, 352, 1.65, { open: true });
    (['ma', 'ge', 'mei'] as const).forEach((k, i) => who(c, k, 56 + i * 56, 372 + i % 2 * 8, { s: 1.02, arm: i === 1 ? .9 : 0 })); (['pigsy', 'ba', 'you'] as const).forEach((k, i) => who(c, k, w - 56 - i * 58, 372 + i % 2 * 8, { s: 1.02, flip: true, arm: i === 1 ? .9 : 0 }));
    c.fillStyle = '#fffaf0'; c.fillRect(0, 396, w, h - 396); if (caption) [...'我们都在这儿'].forEach((ch, i) => paintHanzi(c, ch, w / 2 + (i - 2.5) * 76, 440, 68, '#7a1420'));
  }, 0, 1.75, .03); return bake(g);
}
/** The model of one of these things, or null when it is none. */
export function onemoreProp(what: string): THREE.Group | null {
  if (!what.startsWith('om')) return null; const k = what.slice(2);
  if ((FILMS as readonly string[]).includes(k)) return film(k as Film);
  if (k === 'screen') { const g = new THREE.Group(); M(g, box(5.1, 2.9, .12), C.verm, 0, 2.1, 0); M(g, box(4.9, 2.7, .14), C.dark, 0, 2.1, 0); for (const s of [-1, 1]) { M(g, tube(.09, .12, 1, 10), C.wood, s * 2, .45, -.1); M(g, ring(.18, .05, 16), C.gold, s * 2.5, 3.5, .06); M(g, pill(.1, .3), C.gold, s * 2, .1, .1, Math.PI / 2); } g.userData.breathe = screen(g, 4.77, 2.6, 880, 480, 2.1, .08, minute); return bake(g); }
  return k === 'table' || k === 'tableout' ? table(k === 'table') : k === 'guest' ? guest() : k === 'photo' || k === 'photobare' ? photo(k === 'photo') : k === 'ticket' || k === 'ticketwait' || k === 'blank' ? ticket(k) : null;
}
