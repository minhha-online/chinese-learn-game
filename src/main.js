// The game: the one-shot's script, carried over as it was. The grow step splits it
// by what the code does and moves it to TypeScript.
import './config.js';
import * as THREE from 'three';
import { HZ } from './hanzi-data.js';
import { WORDS, LINES } from './words.js';
import { VOICE } from './voice.js';
import { ramp, mat, M, G, bake, tube, cone, box, ring, figure, animate, hanziGeo, sign, well, campfire, bucket, boulder, teaTable, spring, scenery, skyDome } from './models.js';

'use strict';
// ---- Built to be checked ----------------------------------------------------------------
const params = new URLSearchParams(location.search), $ = id => document.getElementById(id);
const tune = new Proxy({}, { get: (_, k) => CONFIG[k].value }), STEP = 1 / 60, CHEAP = params.get('render') === 'cheap';
const clock = window.GAME_CLOCK || { now: () => performance.now() / 1000 }, events = [];
let seed = Number(params.get('seed')) || CONFIG.seed;
function rng() { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), seed | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
const V = (vi, en) => ({ vi, en });

// ---- Save: its own, so the 2D game's progress is never touched ------------------------------
const KEY = 'stolen-words-3d'; let save = { lang: 'vi', words: {} };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.words) save = Object.assign(save, s); } catch (e) { /* a blocked or broken save starts fresh */ }
if (params.get('lang')) save.lang = params.get('lang') === 'en' ? 'en' : 'vi';
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode: play on */ } };
const T = o => typeof o === 'string' ? o : o[save.lang];
const svg = ch => `<svg class="hz" viewBox="0 -900 1024 1024" role="img" aria-label="${ch}"><g transform="scale(1,-1)">${HZ[ch].s.map(d => `<path d="${d}"/>`).join('')}</g></svg>`;
const rich = s => [...T(s)].map(ch => HZ[ch] ? svg(ch) : ch === '。' ? '<span lang="zh">.</span>' : ch === '！' ? '!' : ch).join(''); // our own text only
function award(words, skill, clean) { for (const w of words) { const s = save.words[w] || (save.words[w] = [0, 0, 0]); if (!q.won.includes(w)) q.won.push(w); s[skill] = clamp(s[skill] + (clean ? 1 : -1), 0, 5); } if (clean) q.clean++; q.asked++; store(); }

// ---- Sound, the recorded Chinese voice (voice.js), and the device's own voice for a word with no recording ------------------------------------------------
let audio = null, muted = false, voice = null;
function startAudio() {
  if (!audio) { const ac = window.GAME_AUDIO || new (window.AudioContext || window.webkitAudioContext)(); const out = ac.createGain(); out.gain.value = muted ? 0 : tune.volume; out.connect(ac.destination); audio = { ac, out }; }
  if (audio.ac.state === 'suspended') audio.ac.resume();
}
function setMuted(m) { muted = m; if (audio) audio.out.gain.value = m ? 0 : tune.volume; if (m && playing && playing.stop) { playing.stop(); playing = null; } if (m && window.speechSynthesis) speechSynthesis.cancel(); }
addEventListener('tune', () => setMuted(muted));
function pluck(f, dur = .5, type = 'triangle', vol = .3, wait = 0) {
  if (!audio || muted) return; const t = audio.ac.currentTime + wait;
  for (const [m, v] of [[1, vol], [2.01, vol * .3]]) { const o = audio.ac.createOscillator(), g = audio.ac.createGain(); o.type = type; o.frequency.setValueAtTime(f * m * 1.015, t); o.frequency.exponentialRampToValueAtTime(f * m, t + .05); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + dur / m); o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur); }
}
const PENTA = [392, 440, 523, 587, 659, 784, 880, 1047];
const sfx = {
  tap: () => pluck(330, .12, 'triangle', .15), stroke: i => pluck(PENTA[i % 8], .45), good: () => [2, 4, 5, 7].forEach((n, i) => pluck(PENTA[n], .7, 'triangle', .28, i * .09)),
  bad: () => { pluck(130, .25, 'square', .1); pluck(98, .35, 'triangle', .3, .08); }, gong: () => { pluck(98, 2.2, 'sine', .5); pluck(147, 1.8, 'sine', .22); pluck(233, 1.2, 'sine', .1); },
  bite: () => { pluck(70, .5, 'sawtooth', .2); pluck(55, .7, 'sine', .5); }, win: () => [0, 2, 3, 4, 5, 6, 7].forEach((n, i) => pluck(PENTA[n], .9, 'triangle', .3, i * .12)),
};
function findVoice() {
  if (!window.speechSynthesis) return; const v = speechSynthesis.getVoices().filter(v => /^(zh|cmn)/i.test(v.lang) && !/HK|yue/i.test(v.lang + v.name));
  const rank = v => (/CN|Hans/i.test(v.lang) ? 2 : 0) + (v.localService ? 1 : 0); voice = v.sort((a, b) => rank(b) - rank(a))[0] || null;
}
if (window.speechSynthesis) { findVoice(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', findVoice); }
const canHear = hz => !muted && (hz in VOICE || !!voice);
const clips = {}; let playing = null; // decoded recordings, and the one now sounding
function playClip(hz, slow) {
  if (!audio) return; const key = hz + (slow ? '/slow' : ''), ask = playing = {}, start = buf => { // a newer line replaces an older one still decoding
    if (playing !== ask || muted) return; const s = audio.ac.createBufferSource(), g = audio.ac.createGain(); g.gain.value = 1.8; s.buffer = buf; s.connect(g).connect(audio.out); s.start(); ask.stop = () => s.stop(); };
  if (clips[key]) return start(clips[key]);
  const raw = Uint8Array.from(atob(VOICE[hz][slow ? 1 : 0]), c => c.charCodeAt(0)).buffer;
  audio.ac.decodeAudioData(raw, buf => { clips[key] = buf; start(buf); }, () => events.push('novoice ' + hz));
}
let talkT = 0; // seconds a mouth or an ear keeps moving
function say(hz, slow) {
  talkT = .5 + [...hz].length * .28 * (slow ? 1.6 : 1); events.push('say ' + hz); if (playing && playing.stop) playing.stop(); playing = null; if (!canHear(hz)) return;
  if (hz in VOICE) return playClip(hz, slow);
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(hz); u.voice = voice; u.lang = voice.lang; u.rate = slow ? .55 : .85; speechSynthesis.speak(u);
}

// ---- The world -------------------------------------------------------------------------------
const canvas = $('game'), renderer = new THREE.WebGLRenderer({ canvas, antialias: !CHEAP, powerPreference: 'high-performance' });
const small = Math.min(innerWidth, innerHeight) < 600; renderer.setPixelRatio(CHEAP ? .5 : Math.min(devicePixelRatio || 1, small ? 1.5 : 2)); renderer.shadowMap.enabled = !CHEAP; renderer.shadowMap.type = THREE.PCFShadowMap;
const world = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, .1, 260); world.fog = new THREE.Fog(0xf2a878, 32, 88); const dome = skyDome(); world.add(dome);
world.add(new THREE.HemisphereLight(0xffe2c4, 0x7a6a9c, 1.7)); const sun = new THREE.DirectionalLight(0xffd09a, 2.5); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 70 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; world.add(sun, sun.target);
const solids = scenery(world, rng), place = (o, x, z, r = 0, solid = 0) => { o.position.set(x, 0, z); o.rotation.y = r; world.add(bake(o)); if (solid) solids.push([x, z, solid]); return o; };
const things = { well: place(well(), 0, 0, 0, 1.45), fire: place(campfire(), -5.4, 4.2, 0, .85), bucket: place(bucket(), 5.2, 3.2, 0, .55), stone: place(boulder(), -2.9, 8.4, 0, .95), tea: place(teaTable(), 8, 5.2, .4, 1.1), signFire: place(sign('火', -1), -2.7, -9.4, .12, .3), signWater: place(sign('水', 1), 2.7, -9.4, -.12, .3), forge: place(campfire(1.9), -9, -20.4, 0, 1.6), spring: place(spring(), 9, -20.8, -.4, 0) }; solids.push([9.8, -22.4, 1.6]);
for (const [x, z, y, i] of [[-5.4, 4.2, 1.1, 9], [-9, -20.4, 1.8, 22]]) { const l = new THREE.PointLight(0xff8a3a, i, 13); l.position.set(x, y, z); world.add(l); }
const cast = { wukong: figure('wukong'), pigsy: figure('pigsy'), tripitaka: figure('tripitaka'), sandy: figure('sandy'), villager: figure('villager') }; for (const k in cast) world.add(cast[k]); cast.villager.position.set(2.6, 0, 1.9); solids.push([2.6, 1.9, .5]);
const token = M(world, hanziGeo('水'), new THREE.MeshToonMaterial({ color: 0x5fd0ff, gradientMap: ramp, emissive: 0x2a9fe0, emissiveIntensity: .7 }), 9, 1.5, -20.2, 0, 0, 0, 1.5); token.visible = false;
const markers = Array.from({ length: 3 }, () => { const g = G(world); M(g, ring(.95, .06, 36), mat(0xffcf3a, { glow: .8 }), 0, .06, 0, Math.PI / 2).castShadow = false; g.userData.tip = M(g, cone(.24, .5, 4), mat(0xffcf3a, { glow: .8 }), 0, 2.4, 0, Math.PI); const beam = M(g, tube(.5, .8, 9, 20), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide, fog: false }), 0, 4.5, 0); beam.castShadow = beam.receiveShadow = false; g.visible = false; return g; });
const goalRing = M(world, ring(.32, .04, 20), mat(0xffffff, { glow: .8 }), 0, .06, 0, Math.PI / 2); goalRing.visible = goalRing.castShadow = false;
const BITS = 150, bitsM = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.09), new THREE.MeshBasicMaterial({ color: 0xffffff }), BITS), bits = Array.from({ length: BITS }, () => ({ t: 0 })), dummy = new THREE.Object3D(); bitsM.frustumCulled = false; world.add(bitsM); let bitAt = 0;
function burst(x, y, z, n, cols, up = 5) { for (let i = 0; i < n; i++) { const b = bits[bitAt = (bitAt + 1) % BITS], a = rng() * 6.283, v = .6 + rng() * 2.6; Object.assign(b, { x, y, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: up * (.6 + rng() * .7), t: 1 + rng() * .8, s: .6 + rng() }); bitsM.setColorAt(bitAt, new THREE.Color(cols[i % cols.length])); } if (bitsM.instanceColor) bitsM.instanceColor.needsUpdate = true; }

