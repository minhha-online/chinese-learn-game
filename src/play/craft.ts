// Tests that more than one stage puts on: teaching, Impostor (T5), Lie Detector (T9), First Guess (T11), Name It (T13), and
// Order Rush and In the Dark (T7, T10). A stage gives its Craft: how its own world is emptied, and where the player stands.
import { say, sfx } from '../audio';
import { tune } from '../config';
import { book } from '../content/content';
import { shuffle } from '../game/math';
import { patience } from '../game/rush';
import { masked } from '../game/mask';
import type { Both } from '../game/types';
import { bar, setBar } from '../world/cloud';
import { burst, finger, putBoard } from '../world/scene';
import { pictureCard } from './cards';
import { T, V, deaf, me, nextRound, paint, q, rng, solved, step, type Focus, type Quest, type Step, type Target } from './play';

/** What a stage lends to its tests. later: does something after t seconds, unless the step is over. settle: puts the place back to how
 *  the step began. place: where the player stands. host: puts Pigsy where he speaks to a guest. */
export interface Craft { later: (t: number, f: () => void) => void; settle: () => void; place: (x: number, z: number) => void; host?: () => void; /** Shows a character large, with Pigsy beside it. */ large?: (ch: string) => void }

const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];
/** Seconds from the last stroke of a teaching step to its card. */
export const CARD_AFTER = 1.6;
/** The view of three things side by side. */
export const WIDE: Focus = { x: 0, y: 2, z: -1, d: 11.6, yaw: 0, pitch: .26, tall: { y: 1.6, d: 17 } };
/** The whole yard, so that nobody who runs about in it leaves the picture. */
export const YARD: Focus = { x: 0, y: 1.2, z: .8, d: 12.5, yaw: 0, pitch: .5, tall: { d: 21 } };
/** The player starts between two of the marks, so as not to stand in front of the middle one. */
export const start = (c: Craft, x = 1.55): void => { c.place(x, 4.8); q.look = 0; };
/** Three things in a row: from here the player stands in the gap between two of them. */
const BETWEEN = .92;

/** New words: ch is written once over a faint guide, the word is said, and the place answers. */
export interface Lesson { ch: string; word: string; id?: string; only?: number[]; say: Both; does: () => void }
export function teach(c: Craft, o: { who: Step['who']; list: Lesson[]; ids?: Record<string, string>; next: string; after: Both; view?: Partial<Focus>; enter?: () => void }): Step {
  const VIEW: Focus = { x: 0, y: 2, z: -2.4, d: 10.5, side: .2, yaw: 0, pitch: .12, tall: { y: 1.4, d: 13 }, ...o.view }, words = [...new Set(o.list.map(l => l.word))], many = words.length > 3;
  const entry = (w: string) => o.ids?.[w] ? book.byId.get(o.ids[w])! : book.get(w);
  return {
    who: o.who, teach: true, words, ids: o.ids, next: o.next, focus: () => VIEW, aside: true, at: () => me,
    enter: () => { c.place(5.2, 2.4); o.enter?.(); }, say: () => q.done ? o.after : o.list[q.pad!.at].say,
    pad: {
      text: o.list.map(l => l.ch).join(''), rounds: ['trace'], only: Object.fromEntries(o.list.filter(l => l.only).map(l => [l.ch, l.only!])), splash: () => ({ x: 0, z: -2 }),
      onStroke: part => { const l = o.list[Math.round(part * o.list.length) - 1]; say(l.word, false, l.id ?? o.ids?.[l.word]); l.does(); },
    },
    card: () => pictureCard(words, {}, o.ids), cardAfter: CARD_AFTER,
    buttons: () => q.done ? words.map((w, i) => { const py = entry(w).pinyin; return { text: many ? V(`♪ ${py}`, `♪ ${py}`) : V(`Nghe “${py}”`, `Hear “${py}”`), key: String(i + 1), press: () => say(w, false, o.ids?.[w]) }; }) : [],
  };
}

