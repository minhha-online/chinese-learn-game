// Yesterday's train (design/stage-30-plan.md): Stage 30, Land 3 opening at the departure board and tiny platform.
// Chapter 30A sorts rail and flight boards and checks passport vs ticket; 30B turns the clock to 差五分九点 (8:55) and tracks 得 as hsk3_0087 (děi);
// 30C waits through the second announcement and takes the first photograph of both boards.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { WIDE, byEar, type Heard, type Spot } from '../play/craft';
import { mend } from '../play/mend';
import { order as errands } from '../play/order';
import { V, g, q, to, type Focus, type Step } from '../play/play';
import type { StationState } from '../world/land3stage30';
import { clearCloth, scenery, type Guest } from '../world/picnic';
import { burst } from '../world/scene';
import { craft, fresh, gaps, impostor, lies, poof, show, teach } from './feast';
import { at, beside, readable } from './lost';
import { itsName } from './name';
import { hour, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, hears, shine, thing } from './shop';

/** The new words of the three chapters (HSK 3, 20 entries). */
export const SPLIT_BOARD = ['出发', '高铁', '晚点', '起飞', '检票', '护照', '检查'];
export const NINE_MINUS_FIVE = ['必须', '得', '迟到', '刻', '差', '才', '急'];
export const LONG_EXPOSURE = ['着急', '马上', '半天', '相机', '照片', '拍照'];
/** Polyphone override: hsk3_0087 is 得 (děi, must). Never touch hsk2_0032 (de) or hsk3_0083 (dé). */
const DEI: Record<string, string> = { 得: 'hsk3_0087' };
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];
const AN = V('An An', 'An'), ATTENDANT = V('Nhân viên ga', 'The attendant');
const FOUR: Focus = { ...WIDE, y: 1.5, d: 12.6, tall: { y: .8, d: 21 } };
const FRONT: Focus = { ...ROOM, y: 2.3, z: -3.2, d: 9.8, pitch: .1, tall: { y: 1.2, d: 15.5 } };
const NEXT = V('Đúng rồi! Thêm lượt nữa.', 'Right! Once more.'), NONE = V('', '');

let gateOpenedOnce = false;
const station = (s: Step, st: Partial<StationState> = {}): Step => {
  const { enter } = s;
  return at('station')(Object.assign(s, {
    enter: () => {
      hour(.28);
      scenery.station = { barrier: false, plane: false, clock: '8:15', rewind: false, photo: false, ...st };
      enter?.();
    },
  }));
};
const an = (x: number, z: number, more: Partial<Guest> = {}): void => put('an', x, z, more);
const attendant = (x: number, z: number, more: Partial<Guest> = {}): void => put('attendant', x, z, more);

interface Row { [id: string]: { x: number; is: Both; put: (x: number) => void } }
interface Call { need: string; words: string[]; short: string; full: string; meant: Both; win?: () => void }
const fourByEar = (o: { who: Both; row: Row; calls: Call[]; ids?: Record<string, string>; next: string; say: Both; after: Both; label: Both; stand: () => void; state?: Partial<StationState>; keepState?: boolean }): Step => {
  const lay = (): void => { clearCloth(); for (const s of Object.values(o.row)) s.put(s.x); o.stand(); };
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: [...new Set(o.calls.flatMap(c => c.words))], ids: o.ids, from: [2.8, 4.8], folk: [], next: o.next, watch: FOUR, enter: lay, calm: lay,
    spots: Object.fromEntries(Object.entries(o.row).map(([k, { x }]): [string, Spot] => [k, { x, z: 1, y: 3.3, button: V('Chọn cái này', 'This one') }])),
    say: o.say, after: () => o.after,
    rounds: () => o.calls.map((c): Heard => ({
      line: hears(c.short, c.full), need: c.need, words: c.words,
      win: () => { sfx.good(); c.win?.(); },
      next: NEXT,
      wrong: id => V(`${o.row[id].is.vi} ${c.meant.vi}`, `${o.row[id].is.en} ${c.meant.en}`),
    })),
  });
  return station(readable(Object.assign(s, { label: o.label, name: () => o.who })), o.state);
};
const answers = (all: Record<string, Both>) => (got: string[]): Both => all[got.join('')];

// ---- Chapter 30A: The split board ----------------------------------------------------------------------------------------------------
const BOARD_ROW: Row = {
  depart: { x: -4.2, put: x => show('l30board', x, .1, .95), is: V('Bảng giờ khởi hành hỏi mấy giờ đi: 出发.', 'The departure board asks when it leaves: 出发.') },
  hsr: { x: -1.4, put: x => show('l30train', x, .1, .95), is: V('Đoàn tàu mũi nhọn chạy trên ray: 高铁.', 'The sleek train on rails: 高铁.') },
  late: { x: 1.4, put: x => show('l30late', x, .1, .95), is: V('Đồng hồ đỏ báo trễ giờ: 晚点.', 'The red clock marks a delay: 晚点.') },
  plane: { x: 4.2, put: x => show('l30plane', x, .1, .95), is: V('Máy bay vút lên mây: 起飞.', 'The plane lifting off: 起飞.') },
};
const BOARD_CALLS: Call[] = [
  { need: 'depart', words: ['出发'], short: 'l3s30_when_leave', full: 'l3s30_when_leave_not', meant: V('Bạn nghe 几点出发: mấy giờ XUẤT PHÁT.', 'You heard 几点出发: what time do we LEAVE.') },
  { need: 'hsr', words: ['高铁'], short: 'l3s30_take_hsr', full: 'l3s30_take_hsr_not', meant: V('Bạn nghe 我们坐高铁: đi TÀU CAO TỐC.', 'You heard 我们坐高铁: take the HIGH-SPEED TRAIN.') },
  { need: 'late', words: ['晚点'], short: 'l3s30_train_late', full: 'l3s30_train_late_not', meant: V('Bạn nghe 车晚点了: tàu bị TRỄ GIỜ.', 'You heard 车晚点了: the train is DELAYED.') },
  { need: 'plane', words: ['起飞'], short: 'l3s30_plane_up', full: 'l3s30_plane_up_not', meant: V('Bạn nghe 飞机起飞了: máy bay CẤT CÁNH.', 'You heard 飞机起飞了: the plane has TAKEN OFF.') },
];
const DOC_ROW: Row = {
  gate: { x: -4.2, put: x => show('l30gate', x, .1, .95), is: V('Cửa soát vé bật đèn xanh: 检票.', 'The ticket gate lights up green: 检票.') },
  pass: { x: -1.4, put: x => show('l30pass', x, .1, .95), is: V('Quyển hộ chiếu xanh đậm: 护照.', 'The dark blue passport: 护照.') },
  check: { x: 1.4, put: x => show('l30check', x, .1, .95), is: V('Kính lúp soi tờ vé: 检查.', 'The lens checking the ticket: 检查.') },
  train: { x: 4.2, put: x => show('l30train', x, .1, .95), is: V('Đoàn tàu cao tốc: 高铁.', 'The high-speed train: 高铁.') },
};
const DOC_CALLS: Call[] = [
  { need: 'gate', words: ['检票'], short: 'l3s30_board_now', full: 'l3s30_board_now_not', meant: V('Bạn nghe 开始检票了: bắt đầu SOÁT VÉ.', 'You heard 开始检票了: TICKET CHECKING started.') },
  { need: 'pass', words: ['护照'], short: 'l3s30_show_pass', full: 'l3s30_show_pass_not', meant: V('Bạn nghe 请给我看护照: đưa HỘ CHIẾU.', 'You heard 请给我看护照: show the PASSPORT.') },
  { need: 'check', words: ['检查'], short: 'l3s30_check_it', full: 'l3s30_check_it_not', meant: V('Bạn nghe 请检查一下: xin KIỂM TRA.', 'You heard 请检查一下: please CHECK it.') },
];
const boardOrder = ([who, ride, act]: string[], right: boolean): void => {
  clearCloth();
  if (who === '我们') an(-1.4, .2, { r: .4, mood: right ? 'cheer' : 'wave' }); else put('pigsy', -1.4, .2, { r: .4, mood: 'wave' });
  show(ride === '坐高铁' ? 'l30train' : 'l30plane', 1.2, .1, .92);
  if (act === '晚点') show('l30late', 2.8, .3, .75);
  poof(right);
};
const BOARD_GAG = answers({
  我们坐高铁晚点: V('我们坐高铁晚点: “Mình đi tàu cao tốc bị trễ.” Bát Giới lại ngồi nhìn bảng đỏ! Muốn đi là 出发.', '我们坐高铁晚点: “We take the delayed train.” Pigsy sits watching the red board! To depart is 出发.'),
  我们坐飞机出发: V('我们坐飞机出发: “Mình đi máy bay xuất phát.” Tàu ở ngay sân ga mà bạn lại chỉ lên trời! Chọn 坐高铁.', '我们坐飞机出发: “We leave by plane.” The train is right on the rails! Choose 坐高铁.'),
  我们坐飞机晚点: V('我们坐飞机晚点: “Mình đi máy bay bị trễ.” Máy bay bay mất rồi, còn vé tàu thì ở tay!', '我们坐飞机晚点: “We fly delayed.” Both wrong: take the high-speed train and leave!'),
  他们坐高铁出发: V('他们坐高铁出发: “HỌ đi tàu cao tốc.” Thế An An đứng lại nhìn à? Mình là 我们!', '他们坐高铁出发: “THEY take the train.” Leaving An behind? Say 我们!'),
  他们坐高铁晚点: V('他们坐高铁晚点: “Họ đi tàu bị trễ.” Bát Giới cười khoái chí trong gương, chẳng ai lên đường cả.', '他们坐高铁晚点: “They are delayed.” Nobody boards at all.'),
  他们坐飞机出发: V('他们坐飞机出发: “Họ đi máy bay.” Nhầm cả người lẫn phương tiện!', '他们坐飞机出发: “They leave by plane.” Wrong group and wrong ride!'),
  他们坐飞机晚点: V('他们坐飞机晚点: “Họ đi máy bay bị trễ.” Cả sân ga im phăng phắc.', '他们坐飞机晚点: “Their flight is delayed.” The platform goes quiet.'),
});
const checkOrder = ([who, verb, what]: string[], right: boolean): void => {
  clearCloth();
  attendant(-1.5, .2, { r: .4, mood: right ? 'cheer' : 'angry' });
  show(what === '我的护照' ? 'l30pass' : 'clsbag', 1.3, .2, .9);
  if (verb === '晚点') show('l30late', 2.9, .3, .72);
  poof(right);
};
const CHECK_GAG = answers({
  请检查我的书包: V('请检查我的书包: “Xin kiểm tra cặp sách.” Nhân viên ga mở cặp ra chỉ thấy bánh bao!', '请检查我的书包: “Please check my schoolbag.” Only buns inside!'),
  请晚点我的护照: V('请晚点我的护照: “Xin... làm trễ hộ chiếu.” Hộ chiếu làm sao trễ giờ được! Kiểm tra là 检查.', '请晚点我的护照: “Please delay my passport.” Passports cannot run late! Say 检查.'),
  请晚点我的书包: V('请晚点我的书包: Cặp sách không biết đọc đồng hồ đâu!', '请晚点我的书包: A schoolbag cannot run late!'),
  不要检查我的护照: V('不要检查我的护照: “Đừng kiểm tra hộ chiếu.” Cửa ga đóng sầm lại ngay! Nói 请 nhé.', '不要检查我的护照: “Do NOT check my passport.” The gate slams shut! Say 请.'),
  不要检查我的书包: V('不要检查我的书包: Không kiểm tra cặp, nhưng nhân viên đang chờ hộ chiếu.', '不要检查我的书包: He is still waiting for the passport.'),
  不要晚点我的护照: V('不要晚点我的护照: Nghe buồn cười quá, nhưng chưa ai mở cửa cho bạn.', '不要晚点我的护照: Funny, but the gate stays closed.'),
  不要晚点我的书包: V('不要晚点我的书包: Bát Giới ôm khư khư cặp bánh bao chạy lại phía gương.', '不要晚点我的书包: Pigsy hugs the bag and dashes back toward the mirror.'),
});

