// The Hotel in the Luggage Rack (design/stage-21-plan.md): Stage 21, following Stage 20 in Land 2 (HSK 2).
// Chapter 21A runs the four stair commands from two floors and brings the porter and his bag together.
// Chapter 21B gives each guest a bed and opens the bag on the spare one, which is full of invitations.
// Chapter 21C asks politely for help, until somebody carries the porter's luggage for once.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { WIDE, byEar, type Heard, type Spot } from '../play/craft';
import { fresh, poof } from '../play/feedback';
import { readable } from '../play/listen';
import { hour, onMeadow, place } from '../play/meadow/life';
import { tomorrow } from '../play/meadow/support';
import { later } from '../play/meadow/timers';
import { mend } from '../play/mend';
import { order as errands } from '../play/order';
import { V, g, nextRound, paint, q, solved, to, type Focus, type Step, type Target } from '../play/play';
import { put, shine, show, thing } from '../play/props';
import { both, halves } from '../play/text';
import { ROOM } from '../play/views';
import { UPSTAIRS } from '../world/hotel';
import { clearCloth, type Guest, type Thing } from '../world/picnic';
import { burst, putBoard } from '../world/scene';
import { craft, gaps, impostor, lies, teach } from './feast';
import { at, beside } from './lost';
import { tell } from './picnic';
import { hears } from './shop';

/** The new words of the three chapters (20 HSK 2 entries). */
export const HOTEL_A = ['楼', '上面', '下面', '上来', '上去', '下来', '下去'];
export const HOTEL_B = ['酒店', '间', '床', '包', '拿', '打开'];
export const HOTEL_C = ['回来', '回去', '起来', '不好意思', '帮忙', '帮', '位'];

const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];
const AN = V('An An', 'An'), PORTER = V('Bác khuân vác', 'The porter'), UPPER = V('Bà khách tầng trên', 'The guest upstairs'), GUEST = V('Khách trọ', 'A guest');
/** Four things side by side, a row of beds, and the scenes with people. */
const FOUR: Focus = { ...WIDE, y: 1.5, d: 12.4, tall: { y: .8, d: 21 } };
const LONG: Focus = { ...ROOM, y: 1.55, d: 9.2, tall: { y: .05, d: 14.5 } };
const END_VIEW: Focus = { ...ROOM, y: 1.6, d: 9.4, tall: { y: .15, d: 14.2 } };

/** In the hotel inside the bag, by the light of its lamps. */
const inside = (s: Step): Step => { const { enter } = s; return at('hotel')(Object.assign(s, { enter: () => { hour(.1); enter?.(); } })); };
const it = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, { wears: 'new', ...more });
const an = (x: number, z: number, more: Partial<Guest> = {}): void => put('an', x, z, more);
const porter = (x: number, z: number, more: Partial<Guest> = {}): void => put('porter', x, z, more);
const lady = (x: number, z: number, more: Partial<Guest> = {}): void => put('ma', x, z, more);
const host = beside(() => it(-2.6, .4, { r: .4 }));
/** Where somebody stands on the big stairs: at their foot, halfway, or on the floor above. */
const stairs = (x: number, z: number, size = 1): Record<'foot' | 'half' | 'top', { x: number; z: number; y: number }> => {
  show('landing', x, z, size);
  return { foot: { x: x - 2.1 * size, z, y: 0 }, half: { x: x - .5 * size, z, y: UPSTAIRS * .5 * size }, top: { x: x + 1.26 * size, z, y: UPSTAIRS * size } };
};

interface Row { [id: string]: { x: number; is: Both; put: (x: number) => void } }
interface Call { need: string; words: string[]; short: string; full: string; meant: Both }
const FROM = [-4.2, -1.4, 1.4, 4.2] as const;
/** One of four things in a row. */
const one = (i: number, what: Thing, is: Both, size = .9): Row[string] => ({ x: FROM[i], put: x => show(what, x, .1, size), is });
/** Four pictures and a line for the ear: which one does it fit? */
const fourByEar = (o: { row: Row; calls: Call[]; next: string; say: Both; after: Both; label: Both; button: Both; next1: Both; stand: () => void; name: Both }): Step => {
  const lay = (): void => { clearCloth(); for (const s of Object.values(o.row)) s.put(s.x); o.stand(); };
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: [...new Set(o.calls.flatMap(c => c.words))], from: [2.8, 4.8], folk: [], next: o.next, watch: FOUR, enter: lay, calm: lay,
    spots: Object.fromEntries(Object.entries(o.row).map(([k, { x }]): [string, Spot] => [k, { x, z: 1, y: 3.3, button: o.button }])), say: o.say, after: () => o.after,
    rounds: () => o.calls.map((c): Heard => ({ line: hears(c.short, c.full), need: c.need, words: c.words, win: () => sfx.good(), next: o.next1, wrong: id => both(o.row[id].is, c.meant) })),
  });
  return inside(readable(Object.assign(s, { label: o.label, name: () => o.name })));
};

/** One written wish, and who or what it is for. win: what stays in the picture from then on. */
interface Wish { line: string; words: string[]; need: string; meant: Both; win: () => void; said: Both }
interface Place { x: number; put: () => void; is: Both; button: Both }
/** Reading (T6): a wish stands there in Chinese only, and the player takes it to the right one of four places. What was given stays given after a slip. */
const assign = (o: { who: Step['who']; name: Both; label: Both; words: string[]; spots: Record<string, Place>; wishes: Wish[]; next: string; say: Both; after: Both }): Step => {
  let r = 0, still = false;
  const lay = (): void => { clearCloth(); for (const s of Object.values(o.spots)) s.put(); o.wishes.slice(0, r).forEach(w => w.win()); };
  const target = ([id, s]: [string, Place]): Target => {
    const w = o.wishes[r], here = { x: s.x, z: 1, reach: 1.3, y: 3.3, id, words: w.words, button: s.button };
    if (id !== w.need) return { ...here, no: both(s.is, w.meant), act: () => burst(s.x, 1.4, .8, 16, [0x8f8aa8, 0xffffff]) };
    return { ...here, act: () => {
      w.win(); burst(s.x, 1.4, .8, 28, GOLD);
      if (r === o.wishes.length - 1) { solved(lineOf(w.line)); return; }
      still = true; nextRound(w.said); say(lineOf(w.line)); q.t = -2.2; later(2.2, () => { still = false; r++; lay(); place(2.8, 4.8); q.look = 0; paint(); });
    } };
  };
  return {
    who: o.who, name: () => o.name, label: o.label, kind: 'T6', words: o.words, next: o.next, after: o.after, max: 4, apart: true, watch: () => FOUR, at: () => ({ x: FROM[0], z: 1 }),
    get line() { return lineOf(o.wishes[r]?.line ?? o.wishes[0].line); },
    get film() { return q.done ? undefined : () => ({ zh: [lineOf(o.wishes[r].line)], open: false }); },
    say: o.say, enter: () => { r = 0; still = false; place(2.8, 4.8); q.look = 0; lay(); }, go: () => still ? [] : Object.entries(o.spots).map(target),
  };
};

// ---- Chapter 21A: Six stairs ---------------------------------------------------------------------------------------------------
const FLOORS: Row = {
  two: one(0, 'floortwo', V('Đây có người ở tầng số 2.', 'Here somebody is on floor 2.')),
  book: one(1, 'booktop', V('Đây là quyển sách nằm trên bàn.', 'Here a book lies on the table.')),
  cat: one(2, 'catunder', V('Đây là con mèo dưới gầm bàn.', 'Here a cat sits under the table.')),
  three: one(3, 'floorthree', V('Đây có người ở tầng số 3.', 'Here somebody is on floor 3.')),
};
const FLOOR_CALLS: Call[] = [
  { need: 'two', words: ['楼'], short: 'ho_floor_two', full: 'ho_floor_two_full', meant: V('Bà khách nói 我在二楼: ở TẦNG 二, tầng hai.', 'The guest said 我在二楼: on FLOOR 二, two.') },
  { need: 'book', words: ['上面'], short: 'ho_book_top', full: 'ho_book_top_full', meant: V('Bà khách nói 书在桌子上面: SÁCH ở PHÍA TRÊN bàn.', 'The guest said 书在桌子上面: the BOOK is ON TOP of the table.') },
  { need: 'cat', words: ['下面'], short: 'ho_cat_under', full: 'ho_cat_under_full', meant: V('Bà khách nói 猫在桌子下面: MÈO ở PHÍA DƯỚI bàn.', 'The guest said 猫在桌子下面: the CAT is UNDER the table.') },
];
const STEPS: Row = {
  upcome: one(0, 'upcome', V('Ở đây người nói đứng TRÊN, và có người đi lên.', 'Here the speaker is ABOVE, and somebody goes up.')),
  downgo: one(1, 'downgo', V('Ở đây người nói đứng TRÊN, và chính họ đi xuống.', 'Here the speaker is ABOVE, and goes down themselves.')),
  downcome: one(2, 'downcome', V('Ở đây người nói đứng DƯỚI, và có người đi xuống.', 'Here the speaker is BELOW, and somebody goes down.')),
  upgo: one(3, 'upgo', V('Ở đây người nói đứng DƯỚI, và có người đi lên.', 'Here the speaker is BELOW, and somebody goes up.')),
};
const STEP_CALLS: Call[] = [
  { need: 'upcome', words: ['上来'], short: 'ho_come_up', full: 'ho_come_up_full', meant: V('你上来吧: đi LÊN, về phía người nói.', '你上来吧: UP, toward the speaker.') },
  { need: 'upgo', words: ['上去'], short: 'ho_went_up', full: 'ho_went_up_full', meant: V('她上去了: đi LÊN, xa người nói.', '她上去了: UP, away from the speaker.') },
  { need: 'downcome', words: ['下来'], short: 'ho_come_down', full: 'ho_come_down_full', meant: V('请下来: đi XUỐNG, về phía người nói.', '请下来: DOWN, toward the speaker.') },
  { need: 'downgo', words: ['下去'], short: 'ho_go_down', full: 'ho_go_down_full', meant: V('我下去找他: đi XUỐNG, xa chỗ đang đứng.', '我下去找他: DOWN, away from where the speaker is.') },
];

