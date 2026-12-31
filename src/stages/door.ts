// A Door With Two Outsides (design/stage-20-plan.md): Stage 20, following Stage 19 in Land 2 (HSK 2).
// Chapter 20A traces the chalk threshold and follows 出来/出去 relative to the speaker.
// Chapter 20B restores the folded street with 进/进来/进去/里面/外面/后面/前面 and finds the missing handle.
// Chapter 20C swaps speakers behind the chalk door for 左/右/旁边/过来/过去, brings An aboard, and lights the hotel upstairs.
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
import { V, g, to, type Focus, type Step } from '../play/play';
import { put, shine, show, thing } from '../play/props';
import { halves } from '../play/text';
import { ROOM } from '../play/views';
import { clearCloth, scenery, type Guest } from '../world/picnic';
import { burst } from '../world/scene';
import { craft, gaps, impostor, lies, teach } from './feast';
import { at, beside } from './lost';
import { tell } from './picnic';
import { hears } from './shop';

/** The new words of the three chapters (20 HSK 2 entries). */
export const DOOR_A = ['门', '门口', '出门', '出', '出来', '出去'];
export const DOOR_B = ['进', '进来', '进去', '里面', '外面', '后面', '前面'];
export const DOOR_C = ['右', '右边', '左', '左边', '旁边', '过来', '过去'];

const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];
const AN = V('An An', 'An');
const MING = V('Tiểu Minh', 'Xiaoming');
const FOUR: Focus = { ...WIDE, y: 1.5, d: 12.4, tall: { y: .8, d: 21 } };
const LONG: Focus = { ...ROOM, y: 1.55, d: 9.2, tall: { y: .05, d: 14.5 } };
const END_VIEW: Focus = { ...ROOM, y: 1.6, d: 9.4, tall: { y: .15, d: 14.2 } };

/** At the chalk doorway on the bus flank in daylight. hotel: whether the upstairs luggage-rack hotel lights up. */
const doorway = (s: Step, hotel = false): Step => {
  const { enter } = s;
  return at('door')(Object.assign(s, { enter: () => { hour(.3); scenery.hotel = hotel; enter?.(); } }));
};
const it = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, { wears: 'new', ...more });
const an = (x: number, z: number, more: Partial<Guest> = {}): void => put('an', x, z, more);
const ming = (x: number, z: number, more: Partial<Guest> = {}): void => put('di', x, z, more);

interface Row { [id: string]: { x: number; is: Both; put: (x: number) => void } }
interface Call { need: string; words: string[]; short: string; full: string; meant: Both }
const fourByEar = (o: { row: Row; calls: Call[]; next: string; say: Both; after: Both; label: Both; button: Both; next1: Both; stand: () => void; who?: Step['who']; name?: () => Both; hotel?: boolean }): Step => {
  const lay = (): void => { clearCloth(); for (const s of Object.values(o.row)) s.put(s.x); o.stand(); };
  const s = byEar(craft, {
    who: o.who ?? 'villager', kind: 'T10', words: [...new Set(o.calls.flatMap(c => c.words))], from: [2.8, 4.8], folk: [], next: o.next, watch: FOUR,
    enter: lay, calm: lay,
    spots: Object.fromEntries(Object.entries(o.row).map(([k, { x }]): [string, Spot] => [k, { x, z: 1, y: 3.3, button: o.button }])),
    say: o.say, after: () => o.after,
    rounds: () => o.calls.map((c): Heard => ({ line: hears(c.short, c.full), need: c.need, words: c.words, win: () => sfx.good(), next: o.next1, wrong: id => bothIs(o.row[id].is, c.meant) })),
  });
  return doorway(readable(Object.assign(s, { label: o.label, name: o.name ?? (() => AN) })), o.hotel ?? false);
};
const bothIs = (a: Both, b: Both): Both => V(`${a.vi} ${b.vi}`, `${a.en} ${b.en}`);

// ---- Chapter 20A: The chalk threshold -------------------------------------------------------------------------------------------
const DOORS_ROW: Row = {
  chalk: { x: -4.2, put: x => show('chalkdoor', x, .1, .86), is: V('Khung cửa phấn trên thân xe: 门.', 'The chalk doorframe: 门.') },
  mat: { x: -1.4, put: x => show('doorway', x, .1, .88), is: V('Thềm cửa ra vào: 门口.', 'The doorway entrance: 门口.') },
  eight: { x: 1.4, put: x => show('goouteight', x, .1, .9), is: V('Đồng hồ tám giờ và mũi tên ra ngoài: 出门.', 'The 8:00 clock and outward arrow: 出门.') },
  school: { x: 4.2, put: x => show('schoolout', x, .1, .9), is: V('Rời khỏi cổng trường: 出.', 'Stepping out of school: 出.') },
};
const DOOR_CALLS: Call[] = [
  { need: 'chalk', words: ['门'], short: 'do_door_open', full: 'do_door_open_not', meant: V('An An nói 门开了: CÁNH CỬA mở rồi!', 'An said 门开了: the DOOR opened!') },
  { need: 'mat', words: ['门口'], short: 'do_at_doorway', full: 'do_at_doorway_not', meant: V('An An nói 我在门口: đang ở CỬA RA VÀO.', 'An said 我在门口: at the DOORWAY.') },
  { need: 'eight', words: ['出门'], short: 'do_out_at_8', full: 'do_out_at_8_not', meant: V('An An nói 八点出门: RA KHỎI NHÀ lúc tám giờ.', 'An said 八点出门: LEAVE THE HOUSE at eight.') },
];

const OUT_ROW: Row = {
  school: { x: -4.2, put: x => show('schoolout', x, .1, .9), is: V('Bước ra khỏi trường học: 出.', 'Stepping out of school: 出.') },
  come: { x: -1.4, put: x => show('callcomeout', x, .1, .9), is: V('Người gọi đứng ngoài, mũi tên hướng về phía họ: 出来.', 'Caller outside, arrow toward them: 出来.') },
  go: { x: 1.4, put: x => show('callgoout', x, .1, .9), is: V('Người gọi đứng trong, mũi tên đi xa họ: 出去.', 'Caller inside, arrow away from them: 出去.') },
  chalk: { x: 4.2, put: x => show('chalkdoor', x, .1, .84), is: V('Khung cửa phấn chưa mở: 门.', 'The closed chalk doorframe: 门.') },
};
const OUT_CALLS: Call[] = [
  { need: 'school', words: ['出'], short: 'do_out_school', full: 'do_out_school_not', meant: V('Tiểu Minh nói 他出了学校: bước RA khỏi trường.', 'Xiaoming said 他出了学校: stepped OUT of school.') },
  { need: 'come', words: ['出来'], short: 'do_come_out_here', full: 'do_come_out_not', meant: V('Người gọi ở bên ngoài: 你出来吧, ra ĐÂY!', 'Caller is outside: 你出来吧, come OUT here!') },
  { need: 'go', words: ['出去'], short: 'do_go_out', full: 'do_go_out_not', meant: V('Người gọi ở bên trong: 我们出去吧, đi ra NGOÀI!', 'Caller is inside: 我们出去吧, go OUT there!') },
];

const outAct = ([who, move, p]: string[], right: boolean): void => {
  clearCloth();
  if (move === '门') {
    put('pigsy', 0, .2, { mood: 'wave' });
    show('pigdoor', 1.45, .1, .86);
  } else {
    show(move === '出来' ? 'callcomeout' : 'callgoout', 1.35, .1, .9);
    if (who === '你') ming(-1.65, .25, { r: .4, mood: right ? 'cheer' : 'sad' });
    else an(-1.65, .25, { r: .4, mood: right ? 'cheer' : 'wave' });
  }
  if (p === '吗') burst(1.35, 1.3, .2, 16, GOLD);
  poof(right);
};
const comeOutGag = ([who, move, p]: string[]): Both => {
  if (move === '门') return V(`${who}门${p}: Bát Giới nhấc luôn khung cửa phấn 门 chạy theo! Phải gọi 出来: đi ra đây.`, `${who}门${p}: Pigsy picks up the chalk doorframe 门 and carries it along! Call 出来: come out here.`);
  if (who === '他') return V(`他出来${p}: “Anh ấy ra đây.” Lần này gọi thẳng BẠN kia: 你!`, `他出来${p}: “He comes out.” This time call directly to YOU: 你!`);
  return V('你出来吗: Nghe như đang hỏi lại! Rủ nhẹ bằng 吧.', '你出来吗: Sounds like a question! Gently invite with 吧.');
};
const goOutGag = ([who, move, p]: string[]): Both => {
  if (move === '出来') return V(`${who}出来${p}: Người gọi đang ở trong xe rồi! 出来 lại kéo ngược về phía họ. Phải dùng 出去!`, `${who}出来${p}: The caller is indoors now! 出来 pulls back toward them. Use 出去!`);
  if (who === '他们') return V(`他们出去${p}: “Họ ra ngoài.” Mình đi cùng cơ mà: 我们!`, `他们出去${p}: “They go out.” We are going together: 我们!`);
  return V('我们出去吗: Lại thành câu hỏi rồi! Dùng 吧 để rủ.', '我们出去吗: Turned into a question! Use 吧 to invite.');
};

