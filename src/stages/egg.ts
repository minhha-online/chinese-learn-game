// Stage 7, Who Ate the Egg?: the house behind door 七 (design/land-1-spec.md, design/land-1-plan.md Session 7).
// The player builds the questions. What they can be, who answers what, and what proves whom is in src/game/egg.ts.
import { recorded, say, sfx } from '../audio';
import { tune } from '../config';
import { about, lineOf } from '../content/content';
import { ANSWERS, CLUES, SLOTS, SUSPECTS, arrange, clueIn, judge, misplaced, missing, promising, type Clue, type Round, type Suspect } from '../game/egg';
import { clamp, shuffle } from '../game/math';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import * as shared from '../play/craft';
import { CARD_AFTER, WIDE, YARD, drawEar, start, tickEar, type Claim, type Craft, type Heard, type Spot } from '../play/craft';
import { hunt } from '../play/crowd';
import { forge, type Smithing } from '../play/forge';
import { setHere } from '../play/here';
import { mend } from '../play/mend';
import { standAt } from '../play/move';
import { showNotes, type Note } from '../play/notes';
import { setTitles } from '../play/panel';
import { V, addSteps, g, me, missed, nextRound, paint, q, rng, save, solved, step, store, to, type Focus, type Step, type Target } from '../play/play';
import { bar } from '../world/cloud';
import { CHAIR, PLACES, SEAT, TABLE, TOP, YARD_AT, banner, clearHouse, folk, house, reveal, show, stuff, voice, type Body, type Mood, type Thing } from '../world/egg';
import { burst, clearProps, glyphs, putBoard, putGlyph, setSky, showPlace } from '../world/scene';

/** The words of the two chapters. */
export const CHAPTER1 = ['猫', '狗', '桌子', '椅子', '在', '里', '外边', '杯子', '有', '没有', '东西', '这', '那'], CHAPTER2 = ['谁', '什么', '哪儿', '吗', '了', '不', '看见', '知道', '问', '说', '对', '哪个'];
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];

// ---- The house now ---------------------------------------------------------------------------------------------------
interface House { day: number; dark: number }
const MORNING: House = { day: .45, dark: 0 };
let goal: House = { ...MORNING }, now: House = { ...MORNING }, inside = false, restoring = false, carded = false, waiting: { t: number; f: () => void }[] = [];
const later = (t: number, f: () => void): void => { waiting.push({ t, f }); };
/** A character standing large in the room. */
let big: string | null = null;
/** Whose words are on the panel, when it is one of the house. */
let speaker: Suspect | null = null;

function tick(dt: number): void {
  for (const w of waiting.slice()) if ((w.t -= dt) <= 0) { waiting.splice(waiting.indexOf(w), 1); w.f(); paint(); }
  now.day += clamp(goal.day - now.day, -dt * .5, dt * .5); now.dark += clamp(goal.dark - now.dark, -dt * 1.5, dt * 1.5);
  tickEar(dt);
  if (q.done && q.pad && !carded && q.t >= CARD_AFTER) { carded = true; paint(); }
}
function draw(t: number): void {
  if (!inside) return;
  setSky(now.day, now.dark); house().draw(t); drawEar(t); drawNotes();
  if (big) { putGlyph(4, big, 0, 4.1 + Math.sin(t * 2) * .05, -2.4, 2.3); glyphs[4].rotation.y = Math.sin(t * 1.2) * .14; }
}
const put = (k: Body, x: number, z: number, mood: Mood = '', r = 0, y = 0): void => { folk[k] = { x, z, r, y, mood }; };
/** Empties the room but for its own table and chair, the plate the egg was on, and Dad's cup. */
const settle = (): void => { clearHouse(); show('table', ...TABLE); show('chair', ...CHAIR); show('plate', TABLE[0], TABLE[1], { y: TOP }); show('cup', ...CHAIR, { y: SEAT }); };
const place = (x: number, z: number): void => { Object.assign(me, { x, z, r: Math.PI, goal: null }); };
const craft: Craft = { later, settle, place, host: () => put('pigsy', -1.5, .1, '', .3), large: ch => { big = ch; put('pigsy', -5.1, 1, '', .9); } };
const teach = shared.teach.bind(null, craft), impostor = shared.impostor.bind(null, craft), lies = shared.lies.bind(null, craft), naming = shared.naming.bind(null, craft), correct = shared.correct.bind(null, craft), byEar = shared.byEar.bind(null, craft);
/** Good and bad news. */
const poof = (x: number, z: number, cols = GOLD, n = 26): void => { burst(x, 1.4, z, n, cols); };

// ---- The steps ------------------------------------------------------------------------------------------------------
interface Part { id: string; step: Step; begin?: Partial<House>; end?: Partial<House>; /** The notebook lies open. */ notes?: boolean }
const parts: Part[] = [], byId = new Map<string, Part>();

function add(p: Part): void {
  const { enter, onSolved } = p.step;
  p.step.enter = () => {
    waiting = []; carded = false; big = null; speaker = null; reveal.yolk = ['ea_truth', 'ea_ten', 'ea_end'].includes(p.id); settle(); goal = { ...MORNING, ...p.begin };
    if (!inside || restoring) { inside = true; now = { ...goal }; showPlace(house()); standAt(0, 6.4, Math.PI); }
    restoring = false;
    save.at.egg = p.id; save.at.here = 'egg'; store();
    enter?.();
  };
  p.step.onSolved = () => { onSolved?.(); Object.assign(goal, p.end); };
  parts.push(p); byId.set(p.id, p);
}

let goHome: () => void = () => {};
/** What happens when the player leaves the house. */
export function onLeaveEgg(f: () => void): void { goHome = f; }
function leave(): void { inside = false; big = null; clearHouse(); drawNotes(); bar.visible = false; save.at.here = 'square'; store(); goHome(); }
const homeButton: Step['buttons'] = () => [{ text: V('Nghỉ, về làng', 'Rest, back to the village'), key: 'N', press: leave }];

// ---- The suspects and the notebook ---------------------------------------------------------------------------------------
const NAME: Record<Suspect, Both> = { pigsy: V('Bát Giới', 'Pigsy'), cat: V('Con mèo', 'The cat'), dog: V('Con chó', 'The dog'), dad: V('Bố', 'Dad') };
const BODY: Record<Suspect, Body> = { pigsy: 'pigsy', cat: 'cat', dog: 'dog', dad: 'ba' };
const nameNow = (): Both | null => q.note && !q.done && speaker ? NAME[speaker] : null;
const TITLE = V('Sổ tay: họ đã nói gì', 'Notebook: what they said');
/** The clues found so far, kept in the save, so the player can leave in the middle of the questioning. */
const found = (): string[] => (save.at.egg_clues ?? '').split(' ').filter(Boolean);
/** What each clue sounded like when it was found. A step opened by itself has them all. */
const lineOfClue = (c: Clue): string => found().find(f => f.startsWith(`${c.id}:`))?.split(':')[1] ?? c.lines[0];
const clueIds = (): string[] => found().map(f => f.split(':')[0]);
let fresh: string | undefined;
function drawNotes(): void {
  const open = inside && !!byId.get(q.id)?.notes && g.scene === 'play', got = clueIds(), all = q.id === 'ea_accuse';
  // The buns he has say less than the buns he ate: one line for Pigsy is enough.
  const list: Note[] | null = open ? [...CLUES.first, ...CLUES.second].filter(c => (all || got.includes(c.id)) && !(c.id === 'buns' && (all || got.includes('ate')))).map(c => ({ id: c.id, who: NAME[c.who], zh: lineOf(lineOfClue(c)) })) : null;
  showNotes(TITLE, list?.length ? list : null, n => { say(n.zh); if (!q.done) { const a = about(n.zh); if (a) { q.note = { text: V('Trong sổ tay của bạn.', 'From your notebook.'), word: n.zh, x: me.x, z: me.z, reach: .5 }; q.msg = null; speaker = [...CLUES.first, ...CLUES.second].find(c => c.id === n.id)!.who; paint(); } } }, fresh, !!banner.text?.endsWith('？'));
}

/** The house on the morning after: everyone in their place. */
function gather(): void {
  settle(); put('cat', PLACES.cat[0], PLACES.cat[1]); put('pigsy', PLACES.pigsy[0], PLACES.pigsy[1], 'hide'); put('ba', PLACES.dad[0], PLACES.dad[1], '', -.12); put('dog', PLACES.dog[0], PLACES.dog[1]);
  show('water', -3.1, -3.7); show('papers', 5.5, -3.5); show('buns1', 5.35, -4.9, { size: .62 }); put('hen', 7, -4.2, '', -.6);
}

// ---- Boards in a row --------------------------------------------------------------------------------------------------
const Z = .4, X = (i: number, n: number): number => (i - (n - 1) / 2) * (n > 3 ? 2.62 : 3.1);
const ROW = (n: number): Focus => ({ ...WIDE, y: 2.3, pitch: .2, d: n > 3 ? 12.8 : 12, tall: { y: 1.9, d: n > 3 ? 20 : 17 } });
/** The room and the yard in one view. */
const ROOM: Focus = { x: 0, y: 1.9, z: -4, d: 11.4, yaw: 0, pitch: .2, tall: { y: 1.9, d: 16.5 } };
const phrase = (text: string, x = 0, z = -2.6): void => { Object.assign(banner, { text, x, z }); };
/** Seconds something silly is watched before the boards come back. */
const SHOW = 3.2;

const REDO = V('Xếp lại', 'Start over');

/** slots: the boards, one row after the other. want: every sentence that is right. slip: the words a wrong one used wrongly; none: it
 *  was good Chinese, so nothing is counted. look: what is shown alone before the boards of this round come. */
interface Errand { slots: readonly (readonly string[])[]; want: string[][]; line: (got: string[]) => string; say: Both; does: (got: string[], right: boolean) => void; gag: (got: string[]) => Both; slip: (got: string[]) => string[]; said?: Both; look?: Focus }
/** Do As I Say (T6), with more than one right way to say it. */
function orders(o: { who: Step['who']; words: string[]; rounds: Errand[]; next: string; after: Both }): Step {
  let r = 0, got: string[] = [], choices: string[] = [], still = false, look: Focus | null = null;
  const lay = (): void => { clearProps(); q.gone = []; choices = shuffle(o.rounds[r].slots[got.length], rng); choices.forEach((ch, i) => putBoard(i, { hz: ch }, X(i, choices.length), Z - .7, X(i, choices.length), 9)); phrase(got.join('') + '□'.repeat(o.rounds[r].slots.length - got.length)); };
  const again = (): void => { got = []; still = false; settle(); o.rounds[r].does([], false); lay(); start(craft); };
  /** The next round. What must be seen first stands there alone for a moment. */
  const open = (): void => {
    const e = o.rounds[r]; if (!e.look) { again(); return; }
    got = []; still = true; look = e.look; settle(); e.does([], false); place(-5.4, -.6); paint(); later(SHOW, () => { look = null; again(); });
  };
  const obey = (right: boolean): void => { clearProps(); place(-5.4, -.6); o.rounds[r].does(got, right); phrase(got.join('')); };
  const target = (ch: string, i: number): Target => {
    const e = o.rounds[r], all = [...got, ch], fits = e.want.some(w => all.every((x, k) => x === w[k])), at = { x: X(i, choices.length), z: Z, reach: 1.25, y: 3.4, id: ch, button: V('Chọn chữ này', 'Take this one'), poor: !fits };
    if (all.length < e.slots.length) return { ...at, act: () => { got = all; if (recorded(ch)) say(ch); sfx.good(); burst(at.x, 1.8, Z, 14, GOLD); lay(); start(craft); paint(); } };
    if (fits) return { ...at, act: () => {
      got = all; obey(true); const line = e.line(got);
      if (r === o.rounds.length - 1) { solved(line); return; }
      still = true; nextRound(e.said ?? V('Đúng y như bạn nói! Tiếp nào.', 'Just as you said! Next one.')); say(line); q.t = -SHOW; later(SHOW, () => { r++; open(); });
    } };
    return { ...at, act: () => { const text = e.gag(all), words = e.slip(all); if (words.length) missed(text, undefined, words); else { q.msg = text; sfx.thud(); } got = all; still = true; obey(false); paint(); later(SHOW, again); } };
  };
  return {
    who: o.who, name: nameNow, kind: 'T6', words: o.words, next: o.next, after: o.after, apart: true, max: 4, at: () => ({ x: 0, z: 0 }), watch: () => look ?? (still || q.done ? ROOM : ROW(choices.length)),
    buttons: () => got.length && !still && !q.done ? [{ text: REDO, key: 'R', press: () => { again(); paint(); } }] : [],
    say: () => { const s = o.rounds[r].say, zh = got.join(''); return zh && !still ? V(`${s.vi} Bạn đang nói: ${zh}...`, `${s.en} You are saying: ${zh}...`) : s; },
    enter: () => { r = 0; look = null; open(); }, go: () => still ? [] : choices.map(target),
  };
}

