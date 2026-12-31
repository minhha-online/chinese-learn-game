// The Empty Seat (design/stage-9-plan.md): the old villager from the well lays a picnic for a guest nobody names. The guest is the player.
// Six short beats. What changes with the player is only the support (src/game/skill.ts): never the story, the goal or the ending.
import { muted, say, sfx } from '../audio';
import { tune } from '../config';
import { book, lineOf } from '../content/content';
import { clamp, shuffle } from '../game/math';
import { comeBack, newSave, type Save } from '../game/progress';
import { fitFor, type Ear, type Fit, type Speech } from '../game/skill';
import type { Both } from '../game/types';
import { PARTS, pictureCard, wonCard } from '../play/cards';
import { CARD_AFTER, WIDE } from '../play/craft';
import { setHere } from '../play/here';
import { onScreen, standAt } from '../play/move';
import { setTitles } from '../play/panel';
import { RULES, SKILLS, V, addSteps, deaf, g, hasStep, helped, me, nextRound, onTrial, paint, q, rng, save, seen, solved, step, store, to, today, type Focus, type Step, type Target } from '../play/play';
import { HEAD } from '../world/clinic';
import { watch } from '../world/minute';
import { SEAT, clearCloth, evening, guests, picnic, scenery, spread, type Drink, type Food, type Guest, type Lamp, type Thing } from '../world/picnic';
import { burst, cast, clearProps, putBoard, setSky, showPlace } from '../world/scene';

/** The words this picnic is about. */
export const NEW = ['牛奶', '苹果', '水果', '喜欢'];
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff], WHITE = [0xffffff, 0xfffdf4, 0xdfe8f6];
export const TABLE: Focus = { ...WIDE, y: 1.7, d: 11, pitch: .3 }, /* four things in a row: an upright phone steps back to show them all */ ROW: Focus = { ...TABLE, y: 2, d: 12, tall: { y: 1, d: 19.5 } }, CLOTH: Focus = { x: 0, y: 1.5, z: -2.6, d: 7.6, yaw: 0, pitch: .2, tall: { y: 1, d: 11 } };

// ---- The meadow now ------------------------------------------------------------------------------------------------
/** The camera is close to somebody who tastes something. Wukong would stand in front of it, so he steps out of the picture. */
let close: Focus | null = null;
let inside = false, waiting: { t: number; f: () => void }[] = [], carded = false, rising = 0, dusk = .4;
export const later = (t: number, f: () => void): void => { waiting.push({ t, f }); };
function tick(dt: number): void {
  for (const w of waiting.slice()) if ((w.t -= dt) <= 0) { waiting.splice(waiting.indexOf(w), 1); w.f(); paint(); }
  evening.rise += clamp(rising - evening.rise, -dt, dt * .3); evening.day += clamp(dusk - evening.day, -dt * .4, dt * .4);
  if (q.done && q.pad && !carded && q.t >= CARD_AFTER) { carded = true; paint(); }
}
function draw(t: number): void { if (inside) { setSky(evening.day); picnic().draw(t); } }
export const place = (x: number, z: number): void => { Object.assign(me, { x, z, r: Math.PI, goal: null }); };
export const put = (k: keyof typeof guests, x: number, z: number, more: Partial<Guest> = {}): void => { guests[k] = { x, z, ...more }; };
const HOST = { x: -2.1, z: -3.1, r: .2 }, GIRL = { x: 2.1, z: -3, r: -.2 };
export const host = (more: Partial<Guest> = {}): void => put('villager', HOST.x, HOST.z, { r: HOST.r, ...more });
const girl = (more: Partial<Guest> = {}): void => put('mei', GIRL.x, GIRL.z, { r: GIRL.r, ...more });
/** In the gap between two things of a row, in front of the boards. n: how many things. */
const between = (n: number): Partial<Guest> => ({ x: n > 3 ? 0 : -1.55, z: -.35, r: 0 });
const COW = { x: 4.6, z: -3.4, r: -.7 };
/** The cow stays once it has been taken for milk. */
const cowGuest = (): void => { spread.set('cow', { ...COW, crown: true }); };

// ---- The player ----------------------------------------------------------------------------------------------------
/** What the visit began with, so that a reload in the middle finds the same picnic. */
export const fit = (): Fit => { const [listen = '', read = '', write = '', again] = (save.at.picnic_from ?? '').split(','); return fitFor({ listen, read, write }, again === '1', SKILLS); };
export const begin = (): void => { const s = save.skills; save.at.picnic_from = [s.listen, s.read, s.write, save.at.picnic_done ?? '0'].join(); save.at.picnic_ear = ''; };
const heardSo = (e: Ear): void => { save.at.picnic_ear = e; store(); };
/** The words come back tomorrow, however today goes. */
export const tomorrow = (...words: string[]): void => { for (const w of words) comeBack(save, book.get(w).id, today(), RULES); store(); };
/** The player chose to go on without sound: what was meant for the ear is there to read, and says nothing about listening. */
let silent = false;

// ---- Asking by ear ---------------------------------------------------------------------------------------------------
export type Item = Drink | 'apples' | 'buns' | Food | Lamp | 'cat' | 'dog' | 'cow';
const NAME: Record<Exclude<Item, Lamp>, Both> = { tea: V('Mang trà', 'Bring tea'), milk: V('Mang sữa', 'Bring milk'), water: V('Mang nước', 'Bring water'), apples: V('Mang táo', 'Bring apples'), buns: V('Mang bánh bao', 'Bring buns'), rice: V('Mang cơm', 'Bring rice'), bread: V('Mang bánh mì', 'Bring bread'), noodles: V('Mang mì', 'Bring noodles'), dumplings: V('Mang sủi cảo', 'Bring dumplings'), dish: V('Mang món rau', 'Bring the greens'),
  ricelow: V('Mang bát cơm nhỏ', 'Bring the small bowl'), ricehigh: V('Mang bát cơm đầy', 'Bring the full bowl'), two: V('Mang hai cái', 'Bring two'), heap: V('Mang đĩa đầy', 'Bring the full plate'), pot: V('Mang nồi', 'Bring the pot'), cat: V('Đưa con mèo tới', 'Bring the cat'), dog: V('Dắt con chó tới', 'Bring the dog'), cow: V('Dắt con bò tới', 'Bring the cow') };
