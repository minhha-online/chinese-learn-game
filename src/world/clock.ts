// The clock tower of Stage 16 (design/stage-16-plan.md): the room behind its great face, and the things that measure time in it.
// The meadow's own code (src/world/picnic.ts) puts all of it out.
import * as THREE from 'three';
import { HZ } from '../content/content';
import { C, G, M, bake, ball, box, canvasTex, cone, geo, mat, paintHanzi, ring, roofGeo, tube } from './models';

/** clocktower: seen from the lane, its hands at zero. clocktowerday: at three in the afternoon, when it runs again (Stage 17). dial: a clock on a stand that shows this time, as in dial5:10. span: the same clock with this many minutes painted on it, as a stretch of time.
 *  glass: one hourglass for each x, and each is an hour. page: a leaf of a calendar with this number. week: seven lanterns from Monday to Sunday, x where one is lit, . where not.
 *  dayview, nightview: a window with the sun or the moon in it. cake: a big round one, whole, half, or gone but for crumbs. slip: a folded note with this written on it. ringer: an old telephone. */
export type Timepiece = 'clocktower' | 'clocktowerday' | `dial${number}:${number}` | `span${number}` | `glass${string}` | `page${number}` | `week${string}` | 'dayview' | 'nightview' | 'cakewhole' | 'cakehalf' | 'cakegone' | `slip${string}` | 'ringer';

const FONT = '"Be Vietnam Pro","Segoe UI","Helvetica Neue",Roboto,"Noto Sans","DejaVu Sans",sans-serif';
const PAPER = 0xfff8e6, BRASS = 0xd9a441, SAND = 0xffc23a, IRON = 0x6f6a86, CRUST = 0xd08a3c;
const live = <T extends THREE.Object3D>(o: T): T => { o.userData.live = true; return o; };

