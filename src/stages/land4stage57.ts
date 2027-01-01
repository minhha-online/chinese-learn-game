// Sixty Seconds To The Hour (design/stage-57-plan.md): Stage 57, the fourth of Land 4 (HSK 4).
// Chapter 57A sets the clockmaker's dials by what is said about them. Chapter 57B plays one departure after another: caught, missed, almost missed.
// Chapter 57C tells the notices about one bus apart: later, not at all, still time, too late. Nothing here is ever timed.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, to, type Step } from '../play/play';
import { clearCloth, type Guest, type Thing } from '../world/picnic';
import { fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const TIME_A = ['表', '秒', '准', '准确', '准时', '按时', '提前'];
export const TIME_B = ['迟', '错过', '赶', '赶紧', '赶快', '赶上', '差点儿'];
export const TIME_C = ['来不及', '来得及', '等到', '到来', '推迟', '取消'];

const MAKER = V('Thợ đồng hồ', 'The clockmaker'), PAPER = V('Hành khách giấy', 'A paper passenger'), SPEAKER = V('Loa trạm xe', 'The loudspeaker');

/** On the square by the well, in the morning light or at another hour. */
const yard = (s: Step, when = .34): Step => { const { enter } = s; return at('portrait')(Object.assign(s, { enter: () => { hour(when); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: typeof MAKER, s: Step): Step => Object.assign(s, { name: () => who });
const an = (x: number, z: number, more: Partial<Guest> = {}): void => put('an', x, z, more);
/** The clockmaker, who took seconds for minutes. */
const maker = (x: number, z: number, more: Partial<Guest> = {}): void => put('clockmaker', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: An is glad when it is right, and Pigsy gets it wrong. */
const acts = (turn: () => number, good: readonly Thing[], bad: Thing) => (right: boolean): void => {
  clearCloth(); if (right) an(-1.6, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.5, .3, { r: .3, mood: 'angry' });
  show(right ? good[turn()] : bad, 1.2, 0, .9); poof(right);
};
/** Pigsy's lunch box stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'vnlunch', 'Hộp cơm trưa của Bát Giới, ba cái bánh bao. Không ai nhắc tới nó.', 'Pigsy’s lunch box, with three buns in it. Nobody spoke of it.', .9);

// ---- Chapter 57A: Set the watch ----------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  exact: one(0, 'vnexact', 'Đồng hồ đeo tay và đồng hồ trên tháp cùng chỉ 3 giờ, có dấu ✓: 走得很准.', 'The wrist watch and the clock on the tower both say 3, with a tick: 走得很准.', .9),
  buy: one(1, 'vnbuy', 'Quầy đồng hồ, có người giơ một chiếc mới lấp lánh: 买了一块新表.', 'A stall with watches, and somebody holds up a shiny new one: 买了一块新表.', .9),
  ask: one(2, 'vnask', 'Bảng số 10:24:36, có người hỏi: 准确的时间.', 'A board that says 10:24:36, and somebody asks: 准确的时间.', .9),
  ten: one(3, 'vnten', 'Có người giơ tay xin đợi, đồng hồ bấm giây ghi số 10: 再等我十秒钟.', 'Somebody holds up a hand, and the stopwatch says 10: 再等我十秒钟.', .9),
};
const LINE_A = {
  buy: V('他买了一块新表: anh ấy mua một chiếc ĐỒNG HỒ mới.', '他买了一块新表: he bought a new WATCH.'),
  ten: V('请再等我十秒钟: xin đợi thêm mười GIÂY.', '请再等我十秒钟: please wait ten more SECONDS.'),
  exact: V('他的手表走得很准: đồng hồ của anh ấy chạy rất CHUẨN.', '他的手表走得很准: his watch is very ACCURATE.'),
  ask: V('请把准确的时间告诉我: hãy cho tôi biết giờ CHÍNH XÁC.', '请把准确的时间告诉我: please tell me the EXACT time.'),
  nine: V('会议九点准时开始: cuộc họp bắt đầu ĐÚNG chín giờ.', '会议九点准时开始: the meeting starts ON TIME at nine.'),
  pills: V('你每天要按时吃药: hằng ngày uống thuốc đúng giờ đã định, ĐÚNG HẠN.', '你每天要按时吃药: take your medicine ON TIME every day.'),
  early: V('我们必须提前买火车票: phải mua vé tàu TỪ SỚM.', '我们必须提前买火车票: we must buy train tickets IN ADVANCE.'),
};
const CALLS_A: Call[] = [
  { need: 'ten', words: ['秒'], short: 'rv_s57_ten', full: 'rv_s57_ten_not', meant: LINE_A.ten },
  { need: 'exact', words: ['准'], short: 'rv_s57_exact', full: 'rv_s57_exact_not', meant: LINE_A.exact },
  { need: 'buy', words: ['表'], short: 'rv_s57_buy', full: 'rv_s57_buy_not', meant: LINE_A.buy },
  { need: 'ask', words: ['准确'], short: 'rv_s57_ask', full: 'rv_s57_ask_not', meant: LINE_A.ask },
];
const HABITS: Row = {
  pills: one(0, 'vnpills', 'Ba viên thuốc, ba cái đồng hồ cho sáng, trưa, tối: 按时吃药.', 'Three pills, and three clocks for morning, noon and evening: 按时吃药.', .9),
  spare: spare(1),
  early: one(2, 'vnearly', 'Mũi tên trên lịch chỉ từ ngày 6 ngược về ngày 2, bên tấm vé: 提前买火车票.', 'An arrow on the calendar goes from the 6th back to the 2nd, by a ticket: 提前买火车票.', .9),
  nine: one(3, 'vnnine', 'Đồng hồ chỉ đúng 9 giờ, mọi người đã ngồi vào bàn họp: 九点准时开始.', 'The clock says nine, and all of them sit at the table: 九点准时开始.', .9),
};
const HABIT_CALLS: Call[] = [
  { need: 'early', words: ['提前'], short: 'rv_s57_early', full: 'rv_s57_early_not', meant: LINE_A.early },
  { need: 'nine', words: ['准时'], short: 'rv_s57_nine', full: 'rv_s57_nine_not', meant: LINE_A.nine },
  { need: 'pills', words: ['按时'], short: 'rv_s57_pills', full: 'rv_s57_pills_not', meant: LINE_A.pills },
];

let turnA = 0;
const askA = (): void => { (turnA === 1 ? an : maker)(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['vmfast', 'vnnine', 'vnearly'] as const)[turnA] ?? 'vnearly', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['vnbuy', 'vnnine', 'vlbus'], 'vnold');
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['请', '别'], ['看你的', '忘了你的'], ['表', '书']], want: ['请', '看你的', '表'], about: ['请', '看', '你', '表'], line: lineOf('rv_s57_ask_watch'), does: actA,
    say: V('Người thợ dán mắt vào đồng hồ lớn. Nhắc: XIN XEM ĐỒNG HỒ CỦA BẠN!', 'The clockmaker stares at the big clock. Say: PLEASE LOOK AT YOUR WATCH!'), said: V('“Ủa? Đồng hồ của tôi chạy chậm hơn hẳn!” Thế cuộc họp mấy giờ?', '“What? My own watch is so much slower!” And when is the meeting?'),
    gag: got => told(got.join(''), `${{ 请: 'Xin hãy', 别: 'Đừng' }[got[0]]} ${{ 看你的: 'xem', 忘了你的: 'quên' }[got[1]]} ${{ 表: 'đồng hồ', 书: 'sách' }[got[2]]} của bạn.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 看你的: 'look at', 忘了你的: 'forget' }[got[1]]} your ${{ 表: 'watch', 书: 'book' }[got[2]]}.`, [
      V('Người thợ nhắm tịt mắt, kim cứ quay tít. XIN là 请.', 'The clockmaker shuts both eyes, and the hands spin on. PLEASE is 请.'), V('Người thợ bỏ quên đồng hồ trong nồi canh của Bát Giới. XEM là 看.', 'The clockmaker leaves the watch behind, in Pigsy’s soup. To LOOK is 看.'), V('Người thợ mở sách ra đọc, tới trang cuối vẫn không biết mấy giờ. ĐỒNG HỒ là 表.', 'The clockmaker opens a book, reads to the last page, and still doesn’t know the time. A WATCH is 表.')], got, ['请', '看你的', '表']) },
  { slots: [['九点', '每天'], ['准时', '最后'], ['开始', '睡觉']], want: ['九点', '准时', '开始'], about: ['九', '点', '准时', '开始'], line: lineOf('rv_s57_ask_nine'), does: actA,
    say: V('Ai cũng hỏi giờ họp. Báo cho cả phòng: BẮT ĐẦU ĐÚNG CHÍN GIỜ!', 'They all ask about the meeting. Tell the whole room: WE START AT NINE SHARP!'), said: V('Chín giờ đúng, cả phòng ngồi ngay ngắn. Giờ tới lượt mình lên đường.', 'Nine sharp, and all of them sit up straight. Now it is our turn to go.'),
    gag: got => told(got.join(''), `${{ 九点: 'Chín giờ', 每天: 'Hằng ngày' }[got[0]]} ${{ 开始: 'bắt đầu', 睡觉: 'đi ngủ' }[got[2]]} ${{ 准时: 'đúng giờ', 最后: 'sau cùng' }[got[1]]}.`, `${{ 开始: 'We start', 睡觉: 'We go to sleep' }[got[2]]} ${{ 准时: 'on time', 最后: 'last of all' }[got[1]]} ${{ 九点: 'at nine', 每天: 'every day' }[got[0]]}.`, [
      V('Ngày nào cũng họp! Cả phòng thở dài. CHÍN GIỜ là 九点.', 'A meeting every day! The whole room groans. NINE O’CLOCK is 九点.'), V('Ai cũng nhường nhau bắt đầu sau cùng, chẳng ai chịu nói trước. ĐÚNG GIỜ là 准时.', 'Everybody wants to be the last to begin, and nobody says a word. ON TIME is 准时.'), V('Chín giờ, đèn tắt, cả phòng họp ngáy vang. BẮT ĐẦU là 开始.', 'Nine o’clock, the lights go out, and the whole meeting snores. To START is 开始.')], got, ['九点', '准时', '开始']) },
  { slots: [['我们', '他们'], ['提前', '没有'], ['出发', '睡觉']], want: ['我们', '提前', '出发'], about: ['我们', '提前', '出发'], line: lineOf('rv_s57_ask_early'), does: actA,
    say: V('Đường xa, đừng đợi phút chót. Bảo cả bọn: CHÚNG TA XUẤT PHÁT SỚM!', 'It is a long way, so don’t wait for the last minute. Tell the others: WE LEAVE EARLY!'),
    gag: got => told(got.join(''), `${{ 我们: 'Chúng ta', 他们: 'Họ' }[got[0]]} ${{ 提前: '', 没有: 'không ' }[got[1]]}${{ 出发: 'xuất phát', 睡觉: 'đi ngủ' }[got[2]]}${{ 提前: ' sớm', 没有: '' }[got[1]]}.`, `${{ 我们: 'We', 他们: 'They' }[got[0]]} ${{ 提前: '', 没有: 'did not ' }[got[1]]}${{ 出发: 'leave', 睡觉: 'sleep' }[got[2]]}${{ 提前: ' early', 没有: '' }[got[1]]}.`, [
      V('Họ đi hết, cả bọn đứng vẫy tay theo. CHÚNG TA là 我们.', 'Off they go, and we stand there waving. WE is 我们.'), V('Chẳng ai nhúc nhích, rêu mọc đầy giày. SỚM HƠN là 提前.', 'Nobody moves, and moss grows on our shoes. AHEAD OF TIME is 提前.'), V('Bát Giới mừng quá, trải chiếu luôn giữa trưa. XUẤT PHÁT là 出发.', 'Pigsy is delighted, and rolls out his mat at noon. To SET OFF is 出发.')], got, ['我们', '提前', '出发']) },
];

type Dial = 'now' | 'before' | 'sharp' | 'noon';
const DIALS: Spot<Dial>[] = [
  { k: 'sharp', x: -4.2, open: 'vnqsharp', full: 'vnlsharp', is: V('Đồng hồ này chỉ đúng 10 giờ.', 'This dial says 10 o’clock sharp.') },
  { k: 'noon', x: -1.4, open: 'vnqnoon', full: 'vnlnoon', is: V('Đồng hồ này còn đúng một vạch nữa là 12 giờ, kim đỏ đang chạy.', 'This dial is one mark short of 12, and its red hand is moving.') },
  { k: 'now', x: 1.4, open: 'vnqnow', full: 'vnlnow', is: V('Đồng hồ này chỉ 9 giờ.', 'This dial says 9 o’clock.') },
  { k: 'before', x: 4.2, open: 'vnqbefore', full: 'vnlbefore', is: V('Đồng hồ này chỉ 9 giờ 50 phút.', 'This dial says ten minutes to ten.') },
];
const TOLD: Told<Dial>[] = [
  { need: 'now', key: 'rv_s57_dial_now', words: ['表'], meant: V('我的表现在是九点: ĐỒNG HỒ của tôi đang chỉ chín giờ.', '我的表现在是九点: my WATCH says nine o’clock now.'), said: V('Chín giờ! Cái đồng hồ đầu tiên chạy lại rồi. Người tiếp theo.', 'Nine o’clock! The first dial is going again. Next, please.') },
  { need: 'before', key: 'rv_s57_dial_before', words: ['提前'], meant: V('十点开会，请提前十分钟到: họp lúc mười giờ, tới SỚM mười phút, là 9 giờ 50.', '十点开会，请提前十分钟到: the meeting is at ten, and ten minutes EARLY is ten to ten.'), said: V('Mười giờ trừ mười phút: 9 giờ 50! Mặt đồng hồ vẫn thế, lời nói thì đổi.', 'Ten o’clock less ten minutes: ten to ten! The dials stay, but the words change.') },
  { need: 'sharp', key: 'rv_s57_dial_sharp', words: ['准时'], meant: V('大巴十点准时出发: xe khách chạy ĐÚNG mười giờ.', '大巴十点准时出发: the coach leaves at ten SHARP.'), said: V('Đúng mười giờ, không sớm, không muộn! Còn một cái.', 'Ten sharp, not early and not late! One more.') },
  { need: 'noon', key: 'rv_s57_dial_noon', words: ['秒'], meant: V('还有十秒就到十二点了: còn mười GIÂY nữa là mười hai giờ.', '还有十秒就到十二点了: ten more SECONDS, and it is twelve.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s57a_intro: yard(halves(tell({
    who: 'villager', name: () => MAKER, line: () => 'rv_s57_board', next: 'rv_s57a_teach1', watch: ROOM,
    enter: () => { fresh(); show('vnfall', -2.7, -4.1, .92); an(-.3, -2.6, { r: -.3 }); maker(1.7, -2.5, { r: -.3, mood: 'wave' }); show('vmfast', 4, -4, .72); place(4.9, .7); },
    text: () => V('Mỗi tiếng tích tắc làm rơi một hành khách giấy. Người thợ đã nhầm giây với phút!', 'With every tick a paper passenger falls. The clockmaker took seconds for minutes!'),
  }))),
  rv_s57a_teach1: yard(teach({
    who: 'sandy', next: 'rv_s57a_signs',
    list: [
      { ch: '表', word: '表', say: V('表 trong 时间表 là cái bảng. Đeo trên tay, 表 là ĐỒNG HỒ!', '表 in 时间表 is a table. On your wrist, 表 is a WATCH!'), does: alone('vnbuy') },
      { ch: '秒', word: '秒', only: PARTS.秒, say: V('禾 cây lúa ở bên trái. Viết 少 ít: nhỏ xíu như râu lúa, 秒, một GIÂY!', '禾, grain, is on the left. Write 少, few: tiny as the beard of a grain, 秒, a SECOND!'), does: alone('vnten') },
      { ch: '准', word: '准', only: PARTS.准, say: V('冫 hai giọt nước ở bên trái. Viết 隹 con chim: 准, CHUẨN, không lệch!', '冫, two drops, is on the left. Write 隹, a bird: 准, ACCURATE, not a bit off!'), does: alone('vnexact') },
      { ch: '确', word: '准确', only: PARTS.确, say: V('石 hòn đá ở bên trái. Viết 角 cái sừng: 确, chắc chắn. 准 + 确: CHÍNH XÁC!', '石, a stone, is on the left. Write 角, a horn: 确, sure. 准 + 确: EXACT!'), does: alone('vnask') },
    ],
    after: V('准 nói về cái đồng hồ chạy đúng, 准确 nói về con số đúng!', 'A watch that keeps time is 准, and a time that is right to the second is 准确!'),
  })),
  rv_s57a_signs: yard(impostor({
    who: 'sandy', words: ['表', '秒', '准', '准确', '通知', '时间表'], next: 'rv_s57a_hear1',
    say: V('Kim giây quất văng mấy tấm biển. Tấm nào sai chỗ?', 'The second hand has swept the signs away. Which one is wrong?'),
    after: V('Biển đứng yên rồi. Nghe thử tiếng người, đừng nghe tiếng tích tắc!', 'The signs stand still. Now listen to the people, not to the ticking!'),
    rounds: [
      { said: V('Đúng! Hai đồng hồ chỉ cùng một giờ: 很准. Thêm lượt nữa.', 'Right! Two clocks with the same time: 很准. Once more.'), stands: [
        { hz: '新表', under: thing('vnbuy', .9), no: V('Chiếc đồng hồ mới mua: 新表 đúng rồi.', 'A watch fresh from the stall: 新表 is right.'), words: ['表'] },
        { hz: '时间表', under: thing('vmsheet', .9), no: V('Bảng kẻ ô có ngày, có giờ: 时间表 đúng rồi.', 'A table with days and hours: 时间表 is right.'), words: ['时间表'] },
        { hz: '十秒', under: thing('vnexact', .9), lies: true, truth: '很准', words: ['秒', '准'] },
      ] },
      { said: V('Đúng! Đồng hồ bấm giây ghi số 10: 十秒. Lượt cuối.', 'Right! A stopwatch with a 10 on it: 十秒. Last one.'), stands: [
        { hz: '准确', under: thing('vnask', .9), no: V('Đúng tới từng giây: 准确 đúng rồi.', 'Right to the second: 准确 is right.'), words: ['准确'] },
        { hz: '新表', under: thing('vnten', .9), lies: true, truth: '十秒', words: ['表', '秒'] },
        { hz: '通知', under: thing('vmnotice', .9), no: V('Cô giáo báo mai không thi: 通知 đúng rồi.', 'The teacher tells them there is no exam: 通知 is right.'), words: ['通知'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '通知', under: thing('vnbuy', .9), lies: true, truth: '新表', words: ['通知', '表'] },
        { hz: '十秒', under: thing('vnten', .9), no: V('Đợi thêm mười giây: 十秒 đúng rồi.', 'Ten more seconds: 十秒 is right.'), words: ['秒'] },
        { hz: '很准', under: thing('vnexact', .9), no: V('Đồng hồ tay khớp với đồng hồ tháp: 很准 đúng rồi.', 'The watch agrees with the tower: 很准 is right.'), words: ['准'] },
      ] },
    ],
  })),
  rv_s57a_hear1: yard(hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s57a_ink1', name: () => MAKER, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Người thợ lẩm bẩm giữa tiếng tích tắc. Nghe rồi tới đúng hình!', 'The clockmaker mumbles through the ticking. Listen, and go to the right picture!'),
    after: V('Tích tắc ầm ầm mà bạn vẫn nghe ra!', 'All that ticking, and you heard every word!'),
  })),
  rv_s57a_ink1: yard(mend({
    who: 'tripitaka', words: ['表', '秒', '准', '准确'], trace: true, hide: true, next: 'rv_s57a_teach2',
    get only() { return { 秒: PARTS.秒, 准: PARTS.准, 确: PARTS.确 }; },
    holes: [
      { hz: '新表', at: 1, caption: V('đồng hồ mới', 'a new watch'), line: '表' },
      { hz: '十秒', at: 1, caption: V('mười giây', 'ten seconds'), line: '秒' },
      { hz: '很准', at: 1, caption: V('rất chuẩn', 'very accurate'), line: '准' },
      { hz: '准确', at: 1, caption: V('chính xác', 'exact'), line: '准确' },
    ],
    say: i => [V('Mặt đồng hồ rơi mất chữ! “ĐỒNG HỒ mới”: chữ cuối, 表.', 'The words have dropped off the dials! “A new WATCH”: the last character, 表.'), V('“Mười GIÂY”: chữ cuối, 秒.', '“Ten SECONDS”: the last character, 秒.'), V('“Rất CHUẨN”: chữ cuối, 准.', '“Very ACCURATE”: the last character, 准.'), V('“CHÍNH XÁC”: chữ cuối, 确.', '“EXACT”: the last character, 确.')][i],
    after: V('Chữ gắn chặt rồi. Giờ học cách không trễ hẹn!', 'The words hold tight. Now to learn how never to be late!'),
  })),
  rv_s57a_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s57a_read',
    list: [
      { ch: '时', word: '准时', say: V('日 mặt trời và 寸 từng tấc bóng: 时, giờ. 准 + 时: ĐÚNG GIỜ!', '日, the sun, and 寸, an inch of shadow: 时, time. 准 + 时: ON TIME!'), does: alone('vnnine') },
      { ch: '按', word: '按时', only: PARTS.按, say: V('扌 bàn tay ở bên trái. Viết 安 yên ổn: 按, làm theo. 按 + 时: đúng giờ đã định, ĐÚNG HẠN!', '扌, a hand, is on the left. Write 安, at peace: 按, to go by. 按 + 时: ON SCHEDULE!'), does: alone('vnpills') },
      { ch: '前', word: '提前', say: V('前 là phía trước. 提 nhấc + 前: nhấc sang ngày trước đó, SỚM HƠN!', '前 is before. 提, to lift + 前: lifted to a day before, IN ADVANCE!'), does: alone('vnearly') },
    ],
    after: V('准时 là vừa khít giờ hẹn, 按时 là theo đúng lịch, 提前 là sớm hơn!', '准时 is right on the dot, 按时 is as planned, and 提前 is ahead of it!'),
  })),
  rv_s57a_read: yard(readTo({
    who: 'sandy', name: V('Giấy nhắc của người thợ', 'The clockmaker’s notes'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['准时', '按时', '提前'], row: HABITS, next: 'rv_s57a_hear2',
    say: V('Ba mẩu giấy nhắc việc rơi khỏi tường. Đọc từng mẩu: nó thuộc về hình nào?', 'Three notes have dropped off the wall. Read each one: which picture does it belong to?'),
    after: V('Giấy nào cũng đúng chỗ. Chỉ hộp cơm là không ai nhắc!', 'Every note is in place. And nobody mentioned the lunch box!'),
    notices: [
      { line: 'rv_s57_pills', words: ['按时'], need: 'pills', meant: LINE_A.pills, said: V('Đúng: sáng, trưa, tối, mỗi lần một viên! Mẩu tiếp theo.', 'Right: morning, noon and evening, one each time! Next note.') },
      { line: 'rv_s57_early', words: ['提前'], need: 'early', meant: LINE_A.early, said: V('Đúng: ngày 6 đi, ngày 2 đã mua vé! Còn một mẩu.', 'Right: the train is on the 6th, and the ticket is bought on the 2nd! One left.') },
      { line: 'rv_s57_nine', words: ['准时'], need: 'nine', meant: LINE_A.nine, said: V('', '') },
    ],
  })),
  rv_s57a_hear2: yard(hearFour({
    row: HABITS, calls: HABIT_CALLS, next: 'rv_s57a_say', name: () => MAKER, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Kính lúp rơi vỡ, người thợ chỉ còn cách đọc to. Nghe rồi tới đúng hình!', 'The eyeglass is broken, so the clockmaker recites. Listen, and go to the right picture!'),
    after: V('Không cần kính lúp, chỉ cần tai thính!', 'No eyeglass needed, just a good ear!'),
  })),
  rv_s57a_say: yard(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['请', '看', '你', '表', '九', '点', '准时', '开始', '我们', '提前', '出发'], whole: true, next: 'rv_s57a_ink2',
    after: V('Người thợ gật gù: “Vậy là đồng hồ của tôi sai thật.”', 'The clockmaker nods slowly. “So my clock really is wrong.”'), rounds: ASKS_A,
  }))),
  rv_s57a_ink2: yard(mend({
    who: 'tripitaka', words: ['准时', '按时', '提前'], hide: true, next: 'rv_s57a_dials',
    get only() { return { 准: PARTS.准, 按: PARTS.按 }; },
    holes: [
      { hz: '准时', at: [0, 1], caption: V('đúng giờ', 'on time'), line: '准时' },
      { hz: '按时', at: [0, 1], caption: V('đúng hạn', 'on schedule'), line: '按时' },
      { hz: '提前', at: [0, 1], caption: V('sớm hơn', 'in advance'), line: '提前' },
    ],
    say: i => [V('Khắc ba lời hứa lên nắp đồng hồ, từ trí nhớ! “ĐÚNG GIỜ”: 准, rồi 时.', 'Engrave three promises on the lid, from memory! “ON TIME”: 准, then 时.'), V('“ĐÚNG HẠN”: 按, rồi 时.', '“ON SCHEDULE”: 按, then 时.'), V('“SỚM HƠN”: 提, rồi 前.', '“IN ADVANCE”: 提, then 前.')][i],
    after: V('Khắc xong rồi. Còn bốn cái đồng hồ đang chết đứng!', 'Engraved for good. And four dials still stand still!'),
  })),
  rv_s57a_dials: yard(heard(MAKER, filling(DIALS, TOLD, {
    label: V('Nghe rồi chọn đồng hồ', 'Listen and choose the dial'), words: ['表', '提前', '准时', '秒'], next: 'rv_s57a_pig', button: V('Lên dây cái này', 'Wind this one'), slip: 'vnold',
    say: V('Bốn mặt đồng hồ đứng yên, lời nhắn thì đổi. Nghe rồi lên dây đúng cái!', 'Four dials that never move, and a new message each time. Listen, and wind the right one!'),
    oops: V('Kim quay vù một ngày! Hộp cơm của Bát Giới mốc xanh. Người thợ vặn ngược lại.', 'The hands whirl on by a day! Pigsy’s lunch turns green. The clockmaker winds it back.'),
    after: V('Bốn cái cùng chạy. Một phút lại có đủ sáu mươi giây!', 'All four are going. A minute has its sixty seconds again!'),
  }))),
  rv_s57a_pig: yard(readable(lies({
    words: ['表', '秒', '准时', '提前'], next: 'rv_s57a_end',
    say: V('Lượt hai: Bát Giới đeo kính lúp. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy puts on the eyeglass. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới trả kính: “Đồng hồ bụng của ta mới chuẩn nhất.”', 'Pigsy gives back the eyeglass. “The most accurate clock is my stomach.”'),
    rounds: [
      { line: lineOf('rv_s57_buy'), honest: false, words: ['表'], no: V('Đây là bảng số 10:24:36, chẳng ai mua 新表 cả!', 'That is a board with 10:24:36 on it. Nobody buys a 新表!'), scene: () => show('vnask', 1.4, .1, .95) },
      { line: lineOf('rv_s57_nine'), honest: true, words: ['准时'], no: V('Chín giờ, ai cũng ngồi vào bàn: 九点准时开始 là đúng!', 'Nine o’clock, and all of them at the table: 九点准时开始 is true!'), scene: () => show('vnnine', 1.4, .1, .95) },
      { line: lineOf('rv_s57_ten'), honest: true, words: ['秒'], no: V('Giơ tay xin đợi, đồng hồ ghi số 10: 再等我十秒钟 là đúng!', 'A hand held up, and a 10 on the watch: 再等我十秒钟 is true!'), scene: () => show('vnten', 1.4, .1, .95) },
      { line: lineOf('rv_s57_early'), honest: false, words: ['提前'], no: V('Đây là thuốc và ba cái đồng hồ, làm gì có 提前买火车票!', 'Pills and three clocks, and no 提前买火车票 anywhere!'), scene: () => show('vnpills', 1.4, .1, .95) },
    ],
  }))),
  rv_s57a_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s57b_intro', watch: () => ROOM, card: () => wonCard(TIME_A, g),
    enter: () => { show('vnmended', -2.8, -4, .95); an(-.3, -2.7, { r: .2, mood: 'cheer' }); maker(1.7, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...TIME_A); sfx.win(); },
    say: V('Đồng hồ chạy đúng rồi. Nhưng một hành khách giấy còn lạc ngoài đường! Nghỉ ở đây hay đi tiếp?', 'The clock is right again. But one paper passenger is still out on the road! Rest here, or go on?'),
  }),
};

// ---- Chapter 57B: Nearly missed ----------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  missed: one(0, 'vnmissed', 'Còn mặc áo ngủ, giơ tay gọi, mà xe đã chạy mất: 错过了公交车.', 'Still in a nightcap, waving, and the bus is off: 错过了公交车.', .9),
  dusk: one(1, 'vndusk', 'Mặt trời lặn, trăng lên, hai đứa trẻ chạy về nhà: 赶紧回家.', 'The sun sets, the moon is up, and two children run home: 赶紧回家.', .9),
  movie: one(2, 'vnmovie', 'Phim đang chiếu, ai cũng ngồi rồi, có người mới tới: 来得太迟了.', 'The film is on, all are seated, and somebody only now arrives: 来得太迟了.', .9),
  flight: one(3, 'vnflight', 'Hai người kéo va li chạy về phía máy bay: 去赶飞机.', 'Two people run to the plane with their suitcases: 去赶飞机.', .9),
};
const LINE_B = {
  movie: V('你来得太迟了，电影已经开始了: đến quá MUỘN, phim chiếu rồi.', '你来得太迟了，电影已经开始了: you came too LATE, the movie has started.'),
  missed: V('错过了早上的公交车: đã LỠ chuyến xe buýt buổi sáng.', '错过了早上的公交车: I MISSED the morning bus.'),
  flight: V('得早点儿出门去赶飞机: ra khỏi nhà sớm để KỊP chuyến bay.', '得早点儿出门去赶飞机: leave early to CATCH the flight.'),
  dusk: V('天快黑了，我们赶紧回家吧: trời sắp tối, MAU về nhà thôi.', '天快黑了，我们赶紧回家吧: it is getting dark, let’s HURRY home.'),
  wake: V('要迟到了，你赶快起床吧: sắp muộn rồi, NHANH dậy đi.', '要迟到了，你赶快起床吧: you will be late, get up QUICKLY.'),
  caught: V('刚好赶上了最后一班车: vừa KỊP chuyến xe cuối cùng.', '刚好赶上了最后一班车: we just CAUGHT the last bus.'),
  nearly: V('今天早上差点儿迟到了: sáng nay SUÝT đi muộn.', '今天早上差点儿迟到了: I ALMOST arrived late this morning.'),
};
const CALLS_B: Call[] = [
  { need: 'flight', words: ['赶'], short: 'rv_s57_flight', full: 'rv_s57_flight_not', meant: LINE_B.flight },
  { need: 'movie', words: ['迟'], short: 'rv_s57_movie', full: 'rv_s57_movie_not', meant: LINE_B.movie },
  { need: 'dusk', words: ['赶紧'], short: 'rv_s57_dusk', full: 'rv_s57_dusk_not', meant: LINE_B.dusk },
  { need: 'missed', words: ['错过'], short: 'rv_s57_missed', full: 'rv_s57_missed_not', meant: LINE_B.missed },
];
const CLOSE: Row = {
  caught: one(0, 'vncaught', 'Xe cuối trong đêm, cửa còn mở, có người vừa chạy tới, có dấu ✓: 赶上了最后一班车.', 'The last bus at night, its door still open, and a tick: 赶上了最后一班车.', .9),
  nearly: one(1, 'vnnearly', 'Đồng hồ trên cổng trường chỉ 7:59, có người vã mồ hôi: 差点儿迟到了.', 'The clock at the school gate says 7:59, and somebody is out of breath: 差点儿迟到了.', .9),
  spare: spare(2),
  wake: one(3, 'vnwake', 'Đồng hồ reo inh ỏi, bà gọi người còn nằm trong chăn: 赶快起床.', 'The alarm rings, and Grandma calls somebody who is still in bed: 赶快起床.', .9),
};
const CLOSE_CALLS: Call[] = [
  { need: 'nearly', words: ['差点儿'], short: 'rv_s57_nearly', full: 'rv_s57_nearly_not', meant: LINE_B.nearly },
  { need: 'wake', words: ['赶快'], short: 'rv_s57_wake', full: 'rv_s57_wake_not', meant: LINE_B.wake },
  { need: 'caught', words: ['赶上'], short: 'rv_s57_caught', full: 'rv_s57_caught_not', meant: LINE_B.caught },
];

let turnB = 0;
const askB = (): void => { (turnB === 1 ? an : maker)(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['vngocatch', 'vncaught', 'vnnearly'] as const)[turnB] ?? 'vnnearly', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['vngocatch', 'vmfull', 'vnnearly'], 'vngomiss');
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['你', '车'], ['赶快', '别'], ['上车', '下车']], want: ['你', '赶快', '上车'], about: ['你', '赶快', '上', '车'], line: lineOf('rv_s57_ask_board'), does: actB,
    say: V('Hành khách giấy còn mải ngắm kiến. Giục: BẠN MAU LÊN XE ĐI!', 'The paper passenger is busy watching ants. Call out: GET ON THE BUS, QUICKLY!'), said: V('Hành khách giấy nhảy phốc lên bậc cửa. Đếm lại xem đủ người chưa?', 'The paper passenger hops onto the step. Count again: is everybody here?'),
    gag: got => told(got.join(''), `${{ 你: 'Bạn', 车: 'Xe' }[got[0]]} ${{ 赶快: 'mau', 别: 'đừng' }[got[1]]} ${{ 上车: 'lên xe', 下车: 'xuống xe' }[got[2]]}.`, `${{ 你: 'You', 车: 'Bus' }[got[0]]}, ${{ 赶快: 'quickly', 别: 'don’t' }[got[1]]} ${{ 上车: 'get on the bus', 下车: 'get off the bus' }[got[2]]}.`, [
      V('Chiếc xe cố trèo lên lưng chính nó, kêu cót két. BẠN là 你.', 'The bus tries to climb onto its own back, and creaks. YOU is 你.'), V('Hành khách giấy gật đầu, ngồi xuống ngắm kiến tiếp. MAU LÊN là 赶快.', 'The paper passenger nods, and goes back to the ants. QUICKLY is 赶快.'), V('Cả xe ùa xuống, đứng nhìn chiếc xe trống chạy đi. LÊN XE là 上车.', 'Everybody rushes off, and watches the empty bus drive away. To GET ON is 上车.')], got, ['你', '赶快', '上车']) },
  { slots: [['我们', '他们'], ['没错过', '错过了'], ['大巴', '飞机']], want: ['我们', '没错过', '大巴'], about: ['我们', '错过', '大巴'], line: lineOf('rv_s57_ask_keep'), does: actB,
    say: V('An lo cuống lên. Trấn an cô bé: CHÚNG TA KHÔNG LỠ XE KHÁCH!', 'An is all in a flutter. Tell her: WE DIDN’T MISS THE COACH!'), said: V('An thở phào. Người thợ thì vẫn còn run.', 'An breathes again. But the clockmaker is still shaking.'),
    gag: got => told(got.join(''), `${{ 我们: 'Chúng ta', 他们: 'Họ' }[got[0]]} ${{ 没错过: 'không lỡ', 错过了: 'đã lỡ' }[got[1]]} ${{ 大巴: 'xe khách', 飞机: 'máy bay' }[got[2]]}.`, `${{ 我们: 'We', 他们: 'They' }[got[0]]} ${{ 没错过: 'didn’t miss', 错过了: 'missed' }[got[1]]} the ${{ 大巴: 'coach', 飞机: 'plane' }[got[2]]}.`, [
      V('An ngó quanh: “Họ thì đủ rồi, còn bọn mình đâu?” CHÚNG TA là 我们.', 'An looks around. “They are all here, but where are we?” WE is 我们.'), V('An òa khóc, trong khi chiếc xe vẫn đỗ ngay trước mặt. KHÔNG LỠ là 没错过.', 'An bursts into tears, with the bus right in front of her. DIDN’T MISS is 没错过.'), V('An chạy ra tìm cánh máy bay trên nóc xe. XE KHÁCH là 大巴.', 'An goes to look for wings on the roof. A COACH is 大巴.')], got, ['我们', '没错过', '大巴']) },
  { slots: [['我', '你'], ['差点儿', '已经'], ['迟到了', '睡着了']], want: ['我', '差点儿', '迟到了'], about: ['我', '差点儿', '迟到'], line: lineOf('rv_s57_ask_near'), does: actB,
    say: V('Hành khách giấy hỏi vì sao bạn thở dốc. Đáp: TÔI SUÝT ĐẾN MUỘN!', 'The paper passenger asks why you are panting. Say: I ALMOST CAME LATE!'),
    gag: got => told(got.join(''), `${{ 我: 'Tôi', 你: 'Bạn' }[got[0]]} ${{ 差点儿: 'suýt', 已经: 'đã' }[got[1]]} ${{ 迟到了: 'đến muộn', 睡着了: 'ngủ quên' }[got[2]]}.`, `${{ 我: 'I', 你: 'You' }[got[0]]} ${{ 差点儿: 'almost', 已经: 'already' }[got[1]]} ${{ 迟到了: 'came late', 睡着了: 'fell asleep' }[got[2]]}.`, [
      V('Hành khách giấy phồng má: “Tôi ngồi đây từ nãy rồi nhé!” TÔI là 我.', 'The paper passenger is cross. “I have been sitting here for ages!” I is 我.'), V('Người soát vé ghi tên bạn vào sổ đi muộn, dù bạn đang ngồi trên xe. SUÝT là 差点儿.', 'Your name goes into the book of latecomers, though you are on board. ALMOST is 差点儿.'), V('Cả xe hạ giọng ru bạn ngủ. ĐẾN MUỘN là 迟到.', 'The whole bus starts to hum a lullaby. To COME LATE is 迟到.')], got, ['我', '差点儿', '迟到了']) },
];

/** The same traveller and the same bus, one second after another. */
const DEPARTURES: Scene[] = [
  { strip: 'vngocatch', start: '她□了大巴。', want: '赶上', signs: ['错过', '赶上', '准时'], line: 'rv_s57_go_catch', words: ['赶上', '错过'], about: V('Cửa mở, cô bé đã đứng trên bậc, vẫy tay. Cô bé thế nào?', 'The door is open, and she waves from the step. What about her?'), said: V('Đúng: lên được rồi, KỊP xe! Tua lại, chậm hơn một giây thôi.', 'Right: she is on, she CAUGHT it! Now play it again, just one second later.'),
    oops: { 错过: ['vngomiss', V('错过 là lỡ xe. Nhưng cô bé đang đứng trên xe kia mà!', '错过 is to miss it. But there she is, on the bus!')], 准时: ['vnnine', V('准时 là đúng giờ, nói về giờ giấc. Ở đây phải nói cô bé đuổi KỊP xe!', '准时 is on time, and tells about the hour. Here she runs and CATCHES the bus!')] } },
  { strip: 'vngomiss', start: '她□了大巴。', want: '错过', signs: ['赶上', '准确', '错过'], line: 'rv_s57_go_miss', words: ['错过', '赶上'], about: V('Chậm một giây! Xe phụt khói chạy đi, cô bé đuổi theo sau.', 'One second later! The bus puffs away, and she runs behind it.'), said: V('Đúng: xe chạy mất rồi, LỠ xe! Còn lần này, nhìn kỹ cái khăn.', 'Right: the bus is gone, she MISSED it! And now look closely at the scarf.'),
    oops: { 赶上: ['vngocatch', V('赶上 là kịp lên xe. Nhưng xe đã chạy, cô bé còn ở dưới đường!', '赶上 is to catch it. But the bus is off, and she is still on the road!')], 准确: ['vnask', V('准确 là chính xác, nói về con số. Cô bé có đọc số nào đâu, cô bé đuổi theo xe!', '准确 is exact, and tells about a number. But she is running after a bus!')] } },
  { strip: 'vngonear', start: '她□错过大巴。', want: '差点儿', signs: ['差点儿', '已经', '每天'], line: 'rv_s57_go_near', words: ['差点儿', '错过'], about: V('Cửa kẹp cái khăn, nhưng cô bé ở TRÊN xe. Có lỡ xe không?', 'The door has caught her scarf, but she is ON the bus. Did she miss it?'), said: V('Đúng: SUÝT lỡ, tức là KHÔNG lỡ! Còn cảnh cuối, đường vắng tanh.', 'Right: she ALMOST missed it, so she did NOT miss it! One last scene, on an empty road.'),
    oops: { 已经: ['vngomiss', V('已经 là đã rồi: đã lỡ xe. Nhưng cô bé đang ở trên xe, chỉ kẹt cái khăn!', '已经 is already: she would have missed it. But she is on board, all but her scarf!')], 每天: ['vnmissed', V('Hằng ngày đều lỡ xe thì khổ quá! Tranh chỉ kể một lần, và lần này suýt nữa thôi.', 'To miss it every day, what a life! The picture tells of one time only, and it was just a near thing.')] } },
  { strip: 'vngolate', start: '她来得太□了。', want: '迟', signs: ['准', '早', '迟'], line: 'rv_s57_go_late', words: ['迟'], about: V('Xe chạy lúc 9 giờ. Đồng hồ chỉ 9 giờ 40, trạm không còn ai.', 'The bus left at 9. The clock says 9:40, and the stop is empty.'), said: V('', ''),
    oops: { 准: ['vnexact', V('准 là chuẩn, không lệch. Cô bé lệch hẳn bốn mươi phút!', '准 is accurate, not a bit off. She is off by forty minutes!')], 早: ['vnwake', V('早 là sớm. Nếu sớm thì đã thấy xe, đâu phải đứng nhìn đường vắng!', '早 is early. If she were early, there would be a bus, and not an empty road!')] } },
];

const TWO: Record<string, Step> = {
  rv_s57b_intro: yard(halves(tell({
    who: 'villager', name: () => MAKER, line: () => 'rv_s57_door', next: 'rv_s57b_teach1', watch: ROOM,
    enter: () => { fresh(); show('vngocatch', -2.8, -4.2, .92); an(-.3, -2.6, { r: -.3, mood: 'cheer' }); maker(1.7, -2.5, { r: -.3, mood: 'wave' }); show('vndusk', 4.3, -4.4, .62); place(4.9, .7); },
    text: () => V('Hành khách giấy chạy hụt hơi. Tua lại hai lần: chỉ khác nhau đúng một giây!', 'The paper passenger runs like mad. Play it twice: just one second makes the difference!'),
  })), .44),
  rv_s57b_teach1: yard(teach({
    who: 'sandy', next: 'rv_s57b_signs',
    list: [
      { ch: '迟', word: '迟', say: V('辶 con đường và 尺 cây thước: đi từng thước một, 迟, đến MUỘN!', '辶, a road, and 尺, a ruler: foot by foot, 迟, LATE!'), does: alone('vnmovie') },
      { ch: '错', word: '错过', only: PARTS.错, say: V('钅 kim loại ở bên trái. Viết 昔 ngày xưa: 错, sai. 错 + 过 đi qua: BỎ LỠ!', '钅, metal, is on the left. Write 昔, long ago: 错, wrong. 错 + 过, to pass: to MISS!'), does: alone('vnmissed') },
      { ch: '赶', word: '赶', only: PARTS.赶, say: V('走 đi ở bên trái. Viết 干, chỉ ba nét: 赶, chạy cho KỊP!', '走, to walk, is on the left. Write 干, only three strokes: 赶, to run and CATCH it!'), does: alone('vnflight') },
      { ch: '紧', word: '赶紧', say: V('Sợi tơ 糸 kéo căng ở dưới: 紧, chặt, gấp. 赶 + 紧: MAU LÊN!', '糸, a thread, is pulled tight below: 紧, tight. 赶 + 紧: RIGHT AWAY!'), does: alone('vndusk') },
    ],
    after: V('赶 là đuổi theo. Không đuổi kịp thì 错过 mất!', '赶 is to run after it. If you don’t get there, you 错过 it!'),
  })),
  rv_s57b_signs: yard(impostor({
    who: 'sandy', words: ['迟', '错过', '赶', '赶紧', '表', '准确'], next: 'rv_s57b_hear1',
    say: V('Xe lao qua, gió thổi bay mấy tấm biển. Tấm nào sai chỗ?', 'The bus rushes by, and the signs fly off. Which one is wrong?'),
    after: V('Biển đúng cả. Loa trạm xe bắt đầu nói!', 'Every sign is right. And now the loudspeaker!'),
    rounds: [
      { said: V('Đúng! Kéo va li chạy ra máy bay: 赶飞机. Thêm lượt nữa.', 'Right! Running to the plane with a suitcase: 赶飞机. Once more.'), stands: [
        { hz: '太迟了', under: thing('vnmovie', .9), no: V('Phim chiếu rồi mới tới: 太迟了 đúng rồi.', 'The film is already on: 太迟了 is right.'), words: ['迟'] },
        { hz: '错过', under: thing('vnflight', .9), lies: true, truth: '赶飞机', words: ['错过', '赶'] },
        { hz: '新表', under: thing('vnbuy', .9), no: V('Đồng hồ mới mua: 新表 đúng rồi.', 'A new watch: 新表 is right.'), words: ['表'] },
      ] },
      { said: V('Đúng! Trời sắp tối, chạy về nhà: 赶紧. Lượt cuối.', 'Right! It is getting dark, so they run home: 赶紧. Last one.'), stands: [
        { hz: '准确', under: thing('vnask', .9), no: V('Giờ đúng tới từng giây: 准确 đúng rồi.', 'The time, right to the second: 准确 is right.'), words: ['准确'] },
        { hz: '错过', under: thing('vnmissed', .9), no: V('Xe chạy mất rồi: 错过 đúng rồi.', 'The bus is gone: 错过 is right.'), words: ['错过'] },
        { hz: '赶飞机', under: thing('vndusk', .9), lies: true, truth: '赶紧', words: ['赶', '赶紧'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '赶紧', under: thing('vnmovie', .9), lies: true, truth: '太迟了', words: ['赶紧', '迟'] },
        { hz: '赶飞机', under: thing('vnflight', .9), no: V('Chạy cho kịp chuyến bay: 赶飞机 đúng rồi.', 'A run to catch the plane: 赶飞机 is right.'), words: ['赶'] },
        { hz: '错过', under: thing('vnmissed', .9), no: V('Lỡ chuyến xe buổi sáng: 错过 đúng rồi.', 'The morning bus is missed: 错过 is right.'), words: ['错过'] },
      ] },
    ],
  })),
  rv_s57b_hear1: yard(hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s57b_ink1', name: () => SPEAKER, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Loa trạm xe nói không kịp thở. Cứ nghe thong thả, rồi tới đúng hình!', 'The loudspeaker is out of breath. Take your time, and go to the right picture!'),
    after: V('Loa vội, bạn thì không. Đúng hết!', 'The loudspeaker rushed, and you did not. All correct!'),
  })),
  rv_s57b_ink1: yard(mend({
    who: 'tripitaka', words: ['迟', '错过', '赶', '赶紧'], trace: true, hide: true, next: 'rv_s57b_teach2',
    get only() { return { 错: PARTS.错, 赶: PARTS.赶 }; },
    holes: [
      { hz: '太迟了', at: 1, caption: V('muộn quá rồi', 'too late'), line: '迟' },
      { hz: '错过', at: 0, caption: V('bỏ lỡ', 'to miss'), line: '错过' },
      { hz: '赶飞机', at: 0, caption: V('chạy cho kịp máy bay', 'to catch a plane'), line: '赶' },
      { hz: '赶紧', at: 1, caption: V('mau lên', 'right away'), line: '赶紧' },
    ],
    say: i => [V('Khói xe làm mờ hết chữ! “MUỘN quá rồi”: chữ giữa, 迟.', 'The exhaust has blurred the words! “Too LATE”: the middle character, 迟.'), V('“BỎ LỠ”: chữ đầu, 错.', '“To MISS”: the first character, 错.'), V('“CHẠY CHO KỊP máy bay”: chữ đầu, 赶.', '“To CATCH a plane”: the first character, 赶.'), V('“MAU LÊN”: chữ cuối, 紧.', '“RIGHT AWAY”: the last character, 紧.')][i],
    after: V('Khói tan, chữ rõ. Chạy tiếp nào!', 'The smoke is gone, and the words are clear. On we run!'),
  })),
  rv_s57b_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s57b_read',
    list: [
      { ch: '快', word: '赶快', say: V('忄 trái tim đập nhanh: 快, nhanh. 赶 + 快: NHANH LÊN!', '忄 is a heart that beats fast: 快, quick. 赶 + 快: HURRY UP!'), does: alone('vnwake') },
      { ch: '上', word: '赶上', say: V('上 là lên. Đuổi theo mà bước LÊN được: 赶上, KỊP rồi!', '上 is up, onto. You ran, and you are ON it: 赶上, CAUGHT it!'), does: alone('vncaught') },
      { ch: '差', word: '差点儿', say: V('差 là thiếu. 差 + 点儿 một chút: thiếu một chút nữa là hỏng, SUÝT NỮA!', '差 is to be short of. 差 + 点儿, a little: just a little more and it goes wrong, ALMOST!'), does: alone('vnnearly') },
    ],
    after: V('差点儿迟到 là suýt muộn, nghĩa là KHÔNG muộn!', '差点儿迟到 is almost late, and that means NOT late!'),
  })),
  rv_s57b_read: yard(readTo({
    who: 'sandy', name: V('Nhật ký của người giấy', 'The paper diary'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['赶快', '赶上', '差点儿'], row: CLOSE, next: 'rv_s57b_hear2',
    say: V('Hành khách giấy đánh rơi ba trang nhật ký. Đọc từng trang: nó thuộc về hình nào?', 'The paper passenger has dropped three pages. Read each one: which picture does it belong to?'),
    after: V('Ba trang ba lần hú vía!', 'Three pages, and three narrow escapes!'),
    notices: [
      { line: 'rv_s57_wake', words: ['赶快'], need: 'wake', meant: LINE_B.wake, said: V('Đúng: đồng hồ reo inh ỏi mà vẫn nằm! Trang tiếp theo.', 'Right: the alarm rings, and somebody is still in bed! Next page.') },
      { line: 'rv_s57_nearly', words: ['差点儿'], need: 'nearly', meant: LINE_B.nearly, said: V('Đúng: 7 giờ 59, vừa sát giờ! Còn một trang.', 'Right: 7:59, just before the bell! One left.') },
      { line: 'rv_s57_caught', words: ['赶上'], need: 'caught', meant: LINE_B.caught, said: V('', '') },
    ],
  })),
  rv_s57b_hear2: yard(heard(PAPER, hearFour({
    row: CLOSE, calls: CLOSE_CALLS, next: 'rv_s57b_say', name: () => PAPER, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Gió cuốn mất nhật ký, người giấy kể lại bằng miệng. Nghe rồi tới đúng hình!', 'The wind takes the diary, so the story is told aloud. Listen, and go to the right picture!'),
    after: V('Nghe tới đâu, thót tim tới đó!', 'Every line of it made your heart jump!'),
  }))),
  rv_s57b_say: yard(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['你', '赶快', '上', '车', '我们', '错过', '大巴', '我', '差点儿', '迟到'], whole: true, next: 'rv_s57b_ink2',
    after: V('Đủ người rồi! Cuốn nhật ký thì ướt nhòe hết.', 'Everybody is here! But the diary is all smudged.'), rounds: ASKS_B,
  }))),
  rv_s57b_ink2: yard(mend({
    who: 'tripitaka', words: ['赶快', '赶上', '差点儿'], hide: true, next: 'rv_s57b_go',
    get only() { return { 赶: PARTS.赶 }; },
    holes: [
      { hz: '赶快', at: [0, 1], caption: V('nhanh lên', 'hurry up'), line: '赶快' },
      { hz: '赶上', at: [0, 1], caption: V('kịp', 'to catch it'), line: '赶上' },
      { hz: '差点儿', at: [0, 1, 2], caption: V('suýt nữa', 'almost'), line: '差点儿' },
    ],
    say: i => [V('Viết lại nhật ký cho người giấy, từ trí nhớ! “NHANH LÊN”: 赶, rồi 快.', 'Write the diary again, from memory! “HURRY UP”: 赶, then 快.'), V('“KỊP”: 赶, rồi 上.', '“To CATCH it”: 赶, then 上.'), V('“SUÝT NỮA”: 差, 点, rồi 儿.', '“ALMOST”: 差, 点, then 儿.')][i],
    after: V('Nhật ký đủ trang. Giờ xem lại cảnh lên xe, thật chậm.', 'The diary is whole again. Now let’s see that departure once more, very slowly.'),
  })),
  rv_s57b_go: yard(finishing(DEPARTURES, {
    who: 'sandy', name: () => V('Từng giây một', 'Second by second'), label: V('Kịp hay lỡ?', 'Caught or missed?'), words: ['赶上', '错过', '差点儿', '迟'], next: 'rv_s57b_pig', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Hơn nhau một giây: kịp, lỡ, và suýt lỡ!', 'One second apart: caught, missed, and almost missed!'),
  })),
  rv_s57b_pig: yard(readable(lies({
    words: ['错过', '赶', '赶上', '差点儿'], next: 'rv_s57b_end',
    say: V('Lượt hai: Bát Giới kể lại chuyến xe. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy tells the story of the bus. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới xua tay: “Ta chỉ lỡ đúng một thứ: bữa trưa.”', 'Pigsy waves it away. “The only thing I ever missed was lunch.”'),
    rounds: [
      { line: lineOf('rv_s57_caught'), honest: true, words: ['赶上'], no: V('Cửa còn mở, có dấu ✓: 赶上了最后一班车 là đúng!', 'The door is open, and there is a tick: 赶上了最后一班车 is true!'), scene: () => show('vncaught', 1.4, .1, .95) },
      { line: lineOf('rv_s57_flight'), honest: false, words: ['赶'], no: V('Đây là giường và đồng hồ báo thức, không ai 赶飞机 cả!', 'A bed and an alarm clock, and nobody 赶飞机!'), scene: () => show('vnwake', 1.4, .1, .95) },
      { line: lineOf('rv_s57_missed'), honest: true, words: ['错过'], no: V('Xe chạy mất, người còn mặc áo ngủ: 错过了公交车 là đúng!', 'The bus is off, with somebody in a nightcap behind it: 错过了公交车 is true!'), scene: () => show('vnmissed', 1.4, .1, .95) },
      { line: lineOf('rv_s57_nearly'), honest: false, words: ['差点儿'], no: V('Đây là rạp phim đã chiếu: muộn thật rồi, không phải 差点儿 nữa!', 'The film is already on: that is really late, not just 差点儿!'), scene: () => show('vnmovie', 1.4, .1, .95) },
    ],
  }))),
  rv_s57b_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s57c_intro', watch: () => ROOM, card: () => wonCard(TIME_B, g),
    enter: () => { show('vmfull', -2.8, -4, .95); an(-.2, -2.7, { r: .2, mood: 'cheer' }); maker(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...TIME_B); sfx.win(); },
    say: V('Người giấy cuối cùng đã lên xe! Nhưng bảng thông báo vừa đổi: có chuyến hoãn, có chuyến hủy. Nghỉ hay đi tiếp?', 'The last paper passenger is on board! But the notices have changed: delayed, canceled. Rest here, or go on?'),
  }, .44),
};

