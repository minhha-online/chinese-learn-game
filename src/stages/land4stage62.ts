// The Waterfall on a Stamp (design/stage-62-plan.md): Stage 62, the ninth of Land 4 (HSK 4).
// Chapter 62A finds the holiday trip that a guide announces: the sea or the hills, a weekend or the whole summer. A wrong date turns the sightseeing cart into a deck chair.
// Chapter 62B tells a whole scenic area from one sight, and finds the waterfall that makes no sound behind the stone arch. Chapter 62C matches the picture on the stamp: the sun left or right, a boat or a bird.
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
export const STAMP_A = ['导游', '参观', '旅行', '度假', '游玩', '假日', '节假日'];
export const STAMP_B = ['景点', '景区', '风景', '景色', '美景', '美', '美丽'];
export const STAMP_C = ['拍', '图', '图片', '著名', '印象', '难忘'];

const GUIDE = V('Hướng dẫn viên', 'The guide'), EATER = V('Quỷ Nuốt Chữ', 'The Word-Eater'), HORN = V('Loa trên xe tham quan', 'The speaker on the cart');

/** On the square by the well, in the morning light or at another hour. */
const yard = (s: Step, when = .34): Step => { const { enter } = s; return at('portrait')(Object.assign(s, { enter: () => { hour(when); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: typeof GUIDE, s: Step): Step => Object.assign(s, { name: () => who });
/** The guide, who claims to know the waterfall. */
const guide = (x: number, z: number, more: Partial<Guest> = {}): void => put('guide', x, z, more);
/** The Word-Eater, who comes along on the tour. */
const it = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, { wears: 'new', ...more });
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the guide is glad when it is right, and Pigsy gets it wrong. */
const acts = (turn: () => number, good: readonly Thing[], bad: Thing) => (right: boolean): void => {
  clearCloth(); if (right) guide(-1.6, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.5, .3, { r: .3, mood: 'angry' });
  show(right ? good[turn()] : bad, 1.2, 0, .9); poof(right);
};
/** A blue roll of paper lies among the things to listen for: nobody speaks of it, until the end. */
const spare = (i: number): Row[string] => one(i, 'vwlost', 'Cuộn giấy xanh có dấu hỏi. Không ai nhắc tới nó.', 'A blue roll of paper, with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');

// ---- Chapter 62A: Holiday route ---------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  stories: one(0, 'vwstories', 'Người cầm cờ đỏ kể chuyện, đám trẻ nghe say sưa: 导游介绍历史故事.', 'Somebody with a red flag tells a tale, and the children listen: 导游介绍历史故事.', .9),
  museum: one(1, 'vwmuseum', 'Cột trắng, bình cổ trên bệ, khách đứng ngắm: 参观博物馆.', 'White columns, old vases on stands, and visitors: 参观博物馆.', .9),
  yunnan: one(2, 'vwyunnan', 'Vali cam, máy bay, tấm bản đồ có núi: 去云南旅行.', 'An orange suitcase, a plane, and a map with mountains: 去云南旅行.', .9),
  seaside: one(3, 'vwseaside', 'Ghế xếp dưới dù đỏ, sóng vỗ sát chân: 去海边度假.', 'A deck chair under a red parasol, close to the waves: 去海边度假.', .9),
};
const LINE_A = {
  stories: V('这位导游给我们介绍了很多历史故事: HƯỚNG DẪN VIÊN kể chuyện xưa.', '这位导游给我们介绍了很多历史故事: the TOUR GUIDE tells old stories.'),
  museum: V('周末我们去参观博物馆了: cuối tuần đi THAM QUAN bảo tàng.', '周末我们去参观博物馆了: we VISITED the museum.'),
  yunnan: V('我们计划暑假去云南旅行: nghỉ hè đi DU LỊCH Vân Nam.', '我们计划暑假去云南旅行: we plan to TRAVEL to Yunnan.'),
  seaside: V('今年夏天我们打算去海边度假: hè này ra biển NGHỈ MÁT.', '今年夏天我们打算去海边度假: a summer HOLIDAY by the sea.'),
  lake: V('周末我们全家人想去湖边游玩: cả nhà muốn ra hồ ĐI CHƠI.', '周末我们全家人想去湖边游玩: the family goes to the lake FOR FUN.'),
  parkday: V('假日里公园的游客非常多: NGÀY NGHỈ công viên đông khách.', '假日里公园的游客非常多: a full park on a DAY OFF.'),
  queue: V('节假日期间的火车票很难买: dịp NGHỈ LỄ khó mua vé tàu.', '节假日期间的火车票很难买: no train tickets in the PUBLIC HOLIDAYS.'),
};
const CALLS_A: Call[] = [
  { need: 'seaside', words: ['度假'], short: 'rv_s62_seaside', full: 'rv_s62_seaside_not', meant: LINE_A.seaside },
  { need: 'stories', words: ['导游'], short: 'rv_s62_stories', full: 'rv_s62_stories_not', meant: LINE_A.stories },
  { need: 'yunnan', words: ['旅行'], short: 'rv_s62_yunnan', full: 'rv_s62_yunnan_not', meant: LINE_A.yunnan },
  { need: 'museum', words: ['参观'], short: 'rv_s62_museum', full: 'rv_s62_museum_not', meant: LINE_A.museum },
];
const DAYS: Row = {
  queue: one(0, 'vwqueue', 'Hàng người dài trước quầy vé tàu, lịch treo đèn lồng: 节假日火车票难买.', 'A long line for train tickets, and lanterns on the calendar: 节假日火车票难买.', .9),
  lake: one(1, 'vwlake', 'Cả nhà ngồi thuyền nhỏ giữa hồ: 全家人去湖边游玩.', 'A family in a little boat on a lake: 全家人去湖边游玩.', .9),
  spare: spare(2),
  parkday: one(3, 'vwparkday', 'Công viên đông nghịt, lịch có ông mặt trời: 假日里公园游客多.', 'A crowded park, and a sun on the calendar: 假日里公园游客多.', .9),
};
const DAYS_CALLS: Call[] = [
  { need: 'parkday', words: ['假日'], short: 'rv_s62_parkday', full: 'rv_s62_parkday_not', meant: LINE_A.parkday },
  { need: 'queue', words: ['节假日'], short: 'rv_s62_queue', full: 'rv_s62_queue_not', meant: LINE_A.queue },
  { need: 'lake', words: ['游玩'], short: 'rv_s62_lake', full: 'rv_s62_lake_not', meant: LINE_A.lake },
];

let turnA = 0;
const askA = (): void => { (turnA === 2 ? it : guide)(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['vwseaside', 'vwwait', 'vwparkday'] as const)[turnA] ?? 'vwparkday', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['vwseaside', 'vwcart', 'vwparkday'], 'vwdeck');
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['我们', '小狗'], ['想去', '不想去'], ['海边度假', '月亮上睡觉']], want: ['我们', '想去', '海边度假'], about: ['我们', '想', '去', '海', '度假'], line: lineOf('rv_s62_ask_beach'), does: actA,
    say: V('Hướng dẫn viên hỏi cả đoàn muốn đi đâu. Đáp: CHÚNG TÔI MUỐN ĐI BIỂN NGHỈ MÁT!', 'The guide asks where you would all like to go. Say: WE WANT TO GO TO THE SEASIDE FOR A HOLIDAY!'), said: V('Cờ đỏ phất lên, đi liền! Ơ, sao đi nhanh thế?', 'Up goes the red flag, and off we go! Oh, but not so fast!'),
    gag: got => told(got.join(''), `${{ 我们: 'Chúng tôi', 小狗: 'Con chó con' }[got[0]]} ${{ 想去: 'muốn', 不想去: 'không muốn' }[got[1]]} ${{ 海边度假: 'đi biển nghỉ mát', 月亮上睡觉: 'lên mặt trăng ngủ' }[got[2]]}.`, `${{ 我们: 'We', 小狗: 'The puppy' }[got[0]]} ${{ 想去: 'would', 不想去: 'wouldn’t' }[got[1]]} like to ${{ 海边度假: 'go to the seaside for a holiday', 月亮上睡觉: 'sleep on the moon' }[got[2]]}.`, [
      V('Con chó đeo kính râm, nằm chiếm luôn cái ghế xếp. CHÚNG TÔI là 我们.', 'The puppy puts on sunglasses, and takes the deck chair. WE is 我们.'), V('Hướng dẫn viên cuộn biển lại, cất vào túi. MUỐN ĐI là 想去, đừng thêm 不.', 'The guide rolls up the sea, and puts it in a pocket. To WANT TO GO is 想去, without 不.'), V('Cả đoàn mặc đồ ngủ, xếp hàng chờ tên lửa. ĐI BIỂN NGHỈ MÁT là 海边度假.', 'You all line up for the rocket in pyjamas. A HOLIDAY BY THE SEA is 海边度假.')], got, ['我们', '想去', '海边度假']) },
  { slots: [['导游', '月亮'], ['请', '别'], ['等我一下', '画我一下']], want: ['导游', '请', '等我一下'], about: ['导游', '请', '等', '我', '一下'], line: lineOf('rv_s62_ask_wait'), does: actA,
    say: V('Lá cờ xa dần rồi! Gọi to: HƯỚNG DẪN VIÊN ƠI, XIN CHỜ TÔI MỘT CHÚT!', 'The flag is almost out of sight! Shout: GUIDE, PLEASE WAIT FOR ME A MOMENT!'), said: V('Xe tham quan quay lại đón bạn! Quỷ Nuốt Chữ thì sợ chỗ đông người.', 'The cart comes back for you! But the Word-Eater is afraid of crowds.'),
    gag: got => told(got.join(''), `${{ 导游: 'Hướng dẫn viên', 月亮: 'Mặt trăng' }[got[0]]} ơi, ${{ 请: 'xin', 别: 'đừng' }[got[1]]} ${{ 等我一下: 'chờ tôi', 画我一下: 'vẽ tôi' }[got[2]]} một chút.`, `${{ 导游: 'Guide', 月亮: 'Moon' }[got[0]]}, ${{ 请: 'please', 别: 'don’t' }[got[1]]} ${{ 等我一下: 'wait for me', 画我一下: 'draw me' }[got[2]]} for a moment.`, [
      V('Mặt trăng dừng lại thật, nhưng lá cờ thì đi mất rồi. HƯỚNG DẪN VIÊN là 导游.', 'The moon does stop, but the flag is gone. The GUIDE is 导游.'), V('Xe phóng vèo một cái, bụi bay mù mịt. XIN là 请.', 'Off shoots the cart, in a cloud of dust. PLEASE is 请.'), V('Hướng dẫn viên ngồi xuống vẽ, tô cả lông mũi. CHỜ TÔI là 等我.', 'The guide sits down to draw, nose hairs and all. WAIT FOR ME is 等我.')], got, ['导游', '请', '等我一下']) },
  { slots: [['假日', '晚上'], ['游客', '大熊猫'], ['多吗', '甜吗']], want: ['假日', '游客', '多吗'], about: ['假日', '游客', '多', '吗'], line: lineOf('rv_s62_ask_many'), does: actA,
    say: V('Quỷ Nuốt Chữ thì thầm nhờ bạn hỏi: NGÀY NGHỈ DU KHÁCH CÓ ĐÔNG KHÔNG?', 'The Word-Eater whispers. Ask for it: ARE THERE MANY VISITORS ON HOLIDAYS?'),
    gag: got => told(got.join(''), `${{ 假日: 'Ngày nghỉ', 晚上: 'Buổi tối' }[got[0]]} ${{ 游客: 'du khách', 大熊猫: 'gấu trúc' }[got[1]]} có ${{ 多吗: 'đông', 甜吗: 'ngọt' }[got[2]]} không?`, `Are ${{ 游客: 'the visitors', 大熊猫: 'the pandas' }[got[1]]} ${{ 多吗: 'many', 甜吗: 'sweet' }[got[2]]} ${{ 假日: 'on holidays', 晚上: 'in the evening' }[got[0]]}?`, [
      V('Hướng dẫn viên đếm trong bóng tối, đếm nhầm cả cột đèn. NGÀY NGHỈ là 假日.', 'The guide counts in the dark, and counts the lamp posts as well. A DAY OFF is 假日.'), V('Một trăm con gấu trúc xếp hàng mua vé, ăn hết cả vé. DU KHÁCH là 游客.', 'A hundred pandas line up for tickets, and eat them. VISITORS are 游客.'), V('Bát Giới liếm thử một cái: “Hơi mặn.” ĐÔNG KHÔNG là 多吗.', 'Pigsy has a lick. “A bit salty.” ARE THERE MANY is 多吗.')], got, ['假日', '游客', '多吗']) },
];

