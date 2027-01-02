// The game: starts it, runs its clock and draws its frames.
import './fonts';
import './content/land1';
import * as THREE from 'three';
import { clock, install, manual, params } from './hook';
import { events, sfx, startAudio, talk } from './audio';
import type { Loose } from './game/types';
import { LIGHT_GRAPHICS, STORED, button as graphicsButton, label as graphicsLabel } from './upgrades/integration/x05/graphics';
import { feelStep, shaken } from './play/feel';
import { drawPad, tickPad } from './play/pad';
import { FRIENDS, camera, down, follow, hit, modal, onScreen, standAt, takeTap, view, walk } from './play/move';
import { keyed, lookAround, onLang, onPaint, paintPanel, pointers, setTitles, toggleLang, toggleSound } from './play/panel';
import { V, g, me, openSlot, q, save, step as storyStep, stray, targets, tickQuest } from './play/play';
import { begun, enterSquare, onDoor, onMouth, onStory, showTitle, villagerMood } from './stages/square';
import { enterMountain, onHome } from './stages/mountain';
import { enterCloud, onLeaveCloud } from './stages/cloud';
import { enterHouse, onLeaveHouse } from './stages/house';
import { enterMarket, onLeaveMarket } from './stages/market';
import { enterWorkshop, onLeaveWorkshop } from './stages/workshop';
import { enterDay, onLeaveDay } from './stages/day';
import { enterEgg, onLeaveEgg } from './stages/egg';
import { enterBoss, onAfterBoss, onLeaveBoss } from './stages/boss';
import './stages/ending';
import { onLeavePicnic, titleOfStep } from './play/meadow/life';
import { enterPicnic, samplePlayer } from './stages/picnic';
import './stages/feast';
import './stages/name';
import './stages/lost';
import './stages/shop';
import './stages/school';
import './stages/grow';
import './stages/dragon';
import './stages/clock';
import './stages/phone';
import './stages/river';
import './stages/stop';
import './stages/door';
import './stages/noodle';
import './stages/hotel';
import './stages/classphoto';
import './stages/race';
import './stages/minute';
import './stages/kitchen';
import './stages/journey';
import './stages/onemore';
import './stages/land3stage29';
import './stages/land3stage30';
import './stages/land4stage64';
import './stages/land4stage65';
import './stages/land4stage66';
import './stages/land4stage67';
import './stages/land4stage68';
import './stages/land4stage69';
import './stages/land4stage70';
import './stages/land4stage71';
import './stages/land4stage72';
import './stages/land4stage73';
import './stages/land4stage74';
import './stages/land4stage75';
import './stages/land4stage76';
import './stages/land4stage77';
import './stages/land4stage78';
import './stages/land4stage79';
import './stages/land4stage80';
import './stages/land4stage81';
import './stages/land4stage82';
import './stages/land4stage83';
import './stages/land4stage84';
import './stages/land4stage85';
import './stages/land4stage86';
import './stages/land4stage87';
import './stages/land4stage88';
import './stages/land4stage89';
import './stages/land4stage94';
import './stages/land4stage95';
import './stages/land4stage99';
import './stages/land4stage90';
import './stages/land4stage91';
import './stages/land4stage97';
import './stages/land4stage102';
import './stages/land4stage101';
import './stages/land4stage92';
import './stages/land4stage96';
import './stages/land4stage100';
import './stages/land4stage93';
import './stages/land4stage98';
import './stages/land4stage103';
import './stages/031-north-on-the-back';
import './stages/land3stage32';
import './stages/land3stage33';
import './stages/land3stage34';
import './stages/land3stage35';
import './stages/land3stage36';
import './stages/land3stage37';
import './stages/land3stage38';
import './stages/land3stage39';
import './stages/land3stage40';
import './stages/land3stage41';
import './stages/land3stage42';
import './stages/land3stage43';
import './stages/land3stage44';
import './stages/land3stage45';
import './stages/land3stage46';
import './stages/land3stage47';
import './stages/land3stage48';
import './stages/land3stage49';
import './stages/land3stage50';
import './stages/land3stage51';
import './stages/land3stage52';
import './stages/land3stage53';
import './stages/land4stage54';
import './stages/land4stage55';
import './stages/land4stage56';
import './stages/land4stage57';
import './stages/land4stage58';
import './stages/land4stage59';
import './stages/land4stage60';
import './stages/land4stage61';
import './stages/land4stage62';
import './stages/land4stage63';
import PLAYERS from '../data/stages/picnic_players.json';
import { bookOpen } from './book/book';
import { pathOpen } from './missions/panel';
import { warningOpen } from './play/savewarn';
import { plugStages } from './book/stages';
import { CHAPTER1 as CLOUD1, CHAPTER2 as CLOUD2 } from './stages/cloud';
import { CHAPTER1 as DAY1, CHAPTER2 as DAY2 } from './stages/day';
import { CHAPTER1 as EGG1, CHAPTER2 as EGG2 } from './stages/egg';
import { CHAPTER1 as HOUSE1, CHAPTER2 as HOUSE2 } from './stages/house';
import { CHAPTER1 as MARKET1, CHAPTER2 as MARKET2 } from './stages/market';
import { WORDS as MOUNTAIN } from './stages/mountain';
import { villageWords } from './stages/square';
import { CHAPTER1 as WORKS1, CHAPTER2 as WORKS2 } from './stages/workshop';
import { here } from './play/here';
import { drawCrowd, tickCrowd } from './play/crowd';
import { drawForge, tickForge } from './play/forge';
import { enterGate, gateWaits, markDay } from './stages/morning';
import './walks/tea';
import './walks/clue';
import './walks/look';
import './walks/shop';
import './walks/seller';
import './walks/channel';
import './walks/abilities';
import './walks/keepsake';
import './walks/order';
import './walks/home';
import './walks/recipes';
import './walks/ink';
import { animate, box, M, type Who } from './world/models';
import { cam, cast, clearView, dome, drawBits, goalRing, graphicsChoice, hangLanterns, markers, moveBits, renderer, sun, things, world } from './world/scene';