// ---- Chapter 57C: Still time -------------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  home: one(0, 'vnhome', 'Vừa ra khỏi nhà, tàu còn đỗ, đồng hồ mới 8:15, có dấu ✓: 还来得及.', 'Just out of the house, the train is waiting, it is only 8:15, and there is a tick: 还来得及.', .9),
  wait: one(1, 'vnwait', 'Bà cụ và con chó ngồi trên ghế dưới ngọn đèn, nghĩ tới một người: 等到你回来.', 'An old lady and a dog on a bench under a lamp, thinking of somebody: 等到你回来.', .9),
  spare: spare(2),
  late: one(3, 'vnlate', 'Đồng hồ cát sắp cạn, hai người chạy vội: 要来不及了.', 'The sand has almost run out, and two people rush: 要来不及了.', .9),
};
const LINE_C = {
  late: V('快点儿走，不然要来不及了: đi mau, không thì KHÔNG KỊP.', '快点儿走，不然要来不及了: hurry up, or it will be TOO LATE.'),
  home: V('现在出门还来得及赶上火车: đi bây giờ vẫn CÒN KỊP tàu.', '现在出门还来得及赶上火车: leave now, and there is STILL TIME for the train.'),
  wait: V('我会一直等到你回来: tôi sẽ ĐỢI ĐẾN KHI bạn về.', '我会一直等到你回来: I will WAIT UNTIL you come back.'),
  year: V('期待新年的到来: mong năm mới ĐẾN.', '期待新年的到来: looking forward to the ARRIVAL of the New Year.'),
  later: V('会议推迟到明天下午: cuộc họp HOÃN tới chiều mai.', '会议推迟到明天下午: the meeting is POSTPONED until tomorrow afternoon.'),
  rained: V('因为下雨，今天的比赛取消了: trời mưa, trận đấu bị HỦY.', '因为下雨，今天的比赛取消了: because of the rain, the match is CANCELED.'),
};
const CALLS_C: Call[] = [
  { need: 'wait', words: ['等到'], short: 'rv_s57_wait', full: 'rv_s57_wait_not', meant: LINE_C.wait },
  { need: 'late', words: ['来不及'], short: 'rv_s57_late', full: 'rv_s57_late_not', meant: LINE_C.late },
  { need: 'home', words: ['来得及'], short: 'rv_s57_home', full: 'rv_s57_home_not', meant: LINE_C.home },
];
const NEWS: Row = {
  later: one(0, 'vnlater', 'Cuộc họp ngày 15 bị gạch, mũi tên chuyển sang chiều ngày 16: 推迟到明天下午.', 'The meeting on the 15th is struck out, and an arrow moves it to the 16th: 推迟到明天下午.', .9),
  year: one(1, 'vnyear', 'Đèn lồng, pháo hoa, ai cũng giơ tay: 新年的到来.', 'Lanterns, fireworks, and everybody cheers: 新年的到来.', .9),
  rained: one(2, 'vnrained', 'Mưa trên sân bóng, quả bóng bị gạch chéo: 比赛取消了.', 'Rain on the football pitch, and a ball that is crossed out: 比赛取消了.', .9),
  spare: spare(3),
};
const NEWS_CALLS: Call[] = [
  { need: 'rained', words: ['取消'], short: 'rv_s57_rained', full: 'rv_s57_rained_not', meant: LINE_C.rained },
  { need: 'later', words: ['推迟'], short: 'rv_s57_later', full: 'rv_s57_later_not', meant: LINE_C.later },
  { need: 'year', words: ['到来'], short: 'rv_s57_year', full: 'rv_s57_year_not', meant: LINE_C.year },
];

