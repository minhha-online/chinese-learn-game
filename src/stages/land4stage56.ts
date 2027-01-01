// The Bus With No Last Stop (design/stage-56-plan.md): Stage 56, the third of Land 4 (HSK 4).
// Chapter 56A sells the seats of the last bus, each to whoever asks for it. Chapter 56B goes in and out of the right doors, and from the bus to a train.
// Chapter 56C lists the stops from what the conductor calls out, with a time for each, until one is left that has no name.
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
import { itsName } from './name';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const BUS_A = ['出行', '大巴', '乘', '乘坐', '乘客', '售票员', '座位'];
export const BUS_B = ['座', '排', '排队', '入口', '出口', '换乘', '动车'];
export const BUS_C = ['趟', '列', '旅客', '目的地', '时间表', '通知'];

const SELLER = V('Người bán vé', 'The conductor'), RIDER = V('Hành khách', 'A passenger');

/** On the square by the well, in the morning light or at another hour. */
const yard = (s: Step, when = .3): Step => { const { enter } = s; return at('portrait')(Object.assign(s, { enter: () => { hour(when); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: typeof SELLER, s: Step): Step => Object.assign(s, { name: () => who });
const an = (x: number, z: number, more: Partial<Guest> = {}): void => put('an', x, z, more);
/** The conductor of the red bus. */
const clerk = (x: number, z: number, more: Partial<Guest> = {}): void => put('conductor', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: An is glad when it is right, and Pigsy gets it wrong. */
const acts = (turn: () => number, good: readonly Thing[], bad: Thing) => (right: boolean): void => {
  clearCloth(); if (right) an(-1.6, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.5, .3, { r: .3, mood: 'angry' });
  show(right ? good[turn()] : bad, 1.2, 0, .9); poof(right);
};
/** The paper bus sleeps among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'vmtin', 'Chiếc xe buýt giấy ngủ khì trong hộp vé. Không ai nhắc tới nó.', 'The paper bus is fast asleep in the ticket tin. Nobody spoke of it.', .9);

// ---- Chapter 56A: Seats for voices -------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  coach: one(0, 'vmcoach', 'Xe khách to chạy về phía biển máy bay: 坐大巴去机场.', 'A big coach, on its way to the sign with the plane: 坐大巴去机场.', .9),
  work: one(1, 'vmwork', 'Từ ga đi ra, xách cặp, tới tòa nhà văn phòng lúc 8 giờ: 乘地铁去上班.', 'Out of the station with a briefcase, and into the office at 8: 乘地铁去上班.', .9),
  sub: one(2, 'vmsub', 'Tàu điện ngầm nối tới khắp nơi, có dấu ✓: 坐地铁出行很方便.', 'The underground goes everywhere, with a tick on it: 坐地铁出行很方便.', .9),
  park: one(3, 'vmpark', 'Xe buýt xanh đỗ trước cổng công viên, du khách đeo máy ảnh: 乘坐公交车去公园.', 'A green bus at the gate of a park, and a visitor with a camera: 乘坐公交车去公园.', .9),
};
const LINE_A = {
  sub: V('坐地铁出行非常方便: ĐI LẠI bằng tàu điện ngầm rất tiện.', '坐地铁出行非常方便: TRAVELING by subway is very convenient.'),
  coach: V('我们坐大巴去机场吧: đi XE KHÁCH ra sân bay.', '我们坐大巴去机场吧: let’s take a COACH to the airport.'),
  work: V('我们每天乘地铁去上班: hằng ngày ĐI tàu điện ngầm tới chỗ làm.', '我们每天乘地铁去上班: we TAKE the subway to work every day.'),
  park: V('可以乘坐公交车去公园: có thể ĐI BẰNG xe buýt tới công viên.', '可以乘坐公交车去公园: you can TAKE a bus to the park.'),
  many: V('地铁里有很多乘客: trong tàu có rất nhiều HÀNH KHÁCH.', '地铁里有很多乘客: there are many PASSENGERS on the subway.'),
  seller: V('问一下门口的售票员: hỏi NHÂN VIÊN BÁN VÉ ở cửa.', '问一下门口的售票员: ask the TICKET SELLER at the entrance.'),
  seat: V('这个座位有人坐吗: CHỖ NGỒI này có ai chưa?', '这个座位有人坐吗: is this SEAT taken?'),
};
const CALLS_A: Call[] = [
  { need: 'work', words: ['乘'], short: 'rv_s56_work', full: 'rv_s56_work_not', meant: LINE_A.work },
  { need: 'coach', words: ['大巴'], short: 'rv_s56_coach', full: 'rv_s56_coach_not', meant: LINE_A.coach },
  { need: 'park', words: ['乘坐'], short: 'rv_s56_park', full: 'rv_s56_park_not', meant: LINE_A.park },
  { need: 'sub', words: ['出行'], short: 'rv_s56_sub', full: 'rv_s56_sub_not', meant: LINE_A.sub },
];
const RIDERS: Row = {
  seat: one(0, 'vmseat', 'Hai cái ghế, một cái trống, có người chỉ vào hỏi: 这个座位有人坐吗.', 'Two seats, one of them free, and somebody points and asks: 这个座位有人坐吗.', .9),
  seller: one(1, 'vmseller', 'Người đội mũ đứng bán vé ở cửa: 门口的售票员.', 'Somebody in a cap sells tickets at the door: 门口的售票员.', .9),
  spare: spare(2),
  many: one(3, 'vmmany', 'Toa tàu chật kín người: 很多乘客.', 'A car that is packed with people: 很多乘客.', .9),
};
const RIDER_CALLS: Call[] = [
  { need: 'seller', words: ['售票员'], short: 'rv_s56_seller', full: 'rv_s56_seller_not', meant: LINE_A.seller },
  { need: 'many', words: ['乘客'], short: 'rv_s56_many', full: 'rv_s56_many_not', meant: LINE_A.many },
  { need: 'seat', words: ['座位'], short: 'rv_s56_seat', full: 'rv_s56_seat_not', meant: LINE_A.seat },
];

let turnA = 0;
const askA = (): void => { (turnA === 1 ? clerk : an)(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['vlbus', 'vmseat', 'vmfull'] as const)[turnA] ?? 'vmfull', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['vlbus', 'vmseat', 'vmfull'], 'vmtiny');
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['乘客', '售票员'], ['请', '别'], ['上车', '睡觉']], want: ['乘客', '请', '上车'], about: ['乘客', '请', '上', '车'], line: lineOf('rv_s56_ask_board'), does: actA,
    say: V('Cửa xe mở. Gọi mọi người: MỜI HÀNH KHÁCH LÊN XE!', 'The door is open. Call out: PASSENGERS, PLEASE GET ON!'), said: V('Từng người một bước lên. Nhưng ngồi đâu bây giờ?', 'They get on, one by one. But where will they sit?'),
    gag: got => told(got.join(''), `${{ 请: 'Mời', 别: 'Cấm' }[got[1]]} ${{ 乘客: 'hành khách', 售票员: 'nhân viên bán vé' }[got[0]]} ${{ 上车: 'lên xe', 睡觉: 'ngủ' }[got[2]]}.`, `${{ 乘客: 'Passengers', 售票员: 'Conductor' }[got[0]]}, ${{ 请: 'please', 别: 'don’t' }[got[1]]} ${{ 上车: 'get on', 睡觉: 'sleep' }[got[2]]}.`, [
      V('Người bán vé ngơ ngác: “Tôi ở trên xe sẵn rồi mà!” HÀNH KHÁCH là 乘客.', 'The conductor looks puzzled. “But I am on board already!” PASSENGERS are 乘客.'), V('Cả hàng người quay lưng đi về. MỜI là 请.', 'The whole line turns round and goes home. PLEASE is 请.'), V('Mọi người nằm lăn ra trạm xe mà ngáy. LÊN XE là 上车.', 'Everybody lies down at the stop and snores. To GET ON is 上车.')], got, ['乘客', '请', '上车']) },
  { slots: [['这个', '那个'], ['座位', '车站'], ['没有人', '有人']], want: ['这个', '座位', '没有人'], about: ['这', '座位', '没有'], line: lineOf('rv_s56_ask_free'), does: actA,
    say: V('Một hành khách đứng ngó quanh. Chỉ ghế trống cho họ: CHỖ NGỒI NÀY CHƯA CÓ AI!', 'A passenger stands and looks round. Point to the free one: THIS SEAT IS FREE!'), said: V('Họ ngồi xuống, thở phào. Còn ai nữa không?', 'They sit down with a sigh. Anybody else?'),
    gag: got => told(got.join(''), `${{ 座位: 'Chỗ ngồi', 车站: 'Trạm xe' }[got[1]]} ${{ 这个: 'này', 那个: 'kia' }[got[0]]} ${{ 没有人: 'chưa có ai', 有人: 'có người rồi' }[got[2]]}.`, `${{ 这个: 'This', 那个: 'That' }[got[0]]} ${{ 座位: 'seat', 车站: 'bus stop' }[got[1]]} is ${{ 没有人: 'free', 有人: 'taken' }[got[2]]}.`, [
      V('Họ đi tận cuối xe, ngồi nhầm lên cái cào của Bát Giới. Cái NÀY là 这个.', 'They walk to the far end and sit down on Pigsy’s rake. THIS one is 这个.'), V('Họ xuống xe đi xem trạm xe có ai không. CHỖ NGỒI là 座位.', 'They get off again to see whether the stop is empty. A SEAT is 座位.'), V('Họ thở dài, đứng suốt chặng đường bên cái ghế trống. CHƯA CÓ AI là 没有人.', 'They sigh, and stand the whole way beside an empty seat. NOBODY is 没有人.')], got, ['这个', '座位', '没有人']) },
  { slots: [['大巴', '飞机'], ['现在', '昨天'], ['出发', '睡觉']], want: ['大巴', '现在', '出发'], about: ['大巴', '现在', '出发'], line: lineOf('rv_s56_ask_leave'), does: actA,
    say: V('Ghế đầy cả rồi. Báo cho cả xe: BÂY GIỜ XE KHÁCH XUẤT PHÁT!', 'Every seat is taken. Tell them all: THE COACH IS LEAVING NOW!'),
    gag: got => told(got.join(''), `${{ 现在: 'Bây giờ', 昨天: 'Hôm qua' }[got[1]]} ${{ 大巴: 'xe khách', 飞机: 'máy bay' }[got[0]]} ${{ 出发: 'xuất phát', 睡觉: 'ngủ' }[got[2]]}.`, `${{ 现在: 'Now', 昨天: 'Yesterday' }[got[1]]}: the ${{ 大巴: 'coach', 飞机: 'plane' }[got[0]]} ${{ 出发: 'sets off', 睡觉: 'goes to sleep' }[got[2]]}.`, [
      V('Bát Giới dang tay làm cánh, xe vẫn nằm im dưới đất. XE KHÁCH là 大巴.', 'Pigsy spreads his arms for wings, and the bus stays on the ground. A COACH is 大巴.'), V('Hôm qua đi rồi thì hôm nay ngồi đây làm gì! BÂY GIỜ là 现在.', 'If it left yesterday, what are we doing here! NOW is 现在.'), V('Chiếc xe tắt đèn, ngáy khò khò như bản sao giấy của nó. XUẤT PHÁT là 出发.', 'The bus turns off its lights and snores, just like its paper double. To SET OFF is 出发.')], got, ['大巴', '现在', '出发']) },
];

type Seat = 'window' | 'pair' | 'cap' | 'first';
const SEATS: Spot<Seat>[] = [
  { k: 'cap', x: -4.2, open: 'vmqcap', full: 'vmlcap', is: V('Đây là cái ghế có mũ và túi đựng vé.', 'This is the seat with a cap and a ticket bag on it.') },
  { k: 'window', x: -1.4, open: 'vmqwindow', full: 'vmlwindow', is: V('Đây là cái ghế nhìn ra núi.', 'This is the seat with a view of the mountains.') },
  { k: 'first', x: 1.4, open: 'vmqfirst', full: 'vmlfirst', is: V('Đây là cái ghế số 1, ngay sau tay lái.', 'This is seat number 1, right behind the wheel.') },
  { k: 'pair', x: 4.2, open: 'vmqpair', full: 'vmlpair', is: V('Đây là hai cái ghế liền nhau.', 'These are two seats side by side.') },
];
const SOLD: Told<Seat>[] = [
  { need: 'window', key: 'rv_s56_place_window', words: ['座位'], meant: V('Hành khách nói 我要窗户旁边的座位: muốn CHỖ NGỒI cạnh cửa sổ.', 'The passenger said 我要窗户旁边的座位: they would like the SEAT by the window.'), said: V('Người đầu tiên đã có ghế, mắt dán vào ô kính! Người tiếp theo.', 'The first one is in place, nose against the glass! Next, please.') },
  { need: 'pair', key: 'rv_s56_place_pair', words: ['乘客'], meant: V('Họ nói 我们是两个乘客: hai HÀNH KHÁCH, cần hai ghế.', 'They said 我们是两个乘客: two PASSENGERS, and they need two seats.'), said: V('Hai người ngồi cạnh nhau. Lần này là ai nói thế?', 'Two of them, side by side. And who is that speaking now?') },
  { need: 'cap', key: 'rv_s56_place_cap', words: ['售票员', '座位'], meant: V('那是售票员的座位: kia là CHỖ NGỒI của NGƯỜI BÁN VÉ.', '那是售票员的座位: that is the SEAT of the CONDUCTOR.'), said: V('Đúng: cái ghế có mũ là của người bán vé! Còn một người.', 'Right: the seat with the cap belongs to the conductor! One more.') },
  { need: 'first', key: 'rv_s56_place_first', words: ['座位'], meant: V('Hành khách nói 我要第一个座位: muốn CHỖ NGỒI số một.', 'The passenger said 我要第一个座位: they would like the first SEAT.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s56a_intro: yard(halves(tell({
    who: 'villager', name: () => SELLER, line: () => 'rv_s56_board', next: 'rv_s56a_teach1', watch: ROOM,
    enter: () => { fresh(); show('vlbus', -2.6, -4.3, .95); an(.1, -2.6, { r: -.2, mood: 'wave' }); clerk(2, -2.5, { r: -.3, mood: 'wave' }); show('vmtin', 4, -3.6, .7); place(4.9, .7); },
    text: () => V('Chiếc xe đỏ ở tiệc sinh nhật! Xe giấy, bản sao của nó, đang ngủ trong hộp vé.', 'The red bus from the birthday party! Its paper double is asleep in the ticket tin.'),
  }))),
  rv_s56a_teach1: yard(teach({
    who: 'sandy', next: 'rv_s56a_signs',
    list: [
      { ch: '行', word: '出行', say: V('行 là bàn chân bước ở ngã tư. 出 ra ngoài + 行 đi: ĐI LẠI!', '行 is a walk over a crossroads. 出, out + 行, to go: to TRAVEL!'), does: alone('vmsub') },
      { ch: '巴', word: '大巴', say: V('巴 nghe như “bus”, chỉ bốn nét. 大 lớn + 巴: XE KHÁCH!', '巴 sounds like “bus”, and has only four strokes. 大, big + 巴: a COACH!'), does: alone('vmcoach') },
      { ch: '乘', word: '乘', say: V('Một người leo lên ngọn cây 禾: 乘, lên xe mà ĐI!', 'Somebody climbs up a plant, 禾: 乘, to get on and RIDE!'), does: alone('vmwork') },
      { ch: '坐', word: '乘坐', say: V('Hai người 人 ngồi trên đất 土: 坐, ngồi. 乘 + 坐: lên xe rồi ngồi, ĐI BẰNG!', 'Two people, 人, sit on the earth, 土: 坐. 乘 + 坐: get on and sit down, to TAKE a bus!'), does: alone('vmpark') },
    ],
    after: V('乘 và 乘坐 cùng nghĩa: 乘 ngắn gọn, 乘坐 trang trọng hơn!', '乘 and 乘坐 mean the same: 乘 is short, and 乘坐 is what a notice says!'),
  })),
  rv_s56a_signs: yard(impostor({
    who: 'sandy', words: ['出行', '大巴', '乘', '乘坐', '公里', '对面'], next: 'rv_s56a_hear1',
    say: V('Chiếc xe thắng gấp, mấy tấm biển văng lung tung. Tấm nào sai chỗ?', 'The bus brakes, and the signs fly about. Which one is wrong?'),
    after: V('Biển ngay ngắn rồi. Nghe xem khách muốn đi đâu!', 'The signs are straight. Now listen where they all want to go!'),
    rounds: [
      { said: V('Đúng! Từ ga tàu tới văn phòng: 乘地铁. Thêm lượt nữa.', 'Right! From the station to the office: 乘地铁. Once more.'), stands: [
        { hz: '出行', under: thing('vmsub', .9), no: V('Tàu nối tới khắp nơi: 出行 đúng rồi.', 'It goes everywhere: 出行 is right.'), words: ['出行'] },
        { hz: '大巴', under: thing('vmwork', .9), lies: true, truth: '乘地铁', words: ['大巴', '乘'] },
        { hz: '五公里', under: thing('vlkm', .9), no: V('Năm cột mốc, 5 km: 五公里 đúng rồi.', 'Five milestones, 5 km: 五公里 is right.'), words: ['公里'] },
      ] },
      { said: V('Đúng! Đó là xe buýt tới công viên: 公交车. Lượt cuối.', 'Right! That is the bus to the park: 公交车. Last one.'), stands: [
        { hz: '大巴', under: thing('vmcoach', .9), no: V('Xe khách to đi ra sân bay: 大巴 đúng rồi.', 'A big coach to the airport: 大巴 is right.'), words: ['大巴'] },
        { hz: '乘地铁', under: thing('vmpark', .9), lies: true, truth: '公交车', words: ['乘'] },
        { hz: '对面', under: thing('vlacross', .9), no: V('Quán ăn ở bên kia đường: 对面 đúng rồi.', 'The restaurant over the road: 对面 is right.'), words: ['对面'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '乘地铁', under: thing('vmwork', .9), no: V('Từ ga đi ra, tới chỗ làm: 乘地铁 đúng rồi.', 'Out of the station and off to work: 乘地铁 is right.'), words: ['乘'] },
        { hz: '乘坐', under: thing('vmpark', .9), no: V('Du khách đi xe buýt tới công viên: 乘坐 đúng rồi.', 'A visitor takes the bus to the park: 乘坐 is right.'), words: ['乘坐'] },
        { hz: '大巴', under: thing('vmsub', .9), lies: true, truth: '出行', words: ['大巴', '出行'] },
      ] },
    ],
  })),
  rv_s56a_hear1: yard(hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s56a_ink1', name: () => RIDER, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Khách nào cũng nói cùng lúc. Nghe từng người rồi tới đúng hình!', 'They all talk at once. Listen to one at a time, and go to the right picture!'),
    after: V('Đi làm, ra sân bay, tới công viên: bạn nghe rõ cả!', 'To work, to the airport, to the park: you heard them all!'),
  })),
  rv_s56a_ink1: yard(mend({
    who: 'tripitaka', words: ['出行', '大巴', '乘', '乘坐'], trace: true, hide: true, next: 'rv_s56a_teach2',
    get only() { return {  }; },
    holes: [
      { hz: '出行', at: 1, caption: V('đi lại', 'to travel'), line: '出行' },
      { hz: '坐大巴', at: 2, caption: V('đi xe khách', 'to take a coach'), line: '大巴' },
      { hz: '乘地铁', at: 0, caption: V('đi tàu điện ngầm', 'to take the subway'), line: '乘' },
      { hz: '乘坐', at: 1, caption: V('đi bằng (xe)', 'to take (a bus)'), line: '乘坐' },
    ],
    say: i => [V('Mực trên vé nhòe mất! “ĐI LẠI”: chữ cuối, 行.', 'The ink on the tickets has run! “To TRAVEL”: the last character, 行.'), V('“Đi XE KHÁCH”: chữ cuối, 巴.', '“To take a COACH”: the last character, 巴.'), V('“ĐI tàu điện ngầm”: chữ đầu, 乘.', '“To TAKE the subway”: the first character, 乘.'), V('“ĐI BẰNG xe”: chữ cuối, 坐.', '“To TAKE a bus”: the last character, 坐.')][i],
    after: V('Vé rõ chữ rồi. Mời lên xe!', 'Now the tickets can be read. All aboard!'),
  })),
  rv_s56a_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s56a_read',
    list: [
      { ch: '客', word: '乘客', say: V('宀 mái nhà ở trên. 客 là khách. 乘 đi xe + 客: HÀNH KHÁCH!', '宀, a roof, is on top. 客 is a guest. 乘, to ride + 客: a PASSENGER!'), does: alone('vmmany') },
      { ch: '售', word: '售票员', only: PARTS.售, say: V('隹 ở trên cho âm. Viết 口 miệng rao hàng: 售, bán. 售 + 票 vé + 员: NGƯỜI BÁN VÉ!', '隹 is on top. Write 口, a mouth that calls out: 售, to sell. 售 + 票, ticket + 员: a TICKET SELLER!'), does: alone('vmseller') },
      { ch: '座', word: '座位', only: PARTS.座, say: V('广 mái che ở trên. Viết 坐 ngồi bên dưới: 座, ghế. 座 + 位 chỗ: CHỖ NGỒI!', '广, a roof, is on top. Write 坐, to sit, below it: 座. 座 + 位, a place: a SEAT!'), does: alone('vmseat') },
    ],
    after: V('坐 là ngồi, 座 là cái ghế: thêm mái nhà 广 là khác ngay!', '坐 is to sit, and 座 is the seat: the roof 广 makes the difference!'),
  })),
  rv_s56a_read: yard(readTo({
    who: 'sandy', name: V('Giấy nhắn trên xe', 'Notes on the bus'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['乘客', '售票员', '座位'], row: RIDERS, next: 'rv_s56a_hear2',
    say: V('Ba mẩu giấy dán trên cửa kính. Đọc từng mẩu: nó thuộc về hình nào?', 'Three notes are stuck to the window. Read each one: which picture does it belong to?'),
    after: V('Giấy nào cũng đúng hình. Xe buýt giấy vẫn ngủ!', 'Every note is in place. And the paper bus sleeps on!'),
    notices: [
      { line: 'rv_s56_many', words: ['乘客'], need: 'many', meant: LINE_A.many, said: V('Đúng: một toa chật kín người! Mẩu tiếp theo.', 'Right: a car full of people! Next note.') },
      { line: 'rv_s56_seat', words: ['座位'], need: 'seat', meant: LINE_A.seat, said: V('Đúng: có người hỏi cái ghế trống! Còn một mẩu.', 'Right: somebody asks about the free seat! One left.') },
      { line: 'rv_s56_seller', words: ['售票员'], need: 'seller', meant: LINE_A.seller, said: V('', '') },
    ],
  })),
  rv_s56a_hear2: yard(hearFour({
    row: RIDERS, calls: RIDER_CALLS, next: 'rv_s56a_say', name: () => RIDER, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Xe chui vào hầm, tối om. Nghe rồi tới đúng hình!', 'The bus drives into a tunnel, and it is dark. Listen, and go to the right picture!'),
    after: V('Tối mấy cũng không ngồi nhầm!', 'Dark or not, nobody sits in the wrong place!'),
  })),
  rv_s56a_say: yard(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['乘客', '请', '上', '车', '这', '座位', '没有', '大巴', '现在', '出发'], whole: true, next: 'rv_s56a_ink2',
    after: V('Động cơ nổ máy. Nhưng còn bốn cái ghế chưa bán!', 'The engine starts. But there are four more seats to sell!'), rounds: ASKS_A,
  }))),
  rv_s56a_ink2: yard(mend({
    who: 'tripitaka', words: ['乘客', '售票员', '座位'], hide: true, next: 'rv_s56a_seats',
    get only() { return { 售: PARTS.售, 票: PARTS.票, 员: PARTS.员, 座: PARTS.座 }; },
    holes: [
      { hz: '很多乘客', at: [2, 3], caption: V('nhiều hành khách', 'many passengers'), line: '乘客' },
      { hz: '问售票员', at: [1, 2, 3], caption: V('hỏi người bán vé', 'ask the ticket seller'), line: '售票员' },
      { hz: '一个座位', at: [2, 3], caption: V('một chỗ ngồi', 'one seat'), line: '座位' },
    ],
    say: i => [V('Viết sổ bán vé, từ trí nhớ! “Nhiều HÀNH KHÁCH”: 乘, rồi 客.', 'Fill in the ticket book, from memory! “Many PASSENGERS”: 乘, then 客.'), V('“Hỏi NGƯỜI BÁN VÉ”: 售, 票, rồi 员.', '“Ask the TICKET SELLER”: 售, 票, then 员.'), V('“Một CHỖ NGỒI”: 座, rồi 位.', '“One SEAT”: 座, then 位.')][i],
    after: V('Sổ vé xong rồi. Bán ghế thôi!', 'The book is ready. Let’s sell some seats!'),
  })),
  rv_s56a_seats: yard(heard(RIDER, filling(SEATS, SOLD, {
    label: V('Nghe rồi bán ghế', 'Listen and sell the seat'), words: ['座位', '乘客', '售票员'], next: 'rv_s56a_pig', button: V('Bán ghế này', 'Sell this one'), slip: 'vmtiny',
    say: V('Còn bốn chỗ. Nghe từng người, rồi bán đúng ghế họ cần!', 'Four places are left. Listen to each of them, and sell the seat they need!'),
    oops: V('Máy in ra một cái ghế giấy tí hon! Bát Giới mở nó ra, rồi trả lại.', 'The machine prints a tiny paper chair! Pigsy folds it out, and hands it back.'),
    after: V('Bốn chỗ, bốn chủ. Người bán vé đếm: không thiếu ghế nào!', 'Four places, and all of them taken. The conductor counts: not a seat too few!'),
  }))),
  rv_s56a_pig: yard(readable(lies({
    words: ['大巴', '乘坐', '乘客', '售票员'], next: 'rv_s56a_end',
    say: V('Lượt hai: Bát Giới đội mũ bán vé. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy puts on the cap. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới trả mũ: “Bán vé mà không được ăn vé.”', 'Pigsy gives back the cap. “All those tickets, and you may not eat a single one.”'),
    rounds: [
      { line: lineOf('rv_s56_park'), honest: true, words: ['乘坐'], no: V('Xe buýt trước cổng công viên: 乘坐公交车去公园 là đúng!', 'A bus at the park gate: 乘坐公交车去公园 is true!'), scene: () => show('vmpark', 1.4, .1, .95) },
      { line: lineOf('rv_s56_many'), honest: false, words: ['乘客'], no: V('Chỉ có người bán vé và một người hỏi, đâu ra 很多乘客!', 'One ticket seller and one customer. Those are not 很多乘客!'), scene: () => show('vmseller', 1.4, .1, .95) },
      { line: lineOf('rv_s56_coach'), honest: false, words: ['大巴'], no: V('Đây là ga tàu điện ngầm và văn phòng, không có 大巴 nào!', 'A station and an office, and no 大巴 anywhere!'), scene: () => show('vmwork', 1.4, .1, .95) },
      { line: lineOf('rv_s56_seller'), honest: true, words: ['售票员'], no: V('Người đội mũ bán vé ngay ở cửa: 门口的售票员 là đúng!', 'Somebody in a cap, selling tickets at the door: 门口的售票员 is true!'), scene: () => show('vmseller', 1.4, .1, .95) },
    ],
  }))),
  rv_s56a_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s56b_intro', watch: () => ROOM, card: () => wonCard(BUS_A, g),
    enter: () => { show('vmfull', -2.7, -4, .95); an(-.1, -2.7, { r: .2, mood: 'cheer' }); clerk(1.8, -2.6, { r: -.2, mood: 'wave' }); place(4.9, .6); tomorrow(...BUS_A); sfx.win(); },
    say: V('Xe đầy khách, máy nổ giòn. Nhưng phía sau xe có tiếng còi tàu hỏa! Nghỉ ở đây hay đi tiếp?', 'The bus is full, and the engine hums. But at the back there is the whistle of a train! Rest here, or go on?'),
  }),
};

// ---- Chapter 56B: One person per line ----------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  queue: one(0, 'vmqueue', 'Một hàng dài trước quầy vé: 需要排队.', 'A long line at the ticket window: 需要排队.', .9),
  mount: one(1, 'vmmount', 'Ngọn núi tuyết, mây bay ngang: 这座山.', 'A mountain with snow on it, and a cloud: 这座山.', .9),
  meet: one(2, 'vmmeet', 'Hai người vẫy tay trước lối xuống ga, mũi tên chỉ xuống: 地铁站的入口.', 'Two people wave at the stairs, with an arrow down: 地铁站的入口.', .9),
  row: one(3, 'vmrow', 'Lớp học, hàng ghế vàng ở đầu có người ngồi: 第一排.', 'A classroom, and children in the yellow chairs at the front: 第一排.', .9),
};
const LINE_B = {
  mount: V('这座山风景特别美: NGỌN núi này rất đẹp. 座 để đếm núi.', '这座山风景特别美: the scenery on this MOUNTAIN is beautiful. 座 counts mountains.'),
  row: V('坐在教室的第一排: ngồi ở HÀNG đầu tiên.', '坐在教室的第一排: we sit in the front ROW.'),
  queue: V('买票的人很多，需要排队: đông người, phải XẾP HÀNG.', '买票的人很多，需要排队: many people, so we need to QUEUE.'),
  meet: V('在地铁站的入口处等你: đợi bạn ở LỐI VÀO ga.', '在地铁站的入口处等你: we will wait at the ENTRANCE of the station.'),
  exit: V('出口就在前面右边: LỐI RA ở phía trước, bên phải.', '出口就在前面右边: the EXIT is ahead, on the right.'),
  change: V('要在这里换乘地铁: phải CHUYỂN sang tàu điện ngầm ở đây.', '要在这里换乘地铁: you need to TRANSFER to the subway here.'),
  bullet: V('坐动车去杭州旅游: đi TÀU NHANH D tới Hàng Châu.', '坐动车去杭州旅游: we take a HIGH-SPEED TRAIN to Hangzhou.'),
};
const CALLS_B: Call[] = [
  { need: 'row', words: ['排'], short: 'rv_s56_row', full: 'rv_s56_row_not', meant: LINE_B.row },
  { need: 'meet', words: ['入口'], short: 'rv_s56_meet', full: 'rv_s56_meet_not', meant: LINE_B.meet },
  { need: 'queue', words: ['排队'], short: 'rv_s56_queue', full: 'rv_s56_queue_not', meant: LINE_B.queue },
  { need: 'mount', words: ['座'], short: 'rv_s56_mount', full: 'rv_s56_mount_not', meant: LINE_B.mount },
];
const WAYS: Row = {
  change: one(0, 'vmchange', 'Từ xe buýt sang tàu điện ngầm, rồi tới máy bay: 换乘地铁.', 'From the bus to the underground, and on to the plane: 换乘地铁.', .9),
  bullet: one(1, 'vmbullet', 'Tàu trắng lao tới hồ nước và ngọn tháp: 坐动车去旅游.', 'A white train speeds to a lake and a tower: 坐动车去旅游.', .9),
  exit: one(2, 'vmexit', 'Mũi tên đỏ đi thẳng rồi rẽ phải, tới cánh cửa sáng: 出口.', 'Red arrows go ahead and then right, to a bright door: 出口.', .9),
  spare: spare(3),
};
const WAY_CALLS: Call[] = [
  { need: 'bullet', words: ['动车'], short: 'rv_s56_bullet', full: 'rv_s56_bullet_not', meant: LINE_B.bullet },
  { need: 'exit', words: ['出口'], short: 'rv_s56_exit', full: 'rv_s56_exit_not', meant: LINE_B.exit },
  { need: 'change', words: ['换乘'], short: 'rv_s56_change', full: 'rv_s56_change_not', meant: LINE_B.change },
];

let turnB = 0;
const askB = (): void => { (turnB === 1 ? clerk : an)(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['vmqueue', 'vmrow', 'vmgatechange'] as const)[turnB] ?? 'vmgatechange', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['vmqueue', 'vmrow', 'vmbullet'], 'vmtiny');
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['我们', '他们'], ['在入口', '在出口'], ['排队', '睡觉']], want: ['我们', '在入口', '排队'], about: ['我们', '在', '入口', '排队'], line: lineOf('rv_s56_ask_line'), does: actB,
    say: V('Sân ga đông nghịt, ai cũng chen. Nhắc cả bọn: TỤI MÌNH XẾP HÀNG Ở LỐI VÀO!', 'The platform is packed, and everybody pushes. Tell the others: WE ARE QUEUEING AT THE ENTRANCE!'), said: V('Hàng ngay ngắn hẳn. Bát Giới đứng cuối, mặt xị xuống.', 'What a neat line. Pigsy is at the very end, and pulls a face.'),
    gag: got => told(got.join(''), `${{ 我们: 'Tụi mình', 他们: 'Họ' }[got[0]]} ${{ 排队: 'xếp hàng', 睡觉: 'ngủ' }[got[2]]} ${{ 在入口: 'ở lối vào', 在出口: 'ở lối ra' }[got[1]]}.`, `${{ 我们: 'We', 他们: 'They' }[got[0]]} are ${{ 排队: 'queueing', 睡觉: 'sleeping' }[got[2]]} ${{ 在入口: 'at the entrance', 在出口: 'at the exit' }[got[1]]}.`, [
      V('Họ xếp hàng, còn cả bọn lạc mất chỗ. TỤI MÌNH là 我们.', 'They have a place in the line, and we have lost ours. WE is 我们.'), V('Dòng người từ trong ùa ra, cuốn cả bọn ra tận phố. LỐI VÀO là 入口.', 'The crowd comes pouring out and sweeps us into the street. The ENTRANCE is 入口.'), V('Bát Giới trải chiếu ngay cửa, ai cũng vấp. XẾP HÀNG là 排队.', 'Pigsy rolls out a mat right in the doorway, and everybody trips. To QUEUE is 排队.')], got, ['我们', '在入口', '排队']) },
  { slots: [['请坐', '别坐'], ['第一', '最后一'], ['排', '天']], want: ['请坐', '第一', '排'], about: ['坐', '第', '排'], line: lineOf('rv_s56_ask_row'), does: actB,
    say: V('Có một bà cụ không nhìn rõ. Mời bà: MỜI NGỒI HÀNG ĐẦU TIÊN!', 'An old lady cannot see well. Say to her: PLEASE SIT IN THE FRONT ROW!'), said: V('Bà cụ cười: từ đây nhìn thấy hết mọi thứ!', 'She smiles: from here she can see everything!'),
    gag: got => told(got.join(''), `${{ 请坐: 'Mời ngồi', 别坐: 'Đừng ngồi' }[got[0]]} ${{ 排: 'hàng', 天: 'ngày' }[got[2]]} ${{ 第一: 'đầu tiên', 最后一: 'cuối cùng' }[got[1]]}.`, `${{ 请坐: 'Please sit in', 别坐: 'Don’t sit in' }[got[0]]} the ${{ 第一: 'first', 最后一: 'last' }[got[1]]} ${{ 排: 'row', 天: 'day' }[got[2]]}.`, [
      V('Bà cụ giật mình, đứng luôn cả chuyến. MỜI NGỒI là 请坐.', 'She gives a start, and stands the whole way. PLEASE SIT is 请坐.'), V('Từ hàng cuối bà chỉ thấy gáy của Bát Giới. ĐẦU TIÊN là 第一.', 'From the last row she sees nothing but the back of Pigsy’s neck. FIRST is 第一.'), V('Ngồi lên một ngày? Bát Giới ngồi lên tờ lịch. Một HÀNG ghế là 排.', 'Sit on a day? Pigsy sits down on the calendar. A ROW is 排.')], got, ['请坐', '第一', '排']) },
  { slots: [['在这里', '在那里'], ['换乘', '打扫'], ['动车', '出租车']], want: ['在这里', '换乘', '动车'], about: ['在', '这里', '换乘', '动车'], line: lineOf('rv_s56_ask_change'), does: actB,
    say: V('Người bán vé chỉ sang đường ray bên cạnh. Báo cho cả bọn: CHUYỂN SANG TÀU NHANH D Ở ĐÂY!', 'The conductor points to the next track. Tell everybody: CHANGE TO THE HIGH-SPEED TRAIN HERE!'),
    gag: got => told(got.join(''), `${{ 换乘: 'Chuyển sang', 打扫: 'Quét dọn' }[got[1]]} ${{ 动车: 'tàu nhanh D', 出租车: 'taxi' }[got[2]]} ${{ 在这里: 'ở đây', 在那里: 'ở kia' }[got[0]]}.`, `${{ 换乘: 'Change to', 打扫: 'Clean' }[got[1]]} the ${{ 动车: 'high-speed train', 出租车: 'taxi' }[got[2]]} ${{ 在这里: 'here', 在那里: 'over there' }[got[0]]}.`, [
      V('Cả bọn chạy sang đằng kia, tàu ở đằng này chạy mất. Ở ĐÂY là 在这里.', 'We run over there, and the train leaves from over here. HERE is 在这里.'), V('Bát Giới được phát một cây chổi, quét đủ mười sáu toa. CHUYỂN TÀU là 换乘.', 'Pigsy is given a broom, and sweeps all sixteen cars. To TRANSFER is 换乘.'), V('Sáu người chui vào một chiếc taxi, cái cào thò ra ngoài. TÀU NHANH D là 动车.', 'All of us squeeze into one taxi, with the rake out of the window. A HIGH-SPEED TRAIN is 动车.')], got, ['在这里', '换乘', '动车']) },
];

/** The arrow over a door says which way it goes, wherever it stands and whichever way the line is turned. */
const GATES: Scene[] = [
  { strip: 'vmgatein', start: '他们从□进去。', want: '入口', signs: ['出口', '入口', '座位'], line: 'rv_s56_gate_in', words: ['入口', '出口'], about: V('Mũi tên trắng chỉ VÀO trong. Họ đi vào từ đâu?', 'The white arrow points IN. Where do they go in?'), said: V('Đúng: mũi tên chỉ vào, là LỐI VÀO! Ơ, cả hàng người quay đầu lại kìa.', 'Right: the arrow points in, so it is the ENTRANCE! But look, the line turns round.'),
    oops: { 出口: ['vmexit', V('出 là đi ra. Họ đang đi VÀO kia mà!', '出 is to go out. But they are going IN!')], 座位: ['vmtiny', V('Chui qua một cái ghế à? Bát Giới thử rồi, kẹt cứng. Đây là một cánh cửa.', 'Go in through a chair? Pigsy tries, and gets stuck. This is a door.')] } },
  { strip: 'vmgateout', start: '他们从□出来。', want: '出口', signs: ['入口', '排队', '出口'], line: 'rv_s56_gate_out', words: ['入口', '出口'], about: V('Vẫn cánh cửa ấy, nhưng mũi tên đã đổi chiều!', 'The same door, but its arrow has turned round!'), said: V('Đúng: mũi tên chỉ ra, là LỐI RA! Giờ có tới hai cánh cửa.', 'Right: the arrow points out, so it is the EXIT! And now there are two doors.'),
    oops: { 入口: ['vmmeet', V('入 là đi vào. Mũi tên chỉ RA ngoài, và họ đang đi ra!', '入 is to go in. The arrow points OUT, and out they come!')], 排队: ['vmqueue', V('Họ không xếp hàng, họ đi ra! Đi ra TỪ đâu?', 'They are not queueing, they come out! FROM where?')] } },
  { strip: 'vmgatetwo', start: '大家在□排队。', want: '入口', signs: ['入口', '座位', '出口'], line: 'rv_s56_gate_queue', words: ['入口', '排队'], about: V('Hai cửa đổi chỗ cho nhau rồi. Nhìn mũi tên, đừng nhìn bên trái hay bên phải!', 'The two doors have traded places. Look at the arrow, not at left or right!'), said: V('Đúng: họ đợi trước cửa có mũi tên chỉ VÀO! Còn tấm biển màu cam kia?', 'Right: they wait at the door with the arrow IN! And that orange sign?'),
    oops: { 出口: ['vmexit', V('Cửa màu vàng là lối ra, chẳng ai đợi ở đó. Hàng người đứng bên cửa xanh!', 'The yellow door is the way out, and nobody waits there. The line is at the green one!')], 座位: ['vmseat', V('Có ghế thì đã chẳng phải đứng! Họ xếp hàng trước một cánh cửa.', 'If there were a seat, they would not be standing! They queue at a door.')] } },
  { strip: 'vmgatechange', start: '请在这里□。', want: '换乘', signs: ['出口', '换乘', '排队'], line: 'rv_s56_gate_change', words: ['换乘'], about: V('Từ xe buýt, kéo va li sang tàu. Hai mũi tên ngược chiều nhau!', 'From the bus, with a suitcase, to the train. Two arrows, one each way!'), said: V('', ''),
    oops: { 出口: ['vmexit', V('Ra khỏi ga thì lỡ tàu mất! Người ấy đi từ xe này SANG xe kia.', 'Go out, and you miss the train! They go from one vehicle TO another.')], 排队: ['vmqueue', V('Có một người thôi, xếp hàng với ai? Người ấy đang đổi xe!', 'Just one person, and no line at all! They are changing over.')] } },
];

const TWO: Record<string, Step> = {
  rv_s56b_intro: yard(halves(tell({
    who: 'villager', name: () => SELLER, line: () => 'rv_s56_door', next: 'rv_s56b_teach1', watch: ROOM,
    enter: () => { fresh(); show('vmdoor', -2.7, -4, .95); an(-.4, -2.6, { r: -.3 }); clerk(1.6, -2.5, { r: -.3, mood: 'wave' }); show('vmmount', 4.2, -4.4, .7); place(4.9, .7); },
    text: () => V(`Cửa sau xe mở ra, và bên kia là một sân ga! ${itsName()} thò mũi ra ngửi: mùi tàu mới.`, `The back door opens, and there is a railway platform! ${itsName()} puts out its nose. It smells of new train.`),
  })), .42),
  rv_s56b_teach1: yard(teach({
    who: 'sandy', next: 'rv_s56b_signs',
    list: [
      { ch: '座', word: '座', only: PARTS.座, say: V('Lại là 座! Viết 坐 dưới mái 广. Nó còn để đếm núi, đếm nhà: 一座山, một NGỌN núi!', '座 again! Write 坐 under the roof 广. It counts mountains and buildings, too: 一座山, one MOUNTAIN!'), does: alone('vmmount') },
      { ch: '排', word: '排', only: PARTS.排, say: V('扌 bàn tay ở bên trái. Viết 非 như hai dãy ghế: 排, một HÀNG!', '扌, a hand, is on the left. Write 非, like two rows of seats: 排, a ROW!'), does: alone('vmrow') },
      { ch: '队', word: '排队', say: V('阝 và 人, chỉ bốn nét: 队, đội ngũ. 排 + 队: XẾP HÀNG!', '阝 and 人, only four strokes: 队, a troop. 排 + 队: to QUEUE!'), does: alone('vmqueue') },
      { ch: '入', word: '入口', say: V('入 chỉ hai nét, như mũi nhọn chui vào. 入 + 口 cửa: LỐI VÀO!', '入 has only two strokes, like a point that goes in. 入 + 口, an opening: the ENTRANCE!'), does: alone('vmmeet') },
    ],
    after: V('排 là một hàng, 排队 là đứng vào hàng. 入 thì chúi vào trong!', '排 is a row, and 排队 is to stand in one. And 入 points inwards!'),
  })),
  rv_s56b_signs: yard(impostor({
    who: 'sandy', words: ['座', '排', '排队', '入口', '大巴', '座位'], next: 'rv_s56b_hear1',
    say: V('Tàu lướt qua, gió hất tung biển hiệu sân ga. Tấm nào sai chỗ?', 'A train rushes by, and its wind muddles the signs. Which one is wrong?'),
    after: V('Biển đúng cả rồi. Loa sân ga bắt đầu nói!', 'Every sign is right. And now the loudspeaker!'),
    rounds: [
      { said: V('Đúng! Người nối người trước quầy vé: 排队. Thêm lượt nữa.', 'Right! One behind the other at the ticket window: 排队. Once more.'), stands: [
        { hz: '第一排', under: thing('vmrow', .9), no: V('Hàng ghế đầu có người ngồi: 第一排 đúng rồi.', 'The front row is taken: 第一排 is right.'), words: ['排'] },
        { hz: '入口', under: thing('vmqueue', .9), lies: true, truth: '排队', words: ['入口', '排队'] },
        { hz: '大巴', under: thing('vmcoach', .9), no: V('Xe khách to ra sân bay: 大巴 đúng rồi.', 'A big coach to the airport: 大巴 is right.'), words: ['大巴'] },
      ] },
      { said: V('Đúng! Lối xuống ga có mũi tên: 入口. Lượt cuối.', 'Right! The stairs with the arrow: 入口. Last one.'), stands: [
        { hz: '排队', under: thing('vmqueue', .9), no: V('Người nối người: 排队 đúng rồi.', 'One behind the other: 排队 is right.'), words: ['排队'] },
        { hz: '一座山', under: thing('vmmount', .9), no: V('Một ngọn núi: 一座山 đúng rồi.', 'One mountain: 一座山 is right.'), words: ['座'] },
        { hz: '第一排', under: thing('vmmeet', .9), lies: true, truth: '入口', words: ['排', '入口'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '入口', under: thing('vmmeet', .9), no: V('Lối xuống ga: 入口 đúng rồi.', 'The way down to the station: 入口 is right.'), words: ['入口'] },
        { hz: '排队', under: thing('vmmount', .9), lies: true, truth: '一座山', words: ['排队', '座'] },
        { hz: '座位', under: thing('vmseat', .9), no: V('Cái ghế trống: 座位 đúng rồi.', 'The free seat: 座位 is right.'), words: ['座位'] },
      ] },
    ],
  })),
  rv_s56b_hear1: yard(hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s56b_ink1', name: () => V('Loa sân ga', 'The loudspeaker'), stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Loa sân ga rè rè. Nghe rồi tới đúng hình!', 'The loudspeaker crackles. Listen, and go to the right picture!'),
    after: V('Rè mấy bạn cũng nghe ra!', 'However much it crackles, you hear every word!'),
  })),
  rv_s56b_ink1: yard(mend({
    who: 'tripitaka', words: ['座', '排', '排队', '入口'], trace: true, hide: true, next: 'rv_s56b_teach2',
    get only() { return { 座: PARTS.座, 排: PARTS.排 }; },
    holes: [
      { hz: '这座山', at: 1, caption: V('ngọn núi này', 'this mountain'), line: '座' },
      { hz: '第一排', at: 2, caption: V('hàng đầu tiên', 'the first row'), line: '排' },
      { hz: '要排队', at: 2, caption: V('phải xếp hàng', 'to have to queue'), line: '排队' },
      { hz: '入口', at: [0, 1], caption: V('lối vào', 'entrance'), line: '入口' },
    ],
    say: i => [V('Gió cuốn mất chữ! “NGỌN núi này”: 座.', 'The wind has taken the words! “This MOUNTAIN”: 座.'), V('“HÀNG đầu tiên”: chữ cuối, 排.', '“The first ROW”: the last character, 排.'), V('“Phải XẾP HÀNG”: chữ cuối, 队.', '“To have to QUEUE”: the last character, 队.'), V('“LỐI VÀO”: 入, rồi 口.', '“ENTRANCE”: 入, then 口.')][i],
    after: V('Chữ về đủ cả. Giờ tìm đường ra!', 'All the words are back. Now for the way out!'),
  })),
  rv_s56b_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s56b_read',
    list: [
      { ch: '出', word: '出口', say: V('出 như chồi cây đâm ra khỏi đất. 出 + 口 cửa: LỐI RA!', '出 is like a shoot that breaks out of the ground. 出 + 口, an opening: the EXIT!'), does: alone('vmexit') },
      { ch: '换', word: '换乘', only: PARTS.换, say: V('扌 bàn tay ở bên trái. Viết 奂 cho âm: 换, đổi. 换 + 乘 đi xe: CHUYỂN TÀU!', '扌, a hand, is on the left. Write 奂 for the sound: 换, to change. 换 + 乘, to ride: to TRANSFER!'), does: alone('vmchange') },
      { ch: '动', word: '动车', say: V('云 mây và 力 sức: 动, chuyển động. 动 + 车: TÀU NHANH D!', '云, a cloud, and 力, strength: 动, to move. 动 + 车: a HIGH-SPEED TRAIN!'), does: alone('vmbullet') },
    ],
    after: V('入口 vào, 出口 ra, 换乘 thì sang tàu khác!', '入口 is in, 出口 is out, and 换乘 is on to another train!'),
  })),
  rv_s56b_read: yard(readTo({
    who: 'sandy', name: V('Tấm vé chuyển tàu', 'The transfer ticket'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['出口', '换乘', '动车'], row: WAYS, next: 'rv_s56b_hear2',
    say: V('Mặt sau tấm vé có ba dòng chữ nhỏ. Đọc từng dòng: nó thuộc về hình nào?', 'There are three lines of small print on the ticket. Read each one: which picture does it belong to?'),
    after: V('Chữ nhỏ mà bạn đọc không sót dòng nào!', 'Small print, and you did not miss a line!'),
    notices: [
      { line: 'rv_s56_exit', words: ['出口'], need: 'exit', meant: LINE_B.exit, said: V('Đúng: đi thẳng, rồi rẽ phải! Dòng tiếp theo.', 'Right: straight ahead, and then right! Next line.') },
      { line: 'rv_s56_change', words: ['换乘'], need: 'change', meant: LINE_B.change, said: V('Đúng: từ xe buýt sang tàu điện ngầm! Còn một dòng.', 'Right: from the bus to the underground! One left.') },
      { line: 'rv_s56_bullet', words: ['动车'], need: 'bullet', meant: LINE_B.bullet, said: V('', '') },
    ],
  })),
  rv_s56b_hear2: yard(hearFour({
    row: WAYS, calls: WAY_CALLS, next: 'rv_s56b_say', name: () => V('Loa sân ga', 'The loudspeaker'), stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Bát Giới lỡ ăn mất tấm vé! Chỉ còn cái loa. Nghe rồi tới đúng hình!', 'Pigsy has eaten the ticket by mistake! Only the loudspeaker is left. Listen, and go to the right picture!'),
    after: V('Không cần vé cũng biết đường!', 'You know the way even without a ticket!'),
  })),
  rv_s56b_say: yard(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['我们', '在', '入口', '排队', '坐', '第', '排', '这里', '换乘', '动车'], whole: true, next: 'rv_s56b_ink2',
    after: V('Xếp hàng, ngồi đúng hàng, chuyển đúng tàu: đâu ra đấy!', 'A neat line, the right row, the right train: all in order!'), rounds: ASKS_B,
  }))),
  rv_s56b_ink2: yard(mend({
    who: 'tripitaka', words: ['出口', '换乘', '动车'], hide: true, next: 'rv_s56b_gates',
    get only() { return {  }; },
    holes: [
      { hz: '出口', at: [0, 1], caption: V('lối ra', 'exit'), line: '出口' },
      { hz: '换乘', at: [0, 1], caption: V('chuyển tàu', 'to transfer'), line: '换乘' },
      { hz: '坐动车', at: [1, 2], caption: V('đi tàu nhanh D', 'to take a high-speed train'), line: '动车' },
    ],
    say: i => [V('Viết lại tấm vé Bát Giới ăn mất, từ trí nhớ! “LỐI RA”: 出, rồi 口.', 'Write the ticket again that Pigsy ate, from memory! “EXIT”: 出, then 口.'), V('“CHUYỂN TÀU”: 换, rồi 乘.', '“To TRANSFER”: 换, then 乘.'), V('“Đi TÀU NHANH D”: 动, rồi 车.', '“To take a HIGH-SPEED TRAIN”: 动, then 车.')][i],
    after: V('Tấm vé mới toanh. Cách! Người soát vé bấm một lỗ tròn.', 'A brand new ticket. Click! It is punched, with one round hole.'),
  })),
  rv_s56b_gates: yard(finishing(GATES, {
    who: 'sandy', name: () => V('Những cánh cửa sân ga', 'The station doors'), label: V('Cửa nào đây?', 'Which way is it?'), words: ['入口', '出口', '排队', '换乘'], next: 'rv_s56b_pig', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Quay đầu, đổi chỗ, đổi biển: cứ nhìn mũi tên là không lạc!', 'Turned round, traded places or moved: follow the arrow, and you never get lost!'),
  })),
  rv_s56b_pig: yard(readable(lies({
    words: ['排', '排队', '入口', '动车'], next: 'rv_s56b_end',
    say: V('Lượt hai: Bát Giới giành cái loa sân ga. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy has got hold of the loudspeaker. If it fits, walk to 对. If not, to 不对!'),
    after: V('Cái loa tắt tiếng. Cả sân ga vỗ tay.', 'The loudspeaker goes quiet. The whole platform claps.'),
    rounds: [
      { line: lineOf('rv_s56_queue'), honest: false, words: ['排队'], no: V('Trẻ con ngồi trong lớp, đâu có ai 排队 mua vé!', 'Children in a classroom, and nobody is 排队 for tickets!'), scene: () => show('vmrow', 1.4, .1, .95) },
      { line: lineOf('rv_s56_bullet'), honest: true, words: ['动车'], no: V('Tàu trắng lao tới hồ nước: 坐动车去旅游 là đúng!', 'A white train on its way to the lake: 坐动车去旅游 is true!'), scene: () => show('vmbullet', 1.4, .1, .95) },
      { line: lineOf('rv_s56_meet'), honest: true, words: ['入口'], no: V('Hai người đợi trước lối xuống ga: 在入口等你 là đúng!', 'Two people wait at the stairs: 在入口等你 is true!'), scene: () => show('vmmeet', 1.4, .1, .95) },
      { line: lineOf('rv_s56_row'), honest: false, words: ['排'], no: V('Đây là ngọn núi, làm gì có 第一排!', 'That is a mountain. There is no 第一排 on it!'), scene: () => show('vmmount', 1.4, .1, .95) },
    ],
  }))),
  rv_s56b_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s56c_intro', watch: () => ROOM, card: () => wonCard(BUS_B, g),
    enter: () => { show('vmpunched', -2.8, -3.9, .95); an(-.3, -2.7, { r: .2, mood: 'cheer' }); clerk(1.7, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...BUS_B); sfx.win(); },
    say: V('Vé đã bấm lỗ, đổi được cả tàu lẫn xe. Nhưng tới trạm nào thì xuống? Nghỉ ở đây hay đi tiếp?', 'The ticket is punched, good for bus and train. But where do we get off? Rest here, or go on?'),
  }, .42),
};

