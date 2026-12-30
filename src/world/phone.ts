// The things of Stage 17 (design/stage-17-plan.md): photographs that tell who is who, what one travels in, a room, and a telephone at both ends of the line.
// The meadow's own code (src/world/picnic.ts) puts all of it out.
import * as THREE from 'three';
import { C, G, M, ball, box, canvasTex, cone, geo, mat, pill, ring, roofGeo, tube } from './models';

/** photo: who is on it, from left to right: m a man, w a woman, b a boy, g a girl. A capital has the gold ring around them: that is the one it is about. A + is a heart.
 *  taxi, train: to travel in. room: with a bed; roomcat with a cat on it, roombook with books. booth: a telephone box in another town. riverview: a window over the river, with lights far off. */
export type Wired = `photo${string}` | `${'taxi' | 'train' | 'room' | 'roomcat' | 'roombook'}${'' | 1 | 2 | 3}` | 'booth' | 'riverview';

const GOLD = '#ffb300', YELLOW = 0xffc62e, GLASS = 0xbfe8ff, WALL = 0xf3dcb2;
const FIGURE: Record<string, { tall: number; coat: string; hair: string; long: boolean }> = { m: { tall: 1, coat: '#2f5f94', hair: '#2a1a24', long: false }, w: { tall: .95, coat: '#c8405a', hair: '#3a2030', long: true }, b: { tall: .6, coat: '#2f9a76', hair: '#2a1a24', long: false }, g: { tall: .6, coat: '#f08a2a', hair: '#3a2030', long: true } };

