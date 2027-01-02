// P3.2 (docs/word-review-plan.md): “Tea for Two”, an optional errand of a minute or so at village rest. Fill two cups at the
// well and carry them to the tea stall, by walking or by a button for each place. It grades nothing and writes nothing to the
// save: what it remembers is gone when the page is closed.
import { canHear, say, sfx } from '../audio';
import { openBook } from '../book/book';
import { CLUE_WORDS } from '../efficiency/i03/data';
import type { Both } from '../game/types';
import { standAt } from '../play/move';
import { addButtons, onLook } from '../play/panel';
import { V, addSteps, g, me, paint, q, save, to, today, type Step, type Target } from '../play/play';
import { addOffer } from '../stages/square';
import { burst } from '../world/scene';
import { showCups, type Filled } from './cups';
import { switchedOn } from './flag';
import { teaErrand, type TeaErrand } from './offer';
import { PLACES, THREE_THINGS, upright, type PlaceId } from './places';

type Word = '水' | '茶';
/** The errand's panel is a tall one: the three places are framed a little higher than usual. */
const ERRAND_VIEW = { ...THREE_THINGS, up: .15 };
/** The two cups on the tea table, close enough to see what is in them. */
const TABLE_VIEW = { x: PLACES.tea.x - .3, y: .8, z: PLACES.tea.z, d: 5.5, yaw: -.5, pitch: .55 };
/** Where each is to be had. */
const SOURCE: Record<Word, PlaceId> = { 水: 'well', 茶: 'tea' };
const PINYIN: Record<Word, string> = { 水: 'shuǐ', 茶: 'chá' };
const CHOICES: readonly PlaceId[] = ['well', 'buns', 'tea'];
const KEYS: Partial<Record<PlaceId, string>> = { well: 'G', buns: 'B', tea: 'R' };

/** For a trial with beginners (?pilot=1): what an observer would otherwise have to count. Shown at the end, sent nowhere. */
const pilot = new URLSearchParams(location.search).get('pilot') === '1';
/** ?way=buttons starts the errand with a button for each place instead of the walk, so the two can be compared (P3.4). */
const byButtons = new URLSearchParams(location.search).get('way') === 'buttons';

/** The visit's own memory. */
const now = {
  /** The errand in hand, and the one of its two steps. */
  errand: null as TeaErrand | null, at: 0,
  /** Told once, done once a visit. */
  done: false,
  /** Where the player stood when it began. */
  from: { x: 0, z: 13.4, r: Math.PI },
  buttons: byButtons, helped: false,
  began: 0, hints: 0, wrong: 0, switches: 0,
};

const offered = (): TeaErrand | null => now.done ? null : teaErrand(save, today());
const word = (): Word => now.errand!.order[now.at];
/** What the cups hold before the step now: nothing, or what the first step fetched. */
const held = (): Filled => now.at === 0 ? 'empty' : now.errand!.order[0] === '水' ? 'water' : 'tea';
const motion = (): boolean => !matchMedia('(prefers-reduced-motion: reduce)').matches;

const hear = (): void => { say(word()); };

function begin(): void {
  const errand = offered();
  if (!errand) return;
  Object.assign(now, { errand, at: 0, from: { x: me.x, z: me.z, r: me.r }, buttons: byButtons, helped: false, began: g.t, hints: 0, wrong: 0, switches: 0 });
  to('walk_tea1');
}
/** Leaves the errand. back: to where it began. */
function leave(back: boolean): void {
  if (back) standAt(now.from.x, now.from.z, now.from.r);
  to('free');
}

const WRONG: Record<PlaceId, Both> = {
  buns: V('Bát Giới cắn một miếng bánh: “Khát quá! Cho ta cái gì uống đã.” Nghe lại nhé.', 'Pigsy takes a bite of a bun: “So thirsty! Get me something to drink first.” Listen again.'),
  tea: V('Quán trà: ấm còn khô. Chưa phải chỗ này, nghe lại nhé.', 'The tea stall: the pot is still dry. Not here yet, listen again.'),
  well: V('Giếng thì chỉ có một thứ, mà đây chưa phải thứ bà cần. Nghe lại nhé.', 'The well has only one thing to give, and it is not what is asked now. Listen again.'),
  'old-tree': V('Chưa phải chỗ này.', 'Not here.'),
};

function arrive(place: PlaceId): void {
  if (place !== SOURCE[word()]) {
    now.wrong++; q.msg = WRONG[place]; sfx.bite(); hear(); paint();
    return;
  }
  const at = PLACES[place];
  if (motion()) burst(at.x, 1.4, at.z, 30, word() === '水' ? [0x7fe0ff, 0xffffff, 0x46b5e8] : [0xffffff, 0xfff1cf, 0xf2b32c]);
  sfx.good();
  if (now.at === 0) { now.at = 1; to('walk_tea2'); } else { now.done = true; to('walk_tea_done'); }
}
/** The place's button: puts the player there, as the walk would. */
function choosePlace(place: PlaceId): void {
  const at = PLACES[place], [x, z] = at.stand;
  standAt(x, z, Math.atan2(at.x - x, at.z - z));
  arrive(place);
}