const isLamp = (i: Item): i is Lamp => i.startsWith('lamp');
const nameOf = (i: Item): Both => isLamp(i) ? V('Mang chiếc đèn này', 'Bring this lantern') : NAME[i];
/** Close to whoever tastes something: what a choice did is the joke, and the reward. */
export const near = (x: number, d = 4.7): Focus => ({ x, y: 1.25, z: -3.1, d, yaw: 0, pitch: .1, tall: { y: .7, d: d + .4 } });
/** One request. again: the question the player may ask, and the shorter answer to it. does: what a choice sets off. no: what a wrong one gets, and the words it mixes up. */
export interface Wish { line: string; again: [string, string]; needs: Item[]; from: Item[]; words: string[]; no: Partial<Record<Item, { text: Both; words: string[] }>>; does: (i: Item, right: boolean) => void; at: (i: Item) => Focus; next?: Both; /** Who speaks and waits, when it is not the same one in every round. */ stand?: () => void; /** What is asked in this round, when it is not the same in every one. */ say?: Both }

export function serve(o: { who: Step['who']; name?: Step['name']; words: () => string[]; wishes: () => (() => Wish)[]; say: Both; after: () => Both; next: string; enter: () => void; calm: () => void }): Step {
  let r = 0, wishes: (() => Wish)[] = [], w: Wish, row: Item[] = [], got: Item[] = [], asked = false, still = false;
  const X = (i: number): number => (i - (row.length - 1) / 2) * (row.length > 3 ? 2.7 : 3.1), Z = .2, plain = (): string => lineOf(asked ? w.again[1] : w.line), calm = (): void => { o.calm(); w.stand?.(); };
  const lay = (): void => { spread.clear(); w = wishes[r](); o.enter(); calm(); got = []; asked = false; still = false; close = null; row = shuffle(w.from, rng); show(); place(row.length > 3 ? 0 : 1.55, 4.8); q.look = 0; };
  /** What nobody brought yet stands in its row; it is out of the way while somebody tastes. */
  const show = (): void => row.forEach((k, i) => { if (!got.includes(k) && !q.gone.includes(k)) spread.set(k, { x: X(i), z: Z }); });
  const settle = (): void => { if (!q.done && !still) { close = null; calm(); show(); } };
  const taste = (k: Item, right: boolean): void => { row.forEach(x => spread.delete(x)); w.does(k, right); close = w.at(k); waiting = waiting.filter(x => x.f !== settle); };
  const target = (k: Item, i: number): Target => {
    const at = { x: X(i), z: Z + .5, reach: 1.25, y: 2.6, id: k, button: nameOf(k), words: w.words };
    if (!w.needs.includes(k)) { const no = w.no[k]!; return { ...at, no: no.text, words: no.words, act: () => { heardSo('slip'); taste(k, false); later(tune.picnic_seconds, settle); } }; }
    return { ...at, act: () => {
      got.push(k); spread.delete(k);
      if (got.length < w.needs.length) { w.does(k, true); burst(X(i), 1.2, Z, 26, GOLD); q.gone.push(k); q.msg = V('Đúng rồi! Còn một món nữa.', 'Right! There is one more thing.'); sfx.good(); place(0, 4.8); paint(); return; }
      taste(k, true);
      if (!silent && !w.words.some(x => q.spoiled.includes(x))) heardSo('ok');
      if (r === wishes.length - 1) { solved(plain()); return; }
      still = true; nextRound(w.next!); q.t = -tune.picnic_seconds - .4; later(tune.picnic_seconds, () => { r++; lay(); });
    } };
  };
  return {
    who: o.who, name: o.name, label: V('Nghe rồi mang tới', 'Listen and bring it'), hear: true, max: 4, apart: true, next: o.next, at: () => me, watch: () => close ?? (row.length > 3 ? ROW : TABLE),
    get kind() { return silent ? undefined : 'T7' as const; }, get words() { return silent ? [] : o.words(); }, get ears() { return !silent; }, get line() { return w ? plain() : undefined; }, get after() { return o.after(); },
    say: () => { const task = w?.say ?? o.say; return silent ? V(`${task.vi} Đọc nhé: ${plain()}`, `${task.en} Read it: ${plain()}`) : fit().early && !asked ? V(`${task.vi} Chưa nghe rõ thì cứ hỏi lại, ai cũng làm thế.`, `${task.en} Not sure? Just ask again, everybody does.`) : task; },
    enter: () => { r = 0; wishes = o.wishes(); /* fixed for the whole scene: a slip in it must not add a round */ silent &&= muted; lay(); },
    go: () => still || close && !q.done ? [] : row.map(target),
    buttons: () => q.done || still ? [] : deaf() ? [{ text: V('Chơi không cần tiếng', 'Play without sound'), key: 'G', press: () => { silent = true; paint(); } }]
      : asked || silent ? [] : [{ text: V('Hỏi lại', 'Ask again'), key: 'G', press: () => {
        const [question, reply] = w.again; asked = true; helped(w.words); heardSo('asked'); q.spoke = true; say(lineOf(question));
        q.msg = V(`Bạn hỏi: ${lineOf(question)}`, `You ask: ${lineOf(question)}`); later(1.9, () => { if (!q.done && asked) say(lineOf(reply)); }); paint();
      } }],
  };
}
export const speech = (first: boolean): Speech => first ? fit().first : fit().later((save.at.picnic_ear ?? '') as Ear);

