// The extra copy (design/stage-98-plan.md): Stage 98, the forty-fifth of Land 4 (HSK 4).
// Chapter 98A counts the copies and the tasks of the notices, chapter 98B marks which way over the river has been tried, and chapter 98C tells a dedicated trip from an errand on the way.
// Whether a way works is decided by whether it has been walked, never by who likes it, and the extra address goes only on the route that passes it.
import { sfx, say } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, solved, to, type Step, type Target } from '../play/play';
import type { DispatchKey } from '../world/dispatch';
import '../world/dispatch';
import { clearCloth, showScene, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
import { craft, fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const DISPATCH_A = ['此', '此次', '此外', '另外', '另', '份', '项'];
export const DISPATCH_B = ['现有', '关键', '复杂', '性', '能否', '能够', '有效'];
export const DISPATCH_C = ['详细', '便于', '方面', '出差', '专门', '顺便'];

type Both = ReturnType<typeof V>;
const CLERK = V('Cô điều phối', 'The dispatch clerk');

/** A picture or a thing of the dispatch office (world/dispatch.ts), named for the stage. */
const p = (k: DispatchKey): Thing => `s98_${k}` as string as Thing;
/** In the dispatch office, in the morning. */
const office = (s: Step): Step => { const { enter } = s; return Object.assign(s, { enter: () => { showScene('s98_office'); hour(.35); enter?.(); } }); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const clerk: Put = (x, z, more = {}) => put('dispatcher', x, z, more), hiker: Put = (x, z, more = {}) => put('hiker', x, z, more), rider: Put = (x, z, more = {}) => put('rider', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: DispatchKey, size = 1.05) => (): void => { clearCloth(); show(p(what), 0, -2, size); shine(); };
/** What a chapter's orders do: the clerk is glad when it is right, and a field worker is left puzzled when it is not. */
const acts = (turn: () => number, good: readonly DispatchKey[], bad: DispatchKey) => (right: boolean): void => {
  clearCloth(); if (right) clerk(-1.6, .3, { r: .4, mood: 'cheer' }); else hiker(-1.5, .3, { r: .3, mood: 'sad' });
  show(p(right ? good[turn()] : bad), 1.2, 0, .9); poof(right);
};
const FROM = [-4.2, -1.4, 1.4, 4.2];
/** One of four pictures in a row. */
const one = (i: number, what: DispatchKey, vi: string, en: string): Row[string] => ({ x: FROM[i], put: x => show(p(what), x, .1, .9), is: V(vi, en) });
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => ({ x: FROM[i], put: x => show('bmspare', x, .1, .9), is: V('Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.') });
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here'), HOLE = V('Chữ nào còn thiếu?', 'Which word is missing?'), CHOOSE = V('Chọn chữ còn thiếu!', 'Choose the missing word!');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];

/** A step that asks for no word, so it counts for none: three boards, and only one is true. */
const chosen = (o: Pick<Step, 'label' | 'next' | 'say' | 'after'> & { line: string; then: string; button: Both; boards: readonly { k: string; what: DispatchKey; no?: Both }[] }): Step => ({
  who: 'villager', name: () => CLERK, label: o.label, next: o.next, apart: true, watch: () => FOUR, say: o.say, after: o.after,
  get line() { return lineOf(o.line); },
  enter: () => { clearCloth(); clearProps(); o.boards.forEach((b, i) => show(p(b.what), (i - 1) * 2.8, -.7, .92)); place(2.8, 4.8); },
  go: (): Target[] => o.boards.map(({ k, what, no }, i): Target => ({ x: (i - 1) * 2.8, z: 1.1, reach: 1.3, y: 3.4, id: k, button: o.button, ...no ? { no }
    : { act: () => { clearCloth(); show(p(what), 0, -1.9, 1.1); clerk(-3.4, -1.3, { r: .4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf(o.then)); } } })),
});

// ---- Chapter 98A: Which copy ------------------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  urgent: one(0, 'urgent', 'Tờ thông báo có dấu chấm than đỏ, hai người chăm chú đọc: 此事很重要.', 'A notice with a red mark, read by two people: 此事很重要.'),
  trip: one(1, 'trip', 'Vali, núi và người sắp lên đường: 期待此次旅行.', 'A suitcase, a mountain and somebody ready to go: 期待此次旅行.'),
  place: one(2, 'place', 'Cây xanh và xe buýt ghé qua: 环境很好，此外交通方便.', 'Green trees and a passing bus: 环境很好，此外交通方便.'),
  clothes: one(3, 'clothes', 'Một chiếc áo khoác rồi thêm một chiếc quần: 另外买了裤子.', 'A coat, and trousers added: 另外买了裤子.'),
};
const LINE_A = {
  urgent: V('此事很重要: việc NÀY rất quan trọng.', '此事很重要: THIS matter is important.'),
  trip: V('我们都很期待此次旅行: chuyến đi LẦN NÀY.', '我们都很期待此次旅行: the trip THIS TIME.'),
  place: V('这里环境很好，此外，交通也很方便: NGOÀI RA.', '这里环境很好，此外，交通也很方便: BESIDES.'),
  clothes: V('另外还买了一条裤子: mua THÊM một cái quần.', '另外还买了一条裤子: bought trousers AS WELL.'),
  time: V('我们明天另找时间谈: tìm lúc KHÁC.', '我们明天另找时间谈: find ANOTHER time.'),
  noodle: V('一份牛肉面: một SUẤT mì bò.', '一份牛肉面: one PORTION of beef noodles.'),
  task: V('一项重要任务: một HẠNG MỤC nhiệm vụ quan trọng.', '一项重要任务: one important task, counted by 项.'),
};
const CALLS_A: Call[] = [
  { need: 'place', words: ['此外'], short: 'rv_s98_place', full: 'rv_s98_place_not', meant: LINE_A.place },
  { need: 'urgent', words: ['此'], short: 'rv_s98_urgent', full: 'rv_s98_urgent_not', meant: LINE_A.urgent },
  { need: 'clothes', words: ['另外'], short: 'rv_s98_clothes', full: 'rv_s98_clothes_not', meant: LINE_A.clothes },
  { need: 'trip', words: ['此次'], short: 'rv_s98_trip', full: 'rv_s98_trip_not', meant: LINE_A.trip },
];
const DESK: Row = {
  time: one(0, 'time', 'Đồng hồ cũ bị gạch, một lịch hẹn khác: 另找时间.', 'One time crossed out and another found: 另找时间.'),
  noodle: one(1, 'noodle', 'Một bát mì bò và một cốc trà: 一份牛肉面.', 'A bowl of beef noodles and a cup of tea: 一份牛肉面.'),
  spare: spare(2),
  task: one(3, 'task', 'Một mục được đánh dấu xong và một ngôi sao: 一项重要任务.', 'One item ticked, with a star: 一项重要任务.'),
};
const DESK_CALLS: Call[] = [
  { need: 'task', words: ['项'], short: 'rv_s98_task', full: 'rv_s98_task_not', meant: LINE_A.task },
  { need: 'time', words: ['另'], short: 'rv_s98_time', full: 'rv_s98_time_not', meant: LINE_A.time },
  { need: 'noodle', words: ['份'], short: 'rv_s98_noodle', full: 'rv_s98_noodle_not', meant: LINE_A.noodle },
];

let turnA = 0;
const askA = (): void => { clerk(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show(p('notice'), 3.6, -.3, .7); };
const doA = acts(() => turnA, ['readit', 'printed', 'ticked'], 'twobike');
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['请看', '请吃'], ['此次的', '河里的'], ['通知', '蛋糕']], want: ['请看', '此次的', '通知'], about: ['看', '此次', '通知'], line: lineOf('rv_s98_ask_read'), does: actA,
    say: V('Tờ trên cùng là của đợt này. Nói: XIN XEM THÔNG BÁO LẦN NÀY.', 'The sheet on top is the current one. Say: PLEASE READ THIS TIME’S NOTICE.'), said: V('Đúng! Tờ thông báo mới được đọc. Giờ in thêm bản.', 'Right! The new notice is read. Now print the extra copy.'),
    gag: got => told(got.join(''), `${{ 请看: 'Xin xem', 请吃: 'Xin ăn' }[got[0]]} ${{ 通知: 'thông báo', 蛋糕: 'bánh ngọt' }[got[2]]} ${{ 此次的: 'lần này', 河里的: 'dưới sông' }[got[1]]}.`, `${{ 请看: 'Please read', 请吃: 'Please eat' }[got[0]]} the ${{ 此次的: 'current', 河里的: 'river' }[got[1]]} ${{ 通知: 'notice', 蛋糕: 'cake' }[got[2]]}.`, [
      V('Bát Giới liếm góc tờ giấy. XEM là 看.', 'Pigsy licks a corner of the sheet. To READ is 看.'), V('Một tờ giấy ướt trôi ra từ sông, chữ nhòe hết. LẦN NÀY là 此次.', 'A wet sheet floats out of the river, all blurred. THIS TIME is 此次.'), V('Bánh ngọt chẳng có chữ nào để đọc. THÔNG BÁO là 通知.', 'A cake has no words to read. A NOTICE is 通知.')], got, ['请看', '此次的', '通知']) },
  { slots: [['另外', '下雨'], ['打印', '睡觉'], ['一份', '一毛']], want: ['另外', '打印', '一份'], about: ['另外', '打印', '份'], line: lineOf('rv_s98_ask_print'), does: actA,
    say: V('Cần thêm một bản cho ngôi làng không có trên bản đồ. Nói: IN THÊM MỘT BẢN.', 'A copy is wanted for the village off the map. Say: PRINT ONE MORE COPY.'), said: V('Đúng! Thêm một bản nữa ra khỏi máy. Còn một việc.', 'Right! One more copy comes out. One thing left.'),
    gag: got => told(got.join(''), `${{ 另外: 'Ngoài ra', 下雨: 'Trời mưa' }[got[0]]}, ${{ 打印: 'in', 睡觉: 'đi ngủ' }[got[1]]} ${{ 一份: 'một bản', 一毛: 'một hào' }[got[2]]}.`, `${{ 另外: 'Also', 下雨: 'It rains' }[got[0]]}, ${{ 打印: 'print', 睡觉: 'sleep' }[got[1]]} ${{ 一份: 'one copy', 一毛: 'one dime' }[got[2]]}.`, [
      V('Mưa đổ xuống đống giấy. NGOÀI RA là 另外.', 'Rain falls on the stack. ALSO is 另外.'), V('Máy in ngáp một cái rồi nằm im. IN là 打印.', 'The printer yawns and lies still. To PRINT is 打印.'), V('Một đồng hào lăn ra khỏi máy. MỘT BẢN là 一份.', 'A dime rolls out of the machine. ONE COPY is 一份.')], got, ['另外', '打印', '一份']) },
  { slots: [['完成', '睡完'], ['这一项', '这一毛'], ['任务', '蛋糕']], want: ['完成', '这一项', '任务'], about: ['完成', '项', '任务'], line: lineOf('rv_s98_ask_finish'), does: actA,
    say: V('Phải đánh dấu xong mục này. Nói: HOÀN THÀNH NHIỆM VỤ NÀY.', 'This item has to be ticked off. Say: FINISH THIS TASK.'),
    gag: got => told(got.join(''), `${{ 完成: 'Hoàn thành', 睡完: 'Ngủ xong' }[got[0]]} ${{ 任务: 'nhiệm vụ', 蛋糕: 'bánh ngọt' }[got[2]]} ${{ 这一项: 'này', 这一毛: 'một hào này' }[got[1]]}.`, `${{ 完成: 'Finish', 睡完: 'Finish sleeping' }[got[0]]} ${{ 这一项: 'this', 这一毛: 'this dime of a' }[got[1]]} ${{ 任务: 'task', 蛋糕: 'cake' }[got[2]]}.`, [
      V('Cả phòng ngáp theo, chẳng việc nào xong. HOÀN THÀNH là 完成.', 'The whole room yawns and nothing gets done. To FINISH is 完成.'), V('Người ta tìm mãi đồng hào ấy. MỤC NÀY là 这一项.', 'Everybody hunts for that dime. THIS ITEM is 这一项.'), V('Bát Giới xin nhận nhiệm vụ này thay. NHIỆM VỤ là 任务.', 'Pigsy volunteers for that one. A TASK is 任务.')], got, ['完成', '这一项', '任务']) },
];

type Tray = 'east' | 'west' | 'other' | 'extra';
const TRAYS: Spot<Tray>[] = [
  { k: 'other', x: -4.2, open: p('qcother'), full: p('lcother'), is: V('Khay này: một bản gửi tới nơi không có trên bản đồ.', 'This tray: a copy for a place that is off the map.') },
  { k: 'east', x: -1.4, open: p('qceast'), full: p('lceast'), is: V('Khay này: hai bản thông báo.', 'This tray: two notices.') },
  { k: 'extra', x: 1.4, open: p('qcextra'), full: p('lcextra'), is: V('Khay này: một tờ và một tấm bản đồ.', 'This tray: a sheet and a map.') },
  { k: 'west', x: 4.2, open: p('qcwest'), full: p('lcwest'), is: V('Khay này: một thông báo, hai việc.', 'This tray: one notice with two tasks.') },
];
const PACKETS: Told<Tray>[] = [
  { need: 'east', key: 'rv_s98_to_east', words: ['份'], meant: V('东边要两份通知: bờ đông cần HAI BẢN.', '东边要两份通知: the east bank needs TWO COPIES.'), said: V('Đúng: hai bản cho bờ đông! Khay tiếp theo.', 'Right: two copies for the east! Next tray.') },
  { need: 'west', key: 'rv_s98_to_west', words: ['项'], meant: V('西边的通知有两项任务: thông báo bờ tây có HAI VIỆC.', '西边的通知有两项任务: the west notice has TWO TASKS.'), said: V('Đúng: một tờ, hai việc! Còn hai khay.', 'Right: one sheet, two tasks! Two trays left.') },
  { need: 'other', key: 'rv_s98_to_other', words: ['另'], meant: V('另一份给地图上没有的村: bản KHÁC cho ngôi làng không có trên bản đồ.', '另一份给地图上没有的村: the OTHER copy is for the village off the map.'), said: V('Đúng: bản kia dành cho làng vắng tên! Khay cuối.', 'Right: the other one is for the missing village! Last tray.') },
  { need: 'extra', key: 'rv_s98_to_extra', words: ['此外'], meant: V('此外，还要一张地图: NGOÀI RA còn cần một tấm bản đồ.', '此外，还要一张地图: BESIDES, a map is wanted.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s98a_intro: office(halves(tell({
    who: 'villager', name: () => CLERK, line: () => 'rv_s98_extra', next: 'rv_s98a_teach1', watch: ROOM,
    enter: () => { fresh(); show(p('map'), -4.1, -3.2, .9); hiker(-1.8, -2.5, { r: .2, mood: 'wave' }); clerk(0, -2.7); rider(1.8, -2.5, { r: -.2, mood: 'wave' }); show(p('notice'), 4.1, -3.2, .9); place(4.9, .7); },
    text: () => V('Ghi “chưa rõ” xong, lộ ra một chồng địa chỉ chờ gửi. Phòng điều phối in kế hoạch cho mỗi bờ, thêm một bản cho ngôi làng không có trên bản đồ.', 'Silence now counts as unknown, and waiting addresses turn up. The office prints a plan for each bank, and one extra for a village off the map.'),
  }))),
  rv_s98a_teach1: office(teach({
    who: 'sandy', next: 'rv_s98a_signs',
    list: [
      { ch: '此', word: '此', say: V('此: 止 dừng lại + 匕. Dừng ngay chỗ này: CÁI NÀY!', '此 is 止, to stop, + 匕. Stop right here: THIS!'), does: alone('urgent') },
      { ch: '次', word: '此次', say: V('冫 và 欠: 次, lần. 此 + 次: LẦN NÀY!', '冫 and 欠 make 次, a time. 此 + 次: THIS TIME!'), does: alone('trip') },
      { ch: '外', word: '此外', say: V('夕 + 卜: 外, bên ngoài. 此 + 外: NGOÀI RA!', '夕 + 卜 make 外, outside. 此 + 外: BESIDES this!'), does: alone('place') },
      { ch: '另', word: '另外', say: V('另: 口 ở trên, 力 ở dưới. KHÁC, riêng ra!', '另 is 口 over 力: SEPARATE, another!'), does: alone('clothes') },
    ],
    after: V('此 là cái này, 另 là cái khác.', '此 is this one, and 另 is another one.'),
  })),
  rv_s98a_signs: office(impostor({
    who: 'sandy', words: ['此', '此次', '此外', '另外'], next: 'rv_s98a_hear1',
    say: V('Nhãn kẹp trên mấy tờ thông báo bị lẫn, mỗi lượt có một nhãn sai. Cái nào?', 'The tags on the notices are muddled, and each time one is wrong. Which one?'),
    after: V('Nhãn đúng hết rồi. Giờ nghe cô điều phối đọc!', 'The tags are right. Now listen to the clerk!'),
    rounds: [
      { said: V('Đúng! Chuyến đi lần này là 此次. Thêm lượt nữa.', 'Right! The trip this time is 此次. Once more.'), stands: [
        { hz: '此外', under: (x, z) => show(p('place'), x, z, .9), no: V('Ngoài cây xanh còn có xe buýt: 此外 đúng rồi.', 'Trees, and a bus besides: 此外 is right.'), words: ['此外'] },
        { hz: '另外', under: (x, z) => show(p('trip'), x, z, .9), lies: true, truth: '此次', words: ['另外', '此次'] },
        { hz: '此', under: (x, z) => show(p('urgent'), x, z, .9), no: V('Việc này quan trọng: 此 đúng rồi.', 'This matter is important: 此 is right.'), words: ['此'] },
      ] },
      { said: V('Đúng! Tờ có dấu chấm than nói về 此事. Lượt cuối.', 'Right! The marked notice is about 此事. Last one.'), stands: [
        { hz: '此次', under: (x, z) => show(p('trip'), x, z, .9), no: V('Chuyến đi lần này: 此次 đúng rồi.', 'The trip this time: 此次 is right.'), words: ['此次'] },
        { hz: '此外', under: (x, z) => show(p('urgent'), x, z, .9), lies: true, truth: '此', words: ['此外', '此'] },
        { hz: '另外', under: (x, z) => show(p('clothes'), x, z, .9), no: V('Mua thêm quần: 另外 đúng rồi.', 'Trousers added: 另外 is right.'), words: ['另外'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '此', under: (x, z) => show(p('urgent'), x, z, .9), no: V('Việc này: 此 đúng rồi.', 'This matter: 此 is right.'), words: ['此'] },
        { hz: '此次', under: (x, z) => show(p('clothes'), x, z, .9), lies: true, truth: '另外', words: ['此次', '另外'] },
        { hz: '此外', under: (x, z) => show(p('place'), x, z, .9), no: V('Cây xanh, lại thêm xe: 此外 đúng rồi.', 'Trees, and more besides: 此外 is right.'), words: ['此外'] },
      ] },
    ],
  })),
  rv_s98a_hear1: office(heard(CLERK, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s98a_ink1', name: () => CLERK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô điều phối đọc bốn dòng trên thông báo. Nghe từng câu rồi tới đúng hình!', 'The clerk reads four lines of the notices. Listen to each, and go to the right picture!'),
    after: V('Này, lần này, ngoài ra, thêm: nghe là rõ!', 'This, this time, besides and also: all clear by ear!'),
  }))),
  rv_s98a_ink1: office(mend({
    who: 'tripitaka', words: ['此', '此次', '此外', '另外'], trace: true, hide: true, next: 'rv_s98a_teach2',
    holes: [
      { hz: '此', at: 0, caption: V('này, cái này', 'this'), line: '此' },
      { hz: '此次', at: 1, caption: V('lần này', 'this time'), line: '此次' },
      { hz: '此外', at: 1, caption: V('ngoài ra', 'besides'), line: '此外' },
      { hz: '另外', at: 0, caption: V('thêm, khác', 'also, another'), line: '另外' },
    ],
    say: i => [V('Máy in kẹt giấy làm mất chữ! “NÀY”: 此.', 'The jammed printer has lost the words! “THIS”: 此.'), V('“LẦN NÀY”: chữ cuối, 次.', '“THIS TIME”: the last character, 次.'), V('“NGOÀI RA”: chữ cuối, 外.', '“BESIDES”: the last character, 外.'), V('“THÊM”: chữ đầu, 另.', '“ALSO”: the first character, 另.')][i],
    after: V('Tờ thông báo liền lại. Còn phải đếm bản và việc!', 'The notice is whole. Now to count the copies and tasks!'),
  })),
  rv_s98a_teach2: office(teach({
    who: 'tripitaka', next: 'rv_s98a_read',
    list: [
      { ch: '另', word: '另', say: V('另 đứng một mình: KHÁC, riêng ra một chỗ.', '另 on its own: ANOTHER, set apart.'), does: alone('time') },
      { ch: '份', word: '份', only: PARTS.份, say: V('亻 có sẵn. Viết 分 bên phải: 份, một SUẤT, một BẢN!', '亻 is there. Write 分 on the right: 份, one PORTION, one COPY!'), does: alone('noodle') },
      { ch: '项', word: '项', only: PARTS.项, say: V('工 có sẵn. Viết 页 bên phải: 项, một HẠNG MỤC!', '工 is there. Write 页 on the right: 项, one ITEM!'), does: alone('task') },
    ],
    after: V('份 đếm bản và suất, 项 đếm việc.', '份 counts copies and portions, and 项 counts jobs.'),
  })),
  rv_s98a_read: office(readTo({
    who: 'sandy', name: V('Ba mảnh giấy trên quầy', 'Three slips on the counter'), label: GO, button: HERE, words: ['另', '份', '项'], row: DESK, next: 'rv_s98a_hear2',
    say: V('Ba mảnh giấy ghi vội. Đọc từng mảnh: nó đi với hình nào?', 'Three hurried slips. Read each one: which picture does it go with?'),
    after: V('Mảnh nào về đúng chỗ nấy!', 'Every slip is where it belongs!'),
    notices: [
      { line: 'rv_s98_noodle', words: ['份'], need: 'noodle', meant: LINE_A.noodle, said: V('Đúng: một suất mì và cốc trà! Mảnh tiếp theo.', 'Right: a portion of noodles and tea! Next slip.') },
      { line: 'rv_s98_time', words: ['另'], need: 'time', meant: LINE_A.time, said: V('Đúng: hẹn lúc khác! Còn một mảnh.', 'Right: another time! One left.') },
      { line: 'rv_s98_task', words: ['项'], need: 'task', meant: LINE_A.task, said: V('', '') },
    ],
  })),
  rv_s98a_hear2: office(heard(CLERK, hearFour({
    row: DESK, calls: DESK_CALLS, next: 'rv_s98a_say', name: () => CLERK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Giờ không nhìn chữ nữa. Nghe cô đọc rồi tới đúng hình!', 'No text this time. Listen to the clerk, and go to the right picture!'),
    after: V('Bản, suất, mục: nghe là đếm được!', 'Copies, portions and items: you can count them by ear!'),
  }))),
  rv_s98a_say: office(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['看', '此次', '通知', '另外', '打印', '份', '完成', '项', '任务'], whole: true, next: 'rv_s98a_ink2',
    after: V('Thông báo đã đọc, bản đã in, việc đã đánh dấu.', 'The notice is read, the copy printed and the task ticked.'), rounds: ASKS_A,
  }))),
  rv_s98a_ink2: office(mend({
    who: 'tripitaka', words: ['另', '份', '项', '此'], hide: true, next: 'rv_s98a_drill',
    get only() { return { 份: PARTS.份, 项: PARTS.项 }; },
    holes: [
      { hz: '另', at: 0, caption: V('khác', 'another'), line: '另' },
      { hz: '份', at: 0, caption: V('suất, bản', 'a portion, a copy'), line: '份' },
      { hz: '项', at: 0, caption: V('mục, hạng mục', 'an item'), line: '项' },
      { hz: '此', at: 0, caption: V('này', 'this'), line: '此' },
    ],
    say: i => [V('Chép lại từ trí nhớ! “KHÁC”: 另.', 'Copy it from memory! “ANOTHER”: 另.'), V('“MỘT BẢN”: 份.', '“A COPY”: 份.'), V('“MỘT MỤC”: 项.', '“AN ITEM”: 项.'), V('“NÀY”: 此.', '“THIS”: 此.')][i],
    after: V('Bản chép xong. Giờ chia giấy vào đúng khay!', 'The copy is done. Now sort the sheets into the right trays!'),
  })),
  rv_s98a_drill: office(heard(CLERK, filling(TRAYS, PACKETS, {
    label: V('Nghe rồi xếp đúng khay', 'Listen and fill the tray'), words: ['份', '项', '另', '此外'], next: 'rv_s98a_pig', button: V('Xếp vào khay này', 'Fill this tray'), slip: p('twobike'),
    say: V('Bốn khay, bản và việc phải đếm riêng. Nghe rồi xếp đúng khay!', 'Four trays, with copies and tasks counted apart. Listen, and fill the right one!'),
    oops: V('Đếm sai là hai người đưa thư phải chung một chiếc xe đạp. Cô đọc lại.', 'A wrong count puts two couriers on one bicycle. She reads it again.'), after: V('Bốn khay đủ, không ai phải đi chung xe!', 'Four trays filled, and nobody has to share a bicycle!'),
  }))),
  rv_s98a_pig: office(readable(lies({
    words: ['另', '份', '此次', '此'], next: 'rv_s98a_end',
    say: V('Bát Giới đọc chú thích dưới từng hình. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the note under each picture. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới xin làm người đếm suất ăn từ nay.', 'Pigsy asks to be the one who counts the portions from now on.'),
    rounds: [
      { line: lineOf('rv_s98_time'), honest: false, words: ['另'], no: V('Đây là bát mì, đâu có ai hẹn lại giờ khác!', 'That is a bowl of noodles, and nobody is moving a meeting!'), scene: () => show(p('noodle'), 1.4, .1, .95) },
      { line: lineOf('rv_s98_noodle'), honest: true, words: ['份'], no: V('Một bát mì bò và cốc trà: 一份牛肉面 nói đúng!', 'A bowl of noodles and a cup of tea: 一份牛肉面 is true!'), scene: () => show(p('noodle'), 1.4, .1, .95) },
      { line: lineOf('rv_s98_trip'), honest: true, words: ['此次'], no: V('Vali và núi: 此次旅行 nói đúng!', 'A suitcase and a mountain: 此次旅行 is true!'), scene: () => show(p('trip'), 1.4, .1, .95) },
      { line: lineOf('rv_s98_urgent'), honest: false, words: ['此'], no: V('Đây là cây xanh và xe buýt, đâu có thông báo gấp nào!', 'Those are trees and a bus, and there is no urgent notice!'), scene: () => show(p('place'), 1.4, .1, .95) },
    ],
  }))),
  rv_s98a_end: office({
    who: 'wukong', read: true, apart: true, next: 'rv_s98b_intro', watch: () => ROOM, card: () => wonCard(DISPATCH_A, g),
    enter: () => { show(p('sorted'), -4.1, -3.2, .9); hiker(-1.8, -2.5, { r: .2, mood: 'cheer' }); clerk(0, -2.7, { mood: 'cheer' }); rider(1.8, -2.5, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...DISPATCH_A); sfx.win(); later(.6, () => say(lineOf('rv_s98_packets'))); },
    say: V('每个人的信都分好了: thư của ai cũng đã chia xong. Nhưng làng vắng tên kia đi đường nào? Nghỉ ở đây hay đi tiếp?', '每个人的信都分好了: everybody’s letters are sorted. But which way goes to the missing village? Rest here, or go on?'),
  }),
};

