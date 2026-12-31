// The Circular Detour (design/stage-58-plan.md): Stage 58, the fifth of Land 4 (HSK 4).
// Chapter 58A picks a road out of a junction by what is said about it. Chapter 58B slows a paper scooter down and parks it.
// Chapter 58C tells the two meanings of 加油 apart: fill up, and come on! Nobody is ever hurt or sent into the traffic: a wrong turn costs one more cup of tea.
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
export const ROAD_A = ['道路', '公路', '高速', '交通', '堵车', '十字路口', '交警'];
export const ROAD_B = ['电动车', '车速', '速度', '前方', '停', '停车', '停车场'];
export const ROAD_C = ['车位', '加油', '加油站', '桥', '路过', '转'];

const DRIVER = V('Bà lái xe', 'The driver'), OFFICER = V('Cảnh sát giao thông', 'The traffic officer'), RADIO = V('Đài trên xe', 'The car radio'), CROWD = V('Tiếng gọi trên đường', 'A voice from the road');

/** On the square by the well, in the morning light or at another hour. */
const yard = (s: Step, when = .34): Step => { const { enter } = s; return at('portrait')(Object.assign(s, { enter: () => { hour(when); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: typeof DRIVER, s: Step): Step => Object.assign(s, { name: () => who });
/** An's grandmother, the first driver, is at the wheel of the paper bus. */
const driver = (x: number, z: number, more: Partial<Guest> = {}): void => put('granny', x, z, more);
/** The traffic officer. */
const police = (x: number, z: number, more: Partial<Guest> = {}): void => put('officer', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the driver is glad when it is right, and Pigsy gets it wrong. */
const acts = (turn: () => number, good: readonly Thing[], bad: Thing) => (right: boolean): void => {
  clearCloth(); if (right) driver(-1.6, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.5, .3, { r: .3, mood: 'angry' });
  show(right ? good[turn()] : bad, 1.2, 0, .9); poof(right);
};
/** The tea stall stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'voteapot', 'Quán trà có cái ấm to. Đi vòng nào cũng thấy nó, nhưng không ai nhắc tới.', 'The stall with the big teapot. Every lap goes past it, but nobody spoke of it.', .9);

// ---- Chapter 58A: Untie the junction -----------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  wide: one(0, 'vowide', 'Xe lu vừa lăn xong, mặt đường rộng và phẳng lì: 新修的公路.', 'The roller is done, and the road is wide and smooth: 新修的公路.', .9),
  rush: one(1, 'vorush', 'Đồng hồ giờ đi làm, xe chen nhau bấm còi: 交通很堵.', 'The clock says rush hour, and cars honk side by side: 交通很堵.', .9),
  night: one(2, 'vonight', 'Trăng lên, xe bật đèn, bên đường có biển cảnh báo: 注意道路安全.', 'The moon is up, the headlights are on, and there is a warning sign: 注意道路安全.', .9),
  fast: one(3, 'vofast', 'Xe phóng vun vút, biển ghi 110 và thành phố lớn: 走高速公路去上海.', 'A car shoots along under a sign with 110 and a big city: 走高速公路去上海.', .9),
};
const LINE_A = {
  night: V('晚上开车要注意道路安全: lái xe buổi tối phải chú ý an toàn ĐƯỜNG SÁ.', '晚上开车要注意道路安全: mind the safety of the ROAD at night.'),
  wide: V('这条新修的公路又宽又平: con ĐƯỜNG QUỐC LỘ mới này vừa rộng vừa phẳng.', '这条新修的公路又宽又平: this new HIGHWAY is wide and smooth.'),
  fast: V('我们开车走高速公路去上海: đi đường CAO TỐC đến Thượng Hải.', '我们开车走高速公路去上海: we take the EXPRESSWAY to Shanghai.'),
  rush: V('早上上班时间交通很堵: giờ đi làm GIAO THÔNG rất ùn tắc.', '早上上班时间交通很堵: the TRAFFIC is terrible in the rush hour.'),
  jam: V('上班路上堵车，我差点儿迟到了: TẮC ĐƯỜNG, suýt nữa thì muộn.', '上班路上堵车，我差点儿迟到了: a TRAFFIC JAM, and I was almost late.'),
  cross: V('在前面的十字路口向右转: rẽ phải ở NGÃ TƯ phía trước.', '在前面的十字路口向右转: turn right at the CROSSROADS ahead.'),
  police: V('路口有交警在指挥交通: ở ngã tư có CẢNH SÁT GIAO THÔNG.', '路口有交警在指挥交通: a TRAFFIC OFFICER stands at the crossing.'),
};
const CALLS_A: Call[] = [
  { need: 'fast', words: ['高速'], short: 'rv_s58_fast', full: 'rv_s58_fast_not', meant: LINE_A.fast },
  { need: 'night', words: ['道路'], short: 'rv_s58_night', full: 'rv_s58_night_not', meant: LINE_A.night },
  { need: 'rush', words: ['交通'], short: 'rv_s58_rush', full: 'rv_s58_rush_not', meant: LINE_A.rush },
  { need: 'wide', words: ['公路'], short: 'rv_s58_wide', full: 'rv_s58_wide_not', meant: LINE_A.wide },
];
const JUNCTION: Row = {
  police: one(0, 'vopolice', 'Người đội mũ trắng, mặc áo phản quang, giơ tay giữa dòng xe: 交警.', 'A white cap, a bright vest, and an arm held out between the cars: 交警.', .9),
  cross: one(1, 'vocross', 'Hai con đường cắt nhau, mũi tên chỉ sang phải: 十字路口向右转.', 'Two roads cross, and an arrow points to the right: 十字路口向右转.', .9),
  spare: spare(2),
  jam: one(3, 'vojam', 'Xe nối đuôi nhau đứng im, đồng hồ đã 8:59: 堵车，差点儿迟到.', 'Cars nose to tail, and it is already 8:59: 堵车，差点儿迟到.', .9),
};
const JUNCTION_CALLS: Call[] = [
  { need: 'jam', words: ['堵车'], short: 'rv_s58_jam', full: 'rv_s58_jam_not', meant: LINE_A.jam },
  { need: 'police', words: ['交警'], short: 'rv_s58_police', full: 'rv_s58_police_not', meant: LINE_A.police },
  { need: 'cross', words: ['十字路口'], short: 'rv_s58_cross', full: 'rv_s58_cross_not', meant: LINE_A.cross },
];

let turnA = 0;
const askA = (): void => { (turnA === 2 ? police : driver)(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['vojam', 'vofast', 'vocross'] as const)[turnA] ?? 'vocross', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['vojam', 'vofast', 'vopolice'], 'voseven');
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['前面', '后面'], ['的公路', '的饭店'], ['堵车了', '开门了']], want: ['前面', '的公路', '堵车了'], about: ['前面', '公路', '堵车'], line: lineOf('rv_s58_ask_jam'), does: actA,
    say: V('Bà lái xe sắp lao thẳng vào đám kẹt. Báo ngay: ĐƯỜNG PHÍA TRƯỚC TẮC RỒI!', 'The driver is heading straight for the jam. Warn her: THE HIGHWAY AHEAD IS JAMMED!'), said: V('Phanh kít! Kịp thời. Vậy đi đường nào bây giờ?', 'The brakes squeal, just in time. So which way now?'),
    gag: got => told(got.join(''), `${{ 的公路: 'Quốc lộ', 的饭店: 'Quán ăn' }[got[1]]} ${{ 前面: 'phía trước', 后面: 'phía sau' }[got[0]]} ${{ 堵车了: 'tắc đường rồi', 开门了: 'mở cửa rồi' }[got[2]]}.`, `The ${{ 的公路: 'highway', 的饭店: 'restaurant' }[got[1]]} ${{ 前面: 'ahead', 后面: 'behind us' }[got[0]]} ${{ 堵车了: 'is jammed', 开门了: 'is open' }[got[2]]}.`, [
      V('Cả xe ngoái lại nhìn phía sau, đằng trước thì kẹt cứng. PHÍA TRƯỚC là 前面.', 'The whole bus looks back, and in front nothing moves. AHEAD is 前面.'), V('Bát Giới nhảy xuống: “Quán nào? Ta gỡ kẹt cho, bằng miệng!” ĐƯỜNG QUỐC LỘ là 公路.', 'Pigsy jumps off. “Which restaurant? I’ll clear it, with my mouth!” The HIGHWAY is 公路.'), V('Ai cũng ùa lên để xem khai trương, đám kẹt dài gấp đôi. TẮC ĐƯỜNG là 堵车.', 'Everybody rushes to the grand opening, and the queue is twice as long. A TRAFFIC JAM is 堵车.')], got, ['前面', '的公路', '堵车了']) },
  { slots: [['我们', '他们'], ['走', '错过'], ['高速公路', '飞机场']], want: ['我们', '走', '高速公路'], about: ['我们', '走', '高速', '公路'], line: lineOf('rv_s58_ask_fast'), does: actA,
    say: V('Đường làng thì quanh co. Đề nghị với bà: CHÚNG TA ĐI ĐƯỜNG CAO TỐC!', 'The back roads twist and turn. Tell her: WE TAKE THE EXPRESSWAY!'), said: V('Bà lái xe gật đầu. Nhưng giữa ngã tư có ai đang vẫy tay kìa?', 'The driver nods. But who is waving in the middle of the junction?'),
    gag: got => told(got.join(''), `${{ 我们: 'Chúng ta', 他们: 'Họ' }[got[0]]} ${{ 走: 'đi', 错过: 'lỡ' }[got[1]]} ${{ 高速公路: 'đường cao tốc', 飞机场: 'sân bay' }[got[2]]}.`, `${{ 我们: 'We', 他们: 'They' }[got[0]]} ${{ 走: 'take', 错过: 'miss' }[got[1]]} the ${{ 高速公路: 'expressway', 飞机场: 'airport' }[got[2]]}.`, [
      V('Bà lái xe nhường đường cho “họ”, rồi ngồi đợi mãi. CHÚNG TA là 我们.', 'The driver lets “them” go first, and waits and waits. WE is 我们.'), V('Lối lên cao tốc vụt qua cửa sổ. Lại gặp quán trà! ĐI là 走.', 'The ramp flies past the window, and here is the tea stall again! To TAKE a road is 走.'), V('Xe buýt chạy ra đường băng, ngơ ngác tìm cánh của mình. ĐƯỜNG CAO TỐC là 高速公路.', 'The bus rolls onto the runway and looks for its wings. The EXPRESSWAY is 高速公路.')], got, ['我们', '走', '高速公路']) },
  { slots: [['交警', '医生'], ['在', '不在'], ['十字路口', '床上']], want: ['交警', '在', '十字路口'], about: ['交警', '在', '十字路口'], line: lineOf('rv_s58_ask_police'), does: actA,
    say: V('Bà không biết hỏi đường ai. Chỉ cho bà: CẢNH SÁT GIAO THÔNG Ở NGÃ TƯ!', 'She doesn’t know whom to ask. Tell her: THE TRAFFIC OFFICER IS AT THE CROSSROADS!'),
    gag: got => told(got.join(''), `${{ 交警: 'Cảnh sát giao thông', 医生: 'Bác sĩ' }[got[0]]} ${{ 在: 'ở', 不在: 'không ở' }[got[1]]} ${{ 十字路口: 'ngã tư', 床上: 'trên giường' }[got[2]]}.`, `The ${{ 交警: 'traffic officer', 医生: 'doctor' }[got[0]]} ${{ 在: 'is', 不在: 'is not' }[got[1]]} ${{ 十字路口: 'at the crossroads', 床上: 'in bed' }[got[2]]}.`, [
      V('Bác sĩ đứng giữa đường nghe tim từng chiếc xe. CẢNH SÁT GIAO THÔNG là 交警.', 'A doctor stands in the road and listens to the heart of every car. A TRAFFIC OFFICER is 交警.'), V('Bà quay xe đi tìm chỗ khác. Thêm một vòng, thêm một chén trà! Ở là 在.', 'She turns round to look somewhere else. One more lap, one more cup! To BE there is 在.'), V('Người chỉ đường đắp chăn, giơ tay xin thêm năm phút. NGÃ TƯ là 十字路口.', 'Tucked up in a blanket, a hand asks for five more minutes. The CROSSROADS is 十字路口.')], got, ['交警', '在', '十字路口']) },
];

type Way = 'jam' | 'trees' | 'ramp' | 'cross';
const WAYS: Spot<Way>[] = [
  { k: 'cross', x: -4.2, open: 'voqcross', full: 'volcross', is: V('Biển này vẽ hai đường cắt nhau và cột đèn đỏ, vàng, xanh.', 'This sign shows two roads that cross, and a set of traffic lights.') },
  { k: 'ramp', x: -1.4, open: 'voqramp', full: 'volramp', is: V('Biển này vẽ lối dốc đi lên, số 110 và chiếc máy bay.', 'This sign shows a ramp, the number 110 and a plane.') },
  { k: 'jam', x: 1.4, open: 'voqjam', full: 'voljam', is: V('Biển này vẽ ba chiếc xe nối đuôi, trên đường xe đứng im.', 'This sign shows three cars nose to tail, and nothing on the road moves.') },
  { k: 'trees', x: 4.2, open: 'voqtrees', full: 'voltrees', is: V('Biển này vẽ con đường thẳng, hai bên toàn cây.', 'This sign shows a straight road with trees on both sides.') },
];
const DIRECTED: Told<Way>[] = [
  { need: 'jam', key: 'rv_s58_road_jam', words: ['堵车'], meant: V('那边堵车了，别走那边: bên đó TẮC ĐƯỜNG, đừng đi.', '那边堵车了，别走那边: there is a JAM over there, don’t go.'), said: V('Đúng chỗ kẹt! Rào lại, khỏi ai chui vào. Nghe tiếp.', 'That is the jam! It is closed off now. Listen on.') },
  { need: 'trees', key: 'rv_s58_road_trees', words: ['公路'], meant: V('公路旁边有很多树: bên ĐƯỜNG QUỐC LỘ có rất nhiều cây.', '公路旁边有很多树: there are many trees along the HIGHWAY.'), said: V('Con đường rợp bóng cây hiện ra! Nghe tiếp.', 'And there is the road with the trees! Listen on.') },
  { need: 'cross', key: 'rv_s58_road_cross', words: ['十字路口'], meant: V('到了十字路口，先看红绿灯: tới NGÃ TƯ, nhìn đèn trước.', '到了十字路口，先看红绿灯: at the CROSSROADS, look at the lights first.'), said: V('Đèn bật xanh! Chỉ còn một lối nữa.', 'The light turns green! Only one way is left.') },
  { need: 'ramp', key: 'rv_s58_road_ramp', words: ['高速'], meant: V('从这里上高速，去机场: từ đây lên CAO TỐC, đi sân bay.', '从这里上高速，去机场: get on the EXPRESSWAY here, for the airport.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s58a_intro: yard(halves(tell({
    who: 'villager', name: () => DRIVER, line: () => 'rv_s58_round', next: 'rv_s58a_teach1', watch: ROOM,
    enter: () => { fresh(); show('vnsigns', -2.7, -4.2, .92); driver(-.3, -2.6, { r: -.3, mood: 'wave' }); police(1.7, -2.5, { r: -.3 }); show('voteapot', 4, -4.2, .72); place(4.9, .7); },
    text: () => V('Biển nào cũng chỉ vào nhau! Sáu vòng, sáu lần gặp quán trà, sáu chén miễn phí.', 'Every sign points at another one! Six laps, six times past the tea stall, six free cups.'),
  }))),
  rv_s58a_teach1: yard(teach({
    who: 'sandy', next: 'rv_s58a_signs',
    list: [
      { ch: '道', word: '道路', only: PARTS.道, say: V('辶 bước đi ở dưới. Viết 首 cái đầu: 道, con đường. 道 + 路: ĐƯỜNG SÁ!', '辶, to walk, is below. Write 首, a head: 道, a way. 道 + 路: ROADS!'), does: alone('vonight') },
      { ch: '公', word: '公路', say: V('八 chia ra, 厶 cái riêng: chia cho mọi người, 公, của chung. 公 + 路: QUỐC LỘ!', '八, to share out, 厶, what is one’s own: 公, public. 公 + 路: a HIGHWAY!'), does: alone('vowide') },
      { ch: '速', word: '高速', only: PARTS.速, say: V('辶 bước đi ở dưới. Viết 束 bó lại: 速, nhanh. 高 cao + 速: CAO TỐC!', '辶, to walk, is below. Write 束, a bundle: 速, speed. 高, high + 速: an EXPRESSWAY!'), does: alone('vofast') },
      { ch: '交', word: '交通', say: V('Người bắt chéo chân: 交, giao nhau. 交 + 通 thông suốt: GIAO THÔNG!', 'Somebody with crossed legs: 交, to cross. 交 + 通, to get through: TRAFFIC!'), does: alone('vorush') },
    ],
    after: V('公路 là đường lớn cho xe, 高速公路 là đường lớn chạy thật nhanh!', '公路 is a big road for cars, and 高速公路 is one where they go really fast!'),
  })),
  rv_s58a_signs: yard(impostor({
    who: 'sandy', words: ['道路', '公路', '高速', '交通', '错过', '时间表', '秒', '表'], next: 'rv_s58a_hear1',
    say: V('Mấy tấm biển mải cãi nhau, treo nhầm chỗ. Tấm nào sai?', 'The signs were busy quarrelling, and one hangs in the wrong place. Which one?'),
    after: V('Biển thôi cãi nhau. Mở đài nghe tin giao thông!', 'The signs have made peace. Now switch on the traffic news!'),
    rounds: [
      { said: V('Đúng! Xe phóng vun vút dưới biển 110: 高速. Thêm lượt nữa.', 'Right! A car shoots along under a 110 sign: 高速. Once more.'), stands: [
        { hz: '新公路', under: thing('vowide', .9), no: V('Đường mới, xe lu vừa lăn xong: 新公路 đúng rồi.', 'A new road, and the roller is still there: 新公路 is right.'), words: ['公路'] },
        { hz: '错过', under: thing('vofast', .9), lies: true, truth: '高速', words: ['错过', '高速'] },
        { hz: '时间表', under: thing('vmsheet', .9), no: V('Bảng kẻ ô có ngày, có giờ: 时间表 đúng rồi.', 'A table with days and hours: 时间表 is right.'), words: ['时间表'] },
      ] },
      { said: V('Đúng! Giờ đi làm, xe chen kín đường: 交通. Lượt cuối.', 'Right! Rush hour, and the road is full: 交通. Last one.'), stands: [
        { hz: '道路', under: thing('vonight', .9), no: V('Con đường ban đêm: 道路 đúng rồi.', 'A road at night: 道路 is right.'), words: ['道路'] },
        { hz: '十秒', under: thing('vnten', .9), no: V('Đồng hồ bấm giây ghi số 10: 十秒 đúng rồi.', 'A stopwatch with a 10 on it: 十秒 is right.'), words: ['秒'] },
        { hz: '时间表', under: thing('vorush', .9), lies: true, truth: '交通', words: ['时间表', '交通'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '新表', under: thing('vonight', .9), lies: true, truth: '道路', words: ['表', '道路'] },
        { hz: '高速', under: thing('vofast', .9), no: V('Xe chạy rất nhanh: 高速 đúng rồi.', 'A car at high speed: 高速 is right.'), words: ['高速'] },
        { hz: '新公路', under: thing('vowide', .9), no: V('Đường mới vừa rộng vừa phẳng: 新公路 đúng rồi.', 'A new road, wide and smooth: 新公路 is right.'), words: ['公路'] },
      ] },
    ],
  })),
  rv_s58a_hear1: yard(hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s58a_ink1', name: () => RADIO, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Đài báo tin giao thông, lẫn tiếng còi xe. Nghe rồi tới đúng hình!', 'The traffic news, with a lot of honking. Listen, and go to the right picture!'),
    after: V('Còi inh ỏi mà bạn vẫn nghe ra hết!', 'All that honking, and you heard every word!'),
  })),
  rv_s58a_ink1: yard(mend({
    who: 'tripitaka', words: ['道路', '公路', '高速', '交通'], trace: true, hide: true, next: 'rv_s58a_teach2',
    get only() { return { 道: PARTS.道, 速: PARTS.速 }; },
    holes: [
      { hz: '道路', at: 0, caption: V('đường sá', 'roads'), line: '道路' },
      { hz: '公路', at: 0, caption: V('quốc lộ', 'a highway'), line: '公路' },
      { hz: '高速', at: 1, caption: V('cao tốc', 'high speed'), line: '高速' },
      { hz: '交通', at: 0, caption: V('giao thông', 'traffic'), line: '交通' },
    ],
    say: i => [V('Nắng làm phai hết biển báo! “ĐƯỜNG SÁ”: chữ đầu, 道.', 'The sun has bleached the signs! “ROADS”: the first character, 道.'), V('“QUỐC LỘ”: chữ đầu, 公.', '“A HIGHWAY”: the first character, 公.'), V('“CAO TỐC”: chữ cuối, 速.', '“HIGH SPEED”: the last character, 速.'), V('“GIAO THÔNG”: chữ đầu, 交.', '“TRAFFIC”: the first character, 交.')][i],
    after: V('Biển rõ rồi. Nhưng xe vẫn đứng im!', 'The signs are clear. But the cars still don’t move!'),
  })),
  rv_s58a_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s58a_read',
    list: [
      { ch: '堵', word: '堵车', only: PARTS.堵, say: V('土 đất ở bên trái. Viết 者: 堵, đắp đất bít lối. 堵 + 车: TẮC ĐƯỜNG!', '土, earth, is on the left. Write 者: 堵, to block the way with earth. 堵 + 车: a TRAFFIC JAM!'), does: alone('vojam') },
      { ch: '字', word: '十字路口', say: V('宀 mái nhà, 子 đứa trẻ tập viết: 字, chữ. Đường cắt như chữ 十: 十字路口, NGÃ TƯ!', '宀, a roof, and 子, a child who learns to write: 字. Roads that cross like 十: a CROSSROADS!'), does: alone('vocross') },
      { ch: '警', word: '交警', only: PARTS.警, say: V('敬 kính ở trên. Viết 言 lời nói: 警, nhắc nhở. 交通 + 警: CẢNH SÁT GIAO THÔNG!', '敬, respect, is on top. Write 言, words: 警, to warn. 交通 + 警: a TRAFFIC OFFICER!'), does: alone('vopolice') },
    ],
    after: V('十字路口 mà 堵车 thì phải nhờ 交警!', 'When the 十字路口 has a 堵车, you need a 交警!'),
  })),
  rv_s58a_read: yard(readTo({
    who: 'sandy', name: V('Tin nhắn của tài xế', 'The driver’s messages'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Gửi ở đây', 'Send it here'), words: ['堵车', '十字路口', '交警'], row: JUNCTION, next: 'rv_s58a_hear2',
    say: V('Ba tin nhắn từ mấy xe phía trước. Đọc từng tin: nó gửi từ đâu?', 'Three messages from the cars in front. Read each one: where was it sent from?'),
    after: V('Tin nào cũng rõ. Còn quán trà thì không ai nhắn!', 'Every message is clear. And nobody wrote about the tea stall!'),
    notices: [
      { line: 'rv_s58_cross', words: ['十字路口'], need: 'cross', meant: LINE_A.cross, said: V('Đúng: hai đường cắt nhau, rồi rẽ phải! Tin tiếp theo.', 'Right: two roads cross, and then to the right! Next message.') },
      { line: 'rv_s58_jam', words: ['堵车'], need: 'jam', meant: LINE_A.jam, said: V('Đúng: 8 giờ 59 vẫn kẹt cứng! Còn một tin.', 'Right: 8:59, and still stuck! One left.') },
      { line: 'rv_s58_police', words: ['交警'], need: 'police', meant: LINE_A.police, said: V('', '') },
    ],
  })),
  rv_s58a_hear2: yard(heard(DRIVER, hearFour({
    row: JUNCTION, calls: JUNCTION_CALLS, next: 'rv_s58a_say', name: () => DRIVER, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Điện thoại hết pin, bà lái xe đọc to cho cả xe nghe. Nghe rồi tới đúng hình!', 'The phone is dead, so the driver tells the whole bus. Listen, and go to the right picture!'),
    after: V('Không cần màn hình, cứ nghe là thấy!', 'No screen needed: you can see it with your ears!'),
  }))),
  rv_s58a_say: yard(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['前面', '公路', '堵车', '我们', '走', '高速', '交警', '在', '十字路口'], whole: true, next: 'rv_s58a_ink2',
    after: V('Bà lái xe tấp vào lề, đợi cảnh sát giao thông chỉ đường.', 'The driver pulls over, and waits for the officer to show the way.'), rounds: ASKS_A,
  }))),
  rv_s58a_ink2: yard(mend({
    who: 'tripitaka', words: ['堵车', '十字路口', '交警'], hide: true, next: 'rv_s58a_route',
    get only() { return { 堵: PARTS.堵, 路: PARTS.路, 警: PARTS.警 }; },
    holes: [
      { hz: '堵车', at: [0, 1], caption: V('tắc đường', 'a traffic jam'), line: '堵车' },
      { hz: '十字路口', at: [0, 1, 2, 3], caption: V('ngã tư', 'a crossroads'), line: '十字路口' },
      { hz: '交警', at: [0, 1], caption: V('cảnh sát giao thông', 'a traffic officer'), line: '交警' },
    ],
    say: i => [V('Vẽ lại bản đồ tắc đường, từ trí nhớ! “TẮC ĐƯỜNG”: 堵, rồi 车.', 'Draw the map of the jam, from memory! “A TRAFFIC JAM”: 堵, then 车.'), V('“NGÃ TƯ”: 十, 字, 路, rồi 口.', '“A CROSSROADS”: 十, 字, 路, then 口.'), V('“CẢNH SÁT GIAO THÔNG”: 交, rồi 警.', '“A TRAFFIC OFFICER”: 交, then 警.')][i],
    after: V('Bản đồ xong. Bốn ngả đường, bốn tấm biển xám xịt!', 'The map is done. Four ways, and four grey signs!'),
  })),
  rv_s58a_route: yard(heard(OFFICER, filling(WAYS, DIRECTED, {
    label: V('Nghe rồi chọn ngả đường', 'Listen and choose the road'), words: ['堵车', '公路', '十字路口', '高速'], next: 'rv_s58a_pig', button: V('Ngả này', 'This way'), slip: 'voseven',
    say: V('Cảnh sát tả từng ngả đường. Nghe rồi bật sáng đúng tấm biển!', 'The officer tells you about each road. Listen, and light the right sign!'),
    oops: V('Rẽ nhầm, chạy một vòng, lại quán trà! Uống thêm chén thứ bảy, rồi nghe lại nhé.', 'A wrong turn, one more lap, and here is the tea stall! Have a seventh cup, and listen again.'),
    after: V('Bốn tấm biển cùng sáng. Nút thắt được gỡ rồi!', 'All four signs are lit. The knot is undone!'),
  }))),
  rv_s58a_pig: yard(readable(lies({
    words: ['高速', '堵车', '交警', '公路'], next: 'rv_s58a_end',
    say: V('Lượt hai: Bát Giới thổi còi chỉ đường. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy has got hold of the whistle. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới trả còi: “Thổi còi đói bụng quá.”', 'Pigsy gives back the whistle. “All that blowing makes me hungry.”'),
    rounds: [
      { line: lineOf('rv_s58_jam'), honest: false, words: ['堵车'], no: V('Đường mới rộng thênh thang, có xe nào 堵车 đâu!', 'A brand new, empty road, and no 堵车 anywhere!'), scene: () => show('vowide', 1.4, .1, .95) },
      { line: lineOf('rv_s58_police'), honest: true, words: ['交警'], no: V('Mũ trắng, áo phản quang, giơ tay giữa dòng xe: 路口有交警 là đúng!', 'A white cap, a bright vest, an arm held out: 路口有交警 is true!'), scene: () => show('vopolice', 1.4, .1, .95) },
      { line: lineOf('rv_s58_fast'), honest: true, words: ['高速'], no: V('Biển 110, xe chạy vun vút: 走高速公路 là đúng!', 'A 110 sign, and a car at full speed: 走高速公路 is true!'), scene: () => show('vofast', 1.4, .1, .95) },
      { line: lineOf('rv_s58_wide'), honest: false, words: ['公路'], no: V('Đây là quán trà, làm gì có 新修的公路!', 'That is a tea stall, and no 新修的公路!'), scene: () => show('voteapot', 1.4, .1, .95) },
    ],
  }))),
  rv_s58a_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s58b_intro', watch: () => ROOM, card: () => wonCard(ROAD_A, g),
    enter: () => { show('voopen', -2.8, -4, .95); driver(-.3, -2.7, { r: .2, mood: 'cheer' }); police(1.7, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...ROAD_A); sfx.win(); },
    say: V('Ngã tư thông rồi! Nhưng một chiếc xe điện bằng giấy vừa phóng vèo qua. Nghỉ ở đây hay đi tiếp?', 'The junction is clear! But a paper scooter has just shot past. Rest here, or go on?'),
  }),
};

// ---- Chapter 58B: A place to stop --------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  metro: one(0, 'vometro', 'Biển ghi mũi tên đi thẳng, chữ M và 1 km, xa xa là lối xuống ga: 前方一公里.', 'The sign has an arrow straight on, an M and 1 km, and there are the stairs: 前方一公里.', .9),
  limit: one(1, 'volimit', 'Biển tròn viền đỏ ghi số 30, bên đường có trẻ con và một con ốc sên: 车速不能太快.', 'A round sign with a red rim and a 30, children by the road, and a snail: 车速不能太快.', .9),
  quick: one(2, 'voquick', 'Xe đua, cờ ca rô, đồng hồ chỉ 80: 速度很快.', 'A racing car, a chequered flag, and a dial at 80: 速度很快.', .9),
  ebike: one(3, 'voebike', 'Người đeo cặp, ngồi trên xe điện chạy tới tòa nhà công ty: 骑电动车去上班.', 'Somebody with a briefcase rides a scooter to the office: 骑电动车去上班.', .9),
};
const LINE_B = {
  ebike: V('他每天骑电动车去上班: hằng ngày đi làm bằng XE ĐIỆN.', '他每天骑电动车去上班: to work on an ELECTRIC SCOOTER every day.'),
  limit: V('这条路车速不能太快: TỐC ĐỘ XE trên đường này không được quá nhanh.', '这条路车速不能太快: your DRIVING SPEED can’t be too high on this road.'),
  quick: V('这辆车的速度很快: TỐC ĐỘ của chiếc xe này rất nhanh.', '这辆车的速度很快: the SPEED of this car is very high.'),
  metro: V('前方一公里就是地铁站: PHÍA TRƯỚC một ki-lô-mét là ga tàu điện ngầm.', '前方一公里就是地铁站: the underground is one kilometre AHEAD.'),
  clear: V('外面的雨终于停了: mưa bên ngoài cuối cùng cũng TẠNH, ngừng rồi.', '外面的雨终于停了: the rain has STOPPED at last.'),
  kerb: V('这条路边不能停车: bên đường này không được ĐỖ XE.', '这条路边不能停车: you can’t PARK by this road.'),
  lot: V('超市前面有一个停车场: trước siêu thị có một BÃI ĐỖ XE.', '超市前面有一个停车场: there is a PARKING LOT in front of the supermarket.'),
};
const CALLS_B: Call[] = [
  { need: 'quick', words: ['速度'], short: 'rv_s58_quick', full: 'rv_s58_quick_not', meant: LINE_B.quick },
  { need: 'metro', words: ['前方'], short: 'rv_s58_metro', full: 'rv_s58_metro_not', meant: LINE_B.metro },
  { need: 'ebike', words: ['电动车'], short: 'rv_s58_ebike', full: 'rv_s58_ebike_not', meant: LINE_B.ebike },
  { need: 'limit', words: ['车速'], short: 'rv_s58_limit', full: 'rv_s58_limit_not', meant: LINE_B.limit },
];
const HALTS: Row = {
  lot: one(0, 'volot', 'Trước siêu thị có biển P và mấy ô kẻ vạch trắng: 停车场.', 'A P sign and white bays in front of a supermarket: 停车场.', .9),
  spare: spare(1),
  clear: one(2, 'voclear', 'Cầu vồng, nắng lên, ô đã gập lại: 雨终于停了.', 'A rainbow, the sun, and a folded umbrella: 雨终于停了.', .9),
  kerb: one(3, 'vokerb', 'Biển P bị gạch chéo, cảnh sát xua tay với chiếc xe bên lề: 不能停车.', 'A P crossed out, and an officer waves a car on: 不能停车.', .9),
};
const HALT_CALLS: Call[] = [
  { need: 'kerb', words: ['停车'], short: 'rv_s58_kerb', full: 'rv_s58_kerb_not', meant: LINE_B.kerb },
  { need: 'clear', words: ['停'], short: 'rv_s58_clear', full: 'rv_s58_clear_not', meant: LINE_B.clear },
  { need: 'lot', words: ['停车场'], short: 'rv_s58_lot', full: 'rv_s58_lot_not', meant: LINE_B.lot },
];

let turnB = 0;
const askB = (): void => { (turnB === 1 ? driver : police)(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['voover', 'voahead', 'volot'] as const)[turnB] ?? 'volot', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['volimit', 'volot', 'voparked'], 'voseven');
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['车速', '衣服'], ['别太', '应该很'], ['快', '贵']], want: ['车速', '别太', '快'], about: ['车速', '别', '太', '快'], line: lineOf('rv_s58_ask_slow'), does: actB,
    say: V('Xe điện giấy phóng vèo vèo. Hô to: ĐỪNG CHẠY XE NHANH QUÁ!', 'The paper scooter whizzes round and round. Shout: DON’T DRIVE TOO FAST!'), said: V('Người lái xe giấy giật mình, bóp phanh. Nhưng dừng ở đâu bây giờ?', 'The paper rider jumps, and brakes. But where can the scooter stop?'),
    gag: got => told(got.join(''), `${{ 车速: 'Tốc độ xe', 衣服: 'Quần áo' }[got[0]]} ${{ 别太: 'đừng quá', 应该很: 'nên thật' }[got[1]]} ${{ 快: 'nhanh', 贵: 'đắt' }[got[2]]}.`, `${{ 车速: 'Your speed', 衣服: 'Clothes' }[got[0]]} ${{ 别太: 'should not be too', 应该很: 'should be very' }[got[1]]} ${{ 快: got[0] === '车速' ? 'high' : 'fast', 贵: 'expensive' }[got[2]]}.`, [
      V('Người lái xe giấy sờ áo mình: “Áo tôi có chạy đâu!” TỐC ĐỘ XE là 车速.', 'The paper rider looks down. “But my clothes aren’t moving!” DRIVING SPEED is 车速.'), V('Xe điện rú lên, cảnh vật hai bên chạy theo không kịp. ĐỪNG QUÁ là 别太.', 'The scooter roars off, and the scenery can’t keep up. NOT TOO is 别太.'), V('Người lái xe giấy lục ví tìm tiền lẻ, tay vẫn vít ga. NHANH là 快.', 'The rider looks for small change, and is as fast as ever. FAST is 快.')], got, ['车速', '别太', '快']) },
  { slots: [['前方', '昨天'], ['有', '没有'], ['停车场', '飞机']], want: ['前方', '有', '停车场'], about: ['前方', '有', '停车场'], line: lineOf('rv_s58_ask_lot'), does: actB,
    say: V('Người lái xe giấy ngó quanh. Chỉ giúp: PHÍA TRƯỚC CÓ BÃI ĐỖ XE!', 'The paper rider looks around. Tell the way: THERE IS A PARKING LOT AHEAD!'), said: V('Thấy biển P rồi! Nhưng đỗ vào ô nào đây?', 'There is the P! But which bay is it?'),
    gag: got => told(got.join(''), `${{ 前方: 'Phía trước', 昨天: 'Hôm qua' }[got[0]]} ${{ 有: 'có', 没有: 'không có' }[got[1]]} ${{ 停车场: 'bãi đỗ xe', 飞机: 'máy bay' }[got[2]]}.`, `${{ 有: 'There is', 没有: 'There is no' }[got[1]]} ${{ 停车场: 'parking lot', 飞机: 'plane' }[got[2]]} ${{ 前方: 'ahead', 昨天: '(but yesterday)' }[got[0]]}.`, [
      V('Người lái xe giấy cố chạy lùi về hôm qua. PHÍA TRƯỚC là 前方.', 'The paper rider tries to drive back into yesterday. AHEAD is 前方.'), V('Thở dài, quay đầu. Lại qua quán trà! CÓ là 有.', 'With a sigh the scooter turns round, and passes the tea stall again! There IS is 有.'), V('Người lái xe giấy cúi rạp đầu, sợ máy bay sà xuống. BÃI ĐỖ XE là 停车场.', 'The paper rider ducks, for fear of a low plane. A PARKING LOT is 停车场.')], got, ['前方', '有', '停车场']) },
  { slots: [['电动车', '茶'], ['停在', '卖给'], ['这里', '医生']], want: ['电动车', '停在', '这里'], about: ['电动车', '停', '在', '这里'], line: lineOf('rv_s58_ask_here'), does: actB,
    say: V('Còn đúng một ô trống. Chỉ vào nó mà nói: XE ĐIỆN ĐỖ Ở ĐÂY!', 'There is just one free bay. Point at it and say: THE SCOOTER PARKS HERE!'),
    gag: got => told(got.join(''), `${{ 电动车: 'Xe điện', 茶: 'Trà' }[got[0]]} ${{ 停在: 'đỗ ở', 卖给: 'bán cho' }[got[1]]} ${{ 这里: got[1] === '停在' ? 'đây' : 'chỗ này', 医生: got[1] === '停在' ? 'chỗ bác sĩ' : 'bác sĩ' }[got[2]]}.`, `The ${{ 电动车: 'scooter', 茶: 'tea' }[got[0]]} ${{ 停在: 'parks', 卖给: 'is sold' }[got[1]]} ${{ 这里: got[1] === '停在' ? 'here' : 'to this place', 医生: got[1] === '停在' ? 'on the doctor' : 'to the doctor' }[got[2]]}.`, [
      V('Bảy chén trà nằm ngay ngắn trong ô, xe thì vẫn ngoài đường. XE ĐIỆN là 电动车.', 'Seven cups of tea stand neatly in the bay, and the scooter is still on the road. An ELECTRIC SCOOTER is 电动车.'), V('Có người trả giá luôn, xe chưa kịp tắt máy. ĐỖ Ở là 停在.', 'Somebody makes an offer before the motor is even off. To PARK AT is 停在.'), V('Bác sĩ lắc đầu: “Phòng khám không nhận xe.” Ở ĐÂY là 这里.', 'The doctor shakes a finger. “No scooters in my clinic.” HERE is 这里.')], got, ['电动车', '停在', '这里']) },
];

/** The paper scooter, from the road into its bay. */
const PARKING: Scene[] = [
  { strip: 'voover', start: '□太快，请慢一点儿。', want: '车速', signs: ['停车场', '车速', '交警'], line: 'rv_s58_park_speed', words: ['车速'], about: V('Biển ghi 30, đồng hồ trên xe chỉ 60! Cái gì nhanh quá?', 'The sign says 30, and the dial says 60! What is too high?'), said: V('Đúng: TỐC ĐỘ XE! Xe chậm lại, cảnh vật hai bên thở phào.', 'Right: the DRIVING SPEED! The scooter slows down, and the scenery can breathe again.'),
    oops: { 停车场: ['volot', V('停车场 là bãi đỗ xe. Bãi đỗ nằm yên một chỗ, có chạy nhanh đâu!', '停车场 is a parking lot. It stays where it is, and is never too fast!')], 交警: ['vopolice', V('交警 là cảnh sát giao thông. Đồng hồ này gắn trên xe, đo tốc độ của xe!', '交警 is the traffic officer. This dial is on the scooter, and tells how fast it goes!')] } },
  { strip: 'voahead', start: '停车场就在□。', want: '前方', signs: ['前方', '昨天', '床上'], line: 'rv_s58_park_ahead', words: ['停车场', '前方'], about: V('Biển P có mũi tên đi thẳng. Bãi đỗ xe ở đâu?', 'The P sign has an arrow straight on. Where is the parking lot?'), said: V('Đúng: ngay PHÍA TRƯỚC! Chạy tới ngã tư thì xe định dừng luôn...', 'Right: straight AHEAD! But at the crossing the scooter wants to stop...'),
    oops: { 昨天: ['vnlater', V('昨天 là hôm qua, nói về ngày. Mũi tên trên biển chỉ một hướng đi!', '昨天 is yesterday, and that is a day. The arrow on the sign shows a way to go!')], 床上: ['vnwake', V('床上 là trên giường. Ngủ ở đó thì được, đỗ xe thì không!', '床上 is in bed. Good for sleeping, but not for parking!')] } },
  { strip: 'vocorner', start: '路口不能□。', want: '停车', signs: ['看灯', '迟到', '停车'], line: 'rv_s58_park_kerb', words: ['停车'], about: V('Ngay giữa ngã tư, dưới biển P gạch chéo! Ở đây không được làm gì?', 'In the middle of the crossing, under a P crossed out! What is not allowed here?'), said: V('Đúng: ngã tư không được ĐỖ XE! Đi thêm một chút nữa thôi.', 'Right: no PARKING at a crossing! Just a little farther.'),
    oops: { 看灯: ['vocross', V('看灯 là nhìn đèn. Ở ngã tư càng phải nhìn đèn chứ!', '看灯 is to look at the lights. At a crossing you had better do that!')], 迟到: ['vnnearly', V('迟到 là đến muộn. Biển này vẽ chữ P gạch chéo, đâu có vẽ đồng hồ!', '迟到 is to be late. The sign shows a P crossed out, and no clock!')] } },
  { strip: 'voparked', start: '电动车□好了。', want: '停', signs: ['吃', '停', '写'], line: 'rv_s58_park_stop', words: ['电动车', '停'], about: V('Xe nằm gọn trong ô kẻ vạch, chân chống đã gạt. Xe điện thế nào rồi?', 'The scooter stands in its bay, on its stand. What about it?'), said: V('', ''),
    oops: { 吃: ['vnlunch', V('吃好了 là ăn xong rồi. Đó là chuyện của Bát Giới, không phải của chiếc xe!', '吃好了 is to have eaten well. That is about Pigsy, and not about the scooter!')], 写: ['voexam', V('写好了 là viết xong rồi. Chiếc xe không biết viết, nó chỉ biết đứng yên!', '写好了 is to have finished writing. A scooter can’t write, it can only stand still!')] } },
];

const TWO: Record<string, Step> = {
  rv_s58b_intro: yard(halves(tell({
    who: 'villager', name: () => OFFICER, line: () => 'rv_s58_slow', next: 'rv_s58b_teach1', watch: ROOM,
    enter: () => { fresh(); show('voover', -2.8, -4.2, .92); driver(-.3, -2.6, { r: -.3 }); police(1.7, -2.5, { r: -.3, mood: 'wave' }); show('volot', 4.3, -4.4, .62); place(4.9, .7); },
    text: () => V('Xe điện giấy chạy nhanh tới mức cảnh vật chạy theo! Phải đưa nó vào chỗ đỗ.', 'The paper scooter is so fast that the scenery runs after it! It needs a place to park.'),
  })), .4),
  rv_s58b_teach1: yard(teach({
    who: 'sandy', next: 'rv_s58b_signs',
    list: [
      { ch: '电', word: '电动车', say: V('Tia chớp xuyên qua đám mây: 电, điện. 电 + 动 chạy + 车: XE ĐIỆN!', 'Lightning through a cloud: 电, electricity. 电 + 动, to move + 车: an ELECTRIC SCOOTER!'), does: alone('voebike') },
      { ch: '车', word: '车速', say: V('车 là xe, 速 là nhanh, vừa gặp trong 高速. 车 + 速: TỐC ĐỘ XE!', '车 is a vehicle, and 速 you know from 高速. 车 + 速: DRIVING SPEED!'), does: alone('volimit') },
      { ch: '度', word: '速度', say: V('广 mái hiên, bàn tay 又 đo đạc: 度, mức độ. 速 + 度: nhanh tới mức nào, TỐC ĐỘ!', '广, a roof, and 又, a hand that measures: 度, degree. 速 + 度: how fast, SPEED!'), does: alone('voquick') },
      { ch: '方', word: '前方', say: V('方 là phương, hướng, chỉ bốn nét. 前 trước + 方: PHÍA TRƯỚC!', '方 is a side, a direction, in four strokes. 前, front + 方: AHEAD!'), does: alone('vometro') },
    ],
    after: V('车速 chỉ nói về xe, 速度 thì cái gì cũng có: xe, tàu, cả ốc sên!', '车速 is for vehicles only, and 速度 is for anything: a car, a train, or a snail!'),
  })),
  rv_s58b_signs: yard(impostor({
    who: 'sandy', words: ['电动车', '车速', '速度', '前方', '堵车', '交警'], next: 'rv_s58b_hear1',
    say: V('Xe điện vụt qua, biển quay tít như chong chóng. Tấm nào sai chỗ?', 'The scooter shoots past, and the signs spin like pinwheels. Which one is wrong?'),
    after: V('Biển đứng yên rồi. Có tiếng ai gọi bên đường!', 'The signs stand still. Somebody calls from the roadside!'),
    rounds: [
      { said: V('Đúng! Xe đua, đồng hồ chỉ 80: 速度快. Thêm lượt nữa.', 'Right! A racing car, and a dial at 80: 速度快. Once more.'), stands: [
        { hz: '电动车', under: thing('voebike', .9), no: V('Xe hai bánh chạy điện: 电动车 đúng rồi.', 'Two wheels and a battery: 电动车 is right.'), words: ['电动车'] },
        { hz: '堵车', under: thing('vojam', .9), no: V('Xe đứng im nối đuôi: 堵车 đúng rồi.', 'Cars nose to tail: 堵车 is right.'), words: ['堵车'] },
        { hz: '交警', under: thing('voquick', .9), lies: true, truth: '速度快', words: ['交警', '速度'] },
      ] },
      { said: V('Đúng! Mũi tên đi thẳng, còn 1 km: 前方. Lượt cuối.', 'Right! An arrow straight on, and 1 km to go: 前方. Last one.'), stands: [
        { hz: '堵车', under: thing('vometro', .9), lies: true, truth: '前方', words: ['堵车', '前方'] },
        { hz: '看车速', under: thing('volimit', .9), no: V('Biển số 30 nhắc nhìn tốc độ xe: 看车速 đúng rồi.', 'The 30 tells you to mind your speed: 看车速 is right.'), words: ['车速'] },
        { hz: '电动车', under: thing('voebike', .9), no: V('Đi làm bằng xe điện: 电动车 đúng rồi.', 'To work on a scooter: 电动车 is right.'), words: ['电动车'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '速度快', under: thing('voquick', .9), no: V('Xe đua vun vút: 速度快 đúng rồi.', 'A racing car at full speed: 速度快 is right.'), words: ['速度'] },
        { hz: '电动车', under: thing('volimit', .9), lies: true, truth: '看车速', words: ['电动车', '车速'] },
        { hz: '前方', under: thing('vometro', .9), no: V('Cứ đi thẳng 1 km: 前方 đúng rồi.', 'Straight on for 1 km: 前方 is right.'), words: ['前方'] },
      ] },
    ],
  })),
  rv_s58b_hear1: yard(heard(CROWD, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s58b_ink1', name: () => CROWD, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Người đi đường mách bảo, mỗi người một câu. Nghe rồi tới đúng hình!', 'The passers-by all have something to say. Listen, and go to the right picture!'),
    after: V('Ai nói gì bạn cũng hiểu!', 'You understood every one of them!'),
  }))),
  rv_s58b_ink1: yard(mend({
    who: 'tripitaka', words: ['电动车', '车速', '速度', '前方'], trace: true, hide: true, next: 'rv_s58b_teach2',
    get only() { return { 速: PARTS.速 }; },
    holes: [
      { hz: '电动车', at: 0, caption: V('xe điện', 'an electric scooter'), line: '电动车' },
      { hz: '车速', at: 1, caption: V('tốc độ xe', 'driving speed'), line: '车速' },
      { hz: '速度', at: 1, caption: V('tốc độ', 'speed'), line: '速度' },
      { hz: '前方', at: 1, caption: V('phía trước', 'ahead'), line: '前方' },
    ],
    say: i => [V('Bụi đường che mất chữ! “XE ĐIỆN”: chữ đầu, 电.', 'The dust has covered the words! “An ELECTRIC SCOOTER”: the first character, 电.'), V('“TỐC ĐỘ XE”: chữ cuối, 速.', '“DRIVING SPEED”: the last character, 速.'), V('“TỐC ĐỘ”: chữ cuối, 度.', '“SPEED”: the last character, 度.'), V('“PHÍA TRƯỚC”: chữ cuối, 方.', '“AHEAD”: the last character, 方.')][i],
    after: V('Lau sạch bụi rồi. Giờ học cách dừng lại!', 'The dust is gone. Now to learn how to stop!'),
  })),
  rv_s58b_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s58b_read',
    list: [
      { ch: '停', word: '停', only: PARTS.停, say: V('亻 người ở bên trái. Viết 亭 cái đình nghỉ chân: 停, DỪNG lại. Mưa cũng 停 được!', '亻, a person, is on the left. Write 亭, a pavilion: 停, to STOP. Rain can 停 too!'), does: alone('voclear') },
      { ch: '车', word: '停车', say: V('停 dừng + 车 xe: cho xe đứng yên một chỗ, ĐỖ XE!', '停, to stop + 车, a car: to leave it standing, to PARK!'), does: alone('vokerb') },
      { ch: '场', word: '停车场', only: PARTS.场, say: V('土 đất ở bên trái. Viết nốt bên phải: 场, bãi đất. 停车 + 场: BÃI ĐỖ XE!', '土, earth, is on the left. Write the rest: 场, an open ground. 停车 + 场: a PARKING LOT!'), does: alone('volot') },
    ],
    after: V('停 là dừng, 停车 là đỗ xe, 停车场 là chỗ để đỗ: mỗi lần dài thêm một chữ!', '停 is to stop, 停车 to park, and 停车场 is where you do it: one character longer each time!'),
  })),
  rv_s58b_read: yard(readTo({
    who: 'sandy', name: V('Bảng tin ven đường', 'The roadside board'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Gắn ở đây', 'Put it here'), words: ['停', '停车', '停车场'], row: HALTS, next: 'rv_s58b_hear2',
    say: V('Ba tấm bảng, tấm nào cũng có chữ 停. Đọc kỹ: nó thuộc về hình nào?', 'Three boards, and each has a 停 in it. Read with care: which picture does it belong to?'),
    after: V('Ba chữ 停, ba chuyện khác nhau!', 'Three times 停, and three different things!'),
    notices: [
      { line: 'rv_s58_lot', words: ['停车场'], need: 'lot', meant: LINE_B.lot, said: V('Đúng: biển P ngay trước siêu thị! Tấm tiếp theo.', 'Right: a P just in front of the supermarket! Next board.') },
      { line: 'rv_s58_clear', words: ['停'], need: 'clear', meant: LINE_B.clear, said: V('Đúng: mưa tạnh, cầu vồng lên! Còn một tấm.', 'Right: the rain is over, and there is a rainbow! One left.') },
      { line: 'rv_s58_kerb', words: ['停车'], need: 'kerb', meant: LINE_B.kerb, said: V('', '') },
    ],
  })),
  rv_s58b_hear2: yard(heard(OFFICER, hearFour({
    row: HALTS, calls: HALT_CALLS, next: 'rv_s58b_say', name: () => OFFICER, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Gió thổi bay bảng tin, cảnh sát đọc lại cho nghe. Nghe rồi tới đúng hình!', 'The wind takes the boards, so the officer reads them out. Listen, and go to the right picture!'),
    after: V('停 nào ra 停 nấy, không nhầm!', 'Every 停 in its place, and not one mistake!'),
  }))),
  rv_s58b_say: yard(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['车速', '别', '太', '快', '前方', '有', '停车场', '电动车', '停', '在', '这里'], whole: true, next: 'rv_s58b_ink2',
    after: V('Người lái xe giấy hiểu rồi. Mỗi tội biển của bãi xe trắng trơn!', 'The paper rider has got it. But the sign of the parking lot is blank!'), rounds: ASKS_B,
  }))),
  rv_s58b_ink2: yard(mend({
    who: 'tripitaka', words: ['停', '停车', '停车场'], hide: true, next: 'rv_s58b_park',
    get only() { return { 停: PARTS.停, 场: PARTS.场 }; },
    holes: [
      { hz: '雨停了', at: 1, caption: V('mưa tạnh rồi', 'the rain has stopped'), line: '停' },
      { hz: '停车', at: [0, 1], caption: V('đỗ xe', 'to park'), line: '停车' },
      { hz: '停车场', at: [1, 2], caption: V('bãi đỗ xe', 'a parking lot'), line: '停车场' },
    ],
    say: i => [V('Viết biển cho bãi xe, từ trí nhớ! “Mưa TẠNH rồi”: chữ giữa, 停.', 'Write the signs for the parking lot, from memory! “The rain has STOPPED”: the middle character, 停.'), V('“ĐỖ XE”: 停, rồi 车.', '“To PARK”: 停, then 车.'), V('“BÃI ĐỖ XE”: 车, rồi 场.', '“A PARKING LOT”: 车, then 场.')][i],
    after: V('Biển mới tinh! Giờ dắt xe điện giấy về chỗ, từng chặng một.', 'Brand new signs! Now bring the paper scooter in, bit by bit.'),
  })),
  rv_s58b_park: yard(finishing(PARKING, {
    who: 'sandy', name: () => V('Dắt xe về bãi', 'Bring it in'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['车速', '前方', '停车', '停', '停车场', '电动车'], next: 'rv_s58b_pig', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Chậm lại, đi thẳng, không dừng ở ngã tư, rồi vào ô. Đỗ đẹp lắm!', 'Slow down, straight on, no stop at the crossing, and into the bay. Perfectly parked!'),
  })),
  rv_s58b_pig: yard(readable(lies({
    words: ['电动车', '速度', '停车场', '停'], next: 'rv_s58b_end',
    say: V('Lượt hai: Bát Giới trông bãi xe. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy looks after the parking lot. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đỗ luôn cái bụng vào ô số 1.', 'Pigsy parks his own belly in bay number one.'),
    rounds: [
      { line: lineOf('rv_s58_ebike'), honest: true, words: ['电动车'], no: V('Đeo cặp, chạy xe điện tới công ty: 骑电动车去上班 là đúng!', 'A briefcase, a scooter, and the office: 骑电动车去上班 is true!'), scene: () => show('voebike', 1.4, .1, .95) },
      { line: lineOf('rv_s58_quick'), honest: false, words: ['速度'], no: V('Xe đứng im nối đuôi nhau mà 速度很快 cái gì!', 'Nothing moves at all, and 速度很快 is not true!'), scene: () => show('vojam', 1.4, .1, .95) },
      { line: lineOf('rv_s58_lot'), honest: false, words: ['停车场'], no: V('Đây là lối xuống ga tàu điện ngầm, không có 停车场!', 'Those are the stairs to the underground, and there is no 停车场!'), scene: () => show('vometro', 1.4, .1, .95) },
      { line: lineOf('rv_s58_clear'), honest: true, words: ['停'], no: V('Cầu vồng lên, ô gập lại: 雨终于停了 là đúng!', 'A rainbow and a folded umbrella: 雨终于停了 is true!'), scene: () => show('voclear', 1.4, .1, .95) },
    ],
  }))),
  rv_s58b_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s58c_intro', watch: () => ROOM, card: () => wonCard(ROAD_B, g),
    enter: () => { show('voparked', -2.8, -4, .95); driver(-.2, -2.7, { r: .2, mood: 'cheer' }); police(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...ROAD_B); sfx.win(); },
    say: V('Xe điện nằm yên, cảnh vật cũng thôi chạy. Nhưng xe khách sắp hết xăng! Nghỉ ở đây hay đi tiếp?', 'The scooter is parked, and the scenery has stopped running. But the bus is low on fuel! Rest here, or go on?'),
  }, .4),
};

