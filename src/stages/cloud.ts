// Stage 2, Cloud Road: the floating village behind door 二 (design/land-1-spec.md, design/land-1-plan.md Session 2).
// The cloud obeys tones: a wish said on the wrong tone is another wish. Almost everything here is played by ear.
import { say, sfx, talk } from '../audio';
import { tune } from '../config';
import { book, lineOf } from '../content/content';
import { clamp, shuffle } from '../game/math';
import { helpGone } from '../game/progress';
import { patience } from '../game/rush';
import { flightAt, shapeKey, tonesOf, type Tone } from '../game/tones';
import type { Both } from '../game/types';
import { PARTS, pictureCard, wonCard } from '../play/cards';
import { setHere, type Hero } from '../play/here';
import { standAt } from '../play/move';
import { setTitles } from '../play/panel';
import { RULES, T, V, addSteps, deaf, g, me, nextRound, paint, q, rng, save, solved, store, to, type Focus, type Step, type Target } from '../play/play';
import { BELLS, COUNTERS, COUNTER_Z, FAIR, FOLK, SPRINGS, acting, bar, bowl, drawSnore, isles, nap, nimbus, setBar, sip, zeds, type IsleId, type Weather } from '../world/cloud';
import { TALL, dropRibbons, putRibbon } from '../world/ribbons';
import { burst, cast, finger, putBoard, putProp, setSky, showPlace } from '../world/scene';

/** The words of the two chapters. */
export const CHAPTER1 = ['水', '睡', '喝', '我', '你', '要', '不要'], CHAPTER2 = ['雨', '雪', '学', '四', '十', '冷', '热'];
const BLUE = [0x7fe0ff, 0xffffff, 0x46b5e8], GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];

// ---- The village now -------------------------------------------------------------------------------------------
let goal: Weather = { ...FAIR }, now: Weather = { ...FAIR }, scene: IsleId | null = null, waiting: { t: number; f: () => void }[] = [], carded = false;
/** Pigsy, when a step needs him in one place. */
let pigsy: { x: number; z: number; r: number; does?: 'nap' | 'sip' | 'read' } | null = null;
/** The cloud on its way along a tone. */
let ride: { tones: readonly Tone[]; t: number; who: 'wukong' | 'pigsy'; end: () => void } | null = null;
/** Wukong stands on his cloud. */
let aloft = false;
/** The customer of Order Rush who is waiting. */
let rush: { left: number; full: number; who: number; late: number } | null = null;
/** Until when a ride or its effect is being watched. */
let watching = false;
const CARD_AFTER = 1.5, EFFECT = 1.9;
const change = (w: Partial<Weather>): void => { Object.assign(goal, w); };
const later = (t: number, f: () => void): void => { waiting.push({ t, f }); };

function tick(dt: number): void {
  if (ride && (ride.t += dt / tune.flight_seconds) >= 1) { const { end } = ride; ride = null; end(); paint(); }
  for (const w of waiting.slice()) if ((w.t -= dt) <= 0) { waiting.splice(waiting.indexOf(w), 1); w.f(); paint(); }
  for (const k of Object.keys(now) as (keyof Weather)[]) now[k] += clamp(goal[k] - now[k], -dt * 1.6, dt * 1.6);
  if (rush && !q.done && !watching && !deaf() && q.t > 0 && (rush.left -= dt) <= 0) { rush.late++; rush.left = rush.full; if (step().line) say(step().line!); sfx.thud(); }
  if (q.done && q.pad && !carded && q.t >= CARD_AFTER) { carded = true; paint(); }
}
const step = (): Step => byId.get(q.id)!.step;

const BIG = { x: 0, y: 1.15, z: -.2, size: 6 };
/** Where the cloud is at k of a big ribbon. */
const along = (tones: readonly Tone[], k: number): { x: number; y: number; z: number } => ({ x: BIG.x + (k - .5) * BIG.size, y: BIG.y + flightAt(tones, k) * TALL * BIG.size + .3, z: BIG.z });
function hero(): Hero | null {
  if (ride?.who === 'wukong') return { ...along(ride.tones, ride.t), r: Math.PI / 2 - .5, size: 1 };
  return aloft ? { x: me.x, y: .42 + Math.sin(g.t * 2.2) * .05, z: me.z, r: me.r, size: 1 } : null;
}
function draw(t: number): void {
  if (!scene) return;
  setSky(now.day, now.dark); isles()[scene].draw(now, t);
  const h = hero(), p = cast.pigsy;
  bowl.visible = zeds.visible = false;
  if (pigsy) {
    p.position.set(pigsy.x, 0, pigsy.z); p.rotation.y = pigsy.r;
    if (pigsy.does === 'nap') { nap(p, t); drawSnore(zeds, pigsy.x, pigsy.z, t); }
    if (pigsy.does === 'sip') sip(p, t, bowl);
    if (pigsy.does && talk.t > 0) p.userData.j.head.rotation.x += Math.sin(t * 15) * .1;
  }
  const fly = ride?.who === 'pigsy' ? along(ride.tones, ride.t) : null;
  if (fly) { p.position.set(fly.x, fly.y, fly.z); p.rotation.y = Math.PI / 2 - .5; }
  nimbus.visible = !!h || !!fly; const on = fly ?? h; if (on) { nimbus.position.set(on.x, on.y - .12, on.z); nimbus.rotation.z = Math.sin(t * 3) * .05; }
  if (rush && !q.done) { const [x, z] = FOLK[rush.who]; setBar(x, 2.75, z, rush.left / rush.full); } else bar.visible = false;
  if (finger.visible) finger.position.y = finger.userData.top + Math.sin(t * 5) * .15;
}
/** The green arrow over something. */
function point(x: number, y: number, z: number): void { finger.visible = true; finger.userData.top = y; finger.position.set(x, y, z); }

// ---- The steps ---------------------------------------------------------------------------------------------------
/** begin: the weather this step starts in. from: where a visit that starts here stands. */
interface Part { id: string; scene: IsleId; from: [number, number]; step: Step; begin?: Partial<Weather> }
const parts: Part[] = [], byId = new Map<string, Part>();
const HEAT: Partial<Weather> = { heat: 1, day: 1 };
/** The weather a step begins in, and comes back to between two wishes. */
const base = (p: Part): Weather => ({ ...FAIR, ...p.begin });
const calm = (): void => { goal = base(byId.get(q.id)!); acting.glad = -1; acting.lamps = 0; };
let restoring = false;

function add(p: Part): void {
  const { enter } = p.step;
  p.step.enter = () => {
    const moved = scene !== p.scene || restoring;
    waiting = []; carded = watching = aloft = false; ride = null; rush = null; pigsy = null;
    Object.assign(acting, { first: null, glad: -1, lamps: 0, counters: false, folk: true }); goal = base(p);
    if (moved) { scene = p.scene; now = { ...goal }; showPlace(isles()[scene]); standAt(p.from[0], p.from[1], Math.PI); }
    restoring = false;
    save.at.cloud = p.id; save.at.here = 'cloud'; store();
    enter?.();
  };
  parts.push(p); byId.set(p.id, p);
}