// ---- Chapter 98B: Could it work ----------------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  stock: one(0, 'stock', 'Kệ có xe đạp, ba lô và bản đồ: 利用现有资源.', 'A shelf with a bicycle, a bag and a map: 利用现有资源.'),
  key: one(1, 'key', 'Chiếc chìa khóa vàng trên quyển sách: 学好中文的关键.', 'A golden key over a book: 学好中文的关键.'),
  tangle: one(2, 'tangle', 'Mớ chỉ rối tung: 问题很复杂.', 'A tangle of thread: 问题很复杂.'),
  chance: one(3, 'chance', 'Cột cao dần, mũi tên đi lên: 可能性很大.', 'Rising bars and an arrow: 可能性很大.'),
};
const LINE_B = {
  stock: V('我们要充分利用现有资源: dùng nguồn lực HIỆN CÓ.', '我们要充分利用现有资源: use what we ALREADY HAVE.'),
  key: V('平时多练习是学好中文的关键: luyện tập là ĐIỂM THEN CHỐT.', '平时多练习是学好中文的关键: practice is the KEY.'),
  tangle: V('这个问题比我想的复杂: PHỨC TẠP hơn tôi nghĩ.', '这个问题比我想的复杂: more COMPLICATED than I thought.'),
  chance: V('这件事成功的可能性很大: KHẢ NĂNG thành công cao.', '这件事成功的可能性很大: a high chance of success.'),
  meeting: V('请问您明天能否来开会: ngày mai CÓ đến họp ĐƯỢC KHÔNG.', '请问您明天能否来开会: CAN you come, or not?'),
  exam: V('希望我能够通过这次考试: mong CÓ THỂ thi đỗ.', '希望我能够通过这次考试: I hope I CAN pass.'),
  cure: V('这是目前最有效的解决办法: cách HIỆU QUẢ nhất.', '这是目前最有效的解决办法: the most EFFECTIVE way.'),
};
const CALLS_B: Call[] = [
  { need: 'key', words: ['关键'], short: 'rv_s98_key', full: 'rv_s98_key_not', meant: LINE_B.key },
  { need: 'chance', words: ['性'], short: 'rv_s98_chance', full: 'rv_s98_chance_not', meant: LINE_B.chance },
  { need: 'stock', words: ['现有'], short: 'rv_s98_stock', full: 'rv_s98_stock_not', meant: LINE_B.stock },
  { need: 'tangle', words: ['复杂'], short: 'rv_s98_tangle', full: 'rv_s98_tangle_not', meant: LINE_B.tangle },
];
const HOPE: Row = {
  exam: one(0, 'exam', 'Tờ bài thi, người cầm bút đầy hy vọng: 能够通过考试.', 'An exam paper and a hopeful face: 能够通过考试.'),
  spare: spare(1),
  cure: one(2, 'cure', 'Hộp thuốc, rồi người khỏe lại: 最有效的办法.', 'A medicine box, then somebody well again: 最有效的办法.'),
  meeting: one(3, 'meeting', 'Hai người ngồi bàn, lịch trống có dấu hỏi: 能否来开会.', 'Two people at a table and an empty diary: 能否来开会.'),
};
const HOPE_CALLS: Call[] = [
  { need: 'meeting', words: ['能否'], short: 'rv_s98_meeting', full: 'rv_s98_meeting_not', meant: LINE_B.meeting },
  { need: 'cure', words: ['有效'], short: 'rv_s98_cure', full: 'rv_s98_cure_not', meant: LINE_B.cure },
  { need: 'exam', words: ['能够'], short: 'rv_s98_exam', full: 'rv_s98_exam_not', meant: LINE_B.exam },
];