// ---- Chapter 58C: Two meanings of 加油 ----------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  pump: one(0, 'vopump', 'Kim xăng chỉ số 0, xe ngó tìm cây xăng: 去找加油站.', 'The needle is on 0, and the car looks for a pump: 去找加油站.', .9),
  exam: one(1, 'voexam', 'Bạn nhỏ ngồi ôn thi, hai người nhảy lên cổ vũ: 你一定要加油!', 'A child studies for an exam, and two people jump and cheer: 你一定要加油!', .9),
  space: one(2, 'vospace', 'Tầng hầm dưới cửa hàng, ô trống sáng đèn xanh: 有很多车位.', 'A garage under a shop, and the free bays have green lights: 有很多车位.', .9),
  spare: spare(3),
};
const LINE_C = {
  space: V('商场下面有很多车位: dưới trung tâm thương mại có nhiều CHỖ ĐỖ XE.', '商场下面有很多车位: there are many PARKING SPACES under the mall.'),
  exam: V('快要考试了，你一定要加油: sắp thi rồi, phải CỐ LÊN nhé!', '快要考试了，你一定要加油: the exam is coming, KEEP IT UP!'),
  pump: V('车快没油了，我们去找加油站吧: xe sắp hết xăng, đi tìm TRẠM XĂNG thôi.', '车快没油了，我们去找加油站吧: we are low on fuel, let’s find a GAS STATION.'),
  bridge: V('我们走过那座桥就到了: đi qua CÂY CẦU đó là tới.', '我们走过那座桥就到了: over that BRIDGE, and we are there.'),
  bread: V('我回家的时候正好路过那家面包店: trên đường về ĐI NGANG QUA tiệm bánh mì.', '我回家的时候正好路过那家面包店: I PASSED that bakery on my way home.'),
  turn: V('走到路口向左转就到了: tới ngã tư RẼ trái là tới.', '走到路口向左转就到了: TURN left at the crossing, and you are there.'),
};
const CALLS_C: Call[] = [
  { need: 'exam', words: ['加油'], short: 'rv_s58_exam', full: 'rv_s58_exam_not', meant: LINE_C.exam },
  { need: 'space', words: ['车位'], short: 'rv_s58_space', full: 'rv_s58_space_not', meant: LINE_C.space },
  { need: 'pump', words: ['加油站'], short: 'rv_s58_pump', full: 'rv_s58_pump_not', meant: LINE_C.pump },
];
const HOMEWARD: Row = {
  turn: one(0, 'voturn', 'Mũi tên rẽ trái ở ngã tư, bưu điện ngay đó: 向左转就到了.', 'An arrow to the left at the crossing, and there is the post office: 向左转就到了.', .9),
  bridge: one(1, 'vobridge', 'Hai người đi qua cây cầu cong, bên kia có lá cờ: 走过那座桥就到了.', 'Two people cross a bridge, and there is a flag on the other side: 走过那座桥就到了.', .9),
  bread: one(2, 'vobread', 'Người đeo cặp đi ngang qua tiệm có ổ bánh mì trên nóc: 路过那家面包店.', 'Somebody with a school bag walks past a shop with a loaf on its roof: 路过那家面包店.', .9),
  spare: spare(3),
};
const HOME_CALLS: Call[] = [
  { need: 'bridge', words: ['桥'], short: 'rv_s58_bridge', full: 'rv_s58_bridge_not', meant: LINE_C.bridge },
  { need: 'turn', words: ['转'], short: 'rv_s58_turn', full: 'rv_s58_turn_not', meant: LINE_C.turn },
  { need: 'bread', words: ['路过'], short: 'rv_s58_bread', full: 'rv_s58_bread_not', meant: LINE_C.bread },
];

