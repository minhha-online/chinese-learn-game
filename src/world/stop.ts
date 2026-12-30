// The village well bus stop of Stage 19 (design/stage-19-plan.md): a runaway stop sign, the red bus with its 9999 counter,
// a metro entrance, a lift, chalk roads, distance dioramas, a ticket and the painted door.
import * as THREE from 'three';
import { HZ } from '../content/content';
import { C, G, M, bake, ball, box, canvasTex, cone, geo, mat, paintHanzi, ring, roofGeo, tube, well } from './models';

export type StopProp =
  | 'bus' | 'busopen' | 'busseated'
  | 'metro' | 'lift'
  | 'stopsign' | 'stopstill' | 'stopleft' | 'stopright'
  | 'ticket' | 'ticketwell' | 'ticketpunched'
  | 'taxi'
  | 'shortroad' | 'longroad' | 'chalkroads'
  | 'schoolnear' | 'schoolfar' | 'stopnear' | 'stopfar'
  | 'arrowleft' | 'arrowright'
  | 'wellprop' | 'painteddoor';

const FONT = '"Be Vietnam Pro","Segoe UI","Helvetica Neue",Roboto,"Noto Sans","DejaVu Sans",sans-serif';
const BUSRED = 0xd64036, BUSCREAM = 0xfff3d8, TAXIYEL = 0xf2bc2c, METROBLUE = 0x3b6ca8, SIGNBLUE = 0x2f6fa4, PAPER = 0xfff6dc;
const live = <T extends THREE.Object3D>(o: T): T => { o.userData.live = true; return o; };
const sheet = (g: THREE.Object3D, id: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, x: number, y: number, z: number, rx = 0, ry = 0): THREE.Mesh => {
  const m = M(g, geo(`stleaf${w}/${h}`, () => new THREE.PlaneGeometry(w, h)), mat(0xffffff, { k: id, map: canvasTex(Math.round(w * 256), Math.round(h * 256), draw) }), x, y, z, rx, ry);
  m.castShadow = false;
  return m;
};

/** Handprint silhouette on a bus window or painted door glass. */
function drawHandprint(c: CanvasRenderingContext2D, x: number, y: number, r: number, col: string): void {
  c.save(); c.fillStyle = col; c.beginPath(); c.arc(x, y, r * .55, 0, 7); c.fill();
  for (const [dx, dy, lr] of [[-.58, -.35, .2], [-.25, -.75, .22], [.12, -.82, .22], [.46, -.65, .2], [.72, -.2, .18]]) {
    c.beginPath(); c.ellipse(x + dx * r, y + dy * r, lr * r, lr * 1.45 * r, dx * .5, 0, 7); c.fill();
  }
  c.restore();
}

