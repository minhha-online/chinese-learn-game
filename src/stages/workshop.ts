// Stage 5, Lightning Workshop: the yard on the hill behind door 五 (design/land-1-spec.md, design/land-1-plan.md Session 5).
// A mute thunder spirit has all the power there is, and no word to pour it into. The player carries 电 to other word-parts, and
// whatever word they make becomes a machine that stays.
import { pluck, say, sfx, talk } from '../audio';
import { tune } from '../config';
import { lineOf } from '../content/content';
import { clamp, shuffle } from '../game/math';
import type { Both } from '../game/types';
import { BENCHES, type Mix } from '../game/wordforge';
import { PARTS, wonCard } from '../play/cards';
import * as shared from '../play/craft';
import { CARD_AFTER, WIDE, drawEar, onTime, tickEar, type Craft, type Heard, type Spot } from '../play/craft';
import { setHere } from '../play/here';
import { mend } from '../play/mend';
import { standAt } from '../play/move';
import { order as errands } from '../play/order';
import { setTitles } from '../play/panel';
import { coilsNow, drawSparks, sparks, tickSparks, type Wish } from '../play/spark';
import { V, addSteps, g, me, paint, q, rng, save, store, to, type Focus, type Step } from '../play/play';
import { bar } from '../world/cloud';
import type { Kin } from '../world/models';
import { burst, cast, finger, setSky, showPlace } from '../world/scene';
import { HOUSE_X, STORM, bolt, forgeAt, houses, moveThings, packUp, people, spirit, strike, things, workshop, type House, type Mood, type Placed, type Shop, type Thing } from '../world/workshop';

/** The words of the two chapters. */
export const CHAPTER1 = ['电话', '电视', '电脑', '看', '听', '说话', '打电话', '电影', '好看', '好听'], CHAPTER2 = ['车', '火车', '开', '开车', '飞机', '手机', '书', '饭店', '书店', '电影院'];
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff], SPARK = [0x9fe8ff, 0xffffff, 0x5fd0ff];

// ---- The noises of the machines ------------------------------------------------------------------------------------
const run = (n: number, gap: number, f: (i: number) => number, len: number, type: OscillatorType, vol: number): void => { for (let i = 0; i < n; i++) pluck(f(i), len, type, vol, i * gap); };
const NOISE = {
  ring: () => { for (const w of [0, .75]) for (let i = 0; i < 9; i++) pluck(i % 2 ? 1175 : 988, .1, 'triangle', .22, w + i * .055); },
  jingle: () => run(5, .13, i => [784, 988, 1175, 988, 1568][i], .3, 'square', .06),
  type: () => run(9, .085, i => [1500, 1100, 1300][i % 3], .04, 'square', .07),
  reel: () => run(18, .055, i => i % 2 ? 210 : 260, .045, 'sawtooth', .1),
  song: () => run(8, .2, i => [523, 659, 784, 659, 880, 784, 659, 523][i], .6, 'triangle', .26),
  kettle: () => { run(6, .12, () => 160, .1, 'sine', .3); run(7, .09, i => 1300 + i * 110, .22, 'sine', .12); },
  motor: () => run(12, .06, i => 70 + i * 6, .1, 'sawtooth', .16),
  train: () => { pluck(660, .7, 'triangle', .25); pluck(830, .7, 'triangle', .2); run(8, .14, i => 90 + (i % 2) * 20, .09, 'square', .12); },
  plane: () => run(16, .05, i => 120 + i * 14, .12, 'sawtooth', .12),
  boom: () => { pluck(55, 1.2, 'sine', .6); pluck(40, .9, 'sawtooth', .3); },
  thunder: () => { pluck(62, 1.4, 'sawtooth', .3); pluck(47, 1.8, 'sine', .5, .08); run(5, .09, i => 900 - i * 150, .08, 'square', .08); },
  flat: () => run(4, .3, i => [220, 233, 208, 196][i], .4, 'sawtooth', .13),
} as const;

// ---- The workshop now ------------------------------------------------------------------------------------------------
let goal: Shop = { ...STORM }, now: Shop = { ...STORM }, flash = 0, inside = false, restoring = false, carded = false, waiting: { t: number; f: () => void }[] = [];
/** How far each shutter is to go up. */
const opening: Partial<Record<House, number>> = {};
const later = (t: number, f: () => void): void => { waiting.push({ t, f }); };

function tick(dt: number): void {
  for (const w of waiting.slice()) if ((w.t -= dt) <= 0) { waiting.splice(waiting.indexOf(w), 1); w.f(); paint(); }
  for (const k of ['day', 'dark', 'power'] as const) now[k] += clamp(goal[k] - now[k], -dt * 1.4, dt * 1.4);
  for (const k of Object.keys(houses) as House[]) houses[k].open += clamp((opening[k] ?? 0) - houses[k].open, -dt, dt * .7);
  flash = Math.max(0, flash - dt * 2.2); moveThings(dt); tickSparks(dt); tickEar(dt);
  if (q.done && q.pad && !carded && q.t >= CARD_AFTER) { carded = true; paint(); }
}
function draw(t: number): void {
  if (!inside) return;
  setSky(Math.min(.6, now.day + flash * .8), now.dark * (1 - flash)); forgeAt.coils = coilsNow(); forgeAt.plate = forgeAt.coils.length ? PLATE : null;
  workshop().draw(now, t); drawSparks(t); drawEar(t);
  if (people.pigsy && talk.t > 0) cast.pigsy.userData.j.head.rotation.x += Math.sin(t * 15) * .08;
}
const put = (k: Kin | 'pigsy', x: number, z: number, mood: Mood = '', r = 0, on?: 'car' | 'train'): void => { people[k] = { x, z, r, mood, on }; };
const show = (k: Thing, x: number, z: number, o: Omit<Placed, 'x' | 'z'> = {}): Placed => { const p = { on: true, ...o, x, z }; things.set(k, p); return p; };
/** Lightning strikes a place. */
const zap = (x: number, z: number, y = .3): void => { strike(x, z, y); flash = 1; NOISE.thunder(); burst(x, y + .6, z, 34, SPARK, 6); };

/** Where each machine lives when it is not wanted elsewhere: a row at the back in the first half, the sides in the second. */
const HOMES: Record<1 | 2, Partial<Record<Thing, [number, number, number, number]>>> = {
  1: { phone: [-4.9, -7.2, .3, .95], tv: [-2.7, -8, .12, .85], film: [0, -8.6, 0, 1.15], computer: [2.7, -8, -.12, .95], music: [4.9, -7.2, -.3, .95] },
  2: { phone: [-7.8, -4.8, .9, .9], tv: [7.9, -4.8, -.9, .85], computer: [-8.3, -2.2, 1.1, .85], music: [8.3, -2.2, -1.1, .9] },
};
/** The step now: half of the stage, the machines that exist, and those that sleep. */
let scene: { half: 1 | 2; have: Thing[]; asleep?: boolean; bare?: boolean; street?: Partial<Record<House, number>>; signs?: boolean } = { half: 1, have: [] };
const awake = new Set<Thing>();
/** Empties the yard, but for what lives there. */
function settle(): void {
  packUp(); spirit.side = scene.half === 2; if (scene.bare) return;
  for (const k of scene.have) { if (k === 'train' || k === 'plane') { show(k, 0, -40, { roam: true }); continue; } const at = HOMES[scene.half][k]; if (at) show(k, at[0], at[1], { r: at[2], size: at[3], on: !scene.asleep || awake.has(k) }); }
}
const place = (x: number, z: number): void => { Object.assign(me, { x, z, r: Math.PI, goal: null }); };
const craft: Craft = { later, settle, place }, back = (x = 0): void => { place(x, 5); q.look = 0; };
const teach = shared.teach.bind(null, craft), impostor = shared.impostor.bind(null, craft), guess = shared.guess.bind(null, craft), lies = shared.lies.bind(null, craft), naming = shared.naming.bind(null, craft), byEar = shared.byEar.bind(null, craft), order = errands.bind(null, craft);

// ---- The steps ------------------------------------------------------------------------------------------------------
interface Part { id: string; step: Step; scene: typeof scene; begin?: Partial<Shop> }
const parts: Part[] = [], byId = new Map<string, Part>();
function add(p: Part): void {
  const { enter } = p.step;
  p.step.enter = () => {
    waiting = []; carded = false; scene = p.scene; awake.clear(); goal = { ...STORM, ...p.begin }; bolt.t = 0;
    for (const k of Object.keys(houses) as House[]) { const o = p.scene.street?.[k]; houses[k].there = o !== undefined; houses[k].sign = p.scene.signs !== false; opening[k] = o ?? 0; if (restoring || !inside || !o) houses[k].open = o ?? 0; }
    settle();
    if (!inside || restoring) { inside = true; now = { ...goal }; showPlace(workshop()); standAt(0, 6.4, Math.PI); }
    restoring = false;
    save.at.workshop = p.id; save.at.here = 'workshop'; store();
    enter?.();
  };
  parts.push(p); byId.set(p.id, p);
}

let goHome: () => void = () => {};
/** What happens when the player leaves the Lightning Workshop. */
export function onLeaveWorkshop(f: () => void): void { goHome = f; }
function leave(): void { inside = false; packUp(); bar.visible = finger.visible = false; save.at.here = 'square'; store(); goHome(); }
const homeButton: Step['buttons'] = () => [{ text: V('Nghỉ, về làng', 'Rest, back to the village'), key: 'N', press: leave }];

