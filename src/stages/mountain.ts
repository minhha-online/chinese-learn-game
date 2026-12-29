// Stage 1, 72 Transformations: the mountain behind door 一 (design/land-1-spec.md, design/land-1-plan.md Session 1).
// Wukong lends the world his own body: he turns into the character that an obstacle needs.
import { say, sfx } from '../audio';
import { tune } from '../config';
import { book, lineOf } from '../content/content';
import { clamp, shuffle } from '../game/math';
import type { Both } from '../game/types';
import { pictureCard, wonCard } from '../play/cards';
import { hunt } from '../play/crowd';
import { setHere, type Hero } from '../play/here';
import { standAt } from '../play/move';
import { setTitles } from '../play/panel';
import type { PadMode } from '../play/pad';
import { V, addSteps, g, me, nextRound, paint, q, rng, save, solved, store, to, type Focus, type Step, type Target } from '../play/play';
import { hanziGeo } from '../world/models';
import { BASKETS, BRIDGES, FLOWERS, FRESH, PERCH, STATUES, TOWER, cargo, places, shape, showPerches, skyHeld, type Mountain, type SceneId } from '../world/mountain';
import { burst, cam, cast, finger, glyphs, putBoard, putGlyph, setSky, setSolids, showPlace, world } from '../world/scene';

/** The twelve words of the stage. */
export const WORDS = ['人', '大', '小', '天', '上', '下', '口', '日', '月', '一', '二', '三'];
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];

// ---- The mountain now, and Wukong's shape ------------------------------------------------------------------------
let goal: Mountain = { ...FRESH }, now: Mountain = { ...FRESH }, scene: SceneId | null = null;
/** Wukong as a character. x, y, z: his feet, or the middle of a character that is no figure. gag: how the world looks meanwhile. */
interface Form { ch: string; x: number; z: number; y?: number | (() => number); size?: number; flat?: boolean; t: number; gag?: Partial<Mountain>;
  /** What happens when he is himself again. */
  back?: () => void }
let form: Form | null = null, waiting: { t: number; f: () => void }[] = [];
const FOREVER = 1e9;
/** 人, 大 and 天 are people: Wukong stands as the picture, with the character behind him. */
const POSES: Record<string, { arms: number; legs: number }> = { 人: { arms: 0, legs: 1 }, 大: { arms: 1, legs: 1 }, 天: { arms: 1, legs: 1 } };
/** Turns Wukong into a character for a while. */
function become(ch: string, at: Omit<Form, 'ch' | 't'>, secs = tune.shape_seconds): void {
  form = { ch, ...at, t: secs };
  if (ch) shape.geometry = hanziGeo(ch);
  burst(at.x, 1.4, at.z, 26, GOLD); sfx.poof();
}
/** Does something a little later in this step. */
const later = (t: number, f: () => void): void => { waiting.push({ t, f }); };

function settle(): void { const p = places()[scene!]; setSolids([...p.solids, ...p.shut.filter(s => !s.until(goal)).flatMap(s => s.solids)]); }
function change(end: Partial<Mountain>): void { Object.assign(goal, end); settle(); }

function tick(dt: number): void {
  if (form && (form.t -= dt) <= 0) { const { back } = form; form = null; back?.(); paint(); }
  for (const w of waiting.slice()) if ((w.t -= dt) <= 0) { waiting.splice(waiting.indexOf(w), 1); w.f(); }
  const want = { ...goal, ...form?.gag };
  for (const k of Object.keys(now) as (keyof Mountain)[]) now[k] += clamp(want[k] - now[k], -dt * 1.1, dt * 1.1);
  if (scene === 'lifts') riders();
  // The card of new words comes a moment after the writing, so what the word does is seen first.
  if (q.done && q.pad && !carded && q.t >= CARD_AFTER) { carded = true; paint(); }
}
let carded = false;
const CARD_AFTER = 1.5;

/** The last lift: the bird rides up, and only then the frog rides down. */
let ride = 0;
function riders(): void {
  if (!ride) return;
  goal.lift2 = !cargo.bird ? 1 : ride > 1 ? 0 : 1;
  if (!cargo.bird && now.lift2 > .97) { cargo.bird = 1; burst(2.5, 4.4, TOWER.second, 18, GOLD); }
  if (cargo.bird && ride > 1 && !cargo.frog && now.lift2 < .03) { cargo.frog = 1; burst(-2.6, .4, TOWER.second + .5, 18, [0x46b5e8, 0xffffff]); }
}

function draw(t: number): void {
  if (!scene) return;
  const place = places()[scene];
  for (const v of place.veils) v.o.visible = !(cam.position.z > v.z - .5 && me.z < v.z - 1);
  place.draw(now, t); setSky(now.day);
  const step = byId.get(q.id);
  shape.visible = !!form?.ch;
  if (form) {
    const y = typeof form.y === 'function' ? form.y() : form.y ?? 0, person = form.ch in POSES, size = form.size ?? 1;
    shape.scale.setScalar(size * (person ? 2.5 : 1.9)); shape.rotation.set(form.flat ? -Math.PI / 2 : 0, 0, 0);
    shape.position.set(form.x, y + (person ? 1.17 * size : 0), form.z - (person ? .55 : 0));
  }
  if (step?.stuck) { // Pigsy in the mouse hole
    const p = cast.pigsy, k = 1 - now.shrink * .62; p.scale.setScalar(k); p.position.set(0, .02, 6.15); p.rotation.y = .5 + Math.sin(t * 6) * .12 * (1 - now.shrink);
  } else cast.pigsy.scale.setScalar(1);
  glyphs.forEach((o, i) => { if (picks[i]) { o.position.y = GLYPH_Y + Math.sin(t * 2.2 + i * 1.4) * .1; o.visible = !form && !q.gone.includes(picks[i]); } });
  if (finger.visible) finger.position.y = finger.userData.top + Math.sin(t * 5) * .15;
}
function hero(): Hero | null {
  if (!form) return null;
  const y = typeof form.y === 'function' ? form.y() : form.y ?? 0, size = form.size ?? 1;
  if (form.ch in POSES) return { x: form.x, y, z: form.z, r: 0, size, pose: POSES[form.ch] };
  if (form.ch === '小') return { x: form.x + .5, y: 0, z: form.z, r: 0, size: .34 };
  return { hide: true, x: form.x, y, z: form.z, r: 0, size };
}
/** The green arrow over something. */
function point(x: number, y: number, z: number): void { finger.visible = true; finger.userData.top = y; finger.position.set(x, y, z); }

