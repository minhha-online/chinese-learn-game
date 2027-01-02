// The village square: the story of the dry well, then a place to wander, with the doors to the stages.
import { say, sfx, talk } from '../audio';
import { tune } from '../config';
import { book, HZ, lineOf } from '../content/content';
import { ease, shuffle } from '../game/math';
import { pickKind } from '../game/kinds';
import { othersFor } from '../game/gate';
import { queues } from '../game/review';
import { SHOWN, practised, ribbons } from '../game/ribbons';
import { alike, ask, kindsFor, pool } from '../play/ask';
import { STAGES } from '../game/boss';
import { shutBy } from './boss';
import { showPath } from '../missions/panel';
import { dressMouth } from '../world/boss';
import { beside, standAt, view } from '../play/move';
import { THREE_THINGS, upright } from '../walks/places';
import { setTitles } from '../play/panel';
import { wonCard } from '../play/cards';
import { setHere } from '../play/here';
import { storyNow } from '../play/meadow/life';
import { V, addSteps, g, hasStep, me, onTrial, paint, plug, q, rng, save, seen, solved, store, to, today, type Focus, type Step, type Target } from '../play/play';
import { burst, cast, doors, finger, mouthAt, putBoard, putProp, runaway, showPlace, things, token, props, village } from '../world/scene';
import { villageProps } from '../upgrades/integration/x03/village';
import { friends } from '../upgrades/integration/x03/friends';
import { hanziGeo } from '../world/models';
import { leftOut } from '../world/picnic';

/** What has changed in the square: how full the well is, whether the word is being carried. */
const now = { wet: 0, carry: false, bowl: false };
const at = (o: { position: { x: number; z: number } }, reach: number, y = 2.4): Pick<Target, 'x' | 'z' | 'reach' | 'y'> => ({ x: o.position.x, z: o.position.z, reach, y });
const MID = { x: 0, z: 1 };

/** The signs behind the three things. The one for water stands in the middle of the square, so it is there only for its test. */
const SIGNS = { tea: [9.1, 6.9], water: [6.5, 1.9], buns: [-7, 5.3] };
function putSigns(buns: string, o: { tea?: number[]; water?: boolean } = {}): void {
  putBoard(0, { hz: '茶', missing: o.tea }, SIGNS.tea[0], SIGNS.tea[1], MID.x, MID.z);
  putBoard(2, { hz: buns }, SIGNS.buns[0], SIGNS.buns[1], MID.x, MID.z);
  if (o.water) putBoard(1, { hz: '水' }, SIGNS.water[0], SIGNS.water[1], MID.x, MID.z);
}
/** The two strokes of 人 inside 茶. */
const PERSON_IN_TEA = [3, 4];

// ---- Lie Detector: two sentences, one true and one not ------------------------------------------------------
let rounds: { thing: 'tea' | 'bucket'; honest: boolean }[] = [], round = 0;
const LISTENER = { x: 3.2, z: 4.8 }, POSTS = { yes: [8.4, .9], no: [10, 3.5] };
function pointAt(): void { const o = things[rounds[round].thing]; finger.visible = true; finger.position.set(o.position.x, 2.5, o.position.z); }
function answer(yes: boolean): Omit<Target, 'x' | 'z' | 'reach' | 'y'> {
  const r = rounds[round];
  if (yes !== r.honest) return { no: r.honest ? V('Bát Giới rót ra một chén thơm lừng: “Trà thật mà! Sao không tin ta?”', 'Pigsy pours a fragrant cup: “It IS tea! Why won’t you believe me?”') : V('Bát Giới uống một ngụm to: “Trà gì nhạt thếch!” Trong gàu là 水 mà.', 'Pigsy takes a big gulp: “This tea has no taste!” That was 水 in the bucket.') };
  return { act: () => {
    if (round === rounds.length - 1) { solved(); return; }
    round++; q.spoke = false; q.t = -.9; q.gone = []; q.msg = V('Đúng! Bát Giới chỉ món khác. Nghe lại nhé.', 'Right! Pigsy points at something else. Listen again.');
    sfx.good(); burst(me.x, 1.6, me.z, 20, [0x35d0a0, 0xfff1cf]); me.x = LISTENER.x; me.z = LISTENER.z; pointAt(); paint();
  } };
}