const places = (): Target[] => now.buttons ? [] : CHOICES.map(id => {
  const p = PLACES[id];
  return { id, x: p.x, z: p.z, reach: p.reach, y: p.y, poor: id !== SOURCE[word()], act: () => arrive(id) };
});

function buttons(): { text: Both; key: string; press: () => void }[] {
  const shown = now.buttons || now.helped;
  return [
    { text: V('Nghe lại', 'Hear again'), key: 'Space', press: hear },
    ...shown ? CHOICES.map(id => ({ text: PLACES[id].name, key: KEYS[id]!, press: () => choosePlace(id) })) : [
      { text: V('Chỉ đường', 'Directions'), key: 'H', press: () => { now.hints++; q.msg = V('Giếng ở giữa làng, mái xanh. Quán trà: bàn nhỏ, hai ghế đỏ. Quầy bánh bao ở phía bên kia giếng.', 'The well is in the middle, with a green roof. The tea stall is a small table with two red stools. The bun stall is on the other side of the well.'); paint(); } },
      { text: V('Không đi bộ', 'Without walking'), key: 'V', press: () => { now.helped = true; now.switches++; paint(); } },
    ],
    ...now.buttons ? [{ text: V('Đi bộ', 'Walk instead'), key: 'V', press: () => { now.buttons = now.helped = false; now.switches++; paint(); } }] : [],
    { text: V('Để sau', 'Not now'), key: 'N', press: () => leave(true) },
  ];
}

const ASK: readonly Both[] = [
  V('Hai chén còn trống. Nghe xem cần gì trước, rồi đem chén tới chỗ có thứ đó.', 'Both cups are empty. Listen for what is needed first, then take the cups to where it is.'),
  V('Được rồi! Giờ nghe xem còn thiếu gì, rồi đem chén tới đó.', 'Good! Now listen for what is still missing, and take the cups there.'),
];
const fetch = (i: number): Step => ({
  who: 'villager', name: () => V('Bà bán trà', 'Tea seller'),
  enter: () => { if (motion() || i === 0) hear(); },
  // With the sound off the word is there to read.
  say: () => canHear(word()) ? ASK[i] : V(`${ASK[i].vi} ${word()} (${PINYIN[word()]})`, `${ASK[i].en} ${word()} (${PINYIN[word()]})`),
  go: places, buttons,
  watch: () => upright() && Math.hypot(me.x - ERRAND_VIEW.x, me.z - ERRAND_VIEW.z) < 12 ? ERRAND_VIEW : null,
});

function score(): Both {
  const s = Math.round(g.t - now.began);
  return V(` Ghi cho người quan sát: ${s} giây, ${now.hints} lần xin chỉ đường, ${now.wrong} lần nhầm chỗ, ${now.switches} lần đổi cách.`, ` For the observer: ${s} seconds, ${now.hints} directions asked, ${now.wrong} wrong places, ${now.switches} changes of way.`);
}

const STEPS: Record<string, Step> = {
  walk_tea1: fetch(0),
  walk_tea2: fetch(1),
  walk_tea_done: {
    who: 'wukong', read: true, next: 'free', focus: () => TABLE_VIEW,
    say: () => {
      const done = V('Hơi trà bốc lên. Đường Tăng và Sa Tăng cùng nâng chén.', 'Steam rises. Tripitaka and Sandy raise their cups together.'), more = pilot ? score() : V('', '');
      return V(done.vi + more.vi, done.en + more.en);
    },
    buttons: () => [
      { text: V('Về chỗ cũ', 'Back to where I was'), key: 'B', press: () => leave(true) },
      // Only what the review itself says is due is offered, and only the book marks it.
      ...now.errand!.due.length ? [{ text: V('Ôn 水 và 茶', 'Review 水 and 茶'), key: 'R', press: () => { leave(false); openBook([CLUE_WORDS['水'], CLUE_WORDS['茶']]); } }] : [],
    ],
  },
};

if (switchedOn('tea')) {
  addSteps(STEPS, 'walk_tea');
  addOffer({
    places: () => offered() ? [{ id: 'teacups', x: PLACES.tea.x, z: PLACES.tea.z, reach: PLACES.tea.reach, y: PLACES.tea.y, button: V('Giúp pha trà', 'Help with tea'), act: begin }] : [],
    line: () => offered() ? V('Quán trà có hai chén còn trống: ghé giúp một tay nếu bạn muốn.', 'Two cups stand empty at the tea stall: lend a hand if you like.') : null,
  });
  addButtons(() => q.id === 'free' && offered() ? [{ text: V('Giúp pha trà', 'Help with tea'), press: begin }] : []);
  onLook(() => {
    if (g.scene !== 'play') return;
    if (q.id === 'walk_tea1' || q.id === 'walk_tea2') showCups(held(), me);
    else if (q.id === 'walk_tea_done') showCups('tea');
    else showCups(q.id === 'free' && offered() ? 'empty' : null);
  });
}
