// Twenty Keys and No Guests (design/stage-60-plan.md): Stage 60, the seventh of Land 4 (HSK 4).
// Chapter 60A sorts the bookings of an inn that is full in its ledger: a room is 订, a day is 定, and the two sound alike. Chapter 60B asks who has time (空 kòng, hsk4_0435) and which room is empty (空 kōng, hsk4_0436).
// Chapter 60C reads whose furniture is whose, and lifts the table that nobody wants. A wrong answer gives the room key to a wet umbrella.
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

/** 空 said kōng, empty: the second entry of its character (Book.key). The first one is kòng, free time. */
export const EMPTY = '空:hsk4_0436';
/** The new words of the three chapters (20 HSK 4 entries). */
export const INN_A = ['旅馆', '入住', '订', '定', '大厅', '牌', '牌子'];
export const INN_B = ['窗', '窗户', '客厅', '钥匙', '空', EMPTY, '满'];
export const INN_C = ['出租', '租', '房东', '房租', '家具', '麻烦'];

const HOST = V('Chủ quán trọ', 'The innkeeper'), AN = V('An An', 'An'), PHONE = V('Điện thoại bàn', 'The phone at the desk');

/** On the square by the well, in the morning light or at another hour. */
const yard = (s: Step, when = .34): Step => { const { enter } = s; return at('portrait')(Object.assign(s, { enter: () => { hour(when); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: typeof HOST, s: Step): Step => Object.assign(s, { name: () => who });
/** The innkeeper. */
const host = (x: number, z: number, more: Partial<Guest> = {}): void => put('innkeeper', x, z, more);
/** An, who carries the bag of keys. */
const an = (x: number, z: number, more: Partial<Guest> = {}): void => put('an', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the innkeeper is glad when it is right, and Pigsy gets it wrong. */
const acts = (turn: () => number, good: readonly Thing[], bad: Thing) => (right: boolean): void => {
  clearCloth(); if (right) host(-1.6, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.5, .3, { r: .3, mood: 'angry' });
  show(right ? good[turn()] : bad, 1.2, 0, .9); poof(right);
};
/** The wet umbrella stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'vtdamp', 'Cái ô ướt, nhỏ nước tong tong giữa sảnh. Không ai nhắc tới nó.', 'A wet umbrella that drips in the lobby. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');

// ---- Chapter 60A: Booked or decided -----------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  station: one(0, 'vtstation', 'Tòa nhà mái đỏ, tàu hỏa chạy ngay trước cửa: 旅馆离火车站很近.', 'A house with a red roof, and the train goes past its door: 旅馆离火车站很近.', .9),
  checkin: one(1, 'vtcheckin', 'Vali đặt trước quầy, đồng hồ chỉ 2 giờ: 下午两点入住.', 'A case at the desk, and two o’clock: 下午两点入住.', .9),
  meet: one(2, 'vtmeet', 'Hai người bạn trước cửa, đồng hồ chỉ 9 giờ: 定好九点见面.', 'Two friends at a door, and nine o’clock: 定好九点见面.', .9),
  ticket: one(3, 'vtticket', 'Tấm vé tàu trên màn hình, có dấu xanh: 在网上订了火车票.', 'A train ticket on a screen, with a green tick: 在网上订了火车票.', .9),
};
const LINE_A = {
  station: V('这家旅馆离火车站很近: KHÁCH SẠN này gần ga tàu.', '这家旅馆离火车站很近: this HOTEL is near the station.'),
  checkin: V('下午两点可以办理入住吗: hai giờ chiều NHẬN PHÒNG được không?', '下午两点可以办理入住吗: can I CHECK IN at two?'),
  ticket: V('我已经在网上订了火车票: tôi ĐẶT vé tàu trên mạng rồi.', '我已经在网上订了火车票: I BOOKED the ticket online.'),
  meet: V('我们定好明天上午九点见面: chúng tôi ĐỊNH giờ gặp là chín giờ.', '我们定好明天上午九点见面: we FIXED nine o’clock.'),
  lobby: V('我们九点在酒店大厅见面吧: gặp nhau ở SẢNH khách sạn.', '我们九点在酒店大厅见面吧: let’s meet in the LOBBY.'),
  plate: V('这辆车的车牌很容易记: BIỂN số xe này dễ nhớ.', '这辆车的车牌很容易记: this number PLATE is easy.'),
  brand: V('你喜欢哪个牌子的衣服: bạn thích quần áo HIỆU nào?', '你喜欢哪个牌子的衣服: which BRAND do you like?'),
};
const CALLS_A: Call[] = [
  { need: 'ticket', words: ['订'], short: 'rv_s60_ticket', full: 'rv_s60_ticket_not', meant: LINE_A.ticket },
  { need: 'station', words: ['旅馆'], short: 'rv_s60_station', full: 'rv_s60_station_not', meant: LINE_A.station },
  { need: 'meet', words: ['定'], short: 'rv_s60_meet', full: 'rv_s60_meet_not', meant: LINE_A.meet },
  { need: 'checkin', words: ['入住'], short: 'rv_s60_checkin', full: 'rv_s60_checkin_not', meant: LINE_A.checkin },
];
const DESK: Row = {
  brand: one(0, 'vtbrand', 'Ba cái áo, ba cái nhãn khác nhau: 哪个牌子的衣服.', 'Three shirts, and three different labels: 哪个牌子的衣服.', .9),
  lobby: one(1, 'vtlobby', 'Cột cao, đèn chùm, thảm đỏ: 酒店大厅.', 'High columns, a chandelier and a red carpet: 酒店大厅.', .9),
  spare: spare(2),
  plate: one(3, 'vtplate', 'Kính lúp soi tấm biển xanh A·888: 车牌很容易记.', 'A magnifying glass on the blue plate A·888: 车牌很容易记.', .9),
};
const DESK_CALLS: Call[] = [
  { need: 'plate', words: ['牌'], short: 'rv_s60_plate', full: 'rv_s60_plate_not', meant: LINE_A.plate },
  { need: 'brand', words: ['牌子'], short: 'rv_s60_brand', full: 'rv_s60_brand_not', meant: LINE_A.brand },
  { need: 'lobby', words: ['大厅'], short: 'rv_s60_lobby', full: 'rv_s60_lobby_not', meant: LINE_A.lobby },
];

let turnA = 0;
const askA = (): void => { (turnA === 1 ? an : host)(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['vtledger', 'vtcheckin', 'vtmeet'] as const)[turnA] ?? 'vtmeet', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['vtticket', 'vtcheckin', 'vtmeet'], 'vtguest');
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['我', '小猫'], ['在网上', '在床上'], ['订了房间', '画了房间']], want: ['我', '在网上', '订了房间'], about: ['我', '在', '网上', '订', '房间'], line: lineOf('rv_s60_ask_book'), does: actA,
    say: V('Có khách giấy gõ cửa. Nói giúp khách: TÔI ĐÃ ĐẶT PHÒNG TRÊN MẠNG!', 'A paper guest knocks. Say it for them: I BOOKED A ROOM ONLINE!'), said: V('Chủ quán lật sổ: có tên thật! Khách đứng đợi bên cái vali.', 'The innkeeper turns a page, and there is the name! The guest waits next to a case.'),
    gag: got => told(got.join(''), `${{ 我: 'Tôi', 小猫: 'Con mèo con' }[got[0]]} đã ${{ 订了房间: 'đặt', 画了房间: 'vẽ' }[got[2]]} phòng ${{ 在网上: 'trên mạng', 在床上: 'trên giường' }[got[1]]}.`, `${{ 我: 'I', 小猫: 'The kitten' }[got[0]]} ${{ 订了房间: 'booked', 画了房间: 'drew' }[got[2]]} a room ${{ 在网上: 'online', 在床上: 'in bed' }[got[1]]}.`, [
      V('Chủ quán ghi vào sổ: “Meo.” TÔI là 我.', 'The innkeeper writes in his book: “Meow.” I is 我.'), V('Khách đặt xong thì ngủ luôn, khỏi cần phòng. TRÊN MẠNG là 在网上.', 'The guest books, and falls asleep on the spot. No room needed! ONLINE is 在网上.'), V('Căn phòng bằng bút chì, cửa không mở được. ĐẶT PHÒNG là 订房间.', 'A room in pencil, and the door won’t open. To BOOK a room is 订房间.')], got, ['我', '在网上', '订了房间']) },
  { slots: [['请问', '听说'], ['可以', '不用'], ['入住吗', '游泳吗']], want: ['请问', '可以', '入住吗'], about: ['请问', '可以', '入住'], line: lineOf('rv_s60_ask_in'), does: actA,
    say: V('Đồng hồ điểm hai giờ. Hỏi chủ quán: XIN HỎI, NHẬN PHÒNG ĐƯỢC CHƯA?', 'The clock strikes two. Ask the innkeeper: EXCUSE ME, CAN I CHECK IN?'), said: V('Được chứ! Nhưng An An có hẹn với bạn, còn phải chốt giờ đã.', 'Of course! But An is meeting a friend, and has to fix the time.'),
    gag: got => told(got.join(''), `${{ 请问: 'Xin hỏi', 听说: 'Nghe nói' }[got[0]]} ${{ 可以: 'được', 不用: 'không cần' }[got[1]]} ${{ 入住吗: 'nhận phòng', 游泳吗: 'bơi' }[got[2]]} à?`, `${{ 请问: 'Excuse me', 听说: 'I hear' }[got[0]]}, ${{ 可以: 'can we', 不用: 'needn’t we' }[got[1]]} ${{ 入住吗: 'check in', 游泳吗: 'swim' }[got[2]]}?`, [
      V('Cả quán bắt đầu đồn nhau chuyện này. XIN HỎI là 请问.', 'Now the whole inn gossips about it. EXCUSE ME is 请问.'), V('Chủ quán cất chìa khóa đi: “Không cần thì thôi!” ĐƯỢC là 可以.', 'The innkeeper puts the key away. “If you needn’t!” CAN is 可以.'), V('Cái ô ướt mừng quá, nhảy ùm vào vũng nước. NHẬN PHÒNG là 入住.', 'The wet umbrella is delighted, and jumps into its puddle. To CHECK IN is 入住.')], got, ['请问', '可以', '入住吗']) },
  { slots: [['我们', '他们'], ['定好', '忘了'], ['九点见面', '九点睡觉']], want: ['我们', '定好', '九点见面'], about: ['我们', '定', '见面'], line: lineOf('rv_s60_ask_meet'), does: actA,
    say: V('An An sợ bạn tới nhầm giờ. Nói rõ: CHÚNG TÔI ĐÃ ĐỊNH CHÍN GIỜ GẶP NHAU!', 'An fears her friend will come at the wrong time. Say it: WE FIXED NINE O’CLOCK TO MEET!'),
    gag: got => told(got.join(''), `${{ 我们: 'Chúng tôi', 他们: 'Họ' }[got[0]]} đã ${{ 定好: 'định', 忘了: 'quên' }[got[1]]} chín giờ ${{ 九点见面: 'gặp nhau', 九点睡觉: 'đi ngủ' }[got[2]]}.`, `${{ 我们: 'We', 他们: 'They' }[got[0]]} ${{ 定好: 'agreed', 忘了: 'forgot' }[got[1]]} to ${{ 九点见面: 'meet', 九点睡觉: 'go to bed' }[got[2]]} at nine.`, [
      V('Hai người lạ hoắc tới đúng giờ, bắt tay nhau. CHÚNG TÔI là 我们.', 'Two strangers come on time, and shake hands. WE is 我们.'), V('Chín giờ, trước cửa chỉ có con gà gáy. ĐỊNH xong là 定好.', 'Nine o’clock, and there is only a rooster at the door. To FIX it is 定好.'), V('Cả hội ôm gối đứng trước cửa, ngáp dài. GẶP NHAU là 见面.', 'Everybody stands at the door with a pillow, and yawns. To MEET is 见面.')], got, ['我们', '定好', '九点见面']) },
];

type Date = 'bed' | 'date' | 'room' | 'talk';
const DAYS: Spot<Date>[] = [
  { k: 'talk', x: -4.2, open: 'vtqtalk', full: 'vtltalk', is: V('Biển này ghi mùng 8, vẽ hai người gặp nhau.', 'This sign says the 8th, and shows two people who meet.') },
  { k: 'bed', x: -1.4, open: 'vtqbed', full: 'vtlbed', is: V('Biển này ghi mùng 3, vẽ một cái giường.', 'This sign says the 3rd, and shows a bed.') },
  { k: 'room', x: 1.4, open: 'vtqroom', full: 'vtlroom', is: V('Biển này ghi mùng 8, vẽ một cái giường.', 'This sign says the 8th, and shows a bed.') },
  { k: 'date', x: 4.2, open: 'vtqdate', full: 'vtldate', is: V('Biển này ghi mùng 3, vẽ hai người gặp nhau.', 'This sign says the 3rd, and shows two people who meet.') },
];
const RINGS: Told<Date>[] = [
  { need: 'room', key: 'rv_s60_day_room', words: ['订'], meant: V('她在网上订了八号的房间: ĐẶT phòng cho mùng 8.', '她在网上订了八号的房间: she BOOKED a room for the 8th.'), said: V('Phòng mùng 8 có chủ rồi! Điện thoại lại reo.', 'That room is taken on the 8th! And the phone rings again.') },
  { need: 'date', key: 'rv_s60_day_date', words: ['定', '大厅'], meant: V('我们定好三号在大厅见面: ĐỊNH ngày mùng 3 gặp ở SẢNH.', '我们定好三号在大厅见面: they FIXED the 3rd, in the LOBBY.'), said: V('Có hẹn thôi, không cần giường! Nghe tiếp.', 'Only a meeting, and no bed needed! Listen on.') },
  { need: 'bed', key: 'rv_s60_day_bed', words: ['订'], meant: V('我订了三号的房间: ĐẶT phòng cho mùng 3.', '我订了三号的房间: I BOOKED a room for the 3rd.'), said: V('Trải ga giường mùng 3! Còn cuộc gọi cuối.', 'Clean sheets for the 3rd! One last call.') },
  { need: 'talk', key: 'rv_s60_day_talk', words: ['定', '旅馆'], meant: V('那就定八号吧，在旅馆门口见面: ĐỊNH mùng 8, gặp ở cửa KHÁCH SẠN.', '那就定八号吧，在旅馆门口见面: they FIX the 8th, at the door of the INN.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s60a_intro: yard(halves(tell({
    who: 'villager', name: () => HOST, line: () => 'rv_s60_booked', next: 'rv_s60a_teach1', watch: ROOM,
    enter: () => { fresh(); show('vtledger', -2.7, -4.2, .92); host(-.2, -2.6, { r: -.3, mood: 'wave' }); an(1.5, -2.4, { r: -.4 }); show('vskeys', 4.2, -4.3, .6); place(4.9, .7); },
    text: () => V('Sổ ghi kín hết phòng, mà sảnh chỉ có một cái ô ướt. Vậy hai mươi chìa khóa này của ai?', 'The book says full, but there is only a wet umbrella in the lobby. So whose are the twenty keys?'),
  }))),
  rv_s60a_teach1: yard(teach({
    who: 'sandy', next: 'rv_s60a_signs',
    list: [
      { ch: '旅', word: '旅馆', only: PARTS.旅, say: V('方 lá cờ ở bên trái. Viết đoàn người đi theo cờ: 旅, đi xa. 旅 + 馆 nhà: KHÁCH SẠN!', '方, a flag, is on the left. Write the people who follow it: 旅, to travel. 旅 + 馆, a house: a HOTEL!'), does: alone('vtstation') },
      { ch: '住', word: '入住', say: V('亻 người + 主 chủ: 住, ở. 入 vào + 住: NHẬN PHÒNG!', '亻, a person + 主, a master: 住, to live. 入, to enter + 住: to CHECK IN!'), does: alone('vtcheckin') },
      { ch: '订', word: '订', say: V('讠 lời nói + 丁 cái đinh: 订, ĐẶT TRƯỚC. Vé, phòng, món ăn thì dùng chữ này!', '讠, words + 丁, a nail: 订, to BOOK. Use it for tickets, rooms and meals!'), does: alone('vtticket') },
      { ch: '定', word: '定', only: PARTS.定, say: V('宀 mái nhà ở trên. Viết bàn chân đứng yên: 定, ĐỊNH. Ngày, giờ thì dùng chữ này!', '宀, a roof, is on top. Write the foot that stands still: 定, to FIX. Use it for a day or an hour!'), does: alone('vtmeet') },
    ],
    after: V('订 và 定 đều đọc dìng! Nghe xem người ta nói tới cái phòng hay cái hẹn.', '订 and 定 are both dìng! Listen: is it about a room, or about a meeting?'),
  })),
  rv_s60a_signs: yard(impostor({
    who: 'sandy', words: ['旅馆', '入住', '订', '定', '背包', '签证', '登机', '使馆'], next: 'rv_s60a_hear1',
    say: V('Cái ô vẫy nước, trôi mất mấy tấm biển. Tấm nào sai chỗ?', 'The umbrella shook itself, and washed the signs away. Which one is wrong?'),
    after: V('Biển khô rồi. Mà trong sảnh có tiếng người nói!', 'The signs are dry. And somebody is talking in the lobby!'),
    rounds: [
      { said: V('Đúng! Vali đứng trước quầy: 入住. Thêm lượt nữa.', 'Right! A case at the desk: 入住. Once more.'), stands: [
        { hz: '旅馆', under: thing('vtstation', .9), no: V('Nhà trọ cạnh ga tàu: 旅馆 đúng rồi.', 'An inn by the station: 旅馆 is right.'), words: ['旅馆'] },
        { hz: '背包', under: thing('vtcheckin', .9), lies: true, truth: '入住', words: ['背包', '入住'] },
        { hz: '签证', under: thing('vsvisa', .9), no: V('Trang giấy có con dấu đỏ: 签证 đúng rồi.', 'A page with a red stamp: 签证 is right.'), words: ['签证'] },
      ] },
      { said: V('Đúng! Vé mua trước trên mạng: 订. Lượt cuối.', 'Right! A ticket bought ahead, online: 订. Last one.'), stands: [
        { hz: '登机', under: thing('vtticket', .9), lies: true, truth: '订', words: ['登机', '订'] },
        { hz: '入住', under: thing('vtcheckin', .9), no: V('Kéo vali tới quầy lúc hai giờ: 入住 đúng rồi.', 'To the desk with a case, at two: 入住 is right.'), words: ['入住'] },
        { hz: '使馆', under: thing('vsembassy', .9), no: V('Cột trắng, lá cờ trước cửa: 使馆 đúng rồi.', 'White columns, and a flag: 使馆 is right.'), words: ['使馆'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '定', under: thing('vtmeet', .9), no: V('Hẹn nhau chín giờ trước cửa: 定 đúng rồi.', 'A meeting at nine, at the door: 定 is right.'), words: ['定'] },
        { hz: '订', under: thing('vtticket', .9), no: V('Vé tàu đặt trên mạng: 订 đúng rồi.', 'A ticket booked online: 订 is right.'), words: ['订'] },
        { hz: '签证', under: thing('vtstation', .9), lies: true, truth: '旅馆', words: ['签证', '旅馆'] },
      ] },
    ],
  })),
  rv_s60a_hear1: yard(heard(HOST, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s60a_ink1', name: () => HOST, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Chủ quán kể chuyện khách, giọng vang khắp sảnh. Nghe rồi tới đúng hình!', 'The innkeeper talks about his guests, and the hall echoes. Listen, and go to the right picture!'),
    after: V('Sảnh vang thế mà bạn nghe ra hết!', 'What an echo, and you heard every word!'),
  }))),
  rv_s60a_ink1: yard(mend({
    who: 'tripitaka', words: ['旅馆', '入住', '订', '定'], trace: true, hide: true, next: 'rv_s60a_teach2',
    get only() { return { 旅: PARTS.旅, 定: PARTS.定 }; },
    holes: [
      { hz: '旅馆', at: 0, caption: V('khách sạn', 'a hotel'), line: '旅馆' },
      { hz: '入住', at: 1, caption: V('nhận phòng', 'to check in'), line: '入住' },
      { hz: '订票', at: 0, caption: V('đặt vé', 'to book a ticket'), line: '订' },
      { hz: '定时间', at: 0, caption: V('định giờ', 'to fix a time'), line: '定' },
    ],
    say: i => [V('Nước mưa làm nhòe cuốn sổ! “KHÁCH SẠN”: chữ đầu, 旅.', 'Rain has washed the book! “A HOTEL”: the first character, 旅.'), V('“NHẬN PHÒNG”: chữ cuối, 住.', '“To CHECK IN”: the last character, 住.'), V('“ĐẶT vé”: chữ đầu, 订.', '“To BOOK a ticket”: the first character, 订.'), V('“ĐỊNH giờ”: chữ đầu, 定.', '“To FIX a time”: the first character, 定.')][i],
    after: V('Sổ rõ chữ rồi. Nhưng trên tường còn ba tấm biển trống!', 'The book is clear. But there are three blank plates on the wall!'),
  })),
  rv_s60a_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s60a_read',
    list: [
      { ch: '厅', word: '大厅', say: V('厂 mái che + 丁: 厅, phòng rộng. 大 lớn + 厅: SẢNH LỚN!', '厂, a shelter + 丁: 厅, a hall. 大, big + 厅: a LOBBY!'), does: alone('vtlobby') },
      { ch: '牌', word: '牌', only: PARTS.牌, say: V('片 tấm gỗ mỏng ở bên trái. Viết 卑: 牌, tấm BIỂN. 车牌 là biển số xe!', '片, a thin board, is on the left. Write 卑: 牌, a PLATE. 车牌 is a number plate!'), does: alone('vtplate') },
      { ch: '子', word: '牌子', say: V('Thêm 子 vào sau 牌: 牌子, cái nhãn trên áo, THƯƠNG HIỆU!', 'Add 子 after 牌: 牌子, the label on a shirt, a BRAND!'), does: alone('vtbrand') },
    ],
    after: V('牌 thường đứng sau một chữ khác, như 车牌. Đứng một mình thì nói 牌子!', '牌 mostly follows another word, as in 车牌. On its own, say 牌子!'),
  })),
  rv_s60a_read: yard(readTo({
    who: 'sandy', name: V('Giấy nhớ sau quầy', 'Notes behind the desk'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['大厅', '牌', '牌子'], row: DESK, next: 'rv_s60a_hear2',
    say: V('Ba mẩu giấy nhớ rơi xuống sảnh. Đọc từng mẩu: nó thuộc về hình nào?', 'Three notes fell on the lobby floor. Read each one: which picture does it belong to?'),
    after: V('Mẩu nào về chỗ nấy. Cái ô thì vẫn nhỏ nước!', 'Every note is back. And the umbrella still drips!'),
    notices: [
      { line: 'rv_s60_lobby', words: ['大厅'], need: 'lobby', meant: LINE_A.lobby, said: V('Đúng: đèn chùm và thảm đỏ! Mẩu tiếp theo.', 'Right: the chandelier and the red carpet! Next note.') },
      { line: 'rv_s60_plate', words: ['牌'], need: 'plate', meant: LINE_A.plate, said: V('Đúng: tấm biển xanh A·888! Còn một mẩu.', 'Right: the blue plate A·888! One left.') },
      { line: 'rv_s60_brand', words: ['牌子'], need: 'brand', meant: LINE_A.brand, said: V('', '') },
    ],
  })),
  rv_s60a_hear2: yard(heard(PHONE, hearFour({
    row: DESK, calls: DESK_CALLS, next: 'rv_s60a_say', name: () => PHONE, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Điện thoại reo liên tục, mỗi khách hỏi một câu. Nghe rồi tới đúng hình!', 'The phone won’t stop, and every guest asks something else. Listen, and go to the right picture!'),
    after: V('Gác máy! Không sót khách nào.', 'Down goes the phone! And not one guest missed.'),
  }))),
  rv_s60a_say: yard(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['我', '在', '网上', '订', '房间', '请问', '可以', '入住', '我们', '定', '见面'], whole: true, next: 'rv_s60a_ink2',
    after: V('Chủ quán ghi hết, bằng bút mực không sợ mưa!', 'The innkeeper writes it all down, in ink that rain can’t touch!'), rounds: ASKS_A,
  }))),
  rv_s60a_ink2: yard(mend({
    who: 'tripitaka', words: ['大厅', '牌', '牌子'], hide: true, next: 'rv_s60a_days',
    get only() { return { 牌: PARTS.牌 }; },
    holes: [
      { hz: '大厅', at: [0, 1], caption: V('sảnh lớn', 'a lobby'), line: '大厅' },
      { hz: '车牌', at: 1, caption: V('biển số xe', 'a number plate'), line: '牌' },
      { hz: '牌子', at: [0, 1], caption: V('thương hiệu', 'a brand'), line: '牌子' },
    ],
    say: i => [V('Viết ba tấm biển mới, từ trí nhớ! “SẢNH LỚN”: 大, rồi 厅.', 'Write three new plates, from memory! “A LOBBY”: 大, then 厅.'), V('“BIỂN số xe”: chữ cuối, 牌.', '“A number PLATE”: the last character, 牌.'), V('“THƯƠNG HIỆU”: 牌, rồi 子.', '“A BRAND”: 牌, then 子.')][i],
    after: V('Biển treo xong. Giờ xếp lịch: ai ĐẶT phòng, ai chỉ ĐỊNH ngày gặp?', 'The plates are up. Now the calendar: who BOOKED a room, and who only FIXED a day?'),
  })),
  rv_s60a_days: yard(heard(PHONE, filling(DAYS, RINGS, {
    label: V('Nghe rồi chọn đúng biển', 'Listen and choose the sign'), words: ['订', '定', '大厅', '旅馆'], next: 'rv_s60a_pig', button: V('Biển này', 'This sign'), slip: 'vtguest',
    say: V('Bốn cuộc gọi, bốn tấm biển. Nghe kỹ ngày nào, và là phòng hay là hẹn!', 'Four calls and four signs. Listen for the day, and for a room or a meeting!'),
    oops: V('Nhầm biển! Chủ quán trao phòng cho cái ô, nó leo lên giường nằm luôn. Nghe lại nhé.', 'The wrong sign! The innkeeper gives the room to the umbrella, and it goes straight to bed. Listen again.'),
    after: V('Bốn tấm biển sáng rõ. Sổ khớp hết rồi!', 'All four signs are clear. The book adds up!'),
  }))),
  rv_s60a_pig: yard(readable(lies({
    words: ['大厅', '订', '定', '入住'], next: 'rv_s60a_end',
    say: V('Lượt hai: Bát Giới ra đứng quầy. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy is at the desk. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bấm chuông gọi cơm, tới lần thứ mười.', 'Pigsy rings the bell for dinner, for the tenth time.'),
    rounds: [
      { line: lineOf('rv_s60_lobby'), honest: false, words: ['大厅'], no: V('Đây là cái ô tô và kính lúp, có 大厅 nào đâu!', 'That is a car and a magnifying glass, and no 大厅!'), scene: () => show('vtplate', 1.4, .1, .95) },
      { line: lineOf('rv_s60_ticket'), honest: true, words: ['订'], no: V('Vé tàu trên màn hình, dấu xanh: 订了火车票 là đúng!', 'A train ticket on a screen, with a tick: 订了火车票 is true!'), scene: () => show('vtticket', 1.4, .1, .95) },
      { line: lineOf('rv_s60_meet'), honest: true, words: ['定'], no: V('Trước cửa, chín giờ, hai người bạn: 定好九点见面 là đúng!', 'At the door, nine o’clock, two friends: 定好九点见面 is true!'), scene: () => show('vtmeet', 1.4, .1, .95) },
      { line: lineOf('rv_s60_checkin'), honest: false, words: ['入住'], no: V('Đây là ba cái áo treo trên sào, không ai 入住 cả!', 'Those are three shirts on a rail, and nobody can 入住 there!'), scene: () => show('vtbrand', 1.4, .1, .95) },
    ],
  }))),
  rv_s60a_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s60b_intro', watch: () => ROOM, card: () => wonCard(INN_A, g),
    enter: () => { show('vtsorted', -2.8, -4, .95); host(-.2, -2.7, { r: .2, mood: 'cheer' }); an(1.6, -2.5, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...INN_A); sfx.win(); },
    say: V('Sổ sách rõ ràng! Nhưng phòng ghi kín mà mở ra lại chẳng có ai. Nghỉ ở đây hay đi tiếp?', 'The book is in order! But the rooms are full on paper, and nobody is in them. Rest here, or go on?'),
  }),
};

// ---- Chapter 60B: Two kinds of empty ----------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  sill: one(0, 'vtsill', 'Ghế xanh kê sát khung kính, quyển sách mở: 坐在窗边看书.', 'A blue chair right by the glass, and an open book: 坐在窗边看书.', .9),
  telly: one(1, 'vttelly', 'Bố ngồi sofa, ti vi đang chiếu bóng đá: 在客厅里看电视.', 'Dad on the sofa, and football on the television: 在客厅里看电视.', .9),
  office: one(2, 'vtoffice', 'Chìa khóa nằm trên bàn làm việc, còn chủ nó đứng trước cửa nhà: 钥匙忘在公司了.', 'The key is on the desk at work, and its owner is at the front door: 钥匙忘在公司了.', .9),
  wind: one(3, 'vtwind', 'Hai cánh mở toang, lá bay vào nhà: 快把窗户关上.', 'Both sides wide open, and leaves blow in: 快把窗户关上.', .9),
};
const LINE_B = {
  sill: V('她喜欢坐在窗边看书: cô ấy thích ngồi bên CỬA SỔ đọc sách.', '她喜欢坐在窗边看书: she likes to read by the WINDOW.'),
  wind: V('外面的风很大，快把窗户关上: gió to, đóng CỬA SỔ lại mau.', '外面的风很大，快把窗户关上: it is windy, close the WINDOW.'),
  telly: V('爸爸正在客厅里看电视: bố xem ti vi ở PHÒNG KHÁCH.', '爸爸正在客厅里看电视: Dad watches TV in the LIVING ROOM.'),
  office: V('我把家里的钥匙忘在公司了: tôi quên CHÌA KHÓA ở công ty.', '我把家里的钥匙忘在公司了: I left my KEY at work.'),
  tea: V('你明天下午有空一起喝茶吗: 空 đọc kòng, chiều mai có RẢNH không?', '你明天下午有空一起喝茶吗: 空 is kòng, are you FREE tomorrow?'),
  bottle: V('桌子上放着一个空瓶子: 空 đọc kōng, cái chai RỖNG.', '桌子上放着一个空瓶子: 空 is kōng, an EMPTY bottle.'),
  crowd: V('周末的地铁上总是站满了人: tàu cuối tuần lúc nào cũng KÍN người.', '周末的地铁上总是站满了人: at weekends the train is FULL.'),
};
const CALLS_B: Call[] = [
  { need: 'wind', words: ['窗户'], short: 'rv_s60_wind', full: 'rv_s60_wind_not', meant: LINE_B.wind },
  { need: 'office', words: ['钥匙'], short: 'rv_s60_desk', full: 'rv_s60_desk_not', meant: LINE_B.office },
  { need: 'sill', words: ['窗'], short: 'rv_s60_sill', full: 'rv_s60_sill_not', meant: LINE_B.sill },
  { need: 'telly', words: ['客厅'], short: 'rv_s60_telly', full: 'rv_s60_telly_not', meant: LINE_B.telly },
];
const VACANT: Row = {
  tea: one(0, 'vttea', 'Bốn cột lịch, một cột để trống, hai tách trà: 下午有空一起喝茶.', 'Four columns in a diary, one of them free, and two cups: 下午有空一起喝茶.', .9),
  spare: spare(1),
  crowd: one(2, 'vtcrowd', 'Toa tàu chật kín, người đứng sát người: 站满了人.', 'A train full to the doors, everybody on their feet: 站满了人.', .9),
  bottle: one(3, 'vtbottle', 'Cái chai trong veo, chỉ còn một giọt rơi ra: 一个空瓶子.', 'A clear bottle, and one last drop falls out: 一个空瓶子.', .9),
};
const VACANT_CALLS: Call[] = [
  { need: 'bottle', words: [EMPTY], short: 'rv_s60_bottle', full: 'rv_s60_bottle_not', meant: LINE_B.bottle },
  { need: 'tea', words: ['空'], short: 'rv_s60_tea', full: 'rv_s60_tea_not', meant: LINE_B.tea },
  { need: 'crowd', words: ['满'], short: 'rv_s60_crowd', full: 'rv_s60_crowd_not', meant: LINE_B.crowd },
];

let turnB = 0;
const askB = (): void => { (turnB === 0 ? host : an)(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['vtvoid', 'vtwind', 'vttelly'] as const)[turnB] ?? 'vttelly', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['vtvoid', 'vtsill', 'vtoffice'], 'vtguest');
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['你有空', '你没空'], ['看看', '打扫'], ['这间空房吗', '这个瓶子吗']], want: ['你有空', '看看', '这间空房吗'], about: ['你', '有', '空', '看', '这', '间', EMPTY], line: lineOf('rv_s60_ask_room'), does: actB,
    say: V('Nhờ cô lao công: BẠN CÓ RẢNH XEM CĂN PHÒNG TRỐNG NÀY KHÔNG?', 'Ask the cleaner: DO YOU HAVE TIME TO LOOK AT THIS EMPTY ROOM?'), said: V('Cô gật đầu! Trong phòng bí quá, chẳng có tí gió nào.', 'She nods! But the room is stuffy, without a breath of air.'),
    gag: got => told(got.join(''), `Bạn ${{ 你有空: 'có rảnh', 你没空: 'không rảnh' }[got[0]]} để ${{ 看看: 'xem', 打扫: 'lau dọn' }[got[1]]} ${{ 这间空房吗: 'căn phòng trống này', 这个瓶子吗: 'cái chai này' }[got[2]]} à?`, `${{ 你有空: 'Do you', 你没空: 'Don’t you' }[got[0]]} have time to ${{ 看看: 'look at', 打扫: 'clean' }[got[1]]} ${{ 这间空房吗: 'this empty room', 这个瓶子吗: 'this bottle' }[got[2]]}?`, [
      V('Cô lao công dỗi: “Ai bảo tôi bận?” CÓ RẢNH là 有空, đọc yǒu kòng.', 'The cleaner is hurt. “Who says I am busy?” To HAVE TIME is 有空, yǒu kòng.'), V('Cô lau bóng tới mức cả căn phòng soi gương được. XEM là 看看.', 'She polishes until the whole room is a mirror. To LOOK is 看看.'), V('Cô dí mắt vào miệng chai: “Phòng hơi chật.” PHÒNG TRỐNG là 空房, đọc kōng fáng.', 'She looks into the bottle. “A bit small, this room.” An EMPTY ROOM is 空房, kōng fáng.')], got, ['你有空', '看看', '这间空房吗']) },
  { slots: [['请把', '别把'], ['窗户', '冰箱'], ['打开', '搬走']], want: ['请把', '窗户', '打开'], about: ['请', '把', '窗户', '打开'], line: lineOf('rv_s60_ask_open'), does: actB,
    say: V('Phòng bí quá! Bảo An An: XIN HÃY MỞ CỬA SỔ RA!', 'How stuffy it is! Tell An: PLEASE OPEN THE WINDOW!'), said: V('Gió mát ùa vào! Nhưng chìa khóa phòng đâu mất rồi?', 'In comes the fresh air! But where is the key to the room?'),
    gag: got => told(got.join(''), `${{ 请把: 'Xin hãy', 别把: 'Đừng' }[got[0]]} ${{ 打开: 'mở', 搬走: 'khiêng' }[got[2]]} ${{ 窗户: 'cửa sổ', 冰箱: 'tủ lạnh' }[got[1]]} ${{ 打开: 'ra', 搬走: 'đi' }[got[2]]}.`, `${{ 请把: 'Please', 别把: 'Don’t' }[got[0]]} ${{ 打开: 'open', 搬走: 'carry off' }[got[2]]} the ${{ 窗户: 'window', 冰箱: 'fridge' }[got[1]]}.`, [
      V('Ai nấy nín thở, mặt đỏ như quả cà chua. XIN HÃY là 请把.', 'Everybody holds their breath, red as tomatoes. PLEASE is 请把.'), V('Gió thì không có, nhưng Bát Giới tìm được cái bánh. CỬA SỔ là 窗户.', 'No air, but Pigsy finds a cake. A WINDOW is 窗户.'), V('An An vác khung cửa đi mất, để lại một cái lỗ. MỞ RA là 打开.', 'An walks off with the frame, and leaves a hole. To OPEN is 打开.')], got, ['请把', '窗户', '打开']) },
  { slots: [['钥匙', '大象'], ['在', '不在'], ['客厅里', '杯子里']], want: ['钥匙', '在', '客厅里'], about: ['钥匙', '在', '客厅'], line: lineOf('rv_s60_ask_key'), does: actB,
    say: V('An An tìm khắp nơi. Chỉ cho bạn ấy: CHÌA KHÓA Ở TRONG PHÒNG KHÁCH!', 'An looks everywhere. Tell her: THE KEY IS IN THE LIVING ROOM!'),
    gag: got => told(got.join(''), `${{ 钥匙: 'Chìa khóa', 大象: 'Con voi' }[got[0]]} ${{ 在: 'ở', 不在: 'không ở' }[got[1]]} trong ${{ 客厅里: 'phòng khách', 杯子里: 'cái cốc' }[got[2]]}.`, `${{ 钥匙: 'The key', 大象: 'The elephant' }[got[0]]} ${{ 在: 'is', 不在: 'is not' }[got[1]]} in the ${{ 客厅里: 'living room', 杯子里: 'cup' }[got[2]]}.`, [
      V('An An rón rén nhấc tấm thảm lên xem có cái vòi nào không. CHÌA KHÓA là 钥匙.', 'An lifts the carpet, and looks for a trunk. A KEY is 钥匙.'), V('An An lục tung mọi phòng khác, trừ đúng phòng đó. Ở là 在.', 'An turns every other room upside down, and leaves that one out. IS IN is 在.'), V('An An uống cạn cốc trà để tìm. PHÒNG KHÁCH là 客厅.', 'An drinks up the tea to have a look. The LIVING ROOM is 客厅.')], got, ['钥匙', '在', '客厅里']) },
];
const POSTS: Scene[] = [
  { strip: 'vttime', start: '她今天有□。', want: '空', signs: ['满', '空', '窗户'], line: 'rv_s60_post_time', words: ['空'], about: V('Cả ngày trong lịch của cô lao công để trống. Hôm nay cô ấy thế nào? Chữ này đọc kòng.', 'The cleaner’s whole day is blank. How is she today? This one is said kòng.'), said: V('Đúng: có RẢNH, yǒu kòng! Giờ nhìn vào căn phòng.', 'Right: she is FREE, yǒu kòng! Now look into the room.'),
    oops: { 满: ['vtcrowd', V('满 là đầy kín. Lịch của cô trắng tinh, có đầy đâu!', '满 is full. But her day is blank!')], 窗户: ['vtwind', V('窗户 là cửa sổ. Cô ấy có rảnh thì mới lau nó được!', '窗户 is a window. She can only clean it if she has the time!')] } },
  { strip: 'vtvoid', start: '这个房间是□的。', want: '空', signs: ['空', '满', '客厅'], line: 'rv_s60_post_void', words: [EMPTY], about: V('Bốn bức tường, một con nhện, không có gì khác. Vẫn chữ ấy, nhưng đọc kōng!', 'Four walls, one spider, and nothing else. The same character, but said kōng!'), said: V('Đúng: TRỐNG, kōng! Phòng trống thì giao cho cô lao công. Nhưng cửa còn khóa.', 'Right: EMPTY, kōng! The cleaner can have it. But the door is locked.'),
    oops: { 满: ['vtguest', V('满 là đầy. Trong đó chỉ có con nhện, đầy gì mà đầy!', '满 is full. One spider doesn’t fill a room!')], 客厅: ['vttelly', V('客厅 là phòng khách. Ở đây sofa không có, ti vi cũng không!', '客厅 is a living room. There is no sofa here, and no television!')] } },
  { strip: 'vtlock', start: '请给我房间的□。', want: '钥匙', signs: ['牌子', '窗', '钥匙'], line: 'rv_s60_post_key', words: ['钥匙'], about: V('Cánh cửa tím có lỗ khóa. Muốn vào thì phải xin cái gì?', 'A purple door with a keyhole. What do you ask for to get in?'), said: V('Đúng: CHÌA KHÓA! Còn câu cuối, về cả quán trọ.', 'Right: the KEY! One more, about the whole inn.'),
    oops: { 牌子: ['vtbrand', V('牌子 là thương hiệu. Dí cái nhãn áo vào ổ khóa, cửa vẫn đóng!', '牌子 is a brand. Hold a label to the lock, and it stays shut!')], 窗: ['vtsill', V('窗 là cửa sổ. Trèo vào bằng lối đó thì ngã mất!', '窗 is a window. Climb in that way, and you will fall!')] } },
  { strip: 'vtfull', start: '旅馆已经住□了。', want: '满', signs: ['空', '满', '定'], line: 'rv_s60_post_full', words: ['满'], about: V('Cửa sổ nào cũng sáng đèn, cũng có người, bên ngoài còn xếp hàng. Quán trọ thế nào rồi?', 'A light and a face in every window, and a queue outside. How is the inn?'), said: V('', ''),
    oops: { 空: ['vtvoid', V('空 đọc kōng là trống không. Ở đây cửa sổ nào cũng có người ló đầu ra!', '空, kōng, is empty. But somebody looks out of every window!')], 定: ['vtmeet', V('定 là định ngày, định giờ. Câu này nói trong quán hết chỗ rồi!', '定 is to fix a day or a time. This is about an inn with no room left!')] } },
];

const TWO: Record<string, Step> = {
  rv_s60b_intro: yard(halves(tell({
    who: 'villager', name: () => HOST, line: () => 'rv_s60_free', next: 'rv_s60b_teach1', watch: ROOM,
    enter: () => { fresh(); show('vtvoid', -2.8, -4.2, .92); host(-.2, -2.6, { r: -.3, mood: 'wave' }); an(1.5, -2.4, { r: -.4 }); show('vtlock', 4.3, -4.5, .62); place(4.9, .7); },
    text: () => V('Hai chữ 空 trong một câu! 有空 đọc kòng là rảnh, 空房间 đọc kōng là phòng trống.', 'Two 空 in one sentence! In 有空 it is kòng, free time. In 空房间 it is kōng, empty.'),
  })), .4),
  rv_s60b_teach1: yard(teach({
    who: 'sandy', next: 'rv_s60b_signs',
    list: [
      { ch: '窗', word: '窗', only: PARTS.窗, say: V('穴 cái lỗ trên tường ở trên. Viết khung chấn song: 窗, CỬA SỔ. 窗边 là bên cửa sổ!', '穴, a hole in the wall, is on top. Write the frame: 窗, a WINDOW. 窗边 is by the window!'), does: alone('vtsill') },
      { ch: '户', word: '窗户', say: V('户 là cánh cửa một bên. 窗 + 户: CỬA SỔ, từ hay nói nhất!', '户 is a door with one leaf. 窗 + 户: a WINDOW, the word you hear most!'), does: alone('vtwind') },
      { ch: '客', word: '客厅', say: V('宀 mái nhà + 各 mỗi người: 客, khách. 客 + 厅: PHÒNG KHÁCH!', '宀, a roof + 各, each one: 客, a guest. 客 + 厅: the LIVING ROOM!'), does: alone('vttelly') },
      { ch: '钥', word: '钥匙', only: PARTS.钥, say: V('钅 kim loại ở bên trái. Viết 月: 钥. 钥 + 匙: CHÌA KHÓA!', '钅, metal, is on the left. Write 月: 钥. 钥 + 匙: a KEY!'), does: alone('vtoffice') },
    ],
    after: V('大厅 là sảnh khách sạn, 客厅 là phòng khách ở nhà!', 'A 大厅 is in a hotel, and a 客厅 is in a home!'),
  }), .4),
  rv_s60b_signs: yard(impostor({
    who: 'sandy', words: ['窗', '窗户', '客厅', '钥匙', '大厅', '入住', '牌子'], next: 'rv_s60b_hear1',
    say: V('Gió lùa qua cửa sổ, thổi lộn mấy tấm biển. Tấm nào sai chỗ?', 'The wind came in, and mixed up the signs. Which one is wrong?'),
    after: V('Biển ngay ngắn. Trong phòng có tiếng nói chuyện!', 'The signs hang straight. And there are voices in the rooms!'),
    rounds: [
      { said: V('Đúng! Vật bằng vàng nằm trên bàn: 钥匙. Thêm lượt nữa.', 'Right! The golden thing on the desk: 钥匙. Once more.'), stands: [
        { hz: '窗户', under: thing('vtwind', .9), no: V('Hai cánh mở toang, gió lùa vào: 窗户 đúng rồi.', 'Wide open, and the wind comes in: 窗户 is right.'), words: ['窗户'] },
        { hz: '大厅', under: thing('vtoffice', .9), lies: true, truth: '钥匙', words: ['大厅', '钥匙'] },
        { hz: '入住', under: thing('vtcheckin', .9), no: V('Kéo vali tới quầy: 入住 đúng rồi.', 'To the desk with a case: 入住 is right.'), words: ['入住'] },
      ] },
      { said: V('Đúng! Sofa và ti vi: 客厅. Lượt cuối.', 'Right! A sofa and a television: 客厅. Last one.'), stands: [
        { hz: '入住', under: thing('vttelly', .9), lies: true, truth: '客厅', words: ['入住', '客厅'] },
        { hz: '钥匙', under: thing('vtoffice', .9), no: V('Bỏ quên trên bàn làm việc: 钥匙 đúng rồi.', 'Left on the desk at work: 钥匙 is right.'), words: ['钥匙'] },
        { hz: '牌子', under: thing('vtbrand', .9), no: V('Ba cái nhãn áo: 牌子 đúng rồi.', 'Three labels on three shirts: 牌子 is right.'), words: ['牌子'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '窗', under: thing('vtsill', .9), no: V('Ngồi đọc sách ở 窗边: 窗 đúng rồi.', 'A reader at the 窗边: 窗 is right.'), words: ['窗'] },
        { hz: '客厅', under: thing('vttelly', .9), no: V('Bố ngồi sofa xem ti vi: 客厅 đúng rồi.', 'Dad on the sofa, with the television: 客厅 is right.'), words: ['客厅'] },
        { hz: '牌子', under: thing('vtwind', .9), lies: true, truth: '窗户', words: ['牌子', '窗户'] },
      ] },
    ],
  }), .4),
  rv_s60b_hear1: yard(heard(AN, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s60b_ink1', name: () => AN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('An An áp tai vào từng cánh cửa rồi kể lại. Nghe rồi tới đúng hình!', 'An puts her ear to every door, and tells you. Listen, and go to the right picture!'),
    after: V('Tai thính thật! Bốn phòng, bốn câu.', 'What good ears! Four rooms, four sentences.'),
  })), .4),
  rv_s60b_ink1: yard(mend({
    who: 'tripitaka', words: ['窗', '窗户', '客厅', '钥匙'], trace: true, hide: true, next: 'rv_s60b_teach2',
    get only() { return { 窗: PARTS.窗, 钥: PARTS.钥 }; },
    holes: [
      { hz: '窗边', at: 0, caption: V('bên cửa sổ', 'by the window'), line: '窗' },
      { hz: '窗户', at: 1, caption: V('cửa sổ', 'a window'), line: '窗户' },
      { hz: '客厅', at: 0, caption: V('phòng khách', 'a living room'), line: '客厅' },
      { hz: '钥匙', at: 0, caption: V('chìa khóa', 'a key'), line: '钥匙' },
    ],
    say: i => [V('Nắng làm phai bảng tên phòng! “Bên CỬA SỔ”: chữ đầu, 窗.', 'The sun has bleached the labels! “By the WINDOW”: the first character, 窗.'), V('“CỬA SỔ”: chữ cuối, 户.', '“A WINDOW”: the last character, 户.'), V('“PHÒNG KHÁCH”: chữ đầu, 客.', '“A LIVING ROOM”: the first character, 客.'), V('“CHÌA KHÓA”: chữ đầu, 钥.', '“A KEY”: the first character, 钥.')][i],
    after: V('Bảng tên đẹp rồi. Còn một chữ có tới hai cách đọc!', 'The labels are fine again. And one character can be read in two ways!'),
  }), .4),
  rv_s60b_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s60b_read',
    list: [
      { ch: '空', word: '空', say: V('穴 cái lỗ + 工 công việc. Đọc kòng, thanh 4: một chỗ trống trong ngày. 有空 là RẢNH!', '穴, a hole + 工, work. Said kòng, with the fourth tone: a gap in your day. 有空 is to be FREE!'), does: alone('vttea') },
      { ch: '空', word: EMPTY, say: V('Vẫn chữ ấy, viết thêm lần nữa. Đọc kōng, thanh 1: bên trong không có gì, RỖNG!', 'The same character once more. Said kōng, with the first tone: nothing inside, EMPTY!'), does: alone('vtbottle') },
      { ch: '满', word: '满', only: PARTS.满, say: V('氵 nước ở bên trái. Viết bên phải: 满, nước tới miệng, ĐẦY. Ngược với 空 kōng!', '氵, water, is on the left. Write the right side: 满, up to the brim, FULL. The opposite of 空, kōng!'), does: alone('vtcrowd') },
    ],
    after: V('有空 là yǒu kòng, 空瓶子 là kōng píngzi. Nghe cái dấu!', '有空 is yǒu kòng, and 空瓶子 is kōng píngzi. Listen for the tone!'),
  }), .4),
  rv_s60b_read: yard(readTo({
    who: 'sandy', name: V('Giấy trên cửa phòng', 'Notes on the doors'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['满', '空', EMPTY], row: VACANT, next: 'rv_s60b_hear2',
    say: V('Ba mẩu giấy rơi khỏi cửa phòng. Đọc từng mẩu: nó thuộc về hình nào?', 'Three notes fell off the doors. Read each one: which picture does it belong to?'),
    after: V('Hai chữ 空 về hai chỗ khác nhau!', 'Two 空, and two different places!'),
    notices: [
      { line: 'rv_s60_crowd', words: ['满'], need: 'crowd', meant: LINE_B.crowd, said: V('Đúng: toa tàu chật cứng! Mẩu tiếp theo.', 'Right: the train with no room left! Next note.') },
      { line: 'rv_s60_tea', words: ['空'], need: 'tea', meant: LINE_B.tea, said: V('Đúng: cột lịch để trống! Còn một mẩu.', 'Right: the free column in the diary! One left.') },
      { line: 'rv_s60_bottle', words: [EMPTY], need: 'bottle', meant: LINE_B.bottle, said: V('', '') },
    ],
  }), .4),
  rv_s60b_hear2: yard(heard(HOST, hearFour({
    row: VACANT, calls: VACANT_CALLS, next: 'rv_s60b_say', name: () => HOST, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Chủ quán đọc lại, giờ chỉ còn cái dấu để phân biệt kōng với kòng. Nghe rồi tới đúng hình!', 'The innkeeper says them aloud, and only the tone tells kōng from kòng. Listen, and go to the right picture!'),
    after: V('kōng ra kōng, kòng ra kòng!', 'kōng is kōng, and kòng is kòng!'),
  })), .4),
  rv_s60b_say: yard(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['你', '有', '空', '看', '这', '间', EMPTY, '请', '把', '窗户', '打开', '钥匙', '在', '客厅'], whole: true, next: 'rv_s60b_ink2',
    after: V('An An reo lên: chìa khóa nằm dưới gối sofa!', 'An cheers: it was under a cushion on the sofa!'), rounds: ASKS_B,
  })), .4),
  rv_s60b_ink2: yard(mend({
    who: 'tripitaka', words: ['空', EMPTY, '满'], hide: true, next: 'rv_s60b_post',
    get only() { return { 满: PARTS.满 }; },
    holes: [
      { hz: '有空', at: 1, caption: V('rảnh (kòng)', 'to be free (kòng)'), line: '空' },
      { hz: '空瓶子', at: 0, caption: V('chai rỗng (kōng)', 'an empty bottle (kōng)'), line: EMPTY },
      { hz: '站满', at: 1, caption: V('đứng kín chỗ', 'packed'), line: '满' },
    ],
    say: i => [V('Viết giấy dán cửa, từ trí nhớ! “RẢNH”, yǒu kòng: chữ cuối, 空.', 'Write the notes for the doors, from memory! “To be FREE”, yǒu kòng: the last character, 空.'), V('“Chai RỖNG”, kōng píngzi: chữ đầu, vẫn là 空.', '“An EMPTY bottle”, kōng píngzi: the first character, 空 again.'), V('“Đứng KÍN chỗ”: chữ cuối, 满.', '“PACKED”: the last character, 满.')][i],
    after: V('Giấy dán xong. Giờ hỏi: ai rảnh, và phòng nào trống?', 'The notes are up. So who is free, and which room is empty?'),
  }), .4),
  rv_s60b_post: yard(finishing(POSTS, {
    who: 'sandy', name: () => V('Giao phòng trống', 'Hand out the empty room'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['空', EMPTY, '钥匙', '满'], next: 'rv_s60b_pig', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Cô lao công có rảnh nhận chìa khóa của căn phòng trống. Tách một tiếng, cửa mở!', 'The cleaner who is free gets the key to the room that is empty. Click, and the door opens!'),
  }), .4),
  rv_s60b_pig: yard(readable(lies({
    words: ['空', EMPTY, '满', '钥匙'], next: 'rv_s60b_end',
    say: V('Lượt hai: Bát Giới dẫn khách xem phòng. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy shows the rooms. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới nằm thử giường nào cũng khen, rồi ngủ quên.', 'Pigsy tries every bed, likes them all, and falls asleep.'),
    rounds: [
      { line: lineOf('rv_s60_bottle'), honest: true, words: [EMPTY], no: V('Trên bàn có cái chai, bên trong chẳng còn gì: 空瓶子 là đúng!', 'A bottle on the table, with nothing in it: 空瓶子 is true!'), scene: () => show('vtbottle', 1.4, .1, .95) },
      { line: lineOf('rv_s60_tea'), honest: false, words: ['空'], no: V('Bố đang mải xem bóng đá, có ai rủ uống trà lúc 有空 đâu!', 'Dad is watching football, and nobody asks who has 空 for tea!'), scene: () => show('vttelly', 1.4, .1, .95) },
      { line: lineOf('rv_s60_crowd'), honest: true, words: ['满'], no: V('Toa tàu người đứng sát người: 站满了人 là đúng!', 'People stand shoulder to shoulder: 站满了人 is true!'), scene: () => show('vtcrowd', 1.4, .1, .95) },
      { line: lineOf('rv_s60_desk'), honest: false, words: ['钥匙'], no: V('Đây là ghế, sách và khung cửa sổ, không có 钥匙 nào!', 'That is a chair, a book and a window, and there is no 钥匙!'), scene: () => show('vtsill', 1.4, .1, .95) },
    ],
  })), .4),
  rv_s60b_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s60c_intro', watch: () => ROOM, card: () => wonCard(INN_B, g),
    enter: () => { show('vtopened', -2.8, -4, .95); host(-.2, -2.7, { r: .2, mood: 'cheer' }); an(1.6, -2.5, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...INN_B); sfx.win(); },
    say: V('Phòng mở rồi! Bên trong có một người khách bằng giấy và một cái bàn chẳng của ai. Nghỉ ở đây hay đi tiếp?', 'The room is open! In it are a paper tenant, and a table that is nobody’s. Rest here, or go on?'),
  }, .4),
};

// ---- Chapter 60C: A tenant made of paper ------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  moved: one(0, 'vtmoved', 'Khuân thùng vào nhà, đèn trong nhà đã sáng: 租了一套房子.', 'Boxes on their way in, and the lights are on: 租了一套房子.', .9),
  fixer: one(1, 'vtfixer', 'Bác tóc bạc cầm cờ lê sửa vòi nước: 房东帮我修东西.', 'A grey-haired man fixes the tap with a spanner: 房东帮我修东西.', .9),
  spare: spare(2),
  flat: one(3, 'vtflat', 'Nhà để trống, cổng treo tấm biển có chìa khóa: 有房子出租.', 'A dark house, and a sign with a key at the gate: 有房子出租.', .9),
};
const LINE_C = {
  flat: V('学校附近有房子出租: gần trường có nhà CHO THUÊ.', '学校附近有房子出租: there is a house FOR RENT.'),
  moved: V('我在学校附近租了一套房子: tôi THUÊ một căn nhà gần trường.', '我在学校附近租了一套房子: I RENTED a flat near the school.'),
  fixer: V('我的房东人很好，经常帮我修东西: CHỦ NHÀ tốt bụng hay sửa đồ giúp.', '我的房东人很好，经常帮我修东西: my LANDLORD fixes things.'),
  due: V('这个月该交房租了: tới hạn trả TIỀN THUÊ NHÀ.', '这个月该交房租了: the RENT is due.'),
  newset: V('我们昨天买了几件新家具: mới mua vài món ĐỒ NỘI THẤT.', '我们昨天买了几件新家具: we bought new FURNITURE.'),
  sorry: V('不好意思，又来麻烦你了: xin lỗi, lại LÀM PHIỀN bạn rồi.', '不好意思，又来麻烦你了: sorry to BOTHER you again.'),
};
const CALLS_C: Call[] = [
  { need: 'flat', words: ['出租'], short: 'rv_s60_flat', full: 'rv_s60_flat_not', meant: LINE_C.flat },
  { need: 'fixer', words: ['房东'], short: 'rv_s60_fixer', full: 'rv_s60_fixer_not', meant: LINE_C.fixer },
  { need: 'moved', words: ['租'], short: 'rv_s60_moved', full: 'rv_s60_moved_not', meant: LINE_C.moved },
];
const LEASE: Row = {
  spare: spare(0),
  newset: one(1, 'vtnewset', 'Sofa, tủ, bàn ghế mới tinh, lấp lánh: 几件新家具.', 'A sofa, a cupboard, a table, all shiny and new: 几件新家具.', .9),
  due: one(2, 'vtdue', 'Tờ lịch mùng 1, tiền xếp chồng, bên trên là ngôi nhà: 该交房租了.', 'The first of the month, a pile of money, and a house above it: 该交房租了.', .9),
  sorry: one(3, 'vtsorry', 'Lại gõ cửa lần nữa, mồ hôi rơi: 又来麻烦你了.', 'At the door once more, with a drop of sweat: 又来麻烦你了.', .9),
};
const LEASE_CALLS: Call[] = [
  { need: 'newset', words: ['家具'], short: 'rv_s60_sofa', full: 'rv_s60_sofa_not', meant: LINE_C.newset },
  { need: 'sorry', words: ['麻烦'], short: 'rv_s60_sorry', full: 'rv_s60_sorry_not', meant: LINE_C.sorry },
  { need: 'due', words: ['房租'], short: 'rv_s60_due', full: 'rv_s60_due_not', meant: LINE_C.due },
];

let turnC = 0;
const askC = (): void => { (turnC === 1 ? an : host)(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['vtflat', 'vtdue', 'vtqdesk'] as const)[turnC] ?? 'vtqdesk', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['vtflat', 'vtdue', 'vtldesk'], 'vtguest');
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['这套房子', '这只小猫'], ['出租', '睡觉'], ['吗', '了']], want: ['这套房子', '出租', '吗'], about: ['这', '房子', '出租', '吗'], line: lineOf('rv_s60_ask_let'), does: actC,
    say: V('Người thuê bằng giấy hỏi đường. Hỏi giúp: CĂN NHÀ NÀY CÓ CHO THUÊ KHÔNG?', 'The paper tenant is looking for a home. Ask: IS THIS FLAT FOR RENT?'), said: V('Cho thuê chứ! Nhưng mà hôm nay đã mùng một rồi...', 'It is! But today is the first of the month...'),
    gag: got => told(got.join(''), `${{ 这套房子: 'Căn nhà này', 这只小猫: 'Con mèo con này' }[got[0]]} ${{ 出租: 'cho thuê', 睡觉: 'đi ngủ' }[got[1]]} ${{ 吗: 'à?', 了: 'rồi.' }[got[2]]}`, `${{ 吗: 'Is', 了: 'Look,' }[got[2]]} ${{ 这套房子: 'this flat', 这只小猫: 'this kitten' }[got[0]]} ${{ 吗: '', 了: 'is ' }[got[2]]}${{ 出租: 'for rent', 睡觉: 'asleep' }[got[1]]}${{ 吗: '?', 了: ' now.' }[got[2]]}`, [
      V('Con mèo đưa bảng giá: một ngày ba con cá. CĂN NHÀ NÀY là 这套房子.', 'The kitten shows its price list: three fish a day. THIS FLAT is 这套房子.'), V('Mọi người đi nhón chân, sợ đánh thức cái mái nhà. CHO THUÊ là 出租.', 'Everybody walks on tiptoe, not to wake the roof. FOR RENT is 出租.'), V('Bạn trả lời luôn rồi còn đâu, chủ nhà chẳng biết nói gì! Câu hỏi cần 吗.', 'You have answered it yourself, and the landlord has nothing to say! A question needs 吗.')], got, ['这套房子', '出租', '吗']) },
  { slots: [['我们', '月亮'], ['该交', '不用交'], ['房租了', '作业了']], want: ['我们', '该交', '房租了'], about: ['我们', '该', '交', '房租'], line: lineOf('rv_s60_ask_pay'), does: actC,
    say: V('Mùng một rồi! Nhắc cả nhà: CHÚNG TA TỚI HẠN TRẢ TIỀN THUÊ NHÀ RỒI!', 'It is the first! Tell everybody: IT IS TIME FOR US TO PAY THE RENT!'), said: V('Tiền trả xong! Giờ thì tới cái bàn chắn giữa phòng.', 'The rent is paid! That leaves the table in the middle of the room.'),
    gag: got => told(got.join(''), `${{ 我们: 'Chúng ta', 月亮: 'Mặt trăng' }[got[0]]} ${{ 该交: 'tới hạn', 不用交: 'không cần' }[got[1]]} ${{ 房租了: 'trả tiền thuê nhà', 作业了: 'nộp bài tập' }[got[2]]} ${{ 该交: 'rồi', 不用交: 'nữa' }[got[1]]}.`, `${{ 我们: 'We', 月亮: 'The moon' }[got[0]]} ${{ 该交: 'should now', 不用交: 'needn’t' }[got[1]]} ${{ 房租了: 'pay the rent', 作业了: 'hand in the homework' }[got[2]]}.`, [
      V('Mặt trăng gửi xuống một bao bụi sao, chủ nhà không nhận. CHÚNG TA là 我们.', 'The moon sends a bag of stardust, and the landlord won’t take it. WE is 我们.'), V('Chủ nhà ngồi xuống bậc cửa, khóc như mưa. TỚI HẠN TRẢ là 该交.', 'The landlord sits down on the step, and weeps. It is TIME TO PAY: 该交.'), V('Chủ nhà chấm điểm: “Bảy trên mười, nhưng vẫn thiếu tiền!” TIỀN THUÊ NHÀ là 房租.', 'The landlord marks it. “Seven out of ten, and where is my money?” The RENT is 房租.')], got, ['我们', '该交', '房租了']) },
  { slots: [['麻烦你', '别帮他'], ['搬一下', '吃一点儿'], ['家具', '苹果']], want: ['麻烦你', '搬一下', '家具'], about: ['麻烦', '你', '搬', '一下', '家具'], line: lineOf('rv_s60_ask_lift'), does: actC,
    say: V('Cái bàn nặng quá! Nhờ Sa Tăng: PHIỀN BẠN KHIÊNG GIÚP ĐỒ ĐẠC MỘT CHÚT!', 'What a heavy table! Ask Sandy: MAY I TROUBLE YOU TO MOVE THE FURNITURE?'),
    gag: got => told(got.join(''), `${{ 麻烦你: 'Phiền bạn', 别帮他: 'Đừng giúp anh ấy' }[got[0]]} ${{ 搬一下: 'khiêng', 吃一点儿: 'ăn' }[got[1]]} ${{ 家具: 'đồ đạc', 苹果: 'quả táo' }[got[2]]} một chút.`, `${{ 麻烦你: 'May I trouble you to', 别帮他: 'Don’t help him' }[got[0]]} ${{ 搬一下: 'move', 吃一点儿: 'eat' }[got[1]]} ${{ 家具: 'the furniture', 苹果: 'the apples' }[got[2]]} a bit.`, [
      V('Sa Tăng khoanh tay, huýt sáo nhìn trời. PHIỀN BẠN là 麻烦你.', 'Sandy folds his arms, and whistles at the sky. MAY I TROUBLE YOU is 麻烦你.'), V('Bát Giới gặm một góc bàn: “Hơi khô.” KHIÊNG là 搬.', 'Pigsy bites a corner off the table. “A bit dry.” To MOVE it is 搬.'), V('Sa Tăng bê một quả táo bằng cả hai tay, rất cẩn thận. ĐỒ ĐẠC là 家具.', 'Sandy carries one apple, in both hands, with great care. FURNITURE is 家具.')], got, ['麻烦你', '搬一下', '家具']) },
];

type Own = 'mybed' | 'couch' | 'fridge' | 'desk';
const THINGS: Spot<Own>[] = [
  { k: 'couch', x: -4.2, open: 'vtqcouch', full: 'vtlcouch', is: V('Đây là cái ghế dài có hai tay vịn.', 'This is the long seat with two arms.') },
  { k: 'desk', x: -1.4, open: 'vtqdesk', full: 'vtldesk', is: V('Đây là món đồ có bốn chân, bên trên trống trơn.', 'This has four legs, and nothing on top.') },
  { k: 'fridge', x: 1.4, open: 'vtqfridge', full: 'vtlfridge', is: V('Đây là cái tủ cao, có hai cánh, bên trong lạnh.', 'This is tall, has two doors, and is cold inside.') },
  { k: 'mybed', x: 4.2, open: 'vtqmybed', full: 'vtlmybed', is: V('Đây là chỗ để nằm ngủ, có một cái gối.', 'This is where you sleep, with one pillow.') },
];
const TERMS: Told<Own>[] = [
  { need: 'mybed', key: 'rv_s60_own_bed', words: ['房东'], meant: V('床是房东的，不能带走: giường của CHỦ NHÀ, để lại.', '床是房东的，不能带走: the bed is the LANDLORD’s, so it stays.'), said: V('Gắn hình ngôi nhà lên giường! Đọc điều tiếp theo.', 'The bed gets a tag with a house! On to the next line.') },
  { need: 'couch', key: 'rv_s60_own_couch', words: ['租'], meant: V('沙发是租房子的人买的，别动: sofa của người THUÊ nhà, đừng đụng.', '沙发是租房子的人买的，别动: the one who RENTS the flat bought the sofa.'), said: V('Người thuê bằng giấy ngồi phịch xuống, cười tươi! Nghe tiếp.', 'Down sits the paper tenant, all smiles! Listen on.') },
  { need: 'fridge', key: 'rv_s60_own_fridge', words: ['麻烦', '房东'], meant: V('冰箱坏了，真麻烦，请房东来修吧: tủ lạnh hỏng, PHIỀN thật, gọi CHỦ NHÀ.', '冰箱坏了，真麻烦，请房东来修吧: a broken fridge, what TROUBLE, call the LANDLORD.'), said: V('Cờ lê đã sẵn sàng! Vậy chỉ còn một món.', 'The spanner is ready! That leaves one thing.') },
  { need: 'desk', key: 'rv_s60_own_table', words: ['家具'], meant: V('家具都有人要，只有桌子没人要: ĐỒ ĐẠC đều có chủ, trừ cái bàn.', '家具都有人要，只有桌子没人要: all the FURNITURE is wanted, except the table.'), said: V('', '') },
];

const THREE: Record<string, Step> = {
  rv_s60c_intro: yard(halves(tell({
    who: 'villager', name: () => AN, line: () => 'rv_s60_whose', next: 'rv_s60c_teach1', watch: ROOM,
    enter: () => { fresh(); show('vtqdesk', -2.8, -4.2, .95); host(-.1, -2.6, { r: -.4 }); an(1.6, -2.4, { r: -.4, mood: 'wave' }); show('vtnewset', 4.4, -4.5, .55); place(4.9, .7); },
    text: () => V('Dưới gầm bàn có tiếng lục đục! Nhưng đồ của người ta thì phải hỏi rồi mới khiêng.', 'Something rumbles under the table! But ask whose it is, before you lift it.'),
  })), .5),
  rv_s60c_teach1: yard(teach({
    who: 'sandy', next: 'rv_s60c_signs',
    list: [
      { ch: '出', word: '出租', say: V('Mầm cây chui lên khỏi mặt đất: 出, ra. 出 + 租: đưa nhà ra CHO THUÊ!', 'A shoot comes out of the ground: 出, out. 出 + 租: to let a place, FOR RENT!'), does: alone('vtflat') },
      { ch: '租', word: '租', only: PARTS.租, say: V('禾 thóc lúa ở bên trái. Viết 且: 租, THUÊ. Ngày xưa người ta trả bằng thóc!', '禾, grain, is on the left. Write 且: 租, to RENT. People once paid in grain!'), does: alone('vtmoved') },
      { ch: '东', word: '房东', say: V('东 là phía đông. Ngày xưa chủ ngồi phía đông, khách ngồi phía tây. 房 + 东: CHỦ NHÀ!', '东 is the east. Long ago the host sat in the east, and the guest in the west. 房 + 东: the LANDLORD!'), does: alone('vtfixer') },
    ],
    after: V('房东 thì 出租, còn người thuê thì 租!', 'The 房东 does the 出租, and the tenant does the 租!'),
  }), .5),
  rv_s60c_signs: yard(impostor({
    who: 'sandy', words: ['出租', '租', '房东', '客厅', '窗户', '钥匙', '牌子', '大厅'], next: 'rv_s60c_hear1',
    say: V('Khiêng đồ va vào tường, rơi mấy tấm biển. Tấm nào sai chỗ?', 'Somebody bumped the wall with a sofa, and the signs came down. Which one is wrong?'),
    after: V('Biển lên tường. Nghe xem ai đang gọi điện!', 'The signs are up. Now listen, somebody is on the phone!'),
    rounds: [
      { said: V('Đúng! Bác tóc bạc sửa vòi nước: 房东. Thêm lượt nữa.', 'Right! The grey-haired man at the tap: 房东. Once more.'), stands: [
        { hz: '出租', under: thing('vtflat', .9), no: V('Nhà trống, treo tấm biển có chìa khóa: 出租 đúng rồi.', 'A dark house, and a sign with a key: 出租 is right.'), words: ['出租'] },
        { hz: '客厅', under: thing('vtfixer', .9), lies: true, truth: '房东', words: ['客厅', '房东'] },
        { hz: '窗户', under: thing('vtwind', .9), no: V('Hai cánh mở toang: 窗户 đúng rồi.', 'Both sides wide open: 窗户 is right.'), words: ['窗户'] },
      ] },
      { said: V('Đúng! Khuân thùng vào nhà mới: 租. Lượt cuối.', 'Right! Boxes on their way into a new home: 租. Last one.'), stands: [
        { hz: '钥匙', under: thing('vtmoved', .9), lies: true, truth: '租', words: ['钥匙', '租'] },
        { hz: '房东', under: thing('vtfixer', .9), no: V('Người sửa đồ giúp bạn: 房东 đúng rồi.', 'The one who fixes your things: 房东 is right.'), words: ['房东'] },
        { hz: '牌子', under: thing('vtbrand', .9), no: V('Ba cái nhãn áo: 牌子 đúng rồi.', 'Three labels on three shirts: 牌子 is right.'), words: ['牌子'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '租', under: thing('vtmoved', .9), no: V('Có người dọn vào ở: 租 đúng rồi.', 'Somebody moves in: 租 is right.'), words: ['租'] },
        { hz: '大厅', under: thing('vtflat', .9), lies: true, truth: '出租', words: ['大厅', '出租'] },
        { hz: '钥匙', under: thing('vtoffice', .9), no: V('Bỏ quên trên bàn: 钥匙 đúng rồi.', 'Left on the desk: 钥匙 is right.'), words: ['钥匙'] },
      ] },
    ],
  }), .5),
  rv_s60c_hear1: yard(heard(PHONE, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s60c_ink1', name: () => PHONE, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người thuê bằng giấy gọi điện khoe khắp nơi. Nghe rồi tới đúng hình!', 'The paper tenant phones everybody with the news. Listen, and go to the right picture!'),
    after: V('Cúp máy rồi. Bạn nghe không sót câu nào!', 'They have hung up, and you caught every word!'),
  })), .5),
  rv_s60c_ink1: yard(mend({
    who: 'tripitaka', words: ['出租', '租', '房东'], trace: true, hide: true, next: 'rv_s60c_teach2',
    get only() { return { 租: PARTS.租 }; },
    holes: [
      { hz: '出租', at: 0, caption: V('cho thuê', 'for rent'), line: '出租' },
      { hz: '租房子', at: 0, caption: V('thuê nhà', 'to rent a flat'), line: '租' },
      { hz: '房东', at: 1, caption: V('chủ nhà', 'a landlord'), line: '房东' },
    ],
    say: i => [V('Hợp đồng bị cái ô nhỏ nước vào! “CHO THUÊ”: chữ đầu, 出.', 'The umbrella has dripped on the agreement! “FOR RENT”: the first character, 出.'), V('“THUÊ nhà”: chữ đầu, 租.', '“To RENT a flat”: the first character, 租.'), V('“CHỦ NHÀ”: chữ cuối, 东.', '“The LANDLORD”: the last character, 东.')][i],
    after: V('Trang đầu xong rồi. Trang sau nói về tiền và đồ đạc!', 'That was page one. The next page is about money and furniture!'),
  }), .5),
  rv_s60c_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s60c_read',
    list: [
      { ch: '房', word: '房租', only: PARTS.房, say: V('户 cánh cửa ở trên. Viết 方: 房, căn nhà. 房 + 租: TIỀN THUÊ NHÀ!', '户, a door, is on top. Write 方: 房, a house. 房 + 租: the RENT!'), does: alone('vtdue') },
      { ch: '具', word: '家具', say: V('Hai tay nâng một vật: 具, đồ dùng. 家 nhà + 具: ĐỒ NỘI THẤT!', 'Two hands hold a thing up: 具, a tool. 家, home + 具: FURNITURE!'), does: alone('vtnewset') },
      { ch: '烦', word: '麻烦', only: PARTS.烦, say: V('火 lửa ở bên trái. Viết 页 cái đầu: 烦, nóng đầu. 麻 + 烦: PHIỀN PHỨC!', '火, fire, is on the left. Write 页, a head: 烦, a hot head. 麻 + 烦: TROUBLE!'), does: alone('vtsorry') },
    ],
    after: V('麻烦你 là câu nhờ vả rất lịch sự: phiền bạn giúp nhé!', '麻烦你 is a polite way to ask a favour: may I trouble you!'),
  }), .5),
  rv_s60c_read: yard(readTo({
    who: 'sandy', name: V('Giấy kẹp trong hợp đồng', 'Slips in the agreement'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Kẹp ở đây', 'Clip it here'), words: ['麻烦', '房租', '家具'], row: LEASE, next: 'rv_s60c_hear2',
    say: V('Ba mẩu giấy rơi khỏi hợp đồng. Đọc từng mẩu: nó thuộc về hình nào?', 'Three slips fell out of the agreement. Read each one: which picture does it belong to?'),
    after: V('Hợp đồng đủ trang rồi!', 'Every page of the agreement is there!'),
    notices: [
      { line: 'rv_s60_sorry', words: ['麻烦'], need: 'sorry', meant: LINE_C.sorry, said: V('Đúng: lại gõ cửa lần nữa! Mẩu tiếp theo.', 'Right: at the door once more! Next slip.') },
      { line: 'rv_s60_due', words: ['房租'], need: 'due', meant: LINE_C.due, said: V('Đúng: mùng một và chồng tiền! Còn một mẩu.', 'Right: the first of the month, and the money! One left.') },
      { line: 'rv_s60_sofa', words: ['家具'], need: 'newset', meant: LINE_C.newset, said: V('', '') },
    ],
  }), .5),
  rv_s60c_hear2: yard(heard(HOST, hearFour({
    row: LEASE, calls: LEASE_CALLS, next: 'rv_s60c_say', name: () => HOST, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Chủ quán đọc to cho người thuê nghe. Nghe rồi tới đúng hình!', 'The innkeeper reads them out to the tenant. Listen, and go to the right picture!'),
    after: V('Nghe rõ, ký luôn!', 'Heard, understood, and signed!'),
  })), .5),
  rv_s60c_say: yard(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['这', '房子', '出租', '吗', '我们', '该', '交', '房租', '麻烦', '你', '搬', '一下', '家具'], whole: true, next: 'rv_s60c_ink2',
    after: V('Sa Tăng xắn tay áo. Nhưng khiêng món nào?', 'Sandy rolls up his sleeves. But which piece is it?'), rounds: ASKS_C,
  })), .5),
  rv_s60c_ink2: yard(mend({
    who: 'tripitaka', words: ['房租', '家具', '麻烦'], hide: true, next: 'rv_s60c_flat',
    get only() { return { 房: PARTS.房, 租: PARTS.租, 家: PARTS.家, 麻: PARTS.麻, 烦: PARTS.烦 }; },
    holes: [
      { hz: '房租', at: [0, 1], caption: V('tiền thuê nhà', 'the rent'), line: '房租' },
      { hz: '家具', at: [0, 1], caption: V('đồ nội thất', 'furniture'), line: '家具' },
      { hz: '麻烦', at: [0, 1], caption: V('làm phiền', 'trouble'), line: '麻烦' },
    ],
    say: i => [V('Chép lại hợp đồng, từ trí nhớ! “TIỀN THUÊ NHÀ”: 房, rồi 租.', 'Copy the agreement, from memory! “The RENT”: 房, then 租.'), V('“ĐỒ NỘI THẤT”: 家, rồi 具.', '“FURNITURE”: 家, then 具.'), V('“LÀM PHIỀN”: 麻, rồi 烦.', '“TROUBLE”: 麻, then 烦.')][i],
    after: V('Chữ rõ ràng rồi. Giờ đọc xem món nào của ai!', 'All clear now. So let’s hear whose things are whose!'),
  }), .5),
  rv_s60c_flat: yard(heard(HOST, filling(THINGS, TERMS, {
    label: V('Nghe rồi chọn đúng món', 'Listen and choose the thing'), words: ['房东', '租', '麻烦', '家具'], next: 'rv_s60c_pig', button: V('Món này', 'This thing'), slip: 'vtguest',
    say: V('Chủ quán đọc hợp đồng. Nghe rồi tới đúng món, đừng khiêng nhầm đồ của người ta!', 'The innkeeper reads the agreement. Go to the right thing, and don’t carry off what isn’t yours!'),
    oops: V('Không phải món này! Cái ô leo ngay lên nằm, tưởng được cho. Nghe lại nhé.', 'Not this one! The umbrella lies down on it at once, and thinks it is a present. Listen again.'),
    after: V('Cái bàn không ai nhận! Sa Tăng nhấc lên, bên dưới là một cái cửa sập.', 'Nobody wants the table! Sandy lifts it, and there is a hatch below.'),
  })), .5),
  rv_s60c_pig: yard(readable(lies({
    words: ['房租', '家具', '房东', '出租'], next: 'rv_s60c_film',
    say: V('Lượt hai: Bát Giới đọc hợp đồng. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy reads the agreement. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới xin thuê căn bếp, trả bằng lời khen.', 'Pigsy asks to rent the kitchen, and pays in compliments.'),
    rounds: [
      { line: lineOf('rv_s60_due'), honest: true, words: ['房租'], no: V('Tờ lịch mùng một, chồng tiền sẵn sàng: 该交房租了 là đúng!', 'The first of the month, and the money is ready: 该交房租了 is true!'), scene: () => show('vtdue', 1.4, .1, .95) },
      { line: lineOf('rv_s60_sofa'), honest: false, words: ['家具'], no: V('Đây là người đang gõ cửa nhờ vả, có món 家具 mới nào đâu!', 'That is somebody at a door with a favour to ask, and no new 家具!'), scene: () => show('vtsorry', 1.4, .1, .95) },
      { line: lineOf('rv_s60_fixer'), honest: true, words: ['房东'], no: V('Bác ấy cầm cờ lê sửa vòi nước: 房东帮我修东西 là đúng!', 'There he is with a spanner, at the tap: 房东帮我修东西 is true!'), scene: () => show('vtfixer', 1.4, .1, .95) },
      { line: lineOf('rv_s60_flat'), honest: false, words: ['出租'], no: V('Đây là phòng đầy sofa, tủ mới, không có biển 出租!', 'That is a room full of new furniture, without a sign for 出租!'), scene: () => show('vtnewset', 1.4, .1, .95) },
    ],
  })), .5),
  rv_s60c_film: yard(halves(tell({
    who: 'villager', name: () => AN, line: () => 'rv_s60_gone', next: 'rv_s60c_end', watch: ROOM,
    enter: () => { show('vtparcels', -2.7, -4.1, .92); host(-.1, -2.6, { r: -.4 }); an(1.6, -2.4, { r: -.4, mood: 'wave' }); show('vthatch', 4.4, -4.4, .6); place(4.9, .7); sfx.good(); },
    text: () => V('Bưu kiện lăn ra khắp phòng, toàn thứ chưa ai nhận. Nhãn nào cũng ghi: người nhận đã dọn đi.', 'Parcels roll out, and nobody ever got them. Every label says that the owner has moved.'),
  })), .5),
  rv_s60c_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s61a_intro', watch: () => ROOM, card: () => wonCard(INN_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s60a_intro') }],
    enter: () => { show('vthatch', -2.8, -3.9, .95); host(-.4, -2.7, { r: .2, mood: 'cheer' }); an(1.5, -2.5, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...INN_C); sfx.win(); later(.6, () => say(lineOf('rv_s60_gone'))); },
    say: V('Cửa sập giao hàng đã mở! Cả đống bưu kiện mà không ai nhận. Hôm khác mình đi tìm chủ của chúng nhé!', 'The delivery hatch is open! So many parcels, and nobody to take them. Let’s look for their owners another day!'),
  }, .5),
};

for (const [steps, from] of [[ONE, 'rv_s60a_intro'], [TWO, 'rv_s60b_intro'], [THREE, 'rv_s60c_intro']] as const) onMeadow(steps, from, V('Hai mươi chìa khóa', 'Twenty keys, no guests'));