const ONE: Record<string, Step> = {
  oa_intro: doorway(halves(tell({
    who: 'villager', name: () => MING, line: () => 'do_come_out_here', next: 'oa_teach1', watch: LONG,
    enter: () => { fresh(); show('chalkdoor', 0, -3.1, .96); ming(-1.7, -2.5, { r: .45, mood: 'wave' }); an(1.7, -2.5, { r: -.45, mood: 'wave' }); it(-2.9, -2.6, { r: .4 }); place(4.8, .6); },
    text: () => V(`Tiểu Minh thấy An An qua ô kính. Mở cửa, phía trước là một con phố khác. Cô bé mở cửa, lại thấy bên trong xe buýt! Cả hai cùng hô: “你出来吧!”`, `Xiaoming sees An through the glass. He opens the door and finds another street. She opens it and finds inside the bus! Both shout: “你出来吧!”`),
  }))),
  oa_teach1: doorway(teach({
    who: 'sandy', next: 'oa_signs1',
    list: [
      { ch: '门', word: '门', say: V('Hai cánh cửa khép mở thành khung: 门, cánh cửa!', 'Two leaves inside a frame: 门, a door!'), does: () => { clearCloth(); show('chalkdoor', 0, -2, .95); shine(); } },
      { ch: '口', word: '门口', say: V('门 cửa + 口 miệng: 门口, ngay chỗ cửa ra vào!', '门 door + 口 opening: 门口, the doorway!'), does: () => { clearCloth(); show('doorway', 0, -2, .95); shine(); } },
      { ch: '出', word: '出门', say: V('Bước chân 出 ra ngoài 门: 出门, ra khỏi nhà!', 'Stepping 出 past 门: 出门, leaving the house!'), does: () => { clearCloth(); show('goouteight', 0, -2, .95); shine(); } },
    ],
    after: V('门 là cửa, 门口 là cửa ra vào, 出门 là ra ngoài!', '门 is door, 门口 is doorway, 出门 is to go out!'),
  })),
  oa_signs1: doorway(impostor({
    who: 'sandy', words: ['门', '门口', '出门'], next: 'oa_hear1',
    say: V('Đọc biển quanh khung cửa phấn. Có một tấm dán nhầm chỗ! Tấm nào?', 'Read the labels around the chalk doorway. One sign is wrong! Which one?'),
    after: V('Rõ rồi! Giờ nghe An An gọi từ bên kia cửa.', 'All clear! Now listen to An calling from the doorway.'),
    rounds: [
      { said: V('Đúng! Đồng hồ 8:00 bước ra cửa là 出门. Thêm lượt nữa.', 'Right! Stepping out at 8:00 is 出门. Once more.'), stands: [
        { hz: '门', under: thing('chalkdoor', .84), no: V('Khung cửa phấn: 门 đúng rồi.', 'The chalk doorframe: 门 is right.'), words: ['门'] },
        { hz: '门口', under: thing('goouteight', .86), lies: true, truth: '出门', words: ['门口', '出门'] },
        { hz: '门口', under: thing('doorway', .84), no: V('Thềm cửa ra vào: 门口 đúng rồi.', 'The doorway step: 门口 is right.'), words: ['门口'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '出门', under: thing('goouteight', .86), no: V('Tám giờ ra khỏi nhà: 出门 đúng rồi.', 'Leaving at eight: 出门 is right.'), words: ['出门'] },
        { hz: '门', under: thing('doorway', .84), no: V('Lối ra vào: 门口 cũng là 门.', 'The door opening: 门 fits here.'), words: ['门'] },
        { hz: '出门', under: thing('chalkdoor', .84), lies: true, truth: '门', words: ['出门', '门'] },
      ] },
    ],
  })),
  oa_hear1: fourByEar({
    row: DOORS_ROW, calls: DOOR_CALLS, next: 'oa_ink1',
    stand: () => an(0, -2.6, { mood: 'wave' }),
    label: V('Nghe rồi chọn đúng cửa', 'Listen and match the door'),
    button: V('Cái này', 'This one'),
    next1: V('Đúng rồi! Nghe tiếp nhé.', 'Right! Listen again.'),
    say: V('Nét phấn dần mờ! Nghe kỹ câu nói của An An rồi chọn đúng hình.', 'The chalk fades! Listen to An and pick the matching doorway.'),
    after: V('Bạn nhận ra cả cánh cửa, lối vào lẫn giờ 出门!', 'You matched the door, the doorway, and leaving at eight!'),
  }),
  oa_ink1: doorway(mend({
    who: 'tripitaka', words: ['门', '门口', '出门'], trace: true, hide: true, next: 'oa_teach2',
    get only() { return gaps({ 门: [1, 2], 出: [2, 3, 4] }); },
    holes: [
      { hz: '门开了', at: 0, caption: V('cửa mở rồi', 'door opened'), line: '门' },
      { hz: '门口', at: 1, caption: V('cửa ra vào', 'doorway'), line: '门口' },
      { hz: '出门', at: 0, caption: V('ra ngoài', 'go out'), line: '出门' },
    ],
    say: i => [
      V('Nét phấn mờ rồi! Vẽ lại chữ 门.', 'The chalk faded! Trace and rewrite 门.'),
      V('“Cửa ra vào”: chữ 口 sau 门.', '“Doorway”: write 口 after 门.'),
      V('“Ra khỏi nhà”: chữ 出 trước 门.', '“Go out”: write 出 before 门.'),
    ][i],
    after: V('Khung cửa phấn sáng rõ trở lại! Giờ xem 来 và 去 theo người nói.', 'The chalk frame glows clear! Now watch 来 and 去 follow the speaker.'),
  })),
  oa_teach2: doorway(teach({
    who: 'tripitaka', next: 'oa_signs2',
    list: [
      { ch: '出', word: '出', say: V('Bước ra khỏi nơi nào đó: 出!', 'Stepping out of a place: 出!'), does: () => { clearCloth(); show('schoolout', 0, -2, .92); shine(); } },
      { ch: '来', word: '出来', say: V('Người gọi đứng NGOÀI: ra ĐÂY về phía mình là 出来!', 'Caller stands OUTSIDE: toward them is 出来!'), does: () => { clearCloth(); show('callcomeout', 0, -2, .95); shine(); } },
      { ch: '去', word: '出去', say: V('Người gọi đứng TRONG: đi ra NGOÀI xa mình là 出去!', 'Caller stands INSIDE: away from them is 出去!'), does: () => { clearCloth(); show('callgoout', 0, -2, .95); shine(); } },
    ],
    after: V('Nhớ lấy vị trí người gọi! Về phía họ là 来, rời xa họ là 去.', 'Watch where the speaker stands! Toward them is 来, away is 去.'),
  })),
  oa_signs2: doorway(impostor({
    who: 'sandy', words: ['出', '出来', '出去'], next: 'oa_hear2',
    say: V('Đọc ba mũi tên hướng ra cửa. Tấm nào ngược chiều người gọi?', 'Read the three outward arrows. Which sign disagrees with the speaker?'),
    after: V('Chuẩn rồi! Giờ nghe xem người gọi đứng ở trong hay ngoài.', 'Spot on! Now listen for whether the caller is inside or outside.'),
    rounds: [
      { said: V('Đúng! Người gọi đang ở trong xe, mũi tên đi ra xa họ là 出去. Thêm lượt nữa.', 'Right! Caller is indoors, arrow goes away: 出去. Once more.'), stands: [
        { hz: '出', under: thing('schoolout', .86), no: V('Rời khỏi trường: 出 đúng rồi.', 'Out of school: 出 is right.'), words: ['出'] },
        { hz: '出来', under: thing('callgoout', .88), lies: true, truth: '出去', words: ['出来', '出去'] },
        { hz: '出来', under: thing('callcomeout', .88), no: V('Mũi tên hướng về người gọi ở ngoài: 出来 đúng rồi.', 'Arrow points to the caller outside: 出来 is right.'), words: ['出来'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '出去', under: thing('callgoout', .88), no: V('Mũi tên đi xa người gọi ở trong: 出去 đúng rồi.', 'Arrow leads away from caller inside: 出去 is right.'), words: ['出去'] },
        { hz: '出去', under: thing('callcomeout', .88), lies: true, truth: '出来', words: ['出去', '出来'] },
        { hz: '出', under: thing('schoolout', .86), no: V('Bước ra ngoài trường: 出 đúng rồi.', 'Leaving school: 出 is right.'), words: ['出'] },
      ] },
    ],
  })),
  oa_hear2: fourByEar({
    row: OUT_ROW, calls: OUT_CALLS, next: 'oa_say',
    who: 'villager', name: () => MING,
    stand: () => ming(0, -2.6, { mood: 'wave' }),
    label: V('Nghe rồi đi đúng hướng', 'Listen and follow the voice'),
    button: V('Hướng này', 'This way'),
    next1: V('Đúng hướng rồi! Nghe tiếp.', 'Right way! Listen again.'),
    say: V('Nghe kỹ Tiểu Minh gọi từ trong hay ngoài xe rồi chọn đúng hình!', 'Listen whether Xiaoming calls from inside or outside!'),
    after: V('Bạn đã phân biệt được 出来 và 出去 rồi!', 'You told 出来 and 出去 apart!'),
  }),
  oa_say: doorway(errands(beside(() => it(-2.6, .4, { r: .4 })), {
    who: 'wukong', words: ['你', '我们', '出来', '出去', '吧'], whole: true, next: 'oa_ink2',
    after: V('Khung cửa phấn ở yên một chỗ! Cả hai bên hiểu nhau rồi.', 'The chalk doorframe stays put! Both sides understand each other.'),
    rounds: [
      { slots: [['你', '他'], ['出来', '门'], ['吧', '吗']], want: ['你', '出来', '吧'], about: ['你', '出来', '吧'], line: lineOf('do_come_out_here'), does: outAct, gag: comeOutGag, say: V('Người gọi đứng NGOÀI vỉa hè. Gọi bạn ra đây: BẠN RA ĐÂY ĐI!', 'Caller is OUTSIDE on the pavement. Call out: COME OUT HERE!'), said: V('Đổi chỗ! Người gọi đã bước vào TRONG xe rồi.', 'Second pass! Now the caller moved INDOORS.') },
      { slots: [['我们', '他们'], ['出去', '出来'], ['吧', '吗']], want: ['我们', '出去', '吧'], about: ['我们', '出去', '吧'], line: lineOf('do_go_out'), does: outAct, gag: goOutGag, say: V('Lượt hai: người gọi ở TRONG, muốn ra ngoài. Nói: CHÚNG MÌNH RA NGOÀI THÔI!', 'Second pass: caller is INDOORS, heading out. Say: LET’S GO OUT!') },
    ],
  })),
  oa_ink2: doorway(mend({
    who: 'tripitaka', words: ['出', '出来', '出去'], hide: true, next: 'oa_pig',
    get only() { return gaps({ 出: [2, 3, 4], 来: [4, 5, 6], 去: [2, 3, 4] }); },
    holes: [
      { hz: '他出了学校', at: 1, caption: V('ra khỏi trường', 'left school'), line: '出' },
      { hz: '你出来吧', at: 2, caption: V('ra đây đi', 'come out'), line: '出来' },
      { hz: '我们出去吧', at: 3, caption: V('đi ra ngoài', 'go out'), line: '出去' },
    ],
    say: i => [
      V('Viết lại từ trí nhớ! “Ra khỏi trường”: 出.', 'From memory! “Out of school”: 出.'),
      V('Hướng về người gọi “ra đây”: 来 trong 出来.', 'Toward the caller “come out”: 来 of 出来.'),
      V('Rời xa người gọi “ra ngoài”: 去 trong 出去.', 'Away from caller “go out”: 去 of 出去.'),
    ][i],
    after: V('Cả ba chữ sáng rực trên khung cửa!', 'All three glow bright on the chalk frame!'),
  })),
  oa_pig: doorway(readable(lies({
    words: ['门', '门口', '出门', '出来', '出去'], next: 'oa_end',
    say: V('Bát Giới đứng kiểm tra chiều ra vào bên cửa. Khớp = 对, ngược = 不对!', 'Pigsy checks who moves toward or away from the voice. Match = 对, mismatch = 不对!'),
    after: V('Vạch phấn ở yên dưới chân cửa! Mai đi vào tìm tay nắm bị mất.', 'The chalk outline stays put! Next we step inside to look for the missing handle.'),
    rounds: [
      { line: lineOf('do_door_open'), honest: true, words: ['门'], no: V('Cánh cửa mở ra rồi: 门开了 đúng thật!', 'The door opened: 门开了 is true!'), scene: () => show('doorway', 1.3, .1, .86) },
      { line: lineOf('do_come_out_here'), honest: false, words: ['出来', '出去'], no: V('Người gọi đang đứng trong xe, mũi tên đi ra xa — đó là 出去, không phải 出来!', 'Caller is inside and the arrow goes away — that is 出去, not 出来!'), scene: () => show('callgoout', 1.3, .1, .9) },
      { line: lineOf('do_go_out'), honest: true, words: ['出去'], no: V('Rời xa người gọi đi ra ngoài: 我们出去吧 đúng thật!', 'Moving away from the speaker: 我们出去吧 is true!'), scene: () => show('callgoout', 1.3, .1, .9) },
      { line: lineOf('do_out_at_8'), honest: false, words: ['出门'], no: V('Đồng hồ này là đứng yên ở cửa thôi, chưa ra ngoài!', 'That is just waiting by the mat, not leaving at eight!'), scene: () => show('doorway', 1.3, .1, .86) },
    ],
  }))),
  oa_end: doorway({
    who: 'wukong', read: true, apart: true, next: 'ob_intro', watch: () => END_VIEW, card: () => wonCard(DOOR_A, g),
    enter: () => { show('chalkdoor', 0, -3.0, .92); ming(-1.8, -2.5, { r: .4, mood: 'cheer' }); an(1.8, -2.5, { r: -.4, mood: 'cheer' }); it(-2.9, -2.5, { r: .4 }); place(4.8, .4); tomorrow(...DOOR_A); sfx.win(); },
    say: V('Đường phấn ở yên rồi! Nghỉ ở làng hay bước vào trong cửa cùng An An nhé.', 'The chalk outline stays put! Rest in the village or step inside with An next.'),
  }),
};

// ---- Chapter 20B: Who is inside? ------------------------------------------------------------------------------------------------
const IN_ROW: Row = {
  invite: { x: -4.2, put: x => show('doorinvite', x, .1, .88), is: V('Cánh cửa mở mời vào: 请进.', 'The door open inviting inside: 请进.') },
  comein: { x: -1.4, put: x => show('callcomein', x, .1, .9), is: V('Người gọi ở TRONG, mũi tên đi vào phía họ: 进来.', 'Caller INSIDE, arrow coming in: 进来.') },
  goin: { x: 1.4, put: x => show('callgoin', x, .1, .9), is: V('Người gọi ở NGOÀI, mũi tên đi vào xa họ: 进去.', 'Caller OUTSIDE, arrow going in: 进去.') },
  bookin: { x: 4.2, put: x => show('bookin', x, .1, .9), is: V('Quyển sách nằm bên trong hộp: 里面.', 'The book inside the crate: 里面.') },
};
const IN_CALLS: Call[] = [
  { need: 'invite', words: ['进'], short: 'do_please_in', full: 'do_please_in_not', meant: V('An An nói 请进: mời VÀO!', 'An said 请进: please ENTER!') },
  { need: 'comein', words: ['进来'], short: 'do_come_in', full: 'do_come_in_not', meant: V('Người gọi ở trong: 你进来吧, vào ĐÂY!', 'Caller is inside: 你进来吧, come IN here!') },
  { need: 'goin', words: ['进去'], short: 'do_went_in', full: 'do_went_in_not', meant: V('Người gọi ở ngoài: 他进去了, đi VÀO trong!', 'Caller is outside: 他进去了, he went IN!') },
  { need: 'bookin', words: ['里面'], short: 'do_book_in', full: 'do_book_in_not', meant: V('Sách ở BÊN TRONG: 书在里面!', 'The book is INSIDE: 书在里面!') },
];

const PLACE_ROW: Row = {
  out: { x: -4.2, put: x => show('standout', x, .1, .9), is: V('Đứng bên ngoài cửa: 外面.', 'Standing outside the door: 外面.') },
  behind: { x: -1.4, put: x => show('carbehind', x, .1, .9), is: V('Xe nằm phía sau trường: 后面.', 'Car behind the school: 后面.') },
  front: { x: 1.4, put: x => show('stopfront', x, .1, .9), is: V('Đứng phía trước bến xe: 前面.', 'Standing in front of the stop: 前面.') },
  inside: { x: 4.2, put: x => show('bookin', x, .1, .9), is: V('Đồ nằm bên trong hộp: 里面.', 'Book inside the crate: 里面.') },
};
const PLACE_CALLS: Call[] = [
  { need: 'out', words: ['外面'], short: 'do_outside', full: 'do_outside_not', meant: V('An An nói 我在外面: đang ở BÊN NGOÀI.', 'An said 我在外面: I am OUTSIDE.') },
  { need: 'behind', words: ['后面'], short: 'do_car_behind', full: 'do_car_behind_not', meant: V('Xe ở phía SAU trường: 车在学校后面!', 'Car is BEHIND the school: 车在学校后面!') },
  { need: 'front', words: ['前面'], short: 'do_stop_front', full: 'do_stop_front_not', meant: V('Ở phía TRƯỚC bến xe: 在车站前面!', 'IN FRONT of the stop: 在车站前面!') },
];

const insideAct = ([who, where, side]: string[], right: boolean): void => {
  clearCloth();
  show(side === '里面' ? 'bookin' : 'standout', 1.35, .1, .9);
  an(-1.65, .25, { r: .4, mood: right ? 'cheer' : 'sad' });
  if (who === '他') ming(-2.8, .25, { r: .5 });
  poof(right);
};
const insideGag = ([who, where, side]: string[]): Both => {
  if (who === '他') return V(`他${where}${side}: đang chỉ chỗ của MÌNH mà: 我!`, `他${where}${side}: saying where I am myself: 我!`);
  if (where === '不在门') return V(`我不在门${side}: phủ định mất rồi! An An đang Ở trong cửa.`, `我不在门${side}: that negates it! An IS inside the door.`);
  return V('我在门外面: đứng nhầm phía ngoài rồi! Trong là 里面.', '我在门外面: wrong side — that is outside! Inside is 里面.');
};
const comeInAct = ([who, move, p]: string[], right: boolean): void => {
  clearCloth();
  show(move === '进来' ? 'callcomein' : 'callgoin', 1.35, .1, .9);
  if (who === '你') ming(-1.65, .25, { r: .4, mood: right ? 'cheer' : 'wave' });
  else put('pigsy', -1.65, .25, { r: .4, mood: 'wave' });
  poof(right);
};
const comeInGag = ([who, move, p]: string[]): Both => {
  if (move === '进去') return V(`${who}进去${p}: người gọi đang đứng TRONG cửa! Về phía mình là 进来.`, `${who}进去${p}: caller is INSIDE! Toward the caller is 进来.`);
  if (who === '他') return V(`他进来${p}: đang gọi thẳng BẠN cơ mà: 你!`, `他进来${p}: speaking straight to YOU: 你!`);
  return V('你进来吗: lại thành câu hỏi rồi! Mời nhẹ bằng 吧.', '你进来吗: sounds like a question! Invite with 吧.');
};
const behindAct = ([what, placeWord, side]: string[], right: boolean): void => {
  clearCloth();
  show(side === '后面' ? 'carbehind' : 'stopfront', 1.35, .1, .9);
  show(right ? 'doorhandle' : 'doorflipped', -1.65, .1, .84);
  poof(right);
};
const behindGag = ([what, placeWord, side]: string[]): Both => {
  if (what === '书') return V(`书${placeWord}${side}: quyển sách không đỗ sau trường đâu, XE mới đỗ sau trường: 车!`, `书${placeWord}${side}: the book isn’t parked behind school — the CAR is: 车!`);
  if (placeWord === '在车站') return V(`车在车站${side}: An An ghi sau TRƯỜNG HỌC cơ: 在学校.`, `车在车站${side}: An’s note says behind the SCHOOL: 在学校.`);
  return V('车在学校前面: xoay cửa ngược mất rồi! Phía sau là 后面.', '车在学校前面: wrong face of the door! Behind is 后面.');
};

const TWO: Record<string, Step> = {
  ob_intro: doorway(halves(tell({
    who: 'villager', name: () => AN, line: () => 'do_inside_door', next: 'ob_teach1', watch: LONG,
    enter: () => { fresh(); show('doorinvite', 0, -3.1, .94); an(-1.7, -2.5, { r: .4, mood: 'wave' }); ming(1.7, -2.5, { r: -.4, mood: 'wave' }); it(2.9, -2.6, { r: -.4 }); place(4.8, .6); },
    text: () => V('An An gọi từ bên kia: “我在门里面!” Đọc mẩu giấy để đặt đồ học tập trước và sau cửa — rồi đứng chỗ cô bé mới thấy tay nắm bị mất!', 'An calls from the other side: “我在门里面!” Follow her notes to place her things in front and behind the door — and spot the missing handle from her side!'),
  }))),
  ob_teach1: doorway(teach({
    who: 'sandy', next: 'ob_signs1',
    list: [
      { ch: '进', word: '进', say: V('辶 bước đi + 井: bước qua ngưỡng cửa, 进 là VÀO!', '辶 walking + 井: step over the threshold, 进 means ENTER!'), does: () => { clearCloth(); show('doorinvite', 0, -2, .92); shine(); } },
      { ch: '来', word: '进来', say: V('Người gọi đứng TRONG: mời vào ĐÂY là 进来!', 'Caller stands INSIDE: come IN toward them is 进来!'), does: () => { clearCloth(); show('callcomein', 0, -2, .95); shine(); } },
      { ch: '去', word: '进去', say: V('Người gọi đứng NGOÀI: bước VÀO xa họ là 进去!', 'Caller stands OUTSIDE: go IN away from them is 进去!'), does: () => { clearCloth(); show('callgoin', 0, -2, .95); shine(); } },
      { ch: '面', word: '里面', only: PARTS.面, say: V('里 + 面: bên trong một căn phòng hay chiếc hộp là 里面!', '里 + 面: INSIDE a room or box is 里面!'), does: () => { clearCloth(); show('bookin', 0, -2, .95); shine(); } },
    ],
    after: V('进 là vào, 进来 là vào đây, 进去 là đi vào trong, 里面 là bên trong!', '进 is enter, 进来 come in, 进去 go in, 里面 inside!'),
  })),
  ob_signs1: doorway(impostor({
    who: 'sandy', words: ['进', '进来', '进去', '里面'], next: 'ob_hear1',
    say: V('Đọc bốn bảng bên trong cửa. Tấm nào dán sai hướng?', 'Read the labels inside the doorway. Which sign points the wrong way?'),
    after: V('Tốt lắm! Giờ ẩn người gọi đi, chỉ còn tiếng vọng từ bên trong.', 'Great! Now hide the caller and follow only the voice.'),
    rounds: [
      { said: V('Đúng! Quyển sách nằm trong hộp là 里面. Thêm lượt nữa.', 'Right! The book inside the box is 里面. Once more.'), stands: [
        { hz: '进', under: thing('doorinvite', .84), no: V('Mũi tên mời bước vào cửa: 进 đúng rồi.', 'Inviting through the door: 进 is right.'), words: ['进'] },
        { hz: '进来', under: thing('callgoin', .88), lies: true, truth: '进去', words: ['进来', '进去'] },
        { hz: '里面', under: thing('bookin', .86), no: V('Sách nằm trong hộp: 里面 đúng rồi.', 'Book in the box: 里面 is right.'), words: ['里面'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '进去', under: thing('callgoin', .88), no: V('Mũi tên đi vào xa người gọi: 进去 đúng rồi.', 'Going in away from caller: 进去 is right.'), words: ['进去'] },
        { hz: '进来', under: thing('callcomein', .88), no: V('Mũi tên vào phía người gọi: 进来 đúng rồi.', 'Coming in toward caller: 进来 is right.'), words: ['进来'] },
        { hz: '里面', under: thing('standout', .86), lies: true, truth: '外面', words: ['里面'] },
      ] },
    ],
  })),
  ob_hear1: fourByEar({
    row: IN_ROW, calls: IN_CALLS, next: 'ob_ink1',
    stand: () => an(0, -2.6, { mood: 'wave' }),
    label: V('Nghe rồi tìm phía trong', 'Listen and find the inside'),
    button: V('Cái này', 'This one'),
    next1: V('Đúng rồi! Nghe tiếp nhé.', 'Right! Listen again.'),
    say: V('Nghe tiếng An An gọi rồi chọn đúng hình phía trong cửa!', 'Hear An’s line and pick the matching scene inside!'),
    after: V('Bạn nghe rõ cả 请进, 进来, 进去 và 里面!', 'You matched 请进, 进来, 进去 and 里面!'),
  }),
  ob_ink1: doorway(mend({
    who: 'tripitaka', words: ['进', '进来', '进去', '里面'], trace: true, hide: true, next: 'ob_teach2',
    get only() { return { 面: PARTS.面, ...gaps({ 进: [4, 5, 6] }) }; },
    holes: [
      { hz: '请进', at: 1, caption: V('mời vào', 'please enter'), line: '进' },
      { hz: '进来吧', at: 1, caption: V('vào đây đi', 'come in'), line: '进来' },
      { hz: '进去了', at: 1, caption: V('đi vào rồi', 'went in'), line: '进去' },
      { hz: '里面', at: 1, caption: V('bên trong', 'inside'), line: '里面' },
    ],
    say: i => [
      V('“Mời vào”: viết chữ 进!', '“Please enter”: write 进!'),
      V('“Vào đây”: chữ 来 trong 进来.', '“Come in”: 来 of 进来.'),
      V('“Đi vào”: chữ 去 trong 进去.', '“Go in”: 去 of 进去.'),
      V('“Bên trong”: ô cửa trong chữ 面.', '“Inside”: the inner window of 面.'),
    ][i],
    after: V('Bốn chữ sáng lên rồi! Giờ xem mặt ngoài, trước và sau của cánh cửa.', 'All four glow! Now check outside, front, and behind the door.'),
  })),
  ob_teach2: doorway(teach({
    who: 'tripitaka', next: 'ob_signs2',
    list: [
      { ch: '外', word: '外面', say: V('外 + 面: BÊN NGOÀI cánh cửa là 外面!', '外 + 面: OUTSIDE the door is 外面!'), does: () => { clearCloth(); show('standout', 0, -2, .95); shine(); } },
      { ch: '后', word: '后面', say: V('后 + 面: PHÍA SAU tòa nhà là 后面!', '后 + 面: BEHIND the building is 后面!'), does: () => { clearCloth(); show('carbehind', 0, -2, .95); shine(); } },
      { ch: '前', word: '前面', only: PARTS.前, say: V('前 + 面: PHÍA TRƯỚC bến xe là 前面!', '前 + 面: IN FRONT of the stop is 前面!'), does: () => { clearCloth(); show('stopfront', 0, -2, .95); shine(); } },
    ],
    after: V('外面 là bên ngoài, 后面 là phía sau, 前面 là phía trước!', '外面 is outside, 后面 is behind, 前面 is in front!'),
  })),
  ob_signs2: doorway(impostor({
    who: 'sandy', words: ['外面', '后面', '前面'], next: 'ob_hear2',
    say: V('Lật cánh cửa lại kiểm tra mặt 前 và 后. Tấm biển nào dán nhầm?', 'Turn the door around to check front 前 and back 后. Which sign is wrong?'),
    after: V('Đúng hết! Giờ nghe xem đồ đạc nằm bên ngoài, phía trước hay phía sau.', 'All right! Now listen for outside, front, and behind.'),
    rounds: [
      { said: V('Đúng! Xe nằm ở sau trường là 后面. Thêm lượt nữa.', 'Right! The car is behind school: 后面. Once more.'), stands: [
        { hz: '外面', under: thing('standout', .86), no: V('Đứng ngoài cửa: 外面 đúng rồi.', 'Standing outside: 外面 is right.'), words: ['外面'] },
        { hz: '前面', under: thing('carbehind', .88), lies: true, truth: '后面', words: ['前面', '后面'] },
        { hz: '前面', under: thing('stopfront', .86), no: V('Đứng trước bến xe: 前面 đúng rồi.', 'In front of stop: 前面 is right.'), words: ['前面'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '后面', under: thing('carbehind', .88), no: V('Xe sau trường: 后面 đúng rồi.', 'Car behind school: 后面 is right.'), words: ['后面'] },
        { hz: '外面', under: thing('bookin', .86), lies: true, truth: '里面', words: ['外面'] },
        { hz: '前面', under: thing('stopfront', .86), no: V('Đứng trước biển: 前面 đúng rồi.', 'In front of sign: 前面 is right.'), words: ['前面'] },
      ] },
    ],
  })),
  ob_hear2: fourByEar({
    row: PLACE_ROW, calls: PLACE_CALLS, next: 'ob_say',
    stand: () => {},
    label: V('Nghe rồi đặt đúng mặt cửa', 'Listen and place by the door'),
    button: V('Chỗ này', 'This one'),
    next1: V('Đúng rồi! Nghe tiếp nhé.', 'Right! Listen again.'),
    say: V('Lượt hai: ẩn người gọi rồi nghe xem bên ngoài, phía trước hay phía sau!', 'Second pass: listen for outside, behind, or in front!'),
    after: V('Tìm thấy chiếc tay nắm vàng rồi! Nó nằm ở mặt cửa bên An An.', 'Found the brass handle! It sits on An’s side of the door.'),
  }),
  ob_say: doorway(errands(beside(() => it(-2.6, .4, { r: .4 })), {
    who: 'wukong', words: ['我', '门', '里面', '你', '进来', '吧', '车', '学校', '后面'], whole: true, next: 'ob_ink2',
    after: V('Mọi món đồ đều nằm đúng trước và sau cánh cửa!', 'Every item sits in front of or behind the right side of the door!'),
    rounds: [
      { slots: [['我', '他'], ['在门', '不在门'], ['里面', '外面']], want: ['我', '在门', '里面'], about: ['我', '门', '里面'], line: lineOf('do_inside_door'), does: insideAct, gag: insideGag, say: V('Báo với Tiểu Minh: MÌNH Ở PHÍA TRONG CỬA!', 'Tell Xiaoming: I AM INSIDE THE DOOR!'), said: V('Nghe rõ rồi! Giờ gọi bạn ấy bước vào.', 'Loud and clear! Now invite him in.') },
      { slots: [['你', '他'], ['进来', '进去'], ['吧', '吗']], want: ['你', '进来', '吧'], about: ['你', '进来', '吧'], line: lineOf('do_come_in'), does: comeInAct, gag: comeInGag, say: V('Bạn đứng trong cửa rồi. Gọi: BẠN VÀO ĐÂY ĐI!', 'You are inside the door. Call: COME IN HERE!'), said: V('Tốt! Xoay cửa kiểm tra vị trí chiếc xe.', 'Nice! Check the flipped door for the car.') },
      { slots: [['车', '书'], ['在学校', '在车站'], ['后面', '前面']], want: ['车', '在学校', '后面'], about: ['车', '学校', '后面'], line: lineOf('do_car_behind'), does: behindAct, gag: behindGag, say: V('Đọc giấy của An An: XE Ở PHÍA SAU TRƯỜNG HỌC!', 'Read An’s note: THE CAR IS BEHIND THE SCHOOL!') },
    ],
  })),
  ob_ink2: doorway(mend({
    who: 'tripitaka', words: ['外面', '后面', '前面'], hide: true, next: 'ob_pig',
    get only() { return { 前: PARTS.前, ...gaps({ 外: [2, 3, 4], 后: [3, 4, 5] }) }; },
    holes: [
      { hz: '外面', at: 0, caption: V('bên ngoài', 'outside'), line: '外面' },
      { hz: '后面', at: 0, caption: V('phía sau', 'behind'), line: '后面' },
      { hz: '前面', at: 0, caption: V('phía trước', 'in front'), line: '前面' },
    ],
    say: i => [
      V('“Bên ngoài”: viết 外 trong 外面.', '“Outside”: write 外 of 外面.'),
      V('“Phía sau”: viết 后 trong 后面.', '“Behind”: write 后 of 后面.'),
      V('“Phía trước”: phần 月 của 前.', '“In front”: the 月 part of 前.'),
    ][i],
    after: V('Cả ba chữ đã hiện rõ trên hai mặt cánh cửa!', 'All three glow clear on both faces of the door!'),
  })),
  ob_pig: doorway(readable(lies({
    words: ['里面', '外面', '后面', '前面', '进来', '进去'], next: 'ob_end',
    say: V('Lượt hai: kiểm tra cửa đã xoay mặt. Đúng = 对, sai = 不对!', 'Second pass: check the turned door. Match = 对, mismatch = 不对!'),
    after: V('Đứng về phía An An, tay nắm vàng đã lộ ra sáng choang!', 'Standing on An’s side, the brass handle shines right out!'),
    rounds: [
      { line: lineOf('do_book_in'), honest: true, words: ['里面'], no: V('Quyển sách nằm gọn trong hộp: 书在里面 đúng thật!', 'The book is inside the box: 书在里面 is true!'), scene: () => show('bookin', 1.3, .1, .9) },
      { line: lineOf('do_car_behind'), honest: false, words: ['后面', '前面'], no: V('Người đang đứng phía trước bến xe, không phải xe sau trường!', 'Standing in front of the stop, not a car behind school!'), scene: () => show('stopfront', 1.3, .1, .9) },
      { line: lineOf('do_outside'), honest: true, words: ['外面'], no: V('Đang đứng ngoài cửa: 我在外面 đúng thật!', 'Standing outside: 我在外面 is true!'), scene: () => show('standout', 1.3, .1, .9) },
      { line: lineOf('do_come_in'), honest: false, words: ['进来', '进去'], no: V('Người gọi ở bên ngoài nên mũi tên là 进去, không phải 进来!', 'Caller is outside, so the arrow is 进去, not 进来!'), scene: () => show('callgoin', 1.3, .1, .9) },
    ],
  }))),
  ob_end: doorway({
    who: 'wukong', read: true, apart: true, next: 'oc_intro', watch: () => END_VIEW, card: () => wonCard(DOOR_B, g),
    enter: () => { show('doorhandle', 0, -3.0, .92); an(1.75, -2.5, { r: -.4, mood: 'cheer' }); ming(-1.75, -2.5, { r: .4, mood: 'cheer' }); it(-2.9, -2.5, { r: .4 }); place(4.8, .4); tomorrow(...DOOR_B); sfx.win(); },
    say: V('Tay nắm cửa đã lộ ra từ phía An An! Nghỉ ở làng hay qua cửa đổi chỗ nhé.', 'The handle shows from An’s side! Rest in the village or swap places next.'),
  }),
};

// ---- Chapter 20C: Change places -------------------------------------------------------------------------------------------------
const HANDS_ROW: Row = {
  right: { x: -4.2, put: x => show('handsright', x, .1, .9), is: V('Bàn tay phải chỉ sang bên phải: 右.', 'Right hand pointing right: 右.') },
  bookr: { x: -1.4, put: x => show('bookright', x, .1, .9), is: V('Sách nằm bên phải bàn: 右边.', 'Book on the right side: 右边.') },
  left: { x: 1.4, put: x => show('handsleft', x, .1, .9), is: V('Bàn tay trái chỉ sang bên trái: 左.', 'Left hand pointing left: 左.') },
  standl: { x: 4.2, put: x => show('standleft', x, .1, .9), is: V('Đứng ở bên trái bàn: 左边.', 'Standing on the left side: 左边.') },
};
const HANDS_CALLS: Call[] = [
  { need: 'right', words: ['右'], short: 'do_go_right', full: 'do_go_right_not', meant: V('Đi sang BÊN PHẢI: 往右走!', 'Go RIGHT: 往右走!') },
  { need: 'bookr', words: ['右边'], short: 'do_book_right', full: 'do_book_right_not', meant: V('Sách ở BÊN PHẢI: 书在右边!', 'Book is on the RIGHT: 书在右边!') },
  { need: 'left', words: ['左'], short: 'do_go_left', full: 'do_go_left_not', meant: V('Đi sang BÊN TRÁI: 往左走!', 'Go LEFT: 往左走!') },
  { need: 'standl', words: ['左边'], short: 'do_i_left', full: 'do_i_left_not', meant: V('Ở BÊN TRÁI: 我在左边!', 'On the LEFT: 我在左边!') },
];

const CROSS_ROW: Row = {
  beside: { x: -4.2, put: x => show('besideme', x, .1, .9), is: V('Hai người đứng ngay cạnh nhau: 旁边.', 'Two standing right next to each other: 旁边.') },
  overhere: { x: -1.4, put: x => show('comeover', x, .1, .9), is: V('Mũi tên qua phía người gọi: 过来.', 'Arrow toward the speaker: 过来.') },
  overthere: { x: 1.4, put: x => show('goover', x, .1, .9), is: V('Mũi tên sang xa người gọi: 过去.', 'Arrow away from speaker: 过去.') },
  door: { x: 4.2, put: x => show('doorhandle', x, .1, .84), is: V('Cánh cửa có tay nắm vàng.', 'The door with its brass handle.') },
};
const CROSS_CALLS: Call[] = [
  { need: 'beside', words: ['旁边'], short: 'do_she_beside', full: 'do_she_beside_not', meant: V('Đứng ở BÊN CẠNH mình: 她在我旁边!', 'Standing NEXT TO me: 她在我旁边!') },
  { need: 'overhere', words: ['过来'], short: 'do_come_over', full: 'do_come_over_not', meant: V('Gọi lại ĐÂY: 请过来!', 'Come OVER here: 请过来!') },
  { need: 'overthere', words: ['过去'], short: 'do_go_over', full: 'do_go_over_not', meant: V('Mình qua ĐÓ: 我过去找你!', 'Going OVER there: 我过去找你!') },
];

const crossAct = ([p, v]: string[], right: boolean): void => {
  clearCloth();
  if (v === '过去') {
    put('pigsy', 0, .2, { mood: 'angry' });
    show('pigdoor', 1.45, .1, .86);
  } else {
    show('comeover', 1.35, .1, .9);
    an(-1.65, .25, { r: .4, mood: right ? 'cheer' : 'sad' });
  }
  poof(right);
};
const comeOverGag = ([p, v]: string[]): Both => {
  if (v === '过去') return V(`${p}过去: nhầm rồi! Bát Giới chạy vèo qua thay cô bé, ôm luôn cả hai nửa cánh cửa! Phải gọi 过来.`, `${p}过去: mistaken! Pigsy dashes across in her place, carrying both halves of the door! Call 过来.`);
  return V('别过来: “Đừng qua đây!” Cô bé giật mình đứng khựng lại. Mời bằng 请!', '别过来: “Don’t come over!” She stops in surprise. Invite with 请!');
};
const goOverAct = ([who, v, act]: string[], right: boolean): void => {
  clearCloth();
  show(v === '过去' ? 'goover' : 'comeover', 1.35, .1, .9);
  if (who === '我') ming(-1.65, .25, { r: .4, mood: right ? 'cheer' : 'sad' });
  else put('pigsy', -1.65, .25, { r: .4, mood: 'wave' });
  poof(right);
};
const goOverGag = ([who, v, act]: string[]): Both => {
  if (v === '过来') return V(`${who}过来${act}: đổi người nói rồi! Đứng đây mà đi sang kia phải là 过去.`, `${who}过来${act}: speakers swapped! Going over to the other side is 过去.`);
  if (who === '他') return V(`他过去${act}: đang bảo MÌNH bước qua cơ mà: 我!`, `他过去${act}: you meant I will go over: 我!`);
  return V('我过去看你: gần đúng, nhưng câu gốc là TÌM bạn: 找你!', '我过去看你: close, but the line is FIND you: 找你!');
};
const besideAct = ([_who, _where, what]: string[], right: boolean): void => {
  clearCloth();
  show(what === '旁边' ? 'besideme' : 'handsleft', 1.35, .1, .9);
  an(-1.65, .25, { r: .4, mood: right ? 'cheer' : 'sad' });
  poof(right);
};
const besideGag = ([who, where, what]: string[]): Both => {
  if (who === '他') return V(`他在${where === '在我' ? '我' : '你'}${what}: An An là bạn gái kia: 她!`, `他在${where === '在我' ? '我' : '你'}${what}: An is a girl: 她!`);
  if (where === '在你') return V(`她${where}${what}: Cô bé đang đứng cạnh MÌNH cơ mà: 在我!`, `她${where}${what}: She is standing next to ME: 在我!`);
  return V('她在我左边: đang muốn nói ngay BÊN CẠNH mình: 旁边!', '她在我左边: we mean right NEXT TO me: 旁边!');
};

const THREE: Record<string, Step> = {
  oc_intro: doorway(halves(tell({
    who: 'villager', name: () => AN, line: () => 'do_beside_come', next: 'oc_teach1', watch: LONG,
    enter: () => { fresh(); show('doorhandle', 0, -3.1, .92); an(-1.7, -2.5, { r: .4, mood: 'wave' }); ming(1.7, -2.5, { r: -.4, mood: 'wave' }); it(2.9, -2.6, { r: -.4 }); place(4.8, .6); },
    text: () => V('Đặt góc nhìn sau lưng người gọi, đánh dấu tay trái và tay phải! Đổi người nói mà giữ nguyên tay nắm — rồi gọi cô bé: “到我旁边来!”', 'Stand behind the caller and label left and right! Swap speakers without moving the handle — then call her across: “到我旁边来!”'),
  }))),
  oc_teach1: doorway(teach({
    who: 'sandy', next: 'oc_signs1',
    list: [
      { ch: '右', word: '右', say: V('Bên phải có miệng 口: 右 là PHẢI!', 'With mouth 口 below: 右 is RIGHT!'), does: () => { clearCloth(); show('handsright', 0, -2, .95); shine(); } },
      { ch: '边', word: '右边', say: V('右 + 边: BÊN PHẢI là 右边!', '右 + 边: RIGHT side is 右边!'), does: () => { clearCloth(); show('bookright', 0, -2, .95); shine(); } },
      { ch: '左', word: '左', say: V('Bên trái có chữ 工: 左 là TRÁI!', 'With tool 工 below: 左 is LEFT!'), does: () => { clearCloth(); show('handsleft', 0, -2, .95); shine(); } },
      { ch: '边', word: '左边', say: V('左 + 边: BÊN TRÁI là 左边!', '左 + 边: LEFT side is 左边!'), does: () => { clearCloth(); show('standleft', 0, -2, .95); shine(); } },
    ],
    after: V('右 và 右边 là bên phải, 左 và 左边 là bên trái. Nhớ nhìn từ lưng người gọi!', '右/右边 is right, 左/左边 is left. Always look from behind the speaker!'),
  })),
  oc_signs1: doorway(impostor({
    who: 'sandy', words: ['右', '右边', '左', '左边'], next: 'oc_hear1',
    say: V('Nhìn tay nắm vàng ở phía sau lưng người gọi. Tấm biển nào ghi nhầm trái phải?', 'Check the brass handle from behind the caller. Which sign mixes up left and right?'),
    after: V('Chuẩn rồi! Giờ nghe hiệu lệnh rẽ trái hay rẽ phải.', 'Spot on! Now listen for left and right.'),
    rounds: [
      { said: V('Đúng! Tay phải cầm tay nắm là 右. Thêm lượt nữa.', 'Right! Right hand on the handle is 右. Once more.'), stands: [
        { hz: '右', under: thing('handsright', .86), no: V('Tay phải sáng đèn: 右 đúng rồi.', 'Right hand glowing: 右 is right.'), words: ['右'] },
        { hz: '右边', under: thing('standleft', .86), lies: true, truth: '左边', words: ['右边', '左边'] },
        { hz: '左', under: thing('handsleft', .86), no: V('Tay trái sáng đèn: 左 đúng rồi.', 'Left hand glowing: 左 is right.'), words: ['左'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '右边', under: thing('bookright', .86), no: V('Sách bên phải bàn: 右边 đúng rồi.', 'Book on right: 右边 is right.'), words: ['右边'] },
        { hz: '左边', under: thing('bookright', .86), lies: true, truth: '右边', words: ['左边', '右边'] },
        { hz: '左边', under: thing('standleft', .86), no: V('Đứng bên trái: 左边 đúng rồi.', 'Standing on left: 左边 is right.'), words: ['左边'] },
      ] },
    ],
  })),
  oc_hear1: fourByEar({
    row: HANDS_ROW, calls: HANDS_CALLS, next: 'oc_ink1',
    stand: () => an(0, -2.6, { mood: 'wave' }),
    label: V('Nghe rồi chọn trái phải', 'Listen for left or right'),
    button: V('Bên này', 'This side'),
    next1: V('Đúng bên rồi! Nghe tiếp.', 'Right side! Listen again.'),
    say: V('Đổi người gọi giữ nguyên tay nắm! Nghe kỹ rồi chọn đúng bên.', 'Swap speakers without moving the handle! Listen and pick the right side.'),
    after: V('Bạn đã đọc rõ hai tay trái phải từ đúng góc nhìn!', 'You read both hands from the speaker’s point of view!'),
  }),
  oc_ink1: doorway(mend({
    who: 'tripitaka', words: ['右', '右边', '左', '左边'], trace: true, hide: true, next: 'oc_teach2',
    get only() { return gaps({ 右: [2, 3, 4], 左: [2, 3, 4], 边: [2, 3, 4] }); },
    holes: [
      { hz: '往右走', at: 1, caption: V('bên phải', 'right'), line: '右' },
      { hz: '右边', at: 0, caption: V('bên phải', 'right side'), line: '右边' },
      { hz: '往左走', at: 1, caption: V('bên trái', 'left'), line: '左' },
      { hz: '左边', at: 0, caption: V('bên trái', 'left side'), line: '左边' },
    ],
    say: i => [
      V('“Phải”: viết chữ 右.', '“Right”: write 右.'),
      V('“Bên phải”: chữ 右 trước 边.', '“Right side”: 右 before 边.'),
      V('“Trái”: viết chữ 左.', '“Left”: write 左.'),
      V('“Bên trái”: chữ 左 trước 边.', '“Left side”: 左 before 边.'),
    ][i],
    after: V('Tay trái tay phải sáng rõ rồi! Giờ gọi cô bé bước sang cạnh mình.', 'Left and right shine clear! Now call An across beside you.'),
  })),
  oc_teach2: doorway(teach({
    who: 'tripitaka', next: 'oc_signs2',
    list: [
      { ch: '旁', word: '旁边', only: PARTS.旁, say: V('旁 + 边: đứng ngay sát bên nhau là 旁边!', '旁 + 边: standing right NEXT TO someone is 旁边!'), does: () => { clearCloth(); show('besideme', 0, -2, .95); shine(); } },
      { ch: '过', word: '过来', say: V('过 qua + 来 về phía mình: QUA ĐÂY là 过来!', '过 cross + 来 toward me: COME OVER here is 过来!'), does: () => { clearCloth(); show('comeover', 0, -2, .95); shine(); } },
      { ch: '去', word: '过去', say: V('过 qua + 去 xa mình: QUA ĐÓ là 过去!', '过 cross + 去 away from me: GO OVER there is 过去!'), does: () => { clearCloth(); show('goover', 0, -2, .95); shine(); } },
    ],
    after: V('旁边 là bên cạnh, 过来 là lại đây, 过去 là qua đó!', '旁边 is beside, 过来 is come over, 过去 is go over!'),
  })),
  oc_signs2: doorway(impostor({
    who: 'sandy', words: ['旁边', '过来', '过去'], next: 'oc_hear2',
    say: V('Hai dấu chân và một chiếc loa sáng đèn. Tấm biển nào dán ngược chiều?', 'Two footprints and a lit speaker. Which sign points the wrong way?'),
    after: V('Tốt lắm! Giờ nghe kỹ ai đang gọi qua.', 'Great! Now listen closely to who is calling.'),
    rounds: [
      { said: V('Đúng! Mũi tên sang phía kia là 过去. Thêm lượt nữa.', 'Right! Arrow going away is 过去. Once more.'), stands: [
        { hz: '旁边', under: thing('besideme', .86), no: V('Đứng ngay sát cạnh: 旁边 đúng rồi.', 'Right beside each other: 旁边 is right.'), words: ['旁边'] },
        { hz: '过来', under: thing('goover', .88), lies: true, truth: '过去', words: ['过来', '过去'] },
        { hz: '过来', under: thing('comeover', .88), no: V('Mũi tên về phía người gọi: 过来 đúng rồi.', 'Arrow toward speaker: 过来 is right.'), words: ['过来'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '过去', under: thing('goover', .88), no: V('Bước qua phía bên kia: 过去 đúng rồi.', 'Stepping over there: 过去 is right.'), words: ['过去'] },
        { hz: '过去', under: thing('comeover', .88), lies: true, truth: '过来', words: ['过去', '过来'] },
        { hz: '旁边', under: thing('besideme', .86), no: V('Đứng cạnh nhau: 旁边 đúng rồi.', 'Standing next to each other: 旁边 is right.'), words: ['旁边'] },
      ] },
    ],
  })),
  oc_hear2: fourByEar({
    row: CROSS_ROW, calls: CROSS_CALLS, next: 'oc_say',
    stand: () => an(0, -2.6, { mood: 'wave' }),
    label: V('Nghe rồi bước qua cửa', 'Listen and cross over'),
    button: V('Cái này', 'This one'),
    next1: V('Đúng rồi! Nghe tiếp nhé.', 'Right! Listen again.'),
    say: V('Đổi người nói ở lần băng qua cuối! Nghe kỹ 旁边, 过来 hay 过去.', 'Swap the speaker on the last crossing! Listen for 旁边, 过来 or 过去.'),
    after: V('An An nghe rõ rồi! Giờ nói câu cuối để đón cô bé lên xe.', 'An heard you! Now speak the final lines to bring her aboard.'),
  }),
  oc_say: doorway(errands(beside(() => it(-2.6, .4, { r: .4 })), {
    who: 'wukong', words: ['请', '过来', '我', '过去', '找', '她', '旁边'], whole: true, next: 'oc_ink2',
    after: V('An An bước qua ngưỡng cửa đứng ngay cạnh Tiểu Minh!', 'An steps right across the threshold beside Xiaoming!'),
    rounds: [
      { slots: [['请', '别'], ['过来', '过去']], want: ['请', '过来'], about: ['请', '过来'], line: lineOf('do_come_over'), does: crossAct, gag: comeOverGag, say: V('Đón An An sang phía mình! Nói: MỜI LẠI ĐÂY!', 'Bring An across to your side! Say: PLEASE COME OVER!'), said: V('Đổi vai người nói! Giờ tới lượt mình qua bên kia.', 'Speakers swapped! Now head over to her.') },
      { slots: [['我', '他'], ['过去', '过来'], ['找你', '看你']], want: ['我', '过去', '找你'], about: ['我', '过去', '找'], line: lineOf('do_go_over'), does: goOverAct, gag: goOverGag, say: V('Nói với bạn bên kia: MÌNH QUA ĐÓ TÌM BẠN!', 'Tell her across the door: I’LL GO OVER TO FIND YOU!'), said: V('Tốt lắm! Chỉ còn một câu xác nhận chỗ đứng.', 'One last line to confirm where she stands!') },
      { slots: [['她', '他'], ['在我', '在你'], ['旁边', '左边']], want: ['她', '在我', '旁边'], about: ['她', '我', '旁边'], line: lineOf('do_she_beside'), does: besideAct, gag: besideGag, say: V('Báo với mọi người: BẠN ẤY Ở BÊN CẠNH MÌNH!', 'Tell everyone: SHE IS NEXT TO ME!') },
    ],
  })),
  oc_ink2: doorway(mend({
    who: 'tripitaka', words: ['旁边', '过来', '过去'], hide: true, next: 'oc_pig',
    get only() { return { 旁: PARTS.旁, ...gaps({ 过: [3, 4, 5], 去: [2, 3, 4] }) }; },
    holes: [
      { hz: '她在我旁边', at: 3, caption: V('bên cạnh', 'beside'), line: '旁边' },
      { hz: '请过来', at: 1, caption: V('lại đây', 'come over'), line: '过来' },
      { hz: '我过去找你', at: 2, caption: V('qua đó', 'go over'), line: '过去' },
    ],
    say: i => [
      V('“Bên cạnh”: phần 方 dưới chữ 旁.', '“Beside”: the 方 bottom of 旁.'),
      V('“Lại đây”: chữ 过 trong 过来.', '“Come over”: 过 of 过来.'),
      V('“Qua đó”: chữ 去 trong 过去.', '“Go over”: 去 of 过去.'),
    ][i],
    after: V('Cả hai dấu chân khép lại thành một! Cửa trên lầu sáng đèn rồi.', 'Both footprints join as one! Lights glow in the hotel upstairs.'),
  })),
  oc_pig: doorway(readable(lies({
    words: ['右', '右边', '左', '左边', '旁边', '过来', '过去'], next: 'oc_board',
    say: V('Lượt cuối: Bát Giới kiểm tra chiều qua lại và trái phải. Đúng = 对, sai = 不对!', 'Final check: Pigsy checks left, right, and crossing. Match = 对, mismatch = 不对!'),
    after: V('An An đã bước lên chiếc xe buýt đỏ!', 'An steps aboard the red bus!'),
    rounds: [
      { line: lineOf('do_go_right'), honest: true, words: ['右'], no: V('Bàn tay phải sáng đèn: 往右走 đúng thật!', 'Right hand lit: 往右走 is true!'), scene: () => show('handsright', 1.3, .1, .9) },
      { line: lineOf('do_come_over'), honest: false, words: ['过来', '过去'], no: V('Mũi tên đi sang phía bên kia — đó là 过去, không phải 过来!', 'The arrow goes away — that is 过去, not 过来!'), scene: () => show('goover', 1.3, .1, .9) },
      { line: lineOf('do_she_beside'), honest: true, words: ['旁边'], no: V('Hai người đứng ngay cạnh nhau: 她在我旁边 đúng thật!', 'Two standing right together: 她在我旁边 is true!'), scene: () => show('besideme', 1.3, .1, .9) },
      { line: lineOf('do_i_left'), honest: false, words: ['左边', '右边'], no: V('Quyển sách nằm bên phải kia, không phải bên trái!', 'The book is on the right side, not the left!'), scene: () => show('bookright', 1.3, .1, .9) },
    ],
  }))),
  oc_board: doorway(tell({
    who: 'villager', name: () => AN, line: () => 'do_an_name', next: 'oc_end', watch: LONG,
    enter: () => { show('anaboard', -.2, -3.1, .95); an(1.75, -2.5, { r: -.4, mood: 'cheer' }); ming(-1.85, -2.5, { r: .4, mood: 'cheer' }); it(2.85, -2.5, { r: -.5, mood: 'cheer' }); place(4.8, .5); sfx.win(); },
    text: () => V('Cô bé tên là An An! Tấm vé trên tay cô trùng khớp với vé trên đèn lồng. Phía trên nóc xe, khách sạn trên giá hành lý bật đèn sáng rực — nơi mấy tấm thiệp mời của cô đang chờ.', 'Her name is An! Her ticket matches the one on the lantern. Above the bus roof, the hotel in the luggage rack lights up — where the rest of her invitations went.'),
  }), true),
  oc_end: doorway({
    who: 'wukong', read: true, apart: true, next: 'ia_intro', watch: () => END_VIEW, card: () => wonCard(DOOR_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('oa_intro') }],
    enter: () => { show('anaboard', -.2, -3.1, .95); show('doorhandle', -3.0, -3.0, .78); an(1.75, -2.5, { r: -.4, mood: 'cheer' }); ming(-1.85, -2.5, { r: .4, mood: 'cheer' }); it(2.85, -2.5, { r: -.5, mood: 'cheer' }); place(4.8, .5); tomorrow(...DOOR_C); sfx.win(); later(.6, () => say(lineOf('do_an_name'))); },
    say: V('An An đã lên xe và khách sạn trên nóc sáng đèn rồi! Nghỉ ở làng, hay lên khách sạn tìm mấy tấm thiệp mời của An An?', 'An is aboard and the hotel upstairs is lit! Rest in the village, or go up to the hotel and look for An’s invitations?'),
  }, true),
};

for (const [steps, from] of [[ONE, 'oa_intro'], [TWO, 'ob_intro'], [THREE, 'oc_intro']] as const) onMeadow(steps, from, V('Cánh cửa hai mặt ngoài', 'A door with two outsides'));
