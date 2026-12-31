// Room Zero (design/stage-33-plan.md): Stage 33, in the hotel whose key hung on the picture of the cyclist.
// Chapter 33A finds the clerk and rides an elevator that has no button for one room. Chapter 33B follows the lit stairs when the power fails.
// Chapter 33C starts the desk's computer, swaps the card, and turns off the screen that hides the way out.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { byEar, type Heard } from '../play/craft';
import { counted, fresh, poof, told } from '../play/feedback';
import { readable } from '../play/listen';
import { hour, onMeadow, place } from '../play/meadow/life';
import { tomorrow } from '../play/meadow/support';
import { later } from '../play/meadow/timers';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, paint, q, solved, to, type Step, type Target } from '../play/play';
import { put, shine, show, thing } from '../play/props';
import { type Call, type Row, one } from '../play/rows';
import { both, halves } from '../play/text';
import { FOUR, ROOM } from '../play/views';
import { clearCloth, scenery, spread, type Guest, type Thing } from '../world/picnic';
import { burst } from '../world/scene';
import { craft, gaps, impostor, lies, teach } from './feast';
import { readTo } from './journey';
import { at, beside } from './lost';
import { tell } from './picnic';
import { hears } from './shop';
import { hearFour } from './stop';

/** The new words of the three chapters (20 HSK 3 entries). */
export const ZERO_A = ['宾馆', '服务', '员', '客人', '欢迎', '层', '电梯'];
export const ZERO_B = ['楼梯', '室', '卫生间', '空调', '电', '灯', '关'];
export const ZERO_C = ['开机', '关机', '卡', '换', '方便', '满意'];

const AN = V('An An', 'An'), CLERK = V('Cô lễ tân', 'The desk clerk'), GUEST = V('Giọng một vị khách', 'A guest’s voice'), NEIGHBOUR = V('Cô hàng xóm', 'The neighbour');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], X4 = [-4.2, -1.4, 1.4, 4.2] as const;

/** In the hall of the hotel, with its lamps on. */
const hall = (s: Step): Step => { const { enter } = s; return at('zero')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
/** The same hall when the power is out. */
const dark = (s: Step): Step => { const { enter } = s; return at('zero')(Object.assign(s, { enter: () => { hour(-.12); scenery.power = false; enter?.(); } })); };
const clerk = (x: number, z: number, more: Partial<Guest> = {}): void => put('clerk', x, z, more);
const pig = (x: number, z: number, more: Partial<Guest> = {}): void => put('pigsy', x, z, more);
/** What is at the end of the corridor from now on: the picture was a screen, and behind it is the door. */
const corridorEnd = (what: 'bare' | 'door'): void => { scenery.corridor = what; };
/** The hall once room zero has been found. */
const found = (s: Step): Step => { const { enter } = s; return hall(Object.assign(s, { enter: () => { corridorEnd('door'); enter?.(); } })); };
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** The same four things, standing in another order. */
const moved = (row: Row, ids: string[]): Row => Object.fromEntries(ids.map((id, i) => [id, { ...row[id], x: X4[i] }]));

// ---- Chapter 33A: The third floor ----------------------------------------------------------------------------------------------------------
const HOTEL: Row = {
  front: one(0, 'rzfront', 'Tòa nhà có biển hình chiếc giường: 宾馆.', 'A building with a bed on its sign: 宾馆.', .95),
  serve: one(1, 'rzserve', 'Khách được bưng trà tận nơi, vui quá: 服务很好.', 'A guest gets tea brought over, and is delighted: 服务很好.', .95),
  clerk: one(2, 'rzclerk', 'Người đứng sau quầy có chuông: 服务员.', 'The one behind the desk with the bell: 服务员.', .95),
  guest: one(3, 'rzguest', 'Người này kéo hành lý đi vào: 客人.', 'This one walks in with luggage: 客人.', .95),
};
const TOLD_A = {
  front: V('Câu này là 宾馆在前面: KHÁCH SẠN ở phía trước.', 'It says 宾馆在前面: the HOTEL is ahead.'), serve: V('Câu này là 这里的服务很好: PHỤC VỤ rất tốt.', 'It says 这里的服务很好: the SERVICE is very good.'),
  clerk: V('Câu này là 她是服务员: cô ấy là NHÂN VIÊN.', 'It says 她是服务员: she is one of the STAFF.'), guest: V('Câu này là 客人来了: KHÁCH tới rồi.', 'It says 客人来了: a GUEST has arrived.'),
};
const HOTEL_CALLS: Call[] = [
  { need: 'clerk', words: ['员'], short: 'l3s33_clerk', full: 'l3s33_clerk_not', meant: TOLD_A.clerk },
  { need: 'front', words: ['宾馆'], short: 'l3s33_front', full: 'l3s33_front_not', meant: TOLD_A.front },
  { need: 'guest', words: ['客人'], short: 'l3s33_guest', full: 'l3s33_guest_not', meant: TOLD_A.guest },
  { need: 'serve', words: ['服务'], short: 'l3s33_serve', full: 'l3s33_serve_not', meant: TOLD_A.serve },
];
const WAYS: Row = {
  lift: one(0, 'rzlift', 'Hai cánh cửa mở ra, có mũi tên lên xuống: 电梯.', 'Two doors slide open, with arrows up and down: 电梯.', .85),
  bed: one(1, 'rzbed', 'Đây là chiếc giường. Không ai nhắc tới nó.', 'This is a bed. Nobody spoke of it.', .95),
  welcome: one(2, 'rzwelcome', 'Cửa treo hoa, có người dang tay đón: 欢迎.', 'Flowers over the door, and open arms: 欢迎.', .95),
  three: one(3, 'rzthree', 'Chỉ tầng số 3 sáng đèn: 三层.', 'Only floor number 3 is lit: 三层.', .95),
};
const WAY_CALLS: Call[] = [
  { need: 'three', words: ['层'], short: 'l3s33_three', full: 'l3s33_three_not', meant: V('我住在三层: mình ở TẦNG ba.', '我住在三层: I am on the third FLOOR.') },
  { need: 'lift', words: ['电梯'], short: 'l3s33_lift', full: 'l3s33_lift_not', meant: V('请坐电梯: xin đi THANG MÁY.', '请坐电梯: please take the ELEVATOR.') },
  { need: 'welcome', words: ['欢迎'], short: 'l3s33_welcome', full: 'l3s33_welcome_not', meant: V('欢迎你: CHÀO MỪNG bạn!', '欢迎你: WELCOME!') },
];

let turnA = 0;
const askDesk = (): void => { clerk(-3.5, .2, { r: .4, mood: turnA === 1 ? '' : 'wave' }); show((['rzclerk', 'rzthree', 'rzlift'] as const)[turnA] ?? 'rzlift', 3.6, -.3, .75); };
/** Right: the clerk is glad. Wrong: Pigsy does what was said. */
const deskAct = (_: string[], right: boolean): void => {
  clearCloth(); if (right) clerk(-1.5, .3, { r: .4, mood: 'cheer' }); else pig(-1.4, .3, { r: .3, mood: 'angry' });
  show(right ? (['rzserve', 'rzthree', 'rzlift'] as const)[turnA] : (['cat', 'rzbed', 'rzbucket'] as const)[turnA], 1.4, 0, .9); poof(right); if (right) turnA++;
};
const DESK_ASKS: Errand[] = [
  { slots: [['她是', '猫是'], ['服务', '学习'], ['员', '票']], want: ['她是', '服务', '员'], about: ['她', '服务', '员'], line: lineOf('l3s33_clerk'), does: deskAct,
    say: V('Có người đứng sau quầy, mà bảng tên bị mất chữ. Ghép lại: CÔ ẤY LÀ NHÂN VIÊN PHỤC VỤ!', 'Somebody stands behind the desk, but the name plate lost its words. Put it back: SHE IS AN ATTENDANT!'), said: V('Bảng tên sáng lên, cô lễ tân mỉm cười. Giờ báo cho cô phòng của khách!', 'The plate lights up, and the clerk smiles. Now tell her where the guest stays!'),
    gag: got => told(got.join(''), `${{ 她是: 'Cô ấy là', 猫是: 'Mèo là' }[got[0]]} ${{ 员: 'nhân viên', 票: 'tấm vé' }[got[2]]} ${{ 服务: 'phục vụ', 学习: 'học tập' }[got[1]]}.`, `${{ 她是: 'She is', 猫是: 'The cat is' }[got[0]]} a ${{ 服务: 'service', 学习: 'study' }[got[1]]} ${{ 员: 'person', 票: 'ticket' }[got[2]]}.`, [
      V('Con mèo nhảy lên quầy, bấm chuông liên hồi. CÔ ẤY là 她.', 'The cat jumps on the desk and rings the bell without end. SHE is 她.'), V('Cô mở sách ra học, khách đứng chờ mỏi chân. PHỤC VỤ là 服务.', 'She opens a book to study, and the guests wait. SERVICE is 服务.'), V('Bát Giới xé cô làm vé! Người làm một việc gì đó là 员.', 'Pigsy tries to tear off a ticket! Somebody who does a job is 员.')], got, ['她是', '服务', '员']) },
  { slots: [['客人', '小狗'], ['住在', '坐在'], ['三层', '三点']], want: ['客人', '住在', '三层'], about: ['客人', '住', '层'], line: lineOf('l3s33_guest_three'), does: deskAct,
    say: V('Trên thẻ chìa khóa có số 3. Báo cho cô lễ tân: KHÁCH Ở TẦNG BA!', 'There is a 3 on the key. Tell the clerk: THE GUEST IS STAYING ON THE THIRD FLOOR!'), said: V('Cô lễ tân gật đầu. Giờ mời khách đi thang máy!', 'The clerk nods. Now show the guest to the elevator!'),
    gag: got => told(got.join(''), `${{ 客人: 'Khách', 小狗: 'Cún con' }[got[0]]} ${{ 住在: 'ở', 坐在: 'ngồi ở' }[got[1]]} ${{ 三层: 'tầng ba', 三点: 'ba giờ' }[got[2]]}.`, `${{ 客人: 'The guest', 小狗: 'The puppy' }[got[0]]} ${{ 住在: 'stays', 坐在: 'sits' }[got[1]]} ${{ 三层: 'on the third floor', 三点: 'at three o’clock' }[got[2]]}.`, [
      V('Cún con được phòng riêng, có cả chăn bông! KHÁCH là 客人.', 'The puppy gets a room of its own, quilt and all! A GUEST is 客人.'), V('Khách ngồi bệt giữa hành lang. Ở lại qua đêm là 住.', 'The guest sits down in the corridor. To STAY is 住.'), V('Ba giờ là giờ, không phải chỗ ở. TẦNG là 层.', 'Three o’clock is a time, not a place. A FLOOR is 层.')], got, ['客人', '住在', '三层']) },
  { slots: [['请', '别'], ['吃', '坐'], ['电梯', '椅子']], want: ['请', '坐', '电梯'], about: ['请', '坐', '电梯'], line: lineOf('l3s33_lift'), does: deskAct,
    say: V('Khách xách vali nặng trĩu. Nói: XIN MỜI ĐI THANG MÁY!', 'The guest’s case is heavy. Say: PLEASE TAKE THE ELEVATOR!'),
    gag: got => told(got.join(''), `${{ 请: 'Xin mời', 别: 'Đừng' }[got[0]]} ${{ 吃: 'ăn', 坐: got[2] === '电梯' ? 'đi' : 'ngồi' }[got[1]]} ${{ 电梯: 'thang máy', 椅子: 'ghế' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 吃: 'eat', 坐: got[2] === '电梯' ? 'take' : 'sit on' }[got[1]]} the ${{ 电梯: 'elevator', 椅子: 'chair' }[got[2]]}.`, [
      V('Khách rụt chân lại, đứng im như tượng. Mời lịch sự là 请!', 'The guest pulls back a foot and stands like a statue. To invite, say 请!'), V('Bát Giới gặm thử nút bấm. Đi thang máy cũng dùng 坐!', 'Pigsy nibbles at the buttons. To ride an elevator is 坐 too!'), V('Ngồi mãi mà ghế chẳng lên tầng nào! THANG MÁY là 电梯.', 'However long you sit, the chair does not go up! An ELEVATOR is 电梯.')], got, ['请', '坐', '电梯']) },
];

/** The elevator doors, in another order for every guest. */
const FLOORS: Record<string, { what: Thing; n: number }> = { a: { what: 'rzfla', n: 1 }, b: { what: 'rzflb', n: 2 }, c: { what: 'rzflc', n: 3 }, d: { what: 'rzfld', n: 4 } };
const DOORS = ['one', 'two', 'three', 'four'] as const, PLATES = [['b', 'd', 'a', 'c'], ['d', 'c', 'b', 'a'], ['c', 'a', 'd', 'b']];
const RIDES = [
  { floor: 'c', short: 'l3s33_three', full: 'l3s33_three_not', meant: V('Khách nói 三层: tầng BA!', 'The guest said 三层: floor THREE!') },
  { floor: 'b', short: 'l3s33_two', full: 'l3s33_two_not', meant: V('Khách nói 二层: tầng HAI!', 'The guest said 二层: floor TWO!') },
  { floor: 'a', short: 'l3s33_one', full: 'l3s33_one_not', meant: V('Khách nói 一层: tầng MỘT!', 'The guest said 一层: floor ONE!') },
];
let ride = 0;
const lifts = (): void => { clearCloth(); PLATES[ride].forEach((k, i) => show(FLOORS[k].what, X4[i], .1, .82)); };
const liftStep = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['层'], from: [2.8, 4.8], folk: [], next: 'l3s33a_pig', watch: FOUR, enter: () => { ride = 0; lifts(); }, calm: () => { ride++; lifts(); },
    spots: Object.fromEntries(DOORS.map((d, i) => [d, { x: X4[i], z: 1, y: 3.4, button: V('Bấm tầng này', 'Press this floor') }])),
    say: V('Khách nào cũng nói tầng của mình. Nghe kỹ rồi bấm đúng cửa thang!', 'Each guest names a floor. Listen well, and press the right door!'),
    after: () => V('Ting! Khách nào cũng tới đúng tầng. Nhưng phòng trên thẻ thì không có nút nào cả...', 'Ding! Every guest reached the right floor. But for the room on the key tag, there is no button at all...'),
    rounds: () => RIDES.map((d, r): Heard => ({
      line: hears(d.short, d.full), need: DOORS[PLATES[r].indexOf(d.floor)], words: ['层'], win: () => sfx.good(), next: V('Ting! Đúng tầng. Mấy cánh cửa lại đổi chỗ, nghe khách tiếp theo!', 'Ding! The right floor. The doors change places again. Listen to the next guest!'),
      wrong: id => { const n = FLOORS[PLATES[r][DOORS.indexOf(id as typeof DOORS[number])]].n; return both(n > FLOORS[d.floor].n ? V(`Tầng ${n} cao quá! Thang chở về đúng một cái mũ của Bát Giới.`, `Floor ${n} is too high! All that comes back is Pigsy’s cap.`) : V(`Tầng ${n} thấp quá! Trong thang chỉ có xô nước lau nhà.`, `Floor ${n} is too low! In the elevator stands a mop bucket.`), d.meant); },
    })),
  });
  const { go } = s;
  // A wrong floor: the elevator opens on a cap from above, or on a bucket from below.
  s.go = () => go!().map(t => t.no ? { ...t, act: () => { t.act?.(); const i = DOORS.indexOf(t.id as typeof DOORS[number]), k = PLATES[ride][i], what: Thing = FLOORS[k].n > FLOORS[RIDES[ride].floor].n ? 'rzhat' : 'rzbucket', now = ride; spread.delete(FLOORS[k].what); spread.delete('rzhat'); spread.delete('rzbucket'); show(what, X4[i], .1, .82); later(2.6, () => { if (ride === now && !q.done) lifts(); }); } } : t);
  return readable(Object.assign(s, { label: V('Nghe tầng rồi bấm thang', 'Listen and press the floor'), name: () => GUEST }));
};