/** The plate where lightning joins two parts. */
const PLATE = { x: 0, z: -2.9 };
/** The friends and the thunder spirit in one picture. */
const MEET: Focus = { x: .4, y: 2.1, z: -1.2, d: 11, yaw: 0, pitch: .16, tall: { y: 1.8, d: 16 } };
/** What a word does on the plate, right or wrong. */
const WAKES: Record<string, () => void> = {
  电话: () => { show('phone', PLATE.x, PLATE.z); NOISE.ring(); }, 电视: () => { show('tv', PLATE.x, PLATE.z, { size: .95 }); NOISE.jingle(); }, 电脑: () => { show('computer', PLATE.x, PLATE.z); NOISE.type(); }, 电影: () => { show('film', PLATE.x, PLATE.z); NOISE.reel(); },
  好看: () => { show('film', PLATE.x, PLATE.z); show('flower', -2.5, -2.6); (['di', 'mei'] as Kin[]).forEach((k, i) => put(k, i ? 3 : 2.1, -2.2, 'cheer', -.7)); NOISE.jingle(); }, 好听: () => { show('music', PLATE.x, PLATE.z); put('jie', 2.1, -2.4, 'cheer', -.6); put('mei', -2.1, -2.4, 'cheer', .6); NOISE.song(); },
  飞机: () => { show('plane', PLATE.x, PLATE.z, { r: .5, to: { x: 1.5, z: -9, y: 9, speed: 0 } }); NOISE.plane(); later(tune.wake_seconds * .4, () => { const p = things.get('plane'); if (p?.to) p.to.speed = 8; }); }, 手机: () => { show('mobile', PLATE.x, PLATE.z, { r: .15 }); NOISE.ring(); },
  开车: () => { show('car', -1.6, PLATE.z + .1, { r: Math.PI / 2 - .25, to: { x: 1.4, z: PLATE.z, speed: 1.3 } }); put('ge', 0, 0, 'drive', 0, 'car'); NOISE.motor(); }, 火车: () => { show('train', -1.8, PLATE.z, { size: .55, to: { x: 1, z: PLATE.z, speed: 1.2 } }); NOISE.train(); },
  开火: () => { show('cannon', PLATE.x, PLATE.z, { size: 1.1 }); NOISE.boom(); }, 书院: () => { (['ge', 'jie', 'di'] as Kin[]).forEach((k, i) => put(k, [-2.4, 2.3, 3.4][i], -2.7, 'read', [.5, -.5, -.6][i])); sfx.gong(); },
  书店: () => { opening.书店 = 1; NOISE.song(); burst(HOUSE_X.书店, 3, -6.6, 60, GOLD, 7); (['di', 'mei', 'jie'] as Kin[]).forEach((k, i) => put(k, 2.9 + i * 1.3, -5.6, 'cheer', -.2)); },
};
const HOME_OF: Record<string, Thing> = { 电话: 'phone', 电视: 'tv', 电脑: 'computer', 电影: 'film', 好看: 'film', 好听: 'music' };
const made = (m: Mix): void => {
  for (const k of [...things.keys()]) if (things.get(k)!.z === PLATE.z) things.delete(k);
  zap(PLATE.x, PLATE.z, 1); if (HOME_OF[m.word]) awake.add(HOME_OF[m.word]);
  if (m.dud) { burst(PLATE.x, 2.4, PLATE.z, 26, GREY); NOISE.flat(); } else WAKES[m.word]?.();
};
/** Three to five parts in a shallow arc in front of the plate. */
const coil = (i: number, n: number): { x: number; z: number } => { const k = i - (n - 1) / 2; return { x: k * (n > 4 ? 1.85 : n > 3 ? 2.3 : 2.9), z: 1 + Math.abs(k) * .22 }; };
const FORGE: Focus = { x: 0, y: 2, z: -1.4, d: 12, yaw: 0, pitch: .24, tall: { y: 1.5, d: 18.6 } };
/** Between two coils, so that the middle one is not hidden. */
const gap = (w: Wish[]): number => BENCHES[w[0].bench].parts.length % 2 ? 1.1 : 0;
/** A step at the forge for words. */
function forge(o: { who: Step['who']; kind?: 'T3' | 'T11'; words: string[]; wishes: Wish[]; next: string; after: Both; high?: number }): Step {
  const f = sparks({ high: o.high, kind: o.kind, words: o.words, wishes: o.wishes, where: coil, plate: PLATE, made, again: () => { settle(); back(gap(o.wishes)); } });
  return { who: o.who, ...f, teach: !o.kind, next: o.next, after: o.after, apart: true, at: () => PLATE, watch: () => FORGE, enter: () => { back(gap(o.wishes)); f.enter?.(); } };
}

const MID = { x: 0, z: .2 };
const poof = (good: boolean): void => { burst(MID.x, 1.6, MID.z, 40, good ? GOLD : GREY, 6); if (good) sfx.good(); else sfx.thud(); };
const under = (k: Thing, size = .8) => (x: number, z: number): void => { show(k, x, z, { size }); };
const one = (k: Kin, mood: Mood = '', r = 0) => (x: number, z: number): void => put(k, x, z, mood, r);