/** A clock's face. time: hours and minutes, when hands are painted on it. span: how many minutes are filled in, from the top. */
function face(o: { time?: [number, number]; span?: number }): THREE.CanvasTexture {
  return canvasTex(512, 512, c => {
    c.translate(256, 256); c.fillStyle = '#fff4d2'; c.beginPath(); c.arc(0, 0, 254, 0, 7); c.fill();
    if (o.span) { c.fillStyle = '#ff9a3c'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 226, -Math.PI / 2, -Math.PI / 2 + o.span / 30 * Math.PI); c.closePath(); c.fill(); c.strokeStyle = '#a93a14'; c.lineWidth = 9; c.stroke(); }
    c.strokeStyle = '#c9862a'; c.lineWidth = 16; c.beginPath(); c.arc(0, 0, 244, 0, 7); c.stroke();
    for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, r = i % 5 ? 226 : 218; c.strokeStyle = '#8a4a1c'; c.lineWidth = i % 5 ? 3 : 7; c.beginPath(); c.moveTo(Math.sin(a) * r, -Math.cos(a) * r); c.lineTo(Math.sin(a) * 236, -Math.cos(a) * 236); c.stroke(); }
    c.fillStyle = '#3a0c16'; c.font = `800 62px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; c.fillText(String(i), Math.sin(a) * 180, -Math.cos(a) * 180 + 4); }
    const hand = (a: number, len: number, w: number, col: string): void => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(a) * len, -Math.cos(a) * len); c.stroke(); };
    if (o.time) { const [h, m] = o.time; hand((h + m / 60) * Math.PI / 6, 104, 26, '#7a1220'); hand(m * Math.PI / 30, 186, 12, '#e0402a'); }
    c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fillStyle = '#3a0c16'; c.fill();
  });
}
function onStand(id: string, map: THREE.CanvasTexture, bell: boolean): THREE.Group {
  const g = new THREE.Group(); M(g, tube(.4, .5, .12, 20), C.wood, 0, .06, 0); M(g, tube(.09, .13, .8, 10), C.wood, 0, .5, 0); const f = G(g, 0, 1.6, 0);
  M(f, tube(.92, .92, .2, 36), BRASS, 0, 0, -.08, Math.PI / 2); M(f, geo('dial', () => new THREE.CircleGeometry(.84, 40)), mat(0xffffff, { k: id, map }), 0, 0, .04).castShadow = false;
  if (bell) { for (const s of [-1, 1]) M(f, ball(.2, 14), BRASS, s * .5, .92, -.08, 0, 0, s * -.5, [1, .7, 1]); M(f, tube(.03, .03, .3, 6), C.dark, 0, 1.02, -.08); M(f, ball(.07, 10), C.verm, 0, 1.18, -.08); }
  return g;
}
/** Hourglasses side by side: each is one hour. */
function glasses(n: number): THREE.Group {
  const g = new THREE.Group(), wide = n * .62; M(g, box(wide + .2, .1, .7), C.wood, 0, .62, 0); for (const s of [-1, 1]) M(g, box(.1, .6, .6), C.dark, s * wide / 2, .3, 0);
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * .62; for (const y of [.71, 1.75]) M(g, tube(.27, .27, .08, 16), C.verm, x, y, 0); for (const [a, b] of [[.21, .1], [-.21, .1], [0, -.22]]) M(g, tube(.025, .025, 1, 6), BRASS, x + a, 1.23, b);
    const glass = mat(0xdff1ff, { glow: .25 }); M(g, cone(.2, .5, 16), glass, x, .99, 0); M(g, cone(.2, .5, 16), glass, x, 1.47, 0, Math.PI); M(g, cone(.17, .28, 16), mat(SAND, { glow: .5 }), x, .89, .045); M(g, cone(.15, .3, 16), mat(SAND, { glow: .5 }), x, 1.45, .06, Math.PI);
  }
  return g;
}
/** A flat picture on something. */
const sheet = (g: THREE.Object3D, id: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, x: number, y: number, z: number, rx = 0): void => { M(g, geo(`leaf${w}/${h}`, () => new THREE.PlaneGeometry(w, h)), mat(0xffffff, { k: id, map: canvasTex(Math.round(w * 256), Math.round(h * 256), draw) }), x, y, z, rx).castShadow = false; };
function page(n: string): THREE.Group {
  const g = new THREE.Group(); for (const s of [-1, 1]) M(g, tube(.05, .06, 2.5, 8), C.wood, s * .55, 1.2, -.12); M(g, box(1.4, 1.7, .1), C.wood, 0, 1.6, -.04); M(g, box(1.2, 1.46, .1), PAPER, 0, 1.58, .04);
  sheet(g, 'page' + n, 1.2, 1.46, (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8324a'; c.fillRect(0, 0, w, 84); c.fillStyle = '#fff'; for (const x of [.28, .72]) { c.beginPath(); c.arc(w * x, 42, 14, 0, 7); c.fill(); } c.fillStyle = '#3a0c16'; c.font = `800 210px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, w / 2, 236); }, 0, 1.58, .1);
  return g;
}
const DAYS = ['一', '二', '三', '四', '五', '六', '日'];
function week(marks: string): THREE.Group {
  const g = new THREE.Group(), gap = .39; for (const s of [-1, 1]) M(g, tube(.05, .07, 2.3, 8), C.wood, s * 1.42, 1.15, 0); M(g, box(3.05, .1, .12), C.wood, 0, 2.3, 0);
  [...marks].forEach((m, i) => {
    const x = (i - 3) * gap, lit = m === 'x'; M(g, tube(.012, .012, .3, 5), C.dark, x, 2.12, 0); M(g, ball(.19, 16), lit ? mat(0xff5a24, { glow: .95 }) : 0x6f7f96, x, 1.78, 0, 0, 0, 0, [1, 1.2, 1]); for (const y of [1.54, 2.01]) M(g, tube(.09, .09, .05, 10), lit ? C.gold : 0x56657c, x, y, 0);
    sheet(g, `day${i}${lit}`, .36, .42, (c, w, h) => { c.fillStyle = lit ? '#ffe08a' : '#cfd6e2'; c.fillRect(0, 0, w, h); if (HZ[DAYS[i]]) paintHanzi(c, DAYS[i], w / 2, h / 2, 78, lit ? '#8a1220' : '#56657c'); }, x, 1.2, .06);
  });
  return g;
}
/** A window with the sun or the moon in it. */
function view(day: boolean): THREE.Group {
  const g = new THREE.Group(), y = 2.35; M(g, box(2.1, 1.9, .14), C.wood, 0, y, 0); M(g, box(1.86, 1.66, .1), mat(day ? 0x8fd8ff : 0x26305e, { glow: .6 }), 0, y, .05); for (const s of [-1, 1]) M(g, tube(.06, .07, 1.5, 8), C.wood, s * .85, .75, 0);
  if (day) { M(g, ball(.32, 20), mat(0xffd24a, { glow: 1 }), .3, y + .25, .1, 0, 0, 0, [1, 1, .15]); for (let i = 0; i < 10; i++) { const a = i * .628; M(g, box(.05, .15, .03), mat(0xffd24a, { glow: 1 }), .3 + Math.sin(a) * .46, y + .25 + Math.cos(a) * .46, .11, 0, 0, -a); } for (const [x, u, r] of [[-.55, -.35, .2], [-.33, -.3, .24], [-.1, -.38, .17]]) M(g, ball(r, 12), 0xffffff, x, y + u, .1, 0, 0, 0, [1, .8, .2]); }
  else { M(g, ball(.33, 20), mat(0xfff3c8, { glow: 1 }), .3, y + .25, .1, 0, 0, 0, [1, 1, .12]); M(g, ball(.29, 20), mat(0x26305e, { glow: .6 }), .46, y + .33, .12, 0, 0, 0, [1, 1, .12]); for (const [x, u] of [[-.6, .4], [-.25, .05], [-.62, -.3], [.1, -.45], [.65, -.35], [-.1, .55]]) M(g, ball(.04, 6), mat(0xffffff, { glow: 1 }), x, y + u, .12); }
  M(g, box(.07, 1.66, .08), C.wood, 0, y, .14); M(g, box(1.86, .07, .08), C.wood, 0, y - .05, .14); M(g, box(2.3, .1, .36), C.wood, 0, y - .98, .1); return g;
}
/** A round cake on a plate that faces the player. part: how much of it is left. */
function cake(part: number): THREE.Group {
  const g = new THREE.Group(); M(g, tube(.7, .7, .1, 24), C.wood, 0, .7, 0); M(g, tube(.1, .3, .7, 12), C.dark, 0, .35, 0); const p = G(g, 0, 1.45, 0); p.rotation.x = -.2; M(p, tube(.78, .78, .06, 32), 0xe8eef6, 0, 0, -.12, Math.PI / 2); M(p, ring(.76, .03, 32), C.blue, 0, 0, -.08);
  if (part) {
    const start = part < 1 ? Math.PI / 2 : 0, arc = Math.PI * 2 * part; const slab = (r: number, d: number, id: string): THREE.BufferGeometry => geo(`cake${id}${part}`, () => { const s = new THREE.Shape(); if (part < 1) s.moveTo(0, 0); s.absarc(0, 0, r, start, start + arc, false); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 24 }); });
    M(p, slab(.6, .2, 'crust'), CRUST, 0, 0, -.06); M(p, slab(.5, .05, 'top'), 0xf2c06a, 0, 0, .14); for (let i = 0; i < 8; i++) { const a = start + .39 + i * .785; if (a < start + arc) M(p, ball(.06, 8), 0xa85a1c, Math.cos(a) * .36, Math.sin(a) * .36, .2, 0, 0, 0, [1, 1, .5]); }
    if (part < 1) M(p, box(.02, 1.14, .2), 0x7a3a1c, 0, 0, .05);
  } else for (const [x, y] of [[-.3, -.4], [-.1, -.5], [.15, -.42], [.35, -.35], [.02, -.3]]) M(p, ball(.045, 7), CRUST, x, y, -.06);
  return g;
}
function slip(text: string): THREE.Group {
  const g = new THREE.Group(), n = [...text].length; M(g, tube(.5, .56, .5, 20), C.wood, 0, .25, 0); M(g, box(2.5, 1.04, .04), 0xd9c99c, 0, 1.12, -.04, -.12);
  sheet(g, 'slip' + text, 2.5, 1.04, (c, w, h) => { c.fillStyle = '#f6e8c2'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,80,40,.4)'; c.lineWidth = 3; for (const x of [.33, .66]) { c.beginPath(); c.moveTo(w * x, 0); c.lineTo(w * x + 6, h); c.stroke(); } c.fillStyle = 'rgba(60,50,60,.25)'; for (const [x, y, r] of [[30, 230, 34], [610, 30, 40]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } const size = Math.min(150, (w - 60) / n); [...text].forEach((ch, i) => paintHanzi(c, ch, w / 2 + (i - (n - 1) / 2) * size, h / 2, size * .95, '#3a2a5a')); }, 0, 1.12, -.01, -.12);
  return g;
}
/** The tower from outside, at this hour. */
function clocktower(at: number): THREE.Group {
  const g = new THREE.Group(); M(g, box(3.4, .4, 3), C.stone, 0, .2, 0); M(g, box(2.7, 6.4, 2.3), 0xc9a27c, 0, 3.4, 0); for (const y of [2.4, 6.5]) M(g, box(2.95, .18, 2.55), C.wood, 0, y, 0); for (const s of [-1, 1]) M(g, box(.2, 6.3, .2), C.verm, s * 1.3, 3.4, 1.12);
  M(g, box(1, 1.7, .1), C.dark, 0, 1.25, 1.18); M(g, box(.84, 1.56, .08), C.verm, 0, 1.2, 1.24); M(g, ball(.06, 8), C.gold, .28, 1.2, 1.32);
  M(g, tube(1.2, 1.2, .16, 40), BRASS, 0, 4.4, 1.2, Math.PI / 2); M(g, geo('towerface', () => new THREE.CircleGeometry(1.1, 44)), mat(0xffffff, { k: `dial${at}:0`, map: face({ time: [at, 0] }), glow: .001 }), 0, 4.4, 1.3).castShadow = false;
  M(g, roofGeo(3.6, 3.6, 1.6), 0x2b6f68, 0, 6.7, 0, 0, Math.PI / 2); M(g, box(3.9, .14, .18), C.gold, 0, 8.3, 0); return g;
}
const MADE: Record<string, () => THREE.Group> = {
  dayview: () => view(true), nightview: () => view(false), cakewhole: () => cake(1), cakehalf: () => cake(.5), cakegone: () => cake(0),
  clocktower: () => clocktower(0), clocktowerday: () => clocktower(3),
  ringer() {
    const g = new THREE.Group(); M(g, tube(.7, .7, .1, 24), C.wood, 0, .8, 0); M(g, tube(.1, .3, .8, 12), C.dark, 0, .4, 0); M(g, box(.9, .16, .62), 0x2a2434, 0, .93, 0); M(g, geo('ringer', () => new THREE.CylinderGeometry(.26, .46, .4, 4)), 0x2a2434, 0, 1.18, 0, 0, Math.PI / 4);
    M(g, tube(.2, .2, .05, 22), BRASS, 0, 1.18, .28, 1.2); for (let i = 0; i < 9; i++) { const a = i * .6 - 2.2; M(g, ball(.028, 6), C.dark, Math.sin(a) * .14, 1.19 + Math.cos(a) * .13, .315 - Math.cos(a) * .05); }
    M(g, tube(.05, .05, .9, 10), 0x2a2434, 0, 1.52, 0, 0, 0, Math.PI / 2); for (const s of [-1, 1]) { M(g, ball(.15, 14), 0x2a2434, s * .46, 1.46, 0, 0, 0, 0, [1, 1, 1]); M(g, tube(.03, .03, .16, 6), BRASS, s * .16, 1.42, 0); } return g;
  },
};
/** The model of one of these things, or null when it is none. */
export function timepiece(what: string): THREE.Group | null {
  const time = /^dial(\d+):(\d+)$/.exec(what); if (time) return onStand(what, face({ time: [Number(time[1]), Number(time[2])] }), true);
  if (what.startsWith('span')) return onStand(what, face({ span: Number(what.slice(4)) }), false);
  return what.startsWith('glass') ? glasses(what.length - 5) : what.startsWith('page') ? page(what.slice(4)) : what.startsWith('week') ? week(what.slice(4)) : what.startsWith('slip') ? slip(what.slice(4)) : MADE[what]?.() ?? null;
}
/** The digits of these names say what they show, and do not tell copies apart. */
export const counted = (what: string): boolean => /^(dial|span|page)\d/.test(what);

/** A toothed wheel that stands upright. */
function wheel(r: number, teeth: number, color: number): THREE.Group {
  const g = new THREE.Group(); M(g, ring(r, r * .13, 40), color, 0, 0, 0); for (let i = 0; i < teeth; i++) { const a = i / teeth * 6.283; M(g, box(r * .16, r * .2, r * .2), color, Math.sin(a) * r * 1.15, Math.cos(a) * r * 1.15, 0, 0, 0, -a); }
  for (let i = 0; i < 3; i++) M(g, box(r * 1.9, r * .12, r * .12), color, 0, 0, 0, 0, 0, i * Math.PI / 3); M(g, tube(r * .22, r * .22, r * .34, 16), C.dark, 0, 0, 0, Math.PI / 2); return g;
}
/** The room behind the great face. Its wheels, its pendulum and its hands move only while the clock runs: userData.run(t, minutes past zero, or null while it stands). */
export function clockroom(): THREE.Group {
  const root = new THREE.Group(), map = canvasTex(1024, 1024, c => { for (let i = 0; i < 26; i++) { c.fillStyle = ['#a9805a', '#b08862', '#a27850', '#b68e68'][i * 7 % 4]; c.fillRect(0, i * 40, 1024, 40); c.fillStyle = 'rgba(60,34,24,.45)'; c.fillRect(0, i * 40, 1024, 3); for (let k = 0; k < 4; k++) c.fillRect((i * 173 + k * 290) % 1024, i * 40, 4, 40); } });
  M(root, geo('fairground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: 'clockfloor', map }), 0, 0, 0, -Math.PI / 2).castShadow = false; M(root, geo('mplain', () => new THREE.CircleGeometry(95, 40)), 0x2e2a40, 0, -.05, 0, -Math.PI / 2).castShadow = false;
  const wall = 0xc7a98a, low = 0x7a5a4a; M(root, box(23, 11, .3), wall, 0, 5.5, -9.8); M(root, box(23, 1.4, .1), low, 0, .7, -9.6); for (const s of [-1, 1]) { M(root, box(.3, 11, 20), wall, s * 11.3, 5.5, 0); M(root, box(.1, 1.4, 20), low, s * 11.1, .7, 0); for (const z of [-9.4, -3, 3.4]) M(root, box(.3, 11, .4), C.dark, s * 11, 5.5, z); }
  M(root, box(23, .2, 21), 0x4a342c, 0, 8.75, .5).castShadow = false; for (const z of [-7, -1.5, 4]) M(root, box(22.6, .4, .4), C.dark, 0, 8.4, z);
  // The great face, lit from behind.
  const F = G(root, 0, 4.3, -9.5); M(F, tube(3, 3, .3, 56), C.wood, 0, 0, -.1, Math.PI / 2); M(F, ring(2.85, .14, 56), BRASS, 0, 0, .1); const dial = M(F, geo('greatface', () => new THREE.CircleGeometry(2.74, 56)), new THREE.MeshBasicMaterial({ map: face({}), fog: false }), 0, 0, .1); dial.castShadow = false;
  const short = live(G(F, 0, 0, .2)) as THREE.Group, long = live(G(F, 0, 0, .28)) as THREE.Group; M(short, box(.32, 1.3, .06), 0x7a1220, 0, .55, 0); M(long, box(.16, 2.1, .06), 0xe0402a, 0, .95, 0); M(long, tube(.2, .2, .08, 20), C.dark, 0, 0, .02, Math.PI / 2);
  // Wheels on both sides of it, each turned by the one before.
  const wheels = ([[-4.7, 5.6, 1.35, 16, BRASS, 1], [-6.9, 4.3, .95, 12, IRON, -1.42], [-5.4, 2.9, .75, 10, 0xb9603a, -1.8], [4.7, 5.6, 1.35, 16, BRASS, -1], [6.9, 4.4, .95, 12, IRON, 1.42], [5.3, 2.8, .8, 10, 0xb9603a, 1.7]] as const).map(([x, y, r, n, col, v]) => { const o = live(wheel(r, n, col)); o.userData.live = false; bake(o); live(o); o.position.set(x, y, -9.15); root.add(o); return { o, v }; });
  const swing = live(G(root, -8.6, 7.4, -9)) as THREE.Group; M(swing, box(.08, 4.2, .06), BRASS, 0, -2.1, 0); M(swing, tube(.55, .55, .14, 30), BRASS, 0, -4.3, 0, Math.PI / 2); M(swing, tube(.34, .34, .18, 24), C.verm, 0, -4.3, 0, Math.PI / 2);
  // The keeper's bench, with small clocks and tools, and shelves of clocks along the walls.
  M(root, box(2.6, .14, 1.1), 0xb9793e, 8.4, 1, -7.6); for (const x of [7.3, 9.5]) M(root, box(.14, 1, .9), C.dark, x, .5, -7.6); for (const [x, r] of [[7.7, .26], [8.5, .34], [9.2, .22]]) { M(root, tube(r, r, .14, 22), BRASS, x, 1.12 + r, -7.6, Math.PI / 2); M(root, tube(r * .82, r * .82, .16, 22), PAPER, x, 1.12 + r, -7.59, Math.PI / 2); M(root, box(.03, r * .6, .02), C.dark, x, 1.12 + r * 1.3, -7.5); }
  for (const s of [-1, 1]) for (const z of [-5.2, -1.4]) { M(root, box(.7, .1, 2.6), C.wood, s * 10.7, 2.4, z); for (const [d, r, col] of [[-.8, .3, BRASS], [0, .38, C.verm], [.8, .28, C.jade]]) { M(root, tube(r, r, .2, 22), col, s * 10.7, 2.45 + r, z + d, 0, 0, Math.PI / 2); M(root, tube(r * .8, r * .8, .24, 22), PAPER, s * 10.7, 2.45 + r, z + d, 0, 0, Math.PI / 2); } }
  M(root, tube(.4, .5, 1.2, 14), C.wood, 5.9, .6, -7.4); M(root, ring(.36, .07, 24), BRASS, 5.9, 1.62, -7.4); M(root, box(.1, .5, .1), BRASS, 5.9, 1.3, -7.4); // the key that winds the clock, where the tree of the meadow stands
  root.userData.run = (t: number, past: number | null): void => {
    const on = past !== null, m = past ?? 0; short.rotation.z = -m / 60 * Math.PI / 6; long.rotation.z = -m * Math.PI / 30;
    for (const { o, v } of wheels) if (on) o.rotation.z = t * .5 * v; swing.rotation.z = on ? Math.sin(t * 2.6) * .2 : 0;
  };
  return bake(root);
}