const ONE: Record<string, Step> = {
  l3s33a_intro: hall(halves(tell({
    who: 'villager', name: () => AN, line: () => 'l3s33_front', next: 'l3s33a_teach1', watch: ROOM,
    enter: () => { fresh(); show('rzkey', -3.2, -3.8, .95); clerk(-1, -2.6, { r: .3 }); pig(1.7, -2.5, { r: -.3, mood: 'cheer' }); place(4.9, .7); },
    text: () => V('Bác tài trao chìa khóa rồi chạy xe đi. Người đi xe đạp trên thẻ vẫn đợi đèn, mà sổ khách sạn ghi anh ấy đã trả phòng! Cô lễ tân chỉ được phòng, nhưng thang máy không có nút tới đó.', 'The driver hands us the key and drives off. The cyclist on its tag still waits at the lights, yet the hotel book says he has checked out! The clerk can point to his room. The elevator has no button for it.'),
  }))),
  l3s33a_teach1: hall(teach({
    who: 'sandy', next: 'l3s33a_read',
    list: [
      { ch: '馆', word: '宾馆', only: PARTS.馆, say: V('宾 là khách quý. Bên trái là 饣. Viết 官: 宾馆, KHÁCH SẠN!', '宾 is an honoured guest. 饣 is on the left. Write 官: 宾馆, a HOTEL!'), does: alone('rzfront') },
      { ch: '服', word: '服务', only: PARTS.服, say: V('月 ở bên trái. Viết nửa bên phải: 服务, PHỤC VỤ!', '月 is on the left. Write the right side: 服务, to SERVE!'), does: alone('rzserve') },
      { ch: '员', word: '员', say: V('口 ở trên, 贝 ở dưới: 员, người làm một việc. 服务 + 员 là NHÂN VIÊN PHỤC VỤ!', '口 above, 贝 below: 员, somebody with a job. 服务 + 员 is an ATTENDANT!'), does: alone('rzclerk') },
      { ch: '客', word: '客人', only: PARTS.客, say: V('宀 mái nhà ở trên. Viết 各 ở dưới: 客人, KHÁCH!', '宀, a roof, is on top. Write 各 below: 客人, a GUEST!'), does: alone('rzguest') },
    ],
    after: V('服务 là phục vụ, thêm 员 thì thành người phục vụ. Cô lễ tân hiện ra sau quầy rồi!', '服务 is service. Add 员, and it is somebody who serves. There is the clerk, behind her desk!'),
  })),
  l3s33a_read: hall(readTo({
    who: 'sandy', name: V('Giấy nhắn ở quầy', 'A note from the desk'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['宾馆', '服务', '员', '客人'], row: HOTEL, next: 'l3s33a_hear1',
    say: V('Gió thổi bay hết giấy nhắn ở quầy. Đọc từng tờ rồi dán lại đúng chỗ!', 'A draught blew all the notes off the desk. Read each one, and stick it where it belongs!'),
    after: V('Giấy nhắn về đúng chỗ. Chuông quầy lại kêu leng keng!', 'Every note is back in its place. And the desk bell is ringing again!'),
    notices: [
      { line: 'l3s33_serve', words: ['服务'], need: 'serve', meant: TOLD_A.serve, said: V('Đúng, phục vụ tận nơi! Tờ tiếp theo.', 'Right, that is good service! Next note.') },
      { line: 'l3s33_guest', words: ['客人'], need: 'guest', meant: TOLD_A.guest, said: V('Đúng vị khách mới! Tờ tiếp theo.', 'The new guest it is! Next note.') },
      { line: 'l3s33_front', words: ['宾馆'], need: 'front', meant: TOLD_A.front, said: V('Đúng khách sạn! Còn một tờ.', 'The hotel! One note left.') },
      { line: 'l3s33_clerk', words: ['员'], need: 'clerk', meant: TOLD_A.clerk, said: V('', '') },
    ],
  })),
  l3s33a_hear1: hall(hearFour({
    row: moved(HOTEL, ['guest', 'clerk', 'front', 'serve']), calls: HOTEL_CALLS, next: 'l3s33a_ink1', name: () => CLERK, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find it'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Cô lễ tân nói qua điện thoại. Nghe rồi tới đúng chỗ!', 'The clerk is on the telephone. Listen, and go to the right place!'),
    after: V('Khách sạn, phục vụ, nhân viên, khách: bạn nghe ra cả!', 'Hotel, service, staff, guest: you heard them all!'),
  })),
  l3s33a_ink1: hall(mend({
    who: 'tripitaka', words: ['宾馆', '服务', '员', '客人'], trace: true, hide: true, next: 'l3s33a_teach2',
    get only() { return { 馆: PARTS.馆, 服: PARTS.服, 客: PARTS.客, ...gaps({ 员: [3, 4, 5, 6] }) }; },
    holes: [
      { hz: '宾馆', at: 1, caption: V('khách sạn', 'hotel'), line: '宾馆' },
      { hz: '服务很好', at: 0, caption: V('phục vụ rất tốt', 'very good service'), line: '服务' },
      { hz: '服务员', at: 2, caption: V('nhân viên phục vụ', 'attendant'), line: '员' },
      { hz: '客人来了', at: 0, caption: V('khách tới rồi', 'a guest has arrived'), line: '客人' },
    ],
    say: i => [V('Bát Giới ngồi lên sổ, chữ nhòe hết! “Khách sạn”: thiếu 馆.', 'Pigsy sat on the guest book and smudged it! “Hotel”: 馆 is missing.'), V('“Phục vụ rất tốt”: thiếu 服.', '“Very good service”: 服 is missing.'), V('“Nhân viên phục vụ”: chỉ thiếu 员.', '“Attendant”: only 员 is missing.'), V('“Khách tới rồi”: thiếu 客.', '“A guest has arrived”: 客 is missing.')][i],
    after: V('Sổ khách sạn đọc được rồi. Mời khách vào thôi!', 'The guest book can be read again. Let the guests in!'),
  })),
  l3s33a_teach2: hall(teach({
    who: 'tripitaka', next: 'l3s33a_signs',
    list: [
      { ch: '欢', word: '欢迎', only: PARTS.欢, say: V('又 ở bên trái. Viết 欠, cái miệng mở to: 欢, VUI!', '又 is on the left. Write 欠, an open mouth: 欢, GLAD!'), does: alone('rzwelcome') },
      { ch: '迎', word: '欢迎', only: PARTS.迎, say: V('Viết 卬 trên con đường 辶: 欢迎, CHÀO MỪNG!', 'Write 卬 on the road 辶: 欢迎, WELCOME!'), does: alone('rzwelcome') },
      { ch: '层', word: '层', only: PARTS.层, say: V('尸 như mái che. Viết 云, mây, ở trong: 层, TẦNG!', '尸 is like a roof. Write 云, a cloud, inside: 层, a FLOOR!'), does: alone('rzthree') },
      { ch: '梯', word: '电梯', only: PARTS.梯, say: V('木, gỗ, ở bên trái. Viết 弟: 梯, cái thang. Có điện 电 là THANG MÁY!', '木, wood, is on the left. Write 弟: 梯, a ladder. With power 电 it is an ELEVATOR!'), does: alone('rzlift') },
    ],
    after: V('欢迎 là chào mừng, 层 là tầng, 电梯 là thang máy.', '欢迎 is welcome, 层 a floor, 电梯 an elevator.'),
  })),
  l3s33a_signs: hall(impostor({
    who: 'sandy', words: ['欢迎', '层', '电梯', '宾馆'], next: 'l3s33a_hear2',
    say: V('Bát Giới treo biển giúp, và treo nhầm một tấm. Tấm nào?', 'Pigsy helped to hang the signs, and got one wrong. Which?'),
    after: V('Biển nào cũng đúng chỗ. Giờ nghe khách hỏi đường!', 'Every sign hangs right. Now listen to the guests!'),
    rounds: [
      { said: V('Đúng! Dang tay ở cửa là 欢迎. Thêm lượt nữa.', 'Right! Open arms at the door: 欢迎. Once more.'), stands: [
        { hz: '三层', under: thing('rzthree', .95), no: V('Tầng số 3 sáng đèn: 三层 đúng rồi.', 'Floor number 3 is lit: 三层 is right.'), words: ['层'] },
        { hz: '再见', under: thing('rzwelcome', .95), lies: true, truth: '欢迎', words: ['欢迎'] },
        { hz: '电梯', under: thing('rzlift', .85), no: V('Hai cánh cửa mở, mũi tên lên xuống: 电梯 đúng rồi.', 'Doors that slide, arrows up and down: 电梯 is right.'), words: ['电梯'] },
      ] },
      { said: V('Đúng! Cái này lên xuống được: 电梯. Lượt cuối.', 'Right! This one goes up and down: 电梯. Last one.'), stands: [
        { hz: '宾馆', under: thing('rzlift', .85), lies: true, truth: '电梯', words: ['宾馆', '电梯'] },
        { hz: '欢迎', under: thing('rzwelcome', .95), no: V('Cửa treo hoa, tay dang rộng: 欢迎 đúng rồi.', 'Flowers and open arms: 欢迎 is right.'), words: ['欢迎'] },
        { hz: '三层', under: thing('rzthree', .95), no: V('Tầng số 3 sáng đèn: 三层 đúng rồi.', 'Floor number 3 is lit: 三层 is right.'), words: ['层'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '电梯', under: thing('rzlift', .85), no: V('Hai cánh cửa mở, mũi tên lên xuống: 电梯 đúng rồi.', 'Doors that slide, arrows up and down: 电梯 is right.'), words: ['电梯'] },
        { hz: '宾馆', under: thing('rzfront', .95), no: V('Biển hình chiếc giường: 宾馆 đúng rồi.', 'A bed on the sign: 宾馆 is right.'), words: ['宾馆'] },
        { hz: '二层', under: thing('rzthree', .95), lies: true, truth: '三层', said: lineOf('l3s33_three'), words: ['层'] },
      ] },
    ],
  })),
  l3s33a_hear2: hall(hearFour({
    row: WAYS, calls: WAY_CALLS, next: 'l3s33a_say', name: () => GUEST, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Sảnh đông dần. Nghe từng người rồi tới đúng cảnh!', 'The hall is filling up. Listen to each of them, and go to the right scene!'),
    after: V('Giờ thì giúp cô lễ tân một tay!', 'Now give the clerk a hand!'),
  })),
  l3s33a_say: hall(counted(() => { turnA = 0; }, errands(beside(askDesk), {
    who: 'wukong', words: ['她', '服务', '员', '客人', '住', '层', '请', '坐', '电梯'], whole: true, next: 'l3s33a_ink2',
    after: V('Khách nào cũng có người giúp. Cô lễ tân đưa bạn tờ phiếu phòng để điền.', 'Every guest is looked after. The clerk hands you a room slip to fill in.'), rounds: DESK_ASKS,
  }))),
  l3s33a_ink2: hall(mend({
    who: 'tripitaka', words: ['欢迎', '层', '电梯'], hide: true, next: 'l3s33a_lift',
    get only() { return { 迎: PARTS.迎, 层: PARTS.层, 梯: PARTS.梯, ...gaps({ 欢: PARTS.欢, 电: [4] }) }; },
    holes: [
      { hz: '欢迎你', at: [0, 1], caption: V('chào mừng bạn', 'welcome'), line: '欢迎' },
      { hz: '住在三层', at: 3, caption: V('ở tầng ba', 'staying on the third floor'), line: '层' },
      { hz: '请坐电梯', at: [2, 3], caption: V('xin đi thang máy', 'please take the elevator'), line: '电梯' },
    ],
    say: i => [V('Điền phiếu phòng, từ trí nhớ! “Chào mừng bạn”: 欢, rồi 迎.', 'Fill in the room slip, from memory! “Welcome”: 欢, then 迎.'), V('“Ở tầng ba”: 层.', '“Staying on the third floor”: 层.'), V('“Xin đi thang máy”: 电, rồi 梯.', '“Please take the elevator”: 电, then 梯.')][i],
    after: V('Phiếu đã xong. Cô lễ tân nhờ bạn trông thang máy một lát!', 'The slip is done. The clerk asks you to mind the elevator for a moment!'),
  })),
  l3s33a_lift: hall(liftStep()),
  l3s33a_pig: hall(readable(lies({
    words: ['客人', '层', '员', '电梯'], next: 'l3s33a_end',
    say: V('Lượt hai: khách đã đổi phòng, và Bát Giới đứng quầy. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the guests have changed rooms, and Pigsy minds the desk. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới trả lại chuông quầy, còn cái mũ thì vẫn đi thang máy.', 'Pigsy gives the desk bell back. His cap is still riding the elevator.'),
    rounds: [
      { line: lineOf('l3s33_guest'), honest: false, words: ['客人'], no: V('Thang máy trống trơn, chẳng có 客人 nào!', 'The elevator is empty, there is no 客人!'), scene: () => show('rzlift', 1.4, .1, .9) },
      { line: lineOf('l3s33_clerk'), honest: true, words: ['员'], no: V('Cô ấy đứng sau quầy có chuông: 她是服务员 là đúng!', 'She stands behind the desk with the bell: 她是服务员 is true!'), scene: () => show('rzclerk', 1.4, .1) },
      { line: lineOf('l3s33_guest_three'), honest: true, words: ['层'], no: V('Người đứng ở cửa sổ tầng số 3: 三层 là đúng!', 'Somebody is at the window of floor 3: 三层 is true!'), scene: () => show('rzthree', 1.4, .1) },
      { line: lineOf('l3s33_is_lift'), honest: false, words: ['电梯'], no: V('Đây là chiếc giường, không phải 电梯!', 'This is a bed, it is no 电梯!'), scene: () => show('rzbed', 1.4, .1) },
    ],
  }))),
  l3s33a_end: hall({
    who: 'wukong', read: true, apart: true, next: 'l3s33b_intro', watch: () => ROOM, card: () => wonCard(ZERO_A, g),
    enter: () => { show('rzthree', -3.2, -3.7, .9); clerk(-1, -2.6, { r: .3, mood: 'cheer' }); pig(1.6, -2.5, { r: -.3 }); place(4.9, .6); tomorrow(...ZERO_A); sfx.win(); },
    say: V('Khách tầng ba đã ngủ yên. Trên đó có tiếng quạt chạy trong một phòng không số! Nghỉ ở đây hay đi theo tiếng quạt?', 'The guest on floor three is asleep. Up there a fan hums in a room without a number! Rest here, or follow the fan?'),
  }),
};

// ---- Chapter 33B: Follow the fan -----------------------------------------------------------------------------------------------------------
const CORRIDOR: Row = {
  bath: one(0, 'rzbath', 'Có bồn cầu và bồn rửa tay: 卫生间.', 'A toilet and a washbasin: 卫生间.', .95),
  stairs: one(1, 'rzstairs', 'Từng bậc, từng bậc đi lên: 楼梯.', 'Step after step, going up: 楼梯.', .95),
  room: one(2, 'rzclass', 'Thầy đứng bên bảng trong phòng học: 教室.', 'A teacher at the board of a classroom: 教室.', .95),
  ac: one(3, 'rzac', 'Cái máy trên tường thổi gió mát: 空调.', 'A machine on the wall blows cool air: 空调.', .95),
};
const TOLD_B = {
  stairs: V('Câu này là 请走楼梯: đi CẦU THANG BỘ.', 'It says 请走楼梯: take the STAIRS.'), room: V('Câu này là 老师在教室里: thầy ở trong PHÒNG học.', 'It says 老师在教室里: the teacher is in the classROOM.'),
  bath: V('Câu này là 卫生间在左边: NHÀ VỆ SINH ở bên trái.', 'It says 卫生间在左边: the BATHROOM is on the left.'), ac: V('Câu này là 请开空调: xin bật ĐIỀU HÒA.', 'It says 请开空调: turn on the AIR CONDITIONER.'),
};
const CORRIDOR_CALLS: Call[] = [
  { need: 'ac', words: ['空调'], short: 'l3s33_ac', full: 'l3s33_ac_not', meant: TOLD_B.ac },
  { need: 'room', words: ['室'], short: 'l3s33_class', full: 'l3s33_class_not', meant: TOLD_B.room },
  { need: 'bath', words: ['卫生间'], short: 'l3s33_bath', full: 'l3s33_bath_not', meant: TOLD_B.bath },
  { need: 'stairs', words: ['楼梯'], short: 'l3s33_stairs', full: 'l3s33_stairs_not', meant: TOLD_B.stairs },
];
const NIGHTS: Row = {
  door: one(0, 'rzdoor', 'Cánh cửa mở toang, gió lùa vào. Phải đóng lại: 关门.', 'The door stands wide open in the wind. Shut it: 关门.', .95),
  power: one(1, 'rzbattery', 'Cục pin chỉ còn một vạch đỏ: 电 sắp hết.', 'The battery is down to one red bar: hardly any 电.', .95),
  bed: one(2, 'rzbed', 'Đây là chiếc giường. Không ai nhắc tới nó.', 'This is a bed. Nobody spoke of it.', .95),
  lamp: one(3, 'rzlamp', 'Chiếc đèn còn tối om. Phải bật lên: 开灯.', 'The lamp is dark. Turn it on: 开灯.', .95),
};
const NIGHT_CALLS: Call[] = [
  { need: 'lamp', words: ['灯'], short: 'l3s33_light', full: 'l3s33_light_not', meant: V('请开灯: xin bật ĐÈN.', '请开灯: please turn on the LIGHT.') },
  { need: 'door', words: ['关'], short: 'l3s33_door', full: 'l3s33_door_not', meant: V('请关门: xin ĐÓNG cửa.', '请关门: please CLOSE the door.') },
  { need: 'power', words: ['电'], short: 'l3s33_power', full: 'l3s33_power_not', meant: V('还有电吗: còn ĐIỆN không?', '还有电吗: is there any POWER left?') },
];

let turnB = 0;
const askFloor = (): void => { clerk(-3.5, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['rzbath', 'rzac', 'rzlampon'] as const)[turnB] ?? 'rzlampon', 3.6, -.3, .78); };
const floorAct = (_: string[], right: boolean): void => {
  clearCloth(); if (right) clerk(-1.5, .3, { r: .4, mood: 'cheer' }); else pig(-1.4, .3, { r: .3, mood: 'angry' });
  show(right ? (['rzbath', 'rzac', 'rzlamp'] as const)[turnB] : (['rzstairs', 'rzbucket', 'rzdoor'] as const)[turnB], 1.4, 0, .9); poof(right); if (right) turnB++;
};
const FLOOR_ASKS: Errand[] = [
  { slots: [['卫生间', '小猫'], ['吃', '在'], ['左边', '桌子']], want: ['卫生间', '在', '左边'], about: ['卫生间', '在', '左边'], line: lineOf('l3s33_bath'), does: floorAct,
    say: V('Một vị khách ôm bụng chạy quanh. Chỉ đường: NHÀ VỆ SINH Ở BÊN TRÁI!', 'A guest hops about in a hurry. Tell them: THE BATHROOM IS ON THE LEFT!'), said: V('Vù! Khách chạy mất hút. Hành lang nóng quá, nhờ cô lễ tân bật máy lạnh đi!', 'Whoosh! Off they go. The corridor is hot now: ask the clerk for cool air!'),
    gag: got => told(got.join(''), `${{ 卫生间: 'Nhà vệ sinh', 小猫: 'Mèo con' }[got[0]]} ${{ 在: 'ở', 吃: 'ăn' }[got[1]]} ${{ 左边: 'bên trái', 桌子: 'cái bàn' }[got[2]]}.`, `${{ 卫生间: 'The bathroom', 小猫: 'The kitten' }[got[0]]} ${{ 在: got[2] === '桌子' ? 'is at' : 'is on', 吃: 'eats' }[got[1]]} ${{ 左边: 'the left', 桌子: 'the table' }[got[2]]}.`, [
      V('Khách tìm thấy mèo con, nhưng khách đang vội việc khác! NHÀ VỆ SINH là 卫生间.', 'They find a kitten, but that is not what they need! The BATHROOM is 卫生间.'), V('Nhà vệ sinh mà biết ăn thì ai dám vào? Ở là 在.', 'A thing that eats? Now nobody dares go near it! To BE somewhere is 在.'), V('Khách ngó xuống gầm bàn: không có gì! BÊN TRÁI là 左边.', 'They look under the table: nothing! The LEFT is 左边.')], got, ['卫生间', '在', '左边']) },
  { slots: [['别', '请'], ['开', '喝'], ['空调', '电视']], want: ['请', '开', '空调'], about: ['请', '开', '空调'], line: lineOf('l3s33_ac'), does: floorAct,
    say: V('Nóng chảy cả mồ hôi. Nói: XIN BẬT ĐIỀU HÒA!', 'It is boiling up here. Say: PLEASE TURN ON THE AIR CONDITIONER!'), said: V('Mát quá! Nhưng đèn trong phòng trống vẫn sáng, phí điện lắm. Nhờ cô ấy tiếp!', 'Lovely and cool! But a lamp burns in an empty room, and that wastes power. Ask again!'),
    gag: got => told(got.join(''), `${{ 请: 'Xin', 别: 'Đừng' }[got[0]]} ${{ 开: 'bật', 喝: 'uống' }[got[1]]} ${{ 空调: 'điều hòa', 电视: 'ti vi' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 开: 'turn on', 喝: 'drink' }[got[1]]} the ${{ 空调: 'air conditioner', 电视: 'television' }[got[2]]}.`, [
      V('Cô lễ tân rụt tay khỏi nút bấm. Nhờ thì phải nói 请!', 'The clerk takes her hand off the switch. To ask for something, say 请!'), V('Bát Giới hứng nước nhỏ giọt từ máy, rồi nhăn mặt. BẬT là 开.', 'Pigsy sips the drips from the machine, and pulls a face. To TURN ON is 开.'), V('Trên ti vi có tuyết rơi, mà bạn vẫn nóng! ĐIỀU HÒA là 空调.', 'It snows on the television, and you are still hot! The AIR CONDITIONER is 空调.')], got, ['请', '开', '空调']) },
  { slots: [['请', '别'], ['开', '关'], ['灯', '门']], want: ['请', '关', '灯'], about: ['请', '关', '灯'], line: lineOf('l3s33_no_light'), does: floorAct,
    say: V('Phòng không có ai mà đèn vẫn sáng. Nói: XIN TẮT ĐÈN!', 'Nobody is in the room, and the lamp is on. Say: PLEASE TURN OFF THE LIGHT!'),
    gag: got => told(got.join(''), `${{ 请: 'Xin', 别: 'Đừng' }[got[0]]} ${{ 灯: { 开: 'bật', 关: 'tắt' }[got[1]], 门: { 开: 'mở', 关: 'đóng' }[got[1]] }[got[2]]} ${{ 灯: 'đèn', 门: 'cửa' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 灯: { 开: 'turn on', 关: 'turn off' }[got[1]], 门: { 开: 'open', 关: 'close' }[got[1]] }[got[2]]} the ${{ 灯: 'light', 门: 'door' }[got[2]]}.`, [
      V('Cô lễ tân đứng im, đèn vẫn sáng trưng. Nhờ thì nói 请!', 'The clerk does nothing, and the lamp burns on. To ask, say 请!'), V('Bát Giới mang thêm ba cái đèn nữa vào! TẮT là 关.', 'Pigsy brings in three more lamps! To TURN OFF is 关.'), V('Cánh cửa kêu cọt kẹt, còn đèn vẫn sáng. ĐÈN là 灯.', 'The door creaks, and the lamp burns on. The LIGHT is 灯.')], got, ['请', '关', '灯']) },
];