/** Somebody on a photograph, standing on the line y. */
function someone(c: CanvasRenderingContext2D, who: string, x: number, y: number, big: number): void {
  const f = FIGURE[who.toLowerCase()], u = big * f.tall, head = u * .19 + big * .02, hy = y - u * .76, marked = who !== who.toLowerCase();
  if (marked) { c.beginPath(); c.ellipse(x, y - u * .5, u * .33 + 14, u * .55 + 14, 0, 0, 7); c.fillStyle = '#fff3b8'; c.fill(); c.strokeStyle = '#7a4a00'; c.lineWidth = 24; c.stroke(); c.strokeStyle = GOLD; c.lineWidth = 17; c.stroke(); }
  c.globalAlpha = marked ? 1 : .55;
  c.fillStyle = f.hair; if (f.long) { c.beginPath(); c.roundRect(x - head * 1.2, hy - head, head * 2.4, head * 2.7, head); c.fill(); }
  c.fillStyle = f.coat; c.beginPath(); if (f.long) { c.moveTo(x - u * .1, y - u * .58); c.lineTo(x + u * .1, y - u * .58); c.lineTo(x + u * .24, y); c.lineTo(x - u * .24, y); } else { c.roundRect(x - u * .17, y - u * .58, u * .34, u * .4, u * .08); c.rect(x - u * .14, y - u * .22, u * .11, u * .22); c.rect(x + u * .03, y - u * .22, u * .11, u * .22); } c.fill();
  c.fillStyle = '#f8cfa6'; c.beginPath(); c.arc(x, hy, head, 0, 7); c.fill();
  c.fillStyle = f.hair; c.beginPath(); c.arc(x, hy, head * 1.08, Math.PI * 1.03, Math.PI * 1.97); c.closePath(); c.fill();
  c.fillStyle = '#2a1a24'; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * head * .36, hy + head * .18, head * .11, 0, 7); c.fill(); }
  c.strokeStyle = '#a93a34'; c.lineWidth = 4; c.beginPath(); c.arc(x, hy + head * .4, head * .3, .3, 2.84); c.stroke(); c.globalAlpha = 1;
}
function photo(code: string): THREE.Group {
  const g = new THREE.Group(), y = 1.62; for (const s of [-1, 1]) M(g, tube(.05, .06, 1.7, 8), C.wood, s * .6, .85, -.1); M(g, box(2.1, 1.86, .1), C.wood, 0, y, -.04); M(g, box(1.96, 1.72, .1), 0xfffaf0, 0, y, .02);
  const map = canvasTex(480, 416, (c, w, h) => {
    c.fillStyle = '#cdeaf6'; c.fillRect(0, 0, w, h); c.fillStyle = '#a9d08a'; c.fillRect(0, h * .74, w, h); c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(w * .87, 54, 26, 0, 7); c.fill();
    const all = [...code].filter(k => k !== '+'), gap = Math.min(170, 400 / all.length); [...all.keys()].sort((a, b) => Number(all[a] === all[a].toLowerCase()) - Number(all[b] === all[b].toLowerCase())).reverse().forEach(i => someone(c, all[i], w / 2 + (i - (all.length - 1) / 2) * gap, h - 34, all.length > 2 ? 262 : 292));
    if (code.includes('+')) { const x = w / 2, u = 92; c.fillStyle = '#e8324a'; c.beginPath(); c.moveTo(x, u + 36); c.bezierCurveTo(x - 66, u - 8, x - 34, u - 52, x, u - 18); c.bezierCurveTo(x + 34, u - 52, x + 66, u - 8, x, u + 36); c.fill(); }
  });
  M(g, geo('photo', () => new THREE.PlaneGeometry(1.8, 1.56)), mat(0xffffff, { k: 'photo' + code, map }), 0, y, .08).castShadow = false; return g;
}
function wheels(g: THREE.Object3D, xs: number[], r: number, z: number): void { for (const x of xs) for (const s of [-1, 1]) { M(g, tube(r, r, .18, 22), C.ink, x, r, s * z, Math.PI / 2); M(g, tube(r * .5, r * .5, .2, 16), 0xd9d6e0, x, r, s * z, Math.PI / 2); } }
/** A room with its front wall taken away. */
function room(what: string): THREE.Group {
  const g = new THREE.Group(); M(g, box(2.3, .12, 1.4), 0xb9793e, 0, .06, 0); M(g, box(2.3, 1.75, .1), WALL, 0, .95, -.66); for (const s of [-1, 1]) M(g, box(.1, 1.75, 1.4), 0xe2c592, s * 1.12, .95, 0); M(g, box(2.44, .12, 1.5), C.verm, 0, 1.86, 0);
  M(g, box(.62, .56, .06), mat(0x8fd8ff, { glow: .6 }), -.55, 1.24, -.6); M(g, box(.05, .56, .08), C.wood, -.55, 1.24, -.59); M(g, box(.62, .05, .08), C.wood, -.55, 1.24, -.59);
  M(g, box(1.3, .24, .8), C.wood, .34, .28, -.12); M(g, box(1.24, .14, .76), 0x5f8fd0, .34, .45, -.12); M(g, box(.3, .14, .6), 0xffffff, .82, .56, -.12); M(g, box(.08, .6, .84), C.wood, 1.02, .46, -.12);
  if (what === 'roomcat') { const cat = G(g, .1, .52, .12), fur = 0xf0a040; M(cat, ball(.27, 16), fur, 0, .2, 0, 0, 0, 0, [1.25, .85, .85]); M(cat, ball(.2, 16), fur, -.3, .43, .06); for (const s of [-1, 1]) { M(cat, cone(.07, .15, 8), fur, -.3 + s * .11, .62, .06); M(cat, ball(.03, 8), C.ink, -.3 + s * .075, .46, .25); } M(cat, ball(.03, 8), 0xd8566a, -.3, .4, .27); M(cat, pill(.045, .32), fur, .36, .4, -.02, 0, 0, -.5); }
  if (what === 'roombook') { const cols = [C.verm, 0x2f9a76, C.gold, 0x4a5fb0, 0xf28fae]; for (let i = 0; i < 5; i++) { M(g, box(.56, .1, .4), cols[i], .1 + (i % 2) * .06, .58 + i * .105, .08, 0, i * .12 - .2); M(g, box(.5, .07, .42), 0xfffaf0, .1 + (i % 2) * .06, .58 + i * .105, .095, 0, i * .12 - .2); } for (let i = 0; i < 3; i++) M(g, box(.36, .08, .28), cols[(i + 2) % 5], -.72, .17 + i * .085, .3, 0, i * .3); }
  return g;
}
const MADE: Record<string, () => THREE.Group> = {
  taxi() {
    const g = new THREE.Group(); M(g, box(2.5, .5, 1.15), YELLOW, 0, .58, 0); M(g, box(1.45, .52, 1.02), YELLOW, -.08, 1.06, 0); for (const s of [-1, 1]) { for (const x of [-.42, .27]) M(g, box(.56, .36, .04), GLASS, x, 1.07, s * .52); for (let i = 0; i < 12; i++) M(g, box(.1, .1, .03), i % 2 ? C.ink : 0xffffff, -1.1 + i * .2, .62, s * .585); M(g, ball(.1, 12), mat(0xfff3c8, { glow: .9 }), 1.25, .62, s * .38); M(g, box(.05, .12, .2), C.verm, -1.26, .62, s * .4); }
    M(g, box(.04, .38, .86), GLASS, .66, 1.07, 0); wheels(g, [-.76, .76], .29, .54); M(g, box(.8, .3, .26), mat(0xfff8e6, { glow: .7 }), -.08, 1.48, 0);
    M(g, geo('taxisign', () => new THREE.PlaneGeometry(.76, .27)), mat(0xffffff, { k: 'taxisign', map: canvasTex(228, 81, (c, w, h) => { c.fillStyle = '#fff8e6'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a0c16'; c.font = '800 60px "Be Vietnam Pro","Segoe UI",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TAXI', w / 2, h / 2 + 4); }) }), -.08, 1.48, .14).castShadow = false; return g;
  },
  train() {
    const g = new THREE.Group(); for (const s of [-1, 1]) M(g, box(2.7, .06, .08), 0x6f6a86, 0, .03, s * .4); for (let i = 0; i < 7; i++) M(g, box(.14, .05, 1.1), C.wood, -1.2 + i * .4, .02, 0);
    M(g, box(2.4, .22, .9), C.dark, 0, .5, 0); M(g, tube(.4, .4, 1.4, 24), 0x2f7a5a, .42, .98, 0, 0, 0, Math.PI / 2); for (const x of [.1, .75]) M(g, tube(.42, .42, .06, 24), C.gold, x, .98, 0, 0, 0, Math.PI / 2); M(g, box(.86, 1.05, .92), C.verm, -.72, 1.12, 0); M(g, box(1.04, .1, 1.08), C.dark, -.72, 1.68, 0); for (const s of [-1, 1]) M(g, box(.44, .38, .04), GLASS, -.72, 1.28, s * .47);
    M(g, tube(.13, .1, .42, 14), C.dark, .85, 1.53, 0); M(g, ball(.13, 12), mat(0xfff3c8, { glow: 1 }), 1.14, 1.08, 0); for (const [x, y, r] of [[.7, 1.92, .15], [.42, 2.08, .2], [.05, 2.2, .24]]) M(g, ball(r, 12), 0xf4f1fa, x, y, 0); wheels(g, [-.76, 0, .76], .25, .42); return g;
  },
  room: () => room('room'), roomcat: () => room('roomcat'), roombook: () => room('roombook'),
  booth() {
    const g = new THREE.Group(), red = 0xc8324a; M(g, box(1.7, .14, 1.5), C.stone, 0, .07, 0); for (const x of [-.74, .74]) for (const z of [-.64, .64]) M(g, box(.13, 2.7, .13), red, x, 1.45, z); M(g, box(1.5, 2.6, .07), 0x8a2434, 0, 1.45, -.66); for (const s of [-1, 1]) for (const y of [.5, 1.25, 2]) M(g, box(.05, .06, 1.3), red, s * .74, y, 0);
    M(g, box(1.72, .34, 1.52), red, 0, 2.9, 0); M(g, roofGeo(2, 1.8, .5), 0x8a2434, 0, 3.06, 0); M(g, box(1.2, .2, .04), mat(0xffe9a8, { glow: 1 }), 0, 2.9, .78); M(g, ball(.14, 14), mat(0xfff0bd, { glow: 1 }), 0, 2.62, 0);
    M(g, box(.5, .66, .2), 0x2a2434, .38, 1.5, -.54); M(g, tube(.13, .13, .05, 18), 0xd9a441, .38, 1.42, -.42, Math.PI / 2); return g;
  },
  riverview() {
    const g = new THREE.Group(), y = 2.2; M(g, box(3.3, 2.4, .14), C.wood, 0, y, 0); for (const s of [-1, 1]) M(g, tube(.07, .08, 1.2, 8), C.wood, s * 1.3, .6, 0);
    M(g, geo('riverview', () => new THREE.PlaneGeometry(3.04, 2.14)), mat(0xffffff, { k: 'riverview', glow: .001, map: canvasTex(760, 535, (c, w, h) => {
      const sky = c.createLinearGradient(0, 0, 0, 260); sky.addColorStop(0, '#1d2550'); sky.addColorStop(1, '#6a5a9a'); c.fillStyle = sky; c.fillRect(0, 0, w, h); c.fillStyle = '#f7f2d8'; for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(i * 137 % w, i * 61 % 190, 1.6 + i % 3 * .7, 0, 7); c.fill(); }
      c.fillStyle = '#2a2a52'; c.beginPath(); c.moveTo(0, 250); c.quadraticCurveTo(170, 150, 350, 245); c.quadraticCurveTo(560, 140, w, 240); c.lineTo(w, 300); c.lineTo(0, 300); c.fill();
      c.fillStyle = '#243a5e'; c.fillRect(0, 262, w, h); c.fillStyle = '#4f83b0'; c.beginPath(); c.moveTo(350, 262); c.lineTo(420, 262); c.quadraticCurveTo(470, 340, 330, 400); c.quadraticCurveTo(250, 450, 300, h); c.lineTo(640, h); c.quadraticCurveTo(480, 440, 560, 370); c.quadraticCurveTo(610, 310, 420, 262); c.fill();
      for (const [x, v, r] of [[388, 268, 8], [418, 284, 11], [462, 300, 14], [404, 322, 17], [498, 344, 21], [386, 384, 25], [508, 424, 31]]) { const glow = c.createRadialGradient(x, v, 1, x, v, r * 3.4); glow.addColorStop(0, 'rgba(255,190,80,.95)'); glow.addColorStop(1, 'rgba(255,150,50,0)'); c.fillStyle = glow; c.fillRect(x - r * 4, v - r * 4, r * 8, r * 8); c.fillStyle = '#ff7a2a'; c.beginPath(); c.ellipse(x, v, r * .85, r, 0, 0, 7); c.fill(); c.fillStyle = '#ffe9a0'; c.beginPath(); c.ellipse(x, v, r * .42, r * .6, 0, 0, 7); c.fill(); }
    }) }), 0, y, .09).castShadow = false; for (const s of [-1, 1]) M(g, box(.08, 2.14, .08), C.wood, s * .76, y, .12); M(g, box(3.5, .12, .4), C.wood, 0, y - 1.22, .1); return g;
  },
};
/** The model of one of these things, or null when it is none. */
export const wired = (what: string): THREE.Group | null => what.startsWith('photo') ? photo(what.slice(5)) : MADE[what]?.() ?? null;
/** The receiver of a telephone, as it is held to an ear. */
export function handset(): THREE.Group {
  const g = new THREE.Group(), dark = 0x2a2434; M(g, pill(.045, .34), dark, -.05, 0, 0); for (const s of [-1, 1]) M(g, ball(.095, 12), dark, .01, s * .2, .02, 0, 0, 0, [.8, .7, 1]); M(g, ring(.07, .018, 14), 0xd9a441, .05, .2, .02, 0, Math.PI / 2); return g;
}