// ---- The quest: one stage, told by walking --------------------------------------------------------
const NAMES = { wukong: V('Ngộ Không', 'Wukong'), pigsy: V('Bát Giới', 'Pigsy'), tripitaka: V('Đường Tăng', 'Tripitaka'), sandy: V('Sa Tăng', 'Sandy'), villager: V('Ông lão', 'Old villager') };
const at = (o, reach, y = 2.4) => ({ x: o.position.x, z: o.position.z, reach, y });
const QUEST = {
  intro: { who: 'wukong', say: V('Quỷ Nuốt Chữ đã ăn mất chữ của ngôi làng này. Vào xem ai cần giúp nào!', 'The Word-Eater swallowed this village’s words. Let us see who needs help!'), next: 'meet' },
  meet: { who: 'wukong', say: V('Ông lão bên giếng đang gọi. Lại gần ông nhé.', 'Someone by the well is calling. Walk over to them.'), go: () => [{ ...at(cast.villager, 2.1, 3), act: () => to('listen') }] },
  listen: { who: 'pigsy', enter: () => { q.swing = .6; }, line: '我想喝水。', hear: true, say: V('Bát Giới dỏng tai: ông cần gì? Nghe rồi đi tới món đó.', 'Pigsy pricks up his ears: what do they need? Listen, then walk to it.'), go: () => [
    { ...at(things.fire, 2.1), id: 'fire', no: V('Bát Giới: “Lửa à? Khát mà uống lửa thì thành heo quay mất!”', 'Pigsy: “Fire? Drink that and you get roast pig!”') },
    { ...at(things.bucket, 1.7, 1.9), id: 'bucket', act: () => solved(['我', '想', '喝', '水'], 0, things.bucket) },
    { ...at(things.stone, 2.2, 2.2), id: 'stone', no: V('Bát Giới: “Đá thì ta gặm thử rồi. Không ngon.”', 'Pigsy: “I have tried eating stones. Not tasty.”') }], after: V('Đúng rồi, nước! Nhưng gàu này sắp cạn. Phải tìm lại chữ 水.', 'Yes, water! But this bucket is almost empty. We must find the word 水.'), next: 'read' },
  read: { who: 'tripitaka', say: V('Theo đường sau giếng tới ngã ba. Đọc biển: lối nào có nước?', 'Take the road behind the well to the fork. Read the signs: which way is water?'), go: () => [
    { x: -3.6, z: -11.6, reach: 1.5, y: 3.6, id: 'roadFire', no: V('Đường Tăng: “Áo cà sa của ta cháy mất! Đó là 火, lửa.”', 'Tripitaka: “My robe is on fire! That sign was 火, fire.”'), burn: true },
    { x: 3.6, z: -11.6, reach: 1.5, y: 3.6, id: 'roadWater', act: () => { solved(['水'], 1, { position: { x: 3.6, z: -11.6 } }, '水', 'fetch'); } }] },
  fetch: { who: 'tripitaka', enter: () => { token.visible = true; }, say: V('Kìa! Chữ 水 lơ lửng trên suối cạn. Tới lấy đi!', 'Look! The word 水 floats over the dry spring. Go and take it!'), go: () => [{ x: 9, z: -19.4, reach: 1.7, y: 3.4, act: () => { q.carry = true; sfx.good(); say('水'); burst(9, 1.6, -20, 40, [0x7fe0ff, 0xffffff, 0x46b5e8]); to('carry'); } }] },
  carry: { who: 'wukong', say: V('Mang chữ 水 về giếng ở giữa làng.', 'Carry the word 水 back to the well in the village.'), go: () => [{ x: 0, z: 0, reach: 2.5, y: 4.6, act: () => to('write') }] },
  write: { who: 'wukong', say: V('Viết 水 vào giếng. Kéo từ chấm đỏ.', 'Write 水 into the well. Drag from the red dot.'), focus: () => ({ x: 0, y: 1.3, z: 0, d: 7.4, side: .22, yaw: me.r + Math.PI + .95 }), enter: startPad, after: V('Nước về rồi! Mời ông lão uống đi.', 'The water is back! Now offer the villager a drink.'), next: 'offer' },
  offer: { who: 'sandy', say: V('Ông lão đang chờ. Lại chỗ ông nhé.', 'The old villager is waiting. Walk over to them.'), go: () => [{ ...at(cast.villager, 2.1, 3), act: () => to('build') }] },
  build: { who: 'sandy', say: V('Nói: “Mời uống nước.” Chạm các chữ theo thứ tự.', 'Say: “Please drink some water.” Tap the words in order.'), focus: () => ({ ...beside(), d: 6.6, up: .26 }), enter: startTiles, line: '请喝水。', next: 'thanks' },
  thanks: { who: 'villager', line: '谢谢！', hear: true, talk: true, next: 'cards', focus: () => ({ ...beside(), d: 5 }) },
  cards: { who: 'wukong', say: V('Những chữ này là của bạn. Đi dạo tiếp nào!', 'These words are yours now. Let us wander on!'), enter: () => { sfx.win(); award(['谢谢'], 0, true); q.asked--; q.clean--; }, next: 'free' },
  free: { who: 'wukong', say: V('Đi dạo đi! Lại gần các vòng vàng để nghe tên của chúng.', 'Wander freely! Walk up to the golden rings to hear their names.'), go: () => FREE.filter(f => !q.heard.includes(f.w)).sort((a, b) => dist(a) - dist(b)).slice(0, 3) },
};
const FREE = [{ ...at(things.fire, 2.1), w: '火' }, { ...at(things.well, 2.5, 4.6), w: '水' }, { ...at(things.tea, 2.2, 2.2), w: '茶' }, { x: 0, z: 21.5, reach: 2, y: 3, w: '门' }, { x: 0, z: -13, reach: 2, y: 3, w: '山' }].map(f => ({ ...f, act: () => { if (!q.heard.includes(f.w)) q.heard.push(f.w); if (!save.words[f.w]) save.words[f.w] = [0, 0, 0]; store(); say(f.w); sfx.good(); burst(f.x, 1.5, f.z, 20, [0xf2b32c, 0xffffff]); q.word = f.w; q.wordAt = f; paint(); } }));
const pyOf = hz => (LINES[hz] || WORDS[hz]).py, meanOf = hz => T(LINES[hz] || WORDS[hz]);
let scene = 'title', q, me, view, state = {};
function reset() {
  q = { id: 'intro', t: 0, miss: 0, done: false, gone: [], won: [], heard: [], clean: 0, asked: 0, msg: null, wet: 0 };
  me = { x: 0, z: 13.4, r: Math.PI, walk: 0, goal: null, stuck: 0 }; view = { yaw: 0, pitch: tune.camera_height, zoom: 1, idle: 9, x: 0, y: 1.4, z: 13.4, d: 9, side: 0, up: -.12 };
  token.visible = false; things.well.userData.water.visible = false; for (const k of ['pigsy', 'tripitaka', 'sandy']) Object.assign(cast[k].userData, { walk: 0, r: 0 });
}
const step_ = () => QUEST[q.id], dist = o => Math.hypot(me.x - o.x, me.z - o.z);
const targets = () => scene === 'play' && !q.done && step_().go ? (q.id === 'free' ? step_().go() : step_().go().filter(o => !q.gone.includes(o.id || '-'))) : [];
function to(id) { Object.assign(q, { id, t: 0, miss: 0, done: false, gone: [], msg: null, spoke: false, swing: 0, pad: null, tiles: null, word: null }); me.goal = null; $('sheet').hidden = true; const s = step_(); if (s.enter) s.enter(); if (id !== 'free') sfx.tap(); paint(); }
function solved(words, skill, obj, line, next) { q.done = true; q.t = 0; q.reveal = line || step_().line; q.after = next || step_().next; award(words, skill, q.miss === 0); q.msg = null; sfx.good(); burst(obj.position.x, 1.4, obj.position.z, 36, [0xf2b32c, 0xfff1cf, 0xd8342b, 0x2fb58c]); if (skill !== 0) say(q.reveal); paint(); }
function wrong(o) { q.miss++; q.gone.push(o.id); q.msg = o.no; sfx.bad(); q.hurt = 1; q.spoke = false; q.t = -.8; if (o.burn) { burst(me.x, 1.2, me.z, 40, [0xff5a24, 0xffa02e, 0x55465a], 3.5); me.x = -1.2; me.z = -8.2; } me.goal = null; paint(); }
function act(o) { if (!o) return; if (o.no) wrong(o); else o.act(); }
function go() { const s = step_(); if (q.done) return to(q.after); if (s.next && !s.go && (!s.enter || q.id === 'cards')) return to(s.next); }

