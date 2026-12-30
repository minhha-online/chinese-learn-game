// Stage 20, A door with two outsides (design/stage-20-plan.md):
// A chalk doorway drawn on the red bus, viewpoint arrows relative to the speaker, inside/outside/front/behind dioramas,
// left/right hands behind the caller, the brass handle seen from An's side, and the upstairs hotel glowing behind the bus.
import * as THREE from 'three';
import { HZ } from '../content/content';
import { C, M, bake, ball, box, canvasTex, cone, geo, mat, paintHanzi, ring, roofGeo, tube } from './models';

export type DoorProp =
  | 'chalkdoor' | 'doorway' | 'goouteight' | 'schoolout' | 'callcomeout' | 'callgoout' | 'pigdoor'
  | 'doorinvite' | 'callcomein' | 'callgoin' | 'bookin' | 'standout' | 'carbehind' | 'stopfront'
  | 'doorhandle' | 'doorflipped' | 'handsright' | 'bookright' | 'handsleft' | 'standleft' | 'besideme'
  | 'comeover' | 'goover' | 'anaboard';

const FONT = '"Be Vietnam Pro","Segoe UI","Helvetica Neue",Roboto,"Noto Sans","DejaVu Sans",sans-serif';
const BUSRED = 0xd64036, BUSCREAM = 0xfff3d8, WOOD = 0x8c5a32, BLUE = 0x2f6fa4, GREEN = 0x3ea868, ORANGE = 0xe6842c, GOLD = 0xf2bc2c;
const live = <T extends THREE.Object3D>(o: T): T => { o.userData.live = true; return o; };
const sheet = (g: THREE.Object3D, id: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, x: number, y: number, z: number, rx = 0, ry = 0): THREE.Mesh => {
  const m = M(g, geo(`doleaf${w}/${h}`, () => new THREE.PlaneGeometry(w, h)), mat(0xffffff, { k: id, map: canvasTex(Math.round(w * 256), Math.round(h * 256), draw) }), x, y, z, rx, ry);
  m.castShadow = false;
  return m;
};

/** Small painted hanzi badge on a board or sign. */
function hzBadge(c: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string): void {
  const chars = [...text];
  chars.forEach((ch, i) => {
    if (HZ[ch]) paintHanzi(c, ch, x + (i - (chars.length - 1) / 2) * size * .95, y, size, color);
  });
}

/** Handprint silhouette on glass. */
function drawHandprint(c: CanvasRenderingContext2D, x: number, y: number, r: number, col: string): void {
  c.save(); c.fillStyle = col; c.beginPath(); c.arc(x, y, r * .55, 0, 7); c.fill();
  for (const [dx, dy, lr] of [[-.58, -.35, .2], [-.25, -.75, .22], [.12, -.82, .22], [.46, -.65, .2], [.72, -.2, .18]]) {
    c.beginPath(); c.ellipse(x + dx * r, y + dy * r, lr * r, lr * 1.45 * r, dx * .5, 0, 7); c.fill();
  }
  c.restore();
}