/** One stand: a sign and what is under it. lies: the sign does not fit; truth: the one that does. no: what an honest one answers. words: what a wrong choice of it mixes up, the sign itself if left out. */
export interface Stand { hz: string; under: (x: number, z: number) => void; lies?: boolean; truth?: string; no?: Both; words?: string[] }
/** Impostor (T5): of three signs, one hangs over the wrong thing. */
export function impostor(c: Craft, o: { who: Step['who']; words: string[]; ids?: Record<string, string>; rounds: { stands: Stand[]; said: Both }[]; next: string; say: Both; after: Both }): Step {
  let r = 0, order: Stand[] = [], still = false;
  const X = (i: number): number => (i - 1) * 3.1, Z = .1;
  const lay = (): void => { c.settle(); order = shuffle(o.rounds[r].stands, rng); order.forEach((s, i) => { putBoard(i, { hz: s.hz }, X(i), Z - 1, X(i), 9, 1.35); s.under(X(i), Z); }); };
  const target = (s: Stand, i: number): Target => {
    const at = { x: X(i), z: Z + .5, reach: 1.2, y: 5.2, id: `s${i}`, button: V('Biển này sai', 'This sign lies'), words: s.words ?? (s.lies && s.truth ? [s.hz, s.truth] : [s.hz]) };
    if (!s.lies) return { ...at, no: s.no! };
    return { ...at, act: () => {
      if (s.truth) putBoard(i, { hz: s.truth }, X(i), Z - 1, X(i), 9, 1.35); burst(X(i), 3, Z - 1, 30, GOLD);
      if (r === o.rounds.length - 1) { solved(s.truth ?? s.hz); return; }
      still = true; nextRound(o.rounds[r].said); if (s.truth) say(s.truth, false, o.ids?.[s.truth]); q.t = -2;
      c.later(2, () => { still = false; r++; lay(); start(c, BETWEEN); });
    } };
  };
  return {
    who: o.who, kind: 'T5', words: o.words, ids: o.ids, next: o.next, say: o.say, after: o.after, apart: true, at: () => ({ x: 0, z: 0 }), watch: () => ({ ...WIDE, y: 2.2, pitch: .2 }),
    enter: () => { r = 0; still = false; start(c, BETWEEN); lay(); }, go: () => still ? [] : order.map(target),
  };
}

/** spots: who or what stands there. no: what a wrong guess gets. */
export interface Guess { word: string; say: Both; spots: { put: (x: number, z: number) => void; no?: Both; button: Both }[]; said: Both }
/** First Guess (T11): a word nobody taught, made of parts the player knows. */
export function guess(c: Craft, o: { who: Step['who']; list: Guess[]; next: string; after: Both }): Step {
  let r = 0, order: Guess['spots'] = [], still = false;
  const X = (i: number): number => (i - 1) * 3.1, Z = .1;
  const lay = (): void => { c.settle(); const n = o.list[r]; putBoard(0, { hz: n.word }, 0, -2.4, 0, 9, 2.1); order = shuffle(n.spots, rng); order.forEach((s, i) => s.put(X(i), Z)); };
  const target = (s: Guess['spots'][number], i: number): Target => {
    const n = o.list[r], at = { x: X(i), z: Z + .6, reach: 1.2, y: 3.1, id: `g${i}`, words: [n.word], button: s.button };
    if (s.no) return { ...at, no: s.no };
    return { ...at, act: () => {
      burst(X(i), 1.6, Z, 34, GOLD); if (r === o.list.length - 1) { solved(n.word); return; }
      still = true; nextRound(n.said); say(n.word); q.t = -2.4; c.later(2.4, () => { still = false; r++; lay(); start(c, BETWEEN); });
    } };
  };
  return {
    who: o.who, kind: 'T11', guess: true, words: o.list.map(n => n.word), next: o.next, after: o.after, apart: true, at: () => ({ x: 0, z: 0 }), say: () => o.list[r].say, watch: () => ({ ...WIDE, y: 2.3, pitch: .2 }),
    enter: () => { r = 0; still = false; start(c, BETWEEN); lay(); }, go: () => still ? [] : order.map(target),
  };
}

export interface Told { line: string; honest: boolean; words: string[]; no: Both; scene: () => void; /** What is going on in this round, when the picture alone does not tell. */ say?: Both }
/** Lie Detector (T9): Pigsy speaks of what stands beside him, or of himself. plain: the buttons do not say what 对 and 不对 mean. */
export function lies(c: Craft, o: { who?: Step['who']; plain?: boolean; words: string[]; ids?: Record<string, string>; rounds: Told[]; next: string; say: Both; after: Both }): Step {
  let r = 0; const X = 3.4, Z = .2;
  const lay = (): void => { c.settle(); c.host?.(); o.rounds[r].scene(); };
  const answer = (yes: boolean): Partial<Target> => { const n = o.rounds[r]; return yes !== n.honest ? { no: n.no, words: n.words } : { words: n.words, act: () => { if (r === o.rounds.length - 1) { solved(n.line); return; } r++; nextRound(V('Đúng! Lại nhìn, lại nghe.', 'Right! Look and listen again.')); start(c, 0); lay(); } }; };
  return {
    who: o.who ?? 'pigsy', kind: 'T9', words: o.words, ids: o.ids, hear: true, ears: true, get line() { return o.rounds[r]?.line; }, next: o.next, say: () => o.rounds[r]?.say ?? o.say, after: o.after, apart: true, at: () => ({ x: 0, z: 0 }), watch: () => ({ ...WIDE, y: 1.6, pitch: .4, d: 11.4 }),
    enter: () => { r = 0; start(c, 0); putBoard(0, { hz: '对' }, -X, Z, 0, 6); putBoard(1, { hz: '不对' }, X, Z, 0, 6); lay(); },
    go: () => [{ x: -X, z: Z, reach: 1.35, y: 3.4, id: 'yes', button: o.plain ? V('Chọn tấm này', 'Choose this one') : V('Đúng: nói thật', 'Right: it is true'), ...answer(true) }, { x: X, z: Z, reach: 1.35, y: 3.4, id: 'no', button: o.plain ? V('Chọn tấm này', 'Choose this one') : V('Sai: nói dối', 'Wrong: it is a lie'), ...answer(false) }],
  };
}