const PASS_CALLS: Call[] = [
  { need: 'pass', words: ['护照'], short: 'l3s30_show_pass', full: 'l3s30_show_pass_not', meant: V('Đưa 护照: cửa sổ máy bay sẽ hé mở, còn cửa tàu vẫn đóng!', 'Hand over 护照: the tiny plane window opens while the rail barrier stays closed!'), win: () => { scenery.station.plane = true; } },
  { need: 'gate', words: ['检票'], short: 'l3s30_board_now', full: 'l3s30_board_now_not', meant: V('Bây giờ qua cửa 检票 để mở thanh chắn tàu!', 'Now go to 检票 to lift the rail barrier!'), win: () => { scenery.station.barrier = true; } },
];

const ONE: Record<string, Step> = {
  l3s30a_intro: station(halves(tell({
    who: 'villager', name: () => AN, line: () => 'l3s30_we_go', next: 'l3s30a_teach1', watch: FRONT,
    enter: () => { fresh(); show('l30mirror', 0, -4.4, .95); an(-2.4, -2.9, { r: .35, mood: 'wave' }); attendant(2.4, -2.9, { r: -.35 }); place(5, .8); },
    text: () => V(`Chiếc vali bật mở. Một tấm vé tàu rời bến hôm qua thò ra khỏi lớp lót; An soi lên ánh sáng và cả nhà ga hiện ra trước mắt. Bảng bên trái báo tàu đã đi hôm qua, bảng bên phải bảo chưa đi. Bát Giới lao lên cả hai hôm qua rồi... cụng đầu vào chính mình trong gương! ${itsName()} vội kéo áo: “我们得走了！”`, `The suitcase clicks open. A ticket for a train that left yesterday sticks out of the lining; An holds it to the light and the station grows big enough to enter. One board says the train left yesterday, the other says it has yet to leave. Pigsy tries to board both yesterdays and collides with himself in a mirror! ${itsName()} tugs at your sleeve: “我们得走了！”`),
  }))),
  l3s30a_teach1: station(teach({ who: 'sandy', next: 'l3s30a_signs1', list: [
    { ch: '出', word: '出发', say: V('出 đi ra + 发 rời bến: bắt đầu lên đường là...', '出 out + 发 send forth: to set off is...'), does: () => { clearCloth(); show('l30board', 0, -2.2, 1.05); shine(); } },
    { ch: '高', word: '高铁', only: PARTS.高, say: V('高 cao (tốc độ cao) + 铁 đường sắt: đoàn tàu nhanh là...', '高 high + 铁 iron/rail: the fast train is...'), does: () => { clearCloth(); show('l30train', 0, -2.2, 1.05); shine(); } },
    { ch: '晚', word: '晚点', only: PARTS.晚, say: V('晚 muộn + 点 giờ: chuyến xe bị trễ là...', '晚 late + 点 clock hour: running late is...'), does: () => { clearCloth(); show('l30late', 0, -2.2, 1.05); shine(); } },
    { ch: '飞', word: '起飞', say: V('起 nhấc lên + 飞 bay: máy bay rời đường băng là...', '起 rise + 飞 fly: a plane leaving the runway is...'), does: () => { clearCloth(); show('l30plane', 0, -2.2, 1.05); shine(); } },
  ], after: V('出发 xuất phát, 高铁 tàu cao tốc, 晚点 trễ giờ, 起飞 cất cánh.', '出发 depart, 高铁 high-speed train, 晚点 delayed, 起飞 take off.') })),
  l3s30a_signs1: station(impostor({ who: 'sandy', words: ['出发', '高铁', '晚点', '起飞'], next: 'l3s30a_hear1', say: V('Bảng thông báo bị xé đôi! Tấm biển nào treo sai chỗ? Đi tới đó!', 'The announcement board split in two! Which sign hangs in the wrong place? Walk there!'), after: V('Sắp đúng tàu và máy bay rồi. Giờ nghe loa nhà ga!', 'Rail and flight boards sorted. Now listen to the announcements!'), rounds: [
    { said: NEXT, stands: [
      { hz: '高铁', under: thing('l30train'), no: V('Đoàn tàu trên đường ray: 高铁 đúng rồi.', 'The train on the tracks: 高铁 is right.') },
      { hz: '起飞', under: thing('l30late'), lies: true, truth: '晚点' },
      { hz: '出发', under: thing('l30board'), no: V('Bảng giờ khởi hành: 出发 đúng rồi.', 'Departure time board: 出发 is right.') },
    ] },
    { said: NONE, stands: [
      { hz: '晚点', under: thing('l30plane'), lies: true, truth: '起飞' },
      { hz: '高铁', under: thing('l30train'), no: V('Tàu cao tốc màu xanh trắng: 高铁 đúng rồi.', 'Blue-and-white high-speed train: 高铁 is right.') },
      { hz: '晚点', under: thing('l30late'), no: V('Đồng hồ đỏ báo trễ: 晚点 đúng thật. Tấm kia mới sai!', 'Red clock showing delay: 晚点 is right here. The other one lies!') },
    ] },
  ] })),
  l3s30a_hear1: fourByEar({ who: ATTENDANT, row: BOARD_ROW, calls: BOARD_CALLS, next: 'l3s30a_ink1', stand: () => attendant(0, -2.7, { mood: 'wave' }), label: V('Nghe loa nhà ga', 'Listen to the board'), say: V('Loa vừa báo chuyến bay hay chuyến tàu? Nghe kỹ rồi đi tới đúng tấm!', 'Flight or rail announcement? Listen closely and walk to the right one!'), after: V('Nghe rõ cả bốn thông báo! Giờ viết lại lên bảng.', 'All four announcements clear! Now rewrite the board.') }),
  l3s30a_ink1: station(mend({ who: 'tripitaka', words: ['出发', '高铁', '晚点', '起飞'], trace: true, next: 'l3s30a_teach2', get only() { return { 高: PARTS.高, 晚: PARTS.晚, ...gaps({ 出: [2, 3, 4], 飞: [1, 2] }) }; },
    holes: [
      { hz: '几点出发？', at: 2, caption: V('mấy giờ xuất phát?', 'what time depart?'), line: lineOf('l3s30_when_leave') },
      { hz: '我们坐高铁。', at: 3, caption: V('chúng ta đi tàu cao tốc', 'we take high-speed train'), line: lineOf('l3s30_take_hsr') },
      { hz: '车晚点了。', at: 1, caption: V('tàu bị trễ rồi', 'train is delayed'), line: lineOf('l3s30_train_late') },
      { hz: '飞机起飞了。', at: 3, caption: V('máy bay cất cánh rồi', 'plane took off'), line: lineOf('l3s30_plane_up') },
    ],
    say: i => [V('Viết lại bảng giờ: “xuất phát” 出发.', 'Rewrite the board: “depart” 出发.'), V('“Tàu cao tốc” 高铁.', '“High-speed train” 高铁.'), V('“Trễ giờ” 晚点.', '“Delayed” 晚点.'), V('“Cất cánh” 起飞.', '“Take off” 起飞.')][i],
    after: V('Bảng thông báo sáng rõ. Nhân viên ga bước tới quầy vé!', 'The board shines clearly. The attendant steps up to the gate!') })),
  l3s30a_teach2: station(teach({ who: 'tripitaka', next: 'l3s30a_signs2', list: [
    { ch: '检', word: '检票', only: PARTS.检, say: V('检 kiểm + 票 vé: qua cửa để nhân viên...', '检 inspect + 票 ticket: at the barrier they...'), does: () => { clearCloth(); show('l30gate', 0, -2.2, 1.05); shine(); } },
    { ch: '护', word: '护照', say: V('护 bảo vệ + 照 giấy tờ: quyển sổ nhỏ mở cửa bay là...', '护 protect + 照 licence: the little blue book is a...'), does: () => { clearCloth(); show('l30pass', 0, -2.2, 1.05); shine(); } },
    { ch: '查', word: '检查', say: V('检 xem xét + 查 tra cứu: soi lại cho kỹ là...', '检 examine + 查 look into: to inspect carefully is...'), does: () => { clearCloth(); show('l30check', 0, -2.2, 1.05); shine(); } },
  ], after: V('检票 soát vé, 护照 hộ chiếu, 检查 kiểm tra.', '检票 check tickets, 护照 passport, 检查 inspect.') })),
  l3s30a_signs2: station(impostor({ who: 'sandy', words: ['检票', '护照', '检查'], next: 'l3s30a_hear2', say: V('Nhãn trên quầy soát vé bị lẫn rồi. Tấm nào sai?', 'Labels on the ticket counter got swapped. Which one is wrong?'), after: V('Nhãn về đúng chỗ! Nghe xem nhân viên ga cần giấy tờ nào.', 'Labels fixed! Now hear what the attendant asks for.'), rounds: [
    { said: NEXT, stands: [
      { hz: '护照', under: thing('l30pass'), no: V('Quyển hộ chiếu xanh: 护照 đúng rồi.', 'Blue passport booklet: 护照 is right.') },
      { hz: '检票', under: thing('l30check'), lies: true, truth: '检查' },
      { hz: '检票', under: thing('l30gate'), no: V('Cửa quét vé xanh: 检票 đúng. Tấm kia mới sai!', 'Green ticket gate: 检票 is right here. The other lies!') },
    ] },
    { said: NONE, stands: [
      { hz: '检查', under: thing('l30pass'), lies: true, truth: '护照' },
      { hz: '检票', under: thing('l30gate'), no: V('Cổng soát vé: 检票 đúng rồi.', 'Ticket gate: 检票 is right.') },
      { hz: '检查', under: thing('l30check'), no: V('Kính lúp soi kỹ tờ vé: 检查 đúng rồi.', 'Lens inspecting the ticket: 检查 is right.') },
    ] },
  ] })),
  l3s30a_hear2: fourByEar({ who: ATTENDANT, row: DOC_ROW, calls: DOC_CALLS, next: 'l3s30a_say', stand: () => attendant(0, -2.7, { mood: 'wave' }), label: V('Nghe ở quầy soát vé', 'Listen at the gate'), say: V('Nhân viên ga đang gọi gì? Nghe rồi đi tới đúng món!', 'What is the attendant asking for? Listen and walk there!'), after: V('Giấy tờ sẵn sàng rồi. Giờ báo cho nhân viên biết!', 'Documents ready. Now tell the attendant!') }),
  l3s30a_say: station(errands(beside(() => attendant(-3.3, .2, { r: .5 })), { who: 'pigsy', words: ['我们', '高铁', '出发', '请', '检查', '护照'], whole: true, next: 'l3s30a_ink2', after: V('Hộ chiếu mở ra một khung cửa sổ máy bay bé xíu, còn thanh chắn tàu vẫn đóng chặt!', 'The passport opens a tiny plane window, leaving the rail barrier closed!'), rounds: [
    { slots: [['我们', '他们'], ['坐高铁', '坐飞机'], ['出发', '晚点']], want: ['我们', '坐高铁', '出发'], about: ['我们', '高铁', '出发'], line: lineOf('l3s30_go_hsr'), does: boardOrder, gag: BOARD_GAG, say: V('Nhắn lại với cả nhà ga: CHÚNG TA ĐI TÀU CAO TỐC XUẤT PHÁT.', 'Tell the station: WE LEAVE BY HIGH-SPEED TRAIN.'), said: NEXT },
    { slots: [['请', '不要'], ['检查', '晚点'], ['我的护照', '我的书包']], want: ['请', '检查', '我的护照'], about: ['请', '检查', '护照'], line: lineOf('l3s30_check_pass'), does: checkOrder, gag: CHECK_GAG, say: V('Lịch sự đưa giấy tờ: XIN KIỂM TRA HỘ CHIẾU CỦA TÔI.', 'Hand it over politely: PLEASE CHECK MY PASSPORT.') },
  ] })),
  l3s30a_ink2: station(mend({ who: 'tripitaka', words: ['检票', '护照', '检查'], hide: true, next: 'l3s30a_pass', get only() { return { 检: PARTS.检, 票: PARTS.票, 照: PARTS.照, ...gaps({ 护: [3, 4, 5, 6], 查: [4, 5, 6, 7, 8] }) }; },
    holes: [
      { hz: '开始检票了。', at: [2, 3], caption: V('bắt đầu soát vé rồi', 'ticket checking started'), line: lineOf('l3s30_board_now') },
      { hz: '请给我看护照。', at: [4, 5], caption: V('cho tôi xem hộ chiếu', 'show me your passport'), line: lineOf('l3s30_show_pass') },
      { hz: '请检查一下。', at: [1, 2], caption: V('xin kiểm tra một chút', 'please check it'), line: lineOf('l3s30_check_it') },
    ],
    say: i => [V('Viết từ trí nhớ: “soát vé” 检票.', 'From memory: “check tickets” 检票.'), V('“Hộ chiếu” 护照.', '“Passport” 护照.'), V('“Kiểm tra” 检查.', '“Inspect” 检查.')][i],
    after: V('Ba dòng rõ nét! Tới lượt đưa hộ chiếu rồi qua cửa soát vé.', 'Three clear lines! Now show the passport and open the rail barrier.') })),
  l3s30a_pass: fourByEar({ who: ATTENDANT, row: DOC_ROW, calls: PASS_CALLS, next: 'l3s30a_pig', stand: () => attendant(0, -2.7, { mood: 'wave' }), label: V('Đưa hộ chiếu, qua cửa tàu', 'Passport, then ticket gate'), say: V('Đưa đúng thứ nhân viên gọi! Hộ chiếu mở cửa máy bay, soát vé mới mở thanh chắn tàu.', 'Hand over what the attendant calls! The passport opens the plane window; ticket check lifts the rail barrier.'), after: V('Tách! Thanh chắn đường sắt nâng lên.', 'Click! The rail barrier rises.') }),
  l3s30a_pig: station(readable(lies({ words: ['高铁', '晚点', '起飞', '护照'], next: 'l3s30a_end', say: V('Bát Giới đứng trước gương đọc thử bảng thông báo. Đúng thì 对, sai thì 不对!', 'Pigsy reads the board in front of the mirror. True: 对. False: 不对!'), after: V('Cổng sân ga mở toang rồi!', 'The platform gate stands wide open!'), rounds: [
    { line: lineOf('l3s30_take_hsr'), honest: true, words: ['高铁'], no: V('Đúng là tàu cao tốc trên đường ray: 高铁!', 'That really is the high-speed train: 高铁!'), scene: () => show('l30train', 1.3, .1, .95) },
    { line: lineOf('l3s30_plane_up'), honest: false, words: ['起飞'], no: V('Cái này là tàu trễ giờ 晚点 chứ đâu phải máy bay 起飞!', 'That is a delayed train 晚点, not a plane taking off 起飞!'), scene: () => show('l30late', 1.3, .1, .95) },
    { line: lineOf('l3s30_train_late'), honest: true, words: ['晚点'], no: V('Đồng hồ đỏ báo trễ giờ thật: 晚点!', 'Red clock shows a delay: 晚点 is true!'), scene: () => show('l30late', 1.3, .1, .95) },
    { line: lineOf('l3s30_show_pass'), honest: false, words: ['护照'], no: V('Trên bàn là máy bay 起飞, không phải hộ chiếu 护照!', 'That is a plane taking off 起飞, not a passport 护照!'), scene: () => show('l30plane', 1.3, .1, .95) },
  ] })), { barrier: true, plane: true }),
  l3s30a_end: station({ who: 'wukong', read: true, apart: true, next: 'l3s30b_intro', watch: () => FRONT, card: () => wonCard(SPLIT_BOARD, g),
    enter: () => { an(-2.4, -2.9, { r: .35, mood: 'cheer' }); attendant(2.4, -2.9, { r: -.35, mood: 'cheer' }); place(5, .8); tomorrow(...SPLIT_BOARD); sfx.win(); },
    say: V('Cửa soát vé tàu đã mở! Nhưng đồng hồ sân ga cứ nhảy tới 9:05 rồi quay ngược lại. Học tiếp hay nghỉ?', 'The rail barrier is open! Yet the station clock jumps to 9:05 and rewinds. Continue, or rest?') }, { barrier: true, plane: true }),
};