/** The big stairs after an order. up: the player's floor. A wrong one sends the slippers ahead of their owner. */
const climbs = (up: boolean) => (_: string[], right: boolean): void => {
  clearCloth(); const s = stairs(.9, .1, .92), mine = up ? s.top : s.foot, far = up ? s.foot : s.top;
  it(mine.x, mine.z, { y: mine.y, mood: right ? 'cheer' : 'sad' });
  if (right) { an(s.half.x, s.half.z + .1, { y: s.half.y, mood: 'cheer' }); show('trunk', up ? s.foot.x + .1 : s.foot.x + 1, 1.3, .55); } else { an(far.x, far.z, { y: far.y, mood: 'sad' }); show('housefeet', -.6, 1.5, 1.2); }
  poof(right);
};
const SLIP = V('Đôi dép tới trước, chủ dép thì chưa!', 'The slippers arrive, their owner does not!');
const upGag = ([who, move, p]: string[]): Both => {
  const zh = `${who}${move}${p}`;
  if (move === '上去') return V(`${zh}: 去 đẩy người ta ra XA bạn. ${SLIP.vi} Bạn ở tầng hai, cần 来.`, `${zh}: 去 sends them AWAY from you. ${SLIP.en} You are upstairs, so it takes 来.`);
  if (who === '他') return V(`${zh}: bạn đang nói về “anh ấy”, An An không biết là gọi mình. ${SLIP.vi}`, `${zh}: that talks about “him”, so An does not know you mean her. ${SLIP.en}`);
  return V(`${zh}: thành câu hỏi mất rồi. An An đứng nghĩ. ${SLIP.vi}`, `${zh}: now it is a question. An stands and thinks. ${SLIP.en}`);
};
const downGag = ([p, move]: string[]): Both => {
  const zh = `${p}${move}`;
  if (p === '别' && move === '下来') return V(`${zh}: ĐỪNG xuống đây! An An đứng im trên cao. ${SLIP.vi}`, `${zh}: DON’T come down! An freezes upstairs. ${SLIP.en}`);
  if (p === '别') return V(`${zh}: ĐỪNG xuống đó! Vừa cấm, vừa ngược hướng. ${SLIP.vi}`, `${zh}: DON’T go down! Forbidden, and the wrong way round. ${SLIP.en}`);
  return V(`${zh}: 去 là đi xa bạn. Bạn đang ở tầng một, cần 来. ${SLIP.vi}`, `${zh}: 去 is away from you. You are on floor one, so it takes 来. ${SLIP.en}`);
};
const findGag = ([who, move, find]: string[]): Both => {
  const zh = `${who}${move}${find}`;
  if (move === '下来') return V(`${zh}: 来 là về phía bạn, mà bạn đang đi KHỎI đây. ${SLIP.vi}`, `${zh}: 来 is toward you, but you are LEAVING this floor. ${SLIP.en}`);
  if (who === '你') return V(`${zh}: 你 là “bạn”. An An đi mất, còn bạn đứng yên. ${SLIP.vi}`, `${zh}: 你 is “you”. An walks off and you stay. ${SLIP.en}`);
  return V(`${zh}: 看 chỉ là nhìn. Phải 找, đi TÌM bác ấy! ${SLIP.vi}`, `${zh}: 看 is only looking. You have to 找, FIND him! ${SLIP.en}`);
};

/** The same walk up the stairs, seen from two floors: what the one who speaks calls it. */
let seat: 'top' | 'foot' = 'top';
const ride = (from: 'top' | 'foot'): void => {
  seat = from; clearCloth(); const s = stairs(.4, -2.5), up = from === 'top';
  lady(s.top.x, s.top.z, { y: s.top.y, r: -.5, mood: up ? 'wave' : undefined }); porter(s.foot.x - .5, s.foot.z, { r: .5, mood: up ? undefined : 'wave' }); an(s.half.x, s.half.z + .1, { y: s.half.y, r: .6 });
  putBoard(0, { hz: up ? '上来' : '上去' }, up ? 3.1 : -3.1, -3.4, up ? 2.6 : -2.6, 9, 1.5);
  if (q.note) q.note.text = up
    ? V('Đứng ở tầng 2: An An đi lên, VỀ PHÍA bà khách. Bà gọi: 上来!', 'From floor 2: An walks up TOWARD the guest, who calls it 上来!')
    : V('Đứng ở tầng 1: vẫn những bậc thang ấy, nhưng An An đi XA bác khuân vác. Bác nói: 上去!', 'From floor 1: the very same stairs, but An walks AWAY from the porter, who calls it 上去!');
};
const look = (): void => { const from = seat === 'top' ? 'foot' : 'top'; ride(from); say(lineOf(from === 'top' ? 'ho_come_up' : 'ho_went_up')); paint(); };

