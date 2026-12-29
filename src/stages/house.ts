// Stage 3, Pigsy's House: the yard behind door 三 (design/land-1-spec.md, design/land-1-plan.md Session 3).
// Characters are houses too: they fall into parts, and the parts tell what they mean or how they sound.
import { say, sfx, talk } from '../audio';
import { book, lineOf } from '../content/content';
import { clamp, shuffle } from '../game/math';
import type { Both } from '../game/types';
import { PARTS, pictureCard, wonCard } from '../play/cards';
import { hunt } from '../play/crowd';
import { forge, type Smithing } from '../play/forge';
import { setHere } from '../play/here';
import { mend } from '../play/mend';
import { standAt } from '../play/move';
import { setTitles } from '../play/panel';
import { T, V, addSteps, g, me, nextRound, paint, q, rng, save, solved, store, to, type Focus, type Step, type Target } from '../play/play';
import { ANVIL, KINS, ROOM, RUIN, actors, extras, treat, yard, type Extra, type Mood, type Yard } from '../world/house';
import type { Kin } from '../world/models';
import { nap } from '../world/cloud';
import { animate } from '../world/models';
import { burst, cast, glyphs, putBoard, putGlyph, putProp, setSky, showPlace } from '../world/scene';

/** The words of the two chapters. */
export const CHAPTER1 = ['家', '女', '男', '好', '字', '他', '她', '你好'], CHAPTER2 = ['妈妈', '爸爸', '哥哥', '弟弟', '姐姐', '妹妹', '爱', '谢谢', '是'];
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff], DUST = [0xd9c29a, 0xfff1cf, 0xa98a5c];

// ---- The yard now ------------------------------------------------------------------------------------------------
let goal: Yard = { ...RUIN }, now: Yard = { ...RUIN }, inside = false, restoring = false, carded = false, waiting: { t: number; f: () => void }[] = [];
/** Pigsy, when a step needs him in one place. */
let pigsy: { x: number; z: number; r: number; does?: 'nap' | 'eat' | 'cheer' } | null = null;
const CARD_AFTER = 1.6;
const later = (t: number, f: () => void): void => { waiting.push({ t, f }); };
const step = (): Step => byId.get(q.id)!.step;

function tick(dt: number): void {
  for (const w of waiting.slice()) if ((w.t -= dt) <= 0) { waiting.splice(waiting.indexOf(w), 1); w.f(); paint(); }
  // The roof goes up while its three strokes are written, and comes down with the last stroke of the pig.
  if (q.id === 'h_teach1' && q.pad?.ch === '家' && !q.done) { goal.built = Math.max(goal.built, Number(q.pad.cur > 0)); goal.roof = Math.max(goal.roof, Math.min(1, q.pad.cur / 3)); }
  now.built += clamp(goal.built - now.built, -dt, dt * 1.1); now.day += clamp(goal.day - now.day, -dt, dt);
  now.roof += clamp(goal.roof - now.roof, -dt * 2, dt * (goal.roof > 1 ? 2.6 : 1.4));
  if (q.done && q.pad && !carded && q.t >= CARD_AFTER) { carded = true; paint(); }
}
function draw(t: number): void {
  if (!inside) return;
  setSky(now.day); yard().draw(now, t); treat.visible = false;
  if (pigsy) {
    const p = cast.pigsy; p.position.set(pigsy.x, pigsy.z < -4.4 ? .22 * Math.min(1, now.built) : 0, pigsy.z); p.rotation.y = pigsy.r;
    if (pigsy.does === 'nap') nap(p, t); else animate(p, t, 0, { cheer: pigsy.does === 'cheer', talk: talk.t > 0 });
    if (pigsy.does === 'eat') { const j = p.userData.j; j.armL.rotation.set(-1.9, 0, .35); treat.visible = true; treat.position.set(pigsy.x + Math.sin(pigsy.r) * .72, 1.42 + Math.sin(t * 6) * .04, pigsy.z + Math.cos(pigsy.r) * .72); }
  }
  if (big) { putGlyph(4, big.ch, big.x, big.y + Math.sin(t * 2) * .05, big.z, big.size); glyphs[4].rotation.y = Math.sin(t * 1.2) * .14; }
}
/** A character standing large in the yard. */
let big: { ch: string; x: number; y: number; z: number; size: number } | null = null;
const put = (k: Kin, x: number, z: number, mood: Mood = '', r = 0): void => { actors[k] = { x, z, r, mood }; };
const show = (k: Extra, x: number, z: number, r = 0): void => { extras[k] = { x, z, r }; };
const clear = (): void => { for (const k of KINS) delete actors[k]; for (const k of ['hut', 'horse', 'crate', 'anvil'] as Extra[]) delete extras[k]; };
const home = (who: readonly Kin[], mood: Mood = ''): void => { for (const k of who) put(k, ROOM[k][0], ROOM[k][1], mood); };
const place = (x: number, z: number): void => { Object.assign(me, { x, z, r: Math.PI, goal: null }); };

// ---- The steps ------------------------------------------------------------------------------------------------------
/** built: the pieces of the house when the step starts. end: when it is solved. family: who already lives there. */
interface Part { id: string; step: Step; built: number; end?: number; family?: readonly Kin[] }
const parts: Part[] = [], byId = new Map<string, Part>();
/** Empties the yard but for the ones who live there. */
const settle = (): void => { clear(); home(byId.get(q.id)?.family ?? []); };

function add(p: Part): void {
  const { enter, onSolved } = p.step;
  p.step.enter = () => {
    waiting = []; carded = false; pigsy = null; big = null; settle();
    goal = { built: p.built, roof: p.built ? 2 : 0, day: RUIN.day };
    if (!inside || restoring) { inside = true; now = { ...goal }; showPlace(yard()); standAt(0, 6.4, Math.PI); }
    restoring = false;
    save.at.house = p.id; save.at.here = 'house'; store();
    enter?.();
  };
  p.step.onSolved = () => { onSolved?.(); if (p.end !== undefined && p.end > p.built) later(.5, () => { goal.built = p.end!; sfx.thud(); burst(0, 1.4, -5, 50, DUST, 6); }); };
  parts.push(p); byId.set(p.id, p);
}

let goHome: () => void = () => {};
/** What happens when the player leaves Pigsy's yard. */
export function onLeaveHouse(f: () => void): void { goHome = f; }
function leave(): void { inside = false; pigsy = null; big = null; treat.visible = false; clear(); save.at.here = 'square'; store(); goHome(); }
const homeButton: Step['buttons'] = () => [{ text: V('Nghỉ, về làng', 'Rest, back to the village'), key: 'N', press: leave }];