type Trip = 'hillsummer' | 'hillweek' | 'seasummer' | 'seaweek';
const TRIPS: Spot<Trip>[] = [
  { k: 'hillsummer', x: -4.2, open: 'vwqhillsummer', full: 'vwlhillsummer', is: V('Biển này vẽ núi, lịch tô kín cả tháng.', 'This sign shows hills, and a whole month in yellow.') },
  { k: 'seaweek', x: -1.4, open: 'vwqseaweek', full: 'vwlseaweek', is: V('Biển này vẽ thuyền trên biển, lịch chỉ tô hai ngày.', 'This sign shows a boat at sea, and only two yellow days.') },
  { k: 'seasummer', x: 1.4, open: 'vwqseasummer', full: 'vwlseasummer', is: V('Biển này vẽ thuyền trên biển, lịch tô kín cả tháng.', 'This sign shows a boat at sea, and a whole month in yellow.') },
  { k: 'hillweek', x: 4.2, open: 'vwqhillweek', full: 'vwlhillweek', is: V('Biển này vẽ núi, lịch chỉ tô hai ngày.', 'This sign shows hills, and only two yellow days.') },
];
const TOURS: Told<Trip>[] = [
  { need: 'seasummer', key: 'rv_s62_to_seasummer', words: ['度假'], meant: V('暑假我们去海边度假，要带帽子: NGHỈ MÁT ở biển, cả kỳ hè.', '暑假我们去海边度假，要带帽子: a summer HOLIDAY at the seaside.'), said: V('Đúng: biển, cả kỳ hè! Đoàn tiếp theo.', 'Right: the sea, all summer long! Next group.') },
  { need: 'hillweek', key: 'rv_s62_to_hillweek', words: ['导游', '游玩'], meant: V('周末导游带我们去山里游玩: HƯỚNG DẪN VIÊN đưa vào núi CHƠI cuối tuần.', '周末导游带我们去山里游玩: a weekend in the hills with the GUIDE, FOR FUN.'), said: V('Đúng: núi, hai ngày cuối tuần! Loa lại kêu.', 'Right: the hills, for a weekend! And the speaker goes on.') },
  { need: 'seaweek', key: 'rv_s62_to_seaweek', words: ['参观'], meant: V('这个周末去海边参观一条大船: cuối tuần ra biển THAM QUAN tàu lớn.', '这个周末去海边参观一条大船: a weekend by the sea, to VISIT a big ship.'), said: V('Đúng: vẫn là biển, nhưng chỉ cuối tuần! Còn đoàn cuối.', 'Right: the sea again, but only for a weekend! One group left.') },
  { need: 'hillsummer', key: 'rv_s62_to_hillsummer', words: ['旅行'], meant: V('暑假去山里旅行，住一个月: DU LỊCH trên núi cả tháng hè.', '暑假去山里旅行，住一个月: a month of TRAVEL in the hills.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s62a_intro: yard(halves(tell({
    who: 'villager', name: () => GUIDE, line: () => 'rv_s62_know', next: 'rv_s62a_teach1', watch: ROOM,
    enter: () => { fresh(); show('vwstamp', -2.8, -4.2, .98); guide(-.2, -2.6, { r: -.3, mood: 'wave' }); it(1.6, -2.4, { r: -.4 }); show('vwcart', 4.4, -4.6, .62); place(4.9, .7); },
    text: () => V('Thác nước dưới vòm đá, in trên con tem. Có người nói biết chỗ này!', 'A waterfall beneath a stone arch, on a stamp. And somebody claims to know it!'),
  }))),
  rv_s62a_teach1: yard(teach({
    who: 'sandy', next: 'rv_s62a_signs',
    list: [
      { ch: '导', word: '导游', only: PARTS.导, say: V('巳 ở trên. Viết 寸 bàn tay: 导, tay chỉ đường. 导 + 游 đi chơi: HƯỚNG DẪN VIÊN!', '巳 is on top. Write 寸, a hand: 导, to show the way. 导 + 游, to tour: a TOUR GUIDE!'), does: alone('vwstories') },
      { ch: '观', word: '参观', only: PARTS.观, say: V('见 nhìn thấy ở bên phải. Viết 又: 观, ngắm nhìn. 参 tham dự + 观: THAM QUAN!', '见, to see, is on the right. Write 又: 观, to look. 参, to join + 观: to VISIT a place!'), does: alone('vwmuseum') },
      { ch: '旅', word: '旅行', only: PARTS.旅, say: V('方 ở bên trái, viết phần bên phải: 旅, đoàn người đi xa. 旅 + 行 bước đi: DU LỊCH!', '方 is on the left. Write the right side: 旅, people on the road. 旅 + 行, to walk: to TRAVEL!'), does: alone('vwyunnan') },
      { ch: '度', word: '度假', only: PARTS.度, say: V('广 mái che ở trên. Viết phần bên trong: 度, trải qua. 度 + 假 ngày nghỉ: đi NGHỈ MÁT!', '广, a roof, is on top. Write the inside: 度, to spend. 度 + 假, time off: to go ON HOLIDAY!'), does: alone('vwseaside') },
    ],
    after: V('参观 thì vào xem một nơi, 旅行 thì đi xa, 度假 thì nằm nghỉ!', 'You 参观 a place, you 旅行 far away, and you 度假 to rest!'),
  })),
  rv_s62a_signs: yard(impostor({
    who: 'sandy', words: ['导游', '参观', '旅行', '度假', '袋子', '修理', '短信', '钥匙'], next: 'rv_s62a_hear1',
    say: V('Cờ của hướng dẫn viên quơ trúng, mấy tấm biển rơi xuống. Tấm nào sai chỗ?', 'The guide’s flag knocked the signs down. Which one is wrong?'),
    after: V('Biển xong rồi. Hướng dẫn viên khoe các chuyến đã đi!', 'The signs are up. And the guide talks of old trips!'),
    rounds: [
      { said: V('Đúng! Ghế xếp dưới dù: 度假. Thêm lượt nữa.', 'Right! A deck chair and a parasol: 度假. Once more.'), stands: [
        { hz: '导游', under: thing('vwstories', .9), no: V('Người cầm cờ kể chuyện: 导游 đúng rồi.', 'Somebody with a flag and a tale: 导游 is right.'), words: ['导游'] },
        { hz: '短信', under: thing('vubanker', .9), no: V('Dòng tin trên điện thoại: 短信 đúng rồi.', 'A message on a phone: 短信 is right.'), words: ['短信'] },
        { hz: '袋子', under: thing('vwseaside', .9), lies: true, truth: '度假', words: ['袋子', '度假'] },
      ] },
      { said: V('Đúng! Khách ngắm bình cổ: 参观. Lượt cuối.', 'Right! Visitors in front of old vases: 参观. Last one.'), stands: [
        { hz: '修理', under: thing('vwmuseum', .9), lies: true, truth: '参观', words: ['修理', '参观'] },
        { hz: '旅行', under: thing('vwyunnan', .9), no: V('Vali với máy bay: 旅行 đúng rồi.', 'A suitcase and a plane: 旅行 is right.'), words: ['旅行'] },
        { hz: '度假', under: thing('vwseaside', .9), no: V('Nằm nghỉ bên bờ biển: 度假 đúng rồi.', 'A rest by the sea: 度假 is right.'), words: ['度假'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '参观', under: thing('vwmuseum', .9), no: V('Khách ngắm bình cổ: 参观 đúng rồi.', 'Visitors and old vases: 参观 is right.'), words: ['参观'] },
        { hz: '钥匙', under: thing('vwstories', .9), lies: true, truth: '导游', words: ['钥匙', '导游'] },
        { hz: '旅行', under: thing('vwyunnan', .9), no: V('Vali với bản đồ: 旅行 đúng rồi.', 'A suitcase and a map: 旅行 is right.'), words: ['旅行'] },
      ] },
    ],
  })),
  rv_s62a_hear1: yard(heard(GUIDE, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s62a_ink1', name: () => GUIDE, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Hướng dẫn viên kể về bốn chuyến đi. Nghe rồi tới đúng hình!', 'The guide tells you of four trips. Listen, and go to the right picture!'),
    after: V('Đi nhiều thật! Nhưng tờ quảng cáo thì phai hết chữ.', 'What a lot of trips! But the leaflet has faded.'),
  }))),
  rv_s62a_ink1: yard(mend({
    who: 'tripitaka', words: ['导游', '参观', '旅行', '度假'], trace: true, hide: true, next: 'rv_s62a_teach2',
    get only() { return { 导: PARTS.导, 观: PARTS.观, 旅: PARTS.旅, 度: PARTS.度 }; },
    holes: [
      { hz: '导游', at: 0, caption: V('hướng dẫn viên', 'a tour guide'), line: '导游' },
      { hz: '参观', at: 1, caption: V('tham quan', 'to visit'), line: '参观' },
      { hz: '旅行', at: 0, caption: V('du lịch', 'to travel'), line: '旅行' },
      { hz: '度假', at: 0, caption: V('đi nghỉ mát', 'to go on holiday'), line: '度假' },
    ],
    say: i => [V('Tờ quảng cáo phai mực! “HƯỚNG DẪN VIÊN”: chữ đầu, 导.', 'The leaflet has faded! “A TOUR GUIDE”: the first character, 导.'), V('“THAM QUAN”: chữ cuối, 观.', '“To VISIT”: the last character, 观.'), V('“DU LỊCH”: chữ đầu, 旅.', '“To TRAVEL”: the first character, 旅.'), V('“ĐI NGHỈ MÁT”: chữ đầu, 度.', '“To go ON HOLIDAY”: the first character, 度.')][i],
    after: V('Chữ rõ rồi. Còn đi ngày nào đây?', 'Now we can read it. But on which days do we go?'),
  })),
  rv_s62a_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s62a_read',
    list: [
      { ch: '玩', word: '游玩', say: V('王 viên ngọc + 元: 玩, cầm viên ngọc mà nghịch, chơi. 游 + 玩: ĐI CHƠI!', '王, jade + 元: 玩, a jade toy, to play. 游, to roam + 玩: to go out FOR FUN!'), does: alone('vwlake') },
      { ch: '假', word: '假日', say: V('亻 người + 叚: 假, người được nghỉ. 假 + 日 ngày: NGÀY NGHỈ!', '亻, a person + 叚: 假, time off. 假 + 日, a day: a DAY OFF!'), does: alone('vwparkday') },
      { ch: '节', word: '节假日', say: V('艹 cỏ + 卩: 节, đốt tre, rồi thành ngày tết. 节 + 假日: ngày NGHỈ LỄ!', '艹, grass + 卩: 节, a joint of bamboo, and then a festival. 节 + 假日: PUBLIC HOLIDAYS!'), does: alone('vwqueue') },
    ],
    after: V('假日 là ngày nghỉ nào cũng được, 节假日 thì có cả ngày lễ!', '假日 is any day off, and 节假日 counts the festivals, too!'),
  })),
  rv_s62a_read: yard(readTo({
    who: 'sandy', name: V('Tờ rơi trên ghế xe', 'Leaflets on the seats'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['游玩', '假日', '节假日'], row: DAYS, next: 'rv_s62a_hear2',
    say: V('Ba tờ rơi bay khỏi xe. Đọc từng tờ: nó thuộc về hình nào?', 'Three leaflets blew off the cart. Read each one: which picture does it belong to?'),
    after: V('Tờ nào về chỗ nấy. Còn cuộn giấy xanh kia là gì nhỉ?', 'Every leaflet is back. But what is that blue roll of paper?'),
    notices: [
      { line: 'rv_s62_lake', words: ['游玩'], need: 'lake', meant: LINE_A.lake, said: V('Đúng: cả nhà trên thuyền! Tờ tiếp theo.', 'Right: the family in the boat! Next leaflet.') },
      { line: 'rv_s62_parkday', words: ['假日'], need: 'parkday', meant: LINE_A.parkday, said: V('Đúng: công viên đông nghịt! Còn một tờ.', 'Right: the crowded park! One left.') },
      { line: 'rv_s62_queue', words: ['节假日'], need: 'queue', meant: LINE_A.queue, said: V('', '') },
    ],
  })),
  rv_s62a_hear2: yard(heard(HORN, hearFour({
    row: DAYS, calls: DAYS_CALLS, next: 'rv_s62a_say', name: () => HORN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Loa trên xe nhắc chuyện ngày nghỉ. Nghe rồi tới đúng hình!', 'The speaker on the cart talks about days off. Listen, and go to the right picture!'),
    after: V('Biết ngày nào đông rồi đấy!', 'Now you know which days are busy!'),
  }))),
  rv_s62a_say: yard(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['我们', '想', '去', '海', '度假', '导游', '请', '等', '我', '一下', '假日', '游客', '多', '吗'], whole: true, next: 'rv_s62a_ink2',
    after: V('Đông lắm! Quỷ Nuốt Chữ nắm chặt tay bạn.', 'Very many! The Word-Eater holds your hand tight.'), rounds: ASKS_A,
  }))),
  rv_s62a_ink2: yard(mend({
    who: 'tripitaka', words: ['游玩', '假日', '节假日'], hide: true, next: 'rv_s62a_route',
    get only() { return {  }; },
    holes: [
      { hz: '游玩', at: 1, caption: V('đi chơi', 'to go out for fun'), line: '游玩' },
      { hz: '假日', at: 0, caption: V('ngày nghỉ', 'a day off'), line: '假日' },
      { hz: '节假日', at: 0, caption: V('ngày nghỉ lễ', 'public holidays'), line: '节假日' },
    ],
    say: i => [V('Viết phiếu đặt chỗ, từ trí nhớ! “ĐI CHƠI”: chữ cuối, 玩.', 'Fill in the booking form, from memory! “To go out FOR FUN”: the last character, 玩.'), V('“NGÀY NGHỈ”: chữ đầu, 假.', '“A DAY OFF”: the first character, 假.'), V('“NGÀY NGHỈ LỄ”: chữ đầu, 节.', '“PUBLIC HOLIDAYS”: the first character, 节.')][i],
    after: V('Phiếu xong. Giờ chọn chuyến: nghe kỹ nơi đến và ngày đi!', 'The form is done. Now for the trip: listen for the place and the days!'),
  })),
  rv_s62a_route: yard(heard(HORN, filling(TRIPS, TOURS, {
    label: V('Nghe rồi chọn đúng chuyến', 'Listen and choose the trip'), words: ['导游', '参观', '旅行', '度假', '游玩'], next: 'rv_s62a_pig', button: V('Chuyến này', 'This trip'), slip: 'vwdeck',
    say: V('Bốn đoàn, bốn chuyến. Biển hay núi? Cuối tuần hay cả mùa hè?', 'Four groups and four trips. The sea or the hills? A weekend, or the whole summer?'),
    oops: V('Sai ngày rồi! Xe tham quan gập lại thành cái ghế xếp. Nghe lại nhé.', 'Not that one! The cart folds up into a deck chair. Listen again.'),
    after: V('Bốn đoàn đi đúng chuyến! Xe tham quan của mình cũng tới.', 'All four groups are on their way! And here comes our own cart.'),
  }))),
  rv_s62a_pig: yard(readable(lies({
    words: ['导游', '参观', '旅行', '节假日'], next: 'rv_s62a_end',
    say: V('Lượt hai: Bát Giới giành làm hướng dẫn viên. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy plays the guide. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới dẫn cả đoàn vào quán ăn, giới thiệu từng món.', 'Pigsy leads the tour into a restaurant, and presents every dish.'),
    rounds: [
      { line: lineOf('rv_s62_museum'), honest: false, words: ['参观'], no: V('Đây là ghế xếp bên bờ biển, có bảo tàng nào để 参观 đâu!', 'That is a deck chair by the sea, and no museum to 参观!'), scene: () => show('vwseaside', 1.4, .1, .95) },
      { line: lineOf('rv_s62_stories'), honest: true, words: ['导游'], no: V('Người cầm cờ kể chuyện xưa: 导游介绍历史故事 là đúng!', 'Somebody with a flag tells old stories: 导游介绍历史故事 is true!'), scene: () => show('vwstories', 1.4, .1, .95) },
      { line: lineOf('rv_s62_queue'), honest: true, words: ['节假日'], no: V('Lịch treo đèn lồng, hàng người dài: 节假日车票难买 là đúng!', 'Lanterns on the calendar, and a long line: 节假日车票难买 is true!'), scene: () => show('vwqueue', 1.4, .1, .95) },
      { line: lineOf('rv_s62_yunnan'), honest: false, words: ['旅行'], no: V('Đây là công viên đông người, chẳng ai xách vali đi 旅行 cả!', 'That is a crowded park, and nobody has a suitcase for a 旅行!'), scene: () => show('vwparkday', 1.4, .1, .95) },
    ],
  }))),
  rv_s62a_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s62b_intro', watch: () => ROOM, card: () => wonCard(STAMP_A, g),
    enter: () => { show('vwcart', -2.8, -4, .95); guide(-.2, -2.7, { r: .2, mood: 'cheer' }); it(1.6, -2.5, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...STAMP_A); sfx.win(); },
    say: V('Đặt được chuyến rồi! Hướng dẫn viên hứa: ba thác nước. Nghỉ ở đây hay đi tiếp?', 'The tour is booked! And the guide promises three waterfalls. Rest here, or go on?'),
  }),
};