// ---- Wandering ------------------------------------------------------------------------------------------------
const visited = new Set<string>();
let openDoor: (number: string) => void = () => {};
/** What happens when the player goes in through an open door. */
export function onDoor(f: (number: string) => void): void { openDoor = f; }
let openMouth: () => void = () => {};
/** What happens when the player goes in through the mouth. */
export function onMouth(f: () => void): void { openMouth = f; }
let openStory: () => void = () => {};
/** What happens when the player goes on with the story after the boss. */
export function onStory(f: () => void): void { openStory = f; }
/** The old villager by the well has more to tell once the Word-Eater is small. */
const storyWaits = (): boolean => save.at.boss_done === '1' && storyNow() !== 'told';
const HIDE = [[-6.2, 17], [6.4, 16.4], [-10, .2], [0, -6.6]];
const ARENA = { x: 0, z: 9.8, px: 0, pz: 13.4 };
/** The word that ran away longest ago, and where it hides. */
function hiding(): { id: string; x: number; z: number } | null {
  const id = Object.keys(save.words).filter(w => save.words[w].escaped && book.byId.has(w) && kindsFor(w, pool().length).length).sort((a, b) => save.words[a].last - save.words[b].last)[0];
  if (!id) return null;
  const [x, z] = HIDE[Number(id.slice(-2)) % HIDE.length];
  return { id, x, z };
}
/** The word is found: it must be caught with a test, an easier one when it got away twice. */
function chase(id: string): void {
  const r = save.words[id], can = kindsFor(id, pool().length), kind = pickKind(can, { prev: r.missed_in, missedIn: r.missed_in, misses: r.misses, easierAfter: tune.easier_after, rng }) ?? can[0];
  const others = othersFor(id, pool(), alike, rng), lies = kind === 'T9' && others.length > 0 && rng() < .5;
  addSteps({ chase: { ...ask({ id, kind, others, shown: lies ? others[0] : id }, ARENA, { who: 'wukong', next: 'free' }), after: V('Bắt được rồi! Chữ này lại là của bạn.', 'Caught! This word is yours again.') } }, 'square');
  standAt(ARENA.px, ARENA.pz, Math.PI);
  to('chase');
}
// ---- The old tree (docs/word-review-plan.md, P2): a longer walk, one question a day about an earlier word, a way back. ----
const TREE = { x: 0, z: -22.6, reach: 1.7 }, BACK = { x: -2.6, z: -21, reach: 1.1 }, UNDER = { x: 0, z: -17, px: 0, pz: -13.6 };
/** The word the tree asks about today: one that is due, else one often missed, else a recent one. */
function forTree(): string | null {
  const lists = queues(save, Object.keys(save.words).filter(id => book.byId.has(id) && !save.words[id].escaped).sort((a, b) => save.words[b].last - save.words[a].last), today());
  return [...lists.due, ...lists.difficult, ...lists.recent].find(id => kindsFor(id, pool().length).length) ?? null;
}
/** Where the story goes on from here, as the tree sees it. */
function ahead(): ReturnType<typeof V> {
  const shut = shutBy().map(x => doors[STAGES.indexOf(x)].number);
  if (save.at.boss_done === '1') return storyNow() === 'told' ? V('Từ gốc cây nhìn xuống, làng đã yên. Cụ già bên giếng vẫn nhớ chặng cuối, ghé hỏi nhé.', 'From under the tree the village looks at peace. Someone by the well still remembers the last stage: go and ask.') : V('Từ gốc cây thấy cụ già bên giếng đang vẫy: câu chuyện còn tiếp!', 'From under the tree you can see someone waving by the well: the story goes on!');
  return shut.length ? V(`Từ gốc cây thấy rõ: Quỷ Nuốt Chữ còn ${shut.length} cái răng. Đi tiếp qua cửa ${shut[0]} nhé.`, `From under the tree it is clear: the Word-Eater has ${shut.length} ${shut.length === 1 ? 'tooth' : 'teeth'} left. Go on through door ${shut[0]}.`) : V('Từ gốc cây thấy miệng Quỷ Nuốt Chữ đã há ra. Vào đó thôi!', 'From under the tree you can see the Word-Eater’s mouth hanging open. Time to step in!');
}
function askTree(id: string): void {
  const can = kindsFor(id, pool().length), kind = pickKind(can, { prev: save.words[id].missed_in, missedIn: save.words[id].missed_in, misses: save.words[id].misses, easierAfter: tune.easier_after, rng }) ?? can[0];
  const others = othersFor(id, pool(), alike, rng), lies = kind === 'T9' && others.length > 0 && rng() < .5;
  const asked = ask({ id, kind, others, shown: lies ? others[0] : id }, UNDER, { who: 'wukong', next: 'free' });
  addSteps({ tree: { ...asked, after: ahead(), onSolved: () => { asked.onSolved?.(); practised(save, today()); store(); } } }, 'square');
  save.at.tree_day = String(today()); store();
  standAt(UNDER.px, UNDER.pz, Math.PI);
  to('tree');
}
/** What can be done by the tree. Listed only from near it, so it takes no marker from the village. */
function byTree(): Target[] {
  if (me.z > -15) return [];
  const id = save.at.tree_day === String(today()) ? null : forTree();
  return [
    { ...TREE, y: 3.6, id: 'tree', button: id ? V('Nghe cây hỏi', 'Hear what the tree asks') : V('Nhìn từ gốc cây', 'Look from under the tree'), act: () => id ? askTree(id) : note(ahead(), TREE) },
    { ...BACK, y: 2.4, id: 'back', button: V('Đi tắt về giếng', 'Take the short way to the well'), act: () => { standAt(0, 4.6, Math.PI); sfx.good(); paint(); } },
  ];
}
function note(text: ReturnType<typeof V>, o: { x: number; z: number; reach: number }, word?: string): void { q.note = { text, word, x: o.x, z: o.z, reach: o.reach }; if (word) { say(word); seen(word); } sfx.good(); paint(); }
/** An optional walk of the village (src/walks/): its places are marked below the story's own, in place of what stood on the same
 *  spot, and its line follows what Wukong says about the open doors. */