const forHost = (): Wish => {
  const full = speech(true) !== 'short';
  return {
    line: full ? 'pc_tea_not_milk' : 'pc_like_tea', again: ['pc_ask_drink', 'pc_re_tea'], needs: ['tea'], from: ['milk', 'tea', 'water'], words: ['喜欢', '茶'], at: () => near(-1.55),
    does: (i, right) => { host(right ? { drink: 'tea', mood: 'cheer' } : i === 'milk' ? { drink: 'milk', foam: true } : { drink: 'water', mood: 'wave' }); },
    no: {
      milk: { words: full ? ['喜欢'] : ['茶'], text: full ? V('Ông nhấp một ngụm cho phải phép. Râu dính sữa trắng xóa, ông lắc đầu: 不喜欢 là không thích mà!', 'They take a polite sip. A white moustache, and a shake of the head: 不喜欢 means they do NOT like it!') : V('Ông nhấp một ngụm cho phải phép. Râu dính sữa trắng xóa, ông lắc đầu. Ông thích thứ khác cơ!', 'They take a polite sip. A white moustache, and a shake of the head. It is something else they like!') },
      water: { words: ['茶'], text: V('Ông chỉ về cái giếng đầy ắp, cười ha hả: “Nước thì nhờ bạn, tôi có cả giếng rồi!”', 'They point at their full well and laugh: “Thanks to you, water is the one thing I have plenty of!”') },
    },
  };
};
const GIRL_NO: Record<'tea' | 'water' | 'milk' | 'buns' | 'apples', Both> = {
  tea: V('Cô bé nhấp trà, mặt nhăn như quả táo tàu: “Đắng quá!”', 'She sips the tea and her face folds up like a dried plum: “So bitter!”'),
  water: V('Cô bé nhìn cốc nước, nhìn bạn, rồi đem tưới cho bông hoa. Bé thích thứ khác.', 'She looks at the water, looks at you, and gives it to a flower. She likes something else.'),
  buns: V('Cô bé lễ phép nhận bánh bao... rồi đút luôn cho con bò. Con bò thì thích!', 'She takes the bun politely... and hands it to the cow. The cow likes it!'),
  milk: V('', ''), apples: V('', ''),
};
const girlDoes = (i: Item, right: boolean): void => {
  if (right) { girl(i === 'apples' ? { bite: true, mood: 'cheer' } : { drink: i as Drink, mood: 'cheer' }); return; }
  if (i === 'buns') spread.set(i, { x: COW.x - .9, z: COW.z + 1.5, size: .8 }); girl(i === 'buns' ? { mood: 'wave' } : { drink: i as Drink, mood: 'sad' }); if (i === 'buns') sfx.bite();
};
const girlAt = (i: Item): Focus => i === 'buns' ? near(2.9, 5.8) : near(1.55, 4.2);
const girlDrink = (): Wish => {
  if (speech(false) === 'order') return {
    line: 'pc_order', again: ['pc_ask_drink', 'pc_re_milk'], needs: ['milk', 'apples'], from: ['milk', 'tea', 'apples', 'buns'], words: ['牛奶', '苹果'], does: girlDoes, at: girlAt,
    no: { tea: { words: ['牛奶'], text: V('Bé vừa nói 不要茶: không lấy trà. Nhấp một ngụm, mặt nhăn như quả táo tàu!', 'She did say 不要茶: no tea. One sip, and her face folds up like a dried plum!') }, buns: { words: ['苹果'], text: GIRL_NO.buns } },
  };
  const full = speech(false) !== 'short';
  return {
    line: full ? 'pc_milk_not_tea' : 'pc_like_milk', again: ['pc_ask_drink', 'pc_re_milk'], needs: ['milk'], from: ['milk', 'tea', 'water'], words: ['牛奶'], does: girlDoes, at: girlAt,
    no: { tea: { words: full ? ['喜欢', '牛奶'] : ['牛奶'], text: GIRL_NO.tea }, water: { words: ['牛奶'], text: GIRL_NO.water } }, next: V('Ực ực! Giờ bé đói rồi. Nghe tiếp nhé.', 'Glug, glug! Now she is hungry. Listen again.'),
  };
};
const girlFood = (): Wish => {
  const full = speech(false) !== 'short';
  return {
    line: full ? 'pc_apple_not_buns' : 'pc_like_apple', again: ['pc_ask_eat', 'pc_re_apple'], needs: ['apples'], from: ['apples', 'buns', 'tea'], words: ['苹果'], does: girlDoes, at: girlAt,
    no: { buns: { words: full ? ['喜欢', '苹果'] : ['苹果'], text: GIRL_NO.buns }, tea: { words: ['苹果'], text: GIRL_NO.tea } },
  };
};

