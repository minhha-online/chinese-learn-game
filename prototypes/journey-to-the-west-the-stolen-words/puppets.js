// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does using Chinese to solve small story problems feel like play rather than a quiz?
// Date: 2026-12-29
// The shadow puppets and props, drawn in code: translucent coloured leather, dark cut outlines,
// perforations that let the lamp through, and joints that turn. Puppets face right, feet at 0,0.
'use strict';
const INK = '#2a0c18', GLOW = '#fff1c2';
const SKIN = '#f3b98a', GOLD = '#f2b32c', JADE = '#1f9d7a', VERM = '#d8342b', INDIGO = '#3b2f8f', PLUM = '#6b2a86';

/** Fill a path and give it the dark cut edge every puppet part has. */
function shape(c, d, fill, lw = 3) {
  const p = new Path2D(d);
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(p); }
}
function line(c, d, lw = 3, col = INK) { shape(c, d, null, 0); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(new Path2D(d)); }
const CUTS = {
  petal: 'M0,-1 C.75,-.4 .75,.4 0,1 C-.75,.4 -.75,-.4 0,-1Z',
  moon: 'M-.3,-1 C1.1,-.9 1.1,.9 -.3,1 C.45,.5 .45,-.5 -.3,-1Z',
  dia: 'M0,-1 L.6,0 L0,1 L-.6,0Z',
  curl: 'M-1,.3 C-.8,-.8 .6,-1 .9,-.1 C1,.6 .2,.8 0,.3 C.3,.4 .5,.1 .3,-.1 C0,-.5 -.6,-.2 -1,.3Z',
  slit: 'M-1,-.16 L1,-.16 L1,.16 L-1,.16Z',
};
/** Punch a hole: the lamp shines through. */
function cut(c, kind, x, y, s, r = 0, fill = GLOW) {
  c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s);
  if (kind === 'flower') for (let i = 0; i < 5; i++) { c.save(); c.rotate(i * Math.PI * 2 / 5); c.translate(0, -.62); c.scale(.42, .42); c.fillStyle = fill; c.fill(new Path2D(CUTS.petal)); c.restore(); }
  else { c.fillStyle = fill; c.fill(new Path2D(CUTS[kind])); }
  c.restore();
}
function row(c, kind, x0, y0, x1, y1, n, s, r = 0, fill) { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0; cut(c, kind, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, s, r, fill); } }
function eye(c, x, y, s = 1, mood = 0) { // a long opera eye, not a dot
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(mood);
  shape(c, 'M-10,0 C-4,-8 6,-8 12,-2 C6,5 -4,5 -10,0Z', '#fff6dc', 2);
  c.fillStyle = INK; c.fill(new Path2D('M0,-5 C6,-4 6,3 1,3 C-3,2 -3,-4 0,-5Z')); c.restore();
}