// ---- The interrogation ------------------------------------------------------------------------------------------------
/** What people do beside what they say. Never what it means. */
const ASIDE: Record<string, Both> = {
  eg_a_two: V('Hắn chìa tay ra. Đếm xem!', 'He holds out his hands. Count them!'), eg_a_no2: V('Hắn chìa tay ra: chỉ có bánh bao.', 'He holds out his hands: nothing but buns.'),
  eg_a_one: V('Con chó đẩy cái bánh ra khoe. Ai cho nó thế?', 'The dog pushes it forward to show you. Who gave it that?'), eg_a_cup: V('Cái cốc ấy ở trên ghế.', 'That cup is on the chair.'),
  eg_a_havenot: V('Tay không, chẳng có quả trứng nào.', 'Empty hands, and no egg.'), eg_a_pighas: V('Bát Giới kêu oai oái: “Ta á? Đâu nào?”', 'Pigsy squeals: “Me? Where?”'),
  eg_cup_thing: V('Con mèo liếm chân, không nói thêm.', 'The cat licks its paw, and says no more.'), eg_a_loves: V('Mắt sáng lên long lanh.', 'What a sparkle in those eyes.'),
  eg_a_nobody: V('Cả nhà lùi lại một bước. Hỏi gì mà ghê thế!', 'Everyone takes a step back. What a question!'), eg_a_sawpig: V('Con chó hất mũi về phía mấy cái lá gói bánh ngoài sân.', 'The dog points its nose at the bun leaves in the yard.'),
  eg_a_sawdad: V('Con mèo nhìn lên trần nhà. Mèo thức cả đêm mà.', 'The cat looks at the ceiling. Cats are up all night.'), eg_a_tea: V('Từ đây không nhìn được vào trong cốc.', 'You cannot see into the cup from here.'),
  eg_a_secret: V('Muốn mèo nói thì phải hỏi đúng câu.', 'To make a cat talk, ask it the right question.'), eg_a_empty: V('Cái cốc bé tí thế kia, ai chui cho lọt?', 'Who would fit into such a small cup?'),
  eg_a_pigate: V('Bố chỉ thẳng vào Bát Giới. Bát Giới há hốc mồm.', 'Dad points straight at Pigsy. Pigsy’s jaw drops.'), eg_a_ate2: V('Hắn xoa bụng, hơi đỏ mặt.', 'He pats his belly and blushes a little.'),
};
const MORE = V('Hỏi người khác câu này, hoặc đặt câu hỏi mới.', 'Ask somebody else the same, or build a new question.');
/** What a badly built question sounds like to the house. */
function gag(kind: string, [who, verb, what]: string[]): Both {
  const zh = who + verb + what;
  if (kind === 'place') return what === '鸡蛋' ? V(`${zh}: “ở quả trứng”?! Bát Giới cố ngồi lên một quả trứng và lăn quay ra đất. Sau 在 phải là một nơi chốn.`, `${zh}: “at egg”?! Pigsy tries to sit on an egg and rolls over. After 在 comes a place.`) : V(`${zh}: “ở cái gì”?! Bát Giới nhìn xuống: “Ta ở trong... quần áo của ta.” 在 cần một nơi chốn: hỏi 哪儿.`, `${zh}: “at what”?! Pigsy looks down: “I am in... my clothes.” 在 wants a place: ask with 哪儿.`);
  if (kind === 'where') return V(`${zh}: “có ở đâu”?! Bát Giới lộn hết túi ra tìm một cái “ở đâu”. 哪儿 đi với 在.`, `${zh}: “has where”?! Pigsy turns out his pockets, looking for a “where”. 哪儿 goes with 在.`);
  if (kind === 'inside') return V(`${zh}: “trong cốc” mà cũng biết ${verb.startsWith('看') ? 'nhìn' : 'ăn'} à? Bát Giới cố chui đầu vào cốc để thử, và mắc kẹt. Nơi chốn thì chỉ 有 thôi.`, `${zh}: can “in the cup” ${verb.startsWith('看') ? 'see' : 'eat'}? Pigsy tries it with his head in a cup, and gets stuck. A place only 有, has.`);
  if (kind === 'double') return who === '谁' ? V('Hỏi hai lần một lúc! Bát Giới chóng mặt ngã ngồi. Câu bắt đầu bằng 谁 đã là câu hỏi rồi, bỏ 吗 đi.', 'Two questions at once! Pigsy gets dizzy and sits down. A sentence that begins with 谁 asks already: leave 吗 out.') : V('Hỏi hai lần một lúc! Bát Giới chóng mặt ngã ngồi. 哪儿 đã là câu hỏi rồi, bỏ 吗 đi.', 'Two questions at once! Pigsy gets dizzy and sits down. 哪儿 asks already: leave 吗 out.');
  if (kind === 'any') {
    const one = what === '谁', gi = one ? 'ai' : 'gì', any = one ? 'anyone' : 'anything', [vi, en] = who === '杯子里' ? [`trong cốc có ${gi} không?`, `is there ${any} in the cup?`] : verb === '有' ? [`bạn có ${gi} không?`, `do you have ${any}?`] : verb === '看见了' ? [`bạn có nhìn thấy ${gi} không?`, `did you see ${any}?`] : verb === '吃了' ? [`bạn đã ăn ${gi} chưa?`, `did you eat ${any}?`] : [`bạn có ăn ${gi} không?`, `do you eat ${any}?`];
    return V(`${zh}吗: câu này đúng, nhưng nghĩa là “${vi}”, chỉ để trả lời có hay không. Muốn hỏi “${one ? 'ai' : 'cái gì'}” thì bỏ 吗 đi.`, `${zh}吗: good Chinese, but it means “${en}”, a yes-or-no question. To ask “${one ? 'who' : 'what'}”, leave 吗 out.`);
  }
  if (kind === 'tell') return who === '杯子里' ? V(`Bạn vừa nói: “Trong cốc có trứng.” Cả nhà gật gù: “Ồ, thế à?” Đó là kể, chưa phải hỏi. Thêm 吗 vào cuối!`, 'You just said: “There is an egg in the cup.” Everyone nods: “Oh, is there?” That tells, it does not ask. Add 吗 at the end!') : V(`${zh}: bạn KỂ chứ chưa HỎI! Bát Giới sờ khắp người: “Ta á? Thật à? Lúc nào?” Thêm 吗 vào cuối để hỏi.`, `${zh}: you TOLD him, you did not ask! Pigsy pats himself all over: “I did? Really? When?” Add 吗 at the end to ask.`);
  if (who === '鸡蛋') return what === '鸡蛋' ? V('Trong trứng có trứng? Con gà mái ngoài sân tự hào ngẩng cao đầu.', 'An egg that has an egg? The hen in the yard looks very proud.') : V('Quả trứng thì có gì? Bát Giới đáp ngay: “Có vị ngon!” Đúng ngữ pháp, nhưng chẳng giúp được gì.', 'What does an egg have? “A good taste!” says Pigsy. Good Chinese, but no help at all.');
  if (verb === '有') return V(`“${who === '你' ? 'Bạn' : 'Ai'} có ai?” Con mèo đáp: “Tôi có tất cả các người.” Đúng ngữ pháp, nhưng chẳng ai hiểu để làm gì.`, `“${who === '你' ? 'Whom do you have' : 'Who has whom'}?” The cat says: “I have you all.” Good Chinese, but what is it good for?`);
  return V('“Ăn thịt ai?!” Cả nhà nhìn nhau rồi cùng nhìn con mèo. Đúng ngữ pháp, nhưng nghe sợ quá!', '“Eat whom?!” They look at each other, then all look at the cat. Good Chinese, but how scary!');
}
const DEFENCE: Record<string, Both> = {
  八戒: V('“Ta biết ngay mà! Mất gì cũng tại ta!” Bát Giới giậm chân. “Chứng cứ đâu?” Hỏi thêm rồi hãy đánh chiêng.', '“I knew it! It is always me!” Pigsy stamps his foot. “Where is your proof?” Ask some more before you strike the gong.'),
  猫: V('Con mèo chậm rãi giơ hai cái chân mềm ra, rồi ngáp. Chưa có chứng cứ thì nó chẳng buồn cãi. Hỏi thêm đã!', 'The cat slowly holds up two soft paws, and yawns. Without proof it will not even argue. Ask some more!'),
  狗: V('Con chó nghiêng đầu, vẫy đuôi, rồi mang trả bạn... cái dép. Chưa có chứng cứ đâu. Hỏi thêm đã!', 'The dog tilts its head, wags its tail, and brings you... a slipper. That is no proof. Ask some more!'),
  爸爸: V('“Tôi á?!” Bố chống nạnh. “Thám tử phải có chứng cứ chứ!” Hỏi thêm rồi hãy đánh chiêng.', '“ME?!” Dad puts his hands on his hips. “A detective needs proof!” Ask some more before you strike the gong.'),
};
const HINT: Record<string, Both> = {
  buns: V('Đường Tăng nói nhỏ: Bát Giới giấu tay sau lưng. Hỏi thẳng xem hắn có trứng không, và nhớ chữ 吗.', 'Tripitaka whispers: Pigsy hides his hands. Ask him straight out if he has an egg, and remember 吗.'),
  cup: V('Đường Tăng nói nhỏ: ai cũng đang có một thứ. Hỏi từng người xem họ có 什么.', 'Tripitaka whispers: everyone has something. Ask each of them 什么 they have.'),
  thing: V('Đường Tăng nói nhỏ: mèo biết mọi ngóc ngách. Hỏi nó quả trứng ở 哪儿.', 'Tripitaka whispers: the cat knows every corner. Ask it 哪儿 the egg is.'),
  ate: V('Đường Tăng nói nhỏ: Bát Giới no căng bụng. Hắn đã ăn 什么?', 'Tripitaka whispers: Pigsy’s belly is full. 什么 did he eat?'),
  alibi: V('Đường Tăng nói nhỏ: con chó ở ngoài sân cả đêm. Nó đã nhìn thấy 谁?', 'Tripitaka whispers: the dog was in the yard all night. 谁 did it see?'),
  night: V('Đường Tăng nói nhỏ: con mèo thức cả đêm trong nhà. Nó đã nhìn thấy 谁?', 'Tripitaka whispers: the cat was up all night in the house. 谁 did it see?'),
  tea: V('Đường Tăng nói nhỏ: cái cốc trên ghế ấy, bên trong có 什么? Hỏi từng người xem.', 'Tripitaka whispers: that cup on the chair, 什么 is in it? Ask each of them.'),
};