let turnB = 0;
const askB = (): void => { clerk(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show(p('map'), 3.6, -.3, .7); };
const doB = acts(() => turnB, ['checked', 'asked', 'works'], 'splash');
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['请检查', '请吃掉'], ['现有的', '梦里的'], ['地图', '饺子']], want: ['请检查', '现有的', '地图'], about: ['检查', '现有', '地图'], line: lineOf('rv_s98_ask_check'), does: actB,
    say: V('Trước khi tính đường mới, xem cái đang có. Nói: XIN KIỂM TRA BẢN ĐỒ HIỆN CÓ.', 'Before planning anything new, look at what there is. Say: PLEASE CHECK THE EXISTING MAP.'), said: V('Đúng! Bản đồ cũ được xem lại. Giờ hỏi người chèo đò.', 'Right! The old map is checked. Now ask about the crossing.'),
    gag: got => told(got.join(''), `${{ 请检查: 'Xin kiểm tra', 请吃掉: 'Xin ăn hết' }[got[0]]} ${{ 地图: 'bản đồ', 饺子: 'bánh chẻo' }[got[2]]} ${{ 现有的: 'hiện có', 梦里的: 'trong mơ' }[got[1]]}.`, `${{ 请检查: 'Please check', 请吃掉: 'Please eat up' }[got[0]]} the ${{ 现有的: 'existing', 梦里的: 'dream' }[got[1]]} ${{ 地图: 'map', 饺子: 'dumplings' }[got[2]]}.`, [
      V('Bát Giới định cắn góc bản đồ. KIỂM TRA là 检查.', 'Pigsy goes to bite a corner of the map. To CHECK is 检查.'), V('Bản đồ trong mơ toàn đường bay, chẳng đi được. HIỆN CÓ là 现有.', 'The dream map is all flying roads. EXISTING is 现有.'), V('Bánh chẻo không chỉ đường được. BẢN ĐỒ là 地图.', 'Dumplings show no roads. A MAP is 地图.')], got, ['请检查', '现有的', '地图']) },
  { slots: [['问他', '咬他'], ['能否', '尝尝'], ['过河', '睡觉']], want: ['问他', '能否', '过河'], about: ['问', '能否', '河'], line: lineOf('rv_s98_ask_cross'), does: actB,
    say: V('Người chèo đò đứng bên kia. Nói: HỎI ÔNG ẤY CÓ QUA SÔNG ĐƯỢC KHÔNG.', 'The ferryman is across the way. Say: ASK HIM WHETHER WE CAN CROSS THE RIVER.'), said: V('Đúng! Câu hỏi đã tới bờ bên kia. Còn một câu.', 'Right! The question reaches the other bank. One more.'),
    gag: got => told(got.join(''), `${{ 问他: 'Hỏi ông ấy', 咬他: 'Cắn ông ấy' }[got[0]]} ${{ 能否: 'có được không', 尝尝: 'nếm thử' }[got[1]]} ${{ 过河: 'qua sông', 睡觉: 'đi ngủ' }[got[2]]}.`, `${{ 问他: 'Ask him', 咬他: 'Bite him' }[got[0]]} ${{ 能否: 'whether he can', 尝尝: 'taste' }[got[1]]} ${{ 过河: 'cross the river', 睡觉: 'sleep' }[got[2]]}.`, [
      V('Ông chèo đò nhảy lùi một bước. HỎI là 问.', 'The ferryman jumps back. To ASK is 问.'), V('Ông nếm thử nước sông rồi nhăn mặt. CÓ ĐƯỢC KHÔNG là 能否.', 'He tastes the river and pulls a face. WHETHER ONE CAN is 能否.'), V('Ông nằm xuống thuyền ngủ luôn. QUA SÔNG là 过河.', 'He lies down in the boat and sleeps. To CROSS THE RIVER is 过河.')], got, ['问他', '能否', '过河']) },
  { slots: [['这个', '这只'], ['办法', '饺子'], ['有效', '有毛']], want: ['这个', '办法', '有效'], about: ['这个', '办法', '有效'], line: lineOf('rv_s98_ask_method'), does: actB,
    say: V('Thử xong rồi mới được đóng dấu. Nói: CÁCH NÀY CÓ HIỆU QUẢ.', 'The stamp waits until it has been tried. Say: THIS WAY WORKS.'),
    gag: got => told(got.join(''), `${{ 这个: 'Cái', 这只: 'Con' }[got[0]]} ${{ 办法: 'cách', 饺子: 'bánh chẻo' }[got[1]]} này ${{ 有效: 'có hiệu quả', 有毛: 'mọc lông' }[got[2]]}.`, `This ${{ 办法: 'way', 饺子: 'dumpling' }[got[1]]} ${{ 有效: 'works', 有毛: 'has fur' }[got[2]]}.`, [
      V('Một con mèo trèo lên bàn, tưởng gọi mình. CÁI NÀY là 这个.', 'A cat climbs onto the desk, thinking it was called. THIS ONE is 这个.'), V('Bát Giới mừng: cuối cùng cũng nói tới bánh chẻo. CÁCH là 办法.', 'Pigsy is glad that dumplings have come up at last. A WAY is 办法.'), V('Ai cũng nhìn xem lông ở đâu. CÓ HIỆU QUẢ là 有效.', 'Everybody looks for the fur. IT WORKS is 有效.')], got, ['这个', '办法', '有效']) },
];