// ---- The steps ------------------------------------------------------------------------------------------------------
/** end: how later steps find the mountain; the step itself makes the change while it runs. from: where a visit that starts here stands. */
interface Part { id: string; scene: SceneId; from: [number, number]; step: Step; begin?: Partial<Mountain>; end?: Partial<Mountain>; stuck?: boolean; held?: boolean }
const parts: Part[] = [], byId = new Map<string, Part>();
let picks: string[] = [];
/** The choices hang above Wukong's head, so he never hides one. */
const GLYPH_Y = 2.75;
/** The mountain as every step before this one left it. */
function before(id: string): Mountain { const m = { ...FRESH }; for (const p of parts) { if (p.id === id) { Object.assign(m, p.begin); break; } Object.assign(m, p.end); } return m; }

function add(p: Part): void {
  const { enter } = p.step;
  p.step.enter = () => {
    const moved = scene !== p.scene || restoring;
    form = null; waiting = []; carded = false; picks = []; ride = 0; goal = before(p.id);
    const at = parts.indexOf(p), home = parts.findIndex(x => x.id === 'l_home');
    cargo.bird = cargo.frog = Number(at > home); skyHeld.on = !!p.held;
    if (moved) { scene = p.scene; now = { ...goal }; showPlace(places()[scene]); standAt(p.from[0], p.from[1], Math.PI); }
    restoring = false;
    if (scene === 'lifts') showPerches(p.id === 'l_signs');
    settle(); save.at.mountain = p.id; save.at.here = 'mountain'; store();
    enter?.();
  };
    parts.push(p); byId.set(p.id, p);
}
let restoring = false;

let goHome: () => void = () => {};
/** What happens when the player leaves the mountain. */
export function onHome(f: () => void): void { goHome = f; }
function leave(): void { form = null; scene = null; shape.visible = false; showPerches(false); cast.pigsy.scale.setScalar(1); save.at.here = 'square'; store(); goHome(); }
const homeButton: Step['buttons'] = () => [{ text: V('Nghỉ, về làng', 'Rest, back to the village'), key: 'N', press: leave }];

/** Walk to a place. */
const walk = (who: Step['who'], text: Both, x: number, z: number, button: Both, next: string, extra: Partial<Step> = {}): Step => ({ who, say: text, go: () => [{ x, z, reach: 1.6, y: 3.2, button, act: () => to(next) }], ...extra });

/** New words: the player writes over each one, Wukong turns into it, and the world answers. The meaning comes last. */
function teach(o: { who: Step['who']; text: string; next: string; stand: [number, number]; focus: Focus; say: (ch: string) => Both; does: (ch: string) => void; after: Both }): Step {
  const list = [...o.text];
  return {
    who: o.who, teach: true, words: list, next: o.next, focus: () => o.focus, aside: true, at: () => me,
    enter: () => { Object.assign(me, { x: o.stand[0], z: o.stand[1], r: 0 }); },
    say: () => q.done ? o.after : o.say(q.pad!.ch),
    pad: { text: o.text, rounds: ['trace'], splash: () => me, onStroke: part => { const ch = list[Math.round(part * list.length) - 1]; say(ch); o.does(ch); } },
    card: () => pictureCard(list), cardAfter: CARD_AFTER,
    buttons: () => q.done ? list.map((ch, i) => ({ text: V(`Nghe “${book.get(ch).pinyin}”`, `Hear “${book.get(ch).pinyin}”`), key: String(i + 1), press: () => say(ch) })) : [],
  };
}

/** From memory: the thing is there, its word is not. */
function write(o: { who: Step['who']; kind: 'T8' | 'T13'; text: string; rounds: PadMode[]; next: string; stand: [number, number]; focus: (at: number) => Focus; say: (at: number) => Both; does?: (at: number) => void; after: Both; enter?: () => void }): Step {
  const list = [...o.text], one = list.length === 1;
  return {
    who: o.who, kind: o.kind, words: list, line: one ? o.text : undefined, next: o.next, aside: true, focus: () => o.focus(q.pad?.at ?? 0), at: () => me,
    enter: () => { Object.assign(me, { x: o.stand[0], z: o.stand[1], r: Math.PI }); o.enter?.(); },
    say: () => q.done ? o.after : o.say(q.pad!.at),
    after: one ? o.after : undefined,
    pad: { text: o.text, rounds: o.rounds, splash: () => me, onStroke: part => { const at = Math.round(part * list.length) - 1; if (!one) say(list[at]); o.does?.(at); } },
  };
}

interface Gag { text: Both; world?: Partial<Mountain>; at?: Partial<Omit<Form, 'ch' | 't'>>; does?: () => void }
interface Round { need: string; pose: (ch: string) => Omit<Form, 'ch' | 't'>; end: Partial<Mountain>; say: Both; gag: (ch: string) => Gag; enter?: () => void; win?: () => void; next?: Both }
/** Shape Shift (T1): three characters hang in the air; Wukong turns into the one he walks to, and it works or it does not. */
function shift(o: { who: Step['who']; chars: string[]; words: string[]; spot: [number, number]; view: (need: string) => Focus; pitch?: number; rounds: Round[]; next: string; after: Both }): Step {
  let r = 0;
  const [sx, sz] = o.spot, x = (i: number): number => sx + (i - 1) * 2.15;
  const lay = (): void => { picks = shuffle(o.chars, rng); picks.forEach((ch, i) => putGlyph(i, ch, x(i), GLYPH_Y, sz, 1.8)); finger.visible = false; o.rounds[r].enter?.(); };
  /** Back in front of the choices, so that all of them are in sight. */
  const again = (): void => { if (!q.done) { Object.assign(me, { x: sx, z: sz + 3.4, r: Math.PI, goal: null }); q.look = 0; } };
  const right = (ch: string): void => {
    const now = o.rounds[r]; say(ch); become(ch, now.pose(ch)); change(now.end); now.win?.();
    if (r === o.rounds.length - 1) { picks = []; for (const s of glyphs) s.visible = false; finger.visible = false; solved(ch); return; }
    r++; nextRound(now.next!); lay(); form!.back = again;
  };
  const target = (ch: string, i: number): Target => {
    const now = o.rounds[r], base = { x: x(i), z: sz, reach: 1.05, y: 4.1, id: ch, words: [now.need, ch], button: V('Biến thành chữ này', 'Turn into this') };
    if (ch === now.need) return { ...base, act: () => right(ch) };
    const gag = now.gag(ch);
    return { ...base, no: gag.text, act: () => { say(ch); become(ch, { ...now.pose(ch), ...gag.at, gag: gag.world, back: again }); gag.does?.(); } };
  };
  return {
    who: o.who, apart: true, pitch: o.pitch, watch: () => form ? o.view(o.rounds[r].need) : null, kind: 'T1', words: o.words, next: o.next, after: o.after, at: () => ({ x: form?.x ?? me.x, z: form?.z ?? me.z }),
    say: () => o.rounds[r].say,
    enter: () => { r = 0; lay(); q.look = 0; },
    // While Wukong is something else, there is nothing to choose: the player watches what it does.
    go: () => form ? [] : picks.map(target),
  };
}

