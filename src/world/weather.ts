// What stands by the well in Stage 63 (design/stage-63-plan.md): two weather stations that share one record, their thermometers and graphs, and a shirt that has hung dry for a month.
// The square itself is the one of Stage 53 (src/world/portrait.ts). The meadow's own code (src/world/picnic.ts) puts these things out.
import * as THREE from 'three';
import { board } from './airport';
import { front, guess } from './inn';
import { live, pack, sheet, text } from './journey';
import { bob, dot } from './lastbus';
import { C, G, M, bake, ball, box, cone, ring, tube } from './models';
import { ground, table, tick } from './office';
import { kid, line } from './tally';

/** Which day a report is for, and whether it is above or below zero. */
type Report = 'todayup' | 'todaydown' | 'morup' | 'mordown';
/** Where a graph's report belongs: the north or the south station, below or above the line. */
type Curve = 'northlow' | 'northhigh' | 'southlow' | 'southhigh';
/** climate: a map with sun and rain. indoor: a thermometer in a room. airtemp: yesterday and today, outdoors. degree: thirty degrees on a big glass. subzero: a snowy night at minus ten. chill: somebody who puts on more clothes. heat: somebody who drinks water in the sun. spare: a jar with a question mark, which nobody speaks of.
 *  frigid: deep winter in the north. warm: spring. cooling: a sudden cold evening. lower: much lower than yesterday. below: a line under zero. above: a summer above the others. fall: a few steps down.
 *  decline: tomorrow lower by day. cloud: white clouds. sun: a park in the sun. blow: a tree in the wind. cool: a cup that has gone cold. dry: a dry shirt on the line. wet: a wet one.
 *  q…, l…: a report, or a graph, that is grey; and the same, sorted out.
 *  station: the station with its blue lamp. twin: two stations, one record. penguin: a paper penguin at the wrong station. slip: a weather slip in a sleeve. ink: one ink reservoir for both. */
export type WeatherProp = `wx${'climate' | 'indoor' | 'airtemp' | 'degree' | 'subzero' | 'chill' | 'heat' | 'spare' | 'frigid' | 'warm' | 'cooling' | 'lower' | 'below' | 'above' | 'fall'
  | 'decline' | 'cloud' | 'sun' | 'blow' | 'cool' | 'dry' | 'wet' | `${'q' | 'l'}${Report | Curve}` | 'station' | 'twin' | 'penguin' | 'slip' | 'ink'}`;

const WHITE = 0xffffff, WOODEN = 0xd0a874, GRASS = 0x9fc88a, RED = 0xe0523a, BLUE = 0x2f78c4, GREEN = 0x3f9a62, YOLK = 0xf6c62c, STEEL = 0xb8c2cc, BLACK = 0x3a2430, BROWN = 0x5a3424, PLUM = 0x8a5fb0, TILE = 0xdfe4ea, SNOW = 0xf2f8ff, FLAT = 0xa8a4b0, NIGHT = 0x46587a;
type Ctx = CanvasRenderingContext2D;
const INK = '#3a2430', DOT = '#d8342b', SKY = '#2f78c4', LEAF = '#2f9a4a', DIM = '#8c8a98';
const fill = (c: Ctx, w: number, h: number, col: string): void => { c.fillStyle = col; c.fillRect(0, 0, w, h); };