/** The corridor on its spare battery: what is lit, and what each person asks for. */
const DARK_ROW: Row = {
  ac: one(0, 'rzac', 'Đây là 空调, máy điều hòa.', 'This is the 空调, the air conditioner.', .95),
  bath: one(1, 'rzbathlit', 'Đây là 卫生间, nhà vệ sinh.', 'This is the 卫生间, the bathroom.', .95),
  stairs: one(2, 'rzstairslit', 'Đây là 楼梯, cầu thang bộ.', 'These are the 楼梯, the stairs.', .95),
  desk: one(3, 'rzdesk', 'Đèn này cô lễ tân đang dùng để đọc sổ!', 'The clerk needs this lamp to read her book!', .95),
};
const DARK = [
  { need: 'stairs', words: ['电', '楼梯'], short: 'l3s33_dark_stairs', full: 'l3s33_dark_stairs_not', meant: V('Cô nói 请走楼梯: đi CẦU THANG BỘ.', 'She said 请走楼梯: take the STAIRS.'), next: V('Đúng! Bậc thang sáng dẫn lối. Pin dự phòng sắp cạn, nghe xem phải tắt gì!', 'Right! The lit steps show the way. The spare battery runs low: hear what to turn off!') },
  { need: 'bath', words: ['关', '灯', '卫生间'], short: 'l3s33_dark_bath', full: 'l3s33_dark_bath_not', meant: V('Cô nói 请关卫生间的灯: tắt đèn NHÀ VỆ SINH.', 'She said 请关卫生间的灯: turn off the BATHROOM light.'), next: V('Tách! Đèn thừa đã tắt. Còn một thứ ngốn điện nữa.', 'Click! The unused light is off. One more thing eats up power.') },
  { need: 'ac', words: ['关', '空调'], short: 'l3s33_dark_ac', full: 'l3s33_dark_ac_not', meant: V('Cô nói 请关空调: tắt ĐIỀU HÒA.', 'She said 请关空调: turn off the AIR CONDITIONER.'), next: V('', '') },
];
let off = 0;
const corridor = (): void => { clearCloth(); for (const [id, s] of Object.entries(DARK_ROW)) if (id === 'bath' && off > 1) show('rzbathdark', s.x, .1, .95); else s.put(s.x); };
const darkStep = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['电', '楼梯', '关', '灯', '卫生间', '空调'], from: [2.8, 4.8], folk: [], next: 'l3s33b_pig', watch: FOUR, enter: () => { off = 0; corridor(); }, calm: () => { off++; corridor(); },
    spots: Object.fromEntries(Object.entries(DARK_ROW).map(([id, r]) => [id, { x: r.x, z: 1, y: 3.4, button: id === 'stairs' ? V('Đi lối này', 'Go this way') : V('Tắt cái này', 'Turn this off') }])),
    say: V('Phụt! Mất điện, chỉ còn pin dự phòng. Nghe cô lễ tân, và đừng đánh thức gà trống giấy!', 'Pop! The power is out, and only the spare battery is left. Listen to the clerk, and do not wake the paper rooster!'),
    after: () => V('Quạt lặng đi, đèn cứu hộ sáng mãi. Cuối hành lang có gì đó phát sáng trong khung ảnh...', 'The fan falls silent, and the emergency lamp burns steadily. At the end of the corridor, something glows inside a picture frame...'),
    rounds: () => DARK.map((d): Heard => ({ line: hears(d.short, d.full), need: d.need, words: d.words, win: () => { sfx.good(); if (d.need === 'bath') { spread.delete('rzbathlit'); show('rzbathdark', DARK_ROW.bath.x, .1, .95); } if (d.need === 'ac') { spread.delete('rzac'); show('rzacoff', DARK_ROW.ac.x, .1, .95); } }, next: d.next, wrong: id => both(V('Ò ó o! Gà trống giấy choàng dậy.', 'Cock-a-doodle-doo! The paper rooster wakes up.'), both(DARK_ROW[id].is, d.meant)) })),
  });
  const { go } = s;
  // A wrong switch wakes the paper rooster. It crows, and goes back to sleep.
  s.go = () => go!().map(t => t.no ? { ...t, act: () => { t.act?.(); show('rzrooster', 0, -3, 1.2); later(2.6, () => { spread.delete('rzrooster'); }); } } : t);
  return readable(Object.assign(s, { label: V('Nghe rồi làm trong bóng tối', 'Listen, and act in the dark'), name: () => CLERK }));
};