// ---- Chapter 62B: A view from behind ----------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  river: one(0, 'vwriver', 'Dòng sông uốn quanh, hoa nở đầy bờ: 河边都是花，风景漂亮.', 'A river that winds between flowers: 河边都是花，风景漂亮.', .9),
  sights: one(1, 'vwsights', 'Bản đồ thành phố, mỗi nơi nổi tiếng một cái ghim đỏ: 著名的旅游景点.', 'A city map, with a red pin on every famous place: 著名的旅游景点.', .9),
  autumn: one(2, 'vwautumn', 'Núi đỏ, cây vàng, lá rơi: 秋天的山里景色美极了.', 'Red hills, golden trees and falling leaves: 秋天的山里景色美极了.', .9),
  crowded: one(3, 'vwcrowded', 'Cổng và hàng rào quanh cả vùng núi, bên trong đông nghịt: 景区里人特别多.', 'A gate and a fence around the hills, and a crowd inside: 景区里人特别多.', .9),
};
const LINE_B = {
  sights: V('北京有很多著名的旅游景点: Bắc Kinh nhiều ĐIỂM THAM QUAN nổi tiếng.', '北京有很多著名的旅游景点: Beijing has many famous SIGHTS.'),
  crowded: V('周末这个景区里人特别多: cả KHU THẮNG CẢNH đông nghịt.', '周末这个景区里人特别多: the whole SCENIC AREA is crowded.'),
  river: V('河边都是花，这里的风景特别漂亮: PHONG CẢNH bên sông đầy hoa.', '河边都是花，这里的风景特别漂亮: lovely SCENERY by the river.'),
  autumn: V('秋天的山里景色美极了: CẢNH SẮC núi mùa thu.', '秋天的山里景色美极了: the VIEW of the hills in autumn.'),
  summit: V('我们站在山顶欣赏着眼前的美景: đứng trên đỉnh ngắm CẢNH ĐẸP.', '我们站在山顶欣赏着眼前的美景: a LOVELY VIEW from the top.'),
  lights: V('夜晚的城市灯光非常美: ánh đèn đêm rất ĐẸP.', '夜晚的城市灯光非常美: the lights are BEAUTIFUL at night.'),
  bluesea: V('大海真蓝，这里的风景非常美丽: biển xanh, cảnh TƯƠI ĐẸP.', '大海真蓝，这里的风景非常美丽: a blue sea, and LOVELY scenery.'),
};
const CALLS_B: Call[] = [
  { need: 'crowded', words: ['景区'], short: 'rv_s62_crowded', full: 'rv_s62_crowded_not', meant: LINE_B.crowded },
  { need: 'autumn', words: ['景色'], short: 'rv_s62_autumn', full: 'rv_s62_autumn_not', meant: LINE_B.autumn },
  { need: 'sights', words: ['景点'], short: 'rv_s62_sights', full: 'rv_s62_sights_not', meant: LINE_B.sights },
  { need: 'river', words: ['风景'], short: 'rv_s62_river', full: 'rv_s62_river_not', meant: LINE_B.river },
];
const VIEWS: Row = {
  spare: spare(0),
  bluesea: one(1, 'vwbluesea', 'Biển xanh biếc, thuyền buồm đỏ: 大海真蓝，风景非常美丽.', 'A deep blue sea, and a boat with a red sail: 大海真蓝，风景非常美丽.', .9),
  lights: one(2, 'vwlights', 'Phố đêm, cửa sổ nào cũng sáng đèn: 夜晚的城市灯光非常美.', 'A town at night, with a light in every window: 夜晚的城市灯光非常美.', .9),
  summit: one(3, 'vwsummit', 'Hai người đứng trên đỉnh núi, mây dưới chân: 站在山顶欣赏美景.', 'Two on top of a mountain, above the clouds: 站在山顶欣赏美景.', .9),
};
const VIEWS_CALLS: Call[] = [
  { need: 'lights', words: ['美'], short: 'rv_s62_lights', full: 'rv_s62_lights_not', meant: LINE_B.lights },
  { need: 'summit', words: ['美景'], short: 'rv_s62_summit', full: 'rv_s62_summit_not', meant: LINE_B.summit },
  { need: 'bluesea', words: ['美丽'], short: 'rv_s62_bluesea', full: 'rv_s62_bluesea_not', meant: LINE_B.bluesea },
];