/** Notes with a word gone. */
const LOG: Scene[] = [
  { strip: p('seqtangle'), start: '这个问题比我想的□。', want: '复杂', signs: ['现有', '复杂', '能否'], line: 'rv_s98_tangle', words: ['复杂'], about: V('Đường chỉ rối, nghĩ mãi chưa ra.', 'The lines are tangled, and it takes thinking.'), said: V('Đúng: PHỨC TẠP, 复杂. Dòng tiếp theo.', 'Right: COMPLICATED, 复杂. Next line.'),
    oops: { 现有: [p('stock'), V('现有 là đang có sẵn, không nói được câu hỏi khó đến đâu. PHỨC TẠP: 复杂!', '现有 means already there, not how hard it is. COMPLICATED: 复杂!')], 能否: [p('meeting'), V('能否 dùng để hỏi được hay không, không đứng cuối câu này. PHỨC TẠP: 复杂!', '能否 asks whether one can, and cannot end this. COMPLICATED: 复杂!')] } },
  { strip: p('seqchance'), start: '这件事成功的可能□很大。', want: '性', signs: ['性', '能否', '关键'], line: 'rv_s98_chance', words: ['性'], about: V('Trời quang, thanh đo gần đầy.', 'A clear sky, and the gauge is almost full.'), said: V('Đúng: 可能性, KHẢ NĂNG. Dòng cuối.', 'Right: 可能性, the CHANCE. Last line.'),
    oops: { 能否: [p('meeting'), V('可能 + 能否 không thành từ nào. Phải là 可能性!', '可能 + 能否 makes no word. It is 可能性!')], 关键: [p('key'), V('可能 + 关键 không ghép được. Đuôi làm thành danh từ là 性!', '可能 + 关键 does not join. The ending that makes a noun is 性!')] } },
  { strip: p('seqkey'), start: '平时多练习是学好中文的□。', want: '关键', signs: ['能够', '现有', '关键'], line: 'rv_s98_key', words: ['关键'], about: V('Ngày nào cũng tập, rồi chiếc chìa khóa mở ra.', 'Practice every day, and then the key turns.'), said: V('', ''),
    oops: { 能够: [p('exam'), V('能够 đứng trước động từ, không làm danh từ. ĐIỂM THEN CHỐT: 关键!', '能够 stands before a verb, not as a noun. The KEY: 关键!')], 现有: [p('stock'), V('现有 phải đi trước một thứ đang có. ĐIỂM THEN CHỐT: 关键!', '现有 needs a thing after it. The KEY: 关键!')] } },
];

type Way = 'bridge' | 'boat' | 'hill' | 'used';
const WAYS: Spot<Way>[] = [
  { k: 'hill', x: -4.2, open: p('qwhill'), full: p('lwhill'), is: V('Chỗ này: đường núi ngoằn ngoèo.', 'This one: a twisting mountain road.') },
  { k: 'bridge', x: -1.4, open: p('qwbridge'), full: p('lwbridge'), is: V('Chỗ này: cây cầu đi qua được.', 'This one: a bridge that can be crossed.') },
  { k: 'used', x: 1.4, open: p('qwused'), full: p('lwused'), is: V('Chỗ này: cách đã thử, có dấu đỏ.', 'This one: a way that was tried, with a red stamp.') },
  { k: 'boat', x: 4.2, open: p('qwboat'), full: p('lwboat'), is: V('Chỗ này: thuyền, còn dấu hỏi.', 'This one: a boat, still with a question.') },
];
const RESULTS: Told<Way>[] = [
  { need: 'bridge', key: 'rv_s98_to_bridge', words: ['能够'], meant: V('桥很好，能够走过去: cầu tốt, ĐI QUA ĐƯỢC.', '桥很好，能够走过去: the bridge is sound and CAN be crossed.'), said: V('Đúng: cầu đi được! Đường tiếp theo.', 'Right: the bridge will do! Next way.') },
  { need: 'boat', key: 'rv_s98_to_boat', words: ['能否'], meant: V('能否坐船，现在还不知道: đi thuyền ĐƯỢC KHÔNG, chưa biết.', '能否坐船，现在还不知道: WHETHER the boat will do is not yet known.'), said: V('Đúng: thuyền thì chưa biết! Còn hai đường.', 'Right: the boat is still unknown! Two left.') },
  { need: 'hill', key: 'rv_s98_to_hill', words: ['复杂'], meant: V('山上的路太复杂了: đường núi quá RỐI.', '山上的路太复杂了: the mountain roads are too COMPLICATED.'), said: V('Đúng: đường núi rối rắm! Đường cuối.', 'Right: the mountain is a maze! The last one.') },
  { need: 'used', key: 'rv_s98_to_used', words: ['有效'], meant: V('这个办法我们用过，很有效: cách này dùng rồi, HIỆU QUẢ.', '这个办法我们用过，很有效: we have used this way, and it WORKS.'), said: V('', '') },
];