/** A cartoon red bus; open: doors open; seated: old villager waving behind the glass. */
function redBus(mode: 'shut' | 'open' | 'seated', big = 1): THREE.Group {
  const g = new THREE.Group();
  const s = big;
  // Chassis & body
  M(g, box(2.8 * s, 1.35 * s, 1.2 * s), BUSRED, 0, 1.02 * s, 0);
  M(g, box(2.82 * s, .22 * s, 1.22 * s), BUSCREAM, 0, .92 * s, 0);
  M(g, box(2.7 * s, .18 * s, 1.16 * s), BUSCREAM, 0, 1.72 * s, 0);
  // Roof counter 9999
  M(g, box(.9 * s, .28 * s, .32 * s), C.ink, -.7 * s, 1.92 * s, .32 * s);
  sheet(g, 'bus9999', .82 * s, .22 * s, (c, w, h) => {
    c.fillStyle = '#1b1a28'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffcf54'; c.font = `800 ${Math.round(h * .72)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('9999', w / 2, h / 2 + 2);
  }, -.7 * s, 1.92 * s, .49 * s);
  // Wheels
  for (const x of [-.85 * s, .85 * s]) for (const z of [-.56 * s, .56 * s]) {
    M(g, tube(.29 * s, .29 * s, .16 * s, 16), C.ink, x, .29 * s, z, Math.PI / 2);
    M(g, tube(.13 * s, .13 * s, .18 * s, 12), C.gold, x, .29 * s, z, Math.PI / 2);
  }
  // Front headlights
  for (const z of [-.35 * s, .35 * s]) M(g, ball(.09 * s, 10), mat(0xfff1a0, { glow: .7 }), 1.41 * s, .7 * s, z);
  // Windows with tiny handprints
  sheet(g, `buswin${mode}`, 2.45 * s, .56 * s, (c, w, h) => {
    c.fillStyle = '#c8e4f5'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#7a1f1c'; c.lineWidth = 8;
    const cols = 4;
    for (let i = 0; i <= cols; i++) { const x = i * w / cols; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    // Handprints on every seat window
    for (let i = 0; i < cols; i++) {
      if (mode === 'seated' && i === 1) continue;
      drawHandprint(c, (i + .5) * w / cols, h * .58, h * .24, 'rgba(255,255,255,.78)');
    }
    if (mode === 'seated') {
      // Friendly old villager waving inside window 2
      const cx = 1.5 * w / cols, cy = h * .55;
      c.fillStyle = '#f2c8a2'; c.beginPath(); c.arc(cx, cy - h * .1, h * .22, 0, 7); c.fill();
      c.fillStyle = '#e8e8e8'; c.beginPath(); c.arc(cx, cy + h * .05, h * .18, 0, Math.PI); c.fill();
      c.fillStyle = '#2d2228'; c.beginPath(); c.arc(cx - 10, cy - h * .14, 4, 0, 7); c.arc(cx + 10, cy - h * .14, 4, 0, 7); c.fill();
      c.fillStyle = '#4a6b9a'; c.fillRect(cx - h * .25, cy + h * .15, h * .5, h * .38);
      drawHandprint(c, cx + h * .22, cy + h * .05, h * .18, '#f2c8a2');
    }
    if (mode === 'open') {
      // Open doorway at the right end
      c.fillStyle = '#2c2234'; c.fillRect(3.08 * w / cols, 4, w / cols - 16, h - 4);
      c.fillStyle = '#ffdf88'; c.fillRect(3.2 * w / cols, h * .65, w / cols * .6, h * .35);
    }
  }, 0, 1.32 * s, .615 * s);
  if (mode === 'open') {
    // Open folding doors sticking out on the front-right side
    M(g, box(.14 * s, .95 * s, .24 * s), C.gold, .68 * s, .95 * s, .72 * s, 0, -.35);
    M(g, box(.14 * s, .95 * s, .24 * s), C.gold, 1.2 * s, .95 * s, .72 * s, 0, .35);
  }
  return g;
}

/** Metro car emerging from an underground arched tunnel. */
function metro(): THREE.Group {
  const g = new THREE.Group();
  M(g, box(2.3, 1.75, .9), 0x5c5b6e, 0, .88, -.3);
  M(g, tube(.92, .92, .94, 24), 0x262438, 0, .95, -.24, Math.PI / 2);
  // Train nose
  M(g, box(1.26, 1.15, 1.2), METROBLUE, 0, .75, .18);
  M(g, box(1.3, .22, 1.22), 0xe8eef6, 0, .62, .18);
  M(g, box(1.1, .42, .06), 0xbde4ff, 0, 1.02, .78);
  for (const x of [-.36, .36]) M(g, ball(.08, 10), mat(0xfff1a0, { glow: .8 }), x, .42, .8);
  // Little M / 地铁 badge
  sheet(g, 'metrotag', .64, .28, (c, w, h) => {
    c.fillStyle = '#204a7e'; c.fillRect(0, 0, w, h);
    if (HZ['地']) paintHanzi(c, '地', w * .3, h / 2, h * .76, '#fff');
    if (HZ['铁']) paintHanzi(c, '铁', w * .7, h / 2, h * .76, '#fff');
  }, 0, 1.56, .2);
  return g;
}

/** Lift shaft connecting the well square down to the metro and back up to the bus. */
function lift(): THREE.Group {
  const g = new THREE.Group();
  M(g, box(1.3, .14, 1.1), C.wood, 0, .07, 0);
  for (const x of [-.58, .58]) for (const z of [-.48, .48]) M(g, tube(.05, .05, 2.2, 8), 0xd9a441, x, 1.1, z);
  M(g, box(1.3, .16, 1.1), 0xd9a441, 0, 2.2, 0);
  M(g, box(1.12, 1.3, .08), 0x8e6f4a, 0, 1.0, -.46);
  sheet(g, 'liftarrows', .84, .64, (c, w, h) => {
    c.fillStyle = '#fff5dc'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#3a2a1e'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8);
    c.fillStyle = '#d64036';
    c.beginPath(); c.moveTo(w * .3, h * .2); c.lineTo(w * .15, h * .5); c.lineTo(w * .45, h * .5); c.closePath(); c.fill();
    c.fillRect(w * .24, h * .48, w * .12, h * .3);
    c.fillStyle = '#2f6fa4';
    c.beginPath(); c.moveTo(w * .7, h * .8); c.lineTo(w * .55, h * .5); c.lineTo(w * .85, h * .5); c.closePath(); c.fill();
    c.fillRect(w * .64, h * .2, w * .12, h * .32);
  }, 0, 1.15, -.38);
  return g;
}

/** Bus stop sign with little running feet. move: scuttles playfully; dir: arrow direction. */
function stopSign(move: boolean, dir: 'none' | 'left' | 'right' = 'none'): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);
  M(body, tube(.06, .07, 1.9, 10), 0x8c8a96, 0, 1.05, 0);
  M(body, box(1.18, .92, .12), SIGNBLUE, 0, 2.02, 0);
  M(body, box(1.06, .8, .14), BUSCREAM, 0, 2.02, 0);
  sheet(body, `stopsign${dir}`, 1.02, .76, (c, w, h) => {
    c.fillStyle = '#fff5dc'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2f6fa4'; c.fillRect(0, 0, w, h * .32);
    c.fillStyle = '#fff'; c.font = `800 ${Math.round(h * .2)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('BUS', w / 2, h * .16);
    if (HZ['站']) paintHanzi(c, '站', w / 2, h * .64, h * .56, '#1f3a60');
  }, 0, 2.02, .08);
  if (dir !== 'none') {
    const s = dir === 'right' ? 1 : -1;
    M(body, box(.85, .26, .1), C.verm, s * .35, 1.25, .04);
    M(body, cone(.26, .42, 4), C.verm, s * .92, 1.25, .04, 0, 0, s * -Math.PI / 2);
  }
  const footL = G(body, -.16, .12, 0), footR = G(body, .16, .12, 0);
  M(footL, ball(.14, 10), C.verm, 0, 0, .06, 0, 0, 0, [.9, .6, 1.5]);
  M(footR, ball(.14, 10), C.verm, 0, 0, .06, 0, 0, 0, [.9, .6, 1.5]);
  if (move) {
    live(body);
    g.userData.breathe = (t: number) => {
      body.position.x = Math.sin(t * 2.6) * .28;
      body.position.y = Math.abs(Math.sin(t * 5.2)) * .08;
      body.rotation.z = Math.sin(t * 2.6) * -.06;
    };
  }
  return g;
}

/** Oversized paper bus ticket on a stand. */
function ticket(kind: 'plain' | 'well' | 'punched'): THREE.Group {
  const g = new THREE.Group();
  M(g, tube(.35, .42, .1, 16), C.wood, 0, .05, 0);
  M(g, tube(.06, .06, .8, 8), C.wood, 0, .45, 0);
  M(g, box(1.86, 1.02, .06), 0xd8c390, 0, 1.28, -.03, -.08);
  sheet(g, `ticket${kind}`, 1.8, .96, (c, w, h) => {
    c.fillStyle = '#fff5dc'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#c83e32'; c.lineWidth = 10; c.setLineDash([18, 12]); c.strokeRect(12, 12, w - 24, h - 24); c.setLineDash([]);
    if (HZ['票']) paintHanzi(c, '票', w * .26, h * .5, h * .64, '#a82e24');
    c.fillStyle = '#4a3520'; c.font = `700 ${Math.round(h * .16)}px ${FONT}`; c.textAlign = 'center';
    c.fillText(kind === 'well' ? 'FROM: WELL' : kind === 'punched' ? 'OK • 01' : 'TICKET', w * .68, h * .34);
    drawHandprint(c, w * .68, h * .64, h * .18, 'rgba(200,62,50,.45)');
    if (kind === 'punched') {
      c.fillStyle = '#2c2234'; c.beginPath(); c.arc(w - 22, h * .5, 22, 0, 7); c.fill();
    }
    if (kind === 'well') {
      c.strokeStyle = '#2f6fa4'; c.lineWidth = 8; c.beginPath(); c.arc(w * .74, h * .6, 56, 0, 7); c.stroke();
    }
  }, 0, 1.28, .01, -.08);
  return g;
}

/** Cartoon yellow taxi. */
function taxi(): THREE.Group {
  const g = new THREE.Group();
  M(g, box(2.1, .62, 1.05), TAXIYEL, 0, .62, 0);
  M(g, box(1.22, .48, .94), TAXIYEL, -.08, 1.12, 0);
  M(g, box(1.26, .34, .97), 0xbfe4f7, -.08, 1.12, 0);
  M(g, box(.46, .2, .22), C.cream, -.08, 1.46, 0);
  sheet(g, 'taxicheck', 1.8, .12, (c, w, h) => {
    for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#1f1c24' : '#f2bc2c'; c.fillRect(i * w / 16, 0, w / 16, h); }
  }, 0, .58, .535);
  for (const x of [-.66, .66]) for (const z of [-.48, .48]) M(g, tube(.24, .24, .14, 14), C.ink, x, .24, z, Math.PI / 2);
  return g;
}

/** Flat tilted chalk board showing road paths. */
function chalkBoard(kind: 'short' | 'long' | 'meet'): THREE.Group {
  const g = new THREE.Group();
  M(g, box(2.05, 1.38, .1), C.wood, 0, 1.15, -.05, -.15);
  sheet(g, `chalk${kind}`, 1.9, 1.24, (c, w, h) => {
    c.fillStyle = '#384654'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#fff5d6'; c.lineWidth = 22; c.lineCap = 'round'; c.setLineDash([28, 22]);
    if (kind === 'short') {
      c.beginPath(); c.moveTo(w * .14, h * .5); c.lineTo(w * .86, h * .5); c.stroke();
    } else if (kind === 'long') {
      c.beginPath(); c.moveTo(w * .12, h * .78); c.bezierCurveTo(w * .2, h * .1, w * .5, h * .95, w * .62, h * .16); c.bezierCurveTo(w * .74, h * .08, w * .76, h * .85, w * .88, h * .5); c.stroke();
    } else {
      c.strokeStyle = '#ffdf78'; c.beginPath(); c.moveTo(w * .12, h * .78); c.quadraticCurveTo(w * .45, h * .2, w * .86, h * .5); c.stroke();
      c.strokeStyle = '#a4e3ff'; c.beginPath(); c.moveTo(w * .12, h * .22); c.quadraticCurveTo(w * .45, h * .82, w * .86, h * .5); c.stroke();
    }
    c.setLineDash([]);
    c.fillStyle = '#e85a48'; c.beginPath(); c.arc(w * .14, kind === 'short' ? h * .5 : h * .78, 18, 0, 7); c.fill();
    c.fillStyle = '#52c278'; c.beginPath(); c.arc(w * .86, h * .5, 18, 0, 7); c.fill();
  }, 0, 1.15, .02, -.15);
  M(g, tube(.06, .07, 1.0, 8), C.wood, 0, .48, -.16);
  return g;
}

/** Visual distance diorama: big close landmark vs tiny distant landmark along a dotted road. */
function distance(what: 'school' | 'stop', far: boolean): THREE.Group {
  const g = new THREE.Group();
  M(g, box(2.1, .16, 1.2), 0x8fb860, 0, .08, 0);
  // Dotted path showing distance
  const dots = far ? 7 : 2;
  for (let i = 0; i < dots; i++) {
    const x = -.75 + i * (1.2 / Math.max(1, dots - 1)) * (far ? 1 : .42);
    M(g, box(.12, .05, .28), 0xfff1cf, x, .18, .28);
  }
  const s = far ? .42 : .88;
  const x = far ? .68 : -.05;
  if (what === 'school') {
    M(g, box(1.2 * s, 1.05 * s, .8 * s), 0xf3dcb0, x, (.16 + .52 * s), -.15);
    M(g, roofGeo(1.4 * s, 1.0 * s, .55 * s), C.verm, x, (.16 + 1.05 * s), -.15);
    M(g, box(.34 * s, .5 * s, .08 * s), C.dark, x, (.16 + .25 * s), (-.15 + .41 * s));
  } else {
    const st = stopSign(false); st.scale.setScalar(s * .85); st.position.set(x, .16, -.1); g.add(st);
  }
  return g;
}

/** Directional arrow signpost pointing left or right. */
function arrowSign(dir: 'left' | 'right'): THREE.Group {
  const g = new THREE.Group(), s = dir === 'right' ? 1 : -1;
  M(g, tube(.07, .08, 1.9, 10), C.wood, 0, .95, 0);
  M(g, box(1.25, .42, .12), 0xe6842c, s * .25, 1.55, 0);
  M(g, cone(.38, .55, 4), 0xe6842c, s * 1.02, 1.55, 0, 0, 0, s * -Math.PI / 2);
  sheet(g, `arr${dir}`, .78, .3, (c, w, h) => {
    c.fillStyle = '#e6842c'; c.fillRect(0, 0, w, h);
    if (HZ['往']) paintHanzi(c, '往', w * .5, h * .5, h * .82, '#fff8e6');
  }, s * .22, 1.55, .07);
  return g;
}

/** Painted wooden door with a glass pane showing a child's handprint. */
function paintedDoor(): THREE.Group {
  const g = new THREE.Group();
  M(g, box(1.36, 2.35, .18), C.wood, 0, 1.18, 0);
  M(g, box(1.12, 2.12, .12), 0x4b7fa4, 0, 1.12, .06);
  sheet(g, 'doorglass', .84, .84, (c, w, h) => {
    c.fillStyle = '#b9e2f8'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#fff5dc'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
    drawHandprint(c, w * .5, h * .52, w * .26, '#fff');
  }, 0, 1.55, .135);
  M(g, ball(.07, 10), C.gold, .38, 1.02, .16);
  return g;
}

const MADE: Record<string, () => THREE.Group> = {
  bus: () => redBus('shut'),
  busopen: () => redBus('open'),
  busseated: () => redBus('seated'),
  metro,
  lift,
  stopsign: () => stopSign(true),
  stopstill: () => stopSign(false),
  stopleft: () => stopSign(false, 'left'),
  stopright: () => stopSign(false, 'right'),
  ticket: () => ticket('plain'),
  ticketwell: () => ticket('well'),
  ticketpunched: () => ticket('punched'),
  taxi,
  shortroad: () => chalkBoard('short'),
  longroad: () => chalkBoard('long'),
  chalkroads: () => chalkBoard('meet'),
  schoolnear: () => distance('school', false),
  schoolfar: () => distance('school', true),
  stopnear: () => distance('stop', false),
  stopfar: () => distance('stop', true),
  arrowleft: () => arrowSign('left'),
  arrowright: () => arrowSign('right'),
  wellprop: () => { const g = new THREE.Group(), w = well(); w.scale.setScalar(.72); g.add(w); return g; },
  painteddoor: paintedDoor,
};

export function stopProp(what: string): THREE.Group | null {
  return MADE[what]?.() ?? null;
}

/** Village well plaza backdrop for Stage 19. userData.unfold(t, level) unrolls the paper ticket strip along the road. */
export function stopSquare(): THREE.Group {
  const root = new THREE.Group();
  const map = canvasTex(1024, 1024, c => {
    c.fillStyle = '#d8c3a0'; c.fillRect(0, 0, 1024, 1024);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      c.fillStyle = (x + y * 3) % 5 === 0 ? '#c8b08a' : (x + y) % 2 ? '#dfccb0' : '#d2bc96';
      c.fillRect(x * 32 + 2, y * 32 + 2, 28, 28);
    }
    // Bus lane stripe across the back of the square
    c.fillStyle = '#5c5b6e'; c.fillRect(0, 180, 1024, 160);
    c.fillStyle = '#fff3d4'; for (let x = 0; x < 16; x++) c.fillRect(x * 64 + 8, 256, 36, 10);
  });
  M(root, geo('stopground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: 'stopground', map }), 0, 0, 0, -Math.PI / 2).castShadow = false;
  M(root, geo('mplain', () => new THREE.CircleGeometry(95, 40)), 0x8fb860, 0, -.05, 0, -Math.PI / 2).castShadow = false;

  // Village well off to the back-left (clear of central sightlines)
  const w = well(); w.scale.setScalar(.82); w.position.set(-6.6, 0, -5.8); root.add(w);
  // Warm village wall and trees far behind
  for (const x of [-9.5, 9.5]) {
    M(root, tube(.24, .36, 2.8, 8), C.wood, x, 1.4, -9.2);
    M(root, ball(1.9, 12), 0x5fa85a, x, 3.8, -9.2);
  }
  M(root, box(22, 3.4, .4), 0xebd4aa, 0, 1.7, -11.4);
  M(root, box(22.4, .4, .6), 0x8a5a3a, 0, 3.5, -11.4);

  // Paper ticket strip along the curb that unfolds from level 0 to 3
  const strip = live(new THREE.Group());
  strip.position.set(-4.5, .06, -4.6);
  M(strip, box(9, .05, .82), PAPER, 4.5, 0, 0);
  for (let i = 0; i < 4; i++) M(strip, box(.06, .06, .84), 0xc83e32, i * 2.25 + 1.1, 0, 0);
  root.add(strip);

  // Rolled end of the paper ticket
  const roll = live(M(root, tube(.2, .2, .9, 14), 0xefe0b8, -4.5, .2, -4.6, Math.PI / 2));

  root.userData.unfold = (_t: number, level: number) => {
    const scale = Math.max(.18, Math.min(1, .18 + level * .27));
    strip.scale.x = scale;
    roll.position.x = -4.5 + 9 * scale;
  };
  bake(root);
  return root;
}