/** New words: ch is written once over a faint guide, the word is said, and the yard answers. */
interface Lesson { ch: string; word: string; only?: number[]; say: Both; does: () => void }
function teach(o: { who: Step['who']; list: Lesson[]; next: string; after: Both; view?: Partial<Focus>; enter?: () => void }): Step {
  const VIEW: Focus = { x: 0, y: 2, z: -2.4, d: 10.5, side: .2, yaw: 0, pitch: .12, tall: { y: 1.4, d: 13 }, ...o.view }, words = o.list.map(l => l.word);
  return {
    who: o.who, teach: true, words, next: o.next, focus: () => VIEW, aside: true, at: () => me,
    enter: () => { place(5.2, 2.4); o.enter?.(); }, say: () => q.done ? o.after : o.list[q.pad!.at].say,
    pad: {
      text: o.list.map(l => l.ch).join(''), rounds: ['trace'], only: Object.fromEntries(o.list.filter(l => l.only).map(l => [l.ch, l.only!])), splash: () => ({ x: 0, z: -2 }),
      onStroke: part => { const l = o.list[Math.round(part * o.list.length) - 1]; say(l.word); l.does(); },
    },
    card: () => pictureCard(words), cardAfter: CARD_AFTER,
    buttons: () => q.done ? o.list.map((l, i) => ({ text: V(o.list.length > 3 ? `♪ ${book.get(l.word).pinyin}` : `Nghe “${book.get(l.word).pinyin}”`, o.list.length > 3 ? `♪ ${book.get(l.word).pinyin}` : `Hear “${book.get(l.word).pinyin}”`), key: String(i + 1), press: () => say(l.word) })) : [],
  };
}

/** The player starts between two of the marks, so as not to stand in front of the middle one. */
const back = (x = 1.55): void => { place(x, 4.8); q.look = 0; };
const WIDE: Focus = { x: 0, y: 2, z: -1, d: 11.6, yaw: 0, pitch: .26, tall: { y: 1.6, d: 17 } };
/** Word Forge (T3) in Pigsy's yard. */
function smithy(o: { who: Step['who']; rounds: Smithing[]; also?: string[]; next: string; after: Both }): Step {
  const f = forge({ rounds: o.rounds, also: o.also, where: (i, n) => ({ x: (i - (n - 1) / 2) * 2.3, z: .9 + Math.abs(i - (n - 1) / 2) * .25 }), anvil: { x: ANVIL.x, y: 2.5, z: ANVIL.z + .2, turn: 0 }, again: () => back(0) });
  return { who: o.who, ...f, next: o.next, after: o.after, apart: true, at: () => ANVIL, watch: () => WIDE, enter: () => { back(0); show('anvil', ANVIL.x, ANVIL.z); f.enter?.(); } };
}

/** One stand: a sign and what is under it. lies: the sign does not fit; truth: the one that does. no: what an honest one answers. */
interface Stand { hz: string; under: (x: number, z: number) => void; lies?: boolean; truth?: string; no?: Both }
/** Impostor (T5): of three signs, one hangs over the wrong thing. */
function impostor(o: { who: Step['who']; words: string[]; rounds: { stands: Stand[]; said: Both }[]; next: string; say: Both; after: Both }): Step {
  let r = 0, order: Stand[] = [], still = false;
  const X = (i: number): number => (i - 1) * 3.1, Z = .1;
  const lay = (): void => { settle(); order = shuffle(o.rounds[r].stands, rng); order.forEach((s, i) => { putBoard(i, { hz: s.hz }, X(i), Z - 1, X(i), 9, 1.35); s.under(X(i), Z); }); };
  const target = (s: Stand, i: number): Target => {
    const at = { x: X(i), z: Z + .5, reach: 1.2, y: 5.2, id: `s${i}`, button: V('Biển này sai', 'This sign lies'), words: s.lies && s.truth ? [s.hz, s.truth] : [s.hz] };
    if (!s.lies) return { ...at, no: s.no! };
    return { ...at, act: () => {
      if (s.truth) putBoard(i, { hz: s.truth }, X(i), Z - 1, X(i), 9, 1.35); burst(X(i), 3, Z - 1, 30, GOLD);
      if (r === o.rounds.length - 1) { solved(s.truth ?? s.hz); return; }
      still = true; nextRound(o.rounds[r].said); if (s.truth) say(s.truth); q.t = -2;
      later(2, () => { still = false; r++; lay(); back(); });
    } };
  };
  return {
    who: o.who, kind: 'T5', words: o.words, next: o.next, say: o.say, after: o.after, apart: true, at: () => ({ x: 0, z: 0 }), watch: () => ({ ...WIDE, y: 2.2, pitch: .2 }),
    enter: () => { r = 0; still = false; back(); lay(); }, go: () => still ? [] : order.map(target),
  };
}

/** claim: what Pigsy says of a word. proof: the part that shows he is wrong. */
interface Claim { ch: string; word: string; claim: Both; signs: { hz: string; caption: Both; no?: Both }[]; said: Both }
/** Correct Pigsy (T14): the character stands large, and the player walks to the part of it that proves him wrong. */
function correct(o: { claims: Claim[]; next: string; after: Both }): Step {
  let r = 0, order: Claim['signs'] = [], still = false;
  const X = (i: number): number => (i - 1) * 3, Z = .2;
  const lay = (): void => { const c = o.claims[r]; big = { ch: c.ch, x: 0, y: 4.1, z: -2.4, size: 2.3 }; order = shuffle(c.signs, rng); order.forEach((s, i) => putBoard(i, { hz: s.hz, caption: T(s.caption) }, X(i), Z - .6, X(i), 9)); pigsy = { x: -5.1, z: 1, r: .9 }; };
  const target = (s: Claim['signs'][number], i: number): Target => {
    const c = o.claims[r], at = { x: X(i), z: Z + .4, reach: 1.2, y: 3.6, id: s.hz, words: [c.word], button: V('Đây là bằng chứng', 'Here is the proof') };
    if (s.no) return { ...at, no: s.no };
    return { ...at, act: () => {
      burst(X(i), 2, Z, 30, GOLD); if (r === o.claims.length - 1) { solved(c.word); return; }
      still = true; nextRound(c.said); say(c.word); q.t = -2.4; later(2.4, () => { still = false; r++; lay(); back(); });
    } };
  };
  return {
    who: 'pigsy', kind: 'T14', words: o.claims.map(c => c.word), next: o.next, after: o.after, apart: true, at: () => ({ x: 0, z: 0 }), say: () => o.claims[r].claim, watch: () => ({ ...WIDE, y: 2.5, pitch: .16, d: 12, tall: { y: 2, d: 17 } }),
    enter: () => { r = 0; still = false; back(); lay(); }, go: () => still ? [] : order.map(target),
  };
}

/** who: what stands there. no: what a wrong guess gets. */
interface Guess { word: string; say: Both; spots: { put: (x: number, z: number) => void; no?: Both; button: Both }[]; said: Both }
/** First Guess (T11): a word nobody taught, made of parts the player knows. */
function guess(o: { who: Step['who']; list: Guess[]; next: string; after: Both; onRight?: (i: number) => void }): Step {
  let r = 0, order: Guess['spots'] = [], still = false;
  const X = (i: number): number => (i - 1) * 3.1, Z = .1;
  const lay = (): void => { settle(); const n = o.list[r]; putBoard(0, { hz: n.word }, 0, -2.4, 0, 9, 2.1); order = shuffle(n.spots, rng); order.forEach((s, i) => s.put(X(i), Z)); };
  const target = (s: Guess['spots'][number], i: number): Target => {
    const n = o.list[r], at = { x: X(i), z: Z + .6, reach: 1.2, y: 3.1, id: `g${i}`, words: [n.word], button: s.button };
    if (s.no) return { ...at, no: s.no };
    return { ...at, act: () => {
      burst(X(i), 1.6, Z, 34, GOLD); o.onRight?.(r); if (r === o.list.length - 1) { solved(n.word); return; }
      still = true; nextRound(n.said); say(n.word); q.t = -2.4; later(2.4, () => { still = false; r++; lay(); back(); });
    } };
  };
  return {
    who: o.who, kind: 'T11', guess: true, words: o.list.map(n => n.word), next: o.next, after: o.after, apart: true, at: () => ({ x: 0, z: 0 }), say: () => o.list[r].say, watch: () => ({ ...WIDE, y: 2.3, pitch: .2 }),
    enter: () => { r = 0; still = false; back(); lay(); }, go: () => still ? [] : order.map(target),
  };
}