/** Chalk doorframe, optionally open, with a brass handle, flipped around, or carried on boots. */
function chalkDoor(mode: 'chalk' | 'open' | 'invite' | 'handle' | 'flipped' | 'pig'): THREE.Group {
  const g = new THREE.Group();
  // Frame posts
  const frameCol = mode === 'chalk' ? 0xfff3d4 : WOOD;
  for (const x of [-.68, .68]) M(g, box(.14, 2.2, .16), frameCol, x, 1.1, 0);
  M(g, box(1.5, .14, .18), frameCol, 0, 2.18, 0);
  // Floor threshold
  M(g, box(1.52, .06, .34), mode === 'chalk' ? 0xfff3d4 : 0xd8c390, 0, .03, 0);

  if (mode === 'chalk') {
    sheet(g, 'chalkoutline', 1.18, 2.02, (c, w, h) => {
      c.fillStyle = '#384654'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#fff5d6'; c.lineWidth = 14; c.setLineDash([24, 16]); c.strokeRect(20, 20, w - 40, h - 40); c.setLineDash([]);
      c.strokeStyle = '#7ad4ff'; c.lineWidth = 6; c.strokeRect(w * .18, h * .12, w * .64, h * .34);
      drawHandprint(c, w * .5, h * .29, w * .15, 'rgba(255,255,255,.85)');
      hzBadge(c, '门', w * .5, h * .68, h * .28, '#ffdf78');
    }, 0, 1.1, .02);
  } else if (mode === 'open' || mode === 'invite') {
    // Dark sunlit doorway inside + swung door leaf
    M(g, box(1.2, 2.04, .06), mode === 'invite' ? 0xffe49a : 0x3b6ca8, 0, 1.08, -.06);
    M(g, box(1.06, 2.02, .08), 0x4b7fa4, -.82, 1.08, .44, 0, .82);
    M(g, ball(.07, 10), C.gold, -.46, 1.02, .8, 0);
    if (mode === 'invite') {
      // Warm arrow pointing inside
      M(g, box(.58, .18, .08), GREEN, 0, .85, .28);
      M(g, cone(.22, .34, 4), GREEN, 0, .85, .04, -Math.PI / 2, 0, 0);
    }
  } else if (mode === 'handle' || mode === 'flipped') {
    const flipped = mode === 'flipped';
    M(g, box(1.2, 2.04, .1), flipped ? 0xd65e46 : 0x4b7fa4, 0, 1.08, 0);
    // Front/back marker banner
    sheet(g, `doorface${mode}`, .96, .58, (c, w, h) => {
      c.fillStyle = flipped ? '#d65e46' : '#4b7fa4'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#fff5dc'; c.fillRect(10, 10, w - 20, h - 20);
      hzBadge(c, flipped ? '后' : '前', w * .5, h * .5, h * .64, flipped ? '#a62a1a' : '#1f4a7a');
    }, 0, 1.56, .06);
    // Big shiny brass handle on An's side (left when flipped, right when normal)
    const hx = flipped ? -.38 : .38;
    M(g, ring(.13, .035, 16), C.gold, hx, 1.0, .1, 0, 0, 0);
    M(g, ball(.1, 12), mat(0xffcf40, { glow: .55 }), hx, 1.0, .12);
  } else {
    // Pigsy carrying the chalk door on boots!
    M(g, box(1.18, 2.04, .1), 0x4b7fa4, 0, 1.24, 0);
    sheet(g, 'pigdoorwin', .94, .62, (c, w, h) => {
      c.fillStyle = '#c8e4f5'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#fff5dc'; c.lineWidth = 10; c.strokeRect(6, 6, w - 12, h - 12);
      hzBadge(c, '门', w * .5, h * .52, h * .62, '#a82e24');
    }, 0, 1.66, .06);
    for (const x of [-.32, .32]) M(g, ball(.16, 10), C.verm, x, .16, .06, 0, 0, 0, [1, .6, 1.4]);
    g.userData.breathe = (t: number) => { g.rotation.z = Math.sin(t * 4.5) * .08; };
  }
  return g;
}