const TWO: Record<string, Step> = {
  rv_s98b_intro: office(halves(tell({
    who: 'villager', name: () => CLERK, line: () => 'rv_s98_tried', next: 'rv_s98b_teach1', watch: ROOM,
    enter: () => { fresh(); show(p('stock'), -4.1, -3.2, .9); hiker(-1.8, -2.5, { r: .2 }); clerk(0, -2.7, { mood: 'wave' }); rider(1.8, -2.5, { r: -.2, mood: 'wave' }); show(p('map'), 4.1, -3.2, .9); place(4.9, .7); },
    text: () => V('Anh đạp xe muốn đi con đường mình thích. Chị đi bộ muốn đi đường ngắn trên giấy. Cô điều phối chỉ đóng dấu cho con đường đã có người đi thử.', 'The rider wants the way he likes. The walker wants the short one on paper. The clerk only stamps a way that somebody has tried.'),
  }))),
  rv_s98b_teach1: office(teach({
    who: 'sandy', next: 'rv_s98b_signs',
    list: [
      { ch: '现', word: '现有', only: PARTS.现, say: V('王 có sẵn. Viết 见 bên phải: 现, hiện ra. 现 + 有: HIỆN CÓ!', '王 is there. Write 见 on the right: 现, to show. 现 + 有: EXISTING!'), does: alone('stock') },
      { ch: '键', word: '关键', only: PARTS.键, say: V('钅 kim loại có sẵn. Viết 建: 键, cái then. 关 + 键: THEN CHỐT!', '钅, metal, is there. Write 建: 键, a bolt. 关 + 键: the KEY point!'), does: alone('key') },
      { ch: '复', word: '复杂', say: V('复: lặp đi lặp lại. 复 + 杂 lộn xộn: PHỨC TẠP!', '复 is again and again. 复 + 杂, mixed up: COMPLICATED!'), does: alone('tangle') },
      { ch: '性', word: '性', only: PARTS.性, say: V('忄 tấm lòng có sẵn. Viết 生: 性, TÍNH CHẤT. 可能 + 性: khả năng!', '忄, the heart, is there. Write 生: 性, a QUALITY. 可能 + 性: possibility!'), does: alone('chance') },
    ],
    after: V('现有 là cái đang có, 关键 là cái quyết định.', '现有 is what there is, and 关键 is what decides.'),
  })),
  rv_s98b_signs: office(impostor({
    who: 'sandy', words: ['现有', '关键', '复杂', '性'], next: 'rv_s98b_hear1',
    say: V('Nhãn trên kệ bị cài nhầm, mỗi lượt một cái sai. Cái nào?', 'The labels on the shelf are wrong, one each time. Which one?'),
    after: V('Nhãn nào đúng chỗ nấy. Giờ nghe cô đọc!', 'Every label is in place. Now listen!'),
    rounds: [
      { said: V('Đúng! Mớ chỉ rối là 复杂. Thêm lượt nữa.', 'Right! The tangle is 复杂. Once more.'), stands: [
        { hz: '现有', under: (x, z) => show(p('stock'), x, z, .9), no: V('Đồ đang có trên kệ: 现有 đúng rồi.', 'What is on the shelf already: 现有 is right.'), words: ['现有'] },
        { hz: '关键', under: (x, z) => show(p('tangle'), x, z, .9), lies: true, truth: '复杂', words: ['关键', '复杂'] },
        { hz: '性', under: (x, z) => show(p('chance'), x, z, .9), no: V('Khả năng, đuôi 性: đúng rồi.', 'A possibility takes 性: right.'), words: ['性'] },
      ] },
      { said: V('Đúng! Chìa khóa vàng là 关键. Lượt cuối.', 'Right! The golden key is 关键. Last one.'), stands: [
        { hz: '性', under: (x, z) => show(p('key'), x, z, .9), lies: true, truth: '关键', words: ['性', '关键'] },
        { hz: '复杂', under: (x, z) => show(p('tangle'), x, z, .9), no: V('Rối quá: 复杂 đúng rồi.', 'A real tangle: 复杂 is right.'), words: ['复杂'] },
        { hz: '现有', under: (x, z) => show(p('stock'), x, z, .9), no: V('Cái đang có: 现有 đúng rồi.', 'What there is: 现有 is right.'), words: ['现有'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '关键', under: (x, z) => show(p('key'), x, z, .9), no: V('Chìa khóa: 关键 đúng rồi.', 'The key: 关键 is right.'), words: ['关键'] },
        { hz: '复杂', under: (x, z) => show(p('stock'), x, z, .9), lies: true, truth: '现有', words: ['复杂', '现有'] },
        { hz: '性', under: (x, z) => show(p('chance'), x, z, .9), no: V('Khả năng cao: 性 đúng rồi.', 'A high chance: 性 is right.'), words: ['性'] },
      ] },
    ],
  })),
  rv_s98b_hear1: office(heard(CLERK, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s98b_ink1', name: () => CLERK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô vừa xếp kệ vừa nói. Nghe từng câu rồi tới đúng hình!', 'The clerk talks as she tidies. Listen to each line, and go to the right picture!'),
    after: V('Có sẵn gì, khó ở đâu, then chốt là gì: nghe ra hết!', 'What there is, what is hard and what decides: you heard it all!'),
  }))),
  rv_s98b_ink1: office(mend({
    who: 'tripitaka', words: ['现有', '关键', '复杂', '性'], trace: true, hide: true, next: 'rv_s98b_teach2',
    get only() { return { 现: PARTS.现, 键: PARTS.键, 性: PARTS.性 }; },
    holes: [
      { hz: '现有', at: 0, caption: V('hiện có', 'existing'), line: '现有' },
      { hz: '关键', at: 1, caption: V('then chốt', 'key, crucial'), line: '关键' },
      { hz: '复杂', at: 0, caption: V('phức tạp', 'complicated'), line: '复杂' },
      { hz: '性', at: 0, caption: V('tính chất (-tính)', '-ness, a quality'), line: '性' },
    ],
    say: i => [V('Mưa làm nhòe nhãn kệ! “HIỆN CÓ”: chữ đầu, 现.', 'Rain has blurred the shelf labels! “EXISTING”: the first character, 现.'), V('“THEN CHỐT”: chữ cuối, 键.', '“KEY”: the last character, 键.'), V('“PHỨC TẠP”: chữ đầu, 复.', '“COMPLICATED”: the first character, 复.'), V('“TÍNH CHẤT”: 性.', '“QUALITY”: 性.')][i],
    after: V('Nhãn đọc được rồi. Còn phải biết đường nào đi được!', 'The labels can be read. Now which way will work?'),
  })),
  rv_s98b_teach2: office(teach({
    who: 'tripitaka', next: 'rv_s98b_read',
    list: [
      { ch: '否', word: '能否', say: V('否: 不 không + 口. 能 + 否: ĐƯỢC HAY KHÔNG?', '否 is 不, not, + 口. 能 + 否: CAN IT OR NOT?'), does: alone('meeting') },
      { ch: '够', word: '能够', only: PARTS.够, say: V('句 có sẵn. Viết 多 bên phải: 够, đủ. 能 + 够: CÓ THỂ!', '句 is there. Write 多 on the right: 够, enough. 能 + 够: ABLE TO!'), does: alone('exam') },
      { ch: '效', word: '有效', only: PARTS.效, say: V('交 có sẵn. Viết 攵 bên phải: 效, hiệu quả. 有 + 效: CÓ HIỆU QUẢ!', '交 is there. Write 攵 on the right: 效, effect. 有 + 效: EFFECTIVE!'), does: alone('cure') },
    ],
    after: V('能否 để hỏi, 能够 để nói là được, 有效 là đã thấy kết quả.', '能否 asks, 能够 says it can be done, and 有效 says it has worked.'),
  })),
  rv_s98b_read: office(readTo({
    who: 'sandy', name: V('Ba lời nhắn trên quầy', 'Three notes on the counter'), label: GO, button: HERE, words: ['能否', '能够', '有效'], row: HOPE, next: 'rv_s98b_hear2',
    say: V('Ba lời nhắn: một câu hỏi, một điều mong, một việc đã thấy kết quả. Đọc rồi tới đúng hình!', 'Three notes: a question, a hope and a result. Read, and go to the right picture!'),
    after: V('Lời nào hình nấy!', 'Every note has its picture!'),
    notices: [
      { line: 'rv_s98_cure', words: ['有效'], need: 'cure', meant: LINE_B.cure, said: V('Đúng: cách đã có kết quả! Lời tiếp theo.', 'Right: a way that has worked! Next note.') },
      { line: 'rv_s98_meeting', words: ['能否'], need: 'meeting', meant: LINE_B.meeting, said: V('Đúng: còn đang hỏi! Còn một lời.', 'Right: still a question! One left.') },
      { line: 'rv_s98_exam', words: ['能够'], need: 'exam', meant: LINE_B.exam, said: V('', '') },
    ],
  })),
  rv_s98b_hear2: office(heard(CLERK, hearFour({
    row: HOPE, calls: HOPE_CALLS, next: 'rv_s98b_say', name: () => CLERK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô đọc lại mấy lời ấy. Nghe rồi tới đúng hình!', 'The clerk reads the notes aloud. Listen, and go to the right picture!'),
    after: V('Hỏi, mong và đã được: nghe là phân biệt!', 'A question, a hope and a result: you can hear the difference!'),
  }))),
  rv_s98b_say: office(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['检查', '现有', '地图', '问', '能否', '河', '这个', '办法', '有效'], whole: true, next: 'rv_s98b_ink2',
    after: V('Xem cái đang có, hỏi được không, rồi mới nói là hiệu quả.', 'Check what there is, ask whether it can be done, and only then say it works.'), rounds: ASKS_B,
  }))),
  rv_s98b_ink2: office(mend({
    who: 'tripitaka', words: ['能否', '能够', '有效', '关键'], hide: true, next: 'rv_s98b_log',
    get only() { return { 够: PARTS.够, 效: PARTS.效, 键: PARTS.键 }; },
    holes: [
      { hz: '能否', at: 1, caption: V('được hay không', 'whether one can'), line: '能否' },
      { hz: '能够', at: 1, caption: V('có thể', 'able to'), line: '能够' },
      { hz: '有效', at: 1, caption: V('hiệu quả', 'effective'), line: '有效' },
      { hz: '关键', at: 1, caption: V('then chốt', 'the key'), line: '关键' },
    ],
    say: i => [V('Ghi từ trí nhớ! “ĐƯỢC HAY KHÔNG”: chữ cuối, 否.', 'Write from memory! “WHETHER ONE CAN”: the last character, 否.'), V('“CÓ THỂ”: chữ cuối, 够.', '“ABLE TO”: the last character, 够.'), V('“HIỆU QUẢ”: chữ cuối, 效.', '“EFFECTIVE”: the last character, 效.'), V('“THEN CHỐT”: chữ cuối, 键.', '“KEY”: the last character, 键.')][i],
    after: V('Ghi xong. Còn ba dòng thủng chữ.', 'Written. Three lines still have holes.'),
  })),
  rv_s98b_log: office(finishing(LOG, {
    who: 'sandy', name: () => V('Những dòng thủng chữ', 'Lines with holes'), label: HOLE, words: ['复杂', '性', '关键'], next: 'rv_s98b_route', ask: CHOOSE, size: .95, from: .45,
    after: V('Dòng nào cũng liền lại rồi!', 'Every line is whole again!'),
  })),
  rv_s98b_route: office(heard(CLERK, filling(WAYS, RESULTS, {
    label: V('Nghe rồi đặt đúng đường', 'Listen and mark the way'), words: ['能够', '能否', '复杂', '有效'], next: 'rv_s98b_path', button: HERE, slip: p('splash'),
    say: V('Bốn đường qua sông, mỗi đường một tình trạng. Nghe rồi đặt đúng chỗ!', 'Four ways over the river, each in its own state. Listen, and mark the right one!'),
    oops: V('Chưa khớp, ai đó ướt sũng. Cô đọc lại.', 'It does not fit, and somebody gets soaked. She reads it again.'), after: V('Đường nào được, đường nào chưa biết, đã rõ!', 'What works and what is unknown is clear!'),
  }))),
  rv_s98b_path: office(chosen({
    label: V('Đường nào được đóng dấu?', 'Which way gets the stamp?'), next: 'rv_s98b_pig', line: 'rv_s98_test', then: 'rv_s98_tested', button: V('Đóng dấu đường này', 'Stamp this way'),
    say: V('Ba đường cùng tới nhà ấy. Ai thích gì cũng mặc, con dấu chỉ làm đúng lời vừa nghe.', 'Three ways reach that house. Whatever anybody likes, the stamp follows what you hear.'),
    after: V('Con đường có dấu chân người đi thử được đóng dấu!', 'The way with footprints on it gets the stamp!'),
    boards: [
      { k: 'liked', what: 'liked', no: V('Anh đạp xe rất thích đường này, nhưng chưa ai đi. 要走过的路: cần đường đã đi qua!', 'The rider loves this one, but nobody has walked it. It takes 走过的路, a way that has been walked!') },
      { k: 'walked', what: 'walked' },
      { k: 'drawn', what: 'drawn', no: V('Trên giấy đường này ngắn nhất, nhưng nét vẽ chưa phải bằng chứng. 走过 mới tính!', 'On paper it is shortest, but a drawn line proves nothing. Only 走过, walked, counts!') },
    ],
  })),
  rv_s98b_pig: office(readable(lies({
    words: ['现有', '性', '能够', '能否'], next: 'rv_s98b_end',
    say: V('Bát Giới đọc chú thích theo ý hắn. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the notes in his own way. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo có khả năng rất cao là hắn đang đói.', 'Pigsy says there is a very high possibility that he is hungry.'),
    rounds: [
      { line: lineOf('rv_s98_stock'), honest: true, words: ['现有'], no: V('Xe, ba lô và bản đồ có sẵn trên kệ: 现有资源 nói đúng!', 'A bicycle, a bag and a map already on the shelf: 现有资源 is true!'), scene: () => show(p('stock'), 1.4, .1, .95) },
      { line: lineOf('rv_s98_chance'), honest: false, words: ['性'], no: V('Đây là mớ chỉ rối, đâu có nói gì tới thành công!', 'That is a tangle of thread, and says nothing of success!'), scene: () => show(p('tangle'), 1.4, .1, .95) },
      { line: lineOf('rv_s98_exam'), honest: false, words: ['能够'], no: V('Đây là hộp thuốc và người khỏe lại, đâu có bài thi nào!', 'That is a medicine box and somebody well, and there is no exam!'), scene: () => show(p('cure'), 1.4, .1, .95) },
      { line: lineOf('rv_s98_meeting'), honest: true, words: ['能否'], no: V('Hai người ở bàn, lịch còn dấu hỏi: 能否来开会 nói đúng!', 'Two at a table and a question over the diary: 能否来开会 is true!'), scene: () => show(p('meeting'), 1.4, .1, .95) },
    ],
  }))),
  rv_s98b_end: office({
    who: 'wukong', read: true, apart: true, next: 'rv_s98c_intro', watch: () => ROOM, card: () => wonCard(DISPATCH_B, g),
    enter: () => { show(p('walked'), -4.1, -3.2, .9); hiker(-1.8, -2.5, { r: .2, mood: 'cheer' }); clerk(0, -2.7, { mood: 'cheer' }); rider(1.8, -2.5, { r: -.2 }); place(4.9, .6); tomorrow(...DISPATCH_B); sfx.win(); later(.6, () => say(lineOf('rv_s98_stamp'))); },
    say: V('这个办法试过了，很有效: cách này thử rồi, hiệu quả. Giờ xếp xem ai tiện đường đưa thư. Nghỉ ở đây hay đi tiếp?', '这个办法试过了，很有效: this way has been tried, and it works. Now who passes which door? Rest here, or go on?'),
  }),
};