// ---- Chapter 30B: Nine minus five ----------------------------------------------------------------------------------------------------
const CLOCK_ROW: Row = {
  must: { x: -4.2, put: x => show('l30must', x, .1, .95), is: V('Dấu chấm than đỏ bắt buộc: 必须.', 'Red badge saying must: 必须.') },
  dei: { x: -1.4, put: x => show('l30dei', x, .1, .95), is: V('Vali vội vã có chữ děi: 得.', 'Bag rushing off marked děi: 得.') },
  tardy: { x: 1.4, put: x => show('l30tardy', x, .1, .95), is: V('Người chạy sau đồng hồ muộn: 迟到.', 'Runner behind the clock: 迟到.') },
  quarter: { x: 4.2, put: x => show('l30quarter', x, .1, .95), is: V('Tám giờ mười lăm (một khắc): 一刻.', 'Quarter past eight: 一刻.') },
};
const CLOCK_CALLS: Call[] = [
  { need: 'must', words: ['必须'], short: 'l3s30_must_go', full: 'l3s30_must_go_not', meant: V('Bạn nghe 我必须走了: BẮT BUỘC phải đi.', 'You heard 我必须走了: I MUST go.') },
  { need: 'dei', words: ['得'], short: 'l3s30_dei_go', full: 'l3s30_dei_go_not', meant: V('Bạn nghe 我得走了 (děi): PHẢI đi rồi.', 'You heard 我得走了 (děi): I HAVE TO go.') },
  { need: 'tardy', words: ['迟到'], short: 'l3s30_he_late', full: 'l3s30_he_late_not', meant: V('Bạn nghe 他迟到了: cậu ấy ĐẾN MUỘN.', 'You heard 他迟到了: he is LATE.') },
  { need: 'quarter', words: ['刻'], short: 'l3s30_quarter', full: 'l3s30_quarter_not', meant: V('Bạn nghe 八点一刻: tám giờ MỘT KHẮC (15 phút).', 'You heard 八点一刻: a QUARTER past eight.') },
];
const WAIT_ROW: Row = {
  minus5: { x: -4.2, put: x => show('l30minus5', x, .1, .95), is: V('Chín giờ kém năm (8:55): 差五分九点.', 'Five minutes to nine (8:55): 差五分九点.') },
  only9: { x: -1.4, put: x => show('l30only9', x, .1, .95), is: V('Chín giờ mới tới: 才.', 'Only arriving at nine: 才.') },
  hurry: { x: 1.4, put: x => show('l30hurry', x, .1, .95), is: V('Chuông reo gấp gáp: 急.', 'Urgent ringing bell: 急.') },
  quarter: { x: 4.2, put: x => show('l30quarter', x, .1, .95), is: V('Tám giờ mười lăm: 一刻.', 'Quarter past eight: 一刻.') },
};
const WAIT_CALLS: Call[] = [
  { need: 'minus5', words: ['差'], short: 'l3s30_five_to_9', full: 'l3s30_five_to_9_not', meant: V('Bạn nghe 差五分九点: chín giờ KÉM năm.', 'You heard 差五分九点: five TO nine.') },
  { need: 'only9', words: ['才'], short: 'l3s30_not_until_9', full: 'l3s30_not_until_9_not', meant: V('Bạn nghe 九点才来: chín giờ MỚI tới.', 'You heard 九点才来: NOT UNTIL nine.') },
  { need: 'hurry', words: ['急'], short: 'l3s30_dont_rush', full: 'l3s30_dont_rush_not', meant: V('Bạn nghe 别急: đừng VỘI.', 'You heard 别急: don’t RUSH.') },
];
const timeOrder = ([first, mid]: string[], right: boolean): void => {
  clearCloth();
  an(-1.5, .2, { r: .4, mood: right ? 'cheer' : 'sad' });
  show(first === '别迟到' ? 'l30dei' : 'l30hurry', 1.2, .1, .9);
  if (mid === '我才') show('l30only9', 2.9, .2, .75);
  poof(right);
};
const TIME_GAG = answers({
  别迟到我得来了: V('别迟到我得来了: “Đừng trễ, tôi phải tới.” Nhưng câu cần báo là TÔI PHẢI ĐI: 走了!', '别迟到我得来了: “Don’t be late, I must come.” We need to leave: 走了!'),
  别迟到我才走了: V('别迟到我才走了: “Tôi mới đi thôi.” Không mang nghĩa phải đi (děi)! Chọn 我得.', '别迟到我才走了: “Only just left.” For must (děi), say 我得!'),
  别迟到我才来了: V('别迟到我才来了: Lộn ngược cả thì lẫn nghĩa!', '别迟到我才来了: Backwards!'),
  别急我得走了: V('别急我得走了: “Đừng vội, tôi phải đi.” Hợp lý nhưng nhân viên đang dặn ĐỪNG ĐẾN MUỘN: 别迟到!', '别急我得走了: Close, but the warning is DON’T BE LATE: 别迟到!'),
  别急我得来了: V('别急我得来了: Chẳng ai mở cửa cho câu ngược nghĩa này đâu.', '别急我得来了: Wrong warning and wrong verb.'),
  别急我才走了: V('别急我才走了: Bát Giới càng thong thả, kim phút càng chạy nhanh!', '别急我才走了: While Pigsy strolls, the minute hand speeds away!'),
  别急我才来了: V('别急我才来了: Mới tới mà đã định trễ rồi!', '别急我才来了: Just arrived and already late!'),
});
const gateOrder = ([when, verb]: string[], right: boolean): void => {
  clearCloth();
  attendant(-1.4, .2, { r: .4, mood: right ? 'cheer' : 'angry' });
  show(when === '差五分九点' ? 'l30clock855' : 'l30clock905', 1.3, .1, .9);
  if (verb === '不') show('l30tardy', 2.9, .2, .75);
  poof(right);
};
const GATE_GAG = answers({
  差五分九点开始迟到: V('差五分九点开始迟到: “Kém năm chín giờ bắt đầu... đến muộn!” Không phải! 开始检票!', '差五分九点开始迟到: “Start being late at 8:55!” Say 检票!'),
  差五分九点不检票: V('差五分九点不检票: Kém năm chín giờ mà đóng cửa thì ai đi kịp? Chọn 开始!', '差五分九点不检票: Closing at 8:55 locks everybody out! Say 开始.'),
  差五分九点不迟到: V('差五分九点不迟到: Tốt thật nhưng chưa báo soát vé 检票.', '差五分九点不迟到: Good advice, but we need 检票.'),
  九点五分开始检票: V('九点五分开始检票: 9:05 thì sân ga trống trơn rồi! Phải là 差五分九点 (8:55)!', '九点五分开始检票: At 9:05 the platform is empty! Use 差五分九点 (8:55)!'),
  九点五分开始迟到: V('九点五分开始迟到: Quá muộn mất rồi!', '九点五分开始迟到: Far too late!'),
  九点五分不检票: V('九点五分不检票: Tàu chạy mất rồi mới bảo không soát vé!', '九点五分不检票: Too late to stop checking!'),
  九点五分不迟到: V('九点五分不迟到: Đồng hồ quay ngược về 8:55 ngay lập tức!', '九点五分不迟到: The clock rewinds back to 8:55!'),
});