export interface Offer {
  places?: () => Target[]; line?: () => ReturnType<typeof V> | null;
  /** Things that only show a prompt from near them (P5.1). Each takes the place of a marker on the same spot, and they are
   *  listed after everything else, so they never crowd out a place of the story. */
  looks?: () => Target[];
}
const offers: Offer[] = [];
export function addOffer(o: Offer): void { offers.push(o); }
/** What Wukong says when nothing of the story waits. */
function resting(): ReturnType<typeof V> {
  const more = offers.map(o => o.line?.()).find(Boolean), vi = `Cửa đã mở: ${openOnes()}. Vào đó, hoặc đi dạo quanh làng.`, en = `Open doors: ${openOnes()}. Go in, or wander around the village.`;
  return more ? V(`${vi} ${more.vi}`, `${en} ${more.en}`) : V(vi, en);
}
function wander(): Target[] {
  const run = hiding(), list: Target[] = [];
  const hear = (id: string, word: string, o: Pick<Target, 'x' | 'z' | 'reach' | 'y'>): void => { list.push({ ...o, id, button: V('Nghe tên', 'Hear its name'), act: () => { visited.add(id); burst(o.x, 1.5, o.z, 20, [0xf2b32c, 0xffffff]); note(V('', ''), o, word); } }); };
  hear('well', '水', at(things.well, 2.5, 4.6)); hear('tea', '茶', at(things.tea, 2.2)); hear('buns', '包子', at(things.buns, 2));
  for (const d of doors) if (!d.open) list.push({ x: d.x, z: d.z, reach: 1.2, y: 4.1, id: `door${d.number}`, button: V('Xem cửa', 'Look at the door'), act: () => { visited.add(`door${d.number}`); note(V(`Cửa ${d.number}: ${d.vi}. Cửa này chưa mở.`, `Door ${d.number}: ${d.en}. This door is not open yet.`), { x: d.x, z: d.z, reach: 1.2 }, d.number); } });
  const shut = shutBy(), mouth = { ...mouthAt, reach: 1.6, y: 4.8, id: 'mouth' };
  if (list.every(o => visited.has(o.id!))) visited.clear();
  const asked = offers.flatMap(o => o.places?.() ?? []);
  const taken = (o: Target): boolean => asked.some(a => a.x === o.x && a.z === o.z), looks = looked().filter(o => !taken(o));
  const near = list.filter(o => !visited.has(o.id!) && !taken(o) && !looks.some(l => l.x === o.x && l.z === o.z)).sort((a, b) => Math.hypot(me.x - a.x, me.z - a.z) - Math.hypot(me.x - b.x, me.z - b.z));
  near.unshift(...asked);
  if (shut.length) near.unshift({ ...mouth, button: V('Nhìn vào', 'Look inside'), act: () => { sfx.bite(); const n = shut.map(x => doors[STAGES.indexOf(x)].number).join(', '); note(V(`Cửa của Quỷ Nuốt Chữ. Trong kia có tiếng nhai... Nó còn ngậm chặt miệng, răng còn ${shut.length} cái. Mỗi cánh cửa đi hết là rụng một cái. Còn cửa: ${n}.`, `The Word-Eater’s door. Something is chewing in there... It keeps its mouth shut tight, with ${shut.length} ${shut.length === 1 ? 'tooth' : 'teeth'} left. Each door you finish knocks one out. Still to do: ${n}.`), { ...mouthAt, reach: 1.6 }); } });
  // A door that is open is always among the marked places, and so is the mouth, which tells what is still to do.
  for (const d of doors.slice().reverse()) if (d.open) near.unshift({ x: d.x, z: d.z, reach: 1.2, y: 4.1, id: `door${d.number}`, button: V('Vào cửa này', 'Go in'), act: () => openDoor(d.number) });
  if (!shut.length) near.unshift({ ...mouth, button: save.at.boss_done === '1' ? V('Vào rạp phim', 'Into the cinema') : V('Bước vào miệng Quỷ', 'Step into its mouth'), act: () => openMouth() });
  if (save.at.boss_done === '1') near.unshift({ ...at(cast.villager, 2.1, 3), id: 'story', button: storyNow() === 'told' ? V('Về chặng cuối', 'Back to the last stage') : V('Đi tiếp câu chuyện', 'Go on with the story'), act: () => openStory() });
  if (run) near.unshift({ x: run.x, z: run.z, reach: 1.5, y: 2.9, id: 'run', button: V('Bắt lấy chữ!', 'Catch the word!'), act: () => chase(run.id) });
  near.unshift(...byTree());
  return [...near.slice(0, places()), ...looks];
}
const looked = (): Target[] => offers.flatMap(o => o.looks?.() ?? []);
/** How many places the square marks at once. */
const places = (): number => save.at.boss_done === '1' ? 10 : 9;