// ---- Writing pad and suitcases -------------------------------------------------------------------------
function resample(pts, n) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = L[L.length - 1], out = []; let j = 1;
  for (let i = 0; i < n; i++) { const d = tot * i / (n - 1); while (j < pts.length - 1 && L[j] < d) j++; const a = pts[j - 1] || pts[0], b = pts[j] || pts[0], s = (L[j] || 0) - (L[j - 1] || 0), k = s ? clamp((d - L[j - 1]) / s, 0, 1) : 0; out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
  return { pts: out, len: tot };
}
const gap = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const strokeGap = (pts, median) => { const a = resample(pts, 20).pts, b = resample(median, 20).pts; return a.reduce((n, p, i) => n + gap(p, b[i]) / 20, 0); };
/** True when the drawn points follow the median: close, about as long, and heading the same way.
 *  Direction and length are read from a few points, so a shaky hand or finger is forgiven. */
function strokeMatches(pts, median, ease = 1) {
  if (resample(pts, 4).len < 30) return false;
  const a = resample(pts, 6).pts, b = resample(median, 6).pts, la = resample(a, 2).len, lb = resample(b, 2).len, short = lb < 260; let dir = 0;
  for (let i = 1; i < 6; i++) { const u = [a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1]], v = [b[i][0] - b[i - 1][0], b[i][1] - b[i - 1][1]]; dir += (u[0] * v[0] + u[1] * v[1]) / ((Math.hypot(...u) * Math.hypot(...v)) || 1) / 5; }
  const ratio = la / lb;
  return strokeGap(pts, median) < 145 * ease && dir > (short ? .3 : .45) && gap(a[0], b[0]) < 210 * ease && gap(a[5], b[5]) < 230 * ease && ratio > (short ? .3 : .5) / ease && ratio < (short ? 3.2 : 1.8) * ease;
}
/** The current stroke, unless the drawing plainly sits on a later one. */
function fitsCurrent(pts, M, cur, n) {
  if (!strokeMatches(pts, M[cur], tune.stroke_leniency)) return false; const own = strokeGap(pts, M[cur]);
  for (let i = cur + 1; i < n; i++) if (strokeMatches(pts, M[i], tune.stroke_leniency) && strokeGap(pts, M[i]) < own * .5) return false; return true;
}

