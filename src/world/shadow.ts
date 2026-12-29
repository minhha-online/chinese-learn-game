// The Word-Eater's film: a paper screen lit from behind, with cut and coloured puppets moved across it, as in a shadow theatre.
// Everything is drawn on one canvas. Ten scenes, each a function of the time and of when its sentences are said.
import * as THREE from 'three';
import { clamp, ease } from '../game/math';
import { C, G, M, box, paintHanzi, ring, tube } from './models';
import { alsoCleared, world } from './scene';

type Ctx = CanvasRenderingContext2D;
const W = 960, H = 600, GROUND = 505, INK = '#2a1018', TAU = Math.PI * 2;
/** A cut piece: filled, with a dark edge. */
function cut(c: Ctx, fill: string, path: () => void, edge = 4): void { c.beginPath(); path(); c.fillStyle = fill; c.fill(); if (edge) { c.strokeStyle = INK; c.lineWidth = edge; c.lineJoin = c.lineCap = 'round'; c.stroke(); } }
const oval = (c: Ctx, fill: string, x: number, y: number, rx: number, ry = rx, a = 0, edge = 4): void => cut(c, fill, () => c.ellipse(x, y, rx, ry, a, 0, TAU), edge);
const poly = (c: Ctx, fill: string, p: number[], edge = 4): void => cut(c, fill, () => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); }, edge);
const line = (c: Ctx, w: number, p: number[], col = INK): void => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
/** Small holes the light comes through. */
const holes = (c: Ctx, list: number[][]): void => { for (const [x, y, r] of list) oval(c, '#ffe9b8', x, y, r, r, 0, 0); };
/** Draws with the origin at a point. */
function at(c: Ctx, x: number, y: number, s: number, f: () => void, turn = 0, flip = false): void { c.save(); c.translate(x, y); c.rotate(turn); c.scale(flip ? -s : s, s); f(); c.restore(); }