let turnB = 0;
const askB = (): void => { (turnB === 1 ? it : guide)(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['vwfar', 'vwriver', 'vwarch'] as const)[turnB] ?? 'vwarch', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['vwcart', 'vwriver', 'vwbehind'], 'vwfountain');
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['这个景点', '这个包子'], ['离这儿', '离月亮'], ['远吗', '贵吗']], want: ['这个景点', '离这儿', '远吗'], about: ['这个', '景点', '离', '这儿', '远', '吗'], line: lineOf('rv_s62_ask_far'), does: actB,
    say: V('Đi mãi chưa tới! Hỏi hướng dẫn viên: ĐIỂM THAM QUAN NÀY CÁCH ĐÂY CÓ XA KHÔNG?', 'Are we there yet? Ask the guide: IS THIS SIGHT FAR FROM HERE?'), said: V('Gần thôi! Quỷ Nuốt Chữ nhìn ra ngoài xe, tròn mắt.', 'Not far at all! The Word-Eater looks out, with big eyes.'),
    gag: got => told(got.join(''), `${{ 这个景点: 'Điểm tham quan này', 这个包子: 'Cái bánh bao này' }[got[0]]} cách ${{ 离这儿: 'đây', 离月亮: 'mặt trăng' }[got[1]]} có ${{ 远吗: 'xa', 贵吗: 'đắt' }[got[2]]} không?`, `Is this ${{ 这个景点: 'sight', 这个包子: 'bun' }[got[0]]} ${{ 远吗: 'far', 贵吗: 'expensive' }[got[2]]} from ${{ 离这儿: 'here', 离月亮: 'the moon' }[got[1]]}?`, [
      V('Bát Giới đo: cách miệng mình đúng một gang tay. ĐIỂM THAM QUAN là 景点.', 'Pigsy measures: one hand from his mouth. A SIGHT is 景点.'), V('Hướng dẫn viên lôi kính thiên văn ra, tính tới sáng mai. CÁCH ĐÂY là 离这儿.', 'The guide takes out a telescope, and works on it all night. FROM HERE is 离这儿.'), V('Hướng dẫn viên chìa tay: “Mười tệ một bước.” XA KHÔNG là 远吗.', 'The guide holds out a hand. “Ten yuan a step.” Is it FAR is 远吗.')], got, ['这个景点', '离这儿', '远吗']) },
  { slots: [['这里的', '水里的'], ['风景', '裤子'], ['真美', '真贵']], want: ['这里的', '风景', '真美'], about: ['这里', '的', '风景', '真', '美'], line: lineOf('rv_s62_ask_view'), does: actB,
    say: V('Quỷ Nuốt Chữ mê quá nói không nên lời. Nói giúp: PHONG CẢNH Ở ĐÂY ĐẸP THẬT!', 'The Word-Eater is lost for words. Say it: THE SCENERY HERE IS BEAUTIFUL!'), said: V('Hoa bên sông đung đưa cảm ơn. Nhưng thác nước không tiếng ở đâu?', 'The flowers nod their thanks. But where is the waterfall without a sound?'),
    gag: got => told(got.join(''), `${{ 风景: 'Phong cảnh', 裤子: 'Cái quần' }[got[1]]} ${{ 这里的: 'ở đây', 水里的: 'dưới nước' }[got[0]]} ${{ 真美: 'đẹp', 真贵: 'đắt' }[got[2]]} thật.`, `The ${{ 风景: 'scenery', 裤子: 'trousers' }[got[1]]} ${{ 这里的: 'here', 水里的: 'in the water' }[got[0]]} ${{ 风景: 'is', 裤子: 'are' }[got[1]]} so ${{ 真美: 'beautiful', 真贵: 'expensive' }[got[2]]}.`, [
      V('Mấy con cá ngóc đầu lên, đòi thu vé vào cổng. Ở ĐÂY là 这里的.', 'The fish look up, and ask for your ticket. HERE is 这里的.'), V('Mọi người quay lại nhìn quần Bát Giới. Nó đỏ mặt. PHONG CẢNH là 风景.', 'Everybody looks at Pigsy’s trousers, and he blushes. SCENERY is 风景.'), V('Hướng dẫn viên gật gù, tăng giá vé ngay. ĐẸP THẬT là 真美.', 'The guide nods, and puts up the price at once. So BEAUTIFUL is 真美.')], got, ['这里的', '风景', '真美']) },
  { slots: [['美景', '早饭'], ['在', '不在'], ['大门后面', '箱子里']], want: ['美景', '在', '大门后面'], about: ['美景', '在', '大', '门', '后面'], line: lineOf('rv_s62_ask_behind'), does: actB,
    say: V('Bạn thấy lối đi vòng sau vòm đá! Báo cả đoàn: CẢNH ĐẸP Ở PHÍA SAU CỔNG LỚN!', 'You see a path around the arch! Tell everybody: THE BEAUTIFUL VIEW IS BEHIND THE BIG GATE!'),
    gag: got => told(got.join(''), `${{ 美景: 'Cảnh đẹp', 早饭: 'Bữa sáng' }[got[0]]} ${{ 在: 'ở', 不在: 'không ở' }[got[1]]} ${{ 大门后面: 'phía sau cổng lớn', 箱子里: 'trong vali' }[got[2]]}.`, `${{ 美景: 'The beautiful view', 早饭: 'Breakfast' }[got[0]]} ${{ 在: 'is', 不在: 'isn’t' }[got[1]]} ${{ 大门后面: 'behind the big gate', 箱子里: 'in the suitcase' }[got[2]]}.`, [
      V('Bát Giới chạy đầu tiên, tay cầm sẵn đũa. CẢNH ĐẸP là 美景.', 'Pigsy runs first, with his chopsticks ready. The BEAUTIFUL VIEW is 美景.'), V('Cả đoàn quay lưng, lên xe ra về. Ở là 在, không có 不.', 'They all turn round, and get back on the cart. It IS there: 在, without 不.'), V('Mở vali ra: hai chiếc tất, một quả chuối. PHÍA SAU CỔNG LỚN là 大门后面.', 'You open the suitcase: two socks and a banana. BEHIND THE BIG GATE is 大门后面.')], got, ['美景', '在', '大门后面']) },
];
const CARD: Scene[] = [
  { strip: 'vwarch', start: '大门是最有名的□。', want: '景点', signs: ['导游', '景点', '假日'], line: 'rv_s62_job_gate', words: ['景点'], about: V('Chỉ một cái cổng, nhưng ai cũng tới xem. Cái cổng là gì?', 'It is only one gate, but everybody comes to see it. What is the gate?'), said: V('Đúng: một ĐIỂM THAM QUAN! Dòng hai nói về cả vùng.', 'Right: one SIGHT! Line two is about the whole place.'),
    oops: { 导游: ['vwstories', V('导游 là hướng dẫn viên. Cổng đá đâu biết cầm cờ dẫn đường!', '导游 is a guide. And a stone gate can’t carry a flag!')], 假日: ['vwparkday', V('假日 là ngày nghỉ. Cái cổng đứng đó quanh năm mà!', '假日 is a day off. But the gate stands there all year!')] } },
  { strip: 'vwarea', start: '这个□有五个景点。', want: '景区', signs: ['景区', '参观', '箱子'], line: 'rv_s62_job_area', words: ['景区', '景点'], about: V('Đường viền ôm cả bản đồ, bên trong có năm con số. Cả vùng này là gì?', 'The line runs around the whole map, with five numbers inside. What is the whole place?'), said: V('Đúng: KHU THẮNG CẢNH, có năm 景点 bên trong! Dòng ba.', 'Right: a SCENIC AREA, with five 景点 inside! Line three.'),
    oops: { 参观: ['vwmuseum', V('参观 là đi xem. Ở đây cần tên của cả vùng!', '参观 is to visit. But here you need a name for the whole place!')], 箱子: ['vupullcase', V('箱子 là cái vali. Năm ngọn núi nhét sao vừa!', '箱子 is a suitcase. Five sights won’t fit in there!')] } },
  { strip: 'vwbehind', start: '站在大门后面，□更好。', want: '风景', signs: ['节假日', '袋子', '风景'], line: 'rv_s62_job_view', words: ['风景'], about: V('Có người đứng sau vòm đá, giơ hai tay reo lên. Ở đó cái gì đẹp hơn?', 'Somebody stands behind the arch, and throws up both arms. What is better from there?'), said: V('Đúng: PHONG CẢNH! Dòng cuối tả thác nước.', 'Right: the SCENERY! The last line is about the waterfall.'),
    oops: { 节假日: ['vwqueue', V('节假日 là ngày nghỉ lễ. Đứng sau cổng thì lễ cũng đâu dài thêm!', '节假日 is a public holiday. And it gets no longer behind a gate!')], 袋子: ['vufruit', V('袋子 là cái túi. Không ai xách túi nào ở đây cả!', '袋子 is a bag. And nobody here has a bag!')] } },
  { strip: 'vwsilent', start: '那里没有声音，但是非常□。', want: '美丽', signs: ['破', '美丽', '游玩'], line: 'rv_s62_job_hush', words: ['美丽'], about: V('Nốt nhạc bị gạch chéo, nước vẫn trắng xóa. Thác nước này thế nào?', 'The note is crossed out, and the water still shines. What is this waterfall like?'), said: V('', ''),
    oops: { 破: ['vutorn', V('破 là rách. Nhìn từ đằng trước, thác nước vẫn lành lặn... nhỉ?', '破 is torn. From the front the waterfall looks whole, doesn’t it?')], 游玩: ['vwlake', V('游玩 là đi chơi. Sau 非常 cần một chữ tả nó ra sao!', '游玩 is to go out for fun. After 非常 you need a word that says what it is like!')] } },
];