const SET_CLOCK_ROW: Row = {
  c815: { x: -4.2, put: x => show('l30clock815', x, .1, .95), is: V('8:15 là 八点一刻, chưa tới giờ soát vé!', '8:15 is 八点一刻 — too early for boarding!') },
  c855: { x: -1.4, put: x => show('l30clock855', x, .1, .95), is: V('8:55 là 差五分九点!', '8:55 is 差五分九点!') },
  c905: { x: 1.4, put: x => show('l30clock905', x, .1, .95), is: V('9:05 rồi! Sân ga trống trơn — kim phút quay ngược lại 8:55!', '9:05! Empty platform — the minute hand rewinds!') },
  hurry: { x: 4.2, put: x => show('l30hurry', x, .1, .95), is: V('Chuông giục thôi, chưa chỉnh kim đồng hồ!', 'That is just the bell, not the clock!') },
};

const TWO: Record<string, Step> = {
  l3s30b_intro: station(halves(tell({
    who: 'villager', name: () => ATTENDANT, line: () => 'l3s30_dei_go', next: 'l3s30b_teach1', watch: FRONT,
    enter: () => { fresh(); show('l30clock815', 0, -4.3, .95); an(-2.4, -2.9, { r: .35 }); attendant(2.4, -2.9, { r: -.35, mood: 'wave' }); place(5, .8); },
    text: () => V('Trên bảng chỉ còn giờ 9:00. Chỉnh tới 9:05 thì sân ga trống không rồi kim phút tự quay ngược! Hãy nghe lời nhắc cuối để chỉnh đúng 差五分九点 (8:55). Chú ý: 得 ở đây đọc là děi (phải).', 'Only 9:00 stays on the board. Setting 9:05 plays an empty platform and rewinds the minute hand! Listen for the last check to set 差五分九点 (8:55). Note: 得 is read děi (must) here.'),
  })), { clock: '8:15' }),
  l3s30b_teach1: station(teach({ who: 'sandy', ids: DEI, next: 'l3s30b_signs1', list: [
    { ch: '必', word: '必须', say: V('必 chắc chắn + 须 cần: bắt buộc phải làm là...', '必 certainly + 须 need: must do is...'), does: () => { clearCloth(); show('l30must', 0, -2.2, 1.05); shine(); } },
    { ch: '得', word: '得', id: 'hsk3_0087', only: PARTS.得, say: V('Ở đây 得 đọc là děi: PHẢI đi! Khác hẳn de và dé.', 'Here 得 is read děi: MUST go! Distinct from de and dé.'), does: () => { clearCloth(); show('l30dei', 0, -2.2, 1.05); shine(); } },
    { ch: '迟', word: '迟到', say: V('迟 chậm + 到 tới: đến muộn là...', '迟 slow + 到 arrive: being late is...'), does: () => { clearCloth(); show('l30tardy', 0, -2.2, 1.05); shine(); } },
    { ch: '刻', word: '刻', say: V('Một vạch 15 phút trên đồng hồ: một khắc, 一刻.', 'One 15-minute notch on the clock: a quarter, 一刻.'), does: () => { clearCloth(); show('l30quarter', 0, -2.2, 1.05); shine(); } },
  ], after: V('必须 bắt buộc, 得 (děi) phải, 迟到 đến muộn, 刻 15 phút.', '必须 must, 得 (děi) have to, 迟到 late, 刻 quarter hour.') })),
  l3s30b_signs1: station(impostor({ who: 'sandy', words: ['必须', '得', '迟到', '刻'], ids: DEI, next: 'l3s30b_hear1', say: V('Bảng giờ quanh đồng hồ bị xáo trộn. Tấm nào sai?', 'Signs around the clock got mixed up. Which one is wrong?'), after: V('Chính xác! Nghe lời nhắc cuối cùng trước giờ tàu chạy.', 'Right! Now hear the last check before departure.'), rounds: [
    { said: NEXT, stands: [
      { hz: '刻', under: thing('l30quarter'), no: V('8:15 là 八点一刻: 刻 đúng rồi.', '8:15 is 八点一刻: 刻 is right.') },
      { hz: '迟到', under: thing('l30dei'), lies: true, truth: '得' },
      { hz: '必须', under: thing('l30must'), no: V('Dấu chấm than đỏ: 必须 đúng rồi.', 'Red exclamation badge: 必须 is right.') },
    ] },
    { said: NONE, stands: [
      { hz: '刻', under: thing('l30tardy'), lies: true, truth: '迟到' },
      { hz: '得', under: thing('l30dei'), no: V('Chữ děi bên chiếc vali vội: 得 đúng rồi.', 'The děi tag on the rushing bag: 得 is right.') },
      { hz: '刻', under: thing('l30quarter'), no: V('Một khắc (15 phút): 刻 đúng thật!', 'One quarter (15 minutes): 刻 is right here!') },
    ] },
  ] })),
  l3s30b_hear1: fourByEar({ who: ATTENDANT, row: CLOCK_ROW, calls: CLOCK_CALLS, ids: DEI, next: 'l3s30b_ink1', stand: () => attendant(0, -2.7, { mood: 'wave' }), label: V('Nghe lời nhắc giờ tàu', 'Listen to the clock check'), say: V('Nghe kỹ từng câu (nhớ děi là phải!). Đi tới đúng hình!', 'Listen to each check (děi means must!). Walk to the matching prop!'), after: V('Giờ tới lượt viết lại lời nhắc lên bảng đồng hồ.', 'Now write the checks onto the clock board.') }),
  l3s30b_ink1: station(mend({ who: 'tripitaka', words: ['必须', '得', '迟到', '刻'], ids: DEI, trace: true, next: 'l3s30b_teach2', get only() { return { 得: PARTS.得, ...gaps({ 必: [2, 3, 4], 迟: [4, 5, 6], 刻: [4, 5, 6, 7] }) }; },
    holes: [
      { hz: '我必须走了。', at: 1, caption: V('tôi bắt buộc phải đi', 'I must go'), line: lineOf('l3s30_must_go') },
      { hz: '我得走了。', at: 1, caption: V('tôi phải đi (děi)', 'I have to go (děi)'), line: '得', id: 'hsk3_0087' },
      { hz: '他迟到了。', at: 1, caption: V('cậu ấy đến muộn rồi', 'he is late'), line: lineOf('l3s30_he_late') },
      { hz: '现在八点一刻。', at: 5, caption: V('tám giờ mười lăm', 'quarter past eight'), line: lineOf('l3s30_quarter') },
    ],
    say: i => [V('“Bắt buộc” 必须.', '“Must” 必须.'), V('“Phải” 得 (đọc děi!).', '“Have to” 得 (read děi!).'), V('“Đến muộn” 迟到.', '“Late” 迟到.'), V('“Khắc (15 phút)” 刻.', '“Quarter” 刻.')][i],
    after: V('Chữ 得 (děi) lưu riêng trong sổ — không đụng vào de hay dé!', '得 (děi) is saved under its own entry — de and dé stay untouched!') })),
  l3s30b_teach2: station(teach({ who: 'tripitaka', next: 'l3s30b_signs2', list: [
    { ch: '差', word: '差', say: V('Còn thiếu mấy phút trước giờ chẵn: 差五分九点.', 'Minutes short of the hour: 差五分九点.'), does: () => { clearCloth(); show('l30minus5', 0, -2.2, 1.05); shine(); } },
    { ch: '才', word: '才', say: V('Chín giờ MỚI tới: 才!', 'Not until nine: 才!'), does: () => { clearCloth(); show('l30only9', 0, -2.2, 1.05); shine(); } },
    { ch: '急', word: '急', say: V('Trái tim 心 đập nhanh vì vội: 急.', 'A hurried heart 心: 急.'), does: () => { clearCloth(); show('l30hurry', 0, -2.2, 1.05); shine(); } },
  ], after: V('差 kém (thiếu), 才 mãi mới, 急 vội.', '差 short of, 才 only then, 急 urgent.') })),
  l3s30b_signs2: station(impostor({ who: 'sandy', words: ['差', '才', '急'], next: 'l3s30b_hear2', say: V('Ba tấm biển bên đồng hồ ga. Tấm nào sai?', 'Three signs beside the station clock. Which one is wrong?'), after: V('Đúng rồi! Giờ nghe xem khi nào tàu chạy.', 'Right! Now listen for when the train leaves.'), rounds: [
    { said: NEXT, stands: [
      { hz: '才', under: thing('l30only9'), no: V('Mũi tên dừng tận 9:00 mới tới: 才 đúng rồi.', 'Timeline waiting until 9:00: 才 is right.') },
      { hz: '急', under: thing('l30minus5'), lies: true, truth: '差' },
      { hz: '急', under: thing('l30hurry'), no: V('Chuông reo gấp: 急 đúng. Tấm kia mới sai!', 'Urgent bell: 急 is right here. The other lies!') },
    ] },
    { said: NONE, stands: [
      { hz: '差', under: thing('l30minus5'), no: V('8:55 là 差五分九点: 差 đúng rồi.', '8:55 is 差五分九点: 差 is right.') },
      { hz: '差', under: thing('l30only9'), lies: true, truth: '才' },
      { hz: '急', under: thing('l30hurry'), no: V('Chuông báo gấp: 急 đúng rồi.', 'Ringing bell: 急 is right.') },
    ] },
  ] })),
  l3s30b_hear2: fourByEar({ who: ATTENDANT, row: WAIT_ROW, calls: WAIT_CALLS, next: 'l3s30b_say', stand: () => attendant(0, -2.7, { mood: 'wave' }), label: V('Nghe cách đọc giờ', 'Listen to the time'), say: V('Kém năm chín giờ, chín giờ mới tới, hay đừng vội? Đi tới đúng tấm!', 'Five to nine, not until nine, or don’t rush? Walk there!'), after: V('Rõ cả ba! Giờ đọc lệnh mở cửa lúc 8:55.', 'Clear! Now call out the 8:55 boarding order.') }),
  l3s30b_say: station(errands(beside(() => attendant(-3.3, .2, { r: .5 })), { who: 'pigsy', words: ['迟到', '得', '走', '差', '开始', '检票'], ids: DEI, whole: true, next: 'l3s30b_ink2', after: V('Câu nào cũng chuẩn! Chỉ còn chỉnh đúng đồng hồ sân ga.', 'Both orders exact! Now set the station clock itself.'), rounds: [
    { slots: [['别迟到', '别急'], ['我得', '我才'], ['走了', '来了']], want: ['别迟到', '我得', '走了'], about: ['迟到', '得', '走'], line: lineOf('l3s30_order_no_late'), does: timeOrder, gag: TIME_GAG, say: V('Nhắc trước khi đi: ĐỪNG ĐẾN MUỘN, TÔI PHẢI ĐI RỒI.', 'Say before leaving: DON’T BE LATE, I HAVE TO GO.'), said: NEXT },
    { slots: [['差五分九点', '九点五分'], ['开始', '不'], ['检票', '迟到']], want: ['差五分九点', '开始', '检票'], about: ['差', '开始', '检票'], line: lineOf('l3s30_gate_5to9'), does: gateOrder, gag: GATE_GAG, say: V('Báo giờ mở cổng: CHÍN GIỜ KÉM NĂM, BẮT ĐẦU SOÁT VÉ.', 'Announce boarding: FIVE TO NINE, CHECK TICKETS.') },
  ] })),
  l3s30b_ink2: station(mend({ who: 'tripitaka', words: ['差', '才', '急'], hide: true, next: 'l3s30b_clock', get only() { return gaps({ 差: [4, 5, 6, 7, 8], 急: [5, 6, 7, 8] }); },
    holes: [
      { hz: '差五分九点。', at: 0, caption: V('chín giờ kém năm', 'five to nine'), line: lineOf('l3s30_five_to_9') },
      { hz: '他九点才来。', at: 3, caption: V('chín giờ mới tới', 'not until nine'), line: lineOf('l3s30_not_until_9') },
      { hz: '别急。', at: 1, caption: V('đừng vội', 'don’t rush'), line: lineOf('l3s30_dont_rush') },
    ],
    say: i => [V('“Kém” 差.', '“Short of” 差.'), V('“Mãi mới” 才.', '“Only then” 才.'), V('“Vội” 急.', '“Urgent” 急.')][i],
    after: V('Tới lượt xoay đồng hồ sân ga về đúng 差五分九点!', 'Now turn the station clock to 差五分九点 (8:55)!') })),
  l3s30b_clock: station(readable(Object.assign(byEar(craft, {
    who: 'villager', kind: 'T10', words: ['差', '刻'], from: [2.8, 4.8], folk: [], next: 'l3s30b_pig', watch: FOUR,
    enter: () => { gateOpenedOnce = false; clearCloth(); for (const s of Object.values(SET_CLOCK_ROW)) s.put(s.x); attendant(0, -2.7, { mood: 'wave' }); },
    calm: () => { clearCloth(); for (const s of Object.values(SET_CLOCK_ROW)) s.put(s.x); attendant(0, -2.7, { mood: 'wave' }); },
    spots: Object.fromEntries(Object.entries(SET_CLOCK_ROW).map(([k, { x }]): [string, Spot] => [k, { x, z: 1, y: 3.3, button: V('Chỉnh giờ này', 'Set this time') }])),
    say: V('Chỉnh đồng hồ sân ga theo loa! Chọn 9:05 thì sân ga trống và kim quay ngược lại.', 'Set the station clock to the announcement! 9:05 shows an empty platform and rewinds the hand.'),
    after: () => V('Đúng 8:55! Cổng sân ga mở đúng một lần.', '8:55! The platform gate opens once.'),
    rounds: () => [{
      line: lineOf('l3s30_gate_5to9'), need: 'c855', words: ['差', '刻'],
      win: () => {
        scenery.station.clock = '8:55'; scenery.station.rewind = false;
        if (!gateOpenedOnce) { gateOpenedOnce = true; scenery.station.barrier = true; sfx.gong(); burst(2.5, 2, -6, 40, GOLD, 5); }
      },
      miss: id => {
        if (id === 'c905') { scenery.station.clock = '9:05'; scenery.station.rewind = true; sfx.thud(); }
        else if (id === 'c815') { scenery.station.clock = '8:15'; scenery.station.rewind = false; }
      },
      wrong: id => V(`${SET_CLOCK_ROW[id].is.vi} Cần 差五分九点 (8:55)!`, `${SET_CLOCK_ROW[id].is.en} We need 差五分九点 (8:55)!`),
    }],
  }), { label: V('Chỉnh đồng hồ sân ga', 'Set the station clock'), name: () => ATTENDANT })), { clock: '8:15', barrier: false }),
  l3s30b_pig: station(readable(lies({ words: ['必须', '得', '刻', '差'], ids: DEI, next: 'l3s30b_end', say: V('Bát Giới thử đọc giờ trên sân ga. Đúng thì 对, sai thì 不对!', 'Pigsy tries to read the platform clock. True: 对. False: 不对!'), after: V('Đồng hồ dừng ngay ngắn ở 8:55!', 'The clock holds steady at 8:55!'), rounds: [
    { line: lineOf('l3s30_five_to_9'), honest: true, words: ['差'], no: V('8:55 đúng là 差五分九点!', '8:55 really is 差五分九点!'), scene: () => show('l30clock855', 1.3, .1, .95) },
    { line: lineOf('l3s30_quarter'), honest: false, words: ['刻'], no: V('9:05 không phải 八点一刻 (8:15)!', '9:05 is not 八点一刻 (8:15)!'), scene: () => show('l30clock905', 1.3, .1, .95) },
    { line: lineOf('l3s30_dei_go'), honest: true, words: ['得'], no: V('Chiếc vali gấp có chữ děi: 我得走了 đúng thật!', 'Rushing bag marked děi: 我得走了 is right!'), scene: () => show('l30dei', 1.3, .1, .95) },
    { line: lineOf('l3s30_must_go'), honest: false, words: ['必须'], no: V('Đây là đồng hồ 8:15, không phải dấu đỏ 必须!', 'That is 8:15, not the red badge 必须!'), scene: () => show('l30clock815', 1.3, .1, .95) },
  ] })), { clock: '8:55', barrier: true }),
  l3s30b_end: station({ who: 'wukong', read: true, apart: true, next: 'l3s30c_intro', watch: () => FRONT, card: () => wonCard(NINE_MINUS_FIVE, g, DEI),
    enter: () => { show('l30clock855', 0, -4.2, .95); an(-2.4, -2.9, { r: .35, mood: 'cheer' }); attendant(2.4, -2.9, { r: -.35, mood: 'cheer' }); place(5, .8); tomorrow('必须', 'hsk3_0087', '迟到', '刻', '差', '才', '急'); sfx.win(); },
    say: V('8:55! Cánh cổng đã đứng yên. An giơ máy ảnh lên chờ thông báo thứ hai. Học tiếp hay nghỉ?', '8:55! The gate holds open. An lifts the camera to wait for the second announcement. Continue, or rest?') }, { clock: '8:55', barrier: true }),
};