/** The questioning (T6): the player builds a question from boards, then puts it to whom they like. base: the words nobody gets round. */
function interrogate(o: { round: Round; base: string[]; next: string; say: Both; after: Both }): Step {
  type Mode = 'build' | 'ask' | 'show' | 'name';
  const slots = SLOTS[o.round] as readonly (readonly string[])[], extra = new Set<string>(), first = o.round === 'first';
  let mode: Mode = 'build', got: string[] = [], choices: string[] = [], held: string | null = null, asked: Suspect[] = [], dry = 0, watching: Suspect | null = null, sideX = 4.7, sideZ = .9, again = false, tip: Both | null = null;
  const open = (): Clue[] => missing(o.round, clueIds());
  const full = (): boolean => got.length === slots.length;
  const hush = (): void => { q.note = null; speaker = null; voice.of = null; watching = null; };
  const lay = (): void => {
    clearProps(); stuff.delete('bell'); stuff.delete('gong');
    if (mode === 'build') {
      if (full()) { putBoard(0, { hz: '吗' }, -1.9, Z - .7, -1.9, 9); show('bell', 1.9, Z - .6); choices = []; } else { choices = shuffle(slots[got.length], rng); choices.forEach((ch, i) => putBoard(i, { hz: ch }, X(i, choices.length), Z - .7, X(i, choices.length), 9)); }
      phrase(got.join('') + '□'.repeat(slots.length - got.length));
    } else if (mode === 'name') { choices = ['八戒', '猫', '狗', '爸爸']; choices.forEach((ch, i) => putBoard(i, { hz: ch }, X(i, 4), Z - .7, X(i, 4), 9)); }
    else { banner.text = null; if (held) { if (watching) phrase(held, PLACES[watching][0] * .8, -4.8); else phrase(held, .2); } if (mode === 'ask') { [sideX, sideZ] = innerHeight > innerWidth ? [2.2, 1.9] : [4.7, 0]; putBoard(0, { hz: '□□□' }, -sideX, sideZ, -sideX, 9, -1.15); if (!first) show('gong', sideX, sideZ, { size: .72 }); } }
  };
  const turn = (m: Mode): void => { mode = m; q.gone = []; lay(); };
  const build = (): void => { got = []; held = null; asked = []; hush(); q.msg = tip; turn('build'); start(craft); paint(); };
  /** A hint from Tripitaka once enough went by without a clue. It stays until the next clue. */
  const help = (): boolean => { if (dry < tune.ask_hint_after || !open().length) return false; tip = HINT[open()[0].id]; dry = 0; return true; };
  const oops = (kind: string, blame?: string): void => {
    dry += 2; // a sentence that does not work counts double
    const text = gag(kind, got); if (blame) { extra.add(blame); missed(text, undefined, [blame]); } else { q.msg = text; sfx.thud(); }
    held = got.join(''); turn('show'); put('pigsy', PLACES.pigsy[0], PLACES.pigsy[1] + .6, kind === 'double' ? 'sad' : kind === 'any' ? 'think' : 'angry'); poof(PLACES.pigsy[0], PLACES.pigsy[1], GREY); place(-5.4, -.4); paint();
    later(SHOW, () => { put('pigsy', PLACES.pigsy[0], PLACES.pigsy[1], 'hide'); help(); build(); q.msg = text; });
  };
  const finish = (ma: boolean): void => {
    const v = judge(got, ma);
    if (v.kind !== 'ask') { if (ma) got.push('吗'); oops(v.kind, 'about' in v ? v.about : undefined); return; }
    held = v.q; asked = []; q.msg = null; sfx.good(); turn('ask'); again = true; place(0, 1.6); say(held); paint();
  };
  const answer = (s: Suspect): void => {
    const key = ANSWERS[held!][s], line = lineOf(key), clue = clueIn(o.round, s, key), news = !!clue && !clueIds().includes(clue.id);
    const side = s === 'cat' ? -1.7 : s === 'pigsy' ? 1.6 : s === 'dad' ? -1.6 : -1.7; place(PLACES[s][0] + side, PLACES[s][1] + 1.7); me.r = Math.atan2(-side, -1.7);
    asked.push(s); speaker = s; voice.of = BODY[s]; watching = s; q.msg = null;
    if (key === 'eg_a_two' || key === 'eg_a_no2') { show('buns2', PLACES.pigsy[0], PLACES.pigsy[1] + .95, { size: .72 }); put('pigsy', ...PLACES.pigsy, ''); }
    else put(BODY[s], PLACES[s][0], PLACES[s][1], key === 'eg_a_havenot' ? '' : s === 'dad' && (key === 'eg_a_pighas' || key === 'eg_a_pigate') ? 'angry' : 'think');
    if (news) { save.at.egg_clues = [...found(), `${clue.id}:${key}`].join(' '); store(); fresh = clue.id; dry = 0; tip = null; for (const w of ['谁', '什么', '哪儿', '吗', '鸡蛋']) if (held!.includes(w) && w !== '鸡蛋') extra.add(w); sfx.good(); poof(PLACES[s][0], PLACES[s][1] + .6); } else dry++;
    q.note = { text: ASIDE[key] ?? MORE, word: line, x: me.x, z: me.z, reach: 99 };
    turn('show'); say(line); paint();
    later(2.6, () => { voice.of = null; watching = null; put(BODY[s], PLACES[s][0], PLACES[s][1], s === 'pigsy' && !stuff.has('buns2') ? 'hide' : ''); if (first && !open().length) { hush(); lay(); solved(line); return; } if (help() && q.note) q.note.text = tip!; turn('ask'); paint(); });
  };
  const accuse = (ch: string): void => {
    const s = SUSPECTS[['八戒', '猫', '狗', '爸爸'].indexOf(ch)]; q.msg = DEFENCE[ch]; watching = s; sfx.thud(); turn('show'); put(BODY[s], PLACES[s][0], PLACES[s][1], s === 'pigsy' ? 'angry' : 'think'); place(-5.4, -.4); paint();
    later(SHOW + 1, () => { watching = null; put(BODY[s], PLACES[s][0], PLACES[s][1], s === 'pigsy' && !stuff.has('buns2') ? 'hide' : ''); turn('ask'); place(0, 1.6); });
  };
  const useful = (s: Suspect): boolean => !!held && !asked.includes(s) && open().some(c => c.who === s && c.lines.includes(ANSWERS[held!][s]));
  const targets = (): Target[] => {
    const ids = clueIds(), button = V('Chọn chữ này', 'Take this one');
    if (mode === 'show') return [];
    if (mode === 'name') return choices.map((ch, i) => ({ x: X(i, 4), z: Z, reach: 1.2, y: 3.4, id: ch, button: V('Buộc tội', 'Accuse'), poor: true, act: () => accuse(ch) }));
    if (mode === 'build' && full()) return [
      { x: -1.9, z: Z + .1, reach: 1.2, y: 3.4, id: '吗', button: V('Thêm chữ này rồi hỏi', 'Add this and ask'), poor: !promising(o.round, got, true, ids), act: () => finish(true) },
      { x: 1.9, z: Z + .3, reach: 1.2, y: 3, id: 'bell', button: V('Hỏi luôn', 'Ask it as it is'), poor: !promising(o.round, got, false, ids), act: () => finish(false) },
    ];
    if (mode === 'build') return choices.map((ch, i) => ({ x: X(i, choices.length), z: Z, reach: 1.2, y: 3.4, id: ch, button, poor: !promising(o.round, [...got, ch], null, ids), act: () => { got = [...got, ch]; q.msg = tip; if (recorded(ch)) say(ch); sfx.good(); burst(X(i, choices.length), 1.8, Z, 14, GOLD); lay(); start(craft); paint(); } }));
    const list: Target[] = held ? SUSPECTS.filter(s => !asked.includes(s)).map(s => ({ x: PLACES[s][0], z: PLACES[s][1] + 1.35, reach: 1, y: s === 'cat' ? 2.1 : 2.9, id: s, button: V(`Hỏi ${NAME[s].vi.toLowerCase().replace('bát giới', 'Bát Giới')}`, `Ask ${NAME[s].en.replace('The', 'the')}`), poor: !useful(s), act: () => answer(s) })) : [];
    const none = !SUSPECTS.some(useful);
    list.push({ x: -sideX, z: sideZ + .7, reach: 1.1, y: 2.3, id: 'new', button: V('Đặt câu hỏi mới', 'Build a new question'), poor: !none || !open().length, act: build });
    if (!first) list.push({ x: sideX, z: sideZ + .7, reach: 1.1, y: 2.3, id: 'gong', button: V('Đánh chiêng: buộc tội!', 'Strike the gong: accuse!'), poor: !!open().length, act: () => { hush(); sfx.gong(); if (open().length) { turn('name'); q.msg = V('Ai ăn quả trứng? Bạn chắc chứ?', 'Who ate the egg? Are you sure?'); start(craft, 1.31); paint(); } else solved('谁吃了鸡蛋？'); } });
    return list;
  };
  return {
    who: 'wukong', name: nameNow, kind: 'T6', get words() { return [...new Set([...o.base, ...extra])]; }, next: o.next, after: o.after, apart: true, max: 6, at: () => me,
    say: () => { const zh = got.join(''); return mode === 'name' ? V('Cả nhà nín thở. Bạn gọi tên ai? (八戒 là Bát Giới.)', 'They all hold their breath. Whose name do you call? (八戒 is Pigsy.)') : mode === 'ask' && held ? V(`Câu hỏi của bạn: ${held} Đi tới người bạn muốn hỏi.`, `Your question: ${held} Walk to anyone you want to ask.`) : mode === 'ask' ? V('Đủ lời khai trong sổ rồi: đánh chiêng, hoặc hỏi thêm.', 'The notebook is full: strike the gong, or ask some more.') : full() && mode === 'build' ? V(`Bạn đang nói: ${zh}. Thêm 吗, hay rung chuông để hỏi luôn?`, `You are saying: ${zh}. Add 吗, or ring the bell and ask it as it is?`) : zh && mode === 'build' ? V(`Bạn đang nói: ${zh}... Tiếp theo là chữ nào?`, `You are saying: ${zh}... What comes next?`) : again ? V('Câu hỏi tiếp theo là gì? Xem sổ tay: còn ai chưa nói, còn điều gì chưa rõ?', 'What is your next question? Look at the notebook: who has not spoken, and what is still unclear?') : o.say; },
    watch: () => mode === 'show' ? watching ? { x: PLACES[watching][0] * .8, y: 1.6, z: -4, d: 8.6, yaw: 0, pitch: .16, tall: { y: 1.5, d: 11.5 } } : ROOM : mode === 'ask' ? { ...ROOM, y: q.note ? .9 : 1.9, z: -2.2, d: 12.4, pitch: .3, tall: { y: q.note ? -.5 : 1.7, d: 18 } } : ROW(mode === 'name' ? 4 : full() ? 2 : choices.length),
    buttons: () => mode === 'build' && got.length ? [{ text: REDO, key: 'R', press: () => { got = []; q.msg = tip; lay(); start(craft); paint(); } }] : [],
    enter: () => {
      tip = null; extra.clear(); dry = 0; again = false; fresh = undefined; got = []; held = null; asked = []; hush();
      // The first questioning starts with what was found in it; the second one has the whole first page.
      if (!first) { const have = clueIds(), page = CLUES.first.filter(c => !have.includes(c.id)).map(c => `${c.id}:${c.lines[0]}`); if (page.length) { save.at.egg_clues = [...page, ...found()].join(' '); store(); } }
      gather(); mode = open().length ? 'build' : 'ask'; lay(); start(craft); if (first && !open().length) later(.3, () => solved(lineOf('eg_cup_thing')));
    },
    go: targets,
  };
}

// ---- Where things are -----------------------------------------------------------------------------------------------------
const HZ: Record<string, Both> = { 猫: V('con mèo', 'the cat'), 狗: V('con chó', 'the dog'), 东西: V('gói đồ', 'the parcel'), 桌子下: V('dưới bàn', 'under the table'), 椅子上: V('trên ghế', 'on the chair'), 外边: V('bên ngoài', 'outside'), 杯子里: V('trong cốc', 'in the cup'), 杯子下: V('dưới cốc', 'under the cup') };
const cap = (s: string): string => s[0].toUpperCase() + s.slice(1);
/** The thing in the middle of the room, or in a place. */
function lie(thing: string, at: string | null): void {
  const [x, z, y] = at === '桌子下' ? [...PLACES.cat, 0] : at === '椅子上' ? [CHAIR[0], CHAIR[1] + .1, SEAT] : at === '外边' ? [...YARD_AT, 0] : at === '杯子里' ? [0, -3.2, .35] : at === '杯子下' ? [0, -3.2, 0] : [-1.7, -3, 0];
  if (thing === '猫') put('cat', x, z, '', 0, y); else if (thing === '狗') put('dog', x, z, '', 0, y); else show('bit', x, z, { y });
}
/** Does what an order about places says, to the letter. */
const tidy = (cup: boolean, thing: string) => (got: string[], right: boolean): void => {
  settle(); if (cup) { stuff.delete('cup'); show('emptycup', 0, -3.2); }
  if (!got.length) { lie(thing, null); return; }
  const r = arrange(got), move = (y: number, x: number, z: number): void => { if (cup) show('emptycup', x, z, { y, tilt: .15 }); else { stuff.delete('plate'); show(r.place === '椅子上' ? 'chair' : 'table', x, z, { y, tilt: .1, size: .8 }); } };
  if (r.kind === 'right') { lie(r.thing, r.place); if (r.place === '杯子下') show('emptycup', 0, -3.2, { y: .62, tilt: .35 }); }
  else if (r.kind === 'owns') { lie(r.thing, r.place === '杯子下' ? null : r.place); show('mine', r.place === '外边' ? 5.6 : cup ? 1.3 : r.place === '椅子上' ? 1.4 : -2.3, r.place === '外边' ? -4 : -3.2); }
  else if (r.kind === 'upside') { lie(r.thing, null); if (r.place !== '外边') move(r.thing === '狗' ? 1.25 : r.thing === '东西' ? .6 : .95, -1.7, -3); else for (const [i, dx] of [-.5, .5].entries()) show(i ? 'papers#2' : 'papers', -1.7 + dx, -2.7, { y: .02 }); }
  else { lie(thing, null); if (r.thing !== r.place) move(.9, .2, -4.6); }
  const [x, z] = right ? [folk.cat?.x ?? folk.dog?.x ?? 0, folk.cat?.z ?? folk.dog?.z ?? -3.2] : [-1.7, -3]; poof(x, z, right ? GOLD : GREY); if (!right) sfx.thud();
};
const tidyGag = (thing: string, place: string) => (got: string[]): Both => {
  const r = arrange(got), t = HZ[r.thing], p = HZ[r.place], zh = got.join('');
  if (r.kind === 'upside') return r.place === '外边' ? V(`${zh}: “bên ngoài” ở chỗ ${t.vi}! Thế là lá ngoài sân bay hết vào nhà, phủ lên ${t.vi}. 在: đồ vật trước, nơi chốn sau.`, `${zh}: “outside” is at ${t.en}! So the yard blows in and covers ${t.en} with leaves. With 在, the thing comes first, then the place.`) : V(`${zh}: chỗ ấy lại ở trên ${t.vi}! Cả đồ đạc nhảy lên đầu ${t.vi}. 在: đồ vật trước, nơi chốn sau.`, `${zh}: the place is at ${t.en}! So the furniture climbs onto its head. With 在, the thing comes first, then the place.`);
  if (r.kind === 'owns') return V(`${zh}: ${t.vi} CÓ chỗ “${p.vi}”! Lập tức có biển chủ quyền cắm ngay đấy. 有: nơi chốn trước, đồ vật sau.`, `${zh}: ${t.en} OWNS “${p.en}”! Up goes a sign: this place is mine. With 有, the place comes first, then the thing.`);
  if (r.kind === 'same') return r.thing === r.place ? V(`${zh}: ${(HZ[got[0]] ?? t).vi}... trong chính nó? Mọi người đi vòng tròn tìm mãi. Cần một đồ vật và một nơi chốn.`, `${zh}: ${(HZ[got[0]] ?? t).en}... in itself? Everyone walks in circles, looking. You need a thing and a place.`) : V(`${zh}: hai nơi chồng lên nhau, còn ${HZ[thing].vi} đứng ngơ ngác. Cần một đồ vật và một nơi chốn.`, `${zh}: two places pile up, and ${HZ[thing].en} is left standing there. You need a thing and a place.`);
  return V(`${cap(t.vi)} ngoan ngoãn tới đúng chỗ bạn nói: ${p.vi}. Nhưng lúc nãy nó ở ${HZ[place].vi} cơ!`, `${cap(t.en)} goes just where you said: ${p.en}. But it was ${HZ[place].en} before!`);
};
const tidying = (thing: string, place: string, other: string, lines: [string, string], text: Both, said?: Both): Errand => ({
  slots: [[thing, place, other], ['在', '有'], [thing, place, other]], want: [[thing, '在', place], [place, '有', thing]], line: got => lineOf(got[1] === '在' ? lines[0] : lines[1]), say: text, said,
  does: tidy(thing === '东西', thing), gag: tidyGag(thing, place), slip: got => misplaced(got, thing, place).map(w => w.startsWith('杯子') ? '里' : w.replace(/[上下]$/, '')),
});