const TWO: Record<string, Step> = {
  rv_s62b_intro: yard(halves(tell({
    who: 'villager', name: () => GUIDE, line: () => 'rv_s62_quiet', next: 'rv_s62b_teach1', watch: ROOM,
    enter: () => { fresh(); show('vwcurtain', -3.6, -4.4, .92); show('vwfountain', -.6, -5, .85); show('vwsilent', 2.5, -4.6, .92); guide(-1.7, -2.4, { r: .3, mood: 'wave' }); it(1, -2.4, { r: -.2 }); place(4.9, .7); },
    text: () => V('Ba thác nước: một tấm màn vẽ, một đài phun nước, và một cái chẳng có tiếng gì!', 'Three waterfalls: a painted curtain, a fountain, and one that makes no sound at all!'),
  })), .42),
  rv_s62b_teach1: yard(teach({
    who: 'sandy', next: 'rv_s62b_signs',
    list: [
      { ch: '点', word: '景点', only: PARTS.点, say: V('占 ở trên. Viết 灬 bốn chấm: 点, một điểm nhỏ. 景 cảnh + 点: một ĐIỂM THAM QUAN!', '占 is on top. Write 灬, four dots: 点, a small point. 景, a view + 点: one SIGHT!'), does: alone('vwsights') },
      { ch: '区', word: '景区', say: V('匚 bức tường vây ba phía: 区, một vùng. 景 + 区: cả một KHU THẮNG CẢNH!', '匚, a wall on three sides: 区, an area. 景 + 区: a whole SCENIC AREA!'), does: alone('vwcrowded') },
      { ch: '风', word: '风景', say: V('几 cánh buồm no gió, bên trong có 㐅: 风, gió. 风 + 景: PHONG CẢNH!', '几, a sail full of wind, with 㐅 inside: 风, wind. 风 + 景: the SCENERY!'), does: alone('vwriver') },
      { ch: '色', word: '景色', only: PARTS.色, say: V('⺈ ở trên. Viết 巴: 色, màu sắc. 景 + 色: CẢNH SẮC, có màu của từng mùa!', '⺈ is on top. Write 巴: 色, colour. 景 + 色: a VIEW, in the colours of the season!'), does: alone('vwautumn') },
    ],
    after: V('Một 景区 rộng có nhiều 景点 nhỏ bên trong!', 'One big 景区 holds many small 景点!'),
  }), .42),
  rv_s62b_signs: yard(impostor({
    who: 'sandy', words: ['景点', '景区', '风景', '景色', '快递', '修', '盒子', '装'], next: 'rv_s62b_hear1',
    say: V('Đài phun nước tắt ngấm, rồi phụt một phát, biển rơi hết. Tấm nào sai chỗ?', 'The fountain stopped, and then burst out, and down came the signs. Which one is wrong?'),
    after: V('Biển khô rồi. Loa trên xe bắt đầu giới thiệu!', 'The signs are dry. And the speaker begins the tour!'),
    rounds: [
      { said: V('Đúng! Có cổng, có hàng rào: 景区. Thêm lượt nữa.', 'Right! A gate and a fence around it: 景区. Once more.'), stands: [
        { hz: '快递', under: thing('vwcrowded', .9), lies: true, truth: '景区', words: ['快递', '景区'] },
        { hz: '盒子', under: thing('vuontable', .9), no: V('Hộp đỏ thắt nơ: 盒子 đúng rồi.', 'A red box with a bow: 盒子 is right.'), words: ['盒子'] },
        { hz: '景点', under: thing('vwsights', .9), no: V('Ghim đỏ trên bản đồ: 景点 đúng rồi.', 'Red pins on a map: 景点 is right.'), words: ['景点'] },
      ] },
      { said: V('Đúng! Dòng sông đầy hoa: 风景. Lượt cuối.', 'Right! A river full of flowers: 风景. Last one.'), stands: [
        { hz: '景区', under: thing('vwcrowded', .9), no: V('Cổng vào cả một vùng: 景区 đúng rồi.', 'A gate to a whole area: 景区 is right.'), words: ['景区'] },
        { hz: '装', under: thing('vuinstall', .9), no: V('Cài xong, chạy tới 100%: 装 đúng rồi.', 'All ready, at 100%: 装 is right.'), words: ['装'] },
        { hz: '修', under: thing('vwriver', .9), lies: true, truth: '风景', words: ['修', '风景'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '景点', under: thing('vwsights', .9), no: V('Mỗi nơi một cái ghim: 景点 đúng rồi.', 'A pin for each place: 景点 is right.'), words: ['景点'] },
        { hz: '盒子', under: thing('vwautumn', .9), lies: true, truth: '景色', words: ['盒子', '景色'] },
        { hz: '景区', under: thing('vwcrowded', .9), no: V('Hàng rào quanh cả vùng: 景区 đúng rồi.', 'A fence around it all: 景区 is right.'), words: ['景区'] },
      ] },
    ],
  }), .42),
  rv_s62b_hear1: yard(heard(HORN, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s62b_ink1', name: () => HORN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Loa trên xe giới thiệu bốn nơi. Nghe rồi tới đúng hình!', 'The speaker on the cart describes four places. Listen, and go to the right picture!'),
    after: V('Đúng hết! Xe chạy tiếp, qua khúc cua.', 'All correct! The cart drives on, around the bend.'),
  })), .42),
  rv_s62b_ink1: yard(mend({
    who: 'tripitaka', words: ['景点', '景区', '风景', '景色'], trace: true, hide: true, next: 'rv_s62b_teach2',
    get only() { return { 点: PARTS.点, 色: PARTS.色 }; },
    holes: [
      { hz: '景点', at: 1, caption: V('điểm tham quan', 'a sight'), line: '景点' },
      { hz: '景区', at: 1, caption: V('khu thắng cảnh', 'a scenic area'), line: '景区' },
      { hz: '风景', at: 0, caption: V('phong cảnh', 'the scenery'), line: '风景' },
      { hz: '景色', at: 1, caption: V('cảnh sắc', 'a view'), line: '景色' },
    ],
    say: i => [V('Nước bắn nhòe bảng chỉ đường! “ĐIỂM THAM QUAN”: chữ cuối, 点.', 'The spray has washed the signposts! “A SIGHT”: the last character, 点.'), V('“KHU THẮNG CẢNH”: chữ cuối, 区.', '“A SCENIC AREA”: the last character, 区.'), V('“PHONG CẢNH”: chữ đầu, 风.', '“The SCENERY”: the first character, 风.'), V('“CẢNH SẮC”: chữ cuối, 色.', '“A VIEW”: the last character, 色.')][i],
    after: V('Bảng rõ rồi. Còn khen đẹp thì nói sao?', 'The signposts are clear. And how do you say that it is beautiful?'),
  }), .42),
  rv_s62b_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s62b_read',
    list: [
      { ch: '景', word: '美景', only: PARTS.景, say: V('日 mặt trời ở trên. Viết 京: 景, nắng chiếu xuống thành cảnh. 美 đẹp + 景: CẢNH ĐẸP!', '日, the sun, is on top. Write 京: 景, a view in the sunlight. 美 + 景: a LOVELY VIEW!'), does: alone('vwsummit') },
      { ch: '美', word: '美', say: V('羊 con cừu + 大 to: 美, ngày xưa cừu to béo là ĐẸP nhất!', '羊, a sheep + 大, big: 美, long ago a big sheep was a BEAUTIFUL sight!'), does: alone('vwlights') },
      { ch: '丽', word: '美丽', say: V('丽: hai bên cân xứng như đôi sừng hươu. 美 + 丽: TƯƠI ĐẸP!', '丽: two sides that match, like the horns of a deer. 美 + 丽: LOVELY!'), does: alone('vwbluesea') },
    ],
    after: V('美 đứng một mình cũng được, 美丽 thì nghe văn vẻ hơn!', '美 can stand alone, and 美丽 sounds a little finer!'),
  }), .42),
  rv_s62b_read: yard(readTo({
    who: 'sandy', name: V('Bưu thiếp của khách', 'Postcards'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['美景', '美', '美丽'], row: VIEWS, next: 'rv_s62b_hear2',
    say: V('Ba tấm bưu thiếp chưa có hình. Đọc từng tấm: nó thuộc về hình nào?', 'Three postcards have no picture. Read each one: which picture does it belong to?'),
    after: V('Bưu thiếp đủ hình rồi. Cuộn giấy xanh lại nằm đây nữa à?', 'Every postcard has its picture. And there is that blue roll again?'),
    notices: [
      { line: 'rv_s62_summit', words: ['美景'], need: 'summit', meant: LINE_B.summit, said: V('Đúng: hai người trên đỉnh núi! Tấm tiếp theo.', 'Right: the two on the mountain! Next card.') },
      { line: 'rv_s62_lights', words: ['美'], need: 'lights', meant: LINE_B.lights, said: V('Đúng: phố đêm sáng đèn! Còn một tấm.', 'Right: the town at night! One left.') },
      { line: 'rv_s62_bluesea', words: ['美丽'], need: 'bluesea', meant: LINE_B.bluesea, said: V('', '') },
    ],
  }), .42),
  rv_s62b_hear2: yard(heard(GUIDE, hearFour({
    row: VIEWS, calls: VIEWS_CALLS, next: 'rv_s62b_say', name: () => GUIDE, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Hướng dẫn viên khen hết nơi này tới nơi khác. Nghe rồi tới đúng hình!', 'The guide praises one place after another. Listen, and go to the right picture!'),
    after: V('Nơi nào cũng đẹp! Nhưng chưa nơi nào im lặng.', 'Every place is lovely! But not one of them is silent.'),
  })), .42),
  rv_s62b_say: yard(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['这个', '景点', '离', '这儿', '远', '吗', '这里', '的', '风景', '真', '美', '美景', '在', '大', '门', '后面'], whole: true, next: 'rv_s62b_ink2',
    after: V('Đi vòng ra sau vòm đá: thác nước kia rồi, im phăng phắc!', 'Around the arch you go, and there it is: a waterfall, as quiet as a mouse!'), rounds: ASKS_B,
  })), .42),
  rv_s62b_ink2: yard(mend({
    who: 'tripitaka', words: ['美景', '美', '美丽'], hide: true, next: 'rv_s62b_card',
    get only() { return { 景: PARTS.景 }; },
    holes: [
      { hz: '美景', at: 1, caption: V('cảnh đẹp', 'a lovely view'), line: '美景' },
      { hz: '真美', at: 1, caption: V('đẹp thật', 'so beautiful'), line: '美' },
      { hz: '美丽', at: 1, caption: V('tươi đẹp', 'lovely'), line: '美丽' },
    ],
    say: i => [V('Viết sổ lưu niệm, từ trí nhớ! “CẢNH ĐẸP”: chữ cuối, 景.', 'Write in the visitors’ book, from memory! “A LOVELY VIEW”: the last character, 景.'), V('“ĐẸP thật”: chữ cuối, 美.', '“So BEAUTIFUL”: the last character, 美.'), V('“TƯƠI ĐẸP”: chữ cuối, 丽.', '“LOVELY”: the last character, 丽.')][i],
    after: V('Viết đẹp quá! Nhưng tấm thẻ của cổng thì thủng lỗ chỗ.', 'Beautifully written! But the card at the gate is full of holes.'),
  }), .42),
  rv_s62b_card: yard(finishing(CARD, {
    who: 'sandy', name: () => V('Thẻ giới thiệu', 'The tour card'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['景点', '景区', '风景', '美丽'], next: 'rv_s62b_pig', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Thẻ đủ chữ! Trên đó viết: hãy đứng phía sau cổng mà xem.', 'The card is complete! And it says: look at it from behind the gate.'),
  }), .42),
  rv_s62b_pig: yard(readable(lies({
    words: ['景点', '风景', '美景', '美'], next: 'rv_s62b_end',
    say: V('Lượt hai: Bát Giới cầm loa giới thiệu. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy has the microphone. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới khen đẹp nhất là quầy bánh bao ở cổng.', 'Pigsy’s favourite view is the bun stall at the gate.'),
    rounds: [
      { line: lineOf('rv_s62_river'), honest: true, words: ['风景'], no: V('Bờ sông đầy hoa: 这里的风景漂亮 là đúng!', 'Flowers all along the river: 这里的风景漂亮 is true!'), scene: () => show('vwriver', 1.4, .1, .95) },
      { line: lineOf('rv_s62_summit'), honest: false, words: ['美景'], no: V('Đây là phố đêm sáng đèn, có ai đứng trên núi ngắm 美景 đâu!', 'That is a town at night, and nobody on a mountain with a 美景!'), scene: () => show('vwlights', 1.4, .1, .95) },
      { line: lineOf('rv_s62_sights'), honest: true, words: ['景点'], no: V('Bản đồ đầy ghim đỏ: 有很多旅游景点 là đúng!', 'A map full of red pins: 有很多旅游景点 is true!'), scene: () => show('vwsights', 1.4, .1, .95) },
      { line: lineOf('rv_s62_lights'), honest: false, words: ['美'], no: V('Đây là biển xanh ban ngày, làm gì có đèn đêm mà 美!', 'That is the blue sea by day, and there are no lights at night to be 美!'), scene: () => show('vwbluesea', 1.4, .1, .95) },
    ],
  })), .42),
  rv_s62b_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s62c_intro', watch: () => ROOM, card: () => wonCard(STAMP_B, g),
    enter: () => { show('vwbehind', -2.8, -4, .95); guide(-.2, -2.7, { r: .2, mood: 'cheer' }); it(1.6, -2.5, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...STAMP_B); sfx.win(); },
    say: V('Tìm ra vòm đá rồi! Nhưng nhìn không giống hẳn trên tem. Nghỉ ở đây hay đi tiếp?', 'There is the arch! But it doesn’t quite match the stamp. Rest here, or go on?'),
  }, .42),
};