interface Thing { x: number; z: number; word: string; proof: Both }
/** Impostor (T5): a sign behind each thing; one sign lies, and another one after it. */
function liars(o: { who: Step['who']; things: Thing[]; rounds: { liar: number; lie: string }[]; from: [number, number]; words: string[]; next: string; say: Both; after: Both }): Step {
  let r = 0;
  const signs = (fixed = false): void => o.things.forEach((t, i) => {
    const dx = t.x - o.from[0], dz = t.z - o.from[1], d = Math.hypot(dx, dz);
    putBoard(i, { hz: !fixed && i === o.rounds[r].liar ? o.rounds[r].lie : t.word }, t.x + dx / d * 1.25, t.z + dz / d * 1.25, o.from[0], o.from[1], 1);
  });
  const found = (): void => {
    if (r === o.rounds.length - 1) { signs(true); solved(o.things[o.rounds[r].liar].word); return; }
    r++; signs(); me.x = o.from[0]; me.z = o.from[1]; me.r = Math.PI; q.look = 0;
    nextRound(V('Đúng, tấm đó nói dối! Nhưng Quỷ lại tráo một tấm khác. Tìm tiếp!', 'Yes, that one lied! But the Word-Eater swapped another. Look again!'));
  };
  return {
    who: o.who, apart: true, kind: 'T5', words: o.words, say: o.say, after: o.after, next: o.next, at: () => o.things[o.rounds[r].liar],
    enter: () => { r = 0; signs(); q.look = 0; },
    go: () => o.things.map((t, i): Target => ({ x: t.x, z: t.z, reach: 1.75, y: 4.9, id: `t${i}`, words: [t.word, o.things[o.rounds[r].liar].word, o.rounds[r].lie], button: V('Biển này nói dối!', 'This sign lies!'), ...(i === o.rounds[r].liar ? { act: found } : { no: t.proof }) })),
  };
}

/** What a character shows when the wrong one is caught. */
const CAUGHT: Record<string, Both> = {
  人: V('Chữ này đứng thẳng hai chân rồi cúi chào: nó là một người!', 'This one stands on two legs and bows: it is a person!'),
  大: V('Chữ này dang tay phồng to như quả núi: nó là “to”!', 'This one spreads its arms and swells like a hill: it is “big”!'),
  小: V('Chữ này co lại bằng hạt đậu: nó là “nhỏ”!', 'This one shrinks to a pea: it is “small”!'),
  口: V('Chữ này há ra ngáp một cái thật to: nó là cái miệng!', 'This one opens in a huge yawn: it is a mouth!'),
  上: V('Chữ này bay vút lên: nó là “trên”!', 'This one shoots up: it is “up”!'),
  下: V('Chữ này rơi bịch xuống: nó là “dưới”!', 'This one drops with a thud: it is “down”!'),
  日: V('Chữ này sáng lóa, gà gáy vang: nó là mặt trời!', 'This one blazes and the rooster crows: it is the sun!'),
  月: V('Chữ này tỏa ánh trăng dịu mát: nó là mặt trăng!', 'This one glows with soft moonlight: it is the moon!'),
  二: V('Chữ này tách thành hai que: nó là số hai!', 'This one splits into two sticks: it is two!'),
  三: V('Chữ này tách thành ba que: nó là số ba!', 'This one splits into three sticks: it is three!'),
};
const seek = (names: Record<string, Both>) => (ch: string): Both => names[ch];
const yard = (x: number, y: number, z: number, d: number): Focus => ({ x, y, z, d, side: .2, yaw: 0 });