interface Told { line: string; honest: boolean; words: string[]; no: Both; scene: () => void }
/** Lie Detector (T9): Pigsy speaks of the one beside him, or of himself. */
function lies(o: { words: string[]; rounds: Told[]; next: string; say: Both; after: Both }): Step {
  let r = 0; const X = 3.4, Z = .2;
  const lay = (): void => { settle(); pigsy = { x: -.75, z: .2, r: .15 }; o.rounds[r].scene(); };
  const answer = (yes: boolean): Partial<Target> => { const n = o.rounds[r]; return yes !== n.honest ? { no: n.no, words: n.words } : { words: n.words, act: () => { if (r === o.rounds.length - 1) { solved(n.line); return; } r++; nextRound(V('Đúng! Lại nhìn, lại nghe.', 'Right! Look and listen again.')); back(0); lay(); } }; };
  return {
    who: 'pigsy', kind: 'T9', words: o.words, hear: true, ears: true, get line() { return o.rounds[r]?.line; }, next: o.next, say: o.say, after: o.after, apart: true, at: () => ({ x: 0, z: 0 }), watch: () => ({ ...WIDE, y: 1.6, pitch: .4, d: 11.4 }),
    enter: () => { r = 0; back(0); putBoard(0, { hz: '对' }, -X, Z, 0, 6); putBoard(1, { hz: '不对' }, X, Z, 0, 6); lay(); },
    go: () => [{ x: -X, z: Z, reach: 1.35, y: 3.4, id: 'yes', button: V('Đúng: nói thật', 'Right: it is true'), ...answer(true) }, { x: X, z: Z, reach: 1.35, y: 3.4, id: 'no', button: V('Sai: nói dối', 'Wrong: it is a lie'), ...answer(false) }],
  };
}

const one = (k: Kin, mood: Mood = '') => (x: number, z: number): void => put(k, x, z, mood);
const sign = (hz: string, vi: string, en: string, no?: Both): Claim['signs'][number] => ({ hz, caption: V(vi, en), no });
const notIn = (hz: string, ch: string): Both => V(`Bát Giới cười hô hố: “${hz} có ở trong ${ch} đâu!” Nhìn lại chữ lớn trên cao.`, `Pigsy roars with laughter: “${hz} is not even in ${ch}!” Look at the big character again.`);