// ---- Chapter 62C: Match the edges -------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  sendpics: one(0, 'vwsendpics', 'Mấy tấm hình bay từ điện thoại này sang điện thoại kia: 把图片发给我.', 'Pictures fly from one phone to the other: 把图片发给我.', .9),
  snap: one(1, 'vwsnap', 'Ba người khoác vai trước máy ảnh, đèn loé: 一起拍张照片.', 'Three friends in front of a camera, and a flash: 一起拍张照片.', .9),
  spare: spare(2),
  quiz: one(3, 'vwquiz', 'Cô giáo chỉ bức hình trên bảng, cạnh dấu hỏi: 看这张图再回答问题.', 'A teacher, and a picture beside a question mark: 看这张图再回答问题.', .9),
};
const LINE_C = {
  snap: V('我们可以一起拍张照片吗: cùng CHỤP một tấm nhé?', '我们可以一起拍张照片吗: can we TAKE a photo together?'),
  quiz: V('请看这张图再回答问题: xem HÌNH rồi mới trả lời.', '请看这张图再回答问题: look at the PICTURE, then answer.'),
  sendpics: V('你能把这些图片发给我吗: gửi cho tôi mấy tấm HÌNH ẢNH.', '你能把这些图片发给我吗: send me these PICTURES.'),
  palace: V('故宫是中国著名的景点: Cố Cung NỔI TIẾNG khắp nơi.', '故宫是中国著名的景点: the FAMOUS Forbidden City.'),
  firstmeet: V('他给我留下了很好的印象: anh ấy để lại ẤN TƯỢNG tốt.', '他给我留下了很好的印象: he left a good IMPRESSION.'),
  album: V('这是一次难忘的旅行: chuyến đi KHÓ QUÊN.', '这是一次难忘的旅行: an UNFORGETTABLE trip.'),
};
const CALLS_C: Call[] = [
  { need: 'quiz', words: ['图'], short: 'rv_s62_quiz', full: 'rv_s62_quiz_not', meant: LINE_C.quiz },
  { need: 'sendpics', words: ['图片'], short: 'rv_s62_sendpics', full: 'rv_s62_sendpics_not', meant: LINE_C.sendpics },
  { need: 'snap', words: ['拍'], short: 'rv_s62_snap', full: 'rv_s62_snap_not', meant: LINE_C.snap },
];
const ALBUM: Row = {
  album: one(0, 'vwalbum', 'Quyển album mở ra, trên có trái tim: 一次难忘的旅行.', 'An open album, with a heart above it: 一次难忘的旅行.', .9),
  firstmeet: one(1, 'vwfirstmeet', 'Hai người bắt tay, một người nghĩ tới trái tim: 第一次见面，很好的印象.', 'Two shake hands, and one of them thinks of a heart: 第一次见面，很好的印象.', .9),
  palace: one(2, 'vwpalace', 'Cung điện tường đỏ mái vàng, có ngôi sao: 故宫是著名的景点.', 'A palace with red walls and golden roofs, and a star: 故宫是著名的景点.', .9),
  spare: spare(3),
};
const ALBUM_CALLS: Call[] = [
  { need: 'firstmeet', words: ['印象'], short: 'rv_s62_firstmeet', full: 'rv_s62_firstmeet_not', meant: LINE_C.firstmeet },
  { need: 'album', words: ['难忘'], short: 'rv_s62_album', full: 'rv_s62_album_not', meant: LINE_C.album },
  { need: 'palace', words: ['著名'], short: 'rv_s62_palace', full: 'rv_s62_palace_not', meant: LINE_C.palace },
];