// ---- The hampers -----------------------------------------------------------------------------------------------------
type Lid = '苹果' | '水' | '包子' | '茶';
let lids: Lid[] = [], opened = false;
const LX = (i: number): number => (i - (lids.length - 1) / 2) * (lids.length > 3 ? 2.75 : 3.1), LZ = .1;
const INSIDE: Record<Lid, Thing> = { 苹果: 'apples', 水: 'water', 包子: 'buns', 茶: 'tea' };
const LID_NO: Partial<Record<Lid, Both>> = {
  水: V('Trong giỏ là nước. Bát Giới cố NHAI nước, nhai mãi, nhai mãi... 水 mới là một nửa của 水果 thôi!', 'There is water inside. Pigsy tries to CHEW it. He chews and chews... 水 is only one half of 水果!'),
  包子: V('Bánh bao! Bát Giới lắc đầu: “Nhầm giỏ rồi!” và ăn sạch tang vật.', 'Buns! Pigsy shakes his head: “Wrong one!” and eats the evidence.'),
  茶: V('Bát Giới nhai một nắm lá trà, lưỡi xanh lè. 茶 để uống, còn mẩu giấy viết 吃 kìa!', 'Pigsy chews a fistful of tea leaves and his tongue turns green. 茶 is for drinking, and the note says 吃!'),
};
const hamper: Step = {
  who: 'villager', name: () => q.done ? null : V('Mẩu giấy', 'The note'), kind: 'T11', guess: true, words: ['水果'], line: lineOf('pc_want_fruit'), next: 'pc_cow', max: 4, apart: true, at: () => ({ x: LX(lids.indexOf('苹果')), z: LZ }), watch: () => ROW,
  get film() { return q.done ? undefined : () => ({ zh: [lineOf('pc_want_fruit')], open: opened }); },
  say: () => { const task = V('水果 là gì? Chưa ai dạy bạn. Nhìn từng chữ, rồi mở chiếc giỏ đúng.', 'What is 水果? Nobody taught you. Look at each character, then open the right hamper.'); return fit().bare || opened ? task : V(`Wǒ xiǎng chī shuǐguǒ. ${task.vi}`, `Wǒ xiǎng chī shuǐguǒ. ${task.en}`); },
  after: V('Táo lăn ra khắp nơi! Quả táo 苹果 là một loại 水果: trái cây. Cả hai đều có 果, quả.', 'Apples roll everywhere! An apple 苹果 is a kind of 水果: fruit. Both have 果, the fruit of a tree.'),
  enter: () => {
    opened = false; lids = shuffle<Lid>(fit().bare ? ['苹果', '水', '包子', '茶'] : ['苹果', '水', '包子'], rng); host(between(lids.length)); place(lids.length > 3 ? 0 : 1.55, 4.8); q.look = 0;
    lids.forEach((l, i) => { putBoard(i, { hz: l }, LX(i), LZ - .9, LX(i), 9, .75); spread.set(`hamper${i}` as Thing, { x: LX(i), z: LZ }); });
  },
  go: () => lids.map((l, i): Target => {
    const show = (): void => { spread.set(`hamper${i}` as Thing, { x: LX(i), z: LZ, open: true }); spread.set(INSIDE[l], { x: LX(i), z: LZ + .1, y: .3, size: .75 }); burst(LX(i), 1.3, LZ, 24, l === '苹果' ? GOLD : GREY); };
    const at = { x: LX(i), z: LZ + .7, reach: 1.25, y: 3.6, id: l, button: V('Mở giỏ này', 'Open this one') };
    if (l === '苹果') return { ...at, act: () => { show(); spread.delete('apples'); spread.set('spill', { x: LX(i), z: LZ + 1.1 }); host({ ...between(lids.length), bite: true, mood: 'cheer' }); solved(); } };
    return { ...at, no: LID_NO[l], act: () => { show(); put('pigsy', LX(i) + (LX(i) > 0 ? -1.4 : 1.4), LZ + .9, { r: LX(i) > 0 ? .4 : -.4, mood: l === '水' ? 'angry' : 'cheer' }); sfx.bite(); later(tune.picnic_seconds, () => { delete guests.pigsy; if (l === '包子') spread.delete('buns'); }); } };
  }),
  buttons: () => q.done || opened ? [] : [{ text: V('Xem nghĩa', 'Show the meaning'), key: 'V', press: () => { opened = true; helped(); paint(); } }],
  onSolved: () => tomorrow('水果'),
};

// ---- The cow -----------------------------------------------------------------------------------------------------------
/** The note Pigsy was given. */
const smudge = (hz = '牛□'): void => putBoard(0, { hz }, -3.6, -1.6, -2, 9, .3);
/** The same note while it is written on: where the sheet does not cover it, and where it stands repaired afterwards. */
const mending = (hz = '牛□'): void => putBoard(0, { hz }, -.3, -4, 0, 9, .7);
const cowScene = (): void => { host({ x: -1.6 }); spread.set('cow', { x: 2.6, z: -2, r: -.5 }); put('pigsy', .7, -1.4, { r: .1, mood: 'cheer' }); smudge(); };
/** A line somebody says, with a word beside it. */
export function tell(o: { who: Step['who']; name?: Step['name']; line: () => string; next: NonNullable<Step['next']>; text: () => Both; enter: () => void; watch?: Focus; buttons?: Step['buttons']; card?: Step['card'] }): Step {
  return { who: o.who, name: o.name, get line() { return lineOf(o.line()); }, talk: true, read: true, next: o.next, apart: true, watch: () => o.watch ?? TABLE, buttons: o.buttons, enter: () => { place(0, 3.6); q.look = 0; o.enter(); q.note = { text: o.text(), x: me.x, z: me.z, reach: 99 }; later(.5, () => say(lineOf(o.line()))); } };
}
export const PAD: Focus = { x: 0, y: 1.7, z: -2.2, d: 8.6, side: .2, yaw: 0, pitch: .14, tall: { y: 1.2, d: 11 } };
const milking = (): void => { host({ x: -2 }); spread.set('cow', { x: 1.9, z: -2.6, r: -.6 }); place(5.2, 2.4); };
const milk = (): void => { spread.set('milk', { x: 0, z: -1.2 }); spread.set('cow', { x: 1.9, z: -2.6, r: -.6, crown: true }); burst(0, 1.6, -1.2, 44, WHITE, 6); mending('牛奶'); };
const MOO = V('牛 con bò + 奶 sữa = 牛奶, sữa bò! Con bò được mời ở lại, đội vòng hoa làm khách.', '牛 cow + 奶 milk = 牛奶! The cow is invited to stay, with a crown of flowers.');