const $ = (id: string): HTMLElement => document.getElementById(id)!;
const STEP = 1 / 60;

/** The place behind each open door. */
const BEHIND: Record<string, () => void> = { 一: enterMountain, 二: enterCloud, 三: enterHouse, 四: enterMarket, 五: enterWorkshop, 六: enterDay, 七: enterEgg };
onDoor(n => BEHIND[n]?.());
// My Words lists words by stage. The doors make their steps only when played, so their lists are named here; later stages are read from their steps.
plugStages({ titleOfStep, early: {
  0: villageWords, 1: () => MOUNTAIN, 2: () => [...CLOUD1, ...CLOUD2], 3: () => [...HOUSE1, ...HOUSE2], 4: () => [...MARKET1, ...MARKET2],
  5: () => [...WORKS1, ...WORKS2], 6: () => [...DAY1, ...DAY2], 7: () => [...EGG1, ...EGG2],
} });
onHome(() => enterSquare());
onLeaveCloud(() => enterSquare());
onLeaveHouse(() => enterSquare());
onLeaveMarket(() => enterSquare());
onLeaveWorkshop(() => enterSquare());
onLeaveDay(() => enterSquare());
onLeaveEgg(() => enterSquare());
onMouth(enterBoss); onLeaveBoss(() => enterSquare());
// One story: the end of the fight leads on to the picnic, and so does the old villager by the well.
onAfterBoss(enterPicnic); onStory(enterPicnic); onLeavePicnic(() => enterSquare());
const AWAY: Record<string, () => void> = { boss: enterBoss, mountain: enterMountain, cloud: enterCloud, house: enterHouse, market: enterMarket, workshop: enterWorkshop, day: enterDay, egg: enterEgg, picnic: enterPicnic };
/** Goes on where the player left the game. */
function resume(): void { (AWAY[save.at.here ?? ''] ?? enterSquare)(); }

/** A trial of Stages 9 and on without playing up to them, by its address only: #picnic goes on from the player's own words, #picnic-<sample player> from made-up ones.
 *  Each writes to a save of its own, so the real one is never touched. The trial build holds nothing else. */