// ---- Sprites: each part is drawn once, with its soft shadow on the cloth ------------------
const SPR = 2, PAD = 16;
const sprites = new Map();
function sprite(key, box, draw) {
  let s = sprites.get(key); if (s) return s;
  const [x0, y0, x1, y1] = box, w = (x1 - x0 + PAD * 2) * SPR, h = (y1 - y0 + PAD * 2) * SPR;
  const a = document.createElement('canvas'); a.width = w; a.height = h;
  const c = a.getContext('2d'); c.scale(SPR, SPR); c.translate(PAD - x0, PAD - y0); draw(c);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop';
  const g = c.createLinearGradient(0, 0, w * .3, h); g.addColorStop(0, 'rgba(255,246,200,.34)'); g.addColorStop(.5, 'rgba(255,200,120,.06)'); g.addColorStop(1, 'rgba(60,0,50,.2)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  const b = document.createElement('canvas'); b.width = w; b.height = h;
  const o = b.getContext('2d'); o.shadowColor = 'rgba(70,10,30,.38)'; o.shadowBlur = 12; o.shadowOffsetX = 5; o.shadowOffsetY = 6; o.drawImage(a, 0, 0);
  s = { img: b, x: x0 - PAD, y: y0 - PAD, w: w / SPR, h: h / SPR }; sprites.set(key, s); return s;
}
function put(c, s) { c.drawImage(s.img, s.x, s.y, s.w, s.h); }

// ---- Shared limbs -----------------------------------------------------------------------
const B = {}; // part name -> { box, draw }
const part = (n, box, draw) => { B[n] = { box, draw }; return n; };
function limbs(n, col, skin, trim, wide = 1) {
  part(n + '.up', [-18, -14, 18, 54], c => { c.scale(wide, 1); shape(c, 'M-11,-6 C-15,14 -13,34 -9,48 L9,48 C13,34 15,14 11,-6 C4,-13 -4,-13 -11,-6Z', col); cut(c, 'moon', 0, 18, 7, 1.2); cut(c, 'petal', 0, 35, 5); });
  part(n + '.fore', [-22, -8, 22, 58], c => { shape(c, 'M-7,28 C-11,42 -6,54 4,52 C12,49 10,38 8,28Z', skin); c.scale(wide, 1); shape(c, 'M-8,-4 L8,-4 L15,32 L-15,32Z', col); row(c, 'slit', -5, 25, 5, 25, 2, 4, 0, trim); cut(c, 'dia', 0, 11, 6); });
  part(n + '.leg', [-20, -6, 34, 94], c => { shape(c, 'M-12,0 L12,0 L11,66 L-11,66Z', trim); cut(c, 'petal', 0, 24, 7); cut(c, 'petal', 0, 46, 6); shape(c, 'M-12,64 L12,64 L14,76 C24,78 30,84 28,90 L-12,90Z', INK); });
}
const arm = (n, k, x, y, r, r2, kids = [], back = false) => ({ p: n + '.up', k: k + 'U', x, y, r, back, kids: [{ p: n + '.fore', k: k + 'F', x: 0, y: 44, r: r2, kids }] });
const leg = (n, k, x, y, r) => ({ p: n + '.leg', k, x, y, r, back: true, kids: [] });
const at = (p, k, x, y, r = 0, kids = [], back = false) => ({ p, k, x, y, r, kids, back });

// ---- Wukong: slim, tail, two long plumes, the staff -----------------------------------------
limbs('wk', '#ee7a1f', '#c98236', GOLD);
part('wk.body', [-46, -92, 46, 34], c => {
  shape(c, 'M-20,-84 L18,-84 C28,-60 26,-28 24,-4 L-24,-4 C-28,-30 -28,-62 -20,-84Z', VERM);
  cut(c, 'flower', 2, -56, 13); row(c, 'moon', -14, -30, 16, -30, 3, 6, 1.57);
  shape(c, 'M-26,-8 L26,-8 L40,26 L18,18 L6,32 L-8,18 L-26,30 L-40,22Z', '#f09a2a');
  for (const [x, y, r] of [[-22, 8, .3], [-6, 6, 0], [10, 8, -.2], [24, 10, -.4]]) line(c, `M${x},${y - 8} q4,8 ${r * 10},16`, 4);
  shape(c, 'M-27,-14 L27,-14 L27,-4 L-27,-4Z', GOLD); row(c, 'dia', -18, -9, 18, -9, 5, 4, 0, VERM);
});
part('wk.head', [-46, -74, 54, 10], c => {
  shape(c, 'M-14,4 C-36,-8 -38,-46 -14,-60 C8,-70 30,-58 32,-42 C46,-38 52,-24 44,-12 C36,0 20,0 12,6Z', '#b8702c');
  shape(c, 'M4,-44 C16,-52 30,-46 30,-36 C44,-34 48,-22 40,-14 C32,-4 16,-4 8,-12 C-4,-22 -6,-36 4,-44Z', '#ffd9b0', 2);
  shape(c, 'M4,-40 C12,-46 24,-42 24,-34 C16,-28 6,-30 4,-40Z', VERM, 0);
  eye(c, 15, -34, .95, .1); line(c, 'M24,-12 C30,-8 38,-10 42,-15', 2.5); cut(c, 'petal', 43, -26, 2.5, 1.2, INK);
  shape(c, 'M-22,-28 C-34,-34 -38,-18 -26,-14 C-18,-14 -16,-24 -22,-28Z', '#ffd9b0', 2.5);
  shape(c, 'M-30,-44 C-14,-56 16,-60 33,-46 L33,-39 C14,-52 -12,-48 -30,-36Z', GOLD); shape(c, 'M-2,-56 C-4,-70 14,-74 16,-58Z', GOLD, 2.5); cut(c, 'dia', 7, -61, 6, 0, VERM);
});
part('wk.plume', [-120, -76, 8, 8], c => {
  shape(c, 'M0,0 C-14,-46 -54,-76 -112,-58 C-116,-54 -112,-50 -106,-51 C-62,-62 -28,-38 -8,4Z', '#2f8fbf', 2.5);
  row(c, 'petal', -24, -34, -92, -58, 6, 5, 1.1); cut(c, 'dia', -104, -54, 5, 1.4, GOLD);
});
part('wk.tail', [-86, -74, 10, 12], c => shape(c, 'M0,4 C-34,16 -52,-4 -44,-28 C-38,-48 -62,-60 -72,-44 C-80,-30 -66,-24 -62,-32 C-58,-24 -70,-14 -79,-26 C-88,-44 -72,-70 -48,-66 C-28,-62 -28,-42 -32,-24 C-36,-8 -18,-2 0,-8Z', '#b8702c', 2.5));
part('wk.staff', [-9, -134, 9, 112], c => { shape(c, 'M-4,-126 L4,-126 L4,104 L-4,104Z', VERM); shape(c, 'M-7,-132 L7,-132 L7,-100 L-7,-100Z', GOLD); shape(c, 'M-7,80 L7,80 L7,110 L-7,110Z', GOLD); cut(c, 'dia', 0, -116, 7, 0, INK); cut(c, 'dia', 0, 95, 7, 0, INK); });

// ---- Pigsy: great belly, great ears, the nine-toothed rake ------------------------------------
limbs('pg', '#23614f', '#f2a5a0', '#8fd0a8', 1.25);
part('pg.body', [-58, -98, 66, 22], c => {
  shape(c, 'M-24,-90 L20,-90 C52,-78 72,-36 54,-6 C40,16 -20,18 -40,2 C-60,-24 -52,-72 -24,-90Z', '#23614f');
  shape(c, 'M4,-84 C44,-72 62,-36 46,-8 C32,8 6,8 -4,-2 C10,-28 10,-56 4,-84Z', '#f7b7ac', 2.5);
  cut(c, 'moon', 32, -26, 5, 1.6, INK); cut(c, 'curl', -26, -58, 13, .4); cut(c, 'curl', -30, -28, 13, -.3); row(c, 'petal', -10, -76, -6, -14, 5, 5);
  shape(c, 'M-44,-6 C-20,8 30,8 56,-8 L54,4 C30,18 -20,20 -42,6Z', GOLD, 2.5); row(c, 'dia', -28, 4, 40, 4, 7, 4, 0, '#23614f');
});
part('pg.head', [-46, -74, 72, 10], c => {
  shape(c, 'M-18,4 C-42,-10 -42,-48 -16,-60 C6,-68 30,-58 36,-42 L58,-44 C68,-38 68,-14 58,-10 L40,-10 C34,2 18,6 8,6Z', '#f2a5a0');
  shape(c, 'M54,-44 C70,-42 70,-10 56,-10 C48,-18 48,-36 54,-44Z', '#e07f86', 2.5); cut(c, 'petal', 59, -33, 4, .2, INK); cut(c, 'petal', 59, -20, 4, .2, INK);
  eye(c, 21, -40, .95, .15); line(c, 'M22,-8 C30,-2 40,-4 46,-9', 3); shape(c, 'M34,-10 L38,-20 L42,-10Z', '#fff6dc', 2);
  shape(c, 'M-36,-44 C-26,-74 14,-76 24,-54 C6,-60 -20,-56 -36,-44Z', INK); row(c, 'dia', -20, -58, 12, -62, 4, 4, 0, GOLD);
});
part('pg.ear', [-62, -18, 14, 66], c => { shape(c, 'M8,-4 C-10,-20 -44,-10 -54,20 C-60,44 -50,60 -40,58 C-22,54 4,34 10,10Z', '#e88f90'); shape(c, 'M-2,4 C-18,-4 -38,8 -42,28 C-44,40 -38,46 -32,44 C-18,36 -4,24 -2,4Z', '#f9c9bd', 2); });
part('pg.rake', [-34, -140, 40, 100], c => { shape(c, 'M-4,-126 L4,-126 L4,92 L-4,92Z', '#8a4a1c'); shape(c, 'M-28,-134 L34,-134 L34,-120 L-28,-120Z', '#6f7fae'); for (let i = 0; i < 9; i++) shape(c, `M${-27 + i * 7},-120 l5,0 l-2.5,20Z`, '#c8d2ef', 1.5); });

// ---- Tripitaka: tall five-petal crown, straight robe, ringed staff ------------------------------
limbs('tp', '#f0d9a0', '#fbdcb6', GOLD, 1.35);
part('tp.body', [-54, -98, 58, 96], c => {
  shape(c, 'M-18,-90 L18,-90 C30,-40 38,30 48,88 L-44,88 C-36,30 -30,-40 -18,-90Z', '#f0d9a0');
  shape(c, 'M-18,-90 L10,-90 C28,-40 26,20 10,88 L-44,88 C-36,30 -30,-40 -18,-90Z', '#c92f3f');
  for (let i = 0; i < 5; i++) line(c, `M${-20 - i * 4.4},${-58 + i * 30} L${18 - Math.abs(i - 1.5) * 1.5},${-58 + i * 30}`, 3, GOLD);
  line(c, 'M-4,-88 C2,-30 -6,30 -16,86', 3, GOLD);
  for (let i = 0; i < 5; i++) { cut(c, 'dia', -14 - i * 4, -44 + i * 30, 7); cut(c, 'dia', 9 - i, -44 + i * 30, 6); }
  row(c, 'petal', 26, -20, 36, 70, 5, 6);
});
part('tp.head', [-38, -118, 44, 8], c => {
  shape(c, 'M-14,4 C-26,-10 -28,-40 -14,-50 L22,-50 C32,-40 34,-30 32,-24 L38,-16 L32,-12 C30,-2 20,4 10,4Z', '#fbdcb6');
  shape(c, 'M-18,-24 C-26,-26 -26,-8 -18,-6 C-12,-8 -12,-22 -18,-24Z', '#fbdcb6', 2.5);
  eye(c, 18, -31, .85, .05); line(c, 'M8,-42 C14,-47 22,-46 27,-43', 2.5); line(c, 'M20,-10 C24,-8 28,-9 31,-11', 2.5, VERM);
  shape(c, 'M-26,-46 L34,-46 L32,-56 L-24,-56Z', GOLD);
  for (let i = 0; i < 5; i++) { const x = -20 + i * 12; shape(c, `M${x - 7},-55 C${x - 9},-78 ${x - 3},-${i === 2 ? 102 : 92} ${x},-${i === 2 ? 114 : 102} C${x + 3},-${i === 2 ? 102 : 92} ${x + 9},-78 ${x + 7},-55Z`, i % 2 ? GOLD : VERM, 2.5); cut(c, 'petal', x, -74, 7); }
});
part('tp.staff', [-24, -150, 24, 112], c => { shape(c, 'M-3.5,-116 L3.5,-116 L3.5,106 L-3.5,106Z', '#8a4a1c'); line(c, 'M0,-116 C-30,-126 -18,-150 0,-138 C18,-150 30,-126 0,-116Z', 6); line(c, 'M0,-116 C-30,-126 -18,-150 0,-138 C18,-150 30,-126 0,-116Z', 3, GOLD); line(c, 'M-15,-126 c-7,8 2,16 5,6', 2.5, GOLD); line(c, 'M15,-126 c7,8 -2,16 -5,6', 2.5, GOLD); });

// ---- Sandy: broad, wild beard, big beads, the luggage pole --------------------------------------
limbs('sd', '#2c6fa8', '#8fc3c0', '#d9c27a', 1.35);
part('sd.body', [-52, -98, 52, 40], c => {
  shape(c, 'M-34,-90 L32,-90 C46,-60 42,-20 44,30 L-44,30 C-42,-20 -48,-60 -34,-90Z', '#2c6fa8');
  row(c, 'curl', -26, 8, 26, 8, 3, 11); shape(c, 'M-43,-16 L43,-16 L43,-4 L-43,-4Z', '#d9c27a'); cut(c, 'dia', 0, -10, 7, 0, VERM);
  for (let i = 0; i < 7; i++) { const a = Math.PI * (.08 + i * .14); shape(c, `M${Math.cos(a) * 30 - 7},${-80 + Math.sin(a) * 38} c0,-10 14,-10 14,0 c0,10 -14,10 -14,0Z`, '#f2e6c8', 2); cut(c, 'moon', Math.cos(a) * 30, -80 + Math.sin(a) * 38, 3.5, 0, INK); }
});
part('sd.head', [-58, -78, 52, 40], c => {
  shape(c, 'M-20,-4 C-58,4 -52,-26 -44,-30 C-60,-44 -42,-58 -34,-54 C-36,-74 -12,-76 -4,-66 C10,-78 28,-68 26,-56 L20,-30Z', '#a5321f');
  shape(c, 'M-10,2 C-20,-14 -18,-46 -4,-54 L26,-54 C34,-44 34,-34 34,-30 L42,-20 L34,-16 C32,-4 20,4 10,4Z', '#8fc3c0');
  shape(c, 'M4,-14 C14,-8 28,-12 36,-14 C40,2 34,22 18,36 C16,26 10,30 6,20 C0,22 -8,6 4,-14Z', '#a5321f', 2.5); line(c, 'M12,2 L16,20 M22,0 L24,16', 2);
  eye(c, 20, -34, .9, .2); line(c, 'M8,-46 C16,-50 26,-46 30,-41', 5); shape(c, 'M-16,-58 L28,-58 L28,-50 L-18,-50Z', GOLD, 2.5);
});
part('sd.pole', [-132, -16, 132, 100], c => {
  line(c, 'M-122,6 C-50,-14 50,-14 122,6', 9); line(c, 'M-122,6 C-50,-14 50,-14 122,6', 4, '#b9772f');
  for (const x of [-112, 112]) { line(c, `M${x},4 L${x - 16},36 M${x},4 L${x + 16},36`, 2.5); shape(c, `M${x - 20},34 L${x + 20},34 L${x + 18},92 L${x - 18},92Z`, '#b9772f'); shape(c, `M${x - 20},50 L${x + 20},50 L${x + 19},60 L${x - 19},60Z`, VERM, 2); cut(c, 'flower', x, 76, 10); }
});

// ---- The people of the lost village ----------------------------------------------------------------
limbs('vl', '#9b7a3d', SKIN, '#5f7f4a');
part('vl.body', [-36, -92, 40, 26], c => { shape(c, 'M-20,-84 C-4,-92 14,-90 22,-80 C30,-50 28,-10 34,20 L-28,20 C-30,-20 -32,-60 -20,-84Z', '#9b7a3d'); shape(c, 'M-28,-18 L30,-18 L31,-8 L-29,-8Z', '#5f7f4a', 2.5); row(c, 'slit', -12, -62, 16, -34, 4, 7, .5); row(c, 'petal', -14, 6, 18, 6, 3, 6); });
part('vl.head', [-56, -78, 58, 34], c => {
  shape(c, 'M-10,4 C-20,-10 -20,-34 -10,-40 L24,-40 C30,-30 30,-24 30,-22 L38,-14 L30,-10 C28,0 18,4 8,4Z', SKIN); eye(c, 17, -25, .8, .1);
  shape(c, 'M10,-4 C18,-4 24,-6 28,-8 C26,8 22,20 16,30 C10,18 8,8 10,-4Z', '#f6efe0', 2);
  shape(c, 'M-52,-32 C-24,-44 -8,-60 4,-74 C16,-60 32,-46 54,-34 C24,-26 -20,-24 -52,-32Z', '#e2b04a'); for (let i = 0; i < 5; i++) line(c, `M4,-72 L${-36 + i * 20},-32`, 1.6);
});
part('vl.stick', [-14, -40, 14, 92], c => line(c, 'M0,86 C4,40 -5,10 0,-22 C2,-36 12,-34 9,-24', 6, '#6b3a18'));

limbs('ck', '#f5ead0', SKIN, VERM, 1.25);
part('ck.body', [-48, -94, 56, 26], c => { shape(c, 'M-24,-86 L20,-86 C44,-66 52,-26 44,18 L-40,18 C-46,-24 -42,-66 -24,-86Z', '#e4572e'); shape(c, 'M0,-74 L22,-74 C40,-56 46,-24 40,14 L-2,14 C4,-20 4,-50 0,-74Z', '#fff3d6', 2.5); cut(c, 'flower', 22, -26, 13, 0, VERM); row(c, 'moon', -22, -64, -26, 2, 4, 7); });
part('ck.head', [-46, -84, 46, 10], c => {
  shape(c, 'M-16,4 C-34,-10 -32,-42 -12,-48 L22,-48 C32,-38 32,-28 32,-26 L40,-17 L32,-12 C30,0 18,6 8,6Z', SKIN); eye(c, 18, -30, .9, -.1);
  line(c, 'M16,-9 C24,-15 32,-12 41,-3', 5); shape(c, 'M20,-8 C26,-3 30,-4 34,-7', null, 2);
  shape(c, 'M-24,-42 C-38,-72 -14,-82 0,-74 C12,-84 38,-74 28,-44Z', '#fff3d6'); shape(c, 'M-26,-48 L30,-48 L30,-39 L-25,-39Z', VERM, 2.5); shape(c, 'M-24,-46 C-44,-54 -46,-36 -28,-38Z', VERM, 2.5);
});
part('ck.ladle', [-24, -66, 18, 30], c => { line(c, 'M0,24 L0,-46', 6, '#8a4a1c'); shape(c, 'M-20,-58 L12,-58 C12,-38 -20,-38 -20,-58Z', '#c8d2ef'); });

limbs('gd', '#7d2747', SKIN, '#4a6db0', 1.2);
part('gd.body', [-48, -100, 48, 34], c => {
  shape(c, 'M-30,-90 L28,-90 C38,-56 34,-16 40,24 L-38,24 C-34,-16 -40,-56 -30,-90Z', '#4a6db0');
  for (let r = 0; r < 5; r++) for (let i = 0; i < 5; i++) cut(c, 'moon', -20 + i * 10 + (r % 2) * 4, -70 + r * 13, 4.6, 1.57);
  shape(c, 'M-35,-10 L37,-10 L38,2 L-36,2Z', GOLD, 2.5); shape(c, 'M-42,-80 C-46,-98 -16,-98 -14,-84 C-18,-72 -36,-70 -42,-80Z', GOLD, 2.5); shape(c, 'M12,-84 C14,-98 44,-98 42,-80 C36,-70 18,-72 12,-84Z', GOLD, 2.5);
});
part('gd.head', [-40, -122, 48, 10], c => {
  shape(c, 'M-12,4 C-20,-10 -20,-40 -10,-46 L24,-46 C32,-38 32,-26 32,-24 L39,-15 L32,-11 C30,0 18,4 8,4Z', SKIN); eye(c, 18, -29, .95, .25); line(c, 'M8,-40 C16,-44 26,-38 31,-34', 5); line(c, 'M18,-7 L30,-9', 3);
  shape(c, 'M-26,2 C-30,-30 -28,-62 4,-70 C30,-64 34,-52 33,-42 L-8,-40 C-12,-24 -12,-8 -12,2Z', '#7d2747'); shape(c, 'M-28,-44 L35,-46 L36,-38 L-28,-36Z', GOLD, 2.5);
  shape(c, 'M0,-70 C-10,-100 -34,-104 -32,-118 C-4,-120 18,-104 8,-70Z', VERM, 2.5); cut(c, 'petal', -8, -100, 9, -.6);
});
part('gd.spear', [-18, -168, 18, 112], c => { line(c, 'M0,106 L0,-128', 7); line(c, 'M0,106 L0,-128', 3.5, '#b9772f'); shape(c, 'M0,-164 C10,-148 10,-138 4,-126 L-4,-126 C-10,-138 -10,-148 0,-164Z', '#c8d2ef', 2.5); shape(c, 'M-5,-124 L5,-124 L14,-98 L6,-102 L0,-94 L-6,-102 L-14,-98Z', VERM, 2); });

// ---- Three camp ghosts, each its own outline -------------------------------------------------------
part('g1', [-66, -206, 74, 6], c => { // a paper lantern with a hungry tongue
  shape(c, 'M-20,-36 C-34,-14 -52,-18 -60,0 C-30,2 -10,-8 6,-2 C22,-12 34,-20 22,-38Z', '#8c7be0');
  shape(c, 'M-40,-170 C-68,-130 -66,-70 -34,-38 L34,-38 C66,-70 66,-130 40,-170Z', '#b9a4ff'); for (const y of [-146, -118, -90, -62]) line(c, `M${-52 + Math.abs(y + 104) * .16},${y} C-20,${y + 10} 20,${y + 10} ${52 - Math.abs(y + 104) * .16},${y}`, 2);
  shape(c, 'M-30,-170 L30,-170 L24,-186 L-24,-186Z', INDIGO); line(c, 'M0,-186 C-4,-204 10,-204 8,-194', 4); shape(c, 'M-28,-38 L28,-38 L22,-28 L-22,-28Z', INDIGO);
  eye(c, -8, -124, 1.4); eye(c, 32, -124, 1.2); shape(c, 'M-12,-86 C6,-76 30,-76 44,-90 C46,-72 30,-58 14,-58 C-2,-60 -10,-72 -12,-86Z', INK); shape(c, 'M14,-70 C28,-70 34,-40 52,-34 C64,-30 72,-44 60,-50 C48,-54 44,-76 28,-74Z', '#ff6f7d', 2.5);
});
part('g2', [-60, -216, 60, 6], c => { // a folded paper umbrella on one leg
  shape(c, 'M-6,-46 L6,-46 L7,-14 L30,-8 L30,0 L-14,0 L-14,-8 L-6,-14Z', '#e8c9ff');
  shape(c, 'M0,-206 C10,-150 34,-100 54,-52 C40,-60 34,-44 26,-42 C16,-56 8,-40 0,-38 C-8,-40 -16,-56 -26,-42 C-34,-44 -40,-60 -54,-52 C-34,-100 -10,-150 0,-206Z', '#5b4ac2'); for (const x of [-27, 0, 27]) line(c, `M0,-200 L${x},-44`, 2);
  cut(c, 'petal', -22, -76, 9, .4); cut(c, 'petal', 24, -72, 9, -.4); shape(c, 'M-2,-216 L4,-216 L6,-196 L-5,-196Z', GOLD, 2);
  eye(c, 2, -112, 2.1); shape(c, 'M-6,-84 C4,-78 14,-80 20,-88 C20,-70 0,-68 -6,-84Z', INK, 0);
});
part('g3', [-104, -210, 104, 6], c => { // long hair, long water sleeves, no feet
  shape(c, 'M-24,-132 C-60,-140 -84,-120 -98,-84 C-84,-92 -78,-70 -66,-84 C-56,-100 -40,-100 -26,-98Z', '#ff9fd0'); shape(c, 'M24,-132 C58,-150 86,-130 98,-98 C84,-102 80,-82 66,-92 C54,-104 38,-100 26,-98Z', '#ff9fd0');
  shape(c, 'M-24,-136 L24,-136 C30,-90 34,-50 22,-22 C14,-34 10,-10 0,0 C-8,-16 -18,-26 -30,-10 C-38,-50 -32,-90 -24,-136Z', '#d56bc4'); row(c, 'flower', 0, -108, 0, -44, 3, 12);
  shape(c, 'M-22,-128 C-36,-160 -34,-200 4,-204 C36,-202 36,-170 30,-150 L20,-140Z', INK); shape(c, 'M-6,-138 C-12,-160 -6,-182 14,-184 C30,-178 32,-162 34,-158 L28,-150 C26,-140 10,-134 -6,-138Z', '#ffe6f2', 2.5); eye(c, 17, -164, .85); shape(c, 'M20,-146 l8,-2 l-3,5Z', VERM, 1); cut(c, 'flower', -10, -192, 10, 0, '#ff9fd0');
});

// ---- The Word-Eater: all mouth, horns, a belly full of words ------------------------------------------
part('we.body', [-190, -250, 130, 10], c => {
  shape(c, 'M-60,-228 C-20,-248 60,-230 84,-190 C120,-120 126,-40 96,0 L-110,0 C-160,-30 -170,-100 -140,-150 C-168,-150 -180,-170 -176,-190 C-150,-176 -130,-190 -122,-176 C-112,-200 -90,-220 -60,-228Z', INDIGO, 4);
  for (let i = 0; i < 6; i++) { const x = -146 + i * 22, y = -128 - Math.sin(i * .7) * 86; shape(c, `M${x},${y + 8} L${x - 16},${y - 30} L${x + 18},${y - 6}Z`, '#7f49c9', 3); }
  shape(c, 'M-30,-150 C40,-176 100,-120 92,-66 C84,-16 10,-6 -30,-22 C-70,-40 -80,-126 -30,-150Z', '#8f6be8', 3); row(c, 'curl', -120, -40, -84, -24, 2, 18); row(c, 'curl', -130, -100, -100, -120, 2, 16);
  shape(c, 'M-104,-14 C-120,-2 -110,4 -70,2 L-58,-14Z', '#7f49c9', 3); shape(c, 'M50,-14 C36,-2 44,4 100,2 L108,-14Z', '#7f49c9', 3);
});
part('we.head', [-76, -140, 180, 40], c => {
  shape(c, 'M-30,-76 C-70,-96 -70,-128 -44,-136 C-48,-112 -20,-104 -4,-92Z', GOLD, 3); shape(c, 'M34,-94 C24,-122 44,-140 70,-136 C54,-122 64,-104 74,-88Z', GOLD, 3);
  shape(c, 'M-60,20 C-76,-40 -40,-96 24,-98 C84,-100 116,-70 128,-44 C160,-42 176,-20 172,4 L150,6 L-10,30Z', '#4a3bb0', 4);
  shape(c, 'M0,-84 C40,-96 84,-80 100,-52 C70,-66 30,-66 0,-52Z', '#7f49c9', 3); eye(c, 74, -44, 2.4, .35); line(c, 'M44,-66 C66,-74 90,-60 106,-44', 7);
  cut(c, 'curl', -18, -34, 24, .2); cut(c, 'petal', 156, -24, 6, 1.3, INK); row(c, 'moon', -40, -6, -36, 10, 2, 7);
  for (let i = 0; i < 8; i++) shape(c, `M${4 + i * 21},${26 - i * 3} l17,-2 l-7,${i % 2 ? 20 : 30}Z`, '#fff6dc', 2.5);
});
part('we.jaw', [-24, -24, 176, 74], c => {
  for (let i = 0; i < 7; i++) shape(c, `M${20 + i * 20},8 l16,0 l-9,-${i % 2 ? 18 : 28}Z`, '#fff6dc', 2.5);
  shape(c, 'M-16,-8 C10,10 90,8 160,2 C174,12 164,36 140,46 C80,70 10,62 -14,34Z', '#4a3bb0', 4); row(c, 'petal', 20, 32, 130, 28, 6, 8, 1.57);
});
part('we.claw', [-24, -14, 84, 76], c => { shape(c, 'M-16,-6 C10,-16 44,10 56,34 C40,44 14,50 -6,34Z', '#4a3bb0', 3.5); for (let i = 0; i < 4; i++) shape(c, `M${20 + i * 11},${44 - i * 3} C${26 + i * 13},${58} ${38 + i * 12},${64 - i * 4} ${46 + i * 10},${60 - i * 7} C${40 + i * 8},50 ${36 + i * 8},44 ${32 + i * 9},${36 - i * 2}Z`, GOLD, 2); });

// ---- Rigs --------------------------------------------------------------------------------------------
const RIGS = {
  wukong: { h: 270, root: at('wk.body', 'body', 0, -88, 0, [at('wk.tail', 'tail', -16, -6, 0, [], true), leg('wk', 'legB', -11, 0, .16), leg('wk', 'legF', 11, 0, -.12), arm('wk', 'b', -10, -72, .7, -.9, [], true), at('wk.head', 'head', 0, -82, 0, [at('wk.plume', 'plume', 0, -58, -.35, [], true), at('wk.plume', 'plume2', 6, -58, .1, [], true)]), arm('wk', 'f', 8, -72, -.75, -.7, [at('wk.staff', 'staff', 1, 44, 1.2, [], true)])]) },
  pigsy: { h: 270, root: at('pg.body', 'body', 0, -84, 0, [leg('pg', 'legB', -18, 0, .1), leg('pg', 'legF', 18, 0, -.08), arm('pg', 'b', -20, -74, .5, -.5, [], true), at('pg.head', 'head', 2, -84, 0, [at('pg.ear', 'earB', 2, -44, .25, [], true), at('pg.ear', 'ear', -10, -42, 0)]), arm('pg', 'f', 6, -72, -.55, -.9, [at('pg.rake', 'rake', 1, 44, 1.3, [], true)])]) },
  tripitaka: { h: 290, root: at('tp.body', 'body', 0, -90, 0, [arm('tp', 'b', -8, -78, .2, -.6, [], true), at('tp.head', 'head', 0, -88), arm('tp', 'f', 8, -76, -.65, -.95, [at('tp.staff', 'staff', 1, 44, 1.55, [], true)])]) },
  sandy: { h: 260, root: at('sd.body', 'body', 0, -88, 0, [leg('sd', 'legB', -20, 6, .1), leg('sd', 'legF', 20, 6, -.08), at('sd.pole', 'pole', 0, -92, 0, [], true), arm('sd', 'b', -26, -74, .3, -.4, [], true), at('sd.head', 'head', 0, -86), arm('sd', 'f', 22, -74, -.5, -1.5)]) },
  villager: { h: 240, root: at('vl.body', 'body', 0, -88, .08, [leg('vl', 'legB', -10, 0, .05), leg('vl', 'legF', 12, 0, -.12), arm('vl', 'b', -10, -72, .3, -.5, [], true), at('vl.head', 'head', 6, -84, 0), arm('vl', 'f', 12, -70, -.6, -.6, [at('vl.stick', 'stick', 1, 44, 1.05, [], true)])]) },
  cook: { h: 255, root: at('ck.body', 'body', 0, -88, 0, [leg('ck', 'legB', -14, 0, .1), leg('ck', 'legF', 16, 0, -.08), arm('ck', 'b', -16, -74, .5, -.5, [], true), at('ck.head', 'head', 0, -84), arm('ck', 'f', 8, -72, -.9, -1.1, [at('ck.ladle', 'ladle', 1, 44, 2, [], true)])]) },
  guard: { h: 290, root: at('gd.body', 'body', 0, -88, 0, [leg('gd', 'legB', -14, 0, .1), leg('gd', 'legF', 16, 0, -.08), arm('gd', 'b', -22, -76, .3, -.3, [], true), at('gd.head', 'head', 0, -88), arm('gd', 'f', 20, -74, -.6, -.8, [at('gd.spear', 'spear', 1, 44, 1.4, [], true)])]) },
  lantern: { h: 215, float: 1, root: at('g1', 'body', 0, -18) },
  umbrella: { h: 220, hop: 1, root: at('g2', 'body', 0, 0) },
  sleeves: { h: 220, float: 1, root: at('g3', 'body', 0, -14) },
  wordeater: { h: 360, root: at('we.body', 'body', 0, 0, 0, [at('we.claw', 'claw', 70, -120, .2, [], true), at('we.jaw', 'jaw', 20, -178, .16), at('we.head', 'head', 20, -214, 0), at('we.claw', 'claw2', 40, -90, .3)]) },
};
/** Draw one puppet. pose adds an angle to each named joint; o: { s: scale, flip, rods, alpha }. */
function puppet(c, name, x, y, pose = {}, o = {}) {
  const rig = RIGS[name], s = o.s || 1;
  c.save(); c.translate(x, y); c.scale(o.flip ? -s : s, s); if (o.alpha != null) c.globalAlpha *= o.alpha;
  if (o.rods !== false) { c.strokeStyle = 'rgba(60,16,28,.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-4, -120); c.lineTo(-26, 66); c.moveTo(34, -110); c.lineTo(56, 66); c.stroke(); }
  c.translate(pose.dx || 0, pose.dy || 0); if (pose.lean) c.rotate(pose.lean);
  const node = n => {
    c.save(); c.translate(n.x, n.y); c.rotate(n.r + (pose[n.k] || 0));
    for (const k of n.kids) if (k.back) node(k);
    put(c, sprite(n.p, B[n.p].box, B[n.p].draw));
    for (const k of n.kids) if (!k.back) node(k);
    c.restore();
  };
  node(rig.root); c.restore();
}

// ---- Props: cx,cy at their middle, about 110 px -----------------------------------------------------------
const PROPS = {
  water: c => { shape(c, 'M-34,-26 L34,-26 L26,40 L-26,40Z', '#b9772f'); shape(c, 'M-37,-34 L37,-34 L36,-20 L-36,-20Z', '#d79a4a'); shape(c, 'M-30,-30 C-14,-44 -4,-24 8,-34 C18,-42 26,-34 30,-30Z', '#46b5e8', 2.5); line(c, 'M-34,-30 C-30,-62 30,-62 34,-30', 4); shape(c, 'M0,-10 C12,6 12,18 0,20 C-12,18 -12,6 0,-10Z', '#46b5e8', 2); row(c, 'slit', -20, 30, 20, 30, 4, 5); },
  fire: c => { shape(c, 'M0,-52 C14,-30 38,-22 32,8 C30,28 14,34 0,34 C-18,34 -34,24 -32,4 C-30,-10 -18,-12 -16,-28 C-6,-24 -4,-38 0,-52Z', VERM); shape(c, 'M2,-20 C10,-8 20,0 14,16 C10,28 -10,28 -14,14 C-16,0 -2,-4 2,-20Z', '#ffd24a', 2); shape(c, 'M-42,38 L38,26 L42,36 L-38,48Z', '#7a3f1a', 2.5); shape(c, 'M-38,26 L42,38 L38,48 L-42,36Z', '#8a4a1c', 2.5); },
  stone: c => { shape(c, 'M-44,34 C-54,6 -34,-26 -6,-30 C22,-36 48,-6 46,34Z', '#8d8aa6'); cut(c, 'curl', -12, 2, 14); cut(c, 'moon', 22, 10, 9, .4); line(c, 'M-20,-18 L-4,-4 L-10,10', 2); },
  rice: c => { shape(c, 'M-34,-6 C-34,-40 34,-40 34,-6Z', '#fffaf0'); for (const [x, y] of [[-18, -18], [-4, -26], [10, -16], [20, -20], [-8, -12]]) cut(c, 'petal', x, y, 4, x, '#e8d9b8'); shape(c, 'M-42,-8 L42,-8 C40,24 20,36 14,38 L14,44 L-14,44 L-14,38 C-20,36 -40,24 -42,-8Z', VERM); row(c, 'flower', -20, 10, 20, 10, 3, 11); },
  rice2: c => { c.save(); c.translate(-26, 6); c.scale(.74, .74); PROPS.rice(c); c.restore(); c.save(); c.translate(28, 6); c.scale(.74, .74); PROPS.rice(c); c.restore(); },
  bowls2: c => { for (const x of [-28, 28]) { shape(c, `M${x - 28},-12 L${x + 28},-12 C${x + 26},16 ${x + 10},24 ${x + 10},24 L${x + 10},32 L${x - 10},32 L${x - 10},24 C${x - 10},24 ${x - 26},16 ${x - 28},-12Z`, '#3f7fc4'); cut(c, 'flower', x, 4, 9); } },
  fish: c => { shape(c, 'M-50,-22 C-36,-10 -30,-6 -22,-8 C-6,-32 34,-34 52,-2 C36,28 -6,28 -22,8 C-30,8 -36,12 -50,26 C-44,10 -44,-6 -50,-22Z', '#f0713a'); for (let i = 0; i < 6; i++) cut(c, 'moon', -8 + (i % 3) * 13, -9 + Math.floor(i / 3) * 14, 6); eye(c, 36, -7, .7); shape(c, 'M2,-26 C8,-44 24,-40 26,-24Z', GOLD, 2.5); },
  tea: c => { shape(c, 'M-30,-14 C-44,20 -26,38 0,38 C28,38 44,20 30,-14Z', JADE); shape(c, 'M34,0 C50,-2 48,-18 60,-22 L64,-14 C56,-8 56,14 34,18Z', JADE); line(c, 'M-34,-4 C-62,-8 -58,30 -32,24', 6); line(c, 'M-34,-4 C-62,-8 -58,30 -32,24', 2.5, '#8fd0a8'); shape(c, 'M-28,-14 C-18,-30 18,-30 28,-14Z', '#8fd0a8'); shape(c, 'M-5,-28 C-8,-38 8,-38 5,-28Z', GOLD, 2); cut(c, 'flower', 0, 12, 15); line(c, 'M52,-34 C46,-44 58,-48 52,-58', 2.5, '#fff6dc'); },
  left: c => { shape(c, 'M-58,0 L-22,-36 L-22,-16 C10,-18 40,-6 48,36 C30,14 6,12 -22,14 L-22,36Z', '#e2602c'); row(c, 'dia', -36, 0, 18, 2, 4, 8); },
  right: c => { c.scale(-1, 1); shape(c, 'M-58,0 L-22,-36 L-22,-16 C10,-18 40,-6 48,36 C30,14 6,12 -22,14 L-22,36Z', '#2d8fb3'); row(c, 'dia', -36, 0, 18, 2, 4, 8); },
  gate: c => { shape(c, 'M-40,44 L-40,-24 L40,-24 L40,44Z', '#8e2f35'); line(c, 'M0,-22 L0,44', 3); shape(c, 'M-56,-22 C-40,-28 -34,-44 -30,-50 L30,-50 C34,-44 40,-28 56,-22Z', JADE); row(c, 'slit', -28, -34, 28, -34, 5, 6, 1.57); for (const x of [-20, 20]) { cut(c, 'flower', x, -4, 11, 0, GOLD); cut(c, 'dia', x, 24, 8); } },
  moon: c => { shape(c, 'M10,-46 C-40,-46 -56,14 -18,38 C6,52 40,40 46,12 C20,26 -8,4 10,-46Z', '#ffe58a'); cut(c, 'curl', -18, 6, 12, .6, '#e9a93a'); cut(c, 'moon', 4, 30, 6, .5, '#e9a93a'); },
  mountain: c => { shape(c, 'M-58,40 C-44,10 -36,-6 -26,-14 C-18,2 -14,6 -10,2 C-2,-30 6,-44 14,-50 C26,-34 34,-4 58,40Z', '#3b8f86'); line(c, 'M-26,-8 L-32,16 M14,-44 L6,-14 L16,2', 2.5); cut(c, 'curl', 20, 18, 13); cut(c, 'curl', -26, 24, 9); },
  sun: c => { for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * Math.PI / 6); shape(c, 'M-7,-32 L0,-54 L7,-32Z', i % 2 ? VERM : GOLD, 2); c.restore(); } shape(c, 'M0,-34 C22,-34 34,-20 34,0 C34,22 20,34 0,34 C-22,34 -34,20 -34,0 C-34,-20 -22,-34 0,-34Z', '#ffb52e'); cut(c, 'flower', 0, 0, 22, 0, '#fff1c2'); },
  river: c => { for (let i = 0; i < 3; i++) shape(c, `M-56,${-22 + i * 22} C-40,${-42 + i * 22} -28,${-6 + i * 22} -10,${-24 + i * 22} C6,${-42 + i * 22} 20,${-6 + i * 22} 56,${-26 + i * 22} L56,${-4 + i * 22} C20,${14 + i * 22} 6,${-20 + i * 22} -10,${-4 + i * 22} C-28,${16 + i * 22} -40,${-20 + i * 22} -56,${-2 + i * 22}Z`, ['#7fd3ea', '#46b5e8', '#2d8fc0'][i], 2.5); },
  boat: c => { shape(c, 'M-58,6 C-30,20 30,20 58,2 C52,30 36,40 0,40 C-36,40 -52,32 -58,6Z', '#a4552a'); row(c, 'slit', -28, 26, 28, 26, 5, 6); shape(c, 'M-26,10 C-28,-30 28,-30 26,10Z', '#e2b04a'); line(c, 'M-10,12 L-10,-18 M8,12 L8,-19', 2); },
};
function prop(c, name, x, y, s = 1, r = 0) { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); put(c, sprite('prop.' + name, [-68, -64, 70, 56], PROPS[name])); c.restore(); }
/** The lamp: a hanging lantern whose flame is the player's health. */
function lantern(c, x, y, v, t) {
  c.save(); c.translate(x, y); const f = Math.max(.12, v);
  const g = c.createRadialGradient(0, 2, 2, 0, 2, 46); g.addColorStop(0, `rgba(255,225,130,${.85 * f})`); g.addColorStop(1, 'rgba(255,180,60,0)'); c.fillStyle = g; c.fillRect(-46, -46, 92, 92);
  put(c, sprite('lamp', [-24, -30, 24, 34], k => { shape(k, 'M-14,-18 C-26,-6 -26,12 -14,22 L14,22 C26,12 26,-6 14,-18Z', '#e2432d', 2.5); shape(k, 'M-8,-12 C-14,-4 -14,10 -8,17 L8,17 C14,10 14,-4 8,-12Z', '#ffe08a', 2); shape(k, 'M-12,-24 L12,-24 L14,-18 L-14,-18Z', GOLD, 2); shape(k, 'M-14,22 L14,22 L11,28 L-11,28Z', GOLD, 2); }));
  c.scale(.55 + f * .5, (.4 + f * .75) * (1 + Math.sin(t * 13) * .06)); shape(c, 'M0,-14 C6,-4 9,2 6,8 C3,13 -4,13 -6,8 C-9,1 -3,-2 0,-14Z', '#ff8a1f', 1.5); c.restore();
}