/** The numbers of the open doors. */
const openOnes = (): string => doors.filter(d => d.open).map(d => d.number).join(', ');

const inWell = (): Focus => ({ x: 0, y: 1.3, z: 0, d: 7.4, side: .22, yaw: me.r + Math.PI + .95 });
const teaSign = (): Focus => ({ x: SIGNS.tea[0], y: 1.6, z: SIGNS.tea[1], d: 6, side: .2, yaw: Math.atan2(MID.x - SIGNS.tea[0], MID.z - SIGNS.tea[1]) });

const STEPS: Record<string, Step> = {
  intro: { who: 'wukong', say: V('Quỷ Nuốt Chữ đã ăn mất chữ của ngôi làng này. Vào xem ai cần giúp nào!', 'The Word-Eater swallowed this village’s words. Let us see who needs help!'), next: 'meet' },
  meet: { who: 'wukong', say: V('Ông lão bên giếng đang gọi. Lại gần ông nhé.', 'Someone by the well is calling. Walk over to them.'), go: () => [{ ...at(cast.villager, 2.1, 3), button: V('Đến gần', 'Go to them'), act: () => to('listen') }] },
  listen: {
    who: 'pigsy', line: lineOf('want_water'), hear: true, words: ['我', '想', '喝', '水'], next: 'signs', at: () => things.bucket.position,
    // A phone held upright looks from the side, so that all three things it asks about are seen (P3.1). Only near them.
    enter: () => { if (!upright()) q.look = view.yaw + .6; }, watch: () => upright() && !q.done && Math.hypot(me.x - THREE_THINGS.x, me.z - THREE_THINGS.z) < 12 ? THREE_THINGS : null,
    say: V('Bát Giới dỏng tai: ông cần gì? Nghe rồi đi tới món đó.', 'Pigsy pricks up his ears: what do they need? Listen, then walk to it.'),
    go: () => [
      { ...at(things.buns, 2), id: 'buns', no: V('Bát Giới phồng má: “包子 để ăn chứ! Đang khát mà ăn bánh thì nghẹn mất!”', 'Pigsy, cheeks full: “包子 are for eating! Eat one when you are thirsty and you will choke!”') },
      { ...at(things.bucket, 1.7, 1.9), id: 'bucket', act: () => solved() },
      { ...at(things.tea, 2.2), id: 'tea', no: V('Đường Tăng ngửi chén: “Đây là 茶, trà. Thơm, nhưng ông lão xin thứ khác.”', 'Tripitaka sniffs the cup: “This is 茶, tea. Lovely, but they asked for something else.”') },
    ],
    after: V('Đúng rồi, nước! Nhưng gàu này sắp cạn. Phải tìm lại chữ 水.', 'Yes, water! But this bucket is almost empty. We must find the word 水.'),
  },
  signs: {
    who: 'tripitaka', kind: 'T5', words: ['水', '包子'], line: lineOf('this_buns'), next: 'fetch', at: () => things.buns.position,
    enter: () => putSigns('水', { water: true }),
    say: V('Quỷ đã tráo một tấm biển để giấu chữ 水. Tấm nào nói dối? Đi tới đó!', 'The Word-Eater swapped a sign to hide the word 水. Which sign lies? Walk to it!'),
    go: () => [
      { ...at(things.buns, 2, 3.4), id: 'buns', act: () => { putSigns('包子', { water: true }); solved(); } },
      { ...at(things.bucket, 1.7, 3.4), id: 'bucket', no: V('Sa Tăng nhúng tay vào gàu: “Ướt thật! 水 là nước. Biển này nói thật.”', 'Sandy dips a hand in the bucket: “Wet! 水 is water. This sign is honest.”') },
      { ...at(things.tea, 2.2, 3.4), id: 'tea', no: V('Sa Tăng nhấp một ngụm: “茶 là trà, và đây là trà. Biển này nói thật.”', 'Sandy takes a sip: “茶 is tea, and this is tea. This sign is honest.”') },
    ],
    after: V('Bánh bao mà đề “nước”! Biển thật đã hiện ra: 包子. Còn chữ 水 bị giấu ngoài suối.', 'Buns with a sign that said “water”! The real sign is back: 包子. The word 水 is hidden at the spring.'),
  },
  fetch: { who: 'tripitaka', enter: () => putSigns('包子'), say: V('Theo đường sau giếng. Tới ngã ba, đi theo biển 水.', 'Take the road behind the well. At the fork, follow the sign 水.'), go: () => [{ x: 9, z: -19.4, reach: 1.7, y: 3.4, button: V('Lấy chữ', 'Take the word'), act: () => { now.carry = true; sfx.good(); say('水'); burst(9, 1.6, -20, 40, [0x7fe0ff, 0xffffff, 0x46b5e8]); to('carry'); } }] },
  carry: { who: 'wukong', enter: () => putSigns('包子'), say: V('Mang chữ 水 về giếng ở giữa làng.', 'Carry the word 水 back to the well in the village.'), go: () => [{ x: 0, z: 0, reach: 2.5, y: 4.6, button: V('Thả xuống giếng', 'Drop it in the well'), act: () => to('ink') }] },
  ink: {
    who: 'wukong', kind: 'T8', words: ['水'], line: '水', focus: inWell, next: 'pigsy', at: () => MID,
    pad: { text: '水', rounds: ['trace', 'blank'], splash: () => MID, onStroke: part => { now.carry = false; now.wet = Math.max(now.wet, .02); level = part; burst(0, 1.4, 0, 40, [0x46b5e8, 0x7fe0ff, 0xffffff], 7); } },
    enter: () => putSigns('包子'),
    say: () => q.pad?.mode === 'blank' ? V('Giếng mới đầy một nửa. Viết lại chữ “nước”, lần này không có mẫu.', 'The well is only half full. Write “water” again, with nothing to copy.') : V('Viết 水 vào giếng. Kéo từ chấm đỏ.', 'Write 水 into the well. Drag from the red dot.'),
    after: V('Nước về rồi! Nhưng Bát Giới đang bày trò gì kia?', 'The water is back! But what is Pigsy up to over there?'),
  },
  pigsy: { who: 'pigsy', enter: () => putSigns('包子'), say: V('“Lại đây! Để xem tai ngươi có thính bằng tai ta không.”', '“Come here! Let us see if your ears are as good as mine.”'), go: () => [{ ...LISTENER, reach: .9, y: 2.6, button: V('Lại gần', 'Go closer'), act: () => to('lie') }] },
  lie: {
    who: 'pigsy', kind: 'T9', words: ['茶'], line: lineOf('this_tea'), hear: true, next: 'mend', at: () => things.tea.position,
    enter: () => {
      rounds = shuffle([{ thing: 'tea', honest: true }, { thing: 'bucket', honest: false }], rng); round = 0; pointAt();
      putBoard(0, { hz: '对' }, POSTS.yes[0], POSTS.yes[1], LISTENER.x, LISTENER.z); putBoard(1, { hz: '不对' }, POSTS.no[0], POSTS.no[1], LISTENER.x, LISTENER.z);
      q.look = Math.atan2(LISTENER.x - 8, LISTENER.z - 3.2);
    },
    say: V('Bát Giới chỉ vào món dưới mũi tên xanh và nói. Nói thật thì tới 对 (đúng), nói dối thì tới 不对 (sai).', 'Pigsy points at the thing under the green arrow and speaks. If it is true, walk to 对 (right). If it is a lie, walk to 不对 (wrong).'),
    go: () => [{ x: POSTS.yes[0], z: POSTS.yes[1], reach: 1.5, y: 3.4, id: 'yes', ...answer(true) }, { x: POSTS.no[0], z: POSTS.no[1], reach: 1.5, y: 3.4, id: 'no', ...answer(false) }],
    after: V('Tai thính lắm! 茶 là trà, còn 水 là nước.', 'Sharp ears! 茶 is tea, and 水 is water.'),
  },
  mend: {
    who: 'sandy', kind: 'T12', words: ['茶'], line: lineOf('please_tea'), focus: teaSign, next: 'offer', at: () => things.tea.position,
    pad: { text: '茶', rounds: ['blank'], only: PERSON_IN_TEA, splash: () => things.tea.position },
    enter: () => putSigns('包子', { tea: PERSON_IN_TEA }), onSolved: () => putSigns('包子'),
    say: V('Quỷ cắn mất hai nét ở giữa chữ “trà”: hai nét xòe xuống như một mái nhà. Viết trả lại!', 'The Word-Eater bit two strokes out of the word “tea”: they spread down like a roof. Write them back!'),
    after: V('Mẹo nhớ (không phải gốc chữ): một người 人 ngồi giữa cỏ và cây, uống trà 茶.', 'Memory trick (not the real origin): a person 人 sits between grass and tree, drinking tea 茶.'),
  },
  offer: { who: 'sandy', enter: () => putSigns('包子'), say: V('Giếng đầy rồi, ông lão đang chờ. Lại chỗ ông nhé.', 'The well is full and the old villager is waiting. Walk over to them.'), go: () => [{ ...at(cast.villager, 2.1, 3), button: V('Đến gần', 'Go to them'), act: () => to('bowl') }] },
  bowl: {
    who: 'villager', kind: 'T13', words: ['水'], line: lineOf('please_water'), next: 'thanks', at: () => cast.villager.position,
    focus: () => ({ ...beside('villager'), d: 6, side: .2 }),
    pad: { text: '水', rounds: ['blank'], splash: () => props.cup.position },
    enter: () => { putSigns('包子'); const v = cast.villager.position, d = Math.hypot(me.x - v.x, me.z - v.z) || 1; putProp('cup', v.x + (me.x - v.x) / d * 1.1, v.z + (me.z - v.z) / d * 1.1); props.cup.traverse(o => { if (o.userData.live) o.visible = false; }); },
    onSolved: () => { props.cup.traverse(o => { o.visible = true; }); },
    say: V('Ông lão chìa cái bát không ra, chẳng nói gì. Ông cần gì? Viết chữ đó!', 'The old villager holds out an empty bowl and says nothing. What do they need? Write that word!'),
  },
  thanks: { who: 'villager', line: lineOf('thanks'), hear: true, talk: true, next: 'cards', focus: () => beside('villager'), enter: () => { putSigns('包子'); seen('谢谢'); }, read: true },
  cards: { who: 'wukong', say: V('Những chữ này là của bạn. Mai quay lại nhé: cổng làng sẽ hỏi thăm chúng!', 'These words are yours. Come back tomorrow: the village gate will ask after them!'), card: () => wonCard(g.won, g), enter: () => { putSigns('包子'); sfx.win(); }, read: true, next: 'free' },
  free: {
    who: 'wukong', enter: () => putSigns('包子'), go: wander, get max() { return places() + looked().length; },
    say: () => hiding() ? save.at.boss_done === '1' ? V('Hắt xì! Quỷ nhỏ lại làm văng mất một chữ. Tìm chữ đang phát sáng rồi bắt lại.', 'Achoo! The little Word-Eater sneezed a word away. Find the glowing word and catch it.') : V('Có một chữ vừa trốn mất! Tìm chữ đang phát sáng rồi bắt lại.', 'A word got away! Find the glowing word and catch it.') : storyWaits() ? V('Ông lão bên giếng đang vẫy tay: câu chuyện còn tiếp đấy! Lại gần ông, hoặc ghé lại một cánh cửa cũ.', 'The old villager by the well is waving: the story goes on! Walk over to them, or look in at an old door again.') : resting(),
    buttons: () => [...onTrial() ? [] : [{ text: V('Luyện hôm nay', 'Today’s practice'), key: 'T', press: () => showPath(openStory) }], { text: V('Chơi lại', 'Play again'), key: 'N', press: () => { delete save.at.square; store(); restore('intro'); } }],
  },
};
addSteps(STEPS, 'square');
/** The words the village itself teaches. */
export const villageWords = (): string[] => [...new Set(Object.values(STEPS).flatMap(s => s.words ?? []))];