/** Word Forge (T3) in the room. */
function smithy(o: { who: Step['who']; rounds: Smithing[]; next: string; after: Both }): Step {
  const f = forge({ rounds: o.rounds, where: (i, n) => ({ x: (i - (n - 1) / 2) * 2.3, z: .9 + Math.abs(i - (n - 1) / 2) * .25 }), anvil: { x: 0, y: 2.6, z: -2, turn: 0 }, again: () => start(craft, 0) });
  return { who: o.who, ...f, next: o.next, after: o.after, apart: true, at: () => ({ x: 0, z: -2 }), watch: () => WIDE, enter: () => { start(craft, 0); f.enter?.(); } };
}

/** What stands under a sign. */
const thing = (k: Thing, o: { size?: number } = {}) => (x: number, z: number): void => show(`${k}#2`, x, z, o), beast = (k: 'cat' | 'dog', r = 0) => (x: number, z: number): void => put(k, x, z + .3, '', r);
const proof = (hz: string, vi: string, en: string, no?: Both): Claim['signs'][number] => ({ hz, caption: V(vi, en), no });
const notIn = (hz: string, ch: string): Both => V(`Bát Giới cười hô hố: “${hz} có ở trong ${ch} đâu!” Nhìn lại chữ lớn trên cao.`, `Pigsy roars with laughter: “${hz} is not even in ${ch}!” Look at the big character again.`);