let turnC = 0;
const askC = (): void => { (turnC === 1 ? police : driver)(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['voqfuel', 'voqcheer', 'vobridge'] as const)[turnC] ?? 'vobridge', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['volfuel', 'volcheer', 'volright'], 'voseven');
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['大巴', '医生'], ['要', '不用'], ['加油了', '洗澡了']], want: ['大巴', '要', '加油了'], about: ['大巴', '要', '加油'], line: lineOf('rv_s58_ask_fuel'), does: actC,
    say: V('Kim xăng chỉ số 0! Báo cho bà lái xe: XE KHÁCH PHẢI ĐỔ XĂNG RỒI!', 'The needle is on 0! Tell the driver: THE COACH NEEDS FUEL!'), said: V('Bà lái xe rẽ ngay vào trạm. Trên đường có ai đang chạy thi kìa!', 'The driver pulls in at once. And look, there is a race on the road!'),
    gag: got => told(got.join(''), `${{ 大巴: 'Xe khách', 医生: 'Bác sĩ' }[got[0]]} ${{ 要: 'phải', 不用: 'không cần' }[got[1]]} ${{ 加油了: 'đổ xăng', 洗澡了: 'tắm' }[got[2]]}${got[1] === '不用' ? ' nữa' : ' rồi'}.`, `The ${{ 大巴: 'coach', 医生: 'doctor' }[got[0]]} ${{ 要: 'has to', 不用: 'doesn’t have to' }[got[1]]} ${{ 加油了: 'fill up', 洗澡了: 'take a bath' }[got[2]]}${got[1] === '不用' ? ' any more' : ' now'}.`, [
      V('Bác sĩ nhìn vòi xăng, lùi lại ba bước. XE KHÁCH là 大巴.', 'The doctor looks at the hose, and takes three steps back. The COACH is 大巴.'), V('Xe chạy thêm mười mét, ho khụ khụ rồi nằm im. PHẢI là 要.', 'Ten more metres, a cough, and the bus stands still. HAS TO is 要.'), V('Xe sạch bong, thơm phức, và vẫn không chạy. ĐỔ XĂNG là 加油.', 'The bus is clean and smells of soap, and still won’t go. To FILL UP is 加油.')], got, ['大巴', '要', '加油了']) },
  { slots: [['你', '车'], ['一定要', '不能'], ['加油', '哭']], want: ['你', '一定要', '加油'], about: ['你', '一定', '要', '加油'], line: lineOf('rv_s58_ask_cheer'), does: actC,
    say: V('Người chạy thi sắp bỏ cuộc. Hô thật to: BẠN NHẤT ĐỊNH PHẢI CỐ LÊN!', 'The runner is about to give up. Shout: YOU MUST KEEP IT UP!'), said: V('Người ấy bật dậy, chạy băng băng! Còn cây cầu phía trước thì sao?', 'The runner jumps up and is off! And what about that bridge ahead?'),
    gag: got => told(got.join(''), `${{ 你: 'Bạn', 车: 'Xe' }[got[0]]} ${{ 一定要: 'nhất định phải', 不能: 'không được' }[got[1]]} ${{ 加油: got[0] === '你' ? 'cố lên' : 'đổ xăng', 哭: 'khóc' }[got[2]]}.`, `${{ 你: 'You', 车: 'The car' }[got[0]]} ${{ 一定要: 'must', 不能: 'mustn’t' }[got[1]]} ${{ 加油: got[0] === '你' ? 'keep it up' : 'fill up', 哭: 'cry' }[got[2]]}.`, [
      V('Người chạy thi dừng lại, đợi một chiếc xe đi đổ xăng. BẠN là 你.', 'The runner stops, and waits for a car to fill up. YOU is 你.'), V('Người ấy gật đầu buồn thiu, ngồi xuống vệ đường. NHẤT ĐỊNH PHẢI là 一定要.', 'The runner nods sadly, and sits down by the road. MUST is 一定要.'), V('Cả đường đua chìm trong nước mắt, ai cũng rút khăn. CỐ LÊN cũng là 加油!', 'The whole track is in tears, and everybody looks for a tissue. KEEP IT UP is 加油 too!')], got, ['你', '一定要', '加油']) },
  { slots: [['过了桥', '上了床'], ['向右', '向上'], ['转', '跳']], want: ['过了桥', '向右', '转'], about: ['过', '桥', '向', '右', '转'], line: lineOf('rv_s58_ask_turn'), does: actC,
    say: V('Bà lái xe hỏi đường cuối cùng. Chỉ cho bà: QUA CẦU THÌ RẼ PHẢI!', 'The driver asks about the last bit of the way. Tell her: TURN RIGHT AFTER THE BRIDGE!'),
    gag: got => told(got.join(''), `${{ 过了桥: 'Qua cầu', 上了床: 'Lên giường' }[got[0]]} thì ${{ 转: 'rẽ', 跳: 'nhảy' }[got[2]]} ${{ 向右: got[2] === '转' ? 'phải' : 'sang phải', 向上: 'lên trên' }[got[1]]}.`, `${{ 过了桥: 'After the bridge', 上了床: 'Once in bed' }[got[0]]}, ${{ 转: 'turn', 跳: 'jump' }[got[2]]} ${{ 向右: 'to the right', 向上: 'upwards' }[got[1]]}.`, [
      V('Bà lái xe ngáp dài, tìm cái giường ở ghế sau. QUA CẦU là 过了桥.', 'The driver yawns, and looks for a bed on the back seat. AFTER THE BRIDGE is 过了桥.'), V('Bà bẻ tay lái, nhưng xe khách không bay lên được. SANG PHẢI là 向右.', 'She pulls at the wheel, but a bus can’t fly. TO THE RIGHT is 向右.'), V('Xe nhún nhún rồi nhảy cẫng lên. Bảy chén trà đổ hết! RẼ là 转.', 'The bus bounces and hops, and there go seven cups of tea! To TURN is 转.')], got, ['过了桥', '向右', '转']) },
];