/** Steps a visit may start from again. Half-done ones go back to the last safe place. */
const SAFE: Record<string, string> = { listen: 'meet', carry: 'fetch', ink: 'fetch', lie: 'pigsy', bowl: 'offer', thanks: 'offer', cards: 'free', chase: 'free', tree: 'free' };
let level = 0;
plug({ enter: id => { if (id in STEPS) { save.at.square = SAFE[id] ?? id; store(); } } });

/** Starts the square at a step, with the well as that step needs it. */
export function restore(id: string): void {
  setTitles({ place: V('Quảng trường làng', 'The Village Square') });
  const full = ['pigsy', 'lie', 'mend', 'offer', 'bowl', 'thanks', 'cards', 'free'].includes(id);
  Object.assign(now, { wet: full ? 1 : 0, carry: false }); level = full ? 1 : 0;
  Object.assign(g, { won: [], clean: 0, asked: 0 });
  standAt(0, 13.4, Math.PI);
  to(id);
}
/** Starts where the player left it. */
export function enterSquare(): void { left = shutBy().length; showPlace(null); setHere({ tick: tickSquare, draw: drawSquare, probe: () => ({ left: leftOut(), remembered: remembered.owned().props }) }); const id = save.at.square; restore(id && id in STEPS && hasStep(id) ? id : 'intro'); }
/** The square behind the title. */
export function showTitle(): void { setHere({ tick: tickSquare, draw: drawSquare }); }
/** True when the story was begun before. */
export const begun = (): boolean => !!save.at.square && save.at.square !== 'intro';