const TWO: Record<string, Step> = {
  l3s33b_intro: hall(halves(tell({
    who: 'villager', name: () => CLERK, line: () => 'l3s33_stairs', next: 'l3s33b_teach1', watch: ROOM,
    enter: () => { fresh(); show('rzstairs', -3.2, -3.8, .95); clerk(-1, -2.6, { r: .2, mood: 'wave' }); pig(1.7, -2.5, { r: -.3, mood: 'sad' }); place(4.9, .7); },
    text: () => V('Có tiếng quạt vù vù từ cuối hành lang. Phòng ấy không có nút trong thang máy, nên cô lễ tân chỉ sang cầu thang. Bát Giới nhìn các bậc thang mà thở dài!', 'A fan hums at the end of the corridor. The elevator has no button for that room, so the clerk points to the stairs. Pigsy looks at all those steps and sighs!'),
  }))),
  l3s33b_teach1: hall(teach({
    who: 'sandy', next: 'l3s33b_read',
    list: [
      { ch: '楼', word: '楼梯', only: PARTS.楼, say: V('Viết 娄 cạnh cây 木: 楼, tầng lầu. Thêm 梯, cái thang: CẦU THANG BỘ!', 'Write 娄 beside the wood 木: 楼, a storey. With 梯, a ladder: the STAIRS!'), does: alone('rzstairs') },
      { ch: '室', word: '室', only: PARTS.室, say: V('宀 mái nhà ở trên. Viết 至, tới nơi: 室, PHÒNG, như trong 教室, phòng học!', '宀, a roof, is on top. Write 至, to arrive: 室, a ROOM, as in 教室, a classroom!'), does: alone('rzclass') },
      { ch: '卫', word: '卫生间', say: V('Chỉ ba nét! 卫生 là vệ sinh, 间 là gian: NHÀ VỆ SINH!', 'Just three strokes! 卫生 is hygiene, 间 a room: the BATHROOM!'), does: alone('rzbath') },
      { ch: '调', word: '空调', only: PARTS.调, say: V('空 là không khí. Bên trái là lời 讠. Viết 周: 调, chỉnh. 空调, ĐIỀU HÒA!', '空 is air. Speech 讠 is on the left. Write 周: 调, to adjust. 空调, the AIR CONDITIONER!'), does: alone('rzac') },
    ],
    after: V('电梯 chạy bằng điện, 楼梯 thì chạy bằng chân! 室 thường đi sau một chữ khác: 教室.', '电梯 runs on power, 楼梯 on your own feet! 室 mostly follows another character: 教室.'),
  })),
  l3s33b_read: hall(readTo({
    who: 'sandy', name: V('Biển ở hành lang', 'A sign in the corridor'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Treo ở đây', 'Hang it here'), words: ['楼梯', '室', '卫生间', '空调'], row: CORRIDOR, next: 'l3s33b_hear1',
    say: V('Biển hành lang rơi hết xuống sàn. Đọc từng tấm rồi treo lại!', 'The signs of the corridor are all on the floor. Read each one, and hang it up again!'),
    after: V('Hành lang có biển rồi. Suỵt, nghe tiếng quạt!', 'The corridor has its signs back. Hush, listen for the fan!'),
    notices: [
      { line: 'l3s33_class', words: ['室'], need: 'room', meant: TOLD_B.room, said: V('Đúng phòng học! Tấm tiếp theo.', 'The classroom! Next sign.') },
      { line: 'l3s33_stairs', words: ['楼梯'], need: 'stairs', meant: TOLD_B.stairs, said: V('Đúng cầu thang! Tấm tiếp theo.', 'The stairs! Next sign.') },
      { line: 'l3s33_ac', words: ['空调'], need: 'ac', meant: TOLD_B.ac, said: V('Đúng máy điều hòa! Còn một tấm.', 'The air conditioner! One sign left.') },
      { line: 'l3s33_bath', words: ['卫生间'], need: 'bath', meant: TOLD_B.bath, said: V('', '') },
    ],
  })),
  l3s33b_hear1: hall(hearFour({
    row: moved(CORRIDOR, ['bath', 'ac', 'stairs', 'room']), calls: CORRIDOR_CALLS, next: 'l3s33b_ink1', name: () => CLERK, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find it'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Cô lễ tân gọi qua loa hành lang. Nghe rồi tới đúng chỗ!', 'The clerk calls over the corridor speaker. Listen, and go to the right place!'),
    after: V('Bạn thuộc đường rồi. Tiếng quạt ở ngay gần đây!', 'You know your way about now. The fan is very near!'),
  })),
  l3s33b_ink1: hall(mend({
    who: 'tripitaka', words: ['楼梯', '室', '卫生间', '空调'], trace: true, hide: true, next: 'l3s33b_teach2',
    get only() { return { 楼: PARTS.楼, 室: PARTS.室, 调: PARTS.调 }; },
    holes: [
      { hz: '走楼梯', at: 1, caption: V('đi cầu thang bộ', 'take the stairs'), line: '楼梯' },
      { hz: '教室里', at: 1, caption: V('trong phòng học', 'in the classroom'), line: '室' },
      { hz: '卫生间', at: 0, caption: V('nhà vệ sinh', 'bathroom'), line: '卫生间' },
      { hz: '开空调', at: 2, caption: V('bật điều hòa', 'turn on the air conditioner'), line: '空调' },
    ],
    say: i => [V('Hơi nóng làm sơn trên biển chảy ra! “Đi cầu thang bộ”: thiếu 楼.', 'The heat has melted the paint! “Take the stairs”: 楼 is missing.'), V('“Trong phòng học”: chỉ thiếu 室.', '“In the classroom”: only 室 is missing.'), V('“Nhà vệ sinh”: thiếu 卫.', '“Bathroom”: 卫 is missing.'), V('“Bật điều hòa”: thiếu 调.', '“Turn on the air conditioner”: 调 is missing.')][i],
    after: V('Biển lại rõ. Ơ, đèn vừa chớp một cái!', 'The signs are clear again. Oh, the lights just flickered!'),
  })),
  l3s33b_teach2: hall(teach({
    who: 'tripitaka', next: 'l3s33b_signs',
    list: [
      { ch: '电', word: '电', say: V('Tia chớp thò cái đuôi ra ngoài: 电, ĐIỆN!', 'Lightning, with its tail sticking out: 电, POWER!'), does: alone('rzbattery') },
      { ch: '灯', word: '灯', only: PARTS.灯, say: V('Viết ngọn lửa 火 cạnh 丁: 灯, cái ĐÈN!', 'Write the fire 火 beside 丁: 灯, a LAMP!'), does: alone('rzlampon') },
      { ch: '关', word: '关', say: V('Hai chấm, rồi 天: 关, ĐÓNG cửa, TẮT đèn!', 'Two dots, then 天: 关, to CLOSE a door, to TURN OFF a light!'), does: alone('rzshut') },
    ],
    after: V('电 là điện, 灯 là đèn. 开 và 关 ngược nhau: bật và tắt, mở và đóng.', '电 is power, 灯 a lamp. 开 and 关 are opposites: on and off, open and closed.'),
  })),
  l3s33b_signs: hall(impostor({
    who: 'sandy', words: ['电', '灯', '关'], next: 'l3s33b_hear2',
    say: V('Trước khi tối hẳn, xem lại ba tấm biển này. Tấm nào sai?', 'Before it gets quite dark, check these three signs. Which one is wrong?'),
    after: V('Biển đúng cả rồi. Đèn lại chớp, có ai đang gọi!', 'All the signs are right. The lights flicker again, and somebody calls!'),
    rounds: [
      { said: V('Đúng! Cửa khép kín rồi: 门关了. Thêm lượt nữa.', 'Right! That door is closed: 门关了. Once more.'), stands: [
        { hz: '灯', under: thing('rzlampon', .95), no: V('Chiếc đèn sáng trưng: 灯 đúng rồi.', 'A lamp, shining bright: 灯 is right.'), words: ['灯'] },
        { hz: '没有电', under: thing('rzbattery', .95), no: V('Pin chỉ còn vạch đỏ: 没有电 đúng rồi.', 'The battery is in the red: 没有电 is right.'), words: ['电'] },
        { hz: '门开了', under: thing('rzshut', .95), lies: true, truth: '门关了', said: lineOf('l3s33_shut'), words: ['关'] },
      ] },
      { said: V('Đúng! Cái này là 灯. Lượt cuối.', 'Right! This is a 灯. Last one.'), stands: [
        { hz: '关门', under: thing('rzshut', .95), no: V('Cửa khép kín: 关门 đúng rồi.', 'The door is shut: 关门 is right.'), words: ['关'] },
        { hz: '书', under: thing('rzlampon', .95), lies: true, truth: '灯', words: ['灯'] },
        { hz: '没有电', under: thing('rzbattery', .95), no: V('Pin chỉ còn vạch đỏ: 没有电 đúng rồi.', 'The battery is in the red: 没有电 is right.'), words: ['电'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '有水', under: thing('rzbattery', .95), lies: true, truth: '没有电', said: lineOf('l3s33_no_power'), words: ['电'] },
        { hz: '灯', under: thing('rzlampon', .95), no: V('Chiếc đèn sáng trưng: 灯 đúng rồi.', 'A lamp, shining bright: 灯 is right.'), words: ['灯'] },
        { hz: '关门', under: thing('rzshut', .95), no: V('Cửa khép kín: 关门 đúng rồi.', 'The door is shut: 关门 is right.'), words: ['关'] },
      ] },
    ],
  })),
  l3s33b_hear2: hall(hearFour({
    row: NIGHTS, calls: NIGHT_CALLS, next: 'l3s33b_say', name: () => GUEST, stand: () => {},
    label: V('Nghe rồi tới giúp', 'Listen and go to help'), button: V('Chỗ này', 'This one'), next1: V('Giúp đúng rồi! Nghe tiếp.', 'Just what they needed! Listen again.'),
    say: V('Khách gọi ra từ trong phòng. Nghe rồi tới đúng thứ họ nói!', 'Guests call out from their rooms. Listen, and go to what they speak of!'),
    after: V('Khách yên tâm rồi. Còn hành lang thì nóng như cái lò!', 'The guests are happy. But the corridor is as hot as an oven!'),
  })),
  l3s33b_say: hall(counted(() => { turnB = 0; }, errands(beside(askFloor), {
    who: 'wukong', words: ['卫生间', '在', '左边', '请', '开', '空调', '关', '灯'], whole: true, next: 'l3s33b_ink2',
    after: V('Phòng trống tối lại, đỡ phí điện. Mà sao bóng đèn nào cũng mờ dần?', 'The empty room is dark, and no power is wasted. But why is every bulb getting dimmer?'), rounds: FLOOR_ASKS,
  }))),
  l3s33b_ink2: hall(mend({
    who: 'tripitaka', words: ['电', '灯', '关'], hide: true, next: 'l3s33b_dark',
    get only() { return { 灯: PARTS.灯, ...gaps({ 电: [4], 关: [2, 3, 4, 5] }) }; },
    holes: [
      { hz: '还有电吗', at: 2, caption: V('còn điện không', 'is there any power left'), line: '电' },
      { hz: '开灯', at: 1, caption: V('bật đèn', 'turn on the light'), line: '灯' },
      { hz: '请关门', at: 1, caption: V('xin đóng cửa', 'please close the door'), line: '关' },
    ],
    say: i => [V('Viết giấy dặn phòng khi mất điện, từ trí nhớ! “Còn điện không”: 电.', 'Write a note in case the power fails, from memory! “Is there any power left”: 电.'), V('“Bật đèn”: 灯.', '“Turn on the light”: 灯.'), V('“Xin đóng cửa”: 关.', '“Please close the door”: 关.')][i],
    after: V('Vừa kịp lúc! Đèn chớp, chớp, rồi...', 'Just in time! The lights flicker, and flicker, and...'),
  })),
  l3s33b_dark: dark(darkStep()),
  l3s33b_pig: dark(readable(lies({
    words: ['电', '关', '空调', '室'], next: 'l3s33b_end',
    say: V('Lượt hai: các công tắc đã đổi chỗ, và Bát Giới đi tuần trong bóng tối. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the switches have changed places, and Pigsy patrols the dark. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới tự làm mình sợ rồi trốn sau lưng cô lễ tân.', 'Pigsy frightens himself, and hides behind the clerk.'),
    rounds: [
      { line: lineOf('l3s33_no_power'), honest: true, words: ['电'], no: V('Pin chỉ còn vạch đỏ: 没有电了 là đúng!', 'The battery is in the red: 没有电了 is true!'), scene: () => show('rzbattery', 1.4, .1) },
      { line: lineOf('l3s33_shut'), honest: false, words: ['关'], no: V('Cửa vẫn mở toang, gió lùa kìa: chưa 关!', 'The door is wide open, feel the wind: nobody has 关 it!'), scene: () => show('rzdoor', 1.4, .1) },
      { line: lineOf('l3s33_is_ac'), honest: false, words: ['空调'], no: V('Đây là cầu thang, không phải 空调!', 'These are stairs, not an 空调!'), scene: () => show('rzstairslit', 1.4, .1) },
      { line: lineOf('l3s33_class'), honest: true, words: ['室'], no: V('Thầy đứng bên bảng: 老师在教室里 là đúng!', 'The teacher is at the board: 老师在教室里 is true!'), scene: () => show('rzclass', 1.4, .1) },
    ],
  }))),
  l3s33b_end: dark({
    who: 'wukong', read: true, apart: true, next: 'l3s33c_intro', watch: () => ROOM, card: () => wonCard(ZERO_B, g),
    enter: () => { show('rzstairslit', -3.2, -3.7, .95); clerk(-1, -2.6, { r: .3, mood: 'cheer' }); pig(1.6, -2.5, { r: -.3, mood: 'sad' }); place(4.9, .6); tomorrow(...ZERO_B); sfx.win(); },
    say: V('Đèn cứu hộ đã sáng. Mất điện rồi mà tấm ảnh cuối hành lang vẫn phát sáng! Nghỉ ở đây hay tới xem?', 'The emergency lamp is lit. The power is out, and still the picture at the end of the corridor glows! Rest here, or go and look?'),
  }),
};

// ---- Chapter 33C: No power in a picture ------------------------------------------------------------------------------------------------------
const DEVICES: Row = {
  phone: one(0, 'rzphoneoff', 'Màn hình điện thoại đen kịt, dấu nguồn bị gạch chéo: 关机.', 'The phone is black, its power mark crossed out: 关机.', .95),
  card: one(1, 'rzcard', 'Tấm thẻ có hình chìa khóa để mở phòng: 卡.', 'A card with a key on it, to open a room: 卡.', .95),
  power: one(2, 'rzbattery', 'Đây là cục pin. Không ai nhắc tới nó.', 'This is a battery. Nobody spoke of it.', .95),
  boot: one(3, 'rzboot', 'Ngón tay sắp bấm nút nguồn của máy tính: 开机.', 'A finger is about to press the computer’s power button: 开机.', .95),
};
const DEVICE_CALLS: Call[] = [
  { need: 'card', words: ['卡'], short: 'l3s33_card', full: 'l3s33_card_not', meant: V('这是你的卡: đây là THẺ của bạn.', '这是你的卡: this is your CARD.') },
  { need: 'boot', words: ['开机'], short: 'l3s33_boot', full: 'l3s33_boot_not', meant: V('请开机: xin BẬT MÁY.', '请开机: please TURN IT ON.') },
  { need: 'phone', words: ['关机'], short: 'l3s33_phone', full: 'l3s33_phone_not', meant: V('手机关机了: điện thoại TẮT MÁY rồi.', '手机关机了: the phone is SWITCHED OFF.') },
];
const OPINIONS: Row = {
  unhappy: one(0, 'rzunhappy', 'Vị khách này mặt mày xám xịt, có dấu X đỏ: 不满意.', 'Grey clouds and a red cross over this guest: 不满意.', .95),
  handy: one(1, 'rzhandy', 'Ngay cửa có xe buýt, có tiệm, có tàu điện: 方便.', 'A bus, a shop and the metro at the door: 方便.', .95),
  happy: one(2, 'rzhappy', 'Vị khách này giơ cao hai tay, sao bay quanh: 满意.', 'This guest throws up both arms, stars all around: 满意.', .95),
  swap: one(3, 'rzswap', 'Hai cánh cửa và hai mũi tên đổi chiều: 换.', 'Two doors, and two arrows changing places: 换.', .95),
};
const TOLD_C = {
  swap: V('Câu này là 我想换房间: muốn ĐỔI phòng.', 'It says 我想换房间: they want to CHANGE rooms.'), handy: V('Câu này là 这儿很方便: ở đây rất TIỆN.', 'It says 这儿很方便: it is very CONVENIENT here.'),
  happy: V('Câu này là 我很满意: rất HÀI LÒNG.', 'It says 我很满意: very SATISFIED.'), unhappy: V('Câu này là 我不满意: KHÔNG hài lòng.', 'It says 我不满意: NOT satisfied.'),
};
const OPINION_CALLS: Call[] = [
  { need: 'happy', words: ['满意'], short: 'l3s33_happy', full: 'l3s33_happy_not', meant: TOLD_C.happy },
  { need: 'handy', words: ['方便'], short: 'l3s33_handy', full: 'l3s33_handy_not', meant: TOLD_C.handy },
  { need: 'swap', words: ['换'], short: 'l3s33_swap', full: 'l3s33_swap_not', meant: TOLD_C.swap },
];

let turnC = 0;
const askRoom = (): void => { clerk(-3.5, .2, { r: .4, mood: turnC === 2 ? 'wave' : '' }); show((['rzswap', 'rzhandy', 'rzcard'] as const)[turnC] ?? 'rzcard', 3.6, -.3, .75); };
const roomAct = (_: string[], right: boolean): void => {
  clearCloth(); if (right) clerk(-1.5, .3, { r: .4, mood: 'cheer' }); else pig(-1.4, .3, { r: .3, mood: 'angry' });
  show(right ? (['rzswap', 'rzhandy', 'rzhappy'] as const)[turnC] : (['cat', 'rzbucket', 'rzbed'] as const)[turnC], 1.4, 0, .9); poof(right); if (right) turnC++;
};
const ROOM_ASKS: Errand[] = [
  { slots: [['我想', '小狗想'], ['吃', '换'], ['房间', '米饭']], want: ['我想', '换', '房间'], about: ['我', '换', '房间'], line: lineOf('l3s33_swap'), does: roomAct,
    say: V('Thẻ này mở ra phòng để chổi! Nói với cô lễ tân: MÌNH MUỐN ĐỔI PHÒNG!', 'This card opens the broom cupboard! Tell the clerk: I’D LIKE TO CHANGE ROOMS!'), said: V('“Được chứ!” Cô mở sổ phòng. Khen chỗ này một câu đi!', '“Of course!” She opens the room book. Now say something nice about the place!'),
    gag: got => told(got.join(''), `${{ 我想: 'Mình', 小狗想: 'Cún con' }[got[0]]} muốn ${{ 换: 'đổi', 吃: 'ăn' }[got[1]]} ${{ 房间: 'phòng', 米饭: 'cơm' }[got[2]]}.`, `${{ 我想: 'I want', 小狗想: 'The puppy wants' }[got[0]]} to ${{ 换: 'change', 吃: 'eat' }[got[1]]} the ${{ 房间: 'room', 米饭: 'rice' }[got[2]]}.`, [
      V('Cún con được phòng mới, còn bạn vẫn ở với mấy cái chổi! MÌNH là 我.', 'The puppy gets a new room, and you stay with the brooms! I is 我.'), V('Bát Giới cắn luôn cái chân giường. ĐỔI là 换.', 'Pigsy bites a leg off the bed. To CHANGE is 换.'), V('Bữa tối đã tới, mà phòng thì vẫn thế! PHÒNG là 房间.', 'Dinner arrives, and the room is the same! A ROOM is 房间.')], got, ['我想', '换', '房间']) },
  { slots: [['这儿', '老师'], ['不', '很'], ['方便', '便宜']], want: ['这儿', '很', '方便'], about: ['这儿', '很', '方便'], line: lineOf('l3s33_handy'), does: roomAct,
    say: V('Xe buýt đỗ ngay cửa, tiệm ở ngay bên cạnh. Nói: Ở ĐÂY RẤT TIỆN!', 'The bus stops at the door, and there is a shop next to it. Say: IT IS VERY CONVENIENT HERE!'), said: V('Cô lễ tân đỏ mặt vì vui. Giờ cô muốn biết ý khách, giúp cô hỏi nhé!', 'The clerk blushes with joy. Now she wants to know what guests think. Help her ask!'),
    gag: got => told(got.join(''), `${{ 这儿: 'Ở đây', 老师: 'Thầy giáo' }[got[0]]} ${{ 很: 'rất', 不: 'không' }[got[1]]} ${{ 方便: 'tiện', 便宜: 'rẻ' }[got[2]]}.`, `${{ 这儿: 'It', 老师: 'The teacher' }[got[0]]} is ${{ 很: 'very', 不: 'not' }[got[1]]} ${{ 方便: 'convenient', 便宜: 'cheap' }[got[2]]}${{ 这儿: ' here', 老师: '' }[got[0]]}.`, [
      V('Thầy giáo ló đầu ra: “Ai nói gì tôi đấy?” Ở ĐÂY là 这儿.', 'The teacher looks round the door: “Are you talking about me?” HERE is 这儿.'), V('Cô lễ tân buồn thiu. RẤT là 很!', 'The clerk’s face falls. VERY is 很!'), V('Cô vội giơ bảng giá lên, dài lắm! TIỆN là 方便.', 'She holds up the price list, and it is a long one! CONVENIENT is 方便.')], got, ['这儿', '很', '方便']) },
  { slots: [['你', '电视'], ['满意', '下雨'], ['吗', '了']], want: ['你', '满意', '吗'], about: ['你', '满意', '吗'], line: lineOf('l3s33_ask'), does: roomAct,
    say: V('Hỏi khách giúp cô lễ tân: BẠN CÓ HÀI LÒNG KHÔNG?', 'Ask the guest for the clerk: ARE YOU SATISFIED?'),
    gag: got => told(got.join(''), `${{ 你: 'Bạn', 电视: 'Ti vi' }[got[0]]} ${{ 满意: 'hài lòng', 下雨: 'mưa' }[got[1]]} ${{ 吗: 'không?', 了: 'rồi.' }[got[2]]}`, got[2] === '吗' ? `${{ 你: 'Are you', 电视: 'Is the television' }[got[0]]} ${{ 满意: 'satisfied', 下雨: 'raining' }[got[1]]}?` : `${{ 你: 'You are', 电视: 'The television is' }[got[0]]} ${{ 满意: 'satisfied', 下雨: 'raining' }[got[1]]} now.`, [
      V('Ti vi rè rè, không trả lời. Hỏi BẠN: 你.', 'The television crackles, and gives no answer. Ask YOU: 你.'), V('Khách bật ô ngay giữa phòng. HÀI LÒNG là 满意.', 'The guest opens an umbrella indoors. SATISFIED is 满意.'), V('Đó là câu kể, khách chỉ gật gù. Muốn HỎI thì thêm 吗!', 'That is a statement, and the guest just nods. To ASK, end with 吗!')], got, ['你', '满意', '吗']) },
];

/** The clerk asks the player, and either answer is a good one. Nothing is counted, and nothing is kept. */
const opinionStep = (): Step => {
  let glad = true;
  return {
    who: 'villager', name: () => CLERK, label: V('Bạn thấy thế nào?', 'What do you think?'), next: 'l3s33c_power', apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }),
    say: V('Giờ cô hỏi chính bạn: 你满意吗？ Nghĩ sao thì nói vậy, câu nào cũng được!', 'Now she asks you: 你满意吗？ Say what you really think. Either answer is fine!'),
    get after() { return glad ? V('Cô lễ tân ghi vào sổ một ngôi sao. “Vậy mình đổi sang phòng cuối cùng nhé.”', 'The clerk draws a star in her book. “Then let us change to the very last room.”') : V('Cô lễ tân gật đầu: “Cảm ơn bạn đã nói thật! Vậy phải đổi phòng thôi.”', 'The clerk nods: “Thank you for being honest! Then we must change your room.”'); },
    get line() { return lineOf(!q.done ? 'l3s33_ask' : glad ? 'l3s33_happy' : 'l3s33_unhappy'); }, hear: true,
    enter: () => { glad = true; place(0, 5.2); q.look = 0; clearCloth(); clerk(0, -2.4, { mood: 'wave' }); show('rzhappy', -3.2, 0, .95); show('rzunhappy', 3.2, 0, .95); },
    go: () => [true, false].map((yes): Target => ({ x: yes ? -3.2 : 3.2, z: 1.1, reach: 1.3, y: 3.2, id: yes ? 'happy' : 'unhappy', button: yes ? V('我很满意: hài lòng', '我很满意: satisfied') : V('我不满意: chưa hài lòng', '我不满意: not satisfied'), act: () => { glad = yes; burst(yes ? -3.2 : 3.2, 1.6, .4, 30, GOLD); clerk(0, -2.4, { mood: 'cheer' }); solved(lineOf(yes ? 'l3s33_happy' : 'l3s33_unhappy')); } })),
  };
};