const ONE: Record<string, Step> = {
  ia_intro: inside(halves(tell({
    who: 'villager', name: () => PORTER, line: () => 'ho_come_down', next: 'ia_teach1', watch: LONG,
    enter: () => { fresh(); show('hotelfront', 0, -3.3, 1.1); show('trunk', -2.6, -1.7, .7); porter(-1.7, -2.4, { r: .4, mood: 'wave' }); an(1.7, -2.5, { r: -.4 }); it(2.9, -2.6, { r: -.4 }); place(4.8, .6); },
    text: () => V('Trong chiếc túi trên giá hành lý có cả một khách sạn ba tầng! Bác khuân vác cứ mang túi xuống là khách tầng trên lại gọi lên. Từ sáng tới giờ bác đi mãi sáu bậc thang ấy.', 'Inside a bag in the luggage rack hangs a hotel with three floors! Each time the porter carries a bag down, a guest upstairs calls him back up. He has walked the same six stairs since breakfast.'),
  }))),
  ia_teach1: inside(teach({
    who: 'sandy', next: 'ia_signs1',
    list: [
      { ch: '楼', word: '楼', only: PARTS.楼, say: V('木 gỗ + 娄: nhà gỗ nhiều tầng. Viết phần 娄 của 楼, TẦNG!', '木 wood + 娄: a wooden house of many floors. Write the 娄 of 楼, FLOOR!'), does: () => { clearCloth(); show('floortwo', 0, -2, .95); shine(); } },
      { ch: '上', word: '上面', say: V('上 trên + 面 phía: 上面, PHÍA TRÊN!', '上 up + 面 side: 上面, ON TOP!'), does: () => { clearCloth(); show('booktop', 0, -2, 1); shine(); } },
      { ch: '下', word: '下面', say: V('下 dưới + 面 phía: 下面, PHÍA DƯỚI!', '下 down + 面 side: 下面, BELOW!'), does: () => { clearCloth(); show('catunder', 0, -2, 1); shine(); } },
    ],
    after: V('楼 là tầng, 上面 là phía trên, 下面 là phía dưới!', '楼 is a floor, 上面 is on top, 下面 is below!'),
  })),
  ia_signs1: inside(impostor({
    who: 'sandy', words: ['楼', '上面', '下面'], next: 'ia_hear1',
    say: V('Khách sạn treo ba tấm biển, một tấm treo nhầm chỗ. Tấm nào?', 'The hotel hung up three signs, and one hangs in the wrong place. Which one?'),
    after: V('Biển đúng cả rồi! Giờ nghe xem bà khách cần gì.', 'All signs are right! Now hear what the guest needs.'),
    rounds: [
      { said: V('Đúng! Mèo ở dưới bàn: 下面. Thêm lượt nữa.', 'Right! The cat is under the table: 下面. Once more.'), stands: [
        { hz: '楼', under: thing('floortwo', .84), no: V('Tòa nhà có đánh số tầng: 楼 đúng rồi.', 'A house with numbered floors: 楼 is right.'), words: ['楼'] },
        { hz: '上面', under: thing('booktop', .9), no: V('Sách nằm trên bàn: 上面 đúng rồi.', 'The book is on the table: 上面 is right.'), words: ['上面'] },
        { hz: '上面', under: thing('catunder', .9), lies: true, truth: '下面', words: ['上面', '下面'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '下面', under: thing('booktop', .9), lies: true, truth: '上面', words: ['下面', '上面'] },
        { hz: '楼', under: thing('floorthree', .84), no: V('Nhà ba tầng: 楼 đúng rồi.', 'A house with three floors: 楼 is right.'), words: ['楼'] },
        { hz: '下面', under: thing('catunder', .9), no: V('Mèo nấp dưới gầm bàn: 下面 đúng rồi.', 'The cat hides under the table: 下面 is right.'), words: ['下面'] },
      ] },
    ],
  })),
  ia_hear1: fourByEar({
    row: FLOORS, calls: FLOOR_CALLS, next: 'ia_ink1', name: UPPER, stand: () => lady(0, -2.6, { mood: 'wave' }),
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find the place'), button: V('Chỗ này', 'This place'), next1: V('Đúng chỗ rồi! Nghe tiếp nhé.', 'Right place! Listen again.'),
    say: V('Bà khách nói ai, cái gì ở đâu. Nghe rồi đi tới đúng hình!', 'The guest says who or what is where. Listen, and go to the right picture!'),
    after: V('Tầng nào, trên hay dưới, bạn đều nghe ra!', 'Which floor, on top or below: you hear them all!'),
  }),
  ia_ink1: inside(mend({
    who: 'tripitaka', words: ['楼', '上面', '下面'], trace: true, hide: true, next: 'ia_teach2',
    get only() { return { 楼: PARTS.楼, 面: PARTS.面 }; },
    holes: [
      { hz: '二楼', at: 1, caption: V('tầng hai', 'second floor'), line: lineOf('ho_floor_two') },
      { hz: '桌子上面', at: [2, 3], caption: V('trên bàn', 'on the table'), line: lineOf('ho_book_top') },
      { hz: '桌子下面', at: [2, 3], caption: V('dưới bàn', 'under the table'), line: lineOf('ho_cat_under') },
    ],
    say: i => [
      V('Biển tầng phai mực rồi! “TẦNG hai”: tô một lần, rồi tự viết.', 'The floor sign has faded! “Second FLOOR”: trace it once, then write it yourself.'),
      V('Sách ở PHÍA TRÊN bàn: viết cả hai chữ.', 'The book is ON TOP of the table: write both characters.'),
      V('Mèo ở PHÍA DƯỚI bàn: viết cả hai chữ.', 'The cat is UNDER the table: write both characters.'),
    ][i],
    after: V('Ba tấm biển rõ như mới! Giờ tới cầu thang.', 'Three signs as good as new! Now for the stairs.'),
  })),
  ia_teach2: inside(teach({
    who: 'tripitaka', next: 'ia_ride',
    list: [
      { ch: '来', word: '上来', say: V('Người vàng là người nói, đứng TRÊN. Đi lên về phía họ: 上来!', 'The golden one speaks, from ABOVE. Going up toward them is 上来!'), does: () => { clearCloth(); show('upcome', 0, -2, 1); shine(); } },
      { ch: '去', word: '上去', say: V('Người nói đứng DƯỚI. Đi lên xa họ: 上去!', 'The speaker stands BELOW. Going up away from them is 上去!'), does: () => { clearCloth(); show('upgo', 0, -2, 1); shine(); } },
      { ch: '来', word: '下来', say: V('Người nói đứng DƯỚI. Đi xuống về phía họ: 下来!', 'The speaker stands BELOW. Going down toward them is 下来!'), does: () => { clearCloth(); show('downcome', 0, -2, 1); shine(); } },
      { ch: '去', word: '下去', say: V('Người nói đứng TRÊN rồi đi khỏi đó: 下去!', 'The speaker is ABOVE and walks away from there: 下去!'), does: () => { clearCloth(); show('downgo', 0, -2, 1); shine(); } },
    ],
    after: V('上 lên, 下 xuống. 来 về phía người nói, 去 xa người nói!', '上 up, 下 down. 来 toward the speaker, 去 away from the speaker!'),
  })),
  ia_ride: inside(halves(tell({
    who: 'villager', name: () => UPPER, line: () => 'ho_come_up', next: 'ia_signs2', watch: LONG,
    enter: () => { ride('top'); place(4.8, .6); },
    text: () => V('Đứng ở tầng 2: An An đi lên, VỀ PHÍA bà khách. Bà gọi: 上来!', 'From floor 2: An walks up TOWARD the guest, who calls it 上来!'),
    buttons: () => [{ text: seat === 'top' ? V('Xem từ tầng 1', 'From floor 1') : V('Xem từ tầng 2', 'From floor 2'), key: '1', press: look }],
  }))),
  ia_signs2: inside(impostor({
    who: 'sandy', words: ['上来', '上去', '下来', '下去'], next: 'ia_hear2',
    say: V('Tìm người nói màu vàng trước, rồi nhìn mũi tên. Biển nào sai?', 'Find the golden speaker first, then look at the arrow. Which sign is wrong?'),
    after: V('Chuẩn! Người nói đứng đâu, 来 và 去 theo đó.', 'Spot on! 来 and 去 go by where the speaker stands.'),
    rounds: [
      { said: V('Đúng! Đi lên về phía người nói: 上来. Thêm lượt nữa.', 'Right! Up toward the speaker: 上来. Once more.'), stands: [
        { hz: '上去', under: thing('upcome', .9), lies: true, truth: '上来', words: ['上去', '上来'] },
        { hz: '下来', under: thing('downcome', .9), no: V('Đi xuống về phía người nói ở dưới: 下来 đúng rồi.', 'Down toward the speaker below: 下来 is right.'), words: ['下来'] },
        { hz: '下去', under: thing('downgo', .9), no: V('Người nói tự đi xuống, xa chỗ đang đứng: 下去 đúng rồi.', 'The speaker walks down and away: 下去 is right.'), words: ['下去'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '上去', under: thing('upgo', .9), no: V('Đi lên xa người nói ở dưới: 上去 đúng rồi.', 'Up, away from the speaker below: 上去 is right.'), words: ['上去'] },
        { hz: '下去', under: thing('downcome', .9), lies: true, truth: '下来', words: ['下去', '下来'] },
        { hz: '上来', under: thing('upcome', .9), no: V('Đi lên về phía người nói ở trên: 上来 đúng rồi.', 'Up, toward the speaker above: 上来 is right.'), words: ['上来'] },
      ] },
    ],
  })),
  ia_hear2: fourByEar({
    row: STEPS, calls: STEP_CALLS, next: 'ia_say', name: AN, stand: () => {},
    label: V('Nghe rồi chọn cầu thang', 'Listen and pick the stairs'), button: V('Cầu thang này', 'These stairs'), next1: V('Đúng hướng rồi! Nghe tiếp nhé.', 'Right way! Listen again.'),
    say: V('Nghe: lên hay xuống? Tới gần hay đi xa người nói màu vàng?', 'Listen: up or down? Toward the golden speaker, or away?'),
    after: V('Bốn hướng cầu thang, không nhầm hướng nào!', 'Four ways on the stairs, and you know them all!'),
  }),
  ia_say: inside(errands(host, {
    who: 'wukong', words: ['上来', '下来', '下去', '找'], whole: true, next: 'ia_ink2',
    after: V('Người lên người xuống, không ai đi nhầm nữa!', 'People go up and down, and nobody gets lost!'),
    rounds: [
      { slots: [['你', '他'], ['上来', '上去'], ['吧', '吗']], want: ['你', '上来', '吧'], about: ['上来', '上来', '上来'], line: lineOf('ho_come_up'), does: climbs(true), gag: upGag, say: V('Bạn đứng ở TẦNG HAI, An An ở dưới. Gọi: BẠN LÊN ĐÂY ĐI!', 'You are on floor TWO and An is below. Call: COME ON UP HERE!'), said: V('An An lên rồi! Giờ bạn xuống tầng một.', 'An comes up! Now you go to floor one.') },
      { slots: [['请', '别'], ['下来', '下去']], want: ['请', '下来'], about: ['下来', '下来'], line: lineOf('ho_come_down'), does: climbs(false), gag: downGag, say: V('Bạn đứng ở TẦNG MỘT, An An ở trên. Nói lịch sự: XIN XUỐNG ĐÂY!', 'You are on floor ONE and An is above. Say politely: PLEASE COME DOWN HERE!'), said: V('Xuống rồi! Lại lên tầng hai nào.', 'Down she comes! Back up to floor two.') },
      { slots: [['我', '你'], ['下去', '下来'], ['找他', '看他']], want: ['我', '下去', '找他'], about: ['下去', '下去', '找'], line: lineOf('ho_go_down'), does: climbs(true), gag: findGag, say: V('Bạn ở TẦNG HAI, bác khuân vác ở dưới. Nói: MÌNH XUỐNG ĐÓ TÌM BÁC ẤY!', 'You are on floor TWO and the porter is below. Say: I AM GOING DOWN TO FIND HIM!') },
    ],
  })),
  ia_ink2: inside(mend({
    who: 'tripitaka', words: ['上来', '上去', '下来', '下去'], hide: true, next: 'ia_pig',
    get only() { return gaps({ 来: [4, 5, 6], 去: [2, 3, 4] }); },
    holes: [
      { hz: '你上来吧', at: [1, 2], caption: V('lên đây đi', 'come on up'), line: lineOf('ho_come_up') },
      { hz: '她上去了', at: [1, 2], caption: V('đi lên rồi', 'she went up'), line: lineOf('ho_went_up') },
      { hz: '请下来', at: [1, 2], caption: V('xin xuống đây', 'please come down'), line: lineOf('ho_come_down') },
      { hz: '我下去找他', at: [1, 2], caption: V('xuống đó tìm', 'go down to find'), line: lineOf('ho_go_down') },
    ],
    say: i => [
      V('Viết từ trí nhớ! Mình ở trên, bạn LÊN ĐÂY.', 'From memory! I am above, so you COME UP.'),
      V('Mình ở dưới, cô ấy LÊN ĐÓ rồi.', 'I am below, and she WENT UP.'),
      V('Mình ở dưới, mời bạn XUỐNG ĐÂY.', 'I am below, so please COME DOWN.'),
      V('Mình ở trên, và mình XUỐNG ĐÓ.', 'I am above, and I GO DOWN.'),
    ][i],
    after: V('Bốn tấm biển cầu thang đã có chữ!', 'All four signs on the stairs can be read!'),
  })),
  ia_pig: inside(readable(lies({
    words: ['上来', '上去', '下来', '下去'], next: 'ia_end',
    say: V('Bát Giới canh cầu thang và tả lại. Khớp hình = 对, không khớp = 不对!', 'Pigsy guards the stairs and tells what he sees. It fits = 对, it does not = 不对!'),
    after: V('Bác khuân vác xuống tới nơi, và chiếc túi cũng ở đó!', 'The porter reaches the ground floor, and so does his bag!'),
    rounds: [
      { line: lineOf('ho_come_down'), honest: true, words: ['下来'], no: V('Người nói ở dưới, có người đi xuống: 下来 là thật!', 'The speaker is below and somebody comes down: 下来 is true!'), scene: () => show('downcome', 1.3, .1, .95) },
      { line: lineOf('ho_come_up'), honest: false, words: ['上来', '上去'], no: V('Người nói ở dưới, còn người kia đi lên: đó là 上去!', 'The speaker is below while somebody goes up: that is 上去!'), scene: () => show('upgo', 1.3, .1, .95) },
      { line: lineOf('ho_go_down'), honest: false, words: ['下去', '下来'], no: V('Người nói ở dưới, người kia đi xuống tới đó: phải là 下来!', 'The speaker is below and somebody comes down to them: that is 下来!'), scene: () => show('downcome', 1.3, .1, .95) },
      { line: lineOf('ho_went_up'), honest: true, words: ['上去'], no: V('Người nói ở dưới, người kia đi lên xa họ: 上去 là thật!', 'The speaker is below and somebody goes up, away: 上去 is true!'), scene: () => show('upgo', 1.3, .1, .95) },
    ],
  }))),
  ia_end: inside({
    who: 'wukong', read: true, apart: true, next: 'ib_intro', watch: () => END_VIEW, card: () => wonCard(HOTEL_A, g),
    enter: () => { show('trunk', 0, -2.6, 1); porter(-1.6, -2.5, { r: .4, mood: 'cheer' }); an(1.7, -2.5, { r: -.4, mood: 'cheer' }); it(2.9, -2.5, { r: -.4 }); place(4.8, .4); tomorrow(...HOTEL_A); sfx.win(); },
    say: V('Bác khuân vác và chiếc túi gặp lại nhau rồi! Nghỉ ở làng, hay đi xếp phòng cho khách?', 'The porter and his bag are together again! Rest in the village, or go and find beds for the guests?'),
  }),
};

// ---- Chapter 21B: The sleeping suitcase ----------------------------------------------------------------------------------------
const ROOMS: Row = {
  hotel: one(0, 'hotelfront', V('Đây là mặt tiền khách sạn.', 'This is the front of the hotel.'), .84),
  two: one(1, 'roomtwo', V('Đây là hai cánh cửa phòng, một to một nhỏ.', 'These are two room doors, a big one and a small one.')),
  bed: one(2, 'bedman', V('Đây là người nằm trên giường.', 'Here somebody lies in bed.')),
  one: one(3, 'roomone', V('Đây chỉ có một phòng.', 'Here is only one room.')),
};
const ROOM_CALLS: Call[] = [
  { need: 'hotel', words: ['酒店'], short: 'ho_hotel_where', full: 'ho_hotel_where_full', meant: V('Khách hỏi 酒店在哪里: KHÁCH SẠN ở đâu?', 'The guest asked 酒店在哪里: where is the HOTEL?') },
  { need: 'two', words: ['间'], short: 'ho_two_rooms', full: 'ho_two_rooms_full', meant: V('Khách cần 两间, HAI phòng: 一大一小.', 'The guest wants 两间, TWO rooms: 一大一小.') },
  { need: 'bed', words: ['床'], short: 'ho_in_bed', full: 'ho_in_bed_full', meant: V('Khách nói 我在床上: đang ở trên GIƯỜNG.', 'The guest said 我在床上: in BED.') },
];
const BAGS: Row = {
  bag: one(0, 'bagshut', V('Đây là một cái túi đóng kín.', 'This is a closed bag.'), 1),
  hold: one(1, 'offer', V('Đây là người chìa đồ cho bạn cầm.', 'Here somebody holds something out to you.'), 1),
  door: one(2, 'dooropening', V('Đây là cánh cửa đang mở ra.', 'Here a door is opening.')),
  bed: one(3, 'bedbig', V('Đây là chiếc giường trống.', 'This is an empty bed.')),
};
const BAG_CALLS: Call[] = [
  { need: 'bag', words: ['包'], short: 'ho_your_bag', full: 'ho_your_bag_full', meant: V('Bác khuân vác hỏi về cái 包, cái TÚI.', 'The porter asked about the 包, the BAG.') },
  { need: 'hold', words: ['拿'], short: 'ho_hold', full: 'ho_hold_full', meant: V('Bác khuân vác nói 请拿一下: CẦM giúp một chút.', 'The porter said 请拿一下: please HOLD it a moment.') },
  { need: 'door', words: ['打开'], short: 'ho_open_door', full: 'ho_open_door_full', meant: V('Bác khuân vác nói 请打开门: MỞ cửa ra.', 'The porter said 请打开门: OPEN the door.') },
];
const BEDS: Record<string, Place> = {
  big: { x: FROM[0], put: () => show('bedbig', FROM[0], .1, .84), is: V('Đây là giường lớn.', 'This is the big bed.'), button: V('Xếp vào giường này', 'Give this bed') },
  small: { x: FROM[1], put: () => show('bedsmall', FROM[1], .1, .9), is: V('Đây là giường nhỏ.', 'This is the small bed.'), button: V('Xếp vào giường này', 'Give this bed') },
  under: { x: FROM[2], put: () => show('nook', FROM[2], .1, .9), is: V('Đây là gầm bàn có cái đệm.', 'This is under the table, with a cushion.'), button: V('Xếp vào chỗ này', 'Give this place') },
  spare: { x: FROM[3], put: () => show('bagonbed', FROM[3], .1, .9), is: V('Giường này có túi của ai nằm rồi.', 'Somebody’s bag lies on this bed.'), button: V('Xếp vào giường này', 'Give this bed') },
};
const roomAct = ([, rooms]: string[], right: boolean): void => {
  clearCloth(); show(rooms === '两间' ? 'roomtwo' : 'roomone', 1.3, .1, 1);
  porter(-1.8, .3, { r: .4, mood: right ? 'cheer' : 'sad' }); if (!right) show('bigbag', -.3, .9, .6); poof(right);
};
const roomGag = ([who, rooms, how]: string[]): Both => {
  const zh = `${who}${rooms}${how}`;
  if (rooms === '一间') return V(`${zh}: 一间 là MỘT phòng thôi. Cả nhóm chen nhau trước một cánh cửa!`, `${zh}: 一间 is only ONE room. Everybody squeezes in front of one door!`);
  if (who === '他们要') return V(`${zh}: phòng được giao cho “họ”. Nhóm MÌNH thì 我们!`, `${zh}: the rooms go to “them”. For US it is 我们!`);
  return V(`${zh}: hai phòng nhỏ xíu, Bát Giới kẹt ngay ở cửa! Cần 一大一小.`, `${zh}: two tiny rooms, and Pigsy is stuck in the door! It has to be 一大一小.`);
};
const bagAct = ([, where, what]: string[], right: boolean): void => {
  clearCloth();
  if (right) { show('bagopen', 1.3, .1, 1.05); an(-1.6, .3, { r: .4, mood: 'cheer' }); }
  else if (what === '门') { show('dooropening', 1.3, .1, 1); an(-1.6, .3, { r: .4 }); }
  else { show('bagpillows', 1.3, .1, 1.1); show(where === '床上的' ? 'bagonbed' : 'bagunderbed', -1.7, -.6, .85); }
  poof(right);
};
const bagGag = ([act, where, what]: string[]): Both => {
  const zh = `${act}${where}${what}`;
  if (what === '门') return V(`${zh}: 门 là cửa. Gió lùa vào, còn cái túi vẫn đóng. Phải là 包!`, `${zh}: 门 is a door. In comes the wind, and the bag stays shut. It has to be 包!`);
  if (act === '请拿') return V(`${zh}: 拿 chỉ là cầm lên. Nhấc mạnh quá, gối bay khắp phòng! Cần 打开, MỞ.`, `${zh}: 拿 is only picking it up. Off it goes, and pillows fly! You want 打开, OPEN.`);
  return V(`${zh}: nhầm cái túi gầm giường! Gối phồng ra kín phòng. Túi kia ở TRÊN giường: 床上.`, `${zh}: that is the bag under the bed! Pillows fill the room. The other one is ON the bed: 床上.`);
};

const TWO: Record<string, Step> = {
  ib_intro: inside(halves(tell({
    who: 'villager', name: () => PORTER, line: () => 'ho_open_bag', next: 'ib_teach1', watch: LONG,
    enter: () => { fresh(); show('bagonbed', .1, -3, 1); porter(-1.8, -2.4, { r: .4, mood: 'wave' }); an(1.9, -2.4, { r: -.4 }); it(3, -2.5, { r: -.4 }); place(4.8, .6); },
    text: () => V('Khách tới đông mà giường thì có hạn. Trên chiếc giường thừa có một cái túi đang ngủ ngon, không ai nhận. Xếp giường cho khách trước, rồi xem trong túi có gì!', 'Many guests and few beds. On the spare bed a bag lies fast asleep, and nobody says it is theirs. Give the guests their beds first, then see what is in the bag!'),
  }))),
  ib_teach1: inside(teach({
    who: 'sandy', next: 'ib_signs1',
    list: [
      { ch: '酒', word: '酒店', only: PARTS.酒, say: V('酒 rượu + 店 tiệm: 酒店 là KHÁCH SẠN. Viết phần 酉!', '酒 wine + 店 shop: 酒店 is a HOTEL. Write the 酉 part!'), does: () => { clearCloth(); show('hotelfront', 0, -2, .95); shine(); } },
      { ch: '间', word: '间', say: V('日 nắng lọt giữa hai cánh cửa 门: 间, một GIAN phòng!', '日 sunlight between the doors of 门: 间, one ROOM!'), does: () => { clearCloth(); show('roomtwo', 0, -2, 1); shine(); } },
      { ch: '床', word: '床', say: V('广 mái nhà + 木 gỗ: 床, cái GIƯỜNG!', '广 a roof + 木 wood: 床, a BED!'), does: () => { clearCloth(); show('bedman', 0, -2, 1.05); shine(); } },
    ],
    after: V('酒店 khách sạn, 间 để đếm phòng, 床 cái giường!', '酒店 a hotel, 间 for counting rooms, 床 a bed!'),
  })),
  ib_signs1: inside(impostor({
    who: 'sandy', words: ['酒店', '间', '床'], next: 'ib_hear1',
    say: V('Bác khuân vác dán nhãn lúc buồn ngủ. Nhãn nào nhầm?', 'The porter was sleepy when he put up these signs. Which one is wrong?'),
    after: V('Nhãn đúng cả! Khách bắt đầu gọi rồi kìa.', 'All signs are right! And here come the guests.'),
    rounds: [
      { said: V('Đúng! Hai cánh cửa phòng: 间. Thêm lượt nữa.', 'Right! Two doors to rooms: 间. Once more.'), stands: [
        { hz: '酒店', under: thing('hotelfront', .82), no: V('Khách sạn có bảng hiệu: 酒店 đúng rồi.', 'A hotel with its sign: 酒店 is right.'), words: ['酒店'] },
        { hz: '床', under: thing('roomtwo', .88), lies: true, truth: '间', words: ['床', '间'] },
        { hz: '床', under: thing('bedbig', .8), no: V('Có gối có chăn: 床 đúng rồi.', 'A pillow and a blanket: 床 is right.'), words: ['床'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '酒店', under: thing('bedman', .9), lies: true, truth: '床', words: ['酒店', '床'] },
        { hz: '间', under: thing('roomone', .88), no: V('Cửa của một phòng: 间 đúng rồi.', 'The door of one room: 间 is right.'), words: ['间'] },
        { hz: '酒店', under: thing('hotelfront', .82), no: V('Cả tòa khách sạn: 酒店 đúng rồi.', 'The whole hotel: 酒店 is right.'), words: ['酒店'] },
      ] },
    ],
  })),
  ib_hear1: fourByEar({
    row: ROOMS, calls: ROOM_CALLS, next: 'ib_beds', name: GUEST, stand: () => put('ba', 0, -2.6, { mood: 'wave' }),
    label: V('Nghe khách rồi chọn hình', 'Listen to the guest'), button: V('Hình này', 'This picture'), next1: V('Đúng rồi! Nghe khách nói tiếp.', 'Right! Listen to the guest again.'),
    say: V('Nghe khách nói về gì rồi đi tới đúng hình!', 'Listen to what the guest talks about, and go to that picture!'),
    after: V('Khách sạn, phòng, giường: bạn nghe ra hết!', 'Hotel, rooms, bed: you heard them all!'),
  }),
  ib_beds: inside(assign({
    who: 'villager', name: V('Phiếu nhận phòng', 'The room card'), label: V('Đọc rồi xếp giường', 'Read and give a bed'), words: ['床', '下面'], next: 'ib_ink1', spots: BEDS,
    say: V('Đọc phiếu của khách rồi dẫn họ tới đúng chỗ ngủ.', 'Read the guest’s card, then take them to the right place to sleep.'),
    after: V('Ai cũng có chỗ ngủ! Chỉ còn chiếc giường có cái túi lạ.', 'Everybody has a place to sleep! Only the bed with the strange bag is left.'),
    wishes: [
      { line: 'ho_want_big', words: ['床'], need: 'big', meant: V('Phiếu viết 大床: giường 大, LỚN.', 'The card says 大床: a 大 BIG bed.'), win: () => put('ba', FROM[0], -1.3, { mood: 'cheer' }), said: V('Bác lái đò có giường lớn. Phiếu tiếp theo!', 'The ferryman gets the big bed. Next card!') },
      { line: 'ho_want_small', words: ['床'], need: 'small', meant: V('Phiếu viết 小床: giường 小, NHỎ.', 'The card says 小床: a 小 SMALL bed.'), win: () => put('mei', FROM[1], -1.2, { mood: 'cheer' }), said: V('Cô bé có giường nhỏ. Còn một phiếu!', 'The little girl gets the small bed. One card left!') },
      { line: 'ho_want_under', words: ['下面'], need: 'under', meant: V('Phiếu viết 在桌子下面睡觉: ngủ DƯỚI gầm bàn.', 'The card says 在桌子下面睡觉: sleeping UNDER the table.'), win: () => it(FROM[2] - .1, 1, { mood: 'cheer' }), said: V('', '') },
    ],
  })),
  ib_ink1: inside(mend({
    who: 'tripitaka', words: ['酒店', '间', '床'], trace: true, hide: true, next: 'ib_teach2',
    get only() { return { 酒: PARTS.酒, ...gaps({ 间: [3, 4, 5, 6], 床: [3, 4, 5, 6] }) }; },
    holes: [
      { hz: '酒店在哪里', at: [0, 1], caption: V('khách sạn ở đâu', 'where is the hotel'), line: lineOf('ho_hotel_where') },
      { hz: '两间', at: 1, caption: V('hai phòng', 'two rooms'), line: lineOf('ho_two_rooms') },
      { hz: '在床上', at: 1, caption: V('trên giường', 'in bed'), line: lineOf('ho_in_bed') },
    ],
    say: i => [
      V('Biển “KHÁCH SẠN” phai rồi! Tô một lần, rồi tự viết cả hai chữ.', 'The “HOTEL” sign has faded! Trace it once, then write both characters yourself.'),
      V('Đếm phòng: “hai GIAN”.', 'Counting rooms: “two ROOMS”.'),
      V('“Ở trên GIƯỜNG”: mái nhà và gỗ.', '“In BED”: a roof and wood.'),
    ][i],
    after: V('Bảng hiệu lại sáng! Giờ xem tới cái túi.', 'The signs shine again! Now for the bag.'),
  })),
  ib_teach2: inside(teach({
    who: 'tripitaka', next: 'ib_signs2',
    list: [
      { ch: '包', word: '包', say: V('Một thứ bọc lấy thứ bên trong: 包, cái TÚI!', 'Something wrapped around something else: 包, a BAG!'), does: () => { clearCloth(); show('bagshut', 0, -2, 1.1); shine(); } },
      { ch: '拿', word: '拿', only: PARTS.拿, say: V('合 khép + 手 tay: khép tay lại là 拿, CẦM! Viết phần 手.', '合 close + 手 hand: close your hand and you 拿, HOLD! Write the 手 part.'), does: () => { clearCloth(); show('offer', 0, -2, 1.1); shine(); } },
      { ch: '打', word: '打开', say: V('打 + 开 mở: 打开, MỞ RA!', '打 + 开 open: 打开, OPEN UP!'), does: () => { clearCloth(); show('dooropening', 0, -2, 1); shine(); } },
    ],
    after: V('包 cái túi, 拿 cầm lấy, 打开 mở ra!', '包 a bag, 拿 to hold, 打开 to open!'),
  })),
  ib_signs2: inside(impostor({
    who: 'sandy', words: ['包', '拿', '打开'], next: 'ib_hear2',
    say: V('Trước khi mở túi, đọc kỹ ba tấm biển. Tấm nào sai?', 'Before opening any bag, read these three signs. Which one is wrong?'),
    after: V('Đúng hết! Bác khuân vác đang cần người nghe đây.', 'All right! The porter needs somebody who listens.'),
    rounds: [
      { said: V('Đúng! Cửa đang mở ra: 打开. Thêm lượt nữa.', 'Right! The door is opening: 打开. Once more.'), stands: [
        { hz: '包', under: thing('bagshut', .95), no: V('Cái túi có quai: 包 đúng rồi.', 'A bag with a handle: 包 is right.'), words: ['包'] },
        { hz: '拿', under: thing('dooropening', .88), lies: true, truth: '打开', words: ['拿', '打开'] },
        { hz: '拿', under: thing('offer', .95), no: V('Hai tay đang cầm chiếc gối: 拿 đúng rồi.', 'Two hands holding a pillow: 拿 is right.'), words: ['拿'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '打开', under: thing('dooropening', .88), no: V('Cửa đang mở ra: 打开 đúng rồi.', 'The door is opening: 打开 is right.'), words: ['打开'] },
        { hz: '包', under: thing('bigbag', .72), no: V('Túi to cũng là túi: 包 đúng rồi.', 'A big bag is a bag too: 包 is right.'), words: ['包'] },
        { hz: '打开', under: thing('offer', .95), lies: true, truth: '拿', words: ['打开', '拿'] },
      ] },
    ],
  })),
  ib_hear2: fourByEar({
    row: BAGS, calls: BAG_CALLS, next: 'ib_say', name: PORTER, stand: () => porter(0, -2.6, { mood: 'wave' }),
    label: V('Nghe bác khuân vác', 'Listen to the porter'), button: V('Hình này', 'This picture'), next1: V('Đúng rồi! Nghe bác nói tiếp.', 'Right! Listen to the porter again.'),
    say: V('Bác khuân vác hỏi hoặc nhờ một việc. Đi tới đúng hình!', 'The porter asks something. Go to the picture that fits!'),
    after: V('Túi, cầm, mở: bác gật gù hài lòng!', 'Bag, hold, open: the porter nods happily!'),
  }),
  ib_say: inside(errands(host, {
    who: 'wukong', words: ['间', '打开', '床', '包'], whole: true, next: 'ib_ink2',
    after: V('Túi mở ra... bên trong không phải quần áo, mà là một chồng thiệp mời!', 'The bag opens... no clothes in it, but a stack of invitations!'),
    rounds: [
      { slots: [['我们要', '他们要'], ['两间', '一间'], ['一大一小', '两间小的']], want: ['我们要', '两间', '一大一小'], about: ['间', '间', '间'], line: lineOf('ho_two_rooms'), does: roomAct, gag: roomGag, say: V('Đặt phòng cho nhóm: CHÚNG TÔI CẦN HAI PHÒNG, MỘT LỚN MỘT NHỎ!', 'Book for the group: WE WANT TWO ROOMS, ONE BIG AND ONE SMALL!'), said: V('Có phòng rồi! Giờ tới cái túi trên giường thừa.', 'You have your rooms! Now the bag on the spare bed.') },
      { slots: [['请打开', '请拿'], ['床上的', '床下面的'], ['包', '门']], want: ['请打开', '床上的', '包'], about: ['打开', '床', '包'], line: lineOf('ho_open_on_bed'), does: bagAct, gag: bagGag, say: V('Có hai cái túi, một trên giường, một dưới gầm. Nói: XIN MỞ CÁI TÚI TRÊN GIƯỜNG!', 'There are two bags, one on the bed and one under it. Say: PLEASE OPEN THE BAG ON THE BED!') },
    ],
  })),
  ib_ink2: inside(mend({
    who: 'tripitaka', words: ['包', '拿', '打开'], hide: true, next: 'ib_pig',
    get only() { return { 拿: PARTS.拿, ...gaps({ 包: [2, 3, 4], 打: [3, 4] }) }; },
    holes: [
      { hz: '你的包', at: 2, caption: V('túi của bạn', 'your bag'), line: lineOf('ho_your_bag') },
      { hz: '拿一下', at: 0, caption: V('cầm một chút', 'hold it a moment'), line: lineOf('ho_hold') },
      { hz: '打开门', at: [0, 1], caption: V('mở cửa', 'open the door'), line: lineOf('ho_open_door') },
    ],
    say: i => [
      V('Nhãn túi phai hết chữ rồi! Viết lại chữ TÚI.', 'The tag on the bag has faded! Write BAG on it again.'),
      V('“CẦM một chút”: viết phần bàn tay 手 ở dưới.', '“HOLD it a moment”: write the hand 手 below.'),
      V('“MỞ cửa”: viết cả hai chữ.', '“OPEN the door”: write both characters.'),
    ][i],
    after: V('Nhãn túi đã rõ. Vậy túi này của ai?', 'The tag can be read. So whose bag is it?'),
  })),
  ib_pig: inside(readable(lies({
    words: ['打开', '间', '床', '包'], next: 'ib_found',
    say: V('Bát Giới đi kiểm phòng và báo lại. Khớp hình = 对, không khớp = 不对!', 'Pigsy checks the rooms and reports. It fits = 对, it does not = 不对!'),
    after: V('Kiểm xong! Giờ xem kỹ chồng thiệp mời nào.', 'All checked! Now a closer look at those invitations.'),
    rounds: [
      { line: lineOf('ho_door_opened'), honest: false, words: ['打开'], no: V('Cửa vẫn đóng im: chưa 打开 đâu!', 'The door is still shut: it is not 打开!'), scene: () => show('roomone', 1.3, .1, .95) },
      { line: lineOf('ho_two_rooms'), honest: true, words: ['间'], no: V('Hai cửa, một to một nhỏ: 两间，一大一小 là thật!', 'Two doors, one big and one small: 两间，一大一小 is true!'), scene: () => show('roomtwo', 1.3, .1, .95) },
      { line: lineOf('ho_bag_on_bed'), honest: true, words: ['包', '床'], no: V('Cái túi nằm trên giường: 包在床上 là thật!', 'The bag lies on the bed: 包在床上 is true!'), scene: () => show('bagonbed', 1.4, .1, 1) },
      { line: lineOf('ho_bag_on_bed'), honest: false, words: ['包', '床'], no: V('Lần này túi ở DƯỚI gầm giường, không phải 床上!', 'This time the bag is UNDER the bed, not 床上!'), scene: () => show('bagunderbed', 1.4, .1, 1) },
    ],
  }))),
  ib_found: inside(halves(tell({
    who: 'villager', name: () => AN, line: () => 'ho_invite', next: 'ib_end', watch: LONG,
    enter: () => { show('bagopen', 0, -2.7, 1.05); an(1.8, -2.4, { r: -.4 }); porter(-1.8, -2.4, { r: .4 }); it(3, -2.5, { r: -.4 }); place(4.8, .6); },
    text: () => V('Thiệp nào cũng viết 请你来. Mỗi tấm gửi cho một người khác nhau, nhưng tất cả cùng MỘT nét chữ. Ai đã ngồi viết từng ấy lời mời, rồi để quên trong túi?', 'Every card says 请你来. Each one is for a different person, yet all are in the SAME handwriting. Who wrote so many invitations, and then left them in a bag?'),
  }))),
  ib_end: inside({
    who: 'wukong', read: true, apart: true, next: 'ic_intro', watch: () => END_VIEW, card: () => wonCard(HOTEL_B, g),
    enter: () => { show('invites', 0, -2.4, 1.1); an(1.6, -2.5, { r: -.4, mood: 'cheer' }); porter(-1.6, -2.5, { r: .4, mood: 'cheer' }); it(-2.9, -2.5, { r: .4 }); place(4.8, .4); tomorrow(...HOTEL_B); sfx.win(); },
    say: V('Tìm thấy chồng thiệp mời rồi! Mang theo nhé. Nghỉ ở làng, hay ở lại giúp bác khuân vác?', 'You found the invitations! They come along with you. Rest in the village, or stay and help the porter?'),
  }),
};

// ---- Chapter 21C: The porter's turn --------------------------------------------------------------------------------------------
const BACKS: Row = {
  come: one(0, 'backcome', V('Ở đây người nói đứng ở quầy, có người đang trở lại quầy.', 'Here the speaker is at the desk, and somebody returns to the desk.')),
  go: one(1, 'backgo', V('Ở đây người nói rời quầy để về nhà.', 'Here the speaker leaves the desk for home.')),
  up: one(2, 'getup', V('Đây là người vừa rời ghế đứng lên.', 'Here somebody has just got out of a chair.')),
  sleep: one(3, 'asleep', V('Đây là người đang ngủ trên ghế.', 'Here somebody sleeps in a chair.')),
};
const BACK_CALLS: Call[] = [
  { need: 'come', words: ['回来'], short: 'ho_come_back', full: 'ho_come_back_full', meant: V('你回来吧: QUAY LẠI, về phía người nói.', '你回来吧: BACK, toward the speaker.') },
  { need: 'go', words: ['回去'], short: 'ho_going_back', full: 'ho_going_back_full', meant: V('我回去了: ĐI VỀ, rời khỏi đây.', '我回去了: BACK there, away from here.') },
  { need: 'up', words: ['起来'], short: 'ho_stand_up', full: 'ho_stand_up_full', meant: V('请站起来: ĐỨNG DẬY.', '请站起来: STAND UP.') },
];
const FAVOURS: Row = {
  clock: one(0, 'askclock', V('Đây là người ngại ngùng hỏi giờ.', 'Here somebody shyly asks for the time.')),
  pile: one(1, 'bagpile', V('Đây là bác khuân vác kẹt sau đống túi, đang vẫy gọi.', 'Here the porter waves from behind a pile of bags.')),
  carry: one(2, 'carrytwo', V('Đây là người vàng đang khiêng túi cùng một người khác.', 'Here the golden one carries a bag together with somebody.')),
  teacher: one(3, 'thisone', V('Đây là người vàng giới thiệu một thầy giáo.', 'Here the golden one introduces a teacher.')),
};
const FAVOUR_CALLS: Call[] = [
  { need: 'clock', words: ['不好意思'], short: 'ho_excuse', full: 'ho_excuse', meant: V('不好意思，请问现在几点: XIN LỖI, mấy giờ rồi?', '不好意思，请问现在几点: EXCUSE ME, what time is it?') },
  { need: 'pile', words: ['帮忙'], short: 'ho_come_help', full: 'ho_come_help_full', meant: V('请来帮忙: gọi người tới GIÚP MỘT TAY.', '请来帮忙: calling people to come and HELP.') },
  { need: 'carry', words: ['帮'], short: 'ho_help_you', full: 'ho_help_you_full', meant: V('我来帮你: chính người nói GIÚP bạn.', '我来帮你: the speaker HELPS you.') },
  { need: 'teacher', words: ['位'], short: 'ho_my_teacher', full: 'ho_my_teacher_full', meant: V('这位是我老师: VỊ này là thầy tôi.', '这位是我老师: this PERSON is my teacher.') },
];
const CARRIERS: Record<string, Place> = {
  an: { x: FROM[0], put: () => an(FROM[0], .1), is: V('Đây là An An.', 'This is An.'), button: V('Đưa túi cho An An', 'Give the bag to An') },
  pigsy: { x: FROM[1], put: () => put('pigsy', FROM[1], .1), is: V('Đây là Bát Giới.', 'This is Pigsy.'), button: V('Đưa túi cho Bát Giới', 'Give the bag to Pigsy') },
  chair: { x: FROM[2], put: () => show('armchair', FROM[2], .1, 1), is: V('Đây là chiếc ghế trống.', 'This is an empty chair.'), button: V('Mời bác ngồi ghế này', 'Offer this chair') },
  porter: { x: FROM[3], put: () => { porter(FROM[3], .1, { mood: 'sad' }); show('trunk', FROM[3] - .75, .7, .6); }, is: V('Bác khuân vác lại ôm hết túi một mình!', 'The porter grabs all the bags himself again!'), button: V('Để bác tự khiêng', 'Let the porter carry it') },
};
const riseAct = ([, move]: string[], right: boolean): void => { clearCloth(); show(right ? 'getup' : 'asleep', 1.2, .1, 1.05); if (!right && move === '回去') show('hotelfront', -1.8, -.8, .7); else porter(-1.7, .3, { r: .4, mood: right ? 'cheer' : 'sad' }); poof(right); };
const riseGag = ([p, move]: string[]): Both => {
  const zh = `${p}${move}`;
  if (p === '别站') return move === '起来' ? V(`${zh}: ĐỪNG đứng dậy! Bát Giới mừng quá, ngủ tiếp.`, `${zh}: DON’T get up! Pigsy is delighted and sleeps on.`) : V(`${zh}: đừng đứng... quay về? Bát Giới nghe không hiểu, ngáy to hơn.`, `${zh}: don’t stand... go back? Pigsy makes no sense of it and snores louder.`);
  return V(`${zh}: 回去 là quay về. Bát Giới mơ thấy mình về nhà, chưa hề đứng dậy!`, `${zh}: 回去 is going back. Pigsy dreams of going home and never gets up!`);
};
const fetchAct = ([, move]: string[], right: boolean): void => { clearCloth(); show(right ? 'backgo' : move === '起来' ? 'getup' : 'backcome', 1.2, .1, 1); put('pigsy', -1.7, .3, { r: .4, mood: right ? 'cheer' : 'sad' }); poof(right); };
const fetchGag = ([who, move, find]: string[]): Both => {
  const zh = `${who}${move}${find}`;
  if (move === '回来') return V(`${zh}: 来 kéo Bát Giới về phía BẠN, mà bà khách ở đằng kia cơ. Cần 回去!`, `${zh}: 来 pulls Pigsy toward YOU, but the guest is over there. It takes 回去!`);
  if (who === '我') return V(`${zh}: 我 là chính bạn. Bát Giới vẫy tay chào: “Đi vui nhé!”`, `${zh}: 我 is you. Pigsy waves: “Have a nice trip!”`);
  return V(`${zh}: 他 là anh ấy. Bát Giới dẫn về một ông khách lạ. Bà khách là 她!`, `${zh}: 他 is a man. Pigsy brings back some gentleman. The lady is 她!`);
};
const askAct = ([, , what]: string[], right: boolean): void => {
  clearCloth(); show(right ? 'carrytwo' : what === '睡觉' ? 'asleep' : 'bagpile', 1.2, .1, 1.05);
  if (right) { an(-1.7, .3, { r: .4, mood: 'cheer' }); put('pigsy', -2.9, -.2, { r: .4, mood: 'cheer' }); } else porter(-1.7, .3, { r: .4, mood: 'sad' }); poof(right);
};
const askGag = ([sorry, come, what]: string[]): Both => {
  const zh = `${sorry}，${come}${what}`;
  if (what === '睡觉') return V(`${zh}: 睡觉 là đi ngủ. Ai cũng nằm lăn ra, túi vẫn chất đống!`, `${zh}: 睡觉 is sleeping. Everybody lies down, and the bags stay where they are!`);
  if (come === '别来') return V(`${zh}: ĐỪNG đến giúp! Thế là ai cũng quay lưng đi mất.`, `${zh}: DON’T come and help! So everybody turns around and leaves.`);
  return V(`${zh}: 没关系 là “không sao đâu”. Người ta tưởng xong việc rồi! Muốn nhờ thì mở lời bằng 不好意思.`, `${zh}: 没关系 is “never mind”. People think it is all done! To ask a favour, begin with 不好意思.`);
};

const THREE: Record<string, Step> = {
  ic_intro: inside(halves(tell({
    who: 'villager', name: () => AN, line: () => 'ho_help_you', next: 'ic_teach1', watch: LONG,
    enter: () => { fresh(); show('bagpile', .1, -3, 1); show('invites', .5, -1.6, .6); porter(-1.8, -2.4, { r: .4, mood: 'sad' }); an(1.8, -2.4, { r: -.4, mood: 'wave' }); it(3, -2.5, { r: -.4 }); place(4.8, .6); },
    text: () => V('Cả đời khiêng túi cho người khác, chưa ai khiêng giúp bác khuân vác lần nào. Bát Giới thì ngủ gật ở quầy. Hôm nay tới lượt bác được nghỉ!', 'All his life the porter has carried bags for others, and nobody ever carried one for him. Pigsy, meanwhile, naps at the desk. Today it is the porter’s turn to rest!'),
  }))),
  ic_teach1: inside(teach({
    who: 'sandy', next: 'ic_signs1',
    list: [
      { ch: '回', word: '回来', say: V('Người nói ở quầy, có người quay lại quầy: 回来!', 'The speaker is at the desk, and somebody returns there: 回来!'), does: () => { clearCloth(); show('backcome', 0, -2, 1); shine(); } },
      { ch: '去', word: '回去', say: V('Rời chỗ này để về chỗ cũ: 回去!', 'Leaving here, back to where you came from: 回去!'), does: () => { clearCloth(); show('backgo', 0, -2, 1); shine(); } },
      { ch: '起', word: '起来', only: PARTS.起, say: V('走 đi + 己: 起 là đứng lên. 起来, ĐỨNG DẬY!', '走 walk + 己: 起 is to rise. 起来, GET UP!'), does: () => { clearCloth(); show('getup', 0, -2, 1); shine(); } },
    ],
    after: V('回来 quay lại đây, 回去 về đó, 起来 đứng dậy!', '回来 come back here, 回去 go back there, 起来 get up!'),
  })),
  ic_signs1: inside(impostor({
    who: 'sandy', words: ['回来', '回去', '起来'], next: 'ic_hear1',
    say: V('Ba tấm biển cạnh quầy lễ tân, một tấm sai. Tấm nào?', 'Three signs by the front desk, and one is wrong. Which one?'),
    after: V('Xong! Giờ nghe bác khuân vác gọi Bát Giới.', 'Done! Now hear the porter call Pigsy.'),
    rounds: [
      { said: V('Đúng! Người nói rời quầy về nhà: 回去. Thêm lượt nữa.', 'Right! The speaker leaves the desk for home: 回去. Once more.'), stands: [
        { hz: '回来', under: thing('backgo', .9), lies: true, truth: '回去', words: ['回来', '回去'] },
        { hz: '起来', under: thing('getup', .95), no: V('Rời ghế đứng lên: 起来 đúng rồi.', 'Up from the chair: 起来 is right.'), words: ['起来'] },
        { hz: '回来', under: thing('backcome', .9), no: V('Quay lại phía người nói: 回来 đúng rồi.', 'Back toward the speaker: 回来 is right.'), words: ['回来'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '回去', under: thing('backgo', .9), no: V('Người nói đi về nhà: 回去 đúng rồi.', 'The speaker goes back home: 回去 is right.'), words: ['回去'] },
        { hz: '回来', under: thing('backcome', .9), no: V('Trở lại quầy, nơi người nói đứng: 回来 đúng rồi.', 'Back to the desk where the speaker is: 回来 is right.'), words: ['回来'] },
        { hz: '回去', under: thing('getup', .95), lies: true, truth: '起来', words: ['回去', '起来'] },
      ] },
    ],
  })),
  ic_hear1: fourByEar({
    row: BACKS, calls: BACK_CALLS, next: 'ic_ink1', name: PORTER, stand: () => porter(0, -2.6, { mood: 'wave' }),
    label: V('Nghe bác khuân vác', 'Listen to the porter'), button: V('Hình này', 'This picture'), next1: V('Đúng rồi! Nghe bác nói tiếp.', 'Right! Listen to the porter again.'),
    say: V('Quay lại, đi về, hay đứng dậy? Nghe rồi tới đúng hình!', 'Come back, go back, or get up? Listen, and go to the right picture!'),
    after: V('Bát Giới hé một mắt: có người nghe hiểu thật kìa!', 'Pigsy opens one eye: somebody really understands!'),
  }),
  ic_ink1: inside(mend({
    who: 'tripitaka', words: ['回来', '回去', '起来'], trace: true, hide: true, next: 'ic_teach2',
    get only() { return { 起: PARTS.起, ...gaps({ 回: [2, 3, 4], 来: [4, 5, 6], 去: [2, 3, 4] }) }; },
    holes: [
      { hz: '你回来吧', at: [1, 2], caption: V('quay lại đây đi', 'come back here'), line: lineOf('ho_come_back') },
      { hz: '我回去了', at: 2, caption: V('mình về đây', 'I am going back'), line: lineOf('ho_going_back') },
      { hz: '请站起来', at: 2, caption: V('xin đứng dậy', 'please stand up'), line: lineOf('ho_stand_up') },
    ],
    say: i => [
      V('Sổ lễ tân lem hết mực! “Bạn QUAY LẠI ĐÂY đi”: tô một lần, rồi tự viết.', 'The front desk book is all smudged! “COME BACK here”: trace it once, then write it yourself.'),
      V('“Mình ĐI VỀ đây”: xa người nghe, vậy chữ sau là gì?', '“I am GOING BACK”: away from here, so which character comes second?'),
      V('“Xin ĐỨNG DẬY”: viết chữ đứng trước 来.', '“Please stand UP”: write the character before 来.'),
    ][i],
    after: V('Sổ sạch đẹp rồi! Giờ học cách nhờ người ta giúp.', 'A clean book again! Now learn how to ask for help.'),
  })),
  ic_teach2: inside(teach({
    who: 'tripitaka', next: 'ic_signs2',
    list: [
      { ch: '意', word: '不好意思', only: PARTS.意, say: V('不好 + 意思: thấy ngại quá. Mở lời nhờ ai thì nói 不好意思! Viết phần tim 心 của 意.', '不好 + 意思: feeling awkward. Say 不好意思 before you ask a favour! Write the heart 心 of 意.'), does: () => { clearCloth(); show('askclock', 0, -2, 1); shine(); } },
      { ch: '思', word: '不好意思', only: PARTS.思, say: V('思 nghĩ: lại một trái tim 心 ở dưới.', '思 to think: another heart 心 below.'), does: () => { shine(); } },
      { ch: '忙', word: '帮忙', say: V('忄 trái tim + 亡: 忙 là bận. 帮忙, GIÚP MỘT TAY khi người ta bận!', '忄 a heart + 亡: 忙 is busy. 帮忙, LEND A HAND to somebody busy!'), does: () => { clearCloth(); show('bagpile', 0, -2, 1); shine(); } },
      { ch: '帮', word: '帮', only: PARTS.帮, say: V('帮 GIÚP ai đó: 我来帮你! Viết mảnh vải 巾 ở dưới.', '帮 to HELP somebody: 我来帮你! Write the cloth 巾 below.'), does: () => { clearCloth(); show('carrytwo', 0, -2, 1.05); shine(); } },
      { ch: '位', word: '位', say: V('亻 người + 立 đứng: 位, một VỊ, nói lịch sự.', '亻 a person + 立 to stand: 位, a polite word for one PERSON.'), does: () => { clearCloth(); show('thisone', 0, -2, 1.05); shine(); } },
    ],
    after: V('不好意思 mở lời, 帮忙 giúp một tay, 帮 giúp ai, 位 vị nào!', '不好意思 to begin, 帮忙 lend a hand, 帮 help somebody, 位 for a person!'),
  })),
  ic_signs2: inside(impostor({
    who: 'sandy', words: ['不好意思', '帮忙', '帮', '位'], next: 'ic_hear2',
    say: V('Đọc biển rồi nhìn việc đang diễn ra bên dưới. Biển nào sai?', 'Read each sign and look at what goes on below it. Which one is wrong?'),
    after: V('Tốt! Giờ nghe bốn câu nhờ vả lịch sự.', 'Good! Now listen to four polite lines.'),
    rounds: [
      { said: V('Đúng! Bác vẫy gọi người tới giúp: 帮忙. Thêm lượt nữa.', 'Right! He waves for people to come and help: 帮忙. Once more.'), stands: [
        { hz: '不好意思', under: thing('askclock', .9), no: V('Ngại ngùng hỏi giờ: 不好意思 đúng rồi.', 'Shyly asking for the time: 不好意思 is right.'), words: ['不好意思'] },
        { hz: '位', under: thing('bagpile', .85), lies: true, truth: '帮忙', words: ['位', '帮忙'] },
        { hz: '位', under: thing('thisone', .95), no: V('Giới thiệu một thầy giáo: 这位, đúng rồi.', 'Introducing a teacher: 这位, that is right.'), words: ['位'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '帮', under: thing('carrytwo', .95), no: V('Khiêng giúp một đầu túi: 帮 đúng rồi.', 'Carrying one end of the bag: 帮 is right.'), words: ['帮'] },
        { hz: '不好意思', under: thing('thisone', .95), lies: true, truth: '位', words: ['不好意思', '位'] },
        { hz: '不好意思', under: thing('askclock', .9), no: V('Mở lời hỏi giờ: 不好意思 đúng rồi.', 'Beginning to ask for the time: 不好意思 is right.'), words: ['不好意思'] },
      ] },
    ],
  })),
  ic_hear2: fourByEar({
    row: FAVOURS, calls: FAVOUR_CALLS, next: 'ic_say', name: GUEST, stand: () => {},
    label: V('Nghe lời nhờ vả', 'Listen to the favour'), button: V('Hình này', 'This picture'), next1: V('Đúng rồi! Nghe tiếp nhé.', 'Right! Listen again.'),
    say: V('Hỏi giờ, gọi người, giúp ai, hay giới thiệu ai? Nghe rồi chọn!', 'Asking the time, calling for help, helping, or introducing? Listen and choose!'),
    after: V('Bốn câu lịch sự, hiểu cả bốn!', 'Four polite lines, and you understood all four!'),
  }),
  ic_say: inside(halves(errands(host, {
    who: 'wukong', words: ['起来', '回去', '找', '不好意思', '帮忙'], whole: true, next: 'ic_ink2',
    after: V('Cả An An lẫn Bát Giới đều chạy tới. Lần đầu tiên có người giúp bác khuân vác!', 'Both An and Pigsy come running. For the first time somebody helps the porter!'),
    rounds: [
      { slots: [['请站', '别站'], ['起来', '回去']], want: ['请站', '起来'], about: ['起来', '起来'], line: lineOf('ho_stand_up'), does: riseAct, gag: riseGag, say: V('Bát Giới ngủ gật ở quầy. Đánh thức: XIN ĐỨNG DẬY!', 'Pigsy naps at the desk. Wake him: PLEASE STAND UP!'), said: V('Dậy rồi! Nhờ Bát Giới đi đón bà khách nào.', 'He is up! Now send him to fetch the guest.') },
      { slots: [['你', '我'], ['回去', '回来'], ['找她', '找他']], want: ['你', '回去', '找她'], about: ['回去', '回去', '找'], line: lineOf('ho_fetch_her'), does: fetchAct, gag: fetchGag, say: V('Bà khách còn ở phòng cũ. Bảo Bát Giới: BẠN QUAY VỀ ĐÓ TÌM CÔ ẤY!', 'The lady is still in her old room. Tell Pigsy: GO BACK AND FIND HER!'), said: V('Bà khách tới rồi! Còn chiếc túi cuối cùng, nặng quá.', 'The guest is here! One last bag, and it is so heavy.') },
      { slots: [['不好意思', '没关系'], ['请来', '别来'], ['帮忙', '睡觉']], want: ['不好意思', '请来', '帮忙'], about: ['不好意思', '帮忙', '帮忙'], line: lineOf('ho_sorry_help'), does: askAct, gag: askGag, say: V('Nhờ mọi người thật lịch sự: NGẠI QUÁ, XIN ĐẾN GIÚP MỘT TAY!', 'Ask everybody politely: EXCUSE ME, PLEASE COME AND HELP!') },
    ],
  }))),
  ic_ink2: inside(mend({
    who: 'tripitaka', words: ['不好意思', '帮忙', '帮', '位'], hide: true, next: 'ic_carry',
    get only() { return { 意: PARTS.意, 思: PARTS.思, 帮: PARTS.帮, ...gaps({ 忙: [3, 4, 5], 位: [2, 3, 4, 5, 6] }) }; },
    holes: [
      { hz: '不好意思', at: [0, 1, 2, 3], caption: V('ngại quá', 'excuse me'), line: '不好意思' },
      { hz: '请来帮忙', at: [2, 3], caption: V('đến giúp một tay', 'come and help'), line: lineOf('ho_come_help') },
      { hz: '我来帮你', at: 2, caption: V('mình giúp bạn', 'I’ll help you'), line: lineOf('ho_help_you') },
      { hz: '这位', at: 1, caption: V('vị này', 'this person'), line: lineOf('ho_my_teacher') },
    ],
    say: i => [
      V('Viết giấy nhờ giúp! Mở đầu: “NGẠI QUÁ”, đủ bốn chữ.', 'Write a note to ask for help! It begins with “EXCUSE ME”, all four characters.'),
      V('“Xin đến GIÚP MỘT TAY”: hai chữ.', '“Please come and HELP OUT”: two characters.'),
      V('“Để mình GIÚP bạn”: chỉ một chữ.', '“I’ll HELP you”: just one character.'),
      V('“VỊ này”: người đứng.', '“This PERSON”: somebody who stands.'),
    ][i],
    after: V('Tờ giấy nhờ giúp dán lên quầy, ai cũng đọc được!', 'The note hangs at the desk where everybody can read it!'),
  })),
  ic_carry: inside(assign({
    who: 'villager', name: V('Giấy của bác khuân vác', 'The porter’s note'), label: V('Đọc rồi chia việc', 'Read and share the work'), words: ['帮', '帮忙', '位'], next: 'ic_pig', spots: CARRIERS,
    say: V('Đọc xem tới lượt ai, rồi đi tới đó.', 'Read whose turn it is, then go there.'),
    after: V('An An và Bát Giới khiêng túi, còn bác khuân vác được ngồi!', 'An and Pigsy carry the bags, and the porter gets to sit!'),
    wishes: [
      { line: 'ho_an_carry', words: ['帮'], need: 'an', meant: V('Giấy viết 安安，请帮我拿包: nhờ An An GIÚP cầm túi.', 'The note says 安安，请帮我拿包: An is asked to HELP with the bag.'), win: () => { an(FROM[0], .1, { mood: 'cheer' }); show('trunk', FROM[0] + .8, .7, .6); }, said: V('An An ôm lấy một túi! Còn một túi nữa.', 'An takes one bag! There is one more.') },
      { line: 'ho_pig_help', words: ['帮忙'], need: 'pigsy', meant: V('Giấy viết 八戒，你也来帮忙: Bát Giới cũng tới GIÚP MỘT TAY.', 'The note says 八戒，你也来帮忙: Pigsy is to HELP too.'), win: () => { put('pigsy', FROM[1], .1, { mood: 'cheer' }); show('bagshut', FROM[1] + .85, .7, .6); }, said: V('Bát Giới vác túi thứ hai! Giờ tới bác khuân vác.', 'Pigsy takes the second one! Now for the porter.') },
      { line: 'ho_sit', words: ['位'], need: 'chair', meant: V('Giấy viết 这位先生，请坐: mời VỊ này NGỒI.', 'The note says 这位先生，请坐: this PERSON is asked to SIT.'), win: () => porter(FROM[2], .32, { sit: true, mood: 'cheer' }), said: V('', '') },
    ],
  })),
  ic_pig: inside(readable(lies({
    words: ['回来', '起来', '帮忙'], next: 'ic_sleep',
    say: V('Bát Giới kể lại chuyện hôm nay. Khớp hình = 对, không khớp = 不对!', 'Pigsy tells the story of the day. It fits = 对, it does not = 不对!'),
    after: V('Kể xong chuyện thì... có tiếng ngáy ở đâu thế nhỉ?', 'And as the story ends... who is snoring there?'),
    rounds: [
      { line: lineOf('ho_he_back'), honest: true, words: ['回来'], no: V('Quay lại quầy, nơi người nói đứng: 他回来了 là thật!', 'Back to the desk where the speaker is: 他回来了 is true!'), scene: () => show('backcome', 1.3, .1, .95) },
      { line: lineOf('ho_he_up'), honest: true, words: ['起来'], no: V('Rời ghế rồi: 他站起来了 là thật!', 'Out of the chair: 他站起来了 is true!'), scene: () => show('getup', 1.4, .1, 1) },
      { line: lineOf('ho_he_helps'), honest: false, words: ['帮忙'], no: V('Người ta đang ngủ khò, có 帮忙 gì đâu!', 'Fast asleep! Nobody is 帮忙 here!'), scene: () => show('asleep', 1.4, .1, 1) },
      { line: lineOf('ho_he_back'), honest: false, words: ['回来'], no: V('Người nói đang rời quầy về nhà: đó là 回去, không phải 回来!', 'The speaker leaves the desk for home: that is 回去, not 回来!'), scene: () => show('backgo', 1.3, .1, .95) },
    ],
  }))),
  ic_sleep: inside(halves(tell({
    who: 'villager', name: () => PORTER, line: () => 'ho_sleep', next: 'ic_end', watch: LONG,
    enter: () => { show('portersleep', 0, -2, 1); show('classphoto', 0, -4.1, 1.35); an(1.9, -2.5, { r: -.4 }); put('pigsy', -2, -2.5, { r: .4 }); it(3, -2.5, { r: -.4 }); place(4.8, .6); },
    text: () => V('Vừa trèo lên xe đẩy là bác ngủ ngay! Bác gối đầu lên một quyển vở học sinh. Trong vở rơi ra một tấm ảnh lớp: một hàng học trò, và một chỗ trống to đùng...', 'He climbs on the cart and is asleep at once! His pillow is a school exercise book. Out of it falls a class photo: a row of children, and one enormous blank space...'),
  }))),
  ic_end: inside({
    who: 'wukong', read: true, apart: true, next: 'ya_intro', watch: () => END_VIEW, card: () => wonCard(HOTEL_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('ia_intro') }],
    enter: () => { show('classphoto', 0, -2.9, 1); show('portersleep', -3.1, -3.2, .8); show('invites', .5, -1.6, .6); an(1.9, -2.4, { r: -.4 }); it(3, -2.5, { r: -.4 }); place(4.8, .4); tomorrow(...HOTEL_C); sfx.win(); },
    say: V('Lần đầu tiên có người khiêng hành lý giúp bác khuân vác! Nhưng ai mà to đến mức không vừa tấm ảnh lớp? Nghỉ ở làng rồi đi tìm nhé!', 'For the first time, somebody carried the porter’s luggage! But who is too big to fit into a class photo? Rest in the village, then find out!'),
  }),
};

for (const [steps, from] of [[ONE, 'ia_intro'], [TWO, 'ib_intro'], [THREE, 'ic_intro']] as const) onMeadow(steps, from, V('Khách sạn trên giá hành lý', 'The hotel in the luggage rack'));