/** One step of the square's own clock. */
function tickSquare(dt: number): void { if (now.wet) now.wet = Math.min(level, now.wet + dt * .45); }

let shownRun = '';
/** What the village remembers of the player (X03). */
const remembered = villageProps(village, { well: [things.well.position.x, things.well.position.z], bunStall: [things.buns.position.x, things.buns.position.z, things.buns.rotation.y] });
/** Teeth left in the mouth: one for each door still to do. */
let left = 7;
/** Puts the square's moving things where they are now. */
function drawSquare(t: number): void {
  dressMouth(left, save.at.boss_done === '1', t);
  remembered.draw(save.at, g.scene === 'play' && q.id === 'free');
  friends(g.scene === 'play' && q.id === 'free');
  things.signWater.visible = !(q.pad && q.pad.mode !== 'trace' && !q.done); // never show the answer to a word written from memory
  const wat = things.well.userData.water; wat.visible = now.wet > 0; wat.position.y = .06 + ease(now.wet) * .8 + Math.sin(t * 2.4) * .015;
  const play = g.scene === 'play';
  token.visible = play && (now.carry || q.id === 'fetch');
  if (now.carry) { token.position.set(me.x, 2.75 + Math.sin(t * 3) * .08, me.z); token.scale.setScalar(.85); token.rotation.y = view.yaw + Math.sin(t * 2) * .3; }
  else { token.position.set(9, 1.75 + Math.sin(t * 2) * .16, -20.2); token.scale.setScalar(1.6); token.rotation.y = Math.sin(t * 1.2) * .5; }
  const run = play && q.id === 'free' ? hiding() : null; runaway.visible = !!run;
  if (run) {
    const ch = [...book.byId.get(run.id)!.hanzi][0];
    if (ch !== shownRun && HZ[ch]) { shownRun = ch; runaway.geometry = hanziGeo(ch); }
    runaway.position.set(run.x, 1.3 + Math.abs(Math.sin(t * 3)) * .35, run.z); runaway.rotation.y = view.yaw + Math.sin(t * 5) * .25;
  }
  const worn = Math.min(SHOWN, ribbons(save));
  (things.oldTree.userData.ribbons as { visible: boolean }[]).forEach((r, i) => { r.visible = i < worn; });
  if (finger.visible) finger.position.y = 2.2 + Math.sin(t * 5) * .15;
}
/** How the villager feels. */
export const villagerMood = (): Record<string, boolean> => ({ talk: talk.t > 0 && (q.id === 'listen' || q.id === 'thanks'), sad: now.wet < 1 && !(talk.t > 0), cheer: (q.id === 'free' && storyWaits()) || q.id === 'thanks' || q.id === 'cards' || (q.id === 'bowl' && q.done) });
