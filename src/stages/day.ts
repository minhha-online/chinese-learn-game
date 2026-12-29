// Stage 6, The Stuck Day: the village behind door 六 (design/land-1-spec.md, design/land-1-plan.md Session 6).
// The Word-Eater ate 明天, so the same day comes back again and again. Writing 早 or 晚 moves the sun, and everyone lives by the hour
// (src/game/day.ts). When the day ends it snaps back to morning, and only what the player knows stays.
import { pluck, say, sfx, talk } from '../audio';
import { tune } from '../config';
import { about, lineOf } from '../content/content';
import { DAWN, NIGHT, ROUTINES, STOP, VISITS, digits, doesAt, serves, toStop, windowOf, type Folk } from '../game/day';
import { clamp } from '../game/math';
import type { Both } from '../game/types';
import { PARTS, pictureCard, wonCard } from '../play/cards';
import * as shared from '../play/craft';
import { CARD_AFTER, WIDE, type Craft, type Lesson, type Spot, type Stand } from '../play/craft';
import { setHere } from '../play/here';
import { mend } from '../play/mend';
import { standAt } from '../play/move';
import { order as errands } from '../play/order';
import { setTitles } from '../play/panel';
import { T, V, addSteps, g, me, missed, nextRound, openSheet, paint, q, save, solved, store, to, type Focus, type Step, type Target } from '../play/play';
import { BRIDGE, GONG, LAMPS, ROOMS, STUCK, clearDay, dayPlace, people, things, type Carried, type Day, type Mood, type Row, type Thing } from '../world/day';
import { burst, cast, clearProps, putBoard, showPlace } from '../world/scene';
import { EAR_GAGS, LINK1, LINK3, MORNING, PIGSY_WISHES, linkGag, orderHour, pigsyDoes, pigsyGag, visitSays, type ClockId } from './day_says';

/** The words of the two chapters. */
export const CHAPTER1 = ['早', '晚', '起床', '睡觉', '早上', '中午', '晚上', '点', '早饭', '午饭', '晚饭'], CHAPTER2 = ['上午', '下午', '半', '现在', '上班', '下班', '忙', '来', '去', '昨天', '今天', '明天'];
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];

// ---- The village now ------------------------------------------------------------------------------------------------
/** What the player is after, floating over the one who has it: the chain can be followed without the words of the panel. */
let prize: { k: Carried | 'glass'; x: number; y: number; z: number } | null = null;
let goal: Day = { ...STUCK }, now: Day = { ...STUCK }, inside = false, restoring = false, carded = false, waiting: { t: number; f: () => void }[] = [], onTick: ((dt: number) => void) | null = null;
const later = (t: number, f: () => void): void => { waiting.push({ t, f }); };
/** Hours the sun travels in a second when nobody has to stop it. */
let pace = 9;

function tick(dt: number): void {
  for (const w of waiting.slice()) if ((w.t -= dt) <= 0) { waiting.splice(waiting.indexOf(w), 1); w.f(); paint(); }
  onTick?.(dt);
  now.h += clamp(goal.h - now.h, -dt * pace, dt * pace); now.dark += clamp(goal.dark - now.dark, -dt * 1.5, dt * 1.5); now.rise += clamp(goal.rise - now.rise, -dt, dt / tune.sunrise_seconds);
  Object.assign(now, { life: goal.life, links: goal.links, town: goal.town, lamps: goal.lamps, names: goal.names, hand: goal.hand });
  if (q.done && q.pad && !carded && q.t >= CARD_AFTER) { carded = true; paint(); }
}
function draw(t: number): void {
  if (!inside) return;
  const held = now.hand; if (held) things.set(held, { x: me.x + (now.links > 1 ? -.62 : .62), z: me.z + .15, y: 1.75 + Math.sin(t * 2.4) * .07, r: t * .8, size: held === 'lantern' ? .6 : .85 }); if (held === 'fire' && now.links > 1) things.set('glass#1', { ...things.get('fire')!, size: .85 });
  if (prize && !q.done && !roam.rolling) things.set(prize.k, { x: prize.x, z: prize.z, y: prize.y + Math.sin(t * 2.4) * .1, r: Math.sin(t) * .5, size: 1.15 }); else if (prize && prize.k !== goal.hand) things.delete(prize.k);
  dayPlace().draw(now, t);
  if (people.pigsy && talk.t > 0) cast.pigsy.userData.j.head.rotation.x += Math.sin(t * 15) * .08;
}
const put = (k: Folk | 'pigsy', x: number, z: number, mood: Mood = '', r = 0, y = 0): void => { people[k] = { x, z, r, mood, y }; };
const show = (k: Thing, x: number, z: number, r = 0, y = 0, size = 1): void => { things.set(k, { x, z, r, y, size }); };
const settle = (): void => { clearDay(); };
const place = (x: number, z: number): void => { Object.assign(me, { x, z, r: Math.PI, goal: null }); };
/** The sun goes to an hour, there in about a second. */
const sunTo = (h: number): void => { pace = Math.max(5, Math.abs(h - now.h) / 1.1); goal.h = h; };
/** The hour changes at once, with nobody looking. */
const hourIs = (h: number): void => { goal.h = now.h = h; };
const craft: Craft = { later, settle, place, host: () => put('pigsy', -1.1, .3, 'wave', .15) };
const impostor = shared.impostor.bind(null, craft), guess = shared.guess.bind(null, craft), lies = shared.lies.bind(null, craft), order = errands.bind(null, craft), byEar = shared.byEar.bind(null, craft);
/** by: the character a word's card shows, when its first one was shown before. */
const teach = (o: Parameters<typeof shared.teach>[1] & { by?: Record<string, string> }): Step => { const words = [...new Set(o.list.map(l => l.word))]; return Object.assign(shared.teach(craft, o), { card: () => pictureCard(words, o.by) }); };

// ---- The steps ------------------------------------------------------------------------------------------------------
/** begin: how the village is when the step starts. tick: the step's own clock. */
interface Part { id: string; step: Step; begin?: Partial<Day>; tick?: (dt: number) => void }
const parts: Part[] = [], byId = new Map<string, Part>();
/** What a step adds to what is wrong grows with the misses: base is where the running round began. */
let base = 0;

function add(id: string, begin: Partial<Day>, step: Step, tick?: (dt: number) => void): void {
  const p: Part = { id, step, begin, tick }, { enter } = step;
  step.enter = () => {
    waiting = []; carded = false; base = 0; pace = 9; settle(); goal = { ...STUCK, ...p.begin }; onTick = p.tick ?? null; roam.on = false; prize = null;
    now = { ...goal };
    if (!inside || restoring) { inside = true; showPlace(dayPlace()); standAt(0, 6, Math.PI); }
    restoring = false; doorNotes(); notesOut();
    save.at.day = p.id; save.at.here = 'day'; store();
    enter?.();
  };
  parts.push(p); byId.set(id, p);
}

let goHome: () => void = () => {};
/** What happens when the player leaves the stuck day. */
export function onLeaveDay(f: () => void): void { goHome = f; }
function leave(): void { inside = false; onTick = null; clearDay(true); save.at.here = 'square'; store(); goHome(); }
const homeButton: Step['buttons'] = () => [{ text: V('Nghỉ, về làng', 'Rest, back to the village'), key: 'N', press: leave }];

/** Says which words of the step a slip on a longer text is about: 六点 for a tray of buns is a slip on 点, and on nothing else.
 *  names: what the target would blame, and the board that was chosen. */
function slipOn(about: (names: string[], chosen: string) => string[], s: Step): Step {
  const go = s.go!;
  s.go = () => go().map(t => t.words ? { ...t, words: about(t.words, t.id!) } : t);
  return s;
}

// ---- Notices, and help that comes back ------------------------------------------------------------------------------
/** The notices at the doors. glow: a line to light up. */
function doorNotes(glow?: string): void { for (const k of ['ma', 'ba', 'ge', 'jie', 'mei'] as const) dayPlace().notes[k].show(ROUTINES[k].notice.map(key => ({ zh: lineOf(key), glow: key === glow }))); }
const notesOut = (...list: ('ma' | 'ba' | 'ge' | 'jie' | 'mei')[]): void => { for (const [k, n] of Object.entries(dayPlace().notes)) n.visible = list.includes(k as 'ma'); };
/** The lines of a notice, as the panel quotes them. */
const quoted = (who: Folk): string => ROUTINES[who].notice.map(k => lineOf(k).replace('。', '')).join(' · ');
/** What a wrong answer adds: nothing the first time, the line and its sound the second, its meaning from the third on. */
const help = (n: number, key: string): Both => { const a = about(lineOf(key))!; return n < 2 ? V('', '') : V(` Gợi ý: ${lineOf(key)} (${a.py})${n > 2 ? ` ${a.mean.vi}` : ''}`, ` Hint: ${lineOf(key)} (${a.py})${n > 2 ? ` ${a.mean.en}` : ''}`); };
const both = (a: Both, b: Both): Both => V(a.vi + b.vi, a.en + b.en);

// ---- Writing from memory on something that is not a board ------------------------------------------------------------
/** cells: characters to write, each on thing i. on: what follows a character. */
interface Recall { who: Step['who']; kind: 'T12' | 'T13'; words: string[]; cells: { ch: string; i: number }[]; only?: Record<string, readonly number[]>; next: string; say: (i: number) => Both; after: Both; view: (i: number, done: boolean) => Focus; enter: () => void; on: (written: number, i: number, whole: boolean) => void; at?: (i: number) => { x: number; z: number } }
function recall(o: Recall): Step {
  const on = (): number => o.cells[q.pad?.at ?? 0].i;
  return {
    who: o.who, kind: o.kind, words: o.words, next: o.next, aside: true, at: () => o.at?.(on()) ?? { x: 0, z: 0 }, focus: () => o.view(on(), q.done),
    enter: () => { place(7.2, 1.6); o.enter(); }, say: () => q.done ? o.after : o.say(on()),
    pad: { text: o.cells.map(c => c.ch).join(''), rounds: ['blank'], only: o.only as Record<string, number[]>, splash: () => o.at?.(on()) ?? { x: 0, z: 0 }, onStroke: part => { const k = Math.round(part * o.cells.length), { i } = o.cells[k - 1]; o.on(k, i, o.cells[k]?.i !== i); } },
  };
}
/** What can be read on the big notice, for the checks. */
let legible = '';
/** A big notice with holes. A character still to be written is eaten on every line, so it can not be copied from another. rows: its lines; holes: where each line is bitten. hour: when that line happens. */
function mendNotice(o: { who: Step['who']; words: string[]; rows: { line: string; holes: number[]; cap: Both; hour: number; does: () => void }[]; next: string; say: (i: number) => Both; after: Both }): Step {
  const rows = o.rows.map(r => ({ ...r, zh: lineOf(r.line).replace('。', '') })), cells = rows.flatMap((r, i) => r.holes.map(k => ({ ch: [...r.zh][k], i, k }))), first = (ch: string): number => cells.findIndex(c => c.ch === ch);
  const only = Object.fromEntries(cells.filter(c => PARTS[c.ch]).map(c => [c.ch, PARTS[c.ch]]));
  const paintRows = (written: number): void => { const on = cells[written]?.i ?? -1; dayPlace().big.visible = true; dayPlace().big.position.set(0, 0, -.9); legible = ''; dayPlace().big.show(rows.map((r, i): Row => { const gone = [...r.zh].flatMap((ch, k) => cells.some((c, n) => n >= written && (c.i === i && c.k === k || c.ch === ch && first(ch) >= written)) ? [{ ch, k }] : []); legible += [...r.zh].filter((_, k) => !gone.some(c => c.k === k)).join(''); return { zh: r.zh, gone: gone.map(c => c.k), bits: Object.fromEntries(gone.filter(c => only[c.ch]).map(c => [c.k, only[c.ch]])), cap: T(r.cap), glow: i === on }; })); };
  return recall({
    who: o.who, kind: 'T12', words: o.words, cells, only, next: o.next, say: o.say, after: o.after, at: () => ({ x: 0, z: -.9 }),
    view: (_, done) => ({ x: 0, y: 2, z: -.9, d: done ? 12 : 7.4, side: .2, yaw: 0, pitch: .08, tall: { y: done ? 2 : 1.7, d: done ? 15 : 9 } }),
    enter: () => paintRows(0), on: (written, i, whole) => { paintRows(written); if (whole) { say(lineOf(rows[i].line)); sunTo(rows[i].hour); rows[i].does(); } },
  });
}