// ---- The puppets ---------------------------------------------------------------------------------------------------------------------
export interface Pose { walk?: number; arm?: number; flip?: boolean; lie?: boolean; s?: number; t?: number; talk?: boolean }
type Role = 'you' | 'ma' | 'ba' | 'ge' | 'mei' | 'pigsy';
const LOOK: Record<Role, { robe: string; trim: string; size: number; hair: 'hat' | 'bun' | 'cap' | 'short' | 'tails' | 'pig' }> = {
  you: { robe: '#d8342b', trim: '#ffc23a', size: 1, hair: 'hat' }, ma: { robe: '#c0508a', trim: '#ffe0b0', size: 1, hair: 'bun' }, ba: { robe: '#35648a', trim: '#ffd890', size: 1.12, hair: 'cap' },
  ge: { robe: '#2f8a6a', trim: '#ffe9b8', size: .98, hair: 'short' }, mei: { robe: '#e08a2a', trim: '#fff1cf', size: .78, hair: 'tails' }, pigsy: { robe: '#2f6a4a', trim: '#ffd890', size: 1.08, hair: 'pig' },
};
/** A person seen from the side, facing right. arm: 0 hangs, 1 points up. */
export function person(c: Ctx, who: Role, x: number, y: number, p: Pose = {}): void {
  const k = LOOK[who], pig = who === 'pigsy', skin = pig ? '#f0a0a0' : '#f6c890', t = p.t ?? 0, w = p.walk ?? 0, swing = Math.sin(t * 7) * w, wide = pig ? 1.4 : 1, hop = Math.abs(Math.cos(t * 7)) * 5 * w;
  at(c, x, y - (p.lie ? 22 * k.size : hop), k.size * (p.s ?? 1), () => {
    if (!p.lie) for (const s of [-1, 1]) { const f = s * swing * 22; line(c, 15, [s * 8, -48, s * 8 + f, -6]); oval(c, INK, s * 8 + f + 7, -5, 13, 6, 0, 0); }
    poly(c, k.robe, [-20 * wide, -120, 20 * wide, -120, 34 * wide, -36, -34 * wide, -36]); line(c, 7, [-28 * wide, -66, 28 * wide, -66], k.trim); holes(c, [[-9, -92, 4], [9, -92, 4], [-18 * wide, -48, 4], [0, -48, 4], [18 * wide, -48, 4]]);
    const a = -Math.PI / 2 * (p.arm ?? 0) * 1.2 + .9 - swing * .5, ax = 10 + Math.cos(a) * 46, ay = -110 + Math.sin(a) * 46; line(c, 20, [10, -110, ax, ay]); line(c, 12, [10, -110, ax, ay], k.robe); oval(c, skin, ax + 3, ay, 8, 8, 0, 3);
    const nod = p.talk ? Math.sin(t * 13) * .07 : 0;
    at(c, 0, -118, 1, () => {
      if (k.hair === 'tails') for (const s of [-1, 1]) oval(c, INK, s * 34, -38, 10, 19, s * .5, 0);
      if (k.hair === 'bun') oval(c, INK, -16, -72, 15, 15, 0, 0);
      oval(c, skin, 0, -32, 30 * (pig ? 1.1 : 1), 30);
      if (!pig) cut(c, INK, () => { c.arc(0, -34, 31, Math.PI * .92, TAU - .35); c.quadraticCurveTo(4, -46, -22, -20); }, 0);
      if (pig) { oval(c, '#e07f88', 27, -26, 12, 14); oval(c, INK, 26, -29, 2.6, 4, 0, 0); oval(c, INK, 32, -29, 2.6, 4, 0, 0); poly(c, '#e07f88', [-26, -50, -40, -26, -10, -48]); poly(c, INK, [-8, -62, 4, -84, 14, -60]); }
      if (k.hair === 'cap') { cut(c, INK, () => c.arc(0, -46, 27, Math.PI, 0), 0); oval(c, '#d8342b', 0, -76, 5, 5, 0, 0); line(c, 4, [16, -14, 24, -8, 30, -12]); }
      if (k.hair === 'hat') poly(c, '#d9a24a', [-52, -44, 0, -88, 52, -44]);
      if (p.lie) line(c, 3.5, [8, -32, 20, -31]); else oval(c, INK, 13, -34, 3.6, 5, 0, 0);
      if (!pig) line(c, 3, p.talk && Math.sin(t * 13) > 0 ? [14, -17, 20, -14, 24, -18] : [15, -18, 23, -18]);
    }, nod);
  }, p.lie ? -Math.PI / 2 : 0, p.flip);
}
/** The Word-Eater. open: how wide its mouth is. mood: sad eyes, or glad ones. */
export function eater(c: Ctx, x: number, y: number, s: number, o: { open?: number; mood?: 'sad' | 'glad' | 'hungry'; t?: number; flip?: boolean; back?: boolean } = {}): void {
  const t = o.t ?? 0, m = clamp(o.open ?? 0, 0, 1), b = Math.sin(t * 2.4) * 2;
  at(c, x, y, s, () => {
    for (const k of [-1, 1]) oval(c, '#4a3080', k * 30, -8, 22, 11); for (const k of [-1, 1]) poly(c, '#4a3080', [k * 34, -122 + b, k * 58, -162 + b, k * 62, -104 + b]);
    oval(c, '#7a52b0', 0, -70 + b, 76, 68); holes(c, [[-52, -96, 5], [54, -92, 5], [-60, -66, 4], [60, -62, 4], [-46, -32, 5], [48, -32, 5]]);
    if (o.back) return;
    for (const k of [-1, 1]) { oval(c, '#ffd23a', k * 27, -102 + b, 18, o.mood === 'glad' ? 17 : 19); oval(c, INK, k * 27 + 4, -100 + b, 5, 10, 0, 0); if (o.mood === 'sad') line(c, 6, [k * 12, -128 + b, k * 44, -118 + b]); if (o.mood === 'hungry') line(c, 6, [k * 10, -116 + b, k * 42, -128 + b]); }
    const h = 6 + m * 36; if (m < .1 && o.mood) line(c, 5, o.mood === 'sad' ? [-20, -44, 0, -54, 20, -44] : [-24, -54, 0, -40, 24, -54]);
    else { oval(c, '#1a0a18', 0, -46, 44, h); for (let i = -2; i <= 2; i++) { const e = Math.sqrt(1 - (i * 15 / 46) ** 2) * h; poly(c, '#fff4e2', [i * 15 - 6, -46 - e, i * 15 + 6, -46 - e, i * 15, -46 - e + Math.min(14, h)], 2); } }
  }, 0, o.flip);
}
const cat = (c: Ctx, x: number, y: number, t: number, lie = false): void => at(c, x, y, 1, () => { oval(c, '#e08a2a', 0, lie ? -14 : -24, 34, lie ? 14 : 19); line(c, 9, [-30, -18, -52, -34 + Math.sin(t * 3) * 6, -46, -52]); if (!lie) for (const k of [-18, 18]) line(c, 8, [k, -12, k, 0]); const y0 = lie ? -20 : -44; poly(c, '#e08a2a', [22, y0 - 10, 24, y0 - 32, 36, y0 - 16]); poly(c, '#e08a2a', [44, y0 - 12, 54, y0 - 31, 56, y0 - 6]); oval(c, '#e08a2a', 38, y0, 19, 17); if (lie) line(c, 3, [40, y0, 49, y0]); else oval(c, INK, 45, y0 - 2, 3, 4, 0, 0); });
const home = (c: Ctx, x: number, s: number, lit = true): void => at(c, x, GROUND, s, () => { poly(c, '#b5623a', [-110, 0, -110, -130, 110, -130, 110, 0]); cut(c, '#3a5a6a', () => { c.moveTo(-160, -118); c.quadraticCurveTo(-90, -150, -60, -210); c.lineTo(60, -210); c.quadraticCurveTo(90, -150, 160, -118); c.closePath(); }); poly(c, lit ? '#ffe08a' : '#5a3040', [-80, -104, -34, -104, -34, -58, -80, -58]); line(c, 4, [-57, -104, -57, -58]); line(c, 4, [-80, -81, -34, -81]); poly(c, '#7a2a2a', [10, -100, 70, -100, 70, 0, 10, 0]); holes(c, [[24, -50, 5], [-120, -140, 0]]); });
const bun = (c: Ctx, x: number, y: number, s = 1): void => at(c, x, y, s, () => { cut(c, '#fff1dc', () => { c.moveTo(-24, 0); c.quadraticCurveTo(-26, -26, 0, -32); c.quadraticCurveTo(26, -26, 24, 0); c.closePath(); }, 3); line(c, 2.5, [-7, -25, 0, -31, 7, -25]); });
const stall = (c: Ctx, x: number, n = 5): void => at(c, x, GROUND, 1, () => { for (const k of [-88, 88]) line(c, 10, [k, 0, k, -190]); poly(c, '#c93a30', [-112, -186, 112, -186, 92, -226, -92, -226]); for (let i = 0; i < 4; i++) oval(c, i % 2 ? '#ffd890' : '#c93a30', -84 + i * 56, -184, 28, 13, 0, 3); poly(c, '#a5682f', [-100, -72, 100, -72, 92, 0, -92, 0]); poly(c, '#d9a24a', [-70, -72, 70, -72, 70, -92, -70, -92]); for (let i = 0; i < n; i++) bun(c, -52 + i * 26, -92, .62); });
const wheel = (c: Ctx, x: number, y: number, r: number, a: number): void => { oval(c, '#3a2030', x, y, r); for (let i = 0; i < 3; i++) line(c, 3, [x + Math.cos(a + i * 1.05) * r * .8, y + Math.sin(a + i * 1.05) * r * .8, x - Math.cos(a + i * 1.05) * r * .8, y - Math.sin(a + i * 1.05) * r * .8], '#ffd890'); };
const train = (c: Ctx, x: number, y: number, t: number, s = 1): void => at(c, x, y, s, () => { for (let i = 0; i < 4; i++) { const k = (t * .7 + i / 4) % 1; c.globalAlpha = .55 * (1 - k); oval(c, '#7a6a78', 92 - k * 120, -140 - k * 80, 12 + k * 22, 12 + k * 22, 0, 0); } c.globalAlpha = 1; poly(c, '#d8342b', [-130, -30, -130, -128, -52, -128, -52, -30]); poly(c, '#ffe08a', [-114, -112, -68, -112, -68, -76, -114, -76]); poly(c, '#35648a', [-52, -30, -52, -92, 110, -92, 124, -30]); poly(c, INK, [80, -92, 76, -132, 108, -132, 104, -92]); poly(c, '#ffc23a', [118, -30, 150, -8, 112, -8]); for (const k of [-100, -44, 14, 74]) wheel(c, k, -14, 21, t * 6); });
const plane = (c: Ctx, x: number, y: number, t: number, turn = 0, s = 1): void => at(c, x, y, s, () => { poly(c, '#c93a30', [-108, -14, -138, -70, -96, -62, -76, -22]); cut(c, '#e9bd62', () => { c.moveTo(-118, -14); c.quadraticCurveTo(-20, -56, 96, -28); c.quadraticCurveTo(124, -8, 96, 12); c.quadraticCurveTo(-10, 34, -118, -14); }); poly(c, '#c93a30', [-22, 0, 36, 0, -8, 58, -44, 54]); oval(c, INK, 122, -8, 5, 44 * Math.abs(Math.sin(t * 21)) + 8, 0, 0); holes(c, [[-64, -14, 7], [-38, -18, 7]]); }, turn);
const sunAt = (c: Ctx, x: number, y: number, r: number, t: number, col = '#e8452a'): void => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * .1; line(c, 7, [x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25, x + Math.cos(a) * r * 1.55, y + Math.sin(a) * r * 1.55], '#d8602a'); } oval(c, col, x, y, r); };
const moonAt = (c: Ctx, x: number, y: number, r: number): void => cut(c, '#fff1cf', () => { c.arc(x, y, r, .6, TAU - 1.1); c.quadraticCurveTo(x - r * .1, y, x + r * Math.cos(.6), y + r * Math.sin(.6)); });
const egg = (c: Ctx, x: number, y: number, s = 1): void => at(c, x, y, s, () => cut(c, '#fff1dc', () => { c.moveTo(0, 0); c.bezierCurveTo(-26, 0, -24, -46, 0, -50); c.bezierCurveTo(24, -46, 26, 0, 0, 0); }, 3));
const table = (c: Ctx, x: number, w = 90): void => { poly(c, '#a5682f', [x - w, GROUND - 84, x + w, GROUND - 84, x + w - 8, GROUND - 70, x - w + 8, GROUND - 70]); for (const k of [-1, 1]) line(c, 11, [x + k * (w - 20), GROUND - 68, x + k * (w - 14), GROUND]); };
const word = (c: Ctx, ch: string, x: number, y: number, size: number, col = '#7a1420'): void => paintHanzi(c, ch, x, y, size, col);
const zz = (c: Ctx, x: number, y: number, t: number): void => { for (let i = 0; i < 3; i++) { const k = (t * .4 + i / 3) % 1, s = 8 + k * 14; c.globalAlpha = 1 - k; line(c, 4, [x + k * 40 - s, y - k * 70 - s, x + k * 40 + s, y - k * 70 - s, x + k * 40 - s, y - k * 70 + s, x + k * 40 + s, y - k * 70 + s]); } c.globalAlpha = 1; };