// ---- Chapter 56C: List the stops ---------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  list: one(0, 'vmlist', 'Tờ giấy ghi táo, sữa, bánh, cá, từng dòng một: 列在纸上.', 'A paper with an apple, milk, bread and fish, one on each line: 列在纸上.', .9),
  spare: spare(1),
  crowd: one(2, 'vmcrowd', 'Đèn lồng, máy bay, người và va li chật sảnh: 机场里的旅客.', 'Lanterns, a plane, and a hall full of suitcases: 机场里的旅客.', .9),
  bank: one(3, 'vmbank', 'Ba giờ chiều, có người chạy tới ngân hàng rồi về: 去一趟银行.', 'Three in the afternoon, and somebody runs to the bank and back: 去一趟银行.', .9),
};
const LINE_C = {
  bank: V('下午我得去一趟银行: phải đi ngân hàng một CHUYẾN.', '下午我得去一趟银行: I have to make a TRIP to the bank.'),
  list: V('把要买的东西都列在纸上了: đã LIỆT KÊ lên giấy.', '把要买的东西都列在纸上了: I have LISTED it all on paper.'),
  crowd: V('机场里的旅客特别多: sân bay rất đông HÀNH KHÁCH.', '机场里的旅客特别多: there are many TRAVELERS at the airport.'),
  arrive: V('下午三点到达目的地: ba giờ chiều tới ĐIỂM ĐẾN.', '下午三点到达目的地: we get to the DESTINATION at three.'),
  sheet: V('做好了下周的工作时间表: đã làm xong LỊCH làm việc tuần sau.', '做好了下周的工作时间表: the SCHEDULE for next week is ready.'),
  notice: V('老师通知大家明天不考试: cô giáo THÔNG BÁO mai không thi.', '老师通知大家明天不考试: the teacher NOTIFIED everyone, no exam tomorrow.'),
};
const CALLS_C: Call[] = [
  { need: 'crowd', words: ['旅客'], short: 'rv_s56_crowd', full: 'rv_s56_crowd_not', meant: LINE_C.crowd },
  { need: 'bank', words: ['趟'], short: 'rv_s56_bank', full: 'rv_s56_bank_not', meant: LINE_C.bank },
  { need: 'list', words: ['列'], short: 'rv_s56_list', full: 'rv_s56_list_not', meant: LINE_C.list },
];
const PAPERS: Row = {
  spare: spare(0),
  notice: one(1, 'vmnotice', 'Bài kiểm tra bị gạch chéo, lũ trẻ nhảy lên: 老师通知大家不考试.', 'An exam that is crossed out, and children who jump for joy: 老师通知大家不考试.', .9),
  arrive: one(2, 'vmarrive', 'Xe chạy tới lá cờ đích lúc 3 giờ: 到达目的地.', 'A bus reaches the flag at three: 到达目的地.', .9),
  sheet: one(3, 'vmsheet', 'Bảng kẻ ô, có ngày và giờ: 工作时间表.', 'A table with days and hours: 工作时间表.', .9),
};
const PAPER_CALLS: Call[] = [
  { need: 'arrive', words: ['目的地'], short: 'rv_s56_arrive', full: 'rv_s56_arrive_not', meant: LINE_C.arrive },
  { need: 'notice', words: ['通知'], short: 'rv_s56_notice', full: 'rv_s56_notice_not', meant: LINE_C.notice },
  { need: 'sheet', words: ['时间表'], short: 'rv_s56_sheet', full: 'rv_s56_sheet_not', meant: LINE_C.sheet },
];

