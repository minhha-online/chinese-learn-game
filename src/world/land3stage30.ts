// Yesterday's train (Stage 30, design/stage-30-plan.md): departure board, tiny platform, live station clock,
// plane window, ticket barrier, vintage mirror, and custom props for all twenty HSK 3 entries.
import { FONT } from '../fonts';
import * as THREE from 'three';
import { C, G, M, bake, ball, box, canvasTex, cone, geo, mat, paintHanzi, ring, roofGeo, tube } from './models';

export interface StationState {
  /** Whether the rail ticket barrier is raised. */
  barrier: boolean;
  /** Whether the tiny plane window shutter is open (passport shown). */
  plane: boolean;
  /** Clock hands in "H:MM" format (e.g. "8:15", "8:55", "9:05"). */
  clock: string;
  /** Whether the closing rewind pulse should animate. */
  rewind: boolean;
  /** Whether the first photograph has been snapped. */
  photo: boolean;
}

export type StationProp = `l30${'board' | 'train' | 'late' | 'plane' | 'gate' | 'pass' | 'check' | 'must' | 'dei' | 'tardy' | 'quarter' | 'minus5' | 'only9' | 'hurry' | 'worry' | 'now' | 'long' | 'cam' | 'photo' | 'snap' | 'final' | 'mirror' | 'clock815' | 'clock855' | 'clock905'}`;

const NAVY = 0x263f66, TEAL = 0x2f7d8a, CREAM = 0xfff3d8, PAPER = 0xfffaf0, RED = 0xd64036, GOLD = 0xe8b538, STEEL = 0x627086, INK = '#2a2232', CROSS = '#d64036';
const css = (c: number): string => '#' + c.toString(16).padStart(6, '0');
const live = <T extends THREE.Object3D>(o: T): T => { o.userData.live = true; return o; };
type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;