// ---- The sunstones -------------------------------------------------------------------------------------------------
type Way = 'early' | 'late';
/** Where the two stones stand now. */
const STONE: Record<Way, { x: number; z: number }> = { early: { x: -3.3, z: -.6 }, late: { x: 3.3, z: -.6 } };
const WORD: Record<Way, string> = { early: '早', late: '晚' };
const stonesOut = (early = -3.3, late = 3.3, z = -.6): void => { STONE.early.x = early; STONE.late.x = late; STONE.early.z = STONE.late.z = z; show('early', early, z, .12, 0, .95); show('late', late, z, -.12, 0, .95); };
const WRITE: Record<Way, Both> = { early: V('Viết “sớm”: mặt trời lùi', 'Write “early”: sun back'), late: V('Viết “muộn”: mặt trời tiến', 'Write “late”: sun on') };
/** Opens the sheet at a stone. faint: the character shows for a moment before its ink fades. */
const writeAt = (way: Way, faint: boolean, done: () => void): void => openSheet({ text: WORD[way], rounds: [faint ? 'fade' : 'blank'], only: { 晚: PARTS.晚 }, splash: () => STONE[way], done: () => { say(WORD[way]); burst(STONE[way].x, 1.8, STONE[way].z, 34, GOLD); done(); } });
const stoneTarget = (way: Way, o: Partial<Target>): Target => ({ ...STONE[way], z: STONE[way].z + .7, reach: 1.15, y: 3.1, id: way, button: WRITE[way], ...o });

/** Someone asks for something in Chinese, and the player writes 早 or 晚 at the right stone (T8). */
function askSun(o: { rounds: { who: Folk; hz: string; line: string; need: Way; good: Mood; bad: Both; said: Both }[]; next: string; say: (r: number) => Both; after: Both }): Step {
  let r = 0, still = false;
  const lay = (): void => { still = false; hourIs(12); clearProps(); settle(); stonesOut(); const n = o.rounds[r]; put(n.who, 0, .4); putBoard(0, { hz: n.hz }, 0, -1.3, 0, 9, 1.35); start(); say(lineOf(n.line)); };
  const start = (): void => { place(1.5, 4.8); q.look = 0; };
  const wrote = (way: Way): void => {
    const n = o.rounds[r]; still = true; sunTo(way === 'late' ? 21 : 6.5);
    if (way !== n.need) { put(n.who, 0, .4, 'sad'); missed(n.bad, undefined, [WORD[n.need], WORD[way]]); later(3, () => { lay(); }); return; }
    later(1.2, () => { put(n.who, 0, .4, n.good); if (r === o.rounds.length - 1) { solved(lineOf(n.line)); return; } nextRound(n.said); later(2.6, () => { r++; lay(); }); });
  };
  return {
    who: 'tripitaka', kind: 'T8', words: ['早', '晚'], next: o.next, after: o.after, apart: true, at: () => ({ x: 0, z: 0 }), say: () => o.say(r), max: 2,
    watch: () => ({ ...WIDE, y: 2.7, pitch: .17, d: 12.4, side: q.pad ? .2 : 0, tall: { y: 2.4, d: 17.5 } }), enter: () => { r = 0; lay(); },
    go: () => still || q.pad ? [] : (['early', 'late'] as Way[]).map(way => stoneTarget(way, { poor: way !== o.rounds[r].need, act: () => { place(1.9, 3.6); writeAt(way, r < 2, () => wrote(way)); } })),
  };
}

// ---- The free visit (dy_link2) ---------------------------------------------------------------------------------------
/** The two visits: tea to Big Brother, then his fire to Little Sister's bridge. rolling: -1 back, 1 on. tries: wrong visits of this one. */
const roam = { on: false, visit: 'fire' as 'fire' | 'glass', rolling: 0, wait: 0, tries: 0, lost: false };
/** The hour the clock shows: the hand comes a moment after goal.h, and the player stops what they see. */
const shown = (): number => clamp(toStop(now.h), DAWN, NIGHT);
/** A sure hour for the running visit: the middle of the time that person is there and awake. */
const wanted = (): number => { const w = windowOf(VISITS[roam.visit]); return w[w.length >> 1]; };
const PLAZA: Focus = { x: 0, y: 2.9, z: -1.7, d: 14.6, yaw: 0, pitch: .24, tall: { y: 1.4, d: 23.5 } }, TOWERS: Focus = { x: -1, y: 7.2, z: -10, d: 15, yaw: 0, pitch: -.04, tall: { y: 5.6, d: 21 } };
const NOTE_AT = { fire: { x: ROOMS.ge + 1.35, z: -3.1 }, glass: { x: BRIDGE.x - 1.7, z: BRIDGE.z + .5 } };
/** A slip that is about the hour and about no word: it counts for the round, and brings the help. */
function astray(text: Both, zh?: string): void { q.miss++; q.msg = text; q.hurt = 1; me.goal = null; sfx.bad(); if (zh) say(lineOf(zh)); paint(); }

function visits(next: string): Step {
  const key = (): string => roam.visit === 'fire' ? 'dy_n_ge2' : 'dy_n_mei1', who = (): 'ge' | 'mei' => VISITS[roam.visit].who as 'ge';
  /** Opens the sheet. The notice has 早 and 晚 on it, so it turns away while one is written. */
  const blank = (way: Way): void => { notesOut(); q.note = q.msg = null; writeAt(way, false, () => { notesOut(who()); roll(way); }); };
  const lay = (): void => { settle(); stonesOut(-2.9, -.2, -.5); prize = roam.visit === 'fire' ? { k: 'fire', x: ROOMS.ge, y: 3.7, z: -3 } : { k: 'glass', x: BRIDGE.x + .5, y: 3, z: BRIDGE.z - .3 }; if (roam.lost) show('tea', ROOMS.ma, -4.05, 0, .92); notesOut(who()); doorNotes(roam.tries > 1 ? key() : undefined); };
  const roll = (way: Way): void => { roam.rolling = way === 'late' ? 1 : -1; roam.wait = tune.sun_click; pace = STOP / tune.sun_click * 1.15; q.msg = null; q.note = null; paint(); };
  const stop = (h = shown()): void => { roam.rolling = 0; pace = 9; goal.h = h; q.msg = V(`Đồng hồ dừng lúc ${digits(goal.h)}.`, `The clock stops at ${digits(goal.h)}.`); sfx.tap(); paint(); };
  /** The day is over: it is morning again, and what was in the hand is back where it came from. */
  const snap = (): void => { roam.rolling = 0; hourIs(DAWN); pace = 9; if (goal.hand) { goal.hand = null; roam.lost = true; } lay(); place(0, 3.2); sfx.crow(); burst(0, 2, 0, 50, GREY, 6); q.msg = roam.visit === 'fire' ? V('Hết ngày! Mọi thứ nhảy về sáu giờ sáng, ấm trà cũng bay về quầy của mẹ. Chỉ những gì bạn biết là còn lại.', 'The day is over! Everything jumps back to six in the morning, and the teapot is back on Mum’s counter. Only what you know stays.') : V('Hết ngày! Mọi thứ nhảy về sáu giờ sáng, ngọn lửa bay về chỗ anh trai. Bát Giới chạy đi xin lại: việc bạn đã biết cách, cả bọn làm lại trong nháy mắt.', 'The day is over! Everything jumps back to six in the morning, and the fire is back with Big Brother. Pigsy runs to fetch it: what you already know, we redo in a wink.'); if (roam.visit === 'glass') { roam.lost = false; goal.hand = 'fire'; } paint(); };
  const meet = (): void => {
    const h = toStop(goal.h), says = visitSays(roam.visit, h);
    if (says) { roam.tries++; lay(); astray(both(says.text, help(roam.tries, key())), says.zh); return; }
    const at = who() === 'ge' ? { x: ROOMS.ge, z: -4 } : { x: BRIDGE.x, z: BRIDGE.z }; burst(at.x, 1.8, at.z, 50, GOLD);
    if (roam.visit === 'fire') { people.ge = { x: ROOMS.ge + .1, z: -4.3, mood: 'cheer' }; goal.hand = 'fire'; Object.assign(roam, { visit: 'glass', tries: 0 }); nextRound(V('Anh uống một hơi, tỉnh hẳn: “谢谢!” Lửa đây! Nhưng gió to quá, cần cái chụp đèn em gái đang giữ.', 'He drinks it in one go, wide awake: “谢谢!” Here is the fire! But it is windy: we need the lamp glass Little Sister has.')); say(lineOf('thanks')); later(2.2, () => { delete people.ge; lay(); }); return; }
    people.mei = { x: BRIDGE.x, z: BRIDGE.z - .2, y: .42, mood: 'cheer', r: -.5 }; goal.links = 2; solved(lineOf('dy_n_mei1'));
  };
  return {
    who: 'wukong', kind: 'T8', words: ['早', '晚'], next, apart: true, at: () => me, max: 5,
    after: V('Em đưa cái chụp đèn: lửa hết sợ gió rồi! Bạn đọc bảng, rồi bảo mặt trời đi đâu, nó đi đó.', 'She hands over the lamp glass: no wind can hurt the fire now! You read a notice, and the sun goes where you tell it.'),
    say: () => {
      if (roam.rolling) return V('Mặt trời đang lăn! Nhìn đồng hồ, tới đúng giờ thì bấm Dừng.', 'The sun is rolling! Watch the clock, and press Stop at the right hour.');
      if (q.pad) return q.pad.ch === '早' ? V('Kéo mặt trời lùi lại: viết “sớm”.', 'Pull the sun back: write “early”.') : V('Đẩy mặt trời đi tới: viết phần còn thiếu của “muộn”.', 'Push the sun on: write what is missing of “late”.');
      if (roam.lost) return V('Ấm trà về quầy của mẹ rồi. Tới lấy lại đi!', 'The teapot is back on Mum’s counter. Go and get it!');
      return roam.visit === 'fire' ? V('Mang trà cho anh trai để đổi lấy lửa. Anh gác đêm nên ngủ ngày! Đọc bảng ở cửa xem lúc nào anh thức, rồi viết lên đá để dời mặt trời.', 'Take the tea to Big Brother and trade it for fire. He keeps watch at night, so he sleeps by day! Read the notice at his door to see when he is up, then write on a stone to move the sun.')
        : V('Gặp em gái trên cầu để mượn chụp đèn. Em chỉ ở đó một lúc thôi: đọc bảng cạnh cầu, rồi dời mặt trời.', 'Meet Little Sister on the bridge and borrow the lamp glass. She is only there for a while: read the notice by the bridge, then move the sun.');
    },
    watch: () => roam.rolling ? TOWERS : q.pad ? { ...PLAZA, side: .2 } : q.done ? { ...PLAZA, x: 2.2, y: 1.3, z: -.6, d: 11.5, tall: { ...PLAZA.tall, d: 19 } } : PLAZA,
    enter: () => { Object.assign(roam, { on: true, visit: 'fire', rolling: 0, wait: 0, tries: 0, lost: false }); lay(); place(0, 3.2); q.look = 0; },
    go: () => {
      if (q.pad || roam.rolling || waiting.length) return [];
      const v = VISITS[roam.visit], ready = serves(v, toStop(goal.h)), fire = roam.visit === 'fire', out = fire && doesAt('ge', toStop(goal.h)) === 'work', later1 = wanted() > goal.h;
      const list: Target[] = [
        { ...(out ? { x: GONG.x + 1.1, z: GONG.z + 1 } : fire ? { x: ROOMS.ge - .5, z: -3.3 } : { x: BRIDGE.x - .2, z: BRIDGE.z + 1.1 }), reach: 1.05, y: 2.7, id: who(), button: fire ? V('Mời anh uống trà', 'Offer him the tea') : V('Gặp em gái', 'Meet Little Sister'), poor: !ready || roam.lost, act: () => { if (roam.lost) { q.msg = V('Tay không rồi! Ấm trà ở quầy của mẹ.', 'Empty hands! The teapot is on Mum’s counter.'); paint(); } else meet(); } },
        { ...NOTE_AT[roam.visit], reach: .95, y: 2.5, id: 'note', button: V('Đọc bảng', 'Read the notice'), poor: true, act: () => { const n = NOTE_AT[roam.visit]; q.note = { text: V(quoted(who()), quoted(who())), x: n.x, z: n.z, reach: 1.1 }; paint(); } },
        ...(['early', 'late'] as Way[]).map(way => stoneTarget(way, { poor: ready || roam.lost || (way === 'late') !== later1, act: () => { if (way === 'early' && goal.h <= DAWN) { q.msg = V('Mặt trời đang nằm trên núi rồi, không lùi được nữa.', 'The sun already sits on the hills. It can not go back any further.'); paint(); return; } place(way === 'late' ? 1.3 : -1.4, 2.4); blank(way); } })),
      ];
      if (roam.lost) list.push({ x: ROOMS.ma, z: -3.1, reach: 1.1, y: 2.7, id: 'tea', button: V('Cầm ấm trà', 'Take the teapot'), act: () => { roam.lost = false; goal.hand = 'tea'; q.msg = null; lay(); sfx.good(); paint(); } });
      return list;
    },
    buttons: () => roam.rolling ? [{ text: V('Dừng!', 'Stop!'), key: 'Enter', press: () => stop() }] : [],
    onSolved: () => { goal.town = true; },
    /** One step of the rolling sun. */
    ...{ roll: (dt: number): void => { if (!roam.rolling || (roam.wait -= dt) > 0) return; roam.wait += tune.sun_click; goal.h += roam.rolling * STOP; pluck(goal.h % 1 ? 520 : 390, .12, 'triangle', .2); if (goal.h > NIGHT) snap(); else if (goal.h <= DAWN) { stop(DAWN); q.msg = V('Mặt trời chạm núi: sáu giờ sáng.', 'The sun touches the hills: six in the morning.'); paint(); } } },
  } as Step & { roll: (dt: number) => void };
}