let turnC = 0;
const askC = (): void => { (turnC === 1 ? clerk : an)(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['vmtimetable', 'vlbus', 'vmcrowd'] as const)[turnC] ?? 'vmcrowd', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['vmtimetable', 'vlbus', 'vmcrowd'], 'vmfast');
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['列出', '忘了'], ['车站', '医生'], ['的名字', '的照片']], want: ['列出', '车站', '的名字'], about: ['列', '车站', '名字'], line: lineOf('rv_s56_ask_names'), does: actC,
    say: V('Tấm biển trống trơn đòi có chữ. Nhắc An: LIỆT KÊ TÊN CÁC TRẠM!', 'The empty board wants to be filled. Tell An: LIST THE NAMES OF THE STOPS!'), said: V('An kẻ bốn dòng trên giấy. Nhưng xe chạy đường nào?', 'An draws four lines on a sheet. But which way does the bus go?'),
    gag: got => told(got.join(''), `${{ 列出: 'Liệt kê', 忘了: 'Quên mất' }[got[0]]} ${{ 的名字: 'tên', 的照片: 'ảnh' }[got[2]]} ${{ 车站: 'các trạm', 医生: 'bác sĩ' }[got[1]]}.`, `${{ 列出: 'List', 忘了: 'Forget' }[got[0]]} the ${{ 的名字: 'names', 的照片: 'photos' }[got[2]]} of the ${{ 车站: 'stops', 医生: 'doctor' }[got[1]]}.`, [
      V('Quên thì dễ quá, biển vẫn trống trơn. LIỆT KÊ RA là 列出.', 'Forgetting is easy, and the board stays empty. To LIST is 列出.'), V('Xe dừng trước mặt từng ông bác sĩ. TRẠM XE là 车站.', 'The bus stops in front of every doctor in town. A STOP is 车站.'), V('Bát Giới chạy đi chụp ảnh từng cây cột. TÊN là 名字.', 'Pigsy runs off to take a picture of every single post. A NAME is 名字.')], got, ['列出', '车站', '的名字']) },
  { slots: [['这趟', '那趟'], ['车', '飞机'], ['去哪儿', '几点来']], want: ['这趟', '车', '去哪儿'], about: ['这', '趟', '车', '去', '哪儿'], line: lineOf('rv_s56_ask_trip'), does: actC,
    say: V('Người bán vé cầm micro. Hỏi: CHUYẾN XE NÀY ĐI ĐÂU?', 'The conductor picks up the microphone. Ask: WHERE DOES THIS BUS GO?'), said: V('“Trường học, bệnh viện, công viên, rồi...” Micro bỗng im bặt.', '“The school, the hospital, the park, and...” The microphone falls silent.'),
    gag: got => told(got.join(''), `${{ 车: 'Chuyến xe', 飞机: 'Chuyến bay' }[got[1]]} ${{ 这趟: 'này', 那趟: 'kia' }[got[0]]} ${{ 去哪儿: 'đi đâu', 几点来: 'mấy giờ tới' }[got[2]]}?`, `${{ 去哪儿: 'Where does', 几点来: 'What time does' }[got[2]]} ${{ 这趟: 'this', 那趟: 'that' }[got[0]]} ${{ 车: 'bus', 飞机: 'plane' }[got[1]]} ${{ 去哪儿: 'go', 几点来: 'come' }[got[2]]}?`, [
      V('Người bán vé trả lời về chiếc xe đã chạy mất. Chuyến NÀY là 这趟.', 'The conductor tells you all about the one that has just left. THIS one is 这趟.'), V('Cả xe ngước lên trời tìm máy bay. XE là 车.', 'The whole bus looks up at the sky for a plane. A BUS is 车.'), V('Nó tới rồi, mình đang ngồi trong đấy! ĐI ĐÂU là 去哪儿.', 'It has come already, and we are sitting in it! WHERE TO is 去哪儿.')], got, ['这趟', '车', '去哪儿']) },
  { slots: [['请', '别'], ['通知', '离开'], ['旅客', '医生']], want: ['请', '通知', '旅客'], about: ['请', '通知', '旅客'], line: lineOf('rv_s56_ask_tell'), does: actC,
    say: V('Trạm cuối không có tên, mà ai cũng ngủ gật. Nhờ người bán vé: XIN THÔNG BÁO CHO HÀNH KHÁCH!', 'The last stop has no name, and everybody has nodded off. Say to the conductor: PLEASE NOTIFY THE TRAVELERS!'),
    gag: got => told(got.join(''), `${{ 请: 'Xin', 别: 'Đừng' }[got[0]]} ${{ 通知: 'thông báo cho', 离开: 'rời khỏi' }[got[1]]} ${{ 旅客: 'hành khách', 医生: 'bác sĩ' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 通知: 'notify', 离开: 'leave' }[got[1]]} the ${{ 旅客: 'travelers', 医生: 'doctor' }[got[2]]}.`, [
      V('Người bán vé đặt ngón tay lên môi. Chẳng ai biết gì. XIN là 请.', 'The conductor puts a finger to their lips, and nobody finds out. PLEASE is 请.'), V('Người bán vé cúi chào rồi xuống xe luôn. THÔNG BÁO là 通知.', 'The conductor takes a bow and gets off. To NOTIFY is 通知.'), V('Bác sĩ được báo, gật gù, chẳng hiểu vì sao. HÀNH KHÁCH là 旅客.', 'The doctor hears about it, nods, and wonders why. TRAVELERS are 旅客.')], got, ['请', '通知', '旅客']) },
];