const sheet = (g: THREE.Object3D, id: string, w: number, h: number, draw: Draw, x: number, y: number, z: number, rx = 0, ry = 0): THREE.Mesh => {
  const m = M(g, geo(`l30leaf${w}/${h}`, () => new THREE.PlaneGeometry(w, h)), mat(0xffffff, { k: 'l30' + id, map: canvasTex(Math.round(w * 256), Math.round(h * 256), draw) }), x, y, z, rx, ry);
  m.castShadow = false; return m;
};
const write = (c: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color = INK): void => [...text].forEach((ch, i, l) => paintHanzi(c, ch, x + (i - (l.length - 1) / 2) * size * 1.05, y, size, color));
const letters = (c: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color = INK): void => { c.fillStyle = color; c.font = `800 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y); };

function easel(id: string, draw: Draw, w = 1.9, h = 1.5, frame = NAVY): THREE.Group {
  const g = new THREE.Group(), y = .62 + h / 2;
  for (const s of [-1, 1]) M(g, tube(.045, .055, y + h / 2 + .1, 8), C.wood, s * w * .34, (y + h / 2) / 2, -.1, .06);
  M(g, box(w + .16, h + .16, .09), frame, 0, y, 0);
  M(g, box(w * .8, .07, .2), C.wood, 0, .56, .06);
  sheet(g, id, w, h, (c, a, b) => { c.fillStyle = css(PAPER); c.fillRect(0, 0, a, b); draw(c, a, b); }, 0, y, .055);
  return g;
}

function drawClock(c: CanvasRenderingContext2D, cx: number, cy: number, r: number, hh: number, mm: number, shade?: [number, number]): void {
  c.fillStyle = '#fff9ec'; c.strokeStyle = css(NAVY); c.lineWidth = r * .1; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.stroke();
  if (shade) {
    const [a0, a1] = shade;
    c.fillStyle = 'rgba(232,122,42,.38)'; c.beginPath(); c.moveTo(cx, cy);
    c.arc(cx, cy, r * .88, -Math.PI / 2 + a0 * Math.PI / 30, -Math.PI / 2 + a1 * Math.PI / 30); c.closePath(); c.fill();
  }
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    c.strokeStyle = i % 3 ? '#888296' : INK; c.lineWidth = i % 3 ? 4 : 8;
    c.beginPath(); c.moveTo(cx + Math.sin(a) * r * .76, cy - Math.cos(a) * r * .76);
    c.lineTo(cx + Math.sin(a) * r * .9, cy - Math.cos(a) * r * .9); c.stroke();
  }
  const ah = ((hh % 12) + mm / 60) * Math.PI / 6, am = mm * Math.PI / 30;
  c.lineCap = 'round';
  c.strokeStyle = INK; c.lineWidth = r * .1; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(ah) * r * .5, cy - Math.cos(ah) * r * .5); c.stroke();
  c.strokeStyle = CROSS; c.lineWidth = r * .065; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(am) * r * .72, cy - Math.cos(am) * r * .72); c.stroke();
  c.fillStyle = css(GOLD); c.beginPath(); c.arc(cx, cy, r * .08, 0, 7); c.fill();
}

function clockStand(id: string, hh: number, mm: number, shade?: [number, number]): THREE.Group {
  const g = new THREE.Group();
  M(g, tube(.46, .54, .16, 20), C.wood, 0, .08, 0);
  M(g, tube(.09, .12, .85, 10), STEEL, 0, .5, 0);
  M(g, tube(.92, .92, .18, 32), NAVY, 0, 1.56, -.06, Math.PI / 2);
  M(g, tube(.88, .88, .08, 32), GOLD, 0, 1.56, 0, Math.PI / 2);
  sheet(g, id, 1.66, 1.66, (c, w, h) => {
    drawClock(c, w / 2, h / 2, w * .45, hh, mm, shade);
    letters(c, `${hh}:${String(mm).padStart(2, '0')}`, w / 2, h * .77, 54, '#263f66');
  }, 0, 1.56, .06);
  return g;
}

const MADE: Record<string, () => THREE.Group> = {
  board: () => easel('board', (c, w, h) => {
    c.fillStyle = '#202b3d'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#e8b538'; c.fillRect(24, 24, w - 48, 80);
    letters(c, '?:??', w / 2, 64, 58, '#202b3d');
    for (let i = 0; i < 3; i++) { c.fillStyle = '#334460'; c.fillRect(28, 132 + i * 74, w - 56, 56); }
    write(c, '出发', w * .34, 224, 68, '#fff3d8');
    letters(c, '→', w * .76, 224, 72, '#e8b538');
  }),
  train() {
    const g = new THREE.Group();
    M(g, box(2.3, .08, .75), STEEL, 0, .04, 0);
    for (const z of [-.22, .22]) M(g, box(2.3, .06, .08), 0x454c58, 0, .1, z);
    M(g, box(1.9, .86, .74), 0xf6f8fc, -.15, .62, 0);
    M(g, cone(.46, .78, 14), 0xf6f8fc, 1.05, .48, 0, 0, 0, -Math.PI / 2);
    M(g, box(1.96, .12, .78), 0x2f78b8, -.12, .45, 0);
    M(g, box(.5, .28, .08), 0x3b6c94, .82, .68, 0);
    for (const x of [-.75, -.25, .25]) M(g, box(.36, .28, .78), 0x8fcbe8, x, .74, 0);
    for (const x of [-.68, .28]) M(g, tube(.16, .16, .8, 14), C.ink, x, .22, 0, Math.PI / 2);
    return g;
  },
  late: () => easel('late', (c, w, h) => {
    c.fillStyle = '#263244'; c.fillRect(0, 0, w, h);
    drawClock(c, w * .32, h * .52, 118, 9, 25);
    c.strokeStyle = CROSS; c.lineWidth = 18; c.beginPath(); c.arc(w * .32, h * .52, 134, -Math.PI / 2, Math.PI * .35); c.stroke();
    c.fillStyle = CROSS; c.beginPath(); c.roundRect(w * .62, h * .28, w * .3, h * .44, 18); c.fill();
    letters(c, '+25', w * .77, h * .5, 62, '#fff');
  }),
  plane: () => easel('plane', (c, w, h) => {
    c.fillStyle = '#bce6fb'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff'; for (const [x, y, r] of [[90, 90, 38], [130, 82, 42], [380, 290, 36], [420, 282, 40]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.strokeStyle = '#fff'; c.lineWidth = 12; c.setLineDash([20, 14]); c.beginPath(); c.moveTo(40, h - 55); c.lineTo(w - 90, 90); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#263f66'; c.beginPath(); c.moveTo(150, 235); c.lineTo(395, 78); c.lineTo(305, 215); c.lineTo(340, 260); c.lineTo(250, 235); c.closePath(); c.fill();
  }),
  gate() {
    const g = new THREE.Group();
    M(g, box(1.9, .14, 1.1), 0xdad2c4, 0, .07, 0);
    for (const s of [-1, 1]) {
      M(g, box(.36, 1.25, .64), STEEL, s * .68, .7, 0);
      M(g, box(.26, .16, .08), mat(0x4ade80, { glow: .7 }), s * .68, 1.18, .34);
    }
    M(g, box(1.05, .14, .12), 0x4ade80, 0, .86, .08);
    M(g, box(.54, .34, .06), CREAM, 0, 1.5, 0, -.25, 0, -.12);
    M(g, box(.38, .08, .07), RED, 0, 1.5, 0, -.25, 0, -.12);
    return g;
  },
  pass() {
    const g = new THREE.Group();
    M(g, tube(.58, .66, .22, 18), C.wood, 0, .11, 0);
    const p = G(g, 0, 1.05, 0); p.rotation.y = -.18; p.rotation.x = -.14;
    M(p, box(1.08, 1.48, .16), 0x1d3f7a, 0, 0, 0);
    M(p, box(1.02, 1.42, .12), PAPER, .04, 0, -.02);
    M(p, ring(.26, .035, 20), GOLD, 0, .05, .095);
    M(p, box(.52, .05, .04), GOLD, 0, .05, .09);
    M(p, box(.05, .52, .04), GOLD, 0, .05, .09);
    M(p, box(.64, .1, .04), GOLD, 0, .48, .09);
    return g;
  },
  check: () => easel('check', (c, w, h) => {
    c.fillStyle = '#fff5dc'; c.fillRect(50, 70, 290, 220); c.strokeStyle = '#c4a876'; c.lineWidth = 8; c.strokeRect(50, 70, 290, 220);
    for (let y = 120; y < 260; y += 44) { c.fillStyle = '#6f667a'; c.fillRect(80, y, 220, 12); }
    c.strokeStyle = '#263f66'; c.lineWidth = 22; c.beginPath(); c.arc(320, 190, 92, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(385, 255); c.lineTo(445, 315); c.stroke();
    c.strokeStyle = '#2a9d6a'; c.lineWidth = 18; c.lineCap = 'round'; c.beginPath(); c.moveTo(278, 192); c.lineTo(310, 224); c.lineTo(366, 156); c.stroke();
  }),
  must: () => easel('must', (c, w, h) => {
    c.fillStyle = '#d64036'; c.beginPath(); c.arc(w / 2, h / 2, 145, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(w / 2 - 22, h / 2 - 96, 44, 122, 18); c.fill();
    c.beginPath(); c.arc(w / 2, h / 2 + 72, 26, 0, 7); c.fill();
  }),
  dei: () => easel('dei', (c, w, h) => {
    c.fillStyle = '#263f66'; c.beginPath(); c.roundRect(62, 128, 158, 154, 18); c.fill();
    c.strokeStyle = '#e8b538'; c.lineWidth = 12; c.strokeRect(102, 86, 78, 44);
    c.strokeStyle = '#d64036'; c.lineWidth = 22; c.lineCap = 'round';
    c.beginPath(); c.moveTo(260, 200); c.lineTo(415, 200); c.moveTo(360, 145); c.lineTo(415, 200); c.lineTo(360, 255); c.stroke();
    letters(c, 'děi', w * .7, 94, 62, '#d64036');
  }),
  tardy: () => easel('tardy', (c, w, h) => {
    drawClock(c, 130, 140, 88, 9, 12);
    c.fillStyle = '#263f66'; c.beginPath(); c.arc(320, 120, 32, 0, 7); c.fill();
    c.strokeStyle = '#263f66'; c.lineWidth = 20; c.lineCap = 'round';
    c.beginPath(); c.moveTo(315, 156); c.lineTo(295, 240); c.lineTo(355, 300); c.moveTo(295, 240); c.lineTo(240, 295); c.moveTo(308, 178); c.lineTo(380, 196); c.moveTo(308, 178); c.lineTo(245, 210); c.stroke();
  }),
  quarter: () => clockStand('q815', 8, 15, [0, 15]),
  minus5: () => clockStand('m855', 8, 55, [55, 60]),
  clock815: () => clockStand('c815', 8, 15),
  clock855: () => clockStand('c855', 8, 55),
  clock905: () => clockStand('c905', 9, 5),
  only9: () => easel('only9', (c, w, h) => {
    c.strokeStyle = '#8b8399'; c.lineWidth = 14; c.beginPath(); c.moveTo(56, 224); c.lineTo(430, 224); c.stroke();
    c.fillStyle = '#b9b2c4'; c.beginPath(); c.arc(130, 224, 24, 0, 7); c.fill();
    letters(c, '8:00', 130, 142, 50, '#8b8399');
    c.fillStyle = '#d64036'; c.beginPath(); c.arc(356, 224, 34, 0, 7); c.fill();
    letters(c, '9:00', 356, 130, 58, '#d64036');
  }),
  hurry: () => easel('hurry', (c, w, h) => {
    c.fillStyle = '#e8b538'; c.beginPath(); c.arc(w / 2, h * .56, 108, Math.PI, 0); c.lineTo(w / 2 + 124, h * .76); c.lineTo(w / 2 - 124, h * .76); c.closePath(); c.fill();
    c.fillStyle = '#263f66'; c.beginPath(); c.arc(w / 2, h * .82, 24, 0, 7); c.fill();
    c.strokeStyle = CROSS; c.lineWidth = 14;
    for (const s of [-1, 1]) { c.beginPath(); c.arc(w / 2 + s * 126, h * .4, 38, s > 0 ? -.9 : 2.2, s > 0 ? .9 : 4.1); c.stroke(); }
  }),
  worry: () => easel('worry', (c, w, h) => {
    c.fillStyle = '#f8cfa6'; c.beginPath(); c.arc(w / 2, h * .52, 118, 0, 7); c.fill();
    c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.arc(w / 2, h * .52, 118, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(w / 2 - 58, h * .38); c.lineTo(w / 2 - 22, h * .44); c.moveTo(w / 2 + 58, h * .38); c.lineTo(w / 2 + 22, h * .44); c.stroke();
    c.beginPath(); c.arc(w / 2, h * .76, 46, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    c.fillStyle = '#48aee6'; c.beginPath(); c.moveTo(w / 2 + 108, h * .24); c.quadraticCurveTo(w / 2 + 138, h * .44, w / 2 + 108, h * .5); c.quadraticCurveTo(w / 2 + 78, h * .44, w / 2 + 108, h * .24); c.fill();
  }),
  now: () => easel('now', (c, w, h) => {
    c.fillStyle = '#e8b538';
    c.beginPath(); c.moveTo(150, 62); c.lineTo(315, 62); c.lineTo(255, 180); c.lineTo(355, 180); c.lineTo(185, 336); c.lineTo(228, 214); c.lineTo(132, 214); c.closePath(); c.fill();
    c.strokeStyle = INK; c.lineWidth = 10; c.stroke();
  }),
  long: () => easel('long', (c, w, h) => {
    c.fillStyle = '#efe0be'; c.beginPath(); c.roundRect(60, 120, w - 120, 140, 22); c.fill(); c.strokeStyle = '#9a7a42'; c.lineWidth = 8; c.stroke();
    for (let i = 0; i < 9; i++) { c.fillStyle = i < 7 ? '#d64036' : '#c8c0b4'; c.fillRect(88 + i * 36, 148, 24, 84); }
    letters(c, '···', w / 2, 314, 72, '#9a7a42');
  }),
  cam() {
    const g = new THREE.Group();
    M(g, tube(.56, .64, .32, 18), C.wood, 0, .16, 0);
    const cam = G(g, 0, 1.05, 0);
    M(cam, box(1.5, 1.02, .72), 0x2f3444, 0, 0, 0);
    M(cam, box(1.54, .22, .76), 0xcfd6e2, 0, .42, 0);
    M(cam, box(.46, .24, .3), C.verm, -.46, .64, 0);
    M(cam, tube(.38, .42, .44, 24), STEEL, .1, -.02, .48, Math.PI / 2);
    M(cam, tube(.29, .29, .08, 24), mat(0x7cc8f0, { glow: .45 }), .1, -.02, .72, Math.PI / 2);
    M(cam, box(.28, .18, .08), mat(0xfff1b0, { glow: .6 }), .48, .42, .38);
    return g;
  },
  photo: () => easel('photo', (c, w, h) => {
    c.fillStyle = '#fff'; c.fillRect(62, 34, w - 124, h - 68); c.strokeStyle = '#c4baa8'; c.lineWidth = 8; c.strokeRect(62, 34, w - 124, h - 68);
    c.fillStyle = '#c9e8f6'; c.fillRect(86, 58, w - 172, h - 160);
    c.fillStyle = '#6da65d'; c.beginPath(); c.moveTo(86, 232); c.lineTo(188, 126); c.lineTo(276, 210); c.lineTo(342, 148); c.lineTo(w - 86, 232); c.closePath(); c.fill();
    c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(348, 108, 28, 0, 7); c.fill();
  }, 1.9, 1.5, GOLD),
  snap: () => easel('snap', (c, w, h) => {
    c.fillStyle = '#fff6dc'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#263f66'; c.lineWidth = 14;
    for (const [x, y, sx, sy] of [[42, 42, 1, 1], [w - 42, 42, -1, 1], [42, h - 42, 1, -1], [w - 42, h - 42, -1, -1]]) {
      c.beginPath(); c.moveTo(x + sx * 68, y); c.lineTo(x, y); c.lineTo(x, y + sy * 68); c.stroke();
    }
    c.fillStyle = '#2f3444'; c.beginPath(); c.roundRect(w / 2 - 96, h / 2 - 58, 192, 128, 20); c.fill();
    c.fillStyle = '#7cc8f0'; c.beginPath(); c.arc(w / 2, h / 2 + 6, 40, 0, 7); c.fill();
    c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(w / 2 + 68, h / 2 - 84, 24, 0, 7); c.fill();
  }),
  final: () => easel('final', (c, w, h) => {
    c.fillStyle = '#fff8ea'; c.fillRect(0, 0, w, h);
    // Reversed street map peeking subtly through the paper backing
    c.save(); c.globalAlpha = .24; c.strokeStyle = '#5a7ea0'; c.lineWidth = 12;
    c.beginPath(); c.moveTo(80, 70); c.lineTo(w - 60, 120); c.moveTo(140, 40); c.lineTo(210, h - 60); c.moveTo(60, 270); c.lineTo(w - 90, 220); c.stroke();
    c.restore();
    // Yesterday poster on left, today's arriving train on right
    c.fillStyle = '#d64036'; c.fillRect(36, 44, 168, 200);
    c.fillStyle = '#fff'; c.fillRect(48, 86, 144, 144);
    write(c, '昨天', 120, 158, 56, '#d64036');
    c.fillStyle = '#d6eef9'; c.fillRect(224, 44, w - 260, 200);
    c.fillStyle = '#263f66'; c.beginPath(); c.roundRect(244, 120, 180, 78, 18); c.fill();
    c.fillStyle = '#e8b538'; c.fillRect(244, 170, 180, 12);
    write(c, '今天到', w * .68, 286, 54, '#263f66');
  }, 3.2, 2.0, GOLD),
  mirror() {
    const g = new THREE.Group();
    M(g, box(2.1, 2.9, .14), GOLD, 0, 1.55, 0);
    sheet(g, 'mirror', 1.82, 2.6, (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, w, h); grad.addColorStop(0, '#c8e6f8'); grad.addColorStop(.5, '#eef8ff'); grad.addColorStop(1, '#b6d8f0');
      c.fillStyle = grad; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(40, 0); c.lineTo(150, 0); c.lineTo(0, 220); c.closePath(); c.fill();
      write(c, '昨天', w / 2, h * .34, 96, '#263f66');
      c.save(); c.translate(w / 2, h * .66); c.scale(-1, 1); write(c, '昨天', 0, 0, 96, '#7a5a82'); c.restore();
    }, 0, 1.55, .085);
    return g;
  },
};

export const stationProp = (what: string): THREE.Group | null => what.startsWith('l30') ? MADE[what.slice(3)]?.() ?? null : null;

/** The departure board and tiny platform backdrop. userData.set(t, st) drives the barrier, plane window, and clock hands. */
export function stationHall(): THREE.Group {
  const root = new THREE.Group();
  const still = new THREE.Group();
  const floorTex = canvasTex(1024, 1024, c => {
    c.fillStyle = '#e8dfd0'; c.fillRect(0, 0, 1024, 1024);
    for (let y = 0; y < 1024; y += 128) for (let x = 0; x < 1024; x += 128) {
      c.fillStyle = ((x + y) / 128) % 2 ? '#ede5d7' : '#dfd4c1'; c.fillRect(x, y, 128, 128);
    }
    // Golden platform safety line near back edge
    c.fillStyle = '#e8b538'; c.fillRect(0, 250, 1024, 34);
    c.fillStyle = '#485060'; c.fillRect(0, 0, 1024, 240);
    for (let x = 0; x < 1024; x += 72) { c.fillStyle = '#75665a'; c.fillRect(x, 22, 18, 186); }
    c.fillStyle = '#7d8898'; c.fillRect(0, 44, 1024, 14); c.fillRect(0, 152, 1024, 14);
  });
  M(still, geo('l30floor', () => new THREE.PlaneGeometry(24, 18)), mat(0xffffff, { k: 'l30floor', map: floorTex }), 0, .01, -.8, -Math.PI / 2).castShadow = false;
  M(still, geo('mplain', () => new THREE.CircleGeometry(95, 40)), 0xdcc9a0, 0, -.05, 0, -Math.PI / 2).castShadow = false;

  // Back station wall & canopy roof
  M(still, box(22, 7.6, .35), 0xf4ead4, 0, 3.8, -8.6);
  M(still, box(22, 1.3, .4), NAVY, 0, .65, -8.5);
  M(still, roofGeo(23.5, 1.8, 3.8), TEAL, 0, 8.2, -7.2);
  for (const x of [-8.8, -4.4, 4.4, 8.8]) M(still, tube(.18, .22, 7.8, 10), NAVY, x, 3.9, -7.8);

  // Split departure board: left says 昨天 (left yesterday), right says 今天 (yet to leave)
  M(still, box(7.6, 2.7, .24), NAVY, 0, 5.1, -8.25);
  sheet(still, 'splitboard', 7.1, 2.25, (c, w, h) => {
    c.fillStyle = '#1b2434'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#38465e'; c.fillRect(w / 2 - 4, 18, 8, h - 36);
    c.fillStyle = '#d64036'; c.fillRect(28, 28, w / 2 - 60, 62);
    letters(c, 'YESTERDAY', w * .25, 59, 32, '#fff');
    write(c, '昨天出发', w * .25, 168, 92, '#ffae9e');
    c.fillStyle = '#2f9a76'; c.fillRect(w / 2 + 32, 28, w / 2 - 60, 62);
    letters(c, 'STILL HERE', w * .75, 59, 32, '#fff');
    write(c, '还没走', w * .75, 168, 92, '#ffe08a');
    letters(c, '08:55', w * .75, 290, 56, '#7ce6c4');
    letters(c, '09:05', w * .25, 290, 56, '#ff9a8a');
  }, 0, 5.1, -8.1);

  // Vintage mirror on the far left for Pigsy's gag
  M(still, box(2.1, 3.1, .16), GOLD, -6.7, 2.1, -8.25);
  sheet(still, 'wallmirror', 1.82, 2.8, (c, w, h) => {
    c.fillStyle = '#cce6f6'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(130, 0); c.lineTo(0, 260); c.closePath(); c.fill();
  }, -6.7, 2.1, -8.15);

  // Ticket booth / tiny plane window frame on the left-center wall
  M(still, box(2.4, 1.9, .18), STEEL, -2.5, 2.1, -8.26);
  M(still, box(1.9, 1.4, .2), mat(0x9bd7f8, { glow: .5 }), -2.5, 2.1, -8.22);
  M(still, box(.5, .2, .12), 0xffffff, -2.7, 2.25, -8.1);

  // High-speed train nose peeking behind the right side of the platform
  M(still, box(3.4, 1.6, 1.1), 0xf6f8fc, 7.6, 1.2, -7.2);
  M(still, cone(.82, 1.2, 14), 0xf6f8fc, 5.3, 1.0, -7.2, 0, 0, Math.PI / 2);
  M(still, box(3.5, .24, 1.14), 0x2f78b8, 7.4, .88, -7.2);
  bake(still); root.add(still);

  // Dynamic tiny plane window shutter
  const shutter = live(M(root, box(1.98, 1.48, .22), TEAL, -2.5, 2.1, -8.16));

  // Dynamic rail ticket barrier on the right-center
  const barrierBase = live(new THREE.Group());
  for (const x of [1.4, 3.6]) {
    M(barrierBase, box(.42, 1.35, .64), STEEL, x, .68, -6.2);
    M(barrierBase, box(.26, .16, .08), mat(0xffc23a, { glow: .6 }), x, 1.15, -5.86);
  }
  root.add(barrierBase);
  const arm = live(G(root, 1.6, .92, -6.12));
  const barMesh = M(arm, box(1.95, .14, .12), RED, .95, 0, 0);

  // Live station clock mounted above the right platform
  const clockFrame = live(G(root, 6.2, 5.1, -8.12));
  M(clockFrame, tube(1.12, 1.12, .2, 32), GOLD, 0, 0, 0, Math.PI / 2);
  M(clockFrame, geo('l30cface', () => new THREE.CircleGeometry(1.0, 32)), mat(0xffffff, {
    k: 'l30cface', map: canvasTex(512, 512, (c, w, h) => drawClock(c, w / 2, h / 2, 232, 12, 0)),
  }), 0, 0, .12).castShadow = false;
  const hourHand = live(G(clockFrame, 0, 0, .15)); M(hourHand, box(.09, .54, .03), NAVY, 0, .24, 0);
  const minHand = live(G(clockFrame, 0, 0, .17)); M(minHand, box(.055, .78, .03), RED, 0, .34, 0);

  let curH = 8, curM = 55;
  root.userData.set = (t: number, st: StationState): void => {
    const [th, tm] = st.clock.split(':').map(Number);
    const targetH = Number.isFinite(th) ? th : 8, targetM = Number.isFinite(tm) ? tm : 55;
    if (st.rewind) {
      curM = 55 + Math.sin(t * 6) * 8;
      curH = 8 + curM / 60;
    } else {
      curH += (targetH - curH) * .12;
      curM += (targetM - curM) * .12;
    }
    hourHand.rotation.z = -((curH % 12) + curM / 60) * Math.PI / 6;
    minHand.rotation.z = -(curM * Math.PI / 30);
    // Shutter slides open upward when passport opens the tiny plane window
    shutter.position.y = st.plane ? 3.55 : 2.1;
    // Barrier lifts to vertical when open
    arm.rotation.z += ((st.barrier ? 1.38 : 0) - arm.rotation.z) * .16;
    (barMesh.material as THREE.MeshLambertMaterial).color.setHex(st.barrier ? 0x2a9d6a : RED);
  };
  return root;
}