type Lap = 'bay' | 'fuel' | 'cheer' | 'right';
const LAPS: Spot<Lap>[] = [
  { k: 'cheer', x: -4.2, open: 'voqcheer', full: 'volcheer', is: V('Ở đây có đường chạy, có vạch đích và người vẫy cờ.', 'Here is a track, a finish line, and people who wave flags.') },
  { k: 'bay', x: -1.4, open: 'voqbay', full: 'volbay', is: V('Ở đây có biển P và một ô trống bên cạnh cây xăng.', 'Here is a P sign, and an empty bay beside a petrol pump.') },
  { k: 'fuel', x: 1.4, open: 'voqfuel', full: 'volfuel', is: V('Ở đây xe khách đứng im, kim xăng chỉ số 0.', 'Here the bus stands still, and its needle is on 0.') },
  { k: 'right', x: 4.2, open: 'voqright', full: 'volright', is: V('Ở đây có mũi tên rẽ phải, qua khỏi cây xăng một chút.', 'Here is an arrow to the right, just past the petrol pump.') },
];
const LASTLAP: Told<Lap>[] = [
  { need: 'fuel', key: 'rv_s58_lap_fuel', words: ['加油'], meant: V('车没油了，得加油了: xe hết xăng, 加油 ở đây là ĐỔ XĂNG.', '车没油了，得加油了: the bus is empty, so 加油 here is to FILL UP.'), said: V('加油 cho xe là đổ xăng! Nghe tiếp, lần này 加油 cho ai?', 'For a bus, 加油 is fuel! Listen on: who is the next 加油 for?') },
  { need: 'cheer', key: 'rv_s58_lap_cheer', words: ['加油'], meant: V('快跑！大家都给你加油！: mọi người CỔ VŨ bạn, đâu có xăng nào!', '快跑！大家都给你加油！: they CHEER for you, and there is no fuel at all!'), said: V('加油 cho người là cổ vũ! Người chạy thi về nhất. Nghe tiếp.', 'For a person, 加油 is a cheer! The runner comes in first. Listen on.') },
  { need: 'bay', key: 'rv_s58_lap_bay', words: ['加油站', '车位'], meant: V('加油站旁边有一个车位: bên cạnh trạm xăng có một CHỖ ĐỖ XE.', '加油站旁边有一个车位: there is a PARKING SPACE next to the gas station.'), said: V('Vừa khít một ô! Đỗ một lát, rồi đi tiếp. Câu cuối.', 'It just fits! A short stop, and on we go. The last one.') },
  { need: 'right', key: 'rv_s58_lap_right', words: ['路过', '加油站', '转'], meant: V('路过加油站，再向右转: ĐI NGANG QUA trạm xăng, rồi RẼ phải.', '路过加油站，再向右转: PASS the gas station, then TURN right.'), said: V('', '') },
];