type Halt = 'school' | 'hospital' | 'park' | 'last';
const HALTS: Spot<Halt>[] = [
  { k: 'park', x: -4.2, open: 'vmqpark', full: 'vmlpark', is: V('Đây là trạm có hai cái cây, lúc 10:00.', 'This is the stop with two trees, at 10:00.') },
  { k: 'last', x: -1.4, open: 'vmqlast', full: 'vmllast', is: V('Đây là trạm bị mưa rửa trôi hết chữ.', 'This is the stop that the rain has washed clean.') },
  { k: 'school', x: 1.4, open: 'vmqschool', full: 'vmlschool', is: V('Đây là trạm có ngôi nhà cắm cờ, lúc 8:00.', 'This is the stop with a flag on its roof, at 8:00.') },
  { k: 'hospital', x: 4.2, open: 'vmqhospital', full: 'vmlhospital', is: V('Đây là trạm có dấu thập đỏ, lúc 9:00.', 'This is the stop with a red cross, at 9:00.') },
];
const CALLED: Told<Halt>[] = [
  { need: 'school', key: 'rv_s56_stop_school', words: ['趟'], meant: V('这趟车八点到学校: CHUYẾN xe này tám giờ tới trường.', '这趟车八点到学校: this BUS gets to the school at eight.'), said: V('Tám giờ, trường học! Đèn trạm đầu tiên sáng lên.', 'Eight o’clock, the school! The first stop lights up.') },
  { need: 'hospital', key: 'rv_s56_stop_hospital', words: ['旅客'], meant: V('旅客可以在医院下车: HÀNH KHÁCH có thể xuống ở bệnh viện.', '旅客可以在医院下车: TRAVELERS can get off at the hospital.'), said: V('Chín giờ, bệnh viện! Nghe tiếp.', 'Nine o’clock, the hospital! Listen on.') },
  { need: 'park', key: 'rv_s56_stop_park', words: ['时间表'], meant: V('请看时间表，十点到公园: theo BẢNG GIỜ, mười giờ tới công viên.', '请看时间表，十点到公园: by the TIMETABLE, we get to the park at ten.'), said: V('Mười giờ, công viên! Chỉ còn một trạm.', 'Ten o’clock, the park! There is only one left.') },
  { need: 'last', key: 'rv_s56_stop_last', words: ['目的地'], meant: V('目的地没有名字: ĐIỂM ĐẾN không có tên.', '目的地没有名字: the DESTINATION has no name.'), said: V('', '') },
];