let goHome: () => void = () => {};
/** What happens when the player leaves the Cloud Road. */
export function onLeaveCloud(f: () => void): void { goHome = f; }
function leave(): void { scene = null; ride = null; rush = null; aloft = false; pigsy = null; for (const o of [nimbus, bowl, zeds, bar]) o.visible = false; save.at.here = 'square'; store(); goHome(); }
const homeButton: Step['buttons'] = () => [{ text: V('Nghỉ, về làng', 'Rest, back to the village'), key: 'N', press: leave }];
const place = (x: number, z: number): void => { Object.assign(me, { x, z, r: Math.PI, goal: null }); };

/** New words: the player writes the part of each one that carries its meaning, hears it, and the village answers. */
function teach(o: { who: Step['who']; text: string; next: string; only?: Record<string, number[]>; say: (ch: string) => Both; does: Record<string, () => void>; after: Both }): Step {
  const list = [...o.text], VIEW: Focus = { x: 0, y: 2, z: -2, d: 10.5, side: .2, yaw: 0, pitch: .1, tall: { y: 1.5, d: 14 } };
  return {
    who: o.who, teach: true, words: list, next: o.next, focus: () => VIEW, aside: true, at: () => me,
    enter: () => place(4.6, 1.6),
    say: () => q.done ? o.after : o.say(q.pad!.ch),
    pad: {
      text: o.text, rounds: ['trace'], only: o.only, splash: () => ({ x: 0, z: -2 }),
      onStroke: part => { const ch = list[Math.round(part * list.length) - 1]; calm(); say(ch); dropRibbons(); putRibbon(tonesOf(book.get(ch).pinyin), 'pick', 0, innerHeight > innerWidth ? 1.75 : 3.1, -1.4, innerHeight > innerWidth ? 2.3 : 3.2); o.does[ch](); },
    },
    card: () => pictureCard(list), cardAfter: CARD_AFTER,
    buttons: () => q.done ? list.map((ch, i) => ({ text: V(`Nghe “${book.get(ch).pinyin}”`, `Hear “${book.get(ch).pinyin}”`), key: String(i + 1), press: () => say(ch) })) : [],
  };
}

const SHAPES: Record<Tone, Both> = { 1: V('cao, bằng', 'high, level'), 2: V('đi lên', 'going up'), 3: V('xuống thật thấp', 'dipping low'), 4: V('rơi xuống', 'falling') };
const shapeName = (tones: readonly Tone[]): Both => V(tones.map(t => SHAPES[t].vi).join(' + '), tones.map(t => SHAPES[t].en).join(' + '));

/** good: what the village does when the wish is right. gag: what another tone brings, when it brings anything. */
interface Wish { word: string; shapes: Tone[][]; say: Both; good: () => void; gag?: Record<string, { text: Both; does: () => void }>; next?: Both }
/** Tone Flight (T2): the word is heard, and the cloud rides the ribbon the player goes to. */
function fly(o: { who: Step['who']; wishes: Wish[]; next: string; after: Both; plain?: boolean }): Step {
  let r = 0;
  const Z = .6, wish = (): Wish => o.wishes[r], tones = (): Tone[] => tonesOf(book.get(wish().word).pinyin), xOf = (i: number): number => { const n = wish().shapes.length; return (i - (n - 1) / 2) * [0, 0, 3, 2.5, 2.1][n]; };
  let shapes: Tone[][] = [];
  const hang = (): void => {
    dropRibbons(); const help = !o.plain && helpGone(save.words[book.get(wish().word).id], RULES) < 2;
    shapes.forEach((s, i) => { if (!q.gone.includes(shapeKey(s))) putRibbon(s, 'pick', xOf(i), 3.3, Z, shapes.length > 3 ? 1.5 : 1.9, { caption: help ? T(shapeName(s)) : undefined }); });
  };
  const lay = (): void => { shapes = shuffle(wish().shapes, rng); hang(); };
  const start = (s: Tone[], ok: boolean, end: () => void): void => {
    dropRibbons(); putRibbon(s, ok ? 'ride' : 'flown', BIG.x, BIG.y, BIG.z, BIG.size); if (!ok) putRibbon(tones(), 'right', BIG.x, BIG.y, BIG.z - .25, BIG.size);
    calm(); watching = true; if (!q.done) q.t = -tune.flight_seconds - EFFECT; ride = { tones: s, t: 0, who: 'wukong', end }; burst(me.x, 1, me.z, 20, BLUE); sfx.poof();
  };
  const again = (): void => { watching = false; if (q.done) return; place(0, 3.7); q.look = 0; calm(); };
  const target = (s: Tone[], i: number): Target => {
    const asked = wish(), key = shapeKey(s), ok = key === shapeKey(tones()), at = { x: xOf(i), z: Z, reach: .95, y: 4.9, id: key, words: [asked.word], button: V('Bay theo luồng này', 'Ride this one') };
    if (ok) return { ...at, act: () => {
      const last = r === o.wishes.length - 1;
      if (last) solved(asked.word); else { r++; nextRound(asked.next ?? V('Đúng gió rồi!', 'The right wind!')); say(asked.word); }
      start(s, true, () => { asked.good(); if (!last) later(EFFECT, () => { again(); lay(); }); });
    } };
    const gag = asked.gag?.[key], mine = shapeName(s), want = shapeName(tones());
    return { ...at, no: gag?.text ?? V(`Gió hất văng ra! Luồng cam bạn bay: ${mine.vi}. Luồng vàng của ${asked.word}: ${want.vi}.`, `The wind throws you off! You rode the orange one: ${mine.en}. The gold one is ${asked.word}: ${want.en}.`), act: () => {
      start(s, false, () => { if (gag) gag.does(); else { sfx.thud(); burst(3, 2, 0, 30, GREY); } later(EFFECT, () => { again(); hang(); }); });
    } };
  };
  return {
    who: o.who, kind: 'T2', words: o.wishes.map(w => w.word), hear: true, ears: true, get line() { return wish().word; }, next: o.next, after: o.after, apart: true, max: 4,
    at: () => ({ x: 0, z: 0 }), say: () => wish().say,
    watch: () => ({ x: 0, y: 2.75, z: 0, d: 11.6, yaw: 0, pitch: .1, tall: { y: 2.2, d: 15.5 } }),
    enter: () => { r = 0; aloft = true; place(0, 3.7); q.look = 0; lay(); },
    go: () => watching ? [] : shapes.map(target),
  };
}