let turnC = 0;
const askC = (): void => { (turnC === 2 ? it : guide)(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['vwsnap', 'vwfirstmeet', 'vwalbum'] as const)[turnC] ?? 'vwalbum', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['vwsnap', 'vwview', 'vwalbum'], 'vwblur');
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['请', '别'], ['帮我们', '帮老虎'], ['拍张照片', '洗个澡']], want: ['请', '帮我们', '拍张照片'], about: ['请', '帮', '我们', '拍', '张', '照片'], line: lineOf('rv_s62_ask_photo'), does: actC,
    say: V('Cả đoàn đứng trước vòm đá. Nhờ hướng dẫn viên: XIN CHỤP GIÚP CHÚNG TÔI MỘT TẤM ẢNH!', 'You all stand in front of the arch. Ask the guide: PLEASE TAKE A PHOTO FOR US!'), said: V('Tách! Nhưng trong ảnh, mặt trời nằm sai bên. Hỏi hướng dẫn viên xem nhớ gì nhất.', 'Click! But the sun is on the wrong side. Ask the guide what they remember best.'),
    gag: got => told(got.join(''), `${{ 请: 'Xin', 别: 'Đừng' }[got[0]]} ${{ 拍张照片: 'chụp ảnh', 洗个澡: 'tắm' }[got[2]]} giúp ${{ 帮我们: 'chúng tôi', 帮老虎: 'con hổ' }[got[1]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 拍张照片: 'take a photo', 洗个澡: 'have a bath' }[got[2]]} for ${{ 帮我们: 'us', 帮老虎: 'the tiger' }[got[1]]}.`, [
      V('Hướng dẫn viên úp mũ lên ống kính. Tối thui. XIN là 请.', 'The guide hangs a cap over the lens. All black. PLEASE is 请.'), V('Con hổ tạo dáng, đòi chụp lại mười lần. GIÚP CHÚNG TÔI là 帮我们.', 'The tiger strikes a pose, and wants ten more. FOR US is 帮我们.'), V('Hướng dẫn viên xách xô nước tới, tay cầm bàn chải. CHỤP một tấm ảnh là 拍张照片.', 'The guide comes with a bucket and a brush. To TAKE a photo is 拍张照片.')], got, ['请', '帮我们', '拍张照片']) },
  { slots: [['你', '小猫'], ['对什么', '对哪条鱼'], ['印象最深', '最生气']], want: ['你', '对什么', '印象最深'], about: ['你', '对', '什么', '印象', '最', '深'], line: lineOf('rv_s62_ask_deep'), does: actC,
    say: V('Mỗi người nhớ một kiểu! Hỏi hướng dẫn viên: BẠN ẤN TƯỢNG SÂU SẮC NHẤT VỚI ĐIỀU GÌ?', 'Everybody remembers it another way! Ask the guide: WHAT MADE THE DEEPEST IMPRESSION ON YOU?'), said: V('“Mặt trời, ở phía bên kia mặt nước!” Quỷ Nuốt Chữ ôm chặt con tem.', '“The sun, on the other side of the water!” The Word-Eater hugs the stamp.'),
    gag: got => told(got.join(''), `${{ 你: 'Bạn', 小猫: 'Con mèo con' }[got[0]]} ${{ 印象最深: 'ấn tượng nhất', 最生气: 'giận nhất' }[got[2]]} với ${{ 对什么: 'điều gì', 对哪条鱼: 'con cá nào' }[got[1]]}?`, `${{ 对什么: 'What', 对哪条鱼: 'Which fish' }[got[1]]} ${{ 印象最深: 'made the deepest impression on', 最生气: 'makes the angriest cat of' }[got[2]]} ${{ 你: 'you', 小猫: 'the kitten' }[got[0]]}?`, [
      V('Con mèo nghĩ rất lâu, rồi ngủ mất. BẠN là 你.', 'The kitten thinks for a long time, and falls asleep. YOU is 你.'), V('Hướng dẫn viên kể tên một trăm con cá, theo thứ tự. ĐIỀU GÌ là 什么.', 'The guide names a hundred fish, one after another. WHAT is 什么.'), V('Hướng dẫn viên quay mặt đi, má phồng lên. ẤN TƯỢNG SÂU NHẤT là 印象最深.', 'The guide turns away with puffed cheeks. The DEEPEST IMPRESSION is 印象最深.')], got, ['你', '对什么', '印象最深']) },
  { slots: [['这次', '昨天的'], ['旅行', '作业'], ['真难忘', '真好吃']], want: ['这次', '旅行', '真难忘'], about: ['这', '次', '旅行', '真', '难忘'], line: lineOf('rv_s62_ask_trip'), does: actC,
    say: V('Quỷ Nuốt Chữ muốn nói một câu thật hay. Nói giúp: CHUYẾN DU LỊCH NÀY KHÓ QUÊN THẬT!', 'The Word-Eater wants to say something fine. Say it: THIS TRIP IS TRULY UNFORGETTABLE!'),
    gag: got => told(got.join(''), `${{ 旅行: 'Chuyến du lịch', 作业: 'Bài tập' }[got[1]]} ${{ 这次: 'này', 昨天的: 'hôm qua' }[got[0]]} ${{ 真难忘: 'khó quên', 真好吃: 'ngon' }[got[2]]} thật.`, `${{ 这次: 'This', 昨天的: 'Yesterday’s' }[got[0]]} ${{ 旅行: 'trip', 作业: 'homework' }[got[1]]} is truly ${{ 真难忘: 'unforgettable', 真好吃: 'delicious' }[got[2]]}.`, [
      V('Hôm qua cả đoàn còn đứng xếp hàng mua vé! LẦN NÀY là 这次.', 'But yesterday you were all in the line for tickets! THIS time is 这次.'), V('Cả lớp rùng mình, có đứa làm rơi bút. CHUYẾN DU LỊCH là 旅行.', 'The whole class shudders, and somebody drops a pen. A TRIP is 旅行.'), V('Quỷ Nuốt Chữ gặm một góc bản đồ, gật gù. KHÓ QUÊN là 难忘.', 'The Word-Eater nibbles a corner of the map, and nods. UNFORGETTABLE is 难忘.')], got, ['这次', '旅行', '真难忘']) },
];

type Shot = 'leftbird' | 'leftboat' | 'rightbird' | 'rightboat';
const SHOTS: Spot<Shot>[] = [
  { k: 'rightbird', x: -4.2, open: 'vwqrightbird', full: 'vwlrightbird', is: V('Khung này: mặt trời bên phải, một con chim.', 'In this frame the sun is on the right, with a bird.') },
  { k: 'leftboat', x: -1.4, open: 'vwqleftboat', full: 'vwlleftboat', is: V('Khung này: mặt trời bên trái, một chiếc thuyền.', 'In this frame the sun is on the left, with a boat.') },
  { k: 'leftbird', x: 1.4, open: 'vwqleftbird', full: 'vwlleftbird', is: V('Khung này: mặt trời bên trái, một con chim.', 'In this frame the sun is on the left, with a bird.') },
  { k: 'rightboat', x: 4.2, open: 'vwqrightboat', full: 'vwlrightboat', is: V('Khung này: mặt trời bên phải, một chiếc thuyền.', 'In this frame the sun is on the right, with a boat.') },
];
const MEMORIES: Told<Shot>[] = [
  { need: 'leftboat', key: 'rv_s62_to_leftboat', words: ['拍'], meant: V('太阳在左边，水上有船，快拍吧: mặt trời trái, có thuyền, CHỤP đi!', '太阳在左边，水上有船，快拍吧: sun on the left, a boat, TAKE it!'), said: V('Tách! Chưa giống tem. Khung tiếp theo.', 'Click! Not the stamp yet. Next frame.') },
  { need: 'rightbird', key: 'rv_s62_to_rightbird', words: ['图'], meant: V('请看这张图，有只鸟，太阳在右边: trong HÌNH có chim, mặt trời phải.', '请看这张图，有只鸟，太阳在右边: in this PICTURE a bird, and the sun on the right.'), said: V('Tách! Gần giống rồi. Nghe tiếp.', 'Click! Closer. Listen on.') },
  { need: 'leftbird', key: 'rv_s62_to_leftbird', words: ['难忘'], meant: V('那只鸟真难忘，太阳在它的左边: con chim KHÓ QUÊN, mặt trời trái.', '那只鸟真难忘，太阳在它的左边: an UNFORGETTABLE bird, and the sun on its left.'), said: V('Tách! Chưa phải. Còn khung cuối: hướng dẫn viên nhớ ra rồi!', 'Click! Not that one. One frame left, and now the guide remembers!') },
  { need: 'rightboat', key: 'rv_s62_to_rightboat', words: ['印象'], meant: V('我对那条船印象很深，太阳在右边: ẤN TƯỢNG về con thuyền, mặt trời phải.', '我对那条船印象很深，太阳在右边: the boat made an IMPRESSION, and the sun was on the right.'), said: V('', '') },
];