// ---- The whole stage -------------------------------------------------------------------------------------------------
const one = (k: Folk, mood: Mood = '', r = 0) => (x: number, z: number): void => put(k, x, z, mood, r);
const thing = (k: Thing, size = 1) => (x: number, z: number): void => show(k, x, z, 0, 0, size);
/** Asleep in a bed. */
const asleep = (k: Folk | 'pigsy', n = 0) => (x: number, z: number): void => { show(`bed#${n}`, x, z); put(k, x - .55, z, 'lie', 0, .56); };
/** Just up, stretching beside the bed. */
const rising = (k: Folk | 'pigsy', n = 5) => (x: number, z: number): void => { show(`bed#${n}`, x, z - .5); put(k, x, z + .45, 'up'); };
const under = (o: { thing: Thing; who?: Folk; mood?: Mood }) => (x: number, z: number): void => { show(o.thing, x, z); if (o.who) put(o.who, x, z + .75, o.mood); };

function build(): void {
  const mid = (f: (x: number, z: number) => void) => (): void => { settle(); f(0, -2); burst(0, 1.5, -2, 24, GOLD); };
  // ---- Chapter 1: early and late ---------------------------------------------------------------------------------------
  /** The bowl that breaks, and is whole again in the morning. */
  const loop = (): void => {
    settle(); show('bowl', 0, -.2); put('di', -1.9, .3, 'go', 1.4); hourIs(16);
    later(1.3, () => { settle(); show('shards', 0, -.2); put('di', -.9, .5, 'sad', 1.2); sfx.thud(); }); later(2.6, () => sunTo(23.4)); later(4.1, () => { hourIs(6.2); settle(); show('bowl', 0, -.2); put('di', -1.9, .3, 'up', .6); sfx.crow(); burst(0, 1.4, -.2, 26, GOLD); }); later(6.4, loop);
  };
  add('dy_intro', { h: 16 }, { who: 'sandy', say: V('Lạ chưa! Cái bát vừa vỡ tan, trời tối, rồi sáng ra nó lại lành nguyên. Hôm nào cũng y như hôm nào. Ngày ở làng này bị kẹt rồi! Muốn gỡ, trước hết phải học cách sống theo mặt trời ở đây.', 'How strange! The bowl breaks, night falls, and in the morning it is whole again. Every day is the same day. This village is stuck! To set it free, first we must learn to live by its sun.'), next: 'dy_teach1', read: true, buttons: homeButton, watch: () => ({ ...WIDE, y: 3, d: 13, pitch: .1, tall: { y: 2.6, d: 17 } }), at: () => ({ x: 0, z: 0 }), apart: true, enter: () => { place(3, 3.6); loop(); } });
  const SKY: Partial<Focus> = { y: 2.9, pitch: .06, d: 11.6, tall: { y: 2.2, d: 14 } };
  add('dy_teach1', { h: 12 }, teach({
    who: 'wukong', next: 'dy_sun', view: SKY, by: { 睡觉: '睡' },
    list: [
      { ch: '早', word: '早', say: V('Viết theo nét mờ, rồi nhìn mặt trời xem nó chạy đi đâu!', 'Write over the faint strokes, then see where the sun runs!'), does: () => { settle(); sunTo(6.6); show('dawn', 0, -2.4); sfx.crow(); } },
      { ch: '晚', word: '晚', only: PARTS.晚, say: V('Giờ viết chữ này. Mặt trời lại chạy nữa!', 'Now this one. Off it runs again!'), does: () => { settle(); sunTo(21); show('moon', 0, -2.4); } },
      { ch: '起', word: '起床', only: PARTS.起, say: V('Bố đang ngủ khò. Viết phần bên trái xem bố làm gì.', 'Dad is snoring. Write the left side and see what he does.'), does: () => { sunTo(6.6); mid(rising('ba'))(); sfx.crow(); } },
      { ch: '觉', word: '睡觉', only: PARTS.觉, say: V('睡 bạn biết rồi. Viết phần dưới của chữ đi cùng nó. Bố ơi?', '睡 you know. Write the lower part of the one that goes with it. Dad?'), does: () => { sunTo(21); mid(asleep('ba'))(); } },
    ],
    after: V('早 là sớm, 晚 là muộn. 起床 là thức dậy, 睡觉 là ngủ. Ở đây 觉 đọc là jiào.', '早 is early, 晚 is late. 起床 is to get up, 睡觉 is to sleep. Here 觉 is said jiào.'),
  }));
  add('dy_sun', { h: 12 }, askSun({
    next: 'dy_signs1',
    say: r => q.pad ? q.pad.ch === '早' ? V('Viết “sớm” để kéo mặt trời về buổi sớm. Mực sẽ bay mất, nhìn nhanh lên!', 'Write “early” to pull the sun back to the dawn. The ink will not stay, so look quickly!') : V('Viết phần còn thiếu của “muộn” để đẩy mặt trời xuống núi.', 'Write what is missing of “late” to push the sun behind the hills.')
      : r ? V('Bảng viết gì? Người ấy muốn sáng sớm hay tối muộn? Tới đúng hòn đá.', 'What does the sign say? Early morning, or late evening? Go to the right stone.') : V('Hai hòn đá điều khiển mặt trời: bên có gà là “sớm”, bên có trăng là “muộn”. Em trai muốn gì? Đọc bảng của em, rồi tới đúng hòn đá.', 'Two stones move the sun: the one with the rooster is “early”, the one with the moon is “late”. What does Little Brother want? Read his sign, then walk to the right stone.'),
    rounds: [
      { who: 'di', hz: '我要睡觉', line: 'dy_want_sleep', need: 'late', good: 'nap', said: V('Trăng lên, em ngủ khì. Mà kìa, ngày lại nhảy về trưa!', 'Up comes the moon, and he is asleep. But look, the day jumps back to noon!'), bad: V('Mặt trời chiếu thẳng vào mắt, gà gáy váng tai. Em muốn 睡觉, ngủ cơ mà!', 'The sun shines right in his eyes, and the rooster crows in his ear. He wants to 睡觉, to sleep!') },
      { who: 'jie', hz: '我要起床', line: 'dy_want_up', need: 'early', good: 'up', said: V('Nắng sớm! Chị vươn vai. Người tiếp theo.', 'Early light! She stretches. Who is next?'), bad: V('Trời tối om, chị dụi mắt: “Dậy giờ này sao?” Chị muốn 起床, thức dậy.', 'It is pitch dark. She rubs her eyes: “Get up now?” She wants to 起床, to get up.') },
      { who: 'ba', hz: '我要起床', line: 'dy_want_up', need: 'early', good: 'up', said: V('Bố dậy cùng gà! Người cuối.', 'Up with the rooster! One more.'), bad: V('Trăng lên mất rồi! Bố muốn 起床, thức dậy cơ.', 'There comes the moon! He wants to 起床, to get up.') },
      { who: 'ma', hz: '我要睡觉', line: 'dy_want_sleep', need: 'late', good: 'nap', said: V('', ''), bad: V('Sáng trưng thế này, mẹ ngủ sao được! 睡觉 là ngủ.', 'So bright! How can she sleep now? 睡觉 is to sleep.') },
    ],
    after: V('早 thì mặt trời lùi, 晚 thì mặt trời tiến. Mặt trời nghe lời bạn rồi!', '早 and the sun goes back, 晚 and it goes on. The sun does what you write!'),
  }));
  const SNORE = V('Khò khò khò! Người ta ngáy còn to hơn. 睡觉, ngủ thật mà.', 'Zzzz! The snoring gets louder. 睡觉: really asleep.'), STRETCH = V('Người ấy vươn vai kêu răng rắc: “Dậy rồi đây!” 起床 đúng rồi.', 'Crack go the bones in a great stretch: “I am up!” 起床 is right.');
  const COCK = V('Ò ó o! Gà gáy, mặt trời ló lên. 早 là sớm, đúng rồi.', 'Cock-a-doodle-doo! The sun peeps out. 早 is early, so it is right.'), LUNE = V('Trăng nháy mắt với bạn. 晚 là muộn, đúng rồi.', 'The moon winks at you. 晚 is late, so it is right.');
  add('dy_signs1', { h: 10 }, impostor({
    who: 'sandy', words: ['早', '晚', '起床', '睡觉'], next: 'dy_teach2', say: V('Quỷ Nuốt Chữ tráo biển trong lúc mọi người ngủ! Tấm nào không khớp với cảnh ở dưới? Đi tới đó!', 'The Word-Eater swapped the signs while everyone slept! Which one does not fit what is under it? Walk there!'),
    after: V('Biển nào cảnh nấy!', 'Every sign in its place!'),
    rounds: [
      { said: V('Đúng! Người đó đang ngủ: 睡觉. Lượt nữa.', 'Right! That one is asleep: 睡觉. Once more.'), stands: [{ hz: '起床', under: asleep('ba', 1), lies: true, truth: '睡觉' }, { hz: '起床', under: rising('jie', 2), no: STRETCH }, { hz: '早', under: thing('dawn'), no: COCK }] },
      { said: V('Đúng! Gà gáy là lúc 早. Lượt cuối.', 'Right! The rooster crows when it is 早. Last one.'), stands: [{ hz: '晚', under: thing('dawn'), lies: true, truth: '早' }, { hz: '晚', under: thing('moon'), no: LUNE }, { hz: '睡觉', under: asleep('ge', 3), no: SNORE }] },
      { said: V('', ''), stands: [{ hz: '睡觉', under: rising('ma', 1), lies: true, truth: '起床' }, { hz: '睡觉', under: asleep('ba', 2), no: SNORE }, { hz: '晚', under: thing('moon'), no: LUNE }] },
    ],
  }));
  add('dy_teach2', { h: 9, life: true }, teach({
    who: 'pigsy', next: 'dy_lie1', view: SKY,
    list: [
      { ch: '早', word: '早上', say: V('Ngày có nhiều khúc. Viết lại chữ này, rồi thêm 上: khúc đầu tiên.', 'A day has many parts. Write this one again, then add 上: the first part.'), does: () => { settle(); sunTo(6.8); show('dawn', 0, -2.4); sfx.crow(); } },
      { ch: '中', word: '中午', say: V('Ở chính giữa ngày thì sao? Viết chữ “giữa”.', 'And right in the middle of the day? Write “middle”.'), does: () => { settle(); sunTo(12); show('noon', 0, -2.4); } },
      { ch: '午', word: '中午', say: V('Rồi viết giờ Ngọ. Nhìn bóng của mọi người ngắn lại kìa!', 'Then the hour of noon. See how short the shadows are!'), does: () => { burst(0, 2.4, -2.4, 30, GOLD); } },
      { ch: '晚', word: '晚上', only: PARTS.晚, say: V('Khúc cuối ngày: viết lại chữ này, rồi thêm 上.', 'The last part of the day: write this one again, then add 上.'), does: () => { settle(); sunTo(21); show('moon', 0, -2.4); } },
    ],
    after: V('早上 buổi sáng, 中午 buổi trưa, 晚上 buổi tối. 午 chính là giờ Ngọ!', '早上 morning, 中午 noon, 晚上 evening.'), by: { 早上: '早', 中午: '中', 晚上: '晚' },
  }));
  const at = (h: number, f: (x: number, z: number) => void) => (): void => { delete people.pigsy; hourIs(h); f(0, -.2); };
  add('dy_lie1', { h: 7 }, lies({
    words: ['早上', '中午', '晚上', '起床', '睡觉'], next: 'dy_teach3', say: V('Bát Giới kể chuyện nhà này. Nhìn trời, nhìn người, rồi nghe hắn nói. Khớp thì tới 对, sai chỗ nào thì tới 不对.', 'Pigsy tells tales about this family. Look at the sky and at the people, then listen. If it all fits, walk to 对. If anything is wrong, to 不对.'),
    after: V('Trời nào, việc nấy. Hắn hết đường bịa!', 'You know your sky, and who does what. No more tall tales!'),
    rounds: [
      { line: lineOf('dy_ma_up'), honest: true, words: ['早上', '起床'], no: V('Mặt trời còn thấp, mẹ đang vươn vai: 早上, 起床. Hắn nói thật!', 'The sun is low, and Mum is stretching: 早上, 起床. It is true!'), scene: at(6.8, rising('ma')) },
      { line: lineOf('dy_ma_noon'), honest: true, words: ['中午', '起床'], no: V('Mặt trời ngay trên đỉnh đầu, và mẹ vừa dậy thật. Hôm nay mẹ ngủ nướng: 中午起床!', 'The sun is right overhead, and Mum really has just got up. She slept in today: 中午起床!'), scene: at(12, rising('ma')) },
      { line: lineOf('dy_ba_noon'), honest: false, words: ['中午', '晚上'], no: V('Nhìn lên trời: trăng sao thế kia mà! 中午 là buổi trưa.', 'Look up: the moon and the stars! 中午 is noon.'), scene: at(21, asleep('ba')) },
      { line: lineOf('dy_ba_night'), honest: true, words: ['晚上', '睡觉'], no: V('Trăng lên, bố ngáy: 晚上, 睡觉. Lần này hắn nói thật!', 'The moon is up, and Dad snores: 晚上, 睡觉. True this time!'), scene: at(21.5, asleep('ba')) },
      { line: lineOf('dy_di_night'), honest: false, words: ['起床', '睡觉'], no: V('Đúng là buổi tối, nhưng em đang ngủ: 睡觉! 起床 là thức dậy.', 'It is evening, true, but he is asleep: 睡觉! 起床 is to get up.'), scene: at(21, asleep('di')) },
      { line: lineOf('dy_ba_night'), honest: false, words: ['晚上', '中午'], no: V('Nắng chói chang mà bảo buổi tối! Bố chỉ ngủ trưa thôi. 晚上 là buổi tối.', 'Evening, in this blazing sun? Dad is only taking a nap at noon. 晚上 is evening.'), scene: at(12, asleep('ba')) },
    ],
  }));
  add('dy_teach3', { h: 7, life: true }, teach({
    who: 'pigsy', next: 'dy_guess', by: { 早饭: '饭' },
    list: [
      { ch: '点', word: '点', say: V('Mấy giờ thì ăn? Viết chữ này, đồng hồ sẽ trả lời!', 'What time do we eat? Write this, and the clock will answer!'), does: () => { settle(); show('clock7', 0, -2); burst(0, 1.8, -2, 24, GOLD); [0, .28, .56].forEach(w => pluck(660, .5, 'sine', .3, w)); } },
      { ch: '饭', word: '早饭', say: V('Đây mới là chữ quan trọng nhất! Viết đi, bụng ta réo rồi.', 'This is the one that matters! Write it, my belly is growling.'), does: mid(thing('breakfast')) },
    ],
    after: V('点 là giờ: 七点, bảy giờ. 饭 là bữa cơm: 早饭, bữa sáng.', '点 is o’clock: 七点, seven o’clock. 饭 is a meal: 早饭, breakfast.'),
  }));
  const eater = (t: Thing, who: Folk) => (x: number, z: number): void => { show(t, x + .3, z - .1); put(who, x - .8, z + .75, 'eat', 1); };
  const FULL: Both[] = [V('Bữa này ăn dưới trăng, khuya rồi, đâu phải giờ Ngọ 午.', 'This meal is under the moon. That is late, not noon, 午!'), V('Mặt trời trên đỉnh đầu thế kia mà 晚 gì! Bữa này chưa tới tối.', 'The sun is overhead, so how can it be 晚? It is not late yet.')];
  add('dy_guess', { h: 10 }, guess({
    who: 'tripitaka', next: 'dy_order1', after: V('午饭 bữa trưa, 晚饭 bữa tối. Biết 早饭 là biết luôn cả hai!', '午饭 lunch, 晚饭 dinner. Know 早饭, and you know them both!'),
    list: [
      { word: '午饭', said: V('Đúng! 午 là giờ Ngọ: bữa trưa. Còn chữ này?', 'Right! 午 is noon: lunch. And this one?'), say: V('早饭 là bữa sáng. Vậy từ này là gì? Chưa ai dạy đâu. Ai đang ăn bữa đó? Đoán thử, sai cũng không sao!', '早饭 is breakfast. Then what is this? Nobody taught you. Who is having it? Take a guess, a wrong one costs nothing!'), spots: [
        { put: eater('lunch', 'ma'), button: V('Người ăn dưới mặt trời', 'The one under the high sun') }, { put: eater('dinner', 'ba'), button: V('Người ăn dưới trăng', 'The one under the moon'), no: FULL[0] }, { put: asleep('ge', 1), button: V('Người đang ngủ', 'The one asleep'), no: V('Khò khò... Trong mơ anh ấy cũng không 饭.', 'Zzz... There is no 饭 in his dream.') } ] },
      { word: '晚饭', said: V('', ''), say: V('Còn từ này? 晚 bạn biết rồi.', 'And this one? You know 晚.'), spots: [
        { put: eater('dinner', 'jie'), button: V('Người ăn dưới trăng', 'The one under the moon') }, { put: eater('lunch', 'ba'), button: V('Người ăn dưới mặt trời', 'The one under the high sun'), no: FULL[1] }, { put: asleep('ma', 1), button: V('Người đang ngủ', 'The one asleep'), no: V('Khò khò... Mẹ có ăn gì đâu.', 'Zzz... Mum is not eating at all.') } ] },
    ],
  }));
  /** Pigsy does what he is told, at the hour he is told. */
  const obey = (got: string[], right: boolean): void => {
    const { hour, act } = pigsyDoes(got); settle(); sunTo(hour);
    if (act === '起床') { show('bed', 0, -.5); put('pigsy', .2, .7, hour > 20 ? 'angry' : 'up'); if (hour > 20) show('post', .55, 1); } else if (act === '睡觉') asleep('pigsy')(0, .2); else { show('empty', 0, .9); put('pigsy', 0, -.15, 'eat'); }
    if (right) { sfx.good(); burst(0, 1.8, .2, 44, GOLD, 6); } else { sfx.thud(); burst(0, 1.6, .2, 30, GREY, 5); }
  };
  add('dy_order1', { h: 12 }, slipOn(names => names.map(w => w.replace('吃', '')), order({ whole: true,
    who: 'pigsy', words: ['早上', '中午', '晚上', '起床', '睡觉', '午饭'], next: 'dy_dark1', after: V('Dậy đúng giờ, ăn đúng bữa, ngủ đúng lúc. Bát Giới thành người mới!', 'Up on time, fed on time, asleep on time. Pigsy is a new pig!'),
    rounds: PIGSY_WISHES.map(w => ({ slots: MORNING, want: w.want, line: lineOf(w.line), say: w.say, said: w.said, does: obey, gag: pigsyGag(w) })),
  })));
  const EARS: Focus = { x: 0, y: 1.9, z: -.6, d: 12.2, yaw: 0, pitch: .24, tall: { y: 1.3, d: 19 } }, FROM: [number, number] = [0, 4.7], X4 = [-3.9, -1.3, 1.3, 3.9];
  const row = (list: [string, Both, (x: number, z: number) => void][], y = 2.9): { spots: Record<string, Spot>; lay: () => void } => ({ spots: Object.fromEntries(list.map(([id, button], i) => [id, { x: X4[i], z: .6, y, button }])), lay: () => list.forEach(([, , f], i) => f(X4[i], -.3)) });
  const D1 = row([['buns', V('Lấy bánh bao', 'Take the buns'), thing('buns7')], ['b', V('Ngồi vào bữa sáng', 'Sit down to breakfast'), thing('breakfast')], ['clock', V('Xem đồng hồ', 'Look at the clock'), thing('clock7')], ['d', V('Ngồi vào bữa tối', 'Sit down to dinner'), thing('dinner')]]);
  const BUMP: Record<string, Both> = { buns: V('Bạn thò tay vào khay bánh bao nóng hổi.', 'Your hand lands in a tray of hot buns.'), b: V('Bạn ngồi nhầm vào bữa sáng, gà gáy ngay bên tai.', 'You sit down to breakfast, and the rooster crows in your ear.'), clock: V('Boong! Đồng hồ đánh ngay bên tai.', 'Bong! The clock strikes right in your ear.'), d: V('Bạn thò tay vào bát canh tối.', 'You put your hand in the dinner soup.') };
  const heard = (line: string, need: string, words: string[], want: Both, win: () => void = () => {}): Parameters<typeof byEar>[0]['rounds'] extends () => (infer H)[] ? H : never => ({ line: lineOf(line), need, words, win, wrong: (id: string) => both(BUMP[id], want) });
  add('dy_dark1', { h: 21, dark: .72 }, byEar({
    who: 'tripitaka', kind: 'T10', words: ['点', '早饭', '晚饭'], from: FROM, next: 'dy_name', watch: EARS, folk: [], spots: D1.spots, calm: () => { settle(); D1.lay(); }, enter: D1.lay,
    say: V('Gió thổi tắt hết đèn! Chỉ còn dùng tai. Nghe câu nói (了 là “rồi”), rồi mò tới đúng thứ họ nhắc tới.', 'The wind blows out every light! Use your ears. Hear what they say (了 is “already”), and feel your way to what it is about.'),
    after: () => V('Tối om mà bạn vẫn tìm ra hết!', 'You found everything in the dark!'),
    rounds: () => [
      heard('dy_seven', 'clock', ['点'], V(' Họ nói 七点了: bảy giờ rồi.', ' They said 七点了: it is seven o’clock.')), heard('dy_eat_d', 'd', ['晚饭'], V(' Họ ăn 晚饭: bữa tối.', ' They are having 晚饭: dinner.')),
      heard('order_7buns', 'buns', ['点'], V(' Họ cần 七个: bảy cái, không phải bảy giờ!', ' They want 七个: seven of them, not seven o’clock!')), heard('dy_eat_b', 'b', ['早饭'], V(' Họ ăn 早饭: bữa sáng.', ' They are having 早饭: breakfast.')),
    ],
  }));
  // Three tables without a name. 饭 is written once; what differs is written each time.
  const MEALS: { word: string; k: Thing; h: number }[] = [{ word: '早饭', k: 'breakfast', h: 7 }, { word: '午饭', k: 'lunch', h: 12 }, { word: '晚饭', k: 'dinner', h: 19 }], TX = (i: number): number => (i - 1) * 3.1;
  const mealBoards = (written: number): void => { const n = [written >= 2 ? '早饭' : written >= 1 ? '早□' : '□□', written >= 3 ? '午饭' : written >= 2 ? '□饭' : '□□', written >= 4 ? '晚饭' : written >= 2 ? '□饭' : '□□']; n.forEach((hz, i) => putBoard(i, { hz }, TX(i), -1.6, TX(i), 9, 1.25)); };
  add('dy_name', { h: 10 }, recall({
    who: 'sandy', kind: 'T13', words: ['早饭', '午饭', '晚饭'], next: 'dy_signs2', cells: [{ ch: '早', i: 0 }, { ch: '饭', i: 0 }, { ch: '午', i: 1 }, { ch: '晚', i: 2 }], only: { 晚: PARTS.晚 }, at: i => ({ x: TX(i), z: -.4 }),
    say: i => [V('Quỷ ăn mất tên của ba bữa cơm! Bữa có mặt trời mới mọc này tên là gì? Viết từ trí nhớ.', 'The Word-Eater ate the names of three meals! What is the one with the rising sun called? Write it from memory.'), V('Bữa này, mặt trời trên đỉnh đầu. Chữ 饭 còn đó, viết chữ đứng trước nó.', 'This one, with the sun overhead. 饭 is still there: write the one before it.'), V('Bữa này, dưới trăng. Viết phần còn thiếu của chữ đứng trước 饭.', 'This one, under the moon. Write what is missing of the one before 饭.')][i],
    after: V('Ba bữa có tên rồi. Bát Giới xin ăn cả ba!', 'Three meals, and each has its name. Pigsy asks for all of them!'),
    view: (i, done) => done ? { x: 0, y: 2, z: -.4, d: 11.8, side: .2, yaw: 0, pitch: .16, tall: { d: 14 } } : { x: TX(i), y: 1.75, z: -.6, d: 6.6, side: .2, yaw: 0, pitch: .12, tall: { y: 1.8, d: 6.4 } },
    enter: () => { MEALS.forEach((m, i) => show(m.k, TX(i), -.4)); mealBoards(0); }, on: (written, i, whole) => { mealBoards(written); if (whole) { say(MEALS[i].word); burst(TX(i), 1.6, -.4, 26, GOLD); } },
  }));
  const RING = V('Boong... boong... Đồng hồ đánh đủ số: biển đúng rồi.', 'Bong... bong... The clock strikes just that many: the sign is right.');
  const TABLES: Record<string, Both> = { 早饭: V('Ò ó o! Gà gáy bên bàn: 早饭, bữa sáng, đúng rồi.', 'Cock-a-doodle-doo! A rooster by the table: 早饭, breakfast, is right.'), 午饭: V('Nắng chiếu thẳng xuống bát cơm: 午饭, bữa trưa, đúng rồi.', 'The sun shines straight into the bowls: 午饭, lunch, is right.'), 晚饭: V('Ánh trăng rơi vào bát canh: 晚饭, bữa tối, đúng rồi.', 'Moonlight falls into the soup: 晚饭, dinner, is right.') };
  const honest = (word: string, k: Thing): Stand => ({ hz: word, under: thing(k), no: TABLES[word] }), liar = (hz: string, truth: string, k: Thing): Stand => ({ hz, under: thing(k), lies: true, truth });
  add('dy_signs2', { h: 10 }, slipOn(names => names.some(w => /[六九]/.test(w)) ? ['点'] : names, impostor({
    who: 'wukong', words: ['点', '早饭', '午饭', '晚饭'], next: 'dy_mend1', say: V('Biển mới treo lên lại bị tráo! Xem đồng hồ, đếm bánh. Tấm nào sai?', 'We hang the signs, and they are swapped again! Read the clocks, count the buns. Which sign is wrong?'),
    after: V('Giờ nào ra giờ nấy, bữa nào ra bữa nấy.', 'Every hour and every meal in its place.'),
    rounds: [
      { said: V('Đúng! Bánh bao thì đếm bằng 个: 六个. Còn 点 là giờ. Lượt nữa.', 'Right! Buns are counted with 个: 六个. 点 is for the clock. Once more.'), stands: [{ hz: '六点', under: thing('buns6'), lies: true, truth: '六个' }, { hz: '六点', under: thing('clock6'), no: RING }, { hz: '九点', under: thing('clock9'), no: RING }] },
      { said: V('Đúng! Có trăng thì phải là 晚饭. Lượt nữa.', 'Right! With a moon it must be 晚饭. Once more.'), stands: [liar('早饭', '晚饭', 'dinner'), honest('午饭', 'lunch'), honest('早饭', 'breakfast')] },
      { said: V('Đúng! Mặt trời trên đỉnh đầu: 午饭. Lượt cuối.', 'Right! With the sun overhead: 午饭. Last one.'), stands: [liar('晚饭', '午饭', 'lunch'), honest('晚饭', 'dinner'), honest('早饭', 'breakfast')] },
      { said: V('', ''), stands: [liar('午饭', '早饭', 'breakfast'), honest('午饭', 'lunch'), honest('晚饭', 'dinner')] },
    ],
  })));
  add('dy_mend1', { h: 10 }, mendNotice({
    who: 'villager', words: ['早上', '起床', '点', '中午', '晚上', '睡觉'], next: 'dy_rest',
    rows: [
      { line: 'dy_n_ma1', holes: [0, 3, 4], cap: V('6 giờ sáng: thức dậy', '6 in the morning: gets up'), hour: 6, does: () => put('ma', 4.2, .2, 'up', -.2) },
      { line: 'dy_n_ma2', holes: [0, 1], cap: V('12 giờ trưa: ăn trưa', '12 noon: has lunch'), hour: 12, does: () => put('ma', 4.2, .2, 'eat', -.2) },
      { line: 'dy_n_ma3', holes: [0, 5], cap: V('9 giờ tối: đi ngủ', '9 in the evening: goes to bed'), hour: 21, does: () => put('ma', 4.2, .2, 'nap', -.2) },
    ],
    say: i => [V('Đây là bảng giờ của mẹ, bị Quỷ gặm lỗ chỗ. Dòng một: sáu giờ sáng thức dậy. Viết chữ còn thiếu.', 'This is Mum’s timetable, full of bite marks. Line one: gets up at six in the morning. Write what is missing.'), V('Dòng hai: mười hai giờ trưa ăn trưa.', 'Line two: lunch at twelve noon.'), V('Dòng ba: chín giờ tối đi ngủ. Viết phần còn thiếu của mỗi chữ.', 'Line three: to bed at nine in the evening. Write the missing part of each.')][i],
    after: V('Bảng giờ của mẹ lành rồi. Mẹ làm đúng từng dòng!', 'Mum’s timetable is whole again, and she does just what it says!'),
  }));
  add('dy_rest', { h: 6.5, life: true }, { who: 'sandy', say: V('Ngày lại nhảy về sáng sớm. Nhưng mười một chữ này thì ở lại với bạn! Nghỉ, hay đi gỡ cái ngày bị kẹt?', 'The day jumps back to morning. But these eleven words stay with you! A rest, or shall we go and set the day free?'), card: () => wonCard(CHAPTER1, g), read: true, next: 'dy_eaten', buttons: homeButton, enter: () => { place(0, 5); sfx.win(); } });

  // ---- Chapter 2: set tomorrow free ----------------------------------------------------------------------------------------
  const LAMPVIEW: Focus = { x: 3.4, y: 4.9, z: -6.2, d: 9.4, yaw: 0, pitch: .04, tall: { y: 4.4, d: 12 } };
  add('dy_eaten', { h: 20.5, life: true }, { who: 'villager', say: V('Ngước lên mái nhà đi! Ba cái đèn: đèn cháy đen là hôm qua, đèn đang sáng là hôm nay. Còn đèn thứ ba... Quỷ Nuốt Chữ cắn mất rồi. Không có ngày mai, nên hôm nay cứ quay lại mãi!', 'Look up at the roof! Three lanterns: the burnt one is yesterday, the lit one is today. And the third... the Word-Eater took a bite of it. With no tomorrow, today comes back again and again!'), next: 'dy_teach4', read: true, buttons: homeButton, watch: () => LAMPVIEW, apart: true, enter: () => { place(2, 3); burst(5.5, 5.3, -5.6, 40, GREY, 3); } });
  add('dy_teach4', { h: 12, life: true }, teach({
    who: 'wukong', next: 'dy_lie2', view: SKY, by: { 下午: '午' },
    list: [
      { ch: '上', word: '上午', say: V('Trước giờ Ngọ 午 thì mặt trời đi lên. Viết chữ “lên”.', 'Before noon, 午, the sun goes up. Write “up”.'), does: () => { settle(); sunTo(9.5); show('clock9.5', 0, -2); } },
      { ch: '下', word: '下午', say: V('Sau giờ Ngọ thì mặt trời đi xuống. Viết chữ “xuống”.', 'After noon the sun goes down. Write “down”.'), does: () => { settle(); sunTo(15); show('clock15', 0, -2); } },
      { ch: '半', word: '半', say: V('Chữ này chẻ đôi một giờ. Nhìn kim dài!', 'This one splits an hour in two. Watch the long hand!'), does: () => { settle(); sunTo(15.5); show('clock15.5', 0, -2); burst(0, 1.8, -2, 24, GOLD); } },
      { ch: '现', word: '现在', say: V('Chữ này là ngay lúc này. Đồng hồ nào chỉ đúng lúc này?', 'And this is this very moment. Which clock shows it?'), does: () => { settle(); show('nowclock', 0, -2); burst(0, 1.8, -2, 30, GOLD); } },
      { ch: '在', word: '现在', say: V('Rồi thêm chữ này: “đang ở”. Hai chữ đứng cạnh nhau là “ngay bây giờ”!', 'Then add this one: “to be at”. The two together are “right now”!'), does: () => { settle(); show('nowclock', 0, -2); burst(0, 1.8, -2, 36, GOLD); } },
    ],
    after: V('上午 trước trưa, 下午 sau trưa, 半 rưỡi, 现在 bây giờ. 现在 chính là “hiện tại”!', '上午 before noon, 下午 after noon, 半 half past, 现在 now.'),
  }));
  const lunch = (h: number, mood: Mood): void => { hourIs(h); show('empty', -1.55, -.1); put('pigsy', -1.55, -1.1, mood); show('nowclock', .15, .1, 0, 0, .74); putBoard(2, { hz: '十二点', caption: T(V('Bữa trưa', 'Lunch')) }, .35, -1.5, .35, 9, 1.25); }, clockAt = (h: number) => (): void => { hourIs(h); putBoard(2, { hz: '点' }, 0, 0, 0, 9, -60); show('nowclock', .9, 0); };
  add('dy_lie2', { h: 9.5 }, lies({
    words: ['上午', '下午', '半', '早', '晚'], next: 'dy_teach5', say: V('Bát Giới tập xem giờ. Nhìn đồng hồ và mặt trời, rồi nghe hắn nói. Khớp thì tới 对, không thì tới 不对.', 'Pigsy is learning to tell the time. Look at the clock and the sun, then listen. If it fits, walk to 对. If not, to 不对.'),
    after: V('Mặt trời bên nào, kim dài ở đâu, bạn đều thấy cả!', 'You see which side the sun is on, and where the long hand points!'),
    rounds: [
      { line: lineOf('dy_now_am3'), honest: false, words: ['上午', '下午'], no: V('Ba giờ thì đúng, nhưng mặt trời đã ngả sang bên kia: 下午, sau trưa!', 'Three o’clock, yes, but the sun is already on its way down: 下午, after noon!'), scene: clockAt(15) },
      { line: lineOf('dy_now_930'), honest: true, words: ['上午', '半'], no: V('Mặt trời còn đang lên, kim dài chỉ số 6: 上午九点半. Hắn nói đúng!', 'The sun is still climbing, and the long hand is on 6: 上午九点半. He is right!'), scene: clockAt(9.5) },
      { line: lineOf('dy_early'), honest: true, words: ['早'], no: V('Bữa trưa lúc 十二点, mà mới chín giờ hắn đã ngồi chờ. 太早了, sớm quá thật!', 'Lunch is at 十二点, and he sits there at nine. 太早了, too early indeed!'), scene: () => lunch(9, 'wave') },
      { line: lineOf('dy_now_230'), honest: false, words: ['半', '下午'], no: V('Kim dài chỉ số 12: đúng hai giờ, chưa 半. 半 là rưỡi.', 'The long hand is on 12: two o’clock sharp, no 半 yet. 半 is half past.'), scene: clockAt(14) },
      { line: lineOf('dy_late'), honest: true, words: ['晚'], no: V('Bữa trưa lúc 十二点, giờ đã ba giờ, đĩa sạch trơn. 太晚了, muộn quá thật!', 'Lunch was at 十二点, and now it is three, with empty plates. 太晚了, too late indeed!'), scene: () => lunch(15, 'sad') },
    ],
  }));
  add('dy_teach5', { h: 9 }, teach({
    who: 'sandy', next: 'dy_dark2', by: { 上班: '班', 下班: '下' },
    list: [
      { ch: '班', word: '上班', only: PARTS.班, say: V('上 cộng chữ này. Viết phần bên trái: bố đang làm gì?', '上 and this one. Write its left side: what is Dad doing?'), does: () => { settle(); hourIs(9); show('bench', 0, -1.8); put('ba', 0, -2.6, 'hammer'); burst(0, 1.6, -2, 24, GOLD); } },
      { ch: '下', word: '下班', say: V('Đổi 上 thành chữ này thì sao?', 'What if 上 turns into this?'), does: () => { settle(); sunTo(18); show('gate', .9, -2.8); put('ba', -.4, -1.7, 'go', .9); burst(0, 1.6, -2, 24, GOLD); } },
      { ch: '忙', word: '忙', say: V('Trái tim 忄 đập thình thịch. Mẹ đang sao thế?', 'The heart 忄 beats fast. What is going on with Mum?'), does: () => { settle(); put('ma', 0, -2, 'juggle'); burst(0, 1.6, -2, 24, GOLD); } },
    ],
    after: V('上班 đi làm, 下班 tan làm, 忙 bận. 我很忙: tôi bận lắm!', '上班 to start work, 下班 to finish work, 忙 busy. 我很忙: I am very busy!'),
  }));
  const D2 = row([['bed', V('Tới giường ngủ', 'To the bed'), thing('bed')], ['bench', V('Tới bàn làm việc', 'To the workbench'), thing('bench')], ['table', V('Tới bàn ăn tối', 'To the dinner table'), thing('dinner')], ['gate', V('Tới lối về nhà', 'To the way home'), thing('gate')]]);
  Object.assign(BUMP, { bed: V('Giường trống trơn.', 'The bed is empty.'), bench: V('Xưởng vắng tanh, chỉ có cái búa.', 'Nobody at the bench, only a hammer.'), table: V('Bàn ăn chẳng có ai.', 'Nobody at the table.'), gate: V('Lối về nhà không một bóng người.', 'Nobody on the way home.') });
  add('dy_dark2', { h: 18.5, dark: .66 }, byEar({
    who: 'tripitaka', kind: 'T10', words: ['上班', '下班', '睡觉'], from: FROM, next: 'dy_teach6', watch: EARS, folk: [], spots: D2.spots, calm: () => { settle(); D2.lay(); }, enter: D2.lay,
    say: V('Sương mù dày đặc! Nghe hàng xóm nói ai đang làm gì, rồi tới đúng chỗ tìm người đó.', 'Such thick fog! Hear what someone is doing, then go and find them there.'),
    after: () => V('Sương tan, không ai lạc cả!', 'The fog lifts, and nobody is lost!'),
    rounds: () => [
      heard('dy_ba_work', 'bench', ['上班'], V(' Bố 上班了: đi làm rồi.', ' Dad 上班了: he is at work.'), () => put('ba', X4[1], -1.1, 'hammer')), heard('dy_ma_off', 'gate', ['下班'], V(' Mẹ 下班了: tan làm rồi.', ' Mum 下班了: she is off work.'), () => put('ma', X4[3] - .5, .1, 'wave')),
      heard('dy_di_bed', 'bed', ['睡觉'], V(' Em 睡觉了: ngủ rồi.', ' He 睡觉了: he is asleep.'), () => put('di', X4[0] - .4, -.3, 'lie', 0, .56)), heard('dy_ba_off', 'gate', ['下班'], V(' Bố 下班了: tan làm rồi, không còn ở xưởng.', ' Dad 下班了: he is off work, no longer at the bench.'), () => put('ba', X4[3] - .5, .1, 'wave')),
      heard('dy_jie_work', 'bench', ['上班'], V(' Chị 上班了: đi làm rồi.', ' Big Sister 上班了: she is at work.'), () => put('jie', X4[1], -1.1, 'hammer')),
    ],
  }));
  add('dy_teach6', { h: 16 }, teach({
    who: 'villager', next: 'dy_teach7',
    list: [
      { ch: '来', word: '来', say: V('Gọi em trai một tiếng! Viết xem em chạy về phía nào.', 'Call Little Brother! Write it, and see which way he runs.'), does: () => { settle(); run('di', -4, 1.4); burst(0, 1.4, -2, 20, GOLD); } },
      { ch: '去', word: '去', say: V('Còn chữ này thì ngược lại.', 'And this one is the other way.'), does: () => { settle(); run('di', -1, -3.6); burst(0, 1.4, -2, 20, GOLD); } },
    ],
    after: V('来 là đến, chạy về phía mình. 去 là đi, chạy ra xa.', '来 is to come, towards us. 去 is to go, away from us.'),
  }), walk);
  add('dy_teach7', { h: 16 }, teach({
    who: 'villager', next: 'dy_signs3', by: { 今天: '今', 昨天: '昨', 明天: '明' },
    list: [
      { ch: '昨', word: '昨天', say: V('Giờ tới ba cái đèn. Đèn đã cháy đen: ngày đã qua.', 'Now the three lanterns. The burnt one: the day that is gone.'), does: mid(thing('lamp0')) },
      { ch: '今', word: '今天', say: V('Đèn đang sáng: ngày này đây.', 'The one that burns: this very day.'), does: mid(thing('lamp1')) },
      { ch: '明', word: '明天', say: V('Đèn bị cắn. Lão nhớ chữ này: mặt trời và mặt trăng.', 'The bitten one. I remember this word: a sun and a moon.'), does: () => { settle(); show('lamp2', 0, -2); burst(.5, 1.8, -1.6, 40, GOLD); later(.9, () => { sfx.bite(); burst(.5, 1.8, -1.6, 40, GREY); }); } },
    ],
    after: V('昨天 hôm qua, 今天 hôm nay, 明天 ngày mai. Đèn ngày mai vừa lóe sáng, Quỷ lại cắn mất!', '昨天 yesterday, 今天 today, 明天 tomorrow. The lantern of tomorrow flashed, and the Word-Eater bit it again!'),
  }));
  const HAMMER = V('Cộc, cộc, cộc! Tiếng búa trả lời thay: 上班, đang làm việc.', 'Tap, tap, tap! The hammer answers: 上班, at work.'), HOME = V('Người ấy vẫy tay: “Về nhà thôi!” 下班, tan làm rồi.', 'A happy wave: “Home at last!” 下班, off work.'), POTS = V('Bốn cái bát bay vèo vèo trên đầu: “我很忙!” Bận thật.', 'Four bowls whirl through the air: “我很忙!” Busy indeed.');
  const works = (k: Folk, n = 0) => (x: number, z: number): void => { show(`bench#${n}`, x, z + .3); put(k, x, z - .5, 'hammer'); }, homeward = (k: Folk, n = 0) => (x: number, z: number): void => { show(`gate#${n}`, x + .3, z - .3); put(k, x - .55, z + .7, 'wave'); }, lazy = (k: Folk) => (x: number, z: number): void => { show('hammock', x, z); put(k, x - .75, z, 'lie', 0, .5); };
  const DAYS: Record<string, Both> = { 昨天: V('Đèn nguội ngắt, còn mùi khét: ngày đã qua, 昨天.', 'The lantern is cold and smells of smoke: a day gone by, 昨天.'), 今天: V('Đèn còn nóng hổi: hôm nay, 今天, đúng rồi.', 'The lantern is warm to the touch: today, 今天, is right.'), 明天: V('Còn nguyên dấu răng: đây là ngày bị cắn, 明天.', 'You can still see the tooth marks: this is the bitten day, 明天.') };
  const daySign = (word: string, n: 0 | 1 | 2): Stand => ({ hz: word, under: thing(`lamp${n}`), no: DAYS[word] }), dayLie = (hz: string, truth: string, n: number): Stand => ({ hz, under: thing(`lamp${n}`), lies: true, truth });
  add('dy_signs3', { h: 16 }, impostor({
    who: 'sandy', words: ['上班', '下班', '忙', '昨天', '今天', '明天'], next: 'dy_order2', say: V('Biển lại loạn hết! Nhìn xem người ta đang làm gì, hay đèn nào đang treo. Tấm nào sai?', 'The signs are all mixed up again! Look at what people do, or at which lantern hangs there. Which sign is wrong?'),
    after: V('Người và ngày đều về đúng chỗ!', 'People and days, all where they belong!'),
    rounds: [
      { said: V('Đúng! Nằm võng thế kia thì bận gì: tan làm rồi, 下班. Lượt nữa.', 'Right! Nobody is busy in a hammock: off work, 下班. Once more.'), stands: [{ hz: '忙', under: lazy('ge'), lies: true, truth: '下班' }, { hz: '上班', under: works('ba'), no: HAMMER }, { hz: '忙', under: one('ma', 'juggle'), no: POTS }] },
      { said: V('Đúng! Búa còn gõ thì vẫn là 上班. Giờ tới mấy cái đèn.', 'Right! While the hammer taps it is 上班. Now the lanterns.'), stands: [{ hz: '下班', under: works('jie'), lies: true, truth: '上班' }, { hz: '下班', under: homeward('ba'), no: HOME }, { hz: '忙', under: one('ma', 'juggle'), no: POTS }] },
      { said: V('Đúng! Có dấu răng: 明天. Lượt cuối.', 'Right! With tooth marks: 明天. Last one.'), stands: [dayLie('昨天', '明天', 2), daySign('昨天', 0), daySign('今天', 1)] },
      { said: V('', ''), stands: [dayLie('今天', '昨天', 0), daySign('今天', 11 as 1), daySign('明天', 2)] },
    ],
  }));
  // Orders about when: Pigsy, or the man who comes for the rent, does exactly that.
  const COME: [string[], string[]] = [['昨天', '现在', '明天'], ['来', '去']];
  const answer = (who: 'pigsy' | 'ge') => (got: string[], right: boolean): void => {
    settle(); const [when, way] = got; if (who === 'ge') show('gate', 2.6, -1); else show('buns5', 2.3, -.3);
    if (when === '明天') { if (right) run(who, .3, -4.6, 0); else put(who, .2, .4, way === '来' ? 'nap' : 'sad'); } else if (when === '昨天') run(who, 1.4, -2.6, .2, true); else run(who, way === '来' ? -4 : .6, way === '来' ? 1.2 : -4.6, way === '来' ? .4 : 0);
    if (right) { sfx.good(); burst(0, 1.8, .4, 40, GOLD, 6); } else { sfx.thud(); burst(0, 1.6, .4, 26, GREY, 5); }
  };
  const whenGag = (who: 'pigsy' | 'ge', need: Both) => ([when, way]: string[]): Both => {
    const man = who === 'ge', a = when === '昨天' ? V(`${man ? 'Người đòi tiền' : 'Bát Giới'} cố đi giật lùi về hôm qua, rồi va cái rầm vào cột. 昨天 qua mất rồi!`, `${man ? 'The rent man' : 'Pigsy'} tries to walk backwards into yesterday, and bumps into a post. 昨天 is gone!`)
      : when === '明天' ? way === '来' ? V('Bát Giới gật đầu: “明天!” rồi ngồi chờ một ngày mai không bao giờ tới, mạng nhện giăng đầy người.', 'Pigsy nods: “明天!” He sits down to wait for a tomorrow that never comes, until spiders move in.') : V(man ? 'Người ấy gật gù: “Mai tôi mới đi!” Vậy là hôm nay ở lì trước cửa.' : 'Bát Giới gật gù: “Mai ta mới đi!” Vậy là hôm nay hắn ngồi lì ở đây.', man ? 'He nods: “I will go tomorrow!” So today he stays right at the door.' : 'Pigsy nods: “I will go tomorrow!” So today he will not budge.')
      : way === '来' ? V(man ? 'Người ấy bước vào ngay, ngồi xuống ăn hết cả bánh của bạn!' : 'Bát Giới chạy ào tới, giẫm luôn lên chân bạn!', man ? 'In he comes at once, sits down and eats all your buns!' : 'Pigsy comes running, right onto your toes!') : V(man ? 'Người ấy đi ngay, nhưng chẳng hẹn hôm nào, lát nữa thể nào cũng quay lại.' : 'Bát Giới quay lưng chạy mất hút!', man ? 'He leaves at once, but with no day agreed he will be back in a minute.' : 'Pigsy turns around and is gone!');
    return both(a, need);
  };
  const N1 = V(' Ta cần hắn đến ngay bây giờ.', ' We need him to come now.'), N2 = V(' Ta cần hẹn người ấy ngày mai hãy đến.', ' We need him to come tomorrow.'), N3 = V(' Ta cần hắn đi ngay bây giờ.', ' We need him to go now.');
  add('dy_order2', { h: 15 }, order({ whole: true,
    who: 'pigsy', words: ['现在', '明天', '来', '去'], next: 'dy_mend2', after: V('Hẹn ngày mai, mà ngày mai không bao giờ tới. Ngày bị kẹt cũng có cái hay!', 'He will come tomorrow, and there is no tomorrow. A stuck day has its good side!'),
    rounds: [
      { slots: COME, want: ['现在', '来'], line: lineOf('dy_come_now'), does: answer('pigsy'), gag: whenGag('pigsy', N1), said: V('Hắn phóng tới như tên bắn! Lệnh tiếp theo.', 'He shoots over like an arrow! Next order.'), say: V('Bánh vừa ra lò mà Bát Giới đang tận bờ suối. Gọi hắn đến ngay bây giờ! Chọn từng chữ một.', 'Fresh buns, and Pigsy is far away by the stream. Tell him to come right now! Choose one word at a time.') },
      { slots: COME, want: ['明天', '来'], line: lineOf('dy_come_tmr'), does: answer('ge'), gag: whenGag('ge', N2), said: V('Người ấy cúi chào: “Mai tôi đến!” rồi về. Mà mai thì... Lệnh cuối.', 'He bows: “Tomorrow, then!” and leaves. And tomorrow... Last order.'), say: V('Cốc, cốc! Người đòi tiền nhà tới, mà túi bạn rỗng không. Hẹn người ấy ngày mai hãy đến!', 'Knock, knock! The rent man is here, and your pockets are empty. Tell him to come tomorrow!') },
      { slots: COME, want: ['现在', '去'], line: lineOf('dy_go_now'), does: answer('pigsy'), gag: whenGag('pigsy', N3), say: V('Mẹ hết nước pha trà, mà Bát Giới cứ nằm ườn. Bảo hắn đi ngay bây giờ!', 'Mum is out of water for the tea, and Pigsy just lies there. Tell him to go right now!') },
    ],
  }), walk);
  add('dy_mend2', { h: 10 }, mendNotice({
    who: 'villager', words: ['上午', '上班', '忙', '下午', '下班', '半', '六'], next: 'dy_lie3',
    rows: [
      { line: 'dy_n_ba1', holes: [0, 5], cap: V('9 giờ, trước trưa: đi làm', '9 o’clock, before noon: starts work'), hour: 9, does: () => put('ba', 4.3, .2, 'hammer', -.2) },
      { line: 'dy_n_ba2', holes: [3], cap: V('Giữa trưa: rất bận', 'At noon: very busy'), hour: 12, does: () => put('ba', 4.3, .2, 'juggle', -.2) },
      { line: 'dy_n_ba3', holes: [0, 2], cap: V('6 giờ, sau trưa: tan làm', '6 o’clock, after noon: finishes work'), hour: 18, does: () => put('ba', 4.3, .2, 'cheer', -.2) },
      { line: 'dy_n_ba4', holes: [4], cap: V('7 giờ rưỡi tối: ăn tối', 'Half past 7 in the evening: dinner'), hour: 19.5, does: () => put('ba', 4.3, .2, 'eat', -.2) },
    ],
    say: i => [V('Bảng giờ của bố cũng bị gặm. Dòng một: chín giờ, trước trưa, đi làm.', 'Dad’s timetable was bitten too. Line one: nine o’clock, before noon, starts work.'), V('Dòng hai: giữa trưa rất bận. Bên trái là trái tim.', 'Line two: very busy at noon. A heart on the left.'), V('Dòng ba: sáu giờ, sau trưa, tan làm.', 'Line three: six o’clock, after noon, finishes work.'), V('Dòng cuối: bảy giờ rưỡi tối. Viết chữ “rưỡi”.', 'Last line: half past seven in the evening. Write “half”.')][i],
    after: V('Giờ thì biết lúc nào nên gặp bố rồi!', 'Now we know when to see Dad!'),
  }));
  /** Three days side by side, with what Pigsy eats on each. */
  const menu = (): void => { delete people.pigsy; hourIs(16); ([['buns5', 0], ['eggs3', 1], ['tea', 2]] as const).forEach(([k, i]) => { const x = (i - 1) * 2.1; show(`lamp${i}`, x, -1.7); if (k === 'tea') { show('empty', x, -.5); show('tea', x, -.45, 0, .86); } else show(k, x, -.5); }); };
  const passing = (k: Folk, from: number, till: number, h: number, at: Thing) => (): void => { delete people.pigsy; hourIs(h); show(at, 1.4, -3.2); run(k, from, till, -.3, false, true); };
  add('dy_lie3', { h: 16 }, lies({
    words: ['昨天', '今天', '明天', '忙', '来', '去', '上班'], next: 'dy_chain', say: V('Bát Giới kể thực đơn của hắn, rồi chuyện hàng xóm. Nhìn đèn, nhìn người, rồi nghe. Khớp thì tới 对, không thì tới 不对.', 'Pigsy tells you what he eats each day, and then the news of the village. Look at the lanterns and the people, then listen. If it fits, walk to 对. If not, to 不对.'),
    after: V('Hôm qua, hôm nay, ngày mai, đến hay đi: không gì lọt qua tai bạn!', 'Yesterday, today, tomorrow, coming or going: nothing gets past your ears!'),
    rounds: [
      { line: lineOf('dy_today'), honest: false, words: ['今天', '明天'], no: V('Dưới đèn đang sáng là trứng, không phải trà! 今天 là hôm nay.', 'Under the lit lantern there are eggs, not tea! 今天 is today.'), scene: menu },
      { line: lineOf('dy_yest'), honest: true, words: ['昨天'], no: V('Dưới đèn đã cháy là bánh bao: 昨天, hôm qua, hắn ăn bánh bao thật.', 'Under the burnt lantern there are buns: 昨天, yesterday, he did eat buns.'), scene: menu },
      { line: lineOf('dy_tmr'), honest: true, words: ['明天'], no: V('Dưới đèn bị cắn là ấm trà: 明天, ngày mai, hắn sẽ uống trà.', 'Under the bitten lantern there is tea: 明天, tomorrow, he will drink tea.'), scene: menu },
      { line: lineOf('dy_ba_go'), honest: true, words: ['去', '上班'], no: V('Lưng bố nhỏ dần, bàn làm việc chờ đằng kia: bố đang đi làm thật. 去 là đi.', 'Dad’s back gets smaller and smaller, and his workbench is waiting over there: he really is off to work. 去 is to go.'), scene: passing('ba', 1.6, -3.4, 8.5, 'bench') },
      { line: lineOf('dy_busy'), honest: false, words: ['忙'], no: V('Nằm dài trên giường mà kêu bận! 忙 là bận.', 'Flat on his back in bed, and he says he is busy! 忙 is busy.'), scene: () => { hourIs(16); show('bed', 0, .1); put('pigsy', -.6, .1, 'lie', 0, .56); } },
      { line: lineOf('dy_mei_come'), honest: false, words: ['来'], no: V('Em quay lưng về phía bạn, càng lúc càng xa: em đang đi, có đến đâu! 来 là đến.', 'Her back is to you, and she gets smaller: she is leaving, not coming! 来 is to come.'), scene: passing('mei', 1.6, -3.4, 16, 'gate') },
    ],
  }), walk);
  add('dy_chain', { h: 10, links: 0 }, {
    who: 'villager', say: V('Muốn có lại ngày mai, phải nhờ cả làng! Bố làm đèn mới, nếu có giấy và lửa. Chị giữ giấy. Anh giữ lửa, nhưng chỉ đổi lấy trà của mẹ. Ai cũng có giờ của mình: đọc bảng ở cửa, rồi tới đúng lúc.', 'To get tomorrow back we need the whole village! Dad will make a new lantern, if he has paper and fire. Big Sister has the paper. Big Brother has the fire, and trades it only for Mum’s tea. Everyone keeps their own hours: read the notices, and come at the right time.'),
    next: 'dy_link1', read: true, buttons: homeButton, apart: true, watch: () => ({ ...WIDE, y: 2.2, d: 11.4, pitch: .2, tall: { y: 1.6, d: 19 } }),
    enter: () => { place(0, 4.6); ([['jie', 'paper', -3.9], ['ma', 'tea', -1.3], ['ge', 'fire', 1.3], ['ba', 'lantern', 3.9]] as [Folk, Thing, number][]).forEach(([k, t, x]) => { put(k, x, -.7, 'wave'); show(t, x + .1, .35, 0, t === 'lantern' ? .95 : .85, t === 'lantern' ? .7 : 1.1); if (t !== 'lantern') show(`bowl#${10 + x}` as Thing, x, .35, 0, -.25, .95); }); },
  });
  // ---- The chain of favours -----------------------------------------------------------------------------------------------
  const level = (): number => q.miss - base + 1;
  /** 四点 for 四点半 is a slip on 半. The hour of the other line of the notice is a slip on 上班 and 下班. */
  const timeSlip = (names: string[], chosen: string): string[] => names.flatMap(w => !w.includes('点') ? [w] : w.replace('半', '') === chosen.replace('半', '') ? ['半'] : ['上班', '下班']);
  add('dy_link1', { h: 12, life: true, links: 0 }, Object.assign(slipOn(timeSlip, order({ whole: true,
    who: 'wukong', words: ['上午', '下午', '半', '上班', '下班'], next: 'dy_link2', after: V('Ấm trà đầu tiên trong ngày, còn bốc khói! Mặt trời nghe lệnh như Bát Giới nghe ăn.', 'The first pot of the day, still steaming! The sun obeys you like Pigsy obeys the dinner bell.'),
    rounds: LINK1.map((e, i) => {
      const who = VISITS[e.visit].who, key = e.visit === 'paper' ? 'dy_n_jie2' : 'dy_n_ma4', notes = quoted(who);
      return {
        slots: e.slots, want: e.want, line: lineOf(e.line), said: e.said, say: V(`${e.say.vi} Bảng ở cửa: ${notes}.`, `${e.say.en} The notice at the door: ${notes}.`),
        does: (got: string[], right: boolean): void => { settle(); goal.life = true; notesOut(who as 'ma'); sunTo(orderHour(got.join(''))); if (right) { base = q.miss; goal.hand = i ? 'tea' : 'paper'; goal.links = i; burst(ROOMS[who as 'ma'], 2, -4, 50, GOLD, 6); } else { doorNotes(level() > 2 ? key : undefined); sfx.thud(); } },
        gag: (got: string[]) => both(linkGag(e.visit, got.join('')).text, help(level(), key)),
      };
    }),
  })), { watch: () => ({ ...WIDE, y: 2.5, pitch: .2, d: 13, tall: { y: 2, d: 19.5 } }) }), () => { const jie = q.done || goal.hand === 'paper' ? 'ma' : 'jie'; if (waiting.length) return; notesOut(jie); prize = { k: jie === 'ma' ? 'tea' : 'paper', x: ROOMS[jie], y: 3.7, z: -3 }; });
  const free = visits('dy_link3') as Step & { roll: (dt: number) => void };
  add('dy_link2', { h: 9.5, life: true, town: true, links: 1, hand: 'tea' }, free, dt => free.roll(dt));
  // By ear: four clocks, one of them the clock of now.
  const CLOCKS: [ClockId, Both, Thing][] = [['now', V('Tới ngay bây giờ', 'Go right now'), 'nowclock'], ['c18', V('Tới lúc 6 giờ', 'Go at 6:00'), 'clock18'], ['c18.5', V('Tới lúc 6 giờ rưỡi', 'Go at 6:30'), 'clock18.5'], ['c21.5', V('Tới lúc 9 giờ rưỡi', 'Go at 9:30'), 'clock21.5']];
  const D3 = row(CLOCKS.map(([id, b, k]) => [id, b, thing(k)]), 3.1), clockHour = (id: string, at: number): number => id === 'now' ? at : Number(id.slice(1));
  let slipped = 0, won = false;
  const round3 = (): typeof LINK3[number] => LINK3.find(r => lineOf(r.line) === link3.line) ?? LINK3[0];
  const link3 = byEar({
    who: 'sandy', kind: 'T10', words: ['现在', '点', '半'], from: FROM, next: 'dy_link4', watch: { ...EARS, d: 12.6, y: 2.3 }, folk: [], spots: D3.spots, calm: () => { won = false; settle(); D3.lay(); base = q.miss; hourIs(round3().now); }, enter: () => { slipped = 0; won = false; D3.lay(); hourIs(17); },
    say: V('Đủ giấy, đủ lửa! Nhưng cửa xưởng đóng, không có bảng nào, chỉ có tiếng vọng ra. Họ hẹn lúc nào? Nghe, rồi tới đúng cái đồng hồ. Cái viền vàng chỉ lúc này.', 'We have paper and fire! But the workshop door is shut, and there is no notice, only voices. When should we come? Listen, then walk to the right clock. The golden one shows this very moment.'),
    after: () => V('Đúng hẹn! Hồ đã khô, đèn mới xong rồi. Chỉ còn treo lên thôi!', 'Right on time! The glue is dry and the new lantern is ready. Now we only have to hang it!'),
    rounds: () => LINK3.map((r, i) => ({ line: lineOf(r.line), need: r.need, words: i ? ['点', '半'] : ['现在'], say: [undefined, V('Mẹ cho nồi hồ dán. Giờ gõ cửa xưởng của bố... Nghe bố hẹn lúc nào!', 'Mum gives us a pot of glue. Now knock at Dad’s workshop... Hear when he wants us!'), V('Bố dán đèn xong, để cho khô đã. Bố hẹn lúc nào nữa?', 'Dad has glued the lantern, and it must dry. When should we come back?')][i],
      next: [V('Tới liền! Mẹ đưa nồi hồ còn ấm. Tiếp theo!', 'There at once! Mum hands over the warm glue. Next!'), V('Bố vừa quét xong, mở cửa đón. Dán đèn thôi!', 'Dad has just finished sweeping and opens the door. Time to glue!'), undefined][i],
      win: () => { won = true; sunTo(clockHour(r.need, r.now)); if (i === 2) goal.links = 3; }, wrong: (id: string) => both(EAR_GAGS[r.key][id as ClockId]!.text, help(level(), r.line)) })),
  });
  // A wrong clock really sends the sun there for a moment.
  add('dy_link3', { h: 17, life: true, links: 2 }, link3, () => { if (q.miss > slipped) { slipped = q.miss; const id = q.gone.at(-1); if (id) { const told = round3(), at = told.now; sunTo(clockHour(id, at)); later(2.2, () => { if (!q.done && !won && round3() === told) sunTo(at); }); } } });
  add('dy_link4', { h: 21.5, links: 3 }, mend({
    who: 'tripitaka', words: ['现在', '来', '去'], next: 'dy_lanterns',
    holes: [{ hz: '现在来', at: [0, 1, 2], caption: V('Đến ngay bây giờ!', 'Come now!'), line: lineOf('dy_come_now') }, { hz: '你去睡觉', at: 1, caption: V('Em đi ngủ đi.', 'You go to bed.'), line: lineOf('dy_go_bed') }],
    say: i => i ? V('Em trai buồn ngủ rũ cả người. Viết cho em: “Em đi ngủ đi.” Thiếu chữ “đi”.', 'Little Brother can hardly stand. Write to him: “You go to bed.” The word “go” is missing.') : V('Đèn nặng lắm, phải cả làng cùng kéo! Viết giấy dán lên cửa: “Đến ngay bây giờ!” Ba chữ, từ trí nhớ.', 'The lantern is heavy: it takes the whole village to pull it up! Write a note for every door: “Come now!” Three characters, from memory.'),
    after: V('Ai đọc xong cũng chạy tới, còn em trai thì về giường. Kéo nào!', 'Whoever reads it comes running, and Little Brother is off to bed. Pull!'),
    onWhole: i => { if (i) { put('di', 5.3, 1.1, 'nap'); goal.links = 4; } else { (['ma', 'ba', 'ge', 'jie'] as Folk[]).forEach((k, n) => put(k, -3.6 + n * 2.4, -2.5, 'cheer')); put('di', 4.3, 1.1, 'sad'); } },
  }));
  // The three lanterns: 天 is written with 昨 and once more with 明, which sets it free.
  const lampNames = (written: number): [string, string, string] => [written >= 2 ? '昨天' : written >= 1 ? '昨□' : '□□', written >= 3 ? '今天' : written >= 2 ? '□天' : '□□', written >= 5 ? '明天' : written >= 4 ? '明□' : '□□'];
  const pullers = (): void => { (['ma', 'ba', 'ge', 'jie', 'mei'] as Folk[]).forEach((k, n) => put(k, -3 + n * 1.7, -3, 'wave')); };
  add('dy_lanterns', { h: 23.5, links: 4, lamps: ['burnt', 'lit', 'whole'], names: ['□□', '□□', '□□'] }, recall({
    who: 'villager', kind: 'T13', words: ['昨天', '今天', '明天'], next: 'dy_rise', cells: [{ ch: '昨', i: 0 }, { ch: '天', i: 0 }, { ch: '今', i: 1 }, { ch: '明', i: 2 }, { ch: '天', i: 2 }], at: i => ({ x: LAMPS[i][0], z: LAMPS[i][2] + .8 }),
    say: i => [V('Đèn lên rồi! Nhưng chưa có tên thì thời gian chưa chạy. Đèn cháy đen này là ngày nào? Viết từ trí nhớ.', 'The lantern is up! But time will not move until the lanterns have their names. Which day is the burnt one? Write it from memory.'), V('Đèn sắp tàn này là ngày nào?', 'And the one that is burning low?'), V('Còn đèn mới tinh này... Ngày mà cả làng chờ đợi! Mặt trời, mặt trăng, rồi chữ cuối.', 'And this brand-new one... The day the whole village has waited for! The sun, the moon, then the last character.')][i],
    after: V('明天! Kim đồng hồ rung lên... Suỵt, nhìn lên trời kìa!', '明天! The hands of the clock tremble... Hush, look at the sky!'),
    view: (i, done) => done ? { x: 0, y: 5.6, z: -7, d: 13, side: .12, yaw: 0, pitch: -.02, tall: { y: 5, d: 16 } } : { x: LAMPS[i][0], y: 4.75, z: -6.2, d: 5.6, side: .2, yaw: 0, pitch: .02, tall: { y: 4.7, d: 5.4 } },
    enter: pullers, on: (written, i, whole) => { goal.names = lampNames(written); if (whole) { say(['昨天', '今天', '明天'][i]); burst(LAMPS[i][0], LAMPS[i][1], LAMPS[i][2] + .7, 40, GOLD, 4); } },
  }));
  // The first new sunrise. It can not be skipped: Continue comes when the sun is up. A reload starts it again.
  let up = false, light = false;
  add('dy_rise', { h: 23.5, links: 4, lamps: ['burnt', 'lit', 'whole'], names: ['昨天', '今天', '明天'] }, {
    who: 'villager', read: true, get next() { return up ? 'dy_end' : undefined; }, apart: true, at: () => me,
    say: () => light && !up ? V('Trời sáng dần... Lần đầu tiên có một ngày mới!', 'It is getting light... For the first time, a new day!') : up ? V('Mặt trời mới! Đèn cũng đổi chỗ: 明天 đã đến, và bây giờ tên nó là 今天.', 'A new sun! And the lanterns have moved along: 明天 has come, and now its name is 今天.') : V('Boong! Mười hai giờ đêm. Lần đầu tiên, cây kim bước qua...', 'Bong! Midnight. For the first time, the hand moves on...'),
    focus: () => { const k = clamp(now.rise * 1.4, 0, 1), s = k * k * (3 - 2 * k); return { x: .6 + s * 1.4, y: 6.2 - s * .9, z: -8, d: 13 + s * 5, yaw: 0, pitch: -.03 + s * .05, tall: { y: 5.4 - s * .4, d: 22 + s * 3 } }; },
    enter: () => {
      up = light = false; place(-.8, 1.2); pullers(); sfx.gong(); later(.6, () => sunTo(24)); later(1.6, () => { goal.rise = 1; sfx.gong(); });
      later(1.6 + tune.sunrise_seconds * .18, () => { light = true; });
      later(1.6 + tune.sunrise_seconds * .45, () => { (['ma', 'ba', 'ge', 'jie', 'mei'] as Folk[]).forEach((k, n) => put(k, -3 + n * 1.7, -2.6, 'cheer')); put('di', 5.4, -2.4, 'cheer'); sfx.crow(); });
      later(1.6 + tune.sunrise_seconds * .7, () => { sfx.win(); burst(3.4, 5.5, -5, 60, GOLD, 7); goal.lamps = ['burnt', 'burnt', 'lit']; goal.names = ['', '昨天', '今天']; });
      later(1.6 + tune.sunrise_seconds, () => { up = true; say(lineOf('dy_tmr_here')); });
    },
  });
  add('dy_end', { h: 8, links: 4, rise: 1, lamps: ['burnt', 'lit', 'whole'], names: ['昨天', '今天', '明天'] }, {
    who: 'villager', say: V('Bố treo thêm đèn mới: từ nay ngày nào cũng có ngày mai! Hẹn gặp lại: 明天来!', 'Dad has hung a new lantern: from now on, every day has a tomorrow! See you: 明天来!'),
    card: () => wonCard(CHAPTER2, g), read: true, watch: () => ({ x: 1, y: 4.6, z: -6, d: 18, yaw: 0, pitch: .05, tall: { y: 4, d: 22 } }), apart: true, enter: () => { place(0, 4); (['ma', 'ba', 'ge', 'jie', 'mei', 'di'] as Folk[]).forEach((k, n) => put(k, -4 + n * 1.6, -2.4, 'cheer')); sfx.win(); },
    buttons: () => [{ text: V('Về làng', 'Back to the village'), key: 'Enter', press: () => { save.at.day = 'done'; leave(); } }],
  });
  addSteps(Object.fromEntries(parts.map(p => [p.id, p.step])));
}