let pc = null;
function startPad() {
  const s = (save.words['水'] || [0, 0, 0])[2]; q.pad = { ch: '水', n: HZ['水'].s.length, cur: 0, pts: null, miss: 0, helped: 0, guide: s >= tune.guide_fades_at ? 0 : s >= 1 ? 1 : 2, demo: s ? -1 : 0, sweep: 1 };
  const el = $('sheet'); el.className = 'pad'; el.hidden = false; el.innerHTML = '<canvas width="640" height="640" aria-label="水"></canvas>'; const c = el.firstChild; pc = c.getContext('2d');
  const p = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1024, 900 - (e.clientY - r.top) / r.height * 1024]; };
  c.onpointerdown = e => { if (!e.isPrimary || q.done) return; startAudio(); try { c.setPointerCapture(e.pointerId); } catch (_) { /* a scripted pointer */ } q.pad.pts = [p(e)]; };
  c.onpointermove = e => { if (q.pad && q.pad.pts) for (const v of (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e])) q.pad.pts.push(p(v)); };
  c.onpointerup = () => { if (q.pad && q.pad.pts) endStroke(); }; c.onpointercancel = () => { if (q.pad) q.pad.pts = null; };
}
function endStroke() {
  const w = q.pad, pts = w.pts, M_ = HZ[w.ch].m; w.pts = null; if (pts.length < 2 || resample(pts, 4).len < 30) return; if (fitsCurrent(pts, M_, w.cur, w.n)) return ink();
  let m = V('Chưa đúng nét. Nhìn chấm đỏ rồi thử lại.', 'Not quite. Start at the red dot and try again.'); if (strokeMatches(pts.slice().reverse(), M_[w.cur], tune.stroke_leniency)) m = V('Đúng nét, nhưng ngược chiều!', 'Right stroke, wrong way!'); else for (let i = w.cur + 1; i < w.n; i++) if (strokeMatches(pts, M_[i], tune.stroke_leniency)) { m = V('Nét đó để lát nữa. Còn một nét đi trước.', 'That stroke comes later. Another one goes first.'); break; }
  w.miss++; q.miss++; w.dot = true; if (w.miss >= tune.hint_after) w.demo = 0; q.msg = m; sfx.bad(); paint();
}
function ink() { const w = q.pad; sfx.stroke(w.cur); w.cur++; w.miss = 0; w.dot = false; w.sweep = 0; w.demo = w.guide === 2 ? 0 : -1; q.msg = null; burst(0, 1.2, 0, 10, [0x7fe0ff, 0xffffff], 4); if (w.cur >= w.n) { if (w.helped) q.miss++; q.carry = false; q.wet = .01; things.well.userData.water.visible = true; solved(['水'], 2, things.well, '水'); burst(0, 1.4, 0, 70, [0x46b5e8, 0x7fe0ff, 0xffffff], 7.5); } else paint(); }
function drawPad() {
  const w = q.pad, c = pc; if (!w || !c) return; const P = w.P || (w.P = HZ[w.ch].s.map(d => new Path2D(d))), Md = HZ[w.ch].m, K = 640 / 1024; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#fff4d2'; c.fillRect(0, 0, 640, 640); c.strokeStyle = '#d99a7a'; c.lineWidth = 2; c.setLineDash([11, 10]); c.beginPath(); c.moveTo(320, 0); c.lineTo(320, 640); c.moveTo(0, 320); c.lineTo(640, 320); c.moveTo(0, 0); c.lineTo(640, 640); c.moveTo(640, 0); c.lineTo(0, 640); c.stroke(); c.setLineDash([]);
  c.setTransform(K, 0, 0, -K, 0, 900 * K); const brush = (i, p, col) => { const r = resample(Md[i], 24).pts; c.save(); c.clip(P[i]); c.strokeStyle = col; c.lineWidth = 190; c.lineCap = c.lineJoin = 'round'; c.beginPath(); r.slice(0, Math.max(2, Math.floor(p * 23) + 1)).forEach((v, k) => k ? c.lineTo(...v) : c.moveTo(...v)); c.stroke(); c.restore(); };
  P.forEach((p, i) => { if (i < w.cur - 1 || (i === w.cur - 1 && w.sweep >= 1)) { c.fillStyle = q.done ? '#1f7fc0' : '#3a0c16'; c.fill(p); } else if (i === w.cur - 1) brush(i, w.sweep, '#c32738'); else if (w.guide) { c.fillStyle = i === w.cur ? 'rgba(200,90,60,.36)' : 'rgba(150,90,70,.17)'; c.fill(p); } });
  if (!q.done && !w.pts) { if (w.demo >= 0) { if (!w.guide) { c.fillStyle = 'rgba(200,90,60,.25)'; c.fill(P[w.cur]); } brush(w.cur, clamp(w.demo, 0, 1), 'rgba(226,96,44,.8)'); } if (w.demo >= 0 || w.dot || w.guide) { c.fillStyle = '#d8342b'; c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.arc(...Md[w.cur][0], 25 + Math.sin(state.t * 6) * 5, 0, 7); c.fill(); c.stroke(); } }
  if (w.pts && w.pts.length > 1) { c.strokeStyle = '#3a0c16'; c.lineWidth = 42; c.lineCap = c.lineJoin = 'round'; c.beginPath(); w.pts.forEach((v, i) => i ? c.lineTo(...v) : c.moveTo(...v)); c.stroke(); }
}
function startTiles() { const a = ['请', '喝', '水']; let o; do o = shuffle(a.concat('火')); while (o.join('').startsWith(a.join(''))); q.tiles = o.map(w => ({ w, at: -1 })); drawTiles(); }
function drawTiles() {
  const el = $('sheet'); el.className = 'tiles'; el.hidden = false; const slot = i => { const k = q.tiles.findIndex(t => t.at === i); return `<div class="slot">${k >= 0 ? `<button class="tile" data-i="${k}">${svg(q.tiles[k].w)}</button>` : ''}</div>`; };
  el.innerHTML = `<div class="row">${[0, 1, 2].map(slot).join('')}</div><div class="row">${q.tiles.map((t, i) => `<button class="tile${t.at >= 0 ? ' used' : ''}" data-i="${i}">${svg(t.w)}</button>`).join('')}</div>`; for (const b of el.querySelectorAll('button')) b.onclick = () => tileTap(Number(b.dataset.i));
}
function tileTap(i) {
  const t = q.tiles && q.tiles[i], want = ['请', '喝', '水']; if (!t || q.done) return; sfx.tap(); if (t.at >= 0) { t.at = -1; return drawTiles(); } const used = q.tiles.map(x => x.at); let s = 0; while (used.includes(s)) s++; if (s > 2) return; t.at = s; say(t.w); q.msg = null; drawTiles();
  if (q.tiles.filter(x => x.at >= 0).length < 3) return paint(); const got = want.map((_, k) => q.tiles.find(x => x.at === k)); if (got.every((x, k) => x.w === want[k])) { solved(want, 1, cast.villager, '请喝水。'); $('sheet').hidden = true; return; }
  let keep = 0; while (got[keep].w === want[keep]) keep++; got.slice(keep).forEach(x => { x.at = -1; }); q.miss++; q.msg = keep ? V('Phần đầu đúng rồi. Xếp lại phần sau.', 'The start is right. Try the rest again.') : V('Sa Tăng gãi đầu: “Hành lý lộn xộn quá.”', 'Sandy scratches his head: “The luggage is all mixed up.”'); sfx.bad(); drawTiles(); paint();
}