// ---- Chapter 30C: A long exposure ----------------------------------------------------------------------------------------------------
const WAIT_TIME_ROW: Row = {
  worry: { x: -4.2, put: x => show('l30worry', x, .1, .95), is: V('Mồ hôi lấm tấm lo lắng: 着急.', 'Sweat drop, anxious: 着急.') },
  now: { x: -1.4, put: x => show('l30now', x, .1, .95), is: V('Tia chớp tới ngay lập tức: 马上.', 'Lightning fast, right away: 马上.') },
  long: { x: 1.4, put: x => show('l30long', x, .1, .95), is: V('Vạch đếm chờ rất lâu: 半天.', 'Long row of wait tallies: 半天.') },
  hurry: { x: 4.2, put: x => show('l30hurry', x, .1, .95), is: V('Chuông gấp: 急.', 'Urgent bell: 急.') },
};
const WAIT_TIME_CALLS: Call[] = [
  { need: 'worry', words: ['着急'], short: 'l3s30_worried', full: 'l3s30_worried_not', meant: V('Bạn nghe 我很着急: tôi rất SỐT RUỘT.', 'You heard 我很着急: I am very ANXIOUS.') },
  { need: 'now', words: ['马上'], short: 'l3s30_right_away', full: 'l3s30_right_away_not', meant: V('Bạn nghe 我马上到: tôi tới NGAY.', 'You heard 我马上到: arriving RIGHT AWAY.') },
  { need: 'long', words: ['半天'], short: 'l3s30_long_wait', full: 'l3s30_long_wait_not', meant: V('Bạn nghe 我等了半天: tôi đợi CẢ BUỔI.', 'You heard 我等了半天: waited a LONG TIME.') },
];
const CAM_ROW: Row = {
  cam: { x: -4.2, put: x => show('l30cam', x, .1, .95), is: V('Chiếc máy ảnh giấy gập: 相机.', 'The folding camera: 相机.') },
  photo: { x: -1.4, put: x => show('l30photo', x, .1, .95), is: V('Tấm ảnh phong cảnh gắn khung: 照片.', 'The mounted photograph: 照片.') },
  snap: { x: 1.4, put: x => show('l30snap', x, .1, .95), is: V('Khung ngắm chớp đèn chụp ảnh: 拍照.', 'Framing flash taking a shot: 拍照.') },
  long: { x: 4.2, put: x => show('l30long', x, .1, .95), is: V('Hàng vạch đợi lâu: 半天.', 'Long wait tallies: 半天.') },
};
const CAM_CALLS: Call[] = [
  { need: 'cam', words: ['相机'], short: 'l3s30_where_cam', full: 'l3s30_where_cam_not', meant: V('Bạn nghe 相机在哪儿: MÁY ẢNH ở đâu.', 'You heard 相机在哪儿: where is the CAMERA.') },
  { need: 'photo', words: ['照片'], short: 'l3s30_my_photo', full: 'l3s30_my_photo_not', meant: V('Bạn nghe 这是我的照片: đây là TẤM ẢNH của tôi.', 'You heard 这是我的照片: this is my PHOTO.') },
  { need: 'snap', words: ['拍照'], short: 'l3s30_lets_snap', full: 'l3s30_lets_snap_not', meant: V('Bạn nghe 我们拍照吧: mình CHỤP ẢNH đi.', 'You heard 我们拍照吧: let’s TAKE A PHOTO.') },
];
const HOLD_CALLS: Call[] = [
  { need: 'long', words: ['半天'], short: 'l3s30_long_wait', full: 'l3s30_long_wait_not', meant: V('Chưa vội bấm! Hành khách đợi 半天.', 'Don’t click yet! The passenger waited 半天.') },
  { need: 'now', words: ['马上'], short: 'l3s30_right_away', full: 'l3s30_right_away_not', meant: V('Nghe thông báo thứ hai: 马上到!', 'Hear the second call: 马上到!') },
  { need: 'snap', words: ['拍照'], short: 'l3s30_lets_snap', full: 'l3s30_lets_snap_not', meant: V('Giờ thì 拍照: chụp cả hai bảng!', 'Now 拍照: snap both boards!'), win: () => { scenery.station.photo = true; burst(0, 2.4, -2, 60, [0xffffff, 0xfff1cf], 7); } },
];
const camOrder = ([verb, what]: string[], right: boolean): void => {
  clearCloth();
  an(-1.4, .2, { r: .4, mood: right ? 'cheer' : 'sad' });
  show(what === '相机' ? 'l30cam' : 'l30pass', 1.3, .1, .9);
  if (verb === '不要看') show('l30worry', 2.9, .2, .75);
  poof(right);
};
const CAM_GAG = answers({
  请拿好护照: V('请拿好护照: “Cầm chắc hộ chiếu.” Hộ chiếu đâu có chụp được ảnh cả hai bảng! Chọn 相机.', '请拿好护照: “Hold the passport.” A passport cannot take a picture! Choose 相机.'),
  不要看相机: V('不要看相机: “Đừng nhìn máy ảnh.” Cả sân ga quay mặt vào tường luôn!', '不要看相机: “Don’t look at the camera.” Everybody faces the wall!'),
  不要看护照: V('不要看护照: Bát Giới che mắt lại, chẳng ai cầm máy ảnh cả.', '不要看护照: Pigsy covers his eyes and nobody holds the camera.'),
});
const snapOrder = ([who, act, end]: string[], right: boolean): void => {
  clearCloth();
  an(-1.4, .2, { r: .4, mood: right ? 'cheer' : 'wave' });
  show(act === '拍照' ? 'l30snap' : 'l30late', 1.3, .1, .9);
  poof(right);
};
const SNAP_GAG = answers({
  我们拍照吗: V('我们拍照吗: “Mình chụp à?” Hỏi rụt rè quá, rủ nhau đi bằng 吧!', '我们拍照吗: “Are we taking a photo?” Invite them with 吧!'),
  我们晚点吧: V('我们晚点吧: “Mình trễ giờ đi!” Bát Giới mừng rơn lăn ra ngủ.', '我们晚点吧: “Let’s be late!” Pigsy lies down for a nap.'),
  我们晚点吗: V('我们晚点吗: “Mình bị trễ à?” Còn 5 phút mà, chụp ảnh thôi: 拍照吧!', '我们晚点吗: “Are we late?” Still five minutes! Say 拍照吧!'),
  他们拍照吧: V('他们拍照吧: “Họ chụp đi.” Thế An An đứng ngoài khung ảnh à? Phải là 我们!', '他们拍照吧: “Let THEM take a photo.” Leave An out? Say 我们!'),
  他们拍照吗: V('他们拍照吗: Nhầm cả chủ ngữ lẫn trợ từ cuối câu!', '他们拍照吗: Wrong group and wrong ending!'),
  他们晚点吧: V('他们晚点吧: “Họ cứ trễ đi.” Quỷ Nuốt Chữ lắc đầu cười.', '他们晚点吧: The Word-Eater shakes its head and laughs.'),
  他们晚点吗: V('他们晚点吗: Chẳng ai chụp tấm ảnh nào cả!', '他们晚点吗: Nobody takes the photo at all!'),
});
const HOLD_ROW: Row = {
  worry: WAIT_TIME_ROW.worry,
  now: WAIT_TIME_ROW.now,
  long: WAIT_TIME_ROW.long,
  snap: { x: 4.2, put: x => show('l30snap', x, .1, .95), is: V('Nút bấm chụp ảnh: 拍照.', 'Camera shutter: 拍照.') },
};