// ---- Someone walking to or from us ------------------------------------------------------------------------------------
let walker: { k: Folk | 'pigsy'; x: number; from: number; to: number; t: number; back: boolean; again: boolean } | null = null;
/** Someone walks from one depth to another. backwards: with the face the wrong way. again: over and over, for a scene one has to judge. */
function run(k: Folk | 'pigsy', from: number, till: number, x = 0, backwards = false, again = false): void { walker = { k, x, from, to: till, t: 0, back: backwards, again }; walk(0); }
function walk(dt: number): void {
  const w = walker; if (!w) return; if (dt && !people[w.k]) { walker = null; return; }
  w.t += dt; const time = Math.abs(w.to - w.from) / 1.9, k = Math.min(1, w.t / time), on = k < 1; if (!on && w.again && w.t > time + .5) w.t = 0;
  const near = w.to > w.from; put(w.k, w.x, w.from + (w.to - w.from) * k, on ? 'go' : w.again ? '' : near ? 'cheer' : w.back ? 'angry' : 'wave', near !== w.back ? 0 : Math.PI);
}

/** Goes in through door 六, to the step the player left. save.at.day is this step; save.day, a day number, is something else. */
export function enterDay(): void {
  if (!parts.length) build();
  setTitles({ place: V('Cửa 六: Ngày bị kẹt', 'Door 六: The Stuck Day') });
  setHere({ tick, draw, probe: () => ({ h: roam.rolling ? shown() : toStop(goal.h), rolling: roam.rolling, want: roam.on ? wanted() : null, hand: goal.hand, notices: dayPlace().big.visible ? legible : Object.entries(dayPlace().notes).filter(([, n]) => n.visible).map(([k]) => quoted(k as Folk)).join(' '), links: goal.links, rise: +now.rise.toFixed(2) }) });
  Object.assign(g, { won: [], clean: 0, asked: 0 });
  const id = save.at.day;
  restoring = true;
  to(id && byId.has(id) ? id : 'dy_intro');
}