// ---- Panel: painted only when something changed -------------------------------------------------------------
let nearNow = null;
function paint() {
  document.documentElement.lang = save.lang; document.body.classList.toggle('writing', !!q.pad); $('title').hidden = scene !== 'title'; $('panel').hidden = scene === 'title'; $('place').hidden = scene === 'title'; $('place').innerHTML = rich(V('Giếng cạn', 'The Dry Well')); $('bLang').textContent = save.lang === 'vi' ? 'VI | en' : 'vi | EN'; $('bMute').textContent = muted ? T(V('Bật tiếng', 'Sound on')) : T(V('Tắt tiếng', 'Mute'));
  if (scene === 'title') { $('title').querySelector('h1').innerHTML = svg('西') + svg('游') + '<br>' + T(V('Những chữ bị đánh cắp', 'The Stolen Words')); $('bStart').textContent = T(V('Bắt đầu', 'Start')); $('how').textContent = T(V('Chạm nơi muốn đến, hoặc dùng WASD / phím mũi tên  ·  Kéo để xoay góc nhìn', 'Tap where to go, or use WASD / arrow keys  ·  Drag to turn the view')); return; }
  const s = step_(), line = q.done ? q.reveal : s.line && s.hear ? s.line : null, big = q.done || s.talk; $('who').textContent = T(NAMES[s.who]); const el = $('say'); el.className = big || q.word ? 'big' : '';
  if (big) el.innerHTML = `<div class="py">${pyOf(line)}</div><div class="line">${rich(line)}</div><div>${meanOf(line)}</div>${q.done && s.after ? `<div style="margin-top:5px;color:#ffcf5a">${rich(s.after)}</div>` : ''}`;
  else if (q.word) el.innerHTML = `<div class="py">${pyOf(q.word)}</div><div class="line">${rich(q.word)}</div><div>${meanOf(q.word)}</div>`;
  else el.innerHTML = rich(s.say) + (line && !canHear(line) ? `<div class="py">${pyOf(line)}</div>` : '') + (q.pad ? ` <span class="py">${q.pad.cur}/${q.pad.n}</span>` : '');
  $('msg').innerHTML = q.msg ? rich(q.msg) : ''; const list = []; const cont = q.done || (s.next && !s.go && (!s.enter || q.id === 'cards'));
  if (cont) list.push([V('Tiếp tục', 'Continue'), 'Enter', go, 1]); if (nearNow && !cont) list.push([q.id === 'free' ? V('Nghe tên', 'Hear its name') : q.id === 'listen' ? V('Chọn cái này', 'Choose this') : q.id === 'read' ? V('Đi lối này', 'Go this way') : V('Đến gần', 'Go to it'), 'Enter', () => act(nearNow), 1]);
  const hear = line || q.word; if (hear) list.push([V('Nghe lại', 'Hear again'), 'Space', () => say(hear)], [V('Nghe chậm', 'Slowly'), 'F', () => say(hear, true)]); if (q.pad && !q.done) list.push([V('Vẽ giúp một nét', 'Draw one for me'), 'H', () => { q.pad.helped++; ink(); }]);
  if (q.id === 'free') list.push([V('Chơi lại', 'Play again'), 'N', () => { reset(); to('intro'); }]);
  const box = $('btns'); box.innerHTML = ''; keyed = {}; for (const [l, k, f, hot] of list) { const b = document.createElement('button'); b.textContent = T(l); if (hot) b.className = 'hot'; const m = document.createElement('small'); m.textContent = k; b.append(m); b.onclick = f; box.append(b); keyed[{ F: 'KeyF', H: 'KeyH', N: 'KeyN' }[k] || k] = f; }
  if (q.id === 'cards') { const e = $('sheet'); e.className = 'cards'; e.hidden = false; e.innerHTML = `<h2>${T(V('Những chữ vừa giành lại', 'Words you won back'))}</h2><div class="grid">${q.won.map(w => `<div class="card"><b>${rich(w)}</b><span class="p">${WORDS[w].py}</span><span class="m">${T(WORDS[w])}</span>${save.lang === 'vi' ? `<span class="v">Hán Việt: ${WORDS[w].hv}</span>` : ''}</div>`).join('')}</div><p style="margin:12px 0 0">${T(V('Đúng ngay lần đầu', 'Right first time'))}: ${q.clean}/${q.asked}</p>`; }
}
let keyed = {};
function start() { startAudio(); sfx.gong(); reset(); scene = 'play'; to('intro'); }
$('bStart').onclick = start; $('bLang').onclick = () => { save.lang = save.lang === 'vi' ? 'en' : 'vi'; store(); paint(); }; $('bMute').onclick = () => { startAudio(); setMuted(!muted); paint(); };