/** Mini doorway step + mat + arrow showing entrance (门口) or leaving at 8:00 (出门). */
function doorwaySpot(kind: 'mat' | 'eight' | 'schoolout' | 'standout'): THREE.Group {
  const g = new THREE.Group();
  M(g, box(1.9, .14, 1.15), kind === 'standout' ? 0x8fb860 : 0xd8c390, 0, .07, 0);
  if (kind === 'mat') {
    M(g, box(1.2, 1.95, .14), WOOD, 0, 1.08, -.28);
    M(g, box(.94, 1.72, .08), 0x3b6ca8, 0, 1.06, -.22);
    M(g, box(.88, .05, .44), C.verm, 0, .16, .24);
    M(g, ball(.07, 10), C.gold, .34, 1.0, -.12);
  } else if (kind === 'eight') {
    M(g, box(.96, 1.72, .12), WOOD, -.42, 1.0, -.22);
    // Clock showing 8:00
    M(g, tube(.34, .34, .1, 20), C.cream, .54, 1.38, .02, Math.PI / 2);
    M(g, ring(.35, .04, 20), C.ink, .54, 1.38, .02);
    sheet(g, 'clock8', .56, .56, (c, w, h) => {
      c.fillStyle = '#fff8e6'; c.beginPath(); c.arc(w / 2, h / 2, w * .48, 0, 7); c.fill();
      c.fillStyle = '#2a0c18'; c.font = `800 ${Math.round(h * .36)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('8:00', w / 2, h / 2);
    }, .54, 1.38, .08);
    // Outward arrow
    M(g, box(.64, .18, .1), ORANGE, .2, .45, .28);
    M(g, cone(.22, .34, 4), ORANGE, .64, .45, .28, 0, 0, -Math.PI / 2);
  } else if (kind === 'schoolout') {
    M(g, box(1.1, .95, .7), 0xf3dcb0, -.32, .62, -.16);
    M(g, roofGeo(1.3, .9, .5), C.verm, -.32, 1.12, -.16);
    M(g, box(.34, .48, .08), C.dark, -.32, .38, .22);
    M(g, box(.58, .18, .1), ORANGE, .4, .35, .24);
    M(g, cone(.22, .34, 4), ORANGE, .8, .35, .24, 0, 0, -Math.PI / 2);
  } else {
    // Standing OUTSIDE a small box/room on sunny grass
    M(g, box(1.0, 1.35, .82), 0x8e6f4a, -.38, .82, -.12);
    M(g, box(.82, 1.15, .1), 0x2c2234, -.38, .8, .3);
    // Little bright marker figure standing OUTSIDE
    M(g, tube(.14, .18, .48, 12), BLUE, .58, .38, .24);
    M(g, ball(.16, 12), 0xf6c49a, .58, .78, .24);
    M(g, ring(.26, .035, 16), mat(0xffcf40, { glow: .5 }), .58, .17, .24, Math.PI / 2);
  }
  return g;
}

/** Clear viewpoint diorama showing a door, a golden caller badge, and a green (来 toward) or orange (去 away) arrow. */
function viewpoint(kind: 'comeout' | 'goout' | 'comein' | 'goin' | 'comeover' | 'goover'): THREE.Group {
  const g = new THREE.Group();
  const isCome = kind.startsWith('come');
  const arrowCol = isCome ? GREEN : ORANGE;
  const isOver = kind.endsWith('over');
  // Base split: blue-slate inside left, warm cream outside right
  M(g, box(1.05, .12, 1.1), isOver ? 0xd8c3a0 : 0x567aa0, -.52, .06, 0);
  M(g, box(1.05, .12, 1.1), isOver ? 0xd8c3a0 : 0xeee0be, .52, .06, 0);
  // Threshold line or mini doorway in the middle
  M(g, box(.14, isOver ? .16 : 1.75, .28), isOver ? C.verm : WOOD, 0, isOver ? .14 : .92, -.12);
  // Movement arrow direction across the threshold
  const goRight = kind === 'comeout' || kind === 'goout' || kind === 'comeover' || kind === 'goover';
  const dir = goRight ? 1 : -1;
  M(g, box(.82, .2, .12), arrowCol, 0, .86, .24);
  M(g, cone(.24, .38, 4), arrowCol, dir * .56, .86, .24, 0, 0, dir * -Math.PI / 2);
  // Speaker position (golden disc + tiny caller peg): 来 = at tip of arrow, 去 = at tail of arrow
  const speakerX = isCome ? dir * .68 : -dir * .68;
  M(g, ring(.28, .045, 18), mat(0xffcf40, { glow: .6 }), speakerX, .16, .18, Math.PI / 2);
  M(g, tube(.12, .16, .48, 12), mat(GOLD, { glow: .25 }), speakerX, .44, .18);
  M(g, ball(.15, 12), 0xf9cda4, speakerX, .82, .18);
  // Label plaque on front
  sheet(g, `vp${kind}`, 1.28, .4, (c, w, h) => {
    c.fillStyle = isCome ? '#286e48' : '#b85a1c'; c.fillRect(0, 0, w, h);
    const word = { comeout: '出来', goout: '出去', comein: '进来', goin: '进去', comeover: '过来', goover: '过去' }[kind];
    hzBadge(c, word, w * .5, h * .52, h * .72, '#fff8e6');
  }, 0, 1.56, .12);
  return g;
}

/** Book inside a crate (里面) or on the right side (右边), car behind school (后面), or stand in front of stop (前面). */
function spatial(kind: 'bookin' | 'carbehind' | 'stopfront' | 'bookright' | 'standleft' | 'besideme'): THREE.Group {
  const g = new THREE.Group();
  M(g, box(2.0, .14, 1.25), 0xd8c390, 0, .07, 0);
  if (kind === 'bookin') {
    // Open box with red book clearly INSIDE it
    for (const [x, z, w, d] of [[-.52, 0, .12, .9], [.52, 0, .12, .9], [0, -.42, 1.12, .12], [0, .42, 1.12, .12]]) M(g, box(w, .55, d), WOOD, x, .42, z);
    M(g, box(.54, .16, .7), C.verm, 0, .28, 0);
    M(g, box(.48, .12, .62), C.cream, .03, .31, 0);
  } else if (kind === 'carbehind') {
    // School in front (smaller), bright red car clearly BEHIND it
    M(g, box(.95, .8, .55), 0xf3dcb0, 0, .54, .28);
    M(g, roofGeo(1.12, .72, .42), C.verm, 0, .96, .28);
    M(g, box(.26, .4, .06), C.dark, 0, .34, .56);
    M(g, box(1.25, .52, .56), BUSRED, .38, .44, -.34);
    M(g, box(.7, .34, .5), 0xbfe4f7, .38, .82, -.34);
    for (const x of [-.02, .78]) M(g, tube(.16, .16, .62, 12), C.ink, x, .26, -.34, Math.PI / 2);
  } else if (kind === 'stopfront') {
    // Bus stop sign behind, little passenger clearly IN FRONT of it
    M(g, tube(.05, .06, 1.5, 8), 0x8c8a96, 0, .88, -.32);
    M(g, box(.82, .6, .1), BLUE, 0, 1.62, -.32);
    sheet(g, 'stfr', .74, .48, (c, w, h) => { c.fillStyle = '#fff5dc'; c.fillRect(0, 0, w, h); hzBadge(c, '站', w / 2, h / 2, h * .76, '#1f3a60'); }, 0, 1.62, -.26);
    M(g, tube(.15, .18, .52, 12), C.verm, 0, .42, .32);
    M(g, ball(.16, 12), 0xf9cda4, 0, .84, .32);
  } else if (kind === 'bookright') {
    // Table with bright arrow/book clearly on RIGHT (+x)
    M(g, box(1.5, .1, .8), WOOD, 0, .62, 0);
    for (const x of [-.62, .62]) M(g, tube(.06, .06, .52, 8), C.dark, x, .34, 0);
    M(g, box(.48, .18, .58), C.verm, .48, .76, 0);
    M(g, box(.36, .1, .1), GREEN, -.22, .8, 0);
    M(g, cone(.16, .24, 4), GREEN, .08, .8, 0, 0, 0, -Math.PI / 2);
  } else if (kind === 'standleft') {
    // Figure clearly on LEFT (-x)
    M(g, box(1.5, .1, .8), WOOD, 0, .62, 0);
    for (const x of [-.62, .62]) M(g, tube(.06, .06, .52, 8), C.dark, x, .34, 0);
    M(g, tube(.15, .18, .5, 12), BLUE, -.48, .92, 0);
    M(g, ball(.16, 12), 0xf9cda4, -.48, 1.32, 0);
    M(g, box(.36, .1, .1), ORANGE, .2, .8, 0);
    M(g, cone(.16, .24, 4), ORANGE, -.1, .8, 0, 0, 0, Math.PI / 2);
  } else {
    // Two figures standing right NEXT TO each other (旁边)
    M(g, tube(.15, .18, .56, 12), BLUE, -.26, .42, 0);
    M(g, ball(.17, 12), 0xf9cda4, -.26, .86, 0);
    M(g, tube(.15, .18, .56, 12), 0xe07a2a, .26, .42, 0);
    M(g, ball(.17, 12), 0xf9cda4, .26, .86, 0);
    M(g, ring(.62, .04, 24), mat(0xffcf40, { glow: .45 }), 0, .16, 0, Math.PI / 2);
  }
  return g;
}

/** Caller seen from behind with labelled left/right hand and a big golden handle on the target side. */
function hands(side: 'left' | 'right'): THREE.Group {
  const g = new THREE.Group();
  const s = side === 'right' ? 1 : -1;
  // Back of a simple caller figure
  M(g, tube(.22, .26, .72, 12), BLUE, 0, .6, 0);
  M(g, ball(.24, 14), 0x2e1c28, 0, 1.18, 0);
  // Outstretched hand + golden arrow/handle on the target side
  M(g, box(.54, .14, .12), 0xf9cda4, s * .42, .8, 0);
  M(g, ball(.16, 12), mat(0xffcf40, { glow: .65 }), s * .82, .8, 0);
  // Label plaque above
  sheet(g, `hand${side}`, 1.1, .46, (c, w, h) => {
    c.fillStyle = side === 'right' ? '#286e48' : '#b85a1c'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff8e6'; c.font = `800 ${Math.round(h * .42)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    hzBadge(c, side === 'right' ? '右' : '左', w * .5, h * .52, h * .76, '#fff8e6');
  }, s * .38, 1.62, .06);
  return g;
}

/** Red bus with An waving beside the villager and a glowing upstairs hotel sign. */
function anAboard(): THREE.Group {
  const g = new THREE.Group();
  M(g, box(2.9, 1.38, 1.24), BUSRED, 0, 1.04, 0);
  M(g, box(2.92, .22, 1.26), BUSCREAM, 0, .92, 0);
  M(g, box(2.8, .18, 1.2), BUSCREAM, 0, 1.76, 0);
  // Wheels
  for (const x of [-.9, .9]) for (const z of [-.58, .58]) {
    M(g, tube(.29, .29, .16, 16), C.ink, x, .29, z, Math.PI / 2);
    M(g, tube(.13, .13, .18, 12), C.gold, x, .29, z, Math.PI / 2);
  }
  // Windows showing An & the old villager waving side by side
  sheet(g, 'anbuswin', 2.52, .58, (c, w, h) => {
    c.fillStyle = '#c8e4f5'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#7a1f1c'; c.lineWidth = 8;
    const cols = 3;
    for (let i = 0; i <= cols; i++) { const x = i * w / cols; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    // Window 0: old villager
    const x0 = w / 6, cy = h * .55;
    c.fillStyle = '#f2c8a2'; c.beginPath(); c.arc(x0, cy - h * .1, h * .2, 0, 7); c.fill();
    c.fillStyle = '#4a6b9a'; c.fillRect(x0 - h * .22, cy + h * .12, h * .44, h * .36);
    // Window 1: An waving with twin buns
    const x1 = w / 2;
    c.fillStyle = '#2e1c28'; c.beginPath(); c.arc(x1 - h * .18, cy - h * .26, h * .12, 0, 7); c.arc(x1 + h * .18, cy - h * .26, h * .12, 0, 7); c.fill();
    c.fillStyle = '#f9cda4'; c.beginPath(); c.arc(x1, cy - h * .1, h * .22, 0, 7); c.fill();
    c.fillStyle = '#3a8aa8'; c.fillRect(x1 - h * .24, cy + h * .12, h * .48, h * .38);
    drawHandprint(c, x1 + h * .28, cy + h * .02, h * .16, '#f9cda4');
    // Window 2: tiny glowing ticket with handprint
    drawHandprint(c, 5 * w / 6, cy, h * .24, 'rgba(255,255,255,.88)');
  }, 0, 1.34, .63);
  // Roof luggage rack holding the lit mini hotel sign
  M(g, box(1.2, .36, .4), mat(0xffcf54, { glow: .5 }), 0, 2.02, 0);
  sheet(g, 'busroofhotel', 1.12, .28, (c, w, h) => {
    c.fillStyle = '#321f18'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffe588'; c.font = `800 ${Math.round(h * .7)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('HOTEL', w / 2, h / 2 + 1);
  }, 0, 2.02, .21);
  return g;
}

const MADE: Record<DoorProp, () => THREE.Group> = {
  chalkdoor: () => chalkDoor('chalk'),
  doorway: () => chalkDoor('open'),
  goouteight: () => doorwaySpot('eight'),
  schoolout: () => doorwaySpot('schoolout'),
  callcomeout: () => viewpoint('comeout'),
  callgoout: () => viewpoint('goout'),
  pigdoor: () => chalkDoor('pig'),
  doorinvite: () => chalkDoor('invite'),
  callcomein: () => viewpoint('comein'),
  callgoin: () => viewpoint('goin'),
  bookin: () => spatial('bookin'),
  standout: () => doorwaySpot('standout'),
  carbehind: () => spatial('carbehind'),
  stopfront: () => spatial('stopfront'),
  doorhandle: () => chalkDoor('handle'),
  doorflipped: () => chalkDoor('flipped'),
  handsright: () => hands('right'),
  bookright: () => spatial('bookright'),
  handsleft: () => hands('left'),
  standleft: () => spatial('standleft'),
  besideme: () => spatial('besideme'),
  comeover: () => viewpoint('comeover'),
  goover: () => viewpoint('goover'),
  anaboard: anAboard,
};

export function doorProp(what: string): THREE.Group | null {
  return (MADE as Record<string, () => THREE.Group>)[what]?.() ?? null;
}

/** Split bus/pavement backdrop for Stage 20. userData.glow(t, lit) lights the upstairs luggage-rack hotel. */
export function doorBackdrop(): THREE.Group {
  const root = new THREE.Group();
  // Split ground: wooden bus floor on left (inside), sunlit pavement on right (outside), chalk threshold down the middle
  const map = canvasTex(1024, 1024, c => {
    // Left half: warm wooden bus interior floor
    c.fillStyle = '#b98e62'; c.fillRect(0, 0, 512, 1024);
    c.fillStyle = '#a3764b';
    for (let x = 0; x < 512; x += 64) c.fillRect(x, 0, 6, 1024);
    // Right half: pale sunlit pavement
    c.fillStyle = '#dfd0b4'; c.fillRect(512, 0, 512, 1024);
    for (let y = 0; y < 1024; y += 64) for (let x = 512; x < 1024; x += 64) {
      c.strokeStyle = 'rgba(130,110,80,.25)'; c.lineWidth = 4; c.strokeRect(x + 2, y + 2, 60, 60);
    }
    // Chalk threshold stripe separating the two outsides
    c.fillStyle = '#fff8e2'; c.fillRect(496, 0, 32, 1024);
    c.fillStyle = '#d64036'; for (let y = 0; y < 1024; y += 64) c.fillRect(508, y + 10, 8, 36);
  });
  M(root, geo('doorground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: 'doorground', map }), 0, 0, 0, -Math.PI / 2).castShadow = false;
  M(root, geo('mplain', () => new THREE.CircleGeometry(95, 40)), 0x8fb860, 0, -.05, 0, -Math.PI / 2).castShadow = false;

  // Red bus flank standing far behind (z = -6.8), clear of characters
  M(root, box(14, 3.6, .6), BUSRED, 0, 1.8, -7.2);
  M(root, box(14.1, .35, .66), BUSCREAM, 0, 1.35, -7.2);
  M(root, box(14.1, .35, .66), BUSCREAM, 0, 3.65, -7.2);
  // Drawn chalk doorway in the centre of the bus wall
  M(root, box(2.4, 3.1, .2), 0xfff5d6, 0, 1.65, -6.88);
  M(root, box(2.05, 2.78, .22), 0x3b6ca8, 0, 1.6, -6.86);
  // Windows flanking the chalk doorway
  for (const x of [-4.2, 4.2]) M(root, box(2.6, 1.2, .12), 0xc8e4f5, x, 2.45, -6.88);

  // Upstairs hotel façade on the bus luggage rack
  M(root, box(6.8, 2.1, .8), 0xebd4aa, 0, 4.85, -7.2);
  M(root, roofGeo(7.6, 1.6, 1.0), 0x8a4236, 0, 6.0, -7.2);
  const wins: THREE.Mesh[] = [];
  const offMat = mat(0x4f4858, { k: 'hotwin_off' });
  const onMat = mat(0xffdd78, { k: 'hotwin_on', glow: .85 });
  for (const x of [-2.2, -.75, .75, 2.2]) {
    const w = live(M(root, box(.85, .95, .1), offMat, x, 4.85, -6.78));
    wins.push(w);
  }
  const sign = live(M(root, box(2.2, .52, .16), offMat, 0, 3.92, -6.68));
  root.userData.glow = (_t: number, lit: boolean) => {
    for (const w of wins) w.material = lit ? onMat : offMat;
    sign.material = lit ? onMat : offMat;
  };
  bake(root);
  return root;
}