interface Spot { x: number; z: number; y?: number; button: Both }
/** One thing heard: need is the right spot, wrong what each other spot answers, win what happens at the right one. */
interface Heard { line: string; need: string; say?: Both; wrong: (id: string) => Both; win: () => void; next?: Both; words?: string[]; who?: number }
/** Order Rush (T7) and In the Dark (T10): a sentence is heard, and the player walks to what it asks for. */
function byEar(o: { who: Step['who']; kind: 'T7' | 'T10'; words: string[]; from: [number, number]; spots: Record<string, Spot>; rounds: () => Heard[]; next: string; say: Both; after: () => Both; watch: Focus; enter?: () => void }): Step {
  let r = 0, list: Heard[] = [];
  const call = (): void => {
    const h = list[r];
    if (o.kind !== 'T7') return;
    const full = patience(r, { first: tune.rush_seconds, shorter: tune.rush_shorter, least: tune.rush_least }); rush = { left: full, full, who: h.who ?? r % 4, late: rush?.late ?? 0 };
    point(FOLK[rush.who][0], 3.4, FOLK[rush.who][1]);
  };
  const target = ([id, s]: [string, Spot]): Target => {
    const h = list[r], at = { x: s.x, z: s.z, reach: 1.3, y: s.y ?? 2.6, id, words: h.words, button: s.button };
    if (id !== h.need) return { ...at, no: h.wrong(id), act: () => { burst(s.x, 1.4, s.z, 16, GREY); q.t = -1.4; } };
    return { ...at, act: () => {
      h.win(); burst(s.x, 1.4, s.z, 26, GOLD);
      if (r === list.length - 1) { solved(); return; }
      r++; nextRound(h.next ?? V('Đúng rồi! Người tiếp theo.', 'Right! Who is next?')); q.t = -1.7; watching = true;
      later(1.5, () => { watching = false; acting.glad = -1; place(...o.from); q.look = 0; call(); });
    } };
  };
  return {
    who: o.who, kind: o.kind, words: o.words, hear: true, ears: true, get line() { return list[r]?.line; }, next: o.next, get after() { return o.after(); }, apart: true, max: 4,
    at: () => me, say: () => list[r]?.say ?? o.say, watch: () => o.watch,
    enter: () => { r = 0; list = o.rounds(); rush = null; place(...o.from); q.look = 0; o.enter?.(); call(); },
    go: () => watching ? [] : Object.entries(o.spots).map(target),
  };
}

interface Told { line: string; honest: boolean; words?: string[]; no: Both; scene: () => void }
/** Lie Detector (T9): Pigsy says something, and it is true to what the player sees, or it is not. */
function lies(o: { words: string[]; rounds: () => Told[]; next: string; say: Both; after: Both }): Step {
  let r = 0, list: Told[] = [];
  const show = (): void => { calm(); pigsy = { x: 0, z: .7, r: 0 }; list[r].scene(); };
  const answer = (yes: boolean): Partial<Target> => yes !== list[r].honest ? { no: list[r].no, words: list[r].words } : { words: list[r].words, act: () => {
    if (r === list.length - 1) { solved(list[r].line); return; }
    r++; nextRound(V('Đúng! Lại nhìn, lại nghe.', 'Right! Look and listen again.')); place(0, 4.6); q.look = 0; show();
  } };
  const X = 3.2, Z = .4;
  return {
    who: 'pigsy', kind: 'T9', words: o.words, hear: true, ears: true, get line() { return list[r]?.line; }, next: o.next, say: o.say, after: o.after, apart: true, at: () => ({ x: 0, z: 0 }),
    watch: () => ({ x: 0, y: 1.5, z: .6, d: 11, yaw: 0, pitch: .42, tall: { y: 1, d: 15 } }),
    enter: () => { r = 0; list = shuffle(o.rounds(), rng); place(0, 4.6); q.look = 0; putBoard(0, { hz: '对' }, -X, Z, 0, 6); putBoard(1, { hz: '不对' }, X, Z, 0, 6); show(); },
    go: () => [{ x: -X, z: Z, reach: 1.35, y: 3.4, id: 'yes', button: V('Đúng: nói thật', 'Right: it is true'), ...answer(true) }, { x: X, z: Z, reach: 1.35, y: 3.4, id: 'no', button: V('Sai: nói dối', 'Wrong: it is a lie'), ...answer(false) }],
  };
}

/** hz: the text on the board, whole. at: which of its characters is written. caption: what it means. */
interface Hole { hz: string; at: number; caption: Both; line?: string }
/** Missing Piece (T12): boards with a bite out of them, mended one after the other from memory. */
function mend(o: { who: Step['who']; words: string[]; holes: Hole[]; only?: Record<string, number[]>; next: string; say: (at: number) => Both; after: Both; done?: () => void; from?: Partial<Weather> }): Step {
  const n = o.holes.length, X = (i: number): number => (i - (n - 1) / 2) * 2.7, Z = -.6, text = o.holes.map(h => [...h.hz][h.at]).join('');
  const show = (i: number, whole: boolean): void => {
    const h = o.holes[i], ch = [...h.hz][h.at], part = o.only?.[ch], one = [...h.hz].length === 1;
    putBoard(i, { hz: whole ? h.hz : one && part ? h.hz : [...h.hz].map((c, k) => k === h.at ? '□' : c).join(''), missing: whole || !one ? undefined : part, caption: T(h.caption) }, X(i), Z, X(i), 8);
  };
  return {
    who: o.who, kind: 'T12', words: o.words, next: o.next, aside: true, at: () => ({ x: 0, z: Z }),
    focus: () => { const i = q.done ? (n - 1) / 2 : q.pad?.at ?? 0; return { x: q.done ? 0 : X(i), y: 1.75, z: Z, d: q.done ? 11.6 : 6.2, side: .2, yaw: 0, pitch: .12, tall: { d: q.done ? 13 : 6 } }; },
    enter: () => { place(7.4, 1.6); o.holes.forEach((_, i) => show(i, false)); },
    say: () => q.done ? o.after : o.say(q.pad!.at),
    pad: { text, rounds: ['blank'], only: o.only, splash: () => ({ x: X(q.pad?.at ?? 0), z: Z }), onStroke: part => { const i = Math.round(part * n) - 1; show(i, true); say(o.holes[i].line ?? o.holes[i].hz); if (i === n - 1) o.done?.(); } },
  };
}

// ---- What the wishes do ---------------------------------------------------------------------------------------------
const glad = (who = 9): void => { acting.glad = who; };
const splash = (): void => { change({ water: 1 }); burst(0, 2.4, -2.3, 60, BLUE, 6); sfx.good(); };
const sleep = (): void => { change({ sleep: 1 }); sfx.thud(); };
const DROWSY = V('Rơi xuống là 睡, ngủ. Cả làng ngủ đứng, có người còn ngáy!', 'Falling is 睡, sleep. The whole village sleeps on its feet, and someone snores!');
const BOOKS = V('Đi lên là 学, học. Cả làng rút sách ra học bài!', 'Going up is 学, study. The whole village pulls out books and studies!');
const [t1, t2, t3, t4]: Tone[][] = [[1], [2], [3], [4]];