function build(): void {
  const crowdIn = (): void => { put('ba', 1.45, -4.6, 'angry'); put('mei', .2, -3, 'sad'); put('ma', -1.2, -4.8); put('pigsy', -2.3, -3.2, 'sad'); put('cat', PLACES.cat[0], PLACES.cat[1]); put('dog', PLACES.dog[0], PLACES.dog[1]); };
  // ---- Chapter 1: the room -------------------------------------------------------------------------------------------------
  add({ id: 'eg_intro', step: { who: 'sandy', say: V('“Trộm! Có trộm!” Bố kêu ầm nhà. Quả trứng cuối cùng, bữa sáng của em gái, biến mất rồi! Ai cũng nhìn... Bát Giới. Khoan đã: thám tử thì phải xem hiện trường trước.', '“Thief! Thief!” Dad shouts the house down. The last egg, little sister’s breakfast, is gone! Everyone looks at... Pigsy. Wait: a good detective looks at the scene first.'), next: 'eg_teach1', read: true, buttons: homeButton, enter: () => { delete save.at.egg_clues; store(); crowdIn(); } } });
  add({ id: 'eg_teach1', step: teach({
    who: 'tripitaka', next: 'eg_signs',
    list: [
      { ch: '猫', word: '猫', only: PARTS.猫, say: V('Bên trái có sẵn 犭, một con thú. Viết phần bên phải, 苗, đọc là “miáo”. Con gì kêu như thế?', 'The left side 犭, an animal, is there already. Write the right side, 苗, said “miáo”. Who sounds like that?'), does: () => { put('cat', 0, -1.9, 'cheer'); poof(0, -1.9); } },
      { ch: '狗', word: '狗', say: V('Lại là 犭, một con thú khác. Viết cả chữ, xem con nào chạy tới!', '犭 again, another animal. Write it all and see who comes running!'), does: () => { settle(); put('dog', 0, -1.9, 'cheer'); poof(0, -1.9); } },
      { ch: '桌', word: '桌子', only: PARTS.桌, say: V('Phía dưới có sẵn 木, gỗ. Viết phần trên: một thứ bằng gỗ, đứng cao.', '木, wood, is there below. Write the upper part: something of wood that stands tall.'), does: () => { settle(); show('table#2', 0, -2); poof(0, -2); } },
      { ch: '椅', word: '椅子', only: PARTS.椅, say: V('Lại là gỗ 木. Viết phần bên phải 奇. Mỏi chân chưa?', 'Wood 木 again. Write the right side 奇. Are your legs tired yet?'), does: () => { settle(); show('chair#2', 0, -2); put('mei', 0, -1.9, '', 0, .28); poof(0, -2); } },
    ],
    after: V('猫 là mèo, 狗 là chó. 桌子 là cái bàn, 椅子 là cái ghế.', '猫 is a cat, 狗 is a dog. 桌子 is a table, 椅子 is a chair.'),
  }) });
  const MIAOW = V('Meo! Nó dụi đầu vào cái biển. 猫 đúng là mèo.', 'Miaow! It rubs its head on the sign. 猫 is a cat, so this is right.'), WOOF = V('Gâu! Nó vẫy đuôi quét đổ cả cái biển. 狗 đúng là chó.', 'Woof! Its tail nearly knocks the sign over. 狗 is a dog, so this is right.');
  add({ id: 'eg_signs', step: impostor({
    who: 'sandy', words: ['猫', '狗', '桌子', '椅子'], next: 'eg_teach2', say: V('Sa Tăng gắn thẻ cho từng vật chứng, nhưng Quỷ Nuốt Chữ đã tráo một tấm! Tấm nào sai? Đi tới đó!', 'Sandy puts a tag on every piece of evidence, but the Word-Eater swapped one! Which tag is wrong? Walk there!'),
    after: V('Vật chứng nào thẻ nấy. Sa Tăng hài lòng gật đầu.', 'Every tag is in its place. Sandy nods happily.'),
    rounds: [
      { said: V('Đúng, đó là con chó: 狗. Lượt nữa!', 'Yes, that is a dog: 狗. Once more!'), stands: [{ hz: '猫', under: beast('cat'), no: MIAOW }, { hz: '猫', under: beast('dog'), lies: true, truth: '狗' }, { hz: '桌子', under: thing('table', { size: .85 }), no: V('Cộc cộc! Gỗ thật, mặt phẳng, đặt được đồ lên. 桌子 đúng là cái bàn.', 'Knock, knock! Real wood, and flat. 桌子 is a table, so this is right.') }] },
      { said: V('', ''), stands: [{ hz: '桌子', under: thing('chair'), lies: true, truth: '椅子' }, { hz: '椅子', under: thing('chair', { size: 1.01 }), no: V('Bát Giới ngồi phịch xuống: “Êm quá!” 椅子 đúng là cái ghế.', 'Pigsy plumps down: “So comfy!” 椅子 is a chair, so this is right.') }, { hz: '狗', under: beast('dog'), no: WOOF }] },
    ],
  }) });
  add({ id: 'eg_teach2', step: teach({
    who: 'wukong', next: 'eg_dark',
    list: [
      { ch: '杯', word: '杯子', say: V('木 bên trái, 不 bên phải. Ngày xưa nó làm bằng gỗ. Viết xem!', '木 on the left, 不 on the right. Long ago it was made of wood. Write it!'), does: () => { settle(); show('emptycup', 0, -2); poof(0, -2); } },
      { ch: '里', word: '里', say: V('Con mèo đang nhìn cái cốc... Viết chữ này!', 'The cat is looking at that cup... Write this one!'), does: () => { settle(); show('emptycup', 0, -2); put('cat', 0, -2, '', 0, .35); poof(0, -2); } },
      { ch: '外', word: '外边', say: V('Trong nhà chật quá! Con chó muốn ra...', 'It is crowded in here! The dog wants to go...'), does: () => { settle(); show('doorway', 0, -2.4); put('dog', .1, -3.4, 'cheer', .4); poof(0, -2.4); } },
      { ch: '在', word: '在', say: V('Đi tìm ai đó thì phải biết họ ở chỗ nào. Viết chữ này, xem mèo trốn ở đâu.', 'To find someone, you must know where they are. Write this one and see where the cat hides.'), does: () => { settle(); show('table#2', 0, -2.2); put('cat', 0, -2, '', 0); poof(0, -2); } },
    ],
    after: V('杯子里: trong cốc. 外边: bên ngoài. 猫在桌子下: mèo Ở dưới bàn.', '杯子 is a cup, 杯子里 is in the cup. 外边 is outside. 猫在桌子下: the cat IS under the table.'),
  }) });
  const SPOTS: [string, Both, Thing][] = [['table', V('Tìm dưới bàn', 'Look under the table'), 'table'], ['chair', V('Tìm trên ghế', 'Look on the chair'), 'chair'], ['cup', V('Tìm trong cốc', 'Look in the cup'), 'emptycup'], ['out', V('Tìm ngoài cửa', 'Look outside'), 'doorway']], SX = [-3.9, -1.3, 1.3, 3.9];
  const furnish = (): void => { settle(); stuff.clear(); SPOTS.forEach(([, , k], i) => show(`${k}#2`, SX[i], -.2)); };
  const BUMP: Record<string, Both> = { table: V('Cốp! Bạn cụng đầu vào gầm bàn, ở đó chẳng có ai.', 'Bonk! Your head hits the table, and nobody is there.'), chair: V('Bạn ngồi phịch lên ghế: trống không.', 'You plump down on the chair: empty.'), cup: V('Bạn thò tay vào cốc: ướt, lạnh, và không có ai.', 'You put your hand into the cup: wet, cold, and nobody in it.'), out: V('Vù! Gió lạnh thổi vào mặt, ngoài đó chẳng có ai.', 'Whoosh! A cold wind in your face, and nobody out there.') };
  const hide = (line: string, need: string, words: string[], who: 'cat' | 'dog', want: Both): Heard => ({ line: lineOf(line), need, words, wrong: id => V(`${BUMP[id].vi} ${want.vi}`, `${BUMP[id].en} ${want.en}`), next: V('Tìm thấy rồi! Suỵt... nghe tiếp.', 'Found! Shh... listen again.'), win: () => { const i = SPOTS.findIndex(s => s[0] === need); put(who, SX[i], i === 3 ? .4 : i === 2 ? -.2 : 0, 'cheer', 0, i === 1 ? SEAT : i === 2 ? .35 : 0); goal.dark = .35; } });
  add({ id: 'eg_dark', begin: { day: -.5, dark: .82 }, end: { day: .45, dark: 0 }, step: byEar({
    who: 'wukong', kind: 'T10', words: ['桌子', '椅子', '杯子', '外边'], from: [0, 4.6], next: 'eg_name', watch: { x: 0, y: 1.6, z: -.6, d: 11.6, yaw: 0, pitch: .3, tall: { y: 1.2, d: 19 } }, folk: [[0, 0]],
    spots: Object.fromEntries(SPOTS.map(([id, button], i): [string, Spot] => [id, { x: SX[i], z: .9, y: 3, button }])), calm: () => { furnish(); goal.dark = .82; }, enter: furnish,
    say: V('Phụt! Gió thổi tắt đèn. Con mèo với con chó chạy đi trốn. Nghe Ngộ Không nói chúng ở đâu, rồi mò tới đó!', 'Puff! The wind blows out the lamp. The cat and the dog run and hide. Listen where they are, and feel your way there!'),
    after: () => V('Đèn sáng lại rồi. Tai của thám tử thính thật!', 'The light is back. A detective has good ears!'),
    rounds: () => [
      hide('eg_cat_chair', 'chair', ['椅子'], 'cat', V('Nghe là 椅子上: trên ghế.', 'You heard 椅子上: on the chair.')), hide('eg_dog_table', 'table', ['桌子'], 'dog', V('Nghe là 桌子下: dưới bàn.', 'You heard 桌子下: under the table.')),
      hide('eg_cat_out', 'out', ['外边'], 'cat', V('Nghe là 外边: bên ngoài.', 'You heard 外边: outside.')), hide('eg_dog_cup', 'cup', ['杯子'], 'dog', V('Nghe là 杯子里: trong cốc!', 'You heard 杯子里: in the cup!')), hide('eg_cat_table', 'table', ['桌子'], 'cat', V('Nghe là 桌子下: dưới bàn.', 'You heard 桌子下: under the table.')),
    ],
  }) });
  const NAMES2 = [V('Gió thổi bay hết thẻ vật chứng! Con này tên là gì? Viết phần bên phải: nó kêu thế nào?', 'The wind blew the tags away! What is this one called? Write the right side: how does it sound?'), V('Còn con này? Viết cả chữ.', 'And this one? Write it all.'), V('Cái này: hai chữ. Viết phần đứng cao ở trên gỗ, rồi tới chữ nhỏ đi sau.', 'This one has two characters. Write the tall part above the wood, then the little one after it.'), V('Cái cuối: viết phần bên phải của chữ “ghế”, rồi lại chữ nhỏ ấy.', 'The last one: write the right side of “chair”, then that little one again.')];
  add({ id: 'eg_name', step: naming({ hide: true,
    who: 'tripitaka', next: 'eg_teach3', only: { 猫: PARTS.猫, 桌: PARTS.桌, 椅: PARTS.椅 }, say: i => NAMES2[i], after: V('Không cần thẻ, bạn vẫn gọi tên được hết!', 'You need no tags to know them all!'),
    things: [{ word: '猫', put: (x, z) => put('cat', x, z, '', -.2) }, { word: '狗', put: (x, z) => put('dog', x, z, '', .15) }, { word: '桌子', put: (x, z) => show('table#2', x, z, { size: .9 }) }, { word: '椅子', put: (x, z) => show('chair#2', x, z) }],
  }) });
  add({ id: 'eg_teach3', step: teach({
    who: 'sandy', next: 'eg_teach4',
    list: [
      { ch: '有', word: '有', say: V('Một bàn tay cầm lấy một thứ. Viết xem trên bàn thế nào!', 'A hand that holds something. Write it and look at the table!'), does: () => { settle(); show('table#2', 0, -2.2); show('bit', 0, -2.2, { y: TOP }); poof(0, -2.2); } },
      { ch: '没', word: '没有', say: V('Nước 氵 cuốn đi mất... Viết chữ này rồi nhìn lại cái bàn.', 'Water 氵 washes things away... Write this and look at the table again.'), does: () => { stuff.delete('bit'); poof(0, -2.2, GREY); } },
      { ch: '东', word: '东西', say: V('Một cái túi buộc hai đầu. Bên trong là gì cũng được!', 'A bag tied at both ends. Anything at all can be inside!'), does: () => { settle(); show('bit', -1, -2); show('bit#2', 0, -2, { size: 1.3 }); show('bit#3', 1.1, -2, { size: .8 }); poof(0, -2); } },
    ],
    after: V('有 là có, 没有 là không có. 东西 là đồ vật.', '有 there is, 没有 there is not. 东西 is a thing.'),
  }) });
  add({ id: 'eg_teach4', step: teach({
    who: 'sandy', next: 'eg_lie',
    list: [
      { ch: '这', word: '这', say: V('Một thứ ở ngay sát bên bạn...', 'Something right next to you...'), does: () => { settle(); show('bit', -.4, .6, { size: 1.2 }); poof(-.4, .6); } },
      { ch: '那', word: '那', say: V('...và một thứ ở mãi đằng kia.', '...and something far over there.'), does: () => { show('bit#2', .4, -5.6, { size: 1.2 }); poof(.4, -5.6); } },
    ],
    after: V('这 ở gần: đây. 那 ở xa: kia.', '这 is near: this. 那 is far: that.'),
  }) });
  const cupBy = (full: boolean): void => { show(full ? 'fullcup' : 'emptycup', 1.1, .3, { tilt: full ? 0 : .5 }); }, near = (a: 'cat' | 'dog', b: 'cat' | 'dog'): void => { put('pigsy', -1.6, .3, '', .9); put(a, -.55, .9); put(b, 1.9, -5.4, '', -.2); };
  add({ id: 'eg_lie', step: lies({
    words: ['有', '没有', '东西', '里', '这', '那'], next: 'eg_ink', say: V('Bát Giới xung phong đọc biên bản. Nhìn hiện trường, rồi nghe hắn nói. Khớp thì tới 对, không khớp thì tới 不对.', 'Pigsy offers to read the report. Look at the scene, then listen. If it fits, walk to 对. If not, walk to 不对.'),
    after: V('Hắn nhìn ẩu, chứ không gian. Biên bản đã sửa xong.', 'He is careless, not crooked. The report is right now.'),
    rounds: [
      { line: lineOf('eg_table_nocat'), honest: false, words: ['没有'], no: V('“Meo?” Con mèo ngồi lù lù dưới bàn. 没有 là KHÔNG có mà!', '“Miaow?” The cat sits right there under the table. 没有 means there is NONE!'), scene: () => { show('table#2', 1, .1); put('cat', 1, .3); } },
      { line: lineOf('eg_cup_thing'), honest: true, words: ['有', '东西', '里'], no: V('Hắn lắc cái cốc: có cái nơ đỏ thò ra kìa! 有东西 là có đồ.', 'He shakes the cup: a red bow is peeping out! 有东西 means there is something.'), scene: () => cupBy(true) },
      { line: lineOf('eg_this_cat'), honest: true, words: ['这', '那'], no: V('Hắn vỗ đầu con mèo ngay cạnh: 这, đây. Rồi chỉ con chó tít đằng kia: 那, kia. Đúng cả!', 'He pats the cat beside him: 这, this. Then he points at the dog far away: 那, that. All true!'), scene: () => near('cat', 'dog') },
      { line: lineOf('eg_cup_nothing'), honest: true, words: ['没有', '东西', '里'], no: V('Hắn dốc ngược cái cốc: chẳng rơi ra thứ gì. 没有东西, đúng mà!', 'He turns the cup over: nothing falls out. 没有东西, it is true!'), scene: () => cupBy(false) },
      { line: lineOf('eg_this_dog'), honest: false, words: ['这', '那'], no: V('Con mèo ngay cạnh hắn cào cho một cái: “Tôi mà là chó à?” 这 là đây, ở gần. 那 là kia, ở xa.', 'The cat beside him gives him a scratch: “Do I look like a dog?” 这 is this one, near. 那 is that one, far.'), scene: () => near('cat', 'dog') },
    ],
  }) });
  add({ id: 'eg_ink', step: mend({ hide: true,
    who: 'tripitaka', fade: true, words: ['这', '那', '在', '里'], next: 'eg_scene',
    holes: [{ hz: '这', at: 0, caption: V('đây, này', 'this') }, { hz: '那', at: 0, caption: V('kia, đó', 'that') }, { hz: '在', at: 0, caption: V('ở', 'to be at') }, { hz: '里', at: 0, caption: V('trong', 'inside') }],
    say: i => [V('Bát Giới làm đổ trà lên biên bản, mực sắp trôi hết! Nhìn nhanh, rồi viết “đây”.', 'Pigsy spills tea on the report, and the ink is running! Look quickly, then write “this”.'), V('Giờ tới “kia”, ở xa.', 'Now “that”, far away.'), V('“Ở”: ai ở chỗ nào.', '“To be at”: who is where.'), V('“Trong”: ruộng trên đất.', '“Inside”: a field on the earth.')][i],
    after: V('Biên bản khô rồi, chữ nào cũng rõ.', 'The report is dry, and every word is clear.'),
  }) });
  add({ id: 'eg_scene', step: orders({
    who: 'pigsy', words: ['在', '有', '里', '猫', '狗', '桌子', '椅子', '杯子', '东西', '外边'], next: 'eg_hunt', after: V('Đồ ở đâu dùng 在, chỗ nào có gì dùng 有. Hiện trường y như lúc sáng!', '在 says where a thing is, 有 says what a place has. The room is just as it was this morning!'),
    rounds: [
      tidying('猫', '桌子下', '椅子上', ['eg_cat_table', 'eg_table_cat'], V('Bát Giới lỡ xáo tung hiện trường. Dựng lại nhé: lúc sáng con mèo ngồi dưới bàn. Bạn nói sao thì cả nhà xếp đúng y vậy!', 'Pigsy messed up the scene. Let us put it back: this morning the cat sat under the table. Whatever you say, the house does exactly that!')),
      tidying('狗', '外边', '桌子下', ['eg_dog_out', 'eg_out_dog'], V('Con chó thì ở bên ngoài.', 'The dog was outside.')),
      tidying('东西', '杯子里', '杯子下', ['eg_thing_cup', 'eg_cup_thing'], V('Còn gói đồ này: nó nằm trong cốc.', 'And this parcel: it was in the cup.')),
    ],
  }) });
  add({ id: 'eg_hunt', step: {
    who: 'wukong', next: 'eg_mend', at: () => me, watch: () => YARD, after: V('Bắt đủ rồi, ghim chặt vào biên bản!', 'All caught, and pinned down in the report!'),
    ...hunt({
      chars: ['在', '有', '这', '那', '里'], seek: ['有', '那', '在', '里', '这'], ring: { x: 0, z: .8, r: 4 },
      ask: ch => ({ 有: V('Gâu! Con chó đuổi chữ trong biên bản chạy tán loạn! Bắt chữ “có”.', 'Woof! The dog chases the words out of the report! Catch “there is”.'), 那: V('Bắt chữ “kia”, chỉ thứ ở xa.', 'Catch “that”, for things far away.'), 在: V('Bắt chữ “ở”, nói ai ở chỗ nào.', 'Catch “to be at”, for where someone is.'), 里: V('Bắt chữ “trong”, bên trong một thứ.', 'Catch “inside”, in the middle of a thing.'), 这: V('Còn chữ “đây”, chỉ thứ ở gần!', 'And “this”, for things that are near!') })[ch]!,
      wrong: ch => ({ 有: V('Nó xòe tay khoe đồ: ta là 有, có!', 'It opens its hand to show what it has: I am 有, there is!'), 那: V('Nó chỉ tay ra tít đằng xa: ta là 那, kia!', 'It points far away: I am 那, that!'), 在: V('Nó ngồi bệt xuống đất, không chịu đi: ta là 在, ở!', 'It sits down and will not budge: I am 在, to be at!'), 这: V('Nó giậm giậm ngay dưới chân bạn: ta là 这, đây!', 'It stamps right at your feet: I am 这, this!'), 里: V('Nó chui tọt vào cái cốc: ta là 里, trong!', 'It dives into a cup: I am 里, inside!') })[ch]!,
      onCatch: ch => say(ch),
    }),
  } });
  add({ id: 'eg_mend', step: mend({ hide: true,
    who: 'sandy', words: ['有', '没有', '外边', '杯子', '东西'], next: 'eg_rest',
    holes: [{ hz: '桌子下有猫', at: 3, caption: V('Dưới bàn có mèo.', 'There is a cat under the table.'), line: lineOf('eg_table_cat') }, { hz: '桌子上没有鸡蛋', at: [3, 4], caption: V('Trên bàn không có trứng.', 'There is no egg on the table.'), line: lineOf('eg_table_noegg') }, { hz: '狗在外边', at: [2, 3], caption: V('Con chó ở bên ngoài.', 'The dog is outside.'), line: lineOf('eg_dog_out') }, { hz: '杯子里有东西', at: [0, 1, 4, 5], caption: V('Trong cốc có gì đó.', 'There is something in the cup.'), line: lineOf('eg_cup_thing') }],
    say: i => [V('Con chó gặm thủng biên bản! Dưới bàn CÓ mèo.', 'The dog chewed holes in the report! THERE IS a cat under the table.'), V('Trên bàn KHÔNG CÓ trứng: hai chữ.', 'There is NO egg on the table: two characters.'), V('Con chó ở BÊN NGOÀI.', 'The dog is OUTSIDE.'), V('Trong CỐC có ĐỒ gì đó. Khoan... đồ gì thế?', 'There is SOMETHING in the CUP. Wait... what is it?')][i],
    after: V('Biên bản xong! Nhưng dòng cuối lạ quá.', 'The report is done! But that last line is odd.'),
  }) });
  add({ id: 'eg_rest', step: {
    who: 'sandy', say: V('Bàn không có trứng, mà trong cốc lại có gì đó... Mai mình thẩm vấn từng người. Nghỉ thôi, hoặc chơi tiếp luôn.', 'No egg on the table, but something in the cup... Tomorrow we question them all. Take a rest, or play on.'),
    card: () => wonCard(CHAPTER1, g), read: true, next: 'ea_intro', buttons: homeButton, enter: () => { place(0, 5); gather(); sfx.win(); },
  } });

  // ---- Chapter 2: the questions ---------------------------------------------------------------------------------------------
  add({ id: 'ea_intro', step: { who: 'pigsy', say: V('“Không phải ta! Lần này thật mà!” Chẳng ai tin Bát Giới. Bố thì cứ chỉ vào hắn. “Ngươi làm thám tử đi, hỏi cho ra lẽ!” Nhưng muốn hỏi thì cần có chữ để hỏi.', '“It was not me! Not this time!” Nobody believes Pigsy, and Dad keeps pointing at him. “You be the detective, and ask them all!” But to ask, you need words that ask.'), next: 'ea_teach1', read: true, buttons: homeButton, enter: () => { gather(); put('pigsy', PLACES.pigsy[0], PLACES.pigsy[1], 'sad'); put('ba', PLACES.dad[0], PLACES.dad[1], 'wave'); } } });
  const line = (mood: Mood, turned: boolean): void => { settle(); (['ma', 'mei', 'di', 'jie'] as const).forEach((k, i) => put(k, (i - 1.5) * 1.25, -2.4, mood, turned ? i % 2 ? -1.2 : 1.2 : 0)); };
  add({ id: 'ea_teach1', step: teach({
    who: 'tripitaka', next: 'ea_ask1',
    list: [
      { ch: '谁', word: '谁', only: PARTS.谁, say: V('Lời nói 讠 có sẵn bên trái. Viết phần bên phải, 隹, rồi xem cả nhà làm gì!', 'Speech 讠 is there on the left. Write the right side, 隹, and see what they all do!'), does: () => { line('wave', true); poof(0, -2.4); } },
      { ch: '什', word: '什么', say: V('Một gói đồ buộc nơ. Ai cũng tò mò muốn biết... Viết đi!', 'A parcel with a bow. Everyone wants to know... Write it!'), does: () => { settle(); show('bit', 0, -1.6, { size: 1.5 }); put('mei', -1.2, -1.8, 'think', .9); put('di', 1.2, -1.8, 'think', -.9); poof(0, -1.6); } },
      { ch: '哪', word: '哪儿', say: V('口 là cái miệng, đứng cạnh 那 “kia”. Viết xong thì xem ai đang đi tìm ai.', '口 is a mouth, beside 那, “that”. Write it, and see who looks for whom.'), does: () => { settle(); show('table#2', 1, -2.4); put('cat', 1, -2.2); put('mei', -1.3, -1.8, 'think', -.8); poof(-1.3, -1.8); } },
      { ch: '吗', word: '吗', say: V('Lại có 口! Chữ bé này đứng cuối câu. Viết xem cả nhà nghiêng đầu.', '口 again! This little word stands at the end. Write it and watch them all tilt their heads.'), does: () => { line('think', false); poof(0, -2.4); } },
    ],
    after: V('谁 là ai, 什么 là cái gì, 哪儿 là ở đâu. 吗 đứng cuối câu, biến câu kể thành câu hỏi: 你有鸡蛋吗？', '谁 is who, 什么 is what, 哪儿 is where. 吗 at the end turns a statement into a question: 你有鸡蛋吗？'),
  }) });
  add({ id: 'ea_ask1', notes: true, step: interrogate({
    round: 'first', base: ['在', '有', '哪儿', '什么'], next: 'ea_mend1',
    say: V('Hỏi gì cũng được, hỏi ai cũng được! Bát Giới giấu tay sau lưng. Mỗi người đang có một thứ. Còn con mèo thì biết mọi chỗ trong nhà. Ghép câu hỏi từ các tấm biển.', 'Ask anything, ask anyone! Pigsy hides his hands. Everyone has something. And the cat knows every place in the house. Build your question from the boards.'),
    after: V('Ba lời khai đầu tiên đã vào sổ. Câu hỏi nào cũng do bạn tự ghép!', 'Three answers are in the notebook, and you built every question yourself!'),
  }) });
  add({ id: 'ea_mend1', step: mend({ hide: true,
    who: 'sandy', words: ['谁', '什么', '哪儿', '吗'], only: { 谁: PARTS.谁 }, next: 'ea_teach2',
    holes: [{ hz: '谁有鸡蛋', at: 0, caption: V('Ai có trứng?', 'Who has an egg?'), line: '谁有鸡蛋？' }, { hz: '你有什么', at: [2, 3], caption: V('Bạn có gì?', 'What do you have?'), line: '你有什么？' }, { hz: '猫在哪儿', at: [2, 3], caption: V('Con mèo ở đâu?', 'Where is the cat?'), line: '猫在哪儿？' }, { hz: '你有鸡蛋吗', at: 4, caption: V('Bạn có trứng không?', 'Do you have an egg?'), line: '你有鸡蛋吗？' }],
    say: i => [V('Con mèo giẫm mực lên sổ câu hỏi! AI có trứng? Viết phần bên phải.', 'The cat walked over the question book with inky paws! WHO has an egg? Write the right side.'), V('Bạn có GÌ? Hai chữ.', 'WHAT do you have? Two characters.'), V('Con mèo Ở ĐÂU? Cái miệng trước.', 'WHERE is the cat? The mouth first.'), V('Bạn có trứng KHÔNG? Chữ bé ở cuối câu.', 'DO you have an egg? The little word at the end.')][i],
    after: V('Bốn câu hỏi, giờ bạn viết được cả rồi.', 'Four questions, and now you can write them all.'),
  }) });
  add({ id: 'ea_teach2', step: teach({
    who: 'pigsy', next: 'ea_signs',
    list: [
      { ch: '了', word: '了', say: V('Trên khay còn một cái bánh. Viết chữ bé tí này rồi nhìn lại cái khay!', 'There is one bun left on the tray. Write this tiny word, then look at the tray!'), does: () => { settle(); show('tray', 1, -2.2); put('pigsy', -.6, -2.2, 'cheer', .4); sfx.bite(); poof(1, -2.2); } },
      { ch: '不', word: '不', say: V('Bưng bánh mời con mèo. Viết xem nó trả lời thế nào.', 'We offer the cat a bun. Write this and see what it says.'), does: () => { settle(); show('buns1', .8, -2); put('cat', -.6, -1.9, 'angry', -2.3); poof(-.6, -1.9, GREY); } },
      { ch: '看', word: '看见', say: V('Bàn tay 手 che trên con mắt 目. Viết đi, rồi nhìn ra xa!', 'A hand 手 over an eye 目. Write it, then look into the distance!'), does: () => { settle(); put('mei', -1, -2, 'cheer', .9); show('table#2', 1.2, -2.6); put('cat', 1.2, -2.4); poof(1.2, -2.4); } },
      { ch: '知', word: '知道', say: V('Mũi tên 矢 và cái miệng 口: trúng phóc! Viết xem ai giơ tay.', 'An arrow 矢 and a mouth 口: a direct hit! Write it and see whose hand goes up.'), does: () => { settle(); put('mei', 0, -2, 'wave'); poof(0, -2); } },
    ],
    enter: () => { show('buns1', 1, -2.2); put('pigsy', -.6, -2.2, '', .4); },
    after: V('吃了: ăn rồi. 不吃: không ăn. 看见 là nhìn thấy, 知道 là biết. Chuyện chưa xảy ra thì dùng 没有, và bỏ 了 đi.', '吃了: ate it. 不吃: does not eat it. 看见 is to see, 知道 is to know. For what did not happen, use 没有, and drop 了.'),
  }) });
  const refuse = (x: number, z: number): void => { show('buns2#2', x + .3, z - .1, { size: .8 }); put('cat', x - .7, z + .65, 'angry', -2.2); };
  const LEFT = V('Con mèo ngoảnh đi: “Bánh bao á? Không thèm!” 不吃 là không ăn, đúng rồi.', 'The cat turns away: “Buns? No thanks!” 不吃: it does not eat them, so this is right.');
  add({ id: 'ea_signs', step: impostor({
    who: 'sandy', words: ['了', '不', '没有'], next: 'ea_teach3', say: V('Ba khay bánh, ba tấm biển, một tấm nói sai. 吃了 hay 没有吃? Nhìn cái khay, rồi đi tới tấm sai!', 'Three trays, three signs, and one is wrong. 吃了 or 没有吃? Look at the trays, then walk to the wrong sign!'),
    after: V('吃了 là ăn rồi, 没有吃 là chưa ăn, 不吃 là không chịu ăn.', '吃了: eaten. 没有吃: not eaten. 不吃: will not eat.'),
    rounds: [
      { said: V('Đúng! Bánh còn nguyên: 没有吃. Lượt nữa!', 'Right! The buns are all there: 没有吃. Once more!'), stands: [{ hz: '吃了', words: ['了'], under: thing('tray'), no: V('Khay chỉ còn vụn bánh, Bát Giới huýt sáo nhìn trời. 吃了: ăn rồi, đúng quá!', 'Only crumbs are left, and Pigsy whistles at the sky. 吃了: eaten, how true!') }, { hz: '不吃', words: ['不'], under: refuse, no: LEFT }, { hz: '吃了', words: ['了', '没有'], under: thing('buns5'), lies: true, truth: '没有吃' }] },
      { said: V('', ''), stands: [{ hz: '没有吃', words: ['没有'], under: thing('buns5'), no: V('Đếm lại: một, hai, ba, bốn, năm. Còn đủ! 没有吃: chưa ăn, đúng rồi.', 'Count again: one, two, three, four, five. All there! 没有吃: not eaten, so this is right.') }, { hz: '没有吃', words: ['了', '没有'], under: thing('tray'), lies: true, truth: '吃了' }, { hz: '不吃', words: ['不'], under: refuse, no: LEFT }] },
    ],
  }) });
  add({ id: 'ea_teach3', step: teach({
    who: 'tripitaka', next: 'ea_forge',
    list: [
      { ch: '问', word: '问', say: V('Cái miệng 口 ở giữa cánh cửa 门. Viết xem em bé làm gì.', 'A mouth 口 in the door 门. Write it and see what the little boy does.'), does: () => { settle(); show('doorway', .9, -2.6); put('di', -.5, -2, 'think', .7); poof(-.5, -2); } },
      { ch: '说', word: '说', say: V('讠 là lời nói. Viết xong là mẹ mở lời ngay!', '讠 is speech. Write it, and Mom starts at once!'), does: () => { settle(); put('ma', -.7, -2.2, 'wave', .5); put('di', .8, -2, '', -.7); poof(-.7, -2.2); } },
      { ch: '对', word: '对', say: V('Chữ này bạn gặp mãi trên biển rồi. Giờ viết nó!', 'You have met this one on many boards. Now write it!'), does: () => { settle(); put('mei', 0, -2.1, 'cheer'); poof(0, -2.1); } },
      { ch: '个', word: '哪个', say: V('哪 bạn viết rồi. Thêm 个, “cái”. Hai cái cốc: lấy cái này, hay cái kia?', 'You know 哪. Add 个, the counting word. Two cups: this one or that one?'), does: () => { settle(); show('emptycup', -1.1, -2); show('fullcup', 1.1, -2); put('mei', 0, -2.2, 'think'); poof(0, -2.2); } },
    ],
    after: V('问 là hỏi, 说 là nói, 对 là đúng. 哪个 là cái nào: 哪个杯子？', '问 is to ask, 说 is to speak, 对 is right. 哪个 is which one: 哪个杯子？'),
  }) });
  add({ id: 'ea_forge', step: smithy({
    who: 'wukong', next: 'ea_fix', after: V('Thấy chưa? Chữ nào để hỏi cũng có cái miệng 口!', 'Did you notice? The words that ask all have a mouth 口!'),
    rounds: [
      { ch: '问', word: '问', stray: ['女', '讠'], say: V('Rèn đồ nghề thám tử! Chữ “hỏi”: cái miệng ở giữa cánh cửa.', 'Let us forge a detective’s tools! “To ask”: a mouth in a door.') },
      { ch: '哪', word: '哪个', stray: ['门', '兑'], say: V('Chữ “nào”: cái miệng đứng cạnh “kia”.', '“Which”: a mouth beside “that”.') },
      { ch: '知', word: '知道', stray: ['讠', '那'], say: V('Chữ đầu của “biết”: nói trúng như tên bắn.', 'The first part of “to know”: speaking as straight as an arrow.') },
      { ch: '吗', word: '吗', stray: ['矢', '门'], say: V('Chữ bé cuối câu hỏi: cái miệng, và âm “ma” của con ngựa.', 'The little word that ends a question: a mouth, and the horse’s sound “ma”.') },
      { ch: '说', word: '说', stray: ['口', '马'], say: V('Cuối cùng là chữ “nói”: bên trái là lời nói.', 'And last, “to speak”: speech is on the left.') },
    ],
  }) });
  add({ id: 'ea_fix', step: correct({
    next: 'ea_ink', after: V('Bát Giới gật gù: “Được, ta tin. Giờ đi hỏi cho ta được trắng án đi!”', 'Pigsy nods: “All right, I believe you. Now go and prove I am innocent!”'),
    claims: [
      { ch: '问', word: '问', claim: V('“Có cái cửa 门, vậy chữ này nghĩa là ra ngoài!” Bát Giới lại nói sai. Mảnh nào chứng minh đây là “hỏi”? Đi tới đó!', '“There is a door 门, so this means to go out!” Pigsy is wrong again. Which part proves that it means to ask? Walk there!'), said: V('Có cái miệng ở cửa thì là 问, hỏi!', 'A mouth at the door: 问, to ask!'), signs: [proof('口', 'cái miệng', 'mouth'), proof('门', 'cánh cửa', 'door', V('Cánh cửa thì hắn thấy rồi! Ai làm gì ở cửa? Tìm mảnh còn lại.', 'He has seen the door! What happens in it? Find the other part.')), proof('手', 'bàn tay', 'hand', notIn('手', '问'))] },
      { ch: '说', word: '说', claim: V('“Chữ này là ăn! Ta nhìn là biết!” Mảnh nào cho thấy đây là “nói”?', '“This one means to eat! I know it when I see it!” Which part shows that it means to speak?'), said: V('讠 là lời nói: 说!', '讠 is speech: 说!'), signs: [proof('讠', 'lời nói', 'speech'), proof('兑', 'phần còn lại', 'the rest', V('Mảnh này không nói lên nghĩa. Tìm mảnh của lời nói!', 'This part does not give the meaning. Find the part for speech!')), proof('口', 'miệng đứng một mình', 'a mouth alone', V('Miệng thì 吃 “ăn” mới có ở bên trái. Nhìn kỹ bên trái chữ này!', 'A mouth on the left belongs to 吃, to eat. Look at the left side of this one!'))] },
      { ch: '看', word: '看见', claim: V('“Có bàn tay 手, vậy là vẫy tay!” Mảnh nào cho thấy đây là “nhìn”?', '“There is a hand 手, so it means to wave!” Which part shows that it means to look?'), said: V('Con mắt ở dưới bàn tay: 看见, nhìn thấy!', 'An eye under a hand: 看见, to see!'), signs: [proof('目', 'con mắt', 'eye'), proof('手', 'bàn tay', 'hand', V('Bàn tay thì có, nhưng nó đang che nắng cho cái gì?', 'The hand is there, but what does it shade?')), proof('马', 'con ngựa', 'horse', notIn('马', '看'))] },
      { ch: '哪', word: '哪个', claim: V('“那 là kia, vậy chữ này cũng là cái kia!” Mảnh nào biến nó thành câu hỏi “cái nào”?', '“那 is that, so this is that one too!” Which part turns it into the question “which one”?'), said: V('', ''), signs: [proof('口', 'cái miệng', 'mouth'), proof('那', 'kia', 'that', V('Đó chính là phần làm hắn nhầm! Chữ này có THÊM gì?', 'That is the part that fooled him! What does this one have MORE?')), proof('门', 'cánh cửa', 'door', notIn('门', '哪'))] },
    ],
  }) });
  add({ id: 'ea_ink', step: mend({ hide: true,
    who: 'tripitaka', fade: true, words: ['不', '对', '问', '说'], next: 'ea_ask2',
    holes: [{ hz: '问', at: 0, caption: V('hỏi', 'to ask') }, { hz: '说', at: 0, caption: V('nói', 'to speak') }, { hz: '对', at: 0, caption: V('đúng', 'right') }, { hz: '不', at: 0, caption: V('không', 'not') }],
    say: i => [V('Thẻ thám tử của bạn viết bằng mực rẻ tiền, sắp bay mất! Nhìn nhanh, rồi viết “hỏi”.', 'Your detective’s badge was written in cheap ink, and it is fading! Look quickly, then write “to ask”.'), V('Giờ tới “nói”.', 'Now “to speak”.'), V('“Đúng”.', '“Right”.'), V('Và “không”.', 'And “not”.')][i],
    after: V('Thẻ thám tử sáng choang. Giờ vào cuộc thật!', 'Your badge shines. Now for the real thing!'),
  }) });
  add({ id: 'ea_ask2', notes: true, step: interrogate({
    round: 'second', base: ['谁', '看见', '了', '有', '里'], next: 'ea_rush',
    say: V('Thẩm vấn thật đây! Bát Giới no căng bụng. Con mèo và con chó thức cả đêm, một đứa trong nhà, một đứa ngoài sân. Còn cái cốc trên ghế... Nghĩ xem cần hỏi gì. Đủ lời khai thì đánh chiêng.', 'The real questioning! Pigsy’s belly is full. The cat and the dog were up all night, one in the house, one in the yard. And then there is the cup on the chair... Think what you need to ask. When you know enough, strike the gong.'),
    after: V('Sổ tay đủ lời khai. Có ai nói không khớp với căn phòng không nhỉ?', 'The notebook has every answer. Does one of them not fit the room?'),
  }) });
  // The family wants to know: four answers on boards, and only the word that asks tells which.
  const RX = [-3.9, -1.3, 1.3, 3.9], CROWD = ['ba', 'ma', 'jie', 'pigsy'] as const, STAND = [[-3.6, -3.4], [-1.25, -3.8], [1.25, -3.8], [3.6, -3.4]] as const;
  const REPLY: [string, string, Both][] = [['cat', '猫', V('Bạn đáp “Con mèo!” Con mèo giật mình: “Ơ, tôi làm sao?”', 'You answer “The cat!” The cat jumps: “What did I do?”')], ['bun', '包子', V('Bạn đáp “Bánh bao!” Cả nhà cùng sôi bụng ùng ục.', 'You answer “Buns!” Every stomach in the room rumbles.')], ['under', '桌子下', V('Bạn đáp “Dưới bàn!” Cả nhà chui xuống gầm bàn xem.', 'You answer “Under the table!” The whole family crawls under it to look.')], ['yes', '对', V('Bạn đáp “Đúng!” Cả nhà gật gù... rồi ngơ ngác: đúng cái gì?', 'You answer “Right!” They all nod... then stare: right about what?')]];
  const calm = (): void => CROWD.forEach((k, i) => put(k, STAND[i][0], STAND[i][1], '', -STAND[i][0] * .06));
  const wonders = (who: number, key: string, need: string, words: string[], want: Both): Heard => ({ line: lineOf(key), need, words, who, wrong: id => { const r = REPLY.find(x => x[0] === id)![2]; return V(`${r.vi} ${want.vi}`, `${r.en} ${want.en}`); }, next: V('Đúng rồi! Người khác lại hỏi.', 'Right! Somebody else wants to know.'), win: () => put(CROWD[who], STAND[who][0], STAND[who][1], 'cheer') });
  const WHO = V('Họ hỏi 谁: AI.', 'They asked 谁: WHO.'), WHERE = V('Họ hỏi 哪儿: Ở ĐÂU.', 'They asked 哪儿: WHERE.'), WHAT = V('Họ hỏi 什么: CÁI GÌ.', 'They asked 什么: WHAT.'), YES = V('Câu có 吗 ở cuối: chỉ cần đáp đúng hay không.', 'It ends in 吗: they only want a yes or a no.');
  const rush = byEar({
    who: 'wukong', kind: 'T7', words: ['谁', '什么', '哪儿', '吗', '对'], from: [0, 4.9], next: 'ea_lie', folk: STAND, calm, watch: { x: 0, y: 1.6, z: -.6, d: 12.4, yaw: 0, pitch: .36, tall: { y: 1, d: 19 } },
    enter: () => { calm(); REPLY.forEach(([, hz], i) => putBoard(i, { hz }, RX[i], .2, RX[i], 9, -.85)); }, spots: Object.fromEntries(REPLY.map(([id], i): [string, Spot] => [id, { x: RX[i], z: .9, y: 2.7, button: V('Trả lời thế này', 'Answer this') }])),
    say: V('Cả nhà sốt ruột quá, tranh nhau hỏi thám tử! Nghe người dưới mũi tên, rồi đi tới câu trả lời.', 'The family cannot wait, and they all question the detective! Listen to the one under the arrow, then walk to the answer.'),
    after: () => V('Hỏi giỏi, trả lời cũng giỏi! Cả nhà hết thắc mắc rồi.', 'You ask well, and you answer well! Nobody has a question left.'),
    rounds: () => [wonders(1, 'eg_r_who', 'cat', ['谁'], WHO), wonders(2, 'eg_r_pigate', 'bun', ['什么'], WHAT), wonders(0, 'eg_r_catwhere', 'under', ['哪儿'], WHERE), wonders(3, 'eg_r_catunder', 'yes', ['吗', '对'], YES), wonders(1, 'eg_r_doghas', 'bun', ['什么'], WHAT), wonders(2, 'eg_r_dogout', 'yes', ['吗', '对'], YES)],
  });
  rush.label = V('Trả lời nhanh', 'Quick answers'); add({ id: 'ea_rush', step: rush });
  const says = (s: Suspect, f: () => void) => (): void => { delete folk.pigsy; speaker = s; f(); };
  const lie2 = lies({
    who: 'sandy', plain: true, words: ['对', '不', '里'], next: 'ea_mend2', say: V('Giờ so lời nói với đồ thật. Từng người nói lại, còn vật chứng ở ngay trước mặt. Khớp thì tới 对, không khớp thì tới 不对.', 'Now compare words with things. They speak again, one by one, and the evidence is right there. If it fits, walk to 对. If not, walk to 不对.'),
    after: V('Bạn đã nghe, và bạn đã thấy. Tự rút ra kết luận nhé!', 'You have heard, and you have seen. The conclusion is yours!'),
    rounds: [
      { line: lineOf('eg_a_ate2'), honest: true, words: ['对'], no: V('Đếm lá gói bánh xem: một, hai. Hai lá, hai cái bánh!', 'Count the leaves the buns came in: one, two. Two leaves, two buns!'), scene: says('pigsy', () => { put('pigsy', -.9, 0, '', .3); show('papers', 1, .5, { size: 1.25 }); }) },
      { line: lineOf('eg_cup_table'), honest: false, words: ['不'], no: V('Mặt bàn trống trơn! Cái cốc đang nằm ở đâu kia?', 'The table is empty! Where is that cup standing?'), scene: says('dad', () => { put('ba', -.2, -.3, '', .1); stuff.delete('cup'); show('table#2', -1.7, -.4, { size: .8 }); show('chair#2', 1.4, -.1); show('cup#2', 1.4, -.05, { y: SEAT, size: 1.35 }); }) },
      { line: lineOf('eg_a_under'), honest: true, words: ['对'], no: V('Cúi xuống mà nhìn: hai con mắt xanh ngay dưới bàn!', 'Bend down and look: two green eyes, right under the table!'), scene: says('cat', () => { show('table#2', 0, .2); put('cat', 0, .45); }) },
      { line: lineOf('eg_a_one'), honest: true, words: ['对'], no: V('Đếm xem: đúng một cái bánh bao.', 'Count them: exactly one bun.'), scene: says('dog', () => { put('dog', -.8, .2, '', .3); show('buns1#2', .9, .2); }) },
      { line: lineOf('eg_a_tea'), honest: false, words: ['不', '里'], no: V('Nhìn kỹ vào trong cốc! Có giọt trà nào đâu?', 'Take a good look inside the cup! Is there a single drop of tea?'), scene: says('dad', () => { put('ba', -1.25, -.2, '', .4); stuff.delete('cup'); show('shellcup', .7, .9, { tilt: .75, size: 1.25, y: .25 }); }) },
    ],
  });
  lie2.name = () => speaker && NAME[speaker]; add({ id: 'ea_lie', step: lie2 });
  add({ id: 'ea_mend2', step: mend({ hide: true,
    who: 'tripitaka', words: ['看见', '知道', '哪个', '了'], only: { 道: PARTS.道 }, next: 'ea_accuse',
    holes: [{ hz: '我不知道', at: [2, 3], caption: V('Tôi không biết.', 'I do not know.'), line: lineOf('eg_a_dunno') }, { hz: '我看见爸爸了', at: [1, 2], caption: V('Tôi thấy bố.', 'I saw Dad.'), line: lineOf('eg_a_sawdad') }, { hz: '哪个杯子里有东西', at: [0, 1], caption: V('Trong cốc nào có đồ?', 'Which cup has something in it?'), line: lineOf('eg_which') }, { hz: '八戒吃了两个包子', at: 3, caption: V('Bát Giới đã ăn hai cái bánh bao.', 'Pigsy ate two buns.'), line: lineOf('eg_pig_ate2') }],
    say: i => [V('Chép lại hồ sơ trước khi buộc tội! Bát Giới nói: tôi không BIẾT. Hai chữ.', 'Write up the case before you accuse! Pigsy said: I do not KNOW. Two characters.'), V('Con mèo nói: tôi NHÌN THẤY bố.', 'The cat said: I SAW Dad.'), V('CÁI cốc NÀO có đồ ở trong?', 'WHICH cup has something in it?'), V('Bát Giới ăn RỒI: chữ bé tí ngay sau “ăn”.', 'Pigsy ATE: the tiny word right after “to eat”.')][i],
    after: V('Hồ sơ đầy đủ. Tới lúc nói ra tên thủ phạm!', 'The case is complete. Time to name the thief!'),
  }) });
  const KNOW = [['我知道', '我看见了', '我不知道'], ['八戒', '猫', '狗', '爸爸'], ['吃了', '没有吃', '不吃'], ['鸡蛋', '包子']], CUP = [['杯子里', '桌子上', '椅子下'], ['有', '没有'], ['茶', '东西', '鸡蛋']];
  const court = (last: boolean) => (got: string[], right: boolean): void => {
    gather(); put('pigsy', ...PLACES.pigsy, got.length && !right ? 'sad' : ''); put('mei', -.45, -3.4, last || right ? 'think' : ''); put('ma', 2.6, -3.9);
    if (last) { stuff.delete('cup'); show('shellcup', .3, -3, { tilt: .5, size: 1.05 }); delete folk.mei; }
    if (!got.length) return;
    if (right) { put('ba', ...PLACES.dad, last ? 'sad' : 'angry'); poof(PLACES.dad[0], PLACES.dad[1]); if (last) put('pigsy', ...PLACES.pigsy, 'cheer'); } else poof(0, -3, GREY);
  };
  /** What the house says to something that is no accusation, or not about the egg. Null: an accusation. */
  const truly = (who: string, verb: string, what: string): Both | null => {
    const n = NAME[who === '八戒' ? 'pigsy' : who === '猫' ? 'cat' : who === '狗' ? 'dog' : 'dad'], vi = who === '八戒' ? n.vi : n.vi.toLowerCase(), en = n.en.replace('The', 'the');
    if (who === '爸爸') return verb === '没有吃' && what === '包子' ? V('Đúng, bố không ăn bánh bao. Nhưng ta đang tìm kẻ ăn trứng.', 'True, Dad did not eat the buns. But we are looking for the egg thief.') : null;
    if (verb === '没有吃') return what === '鸡蛋' ? V(`Đúng, ${vi} không ăn trứng. Nhưng vậy thì ai ăn?`, `True, ${en} did not eat it. But then who did?`) : who === '八戒' ? V('Bát Giới ho khẽ: hắn ăn hai cái rồi mà! Nhưng ta đang tìm kẻ ăn trứng.', 'Pigsy coughs a little: he did eat two! But we are looking for the egg thief.') : V(`Đúng, ${vi} không ăn bánh bao. Nhưng ta đang tìm kẻ ăn trứng.`, `True, ${en} did not eat the buns. But we are looking for the egg thief.`);
    if (verb === '不吃') return V('不吃 là không ăn, thói quen ngày nào cũng vậy. Ta cần chuyện đêm qua: ai ĐÃ ăn quả trứng?', '不吃 is does not eat, on any day. We need last night: who ATE the egg?');
    return what === '鸡蛋' ? null : who === '八戒' ? V('Đúng, hai cái! Nhưng ta đang tìm kẻ ăn trứng.', 'True, two of them! But we are looking for the egg thief.') : V(`Không, bánh bao đâu phải ${vi} ăn. Và ta đang tìm kẻ ăn trứng cơ!`, `No, ${en} ate no buns. And we are looking for the egg thief!`);
  };
  add({ id: 'ea_accuse', notes: true, step: orders({
    who: 'wukong', words: ['知道', '了', '没有', '里'], next: 'ea_truth', after: V('Trong cốc không có trà, chỉ có vỏ trứng bóc sạch sẽ. Bố đỏ bừng mặt...', 'There is no tea in the cup, only a neatly peeled egg shell. Dad turns bright red...'),
    rounds: [
      { slots: KNOW, want: [['我知道', '爸爸', '吃了', '鸡蛋']], line: () => lineOf('eg_iknow'), does: court(false), slip: got => got[1] !== '爸爸' ? [] : got[0] === '我不知道' ? ['知道'] : got[2] !== '吃了' && got[3] === '鸡蛋' ? ['了'] : [], said: V('Bố bật dậy: “Tôi á?! Trong cốc của tôi chỉ có trà thôi!”', 'Dad jumps up: “ME?! There is nothing but tea in my cup!”'),
        say: V('Cả nhà im phăng phắc. Mở sổ tay ra xem, nhớ lại những gì bạn đã thấy, rồi nói: bạn biết ai đã làm gì? (八戒 là Bát Giới.)', 'The whole house holds its breath. Read your notebook, remember what you saw, and say it: who did what, and how sure are you? (八戒 is Pigsy.)'),
        gag: ([a, who, verb, what]) => a !== '我不知道' && truly(who, verb, what) || (a === '我不知道' ? V('“Tôi không biết” mà lại phá án? Bát Giới ôm trán. Thám tử phải chắc chắn chứ!', '“I do not know”? Pigsy holds his head. A detective must be sure!') : null) || (who === '八戒' ? V('Con chó sủa ầm ĩ, đứng chắn trước Bát Giới. Đọc lại lời nó khai trong sổ: đêm qua hắn ở đâu, ăn gì?', 'The dog barks and stands in front of Pigsy. Read what it told you: where was he, and what did he eat?') : who === '猫' ? V('Con mèo giơ hai cái chân mềm ra: chân này mà bóc được vỏ trứng sạch thế à?', 'The cat holds up two soft paws: could these peel an egg so neatly?') : who === '狗' ? V('Con chó nghiêng đầu. Nó ở ngoài sân cả đêm, mà vỏ trứng thì ở trong nhà!', 'The dog tilts its head. It was in the yard all night, and the shell is in the house!')
          : a === '我看见了' ? V('“Nhìn thấy á?” Bố chống nạnh. “Đêm qua cậu ngủ ngáy khò khò cơ mà!” Bạn không thấy tận mắt. Nhưng bạn thì...', '“You SAW it?” says Dad. “You were snoring all night!” You did not see it with your own eyes. But you do...')
          : what === '包子' ? V('Bố thở phào: “Phải rồi, bánh bao, chỉ có bánh bao thôi!” Còn Bát Giới thì ho khẽ. Ta đang tìm thủ phạm vụ quả trứng cơ!', 'Dad breathes again: “Yes, buns, only a bun!” And Pigsy coughs a little. But we are looking for the egg thief!') : verb === '没有吃' ? V('Bố cười tươi rói: “Đúng! Bố KHÔNG ăn! Cảm ơn thám tử!” 没有吃 là chưa ăn mà.', 'Dad beams: “Right! I did NOT eat it! Thank you, detective!” 没有吃 means did not eat.') : V('“Bố không ăn trứng?” Cả nhà lắc đầu: bố mê trứng nhất nhà. 不吃 là không ăn. Ta cần: đã ăn!', '“Dad does not eat eggs?” They all shake their heads: he loves them. 不吃 is does not eat. We need: ate!')) },
      { slots: CUP, want: [['杯子里', '没有', '茶']], line: () => lineOf('eg_notea'), does: court(true), look: { x: .3, y: .75, z: -3, d: 6, yaw: 0, pitch: .42, tall: { y: .3, d: 8 } }, slip: ([a, b, c]) => a === '杯子里' && c === '茶' && b === '有' ? ['没有'] : [],
        say: V('“Trong cốc của tôi chỉ có trà!” Cái cốc ở ngay kia. Nhìn vào trong, rồi nói thẳng cho bố nghe: bố sai ở chỗ nào.', '“There is only tea in my cup!” The cup is right there. Look inside, and tell him straight what is wrong with that.'),
        gag: ([a, b, c]) => a !== '杯子里' ? V(`Cả nhà cùng nhìn ${a === '桌子上' ? 'lên bàn' : 'xuống gầm ghế'}. Bố mừng quá: “Đấy! Cứ nhìn chỗ đó đi!” Nhưng bố vừa nói về cái cốc cơ mà.`, `Everyone looks ${a === '桌子上' ? 'at the table' : 'under the chair'}. Dad is delighted: “Yes! Keep looking there!” But he was talking about the cup.`) : c === '茶' ? V('Bố gật lia lịa: “Thấy chưa! Thám tử cũng bảo có trà!” Nhìn lại vào trong cốc xem.', 'Dad nods and nods: “See? The detective says so too!” Look into that cup again.') : c === '东西' ? b === '有' ? V('Đúng, trong cốc có gì đó. Bố gật ngay: “Có trà!” Hãy nói thẳng vào chuyện trà.', 'True, there is something in it. Dad is quick: “Yes, tea!” Say it straight, about the tea.') : V('“Trong cốc không có gì?” Mấy mảnh vỏ kêu lạo xạo. Có đấy chứ!', '“Nothing in the cup?” Something rattles in there. Oh yes, there is!') : b === '有' ? V('Suýt đúng: trứng thì hết rồi, chỉ còn vỏ thôi! Hãy bắt bẻ đúng lời bố vừa nói.', 'Almost: the egg is gone, only its shell is left! Answer what Dad just said.') : V('“Không có trứng, đúng chưa!” Bố đồng ý ngay. Hãy bắt bẻ đúng lời bố vừa nói về cái cốc.', '“No egg, quite right!” Dad agrees at once. Answer what he just said about the cup.') },
    ],
  }) });
  const talking = (key: string, name: Both, text: Both, next: string, scene: () => void): Step => ({ who: 'sandy', name: () => name, talk: true, hear: true, line: lineOf(key), next, read: true, enter: () => { settle(); place(-5.4, -.6); scene(); q.note = { text, x: me.x, z: me.z, reach: 99 }; }, watch: () => ({ ...ROOM, z: -3, d: 10, tall: { y: 1.7, d: 14 } }) });
  add({ id: 'ea_truth', step: talking('eg_dad_yes', NAME.dad, V('Bố gãi đầu: “Nửa đêm bố đói quá, mắt nhắm mắt mở ăn mất. Sáng ra thấy con khóc, bố xấu hổ không dám nói...” Em gái phì cười, ôm chầm lấy bố.', 'Dad scratches his head: “I woke up so hungry, and ate it half asleep. Then I saw you cry, and was too ashamed to say...” Little sister bursts out laughing and hugs him.'), 'ea_ten', () => {
    put('ba', .5, -2.6, 'sad'); put('mei', -.35, -2.2, 'cheer', .9); put('ma', 2, -3, '', -.4); put('pigsy', -2.2, -3, 'cheer', .3); put('cat', PLACES.cat[0], PLACES.cat[1]); put('dog', PLACES.dog[0], PLACES.dog[1], 'cheer'); stuff.delete('cup'); show('shellcup', 1.3, -1.9, { size: .6, tilt: .5 });
  }) });
  add({ id: 'ea_ten', step: talking('eg_ten', V('Em gái', 'Little sister'), V('Cục ta cục tác! Con gà mái ngoài sân đẻ cả một rổ. Quả đầu tiên, bố trao tận tay Bát Giới: “Xin lỗi nhé, nghi oan cho cậu!”', 'Cluck, cluck! The hen in the yard has laid a whole basket. Dad hands the first one to Pigsy: “Sorry, we were wrong about you!”'), 'ea_end', () => {
    show('eggs', 3.4, -2.8, { size: 1.1 }); put('hen', 5.1, -2.9, 'cheer', -.6); put('mei', 2.1, -2.4, 'cheer', .6); put('ba', .3, -3, 'wave', -.5); put('pigsy', -1.4, -2.7, 'cheer', .5); put('ma', -2.9, -3.4, 'cheer', .3); put('dog', 4.6, -5.2, 'cheer'); put('cat', .9, -1.6, '', .4);
  }) });
  add({ id: 'ea_end', step: {
    who: 'pigsy', say: V('“Lần đầu tiên trong đời ta vô tội!” Bát Giới rưng rưng ăn trứng. Câu hỏi nào cũng do bạn tự đặt!', '“Innocent, for once in my life!” Pigsy eats his egg in tears. And you built every question yourself!'),
    card: () => wonCard([...CHAPTER1, ...CHAPTER2], g), read: true, enter: () => { place(0, 5); gather(); for (const k of ['ba', 'pigsy', 'dog', 'cat'] as const) folk[k]!.mood = 'cheer'; put('mei', -.4, -3.2, 'cheer'); sfx.win(); },
    buttons: () => [{ text: V('Về làng', 'Back to the village'), key: 'Enter', press: () => { save.at.egg = 'done'; delete save.at.egg_clues; leave(); } }],
  } });
  addSteps(Object.fromEntries(parts.map(p => [p.id, p.step])));
}

/** Goes in through door 七, to the step the player left. */
export function enterEgg(): void {
  if (!parts.length) build();
  setTitles({ place: V('Cửa 七: Ai ăn quả trứng?', 'Door 七: Who Ate the Egg?') });
  setHere({ tick, draw });
  Object.assign(g, { won: [], clean: 0, asked: 0 });
  const id = save.at.egg;
  restoring = true;
  to(id && byId.has(id) ? id : 'eg_intro');
}