/** The desk's computer comes on, the right card is chosen, and the screen that hides the way out goes off. Turning the wrong one off only means starting it again. */
const powerStep = (): Step => {
  let on = false, card = false, busy = false;
  const phase = (): 'boot' | 'card' | 'off' => !on ? 'boot' : !card ? 'card' : 'off', LINES = { boot: 'l3s33_boot', card: 'l3s33_room0', off: 'l3s33_off' } as const;
  const lay = (): void => {
    clearCloth(); if (phase() === 'card') { show('rzcardh', -3.4, 0); show('rzcardz', 0, 0); show('rzcardc', 3.4, 0); return; }
    show(on ? 'rztermon' : 'rztermoff', -3.2, 0); show('rzscreen', 2.7, -.6, .95); clerk(-.4, -1.6, { r: -.3 });
  };
  const tellIt = (m: Both): void => { q.msg = m; paint(); };
  /** Lets a moment pass, then shows what is there now and says what is wanted. */
  const go = (m: Both): void => { busy = true; tellIt(m); later(1.6, () => { busy = false; lay(); place(0, 5.2); q.look = 0; say(lineOf(LINES[phase()])); paint(); }); };
  return {
    who: 'villager', name: () => CLERK, label: V('Bật máy, đổi thẻ, tắt màn hình', 'Turn on, change the card, turn off'), next: 'l3s33c_pig', apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }), hear: true, get line() { return lineOf(q.done ? LINES.off : LINES[phase()]); },
    say: () => ({
      boot: V('Cô lễ tân nói 请开机. Máy nào đang tắt? Bật nó lên!', 'The clerk says 请开机. Which machine is off? Turn it on!'),
      card: V('Máy chạy rồi! Khách trên thẻ nói 请给我零号房间的卡. Lấy đúng tấm thẻ!', 'It works! The guest on the tag says 请给我零号房间的卡. Take the right card!'),
      off: V('Tấm ảnh phát sáng này chỉ là một cái màn hình! Cô nói 请关机. Tắt cái đang che lối ra!', 'This glowing picture is only a screen! She says 请关机. Turn off the one that hides the way out!'),
    })[phase()],
    after: V('Phụt! Màn hình tắt, tấm ảnh biến mất. Sau nó là một cánh cửa có số 0!', 'Pop! The screen goes black, and the picture is gone. Behind it is a door with the number 0!'),
    enter: () => { on = false; card = false; busy = false; corridorEnd('bare'); place(0, 5.2); q.look = 0; lay(); },
    go: (): Target[] => busy ? [] : phase() === 'card' ? ([['eight', -3.4, 8], ['zero', 0, 0], ['three', 3.4, 3]] as const).map(([id, x, n]): Target => ({ x, z: 1.1, reach: 1.25, y: 3.1, id, poor: n !== 0, button: V('Lấy thẻ này', 'Take this card'), act: () => {
      if (n) { sfx.thud(); tellIt(V(`Thẻ này mở phòng số ${n}, có người đang ngủ! 零号 là số KHÔNG.`, `This card opens room ${n}, and somebody is asleep in there! 零号 is number ZERO.`)); return; }
      card = true; sfx.good(); burst(x, 1.6, .4, 34, GOLD); go(V('Thẻ phòng số 0! Quẹt thẻ, tấm ảnh trên tường nhấp nháy...', 'The card of room zero! Swipe it, and the picture on the wall flickers...'));
    } })) : [
      { x: -3.2, z: 1.1, reach: 1.3, y: 3, id: 'terminal', poor: on, button: on ? V('Tắt máy này', 'Turn this off') : V('Bật máy này', 'Turn this on'), act: () => {
        on = !on; if (on) { sfx.good(); burst(-3.2, 1.6, .4, 30, GOLD); go(card ? V('Máy ở quầy chạy lại rồi. Thẻ vẫn còn đó!', 'The desk computer is running again. And the card is still in it!') : V('Tít! Máy ở quầy sáng lên.', 'Beep! The desk computer lights up.')); } else { sfx.thud(); go(V('Ối, đó là máy của cô lễ tân! Phải bật lại đã: 开机.', 'Oops, that is the clerk’s own computer! It has to be started again: 开机.')); }
      } },
      { x: 2.7, z: 1.1, reach: 1.3, y: 3.2, id: 'screen', poor: !on, button: on ? V('Tắt màn hình này', 'Turn this off') : V('Bật màn hình này', 'Turn this on'), act: () => {
        if (!on) { sfx.thud(); tellIt(V('Màn hình này sáng sẵn rồi. 开机 là bật cái đang TẮT!', 'This screen is on already. 开机 is for the one that is OFF!')); return; }
        spread.delete('rzscreen'); show('rzexit', 2.7, -.6, .95); burst(2.7, 1.8, .2, 50, GOLD, 6); sfx.win(); solved(lineOf('l3s33_off'));
      } },
    ],
  };
};