function build(): void {
  // ---- Chapter 1: power without words ------------------------------------------------------------------------------------
  const ONE = (have: Thing[] = [], o: Partial<typeof scene> = {}): typeof scene => ({ half: 1, have, ...o }), THREE: Thing[] = ['phone', 'tv', 'computer'], ALL: Thing[] = [...THREE, 'film', 'music'];
  add({ id: 'wa_intro', scene: ONE(), step: { who: 'sandy', say: V('Đây là xưởng của Lôi Công, ông thần sấm sét. Sức mạnh thì ông có cả bầu trời, nhưng Quỷ Nuốt Chữ đã nuốt hết lời của ông. Ông chỉ còn biết đánh trống: “Đùng!” Không có chữ thì sét chẳng biết biến thành gì cả.', 'This is the workshop of the Thunder Spirit. He has all the power in the sky, but the Word-Eater swallowed every word he had. All he can do is beat his drum: “Boom!” And without a word, lightning does not know what to become.'), next: 'wa_spark', read: true, buttons: homeButton, watch: () => MEET, enter: () => { back(); spirit.near = true; NOISE.thunder(); } } });
  add({ id: 'wa_spark', scene: ONE(), step: {
    who: 'wukong', teach: true, next: 'wa_wake', aside: true, at: () => me, line: lineOf('ws_dian'), focus: () => ({ x: 0, y: 2.4, z: -2.4, d: 10.5, side: .2, yaw: 0, pitch: .12, tall: { y: 1.8, d: 13 } }),
    enter: () => { place(5.2, 2.4); spirit.near = true; }, say: V('Lôi Công chỉ lên trời, rồi chỉ vào tờ giấy. Viết theo nét mờ: mỗi nét là một tiếng sấm!', 'The Thunder Spirit points at the sky, then at the paper. Write over the faint strokes: each one is a clap of thunder!'),
    pad: { text: '电', rounds: ['trace'], splash: () => ({ x: 0, z: -2 }), onStroke: () => { spirit.near = true; spirit.mood = 'cheer'; zap(0, -2.2); } },
    after: V('Đoàng! Đó là 电: tia chớp ngày xưa, điện ngày nay. Chữ này giờ bay theo tay bạn.', 'Crack! That is 电: lightning long ago, electricity today. Now it follows your hand.'),
  } });
  add({ id: 'wa_wake', scene: ONE(), step: forge({
    who: 'wukong', words: ['电话', '电视', '电脑'], next: 'wa_make1', after: V('Ba cỗ máy, ba từ: 电话 điện thoại, 电视 ti vi, 电脑 máy tính. Chữ nào cũng có 电!', 'Three machines, three words: 电话 telephone, 电视 television, 电脑 computer. There is 电 in every one!'),
    wishes: [{ bench: 'wake', want: null, say: V('电 đang bay trên tay bạn. Mang nó tới từng chữ đứng trên cuộn dây, xem thứ gì tỉnh dậy! Chỗ này không có gì sai cả.', '电 floats over your hand. Carry it to each word on the coils and see what wakes up! Nothing can go wrong here.') }],
  }) });
  const NEED = { 电话: V('cái để nói chuyện với người ở xa', 'something to talk with someone far away'), 电视: V('cái hộp có hình', 'the box with pictures'), 电脑: V('bộ não biết tính', 'the brain that can count'), 电影: V('những cái bóng trên tường', 'the shadows on the wall'), 好看: V('lời khen cho mắt', 'praise for the eyes'), 好听: V('lời khen cho tai', 'praise for the ears') };
  add({ id: 'wa_make1', scene: ONE(THREE, { asleep: true }), step: forge({
    who: 'sandy', kind: 'T3', words: ['电话', '电视', '电脑'], next: 'wa_signs', after: V('Cả ba máy tỉnh lại, và lần này là nhờ bạn nhớ chữ!', 'All three machines are awake again, and this time because you knew the words!'),
    wishes: [
      { bench: 'call', want: '电话', need: NEED.电话, say: V('Quỷ liếm sạch chữ, máy ngủ hết rồi! Sa Tăng nhớ mẹ, mà mẹ ở xa lắm. Mang 电 tới chữ nào để hai mẹ con nói chuyện được?', 'The Word-Eater licked the words off, and the machines fell asleep! Sandy misses his mom, and she is far away. Where do you carry 电, so that the two can talk?'), next: V('Reng reng! “A lô, mẹ ạ?” Điều ước tiếp theo.', 'Ring, ring! “Hello, Mom?” Next wish.') },
      { bench: 'show', want: '电视', need: NEED.电视, say: V('Bát Giới nằm dài: “Ta muốn ngồi nhà mà vẫn thấy khắp nơi. Cho ta cái hộp có hình!”', 'Pigsy lies down: “I want to sit at home and still see the whole world. Give me a box with pictures!”'), next: V('Có hình rồi! Bát Giới dán mắt vào hộp. Điều ước cuối.', 'A picture! Pigsy is glued to the box. Last wish.') },
      { bench: 'call', want: '电脑', need: NEED.电脑, say: V('Đường Tăng tính mãi không ra đường còn bao xa: “Giá mà có thêm một bộ não...”', 'Tripitaka cannot work out how far the road still goes: “If only I had a second brain...”') },
    ],
  }) });
  const RING = V('Reng reng! Máy nhảy tưng tưng: “Ta là điện thoại thật mà!” 电话 đúng rồi.', 'Ring, ring! It hops about: “I really am a telephone!” 电话 is right.'), PIC = V('Con lợn trong màn hình vẫy tay: ti vi thật! 电视 đúng rồi.', 'The pig on the screen waves: a real television! 电视 is right.'), KEYS = V('Lách cách lách cách... “1 + 1 = 2”. Bộ não thật! 电脑 đúng rồi.', 'Click, clack... “1 + 1 = 2”. A real brain! 电脑 is right.');
  add({ id: 'wa_signs', scene: ONE([], { bare: true }), step: impostor({
    who: 'tripitaka', words: ['电话', '电视', '电脑'], next: 'wa_teach2', say: V('Quỷ tráo biển tên! Tấm nào cũng có 电, nên phải nhìn chữ thứ hai. Biển nào không khớp với máy ở dưới? Đi tới đó!', 'The Word-Eater swapped the name plates! They all have 电, so look at the second character. Which one does not fit the machine under it? Walk there!'),
    after: V('Tên nào máy nấy!', 'Every machine has its own name!'),
    rounds: [
      { said: V('Đúng, nó biết tính: 脑 là não. Lượt nữa!', 'Right, it can count: 脑 is a brain. Once more!'), stands: [{ hz: '电话', under: under('phone', .95), no: RING }, { hz: '电视', under: under('computer', .85), lies: true, truth: '电脑' }, { hz: '电视', under: under('tv', .75), no: PIC }] },
      { said: V('', ''), stands: [{ hz: '电脑', under: under('phone', .95), lies: true, truth: '电话' }, { hz: '电视', under: under('tv', .75), no: PIC }, { hz: '电脑', under: under('computer', .85), no: KEYS }] },
    ],
  }) });
  add({ id: 'wa_teach2', scene: ONE([]), step: teach({
    who: 'pigsy', next: 'wa_order1',
    list: [
      { ch: '看', word: '看', say: V('Một bàn tay che trên con mắt. Viết xem Bát Giới làm gì!', 'A hand over an eye. Write it and see what Pigsy does!'), does: () => { settle(); show('tv', 1.25, -2.5, { r: -.6, size: .9 }); put('pigsy', -1.1, -2, 'look', 1); burst(-1, 1.8, -2, 20, GOLD); } },
      { ch: '听', word: '听', say: V('Chữ này dành cho cái tai.', 'This one is for the ears.'), does: () => { settle(); show('music', 1.3, -2.5, { r: -.5 }); put('pigsy', -.9, -2, 'lean', 1); NOISE.song(); } },
      { ch: '说', word: '说话', say: V('讠 bên trái là lời nói. Viết xem ai đang làm ồn!', '讠 on the left is speech. Write it and see who is making all that noise!'), does: () => { settle(); put('pigsy', -.9, -2, 'talk', .7); put('ba', 1.2, -2, 'talk', -.7); } },
      { ch: '打', word: '打电话', say: V('Bàn tay 扌 bên trái. Bát Giới sắp bấm số!', 'A hand 扌 on the left. Pigsy is going to dial!'), does: () => { settle(); show('phone', 1.2, -2.4, { r: -.4 }); put('pigsy', -.9, -2, 'call', .8); NOISE.ring(); } },
    ],
    after: V('看 xem, 听 nghe, 说话 nói chuyện. 打 vốn là “đánh”, mà 打电话 lại là gọi điện!', '看 is to look, 听 is to listen, 说话 is to talk. 打 is really “to hit”, but 打电话 is to make a call!'),
  }) });
  // Pigsy and the machines: verb and thing, taken at their word.
  const MACHINE: Record<string, Thing> = { 电视: 'tv', 电话: 'phone', 电脑: 'computer' };
  const obey = ([verb, what]: string[], right: boolean): void => {
    settle(); const k = MACHINE[what], hits = verb === '打' && what !== '电话'; show(k, 1.35, .1, { r: -.5, size: k === 'tv' ? .95 : 1.05, on: !hits && !(verb === '打') });
    put('pigsy', verb === '听' && what !== '电话' ? .15 : -.75, .3, verb === '看' ? 'look' : verb === '听' ? what === '电话' ? 'hear' : 'lean' : hits ? 'hit' : 'call', 1.1);
    if (hits) for (const t of [.3, .8, 1.3]) later(t, () => { burst(1.2, 1.5, .5, 16, GREY); sfx.thud(); });
    if (right) poof(true); else sfx.thud();
  };
  const FAIL: Record<string, Both> = {
    打电视: V('Bốp! Bốp! Hắn đấm ti vi thật! 打 đứng một mình là “đánh”.', 'Pow! Pow! He really punches the TV! Alone, 打 means “to hit”.'), 打电脑: V('Rầm! Phím bay tứ tung: hắn đánh máy tính thật! 打 đứng một mình là “đánh”.', 'Crash! Keys fly everywhere: he really hits the computer! Alone, 打 means “to hit”.'), 打电话: V('Hắn nhấc máy lên, bấm số gọi về làng, nói mãi không thôi.', 'He picks up the phone, dials the village and talks on and on.'),
    看电视: V('Hắn ngồi xem ti vi, cười hô hố.', 'He settles down and watches TV, roaring with laughter.'), 看电话: V('Hắn đứng nhìn cái điện thoại chằm chằm, và chỉ nhìn thôi. 看 là nhìn, xem.', 'He stares at the telephone, and staring is all he does. 看 is to look.'), 看电脑: V('Hắn nhìn mấy dòng chữ xanh chạy, nhìn tới hoa cả mắt.', 'He watches the green lines run until his eyes cross.'),
    听电视: V('Hắn nhắm mắt, áp tai vào ti vi. Hình đẹp mà chẳng thấy gì! 听 là nghe.', 'He shuts his eyes and puts his ear on the TV. A lovely picture, and he sees none of it! 听 is to listen.'), 听电脑: V('Hắn áp tai nghe máy tính: lách cách... lách cách... 听 là nghe.', 'He puts his ear on the computer: click... clack... 听 is to listen.'), 听电话: V('Hắn áp ống nghe vào tai, im thin thít. Nhưng đầu dây bên kia chưa có ai!', 'He holds the receiver to his ear, quiet as a mouse. But nobody is on the line yet!'),
  };
  const but = (got: string[], need: Both): Both => { const f = FAIL[got.join('')]; return V(`${f.vi} Ta cần: ${need.vi}.`, `${f.en} We need this: ${need.en}.`); };
  const DO = [['看', '听', '打'], ['电视', '电话', '电脑']];
  add({ id: 'wa_order1', scene: ONE([]), step: order({
    who: 'pigsy', whole: true, words: ['看', '听', '打电话', '电视', '电话'], next: 'wa_ink1', after: V('打, 看, 听: bảo gì, hắn làm đúng nấy!', '打, 看, 听: whatever you say, he does exactly that!'),
    rounds: [
      { slots: DO, want: ['打', '电话'], line: '打电话', does: obey, gag: got => but(got, V('gọi về làng', 'a call to the village')), say: V('Điện thoại nằm im, chưa ai gọi tới. Trong làng cũng chưa ai biết xưởng đã chạy. Bảo Bát Giới gọi về báo tin!', 'The telephone is silent, and nobody has called. The village does not know yet that the workshop is running. Tell Pigsy to ring them up!'), said: V('“A lô, làng đấy à?” Hắn gọi xong rồi. Lệnh tiếp theo.', '“Hello, is this the village?” The call is made. Next order.') },
      { slots: DO, want: ['看', '电视'], line: lineOf('ws_watch_tv'), does: obey, gag: got => but(got, V('xem con lợn nhảy trong cái hộp', 'a look at the pig that dances in the box')), say: V('Trong cái hộp có một con lợn đang nhảy, giống hắn như đúc! Bảo Bát Giới xem đi.', 'In the box there is a dancing pig that looks just like him! Tell Pigsy to watch it.'), said: V('Hắn xem mê mẩn. Lệnh cuối.', 'He cannot take his eyes off it. Last order.') },
      { slots: DO, want: ['听', '电话'], line: lineOf('ws_listen_phone'), does: obey, gag: got => but(got[0] === '打' && got[1] === '电话' ? ['打', '电话'] : got, V('nghe xem người ở đầu dây nói gì', 'an ear for the one who is already on the line')), say: V('Reng reng! Bà ngoại gọi tới, đang nói ở đầu dây rồi. Không phải bấm số nữa: bảo Bát Giới nghe đi!', 'Ring, ring! Grandma has called, and she is already speaking on the line. No need to dial: tell Pigsy to listen!') },
    ],
  }) });
  add({ id: 'wa_ink1', scene: ONE(THREE), step: mend({
    who: 'tripitaka', trace: true, words: ['电话', '电视', '电脑'], only: { 视: PARTS.视, 脑: PARTS.脑 }, next: 'wa_lie1',
    holes: [{ hz: '电话', at: 1, caption: V('điện thoại', 'telephone') }, { hz: '电视', at: 1, caption: V('ti vi', 'television') }, { hz: '电脑', at: 1, caption: V('máy tính', 'computer') }],
    say: i => [V('Viết biển tên cho máy, kẻo Quỷ lại tráo! “Điện thoại”: 电 và lời nói. Viết theo nét mờ một lần, rồi viết lại từ trí nhớ.', 'Write name plates before the Word-Eater swaps them again! “Telephone”: 电 and speech. Once over the faint strokes, then from memory.'), V('“Ti vi”: 电 và nhìn. Viết con mắt nhìn bên phải.', '“Television”: 电 and seeing. Write the part that sees, on the right.'), V('“Máy tính”: 电 và não. Viết phần bên trái, 月: một phần của cơ thể.', '“Computer”: 电 and brain. Write the left side, 月: a part of the body.')][i],
    after: V('Ba tấm biển mới tinh, chính tay bạn viết!', 'Three brand new plates, in your own hand!'),
  }) });
  const beside = (k: Thing, mood: Mood, on = true) => (): void => { show(k, 1.25, -.2, { r: -.5, size: k === 'tv' ? .9 : 1, on }); put('pigsy', -.95, .1, mood, mood === 'nap' ? .3 : .95); };
  add({ id: 'wa_lie1', scene: ONE([]), step: lies({
    words: ['看', '听', '说话', '打电话'], next: 'wa_guess1', say: V('Bát Giới kể hắn đang làm gì: 在 là “đang”. Nhìn hắn, rồi nghe hắn nói. Khớp thì tới 对, không khớp thì tới 不对.', 'Pigsy tells what he is doing: 在 means “right now”. Look at him, then hear what he says. If it fits, walk to 对. If not, walk to 不对.'),
    after: V('Mắt nhìn, tai nghe: hết đường nói dối!', 'With your eyes and your ears open, nobody can fool you!'),
    rounds: [
      { line: lineOf('ws_i_watch'), honest: true, words: ['看'], no: V('Hắn chỉ vào ti vi: “Ta đang xem thật mà!” 看 là xem.', 'He points at the TV: “I AM watching!” 看 is to watch.'), scene: beside('tv', 'look') },
      { line: lineOf('ws_i_call'), honest: false, words: ['打电话'], no: V('Tay hắn cầm cái bánh, còn điện thoại nằm im trên bàn. 打电话 là gọi điện, hắn có gọi ai đâu!', 'There is a bun in his hand, and the phone lies still. 打电话 is to make a call, and he is calling nobody!'), scene: beside('phone', 'eat', false) },
      { line: lineOf('ws_i_talking'), honest: false, words: ['说话'], no: V('Hắn chúi mũi vào quyển sách, im như thóc, quanh hắn chẳng có ai: có nói chuyện với ai đâu! 说话 là nói chuyện.', 'His nose is in a book, he is as quiet as a mouse, and there is nobody around: he is not talking to anyone! 说话 is to talk.'), scene: () => put('pigsy', 0, .1, 'read', .15) },
      { line: lineOf('ws_i_listen'), honest: true, words: ['听'], no: V('Ống nghe áp vào tai, miệng ngậm chặt: hắn đang nghe thật. 听 là nghe.', 'The receiver is at his ear and his mouth is shut: he really is listening. 听 is to listen.'), scene: beside('phone', 'hear') },
      { line: lineOf('ws_i_computer'), honest: false, words: ['看'], no: V('Khò khò... Mắt nhắm tịt thì nhìn cái gì! 看 là nhìn, xem.', 'Zzz... How can he look with his eyes shut! 看 is to look.'), scene: beside('computer', 'nap') },
    ],
  }) });
  add({ id: 'wa_guess1', scene: ONE([], { bare: true }), step: guess({
    who: 'tripitaka', next: 'wa_teach3', after: V('好 + 看: nhìn thấy thích. 好 + 听: nghe thấy thích. Toàn từ mới, mà bạn tự đoán ra!', '好 + 看: good to look at. 好 + 听: good to listen to. New words, and you worked them out yourself!'),
    list: [
      { word: '电影', said: V('电 điện + 影 bóng = 电影, phim: những cái bóng bằng điện. Tiếng Việt gọi là điện ảnh! Từ nữa nhé.', '电 electric + 影 shadow = 电影, a film: shadows made of electricity! Another word.'), say: V('Tia sét viết lên trời một từ mới. 电 thì bạn biết rồi, còn 影 là cái bóng. Nó là cái nào? Đoán thử, sai cũng không sao!', 'Lightning writes a new word in the sky. You know 电, and 影 is a shadow. Which of these is it? Take a guess, a wrong one costs nothing!'), spots: [
        { put: under('film', .85), button: V('Những cái bóng chạy trên vải', 'Shadows running on a cloth') },
        { put: under('lamp', .95), button: V('Ngọn đèn', 'The lamp'), no: V('Đèn sáng trưng: có 电, mà chẳng thấy cái bóng 影 nào!', 'So bright: there is 电 here, but not a single shadow 影!') },
        { put: (x, z) => { show('shade', x, z, { size: .95 }); put('di', x + .45, z + .3, 'nap', -.3); }, button: V('Bóng cây', 'The shade of a tree'), no: V('Bóng cây mát rượi: có 影, mà chẳng có tí điện 电 nào!', 'Nice and cool: there is a shadow 影, but not a spark of 电!') } ] },
      { word: '好看', said: V('好 tốt + 看 nhìn = 好看: đẹp, hay! Từ cuối.', '好 good + 看 to look = 好看: good-looking, or a good show! Last word.'), say: V('好 là tốt, 看 là nhìn. Vậy 好看 hợp với cảnh nào?', '好 is good, 看 is to look. So which scene fits 好看?'), spots: [
        { put: (x, z) => { show('tv', x - .45, z, { size: .72, r: .1 }); put('mei', x + .85, z + .4, 'cheer', -.6); }, button: V('Cô bé trước ti vi', 'The girl at the TV') },
        { put: (x, z) => { show('snow', x - .45, z, { size: .72, r: .1 }); put('di', x + .85, z + .4, 'sad', -.6); }, button: V('Cậu bé trước màn hình nhiễu', 'The boy at the snowy screen'), no: V('Cậu bé cũng đang 看, mà nhìn toàn hạt nhiễu. Thế này đâu có 好!', 'He is looking 看 all right, but at nothing except snow. That is not 好!') },
        { put: one('ge', 'eat'), button: V('Người đang ăn bánh', 'The one eating a bun'), no: V('Nhoàm! Cái này thì 好 thật, nhưng mà là 好吃: ngon miệng. Mắt cậu ấy có nhìn gì đâu!', 'Chomp! This is 好 all right, but it is 好吃, tasty. His eyes are not looking at anything!') } ] },
      { word: '好听', said: V('', ''), say: V('Còn 好听? 听 là nghe.', 'And 好听? 听 is to listen.'), spots: [
        { put: (x, z) => { show('music', x - .5, z, { size: .85, r: .15 }); put('jie', x + .85, z + .2, 'cheer', -.5); }, button: V('Cô gái bên máy hát', 'The girl by the music box') },
        { put: (x, z) => { put('pigsy', x - .6, z - .2, 'sing', .2); put('di', x + .85, z + .4, 'cover', .2); }, button: V('Bát Giới đang hát', 'Pigsy singing'), no: V('“Ò... ó... o...!” Cậu bé bịt chặt tai lại. Nghe thì có nghe, mà chẳng 好 chút nào!', '“Ooo... aaa... ooo!” The boy covers his ears. There is plenty to hear, but none of it is 好!') },
        { put: under('flower', 1.05), button: V('Bông hoa', 'The flower'), no: V('Bông hoa xinh thật, nhưng im thin thít. Cái này để nhìn: 好看!', 'A pretty flower, but it makes no sound. It is for the eyes: 好看!') } ] },
    ],
  }) });
  add({ id: 'wa_teach3', scene: ONE([]), step: teach({
    who: 'tripitaka', next: 'wa_make2',
    list: [
      { ch: '影', word: '电影', only: PARTS.影, say: V('Viết phần bên phải của 影. Mẹo nhớ: ba tia sáng, và cái bóng hiện ra.', 'Write the right side of 影. Memory trick: three rays of light, and a shadow appears.'), does: () => { settle(); show('film', 0, -2.7); NOISE.reel(); burst(0, 2, -2.4, 24, GOLD); } },
      { ch: '好', word: '好看', say: V('Chữ 好 bạn đã rèn ở nhà Bát Giới. Viết lại, rồi xem ai vui!', 'You forged 好 at Pigsy’s house. Write it again and see who is happy!'), does: () => { settle(); show('film', -.5, -2.7); put('mei', 1.9, -1.9, 'cheer', -.6); put('di', 2.8, -2.2, 'cheer', -.6); NOISE.jingle(); } },
      { ch: '听', word: '好听', say: V('Và chữ cho cái tai.', 'And the one for the ears.'), does: () => { settle(); show('music', -.4, -2.6); put('jie', 1.6, -2.2, 'cheer', -.5); NOISE.song(); } },
    ],
    after: V('电影 là phim. 好看 khen cái để nhìn, 好听 khen cái để nghe.', '电影 is a film. 好看 praises what you see, 好听 what you hear.'),
  }) });
  add({ id: 'wa_make2', scene: ONE(THREE), step: forge({
    who: 'sandy', kind: 'T3', words: ['电影', '好看', '好听'], next: 'wa_mend1', after: V('Phim chạy trên tường, nhạc vang khắp xưởng. Lôi Công đánh trống theo nhịp!', 'A film runs on the wall, and music fills the workshop. The Thunder Spirit drums along!'),
    wishes: [
      { bench: 'praise', want: '电影', need: NEED.电影, say: V('Giờ có cả năm chữ, tự chọn lấy hai! Bọn trẻ muốn thấy những cái bóng cưỡi ngựa trên bức tường kia.', 'Five parts now, and you pick two! The children want to see the shadows ride their horses on that wall.'), next: V('Tắt đèn, chiếu phim! Điều ước tiếp theo.', 'Lights out, the film begins! Next wish.') },
      { bench: 'praise', want: '好看', need: NEED.好看, say: V('Phim xong rồi, ai cũng dụi mắt: “Muốn xem lại nữa!” Rèn lời khen dán lên tường phim.', 'The film is over and all rub their eyes: “We want to see it again!” Forge the praise that goes on the film wall.'), next: V('Tường phim nở hoa! Điều ước cuối.', 'The film wall bursts into bloom! Last wish.') },
      { bench: 'praise', want: '好听', need: NEED.好听, say: V('Máy hát vừa cất tiếng, Lôi Công nhắm mắt, lắc lư. Rèn lời khen cho bài hát.', 'The music box starts to sing, and the Thunder Spirit closes his eyes and sways. Forge the praise for the song.') },
    ],
  }) });
  add({ id: 'wa_mend1', scene: ONE(ALL), step: mend({
    who: 'villager', words: ['看', '听', '打电话', '说话'], next: 'wa_dark',
    holes: [{ hz: '看电视', at: 0, caption: V('xem ti vi', 'to watch TV'), line: lineOf('ws_watch_tv') }, { hz: '听电话', at: 0, caption: V('nghe điện thoại', 'to listen on the phone'), line: lineOf('ws_listen_phone') }, { hz: '打电话', at: 0, caption: V('gọi điện thoại', 'to make a call') }, { hz: '说话', at: 0, caption: V('nói chuyện', 'to talk') }],
    say: i => [V('Bảng nội quy của xưởng bị sét đánh thủng! “Xem ti vi”: bàn tay che trên con mắt.', 'Lightning burned holes in the workshop rules! “To watch TV”: a hand over an eye.'), V('“Nghe điện thoại”: có cái miệng 口 ở bên trái.', '“To listen on the phone”: a mouth 口 on the left.'), V('“Gọi điện thoại”: nhớ bàn tay bấm số.', '“To make a call”: remember the hand that dials.'), V('“Nói chuyện”: chữ đầu tiên, việc của cái miệng.', '“To talk”: the first character, the work of a mouth.')][i],
    after: V('Bảng nội quy đọc được rồi. Ầm! Khoan... tiếng gì thế?', 'The rules can be read again. Boom! Wait... what was that?'),
  }) });
  // In the dark: four things under cloths. Touched, each makes its noise.
  const SPOTX = [-3.9, -1.3, 1.3, 3.9], HID = { phone: 'phone', film: 'film', music: 'music', tea: 'tea' } as const, CALLS: Record<keyof typeof HID, { noise: () => void; vi: string; en: string }> = { phone: { noise: NOISE.ring, vi: 'reng reng', en: 'ring, ring' }, film: { noise: NOISE.reel, vi: 'tạch tạch tạch', en: 'tack, tack, tack' }, music: { noise: NOISE.song, vi: 'la lá la', en: 'la, la, la' }, tea: { noise: NOISE.kettle, vi: 'ùng ục... huýt!', en: 'bubble, bubble... wheee!' } };
  const dark = Object.fromEntries(Object.keys(HID).map(k => [k, { x: 0, z: 1.15, y: 2.9, button: V('', '') }])) as Record<keyof typeof HID, Spot>; let under4: (keyof typeof HID)[] = [];
  const drape = (): void => { settle(); under4.forEach((k, i) => show(`cloth${i + 1}` as Thing, SPOTX[i], -.1, { on: heard.has(k), own: true, size: .95 })); }, heard = new Set<string>();
  const WHAT = { phone: V('Bạn bật cái “reng reng” lên: “A lô? A lô?” Không ai cần gọi cho ai cả.', 'You turn on the “ring, ring”: “Hello? Hello?” Nobody wanted to call anyone.'), film: V('Bạn bật cái “tạch tạch”: mấy cái bóng cưỡi ngựa phi qua trong bóng tối.', 'You turn on the “tack, tack”: shadows gallop past in the dark.'), music: V('Bạn bật cái “la lá la”: cả xưởng nhảy múa, va vào nhau bôm bốp.', 'You turn on the “la, la, la”: everyone dances and bumps into each other.'), tea: V('Bạn mở cái “ùng ục”: trà nóng bắn vào mũi Bát Giới!', 'You open the “bubble, bubble”: hot tea on Pigsy’s snout!') };
  add({ id: 'wa_dark', scene: ONE([], { bare: true }), begin: { dark: .9, power: 0 }, step: byEar({
    who: 'sandy', kind: 'T10', words: ['打电话', '电影', '好听', '说话', '茶'], from: [0, 5], next: 'wa_ink2', watch: { x: 0, y: 1.5, z: -.4, d: 11.8, yaw: 0, pitch: .3, tall: { y: .8, d: 19 } }, folk: [[0, 0]], spots: dark,
    say: V('Mất điện! Bốn thứ nằm dưới bốn tấm vải. Chạm lần đầu, nó chỉ kêu lên một tiếng. Có người đang nói họ muốn gì: nghe cho kỹ, rồi tới đúng thứ đó lần nữa để bật nó lên.', 'The power is out! Four things stand under four cloths. The first touch only makes one call out. Someone is saying what they want: listen well, then go to the right one again to turn it on.'),
    after: () => V('Tối om mà bạn vẫn tìm ra, chỉ nhờ đôi tai! Điện có lại rồi.', 'Pitch dark, and you found everything by ear! The power is back.'),
    enter: () => { heard.clear(); under4 = shuffle(Object.keys(HID) as (keyof typeof HID)[], rng); under4.forEach((k, i) => { dark[k].x = SPOTX[i]; dark[k].button = V(`Bật cái “${CALLS[k].vi}”`, `Turn on the “${CALLS[k].en}”`); }); drape(); }, calm: () => drape(),
    touch: id => { const k = id as keyof typeof HID; heard.add(k); CALLS[k].noise(); drape(); burst(dark[k].x, 1.9, .3, 12, SPARK); q.msg = V(`“${CALLS[k].vi}!” Thứ gì dưới tấm vải này kêu lên.`, `“${CALLS[k].en}!” calls the thing under this cloth.`); },
    rounds: () => {
      const one = (key: string, need: keyof typeof HID, words: string[], want: Both, next?: Both): Heard => ({ line: lineOf(key), need, words, next, wrong: id => { const w = WHAT[id as keyof typeof HID]; return V(`${w.vi} ${want.vi}`, `${w.en} ${want.en}`); }, win: () => { const i = under4.indexOf(need); things.delete(`cloth${i + 1}` as Thing); show(HID[need], SPOTX[i], -.1, { own: true, size: need === 'film' ? .85 : .95 }); zap(SPOTX[i], -.1, 1.2); CALLS[need].noise(); if (!next) later(.7, () => { goal.dark = 0; goal.power = 1; }); } });
      return [
        one('ws_want_film', 'film', ['电影'], V('Người ta muốn 看电影: xem phim.', 'They want 看电影: to watch a film.'), V('Bóng chạy trên vải! Còn ai cần gì nữa?', 'Shadows on the cloth! Who else wants something?')),
        one('ws_want_call', 'phone', ['打电话'], V('Người ta muốn 打电话: gọi điện.', 'They want 打电话: to make a call.'), V('“A lô!” Có người cần thứ khác.', '“Hello!” Someone wants another thing.')),
        one('order_drink_tea', 'tea', ['茶'], V('Người ta muốn 喝茶: uống trà.', 'They want 喝茶: to drink tea.'), V('Ấm bụng rồi! Nghe tiếp nhé.', 'That warms the belly! Listen on.')),
        one('ws_want_song', 'music', ['好听'], V('Người ta muốn nghe bài hát 好听: hay.', 'They want to hear a song that is 好听: nice to listen to.'), V('Hay quá! Người cuối cùng.', 'How nice! The last one.')),
        one('ws_want_talk', 'phone', ['说话'], V('Người ta muốn 说话 với mẹ: nói chuyện. Mà mẹ ở xa!', 'They want to 说话 with Mom: to talk. And Mom is far away!')),
      ];
    },
  }) });
  add({ id: 'wa_ink2', scene: ONE(ALL), step: mend({
    who: 'tripitaka', fade: true, words: ['电影', '好看', '好听'], only: { 影: PARTS.影 }, next: 'wa_rest',
    holes: [{ hz: '电影', at: 1, caption: V('phim', 'film') }, { hz: '好看', at: 1, caption: V('đẹp, hay (để xem)', 'good to look at') }, { hz: '好听', at: 1, caption: V('hay (để nghe)', 'good to listen to') }],
    say: i => [V('Mưa sắp rửa trôi mực! Nhìn nhanh, rồi viết phần còn thiếu của “phim”. Mẹo nhớ: ba tia sáng.', 'The rain is about to wash the ink away! Look quickly, then write what is missing in “film”. Memory trick: three rays of light.'), V('Lời khen cho mắt: chữ thứ hai là gì?', 'Praise for the eyes: what is the second character?'), V('Lời khen cho tai.', 'Praise for the ears.')][i],
    after: V('Mưa tạnh, ba tấm biển vẫn còn nguyên.', 'The rain is over, and all three signs are still there.'),
  }) });
  add({ id: 'wa_rest', scene: ONE(ALL), step: {
    who: 'sandy', say: V('Xưởng sống lại rồi! Lôi Công vẫn chưa nói được, nhưng ông đã biết cười. Nghỉ một chút nhé, hoặc đi tiếp: dân làng đang kéo tới xem.', 'The workshop is alive! The Thunder Spirit still cannot speak, but he has learned to smile. Take a rest, or go on: the whole village is on its way to see it.'),
    card: () => wonCard(CHAPTER1, g), read: true, next: 'wb_intro', buttons: homeButton, watch: () => MEET, enter: () => { back(); spirit.mood = 'cheer'; sfx.win(); },
  } });

  // ---- Chapter 2: the workshop meets the road -------------------------------------------------------------------------------
  const EVE: Partial<Shop> = { day: -.32 }, FIRST: Partial<Record<House, number>> = { 饭店: 1, 电影院: 1, 书店: 0 }, STREET: Partial<Record<House, number>> = { 饭店: 1, 电影院: 1, 书店: 1 }, SIDE: Thing[] = ['phone', 'tv', 'computer', 'music'];
  const two = (id: string, step: Step, o: Partial<typeof scene> = {}): void => add({ id, step, begin: EVE, scene: { half: 2, have: SIDE, ...o } });
  two('wb_intro', { who: 'pigsy', say: V('Cả làng nghe tiếng ồn, ai cũng muốn tới xem. Nhưng đường lên đồi xa quá, đi bộ thì gãy chân mất! Phải có thứ gì chạy được chứ.', 'The whole village heard the noise, and everyone wants to come. But the way up the hill is so long that their legs would fall off! We need something that moves.'), next: 'wb_teach1', read: true, buttons: homeButton, enter: () => { back(); (['ba', 'ma', 'ge', 'jie', 'di', 'mei'] as Kin[]).forEach((k, i) => put(k, (i - 2.5) * 1.7, -3.6, i % 2 ? 'sad' : 'wave')); } });
  two('wb_teach1', teach({
    who: 'wukong', next: 'wb_guess1', view: { z: -2.6, d: 11 },
    list: [
      { ch: '开', word: '开', say: V('Hai cánh cổng đóng im ỉm. Viết chữ này, xem chúng làm gì!', 'Two gate leaves, shut tight. Write this and see what they do!'), does: () => { show('gate', 0, -2.8); burst(0, 1.6, -2.6, 24, GOLD); sfx.good(); } },
      { ch: '车', word: '车', say: V('Có gì trong cổng thế? Nhìn từ trên xuống: một cái trục, hai bánh.', 'What is behind the gate? Seen from above: an axle and two wheels.'), does: () => { settle(); show('gate', 0, -4.6); show('car', 0, -4.4, { r: .35, to: { x: .1, z: -1.9, speed: 1.6 } }); NOISE.motor(); } },
      { ch: '火', word: '火车', say: V('Chữ 火 là lửa. Lửa đẩy cái xe dài nhất chạy tới!', '火 is fire. And fire drives the longest vehicle of all!'), does: () => { settle(); show('train', -3, -2.6, { size: .6, to: { x: -.2, z: -2.6, speed: 1.7 } }); NOISE.train(); } },
      { ch: '飞', word: '飞机', say: V('Đôi cánh đang vỗ: 飞 là bay.', 'Beating wings: 飞 is to fly.'), does: () => { settle(); show('plane', 0, -2.4, { r: .5 }); NOISE.plane(); } },
      { ch: '机', word: '飞机', say: V('Và 机 là máy, bằng gỗ 木 như ngày xưa. Viết cho nó cất cánh!', 'And 机 is a machine, of wood 木 as in the old days. Write it, and off it goes!'), does: () => { show('plane', 0, -2.4, { r: .5, to: { x: .6, z: -5.5, y: 3, speed: 1.9 } }); NOISE.plane(); burst(0, 1.2, -2.2, 24, SPARK); } },
    ],
    after: V('开 là mở, 车 là xe, 火车 là tàu hỏa (xe chạy bằng lửa), 飞机 là máy bay (máy biết bay).', '开 is to open, 车 is a vehicle, 火车 a train (it ran on fire), 飞机 a plane (a flying machine).'),
  }));
  two('wb_guess1', guess({
    who: 'tripitaka', next: 'wb_order', after: V('手 tay + 机 máy = 手机: cái máy nằm gọn trong tay, điện thoại di động!', '手 hand + 机 machine = 手机: a machine that fits in your hand, a mobile phone!'),
    list: [
      { word: '开车', said: V('开 cũng là làm cho máy chạy, nên 开车 là lái xe! Từ nữa nhé.', '开 is also to make a machine run, so 开车 is to drive! Another word.'), say: V('开 bạn biết, 车 cũng biết. Còn 开车? Chưa ai dạy từ này. Ai đang làm việc đó? Đoán thử, sai cũng không sao!', 'You know 开, and you know 车. And 开车? Nobody taught you this word. Who is doing it? Take a guess, a wrong one costs nothing!'), spots: [
        { put: (x, z) => { show('car', x, z, { size: .85, r: -.5 }); put('ge', x, z, 'drive', 0, 'car'); }, button: V('Người cầm tay lái', 'The one at the wheel') },
        { put: (x, z) => { show('gate', x, z - .4, { size: .68 }); put('ma', x + .1, z + .7, 'wave', 2.7); }, button: V('Người mở cổng', 'The one opening a gate'), no: V('Két... Cổng 开 thật, mà bên trong chẳng có cái 车 nào!', 'Creak... The gate does 开, but there is no 车 in it!') },
        { put: (x, z) => { show('sleeper', x - .3, z, { size: .8, r: .5, on: false }); put('ba', x + .95, z + .5, 'nap', -.3); }, button: V('Người ngủ bên xe', 'The one asleep by the car'), no: V('Khò khò... Có 车 đấy, nhưng nó đứng im. Đã ai làm nó chạy đâu!', 'Zzz... There is a 车, but it stands still. Nobody makes it run!') } ] },
      { word: '手机', said: V('', ''), say: V('手 là bàn tay. Còn 机 thì bạn vừa gặp trong 飞机. Vậy 手机 là cái nào?', '手 is a hand. And you have just met 机, in 飞机. So which one is 手机?'), spots: [
        { put: one('jie', 'mobile', -.15), button: V('Thứ cô gái cầm', 'What the girl is holding') },
        { put: under('mill', .85), button: V('Cỗ máy to', 'The big machine'), no: V('Cỗ máy to như con voi! 机 thì đúng, nhưng tay 手 nào cầm nổi?', 'A machine as big as an elephant! 机 is right, but what 手 could hold it?') },
        { put: one('di', 'wave'), button: V('Bàn tay đang vẫy', 'The waving hand'), no: V('Cậu bé xòe bàn tay: có 手, mà chẳng có máy 机 nào cả!', 'He shows you his palm: a 手, but no machine 机 in it!') } ] },
    ],
  }), { bare: true });
  // Pigsy at the wheel.
  const drive = (tvWasOff: boolean) => ([verb, what]: string[], right: boolean): void => {
    settle(); const run = verb === '开';
    if (what === '电视') { show('tv', 1.35, .1, { r: -.5, size: .95, on: run || !tvWasOff }); put('pigsy', verb === '听' ? .15 : -.75, .3, verb === '听' ? 'lean' : verb === '看' ? 'look' : 'wave', 1.1); if (run) NOISE.jingle(); }
    else if (what === '车') { show('car', run ? -3 : 1.2, .2, { r: run ? Math.PI / 2 - .2 : -.6, on: run, ...run ? { to: { x: 2.8, z: .2, speed: 2 } } : {} }); if (run) { put('pigsy', 0, 0, 'drive', 0, 'car'); NOISE.motor(); } else put('pigsy', verb === '听' ? -.1 : -1.1, .5, verb === '听' ? 'lean' : 'look', 1.1); }
    else { show('train', run ? -3 : .9, -.6, { size: .62, on: run, ...run ? { to: { x: 1.6, z: -.6, speed: 1.6 } } : {} }); if (run) { put('pigsy', 0, 0, 'drive', 0, 'train'); NOISE.train(); } else put('pigsy', verb === '听' ? -1.5 : -2.6, .9, verb === '听' ? 'lean' : 'look', 1.4); }
    if (right) poof(true); else sfx.thud();
  };
  const ROAD = [['开', '看', '听'], ['车', '火车', '电视']], ODD: Record<string, Both> = {
    开车: V('Brừm! Hắn lái cái xe nhỏ đi mất, để lại một đám khói.', 'Vroom! He drives off in the little car and leaves a cloud of smoke.'), 开火车: V('Tu tu! Hắn lái cả đoàn tàu xuyên qua sân.', 'Choo choo! He drives a whole train across the yard.'), 开电视: V('Tách! Hắn mở ti vi.', 'Click! He turns on the TV.'),
    看车: V('Hắn đứng ngắm cái xe: “Đẹp thật!” Và chẳng đi đâu cả. 看 là nhìn.', 'He gazes at the car: “What a beauty!” And he goes nowhere. 看 is to look.'), 看火车: V('Hắn vẫy tay nhìn đoàn tàu đứng im. 看 là nhìn.', 'He stands there looking at a train that does not move. 看 is to look.'), 看电视: V('Hắn ngồi nhìn ti vi. 看 là nhìn, xem.', 'He sits and looks at the TV. 看 is to look.'),
    听车: V('Hắn áp tai vào nắp máy: “Im re à.” 听 là nghe.', 'He puts his ear on the hood: “Not a sound.” 听 is to listen.'), 听火车: V('Hắn áp tai vào đoàn tàu, đợi mãi một tiếng tu tu. 听 là nghe.', 'He puts his ear to the train and waits for a choo choo. 听 is to listen.'), 听电视: V('Hắn nhắm mắt, áp tai vào ti vi. 听 là nghe.', 'He shuts his eyes and puts his ear on the TV. 听 is to listen.'),
  };
  const oops = (need: Both) => (got: string[]): Both => { const f = ODD[got.join('')]; return V(`${f.vi} Ta cần ${need.vi}.`, `${f.en} We need ${need.en}.`); };
  two('wb_order', order({
    who: 'pigsy', whole: true, words: ['开', '开车', '车', '火车', '看', '电视'], next: 'wb_make', after: V('开 mở cửa, 开 bật máy, 开 lái xe: một chữ, ba việc!', '开 opens a gate, 开 turns on a machine, 开 drives a car: one word, three jobs!'),
    rounds: [
      { slots: ROAD, want: ['开', '车'], line: '开车', does: drive(false), gag: oops(V('một người lái chiếc xe nhỏ đi đón bà', 'someone to drive the little car and fetch Grandma')), say: V('Bà ngoại đứng ở chân đồi, chỉ có một mình. Bảo Bát Giới lái chiếc xe nhỏ đi đón bà!', 'Grandma waits at the foot of the hill, all alone. Tell Pigsy to drive the little car down and fetch her!'), said: V('Brừm! Bà lên xe rồi. Lệnh tiếp theo.', 'Vroom! Grandma is on her way. Next order.') },
      { slots: ROAD, want: ['看', '电视'], line: lineOf('ws_watch_tv'), does: drive(false), gag: got => got.join('') === '开电视' ? V('Ti vi bật sẵn rồi! Hắn bấm nút thêm lần nữa, rồi quay lưng đi. Ta cần hắn ngồi xem.', 'The TV is on already! He presses the button once more and turns away. We need him to sit and watch.') : oops(V('hắn ngồi xem con lợn nhảy trong ti vi', 'him to sit and watch the pig dance on TV'))(got), say: V('Bà ngoại tới rồi! Ti vi đang bật sẵn, mà trong đó có con lợn nhảy giống hệt Bát Giới. Bà cười ngất: bảo hắn xem đi!', 'Grandma is here! The TV is already on, and in it dances a pig that looks just like Pigsy. She laughs out loud: tell him to watch!'), said: V('Hắn xem mà đỏ cả mặt. Lệnh tiếp theo.', 'He watches and blushes. Next order.') },
      { slots: ROAD, want: ['开', '火车'], line: lineOf('ws_drive_train'), does: drive(false), gag: oops(V('một người lái đoàn tàu dài cho cả trăm người', 'someone to drive the long train, for a hundred people')), say: V('Còn cả trăm người nữa! Xe nhỏ chở không hết, phải có đoàn tàu dài. Bảo hắn đi!', 'And a hundred more! The little car cannot take them, only the long train can. Tell him!'), said: V('Tu tu! Cả làng tới nơi. Lệnh cuối.', 'Choo choo! The whole village arrives. Last order.') },
      { slots: ROAD, want: ['开', '电视'], line: lineOf('ws_tv_on'), does: drive(true), gag: got => got.join('') === '看电视' ? V('Hắn ngồi xem... cái màn hình đen thui, gật gù khen hay! Phải bật nó lên đã.', 'He sits and watches... a black screen, and nods: “Good one!” It has to be turned on first.') : oops(V('ti vi sáng lên', 'the TV to light up'))(got), say: V('Khách ngồi kín trước ti vi, mà giờ nó tắt đen thui. Bảo Bát Giới bật nó lên!', 'The guests sit in front of the TV, but now it is off, and pitch black. Tell Pigsy to turn it on!') },
    ],
  }), { have: ['phone', 'computer', 'music'] });
  const RIDE = { 飞机: V('cỗ máy biết bay', 'the machine that flies'), 手机: V('cỗ máy nằm gọn trong tay', 'the machine that fits in a hand'), 火车: V('cái xe chạy bằng lửa', 'the vehicle that ran on fire'), 开车: V('việc của người tài xế', 'what a driver does') };
  two('wb_make', forge({
    who: 'sandy', kind: 'T3', words: ['飞机', '手机', '火车', '开车', '开', '车'], next: 'wb_teach2', after: V('Trên trời có máy bay, dưới đất có tàu và xe, trong túi có điện thoại!', 'A plane in the sky, a train and a car on the ground, and a phone in the pocket!'),
    wishes: [
      { bench: 'engine', want: '飞机', need: RIDE.飞机, say: V('Lần này bạn cầm 机, cỗ máy. Ngộ Không nhờ: “Cân Đẩu Vân chỉ chở được một mình ta. Làm thứ gì chở cả nhà lên trời đi!”', 'This time you carry 机, the machine. Wukong asks: “My cloud only carries me. Make something that takes everyone up into the sky!”'), next: V('Vù! Nó lên trời rồi. Điều ước tiếp theo.', 'Whoosh! Up it goes. Next wish.') },
      { bench: 'engine', want: '手机', need: RIDE.手机, say: V('Sa Tăng muốn gọi cho mẹ cả lúc đang đi đường, mà điện thoại bàn thì nặng quá. Vẫn cầm 机 nhé.', 'Sandy wants to call his mom even on the road, but the telephone on the table is too heavy. You still carry 机.'), next: V('Nhỏ xíu, mà gọi được khắp nơi! Giờ thì tự chọn hai chữ.', 'So small, and it calls anywhere! Now pick both parts yourself.') },
      { bench: 'road', want: '火车', words: ['火车', '车'], need: RIDE.火车, say: V('Cả làng muốn về nhà cùng một lúc, và ông lái đang đốt than. Chọn hai chữ!', 'The whole village wants to go home at once, and the driver is shovelling coal. Pick two parts!'), next: V('Tu tu! Điều ước cuối.', 'Choo choo! Last wish.') },
      { bench: 'road', want: '开车', words: ['开车', '开', '车'], need: RIDE.开车, say: V('Cái xe nhỏ đứng im vì không có tài xế. Rèn từ chỉ việc tài xế làm!', 'The little car stands still, as it has no driver. Forge the word for what a driver does!') },
    ],
  }), { have: [...SIDE] });
  two('wb_teach2', teach({
    who: 'tripitaka', next: 'wb_open', view: { y: 2.6, z: -5.4, d: 13, tall: { y: 2.2, d: 17 } },
    enter: () => { houses.饭店.there = houses.电影院.there = false; opening.饭店 = opening.电影院 = 0; houses.饭店.open = houses.电影院.open = 0; },
    list: [
      { ch: '书', word: '书', say: V('Ngày xưa là một bàn tay cầm bút. Viết xem bàn tay ấy viết ra cái gì!', 'Once it was a hand with a brush. Write it and see what that hand has written!'), does: () => { settle(); show('book', 0, -3.4, { size: 1.25 }); sfx.good(); burst(0, 1.8, -3.2, 24, GOLD); } },
      { ch: '店', word: '饭店', say: V('Dưới mái 广 có người bán hàng: 店 là cửa hàng. Mà 饭 là cơm. Vậy cửa hàng này bán gì?', 'Someone sells things under a roof 广: 店 is a shop. And 饭 is a meal. So what does this shop sell?'), does: () => { settle(); houses.饭店.there = true; houses.饭店.at = { x: 0, z: -5.6 }; opening.饭店 = 1; sfx.gong(); burst(0, 3, -4, 40, GOLD); } },
      { ch: '院', word: '电影院', say: V('院 là một tòa nhà lớn, tiếng Việt đọc là “viện”. Xây nó quanh bức tường phim!', '院 is a big building for many people. Raise it around the film wall!'), does: () => { settle(); houses.饭店.there = false; houses.电影院.there = true; houses.电影院.at = { x: 0, z: -5.6 }; opening.电影院 = 1; sfx.gong(); burst(0, 3, -4, 40, GOLD); } },
    ],
    after: V('书 là sách. 饭店: cửa hàng 店 bán cơm 饭. 电影院: tòa nhà 院 để xem 电影.', '书 is a book. 饭店: a shop 店 for meals 饭. 电影院: a house 院 for 电影.'),
  }), { street: { 饭店: 0, 电影院: 0 } });
  two('wb_open', forge({
    who: 'villager', kind: 'T11', high: 1.7, words: ['书店'], next: 'wb_ink', after: V('书 sách + 店 cửa hàng = 书店, hiệu sách! Chưa ai dạy bạn từ này. Bạn tự mở nó ra!', '书 book + 店 shop = 书店, a bookshop! Nobody taught you this word. You opened it all by yourself!'),
    wishes: [{ bench: 'shop', want: '书店', need: V('một nơi bán sách', 'a place that sells books'), say: V('Ông lão chỉ vào ngôi nhà cuối cùng, cửa còn đóng: “Lão muốn mua một quyển sách!” Chưa ai dạy từ này. Nhìn biển của các nhà bên cạnh, rồi tự chọn hai chữ mở cửa. Sai cũng không sao!', 'The old man points at the last house, still shut: “I want to buy a book!” Nobody taught you this word. Look at the signs next door, then pick the two parts that open it. A wrong try costs nothing!') }],
  }), { street: FIRST });
  two('wb_ink', mend({
    who: 'tripitaka', fade: true, words: ['饭店', '电影院', '手机'], next: 'wb_lie',
    holes: [{ hz: '饭店', at: 1, caption: V('nhà hàng', 'restaurant') }, { hz: '电影院', at: 2, caption: V('rạp chiếu phim', 'cinema') }, { hz: '手机', at: 1, caption: V('điện thoại di động', 'mobile phone') }],
    say: i => [V('Mưa rào làm trôi hết biển hiệu! Nhìn nhanh, rồi viết: “nhà hàng” là cơm và cửa hàng.', 'A shower washed the signs away! Look quickly, then write: a “restaurant” is a meal and a shop.'), V('“Rạp chiếu phim”: tòa nhà lớn, “viện”.', '“Cinema”: the big building.'), V('“Điện thoại di động”: tay và máy.', '“Mobile phone”: a hand and a machine.')][i],
    after: V('Biển hiệu sáng trưng cả phố!', 'The signs light up the whole street!'),
  }), { street: STREET, signs: false });
  /** One house in the middle, and Pigsy in front of it. */
  const at = (h: House, mood: Mood, r = .3) => (): void => { for (const k of Object.keys(houses) as House[]) houses[k].there = k === h; houses[h].at = { x: 0, z: -4.4 }; put('pigsy', mood === 'look' ? 1.1 : .9, -1.5, mood, r); };
  two('wb_lie', lies({
    words: ['书店', '饭店', '电影院', '开车', '书'], next: 'wb_name', say: V('Bát Giới gọi 手机 về, kể hắn đang ở đâu, làm gì. 在 là “đang”, mà cũng là “ở”. Bạn thì nhìn thấy hắn! Khớp thì tới 对, không khớp thì tới 不对.', 'Pigsy calls on his 手机 and says where he is and what he is doing. 在 is “right now”, and also “at”. But you can see him! If it fits, walk to 对. If not, to 不对.'),
    after: V('Hắn hứa lần sau sẽ nói thật... hoặc tắt máy.', 'He promises to tell the truth next time... or to switch off his phone.'),
    rounds: [
      { line: lineOf('ws_at_books'), honest: false, words: ['书店'], no: V('Khói bếp bay nghi ngút, mỡ dính đầy mõm: có quyển sách nào đâu! 书店 là hiệu sách.', 'Steam from the kitchen, grease on his snout, and not a book in sight! 书店 is a bookshop.'), scene: at('饭店', 'eat') },
      { line: lineOf('ws_i_drive'), honest: true, words: ['开车'], no: V('Tay hắn cầm vô lăng, bánh xe quay tít: hắn đang lái thật. 开车 là lái xe.', 'His hands are on the wheel, and the tyres spin: he really is driving. 开车 is to drive.'), scene: () => { for (const h of Object.values(houses)) h.there = false; show('car', 0, -1, { size: 1.15, r: -.6 }); put('pigsy', 0, 0, 'drive', 0, 'car'); } },
      { line: lineOf('ws_at_cinema'), honest: true, words: ['电影院'], no: V('Màn ảnh, ghế đỏ, bóng ngựa phi: đúng là rạp phim! 电影院 là rạp chiếu phim.', 'A screen, red seats, galloping shadows: it is the cinema! 电影院 is a cinema.'), scene: at('电影院', 'look', 2.7) },
      { line: lineOf('ws_i_read'), honest: false, words: ['书'], no: V('Đứng giữa hiệu sách mà tay cầm bánh bao! 看书 là đọc sách.', 'He stands in a bookshop, and what he holds is a bun! 看书 is to read a book.'), scene: at('书店', 'eat') },
      { line: lineOf('ws_at_food'), honest: true, words: ['饭店'], no: V('Bát mì, chảo nóng, bánh bao: hắn ở nhà hàng thật! 饭店 là nhà hàng.', 'Noodles, a hot pan, buns: he really is at the restaurant! 饭店 is a restaurant.'), scene: at('饭店', 'eat') },
    ],
  }), { street: STREET, signs: false, bare: true });
  two('wb_name', naming({
    who: 'tripitaka', next: 'wb_calls', things: [{ word: '火车', put: (x, z) => { show('train', x - .1, z, { size: .4 }); } }, { word: '飞机', put: (x, z) => { show('plane', x, z, { size: .72, r: .35 }); } }, { word: '书', put: (x, z) => { show('book', x, z); } }],
    say: i => [V('Khách chỉ trỏ mà không biết gọi tên. Thứ dài ngoằng này tên là gì? Viết từ trí nhớ: lửa, rồi xe.', 'The guests point at things and do not know their names. What is this long one called? Write from memory: fire, then vehicle.'), V('Còn thứ này? Bay, rồi máy.', 'And this? To fly, then machine.'), V('Thứ cuối cùng, một chữ thôi.', 'The last one, just one character.')][i],
    after: V('Viết ra được tên, là nó thành của bạn!', 'Once you can write its name, it is yours!'),
  }), { street: { ...STREET }, signs: false });
  const LINE: Kin[] = ['ma', 'ge', 'jie', 'ba'], FOLK = [[-4.1, -2.5], [-2.4, -2.9], [-.7, -3.1], [1, -2.9]] as const, PAD = { x: 4.3, z: -1.7 };
  const calm = (): void => { settle(); LINE.forEach((k, i) => put(k, FOLK[i][0], FOLK[i][1], 'mobile')); show('plane', PAD.x, PAD.z - .3, { size: .85, r: -.5, on: false }); };
  const GO: Record<string, [House | null, Both]> = { food: ['饭店', V('Xe thả khách xuống trước nồi mì đang sôi.', 'The car drops the guest in front of a boiling pot of noodles.')], film: ['电影院', V('Khách ngồi nhầm vào rạp phim, nhai luôn tấm vé.', 'The guest ends up in a cinema seat, chewing the ticket.')], books: ['书店', V('Khách lạc giữa mấy giá sách, đọc ngược cả quyển.', 'The guest is lost among the shelves, reading a book upside down.')], plane: [null, V('Vù! Máy bay chở khách một vòng rồi trả về, tóc dựng đứng.', 'Whoosh! The plane takes the guest once around and back, hair on end.')] };
  const ride = (id: string, who: number) => (): void => { const h = GO[id][0]; if (h) { delete people[LINE[who]]; show('car', FOLK[who][0], FOLK[who][1] + .6, { size: .8, r: Math.atan2(HOUSE_X[h] - FOLK[who][0], -6 - FOLK[who][1]), to: { x: HOUSE_X[h], z: -5.6, speed: 4 } }); put(LINE[who], 0, 0, 'drive', 0, 'car'); NOISE.motor(); } else { delete people[LINE[who]]; show('plane', PAD.x, PAD.z - .3, { size: .85, r: 2.6, to: { x: 6, z: -12, y: 9, speed: 6 } }); NOISE.plane(); } };
  two('wb_calls', byEar({
    who: 'wukong', kind: 'T7', words: ['书店', '饭店', '电影院', '飞机', '书'], from: [0, 3.4], next: 'wb_mend', watch: { x: 0, y: 2, z: -3, d: 14, yaw: 0, pitch: .34, tall: { y: 1.6, d: 19.5 } }, folk: FOLK, calm, enter: calm,
    spots: { food: { x: HOUSE_X.饭店, z: -5.9, y: 3.1, button: V('Cho xe tới đây', 'Send the car here') }, film: { x: HOUSE_X.电影院, z: -5.9, y: 3.1, button: V('Cho xe tới đây', 'Send the car here') }, books: { x: HOUSE_X.书店, z: -5.9, y: 3.1, button: V('Cho xe tới đây', 'Send the car here') }, plane: { x: PAD.x, z: PAD.z + .9, y: 2.9, button: V('Mời lên máy bay', 'Off to the plane') } },
    onLate: () => NOISE.ring(), say: V('Reng reng! Dân làng gọi xe bằng chính chiếc điện thoại bạn làm ra. Nghe người dưới mũi tên muốn đi đâu, rồi tới đúng chỗ đó!', 'Ring, ring! The villagers call for a car on the very phones you made. Hear where the one under the arrow wants to go, then walk to that place!'),
    after: () => onTime(7, V('Ai cũng tới đúng nơi!', 'Everyone got where they wanted to go!')),
    rounds: () => {
      const s = (who: number, key: string, need: string, words: string[], want: Both): Heard => ({ line: lineOf(key), need, words, who, win: ride(need, who), next: V('Tới nơi rồi! Lại có chuông.', 'Safely there! The phone rings again.'), wrong: id => V(`${GO[id][1].vi} ${want.vi}`, `${GO[id][1].en} ${want.en}`) });
      return [
        s(1, 'ws_go_books', 'books', ['书店'], V('Khách muốn tới 书店: hiệu sách.', 'They want to go to the 书店: the bookshop.')), s(0, 'ws_go_plane', 'plane', ['飞机'], V('Khách muốn 坐飞机: đi máy bay.', 'They want to 坐飞机: take the plane.')), s(2, 'ws_go_food', 'food', ['饭店'], V('Khách muốn tới 饭店: nhà hàng.', 'They want to go to the 饭店: the restaurant.')),
        s(3, 'ws_go_cinema', 'film', ['电影院'], V('Khách muốn tới 电影院: rạp chiếu phim.', 'They want to go to the 电影院: the cinema.')), s(1, 'ws_buy_book', 'books', ['书'], V('Khách muốn 买书: mua sách. Mua ở đâu nhỉ?', 'They want to 买书: buy a book. Where does one do that?')), s(2, 'ws_eat', 'food', ['饭店'], V('Khách muốn 吃饭: ăn cơm. Đói rồi!', 'They want to 吃饭: eat. They are hungry!')), s(0, 'ws_go_cinema', 'film', ['电影院'], V('Khách muốn tới 电影院: rạp chiếu phim.', 'They want to go to the 电影院: the cinema.')),
      ];
    },
  }), { street: STREET, have: [] });
  two('wb_mend', mend({
    who: 'villager', words: ['开', '车', '开车', '书店'], next: 'wb_film',
    holes: [{ hz: '他会开车', at: [2, 3], caption: V('Anh ấy biết lái xe', 'He can drive'), line: lineOf('ws_he_drives') }, { hz: '我们去书店', at: [3, 4], caption: V('Chúng ta đi hiệu sách', 'We are going to the bookshop'), line: lineOf('ws_we_go') }],
    say: i => i ? V('Còn biển trên xe: chuyến này đi hiệu sách. Sách, rồi cửa hàng.', 'And the sign on the car: this ride goes to the bookshop. Book, then shop.') : V('Viết bằng lái cho tài xế mới! “Lái xe”: cánh cổng mở ra, rồi cái xe nhìn từ trên xuống.', 'Write a licence for the new driver! “To drive”: the opening gate, then the cart seen from above.'),
    after: V('Có bằng lái, có biển xe. Lên đường thôi!', 'A licence, and a sign on the car. Off we go!'),
  }), { street: STREET, signs: false });
  const crowd = (mood: Mood, xs = [-4.6, -3.2, -1.9, 1.9, 3.2, 4.6]): void => (['ba', 'ma', 'ge', 'jie', 'di', 'mei'] as Kin[]).forEach((k, i) => put(k, xs[i], -3.2 - Math.abs(i - 2.5) * .2, mood, -(i - 2.5) * .12));
  two('wb_film', { who: 'tripitaka', say: V('Tối nay cả làng ngồi kín 电影院. Phim kể chuyện một ông thần có cả bầu trời sấm sét mà không có lấy một chữ... Xem xong, ai cũng reo lên: 电影很好看！', 'Tonight the whole village fills the 电影院. The film tells of a spirit who had all the thunder in the sky, and not a single word... When it ends, everyone cheers: 电影很好看！'), next: 'wb_voice', read: true, enter: () => { back(); crowd('cheer'); later(.8, () => say(lineOf('ws_film_good'))); }, buttons: () => [{ text: V('♪ Nghe lại', '♪ Hear again'), key: 'Space', press: () => say(lineOf('ws_film_good')) }] }, { street: STREET, have: ['train', 'plane'] });
  two('wb_voice', {
    who: 'wukong', say: V('Suỵt! Lôi Công đặt dùi trống xuống, hắng giọng... “我会说话了！” Tôi biết nói rồi! Hai mươi từ của bạn đã trả lại lời cho ông.', 'Hush! The Thunder Spirit puts down his drumsticks and clears his throat... “我会说话了！” I can talk now! Your twenty words gave him his voice back.'),
    next: 'wb_end', read: true, watch: () => MEET, enter: () => { back(-1); crowd('cheer', [-5.4, -4.3, -3.2, -2.1, -1, .1]); spirit.near = true; spirit.mood = 'cheer'; NOISE.thunder(); later(1, () => say(lineOf('ws_can_talk'))); },
    buttons: () => [{ text: V('♪ Nghe lại', '♪ Hear again'), key: 'Space', press: () => say(lineOf('ws_can_talk')) }],
  }, { street: STREET, have: ['train', 'plane'] });
  two('wb_end', {
    who: 'wukong', say: V('Xưởng sấm sét sáng đèn trở lại! Mai quay lại nhé: cổng làng sẽ hỏi thăm các chữ này.', 'The Lightning Workshop is alight again! Come back tomorrow: the village gate will ask after these words.'),
    card: () => wonCard(CHAPTER2, g), read: true, enter: () => { back(); crowd('cheer'); spirit.mood = 'cheer'; sfx.win(); },
    buttons: () => [{ text: V('Về làng', 'Back to the village'), key: 'Enter', press: () => { save.at.workshop = 'done'; leave(); } }],
  }, { street: STREET, have: ['train', 'plane'] });
  addSteps(Object.fromEntries(parts.map(p => [p.id, p.step])));
}

/** Goes in through door 五, to the step the player left. */
export function enterWorkshop(): void {
  if (!parts.length) build();
  setTitles({ place: V('Cửa 五: Xưởng sấm sét', 'Door 五: Lightning Workshop') });
  setHere({ tick, draw });
  Object.assign(g, { won: [], clean: 0, asked: 0 });
  const id = save.at.workshop;
  restoring = true;
  to(id && byId.has(id) ? id : 'wa_intro');
}