// ---- The seat ----------------------------------------------------------------------------------------------------------
const DRINKS = [['water', '水', 'pc_like_water', 'please_water'], ['tea', '茶', 'pc_like_tea', 'please_tea'], ['milk', '牛奶', 'pc_like_milk', 'pc_please_milk']] as const;
/** What the player said they like. */
const mine = (): (typeof DRINKS)[number] => DRINKS.find(d => d[1] === save.at.picnic_drink) ?? DRINKS[0];
export const party = (more: Partial<Guest> = {}): void => { host(more); girl({ mood: 'cheer' }); cowGuest(); };
/** Wukong sits on the seat that was empty. */
export const seated = (): void => { place(SEAT.x, SEAT.z + .1); me.r = 0; };
const again = (): void => { delete save.at.picnic; store(); start(); };

const STEPS: Record<string, Step> = {
  pc_intro: {
    who: 'wukong', next: 'pc_cart', buttons: () => !onTrial() ? [] : [{ text: V('Tới chặng 10', 'Skip to Stage 10'), key: 'N', press: () => to('na_intro') }, { text: V('Tới chặng 11', 'Skip to Stage 11'), key: 'G', press: () => to('la_intro') }, { text: V('Tới chặng 12', 'Skip to Stage 12'), key: 'R', press: () => to('sa_intro') }, { text: V('Tới chặng 13', 'Skip to Stage 13'), key: 'V', press: () => to('ta_intro') }, { text: V('Tới chặng 14', 'Skip to Stage 14'), key: 'T', press: () => to('ua_intro') }, { text: V('Tới chặng 15', 'Skip to Stage 15'), key: 'B', press: () => to('da_intro') }, { text: V('Tới chặng 17', 'Skip to Stage 17'), key: 'H', press: () => to('ha_intro') }, { text: V('Tới chặng 18', 'Skip to Stage 18'), key: 'L', press: () => to('va_intro') }], /* on a trial, whoever has played the stages before need not do it again; the game itself is one story, told in order */ read: true, apart: true, watch: () => CLOTH, enter: () => { place(1.9, -1.2); q.look = 0; host({ mood: 'wave' }); },
    say: () => save.at.picnic_done === '1' ? V('Ông lão lại bày tiệc! Lần này đổi món, đổi cả người gọi món. Còn chiếc ghế kia vẫn để dành.', 'The old villager is laying the cloth again! New wishes this time. And that seat is still being kept.') : V('Ông lão bên giếng! Giếng đầy rồi, hôm nay ông bày một bữa tiệc trên cỏ. Có một chiếc ghế trống. Dành cho ai? Ông chỉ cười.', 'It is the old villager from the well! The well is full, and today they are laying a picnic. One seat is empty. Who is it for? They only smile.'),
  },
  pc_cart: {
    who: 'villager', max: 4, apart: true, next: 'pc_words', watch: () => ROW, at: () => me, say: V('Dỡ đồ xuống nào! Lại gần từng món để nghe tên. Cứ nghe thôi, chưa ai hỏi gì đâu.', 'Let us unpack! Walk up to each thing to hear its name. Just listen, nobody is asking anything yet.'),
    enter: () => { host(between(4)); place(0, 4.8); q.look = 0; CART.forEach(([k], i) => spread.set(k, { x: (i - 1.5) * 2.7, z: .2 })); },
    go: () => CART.map(([k, word], i): Target => ({ x: (i - 1.5) * 2.7, z: .7, reach: 1.25, y: 2.6, id: k, button: V('Nghe tên', 'Hear its name'), act: () => {
      seen(word); burst((i - 1.5) * 2.7, 1.3, .2, 20, GOLD); putBoard(i, { hz: word }, (i - 1.5) * 2.7, -.9, (i - 1.5) * 2.7, 9, .75); if (q.gone.push(k) === CART.length) { solved(word); return; }
      say(word); sfx.good(); q.note = { text: V('', ''), word, x: me.x, z: me.z, reach: 2 }; paint();
    } })),
    after: V('Đủ cả rồi! Giờ xem ai thích gì.', 'That is everything! Now, who likes what?'),
  },
  pc_words: { who: 'villager', next: 'pc_drink', read: true, apart: true, watch: () => CLOTH, enter: () => { host({ x: 0, r: 0 }); place(1.9, -1.2); tomorrow('牛奶', '苹果', '喜欢'); }, card: () => pictureCard(['牛奶', '苹果', '喜欢']), say: V('喜欢 là thích. 不喜欢 là không thích.', '喜欢 is to like. 不喜欢 is not to like.') },
  pc_drink: serve({
    who: 'villager', words: () => ['喜欢', '茶'], wishes: () => [forHost], next: 'pc_hamper', enter: () => {}, calm: () => host({ x: -1.55 }),
    say: V('Ông lão nói mình thích uống gì. Nghe rồi mang đúng thứ đó tới.', 'The old villager says what they like to drink. Listen, then bring it.'), after: () => V('Ông ôm chén trà, hơi nóng bay nghi ngút. Lâu lắm mới có người hỏi ông thích gì!', 'They hug the cup, and steam curls up. It has been a long time since anybody asked what they like!'),
  }),
  pc_hamper: hamper,
  pc_cow: tell({ who: 'pigsy', line: () => 'pc_this_milk', next: 'pc_notcow', enter: cowScene, text: () => V('Bát Giới được sai đi lấy sữa, mà mẩu giấy bị nhòe mất một chữ. Hắn đọc chữ còn lại, rồi hãnh diện dắt về... thứ này.', 'Pigsy was sent for milk, but the last character of his note is smudged. He read what was left, and proudly brings... this.') }),
  pc_notcow: tell({ who: 'villager', line: () => 'pc_not_milk', next: 'pc_trace', enter: () => { cowScene(); host({ x: -1.6, mood: 'wave' }); put('pigsy', .7, -1.4, { r: .1, mood: 'sad' }); }, text: () => V('牛 là con bò. Còn thiếu chữ 奶. Viết trả lại cho hắn, biết đâu con bò hiểu ý!', '牛 is a cow. The 奶 is missing. Write it back for him, and perhaps the cow will take the hint!') }),
  pc_trace: {
    who: 'tripitaka', teach: true, words: ['牛奶'], focus: () => PAD, aside: true, at: () => ({ x: 0, z: -1.2 }), get next() { return fit().ink === 'once' ? 'pc_girl' : 'pc_ink'; },
    get pad() { const one = { rounds: ['trace' as const], splash: () => ({ x: 0, z: -1.2 }) }; return fit().ink === 'once' ? { ...one, text: '牛奶' } : { ...one, text: '奶' }; },
    enter: () => { milking(); mending(); },
    line: '牛奶', say: () => fit().ink === 'once' ? V('Viết theo nét mờ: 牛, rồi 奶. Trong 奶, bên trái là 女, bên phải là 乃.', 'Write over the faint strokes: 牛, then 奶. In 奶, 女 is on the left and 乃 on the right.') : V('Viết theo nét mờ: 奶, sữa. Bên trái là 女, bên phải là 乃.', 'Write over the faint strokes: 奶, milk. 女 on the left, 乃 on the right.'), onSolved: () => { if (fit().ink === 'once') milk(); },
    get after() { return fit().ink === 'once' ? MOO : V('Con bò vểnh tai lên. Nó sắp hiểu rồi! Viết lại một lần nữa, không có mẫu.', 'The cow pricks up its ears. It almost understands! Once more, with nothing to copy.'); },
  },
  pc_ink: {
    who: 'tripitaka', kind: 'T12', words: ['牛奶'], line: '牛奶', focus: () => PAD, aside: true, at: () => ({ x: 0, z: -1.2 }), next: 'pc_girl', enter: () => { milking(); mending(fit().ink === 'word' ? '□□' : '牛□'); },
    get pad() { const k = fit().ink; return { text: k === 'word' ? '牛奶' : '奶', rounds: ['blank' as const], only: k === 'half' ? { 奶: PARTS.奶 } : undefined, splash: () => ({ x: 0, z: -1.2 }) }; },
    say: () => fit().ink === 'word' ? V('Lần này cả hai chữ đều nhòe. Viết “sữa bò” từ trí nhớ.', 'This time both characters are smudged. Write “milk” from memory.') : fit().ink === 'half' ? V('Mẩu giấy còn lại nửa trái. Viết nửa bên phải từ trí nhớ.', 'The left half is still on the note. Write the right half from memory.') : V('Viết cả chữ “sữa” từ trí nhớ.', 'Write the whole character for “milk” from memory.'),
    after: MOO, onSolved: () => { milk(); later(tune.picnic_seconds, () => say('牛奶')); },
  },
  pc_girl: serve({
    who: 'villager', name: () => V('Cô bé', 'The little girl'), wishes: () => speech(false) === 'order' ? [girlDrink] : [girlDrink, girlFood], words: () => ['喜欢', '牛奶', '苹果'], next: 'pc_seat', enter: cowGuest, calm: () => { host({ x: -1.55, mood: '' }); girl({ x: 1.55 }); },
    say: V('Một cô bé ngửi thấy mùi sữa, chạy tới. Bé thích thứ khác ông lão. Nghe kỹ nhé!', 'A little girl smells the milk and comes running. She likes other things than the old villager. Listen closely!'), after: () => V('Bé ngồi xuống cạnh con bò. Cả tiệc đủ mặt, trừ một người.', 'She sits down beside the cow. Everybody is here, but for one.'),
  }),
  pc_seat: {
    who: 'villager', line: lineOf('pc_you_like'), talk: true, max: 3, apart: true, next: () => fit().extra ? 'pc_lantern' : 'pc_pour', at: () => me, watch: () => ROW,
    enter: () => {
      place(1.55, 4.8); q.look = 0; party({ ...between(3), mood: 'wave' }); girl({ x: 1.55, z: -.35, r: 0 }); later(.6, () => say(lineOf('pc_you_like')));
      const was = save.at.picnic_done === '1' && save.at.picnic_drink, back = was ? V(` Lần trước bạn chọn ${was}.`, ` Last time you chose ${was}.`) : V('', '');
      q.note = { text: V(`Chiếc ghế trống là của BẠN. Lần này ông hỏi bạn! Chọn câu của mình, câu nào cũng đúng.${back.vi}`, `The empty seat is YOURS. This time they are asking you! Choose your own answer: every one is right.${back.en}`), x: me.x, z: me.z, reach: 99 };
      DRINKS.forEach(([k, word], i) => { spread.set(k, { x: (i - 1) * 3.1, z: .3 }); putBoard(i, { hz: `喝${word}` }, (i - 1) * 3.1, -.8, (i - 1) * 3.1, 9, .75); });
    },
    go: () => DRINKS.map(([k, word, line], i): Target => ({ x: (i - 1) * 3.1, z: .9, reach: 1.25, y: 3.8, id: k, button: V('Đây là câu của tôi', 'This is my answer'), act: () => { save.at.picnic_drink = word; store(); solved(lineOf(line)); } })),
    after: V('Ông lão gật đầu, như đã chờ câu này lâu lắm rồi.', 'The old villager nods, as if they had been waiting a long time to hear it.'),
  },
  pc_lantern: {
    who: 'tripitaka', kind: 'T13', focus: () => PAD, aside: true, at: () => SEAT, next: 'pc_pour', get words() { return [mine()[1]]; }, get line() { return mine()[1]; },
    get pad() { return { text: [...mine()[1]].at(-1)!, rounds: ['blank' as const], splash: () => SEAT }; }, enter: () => { party(); place(5.2, 2.4); spread.set(mine()[0], { x: 0, z: -1.2 }); },
    say: () => mine()[1] === '牛奶' ? V('Treo một chiếc đèn cho bạn nhé? Viết chữ thứ hai của “sữa bò” lên đó, từ trí nhớ.', 'A lantern of your own? Write the second character of “milk” on it, from memory.') : V('Treo một chiếc đèn cho bạn nhé? Viết thứ bạn thích uống lên đó, từ trí nhớ.', 'A lantern of your own? Write the drink you like on it, from memory.'),
    after: V('Chữ của bạn, viết bằng tay bạn.', 'Your word, in your own hand.'), buttons: () => q.done ? [] : [{ text: V('Nhờ ông viết giúp', 'Let them write it'), key: 'N', press: () => to('pc_pour') }],
  },
  pc_pour: tell({ who: 'villager', line: () => mine()[3], next: 'pc_memory', watch: CLOTH, enter: () => { party({ mood: 'wave' }); spread.set(mine()[0], { x: -1.05, z: -1.9, size: .7 }); seated(); }, text: () => V('Ông tự tay rót mời bạn.', 'They pour it for you with their own hands.') }),
  pc_memory: tell({ who: 'villager', line: () => 'want_water', next: 'pc_end', watch: { ...CLOTH, y: 2.4, d: 9.4, tall: { y: 2.2, d: 14 } }, enter: () => { party({ drink: 'tea' }); seated(); rise(); sfx.win(); }, text: () => V('Câu đầu tiên bạn từng nghe ở ngôi làng này. Hôm đó bạn lắng nghe ông. Hôm nay ông hỏi bạn.', 'The first words you ever heard in this village. That day you listened to them. Today they asked about you.') }),
  pc_end: {
    who: 'villager', read: true, apart: true, watch: () => ({ ...CLOTH, y: 2.4, d: 9.4, tall: { y: 2.2, d: 14 } }), card: () => wonCard(NEW, g), enter: () => { party({ mood: 'cheer' }); seated(); rise(1); save.at.picnic_done = '1'; store(); },
    say: () => V(`Chiếc đèn ${mine()[1]} là của bạn. Ông sẽ nhớ bạn thích gì. Mai quay lại nhé!`, `The lantern ${mine()[1]} is yours. They will remember what you like. Come back tomorrow!`),
    next: 'ft_intro', buttons: () => [{ text: V('Chơi lại', 'Play again'), key: 'N', press: again }],
  },
};
const CART = [['milk', '牛奶'], ['apples', '苹果'], ['tea', '茶'], ['water', '水']] as const;
/** The hour on the meadow, as in setSky; every step begins in daylight. */
export const hour = (to: number): void => { dusk = to; };
/** The lantern goes up over the seat, and evening comes. */
export function rise(from = 0, word: string = mine()[1]): void { evening.word = word; evening.rise = Math.max(from, evening.rise); rising = 1; dusk = -.45; if (from) evening.day = dusk; }