// ---- The scenes --------------------------------------------------------------------------------------------------------------------------
/** t: seconds since the scene began. said: seconds since each sentence began, below 0 when it is still to come. */
export interface Now { t: number; said: number[]; /** The puppet the player carried to the light, and when it is a wrong one. */ wrong?: string | null; fell?: boolean }
const go = (t: number, from: number, len: number): number => ease(clamp((t - from) / len, 0, 1));
/** Moves something in from a to b, t seconds after its cue. */
const slide = (s: number, a: number, b: number, len = 2): number => a + (b - a) * go(s, 0, len);
const gulp = (s: number): number => s < 0 ? 0 : Math.abs(Math.sin(clamp(s * 1.7, 0, Math.PI * 2)));
const SCENES: ((c: Ctx, n: Now) => void)[] = [
  // 1. Nobody ever comes to its home, and it eats words.
  (c, { t, said }) => { const s = said[1]; moonAt(c, 790, 120, 46); home(c, 250, 1.15, false); const w = [...'人家日月'], bite = gulp(s); eater(c, 560, GROUND, 1.25, { t, mood: s > 0 ? 'hungry' : 'sad', open: s > 0 ? bite : 0 }); w.forEach((ch, i) => { const k = s < 0 ? 0 : clamp(s * 1.1 - i * .55, 0, 1); if (k < 1) word(c, ch, 720 + i * 62 - k * (160 + i * 62), 400 - Math.sin(i * 2 + t) * 8 + k * 40, 64 * (1 - k * .6)); }); },
  // 2. You came, very small under a big sky.
  (c, { t, said }) => { const s = said[1]; sunAt(c, 760, 130, 48, t); const k = go(s, 0, 2.4), z = 1.2 - k * .75; cut(c, '#8a9a5a', () => { c.moveTo(0, H); c.lineTo(0, GROUND); c.quadraticCurveTo(300, GROUND - 60 * k, 620, GROUND); c.lineTo(W, GROUND + 10); c.lineTo(W, H); c.closePath(); }); person(c, 'you', slide(said[0], -60, 420, 3), GROUND - 20 * k, { t, walk: said[0] > 0 && said[0] < 3 ? 1 : 0, s: z, arm: s > 0 ? .9 : 0 }); if (s > 0) { c.globalAlpha = k; word(c, '天', 420, 170, 220 * k, '#b5421f'); word(c, '人', 540, GROUND - 60, 48, '#7a1420'); c.globalAlpha = 1; } },
  // 3. Water or sleep: Pigsy's tone.
  (c, { t, said }) => { const s = said[1], down = s > 0 ? go(s, .2, 1) : 0; person(c, 'pigsy', 210, GROUND, { t, arm: .8, talk: said[0] > .2 && said[0] < 4 }); if (down < .5) person(c, 'ma', 640, GROUND, { t, flip: true, arm: .7 }); else { person(c, 'ma', 560, GROUND, { t, lie: true, flip: true }); zz(c, 520, GROUND - 90, t); } cat(c, 810, GROUND, t, down > .8); if (down > .8) zz(c, 850, GROUND - 60, t + .5); if (s < 0) word(c, '水', 640, 200, 84, '#2a6a9a'); word(c, '睡', 320, 210, s > 0 ? 130 : 90, '#7a1420'); },
  // 4. An empty house, a greeting, and the family comes home.
  (c, { t, said, wrong }) => { home(c, 640, 1.35, said[1] > 0); person(c, 'you', slide(said[0], 60, 250, 2), GROUND, { t, walk: said[0] < 2 ? 1 : 0, arm: said[1] > 0 ? 1 : 0, talk: said[1] > 0 && said[1] < 2 }); if (said[1] > 0) ['你', '好'].forEach((ch, i) => word(c, ch, 288 + i * 84, 220, 84)); const s = said[2]; (['mei', 'ge', 'ba'] as const).forEach((w, i) => { const from = (2 - i) * 1.5, k = s - from; if (k > 0) person(c, w, slide(k, 720, 380 + i * -8 + (2 - i) * 125, 1.5), GROUND, { t, flip: true, walk: k < 1.5 ? 1 : 0, arm: k > 1.5 ? .9 : 0 }); }); if (wrong) puppet(c, wrong, 470, GROUND, t); },
  // 5. The night market.
  (c, { t, said, wrong }) => { moonAt(c, 130, 110, 40); for (let i = 0; i < 5; i++) { line(c, 3, [i * 240, 20, i * 240 + 120, 52, i * 240 + 240, 20]); oval(c, '#e8452a', i * 240 + 120, 74, 19, 22); } const s = said[1], left = s > 0 ? Math.max(0, 5 - Math.floor(s * 1.4)) : 5; person(c, 'you', 330, GROUND, { t, arm: .6 }); stall(c, 460, left); if (s > 0) { person(c, 'pigsy', 720, GROUND, { t, flip: true, arm: .55 + Math.sin(t * 8) * .25, s: 1 + go(s, 0, 4) * .18 }); if (left) bun(c, 672, 386 + Math.sin(t * 8) * 12, .7); } if (wrong) puppet(c, wrong, 720, GROUND, t); },
  // 6. A train below, a plane above, and down it comes.
  (c, { t, said, wrong }) => { const s = said[1], x = 200 + Math.sin(t * .5) * 40; line(c, 8, [0, GROUND + 4, W, GROUND + 4]); for (let i = 0; i < 17; i++) line(c, 6, [((i * 60 - t * 90) % 1020 + 1020) % 1020 - 30, GROUND + 14, ((i * 60 - t * 90) % 1020 + 1020) % 1020 - 6, GROUND + 14]); train(c, x + 40, GROUND, t, 1.1); person(c, 'you', x - 58, GROUND - 74, { s: .42, t }); if (wrong) puppet(c, wrong, 700, 260, t); const d = s > 0 ? go(s, 0, 2.6) : 0; if (!wrong && said[0] >= 0) { person(c, 'pigsy', 640 + d * 60, 170 + d * 240 + Math.sin(t * 3) * 8, { s: .55, t, arm: d ? 1 : .4 }); plane(c, 650 + d * 60, 172 + d * 250 + Math.sin(t * 3) * 8, t, d * .5, 1.15); if (d > 0 && d < 1) for (let i = 0; i < 4; i++) line(c, 4, [560 + i * 40, 150 + d * 160 - i * 12, 545 + i * 40, 90 + d * 160 - i * 12], '#a0522a'); if (d >= 1) for (let i = 0; i < 6; i++) oval(c, '#d9b07a', 590 + i * 45, GROUND - 8 - Math.abs(Math.sin(i * 2)) * 12, 24, 14, 0, 0); } },
  // 7. The same day again and again, until the word for morning.
  (c, { t, said }) => { const s = said[1], r = said[2], loop = (t * .3) % 1; if (r < 0) { sunAt(c, 80 + loop * 800, 330 - Math.sin(loop * Math.PI) * 230, 42, t); for (let i = 0; i < 3; i++) { const on = said[0] > i * .8; if (on && said[0] < 99) at(c, 210 + i * 150, 300, 1, () => { poly(c, '#fff1dc', [-54, -64, 54, -64, 54, 64, -54, 64]); word(c, '今', -24, 0, 52, '#7a1420'); word(c, '天', 26, 0, 52, '#7a1420'); }); } } const bite = r > 0 ? 0 : gulp(s); if (s < 1.2) at(c, 700, 300, s > 0 ? 1 - go(s, .4, .8) : 1, () => { poly(c, '#ffd890', [-54, -64, 54, -64, 54, 64, -54, 64]); word(c, '明', -24, 0, 52, '#b5421f'); word(c, '天', 26, 0, 52, '#b5421f'); }); if (r > 0) { sunAt(c, 480, 420 - go(r, 0, 3) * 250, 76, t, '#ff9a2a'); at(c, 700, 330, go(r, .8, 1), () => { poly(c, '#ffd890', [-54, -64, 54, -64, 54, 64, -54, 64]); word(c, '明', -24, 0, 52, '#b5421f'); word(c, '天', 26, 0, 52, '#b5421f'); }); } if (s > 0) eater(c, 830, GROUND, 1.1, { t, open: bite, mood: r > 0 ? 'sad' : 'hungry', flip: true }); person(c, 'you', 150, GROUND, { t, arm: r > 0 ? 1 : 0, talk: r > 0 && r < 2 }); },
  // 8. Who ate the egg?
  (c, { t, said }) => { table(c, 480); if (said[2] > 1.6) { egg(c, 480, GROUND - 84, .01); } else if (said[0] < .6) egg(c, 480, GROUND - 84); for (const [x, y] of [[-22, 0], [16, -3], [0, -8]]) if (said[0] > .6) poly(c, '#fff1dc', [480 + x, GROUND - 86 + y, 492 + x, GROUND - 98 + y, 500 + x, GROUND - 86 + y], 3); person(c, 'you', 150, GROUND, { t, arm: said[1] < 0 ? .7 : 0, talk: said[1] < 0 && said[0] > 0 }); person(c, 'pigsy', 720, GROUND, { t, flip: true, arm: said[1] > 0 ? .9 : .1, talk: said[1] > 0 && said[1] < 2.4 }); const s = said[2]; person(c, 'ba', 350, GROUND, { t, arm: s > 0 ? .75 : 0, talk: s > 0 && s < 3 }); if (s > 0) { word(c, '对', 350, 170, 84, '#2a6a4a'); } if (said[0] > 0 && said[1] < 0) word(c, '谁', 480, 200, 110); },
  // 9. The fight, as it went.
  (c, { t, said, fell }) => { const s = said[0]; if (fell) { const out = s > 2.2; eater(c, 560, GROUND, 2.1, { t, open: s < 1.4 ? .9 : out && s < 3 ? 1 : .05, mood: out ? 'sad' : 'glad', flip: true }); const k = clamp((s - 2.2) / 1.1, 0, 1); if (s < 1.2) person(c, 'you', 220 + go(s, 0, 1.2) * 280, GROUND - Math.sin(clamp(s / 1.2, 0, 1) * Math.PI) * 120, { t, arm: 1 }); else if (out) at(c, 0, 0, 1, () => { person(c, 'you', 500 - k * 310, GROUND - Math.sin(k * Math.PI) * 170, { t, arm: k < 1 ? 1 : .1 }); for (let i = 0; i < 7; i++) oval(c, '#3a2a7a', 480 - k * 320 + i * 22, GROUND - Math.sin(k * Math.PI) * 150 - (i * 37 % 90), 7, 7, 0, 0); }); } else { eater(c, 640, GROUND, 2, { t, open: s < 2.4 ? gulp(s) : 0, mood: s < 2.4 ? 'hungry' : 'sad', flip: true }); person(c, 'you', 240, GROUND, { t, arm: s > 2.2 ? .95 : .2, talk: s > 2.2 && s < 4 }); if (s > 2.4) { word(c, '不', 330, 200, 100); word(c, '要', 430, 200, 100); } } },
  // 10. Somebody came. Will you come tomorrow?
  (c, { t, said }) => { const s = said[1]; moonAt(c, 800, 110, 42); home(c, 190, 1.1); eater(c, 420, GROUND, 1, { t, mood: 'glad', open: said[0] > 0 && said[0] < 1.6 || s > 0 && s < 1.6 ? .25 + Math.abs(Math.sin(t * 9)) * .3 : 0 }); person(c, 'you', slide(said[0], 1010, 590, 2.4), GROUND, { t, flip: true, walk: said[0] > 0 && said[0] < 2.4 ? 1 : 0, arm: s > 0 ? .6 : 0 }); (['pigsy', 'ma', 'mei'] as const).forEach((w, i) => person(c, w, slide(said[0] - .6 - i * .3, 1080 + i * 90, 690 + i * 90, 2.4), GROUND, { t: t + i, flip: true, walk: said[0] > .6 && said[0] < 3 + i * .3 ? 1 : 0 })); if (s > 0) for (let i = 0; i < 3; i++) { c.globalAlpha = go(s, i * .4, .8); oval(c, '#e8452a', 480 + (i - 1) * 54, 190 - Math.abs(i - 1) * -14 + Math.sin(t * 2 + i) * 6, 15, 18); c.globalAlpha = 1; } },
];
/** Little pictures: the puppets to carry to the light, and the three scenes of the first guess. */
const PUPPETS: Record<string, (c: Ctx, t: number) => void> = {
  ba: (c, t) => person(c, 'ba', 0, 0, { t, flip: true, arm: .6 }), ma: (c, t) => person(c, 'ma', 0, 0, { t, flip: true, arm: .6 }), mei: (c, t) => person(c, 'mei', 0, 0, { t, flip: true, arm: .6 }),
  eat: (c, t) => { person(c, 'pigsy', 0, 0, { t, flip: true, arm: .55 }); bun(c, -48, -112, .8); }, pay: (c, t) => { person(c, 'pigsy', 0, 0, { t, flip: true, arm: .4 }); oval(c, '#ffc23a', -62, -96, 17); poly(c, INK, [-67, -101, -57, -101, -57, -91, -67, -91], 0); }, sell: (c, t) => { person(c, 'pigsy', 16, 0, { t, flip: true, arm: .2 }); poly(c, '#d9a24a', [-88, -62, -6, -62, -14, -40, -80, -40]); for (let i = 0; i < 3; i++) bun(c, -70 + i * 24, -62, .55); },
  plane: (c, t) => { person(c, 'pigsy', -4, 6, { s: .55, t, arm: .4 }); plane(c, 0, 0, t); }, train: (c, t) => { train(c, 0, 0, t); person(c, 'pigsy', -92, -74, { s: .4, t }); }, car: (c, t) => { person(c, 'pigsy', -10, -36, { s: .55, t, arm: .3 }); poly(c, '#2f8a6a', [-104, -26, -100, -62, -56, -62, 34, -62, 66, -56, 104, -48, 108, -26]); for (const x of [-62, 62]) wheel(c, x, -18, 22, t * 5); },
  // Things to name, for the fight.
  猫: c => at(c, 0, 0, 1.75, () => cat(c, -4, 0, 1.2)), 鸡蛋: c => egg(c, 0, -20, 3.1), 火车: c => train(c, 0, -30, .4), 飞机: c => plane(c, 0, -90, .55),
  书: c => { for (const s of [-1, 1]) cut(c, '#fff1dc', () => { c.moveTo(0, -150); c.quadraticCurveTo(s * 50, -178, s * 108, -152); c.lineTo(s * 108, -34); c.quadraticCurveTo(s * 50, -60, 0, -30); c.closePath(); }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) line(c, 4, [s * 22, -132 + i * 24, s * 88, -138 + i * 24], '#8a5a3a'); line(c, 8, [0, -152, 0, -28], '#c93a30'); },
  桌子: c => { poly(c, '#a5682f', [-120, -128, 120, -128, 108, -104, -108, -104]); for (const s of [-1, 1]) line(c, 15, [s * 88, -100, s * 96, 0]); line(c, 8, [-90, -58, 90, -58]); },
  椅子: c => { poly(c, '#a5682f', [-62, -196, -44, -196, -40, -84, -62, -84]); poly(c, '#c98a45', [-66, -94, 62, -94, 58, -74, -66, -74]); for (const x of [-56, 52]) line(c, 14, [x, -72, x, 0]); line(c, 7, [-56, -34, 52, -34]); },
  杯子: c => { cut(c, 'rgba(0,0,0,0)', () => c.ellipse(74, -92, 30, 34, 0, -1.5, 1.6), 12); cut(c, '#e8f0ff', () => { c.moveTo(-72, -150); c.lineTo(72, -150); c.quadraticCurveTo(66, -20, 40, -14); c.lineTo(-40, -14); c.quadraticCurveTo(-66, -20, -72, -150); c.closePath(); }); oval(c, '#b8c4d8', 0, -150, 72, 14); line(c, 7, [-56, -92, 56, -92], '#35648a'); },
  again: c => { person(c, 'you', -84, 0, { arm: 1, flip: true }); person(c, 'ge', 84, 0, { arm: 1 }); cut(c, 'rgba(0,0,0,0)', () => { c.arc(0, -150, 58, Math.PI * 1.05, TAU - .15); }, 9); poly(c, INK, [40, -156, 74, -156, 58, -134]); at(c, 0, -150, .42, () => sunAt(c, 0, 0, 44, 0)); },
  twice: c => { person(c, 'pigsy', 20, 0, { arm: .55, flip: true, s: 1.1 }); bun(c, -36, -122, .9); for (let i = 0; i < 2; i++) bun(c, -90 + i * 14, -14 - i * 24, .8); },
  hide: c => { person(c, 'mei', -50, 0, { arm: .4 }); line(c, 15, [-52, -128, -28, -118]); poly(c, '#7a5a3a', [58, 0, 66, -190, 96, -190, 104, 0]); oval(c, '#5a8a4a', 82, -200, 62, 46); person(c, 'ge', 122, 0, { flip: true, s: .8 }); },
};
/** One puppet with its feet at a point. */
const puppet = (c: Ctx, id: string, x: number, y: number, t: number, s = 1): void => at(c, x, y, s, () => PUPPETS[id](c, t));