// ---- Chapter 98C: On the way ------------------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  rules: one(0, 'rules', 'Trọng tài và một tờ giấy dài kín chữ: 详细说明规则.', 'A referee and a long, full sheet: 详细说明规则.'),
  shelf: one(1, 'shelf', 'Đồ đặt sẵn ngang tầm tay: 便于大家使用.', 'Things set within reach: 便于大家使用.'),
  spare: spare(2),
  steps: one(3, 'steps', 'Bậc thang cao dần cạnh chữ 中: 中文方面进步很快.', 'Rising steps beside 中: 中文方面进步很快.'),
};
const LINE_C = {
  rules: V('他详细说明了比赛规则: giải thích CHI TIẾT.', '他详细说明了比赛规则: explained IN DETAIL.'),
  shelf: V('放在这里便于大家使用: TIỆN CHO mọi người dùng.', '放在这里便于大家使用: CONVENIENT FOR everyone.'),
  steps: V('她在学习中文方面进步很快: về MẶT học tiếng Trung.', '她在学习中文方面进步很快: in the RESPECT of studying Chinese.'),
  city: V('爸爸下周要去上海出差: đi CÔNG TÁC.', '爸爸下周要去上海出差: a BUSINESS TRIP.'),
  flowers: V('她专门买了一束花送给我: mua RIÊNG để tặng.', '她专门买了一束花送给我: bought ESPECIALLY for me.'),
  milk: V('你去超市的时候，顺便买瓶牛奶吧: TIỆN THỂ mua.', '你去超市的时候，顺便买瓶牛奶吧: WHILE you are there.'),
};
const CALLS_C: Call[] = [
  { need: 'shelf', words: ['便于'], short: 'rv_s98_shelf', full: 'rv_s98_shelf_not', meant: LINE_C.shelf },
  { need: 'steps', words: ['方面'], short: 'rv_s98_steps', full: 'rv_s98_steps_not', meant: LINE_C.steps },
  { need: 'rules', words: ['详细'], short: 'rv_s98_rules', full: 'rv_s98_rules_not', meant: LINE_C.rules },
];
const ERRAND: Row = {
  flowers: one(0, 'flowers', 'Một bó hoa và một chuyến đi riêng, đi rồi về: 专门买花.', 'Flowers and a trip there and back just for them: 专门买花.'),
  city: one(1, 'city', 'Vali, nhà cao tầng và mũi tên đi xa: 去上海出差.', 'A briefcase, tall buildings and a long arrow: 去上海出差.'),
  spare: spare(2),
  milk: one(3, 'milk', 'Đi ngang cửa hàng rồi xách thêm chai sữa: 顺便买牛奶.', 'Passing the shop and picking up milk: 顺便买牛奶.'),
};
const ERRAND_CALLS: Call[] = [
  { need: 'milk', words: ['顺便'], short: 'rv_s98_milk', full: 'rv_s98_milk_not', meant: LINE_C.milk },
  { need: 'city', words: ['出差'], short: 'rv_s98_city', full: 'rv_s98_city_not', meant: LINE_C.city },
  { need: 'flowers', words: ['专门'], short: 'rv_s98_flowers', full: 'rv_s98_flowers_not', meant: LINE_C.flowers },
];

let turnC = 0;
const askC = (): void => { clerk(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show(p('map'), 3.6, -.3, .7); };
const doC = acts(() => turnC, ['told', 'posting', 'mapup'], 'lost');
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['请你', '请狗'], ['详细', '很甜'], ['说说', '洗洗']], want: ['请你', '详细', '说说'], about: ['你', '详细', '说'], line: lineOf('rv_s98_ask_detail'), does: actC,
    say: V('Lịch trình mới nghe qua loa quá. Nói: MỜI BẠN KỂ CHI TIẾT.', 'The itinerary went by too fast. Say: PLEASE TELL IT IN DETAIL.'), said: V('Đúng! Từng chặng được kể rõ. Giờ nhờ việc tiện đường.', 'Right! Each leg is spelled out. Now an errand on the way.'),
    gag: got => told(got.join(''), `Mời ${{ 请你: 'bạn', 请狗: 'con chó' }[got[0]]} ${{ 说说: 'kể', 洗洗: 'giặt' }[got[2]]} ${{ 详细: 'chi tiết', 很甜: 'thật ngọt' }[got[1]]}.`, `${{ 请你: 'Would you', 请狗: 'Would the dog' }[got[0]]} please ${{ 说说: 'tell it', 洗洗: 'wash it' }[got[2]]} ${{ 详细: 'in detail', 很甜: 'very sweetly' }[got[1]]}?`, [
      V('Con chó sủa một tràng rất dài, chẳng ai hiểu. BẠN là 你.', 'The dog barks at great length, and nobody follows. YOU is 你.'), V('Cả phòng tìm kẹo. CHI TIẾT là 详细.', 'Everybody looks for sweets. IN DETAIL is 详细.'), V('Lịch trình bị đem đi giặt, chữ trôi mất. KỂ là 说.', 'The itinerary goes into the wash, and the words run. To TELL is 说.')], got, ['请你', '详细', '说说']) },
  { slots: [['上班时', '睡觉时'], ['顺便', '很圆'], ['送信', '吃信']], want: ['上班时', '顺便', '送信'], about: ['上班', '顺便', '信'], line: lineOf('rv_s98_ask_way'), does: actC,
    say: V('Chị đi bộ đi làm ngang qua hộp thư. Nói: TIỆN ĐƯỜNG ĐI LÀM THÌ ĐƯA THƯ.', 'The walker passes the post box on the way to work. Say: DELIVER THE LETTER ON THE WAY TO WORK.'), said: V('Đúng! Thư đi luôn, không tốn chuyến nào. Còn một việc.', 'Right! The letter goes with no extra trip. One more.'),
    gag: got => told(got.join(''), `${{ 上班时: 'Lúc đi làm', 睡觉时: 'Lúc đang ngủ' }[got[0]]} ${{ 顺便: 'tiện thể', 很圆: 'tròn xoe' }[got[1]]} ${{ 送信: 'đưa thư', 吃信: 'ăn thư' }[got[2]]}.`, `${{ 上班时: 'On the way to work', 睡觉时: 'While asleep' }[got[0]]}, ${{ 顺便: 'in passing', 很圆: 'all round' }[got[1]]}, ${{ 送信: 'deliver the letter', 吃信: 'eat the letter' }[got[2]]}.`, [
      V('Ai đó mộng du ôm thư đi vòng quanh. LÚC ĐI LÀM là 上班时.', 'Somebody sleepwalks in circles with the letter. ON THE WAY TO WORK is 上班时.'), V('Lá thư bị vo tròn như quả bóng. TIỆN THỂ là 顺便.', 'The letter is rolled into a ball. IN PASSING is 顺便.'), V('Bát Giới nhai thử phong bì. ĐƯA THƯ là 送信.', 'Pigsy chews the envelope. To DELIVER is 送信.')], got, ['上班时', '顺便', '送信']) },
  { slots: [['地图放在这里', '地图放在锅里'], ['便于', '害怕'], ['大家看', '大家睡']], want: ['地图放在这里', '便于', '大家看'], about: ['地图', '便于', '看'], line: lineOf('rv_s98_ask_post'), does: actC,
    say: V('Ai cũng phải xem được lịch đi. Nói: ĐỂ BẢN ĐỒ Ở ĐÂY CHO MỌI NGƯỜI DỄ XEM.', 'Everybody has to see the route. Say: PUT THE MAP HERE SO THAT ALL CAN SEE IT EASILY.'),
    gag: got => told(got.join(''), `${{ 地图放在这里: 'Đặt bản đồ ở đây', 地图放在锅里: 'Đặt bản đồ vào nồi' }[got[0]]}, ${{ 便于: 'tiện cho', 害怕: 'làm' }[got[1]]} ${{ 大家看: 'mọi người xem', 大家睡: 'mọi người ngủ' }[got[2]]}.`, `${{ 地图放在这里: 'Put the map here', 地图放在锅里: 'Put the map in the pot' }[got[0]]}, ${{ 便于: 'so that it is easy for', 害怕: 'for fear that' }[got[1]]} ${{ 大家看: 'all to see', 大家睡: 'all sleep' }[got[2]]}.`, [
      V('Bản đồ chín mềm trong nồi. Ở ĐÂY là 这里.', 'The map is stewed soft in the pot. HERE is 这里.'), V('Ai nấy nhìn bản đồ mà sợ. TIỆN CHO là 便于.', 'Everybody eyes the map with alarm. CONVENIENT FOR is 便于.'), V('Cả phòng ngủ gật dưới bản đồ. XEM là 看.', 'The whole room dozes under the map. To SEE is 看.')], got, ['地图放在这里', '便于', '大家看']) },
];