const THREE: Record<string, Step> = {
  rv_s62c_intro: yard(halves(tell({
    who: 'villager', name: () => GUIDE, line: () => 'rv_s62_side', next: 'rv_s62c_teach1', watch: ROOM,
    enter: () => { fresh(); show('vwstamp', -2.9, -4.2, .98); guide(-.3, -2.6, { r: .3 }); it(1.4, -2.4, { r: -.4 }); show('vwsilent', 4.3, -4.7, .72); place(4.9, .7); },
    text: () => V('Cầm con tem so với vòm đá. Thuyền, chim, mặt trời: cái nào nằm bên nào?', 'You hold the stamp up against the arch. Boat, bird and sun: what goes on which side?'),
  })), .52),
  rv_s62c_teach1: yard(teach({
    who: 'sandy', next: 'rv_s62c_signs',
    list: [
      { ch: '拍', word: '拍', only: PARTS.拍, say: V('扌 bàn tay ở bên trái. Viết 白 trắng: 拍, tay bấm, đèn loé trắng, CHỤP!', '扌, a hand, is on the left. Write 白, white: 拍, a press, a white flash, to TAKE a photo!'), does: alone('vwsnap') },
      { ch: '图', word: '图', say: V('囗 cái khung, bên trong là 冬: 图, vẽ gọn trong khung, HÌNH!', '囗, a frame, with 冬 inside: 图, drawn in a frame, a PICTURE!'), does: alone('vwquiz') },
      { ch: '片', word: '图片', say: V('片 là tấm gỗ xẻ mỏng. 图 + 片: từng tấm HÌNH ẢNH!', '片 is a thin slice of wood. 图 + 片: PICTURES, one by one!'), does: alone('vwsendpics') },
    ],
    after: V('图 có thể là sơ đồ, 图片 là hình ảnh, còn 拍 là việc bấm máy!', 'A 图 may be a diagram, 图片 are pictures, and 拍 is what you do with a camera!'),
  }), .52),
  rv_s62c_signs: yard(impostor({
    who: 'sandy', words: ['拍', '图', '图片', '推', '袋子', '掉', '修', '取'], next: 'rv_s62c_hear1',
    say: V('Đèn máy ảnh loé, ai cũng giật mình, biển đổ rầm. Tấm nào sai chỗ?', 'The camera flashed, everybody jumped, and the signs fell. Which one is wrong?'),
    after: V('Biển đứng thẳng rồi. Nghe xem ai cần gì!', 'The signs are up. Now hear who needs what!'),
    rounds: [
      { said: V('Đúng! Ba người trước máy ảnh: 拍. Thêm lượt nữa.', 'Right! Three friends and a camera: 拍. Once more.'), stands: [
        { hz: '推', under: thing('vwsnap', .9), lies: true, truth: '拍', words: ['推', '拍'] },
        { hz: '图片', under: thing('vwsendpics', .9), no: V('Từng tấm hình bay qua: 图片 đúng rồi.', 'Pictures fly across: 图片 is right.'), words: ['图片'] },
        { hz: '袋子', under: thing('vufruit', .9), no: V('Có quai, đựng trái cây: 袋子 đúng rồi.', 'It has handles, and holds fruit: 袋子 is right.'), words: ['袋子'] },
      ] },
      { said: V('Đúng! Hình trên điện thoại: 图片. Lượt cuối.', 'Right! Pictures on a phone: 图片. Last one.'), stands: [
        { hz: '修', under: thing('vubike', .9), no: V('Bánh xe méo cần sửa: 修 đúng rồi.', 'A bent wheel to mend: 修 is right.'), words: ['修'] },
        { hz: '取', under: thing('vwsendpics', .9), lies: true, truth: '图片', words: ['取', '图片'] },
        { hz: '拍', under: thing('vwsnap', .9), no: V('Đèn máy ảnh loé: 拍 đúng rồi.', 'A camera and a flash: 拍 is right.'), words: ['拍'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '拍', under: thing('vwsnap', .9), no: V('Cùng nhìn vào máy ảnh: 拍 đúng rồi.', 'They all look at the camera: 拍 is right.'), words: ['拍'] },
        { hz: '图片', under: thing('vwsendpics', .9), no: V('Hình gửi qua điện thoại: 图片 đúng rồi.', 'Pictures sent by phone: 图片 is right.'), words: ['图片'] },
        { hz: '掉', under: thing('vwquiz', .9), lies: true, truth: '图', words: ['掉', '图'] },
      ] },
    ],
  }), .52),
  rv_s62c_hear1: yard(heard(EATER, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s62c_ink1', name: () => EATER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Quỷ Nuốt Chữ nhắc lại lời của khách. Nghe rồi tới đúng hình!', 'The Word-Eater repeats what the visitors said. Listen, and go to the right picture!'),
    after: V('Nó nhớ từng chữ, mà không nuốt chữ nào!', 'It remembers every word, and didn’t swallow a single one!'),
  })), .52),
  rv_s62c_ink1: yard(mend({
    who: 'tripitaka', words: ['拍', '图', '图片'], trace: true, hide: true, next: 'rv_s62c_teach2',
    get only() { return { 拍: PARTS.拍 }; },
    holes: [
      { hz: '拍照', at: 0, caption: V('chụp ảnh', 'to take a photo'), line: '拍' },
      { hz: '看图', at: 1, caption: V('xem hình', 'to look at a picture'), line: '图' },
      { hz: '图片', at: 1, caption: V('hình ảnh', 'pictures'), line: '图片' },
    ],
    say: i => [V('Nhãn trên máy ảnh tróc hết! “CHỤP ảnh”: chữ đầu, 拍.', 'The labels have come off the camera! “To TAKE a photo”: the first character, 拍.'), V('“Xem HÌNH”: chữ cuối, 图.', '“To look at a PICTURE”: the last character, 图.'), V('“HÌNH ẢNH”: chữ cuối, 片.', '“PICTURES”: the last character, 片.')][i],
    after: V('Máy ảnh sẵn sàng. Nhưng phải nhớ ra cảnh cũ đã!', 'The camera is ready. But first, who remembers the old view?'),
  }), .52),
  rv_s62c_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s62c_read',
    list: [
      { ch: '著', word: '著名', only: PARTS.著, say: V('艹 cỏ ở trên. Viết 者: 著, mọc cao cho ai cũng thấy. 著 + 名 tên: NỔI TIẾNG!', '艹, grass, is on top. Write 者: 著, tall enough for all to see. 著 + 名, a name: FAMOUS!'), does: alone('vwpalace') },
      { ch: '印', word: '印象', say: V('Bên phải 卩 là người quỳ, tay đè xuống: 印, in dấu. 印 + 象 hình: ẤN TƯỢNG!', 'On the right 卩, somebody who kneels and presses: 印, to stamp. 印 + 象, an image: an IMPRESSION!'), does: alone('vwfirstmeet') },
      { ch: '忘', word: '难忘', only: PARTS.忘, say: V('亡 mất ở trên. Viết 心 trái tim: 忘, mất khỏi tim là quên. 难 khó + 忘: KHÓ QUÊN!', '亡, to lose, is on top. Write 心, a heart: 忘, to forget. 难, hard + 忘: UNFORGETTABLE!'), does: alone('vwalbum') },
    ],
    after: V('印 cũng là con dấu: ấn tượng là dấu in trong đầu!', '印 is also a stamp: an impression is stamped on your mind!'),
  }), .52),
  rv_s62c_read: yard(readTo({
    who: 'sandy', name: V('Ghi chú sau tấm ảnh', 'Notes on the backs of photos'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['著名', '印象', '难忘'], row: ALBUM, next: 'rv_s62c_hear2',
    say: V('Ba tấm ảnh rơi mất hình, chỉ còn dòng chữ. Đọc từng dòng: nó thuộc về hình nào?', 'Three photos have lost their picture, and only the words are left. Which picture does each belong to?'),
    after: V('Ảnh nào về chỗ nấy!', 'Every photo is back in its place!'),
    notices: [
      { line: 'rv_s62_palace', words: ['著名'], need: 'palace', meant: LINE_C.palace, said: V('Đúng: tường đỏ mái vàng! Dòng tiếp theo.', 'Right: the red walls and golden roofs! Next note.') },
      { line: 'rv_s62_firstmeet', words: ['印象'], need: 'firstmeet', meant: LINE_C.firstmeet, said: V('Đúng: hai người bắt tay! Còn một dòng.', 'Right: the two who shake hands! One left.') },
      { line: 'rv_s62_album', words: ['难忘'], need: 'album', meant: LINE_C.album, said: V('', '') },
    ],
  }), .52),
  rv_s62c_hear2: yard(heard(GUIDE, hearFour({
    row: ALBUM, calls: ALBUM_CALLS, next: 'rv_s62c_say', name: () => GUIDE, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Hướng dẫn viên lật album, nhắc chuyện cũ. Nghe rồi tới đúng hình!', 'The guide leafs through an album, and tells you about it. Listen, and go to the right picture!'),
    after: V('Nhớ giỏi lắm! Vậy còn thác nước thì sao?', 'What a good memory! So what about the waterfall?'),
  })), .52),
  rv_s62c_say: yard(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['请', '帮', '我们', '拍', '张', '照片', '你', '对', '什么', '印象', '最', '深', '这', '次', '旅行', '真', '难忘'], whole: true, next: 'rv_s62c_ink2',
    after: V('Quỷ Nuốt Chữ cười. Giờ dựng lại đúng khung hình ấy!', 'The Word-Eater smiles. Now let’s find that very view!'), rounds: ASKS_C,
  })), .52),
  rv_s62c_ink2: yard(mend({
    who: 'tripitaka', words: ['著名', '印象', '难忘'], hide: true, next: 'rv_s62c_frame',
    get only() { return { 著: PARTS.著, 忘: PARTS.忘 }; },
    holes: [
      { hz: '著名', at: 0, caption: V('nổi tiếng', 'famous'), line: '著名' },
      { hz: '印象', at: 0, caption: V('ấn tượng', 'an impression'), line: '印象' },
      { hz: '难忘', at: 1, caption: V('khó quên', 'unforgettable'), line: '难忘' },
    ],
    say: i => [V('Viết lời đề dưới con tem, từ trí nhớ! “NỔI TIẾNG”: chữ đầu, 著.', 'Write a line below the stamp, from memory! “FAMOUS”: the first character, 著.'), V('“ẤN TƯỢNG”: chữ đầu, 印.', '“An IMPRESSION”: the first character, 印.'), V('“KHÓ QUÊN”: chữ cuối, 忘.', '“UNFORGETTABLE”: the last character, 忘.')][i],
    after: V('Lời đề xong. Giờ nhấc máy ảnh lên!', 'The line is written. Now pick up the camera!'),
  }), .52),
  rv_s62c_frame: yard(heard(GUIDE, filling(SHOTS, MEMORIES, {
    label: V('Nghe rồi chọn đúng khung', 'Listen and choose the frame'), words: ['拍', '图', '难忘', '印象'], next: 'rv_s62c_pig', button: V('Khung này', 'This frame'), slip: 'vwblur',
    say: V('Bốn khung hình. Mặt trời bên nào? Thuyền hay chim? Nghe rồi tới đúng khung!', 'Four frames. Which side is the sun on? A boat, or a bird? Listen, and go to the right one!'),
    oops: V('Nhầm khung! Tấm ảnh chụp trúng ngón tay cái. Nghe lại nhé.', 'Not that frame! You got a photo of a thumb. Listen again.'),
    after: V('Khớp rồi! Mặt trời bên phải, thuyền trên mặt nước, y như con tem!', 'A perfect match! The sun on the right and a boat on the water, just like the stamp!'),
  })), .52),
  rv_s62c_pig: yard(readable(lies({
    words: ['拍', '图片', '印象', '难忘'], next: 'rv_s62c_film',
    say: V('Lượt hai: Bát Giới dán album. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy fills the album. If it fits, walk to 对. If not, to 不对!'),
    after: V('Album của Bát Giới: hai mươi tấm, toàn ảnh bữa trưa.', 'Pigsy’s album has twenty photos, and all of them are of lunch.'),
    rounds: [
      { line: lineOf('rv_s62_snap'), honest: true, words: ['拍'], no: V('Ba người trước máy ảnh: 一起拍照片 là đúng!', 'Three friends and a camera: 一起拍照片 is true!'), scene: () => show('vwsnap', 1.4, .1, .95) },
      { line: lineOf('rv_s62_firstmeet'), honest: false, words: ['印象'], no: V('Đây là cung điện tường đỏ, có ai gặp mặt mà để lại 印象 đâu!', 'That is a red palace, and nobody meets there and leaves an 印象!'), scene: () => show('vwpalace', 1.4, .1, .95) },
      { line: lineOf('rv_s62_sendpics'), honest: false, words: ['图片'], no: V('Đây là quyển album giấy, không có 图片 nào gửi qua điện thoại!', 'That is a paper album, and no 图片 sent by phone!'), scene: () => show('vwalbum', 1.4, .1, .95) },
      { line: lineOf('rv_s62_album'), honest: true, words: ['难忘'], no: V('Quyển album có trái tim: 难忘的旅行 là đúng!', 'An album with a heart: 难忘的旅行 is true!'), scene: () => show('vwalbum', 1.4, .1, .95) },
    ],
  })), .52),
  rv_s62c_film: yard(halves(tell({
    who: 'villager', name: () => EATER, line: () => 'rv_s62_paper', next: 'rv_s62c_end', watch: ROOM,
    enter: () => { show('vwpaper', -2.7, -4.1, 1); it(-.2, -2.6, { r: -.4, mood: 'wave' }); guide(1.6, -2.4, { r: -.4 }); show('vwview', 4.5, -4.7, .55); place(4.9, .7); sfx.good(); },
    text: () => V('Thảo nào nó im lặng: thác nước là tấm rèm giấy khô ran! Phía sau có gì đó...', 'No wonder it makes no sound: the waterfall is a curtain of dry paper! And behind it...'),
  })), .52),
  rv_s62c_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s63a_intro', watch: () => ROOM, card: () => wonCard(STAMP_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s62a_intro') }],
    enter: () => { show('vwstation', -2.8, -3.9, .95); guide(-.3, -2.7, { r: .2, mood: 'cheer' }); it(1.6, -2.5, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...STAMP_C); sfx.win(); later(.6, () => say(lineOf('rv_s62_paper'))); },
    say: V('Sau rèm là một trạm thời tiết. Nó ghi: mưa suốt cả tháng! Mà ở đây khô ran. Hôm khác mình tìm hiểu nhé!', 'Behind the curtain stands a weather station. It says: a whole month of rain! But it is dry here. Let’s look into it another day!'),
  }, .52),
};

for (const [steps, from] of [[ONE, 'rv_s62a_intro'], [TWO, 'rv_s62b_intro'], [THREE, 'rv_s62c_intro']] as const) onMeadow(steps, from, V('Thác nước trên tem', 'The stamp waterfall'));