// ---- The way back to the village, and on again ---------------------------------------------------------------------------
let goHome: () => void = () => {};
/** What happens when the player goes back to the village. */
export function onLeavePicnic(f: () => void): void { goHome = f; }
/** Back to the village; the story waits where it is. After a chapter is over it waits at the next one, if there is one yet. */
function leave(): void {
  const { next } = step(); if (/_end$/.test(q.id) && typeof next === 'string') save.at.picnic = next;
  inside = false; waiting = []; close = null; evening.word = ''; clearCloth(); clearProps(); save.at.here = 'square'; store(); goHome();
}
/** Every step of the story after the boss, from Stage 9 on. */
const story: Record<string, Step> = {};
/** Is there more to tell? new: not begun yet. more: begun. told: the player is at the end of the last stage there is. */
export function storyNow(): 'new' | 'more' | 'told' { const s = story[save.at.picnic ?? '']; return !s ? 'new' : /_end$/.test(save.at.picnic) && !s.next ? 'told' : 'more'; }

/** Steps that play on this meadow, which begin and end each chapter with a rest in the village. from: the first one of a chapter, where the support is fitted anew. */
export function onMeadow(steps: Record<string, Step>, from: string, title = V('Chiếc ghế trống', 'The Empty Seat')): void { for (const [id, s] of Object.entries(steps)) {
  const { enter, buttons } = s;
  story[id] = s;
  if (/_(intro|end)$/.test(id)) s.buttons = () => { const list = buttons?.() ?? []; return onTrial() ? list : [...list, { text: V('Nghỉ, về làng', 'Rest, back to the village'), key: list.some(b => b.key === 'N') ? 'G' : 'N', press: leave }]; };
  s.enter = () => {
    waiting = []; carded = false; close = null; clearCloth(); rising = 0; dusk = .4; evening.word = ''; scenery.now = 'field'; scenery.ticks = null; scenery.unfold = 0; scenery.hotel = false; scenery.paw = false; scenery.fly = 0; scenery.station = { barrier: false, plane: false, clock: '8:15', rewind: false, photo: false };
    if (!inside) { inside = true; evening.rise = 0; evening.day = dusk; showPlace(picnic()); standAt(0, 3.6, Math.PI); }
    if (id === from) begin();
    setTitles({ place: title }); save.at.picnic = id; save.at.here = 'picnic'; store();
    enter?.();
  };
} addSteps(steps); }
onMeadow(STEPS, 'pc_intro');