type Leg = 'special' | 'onway' | 'work' | 'posted';
const LEGS: Spot<Leg>[] = [
  { k: 'work', x: -4.2, open: p('qework'), full: p('lework'), is: V('Chặng này: đi công tác trên núi.', 'This one: a work trip to the mountains.') },
  { k: 'special', x: -1.4, open: p('qespecial'), full: p('lespecial'), is: V('Chặng này: đi riêng một chuyến, đi rồi về.', 'This one: a trip made just for it, there and back.') },
  { k: 'posted', x: 1.4, open: p('qeposted'), full: p('leposted'), is: V('Chặng này: bản đồ treo ở cửa cho ai cũng xem.', 'This one: a map by the door for all to see.') },
  { k: 'onway', x: 4.2, open: p('qeonway'), full: p('leonway'), is: V('Chặng này: trên đường đi làm, ghé đưa thư.', 'This one: a letter dropped on the way to work.') },
];
const ROUNDS: Told<Leg>[] = [
  { need: 'special', key: 'rv_s98_to_special', words: ['专门'], meant: V('他专门跑一趟去送药: chạy RIÊNG một chuyến đưa thuốc.', '他专门跑一趟去送药: he makes a trip JUST to take the medicine.'), said: V('Đúng: một chuyến riêng đưa thuốc! Chặng tiếp theo.', 'Right: a trip of its own for the medicine! Next leg.') },
  { need: 'onway', key: 'rv_s98_to_onway', words: ['顺便'], meant: V('她上班的时候顺便送信: đi làm TIỆN THỂ đưa thư.', '她上班的时候顺便送信: she drops letters ON THE WAY to work.'), said: V('Đúng: tiện đường thì đưa! Còn hai chặng.', 'Right: dropped in passing! Two legs left.') },
  { need: 'work', key: 'rv_s98_to_work', words: ['出差'], meant: V('爸爸要去山里出差: bố đi CÔNG TÁC trên núi.', '爸爸要去山里出差: Dad has a WORK TRIP to the mountains.'), said: V('Đúng: đi công tác trên núi! Chặng cuối.', 'Right: work in the mountains! The last leg.') },
  { need: 'posted', key: 'rv_s98_to_posted', words: ['便于'], meant: V('地图挂在门口，便于大家看: treo ở cửa cho DỄ xem.', '地图挂在门口，便于大家看: by the door, EASY for all to see.'), said: V('', '') },
];

/** Entries with a word gone. */
const HOLES: Scene[] = [
  { strip: p('seqrules'), start: '他□说明了比赛规则。', want: '详细', signs: ['方面', '详细', '便于'], line: 'rv_s98_rules', words: ['详细'], about: V('Tờ giấy dài, chỗ nào cũng ghi rõ.', 'A long sheet, with everything written out.'), said: V('Đúng: 详细, CHI TIẾT. Dòng tiếp theo.', 'Right: 详细, IN DETAIL. Next line.'),
    oops: { 方面: [p('steps'), V('方面 là một mặt, không tả cách nói. CHI TIẾT: 详细!', '方面 is a side of a thing, not a way of saying it. IN DETAIL: 详细!')], 便于: [p('shelf'), V('便于 đi trước việc được làm cho dễ. CHI TIẾT: 详细!', '便于 goes before what is made easier. IN DETAIL: 详细!')] } },
  { strip: p('seqsteps'), start: '她在学习中文□进步很快。', want: '方面', signs: ['方面', '专门', '详细'], line: 'rv_s98_steps', words: ['方面'], about: V('Bậc thang học hành cao dần.', 'The steps of study go up and up.'), said: V('Đúng: 方面, MẶT. Dòng cuối.', 'Right: 方面, a RESPECT. Last line.'),
    oops: { 专门: [p('flowers'), V('专门 là làm riêng cho một việc, không đứng sau 中文 ở đây. VỀ MẶT: 方面!', '专门 means specially, and cannot follow 中文 here. IN THE RESPECT OF: 方面!')], 详细: [p('rules'), V('详细 tả lời nói kỹ, không nói “về mặt nào”. VỀ MẶT: 方面!', '详细 is about detail, not about which side. IN THE RESPECT OF: 方面!')] } },
  { strip: p('seqcity'), start: '爸爸下周要去上海□。', want: '出差', signs: ['便于', '详细', '出差'], line: 'rv_s98_city', words: ['出差'], about: V('Vali đã xếp, xe đã chờ.', 'The case is packed and the bus is waiting.'), said: V('', ''),
    oops: { 便于: [p('shelf'), V('便于 còn thiếu việc phía sau. ĐI CÔNG TÁC: 出差!', '便于 needs something after it. A BUSINESS TRIP: 出差!')], 详细: [p('rules'), V('详细 là kỹ lưỡng, không phải việc đi làm. ĐI CÔNG TÁC: 出差!', '详细 is about detail, not about going anywhere. A BUSINESS TRIP: 出差!')] } },
];