function build(): void {
  // ---- Chapter 1: water for the cliff ----------------------------------------------------------------------------
  const one = (id: string, step: Step, begin?: Partial<Weather>): void => add({ id, scene: 'cliff', from: [0, 6.4], step, begin });
  one('c_intro', { who: 'tripitaka', say: V('Ngôi làng này trôi trên mây, và giếng đã cạn. Chỉ có đám mây chở được nước lên. Nhưng mây chỉ nghe lời ai nói đúng thanh.', 'This village floats on the clouds, and its well is dry. Only a cloud can bring water. But it obeys only those who get the tone right.'), next: 'c_pigsy', read: true, buttons: homeButton });
  one('c_pigsy', {
    who: 'pigsy', next: 'c_teach1', read: true, focus: () => ({ x: 0, y: 2.3, z: -1, d: 11, yaw: 0, pitch: .1, side: 0, tall: { d: 14.5 } }),
    say: V('“Để ta! Ta xin nước!” Nhưng giọng Bát Giới rơi từ cao xuống thấp... và mây nghe ra một điều ước khác hẳn.', '“Let me! I ask for water!” But Pigsy’s voice falls from high to low... and the cloud hears a very different wish.'),
    enter: () => { place(5.6, 2); putRibbon(t4, 'flown', BIG.x, BIG.y, BIG.z, BIG.size); later(.7, () => { say('睡'); ride = { tones: t4, t: 0, who: 'pigsy', end: () => { pigsy = { x: 3.6, z: .4, r: -.4 }; dropRibbons(); sleep(); } }; }); },
  });
  one('c_teach1', teach({
    who: 'wukong', text: '水睡喝', only: { 睡: PARTS.睡, 喝: PARTS.喝 }, next: 'c_fly1',
    say: ch => ({ 水: V('Viết theo nét mờ, rồi nghe và nhìn làn gió.', 'Write over the faint strokes, then listen and watch the wind.'), 睡: V('Chữ này nghe gần giống, nhưng giọng rơi xuống. Viết con mắt bên trái nhé.', 'This one sounds almost the same, but the voice falls. Write the eye on the left.'), 喝: V('Còn chữ này thì giữ giọng thật cao. Viết cái miệng bên trái.', 'And this one stays up high. Write the mouth on the left.') })[ch]!,
    does: { 水: splash, 睡: sleep, 喝: () => { change({ water: .5 }); glad(); } },
    after: V('水 xuống thấp, 睡 rơi từ cao, 喝 giữ cao. Nghe lại từng chữ xem!', '水 dips low, 睡 falls from high, 喝 stays high. Hear each one again!'),
  }));
  one('c_fly1', fly({
    who: 'wukong', next: 'c_lie', after: V('Cùng một âm “shui”, khác thanh là khác điều ước!', 'The same sound “shui”, but another tone is another wish!'),
    wishes: [
      { word: '水', shapes: [t3, t4], say: V('Nghe kỹ! Rồi bay theo luồng gió có hình giống giọng nói. Làng cần nước.', 'Listen! Then ride the wind that has the shape of the voice. The village needs water.'), good: splash, gag: { 4: { text: DROWSY, does: sleep } }, next: V('Nước về rồi! Giờ nghe chữ tiếp theo.', 'Water at last! Now hear the next word.') },
      { word: '睡', shapes: [t3, t4], say: V('Mọi người mệt cả rồi. Nghe, rồi bay cho họ ngủ một giấc.', 'Everyone is tired. Listen, and fly them a nap.'), good: sleep, gag: { 3: { text: V('Xuống thấp là 水, nước. Ào! Ai cũng ướt sũng, tỉnh như sáo.', 'Dipping low is 水, water. Splash! Everybody is soaked and wide awake.'), does: splash } }, next: V('Ngủ ngon quá! Dậy thôi, ai cũng khát.', 'What a nap! Time to wake up, everyone is thirsty.') },
      { word: '喝', shapes: [t1, t3, t4], say: V('Nghe, rồi bay để mời cả làng uống.', 'Listen, and fly to invite the village to drink.'), good: () => { change({ water: 1 }); glad(); } },
    ],
  }));
  one('c_lie', lies({
    words: ['水', '睡', '喝'], next: 'c_teach2', say: V('Nhìn Bát Giới rồi nghe hắn nói. Khớp với điều bạn thấy thì tới 对 (đúng), không khớp thì tới 不对 (sai).', 'Look at Pigsy and hear what he says. If it fits what you see, walk to 对 (right). If not, walk to 不对 (wrong).'),
    after: V('Bát Giới chịu thua. Tai bạn thính hơn hắn!', 'Pigsy gives up. Your ears beat his!'),
    rounds: () => [
      { line: lineOf('i_drink'), honest: true, words: ['水', '喝'], no: V('Bát Giới chìa bát ra: “Nước thật mà! Ta đang uống đây.” 喝水 là uống nước.', 'Pigsy holds out the bowl: “Real water! I AM drinking.” 喝水 is drinking water.'), scene: () => { pigsy!.does = 'sip'; } },
      { line: lineOf('i_sleep'), honest: false, words: ['睡'], no: V('Bát Giới ợ một cái: ngủ gì mà bát còn trên miệng! 睡 là ngủ.', 'Pigsy burps: asleep, with a bowl at his mouth? 睡 is to sleep.'), scene: () => { pigsy!.does = 'sip'; } },
      { line: lineOf('i_drink'), honest: false, words: ['水', '喝'], no: V('Khò khò... Hắn chỉ uống trong mơ thôi. 喝水 là uống nước.', 'Zzz... He only drinks in his dream. 喝水 is drinking water.'), scene: () => { pigsy!.does = 'nap'; } },
    ],
  }));
  one('c_teach2', teach({
    who: 'sandy', text: '我你', next: 'c_teach3',
    say: ch => ch === '我' ? V('Viết theo nét mờ, rồi xem mũi tên chỉ vào ai.', 'Write over the faint strokes and see who the arrow points at.') : V('Giờ chữ này. Mũi tên chuyển sang ai?', 'Now this one. Where does the arrow go?'),
    does: { 我: () => { point(4.6, 3, 1.6); burst(4.6, 1.6, 1.6, 20, GOLD); }, 你: () => { point(FOLK[2][0], 3, FOLK[2][1]); glad(2); } },
    after: V('Người nói tự chỉ vào mình: 我. Chỉ vào người đang nghe: 你. Cả hai đều xuống thấp.', 'The speaker points at themselves: 我. At the one who listens: 你. Both dip low.'),
  }));
  one('c_teach3', teach({
    who: 'pigsy', text: '要不', next: 'c_fly2',
    say: ch => ch === '要' ? V('“Bánh bao! Ta...” Viết theo nét mờ, xem Bát Giới nói gì.', '“Buns! I...” Write over the faint strokes and see what Pigsy says.') : V('Chữ này đứng trước để nói ngược lại. Viết đi!', 'This one goes in front and turns it around. Write it!'),
    does: { 要: () => { putProp('buns', 0, 1); burst(0, 1.4, 1, 24, GOLD); }, 不: () => { putProp('buns', 0, 1).visible = false; burst(0, 1.4, 1, 40, GREY); sfx.bite(); } },
    after: V('要 là muốn. 不要 là đừng, không muốn. Đứng một mình 不 rơi xuống (bù), nhưng trước 要 nó lại đi lên (bú).', '要 is to want. 不要 is don’t want, or don’t. Alone, 不 falls (bù), but in front of 要 it goes up (bú).'),
  }));
  const bun = (): void => { putProp('buns', 0, -.6); burst(0, 1.4, -.6, 30, GOLD); glad(); }, noBun = (): void => { putProp('buns', 0, -.6); later(.5, () => { burst(0, 1.6, -.6, 50, GREY, 8); sfx.thud(); clearBuns(); }); };
  one('c_fly2', fly({
    who: 'sandy', next: 'c_rush', after: V('Hai chữ, hai làn gió: lên rồi rơi. Đó là 不要!', 'Two characters, two winds: up, then falling. That is 不要!'),
    wishes: [
      { word: '你', shapes: [t1, t3, t4], say: V('Gọi một người lại. Nghe, rồi bay theo giọng nói.', 'Call someone over. Listen, and ride the voice.'), good: () => { point(FOLK[2][0], 3, FOLK[2][1]); glad(2); } },
      { word: '要', shapes: [t4, t2, t3], say: V('Có mùi bánh bao! Nghe, rồi bay.', 'I smell buns! Listen, then fly.'), good: bun },
      { word: '我', shapes: [t3, t2, t4], say: V('Ai xin đây? Nghe, rồi bay.', 'Who is asking? Listen, then fly.'), good: () => { point(along([3], 1).x, 4.8, 0); burst(3, 2, 0, 30, GOLD); } },
      { word: '不要', shapes: [[2, 4], [4, 4], [1, 4]], say: V('Bánh thứ mười rồi, no quá! Lần này là hai tiếng liền nhau, nên có hai làn gió.', 'The tenth bun, too full! This time there are two syllables, so two winds.'), good: noBun },
    ],
  }));
  const GOODS = (names: [string, Both][]): Record<string, Spot> => Object.fromEntries(names.map(([id, button], i) => [id, { x: COUNTERS[i], z: COUNTER_Z, button }]));
  const RUSH: Focus = { x: 0, y: 1.5, z: -.8, d: 12, yaw: 0, pitch: .4, tall: { y: 1, d: 19 } };
  const onTime = (n: number, text: Both): Both => { const l = rush?.late ?? 0; return V(`${text.vi} ${l ? `Có ${l} lần khách phải gọi lại.` : `Cả ${n} khách đều được phục vụ kịp lúc!`}`, `${text.en} ${l ? `Customers had to call again ${l === 1 ? 'once' : `${l} times`}.` : `All ${n} customers were served in time!`}`); };
  one('c_rush', byEar({
    who: 'wukong', kind: 'T7', words: ['水', '睡', '喝', '我', '要', '不要'], from: [0, 4.8], next: 'c_signs', watch: RUSH,
    spots: GOODS([['water', V('Đưa nước', 'Give water')], ['tea', V('Đưa trà', 'Give tea')], ['buns', V('Đưa bánh bao', 'Give buns')], ['bed', V('Đưa gối', 'Give a pillow')]]),
    say: V('Khách gọi món, càng lúc càng vội! Nghe người dưới mũi tên, rồi tới món họ muốn.', 'Customers are calling, faster and faster! Listen to the one under the arrow and walk to what they want.'),
    after: () => onTime(5, V('Hết giờ cao điểm!', 'The rush is over!')), enter: () => { acting.counters = true; },
    rounds: () => {
      const wrong = (want: Both) => (id: string): Both => { const got = ({ water: V('Nước tràn cả bát mì.', 'Water all over the noodles.'), tea: V('Trà đổ lên râu.', 'Tea in the beard.'), buns: V('Bánh bao nhét đầy miệng.', 'A mouth stuffed with buns.'), bed: V('Cái gối rơi tõm vào bát canh!', 'The pillow lands in the soup!') } as Record<string, Both>)[id]; return V(`${got.vi} ${want.vi}`, `${got.en} ${want.en}`); };
      const serve = (who: number, line: string, need: string, words: string[], want: Both): Heard => ({ line: lineOf(line), need, words, who, wrong: wrong(want), win: () => glad(who) });
      return [
        serve(1, 'order_water', 'water', ['水', '我', '要'], V('Khách cần 水: giọng xuống thấp.', 'They want 水: the voice dips low.')),
        serve(2, 'order_sleep', 'bed', ['睡', '我', '要'], V('Khách cần 睡: giọng rơi xuống, là ngủ.', 'They want 睡: the voice falls. That is sleep.')),
        serve(0, 'order_not_tea', 'water', ['不要', '水'], V('Món đi sau 不要 là món khách không muốn!', 'What comes after 不要 is what they do NOT want!')),
        serve(3, 'order_drink_tea', 'tea', ['喝', '要'], V('Khách muốn 喝茶, uống trà.', 'They want 喝茶, to drink tea.')),
        serve(1, 'order_buns', 'buns', ['不要', '水'], V('Khách không muốn 水! Nghe phần sau nhé.', 'They do NOT want 水! Listen to the second half.')),
      ];
    },
  }));
  one('c_signs', mend({
    who: 'tripitaka', words: ['水', '睡', '喝'], only: { 睡: PARTS.睡, 喝: PARTS.喝 }, next: 'c_dark',
    holes: [{ hz: '水', at: 0, caption: V('nước', 'water') }, { hz: '睡', at: 0, caption: V('ngủ', 'to sleep') }, { hz: '喝', at: 0, caption: V('uống', 'to drink') }],
    say: at => [V('Quỷ Nuốt Chữ gặm biển của làng! Tấm này ghi “nước”. Viết lại cả chữ, không có mẫu.', 'The Word-Eater chewed the village signs! This one says “water”. Write it all, with nothing to copy.'), V('Biển nhà trọ, “ngủ”: mất phần bên trái. Bộ phận nào nhắm lại khi ngủ?', 'The inn’s sign, “sleep”: the left part is gone. What closes when you sleep?'), V('Biển quán trà, “uống”: cũng mất phần bên trái. Uống bằng gì?', 'The tea house, “drink”: the left part is gone too. What do you drink with?')][at],
    after: V('Ngủ thì nhắm mắt, uống thì mở miệng. Chữ tự kể ra cả rồi!', 'You close your eyes to sleep and open your mouth to drink. The characters say so themselves!'),
    done: () => change({ water: 1 }),
  }));
  const SEATS = { speaker: [-3.4, -.8], mine: [0, -.2], pigsy: [3.4, -.8] } as const;
  one('c_dark', byEar({
    who: 'villager', kind: 'T10', words: ['水', '喝', '我', '你'], from: [0, 5], next: 'c_wish', watch: { x: 0, y: 1.4, z: 0, d: 10.5, yaw: 0, pitch: .2, tall: { y: 1.2, d: 14 } },
    spots: {
      speaker: { x: SEATS.speaker[0], z: SEATS.speaker[1], button: V('Đưa cho người đang nói', 'Give it to the one speaking') },
      mine: { x: SEATS.mine[0], z: SEATS.mine[1], button: V('Bạn tự uống', 'Drink it yourself') },
      pigsy: { x: SEATS.pigsy[0], z: SEATS.pigsy[1], button: V('Đưa cho Bát Giới', 'Give it to Pigsy') },
    },
    say: V('Đèn tắt hết! Chỉ có một bát nước. Bên trái là người đang nói với bạn, ở giữa là chỗ của bạn, bên phải là Bát Giới. Nghe xem ai uống.', 'All the lights are out! There is one bowl of water. On the left is the one speaking to you, in the middle is your own seat, on the right is Pigsy. Listen: who drinks?'),
    after: () => V('Người ta nói 我 là chỉ chính họ. Họ nói 你 là chỉ bạn!', 'When others say 我, they mean themselves. When they say 你, they mean you!'),
    enter: () => { acting.folk = false; acting.first = { x: SEATS.speaker[0], z: SEATS.speaker[1] - .9 }; pigsy = { x: SEATS.pigsy[0], z: SEATS.pigsy[1] - .9, r: -.4 }; },
    rounds: () => {
      const wrong = (id: string): Both => id === 'pigsy' ? V('Ực ực, ợ! Bát Giới uống hết, mà có ai nói đến hắn đâu.', 'Gulp, gulp, burp! Pigsy drinks it all, and nobody even mentioned him.') : id === 'mine' ? V('Bạn uống mất rồi, còn người kia vẫn khát. 我 là chính người đang nói.', 'You drank it, and the speaker is still thirsty. 我 is the one who speaks.') : V('Người ta xua tay: “Mời bạn mà!” 你 là người đang nghe, là bạn đó.', 'They wave it away: “It is for YOU!” 你 is the one who listens: you.');
      const mine: Heard = { line: lineOf('you_drink'), need: 'mine', words: ['你'], wrong, win: () => burst(SEATS.mine[0], 1.6, SEATS.mine[1], 30, BLUE), next: V('Mát quá! Có bát khác đây.', 'So fresh! Here is another bowl.') };
      const theirs: Heard = { line: lineOf('i_drink'), need: 'speaker', words: ['我'], wrong, win: () => glad(0), next: V('Người ta uống một hơi! Có bát khác đây.', 'They drink it in one go! Here is another bowl.') };
      return [...shuffle([mine, theirs], rng), rng() < .5 ? mine : theirs];
    },
  }), { day: -1, dark: .82 });
  one('c_wish', mend({
    who: 'villager', words: ['我', '你', '要', '不要'], next: 'c_rest',
    holes: [
      { hz: '我要水', at: 0, caption: V('Tôi muốn nước.', 'I want water.'), line: lineOf('order_water') }, { hz: '你喝水', at: 0, caption: V('Bạn uống nước.', 'You drink water.'), line: lineOf('you_drink') },
      { hz: '我要喝茶', at: 1, caption: V('Tôi muốn uống trà.', 'I want to drink tea.'), line: lineOf('order_drink_tea') }, { hz: '我不要茶', at: 1, caption: V('Tôi không muốn trà.', 'I do not want tea.'), line: lineOf('no_tea') },
    ],
    say: at => [V('Bốn điều ước của làng đều bị cắn mất một chữ. Tấm này thiếu “tôi”.', 'Four wishes of the village, each with one bite gone. This one lost “I”.'), V('Tấm này thiếu “bạn”.', 'This one lost “you”.'), V('Tấm này thiếu “muốn”.', 'This one lost “want”.'), V('Tấm này có 要, nhưng thiếu chữ để nói ngược lại.', 'This one has 要, but lost the word that turns it around.')][at],
    after: V('Bốn điều ước lành lặn cả rồi. Đêm nay làng ngủ ngon!', 'All four wishes are whole again. Tonight the village sleeps well!'), done: () => change({ water: 1 }),
  }), { day: .1 });
  one('c_rest', {
    who: 'tripitaka', next: 'w_intro', read: true, card: () => wonCard(CHAPTER1, g), enter: () => { place(0, 6); change({ sleep: 1 }); sfx.win(); }, buttons: homeButton,
    say: V('Lần này 睡 là đúng ý cả làng. Bạn cũng nên nghỉ! Hôm khác vào cửa 二, đường mây sẽ đi tiếp từ đây.', 'This time 睡 is just what everyone wants. You should rest too! Another day, door 二 brings you back to this spot.'),
  }, { day: -.8, water: 1 });

  // ---- Chapter 2: the weather broke --------------------------------------------------------------------------------
  const two = (id: string, step: Step, begin: Partial<Weather> = HEAT): void => add({ id, scene: 'springs', from: [0, 6.4], step, begin });
  two('w_intro', { who: 'sandy', say: V('Hòn đảo bên cạnh khổ hơn: Quỷ Nuốt Chữ đã nuốt cả thời tiết. Nắng cháy đầu từ sáng tới tối!', 'The island next door is worse off: the Word-Eater swallowed the weather. The sun burns from morning till night!'), next: 'w_teach1', read: true, buttons: homeButton });
  const pour = (): void => { change({ rain: 1, heat: 0, day: -.1 }); sfx.good(); }, freeze = (): void => { change({ snow: 1, heat: 0, day: .4 }); sfx.good(); }, read = (): void => { change({ study: 1, heat: 0 }); };
  two('w_teach1', teach({
    who: 'sandy', text: '雨雪学', only: { 雪: [8, 9, 10], 学: PARTS.学 }, next: 'w_fly1',
    say: ch => ({ 雨: V('Viết theo nét mờ. Nhìn trời nhé!', 'Write over the faint strokes. Watch the sky!'), 雪: V('Phía trên chữ này vẫn là mưa. Viết nốt phần dưới: cái gì rơi thế?', 'The top of this one is rain again. Write the part below: what is falling now?'), 学: V('Chữ này nghe gần như chữ trước, nhưng giọng đi lên. Viết đứa trẻ ở dưới mái.', 'This one sounds almost like the last, but the voice goes up. Write the child under the roof.') })[ch]!,
    does: { 雨: pour, 雪: freeze, 学: read }, after: V('雪 xuống thấp, 学 đi lên. Nhầm một chút là có người phải học bài!', '雪 dips low, 学 goes up. One slip, and somebody has to study!'),
  }));
  two('w_fly1', fly({
    who: 'wukong', next: 'w_lie', after: V('Mưa, tuyết, sách vở: thứ nào cũng có thanh của nó.', 'Rain, snow and books: each has its own tone.'),
    wishes: [
      { word: '雨', shapes: [t2, t3, t4], say: V('Nóng quá! Nghe, rồi bay để gọi mưa.', 'So hot! Listen, and fly to call the rain.'), good: pour, gag: { 2: { text: V('Đi lên là yú, con cá 鱼. Trời... mưa cá! Bát Giới há mồm chờ sẵn.', 'Going up is yú, a fish 鱼. It is raining... fish! Pigsy waits with his mouth open.'), does: () => { change({ fish: 1, heat: 0, day: .2 }); sfx.thud(); } } } },
      { word: '雪', shapes: [t2, t3, t4], say: V('Vẫn chưa mát! Nghe, rồi bay để gọi tuyết.', 'Still not cool! Listen, and fly to call the snow.'), good: freeze, gag: { 2: { text: BOOKS, does: read } } },
      { word: '学', shapes: [t2, t3, t1], say: V('Bọn trẻ nghịch tuyết cả ngày. Tới giờ học rồi! Nghe, rồi bay.', 'The children played in the snow all day. Time to study! Listen, then fly.'), good: read, gag: { 3: { text: V('Xuống thấp là 雪, tuyết. Sách vở bị vùi hết, bọn trẻ reo hò!', 'Dipping low is 雪, snow. The books are buried and the children cheer!'), does: () => { freeze(); glad(); } } } },
    ],
  }));
  two('w_lie', lies({
    words: ['雨', '雪', '学'], next: 'w_teach2', say: V('Nhìn trời, nhìn Bát Giới, rồi nghe hắn nói. Đúng thì tới 对, sai thì tới 不对.', 'Look at the sky, look at Pigsy, then hear what he says. If it is true walk to 对, if not to 不对.'),
    after: V('Không ai lừa được bạn về thời tiết nữa.', 'Nobody can fool you about the weather now.'),
    rounds: () => [
      { line: lineOf('it_rains'), honest: true, words: ['雨'], no: V('Bát Giới vắt cái tai ướt sũng: “Mưa thật mà!” 雨 là mưa.', 'Pigsy wrings out a wet ear: “It IS raining!” 雨 is rain.'), scene: () => change({ rain: 1, heat: 0, day: -.1 }) },
      { line: lineOf('it_snows'), honest: false, words: ['雪'], no: V('Bát Giới nặn người tuyết... toàn nước. 雪 là tuyết, còn đây là mưa.', 'Pigsy tries to build a snowman... out of puddles. 雪 is snow, and this is rain.'), scene: () => change({ rain: 1, heat: 0, day: -.1 }) },
      { line: lineOf('it_snows'), honest: true, words: ['雪'], no: V('Một nắm tuyết rơi trúng mũi Bát Giới. Tuyết thật! 雪 là tuyết.', 'A lump of snow lands on Pigsy’s nose. Real snow! 雪 is snow.'), scene: () => change({ snow: 1, heat: 0, day: .4 }) },
      { line: lineOf('i_learn'), honest: false, words: ['学'], no: V('Khò khò... Học kiểu gì mà ngáy to thế! 学 là học.', 'Zzz... Who snores that loud while studying? 学 is to study.'), scene: () => { change({ heat: 0, day: .4 }); pigsy!.does = 'nap'; } },
    ],
  }));
  const hot = (): void => { change({ heat: 1, day: 1, cold: 0 }); sfx.bite(); }, cold = (): void => { change({ cold: 1, heat: 0, day: .3 }); sfx.good(); };
  const FAIR2: Partial<Weather> = { day: .5 }, DUSK: Partial<Weather> = { day: -.55 };
  const nod = (): void => { change({ nod: 1 }); sfx.thud(); }, lamps = (n: number) => (): void => { acting.lamps = n; sfx.good(); };
  two('w_teach2', teach({
    who: 'tripitaka', text: '冷热', only: { 冷: PARTS.冷, 热: PARTS.热 }, next: 'w_teach3',
    say: ch => ch === '冷' ? V('Viết hai chấm băng bên trái, rồi nhìn quanh.', 'Write the two dots of ice on the left, then look around.') : V('Viết bốn chấm ở dưới: đó là lửa!', 'Write the four dots below: they are fire!'),
    does: { 冷: cold, 热: hot }, after: V('冷 có băng, giọng xuống thật thấp. 热 có lửa, giọng rơi từ cao.', '冷 has ice, and the voice dips low. 热 has fire, and the voice falls from high.'),
  }), DUSK);
  two('w_teach3', teach({
    who: 'tripitaka', text: '四十', next: 'w_fly2',
    say: ch => ch === '四' ? V('Giờ đếm đèn lồng. Viết theo nét mờ.', 'Now count the lanterns. Write over the faint strokes.') : V('Và chữ này. Đếm lại xem!', 'And this one. Count again!'),
    does: { 四: lamps(4), 十: lamps(10) }, after: V('四 thì rơi xuống, 十 thì đi lên. Bốn hay mười, nghe là biết.', '四 falls, 十 goes up. Four or ten: your ears can tell.'),
  }), DUSK);
  two('w_fly2', fly({
    who: 'tripitaka', next: 'w_dark', after: V('Đèn đã đủ, trời dễ chịu. Ơ, sao tối dần thế này?', 'Enough lanterns, and nice weather. Wait, why is it getting dark?'),
    wishes: [
      { word: '热', shapes: [t1, t3, t4], say: V('Nước tắm nguội mất rồi. Nghe, rồi bay.', 'The bath went cold. Listen, then fly.'), good: hot },
      { word: '冷', shapes: [t2, t3, t4], say: V('Giờ thì mồ hôi chảy ròng ròng! Nghe, rồi bay.', 'Now everybody is sweating! Listen, then fly.'), good: cold },
      { word: '四', shapes: [t1, t2, t4], say: V('Treo đèn lồng! Bao nhiêu cái? Nghe, rồi bay.', 'Hang up lanterns! How many? Listen, then fly.'), good: lamps(4) },
      { word: '十', shapes: [t1, t2, t3, t4], say: V('Chưa đủ sáng. Bao nhiêu cái nữa? Nghe, rồi bay.', 'Not bright enough. How many now? Listen, then fly.'), good: lamps(10), gag: { 4: { text: V('Rơi xuống là 是: “phải, đúng”. Cả làng gật đầu lia lịa: phải, phải, phải!', 'Falling is 是: “yes, it is”. The whole village nods and nods: yes, yes, yes!'), does: nod } } },
    ],
  }), DUSK);
  two('w_dark', byEar({
    who: 'tripitaka', kind: 'T10', words: ['冷', '热', '四', '十'], from: [0, 3.4], next: 'w_signs', watch: { x: 0, y: 1.5, z: -2.4, d: 13, yaw: 0, pitch: .3, tall: { y: .8, d: 22 } },
    spots: {
      hot: { x: SPRINGS.hot[0], z: SPRINGS.hot[1], button: V('Xuống suối này', 'Into this spring') }, cold: { x: SPRINGS.cold[0], z: SPRINGS.cold[1], button: V('Xuống suối này', 'Into this spring') },
      four: { x: BELLS.four[0], z: BELLS.four[1] + .5, y: 3.9, button: V('Rung giàn chuông này', 'Ring these bells') }, ten: { x: BELLS.ten[0], z: BELLS.ten[1] + .5, y: 3.9, button: V('Rung giàn chuông này', 'Ring these bells') },
    },
    say: V('Tối om! Một giọng nói chỉ đường từng chữ một. Có suối nóng, suối lạnh, và hai giàn chuông để đếm. Nghe, rồi đi tới đó.', 'Pitch dark! A voice shows the way, one word at a time. There is a hot spring, a cold one, and two sets of bells to count. Listen, then walk there.'),
    after: () => V('Nghe đúng cả bốn chữ. Đèn sáng lại rồi!', 'You heard all four words. The lights are back!'), enter: () => { acting.folk = false; },
    rounds: () => {
      const wrong = (id: string): Both => ({ hot: V('Xèo! Khói bốc nghi ngút, Ngộ Không đỏ như tôm luộc. Đây là suối nóng, 热.', 'Hiss! Steam everywhere, and Wukong is red as a shrimp. This is the hot spring, 热.'), cold: V('Brrr! Râu đóng băng cứng ngắc. Đây là suối lạnh, 冷.', 'Brrr! A beard of solid ice. This is the cold spring, 冷.'), four: V('Keng! Đếm lại đi: giàn này chỉ có bốn chuông, 四.', 'Clang! Count them: only four bells here, 四.'), ten: V('Keng keng keng! Nhiều quá: giàn này có mười chuông, 十.', 'Clang, clang, clang! So many: ten bells here, 十.') } as Record<string, Both>)[id];
      const ring = (n: number) => (): void => { for (let i = 0; i < n; i++) later(i * .12, () => sfx.stroke(i)); };
      return shuffle([{ line: '热', need: 'hot', win: () => sfx.bite() }, { line: '冷', need: 'cold', win: () => sfx.good() }, { line: '四', need: 'four', win: ring(4) }, { line: '十', need: 'ten', win: ring(10) }], rng).map(h => ({ ...h, words: [h.line], wrong, next: V('Đúng chỗ! Nghe chữ tiếp theo.', 'That is the place! Hear the next word.') }));
    },
  }), { day: -1, dark: .8 });
  two('w_signs', mend({
    who: 'sandy', words: ['雨', '雪', '学'], only: { 雪: PARTS.雪, 学: PARTS.学 }, next: 'w_rush',
    holes: [{ hz: '雨', at: 0, caption: V('mưa', 'rain') }, { hz: '雪', at: 0, caption: V('tuyết', 'snow') }, { hz: '学', at: 0, caption: V('học', 'to study') }],
    say: at => [V('Bảng dự báo thời tiết bị gặm! Tấm này ghi “mưa”. Viết lại từ trí nhớ.', 'The weather board was chewed! This one says “rain”. Write it from memory.'), V('Tấm “tuyết” mất phần trên. Tuyết cũng rơi từ trời, giống như...', 'The “snow” sign lost its top. Snow falls from the sky too, just like...'), V('Biển trường học mất phần dưới. Ai ngồi học dưới mái nhà?', 'The school sign lost its lower part. Who sits under the roof and studies?')][at],
    after: V('雪 đội mưa 雨 trên đầu, còn 学 che một đứa trẻ 子 dưới mái.', '雪 wears the rain 雨 on its head, and 学 keeps a child 子 under its roof.'),
  }), FAIR2);
  two('w_rush', byEar({
    who: 'pigsy', kind: 'T7', words: ['冷', '热', '四', '十'], from: [0, 4.8], next: 'w_count', watch: RUSH,
    spots: GOODS([['hot', V('Đưa nước nóng', 'Give hot water')], ['cold', V('Đưa nước lạnh', 'Give cold water')], ['four', V('Đưa khay bốn bánh', 'Give the tray of four')], ['ten', V('Đưa khay mười bánh', 'Give the tray of ten')]]),
    say: V('Quán đông nghịt! Nghe người dưới mũi tên, rồi tới món họ muốn. Nhớ đếm bánh nhé.', 'The stall is packed! Listen to the one under the arrow and walk to what they want. Mind the number of buns.'),
    after: () => onTime(5, V('Bán sạch! 个 là chữ dùng để đếm: 四个 là bốn cái.', 'Sold out! 个 is a word for counting things: 四个 is four of them.')), enter: () => { acting.counters = true; },
    rounds: () => {
      const wrong = (want: Both) => (id: string): Both => { const got = ({ hot: V('Phù! Lưỡi bỏng rộp.', 'Ouch! A burnt tongue.'), cold: V('Răng va lập cập!', 'Chattering teeth!'), four: V('Bốn cái, đếm đi đếm lại vẫn bốn.', 'Four buns, however you count them.'), ten: V('Mười cái bánh đè lên một ông cụ bé tí!', 'Ten buns land on one tiny old man!') } as Record<string, Both>)[id]; return V(`${got.vi} ${want.vi}`, `${got.en} ${want.en}`); };
      const serve = (who: number, line: string, need: string, words: string[], want: Both): Heard => ({ line: lineOf(line), need, words, who, wrong: wrong(want), win: () => glad(who) });
      return [
        serve(2, 'order_hot', 'hot', ['热'], V('Khách cần 热水, nước nóng.', 'They want 热水, hot water.')),
        serve(0, 'order_four', 'four', ['四'], V('Khách cần 四: giọng rơi xuống, là bốn.', 'They want 四: the voice falls. That is four.')),
        serve(3, 'order_cold', 'cold', ['冷', '热'], V('Khách không muốn 热水. Nghe phần sau: 冷水.', 'They do not want 热水. Hear the second half: 冷水.')),
        serve(1, 'order_ten', 'ten', ['十'], V('Khách cần 十: giọng đi lên, là mười.', 'They want 十: the voice goes up. That is ten.')),
        serve(2, 'order_four', 'four', ['四'], V('Khách cần 四: giọng rơi xuống, là bốn.', 'They want 四: the voice falls. That is four.')),
      ];
    },
  }), FAIR2);
  two('w_count', mend({
    who: 'tripitaka', words: ['四', '十', '冷', '热'], only: { 冷: PARTS.冷, 热: PARTS.热 }, next: 'w_fly3',
    holes: [{ hz: '四', at: 0, caption: V('bốn', 'four') }, { hz: '十', at: 0, caption: V('mười', 'ten') }, { hz: '冷', at: 0, caption: V('lạnh', 'cold') }, { hz: '热', at: 0, caption: V('nóng', 'hot') }],
    say: at => [V('Bảng giá của quán bị gặm! Số “bốn” viết thế nào?', 'The stall’s price board was chewed! How do you write “four”?'), V('Còn số “mười”?', 'And “ten”?'), V('Chữ “lạnh” mất phần bên trái: hai chấm băng.', '“Cold” lost its left side: two dots of ice.'), V('Chữ “nóng” mất phần dưới. Cái gì làm nóng?', '“Hot” lost its lower part. What makes things hot?')][at],
    after: V('Băng thì lạnh, lửa thì nóng. Bạn viết được cả thời tiết rồi!', 'Ice is cold and fire is hot. Now you can write the weather itself!'),
  }), FAIR2);
  two('w_fly3', fly({
    who: 'wukong', plain: true, next: 'w_end', after: V('Bốn điều ước, bốn lần đúng thanh. Đám mây nghe lời bạn rồi!', 'Four wishes, four right tones. The cloud obeys you now!'),
    wishes: [
      { word: '雪', shapes: [t1, t2, t3, t4], say: V('Bay về nhà thôi! Lần này không ai nhắc gì: chỉ nghe, và bay.', 'Time to fly home! No hints this time: just listen, and fly.'), good: freeze, gag: { 2: { text: BOOKS, does: read } } },
      { word: '睡', shapes: [t1, t2, t3, t4], say: V('Nghe, và bay.', 'Listen, and fly.'), good: sleep, gag: { 3: { text: V('Xuống thấp là 水, nước. Ào! Ai cũng ướt sũng.', 'Dipping low is 水, water. Splash! Everybody is soaked.'), does: splash } } },
      { word: '学', shapes: [t1, t2, t3, t4], say: V('Nghe, và bay.', 'Listen, and fly.'), good: read, gag: { 3: { text: V('Xuống thấp là 雪, tuyết. Sách vở bị vùi hết!', 'Dipping low is 雪, snow. The books are buried!'), does: freeze } } },
      { word: '水', shapes: [t1, t2, t3, t4], say: V('Chữ cuối cùng. Nghe, và bay.', 'The last one. Listen, and fly.'), good: splash, gag: { 4: { text: DROWSY, does: sleep } } },
    ],
  }), FAIR2);
  two('w_end', {
    who: 'wukong', say: V('Mười bốn chữ, bốn thanh, một đám mây ngoan. Mai quay lại nhé: cổng làng sẽ hỏi thăm chúng!', 'Fourteen words, four tones, one tame cloud. Come back tomorrow: the village gate will ask after them!'), card: () => wonCard([...CHAPTER1, ...CHAPTER2], g), read: true,
    enter: () => { place(0, 5); glad(); sfx.win(); }, buttons: () => [{ text: V('Về làng', 'Back to the village'), key: 'Enter', press: () => { save.at.cloud = 'done'; leave(); } }],
  }, { ...FAIR2, water: 1 });
  addSteps(Object.fromEntries(parts.map(p => [p.id, p.step])));
}
const clearBuns = (): void => { putProp('buns', 0, -.6).visible = false; };

/** Goes in through door 二, to the step the player left. */
export function enterCloud(): void {
  if (!parts.length) build();
  setTitles({ place: V('Cửa 二: Đường mây', 'Door 二: Cloud Road') });
  setHere({ tick, draw, hero });
  Object.assign(g, { won: [], clean: 0, asked: 0 });
  const id = save.at.cloud;
  restoring = true;
  to(id && byId.has(id) ? id : 'c_intro');
}