// ---- Input ---------------------------------------------------------------------------------------------------------
const down = new Set(), hit = new Set(), ptrs = new Map(); let tap = null, pinch = 0;
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; startAudio(); if ((e.code === 'Enter' || e.code === 'Space') && e.target.tagName === 'BUTTON') e.target.blur(); if (!e.repeat) { down.add(e.code); hit.add(e.code); } if (e.code === 'Space' || e.code === 'Enter' || e.code.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', e => down.delete(e.code)); addEventListener('blur', () => { down.clear(); ptrs.clear(); }); canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => { startAudio(); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, far: false }); try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* a scripted pointer */ } });
canvas.addEventListener('pointermove', e => { const p = ptrs.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (Math.hypot(p.x - p.sx, p.y - p.sy) > 9) p.far = true; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y); a.far = b.far = true; if (pinch) view.zoom = clamp(view.zoom * pinch / d, .6, 1.8); pinch = d; } else if (p.far) { view.yaw -= dx * .0065; view.pitch = clamp(view.pitch + dy * .005, .14, 1.25); view.idle = 0; } });
const lift = e => { const p = ptrs.get(e.pointerId); ptrs.delete(e.pointerId); pinch = 0; if (p && !p.far && e.type === 'pointerup') tap = { x: e.clientX, y: e.clientY }; }; canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift);
canvas.addEventListener('wheel', e => { view.zoom = clamp(view.zoom * Math.exp(e.deltaY * .001), .6, 1.8); e.preventDefault(); }, { passive: false });
const ray = new THREE.Raycaster(), flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function tapWorld(p) { // a marked thing when the tap is near it, else the ground
  ray.setFromCamera(new THREE.Vector2(p.x / innerWidth * 2 - 1, 1 - p.y / innerHeight * 2), cam); const v = new THREE.Vector3(); let best = null, bd = 74; for (const o of targets()) for (const y of [.4, 1.2, o.y]) { v.set(o.x, y, o.z).project(cam); if (v.z > 1) continue; const d = Math.hypot((v.x + 1) / 2 * innerWidth - p.x, (1 - v.y) / 2 * innerHeight - p.y); if (d < bd) { bd = d; best = o; } }
  if (best) { me.goal = { x: best.x, z: best.z, o: best }; return; } if (ray.ray.intersectPlane(flat, v)) { const r = Math.hypot(v.x, v.z + 1); if (r > 29) { v.x *= 29 / r; v.z *= 29 / r; } me.goal = { x: v.x, z: v.z }; }
}