/** A sun, painted. */
const sunny = (c: Ctx, x: number, y: number, r: number): void => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(c, '#f2a01c', r * .22, [x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35], [x + Math.cos(a) * r * 1.85, y + Math.sin(a) * r * 1.85]); } dot(c, x, y, r, '#ffc23a'); };
/** A cloud, painted. */
const puff = (c: Ctx, x: number, y: number, r: number, col = '#ffffff'): void => { for (const [dx, dy, k] of [[-1, .2, .75], [0, -.25, 1], [1, .15, .8], [0, .3, .9]] as const) dot(c, x + dx * r, y + dy * r, r * k, col); };
/** A thermometer, painted: how full, from 0 to 1, and in which colour. */
const gauge = (c: Ctx, x: number, y: number, h: number, part: number, col: string): void => { const w = h * .16; c.fillStyle = '#ffffff'; c.fillRect(x - w / 2, y, w, h * .8); dot(c, x, y + h * .85, w * .95, col); c.fillStyle = col; c.fillRect(x - w * .28, y + h * .8 * (1 - part), w * .56, h * .8 * part + h * .04); c.strokeStyle = INK; c.lineWidth = w * .1; c.strokeRect(x - w / 2, y, w, h * .8); };
/** An arrow from one point to another, painted. */
const dart = (c: Ctx, col: string, w: number, a: readonly [number, number], b: readonly [number, number]): void => { const k = Math.atan2(b[1] - a[1], b[0] - a[0]); line(c, col, w, [a[0], a[1]], [b[0], b[1]]); line(c, col, w, [b[0] - Math.cos(k - .7) * w * 2.6, b[1] - Math.sin(k - .7) * w * 2.6], [b[0], b[1]], [b[0] - Math.cos(k + .7) * w * 2.6, b[1] - Math.sin(k + .7) * w * 2.6]); };

/** A wide picture on a stand, on a patch of ground. */
const scene = (key: string, col: number, frame: number, draw: (c: Ctx, w: number, h: number) => void): THREE.Group => { const g = new THREE.Group(); ground(g, 2.9, 1.5, col); for (const s of [-1, 1]) M(g, tube(.05, .06, 1, 10), BROWN, s * .8, .6, -.3); board(g, key, 0, 1.75, -.3, 2.1, 1.55, frame, draw); return bake(g); };
/** A sheet on a line between two posts. */
const washing = (g: THREE.Group): void => { for (const s of [-1, 1]) M(g, tube(.05, .06, 2, 10), BROWN, s * 1.25, 1.1, 0); M(g, tube(.012, .012, 2.5, 6), C.dark, 0, 2.02, 0, 0, 0, Math.PI / 2); };
/** A shirt on the line. */
const shirt = (g: THREE.Object3D, col: number, x = 0): void => { M(g, box(.8, .85, .1), col, x, 1.45, 0); for (const s of [-1, 1]) { M(g, box(.3, .5, .09), col, x + s * .48, 1.66, 0, 0, 0, s * .55); M(g, box(.09, .14, .08), YOLK, x + s * .28, 1.98, .04); } M(g, cone(.16, .2, 3), WHITE, x, 1.82, .06, 0, 0, Math.PI); };

/** A report with a sign before the degrees, and the day it is for. lit: it is the one that was meant. */
function report(k: Report, lit: boolean): THREE.Group {
  const mor = k.startsWith('mor'), cold = k.endsWith('down');
  return scene(`vtwx${k}${lit}`, lit ? WOODEN : FLAT, lit ? C.gold : STEEL, (c, w, h) => {
    fill(c, w, h, lit ? '#fff6dc' : '#c8c5d0');
    text(c, mor ? '明天' : '今天', w * .27, h * .24, h * .2, lit ? INK : DIM);
    text(c, `${cold ? '−' : '+'}5°`, w * .3, h * .66, h * .3, lit ? cold ? SKY : DOT : DIM);
    if (lit) { if (cold) { puff(c, w * .74, h * .34, h * .13, '#cfe0f0'); for (let i = 0; i < 6; i++) dot(c, w * (.62 + i % 3 * .12), h * (.6 + i % 2 * .16), h * .028, '#7ab4e8'); } else sunny(c, w * .74, h * .46, h * .14); } else text(c, '?', w * .74, h * .52, h * .5, DIM);
  });
}
/** A graph of one station: the line of zero, and where the week runs. */
function curve(k: Curve, lit: boolean): THREE.Group {
  const north = k.startsWith('north'), under = k.endsWith('low');
  return scene(`vtwx${k}${lit}`, lit ? WOODEN : FLAT, lit ? C.gold : STEEL, (c, w, h) => {
    fill(c, w, h, lit ? '#fff6dc' : '#c8c5d0');
    text(c, north ? '北' : '南', w * .12, h * .17, h * .2, lit ? INK : DIM);
    line(c, lit ? INK : DIM, h * .03, [w * .08, h * .55], [w * .92, h * .55]); text(c, '0°', w * .88, h * .46, h * .13, lit ? INK : DIM);
    const y = under ? [.65, .72, .7, .82] : [.42, .32, .36, .2];
    if (lit) { line(c, under ? SKY : DOT, h * .05, ...y.map((v, i) => [w * (.2 + i * .2), h * v] as [number, number])); for (let i = 0; i < 4; i++) dot(c, w * (.2 + i * .2), h * y[i], h * .045, under ? SKY : DOT); }
    else text(c, '?', w * .5, h * .8, h * .3, DIM);
  });
}
/** A little weather station with a blue lamp. */
const hut = (g: THREE.Object3D, x: number, z: number, k = 1): void => { const b = G(g, x, .1, z) as THREE.Group; b.scale.setScalar(k); for (const s of [-1, 1]) M(b, tube(.05, .06, .8, 8), BROWN, s * .4, .4, 0); M(b, box(1.05, .8, .7), WHITE, 0, 1.2, 0); for (let i = 0; i < 3; i++) M(b, box(.8, .06, .02), STEEL, 0, .98 + i * .18, .36); M(b, box(1.2, .1, .85), RED, 0, 1.66, 0); M(b, tube(.02, .02, .5, 6), C.dark, -.35, 1.95, 0); M(b, cone(.1, .26, 4), YOLK, -.2, 2.18, 0, 0, 0, -Math.PI / 2); M(b, ball(.11, 12), 0x3aa0ff, .3, 1.82, 0); };