let turnC = 0;
const askC = (): void => { (turnC === 1 ? an : maker)(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['vnhome', 'vnqdelay', 'vnqcancel'] as const)[turnC] ?? 'vnqcancel', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['vlbus', 'vnldelay', 'vnhome'], 'vnlcancel');
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['现在', '昨天'], ['出发', '睡觉'], ['还来得及', '来不及了']], want: ['现在', '出发', '还来得及'], about: ['现在', '出发', '来得及'], line: lineOf('rv_s57_ask_still'), does: actC,
    say: V('Người thợ hỏi: còn kịp không? Đáp: XUẤT PHÁT BÂY GIỜ VẪN CÒN KỊP!', 'The clockmaker asks whether there is time. Say: IF WE LEAVE NOW, THERE IS STILL TIME!'), said: V('Người thợ cười, xách hòm đồ nghề lên. Nhưng chuyến 9 giờ bị dời rồi!', 'The clockmaker smiles and picks up the tool box. But the nine o’clock bus has been moved!'),
    gag: got => told(got.join(''), `${{ 现在: 'Bây giờ', 昨天: 'Hôm qua' }[got[0]]} ${{ 出发: 'xuất phát', 睡觉: 'đi ngủ' }[got[1]]} ${{ 还来得及: 'vẫn còn kịp', 来不及了: 'thì không kịp' }[got[2]]}.`, `${{ 出发: 'To leave', 睡觉: 'To sleep' }[got[1]]} ${{ 现在: 'now', 昨天: 'yesterday' }[got[0]]}: ${{ 还来得及: 'there is still time', 来不及了: 'it is too late' }[got[2]]}.`, [
      V('Người thợ hì hục vặn kim lùi về hôm qua. BÂY GIỜ là 现在.', 'The clockmaker starts to wind the hands back to yesterday. NOW is 现在.'), V('Người thợ nằm xuống ngủ, xe thì vẫn đợi. XUẤT PHÁT là 出发.', 'The clockmaker lies down for a nap, and the bus waits on. To LEAVE is 出发.'), V('Người thợ buông hòm đồ nghề, ngồi bệt xuống đất. CÒN KỊP là 来得及.', 'The clockmaker drops the tool box and sits down on the ground. STILL TIME is 来得及.')], got, ['现在', '出发', '还来得及']) },
  { slots: [['请', '别'], ['等到', '睡到'], ['十点', '明天']], want: ['请', '等到', '十点'], about: ['请', '等到', '十', '点'], line: lineOf('rv_s57_ask_until'), does: actC,
    say: V('Chuyến 9 giờ dời sang 10 giờ. Báo hành khách: XIN ĐỢI ĐẾN MƯỜI GIỜ!', 'The nine o’clock bus now leaves at ten. Tell the passengers: PLEASE WAIT UNTIL TEN!'), said: V('Ai cũng ngồi xuống đợi. Còn cái bảng gạch chéo kia, có phải tàu hỏa không?', 'They all sit down and wait. And that crossed-out notice, is it the train?'),
    gag: got => told(got.join(''), `${{ 请: 'Xin', 别: 'Đừng' }[got[0]]} ${{ 等到: 'đợi đến', 睡到: 'ngủ đến' }[got[1]]} ${{ 十点: 'mười giờ', 明天: 'ngày mai' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 等到: 'wait until', 睡到: 'sleep until' }[got[1]]} ${{ 十点: 'ten o’clock', 明天: 'tomorrow' }[got[2]]}.`, [
      V('Hành khách bỏ đi cả. Mười giờ, xe tới, trạm vắng tanh. XIN là 请.', 'They all walk off. At ten the bus comes to an empty stop. PLEASE is 请.'), V('Cả trạm ngáy khò khò, xe tới rồi xe đi. ĐỢI ĐẾN là 等到.', 'The whole stop snores, and the bus comes and goes. To WAIT UNTIL is 等到.'), V('Có người về nhà lấy chăn, có người dựng lều. MƯỜI GIỜ là 十点.', 'Some go home for a blanket, and some put up a tent. TEN O’CLOCK is 十点.')], got, ['请', '等到', '十点']) },
  { slots: [['火车', '比赛'], ['没有', '已经'], ['取消', '开始']], want: ['火车', '没有', '取消'], about: ['火车', '没有', '取消'], line: lineOf('rv_s57_ask_train'), does: actC,
    say: V('Tấm bảng gạch chéo là của xe buýt thôi. Trấn an mọi người: TÀU HỎA KHÔNG BỊ HỦY!', 'The crossed-out notice is only about a bus. Tell everybody: THE TRAIN IS NOT CANCELED!'),
    gag: got => told(got.join(''), `${{ 火车: 'Tàu hỏa', 比赛: 'Trận đấu' }[got[0]]} ${{ 没有: got[2] === '取消' ? 'không bị' : 'chưa', 已经: 'đã' }[got[1]]} ${{ 取消: 'hủy', 开始: 'bắt đầu' }[got[2]]}.`, `The ${{ 火车: 'train', 比赛: 'match' }[got[0]]} ${{ 没有: 'was not', 已经: 'was already' }[got[1]]} ${{ 取消: 'canceled', 开始: 'started' }[got[2]]}.`, [
      V('Cả đám đông chạy ra sân bóng dưới mưa. TÀU HỎA là 火车.', 'The whole crowd runs to the football pitch in the rain. The TRAIN is 火车.'), V('Ai cũng xé vé, đúng lúc tàu kéo còi vào ga. KHÔNG, CHƯA là 没有.', 'They all tear up their tickets, just as the train pulls in. NOT is 没有.'), V('Bắt đầu cái gì cơ? Ai cũng nhìn Bát Giới. HỦY là 取消.', 'Start what? Everybody looks at Pigsy. To CANCEL is 取消.')], got, ['火车', '没有', '取消']) },
];