const THREE: Record<string, Step> = {
  rv_s56c_intro: yard(halves(tell({
    who: 'villager', name: () => SELLER, line: () => 'rv_s56_names', next: 'rv_s56c_teach1', watch: ROOM,
    enter: () => { fresh(); show('vlbus', -2.6, -4.3, .95); an(.1, -2.6, { r: -.3 }); clerk(2, -2.5, { r: -.4, mood: 'wave' }); show('vmqlast', 4.1, -4.1, .62); place(4.9, .7); },
    text: () => V('Mưa rửa trôi tấm biển trạm. Phải liệt kê lại, thật nhanh!', 'The rain has washed the board of stops. They must be listed again, and fast!'),
  })), .5),
  rv_s56c_teach1: yard(teach({
    who: 'sandy', next: 'rv_s56c_signs',
    list: [
      { ch: '趟', word: '趟', only: PARTS.趟, say: V('走 đi ở bên trái. Viết 尚 cho âm: 趟, đi rồi về, một CHUYẾN!', '走, to walk, is on the left. Write 尚 for the sound: 趟, there and back, one TRIP!'), does: alone('vmbank') },
      { ch: '列', word: '列', say: V('歹 bên trái, con dao 刂 bên phải: chia ra từng dòng, 列, LIỆT KÊ!', '歹 is on the left, and a knife, 刂, on the right: cut it into lines, 列, to LIST!'), does: alone('vmlist') },
      { ch: '旅', word: '旅客', only: PARTS.旅, say: V('方 ở bên trái. Viết phần còn lại, đoàn người dưới lá cờ: 旅, đi xa. 旅 + 客: HÀNH KHÁCH!', '方 is on the left. Write the rest, people under a flag: 旅, to journey. 旅 + 客: a TRAVELER!'), does: alone('vmcrowd') },
    ],
    after: V('乘客 là khách trên xe, 旅客 là khách đường xa!', '乘客 are those on board, and 旅客 are those on a journey!'),
  })),
  rv_s56c_signs: yard(impostor({
    who: 'sandy', words: ['趟', '列', '旅客', '排队', '入口', '出口'], next: 'rv_s56c_hear1',
    say: V('Mưa hắt vào, mấy tấm biển trôi sang chỗ khác. Tấm nào sai?', 'Rain blows in, and the signs float off. Which one is wrong?'),
    after: V('Biển khô rồi. Người bán vé cầm micro lên!', 'The signs are dry. And the conductor picks up the microphone!'),
    rounds: [
      { said: V('Đúng! Chạy tới ngân hàng rồi về: 去一趟. Thêm lượt nữa.', 'Right! To the bank and back: 去一趟. Once more.'), stands: [
        { hz: '旅客', under: thing('vmcrowd', .9), no: V('Người với va li đầy sảnh: 旅客 đúng rồi.', 'A hall full of suitcases: 旅客 is right.'), words: ['旅客'] },
        { hz: '入口', under: thing('vmmeet', .9), no: V('Lối xuống ga: 入口 đúng rồi.', 'The way down to the station: 入口 is right.'), words: ['入口'] },
        { hz: '列出来', under: thing('vmbank', .9), lies: true, truth: '去一趟', words: ['列', '趟'] },
      ] },
      { said: V('Đúng! Từng dòng một trên giấy: 列出来. Lượt cuối.', 'Right! One line after another: 列出来. Last one.'), stands: [
        { hz: '旅客', under: thing('vmlist', .9), lies: true, truth: '列出来', words: ['旅客', '列'] },
        { hz: '去一趟', under: thing('vmbank', .9), no: V('Đi rồi về: 去一趟 đúng rồi.', 'There and back: 去一趟 is right.'), words: ['趟'] },
        { hz: '排队', under: thing('vmqueue', .9), no: V('Người nối người: 排队 đúng rồi.', 'One behind the other: 排队 is right.'), words: ['排队'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '出口', under: thing('vmexit', .9), no: V('Đi thẳng rồi rẽ phải là ra: 出口 đúng rồi.', 'Ahead, then right, and out: 出口 is right.'), words: ['出口'] },
        { hz: '去一趟', under: thing('vmcrowd', .9), lies: true, truth: '旅客', words: ['趟', '旅客'] },
        { hz: '列出来', under: thing('vmlist', .9), no: V('Từng dòng một: 列出来 đúng rồi.', 'One line after another: 列出来 is right.'), words: ['列'] },
      ] },
    ],
  })),
  rv_s56c_hear1: yard(hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s56c_ink1', name: () => SELLER, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Người bán vé kể chuyện cho đỡ buồn ngủ. Nghe rồi tới đúng hình!', 'The conductor tells stories, to stay awake. Listen, and go to the right picture!'),
    after: V('Không ai ngủ gật, bạn cũng không nhầm!', 'Nobody nodded off, and you were never wrong!'),
  })),
  rv_s56c_ink1: yard(mend({
    who: 'tripitaka', words: ['趟', '列', '旅客'], trace: true, hide: true, next: 'rv_s56c_teach2',
    get only() { return { 趟: PARTS.趟, 旅: PARTS.旅 }; },
    holes: [
      { hz: '去一趟', at: 2, caption: V('đi một chuyến', 'to make a trip'), line: '趟' },
      { hz: '列出来', at: 0, caption: V('liệt kê ra', 'to list'), line: '列' },
      { hz: '旅客', at: [0, 1], caption: V('hành khách', 'traveler'), line: '旅客' },
    ],
    say: i => [V('Mưa rửa trôi chữ! “Đi một CHUYẾN”: chữ cuối, 趟.', 'The rain washes the words away! “To make a TRIP”: the last character, 趟.'), V('“LIỆT KÊ ra”: chữ đầu, 列.', '“To LIST”: the first character, 列.'), V('“HÀNH KHÁCH”: 旅, rồi 客.', '“TRAVELER”: 旅, then 客.')][i],
    after: V('Viết nhanh hơn mưa! Làm tiếp cái bảng.', 'You write faster than it rains! Now for the table.'),
  })),
  rv_s56c_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s56c_read',
    list: [
      { ch: '目', word: '目的地', say: V('目 là con mắt nhìn thẳng tới đích. 目的 + 地 đất: ĐIỂM ĐẾN!', '目 is an eye, fixed on the goal. 目的 + 地, ground: the DESTINATION!'), does: alone('vmarrive') },
      { ch: '表', word: '时间表', say: V('表 là cái bảng, cũng là cái đồng hồ đeo tay. 时间 + 表: LỊCH TRÌNH!', '表 is a table, and also a watch. 时间, time + 表: a TIMETABLE!'), does: alone('vmsheet') },
      { ch: '通', word: '通知', say: V('辶 là con đường, đi thông suốt: 通. 通 + 知 biết: THÔNG BÁO!', '辶 is a road, and nothing blocks it: 通. 通 + 知, to know: to NOTIFY!'), does: alone('vmnotice') },
    ],
    after: V('目的地 là nơi tới, 时间表 là giờ tới. 通知 để ai cũng biết!', '目的地 is where, 时间表 is when, and 通知 lets everybody know!'),
  })),
  rv_s56c_read: yard(readTo({
    who: 'sandy', name: V('Giấy tờ của xe buýt', 'The papers of the bus'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['目的地', '时间表', '通知'], row: PAPERS, next: 'rv_s56c_hear2',
    say: V('Trong ngăn kéo có ba tờ giấy. Đọc từng tờ: nó thuộc về hình nào?', 'There are three papers in the drawer. Read each one: which picture does it belong to?'),
    after: V('Giấy tờ đâu vào đấy!', 'All the papers are in order!'),
    notices: [
      { line: 'rv_s56_sheet', words: ['时间表'], need: 'sheet', meant: LINE_C.sheet, said: V('Đúng: có ngày, có giờ! Tờ tiếp theo.', 'Right: days and hours! Next paper.') },
      { line: 'rv_s56_arrive', words: ['目的地'], need: 'arrive', meant: LINE_C.arrive, said: V('Đúng: ba giờ, xe chạm lá cờ! Còn một tờ.', 'Right: three o’clock, and the bus is at the flag! One left.') },
      { line: 'rv_s56_notice', words: ['通知'], need: 'notice', meant: LINE_C.notice, said: V('', '') },
    ],
  })),
  rv_s56c_hear2: yard(hearFour({
    row: PAPERS, calls: PAPER_CALLS, next: 'rv_s56c_say', name: () => SELLER, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Giấy ướt hết rồi, phải nghe thôi. Nghe rồi tới đúng hình!', 'The papers are soaked, so use your ears. Listen, and go to the right picture!'),
    after: V('Giấy ướt, tai thì không!', 'The paper is wet, but your ears are not!'),
  })),
  rv_s56c_say: yard(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['列', '车站', '名字', '这', '趟', '车', '去', '哪儿', '请', '通知', '旅客'], whole: true, next: 'rv_s56c_ink2',
    after: V('Ai cũng tỉnh ngủ, dán mắt vào tấm biển!', 'Everybody is wide awake, with their eyes on the board!'), rounds: ASKS_C,
  }))),
  rv_s56c_ink2: yard(mend({
    who: 'tripitaka', words: ['目的地', '时间表', '通知'], hide: true, next: 'rv_s56c_stops',
    get only() { return {  }; },
    holes: [
      { hz: '目的地', at: [0, 1, 2], caption: V('điểm đến', 'destination'), line: '目的地' },
      { hz: '时间表', at: [0, 1, 2], caption: V('lịch trình', 'timetable'), line: '时间表' },
      { hz: '通知', at: [0, 1], caption: V('thông báo', 'to notify'), line: '通知' },
    ],
    say: i => [V('Viết lên tấm biển, từ trí nhớ! “ĐIỂM ĐẾN”: 目, 的, rồi 地.', 'Write it on the board, from memory! “DESTINATION”: 目, 的, then 地.'), V('“LỊCH TRÌNH”: 时, 间, rồi 表.', '“TIMETABLE”: 时, 间, then 表.'), V('“THÔNG BÁO”: 通, rồi 知.', '“To NOTIFY”: 通, then 知.')][i],
    after: V('Tấm biển sẵn sàng. Đọc tên trạm đi nào!', 'The board is ready. Now call out the stops!'),
  })),
  rv_s56c_stops: yard(heard(SELLER, filling(HALTS, CALLED, {
    label: V('Nghe rồi liệt kê trạm', 'Listen and list the stop'), words: ['趟', '旅客', '时间表', '目的地'], next: 'rv_s56c_pig', button: V('Ghi trạm này', 'List this one'), slip: 'vmfast',
    say: V('Người bán vé đọc từng trạm. Bật đúng tấm biển, theo thứ tự nghe được!', 'The conductor calls out one stop after another. Light the right sign each time!'),
    oops: V('Đồng hồ quay tít, mưa lại xối vào tấm biển!', 'The clock spins, and the rain pours over the board again!'),
    after: V('Ba cái tên, bốn mốc giờ. Tên cuối cùng trôi mất trước khi mực kịp khô!', 'Three names and four lines. The last name is washed away before the ink can dry!'),
  }))),
  rv_s56c_pig: yard(readable(lies({
    words: ['趟', '旅客', '时间表', '通知'], next: 'rv_s56c_film',
    say: V('Lượt hai: Bát Giới đọc thông báo. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy makes the announcements. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bị mời ra khỏi buồng lái. Lần thứ ba.', 'Pigsy is asked to leave the driver’s cabin. For the third time.'),
    rounds: [
      { line: lineOf('rv_s56_sheet'), honest: true, words: ['时间表'], no: V('Bảng kẻ ô có ngày và giờ: 工作时间表 là đúng!', 'A table with days and hours: 工作时间表 is true!'), scene: () => show('vmsheet', 1.4, .1, .95) },
      { line: lineOf('rv_s56_notice'), honest: false, words: ['通知'], no: V('Xe tới lá cờ lúc ba giờ, chẳng có thầy cô nào 通知 cả!', 'A bus at the flag at three, and no teacher to 通知 anybody!'), scene: () => show('vmarrive', 1.4, .1, .95) },
      { line: lineOf('rv_s56_crowd'), honest: true, words: ['旅客'], no: V('Sảnh sân bay chật người và va li: 旅客特别多 là đúng!', 'A hall full of people and suitcases: 旅客特别多 is true!'), scene: () => show('vmcrowd', 1.4, .1, .95) },
      { line: lineOf('rv_s56_bank'), honest: false, words: ['趟'], no: V('Đây là tờ giấy đi chợ, không ai 去一趟银行 cả!', 'That is a shopping list. Nobody has 去一趟银行!'), scene: () => show('vmlist', 1.4, .1, .95) },
    ],
  }))),
  rv_s56c_film: yard(halves(tell({
    who: 'villager', name: () => SELLER, line: () => 'rv_s56_washed', next: 'rv_s56c_end', watch: ROOM,
    enter: () => { show('vmllast', -3.9, -4.1, .8); show('vmfast', -1.7, -4, .8); an(.2, -2.6, { r: -.4 }); clerk(2, -2.5, { r: -.4 }); place(4.9, .7); sfx.good(); },
    text: () => V('Xe dừng ở trạm bị rửa trôi. Nó có giờ, nhưng không có tên. Và đồng hồ ở đó chạy nhanh gấp sáu mươi lần!', 'The bus pulls up at the washed-out stop. It has a time, but no name. And its clock runs sixty times too fast!'),
  })), .55),
  rv_s56c_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s57a_intro', watch: () => ROOM, card: () => wonCard(BUS_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s56a_intro') }],
    enter: () => { show('vmtimetable', -2.8, -3.9, .92); an(-.4, -2.7, { r: .2, mood: 'cheer' }); clerk(1.6, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...BUS_C); sfx.win(); later(.6, () => say(lineOf('rv_s56_washed'))); },
    say: V('Lịch trình chép xong, chỉ thiếu tên trạm cuối. Mà sao đồng hồ ở đây vội thế? Hôm khác mình xem thử nhé!', 'The timetable is copied, all but the last name. And why is the clock here in such a hurry? Let’s find out another day!'),
  }, .55),
};

for (const [steps, from] of [[ONE, 'rv_s56a_intro'], [TWO, 'rv_s56b_intro'], [THREE, 'rv_s56c_intro']] as const) onMeadow(steps, from, V('Xe không bến cuối', 'Bus with no last stop'));