/** claim: what Pigsy says of a word. proof: the part that shows he is wrong. */
export interface Claim { ch: string; word: string; claim: Both; signs: { hz: string; caption: Both; no?: Both }[]; said: Both }
/** Correct Pigsy (T14): the character stands large, and the player walks to the part of it that proves him wrong. */
export function correct(c: Craft, o: { claims: Claim[]; next: string; after: Both }): Step {
  let r = 0, order: Claim['signs'] = [], still = false;
  const X = (i: number): number => (i - 1) * 3, Z = .2;
  const lay = (): void => { const n = o.claims[r]; c.large?.(n.ch); order = shuffle(n.signs, rng); order.forEach((s, i) => putBoard(i, { hz: s.hz, caption: T(s.caption) }, X(i), Z - .6, X(i), 9)); };
  const target = (s: Claim['signs'][number], i: number): Target => {
    const n = o.claims[r], at = { x: X(i), z: Z + .4, reach: 1.2, y: 3.6, id: s.hz, words: [n.word], button: V('Đây là bằng chứng', 'Here is the proof') };
    if (s.no) return { ...at, no: s.no };
    return { ...at, act: () => {
      burst(X(i), 2, Z, 30, GOLD); if (r === o.claims.length - 1) { solved(n.word); return; }
      still = true; nextRound(n.said); say(n.word); q.t = -2.4; c.later(2.4, () => { still = false; r++; lay(); start(c); });
    } };
  };
  return {
    who: 'pigsy', kind: 'T14', words: o.claims.map(n => n.word), next: o.next, after: o.after, apart: true, at: () => ({ x: 0, z: 0 }), say: () => o.claims[r].claim, watch: () => ({ ...WIDE, y: 2.5, pitch: .16, d: 12, tall: { y: 2, d: 17 } }),
    enter: () => { r = 0; still = false; start(c); lay(); }, go: () => still ? [] : order.map(target),
  };
}

/** put: brings the thing out. */
export interface Thing { word: string; put: (x: number, z: number) => void }
/** Name It (T13): things without a name stand there, and the player writes what each is called. hide: no name on a board shows a character of the next one. */
export function naming(c: Craft, o: { who: Step['who']; things: Thing[]; only?: Record<string, number[]>; next: string; say: (i: number) => Both; after: Both; hide?: boolean }): Step {
  const n = o.things.length, X = (i: number): number => (i - (n - 1) / 2) * 3.1, Z = -.4, cells = o.things.flatMap((t, i) => [...t.word].map((ch, k, l) => ({ ch, i, last: k === l.length - 1 })));
  return {
    who: o.who, kind: 'T13', words: o.things.map(t => t.word), next: o.next, aside: true, at: () => ({ x: 0, z: Z }),
    focus: () => q.done ? { x: 0, y: 2, z: Z, d: 11.6, side: .2, yaw: 0, pitch: .16, tall: { d: 13 } } : { x: X(cells[q.pad?.at ?? 0].i), y: 1.3, z: Z, d: 6, side: .2, yaw: 0, pitch: .24, tall: { d: 5.6 } },
    enter: () => { c.settle(); c.place(7.4, 1.6); o.things.forEach((t, i) => t.put(X(i), Z)); },
    say: () => q.done ? o.after : o.say(cells[q.pad!.at].i),
    pad: { text: cells.map(x => x.ch).join(''), rounds: ['blank'], only: o.only, splash: () => ({ x: X(cells[q.pad?.at ?? 0].i), z: Z }), onStroke: part => { const x = cells[Math.round(part * cells.length) - 1], t = o.things[x.i]; if (x.last) { for (let j = o.hide ? 0 : x.i; j <= x.i; j++) putBoard(j, { hz: masked(o.things[j].word, o.hide ? o.things[x.i + 1]?.word ?? '' : '') }, X(j), Z - 1.1, X(j), 9, 1.2); say(t.word); } } },
  };
}