function start(): void { inside = false; Object.assign(g, { won: [], clean: 0, asked: 0 }); to(save.at.picnic && hasStep(save.at.picnic) ? save.at.picnic : 'pc_intro'); }
/** For the checks: where somebody is on the screen, the nameless child or the Word-Eater, and whether nobody stands in front of them. */
function inSight(who: 'di' | 'forecaster' | 'teaseller' | 'printer' | 'postman' | 'postlady' | 'stager' | 'comic' | 'nainai' | 'eater' | 'mama' | 'tailor' | 'teacher' | 'doctor' | 'keeper' | 'daughter' | 'grandson' | 'dragon' | 'villager' | 'pigsy' | 'an' | 'cook' | 'chemist' | 'porter' | 'mei' | 'tian' | 'yu' | 'granny' | 'grandpa' | 'sister' | 'swimmer' | 'neighbour' | 'gardener' | 'runner' | 'medalist' | 'manager' | 'clerk' | 'lin' | 'principal' | 'attendant' | 'seller' | 'baker' | 'ranger' | 'panda' | 'nurse' | 'warden' | 'announcer' | 'graduate' | 'nightcourier' | 'likeness' | 'conductor' | 'clockmaker' | 'officer' | 'groundcrew' | 'innkeeper' | 'courier'): { x: number; y: number; clear: boolean } | null {
  const lies = who === 'dragon' ? [...spread].find(([k]) => k.startsWith('dragon'))?.[1] : undefined, /* its head, in front of the coils */ c = who === 'dragon' ? lies && { x: lies.x, z: lies.z + HEAD * (lies.size ?? 1) } : guests[who], at = c && onScreen(c.x, .8 + (lies?.y ?? (who === 'dragon' ? 0 : guests[who]?.y) ?? 0), c.z); if (!c || !at) return null;
  const others = [me, ...Object.entries(guests).filter(([k]) => k !== who).map(([, o]) => o), ...spread.values(), cast.tripitaka.position, cast.sandy.position];
  return { ...at, clear: !others.some(o => { const p = o.z > c.z + .1 && onScreen(o.x, .8, o.z); return p && Math.abs(p.x - at.x) < innerHeight * .06; }) };
}
/** Goes to the picnic, to the step the player left. */
export function enterPicnic(): void { setHere({ tick, draw, hero: () => close ? { hide: true, x: me.x, y: 0, z: me.z, r: me.r, size: 1 } : scenery.fly ? { x: me.x, y: scenery.fly, z: me.z, r: me.r, size: 1 } : null, probe: () => ({ fit: fit(), ear: save.at.picnic_ear ?? '', child: inSight('di'), eater: inSight('eater'), mother: inSight('mama'), tailor: inSight('tailor'), teacher: inSight('teacher'), doctor: inSight('doctor'), keeper: inSight('keeper'), daughter: inSight('daughter'), grandson: inSight('grandson'), dragon: inSight('dragon'), villager: inSight('villager'), pigsy: inSight('pigsy'), an: inSight('an'), forecaster: inSight('forecaster'), teaseller: inSight('teaseller'), printer: inSight('printer'), postman: inSight('postman'), postlady: inSight('postlady'), stager: inSight('stager'), comic: inSight('comic'), nainai: inSight('nainai'), parcels: [...spread.keys()].filter(k => k.startsWith('tfp')), cook: inSight('cook'), chemist: inSight('chemist'), hands: { ...watch }, noodle: spread.has('noodleend'), bowl: spread.has('coveredbowl'), watch: spread.has('watch'), sister: inSight('sister'), swimmer: inSight('swimmer'), neighbour: inSight('neighbour'), gardener: inSight('gardener'), runner: inSight('runner'), manager: inSight('manager'), clerk: inSight('clerk'), lin: inSight('lin'), principal: inSight('principal'), baker: inSight('baker'), ranger: inSight('ranger'), panda: inSight('panda'), nurse: inSight('nurse'), warden: inSight('warden'), announcer: inSight('announcer'), graduate: inSight('graduate'), nightcourier: inSight('nightcourier'), medalist: inSight('medalist'), likeness: inSight('likeness'), conductor: inSight('conductor'), clockmaker: inSight('clockmaker'), officer: inSight('officer'), groundcrew: inSight('groundcrew'), innkeeper: inSight('innkeeper'), courier: inSight('courier'), porter: inSight('porter'), girl: inSight('mei'), tian: inSight('tian'), yu: inSight('yu'), granny: inSight('granny'), grandpa: inSight('grandpa'), marks: spread.has('wallmarks'), stool: spread.has('stool'), finish: spread.has('ribbonbus'), mirror: spread.has('mirrorbus'), seated: spread.has('busseated'), photo: spread.has('clsafter'), door: spread.has('painteddoor'), chalk: spread.has('chalkdoor'), handle: spread.has('doorhandle'), anAboard: spread.has('anaboard'), hotel: scenery.hotel, invites: spread.has('invites'), asleep: spread.has('portersleep'), blank: spread.has('omblank'), ticket: save.at.ticket ?? '', attendant: inSight('attendant'), seller: inSight('seller'), station: { ...scenery.station } }) }); start(); }

/** A made-up player for a trial: what they know, and how their last tries went. */
export function samplePlayer(p: { words: string[]; skills: Save['skills'] }): Save {
  const s = newSave(); Object.assign(s.skills, p.skills); s.day = today();
  for (const w of p.words) { const id = book.get(w).id; comeBack(s, id, today() - 9, RULES); Object.assign(s.words[id], { heard: 1, kinds: ['T5', 'T9'], streak: 1 }); }
  return s;
}