const THREE: Record<string, Step> = {
  rv_s98c_intro: office(halves(tell({
    who: 'villager', name: () => CLERK, line: () => 'rv_s98_dropoff', next: 'rv_s98c_teach1', watch: ROOM,
    enter: () => { fresh(); show(p('map'), -4.1, -3.2, .9); hiker(-1.8, -2.5, { r: .2 }); clerk(0, -2.7, { mood: 'wave' }); rider(1.8, -2.5, { r: -.2 }); show(p('passing'), 4.1, -3.2, .9); place(4.9, .7); },
    text: () => V('Cô điều phối đưa anh đạp xe một xấp giấy. Đi riêng một chuyến thì mất cả buổi. Nhưng biết đâu có người đi ngang cửa nhà ấy.', 'The clerk holds out a bundle to the rider. A trip of its own would take half the day. But somebody may be passing that door anyway.'),
  }))),
  rv_s98c_teach1: office(teach({
    who: 'sandy', next: 'rv_s98c_signs',
    list: [
      { ch: '详', word: '详细', only: PARTS.详, say: V('讠 lời nói có sẵn. Viết 羊 bên phải: 详. 详 + 细: CHI TIẾT!', '讠, speech, is there. Write 羊 on the right: 详. 详 + 细: IN DETAIL!'), does: alone('rules') },
      { ch: '便', word: '便于', only: PARTS.便, say: V('亻 và phần phải: 便, tiện. 便 + 于: TIỆN CHO!', '亻 and the right side make 便, handy. 便 + 于: CONVENIENT FOR!'), does: alone('shelf') },
      { ch: '方', word: '方面', say: V('方: vuông, phía. 方 + 面 mặt: MẶT, PHƯƠNG DIỆN!', '方 is a square, a side. 方 + 面, a face: a RESPECT, an ASPECT!'), does: alone('steps') },
    ],
    after: V('详细 nói cho rõ, 便于 làm cho dễ, 方面 chỉ một mặt.', '详细 says it fully, 便于 makes it easy, and 方面 names one side.'),
  })),
  rv_s98c_signs: office(impostor({
    who: 'sandy', words: ['详细', '便于', '方面', '复杂', '现有', '关键'], next: 'rv_s98c_hear1',
    say: V('Nhãn trên tường lịch trình lại lẫn, mỗi lượt một cái sai. Cái nào?', 'The labels on the route wall are muddled again, one each time. Which one?'),
    after: V('Nhãn đúng cả. Giờ nghe cô đọc!', 'Every label fits. Now listen!'),
    rounds: [
      { said: V('Đúng! Bậc thang học hành là 方面. Thêm lượt nữa.', 'Right! The steps of study go with 方面. Once more.'), stands: [
        { hz: '详细', under: (x, z) => show(p('rules'), x, z, .9), no: V('Tờ giấy ghi kín: 详细 đúng rồi.', 'A full sheet: 详细 is right.'), words: ['详细'] },
        { hz: '复杂', under: (x, z) => show(p('tangle'), x, z, .9), no: V('Mớ chỉ rối: 复杂 đúng rồi.', 'A tangle: 复杂 is right.'), words: ['复杂'] },
        { hz: '便于', under: (x, z) => show(p('steps'), x, z, .9), lies: true, truth: '方面', words: ['便于', '方面'] },
      ] },
      { said: V('Đúng! Tờ giấy dài ghi rõ là 详细. Lượt cuối.', 'Right! The long, full sheet is 详细. Last one.'), stands: [
        { hz: '方面', under: (x, z) => show(p('rules'), x, z, .9), lies: true, truth: '详细', words: ['方面', '详细'] },
        { hz: '便于', under: (x, z) => show(p('shelf'), x, z, .9), no: V('Đồ đặt ngang tay: 便于 đúng rồi.', 'Things within reach: 便于 is right.'), words: ['便于'] },
        { hz: '现有', under: (x, z) => show(p('stock'), x, z, .9), no: V('Đồ có sẵn: 现有 đúng rồi.', 'What there is: 现有 is right.'), words: ['现有'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '方面', under: (x, z) => show(p('steps'), x, z, .9), no: V('Mặt học hành: 方面 đúng rồi.', 'The side of study: 方面 is right.'), words: ['方面'] },
        { hz: '关键', under: (x, z) => show(p('key'), x, z, .9), no: V('Chìa khóa: 关键 đúng rồi.', 'The key: 关键 is right.'), words: ['关键'] },
        { hz: '详细', under: (x, z) => show(p('shelf'), x, z, .9), lies: true, truth: '便于', words: ['详细', '便于'] },
      ] },
    ],
  })),
  rv_s98c_hear1: office(heard(CLERK, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s98c_ink1', name: () => CLERK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô đọc ba câu ghi trên lịch trình. Nghe từng câu rồi tới đúng hình!', 'The clerk reads three lines of the itinerary. Listen to each, and go to the right picture!'),
    after: V('Chi tiết, tiện cho, về mặt: nghe là rõ!', 'In detail, convenient for and in respect of: all clear!'),
  }))),
  rv_s98c_ink1: office(mend({
    who: 'tripitaka', words: ['详细', '便于', '方面'], trace: true, hide: true, next: 'rv_s98c_teach2',
    get only() { return { 详: PARTS.详 }; },
    holes: [
      { hz: '详细', at: 0, caption: V('chi tiết', 'in detail'), line: '详细' },
      { hz: '便于', at: 1, caption: V('tiện cho', 'convenient for'), line: '便于' },
      { hz: '方面', at: 0, caption: V('phương diện, mặt', 'an aspect'), line: '方面' },
    ],
    say: i => [V('Gió thổi bay mất chữ! “CHI TIẾT”: chữ đầu, 详.', 'The wind has carried words off! “IN DETAIL”: the first character, 详.'), V('“TIỆN CHO”: chữ cuối, 于.', '“CONVENIENT FOR”: the last character, 于.'), V('“PHƯƠNG DIỆN”: chữ đầu, 方.', '“ASPECT”: the first character, 方.')][i],
    after: V('Lịch trình đọc được rồi. Giờ xem chuyến nào đi riêng!', 'The itinerary can be read. Now which trips are made on purpose?'),
  })),
  rv_s98c_teach2: office(teach({
    who: 'tripitaka', next: 'rv_s98c_read',
    list: [
      { ch: '差', word: '出差', say: V('差: trong 出差 đọc chāi, việc được sai đi. 出 + 差: ĐI CÔNG TÁC!', 'In 出差, 差 is chāi, an errand one is sent on. 出 + 差: a BUSINESS TRIP!'), does: alone('city') },
      { ch: '专', word: '专门', say: V('专: chuyên một việc. 专 + 门 cửa: RIÊNG cho việc ấy!', '专 is one thing only. 专 + 门, a door: ON PURPOSE for it!'), does: alone('flowers') },
      { ch: '顺', word: '顺便', only: PARTS.顺, say: V('川 dòng nước có sẵn. Viết 页: 顺, xuôi theo. 顺 + 便: TIỆN THỂ!', '川, a stream, is there. Write 页: 顺, with the flow. 顺 + 便: IN PASSING!'), does: alone('milk') },
    ],
    after: V('专门 là đi riêng một chuyến, 顺便 là tiện đường mà làm.', '专门 is a trip of its own, and 顺便 is something done on the way.'),
  })),
  rv_s98c_read: office(readTo({
    who: 'sandy', name: V('Ba tờ nhắn trong túi', 'Three notes in the bag'), label: GO, button: HERE, words: ['出差', '专门', '顺便'], row: ERRAND, next: 'rv_s98c_hear2',
    say: V('Ba tờ nhắn trong túi thư. Đọc từng tờ: nó nói về hình nào?', 'Three notes in the letter bag. Read each one: which picture is it about?'),
    after: V('Tờ nào hình nấy!', 'Every note has its picture!'),
    notices: [
      { line: 'rv_s98_city', words: ['出差'], need: 'city', meant: LINE_C.city, said: V('Đúng: chuyến công tác xa! Tờ tiếp theo.', 'Right: a work trip far away! Next note.') },
      { line: 'rv_s98_milk', words: ['顺便'], need: 'milk', meant: LINE_C.milk, said: V('Đúng: tiện đường mua sữa! Còn một tờ.', 'Right: milk picked up in passing! One left.') },
      { line: 'rv_s98_flowers', words: ['专门'], need: 'flowers', meant: LINE_C.flowers, said: V('', '') },
    ],
  })),
  rv_s98c_hear2: office(heard(CLERK, hearFour({
    row: ERRAND, calls: ERRAND_CALLS, next: 'rv_s98c_say', name: () => CLERK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô đọc lại mấy tờ nhắn. Nghe rồi tới đúng hình!', 'The clerk reads the notes aloud. Listen, and go to the right picture!'),
    after: V('Đi công tác, đi riêng, tiện đường: nghe là phân biệt!', 'A work trip, a special trip and on the way: you can hear them apart!'),
  }))),
  rv_s98c_say: office(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['你', '详细', '说', '上班', '顺便', '信', '地图', '便于', '看'], whole: true, next: 'rv_s98c_ink2',
    after: V('Kể rõ, gửi tiện đường, treo cho dễ xem.', 'Told in full, sent in passing and posted where all can see.'), rounds: ASKS_C,
  }))),
  rv_s98c_ink2: office(mend({
    who: 'tripitaka', words: ['出差', '专门', '顺便', '方面'], hide: true, next: 'rv_s98c_board',
    get only() { return { 顺: PARTS.顺, 面: PARTS.面 }; },
    holes: [
      { hz: '出差', at: 1, caption: V('đi công tác', 'a business trip'), line: '出差' },
      { hz: '专门', at: 0, caption: V('riêng, chuyên', 'on purpose'), line: '专门' },
      { hz: '顺便', at: 0, caption: V('tiện thể', 'in passing'), line: '顺便' },
      { hz: '方面', at: 1, caption: V('phương diện', 'an aspect'), line: '方面' },
    ],
    say: i => [V('Ghi từ trí nhớ! “CÔNG TÁC”: chữ cuối, 差.', 'Write from memory! “BUSINESS TRIP”: the last character, 差.'), V('“RIÊNG”: chữ đầu, 专.', '“ON PURPOSE”: the first character, 专.'), V('“TIỆN THỂ”: chữ đầu, 顺.', '“IN PASSING”: the first character, 顺.'), V('“PHƯƠNG DIỆN”: chữ cuối, 面.', '“ASPECT”: the last character, 面.')][i],
    after: V('Ghi xong. Giờ xếp từng chặng vào lịch.', 'Written. Now to set each leg in the plan.'),
  })),
  rv_s98c_board: office(heard(CLERK, filling(LEGS, ROUNDS, {
    label: V('Nghe rồi xếp đúng chặng', 'Listen and set the leg'), words: ['专门', '顺便', '出差', '便于'], next: 'rv_s98c_holes', button: HERE, slip: p('lost'),
    say: V('Bốn chặng đi khác nhau. Nghe cô rồi đặt đúng chỗ!', 'Four different legs. Listen to the clerk, and set each where it belongs!'),
    oops: V('Xếp nhầm, có người đi lạc một vòng. Cô đọc lại.', 'Set wrong, and somebody wanders off. She reads it again.'), after: V('Chuyến nào đi riêng, chuyến nào tiện đường, đã rõ!', 'Which trips are special and which are on the way is clear!'),
  }))),
  rv_s98c_holes: office(finishing(HOLES, {
    who: 'sandy', name: () => V('Những dòng thủng chữ', 'Lines with holes'), label: HOLE, words: ['详细', '方面', '出差'], next: 'rv_s98c_pair', ask: CHOOSE, size: .95, from: .45,
    after: V('Lịch trình liền lại rồi!', 'The itinerary is whole again!'),
  })),
  rv_s98c_pair: office(chosen({
    label: V('Đường nào ghé được địa chỉ ấy?', 'Which route takes the extra address?'), next: 'rv_s98c_pig', line: 'rv_s98_pass', then: 'rv_s98_passed', button: V('Ghi vào đường này', 'Add it to this route'),
    say: V('Địa chỉ thêm chỉ ghi vào đường đi ngang cửa nhà ấy.', 'The extra address goes only on the route that passes its door.'),
    after: V('Một nét bút, không thêm chuyến nào!', 'One line of the pen, and no extra trip!'),
    boards: [
      { k: 'north', what: 'north', no: V('Đường này vòng phía bên kia, không qua cửa nhà ấy. 顺便 là tiện đường!', 'This one goes round the other way and never passes that door. 顺便 means on the way!') },
      { k: 'round', what: 'round', no: V('Đây là đi riêng rồi quay về, tức 专门跑一趟, không phải tiện đường!', 'That is a trip of its own and back, 专门跑一趟, not on the way!') },
      { k: 'passing', what: 'passing' },
    ],
  })),
  rv_s98c_pig: office(readable(lies({
    words: ['专门', '出差', '顺便', '方面'], next: 'rv_s98c_end',
    say: V('Bát Giới đọc chú thích lịch trình. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads the notes on the plan. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới xin đi công tác tới quán mì, tiện thể về muộn.', 'Pigsy asks for a business trip to the noodle shop, and to come home late in passing.'),
    rounds: [
      { line: lineOf('rv_s98_flowers'), honest: false, words: ['专门'], no: V('Đây là chai sữa mua tiện đường, đâu có bó hoa nào!', 'That is milk picked up in passing, and there are no flowers!'), scene: () => show(p('milk'), 1.4, .1, .95) },
      { line: lineOf('rv_s98_milk'), honest: false, words: ['顺便'], no: V('Đây là đi riêng mua hoa, đâu có chai sữa nào!', 'That is a special trip for flowers, and there is no milk!'), scene: () => show(p('flowers'), 1.4, .1, .95) },
      { line: lineOf('rv_s98_city'), honest: true, words: ['出差'], no: V('Vali, nhà cao tầng: 去上海出差 nói đúng!', 'A case and tall buildings: 去上海出差 is true!'), scene: () => show(p('city'), 1.4, .1, .95) },
      { line: lineOf('rv_s98_steps'), honest: true, words: ['方面'], no: V('Bậc thang cao dần cạnh chữ 中: 中文方面 nói đúng!', 'Rising steps beside 中: 中文方面 is true!'), scene: () => show(p('steps'), 1.4, .1, .95) },
    ],
  }))),
  rv_s98c_end: office({
    who: 'wukong', read: true, apart: true, next: 'rv_s99a_intro', watch: () => ROOM, card: () => wonCard(DISPATCH_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s98a_intro') }],
    enter: () => { show(p('bothways'), -4.1, -3.2, .95); hiker(-1.8, -2.5, { r: .2, mood: 'cheer' }); clerk(0, -2.7, { mood: 'cheer' }); rider(1.8, -2.5, { r: -.2, mood: 'wave' }); place(4.9, .6); tomorrow(...DISPATCH_C); sfx.win(); later(.6, () => say(lineOf('rv_s98_trial'))); },
    say: V('白天走这条路快，晚上只能走那条路: hai đường tới cùng một cửa. Ban ngày đường này nhanh, ban đêm chỉ đường kia đi được. Chơi lại chặng này, hay nghỉ ở đây?', '白天走这条路快，晚上只能走那条路: two routes reach one door. This one is quick by day, and only that one can be used after dark. Play this stage again, or rest here?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s98a_intro'], [TWO, 'rv_s98b_intro'], [THREE, 'rv_s98c_intro']] as const) onMeadow(steps, from, V('Bản in thêm', 'The extra copy'));