/** Lit paper: brightest where the lamp stands, and it breathes a little like a flame. */
function paper(c: Ctx, w: number, h: number, t: number): void { const f = 1 + Math.sin(t * 5.1) * .012 + Math.sin(t * 8.7) * .008, l = c.createRadialGradient(w / 2, h * .55, w * .05, w / 2, h * .5, w * .66 * f); l.addColorStop(0, '#fff3cc'); l.addColorStop(.55, '#ffd88a'); l.addColorStop(1, '#d98a3a'); c.fillStyle = l; c.fillRect(0, 0, w, h); }

// ---- The screen in the hall ------------------------------------------------------------------------------------------------------------------
const lit = (w: number, h: number): { c: Ctx; tex: THREE.CanvasTexture; mat: THREE.MeshBasicMaterial } => { const a = document.createElement('canvas'); a.width = w; a.height = h; const tex = new THREE.CanvasTexture(a); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; return { c: a.getContext('2d')!, tex, mat: new THREE.MeshBasicMaterial({ map: tex }) }; };
const show = lit(W, H), SIZE = 8.4;
/** The screen, in a red frame with gold corners. */
export const screen = G(world, 0, 0, -3.4);
M(screen, new THREE.PlaneGeometry(SIZE, SIZE * H / W), show.mat, 0, 3.35, .08).castShadow = false;
for (const s of [-1, 1]) { M(screen, box(.34, 5.9, .3), C.verm, s * (SIZE / 2 + .15), 3.3, 0); M(screen, box(SIZE + .9, .34, .34), C.verm, 0, 3.35 + s * 2.78, 0); for (const y of [.6, 6.1]) M(screen, ring(.24, .07, 18), C.gold, s * (SIZE / 2 + .15), y, .2); M(screen, tube(.1, .14, .7, 10), C.dark, s * 3.4, .3, 0); }
screen.visible = false; alsoCleared.push(screen);
/** Three paper puppets on sticks, in front of the screen. */
const sticks = [0, 1, 2].map(() => { const l = lit(330, 300), g = G(world); M(g, new THREE.PlaneGeometry(2.2, 2), l.mat, 0, 1.75, .04).castShadow = false; M(g, box(2.34, 2.14, .05), C.verm, 0, 1.75, 0); M(g, tube(.05, .06, .8, 8), C.wood, 0, .38, 0); g.visible = false; alsoCleared.push(g); return { g, ...l }; });
/** Words that have a picture to name. */
export const NAMED = ['猫', '鸡蛋', '火车', '飞机', '书', '桌子', '椅子', '杯子'];
/** Puts a puppet on its stick somewhere. */
export function putStick(i: number, id: string, x: number, z: number): void { const { g, c, tex } = sticks[i]; paper(c, 330, 300, 0); puppet(c, id, 165 + (id === 'sell' || id === 'pay' || id === 'eat' ? 14 : 0), id === 'plane' ? 170 : 276, .3, id === 'again' || id === 'hide' ? 1.02 : id === 'train' || id === '火车' || id === '飞机' ? 1.03 : 1.2); tex.needsUpdate = true; g.position.set(x, 0, z); g.visible = true; }
let drawn = -1;
/** Draws a scene, about twenty times a second. i: from 0; ten scenes. */
export function drawFilm(i: number, n: Now, t: number): void { screen.visible = true; if (Math.abs(t - drawn) < .045) return; drawn = t; const c = show.c; paper(c, W, H, t); cut(c, 'rgba(120,70,40,.45)', () => c.rect(0, GROUND, W, H - GROUND), 0); SCENES[i]?.(c, n); show.tex.needsUpdate = true; }
/** The names at the end: all words won back roll by; those that fought back are red. k: seconds since it began. */
export function drawCredits(words: { w: string; red: boolean }[], k: number, t: number): void {
  screen.visible = true; if (Math.abs(t - drawn) < .045) return; drawn = t; const c = show.c; paper(c, W, H, t);
  const cols = 3, step = 130, tall = Math.ceil(words.length / cols) * step, y0 = Math.max(tall > H ? H - tall : (H - tall) / 2, H + 60 - k * 90);
  words.forEach(({ w, red }, i) => { const x = W / 2 + (i % cols - 1) * 300, y = y0 + Math.floor(i / cols) * step + 60, size = [...w].length > 3 ? 70 : 88; [...w].forEach((ch, j, l) => word(c, ch, x + (j - (l.length - 1) / 2) * size, y, size, red ? '#c0202a' : '#3a1420')); });
  show.tex.needsUpdate = true;
}