function build(): void {
  // ---- Chapter 1: the ruin -------------------------------------------------------------------------------------------
  add({ id: 'h_intro', built: 0, step: { who: 'pigsy', say: V('“Nhà của ta! Quỷ Nuốt Chữ hắt hơi một cái, thế là mái một nơi, tường một nẻo. Chữ cũng vỡ thành từng mảnh.” Ghép chữ lại thì nhà sẽ đứng dậy.', '“My house! The Word-Eater sneezed, and now the roof is here and the walls are there. The words broke into parts too.” Put the words together, and the house will stand.'), next: 'h_teach1', read: true, buttons: homeButton } });
  add({ id: 'h_teach1', built: 0, step: teach({
    who: 'pigsy', next: 'h_forge1', view: { y: 2.8, z: -5, d: 12.5, tall: { y: 2, d: 17 } }, enter: () => { pigsy = { x: 0, z: -5.4, r: 0 }; },
    list: [
      { ch: '家', word: '家', say: V('Viết theo nét mờ. Ba nét đầu là cái mái: nhìn lên trời xem! Phần dưới là một con lợn.', 'Write over the faint strokes. The first three are a roof: look up! The rest is a pig.'), does: () => { goal.built = 1; goal.roof = 2; pigsy!.does = 'cheer'; later(.45, () => { sfx.thud(); burst(0, 2.6, -5, 60, DUST, 6); }); } },
      { ch: '女', word: '女', say: V('Hàng xóm chạy tới giúp! Viết chữ này, xem ai tới.', 'The neighbours come to help! Write this one and see who it is.'), does: () => { put('ma', -2.2, -2.6, 'wave'); burst(-2.2, 1.4, -2.6, 24, GOLD); } },
      { ch: '男', word: '男', say: V('Còn chữ này: ruộng ở trên, sức lực ở dưới.', 'And this one: a field above, strength below.'), does: () => { put('ba', 2.2, -2.6, 'wave'); burst(2.2, 1.4, -2.6, 24, GOLD); } },
    ],
    after: V('Mái nhà rơi trúng đầu con lợn, thế là thành nhà: 家! 女 là phụ nữ, 男 là đàn ông.', 'The roof drops onto the pig, and it is home: 家! 女 is a woman, 男 is a man.'),
  }) });
  add({ id: 'h_forge1', built: 1, end: 2, step: smithy({
    who: 'wukong', next: 'h_signs1', after: V('Bức tường sau đứng dậy rồi! Ghép đúng chữ thì nhà cũng liền lại.', 'The back wall stands again! Join the word, and the house joins too.'),
    rounds: [
      { ch: '家', word: '家', stray: ['女', '力'], say: V('Lò rèn chữ đây! Cần chữ “nhà”: một mái nhà, và một con lợn ở dưới.', 'The word forge! We need “home”: a roof, and a pig below it.'), good: () => { pigsy = { x: -3.4, z: -2.4, r: .5, does: 'cheer' }; } },
      { ch: '男', word: '男', stray: ['豕', '宀'], say: V('Giờ cần chữ “đàn ông”: ruộng và sức lực.', 'Now we need “man”: a field and strength.'), good: () => put('ba', 3.4, -2.4, 'cheer') },
    ],
  }) });
  add({ id: 'h_signs1', built: 2, end: 3, step: impostor({
    who: 'sandy', words: ['家', '女', '男'], next: 'h_teach2', say: V('Hàng xóm treo biển lên, nhưng quỷ đã tráo một tấm. Biển nào không khớp với thứ ở dưới? Đi tới đó!', 'The neighbours hung up signs, but the Word-Eater swapped one. Which sign does not fit what is under it? Walk there!'),
    after: V('Biển nào vào chỗ nấy, và thêm một bức tường nữa!', 'Every sign in its place, and one more wall!'),
    rounds: [
      { said: V('Đúng rồi, dưới biển đó là một người phụ nữ: 女. Xem lượt nữa nào!', 'Yes, a woman stands there: 女. Another round!'), stands: [
        { hz: '家', under: (x, z) => show('hut', x, z), no: V('Cửa mở ra, một con gà thò đầu: “Nhà thật mà!” 家 là nhà.', 'The door opens and a hen looks out: “It IS a home!” 家 is home.') },
        { hz: '男', under: one('ma'), lies: true, truth: '女' }, { hz: '男', under: one('ba'), no: V('Ông ấy vuốt râu: “Tôi là đàn ông mà!” 男 có ruộng 田 và sức 力.', 'He strokes his moustache: “I AM a man!” 男 has a field 田 and strength 力.') } ] },
      { said: V('', ''), stands: [
        { hz: '家', under: one('ge'), lies: true, truth: '男' }, { hz: '女', under: one('jie'), no: V('Cô ấy chống nạnh: “Nhìn kỹ đi!” 女 là phụ nữ, biển này đúng.', 'She puts her hands on her hips: “Look again!” 女 is a woman, so this sign is right.') },
        { hz: '家', under: (x, z) => show('hut', x, z), no: V('Con gà lại thò đầu ra: “Vẫn là nhà!” 家 là nhà.', 'The hen looks out again: “Still a home!” 家 is home.') } ] },
    ],
  }) });
  add({ id: 'h_teach2', built: 3, step: teach({
    who: 'tripitaka', next: 'h_fix1',
    list: [
      { ch: '好', word: '好', say: V('Một người phụ nữ và một đứa trẻ đứng bên nhau. Viết xem!', 'A woman and a child, side by side. Write it!'), does: () => { put('ma', -.7, -2.6, 'cheer'); put('di', .6, -2.4, 'cheer'); burst(0, 1.6, -2.4, 40, GOLD); } },
      { ch: '字', word: '字', say: V('Đứa trẻ chui vào dưới mái nhà. Viết đi!', 'The child hides under the roof. Write it!'), does: () => { settle(); show('hut', -1.4, -2.8); put('di', .5, -2.2, 'cheer'); big = { ch: '字', x: 2.2, y: 2.2, z: -2.6, size: 1.8 }; } },
      { ch: '他', word: '他', only: [0, 1], say: V('Viết người 亻 ở bên trái. Xem đang nói về ai.', 'Write the person 亻 on the left. See who it is about.'), does: () => { settle(); big = null; put('ba', 0, -2.6, 'wave'); burst(0, 2, -2.6, 20, GOLD); } },
      { ch: '她', word: '她', only: [0, 1, 2], say: V('Đổi người thành phụ nữ 女. Giờ nói về ai?', 'Change the person into a woman 女. Who is it about now?'), does: () => { settle(); put('ma', 0, -2.6, 'wave'); burst(0, 2, -2.6, 20, GOLD); } },
    ],
    after: V('好 là tốt. 字 là chữ. 他 là anh ấy, 她 là cô ấy: đọc giống hệt nhau!', '好 is good. 字 is a character. 他 is he, 她 is she: they sound exactly the same!'),
  }) });
  add({ id: 'h_fix1', built: 3, end: 4, step: correct({
    next: 'h_forge2', after: V('Bát Giới gãi tai: “Ừ thì chữ nói thế...” Và bức tường thứ ba đứng lên.', 'Pigsy scratches his ear: “Well, if the word says so...” And the third wall stands up.'),
    claims: [
      { ch: '她', word: '她', claim: V('“Chữ to này nói về anh ấy, một ông râu dài!” Bát Giới nói sai rồi. Mảnh nào trong chữ chứng minh điều đó? Đi tới đó!', '“This big one is about HIM, a man with a long beard!” Pigsy is wrong. Which part of the character proves it? Walk there!'), said: V('Có 女 thì là cô ấy: 她!', 'With 女 it is she: 她!'), signs: [sign('女', 'phụ nữ', 'woman'), sign('也', 'âm: yě', 'sound: yě', V('Phần này chữ “anh ấy” cũng có, nên không chứng minh được gì. Tìm mảnh nói về người!', '“He” has this part too, so it proves nothing. Find the part about the person!')), sign('亻', 'người', 'person', notIn('亻', '她'))] },
      { ch: '字', word: '字', claim: V('“Mái nhà đây, vậy là nhà của ta, có ta ở trong!” Mảnh nào cho thấy đây không phải chữ “nhà”?', '“Here is the roof, so it is my home, with me in it!” Which part shows that this is not “home”?'), said: V('Dưới mái là đứa trẻ, không phải con lợn: 字, chữ viết!', 'A child is under the roof, not a pig: 字, a character!'), signs: [sign('子', 'đứa trẻ', 'child'), sign('宀', 'mái nhà', 'roof', V('Mái nhà thì chữ “nhà” cũng có. Nhìn xem ai ở dưới mái!', '“Home” has a roof as well. Look who is under it!')), sign('豕', 'con lợn', 'pig', notIn('豕', '字'))] },
      { ch: '他', word: '他', claim: V('“Chữ này là con ngựa của ta!” Mảnh nào cho thấy đây là một người?', '“This one is my horse!” Which part shows that it is a person?'), said: V('', ''), signs: [sign('亻', 'người', 'person'), sign('也', 'âm: yě', 'sound: yě', V('Mảnh này không nói đó là ai. Tìm cái dáng người đứng!', 'This part does not say who it is. Find the standing person!')), sign('马', 'con ngựa', 'horse', notIn('马', '他'))] },
    ],
  }) });
  add({ id: 'h_forge2', built: 4, end: 5, step: smithy({
    who: 'wukong', also: ['女'], next: 'h_guess', after: V('女 có mặt trong cả 好 lẫn 她. Một mảnh, bao nhiêu là chữ!', '女 is in both 好 and 她. One part, so many words!'),
    rounds: [
      { ch: '好', word: '好', stray: ['宀', '亻'], say: V('Rèn chữ “tốt”.', 'Forge “good”.'), good: () => { put('ma', -3.6, -2.4, 'cheer'); put('di', -2.6, -2.2, 'cheer'); } },
      { ch: '字', word: '字', stray: ['女', '豕'], say: V('Rèn chữ “chữ viết”. Ai ở dưới mái?', 'Forge “character”. Who is under the roof?') },
      { ch: '她', word: '她', stray: ['亻', '子'], say: V('Rèn chữ “cô ấy”.', 'Forge “she”.'), good: () => { settle(); show('anvil', ANVIL.x, ANVIL.z); put('jie', 3.4, -2.4, 'cheer'); } },
      { ch: '他', word: '他', stray: ['女', '力'], say: V('Rèn chữ “anh ấy”.', 'Forge “he”.'), good: () => { settle(); show('anvil', ANVIL.x, ANVIL.z); put('ge', 3.4, -2.4, 'cheer'); } },
    ],
  }) });
  add({ id: 'h_guess', built: 5, step: guess({
    who: 'tripitaka', next: 'h_plates', after: V('你 là bạn, 好 là tốt. “Bạn tốt nhé” chính là xin chào: 你好!', '你 is you, 好 is good. “May you be good” is hello: 你好!'),
    list: [{ word: '你好', said: V('', ''), say: V('Biển mới ở cổng: chữ đầu nghĩa là “bạn”, chữ sau thì bạn vừa rèn xong. Chưa ai dạy cả từ này. Ai đang làm đúng theo biển? Đoán thử, sai cũng không sao!', 'A new sign at the gate: the first character means “you”, and you have just forged the second. Nobody taught you this word yet. Who does what the sign says? Take a guess, a wrong one costs nothing!'), spots: [
      { put: one('ma', 'wave'), button: V('Người đang vẫy tay', 'The one waving') },
      { put: one('ge', 'nap'), button: V('Người đang ngủ', 'The one asleep'), no: V('Khò khò... Cậu ấy chẳng thèm nhìn “bạn”. Biển viết “bạn” + “tốt” cơ mà.', 'Zzz... This one does not even look at “you”. The sign says “you” + “good”.') },
      { put: (x, z) => put('ba', x, z, 'angry', Math.PI), button: V('Người quay lưng đi', 'The one turning away'), no: V('“Hừ!” Ông ấy quay lưng, giậm chân. Thế này đâu có “tốt”. Biển viết “bạn” + “tốt”.', '“Hmph!” He turns his back and stamps his foot. That is not “good” at all. The sign says “you” + “good”.') } ] }],
  }) });
  const TA = V('anh ấy', 'he'), TAF = V('cô ấy', 'she');
  add({ id: 'h_plates', built: 5, end: 6, step: mend({
    who: 'sandy', words: ['女', '男', '他', '她'], only: { 他: [0, 1], 她: [0, 1, 2] }, next: 'h_signs2',
    holes: [{ hz: '女', at: 0, caption: V('phụ nữ', 'woman') }, { hz: '男', at: 0, caption: V('đàn ông', 'man') }, { hz: '他', at: 0, caption: TA }, { hz: '她', at: 0, caption: TAF }],
    say: at => [V('Hàng xóm cần phòng tắm, mà biển cửa trắng trơn! Cửa này cho phụ nữ. Viết từ trí nhớ.', 'The neighbours need the bath house, but its signs are blank! This door is for women. Write it from memory.'), V('Cửa này cho đàn ông: ruộng ở trên, sức lực ở dưới.', 'This door is for men: a field above, strength below.'), V('Chữ “anh ấy” mất phần bên trái.', '“He” lost its left side.'), V('Chữ “cô ấy” cũng mất phần bên trái. Khác chữ kia ở chỗ nào?', '“She” lost its left side too. How is it different?')][at],
    after: V('Ai vào cửa nấy, không ai bị đuổi ra nữa!', 'Everyone goes in by the right door, and nobody gets chased out!'),
  }) });
  add({ id: 'h_signs2', built: 6, step: impostor({
    who: 'wukong', words: ['你好', '他', '她', '好'], next: 'h_ink', say: V('Quỷ lại tráo biển! Tấm nào không khớp với thứ ở dưới? Đi tới đó.', 'The Word-Eater swapped a sign again! Which one does not fit what is under it? Walk there.'),
    after: V('Vỡ tan thế kia mà đề là “tốt”! Quỷ hết chỗ trốn rồi.', 'In pieces, and the sign said “good”! The Word-Eater has nowhere left to hide.'),
    rounds: [
      { said: V('Đúng rồi, đó là một cô gái: 她! Lượt nữa nào.', 'Yes, that is a girl: 她! Once more.'), stands: [
        { hz: '你好', under: one('ba', 'wave'), no: V('Ông ấy vẫy tay: “你好, 你好!” Đang chào thật mà.', 'He waves: “你好, 你好!” He really is saying hello.') }, { hz: '他', under: one('jie'), lies: true, truth: '她' },
        { hz: '他', under: one('ge'), no: V('Cậu ấy chỉ vào mình: đúng là “anh ấy”. 他 có người 亻.', 'He points at himself: “he” is right. 他 has the person 亻.') } ] },
      { said: V('', ''), stands: [
        { hz: '好', under: (x, z) => show('crate', x, z), lies: true }, { hz: '她', under: one('mei'), no: V('Cô bé xoay một vòng: “她 đúng rồi!” Có 女 bên trái mà.', 'She spins around: “她 is right!” There is 女 on the left.') },
        { hz: '你好', under: one('di', 'wave'), no: V('Cậu bé vẫy cả hai tay: “你好!” Biển này đúng.', 'The boy waves like mad: “你好!” This sign is right.') } ] },
    ],
  }) });
  add({ id: 'h_ink', built: 6, end: 7, step: mend({
    who: 'tripitaka', fade: true, words: ['家', '字', '好', '你好'], only: { 你: [0, 1] }, next: 'h_rest',
    holes: [{ hz: '家', at: 0, caption: V('nhà', 'home') }, { hz: '字', at: 0, caption: V('chữ', 'character') }, { hz: '好', at: 0, caption: V('tốt', 'good') }, { hz: '你好', at: 0, caption: V('xin chào', 'hello') }],
    say: at => [V('Nhìn nhanh, mực sắp biến mất! Rồi viết “nhà” lên cổng: mái trước, con lợn sau.', 'Look quickly, the ink is about to go! Then write “home” over the gate: roof first, then the pig.'), V('Chữ “chữ”: cũng mái nhà, nhưng ai ở dưới?', '“Character”: a roof again, but who is under it?'), V('Chữ “tốt”: ai đứng bên ai?', '“Good”: who stands beside whom?'), V('“Xin chào” cho khách tới nhà. Chỉ thiếu người đứng bên trái.', '“Hello” for the guests. Only the person on the left is missing.')][at],
    after: V('Nhà đứng vững rồi, đèn lồng cũng sáng. Nhưng... trong nhà vắng tanh.', 'The house stands and its lanterns glow. But... it is so empty inside.'),
  }) });
  add({ id: 'h_rest', built: 7, step: {
    who: 'pigsy', say: V('“Nhà thì có rồi, mà không có ai để cãi nhau!” Mai mình mượn cả nhà hàng xóm nhé. Nghỉ thôi, hoặc chơi tiếp luôn.', '“I have a house now, but nobody to argue with!” Tomorrow we borrow the whole family next door. Take a rest, or play on.'),
    card: () => wonCard(CHAPTER1, g), read: true, next: 'f_intro', buttons: homeButton, enter: () => { place(0, 5); pigsy = { x: 0, z: -3.4, r: 0 }; sfx.win(); },
  } });

  // ---- Chapter 2: the borrowed family -----------------------------------------------------------------------------------
  const ELDERS: Kin[] = ['ma', 'ba'], ALL = KINS;
  add({ id: 'f_intro', built: 7, step: { who: 'pigsy', say: V('“Cho ta mượn gia đình một hôm!” Hàng xóm đồng ý: sáu người, sáu cách gọi. Nhưng họ chỉ dọn vào khi được gọi đúng tên.', '“Lend me your family for a day!” The neighbours agree: six people, six names. But they only move in when they are called by the right one.'), next: 'f_guess', read: true, buttons: homeButton, enter: () => { KINS.forEach((k, i) => put(k, (i - 2.5) * 1.7, -2.4)); } } });
  const BOYISH = V('Cậu ấy lắc đầu quầy quậy. 女 bên trái nói đây là phái nữ.', 'He shakes his head. 女 on the left says it is a girl or a woman.');
  add({ id: 'f_guess', built: 7, step: guess({
    who: 'pigsy', next: 'f_teach1', after: V('女 nói đó là con gái, còn bên phải chỉ cho biết âm. Đó là em gái: 妹妹!', '女 says she is a girl, and the right side only gives the sound. She is a little sister: 妹妹!'),
    list: [
      { word: '妈妈', said: V('Mẹ đây rồi: 妈妈! 马 chỉ cho mượn âm “ma” thôi.', 'Here is Mom: 妈妈! 马 only lends its sound “ma”.'), say: V('Tấm biển đầu tiên, chưa ai dạy. Bên trái là 女, bên phải là 马, con ngựa, đọc mǎ. Biển này là tên của ai? Đoán thử, sai cũng không sao!', 'The first name, and nobody taught it. On the left is 女, on the right 马, a horse, said mǎ. Whose name is it? Take a guess, a wrong one costs nothing!'), spots: [
        { put: one('ma'), button: V('Người phụ nữ', 'The woman') },
        { put: (x, z) => show('horse', x, z, .5), button: V('Con ngựa', 'The horse'), no: V('Hí hí hí! Con ngựa liếm mặt Bát Giới. 马 ở đây chỉ cho mượn âm. Phần nào nói đó là ai?', 'Neigh! The horse licks Pigsy’s face. Here 马 only lends its sound. Which part says who it is?') },
        { put: one('ba'), button: V('Người đàn ông', 'The man'), no: V('Ông ấy đỏ mặt: “Tôi á?” Bên trái là 女 mà!', 'He blushes: “Me?” But 女 is on the left!') } ] },
      { word: '妹妹', said: V('', ''), say: V('Lại có 女! Phần bên phải 未 chỉ cho biết âm “wèi”, gần với âm “mèi”. Biển này là tên của ai?', '女 again! The right side 未 only hints at the sound: wèi, close to mèi. Whose name is it?'), spots: [
        { put: one('mei'), button: V('Cô bé', 'The little girl') }, { put: one('di'), button: V('Cậu bé', 'The little boy'), no: BOYISH }, { put: one('ge'), button: V('Anh thanh niên', 'The young man'), no: BOYISH } ] },
    ],
  }) });
  add({ id: 'f_teach1', built: 7, step: teach({
    who: 'tripitaka', next: 'f_forge', enter: () => {},
    list: [
      { ch: '妈', word: '妈妈', say: V('Viết theo nét mờ: 女 cho nghĩa, 马 cho âm.', 'Write over the faint strokes: 女 for the meaning, 马 for the sound.'), does: () => { put('ma', -.9, -2.6, 'wave'); burst(-.9, 1.6, -2.6, 24, GOLD); } },
      { ch: '爸', word: '爸爸', only: PARTS.爸, say: V('Viết 父 ở trên: nghĩa là cha. 巴 ở dưới cho âm “ba”.', 'Write 父 on top: it means father. 巴 below gives the sound “ba”.'), does: () => { put('ba', .9, -2.6, 'wave'); burst(.9, 1.6, -2.6, 24, GOLD); } },
    ],
    after: V('妈妈 là mẹ, 爸爸 là bố. Một nửa chữ cho nghĩa, một nửa cho âm!', '妈妈 is Mom, 爸爸 is Dad. One half gives the meaning, the other the sound!'),
  }) });
  add({ id: 'f_forge', built: 7, step: smithy({
    who: 'wukong', next: 'f_ink', after: V('Bố mẹ dọn vào phòng đầu tiên rồi!', 'Mom and Dad move into the first room!'),
    rounds: [
      { ch: '妈', word: '妈妈', stray: ['口', '子'], say: V('Gọi mẹ vào nhà! Rèn chữ “mẹ”.', 'Call Mom into the house! Forge “mom”.'), good: () => home(['ma'], 'cheer') },
      { ch: '爸', word: '爸爸', stray: ['女', '马'], say: V('Giờ gọi bố. Rèn chữ “bố”.', 'Now call Dad. Forge “dad”.'), good: () => home(ELDERS, 'cheer') },
    ],
  }) });
  add({ id: 'f_ink', built: 7, family: ELDERS, step: mend({
    who: 'sandy', fade: true, words: ['妈妈', '爸爸'], only: { 爸: PARTS.爸 }, next: 'f_teach2',
    holes: [{ hz: '妈', at: 0, caption: V('mẹ', 'mom'), line: '妈妈' }, { hz: '爸', at: 0, caption: V('bố', 'dad'), line: '爸爸' }],
    say: at => at ? V('Chữ “bố”: viết phần trên, phần cho nghĩa.', '“Dad”: write the top, the part with the meaning.') : V('Nhìn nhanh! Viết tên lên cửa phòng: chữ “mẹ”.', 'Look quickly! Write the name on the door of the room: “mom”.'),
    after: V('Phòng của bố mẹ có biển tên rồi.', 'The room of Mom and Dad has its name plate.'),
  }) });
  add({ id: 'f_teach2', built: 7, family: ELDERS, step: teach({
    who: 'pigsy', next: 'f_fix',
    list: [
      { ch: '哥', word: '哥哥', only: PARTS.哥, say: V('Hai chữ 可 chồng lên nhau. Viết chữ ở dưới, xem ai tới: cao hơn, vậy là anh hay em?', 'Two 可, one on the other. Write the lower one and see who comes: taller, so older or younger?'), does: () => { put('ge', -2.4, -2.6, 'wave'); burst(-2.4, 1.6, -2.6, 20, GOLD); } },
      { ch: '弟', word: '弟弟', say: V('Sợi dây quấn theo thứ tự: ai đến sau?', 'A cord wound in order: who comes later?'), does: () => { put('di', -.9, -2.5, 'wave'); burst(-.9, 1.4, -2.5, 20, GOLD); } },
      { ch: '姐', word: '姐姐', only: PARTS.姐, say: V('女 có sẵn rồi. Viết phần bên phải, 且.', '女 is already there. Write the right side, 且.'), does: () => { put('jie', .9, -2.6, 'wave'); burst(.9, 1.6, -2.6, 20, GOLD); } },
      { ch: '妹', word: '妹妹', only: PARTS.妹, say: V('Cũng có 女. Viết phần bên phải, 未.', '女 here as well. Write the right side, 未.'), does: () => { put('mei', 2.4, -2.5, 'wave'); burst(2.4, 1.4, -2.5, 20, GOLD); } },
    ],
    after: V('Người lớn hơn: 哥哥 anh trai, 姐姐 chị gái. Người bé hơn: 弟弟 em trai, 妹妹 em gái.', 'The older ones: 哥哥 big brother, 姐姐 big sister. The younger ones: 弟弟 little brother, 妹妹 little sister.'),
  }) });
  add({ id: 'f_fix', built: 7, family: ELDERS, step: correct({
    next: 'f_plates', after: V('Bát Giới chịu rồi: “Phần nào cho nghĩa thì nghe phần ấy!”', 'Pigsy gives in: “Listen to the part with the meaning!”'),
    claims: [
      { ch: '妈', word: '妈妈', claim: V('“Chữ này là con ngựa cái của ta!” Mảnh nào cho thấy hắn sai?', '“This one is my mare!” Which part shows he is wrong?'), said: V('Có 女, vậy là một người phụ nữ: 妈妈!', 'There is 女, so it is a woman: 妈妈!'), signs: [sign('女', 'phụ nữ', 'woman'), sign('马', 'âm: mǎ', 'sound: mǎ', V('Bát Giới reo lên: “Thấy chưa, ngựa đó!” Mảnh này chỉ cho âm, lại còn giúp hắn cãi.', 'Pigsy cheers: “See? A horse!” This part only gives the sound, and it helps his side.')), sign('父', 'cha', 'father', notIn('父', '妈'))] },
      { ch: '爸', word: '爸爸', claim: V('“Chữ này đọc là ba, vậy nó là số ba!” Mảnh nào cho thấy đó là một người trong nhà?', '“This one is said ba, like a sheep, so it is a sheep!” Which part shows that it is one of the family?'), said: V('父 là cha: 爸爸!', '父 is father: 爸爸!'), signs: [sign('父', 'cha', 'father'), sign('巴', 'âm: bā', 'sound: bā', V('Mảnh này chỉ cho âm “ba”, đúng ý hắn quá! Tìm mảnh cho nghĩa.', 'This part only gives the sound “ba”, just what he wants! Find the one with the meaning.')), sign('口', 'miệng', 'mouth', notIn('口', '爸'))] },
      { ch: '姐', word: '姐姐', claim: V('“Chữ này là anh trai, cao nhất nhà!” Mảnh nào cho thấy hắn sai?', '“This one is the big brother, the tallest of all!” Which part shows he is wrong?'), said: V('', ''), signs: [sign('女', 'phụ nữ', 'woman'), sign('且', 'âm: qiě', 'sound: qiě', V('Mảnh này chỉ gợi âm “jiě”, không nói là trai hay gái.', 'This part only hints at the sound “jiě”. It does not say boy or girl.')), sign('亻', 'người', 'person', notIn('亻', '姐'))] },
    ],
  }) });
  const KIDS: Kin[] = ['ge', 'di', 'jie', 'mei'];
  add({ id: 'f_plates', built: 7, family: ELDERS, step: mend({
    who: 'sandy', words: ['哥哥', '弟弟', '姐姐', '妹妹'], only: { 哥: PARTS.哥, 姐: PARTS.姐, 妹: PARTS.妹 }, next: 'f_teach3',
    holes: [{ hz: '哥', at: 0, caption: V('anh trai', 'big brother'), line: '哥哥' }, { hz: '弟', at: 0, caption: V('em trai', 'little brother'), line: '弟弟' }, { hz: '姐', at: 0, caption: V('chị gái', 'big sister'), line: '姐姐' }, { hz: '妹', at: 0, caption: V('em gái', 'little sister'), line: '妹妹' }],
    say: at => [V('Bốn anh chị em cần biển tên, mà biển nào cũng bị gặm! “Anh trai” mất nửa dưới: giống hệt nửa trên.', 'The four children need name plates, and every plate was chewed! “Big brother” lost its lower half: the same as the upper.'), V('“Em trai” mất cả chữ: sợi dây quấn quanh cái cọc.', '“Little brother” is gone altogether: the cord around the stake.'), V('“Chị gái” mất phần bên phải, phần cho âm.', '“Big sister” lost its right side, the part with the sound.'), V('“Em gái” cũng mất phần bên phải. Khác với chị ở đó!', '“Little sister” lost its right side too. That is where she differs!')][at],
    onWhole: at => home([...ELDERS, ...KIDS.slice(0, at + 1)], 'cheer'), after: V('Cả sáu người đã dọn vào. Nhà ồn như cái chợ!', 'All six have moved in. The house is as loud as a market!'),
  }) });
  add({ id: 'f_teach3', built: 7, family: ALL, step: teach({
    who: 'tripitaka', next: 'f_hunt',
    list: [
      { ch: '爱', word: '爱', only: PARTS.爱, say: V('Viết người bạn 友 ở dưới, rồi nhìn cả nhà.', 'Write the friend 友 at the bottom, then look at the family.'), does: () => { home(ALL, 'cheer'); burst(0, 3, -4, 60, [0xff6f91, 0xffc1d0, 0xffffff], 6); } },
      { ch: '谢', word: '谢谢', only: PARTS.谢, say: V('Bát Giới được cho một cái bánh bao. Phải nói gì đây? Viết phần lời nói 讠.', 'Pigsy is given a bun. What must he say? Write the part for speech, 讠.'), does: () => { settle(); pigsy = { x: 0, z: -2.2, r: 0, does: 'eat' }; } },
      { ch: '是', word: '是', only: PARTS.是, say: V('Mặt trời ở trên, ai cũng thấy rõ. Viết 日.', 'The sun above, plain for all to see. Write 日.'), does: () => { put('ba', 1.4, -2.4, 'wave'); big = { ch: '是', x: 0, y: 3, z: -2.6, size: 1.5 }; } },
    ],
    after: V('爱 là yêu. 谢谢 là cảm ơn. 是 là “là”: 他是爸爸, ông ấy là bố.', '爱 is to love. 谢谢 is thank you. 是 is “to be”: 他是爸爸, he is Dad.'),
  }) });
  add({ id: 'f_hunt', built: 7, family: ALL, step: {
    who: 'pigsy', next: 'f_signs', at: () => me, after: V('Bắt lại đủ cả rồi, không chữ nào bỏ nhà đi nữa!', 'All of them caught, and none will run away from home again!'),
    ...hunt({
      chars: ['爱', '谢', '是', '字', '好'], seek: ['谢', '爱', '是'], ring: { x: 0, z: .8, r: 4 },
      ask: ch => ({ 谢: V('Ồn quá, mấy chữ hoảng chạy khắp sân! Bắt chữ trong “cảm ơn”.', 'Such noise! The characters run all over the yard. Catch the one in “thank you”.'), 爱: V('Giờ bắt chữ “yêu”.', 'Now catch “love”.'), 是: V('Còn chữ “là” nữa!', 'And now “to be”!') })[ch]!,
      wrong: ch => ({ 爱: V('Nó ôm chầm lấy bạn: đây là 爱, yêu!', 'It gives you a big hug: this is 爱, love!'), 谢: V('Nó cúi đầu lia lịa: đây là 谢, cảm ơn!', 'It bows and bows: this is 谢, thanks!'), 是: V('Nó gật đầu: “Là ta, là ta!” Đây là 是.', 'It nods: “It is me, it is me!” This is 是.'), 字: V('Đứa trẻ thò đầu khỏi mái nhà: đây là 字, chữ.', 'The child looks out from under the roof: this is 字, character.'), 好: V('Nó giơ ngón cái: “Tốt lắm!” Đây là 好.', 'It gives you a thumbs-up: “Good!” This is 好.') })[ch]!,
      onCatch: ch => say(ch === '谢' ? '谢谢' : ch),
    }), words: ['谢谢', '爱', '是'],
  } });
  const small = V('Nhìn cỡ người: bé hơn thì là em.', 'Look at the size: the smaller one is the younger one.');
  add({ id: 'f_signs', built: 7, step: impostor({
    who: 'sandy', words: ['妈妈', '爸爸', '哥哥', '弟弟', '姐姐', '妹妹'], next: 'f_lie', say: V('Chụp ảnh gia đình! Nhưng có người đứng nhầm biển tên. Đi tới biển sai.', 'Family picture! But someone stands under the wrong name. Walk to the wrong sign.'),
    after: V('Ai về đúng tên nấy. Giữ nguyên, cười lên nào!', 'Everyone has the right name. Hold it, and smile!'),
    rounds: [
      { said: V('Đúng! Bé hơn là em gái: 妹妹. Lượt nữa!', 'Right! The smaller one is the little sister: 妹妹. Again!'), stands: [{ hz: '妈妈', under: one('ma'), no: V('Mẹ chỉ vào 女 trong biển tên: “Mẹ đây mà!” 妈妈 đúng rồi.', 'Mom points at 女 in her name: “It is me!” 妈妈 is right.') }, { hz: '爸爸', under: one('ba'), no: V('Bố gõ vào chữ 父: “Bố đây!” 爸爸 đúng rồi.', 'Dad knocks on 父: “It is me!” 爸爸 is right.') }, { hz: '姐姐', under: one('mei'), lies: true, truth: '妹妹' }] },
      { said: V('Đúng! Bé hơn là em trai: 弟弟. Lượt cuối!', 'Right! The smaller one is the little brother: 弟弟. Last round!'), stands: [{ hz: '哥哥', under: one('di'), lies: true, truth: '弟弟' }, { hz: '妹妹', under: one('mei'), no: V(`Cô bé kiễng chân: “妹妹 là em mà!” ${small.vi}`, `She stands on tiptoe: “妹妹 is me!” ${small.en}`) }, { hz: '姐姐', under: one('jie'), no: V('Chị ấy hất bím tóc: “姐姐 là chị đây!”', 'She tosses her braids: “姐姐 is me!”') }] },
      { said: V('', ''), stands: [{ hz: '弟弟', under: one('di'), no: V(`Cậu bé hét to: “弟弟 là em!” ${small.vi}`, `He shouts: “弟弟 is me!” ${small.en}`) }, { hz: '哥哥', under: one('ge'), no: V('Anh ấy khoanh tay: “哥哥 là anh đây.”', 'He folds his arms: “哥哥 is me.”') }, { hz: '妈妈', under: one('ba'), lies: true, truth: '爸爸' }] },
    ],
  }) });
  add({ id: 'f_lie', built: 7, step: lies({
    words: ['是', '哥哥', '妹妹', '谢谢', '爱', '弟弟'], next: 'f_mend', say: V('Bát Giới khoe nhà mới với khách. Nhìn, rồi nghe hắn nói. Hợp với cảnh thì tới 对, không hợp thì tới 不对.', 'Pigsy shows his new home to a guest. Look, then hear what he says. If it fits what you see, walk to 对. If not, walk to 不对.'),
    after: V('Ông bố có râu mà hắn gọi là em trai! Hết đường nói dối.', 'He called a dad with a moustache his little brother! No more lies for him.'),
    rounds: [
      { line: lineOf('he_brother'), honest: true, words: ['是', '哥哥'], no: V('Áo xanh lá, tóc búi: đúng là 哥哥, anh trai của cả nhà. Lần này Bát Giới nói thật.', 'Green coat, hair tied up: he is 哥哥, the big brother of the family. This time Pigsy told the truth.'), scene: () => put('ge', .85, .1) },
      { line: lineOf('she_little'), honest: false, words: ['是', '妹妹'], no: V('Mẹ véo tai Bát Giới: “Ai là em gái ngươi?” 妹妹 là em gái.', 'Mom pinches Pigsy’s ear: “Whose little sister?” 妹妹 is a little sister.'), scene: () => put('ma', .85, .1) },
      { line: lineOf('thanks_ma'), honest: true, words: ['谢谢'], no: V('Mẹ vừa cho hắn bánh, và hắn cảm ơn mẹ: 谢谢妈妈. Hiếm khi hắn ngoan thế!', 'Mom just gave him a bun, and he thanks her: 谢谢妈妈. He is rarely this polite!'), scene: () => { pigsy!.does = 'eat'; put('ma', .95, .1, 'wave'); } },
      { line: lineOf('love_buns'), honest: true, words: ['爱'], no: V('Hắn ôm cái bánh, mắt long lanh: “Thật mà!” 我爱包子 là “ta yêu bánh bao”.', 'He hugs the bun with shining eyes: “It is true!” 我爱包子 is “I love steamed buns”.'), scene: () => { pigsy = { x: 0, z: .2, r: 0, does: 'eat' }; } },
      { line: lineOf('he_little'), honest: false, words: ['是', '弟弟'], no: V('Bố vuốt râu: “Em trai nào có râu thế này?” 弟弟 là em trai.', 'Dad strokes his moustache: “What little brother has one of these?” 弟弟 is a little brother.'), scene: () => put('ba', .85, .1) },
    ],
  }) });
  add({ id: 'f_mend', built: 7, family: ALL, step: mend({
    who: 'villager', words: ['爱', '谢谢', '是'], only: { 爱: PARTS.爱, 谢: PARTS.谢, 是: PARTS.是 }, next: 'f_end',
    holes: [{ hz: '我爱妈妈', at: 1, caption: V('Con yêu mẹ.', 'I love Mom.'), line: lineOf('love_ma') }, { hz: '谢谢爸爸', at: 0, caption: V('Con cảm ơn bố.', 'Thank you, Dad.'), line: lineOf('thanks_ba') }, { hz: '她是我姐姐', at: 1, caption: V('Chị ấy là chị gái tôi.', 'She is my older sister.'), line: lineOf('she_sister') }],
    say: at => [V('Ba tấm thiệp dán trước cửa, tấm nào cũng bị cắn. Tấm này thiếu “yêu”: viết phần dưới, người bạn.', 'Three cards on the door, each with a bite gone. This one lost “love”: write the lower part, the friend.'), V('Tấm này thiếu “cảm ơn”. Viết phần lời nói ở bên trái.', 'This one lost “thank”. Write the part for speech on the left.'), V('Tấm này thiếu “là”. Viết phần trên, mặt trời.', 'This one lost “is”. Write the upper part, the sun.')][at],
    after: V('Ba tấm thiệp lành lặn. Bát Giới giả vờ bụi bay vào mắt...', 'Three cards made whole. Pigsy says there is dust in his eye...'), done: () => home(ALL, 'cheer'),
  }) });
  add({ id: 'f_end', built: 7, family: ALL, step: {
    who: 'pigsy', say: V('“Gia đình đi mượn, mà vui như thật.” Mười bảy chữ có nhà rồi. Mai quay lại nhé: cổng làng sẽ hỏi thăm chúng!', '“A borrowed family, but the fun is real.” Seventeen words have a home. Come back tomorrow: the village gate will ask after them!'),
    card: () => wonCard([...CHAPTER1, ...CHAPTER2], g), read: true, enter: () => { place(0, 5); home(ALL, 'cheer'); pigsy = { x: 0, z: -3.4, r: 0, does: 'cheer' }; sfx.win(); },
    buttons: () => [{ text: V('Về làng', 'Back to the village'), key: 'Enter', press: () => { save.at.house = 'done'; leave(); } }],
  } });
  addSteps(Object.fromEntries(parts.map(p => [p.id, p.step])));
}

/** Goes in through door 三, to the step the player left. */
export function enterHouse(): void {
  if (!parts.length) build();
  setTitles({ place: V('Cửa 三: Nhà Bát Giới', 'Door 三: Pigsy’s House') });
  setHere({ tick, draw });
  Object.assign(g, { won: [], clean: 0, asked: 0 });
  const id = save.at.house;
  restoring = true;
  to(id && byId.has(id) ? id : 'h_intro');
}