const MADE: Record<WeatherProp, () => THREE.Group> = {
  wxclimate: () => scene('vtwxclimate', TILE, C.gold, (c, w, h) => { fill(c, w, h, '#bfe4f5'); c.fillStyle = '#9fd08a'; c.beginPath(); c.ellipse(w * .5, h * .72, w * .42, h * .22, 0, 0, 7); c.fill(); sunny(c, w * .22, h * .25, h * .11); puff(c, w * .72, h * .25, h * .11, '#d7e2ee'); for (let i = 0; i < 4; i++) line(c, SKY, h * .022, [w * (.64 + i * .06), h * .42], [w * (.62 + i * .06), h * .52]); for (const x of [.3, .55, .72]) { line(c, '#5a3424', h * .025, [w * x, h * .75], [w * x, h * .62]); dot(c, w * x, h * .6, h * .075, LEAF); } }),
  wxindoor: () => scene('vtwxindoor', WOODEN, C.gold, (c, w, h) => { fill(c, w, h, '#fde2b8'); c.fillStyle = '#c99a62'; c.fillRect(0, h * .75, w, h * .25); c.fillStyle = '#e0523a'; c.fillRect(w * .08, h * .52, w * .34, h * .24); c.fillRect(w * .08, h * .34, w * .09, h * .2); c.fillRect(w * .33, h * .34, w * .09, h * .2); dot(c, w * .25, h * .42, h * .09, '#f0c49a'); gauge(c, w * .62, h * .14, h * .6, .55, DOT); text(c, '22°', w * .82, h * .36, h * .17, INK); }),
  wxairtemp: () => scene('vtwxairtemp', GRASS, C.gold, (c, w, h) => { fill(c, w, h, '#d9f0fa'); line(c, INK, h * .012, [w / 2, h * .06], [w / 2, h * .94]); gauge(c, w * .2, h * .12, h * .62, .72, DOT); text(c, '昨天', w * .24, h * .88, h * .13, INK); gauge(c, w * .72, h * .12, h * .62, .38, SKY); text(c, '今天', w * .76, h * .88, h * .13, INK); dart(c, SKY, h * .04, [w * .88, h * .3], [w * .88, h * .62]); }),
  wxdegree: () => scene('vtwxdegree', TILE, RED, (c, w, h) => { fill(c, w, h, '#fff0d8'); gauge(c, w * .22, h * .08, h * .76, .85, DOT); text(c, '30', w * .58, h * .46, h * .34, DOT); text(c, '℃', w * .82, h * .46, h * .24, INK); sunny(c, w * .8, h * .76, h * .07); }),
  wxsubzero: () => scene('vtwxsubzero', TILE, BLUE, (c, w, h) => { fill(c, w, h, '#31486e'); c.fillStyle = '#f2f8ff'; c.fillRect(0, h * .76, w, h * .24); c.fillStyle = '#7a4a34'; c.fillRect(w * .1, h * .45, w * .34, h * .34); c.fillStyle = '#f2f8ff'; c.beginPath(); c.moveTo(w * .06, h * .47); c.lineTo(w * .27, h * .22); c.lineTo(w * .48, h * .47); c.fill(); c.fillStyle = '#ffc23a'; c.fillRect(w * .2, h * .53, w * .09, h * .13); dot(c, w * .86, h * .18, h * .09, '#f6efb0'); for (let i = 0; i < 14; i++) dot(c, w * (i * .37 % 1), h * (i * .23 % .7), h * .016, '#ffffff'); text(c, '−10°', w * .72, h * .56, h * .2, '#ffffff'); }),
  wxchill() { const g = new THREE.Group(); ground(g, 2.9, 1.6, SNOW); const d = kid(g, -.3, .1, .1, PLUM, BLACK, [2.2, 2.2], 1.05); M(d, ring(.22, .08, 20), RED, 0, .98, 0, Math.PI / 2); M(d, ball(.24, 14), RED, 0, 1.58, -.02, 0, 0, 0, [1, .55, 1]); for (const x of [.65, 1.05]) M(g, box(.34, .5, .08), x > 1 ? GREEN : BLUE, x, .75, -.2); M(g, tube(.03, .03, 1.2, 8), BROWN, .85, .7, -.3); bake(g); const o = live(G(g)) as THREE.Group; for (let i = 0; i < 8; i++) M(o, ball(.05, 8), WHITE, -1.2 + i * .34, 1.7 + i * 3 % 5 * .2, .3); pack(o); g.userData.breathe = (t: number) => { o.position.y = -(t * .4 % .5); }; return g; },
  wxheat() { const g = new THREE.Group(); ground(g, 2.9, 1.6, 0xf2d28a); const d = kid(g, -.3, .1, .15, YOLK, BLACK, [2.6, .5], 1.05); d.rotation.y = .25; M(g, tube(.1, .09, .26, 14), 0x7cc4e8, .12, 1.2, .45, -.6); M(g, tube(.25, .25, .7, 18), 0x9ad8f5, .95, .46, .1); M(g, tube(.1, .14, .16, 12), BLUE, .95, .9, .1); const s = G(g, -.95, 2.3, -.3); M(s, ball(.3, 18), YOLK, 0, 0, 0); for (let i = 0; i < 8; i++) M(s, box(.22, .05, .05), 0xf2a01c, Math.cos(i * .785) * .46, Math.sin(i * .785) * .46, 0, 0, 0, i * .785); return bake(g); },
  wxspare() { const g = new THREE.Group(); ground(g, 2.4, 1.4, FLAT); M(g, tube(.42, .42, .95, 24), 0xbfe8dc, 0, .62, 0); M(g, tube(.3, .3, .12, 20), BROWN, 0, 1.15, 0); guess(g, 0, .62); return bake(g); },
  wxfrigid: () => scene('vtwxfrigid', SNOW, BLUE, (c, w, h) => { fill(c, w, h, '#a9c8e8'); c.fillStyle = '#f2f8ff'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * .7); c.lineTo(w * .3, h * .35); c.lineTo(w * .55, h * .7); c.lineTo(w * .75, h * .45); c.lineTo(w, h * .7); c.lineTo(w, h); c.fill(); text(c, '北方', w * .24, h * .18, h * .17, INK); dot(c, w * .72, h * .66, h * .12, '#f0c49a'); c.fillStyle = '#8a2a3a'; c.fillRect(w * .62, h * .76, w * .2, h * .2); c.fillStyle = '#e0523a'; c.fillRect(w * .64, h * .73, w * .16, h * .05); for (let i = 0; i < 16; i++) dot(c, w * (i * .31 % 1), h * (i * .17 % .9), h * .017, '#ffffff'); }),
  wxwarm: () => scene('vtwxwarm', GRASS, C.gold, (c, w, h) => { fill(c, w, h, '#ffefc8'); c.fillStyle = '#9fd08a'; c.fillRect(0, h * .72, w, h * .28); sunny(c, w * .2, h * .24, h * .11); for (let i = 0; i < 7; i++) { const x = w * (.1 + i * .13), y = h * (.82 + i % 2 * .08); for (let k = 0; k < 5; k++) dot(c, x + Math.cos(k * 1.26) * h * .035, y + Math.sin(k * 1.26) * h * .035, h * .03, i % 2 ? '#ff8aa0' : '#ffffff'); dot(c, x, y, h * .022, '#ffc23a'); } line(c, '#5a3424', h * .04, [w * .72, h * .74], [w * .72, h * .45]); dot(c, w * .72, h * .38, h * .18, '#ffb0c0'); }),
  wxcooling: () => scene('vtwxcooling', TILE, PLUM, (c, w, h) => { fill(c, w, h, '#584a84'); dot(c, w * .8, h * .2, h * .1, '#f6efb0'); dot(c, w * .76, h * .17, h * .09, '#584a84'); gauge(c, w * .22, h * .1, h * .66, .3, '#7ab4e8'); dart(c, '#7ab4e8', h * .06, [w * .45, h * .22], [w * .62, h * .7]); text(c, '晚上', w * .78, h * .8, h * .14, '#ffffff'); }),
  wxlower: () => scene('vtwxlower', GRASS, C.gold, (c, w, h) => { fill(c, w, h, '#fff6dc'); line(c, INK, h * .025, [w * .08, h * .82], [w * .92, h * .82]); c.fillStyle = DOT; c.fillRect(w * .18, h * .2, w * .2, h * .62); c.fillStyle = SKY; c.fillRect(w * .6, h * .66, w * .2, h * .16); text(c, '昨天', w * .28, h * .92, h * .1, INK); text(c, '今天', w * .7, h * .92, h * .1, INK); dart(c, SKY, h * .035, [w * .48, h * .24], [w * .66, h * .56]); }),
  wxbelow: () => scene('vtwxbelow', TILE, BLUE, (c, w, h) => { fill(c, w, h, '#e8f4ff'); line(c, INK, h * .035, [w * .08, h * .4], [w * .92, h * .4]); text(c, '0°', w * .14, h * .26, h * .17, INK); line(c, SKY, h * .05, [w * .18, h * .62], [w * .4, h * .72], [w * .62, h * .66], [w * .84, h * .82]); for (const [x, y] of [[.18, .62], [.4, .72], [.62, .66], [.84, .82]]) dot(c, w * x, h * y, h * .05, SKY); }),
  wxabove: () => scene('vtwxabove', WOODEN, RED, (c, w, h) => { fill(c, w, h, '#fff0d8'); line(c, DIM, h * .03, [w * .08, h * .68], [w * .35, h * .6], [w * .65, h * .66], [w * .92, h * .62]); text(c, '往年', w * .84, h * .8, h * .12, DIM); line(c, DOT, h * .055, [w * .08, h * .5], [w * .35, h * .36], [w * .65, h * .24], [w * .92, h * .16]); text(c, '今年', w * .2, h * .25, h * .14, DOT); sunny(c, w * .46, h * .86, h * .06); }),
  wxfall: () => scene('vtwxfall', TILE, C.gold, (c, w, h) => { fill(c, w, h, '#eaf4fb'); ['8°', '5°', '2°'].forEach((n, i) => { c.fillStyle = ['#f2a01c', '#7ab4e8', '#2f78c4'][i]; c.fillRect(w * (.08 + i * .3), h * (.3 + i * .2), w * .24, h * (.64 - i * .2)); text(c, n, w * (.2 + i * .3), h * (.18 + i * .2), h * .14, INK); }); dart(c, DOT, h * .03, [w * .4, h * .12], [w * .88, h * .46]); }),
  wxdecline: () => scene('vtwxdecline', GRASS, C.gold, (c, w, h) => { fill(c, w, h, '#fff6dc'); text(c, '明天', w * .2, h * .18, h * .16, INK); sunny(c, w * .78, h * .2, h * .09); line(c, DOT, h * .045, [w * .1, h * .4], [w * .38, h * .46], [w * .64, h * .66]); dart(c, DOT, h * .045, [w * .64, h * .66], [w * .9, h * .84]); }),
  wxcloud: () => scene('vtwxcloud', GRASS, BLUE, (c, w, h) => { fill(c, w, h, '#7cc4f0'); puff(c, w * .32, h * .36, h * .17); puff(c, w * .7, h * .58, h * .14); puff(c, w * .72, h * .2, h * .08); c.fillStyle = '#5cb87a'; c.fillRect(0, h * .86, w, h * .14); }),
  wxsun: () => scene('vtwxsun', GRASS, C.gold, (c, w, h) => { fill(c, w, h, '#bfe8fa'); c.fillStyle = '#7cc47a'; c.fillRect(0, h * .68, w, h * .32); sunny(c, w * .76, h * .24, h * .13); line(c, '#5a3424', h * .05, [w * .18, h * .74], [w * .18, h * .45]); dot(c, w * .18, h * .4, h * .17, LEAF); for (const [x, col] of [[.46, '#e0523a'], [.62, '#8a5fb0']] as const) { dot(c, w * x, h * .66, h * .06, '#f0c49a'); c.fillStyle = col; c.fillRect(w * x - h * .06, h * .72, h * .12, h * .18); } }),
  wxblow() { const g = new THREE.Group(); ground(g, 3.1, 1.6, GRASS); const t = G(g, -.6, .1, -.2); M(t, tube(.11, .15, 1.3, 12), BROWN, .12, .65, 0, 0, 0, -.2); M(t, ball(.55, 18), GREEN, .45, 1.55, 0, 0, 0, -.3, [1.4, .85, 1]); const d = kid(g, .8, .1, .2, RED, BLACK, [2.2, .4], .9); d.rotation.z = -.14; bake(g); const o = live(G(g)) as THREE.Group; for (let i = 0; i < 4; i++) M(o, box(.5, .035, .03), WHITE, -1.1 + i * .55, .9 + i % 2 * .5 + i * .1, .55); for (let i = 0; i < 3; i++) M(o, cone(.07, .18, 4), GREEN, -.5 + i * .6, 1.9 - i * .2, .6, 0, 0, -1.4); pack(o); g.userData.breathe = (u: number) => { o.position.x = u * .9 % .5; }; return g; },
  wxcool() { const g = new THREE.Group(); ground(g, 2.7, 1.5, WOODEN); table(g, 0, 0, 1.6, .9, .6); M(g, tube(.3, .24, .52, 24), 0xbfe0f5, -.3, 1, .05); M(g, tube(.26, .26, .03, 24), 0x7cc4e8, -.3, 1.22, .05); M(g, ring(.13, .04, 16), 0xbfe0f5, .03, 1, .05); M(g, tube(.14, .2, .5, 20), RED, .55, 1, -.05); M(g, box(.09, .09, .3), RED, .55, 1.16, .2); for (const [x, y] of [[-.42, 1.14], [-.2, 1.1]]) M(g, box(.12, .12, .12), SNOW, x, y, .06, .4, .6); return bake(g); },
  wxdry() { const g = new THREE.Group(); ground(g, 3.1, 1.5, GRASS); washing(g); shirt(g, BLUE); bake(g); const t = tick(g, .95, 2.45, 0, .7); return bob(g, t, 2.45); },
  wxwet() { const g = new THREE.Group(); ground(g, 3.1, 1.5, GRASS); washing(g); shirt(g, 0x2a5a88); M(g, tube(.55, .6, .02, 24), 0x7cc4e8, 0, .12, .1, 0, 0, 0, [1.3, 1, .6]); bake(g); const o = live(G(g)) as THREE.Group; for (let i = 0; i < 4; i++) M(o, ball(.05, 8), 0x7cc4e8, -.33 + i * .22, .92 - i % 2 * .2, .12); pack(o); g.userData.breathe = (t: number) => { o.position.y = -(t * .7 % .45); }; return g; },
  wxqtodayup: () => report('todayup', false), wxqtodaydown: () => report('todaydown', false), wxqmorup: () => report('morup', false), wxqmordown: () => report('mordown', false), wxltodayup: () => report('todayup', true), wxltodaydown: () => report('todaydown', true), wxlmorup: () => report('morup', true), wxlmordown: () => report('mordown', true),
  wxqnorthlow: () => curve('northlow', false), wxqnorthhigh: () => curve('northhigh', false), wxqsouthlow: () => curve('southlow', false), wxqsouthhigh: () => curve('southhigh', false), wxlnorthlow: () => curve('northlow', true), wxlnorthhigh: () => curve('northhigh', true), wxlsouthlow: () => curve('southlow', true), wxlsouthhigh: () => curve('southhigh', true),
  wxstation() { const g = new THREE.Group(); ground(g, 2.6, 1.6, GRASS); hut(g, 0, -.1, 1.15); return bake(g); },
  wxtwin() { const g = new THREE.Group(); ground(g, 3.5, 1.7, GRASS); hut(g, -1.05, -.2); hut(g, 1.05, -.2); sheet(g, 'vtwxsame', 1, .8, (c, w, h) => { fill(c, w, h, '#fff6dc'); for (let i = 0; i < 4; i++) line(c, INK, h * .05, [w * .15, h * (.2 + i * .2)], [w * .85, h * (.2 + i * .2)]); text(c, '=', w * .5, h * .5, h * .8, DOT); }, 0, 1.3, .3); return bake(g); },
  wxpenguin() { const g = new THREE.Group(); ground(g, 2.6, 1.6, SNOW); M(g, ball(.45, 20), BLACK, 0, .7, 0, 0, 0, 0, [1, 1.35, .9]); M(g, ball(.34, 18), WHITE, 0, .62, .19, 0, 0, 0, [1, 1.3, .7]); M(g, ball(.3, 18), BLACK, 0, 1.45, 0); for (const s of [-1, 1]) { M(g, ball(.075, 10), WHITE, s * .11, 1.5, .26); M(g, ball(.035, 8), BLACK, s * .11, 1.5, .33); M(g, box(.14, .55, .1), BLACK, s * .48, .72, 0, 0, 0, s * .35); M(g, box(.24, .06, .28), 0xf08a2c, s * .18, .13, .2); } M(g, cone(.09, .2, 4), 0xf08a2c, 0, 1.38, .36, Math.PI / 2); M(g, box(.38, .28, .03), YOLK, .55, .5, .4, 0, -.3, .2); return bake(g); },
  wxslip() { const g = new THREE.Group(); ground(g, 3.1, 1.5, GRASS); washing(g); shirt(g, BLUE, -.35); sheet(g, 'vtwxslip', .9, .62, (c, w, h) => { fill(c, w, h, '#fff6dc'); text(c, '气象站', w * .5, h * .3, h * .24, INK); text(c, '2', w * .5, h * .7, h * .42, DOT); c.strokeStyle = DOT; c.lineWidth = h * .05; c.strokeRect(w * .06, h * .08, w * .88, h * .84); }, .55, 1.3, .25); return bake(g); },
  wxink() { const g = new THREE.Group(); ground(g, 3.5, 1.7, WOODEN); hut(g, -1.15, -.3, .8); hut(g, 1.15, -.3, .8); M(g, tube(.5, .44, .66, 26), 0xbfe0f5, 0, .46, .25); M(g, tube(.46, .42, .42, 26), 0x2f5ab4, 0, .36, .25); for (const s of [-1, 1]) M(g, tube(.04, .04, .9, 8), 0x2f5ab4, s * .62, .9, 0, 0, 0, s * 1.15); return bake(g); },
};
/** One of the things of the two weather stations, or nothing if it is not one of them. */
export const weatherProp = (what: string): THREE.Group | null => MADE[what as WeatherProp]?.() ?? null;