const THREE: Record<string, Step> = {
  rv_s58c_intro: yard(halves(tell({
    who: 'villager', name: () => OFFICER, line: () => 'rv_s58_bridge_turn', next: 'rv_s58c_teach1', watch: ROOM,
    enter: () => { fresh(); show('vobridge', -2.8, -4.2, .92); driver(-.1, -2.6, { r: -.4 }); police(1.8, -2.5, { r: -.4, mood: 'wave' }); show('voqfuel', 4.2, -4.3, .66); place(4.9, .7); },
    text: () => V('Kim xăng chỉ số 0. Trên cầu có người hét 加油! Họ bảo đổ xăng, hay cổ vũ?', 'The needle is on 0. On the bridge people shout 加油! Do they mean fuel, or come on?'),
  })), .46),
  rv_s58c_teach1: yard(teach({
    who: 'sandy', next: 'rv_s58c_signs',
    list: [
      { ch: '位', word: '车位', say: V('亻 người và 立 đứng: chỗ người đứng, 位. 车 + 位: CHỖ ĐỖ XE!', '亻, a person, and 立, to stand: where you stand, 位. 车 + 位: a PARKING SPACE!'), does: alone('vospace') },
      { ch: '油', word: '加油', only: PARTS.油, say: V('氵 nước ở bên trái. Viết 由: 油, dầu. 加 thêm + 油: ĐỔ XĂNG, hay là CỐ LÊN!', '氵, water, is on the left. Write 由: 油, oil. 加, to add + 油: to FILL UP, or COME ON!'), does: alone('voexam') },
      { ch: '站', word: '加油站', only: PARTS.站, say: V('立 đứng ở bên trái. Viết 占 chiếm chỗ: 站, trạm. 加油 + 站: TRẠM XĂNG!', '立, to stand, is on the left. Write 占, to take a place: 站, a station. 加油 + 站: a GAS STATION!'), does: alone('vopump') },
    ],
    after: V('Nói với xe: 加油 là đổ xăng. Hô với người: 加油 là cố lên!', 'For a car, 加油 is to fill up. Shouted to a person, it is come on!'),
  })),
  rv_s58c_signs: yard(impostor({
    who: 'sandy', words: ['车位', '加油', '加油站', '堵车', '前方', '电动车', '停车'], next: 'rv_s58c_hear1',
    say: V('Người cổ vũ vẫy cờ, quật rơi mấy tấm biển. Tấm nào sai chỗ?', 'Somebody waved a flag too hard, and the signs came down. Which one is wrong?'),
    after: V('Biển treo lại rồi. Trên cầu người ta vẫn đang hét!', 'The signs are up again. And they still shout on the bridge!'),
    rounds: [
      { said: V('Đúng! Hai người nhảy lên cổ vũ bạn đi thi: 加油. Thêm lượt nữa.', 'Right! Two people cheer for somebody with an exam: 加油. Once more.'), stands: [
        { hz: '车位', under: thing('vospace', .9), no: V('Ô trống sáng đèn xanh: 车位 đúng rồi.', 'Free bays with green lights: 车位 is right.'), words: ['车位'] },
        { hz: '堵车', under: thing('voexam', .9), lies: true, truth: '加油', words: ['堵车', '加油'] },
        { hz: '电动车', under: thing('voebike', .9), no: V('Xe hai bánh chạy điện: 电动车 đúng rồi.', 'Two wheels and a battery: 电动车 is right.'), words: ['电动车'] },
      ] },
      { said: V('Đúng! Mái che đỏ, cột bơm, kim xăng số 0: 加油站. Lượt cuối.', 'Right! A red roof, a pump, and a needle on 0: 加油站. Last one.'), stands: [
        { hz: '电动车', under: thing('vopump', .9), lies: true, truth: '加油站', words: ['电动车', '加油站'] },
        { hz: '加油', under: thing('voexam', .9), no: V('Cổ vũ bạn đi thi: 加油 đúng rồi.', 'A cheer before an exam: 加油 is right.'), words: ['加油'] },
        { hz: '前方', under: thing('vometro', .9), no: V('Mũi tên đi thẳng: 前方 đúng rồi.', 'An arrow straight on: 前方 is right.'), words: ['前方'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '加油站', under: thing('vopump', .9), no: V('Xe hết xăng tới tìm cột bơm: 加油站 đúng rồi.', 'An empty car looks for a pump: 加油站 is right.'), words: ['加油站'] },
        { hz: '堵车', under: thing('vojam', .9), no: V('Xe nối đuôi đứng im: 堵车 đúng rồi.', 'Cars nose to tail: 堵车 is right.'), words: ['堵车'] },
        { hz: '前方', under: thing('vospace', .9), lies: true, truth: '车位', words: ['前方', '车位'] },
      ] },
    ],
  })),
  rv_s58c_hear1: yard(heard(CROWD, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s58c_ink1', name: () => CROWD, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('加油 nào là xăng, 加油 nào là cố lên? Nghe cả câu, rồi tới đúng hình!', 'Which 加油 is fuel, and which is come on? Hear the whole sentence, and go to the right picture!'),
    after: V('Cùng một tiếng 加油, bạn nghe ra hai nghĩa!', 'One and the same 加油, and you heard both meanings!'),
  }))),
  rv_s58c_ink1: yard(mend({
    who: 'tripitaka', words: ['车位', '加油', '加油站'], trace: true, hide: true, next: 'rv_s58c_teach2',
    get only() { return { 加: PARTS.加, 油: PARTS.油, 站: PARTS.站 }; },
    holes: [
      { hz: '车位', at: 1, caption: V('chỗ đỗ xe', 'a parking space'), line: '车位' },
      { hz: '加油', at: [0, 1], caption: V('đổ xăng; cố lên', 'to fill up; come on'), line: '加油' },
      { hz: '加油站', at: 2, caption: V('trạm xăng', 'a gas station'), line: '加油站' },
    ],
    say: i => [V('Xăng bắn lên, chữ nhòe hết! “CHỖ ĐỖ XE”: chữ cuối, 位.', 'A splash of petrol, and the words are gone! “A PARKING SPACE”: the last character, 位.'), V('“ĐỔ XĂNG”, cũng là “CỐ LÊN”: 加, rồi 油.', '“To FILL UP”, and also “COME ON”: 加, then 油.'), V('“TRẠM XĂNG”: chữ cuối, 站.', '“A GAS STATION”: the last character, 站.')][i],
    after: V('Chữ sạch bong. Phía trước là cây cầu!', 'The words are clean again. And there is the bridge!'),
  })),
  rv_s58c_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s58c_read',
    list: [
      { ch: '桥', word: '桥', only: PARTS.桥, say: V('木 gỗ ở bên trái. Viết 乔 cao và cong: 桥, gỗ bắc qua sông, CÂY CẦU!', '木, wood, is on the left. Write 乔, tall and bent: 桥, wood over the water, a BRIDGE!'), does: alone('vobridge') },
      { ch: '过', word: '路过', say: V('辶 bước đi và 寸 từng tấc: 过, đi qua. 路 + 过: ĐI NGANG QUA!', '辶, to walk, and 寸, inch by inch: 过, to go past. 路 + 过: to PASS BY!'), does: alone('vobread') },
      { ch: '转', word: '转', only: PARTS.转, say: V('车 bánh xe ở bên trái. Viết 专: 转, bánh xe đổi hướng, RẼ!', '车, a wheel, is on the left. Write 专: 转, the wheel changes its way, to TURN!'), does: alone('voturn') },
    ],
    after: V('路过 là đi ngang qua, 错过 là bỏ lỡ: cùng 过 mà khác nhau xa!', '路过 is to pass by, and 错过 is to miss: the same 过, and quite another story!'),
  })),
  rv_s58c_read: yard(readTo({
    who: 'sandy', name: V('Bưu thiếp trên đường', 'Postcards from the road'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['桥', '路过', '转'], row: HOMEWARD, next: 'rv_s58c_hear2',
    say: V('Ba tấm bưu thiếp chỉ đường về nhà. Đọc từng tấm: nó thuộc về hình nào?', 'Three postcards about the way home. Read each one: which picture does it belong to?'),
    after: V('Ba tấm bưu thiếp, ba đoạn đường về!', 'Three postcards, and three bits of the way home!'),
    notices: [
      { line: 'rv_s58_bread', words: ['路过'], need: 'bread', meant: LINE_C.bread, said: V('Đúng: đi ngang qua tiệm bánh mì! Tấm tiếp theo.', 'Right: past the bakery! Next postcard.') },
      { line: 'rv_s58_bridge', words: ['桥'], need: 'bridge', meant: LINE_C.bridge, said: V('Đúng: qua cây cầu cong là tới! Còn một tấm.', 'Right: over the bridge, and you are there! One left.') },
      { line: 'rv_s58_turn', words: ['转'], need: 'turn', meant: LINE_C.turn, said: V('', '') },
    ],
  })),
  rv_s58c_hear2: yard(heard(DRIVER, hearFour({
    row: HOMEWARD, calls: HOME_CALLS, next: 'rv_s58c_say', name: () => DRIVER, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Bà lái xe phải nhìn đường, nên đọc thuộc lòng. Nghe rồi tới đúng hình!', 'The driver has to watch the road, so she says it by heart. Listen, and go to the right picture!'),
    after: V('Đường về nhà nằm gọn trong tai bạn!', 'You have the whole way home in your ear!'),
  }))),
  rv_s58c_say: yard(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['大巴', '要', '加油', '你', '一定', '过', '桥', '向', '右', '转'], whole: true, next: 'rv_s58c_ink2',
    after: V('Bình đầy, người chạy khỏe, đường cũng rõ!', 'A full tank, a happy runner, and the way is clear!'), rounds: ASKS_C,
  }))),
  rv_s58c_ink2: yard(mend({
    who: 'tripitaka', words: ['桥', '路过', '转'], hide: true, next: 'rv_s58c_lap',
    get only() { return { 桥: PARTS.桥, 路: PARTS.路, 转: PARTS.转 }; },
    holes: [
      { hz: '过桥', at: 1, caption: V('qua cầu', 'over the bridge'), line: '桥' },
      { hz: '路过', at: [0, 1], caption: V('đi ngang qua', 'to pass by'), line: '路过' },
      { hz: '向右转', at: 2, caption: V('rẽ phải', 'to turn right'), line: '转' },
    ],
    say: i => [V('Viết lộ trình lên kính xe, từ trí nhớ! “Qua CẦU”: chữ cuối, 桥.', 'Write the route on the windscreen, from memory! “Over the BRIDGE”: the last character, 桥.'), V('“ĐI NGANG QUA”: 路, rồi 过.', '“To PASS BY”: 路, then 过.'), V('“RẼ phải”: chữ cuối, 转.', '“To TURN right”: the last character, 转.')][i],
    after: V('Lộ trình rõ ràng. Vòng cuối, không ghé quán trà nữa!', 'The route is clear. One last lap, and no more tea!'),
  })),
  rv_s58c_lap: yard(heard(CROWD, filling(LAPS, LASTLAP, {
    label: V('Nghe rồi chọn đúng chỗ', 'Listen and choose the place'), words: ['加油', '加油站', '车位', '路过', '转'], next: 'rv_s58c_pig', button: V('Chỗ này', 'This place'), slip: 'voseven',
    say: V('Vòng cuối: có tiếng gọi bên đường. Nói với xe hay với người? Tới đúng chỗ!', 'The last lap, and voices by the road. Do they mean the bus, or a person? Go to the right place!'),
    oops: V('Xe vòng một vòng an toàn, lại về quán trà. Chén thứ bảy đây! Nghe cả câu nhé.', 'The bus goes round once more, safe and sound, back to the tea stall. Here is a seventh cup! Hear the whole sentence.'),
    after: V('Đổ xăng, cổ vũ, đỗ xe, rẽ phải: qua cầu rồi!', 'Fuel, a cheer, a short stop, a turn to the right: and we are over the bridge!'),
  }))),
  rv_s58c_pig: yard(readable(lies({
    words: ['加油', '加油站', '桥', '转'], next: 'rv_s58c_film',
    say: V('Lượt hai: Bát Giới làm phụ xe. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy helps the driver. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới xoa bụng: “Ta cũng sắp hết xăng rồi!”', 'Pigsy rubs his belly. “I am low on fuel myself!”'),
    rounds: [
      { line: lineOf('rv_s58_exam'), honest: true, words: ['加油'], no: V('Sắp thi, có người nhảy lên cổ vũ: 你一定要加油 là đúng!', 'An exam, and people who jump and cheer: 你一定要加油 is true!'), scene: () => show('voexam', 1.4, .1, .95) },
      { line: lineOf('rv_s58_bridge'), honest: false, words: ['桥'], no: V('Đây là tiệm bánh mì, không có 桥 nào cả!', 'That is a bakery, and there is no 桥 anywhere!'), scene: () => show('vobread', 1.4, .1, .95) },
      { line: lineOf('rv_s58_turn'), honest: true, words: ['转'], no: V('Mũi tên rẽ trái ở ngã tư: 向左转就到了 là đúng!', 'An arrow to the left at the crossing: 向左转就到了 is true!'), scene: () => show('voturn', 1.4, .1, .95) },
      { line: lineOf('rv_s58_pump'), honest: false, words: ['加油站'], no: V('Trời tạnh mưa, có cầu vồng: chẳng ai đi tìm 加油站 cả!', 'A rainbow after the rain, and nobody is looking for a 加油站!'), scene: () => show('voclear', 1.4, .1, .95) },
    ],
  }))),
  rv_s58c_film: yard(halves(tell({
    who: 'villager', name: () => DRIVER, line: () => 'rv_s58_bag', next: 'rv_s58c_end', watch: ROOM,
    enter: () => { show('vomail', -2.7, -4.1, .95); driver(-.1, -2.6, { r: -.4 }); police(1.8, -2.5, { r: -.3 }); show('vlbus', 4.4, -4.5, .62); place(4.9, .7); sfx.good(); },
    text: () => V('Trên cầu có băng chuyền sân bay lơ lửng. Một túi thư xanh cứ quay vòng mãi!', 'An airport belt hangs above the bridge, and a blue mailbag goes round and round on it!'),
  })), .5),
  rv_s58c_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s59a_intro', watch: () => ROOM, card: () => wonCard(ROAD_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s58a_intro') }],
    enter: () => { show('vobridge', -2.8, -3.9, .92); driver(-.4, -2.7, { r: .2, mood: 'cheer' }); police(1.6, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...ROAD_C); sfx.win(); later(.6, () => say(lineOf('rv_s58_bag'))); },
    say: V('Qua cầu rồi, hết đi vòng! Nhưng túi thư xanh trên trời là của ai? Hôm khác mình xem thử nhé!', 'Over the bridge, and no more going in circles! But whose is the blue mailbag in the sky? Let’s find out another day!'),
  }, .5),
};

for (const [steps, from] of [[ONE, 'rv_s58a_intro'], [TWO, 'rv_s58b_intro'], [THREE, 'rv_s58c_intro']] as const) onMeadow(steps, from, V('Bảy vòng quán trà', 'The circular detour'));