const THREE: Record<string, Step> = {
  l3s33c_intro: dark(halves(tell({
    who: 'villager', name: () => GUEST, line: () => 'l3s33_swap', next: 'l3s33c_teach1', watch: ROOM,
    enter: () => { fresh(); corridorEnd('bare'); show('rzscreen', -3.2, -4, .85); clerk(-.9, -2.6, { r: -.2 }); pig(1.7, -2.5, { r: -.3, mood: 'sad' }); place(4.9, .7); },
    text: () => V('Chỗ đáng lẽ là phòng số 0 lại treo một tấm ảnh, và nó phát sáng dù đã mất điện. Trong ảnh có tiếng người đi xe đạp! Anh ấy kẹt trong căn phòng chụp cho đẹp, và muốn đổi sang phòng thật.', 'Where room zero should be hangs a picture, and it glows though the power is out. The cyclist’s voice comes out of it! He is stuck in a room made for a photo, and wants to change to a real one.'),
  }))),
  l3s33c_teach1: hall(teach({
    who: 'sandy', next: 'l3s33c_signs1',
    list: [
      { ch: '机', word: '开机', say: V('木 gỗ + 几: 机, cái máy. 开 bật + 机 máy: 开机, BẬT MÁY!', '木 wood + 几: 机, a machine. 开 on + 机 machine: 开机, to TURN ON!'), does: alone('rzboot') },
      { ch: '关', word: '关机', say: V('关 tắt + 机 máy: 关机, TẮT MÁY!', '关 off + 机 machine: 关机, to TURN OFF!'), does: alone('rzphoneoff') },
      { ch: '卡', word: '卡', say: V('上 ở trên, 下 ở dưới, dính vào nhau: 卡, tấm THẺ!', '上 above and 下 below, stuck together: 卡, a CARD!'), does: alone('rzcard') },
    ],
    after: V('Có điện lại rồi! 开机 là bật máy, 关机 là tắt máy, 卡 là thẻ.', 'The power is back! 开机 is to turn on, 关机 to turn off, 卡 a card.'),
  })),
  l3s33c_signs1: hall(impostor({
    who: 'sandy', words: ['开机', '关机', '卡'], next: 'l3s33c_hear1',
    say: V('Quầy lễ tân dán lại nhãn cho đồ điện tử. Nhãn nào sai?', 'The desk has put new labels on its gadgets. Which one is wrong?'),
    after: V('Nhãn đúng hết! Giờ nghe cô lễ tân.', 'All the labels are right! Now listen to the clerk.'),
    rounds: [
      { said: V('Đúng! Điện thoại này đã 关机. Thêm lượt nữa.', 'Right! This phone is 关机. Once more.'), stands: [
        { hz: '卡', under: thing('rzcard', .95), no: V('Tấm thẻ có hình chìa khóa: 卡 đúng rồi.', 'A card with a key on it: 卡 is right.'), words: ['卡'] },
        { hz: '开机', under: thing('rzphoneoff', .95), lies: true, truth: '关机', words: ['开机', '关机'] },
        { hz: '开机', under: thing('rzboot', .95), no: V('Ngón tay sắp bấm nút nguồn: 开机 đúng rồi.', 'A finger on the power button: 开机 is right.'), words: ['开机'] },
      ] },
      { said: V('Đúng! Đây là 卡. Lượt cuối.', 'Right! This is a 卡. Last one.'), stands: [
        { hz: '关机', under: thing('rzphoneoff', .95), no: V('Màn hình đen, dấu nguồn bị gạch: 关机 đúng rồi.', 'A black screen, the power mark crossed out: 关机 is right.'), words: ['关机'] },
        { hz: '开机', under: thing('rzboot', .95), no: V('Ngón tay sắp bấm nút nguồn: 开机 đúng rồi.', 'A finger on the power button: 开机 is right.'), words: ['开机'] },
        { hz: '椅子', under: thing('rzcard', .95), lies: true, truth: '卡', words: ['卡'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '关机', under: thing('rzboot', .95), lies: true, truth: '开机', words: ['关机', '开机'] },
        { hz: '卡', under: thing('rzcard', .95), no: V('Tấm thẻ có hình chìa khóa: 卡 đúng rồi.', 'A card with a key on it: 卡 is right.'), words: ['卡'] },
        { hz: '关机', under: thing('rzphoneoff', .95), no: V('Màn hình đen, dấu nguồn bị gạch: 关机 đúng rồi.', 'A black screen, the power mark crossed out: 关机 is right.'), words: ['关机'] },
      ] },
    ],
  })),
  l3s33c_hear1: hall(hearFour({
    row: DEVICES, calls: DEVICE_CALLS, next: 'l3s33c_ink1', name: () => CLERK, stand: () => {},
    label: V('Nghe rồi tìm đúng thứ', 'Listen and find it'), button: V('Thứ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Cô lễ tân bận tối mắt. Nghe rồi tới đúng thứ cô nói!', 'The clerk has her hands full. Listen, and go to what she speaks of!'),
    after: V('Bật, tắt, hay thẻ: bạn không nhầm cái nào!', 'On, off, or the card: you never mixed them up!'),
  })),
  l3s33c_ink1: hall(mend({
    who: 'tripitaka', words: ['开机', '关机', '卡'], trace: true, hide: true, next: 'l3s33c_teach2',
    get only() { return gaps({ 开: [2, 3], 机: [4, 5], 关: [2, 3, 4, 5], 卡: [2, 3, 4] }); },
    holes: [
      { hz: '请开机', at: [1, 2], caption: V('xin bật máy', 'please turn it on'), line: '开机' },
      { hz: '关机了', at: [0, 1], caption: V('tắt máy rồi', 'it is switched off'), line: '关机' },
      { hz: '你的卡', at: 2, caption: V('thẻ của bạn', 'your card'), line: '卡' },
    ],
    say: i => [V('Mất điện làm bảng hướng dẫn mất chữ! “Xin bật máy”: 开, rồi 机.', 'The power cut wiped the instructions! “Please turn it on”: 开, then 机.'), V('“Tắt máy rồi”: 关, rồi 机.', '“It is switched off”: 关, then 机.'), V('“Thẻ của bạn”: 卡.', '“Your card”: 卡.')][i],
    after: V('Hướng dẫn đã đủ chữ. Giờ hỏi xem khách muốn gì!', 'The instructions are whole again. Now find out what the guests want!'),
  })),
  l3s33c_teach2: hall(teach({
    who: 'tripitaka', next: 'l3s33c_read',
    list: [
      { ch: '换', word: '换', only: PARTS.换, say: V('Bàn tay 扌 ở bên trái. Viết 奂: 换, ĐỔI!', 'A hand 扌 is on the left. Write 奂: 换, to CHANGE!'), does: alone('rzswap') },
      { ch: '方', word: '方便', say: V('方 + 便: 方便, TIỆN LỢI! 便 này cũng có trong 便宜, nhưng ở đó đọc là pián.', '方 + 便: 方便, CONVENIENT! The same 便 is in 便宜, but there it is said pián.'), does: alone('rzhandy') },
      { ch: '满', word: '满意', only: PARTS.满, say: V('氵 nước ở bên trái, 艹 ở trên. Viết 两: 满, ĐẦY!', '氵, water, is on the left, 艹 on top. Write 两: 满, FULL!'), does: alone('rzhappy') },
      { ch: '意', word: '满意', only: PARTS.意, say: V('Viết trái tim 心 ở dưới: ý muốn được đầy đủ, 满意, HÀI LÒNG!', 'Write the heart 心 below: a wish filled to the brim, 满意, SATISFIED!'), does: alone('rzhappy') },
    ],
    after: V('换 là đổi, 方便 là tiện, 满意 là hài lòng.', '换 is to change, 方便 convenient, 满意 satisfied.'),
  })),
  l3s33c_read: hall(readTo({
    who: 'sandy', name: V('Sổ góp ý', 'The comment book'), label: V('Đọc rồi tìm đúng người viết', 'Read and find who wrote it'), button: V('Của người này', 'This one wrote it'), words: ['换', '方便', '满意'], row: OPINIONS, next: 'l3s33c_hear2',
    say: V('Sổ góp ý mà không ai ký tên! Đọc từng câu: ai viết, hoặc họ nói về cảnh nào?', 'A comment book, and nobody signed it! Read each line: who wrote it, or which scene is it about?'),
    after: V('Mỗi người một ý, cô lễ tân đều ghi lại.', 'Everyone sees it differently, and the clerk writes it all down.'),
    notices: [
      { line: 'l3s33_handy', words: ['方便'], need: 'handy', meant: TOLD_C.handy, said: V('Đúng, xuống nhà là có xe! Câu tiếp theo.', 'Right, a bus at the door! Next line.') },
      { line: 'l3s33_unhappy', words: ['满意'], need: 'unhappy', meant: TOLD_C.unhappy, said: V('Đúng, có chữ 不! Câu tiếp theo.', 'Right, there is a 不 in it! Next line.') },
      { line: 'l3s33_swap', words: ['换'], need: 'swap', meant: TOLD_C.swap, said: V('Đúng, đổi phòng! Còn một câu.', 'Right, a change of rooms! One line left.') },
      { line: 'l3s33_happy', words: ['满意'], need: 'happy', meant: TOLD_C.happy, said: V('', '') },
    ],
  })),
  l3s33c_hear2: hall(hearFour({
    row: moved(OPINIONS, ['happy', 'swap', 'unhappy', 'handy']), calls: OPINION_CALLS, next: 'l3s33c_say', name: () => GUEST, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Khách nói ý của mình ngay tại quầy. Nghe rồi tới đúng cảnh!', 'The guests speak their minds at the desk. Listen, and go to the right scene!'),
    after: V('Ai vui, ai muốn đổi, bạn nghe ra hết!', 'Who is happy, who wants to change: you heard it all!'),
  })),
  l3s33c_say: hall(counted(() => { turnC = 0; }, errands(beside(askRoom), {
    who: 'wukong', words: ['我', '换', '房间', '这儿', '很', '方便', '你', '满意', '吗'], whole: true, next: 'l3s33c_ink2',
    after: V('Khách cười: “Hỏi hay đấy!” Cô lễ tân nhờ bạn ghi lại vào sổ.', 'The guest laughs: “What a good question!” The clerk asks you to put it in her book.'), rounds: ROOM_ASKS,
  }))),
  l3s33c_ink2: hall(mend({
    who: 'tripitaka', words: ['换', '方便', '满意'], hide: true, next: 'l3s33c_ask',
    get only() { return { 换: PARTS.换, 便: PARTS.便, 满: PARTS.满, 意: PARTS.意 }; },
    holes: [
      { hz: '换房间', at: 0, caption: V('đổi phòng', 'change rooms'), line: '换' },
      { hz: '很方便', at: [1, 2], caption: V('rất tiện', 'very convenient'), line: '方便' },
      { hz: '很满意', at: [1, 2], caption: V('rất hài lòng', 'very satisfied'), line: '满意' },
    ],
    say: i => [V('Ghi vào sổ, từ trí nhớ! “Đổi phòng”: 换.', 'Write in the book, from memory! “Change rooms”: 换.'), V('“Rất tiện”: 方, rồi 便.', '“Very convenient”: 方, then 便.'), V('“Rất hài lòng”: 满, rồi 意.', '“Very satisfied”: 满, then 意.')][i],
    after: V('Sổ đã ghi xong. Cô lễ tân ngẩng lên nhìn bạn.', 'The book is up to date. The clerk looks up at you.'),
  })),
  l3s33c_ask: hall(opinionStep()),
  l3s33c_power: hall(powerStep()),
  l3s33c_pig: found(readable(lies({
    words: ['关机', '卡', '满意', '方便'], next: 'l3s33c_film',
    say: V('Lượt hai: máy móc đã đổi chỗ, và Bát Giới viết sổ góp ý. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the machines have changed places, and Pigsy fills in the comment book. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới tự chấm cho mình năm sao. Sau cánh cửa số 0 có tiếng kéo ghế!', 'Pigsy gives himself five stars. And behind door zero, somebody drags a chair!'),
    rounds: [
      { line: lineOf('l3s33_is_card'), honest: false, words: ['卡'], no: V('Đây là cái điện thoại, không phải 卡!', 'This is a phone, it is no 卡!'), scene: () => show('rzphoneoff', 1.4, .1) },
      { line: lineOf('l3s33_guest_happy'), honest: false, words: ['满意'], no: V('Khách mặt mày xám xịt, có dấu X đỏ: 不满意!', 'Grey clouds and a red cross: this guest is 不满意!'), scene: () => show('rzunhappy', 1.4, .1) },
      { line: lineOf('l3s33_phone'), honest: true, words: ['关机'], no: V('Màn hình đen, dấu nguồn bị gạch: 手机关机了 là đúng!', 'A black screen, the power mark crossed out: 手机关机了 is true!'), scene: () => show('rzphoneoff', 1.4, .1) },
      { line: lineOf('l3s33_handy'), honest: true, words: ['方便'], no: V('Xe buýt, tiệm, tàu điện ở ngay cửa: 这儿很方便 là đúng!', 'Bus, shop and metro at the door: 这儿很方便 is true!'), scene: () => show('rzhandy', 1.4, .1) },
    ],
  }))),
  l3s33c_film: found(halves(tell({
    who: 'villager', name: () => NEIGHBOUR, line: () => 'l3s33_my_home', next: 'l3s33c_end', watch: ROOM,
    enter: () => { show('rzhouse', -.2, -5.4, 1.15); clerk(-2.6, -2.4, { r: .5 }); put('ma', .2, -2.5, { r: -.2, mood: 'sad' }); show('rzmoving', 1.35, -2.7, .9); pig(3, -2.6, { r: -.5, mood: 'wave' }); place(5.6, .7); sfx.good(); },
    text: () => V('Sau màn hình là cả một ngôi nhà to như thật! Người đi xe đạp vẫy tay rồi đạp qua cửa, cuối cùng cũng trả phòng xong. Còn một cô hàng xóm đang khiêng ngôi nhà ra ngoài, từng chiếc ghế một.', 'Behind the screen is a full-sized house! The cyclist waves and rides out through the door, checked out at last. And a neighbour is trying to carry the house out, one chair at a time.'),
  }))),
  l3s33c_end: found({
    who: 'wukong', read: true, apart: true, next: 'l3s34a_intro', watch: () => ROOM, card: () => wonCard(ZERO_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s33a_intro') }],
    enter: () => { show('rzexit', -3.2, -4, .85); clerk(-.9, -2.5, { r: .2, mood: 'cheer' }); pig(1.8, -2.5, { r: -.3, mood: 'cheer' }); place(4.9, .7); tomorrow(...ZERO_C); sfx.win(); },
    say: V('Phòng số 0 đã mở! Trong đó là một ngôi nhà to như thật, và có người đang dọn nó đi từng chiếc ghế. Mai mình sang giúp nhé!', 'Room zero is open! Inside is a full-sized house, and somebody is moving it out chair by chair. To be continued!'),
  }),
};

for (const [steps, from] of [[ONE, 'l3s33a_intro'], [TWO, 'l3s33b_intro'], [THREE, 'l3s33c_intro']] as const) onMeadow(steps, from, V('Phòng số 0', 'Room zero'));