const THREE: Record<string, Step> = {
  l3s30c_intro: station(halves(tell({
    who: 'villager', name: () => AN, line: () => 'l3s30_long_wait', next: 'l3s30c_teach1', watch: FRONT,
    enter: () => { fresh(); show('l30cam', 0, -4.2, .95); an(-2.4, -2.9, { r: .35, mood: 'wave' }); attendant(2.4, -2.9, { r: -.35 }); place(5, .8); },
    text: () => V('Một hành khách bảo “我等了半天” (đợi cả buổi), loa kia lại vang lên “我马上到” (tới ngay). An giữ yên chiếc máy ảnh chờ câu thứ hai kết thúc để chụp cả hai bảng trong một tấm ảnh!', 'A passenger says “我等了半天” (waited ages), while the speaker answers “我马上到” (arriving right away). An holds the camera steady until the second announcement finishes, ready to catch both boards in one shot!'),
  })), { clock: '8:55', barrier: true }),
  l3s30c_teach1: station(teach({ who: 'sandy', next: 'l3s30c_signs1', list: [
    { ch: '着', word: '着急', only: PARTS.着, say: V('着 + 急: lòng nóng như lửa, sốt ruột là...', '着 + 急: anxious and worried is...'), does: () => { clearCloth(); show('l30worry', 0, -2.2, 1.05); shine(); } },
    { ch: '马', word: '马上', say: V('Nhanh như nhảy lên lưng ngựa 马: ngay lập tức là...', 'Fast as mounting a horse 马: right away is...'), does: () => { clearCloth(); show('l30now', 0, -2.2, 1.05); shine(); } },
    { ch: '半', word: '半天', say: V('半 nửa + 天 ngày: đợi lâu lắm rồi là...', '半 half + 天 day: waiting ages is...'), does: () => { clearCloth(); show('l30long', 0, -2.2, 1.05); shine(); } },
  ], after: V('着急 sốt ruột, 马上 ngay lập tức, 半天 cả buổi (lâu).', '着急 anxious, 马上 right away, 半天 a long time.') }), { clock: '8:55', barrier: true }),
  l3s30c_signs1: station(impostor({ who: 'sandy', words: ['着急', '马上', '半天'], next: 'l3s30c_hear1', say: V('Ba tấm biển thời gian đặt cạnh sân ga. Tấm nào sai?', 'Three waiting signs beside the platform. Which one lies?'), after: V('Đúng rồi! Giờ so sánh 马上 với 半天 bằng tai.', 'Right! Now compare 马上 and 半天 by ear.'), rounds: [
    { said: NEXT, stands: [
      { hz: '着急', under: thing('l30worry'), no: V('Giọt mồ hôi lo lắng: 着急 đúng rồi.', 'Sweat drop of worry: 着急 is right.') },
      { hz: '半天', under: thing('l30now'), lies: true, truth: '马上' },
      { hz: '半天', under: thing('l30long'), no: V('Hàng vạch đếm dài dằng dặc: 半天 đúng rồi!', 'Long tally row: 半天 is right here!') },
    ] },
    { said: NONE, stands: [
      { hz: '马上', under: thing('l30long'), lies: true, truth: '半天' },
      { hz: '着急', under: thing('l30worry'), no: V('Mặt nhăn lo lắng: 着急 đúng rồi.', 'Worried face: 着急 is right.') },
      { hz: '马上', under: thing('l30now'), no: V('Tia chớp đến ngay: 马上 đúng rồi.', 'Lightning bolt: 马上 is right.') },
    ] },
  ] }), { clock: '8:55', barrier: true }),
  l3s30c_hear1: fourByEar({ who: ATTENDANT, row: WAIT_TIME_ROW, calls: WAIT_TIME_CALLS, next: 'l3s30c_ink1', stand: () => attendant(0, -2.7, { mood: 'wave' }), label: V('Nghe rồi so sánh', 'Listen and compare'), say: V('Loa báo sốt ruột, tới ngay, hay đợi cả buổi? Đi tới đúng tấm!', 'Anxious, right away, or ages? Walk to the right one!'), after: V('Nghe chuẩn! Giờ viết lại lên bảng.', 'Clear! Now write them on the board.'), state: { clock: '8:55', barrier: true } }),
  l3s30c_ink1: station(mend({ who: 'tripitaka', words: ['着急', '马上', '半天'], trace: true, next: 'l3s30c_teach2', get only() { return { 着: PARTS.着, ...gaps({ 马: [1, 2], 半: [2, 3, 4] }) }; },
    holes: [
      { hz: '我很着急。', at: 2, caption: V('tôi rất sốt ruột', 'I am very anxious'), line: lineOf('l3s30_worried') },
      { hz: '我马上到。', at: 1, caption: V('tôi đến ngay', 'I arrive right away'), line: lineOf('l3s30_right_away') },
      { hz: '我等了半天。', at: 3, caption: V('tôi đợi cả buổi', 'I waited a long time'), line: lineOf('l3s30_long_wait') },
    ],
    say: i => [V('“Sốt ruột” 着急.', '“Anxious” 着急.'), V('“Ngay lập tức” 马上.', '“Right away” 马上.'), V('“Cả buổi” 半天.', '“A long time” 半天.')][i],
    after: V('Tới lượt mở bao máy ảnh và khôi phục chữ 照片!', 'Time to open the camera sleeve and restore 照片!') }), { clock: '8:55', barrier: true }),
  l3s30c_teach2: station(teach({ who: 'tripitaka', next: 'l3s30c_signs2', list: [
    { ch: '机', word: '相机', say: V('相 hình + 机 máy móc: đồ cầm để chụp là...', '相 image + 机 machine: what you shoot with is...'), does: () => { clearCloth(); show('l30cam', 0, -2.2, 1.05); shine(); } },
    { ch: '片', word: '照片', say: V('照 ảnh + 片 tấm mỏng: tấm hình in ra là...', '照 image + 片 thin sheet: the print is a...'), does: () => { clearCloth(); show('l30photo', 0, -2.2, 1.05); shine(); } },
    { ch: '拍', word: '拍照', say: V('拍 bấm (tay 扌) + 照 ảnh: nhấn nút chụp là...', '拍 press (hand 扌) + 照 photo: taking a shot is...'), does: () => { clearCloth(); show('l30snap', 0, -2.2, 1.05); shine(); } },
  ], after: V('相机 máy ảnh, 照片 tấm ảnh, 拍照 chụp ảnh.', '相机 camera, 照片 photograph, 拍照 take a photo.') }), { clock: '8:55', barrier: true }),
  l3s30c_signs2: station(impostor({ who: 'sandy', words: ['相机', '照片', '拍照'], next: 'l3s30c_hear2', say: V('Nhãn trên bao máy ảnh bị tráo! Tấm nào sai?', 'Labels on the camera sleeve got swapped! Which one lies?'), after: V('Đúng hết! Giờ nghe An hướng dẫn chụp ảnh.', 'All right! Now listen as An lines up the shot.'), rounds: [
    { said: NEXT, stands: [
      { hz: '相机', under: thing('l30cam'), no: V('Máy ảnh có ống kính: 相机 đúng rồi.', 'Camera with lens: 相机 is right.') },
      { hz: '拍照', under: thing('l30photo'), lies: true, truth: '照片' },
      { hz: '拍照', under: thing('l30snap'), no: V('Khung ngắm chớp đèn: 拍照 đúng rồi!', 'Flashing viewfinder: 拍照 is right here!') },
    ] },
    { said: NONE, stands: [
      { hz: '照片', under: thing('l30photo'), no: V('Tấm ảnh phong cảnh: 照片 đúng rồi.', 'Landscape print: 照片 is right.') },
      { hz: '照片', under: thing('l30cam'), lies: true, truth: '相机' },
      { hz: '拍照', under: thing('l30snap'), no: V('Đang bấm máy: 拍照 đúng rồi.', 'Clicking shutter: 拍照 is right.') },
    ] },
  ] }), { clock: '8:55', barrier: true }),
  l3s30c_hear2: fourByEar({ who: AN, row: CAM_ROW, calls: CAM_CALLS, next: 'l3s30c_say', stand: () => an(0, -2.7, { mood: 'wave' }), label: V('Nghe An căn góc ảnh', 'Listen to An'), say: V('An đang tìm máy ảnh, khoe tấm ảnh, hay rủ chụp? Đi tới đúng tấm!', 'Looking for the camera, showing a photo, or taking one? Walk there!'), after: V('Đã hiểu rõ! Giờ nhắc An cầm chắc máy.', 'Clear! Now tell An to hold the camera steady.'), state: { clock: '8:55', barrier: true } }),
  l3s30c_say: station(errands(beside(() => an(-3.3, .2, { r: .5 })), { who: 'pigsy', words: ['请', '相机', '我们', '拍照', '吧'], whole: true, next: 'l3s30c_ink2', after: V('Cả sân ga nín thở. Viết lại chữ 照片 lên bìa ảnh!', 'The whole platform holds its breath. Restore 照片 on the sleeve!'), rounds: [
    { slots: [['请拿好', '不要看'], ['相机', '护照']], want: ['请拿好', '相机'], about: ['请', '相机'], line: lineOf('l3s30_take_cam'), does: camOrder, gag: CAM_GAG, say: V('Dặn An giữ yên: XIN CẦM CHẮC MÁY ẢNH.', 'Tell An: PLEASE HOLD THE CAMERA STEADY.'), said: NEXT },
    { slots: [['我们', '他们'], ['拍照', '晚点'], ['吧', '吗']], want: ['我们', '拍照', '吧'], about: ['我们', '拍照', '吧'], line: lineOf('l3s30_lets_snap'), does: snapOrder, gag: SNAP_GAG, say: V('Rủ cả nhóm: CHÚNG TA CHỤP ẢNH ĐI.', 'Invite everyone: LET’S TAKE A PHOTO.') },
  ] }), { clock: '8:55', barrier: true }),
  l3s30c_ink2: station(mend({ who: 'tripitaka', words: ['相机', '照片', '拍照'], hide: true, next: 'l3s30c_wait', get only() { return { 照: PARTS.照, ...gaps({ 相: [4, 5, 6, 7, 8], 拍: [3, 4, 5, 6, 7] }) }; },
    holes: [
      { hz: '相机在哪儿？', at: [0, 1], caption: V('máy ảnh ở đâu?', 'where is the camera?'), line: lineOf('l3s30_where_cam') },
      { hz: '这是我的照片。', at: [4, 5], caption: V('đây là ảnh của tôi', 'this is my photo'), line: lineOf('l3s30_my_photo') },
      { hz: '我们拍照吧。', at: [2, 3], caption: V('mình chụp ảnh đi', 'let’s take a photo'), line: lineOf('l3s30_lets_snap') },
    ],
    say: i => [V('“Máy ảnh” 相机.', '“Camera” 相机.'), V('Khôi phục “tấm ảnh” 照片 trên bìa!', 'Restore “photograph” 照片 on the sleeve!'), V('“Chụp ảnh” 拍照.', '“Take a photo” 拍照.')][i],
    after: V('Chữ trên bìa ảnh sáng lên! Chờ thông báo thứ hai rồi bấm máy.', 'The sleeve glows! Hold steady until the second call, then click.') }), { clock: '8:55', barrier: true }),
  l3s30c_wait: fourByEar({ who: AN, row: HOLD_ROW, calls: HOLD_CALLS, next: 'l3s30c_pig', stand: () => an(0, -2.7, { mood: 'wave' }), label: V('Chờ loa rồi chụp', 'Wait and snap'), say: V('Đợi tới câu thông báo thứ hai rồi mới chụp cả hai bảng!', 'Wait through the second announcement before snapping both boards!'), after: V('Tách! Cả hai bảng cùng hiện trong một tấm ảnh.', 'Click! Both boards appear together in one print.'), state: { clock: '8:55', barrier: true } }),
  l3s30c_pig: station(readable(lies({ words: ['着急', '马上', '相机', '照片'], next: 'l3s30c_snap', say: V('Bát Giới xem lại tấm ảnh vừa rửa. Đúng thì 对, sai thì 不对!', 'Pigsy inspects the wet print. True: 对. False: 不对!'), after: V('Bức ảnh đầu tiên đã khô hoàn toàn!', 'The first photograph has dried!'), rounds: [
    { line: lineOf('l3s30_where_cam'), honest: true, words: ['相机'], no: V('Đúng là chiếc máy ảnh 相机!', 'That really is the camera 相机!'), scene: () => show('l30cam', 1.3, .1, .95) },
    { line: lineOf('l3s30_right_away'), honest: false, words: ['马上'], no: V('Hàng vạch dài kia là 半天 (lâu lắm), không phải 马上!', 'That long tally is 半天, not 马上!'), scene: () => show('l30long', 1.3, .1, .95) },
    { line: lineOf('l3s30_my_photo'), honest: true, words: ['照片'], no: V('Tấm ảnh trong khung đúng là 照片!', 'The framed print is indeed 照片!'), scene: () => show('l30photo', 1.3, .1, .95) },
    { line: lineOf('l3s30_worried'), honest: false, words: ['着急'], no: V('Tia chớp kia là 马上 (ngay lập tức), không phải 着急!', 'That bolt is 马上 (right away), not 着急!'), scene: () => show('l30now', 1.3, .1, .95) },
  ] })), { clock: '8:55', barrier: true, photo: true }),
  l3s30c_snap: station(halves(tell({
    who: 'villager', name: () => AN, line: () => 'l3s30_today_train', next: 'l3s30c_end', watch: FRONT,
    enter: () => { show('l30final', 0, -4.3, 1.05); an(-2.4, -2.9, { r: .35, mood: 'cheer' }); attendant(2.4, -2.9, { r: -.35, mood: 'cheer' }); place(5, .8); sfx.win(); },
    text: () => V('Trong ảnh, “hôm qua” chỉ là ngày in trên tấm áp phích. Đoàn tàu thật ra tới vào HÔM NAY! Lật nhẹ tờ giấy ảnh, một tấm bản đồ phố xá hiện ngược mờ mờ phía sau...', 'In the photograph, “yesterday” is only the date on a poster. The train arrives TODAY! Behind the paper, a street map shows through in reverse...'),
  })), { clock: '8:55', barrier: true, photo: true }),
  // Exit l3s30c_end: leave outgoing next link for Stage 31 owner (l3s31a_intro).
  l3s30c_end: station({ who: 'wukong', read: true, apart: true, watch: () => FRONT, card: () => wonCard(LONG_EXPOSURE, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s30a_intro') }],
    enter: () => { show('l30final', 0, -4.3, 1.05); an(-2.4, -2.9, { r: .35, mood: 'cheer' }); attendant(2.4, -2.9, { r: -.35, mood: 'cheer' }); place(5, .8); tomorrow(...LONG_EXPOSURE); sfx.win(); },
    say: V('Tấm ảnh đầu tiên đã yên trong bìa! Mặt sau tấm ảnh ẩn một bản đồ phố in ngược dẫn sang ga kế tiếp. Nghỉ ở làng hay chơi lại chặng này?', 'The first photograph rests safely in its sleeve! On the back, a reversed street map points to the next stage. Rest in the village, or play again?') }, { clock: '8:55', barrier: true, photo: true }),
};

for (const [steps, from] of [[ONE, 'l3s30a_intro'], [TWO, 'l3s30b_intro'], [THREE, 'l3s30c_intro']] as const) onMeadow(steps, from, V('Chuyến tàu hôm qua', 'Yesterday’s train'));