type Notice = 'delay' | 'cancel' | 'intime' | 'over';
const NOTICES: Spot<Notice>[] = [
  { k: 'over', x: -4.2, open: 'vnqover', full: 'vnlover', is: V('Bảng này vẽ cửa xe đã đóng, xe phụt khói chạy đi.', 'This notice shows a shut door, and a bus that is driving off.') },
  { k: 'delay', x: -1.4, open: 'vnqdelay', full: 'vnldelay', is: V('Bảng này gạch 9:00, viết lại 10:00.', 'This notice has 9:00 struck out, and 10:00 instead.') },
  { k: 'intime', x: 1.4, open: 'vnqintime', full: 'vnlintime', is: V('Bảng này vẽ cửa xe còn mở, có người đang chạy tới.', 'This notice shows an open door, and somebody on the way to it.') },
  { k: 'cancel', x: 4.2, open: 'vnqcancel', full: 'vnlcancel', is: V('Bảng này gạch chéo cả chiếc xe.', 'This notice has the whole bus crossed out.') },
];
const NEWSCAST: Told<Notice>[] = [
  { need: 'delay', key: 'rv_s57_bus_delay', words: ['推迟'], meant: V('大巴推迟到十点出发: xe HOÃN tới mười giờ, nhưng vẫn chạy.', '大巴推迟到十点出发: the coach is DELAYED until ten, but it still runs.'), said: V('Hoãn thôi, xe vẫn chạy: đợi được! Nghe tiếp.', 'Only delayed, and it still runs: worth the wait! Listen on.') },
  { need: 'cancel', key: 'rv_s57_bus_cancel', words: ['取消'], meant: V('今天的大巴取消了: hôm nay xe bị HỦY, không chạy nữa.', '今天的大巴取消了: today’s coach is CANCELED, and will not run.'), said: V('Hủy hẳn rồi! Chiếc xe tự gập lại thành một cái ghế dài. Nghe tiếp.', 'Canceled for good! The bus folds itself down into a bench. Listen on.') },
  { need: 'intime', key: 'rv_s57_bus_intime', words: ['来得及'], meant: V('现在上车还来得及: lên xe bây giờ vẫn CÒN KỊP.', '现在上车还来得及: there is STILL TIME to get on.'), said: V('Còn kịp! Cứ bước lên, không cần chạy. Còn một bảng.', 'Still time! Just step on, no need to run. One notice left.') },
  { need: 'over', key: 'rv_s57_bus_over', words: ['来不及'], meant: V('门关了，来不及了: cửa đóng rồi, KHÔNG KỊP nữa.', '门关了，来不及了: the door is shut, it is TOO LATE.'), said: V('', '') },
];