function build(): void {
  // ---- Scene 1: the falling gate -------------------------------------------------------------------------------
  const one = (id: string, from: [number, number], step: Step, more: Partial<Part> = {}): void => add({ id, scene: 'gate', from, step, ...more });
  one('g_intro', [0, 11.5], { who: 'wukong', say: V('Quỷ Nuốt Chữ đã ăn mất hình dáng của mọi vật trên núi này. Không sao: ta có 72 phép biến hóa. Ta sẽ cho chúng mượn thân mình!', 'The Word-Eater ate the shapes of everything on this mountain. No matter: I know 72 transformations. I will lend them my own body!'), next: 'g_teach', read: true, buttons: homeButton });
  one('g_teach', [0, 9.5], teach({
    who: 'wukong', text: '人大口', next: 'g_gate', stand: [0, 8.6], focus: yard(0, 1.35, 8.6, 6.6),
    say: ch => ({ 人: V('Viết theo nét mờ, rồi xem ta biến thành gì!', 'Write over the faint strokes and see what I turn into!'), 大: V('Thêm một nét ngang... Nhìn hai tay ta nhé!', 'Now one more stroke across... Watch my arms!'), 口: V('Chữ này thì khác hẳn. Viết đi, ta đang đói!', 'This one is quite different. Write it, I am hungry!') })[ch]!,
    does: ch => { become(ch, { x: 0, z: 8.6, y: ch === '口' ? 1.3 : 0 }, FOREVER); if (ch === '口') sfx.bite(); },
    after: V('Ba chữ, ba hình. Nhìn tranh biến thành chữ nhé.', 'Three words, three shapes. Watch the pictures become characters.'),
  }));
  one('g_gate', [0, 9.5], shift({
    who: 'sandy', chars: ['人', '大', '口'], words: ['大'], spot: [0, 5.4], next: 'g_signs', view: () => ({ x: 0, y: 2.1, z: 2, d: 8.2, yaw: 0 }),
    rounds: [{
      need: '大', pose: ch => ch === '口' ? { x: 0, y: 1.3, z: 2.7, size: 1.2 } : { x: ch === '大' ? 1.15 : 0, z: 2.5, size: ch === '大' ? 1.22 : 1 }, end: { gate: 1 },
      say: V('Cổng sắp sập! Phải có thứ gì dang rộng tay mà đỡ. Biến thành chữ nào? Đi tới chữ đó.', 'The gate is falling! Something must hold it with arms spread wide. Which character? Walk to it.'),
      gag: ch => ch === '人' ? { text: V('Tay ta cứ buông thõng! Cái cổng úp lên đầu ta như chiếc mũ. 人 chỉ là một người đứng thôi.', 'My arms just hang there! Now I wear the gate as a hat. 人 is only a person standing.'), world: { gate: .72 } } : { text: V('Ta thành cái khung rỗng, cổng rơi tuột qua! 口 là cái miệng, không đỡ được gì.', 'I am an empty frame, and the gate drops straight through! 口 is a mouth. It holds nothing.'), world: { gate: 0 } },
    }],
    after: V('Hai tay dang rộng, cổng đứng yên. Ta để lại một sợi lông giữ hộ. Đi tiếp thôi!', 'Arms spread wide, and the gate stays up. One of my hairs will hold it. On we go!'),
  }), { end: { gate: 1 } });
  one('g_signs', [-1.1, .2], liars({
    who: 'tripitaka', from: [0, -.4], words: ['人', '大', '口'], next: 'g_face',
    things: [
      { x: STATUES.person[0], z: STATUES.person[1], word: '人', proof: V('Pho tượng khẽ cúi chào: “Ta là một người, 人. Biển ta nói thật.”', 'The statue bows a little: “I am a person, 人. My sign is honest.”') },
      { x: STATUES.giant[0], z: STATUES.giant[1], word: '大', proof: V('Người khổng lồ dang tay: “To thế này cơ mà! 大, đúng quá.”', 'The giant spreads its arms: “THIS big! 大 is right.”') },
      { x: STATUES.mouth[0], z: STATUES.mouth[1], word: '口', proof: V('Cái miệng đá ngoác ra: “Aaa! 口 là ta, thật mà.”', 'The stone mouth opens wide: “Aaah! 口 is me, honestly.”') },
    ],
    rounds: [{ liar: 1, lie: '人' }, { liar: 0, lie: '口' }],
    say: V('Ba pho tượng: một người, một ông to lớn, một cái miệng. Một tấm biển sau lưng nói dối. Đi tới đó!', 'Three statues: a person, a big giant, a mouth. One of the signs behind them lies. Walk to it!'),
    after: V('Biển nào cũng nói thật rồi. Nhưng khuôn mặt đá kia... thiếu cái gì ấy nhỉ?', 'Every sign is honest now. But that stone face over there... is something missing?'),
  }));
  one('g_face', [0, -8.8], write({
    who: 'pigsy', kind: 'T13', text: '口', rounds: ['blank'], next: 'g_out', stand: [2.4, -9.4], focus: () => ({ ...yard(0, 2.6, -12.5, 8.6), tall: { y: 1.5, d: 10 } }),
    say: () => V('Mặt đá chặn đường mà không nói được: nó thiếu một thứ! Viết thứ đó ra cho nó.', 'The stone face blocks the way and cannot speak: it is missing something! Write that word for it.'),
    after: V('Mặt đá ngáp một cái thật dài. Đường đi nằm trong miệng nó!', 'The stone face gives a long yawn. The way on is through its mouth!'),
    does: () => { change({ mouth: 1 }); sfx.bite(); },
  }), { end: { mouth: 1 } });
  one('g_out', [0, -8.8], walk('pigsy', V('Chui vào miệng đá nào. Mong là nó không đói.', 'Into the stone mouth. Let us hope it is not hungry.'), 0, -11.6, V('Chui vào', 'Go in'), 'r_intro'));

  // ---- Scene 2: the mouse hole and the river -----------------------------------------------------------------------
  const two = (id: string, from: [number, number], step: Step, more: Partial<Part> = {}): void => add({ id, scene: 'river', from, step, ...more });
  two('r_intro', [0, 12.5], { who: 'wukong', say: V('Đường bị đá bịt kín, chỉ còn một cái hang chuột. Chú chuột kia đang cười chúng ta đấy.', 'Rocks fill the road, and only a mouse hole is left. That mouse is laughing at us.'), next: 'r_small', read: true, buttons: homeButton });
  two('r_small', [0, 11.5], teach({
    who: 'wukong', text: '小', next: 'r_hole', stand: [0, 10.6], focus: yard(0, 1.1, 10.6, 5.8),
    say: () => V('Viết theo nét mờ. Nhìn ta cho kỹ, kẻo mất dấu ta đấy!', 'Write over the faint strokes. Watch me closely, or you may lose me!'),
    does: ch => become(ch, { x: 0, y: 1.2, z: 10.6, size: .62 }, FOREVER), after: V('Ta bé bằng con chuột rồi!', 'I am as little as a mouse!'),
  }));
  two('r_hole', [0, 11.5], shift({
    who: 'sandy', chars: ['小', '大', '人'], words: ['小'], spot: [0, 8.6], next: 'r_ink', view: () => ({ x: 0, y: 1.2, z: 6, d: 5.6, yaw: 0 }),
    rounds: [{
      need: '小', pose: ch => ch === '小' ? { x: 0, y: .95, z: 6.5, size: .4 } : { x: 0, z: 6.6 }, end: {},
      say: V('Làm sao chui lọt hang chuột? Đi tới chữ mà ngươi cần.', 'How do we get through the mouse hole? Walk to the character you need.'),
      gag: ch => ch === '大' ? { text: V('To đùng, kẹt cứng! Chú chuột phải lấy vai đẩy ta ra. 大 là to.', 'Huge, and stuck! The mouse had to push me out with its shoulder. 大 is big.'), at: { size: 1.4 } } : { text: V('Cốp! Người thường thì đụng đầu vào đá. 人 là người.', 'Bonk! An ordinary person hits the rock. 人 is a person.') },
    }],
    after: V('Lọt rồi! Nhưng Bát Giới chui theo... và kẹt cứng.', 'Through! But Pigsy tried to follow... and he is stuck.'),
  }));
  two('r_ink', [0, 11], write({
    who: 'pigsy', kind: 'T8', text: '小', rounds: ['fade'], next: 'r_numbers', stand: [2.6, 9.2], focus: () => yard(0, 1.2, 6, 6.4),
    say: () => V('“Cứu ta! Làm ta bé lại đi!” Nhìn nhanh, mực sắp biến mất. Rồi viết chữ đó lên bụng Bát Giới.', '“Help! Make me little!” Look quickly, the ink is about to disappear. Then write it on Pigsy’s belly.'),
    does: () => { change({ shrink: 1 }); later(1, () => { change({ hole: 1 }); sfx.thud(); burst(0, 1.6, 5.4, 60, [0xa79fbd, 0x8f8aa8, 0xffffff]); }); },
    after: V('Bụp! Bát Giới bé tẹo bay ra, kéo sập cả đống đá. Đường thông rồi!', 'Pop! Tiny Pigsy flies out and the rocks come down with him. The road is open!'),
  }), { stuck: true, end: { hole: 1 } });
  two('r_numbers', [0, 2.6], teach({
    who: 'wukong', text: '一二三', next: 'r_bridge', stand: [0, 1.6], focus: yard(0, 1.35, 1.6, 6.4),
    say: ch => ({ 一: V('Gậy của ta đâu? Viết theo nét mờ.', 'Where is my staff? Write over the faint strokes.'), 二: V('Thêm một gậy nữa!', 'One more staff!'), 三: V('Và một gậy nữa. Đếm nét đi!', 'And one more. Count the strokes!') })[ch]!,
    does: ch => become(ch, { x: 0, y: 1.35, z: 1.6 }, FOREVER), after: V('Bao nhiêu nét thì bấy nhiêu gậy. Nhưng đến bốn thì khác đấy!', 'As many strokes as staffs. But at four that stops!'),
  }));
  const NUM = '一二三', bridge = (need: string, end: Partial<Mountain>, text: Both, next?: Both): Round => ({
    need, end, say: text, next, pose: ch => ({ x: BRIDGES[need], y: .16, z: ch === '二' && need === '二' ? -5.4 : -5, size: 1.5, flat: true }),
    enter: () => point(BRIDGES[need], 2.2, -5),
    gag: ch => NUM.indexOf(ch) < NUM.indexOf(need)
      ? { text: V(`Thiếu ván! Ngộ Không ra nửa cầu, nhìn xuống, rồi rơi tõm vào bụi cây. ${ch} chỉ có ${NUM.indexOf(ch) + 1} tấm.`, `Not enough planks! Wukong gets half-way, looks down, and drops into a bush. ${ch} is only ${NUM.indexOf(ch) + 1}.`), does: () => sfx.thud() }
      : { text: V(`Thừa ván! Tấm dư bật lên đập vào mũi Bát Giới. ${ch} là ${NUM.indexOf(ch) + 1} tấm lận.`, `Too many planks! The spare one flips up and hits Pigsy on the nose. ${ch} is ${NUM.indexOf(ch) + 1}.`), does: () => sfx.thud() },
  });
  two('r_bridge', [0, 2.6], shift({
    who: 'sandy', chars: ['一', '二', '三'], words: ['一', '二', '三'], spot: [0, .4], next: 'r_signs', view: need => ({ x: BRIDGES[need] * .8, y: .8, z: -4.6, d: 8, yaw: 0, pitch: .55 }),
    rounds: [
      bridge('二', { b2: 1 }, V('Cây cầu có mũi tên thiếu mấy tấm ván? Đếm ô trống, rồi biến thành chữ đó.', 'How many planks does the bridge under the arrow miss? Count the empty places and turn into that character.'), V('Khít luôn! Sang cây cầu bên kia.', 'A perfect fit! Now the bridge over there.')),
      bridge('三', { b3: 1 }, V('Còn cây cầu này? Đếm ô trống nhé.', 'And this bridge? Count the empty places.'), V('Khít luôn! Còn một cây cầu nữa.', 'A perfect fit! One bridge left.')),
      bridge('一', { b1: 1 }, V('Cây cầu cuối cùng. Thiếu mấy tấm?', 'The last bridge. How many are missing?')),
    ],
    after: V('Ba cây cầu đều liền. Qua sông thôi: bên kia có mùi đào!', 'All three bridges are whole. Over the river: I smell peaches!'),
  }), { end: { b1: 1, b2: 1, b3: 1 } });
  const basket = (i: number, a: Both): Thing => ({ x: BASKETS[i][0], z: BASKETS[i][1], word: NUM[BASKETS[i][2] - 1], proof: a });
  two('r_signs', [0, -1.6], liars({
    who: 'pigsy', from: [0, -7.6], words: ['一', '二', '三'], next: 'r_count',
    things: [basket(0, V('Bát Giới đếm: một, hai. 二 đúng rồi!', 'Pigsy counts: one, two. 二 is right!')), basket(1, V('Bát Giới đếm: một, hai, ba. 三 đúng rồi!', 'Pigsy counts: one, two, three. 三 is right!')), basket(2, V('Bát Giới nhìn mãi vẫn chỉ có một quả. 一 đúng rồi!', 'Pigsy looks and looks: only one peach. 一 is right!'))],
    rounds: [{ liar: 0, lie: '三' }, { liar: 2, lie: '二' }],
    say: V('Rổ đào! Nhưng một tấm biển ghi sai số quả. Đếm đi, rồi tới rổ đó.', 'Peach baskets! But one sign has the wrong number. Count, then walk to that basket.'),
    after: V('Giờ thì đúng cả. Bát Giới thề là chưa ăn quả nào.', 'Now they are all right. Pigsy swears he has not eaten any.'),
  }));
  const COUNT = [1, 0, 2];
  two('r_count', [0, -8], write({
    who: 'pigsy', kind: 'T13', text: COUNT.map(i => NUM[BASKETS[i][2] - 1]).join(''), rounds: ['blank'], next: 'r_out', stand: [8.6, -8.4],
    focus: at => { const [x, z] = BASKETS[COUNT[at]]; point(x, 2, z); return { x, y: 1, z, d: 5.6, side: .2, yaw: Math.atan2(-x, -7 - z) }; },
    say: at => [V('Biển rơi hết rồi! Rổ dưới mũi tên có mấy quả? Viết số đó.', 'The signs fell off! How many peaches are in the basket under the arrow? Write the number.'), V('Rổ này thì mấy quả?', 'And how many in this one?'), V('Rổ cuối cùng. Mấy quả?', 'The last basket. How many?')][at],
    after: V('Ba, hai, một: 三, 二, 一. Đếm được cả rồi!', 'Three, two, one: 三, 二, 一. You counted them all!'),
  }));
  two('r_out', [0, -8.4], walk('tripitaka', V('Có cái cổng đỏ sau mấy rổ đào. Tới đó nghỉ chân nhé.', 'There is a red gate behind the baskets. Let us rest there.'), 1.9, -14.4, V('Nghỉ chân', 'Rest here'), 'r_rest'));
  two('r_rest', [1.9, -14], { who: 'tripitaka', say: V('Nửa đường rồi! Bạn có thể nghỉ và về làng; lần sau vào cửa 一 sẽ đi tiếp từ đây.', 'Half-way up! You can rest and go back to the village; door 一 will bring you back to this spot.'), next: 'l_intro', read: true, buttons: homeButton });

  // ---- Scene 3: the living lifts -----------------------------------------------------------------------------------
  const three = (id: string, from: [number, number], step: Step, more: Partial<Part> = {}): void => add({ id, scene: 'lifts', from, step, ...more });
  const deck = (): number => .3 + now.lift * 3.7;
  three('l_intro', [0, 12.5], { who: 'sandy', say: V('Cái thang máy này còn sống, nhưng nó quên mất đường. Phải có người chỉ cho nó.', 'This lift is alive, but it forgot the way. Someone must show it.'), next: 'l_teach', read: true, buttons: homeButton });
  three('l_teach', [0, 11.5], teach({
    who: 'sandy', text: '上下', next: 'l_lift', stand: [2.6, 7.4], focus: yard(0, 2.5, TOWER.first, 9.4),
    say: ch => ch === '上' ? V('Viết theo nét mờ và nhìn cái thang.', 'Write over the faint strokes and watch the lift.') : V('Giờ thử chữ này xem!', 'Now try this one!'),
    does: ch => { become(ch, { x: 0, y: () => deck() + .95, z: TOWER.first }, FOREVER); change({ lift: ch === '上' ? 1 : 0 }); },
    after: V('Một vạch là mặt đất. Dấu ở phía nào thì thang đi phía đó.', 'The long line is the ground. The lift goes to the side where the mark is.'),
  }));
  const ridden = (ch: string): Omit<Form, 'ch' | 't'> => ({ x: 0, y: () => deck() + (ch === '小' ? .5 : .95), z: TOWER.first, size: ch === '小' ? .4 : 1 });
  three('l_lift', [0, 9.6], shift({
    who: 'pigsy', chars: ['上', '下', '小'], words: ['上', '下'], spot: [0, 5.6], next: 'l_signs', view: () => ({ x: 0, y: 2.5, z: TOWER.first, d: 9, yaw: 0 }),
    rounds: [
      { need: '上', pose: ridden, end: { lift: 1 }, enter: () => point(2.5, 5.9, TOWER.first), next: V('Đào về tay! Nhưng Bát Giới làm rơi chìa khóa mất rồi.', 'We have the peaches! But Pigsy dropped the key.'),
        say: V('Đào ở trên nóc kia, chỗ mũi tên! Biến thành chữ nào để thang đi đúng hướng?', 'The peaches are up there, under the arrow! Which character sends the lift the right way?'),
        gag: ch => ch === '下' ? { text: V('Thang tụt xuống, Bát Giới ngồi bệt giữa đám cỏ. 下 là xuống.', 'The lift sinks and Pigsy sits down in the grass. 下 is down.'), world: { lift: 0 } } : { text: V('Thang chẳng nhúc nhích, chỉ có ta bé tí. 小 là nhỏ.', 'The lift does not move, I just got tiny. 小 is small.') } },
      { need: '下', pose: ridden, end: { lift: 0 }, enter: () => point(-2.4, 2, TOWER.first + .4),
        say: V('Chìa khóa nằm dưới cỏ, chỗ mũi tên. Giờ thang phải đi hướng nào?', 'The key is down in the grass, under the arrow. Which way must the lift go now?'),
        gag: ch => ch === '上' ? { text: V('Cộc! Ta đụng đầu vào một đám mây. 上 là lên.', 'Bump! I hit my head on a cloud. 上 is up.'), at: { y: () => deck() + 1.3 }, does: () => sfx.thud() } : { text: V('Vẫn ở trên cao, chỉ có ta bé tí. 小 là nhỏ.', 'Still up here, and now I am tiny. 小 is small.') } },
    ],
    after: V('Có đào, có chìa khóa. Đi tiếp thôi!', 'We have peaches and a key. On we go!'),
  }), { end: { lift: 0 } });
  three('l_signs', [-2.4, -.4], liars({
    who: 'tripitaka', from: [0, -1.2], words: ['上', '下'], next: 'l_hunt',
    things: [
      { x: PERCH[0][0], z: PERCH[0][1], word: '上', proof: V('Con chim hót trên ngọn cột: “Ta ở trên cao, 上!”', 'The bird sings from the top of the pole: “I am up here, 上!”') },
      { x: PERCH[1][0], z: PERCH[1][1], word: '下', proof: V('Con ếch kêu dưới đất: “Ta ở dưới này, 下!”', 'The frog croaks from the ground: “I am down here, 下!”') },
      { x: PERCH[2][0], z: PERCH[2][1], word: '上', proof: V('Con diều vẫy đuôi trên đầu cột: “Trên này gió lắm, 上!”', 'The kite waves its tail high on the pole: “Windy up here, 上!”') },
    ],
    rounds: [{ liar: 1, lie: '上' }, { liar: 2, lie: '下' }],
    say: V('Mỗi tấm biển nói con vật hay đồ vật ở trên hay ở dưới. Một tấm nói dối. Đi tới đó!', 'Each sign says if its thing is up or down. One of them lies. Walk to it!'),
    after: V('Trên ra trên, dưới ra dưới. Ơ... mấy chữ cũ chạy đi đâu thế kia?', 'Up is up and down is down. Wait... where are those old words running?'),
  }));
  three('l_hunt', [0, -.6], {
    who: 'wukong', next: 'l_home', after: V('Bắt gọn cả ba! Nhìn kỹ mới thấy chúng khác nhau.', 'All three caught! Look closely and each one is different.'),
    ...hunt({
      chars: ['人', '大', '小', '口', '上'], seek: ['小', '人', '口'], ring: { x: 0, z: -5.4, r: 4.3 }, wrong: ch => CAUGHT[ch],
      ask: seek({ 小: V('Mấy chữ sổng ra rồi! Bắt chữ có nghĩa là “nhỏ”.', 'The characters got loose! Catch the one that means “small”.'), 人: V('Giờ bắt chữ “người”.', 'Now catch “person”.'), 口: V('Còn chữ “miệng” nữa!', 'And now “mouth”!') }),
    }),
  });
  three('l_home', [0, -7.6], write({
    who: 'sandy', kind: 'T13', text: '上下', rounds: ['blank'], next: 'l_out', stand: [2.6, -8], focus: () => yard(0, 2.6, TOWER.second, 9.4),
    say: at => at ? V('Tới lượt con ếch. Ao của nó ở đâu? Viết hướng đi cho thang.', 'Now the frog. Where is its pond? Write the way for the lift.') : V('Con chim muốn về tổ. Tổ ở đâu? Viết hướng đi cho thang.', 'The bird wants to go home to its nest. Where is it? Write the way for the lift.'),
    does: at => { ride = at + 1; }, after: V('Chim về tổ ở trên 上, ếch về ao ở dưới 下. Ai cũng có nhà!', 'The bird is home, up 上, and the frog is home, down 下!'),
  }), { end: { lift2: 0 } });
  three('l_out', [2.6, -8.4], walk('wukong', V('Đỉnh núi ngay trên kia. Đi vòng qua cái thang nào!', 'The top is just up there. Walk around the lift!'), 0, -15.6, V('Lên đỉnh núi', 'To the top'), 's_intro'));

  // ---- Scene 4: holding up the sky -----------------------------------------------------------------------------------
  const four = (id: string, from: [number, number], step: Step, more: Partial<Part> = {}): void => add({ id, scene: 'summit', from, step, ...more });
  const DUSK = { day: -.45, sun: 0, moon: 0 }, DAY = { day: 1, sun: 1, moon: 0 }, NIGHT = { day: -1, sun: 0, moon: 1 }, crow = (): void => sfx.crow();
  four('s_intro', [0, 12.5], { who: 'wukong', say: V('Trên đỉnh núi, trời không ra ngày cũng chẳng ra đêm: hai ngọn đèn trên trời đã bị nuốt mất.', 'At the top it is neither day nor night: both lamps of the sky were swallowed.'), next: 's_teach', read: true, buttons: homeButton }, { begin: DUSK });
  four('s_teach', [0, 11], teach({
    who: 'tripitaka', text: '日月', next: 's_shift', stand: [2.8, 3.4], focus: { ...yard(0, 4.2, -7, 13), pitch: .12, tall: { y: 6.6 } },
    say: ch => ch === '日' ? V('Viết theo nét mờ, rồi nhìn lên trời.', 'Write over the faint strokes, then look up at the sky.') : V('Giờ đến chữ này. Nhìn lên trời nữa nhé.', 'Now this one. Look up again.'),
    does: ch => { become(ch, { x: 0, y: 3.4, z: -6, size: 1.6 }); change(ch === '日' ? DAY : NIGHT); if (ch === '日') crow(); },
    after: V('Hai ngọn đèn của trời: một cho ban ngày, một cho ban đêm.', 'The two lamps of the sky: one for the day, one for the night.'),
  }), { begin: DUSK });
  four('s_shift', [0, 7.4], shift({
    who: 'sandy', chars: ['口', '日', '月'], words: ['日', '月'], spot: [0, 3.4], next: 's_hunt', view: () => ({ x: 0, y: 4, z: -7, d: 13, yaw: 0, pitch: .12 }),
    rounds: [
      { need: '日', pose: ch => ch === '日' ? { x: 0, y: 3.4, z: -6, size: 1.8 } : { x: 0, y: 2.6, z: -4, size: 1.5 }, end: DAY, enter: () => point(FLOWERS.sun[0], 3, FLOWERS.sun[1]), win: crow, next: V('Hoa vàng nở bung! Còn hoa trắng bên kia thì cụp lại.', 'The yellow flowers burst open! But the white ones over there close.'),
        say: V('Hoa vàng dưới mũi tên chỉ nở khi trời sáng. Biến thành chữ nào?', 'The yellow flowers under the arrow open only in daylight. Which character?'),
        gag: ch => ch === '月' ? { text: V('Đêm xuống, cú kêu, hoa vàng ngủ luôn. 月 là mặt trăng.', 'Night falls, an owl hoots, and the yellow flowers sleep on. 月 is the moon.'), world: NIGHT } : { text: V('Giữa trời há ra một cái miệng, ngáp một cái. Vẫn tối om! 口 là miệng.', 'A mouth opens in the sky and yawns. Still dark! 口 is a mouth.'), does: () => sfx.bite() } },
      { need: '月', pose: ch => ch === '月' ? { x: 0, y: 3.4, z: -6, size: 1.8 } : { x: 0, y: 2.6, z: -4, size: 1.5 }, end: NIGHT, enter: () => point(FLOWERS.moon[0], 3, FLOWERS.moon[1]),
        say: V('Hoa trắng dưới mũi tên chỉ nở về đêm. Biến thành chữ nào?', 'The white flowers under the arrow open only at night. Which character?'),
        gag: ch => ch === '日' ? { text: V('Ò ó o! Gà gáy inh ỏi, Bát Giới bật dậy cáu um lên. 日 là mặt trời.', 'Cock-a-doodle-doo! The rooster crows and Pigsy wakes up furious. 日 is the sun.'), does: crow } : { text: V('Cái miệng trên trời hát ru, sai cả nhạc. Trời vẫn sáng! 口 là miệng.', 'The mouth in the sky sings a lullaby, off key. Still bright! 口 is a mouth.'), does: () => sfx.bite() } },
    ],
    after: V('Cả hai loại hoa đều đã nở. Nhưng hai chữ ấy vừa nhảy khỏi bầu trời!', 'Both kinds of flowers have opened. But those two characters just jumped out of the sky!'),
  }), { begin: DUSK, end: { day: -.2, sun: 0, moon: 0 } });
  four('s_hunt', [0, 5.4], {
    who: 'wukong', next: 's_sky', after: V('Ba chữ 日, 月, 口 giống nhau lắm. Đếm vạch bên trong: 口 không có, 日 một, 月 hai.', '日, 月 and 口 look alike. Count the lines inside: 口 has none, 日 one, 月 two.'),
    ...hunt({
      chars: ['日', '月', '口', '二', '三'], seek: ['月', '日'], ring: { x: 0, z: 0, r: 4.1 }, wrong: ch => CAUGHT[ch],
      ask: seek({ 月: V('Bắt chữ “mặt trăng”! Cẩn thận, có mấy chữ rất giống nhau.', 'Catch “moon”! Careful, some of them look very much alike.'), 日: V('Giờ bắt chữ “mặt trời”!', 'Now catch “sun”!') }),
    }),
  }, { begin: { day: 0 }, end: DUSK });
  four('s_sky', [0, 5.4], write({
    who: 'tripitaka', kind: 'T13', text: '日月', rounds: ['blank'], next: 's_learn', stand: [2.8, 3.4], focus: () => ({ ...yard(0, 4.2, -7, 13), pitch: .12, tall: { y: 6.6 } }),
    say: at => at ? V('Đêm đầy sao, mà hoa trắng vẫn chờ. Trên trời còn thiếu gì? Viết ra!', 'A night full of stars, and still the white flowers wait. What is missing from the sky? Write it!') : V('Hoa vàng ngước lên trời tìm một thứ. Trên trời thiếu gì? Viết ra!', 'The yellow flowers look up for something. What is missing from the sky? Write it!'),
    does: at => { if (at) { waiting = []; change(NIGHT); } else { change(DAY); crow(); later(2.2, () => change({ day: -1, sun: 0 })); } },
    after: V('Trời lại có 日 cho ban ngày và 月 cho ban đêm.', 'The sky has 日 for the day and 月 for the night again.'),
  }), { end: { day: .35, sun: 0, moon: 0 } });
  four('s_learn', [0, 3], teach({
    who: 'wukong', text: '天', next: 's_fall', stand: [0, 1.6], focus: yard(0, 1.9, 1.6, 7.4),
    say: () => V('Răng rắc... Cái gì nứt trên đầu thế? Viết theo nét mờ: ta dang tay, và phía trên đầu...', 'Crack... What is breaking up there? Write over the faint strokes: I spread my arms, and above my head...'),
    does: ch => { become(ch, { x: 0, z: 1.6, size: 1 }, FOREVER); change({ fall: .45 }); sfx.thud(); }, after: V('大 mà thêm một nét trên đầu: đó là bầu trời!', '大 with one more line above the head: that is the sky!'),
  }));
  four('s_fall', [0, 5], shift({
    who: 'pigsy', chars: ['大', '天', '人'], words: ['天'], spot: [0, .6], next: 's_hunt2', pitch: .14, view: () => ({ x: 0, y: 3, z: -4.6, d: 12, yaw: 0, pitch: .08 }),
    rounds: [{
      need: '天', pose: ch => ({ x: 0, z: -4.4, size: ch === '人' ? 1.3 : 2.1 }), end: { fall: 1 },
      say: V('Trời sập! Cần chữ có cả bầu trời trên đầu. Biến thành chữ nào?', 'The sky is falling! We need the character with the whole sky above its head. Which one?'),
      gag: ch => ch === '大' ? { text: V('Khỏe thì khỏe, nhưng trời tì ngay lên mũi ta! 大 thiếu một nét ở trên.', 'Strong enough, but the sky is sitting on my nose! 大 lacks a line on top.'), world: { fall: 1.12 } } : { text: V('Trời đè ta lún xuống tận cổ! 人 chỉ là một người thôi.', 'The sky pushes me into the ground up to my neck! 人 is only a person.'), world: { fall: 1.14 } },
    }],
    after: V('Trời đứng yên rồi! Chữ có trời trên đầu là 天.', 'The sky holds! The character with the sky above its head is 天.'),
  }), { begin: { fall: .88 }, end: { fall: .85 } });
  four('s_hunt2', [0, 7], {
    who: 'pigsy', next: 's_ink', pitch: .2, after: V('Bắt được rồi! Nhưng ai sẽ viết nó lại lên trời đây?', 'Got it! But who will write it back into the sky?'),
    ...hunt({ chars: ['天', '大', '人', '二', '下'], seek: ['天'], ring: { x: 0, z: 2, r: 4.2 }, wrong: ch => CAUGHT[ch], ask: () => V('Ối, chữ “trời” chạy mất rồi! Bắt nó, nhanh lên. Đừng nhầm với chữ “to”!', 'Oh no, “sky” ran away! Catch it, quick. Do not mix it up with “big”!') }),
  });
  four('s_ink', [0, 3], write({
    who: 'tripitaka', kind: 'T8', text: '天', rounds: ['fade'], next: 's_final', stand: [3, .4], focus: () => ({ ...yard(0, 3, -4.6, 11.5), pitch: .08, tall: { y: 1.8, d: 14 } }),
    say: () => V('Nhìn nhanh! Mực sắp biến mất. Rồi viết lại từ trí nhớ để chống trời.', 'Look quickly! The ink is about to disappear. Then write it from memory to hold up the sky.'),
    does: () => { skyHeld.on = true; change({ fall: 1 }); sfx.gong(); }, after: V('Trời vững lại rồi. Nhưng... Ngộ Không đâu?', 'The sky is steady again. But... where is Wukong?'),
  }), { end: { fall: .85 } });
  const TOP = { x: 0, z: -4.4 };
  four('s_final', [0, 3], write({
    who: 'sandy', kind: 'T13', text: '人大', rounds: ['blank'], next: 's_end', stand: [3, .4], focus: () => ({ ...yard(0, 3, -4.6, 11.5), pitch: .08, tall: { y: 1.8, d: 14 } }),
    enter: () => become('', { ...TOP }, FOREVER),
    say: at => at ? V('Anh ấy đứng dậy rồi! Giờ cho anh ấy dang tay thật rộng. Viết chữ “to”!', 'He is standing again! Now make him spread his arms wide. Write “big”!') : V('Biến hóa nhiều quá, Ngộ Không quên mất hình của chính mình! Đầu tiên, viết cho anh ấy hình một người.', 'After so many changes, Wukong forgot his own shape! First, write him the shape of a person.'),
    does: at => {
      become(at ? '大' : '人', { ...TOP, size: 2.1 }, FOREVER);
      if (at) later(1.1, () => { become('天', { ...TOP, size: 2.1 }, FOREVER); change({ fall: 1, day: .8 }); sfx.win(); say(lineOf('sky_big')); });
    },
    after: V('人 dang tay thành 大. 大 đội trời thành 天!', '人 spreads his arms and becomes 大. 大 holds up the sky and becomes 天!'),
  }), { end: { fall: .45, day: .8 } });
  four('s_end', [0, 3], {
    who: 'wukong', say: V('Mười hai chữ, mười hai hình. Mai quay lại nhé: cổng làng sẽ hỏi thăm chúng!', 'Twelve words, twelve shapes. Come back tomorrow: the village gate will ask after them!'), card: () => wonCard(WORDS, g), read: true,
    enter: () => { standAt(0, 3, Math.PI); sfx.win(); }, buttons: () => [{ text: V('Về làng', 'Back to the village'), key: 'Enter', press: () => { save.at.mountain = 'done'; leave(); } }],
  });
  addSteps(Object.fromEntries(parts.map(p => [p.id, p.step])));
  world.add(shape);
}

/** Has the stage been finished? */
export const mountainDone = (): boolean => save.at.mountain === 'done';
/** Goes in through door 一, to the step the player left. */
export function enterMountain(): void {
  if (!parts.length) build();
  setTitles({ place: V('Cửa 一: 72 phép biến hóa', 'Door 一: 72 Transformations') });
  setHere({ tick, draw, hero });
  Object.assign(g, { won: [], clean: 0, asked: 0 });
  const id = save.at.mountain;
  restoring = true;
  to(id && byId.has(id) ? id : 'g_intro');
}