const visit = (): string | null => { const m = /^#(picnic(?:-([a-z]+))?)$/.exec(location.hash); return m && (!m[2] || m[2] in PLAYERS) ? m[1] : import.meta.env.MODE === 'trial' ? 'picnic' : null; };
const trial = visit();
if (trial) { const who = PLAYERS[trial.slice(7) as keyof typeof PLAYERS]; openSlot(trial, who ? samplePlayer(who) : structuredClone(save)); }
addEventListener('hashchange', () => { if (visit() !== trial) location.reload(); });
const goIn = trial ? enterPicnic : resume;

function start(): void {
  startAudio(); sfx.gong(); g.scene = 'play';
  if (gateWaits()) enterGate(goIn); else { markDay(); goIn(); }
}
$('bStart').onclick = start;
// Lighter graphics for a slow phone, beside the ways in on the title (src/upgrades/integration/x05/).
if (LIGHT_GRAPHICS) {
  const light = graphicsButton(graphicsChoice, value => localStorage.setItem(STORED, value), () => location.reload());
  (document.querySelector('#title .bookEntries') ?? $('title')).append(light);
  onPaint(() => { light.textContent = graphicsLabel(graphicsChoice, save.lang); });
}
// Boards already painted keep their language until the next step; the panel changes at once.
onLang(() => setTitles({}));

/** One sixtieth of a second. */
function step(): void {
  if (modal.open() || bookOpen() || pathOpen() || warningOpen()) { hit.clear(); down.clear(); takeTap(); return; } // the story waits while My Words or another window is open
  if (feelStep(STEP)) return; // keys and taps wait
  g.t += STEP; talk.t = Math.max(0, talk.t - STEP);
  if (hit.has('KeyL')) toggleLang();
  if (hit.has('KeyM')) toggleSound();
  if (g.scene === 'title') {
    view.yaw = Math.sin(g.t * .12) * .35;
    if (hit.has('Enter') || hit.has('Space')) { hit.clear(); start(); }
  } else if (g.scene === 'play') {
    tickQuest(STEP); tickPad(STEP); here().tick(STEP); tickCrowd(STEP); tickForge(STEP);
    for (const k in keyed) if (hit.has(k)) { hit.delete(k); keyed[k](); break; }
    for (let i = 0; i < 9; i++) if (hit.has('Digit' + (i + 1))) { const o = targets()[i]; if (o) me.goal = { x: o.x, z: o.z, o }; }
    walk(STEP);
  }
  takeTap(); lookAround(); moveBits(STEP); follow(STEP); camera(STEP); hit.clear();
}

const drawn = { w: 0, h: 0 };
/** picture false: all in its place, but the 3D picture is not painted (GameHook.step). */
function drawFrame(picture = true): void {
  if (g.scene === 'figures') return;
  const w = innerWidth, h = innerHeight, tall = h > w * 1.05, t = g.t, title = g.scene === 'title';
  if (w !== drawn.w || h !== drawn.h) { renderer.setSize(w, h, false); drawn.w = w; drawn.h = h; }
  cam.fov = tall ? 62 : 50; cam.aspect = w / h; cam.setViewOffset(w, h, tall ? 0 : -view.side * w, (tall && q.pad ? -.1 : view.up) * h, w, h);
  const sw = Math.sin(view.yaw), cw = Math.cos(view.yaw), cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
  const back = view.d * (tall && q.pad ? 1.35 : 1); // an upright phone has the sheet above, so the scene moves down and away
  cam.position.set(view.x + sw * cp * back, view.y + sp * back, view.z + cw * cp * back); cam.lookAt(view.x, view.y, view.z); cam.updateProjectionMatrix();
  const s = shaken(); cam.translateX(s.x); cam.translateY(s.y); cam.rotateZ(s.turn);
  dome.position.copy(cam.position); sun.target.position.set(view.x, 0, view.z); sun.position.set(view.x - 13, 19, view.z + 13);

  const cheer = !title && q.done && !q.failed && q.t < 1.6, f0 = cast.wukong;
  const as = title ? null : here().hero?.() ?? null;
  f0.visible = !as?.hide; f0.scale.setScalar(as?.size ?? 1); f0.position.set(as?.x ?? me.x, as?.y ?? 0, as?.z ?? me.z); f0.rotation.y = title ? 0 : as?.r ?? me.r; animate(f0, t, as ? 0 : me.walk, { cheer: cheer && !as, hurt: q.hurt > .2, pose: as?.pose });
  FRIENDS.forEach((n, i) => { const f = cast[n], u = f.userData; f.position.set(u.x, 0, u.z); f.rotation.y = title ? 0 : u.r; animate(f, t + i * 1.7, title ? 0 : u.walk, { cheer, listen: n === 'pigsy' && q.id === 'listen' && !q.done, talk: (title && i === 1) || (n === 'pigsy' && q.id === 'lie' && talk.t > 0) }); });
  const v = cast.villager; if (v.visible) { v.rotation.y = Math.atan2(me.x - v.position.x, me.z - v.position.z); animate(v, t, 0, villagerMood()); }

  here().draw(t); drawCrowd(t, view.yaw); drawForge(t); drawBits(t); drawPad();
  const ts = targets();
  markers.forEach((m, i) => { const o = ts[i]; m.visible = !!o && !o.plain; if (!o || o.plain) return; m.position.set(o.x, 0, o.z); m.userData.tip.position.y = o.y + Math.sin(t * 4 + i) * .16; m.userData.tip.rotation.y = t * 2; m.children[0].scale.setScalar(1 + Math.sin(t * 4 + i) * .06); });
  goalRing.visible = !!me.goal && !me.goal.o; if (me.goal) goalRing.position.set(me.goal.x, .07, me.goal.z);
  clearView(); if (picture) renderer.render(world, cam); else { world.updateMatrixWorld(); cam.updateMatrixWorld(); } pointers(w, h);
}

/** ?scene=figures: every figure side by side, each with its name, for a look at the models. */
function showFigures(): void {
  g.scene = 'figures';
  for (const id of ['title', 'top', 'place']) $(id).hidden = true;
  for (const o of world.children as Loose[]) if (o !== dome && !o.isLight) o.visible = false;
  M(world, box(30, .1, 8), 0xc9804a, 0, -.05, 0);
  cam.position.set(0, 2.1, 7.4); cam.aspect = innerWidth / innerHeight; cam.fov = 42; renderer.setSize(innerWidth, innerHeight, false); cam.lookAt(0, 1.15, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  sun.position.set(-4, 9, 9); sun.target.position.set(0, 0, 0);
  (Object.keys(cast) as Who[]).forEach((n, i) => { const f = cast[n], x = [-3.7, -1.9, 0, 2.1, 4.1][i]; f.visible = true; f.position.set(x, 0, 0); f.rotation.y = x * -.05 + .25; animate(f, 1, 0, {}); const p = new THREE.Vector3(x, -.05, .9).project(cam), d = document.createElement('div'); d.textContent = n; d.style.left = (p.x + 1) * 50 + '%'; d.style.top = (1 - p.y) * 50 + 5 + '%'; $('names').append(d); });
  renderer.render(world, cam);
}

let last = 0, acc = 0;
function tick(): void { const now = clock.now(); acc += Math.min(now - last, .25); last = now; while (acc >= STEP) { step(); acc -= STEP; } drawFrame(); }
function frame(): void { tick(); requestAnimationFrame(frame); }

install({
  get scene() { return g.scene; },
  get state() {
    return { quest: q.id, place: here().probe?.(), solved: q.done, failed: q.failed, miss: q.miss, x: +me.x.toFixed(2), z: +me.z.toFixed(2), strokes: q.pad?.cur ?? 0, targets: targets().map(o => ({ id: o.id ?? '', x: o.x, z: o.z, right: !o.no && !o.poor, at: onScreen(o.x, o.plain ? 1.2 : (1.2 + o.y) / 2, o.z) })), clean: g.clean, asked: g.asked, words: Object.keys(save.words).length, won: g.won.join(' '), kind: g.scene === 'play' ? storyStep().kind ?? '' : '', stray: stray(), pad: q.pad ? { ch: q.pad.ch, mode: q.pad.mode, next: q.pad.todo[q.pad.cur] } : null };
  },
  press(c) { hit.add(c); }, hold(c, on) { if (on) down.add(c); else down.delete(c); },
  get events() { return events; },
  step(n = 1, draw = true, picture = true) { for (let i = 0; i < n; i++) step(); if (draw) drawFrame(picture); },
});

hangLanterns(save.gates.length);
showTitle(); standAt(0, 13.4, Math.PI); view.up = -.12;
if (gateWaits()) setTitles({ start: V('Vào cổng làng', 'To the village gate') }); else if (trial) setTitles({ start: V('Đi dự tiệc', 'To the picnic') }); else if (begun() || (save.at.here ?? '') in AWAY) setTitles({ start: V('Chơi tiếp', 'Continue') });
paintPanel();
if (params.get('scene') === 'play') start();
if (params.get('scene') === 'figures') showFigures();
else {
  last = clock.now();
  if (manual) { step(); drawFrame(); } else { requestAnimationFrame(frame); setInterval(() => { if (document.visibilityState === 'visible' && clock.now() - last > .1) tick(); }, 50); }
}