// ---- Loop --------------------------------------------------------------------------------------------------------------
const busy = () => step_().focus || q.done || q.id === 'intro' || q.id === 'cards';
function push(p, r) { for (const [x, z, s] of solids) { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz), m = s + r; if (d < m) { const k = d > .001 ? m / d : 1; p.x = x + (d > .001 ? dx * k : m); p.z = z + dz * k; } } const r0 = Math.hypot(p.x, p.z + 1); if (r0 > 30) { p.x *= 30 / r0; p.z = (p.z + 1) * 30 / r0 - 1; } }
function step() {
  const dt = STEP; state.t = (state.t || 0) + dt; talkT = Math.max(0, talkT - dt);
  if (hit.has('KeyL')) $('bLang').onclick(); if (hit.has('KeyM')) $('bMute').onclick();
  if (scene === 'title') { view.yaw = Math.sin(state.t * .12) * .35; if (hit.has('Enter') || hit.has('Space')) { hit.clear(); start(); } tap = null; }
  else {
    q.t += dt; q.hurt = Math.max(0, (q.hurt || 0) - dt * 1.4); if (q.wet) q.wet = Math.min(1, q.wet + dt * .45); if (q.pad) { q.pad.sweep = Math.min(1, q.pad.sweep + dt * 3.2); if (q.pad.demo >= 0) q.pad.demo = (q.pad.demo + dt * .8) % 1.5; } const s = step_();
    if (s.hear && !q.spoke && !q.done && q.t > .45) { q.spoke = true; say(s.line); }
    if (q.word && dist(q.wordAt) > q.wordAt.reach + 1.6) { q.word = null; paint(); }
    for (const k in keyed) if (hit.has(k)) { hit.delete(k); keyed[k](); break; }
    for (let i = 0; i < 4; i++) if (hit.has('Digit' + (i + 1))) { if (q.tiles) tileTap(i); else { const o = step_().go && !q.done && step_().go()[i]; if (o && !q.gone.includes(o.id || '-')) me.goal = { x: o.x, z: o.z, o }; } }
    if (tap && !busy()) tapWorld(tap); tap = null; walk(dt);
    const near = busy() ? null : targets().filter(o => dist(o) < o.reach + .5).sort((a, b) => dist(a) - dist(b))[0] || null; if ((near && (near.id || near.w || q.id)) !== (nearNow && (nearNow.id || nearNow.w || q.id))) { nearNow = near; paint(); } else nearNow = near;
  }
  for (const b of bits) if (b.t > 0) { b.t -= dt; b.vy -= 9.5 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < .06) { b.y = .06; b.vy *= -.3; b.vx *= .6; b.vz *= .6; } }
  follow(dt); camera(dt); hit.clear(); Object.assign(state, { score: Object.keys(save.words).length, quest: q.id, solved: q.done, miss: q.miss, x: +me.x.toFixed(2), z: +me.z.toFixed(2), strokes: q.pad ? q.pad.cur : 0, clean: q.clean, won: q.id === 'free' || q.id === 'cards', gained: q.won.join(' ') });
}
function walk(dt) {
  let dx = 0, dz = 0; const on = (...k) => k.some(c => down.has(c)); if (!busy()) { const f = (on('KeyW', 'ArrowUp') ? 1 : 0) - (on('KeyS', 'ArrowDown') ? 1 : 0), r = (on('KeyD', 'ArrowRight') ? 1 : 0) - (on('KeyA', 'ArrowLeft') ? 1 : 0); if (f || r) { me.goal = null; const sn = Math.sin(view.yaw), cs = Math.cos(view.yaw); dx = -sn * f + cs * r; dz = -cs * f - sn * r; } } else me.goal = null;
  if (me.goal) { const g = me.goal; dx = g.x - me.x; dz = g.z - me.z; const d = Math.hypot(dx, dz); if (g.o && d < g.o.reach) { me.r = Math.atan2(dx, dz); me.goal = null; act(g.o); dx = dz = 0; } else if (!g.o && d < .2) { me.goal = null; dx = dz = 0; }
    else { const px = dx / d, pz = dz / d; for (const [x, z, s] of solids) { const ax = x - me.x, az = z - me.z, along = ax * px + az * pz, side = ax * pz - az * px; if (along > 0 && along < 2.6 + s && along < d && Math.abs(side) < s + .55) { const k = (side >= 0 ? -1 : 1) * 1.5 * (1 - along / (2.8 + s)); dx = px + pz * k; dz = pz - px * k; break; } } } } // steer around what stands in the way
  const n = Math.hypot(dx, dz), ox = me.x, oz = me.z; if (n > .01) { me.x += dx / n * tune.walk_speed * dt; me.z += dz / n * tune.walk_speed * dt; push(me, .4); me.r += wrapA(Math.atan2(dx, dz) - me.r) * Math.min(1, tune.turn_speed * dt); }
  const moved = Math.hypot(me.x - ox, me.z - oz); me.walk += ((moved > .02 ? 1 : 0) - me.walk) * Math.min(1, dt * 10); if (me.goal) { me.stuck = moved < .03 ? me.stuck + dt : 0; if (me.stuck > .7) { me.goal = null; me.stuck = 0; } }
  if (moved > .02 && Math.floor(state.t * 3.4) !== Math.floor((state.t - dt) * 3.4)) pluck(95 + rng() * 25, .07, 'sine', .1);
}
const FRIENDS = ['pigsy', 'tripitaka', 'sandy'];
function follow(dt) { // the friends walk at Wukong's sides as the camera sees him, never between the two
  FRIENDS.forEach((n, i) => { const u = cast[n].userData; if (scene === 'title') { u.x = [-1.7, 1.6, 3.3][i]; u.z = 13.2 - (i === 2) * .4; u.r = 0; u.walk = 0; return; }
    const g = tune.friend_gap, sn = Math.sin(view.yaw), cs = Math.cos(view.yaw), [ax, back] = [[-1, .3], [1, .3], [-2.1, 0]][i]; let x = me.x + cs * ax * g + sn * back, z = me.z - sn * ax * g + cs * back; if (scene === 'play' && step_().focus) { const a = view.yaw + Math.PI + (i - 1) * .8; x = me.x + Math.sin(a) * 2; z = me.z + Math.cos(a) * 2; }
    const dx = x - u.x, dz = z - u.z, d = Math.hypot(dx, dz), ox = u.x, oz = u.z;
    if (d > .12) { const m = Math.min(d, (.55 + d * .7) * tune.walk_speed * dt), p = { x: u.x + dx / d * m, z: u.z + dz / d * m }; push(p, .3); u.x = p.x; u.z = p.z; }
    const moving = Math.hypot(u.x - ox, u.z - oz) > .02; u.walk += ((moving ? 1 : 0) - u.walk) * .15; u.r += wrapA((moving ? Math.atan2(dx, dz) : Math.atan2(me.x - u.x, me.z - u.z)) - u.r) * .18; });
}
/** Whether a house or a tree crown would fill the view from this far back. */
function blocked(d) { return [1, .82, .64].some(k => covered(d * k)); }
function covered(d) { const x = view.x + Math.sin(view.yaw) * Math.cos(view.pitch) * d, y = view.y + Math.sin(view.pitch) * d, z = view.z + Math.cos(view.yaw) * Math.cos(view.pitch) * d; return y < 5.2 && solids.some(([a, b, s]) => s > 3 ? Math.hypot(x - a, z - b) < s + .6 : s < .7 && s > .35 && y > .9 && Math.hypot(x - a, z - b) < 2.1); }
/** Seen from the side, so both the speaker and Wukong show their faces. */
const beside = () => { const v = cast.villager.position, a = Math.atan2(v.x - me.x, v.z - me.z), m = { x: (v.x + me.x) / 2, z: (v.z + me.z) / 2 }, far = k => Math.hypot(m.x + Math.sin(a + k) * 5, m.z + Math.cos(a + k) * 5); return { ...m, y: 1.35, side: 0, yaw: a + (far(-1.85) > far(1.85) ? -1.85 : 1.85) }; };
function camera(dt) { // follows, or frames what matters
  const f = scene === 'play' && step_().focus && !(q.done && q.id !== 'write') ? step_().focus() : null, k = 1 - Math.exp(-dt * (f ? 3 : 6)); view.idle += dt; if (q.swing > .001 && scene === 'play') { const m = q.swing * dt * 3; q.swing -= m; view.yaw += m; }
  if (!f && scene === 'play' && view.idle > 1.6 && me.walk > .5) { const turn = wrapA(me.r + Math.PI - view.yaw); if (Math.abs(turn) < 2.5) view.yaw += turn * Math.min(1, dt * tune.camera_follow); }
  if (f && f.yaw !== undefined && view.idle > 1.5) { view.yaw += wrapA(f.yaw - view.yaw) * k * .8; view.pitch += (.3 - view.pitch) * k; }
  if (view.idle > 4 && !f) view.pitch += (tune.camera_height - view.pitch) * dt; const tx = f ? f.x : me.x, ty = f ? f.y : 1.45, tz = f ? f.z : me.z; view.x += (tx - view.x) * k; view.y += (ty - view.y) * k; view.z += (tz - view.z) * k; let wd = f ? f.d : tune.camera_distance * view.zoom * (scene === 'title' ? .82 : 1); if (scene === 'play') while (wd > 4 && blocked(wd)) wd -= .4; view.d += (wd - view.d) * k; view.up += ((f && f.up || (scene === 'title' ? -.12 : .1)) - view.up) * k; view.side += ((f ? f.side : 0) - view.side) * k;
}
const arrows = [...document.querySelectorAll('.arrow')]; arrows.forEach((b, i) => { b.setAttribute('aria-label', 'Go'); b.onclick = () => { const o = targets()[i]; if (o && !busy()) me.goal = { x: o.x, z: o.z, o }; b.blur(); }; });
/** An arrow at the edge of the screen for every marked place that is out of sight. It never says which one is right. */
function pointers(w, h) {
  const ts = busy() || scene !== 'play' ? [] : targets(), low = h - $('panel').offsetHeight - 52, v = new THREE.Vector3(); let used = [];
  arrows.forEach((b, i) => { const o = ts[i]; if (!o) { b.hidden = true; return; } v.set(o.x, 1, o.z).applyMatrix4(cam.matrixWorldInverse); const front = v.z < -1, vx = v.x, vz = v.z; v.applyMatrix4(cam.projectionMatrix); const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h; b.hidden = front && x > 12 && x < w - 12 && y > 30 && y < low + 30; if (b.hidden) return;
    const left = vx < 0, ex = left ? 38 : w - 38; let ey = 100 + (low - 100) * clamp(Math.abs(Math.atan2(vx, -vz)) / Math.PI * 1.1, 0, 1); while (used.some(u => u[0] === ex && Math.abs(u[1] - ey) < 58)) ey -= 60; used.push([ex, ey]); b.style.left = ex + 'px'; b.style.top = ey + 'px'; b.className = left ? 'arrow left' : 'arrow'; });
}
function drawFrame() {
  const w = innerWidth, h = innerHeight, tall = h > w * 1.05; if (w !== drawFrame.w || h !== drawFrame.h) { renderer.setSize(w, h, false); drawFrame.w = w; drawFrame.h = h; } cam.fov = tall ? 62 : 50; cam.aspect = w / h; cam.setViewOffset(w, h, tall ? 0 : -view.side * w, (tall && view.side > .05 ? .3 : view.up) * h, w, h);
  const t = state.t || 0, sw = Math.sin(view.yaw), cw = Math.cos(view.yaw), cp = Math.cos(view.pitch), sp = Math.sin(view.pitch); cam.position.set(view.x + sw * cp * view.d, view.y + sp * view.d, view.z + cw * cp * view.d); cam.lookAt(view.x, view.y, view.z); cam.updateProjectionMatrix(); dome.position.copy(cam.position); sun.target.position.set(view.x, 0, view.z); sun.position.set(view.x - 13, 19, view.z + 13);
  const cheer = scene === 'play' && q.done && q.t < 1.6, title = scene === 'title'; const f0 = cast.wukong; f0.position.set(me.x, 0, me.z); f0.rotation.y = title ? 0 : me.r; animate(f0, t, me.walk, { cheer, hurt: q.hurt > .2 });
  FRIENDS.forEach((n, i) => { const g = cast[n], u = g.userData; g.position.set(u.x, 0, u.z); g.rotation.y = title ? 0 : u.r; animate(g, t + i * 1.7, title ? 0 : u.walk, { cheer, listen: n === 'pigsy' && scene === 'play' && q.id === 'listen' && !q.done, talk: title && i === 1 }); });
  const vg = cast.villager; vg.rotation.y = Math.atan2(me.x - 2.6, me.z - 1.9); animate(vg, t, 0, { talk: talkT > 0 && scene === 'play' && (q.id === 'listen' || q.id === 'thanks'), sad: !q.wet && !(talkT > 0), cheer: q.id === 'thanks' || (q.id === 'build' && q.done) || (q.id === 'cards') });
  for (const f of [things.fire, things.forge]) f.userData.flames.children.forEach((m, i) => { m.scale.set(1 + Math.sin(t * 9 + i) * .1, 1 + Math.sin(t * 13 + i * 2) * .2, 1 + Math.cos(t * 8 + i) * .1); m.rotation.y = t * (1 + i); });
  if (q.carry) { token.visible = true; token.position.set(me.x, 2.75 + Math.sin(t * 3) * .08, me.z); token.scale.setScalar(.85); } else if (q.id === 'fetch') { token.position.set(9, 1.75 + Math.sin(t * 2) * .16, -20.2); token.scale.setScalar(1.6); } else token.visible = false; token.rotation.y = q.carry ? view.yaw + Math.sin(t * 2) * .3 : Math.sin(t * 1.2) * .5;
  const wat = things.well.userData.water; wat.position.y = .06 + ease(q.wet) * .8 + Math.sin(t * 2.4) * .015;
  const ts = targets(); markers.forEach((m, i) => { const o = ts[i]; m.visible = !!o; if (!o) return; m.position.set(o.x, 0, o.z); m.userData.tip.position.y = o.y + Math.sin(t * 4 + i) * .16; m.userData.tip.rotation.y = t * 2; m.children[0].scale.setScalar(1 + Math.sin(t * 4 + i) * .06); }); goalRing.visible = !!me.goal && !me.goal.o; if (me.goal) goalRing.position.set(me.goal.x, .07, me.goal.z);
  bits.forEach((b, i) => { const on = b.t > 0; dummy.position.set(on ? b.x : 0, on ? b.y : -9, on ? b.z : 0); dummy.rotation.set(t * 5 + i, t * 4 + i, 0); dummy.scale.setScalar(on ? b.s * clamp(b.t * 2, 0, 1) : .001); dummy.updateMatrix(); bitsM.setMatrixAt(i, dummy.matrix); }); bitsM.instanceMatrix.needsUpdate = true;
  if (q.pad && !$('sheet').hidden) drawPad(); renderer.render(world, cam); pointers(w, h); if (scene === 'figures') return; if (!drawFrame.shown) { $('names').innerHTML = ''; drawFrame.shown = true; }
}
let last, acc = 0; function tick() { const now = clock.now(); acc += Math.min(now - last, .25); last = now; let n = 0; while (acc >= STEP) { step(); acc -= STEP; n++; } drawFrame.n = n; drawFrame(); }
function frame() { tick(); requestAnimationFrame(frame); } function timer() { if (document.visibilityState === 'visible' && clock.now() - last > .1) tick(); }
window.game = { get scene() { return scene; }, get state() { return state; }, press(c) { hit.add(c); }, hold(c, on) { on ? down.add(c) : down.delete(c); }, get events() { return events; }, step(n = 1, draw = true) { for (let i = 0; i < n; i++) step(); drawFrame.n = n; if (draw) drawFrame(); } };
reset(); paint(); const want = params.get('scene');
if (want === 'play') start();
if (want === 'figures') { // every figure side by side, each with its name
  scene = 'figures'; $('title').hidden = $('top').hidden = $('place').hidden = true; for (const o of world.children) if (o !== dome && !o.isLight) o.visible = false; const floor = M(world, box(30, .1, 8), 0xc9804a, 0, -.05, 0); floor.visible = true; cam.position.set(0, 2.1, 7.4); cam.aspect = innerWidth / innerHeight; cam.fov = 42; renderer.setSize(innerWidth, innerHeight, false); cam.lookAt(0, 1.15, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); sun.position.set(-4, 9, 9); sun.target.position.set(0, 0, 0); $('names').innerHTML = '';
  Object.keys(cast).forEach((n, i) => { const g = cast[n], x = [-3.7, -1.9, 0, 2.1, 4.1][i]; g.visible = true; g.position.set(x, 0, 0); g.rotation.y = x * -.05 + .25; animate(g, 1, 0, {}); const v = new THREE.Vector3(x, -.05, .9).project(cam), d = document.createElement('div'); d.textContent = NAMES[n].en; d.style.left = (v.x + 1) * 50 + '%'; d.style.top = (1 - v.y) * 50 + 5 + '%'; $('names').append(d); }); renderer.render(world, cam);
} else { last = clock.now(); if (params.get('manual') === '1') { step(); drawFrame(); } else { requestAnimationFrame(frame); setInterval(timer, 50); } }