const THREE: Record<string, Step> = {
  rv_s57c_intro: yard(halves(tell({
    who: 'villager', name: () => MAKER, line: () => 'rv_s57_still', next: 'rv_s57c_teach1', watch: ROOM,
    enter: () => { fresh(); show('vnqdelay', -3.6, -4.2, .78); show('vnqcancel', -1.6, -4.3, .78); an(.2, -2.6, { r: -.4 }); maker(2, -2.5, { r: -.4, mood: 'wave' }); show('vnlate', 4.2, -4.3, .62); place(4.9, .7); },
    text: () => V('Bảng thông báo đổi liên tục: chuyến thì hoãn, chuyến thì hủy. Chuyến nào còn chạy?', 'The notices keep changing: one bus is delayed, another canceled. Which one still runs?'),
  })), .5),
  rv_s57c_teach1: yard(teach({
    who: 'sandy', next: 'rv_s57c_signs',
    list: [
      { ch: '及', word: '来不及', say: V('及 là bàn tay với tới, chỉ ba nét. 来 + 不 + 及: tới mà không với kịp, KHÔNG KỊP!', '及 is a hand that reaches, in three strokes. 来 + 不 + 及: to come and not reach it, TOO LATE!'), does: alone('vnlate') },
      { ch: '得', word: '来得及', only: PARTS.得, say: V('彳 bước chân ở bên trái. Viết phần còn lại: 得, được. 来 + 得 + 及: CÒN KỊP!', '彳, a step, is on the left. Write the rest: 得, can. 来 + 得 + 及: IN TIME!'), does: alone('vnhome') },
      { ch: '等', word: '等到', only: PARTS.等, say: V('竹 ở trên. Viết 寺 ngôi chùa ở dưới: 等, đợi. 等 + 到 tới: ĐỢI ĐẾN KHI!', '竹 is on top. Write 寺, a temple, below: 等, to wait. 等 + 到, to reach: to wait UNTIL!'), does: alone('vnwait') },
    ],
    after: V('来得及 và 来不及 chỉ khác nhau chữ giữa: 得 là được, 不 là không!', '来得及 and 来不及 differ in the middle only: 得 is can, and 不 is not!'),
  })),
  rv_s57c_signs: yard(impostor({
    who: 'sandy', words: ['来不及', '来得及', '等到', '错过', '赶', '准时'], next: 'rv_s57c_hear1',
    say: V('Bảng thông báo lật phành phạch, biển rơi lả tả. Tấm nào sai chỗ?', 'The notices flap, and the signs drop. Which one is wrong?'),
    after: V('Biển ngay ngắn rồi. Người thợ cầm loa lên!', 'The signs are in order. And the clockmaker picks up a megaphone!'),
    rounds: [
      { said: V('Đúng! Cát sắp cạn rồi: 来不及. Thêm lượt nữa.', 'Right! The sand has almost run out: 来不及. Once more.'), stands: [
        { hz: '等到', under: thing('vnlate', .9), lies: true, truth: '来不及', words: ['等到', '来不及'] },
        { hz: '来得及', under: thing('vnhome', .9), no: V('Tàu còn đỗ, giờ còn sớm: 来得及 đúng rồi.', 'The train waits, and it is early: 来得及 is right.'), words: ['来得及'] },
        { hz: '错过', under: thing('vnmissed', .9), no: V('Xe chạy mất rồi: 错过 đúng rồi.', 'The bus is gone: 错过 is right.'), words: ['错过'] },
      ] },
      { said: V('Đúng! Ngồi đợi dưới ngọn đèn: 等到. Lượt cuối.', 'Right! Waiting under the lamp: 等到. Last one.'), stands: [
        { hz: '来不及', under: thing('vnlate', .9), no: V('Đồng hồ cát gần cạn: 来不及 đúng rồi.', 'Hardly any sand is left: 来不及 is right.'), words: ['来不及'] },
        { hz: '赶飞机', under: thing('vnflight', .9), no: V('Chạy ra máy bay: 赶飞机 đúng rồi.', 'A run to the plane: 赶飞机 is right.'), words: ['赶'] },
        { hz: '来得及', under: thing('vnwait', .9), lies: true, truth: '等到', words: ['来得及', '等到'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '准时', under: thing('vnnine', .9), no: V('Chín giờ đúng, ai cũng có mặt: 准时 đúng rồi.', 'Nine sharp, and all are there: 准时 is right.'), words: ['准时'] },
        { hz: '来不及', under: thing('vnhome', .9), lies: true, truth: '来得及', words: ['来不及', '来得及'] },
        { hz: '等到', under: thing('vnwait', .9), no: V('Đợi tới khi người kia về: 等到 đúng rồi.', 'To wait until somebody is back: 等到 is right.'), words: ['等到'] },
      ] },
    ],
  })),
  rv_s57c_hear1: yard(hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s57c_ink1', name: () => MAKER, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('来得及 hay 来不及? Nghe kỹ chữ ở giữa, rồi tới đúng hình!', '来得及 or 来不及? Listen to the middle of the word, and go to the right picture!'),
    after: V('Một chữ ở giữa, bạn không bỏ sót!', 'One small sound in the middle, and you never missed it!'),
  })),
  rv_s57c_ink1: yard(mend({
    who: 'tripitaka', words: ['来不及', '来得及', '等到'], trace: true, hide: true, next: 'rv_s57c_teach2',
    get only() { return { 得: PARTS.得, 等: PARTS.等 }; },
    holes: [
      { hz: '来不及', at: 2, caption: V('không kịp', 'too late'), line: '来不及' },
      { hz: '来得及', at: 1, caption: V('còn kịp', 'in time'), line: '来得及' },
      { hz: '等到', at: 0, caption: V('đợi đến khi', 'to wait until'), line: '等到' },
    ],
    say: i => [V('Bảng lật nhanh quá, chữ văng mất! “KHÔNG KỊP”: chữ cuối, 及.', 'The board flips so fast that the words fly off! “TOO LATE”: the last character, 及.'), V('“CÒN KỊP”: chữ giữa, 得.', '“IN TIME”: the middle character, 得.'), V('“ĐỢI ĐẾN KHI”: chữ đầu, 等.', '“To WAIT UNTIL”: the first character, 等.')][i],
    after: V('Bảng đứng yên. Giờ tới mấy tin mới!', 'The board stands still. Now for the news!'),
  })),
  rv_s57c_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s57c_read',
    list: [
      { ch: '到', word: '到来', say: V('到 là tới nơi. 到 + 来 đến: điều mong đợi đã ĐẾN!', '到 is to arrive. 到 + 来, to come: what you hoped for has COME!'), does: alone('vnyear') },
      { ch: '推', word: '推迟', only: PARTS.推, say: V('扌 bàn tay ở bên trái. Viết 隹 con chim: 推, đẩy. 推 + 迟 muộn: HOÃN LẠI!', '扌, a hand, is on the left. Write 隹, a bird: 推, to push. 推 + 迟, late: to PUT OFF!'), does: alone('vnlater') },
      { ch: '消', word: '取消', say: V('氵 nước cuốn đi: 消, tan biến. 取 lấy đi + 消: HỦY BỎ!', '氵, water, washes it away: 消, to vanish. 取, to take + 消: to CANCEL!'), does: alone('vnrained') },
    ],
    after: V('推迟 là lùi giờ, vẫn còn. 取消 là không còn nữa!', '推迟 is later, but it still happens. 取消 means it won’t!'),
  })),
  rv_s57c_read: yard(readTo({
    who: 'sandy', name: V('Tin mới trên bảng', 'The latest news'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['到来', '推迟', '取消'], row: NEWS, next: 'rv_s57c_hear2',
    say: V('Ba mẩu tin vừa in xong, còn nóng. Đọc từng mẩu: nó thuộc về hình nào?', 'Three pieces of news, still warm from the press. Read each one: which picture does it belong to?'),
    after: V('Tin nào ra tin nấy!', 'Every piece of news is in its place!'),
    notices: [
      { line: 'rv_s57_later', words: ['推迟'], need: 'later', meant: LINE_C.later, said: V('Đúng: từ ngày 15 dời sang chiều 16! Mẩu tiếp theo.', 'Right: from the 15th to the afternoon of the 16th! Next one.') },
      { line: 'rv_s57_rained', words: ['取消'], need: 'rained', meant: LINE_C.rained, said: V('Đúng: mưa to, không đá nữa! Còn một mẩu.', 'Right: heavy rain, and no match! One left.') },
      { line: 'rv_s57_year', words: ['到来'], need: 'year', meant: LINE_C.year, said: V('', '') },
    ],
  })),
  rv_s57c_hear2: yard(hearFour({
    row: NEWS, calls: NEWS_CALLS, next: 'rv_s57c_say', name: () => SPEAKER, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Hết giấy in, chỉ còn cái loa. Nghe rồi tới đúng hình!', 'The press is out of paper, and only the loudspeaker is left. Listen, and go to the right picture!'),
    after: V('Hoãn, hủy hay đã tới: bạn phân biệt được cả!', 'Delayed, canceled or here at last: you can tell them apart!'),
  })),
  rv_s57c_say: yard(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['现在', '出发', '来得及', '请', '等到', '十', '点', '火车', '没有', '取消'], whole: true, next: 'rv_s57c_ink2',
    after: V('Cả trạm xe bình tĩnh trở lại!', 'The whole stop has calmed down!'), rounds: ASKS_C,
  }))),
  rv_s57c_ink2: yard(mend({
    who: 'tripitaka', words: ['到来', '推迟', '取消'], hide: true, next: 'rv_s57c_board',
    get only() { return { 推: PARTS.推 }; },
    holes: [
      { hz: '到来', at: [0, 1], caption: V('đến, tới', 'arrival'), line: '到来' },
      { hz: '推迟', at: [0, 1], caption: V('hoãn lại', 'to put off'), line: '推迟' },
      { hz: '取消', at: [0, 1], caption: V('hủy bỏ', 'to cancel'), line: '取消' },
    ],
    say: i => [V('Viết bảng thông báo mới, từ trí nhớ! “ĐẾN, TỚI”: 到, rồi 来.', 'Write the new notices, from memory! “ARRIVAL”: 到, then 来.'), V('“HOÃN LẠI”: 推, rồi 迟.', '“To PUT OFF”: 推, then 迟.'), V('“HỦY BỎ”: 取, rồi 消.', '“To CANCEL”: 取, then 消.')][i],
    after: V('Bảng mới xong rồi. Nghe loa mà bật đúng bảng!', 'The notices are ready. Listen, and light the right one!'),
  })),
  rv_s57c_board: yard(heard(SPEAKER, filling(NOTICES, NEWSCAST, {
    label: V('Nghe rồi bật đúng bảng', 'Listen and light the notice'), words: ['推迟', '取消', '来得及', '来不及'], next: 'rv_s57c_pig', button: V('Bật bảng này', 'Light this one'), slip: 'vmfast',
    say: V('Bốn bảng đều nói về một chuyến xe. Loa báo gì, bật đúng bảng đó!', 'Four notices, all about one bus. Hear the announcement, and light the one that says it!'),
    oops: V('Đồng hồ lại quay tít, cả trạm chạy nhầm bến! Vặn lại, nghe lại nhé.', 'The clock starts to spin, and everybody runs to the wrong stop! Wind it back, and listen again.'),
    after: V('Hoãn thì đợi, hủy thì ngồi ghế, còn kịp thì lên xe. Chốt chuyến!', 'Delayed: wait. Canceled: have a seat. Still time: get on. The departure is confirmed!'),
  }))),
  rv_s57c_pig: yard(readable(lies({
    words: ['来得及', '来不及', '推迟', '取消'], next: 'rv_s57c_film',
    say: V('Lượt hai: Bát Giới đọc thông báo. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy reads the news. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới hủy luôn chức phát thanh viên của mình.', 'Pigsy’s career as a newsreader is canceled.'),
    rounds: [
      { line: lineOf('rv_s57_home'), honest: true, words: ['来得及'], no: V('Mới 8:15, tàu còn đỗ: 还来得及赶上火车 là đúng!', 'It is only 8:15, and the train waits: 还来得及赶上火车 is true!'), scene: () => show('vnhome', 1.4, .1, .95) },
      { line: lineOf('rv_s57_rained'), honest: false, words: ['取消'], no: V('Pháo hoa, đèn lồng, ai cũng vui: có gì bị 取消 đâu!', 'Fireworks, lanterns, and everybody cheers: nothing is 取消!'), scene: () => show('vnyear', 1.4, .1, .95) },
      { line: lineOf('rv_s57_later'), honest: true, words: ['推迟'], no: V('Mũi tên dời cuộc họp sang ngày hôm sau: 推迟到明天下午 là đúng!', 'The arrow moves the meeting to the next day: 推迟到明天下午 is true!'), scene: () => show('vnlater', 1.4, .1, .95) },
      { line: lineOf('rv_s57_late'), honest: false, words: ['来不及'], no: V('Bà cụ thong thả ngồi đợi, chẳng ai vội mà 来不及!', 'The old lady sits and waits in peace. Nobody is in a hurry, and nothing is 来不及!'), scene: () => show('vnwait', 1.4, .1, .95) },
    ],
  }))),
  rv_s57c_film: yard(halves(tell({
    who: 'villager', name: () => V('An', 'An'), line: () => 'rv_s57_where', next: 'rv_s57c_end', watch: ROOM,
    enter: () => { show('vnsigns', -2.7, -4.1, .95); an(-.1, -2.6, { r: -.4 }); maker(1.8, -2.5, { r: -.3 }); show('vlbus', 4.4, -4.5, .62); place(4.9, .7); sfx.good(); },
    text: () => V('Xe dừng ở ngã tư. Biển này chỉ sang biển kia, biển kia chỉ ngược lại!', 'The bus stops at a junction. This sign points to that one, and that one points back!'),
  })), .55),
  rv_s57c_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s58a_intro', watch: () => ROOM, card: () => wonCard(TIME_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s57a_intro') }],
    enter: () => { show('vnmended', -2.8, -3.9, .92); an(-.4, -2.7, { r: .2, mood: 'cheer' }); maker(1.6, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...TIME_C); sfx.win(); later(.6, () => say(lineOf('rv_s57_where'))); },
    say: V('Đồng hồ đúng, xe đúng giờ. Chỉ có mấy tấm biển ở ngã tư là cãi nhau! Hôm khác mình xem thử nhé!', 'The clock is right, and the bus is on time. Only the signs at the junction can’t agree! Let’s find out another day!'),
  }, .55),
};

for (const [steps, from] of [[ONE, 'rv_s57a_intro'], [TWO, 'rv_s57b_intro'], [THREE, 'rv_s57c_intro']] as const) onMeadow(steps, from, V('Một giờ có mấy giây?', 'Sixty seconds to the hour'));