export interface Spot { x: number; z: number; y?: number; button: Both }
/** One thing heard: need is the right spot, wrong what each other spot answers, win what happens at the right one. who: which of the folk speaks. */
export interface Heard { line: string; need: string; say?: Both; wrong: (id: string) => Both; miss?: (id: string) => void; win: () => void; next?: Both; words?: string[]; who?: number }
export interface Listening { who: Step['who']; kind: 'T7' | 'T10'; words: string[]; ids?: Record<string, string>; from: [number, number]; spots: Record<string, Spot>; rounds: () => Heard[]; next: string; say: Both; after: () => Both; watch: Focus; enter?: () => void; /** Where the customers stand. */ folk: readonly (readonly [number, number])[]; /** Puts the customers back between two orders. */ calm?: () => void; /** What happens when a customer has to call again. */ onLate?: () => void;
  /** In the dark, going to a thing for the first time only touches it: it makes its noise. The next time it is chosen. */ touch?: (id: string) => void }

/** The customer of Order Rush who is waiting. Belongs to one step only. */
let rush: { of: Quest; left: number; full: number; at: readonly [number, number]; late: number; held: boolean; onLate?: () => void } | null = null;
const waiting = (): typeof rush => rush?.of === q ? rush : null;
/** How often customers had to call again in this step. */
export const lateCalls = (): number => waiting()?.late ?? 0;
/** The same, as a sentence after the last order. */
export function onTime(n: number, text: Both): Both { const l = lateCalls(); return V(`${text.vi} ${l ? `Có ${l} lần khách phải gọi lại.` : `Cả ${n} khách đều được phục vụ kịp lúc!`}`, `${text.en} ${l ? `Customers had to call again ${l === 1 ? 'once' : `${l} times`}.` : `All ${n} customers were served in time!`}`); }

/** Order Rush (T7) and In the Dark (T10): a sentence is heard, and the player walks to what it asks for. */
export function byEar(c: Craft, o: Listening): Step {
  let r = 0, list: Heard[] = [], still = false; const known = new Set<string>();
  const call = (): void => {
    const h = list[r]; if (o.kind !== 'T7') return;
    const full = patience(r, { first: tune.rush_seconds, shorter: tune.rush_shorter, least: tune.rush_least }), at = o.folk[h.who ?? r % 4];
    rush = { of: q, left: full, full, at, late: lateCalls(), held: false, onLate: o.onLate };
    finger.visible = true; finger.position.set(at[0], 3.4, at[1]);
  };
  const target = ([id, s]: [string, Spot]): Target => {
    const h = list[r], at = { x: s.x, z: s.z, reach: 1.3, y: s.y ?? 2.6, id, words: h.words, button: s.button };
    if (o.touch && !known.has(id)) return { ...at, id: `?${id}`, poor: id !== h.need, button: V('Sờ thử xem', 'Touch it'), act: () => { known.add(id); o.touch!(id); paint(); } };
    if (id !== h.need) return { ...at, no: h.wrong(id), act: () => { h.miss?.(id); burst(s.x, 1.4, s.z, 16, GREY); q.t = -1.4; } };
    return { ...at, act: () => {
      h.win(); burst(s.x, 1.4, s.z, 26, GOLD);
      if (r === list.length - 1) { solved(); return; }
      r++; nextRound(h.next ?? V('Đúng rồi! Người tiếp theo.', 'Right! Who is next?')); q.t = -1.7; still = true; if (rush) rush.held = true;
      c.later(1.5, () => { still = false; o.calm?.(); c.place(...o.from); q.look = 0; call(); });
    } };
  };
  return {
    who: o.who, kind: o.kind, words: o.words, ids: o.ids, hear: true, ears: true, get line() { return list[r]?.line; }, next: o.next, get after() { return o.after(); }, apart: true, max: 4,
    at: () => me, say: () => list[r]?.say ?? o.say, watch: () => o.watch,
    enter: () => { r = 0; still = false; known.clear(); list = o.rounds(); rush = null; c.place(...o.from); q.look = 0; o.enter?.(); call(); },
    go: () => still ? [] : Object.entries(o.spots).map(target),
  };
}
/** One step of the waiting customer's clock. */
export function tickEar(dt: number): void {
  const w = waiting(); if (!w || w.held || q.done || deaf() || q.t <= 0) return;
  if ((w.left -= dt) <= 0) { w.late++; w.left = w.full; const zh = step().line; if (zh) say(zh, false, step().ids?.[zh]); sfx.thud(); w.onLate?.(); }
}
/** Shows how long the customer still waits. */
export function drawEar(t: number): void { const w = waiting(); if (w && !q.done) { setBar(w.at[0], 2.75, w.at[1], w.left / w.full); finger.position.y = 3.4 + Math.sin(t * 5) * .15; } else bar.visible = false; }
