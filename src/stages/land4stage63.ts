// Rain on a Dry Day (design/stage-63-plan.md): Stage 63, the tenth of Land 4 (HSK 4).
// Chapter 63A matches signed degrees to the right day, chapter 63B puts each station's graph above or below the line, and chapter 63C finds a shirt that has hung dry for a month beside a chart full of rain.
// A wrong report brings a paper penguin to the wrong station. 干 here is gān, dry, and not the gàn of work.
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

/** The record of 干 that is meant here: gān, dry. The gàn of work has its own. */
export const DRY = '干:hsk4_0222';
/** The new words of the three chapters (20 HSK 4 entries). */
export const RAIN_A = ['气候', '温度', '气温', '摄氏度', '零下', '低温', '高温'];
export const RAIN_B = ['寒冷', '暖和', '降温', '低', '低于', '高于', '降'];
export const RAIN_C = ['下降', '云', '阳光', '吹', '凉', DRY];

const KEEPER = V('Cô giữ trạm khí tượng', 'The weather keeper'), XIAO = V('Tiểu Mãn', 'Xiaoman');

/** On the square by the well, in the morning light or at another hour. */
const yard = (s: Step, when = .34): Step => { const { enter } = s; return at('portrait')(Object.assign(s, { enter: () => { hour(when); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: typeof KEEPER, s: Step): Step => Object.assign(s, { name: () => who });
/** The keeper of the weather station. */
const keeper = (x: number, z: number, more: Partial<Guest> = {}): void => put('forecaster', x, z, more);
/** Xiaoman, who carries the letters. */
const xiao = (x: number, z: number, more: Partial<Guest> = {}): void => put('likeness', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the keeper is glad when it is right, and Pigsy gets it wrong. */
const acts = (turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) keeper(-1.6, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.5, .3, { r: .3, mood: 'angry' });
  show(right ? good[turn()] : 'wxpenguin', 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'wxspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');

// ---- Chapter 63A: Two thermometers --------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  climate: one(0, 'wxclimate', 'Tấm bản đồ có nắng, mưa và cây: 这里的气候.', 'A map with sun, rain and trees: 这里的气候.', .9),
  indoor: one(1, 'wxindoor', 'Nhiệt kế trong phòng, có ghế sofa: 室内的温度.', 'A thermometer in a room with a sofa: 室内的温度.', .9),
  airtemp: one(2, 'wxairtemp', 'Hai nhiệt kế ngoài trời: 昨天 cao, 今天 thấp. Đó là 气温.', 'Two thermometers outdoors: high yesterday, low today. That is the 气温.', .9),
  degree: one(3, 'wxdegree', 'Số 30 ℃ to đùng: 三十摄氏度.', 'A big 30 ℃: 三十摄氏度.', .9),
};
const LINE_A = {
  climate: V('我喜欢这里的气候，不冷也不热: tôi thích KHÍ HẬU ở đây.', '我喜欢这里的气候: I like the CLIMATE here.'),
  indoor: V('今天房间里的温度很舒服: NHIỆT ĐỘ trong phòng thật dễ chịu.', '今天房间里的温度很舒服: the TEMPERATURE indoors is comfortable.'),
  airtemp: V('今天的气温比昨天低五度: NHIỆT ĐỘ KHÔNG KHÍ thấp hơn hôm qua.', '今天的气温比昨天低五度: the AIR TEMPERATURE is lower than yesterday.'),
  degree: V('今天的最高气温是三十摄氏度: ba mươi ĐỘ C.', '今天的最高气温是三十摄氏度: thirty DEGREES CELSIUS.'),
  subzero: V('北方冬天的晚上常常在零下十度: ÂM mười độ.', '北方冬天的晚上常常在零下十度: ten degrees BELOW ZERO.'),
  chill: V('明天会有低温天气，出门要多穿衣服: NHIỆT ĐỘ THẤP, mặc thêm áo.', '明天会有低温天气: LOW TEMPERATURES, so wear more.'),
  heat: V('夏天高温天气要多喝水: trời NÓNG phải uống nhiều nước.', '夏天高温天气要多喝水: in HIGH TEMPERATURES drink a lot.'),
};
const CALLS_A: Call[] = [
  { need: 'indoor', words: ['温度'], short: 'rv_s63_indoor', full: 'rv_s63_indoor_not', meant: LINE_A.indoor },
  { need: 'degree', words: ['摄氏度'], short: 'rv_s63_degree', full: 'rv_s63_degree_not', meant: LINE_A.degree },
  { need: 'climate', words: ['气候'], short: 'rv_s63_climate', full: 'rv_s63_climate_not', meant: LINE_A.climate },
  { need: 'airtemp', words: ['气温'], short: 'rv_s63_airtemp', full: 'rv_s63_airtemp_not', meant: LINE_A.airtemp },
];
const COLD_HOT: Row = {
  heat: one(0, 'wxheat', 'Nắng gắt, người ta tu nước ừng ực: 高温天气要多喝水.', 'A fierce sun, and somebody gulps water: 高温天气要多喝水.', .9),
  subzero: one(1, 'wxsubzero', 'Đêm tuyết, biển ghi −10°: 零下十度.', 'A snowy night with −10° on it: 零下十度.', .9),
  spare: spare(2),
  chill: one(3, 'wxchill', 'Người quấn khăn, ôm thêm áo, tuyết bay: 低温天气.', 'Somebody wraps up with more clothes while snow flies: 低温天气.', .9),
};
const COLD_CALLS: Call[] = [
  { need: 'chill', words: ['低温'], short: 'rv_s63_chill', full: 'rv_s63_chill_not', meant: LINE_A.chill },
  { need: 'heat', words: ['高温'], short: 'rv_s63_heat', full: 'rv_s63_heat_not', meant: LINE_A.heat },
  { need: 'subzero', words: ['零下'], short: 'rv_s63_subzero', full: 'rv_s63_subzero_not', meant: LINE_A.subzero },
];

let turnA = 0;
const askA = (): void => { (turnA === 1 ? xiao : keeper)(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['wxclimate', 'wxairtemp', 'wxdegree'] as const)[turnA] ?? 'wxdegree', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['wxclimate', 'wxlower', 'wxdegree']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['我', '小猫'], ['喜欢', '害怕'], ['这里的气候', '这里的蛋糕']], want: ['我', '喜欢', '这里的气候'], about: ['我', '喜欢', '气候'], line: lineOf('rv_s63_ask_like'), does: actA,
    say: V('Cô giữ trạm hỏi bạn có ở lâu không. Đáp: TÔI THÍCH KHÍ HẬU Ở ĐÂY!', 'The keeper asks if you will stay. Say: I LIKE THE CLIMATE HERE!'), said: V('Cô gật gù, ghi vào sổ. Giờ đọc bảng nhiệt độ nào.', 'She nods and writes it down. Now read the temperature board.'),
    gag: got => told(got.join(''), `${{ 我: 'Tôi', 小猫: 'Con mèo con' }[got[0]]} ${{ 喜欢: 'thích', 害怕: 'sợ' }[got[1]]} ${{ 这里的气候: 'khí hậu ở đây', 这里的蛋糕: 'bánh kem ở đây' }[got[2]]}.`, `${{ 我: 'I', 小猫: 'The kitten' }[got[0]]} ${{ 喜欢: 'likes', 害怕: 'is afraid of' }[got[1]]} ${{ 这里的气候: 'the climate here', 这里的蛋糕: 'the cakes here' }[got[2]]}.`, [
      V('Con mèo ngáp, không quan tâm khí hậu. TÔI là 我.', 'The kitten yawns: it cares nothing for climate. I is 我.'), V('Bạn run cầm cập dưới cái ô. THÍCH là 喜欢.', 'You shiver under an umbrella. To LIKE is 喜欢.'), V('Bát Giới đã ăn mất bánh trên bản đồ. KHÍ HẬU là 气候.', 'Pigsy has eaten the cake off the map. CLIMATE is 气候.')], got, ['我', '喜欢', '这里的气候']) },
  { slots: [['今天的', '去年的'], ['气温', '价钱'], ['比昨天低', '比蛋糕甜']], want: ['今天的', '气温', '比昨天低'], about: ['今天', '气温', '低'], line: lineOf('rv_s63_ask_lower'), does: actA,
    say: V('Đọc lại bản tin: NHIỆT ĐỘ HÔM NAY THẤP HƠN HÔM QUA.', 'Read out the report: THE TEMPERATURE TODAY IS LOWER THAN YESTERDAY.'), said: V('Tiểu Mãn khoác thêm áo ngay. Còn nhiệt độ cao nhất thì sao?', 'Xiaoman pulls on a coat at once. And what about the high?'),
    gag: got => told(got.join(''), `${{ 气温: 'Nhiệt độ', 价钱: 'Giá tiền' }[got[1]]} ${{ 今天的: 'hôm nay', 去年的: 'năm ngoái' }[got[0]]} ${{ 比昨天低: 'thấp hơn hôm qua', 比蛋糕甜: 'ngọt hơn bánh kem' }[got[2]]}.`, `${{ 今天的: 'Today’s', 去年的: 'Last year’s' }[got[0]]} ${{ 气温: 'temperature', 价钱: 'price' }[got[1]]} is ${{ 比昨天低: 'lower than yesterday', 比蛋糕甜: 'sweeter than a cake' }[got[2]]}.`, [
      V('Cô lục lại cuốn sổ cũ bụi mù, hắt hơi liên tục. HÔM NAY là 今天.', 'She digs out a dusty old book and sneezes. TODAY is 今天.'), V('Người bán hàng chạy tới hỏi bạn mua gì. NHIỆT ĐỘ là 气温.', 'A shopkeeper runs up to ask what you’re buying. TEMPERATURE is 气温.'), V('Bát Giới thè lưỡi nếm cái nhiệt kế. THẤP là 低.', 'Pigsy licks the thermometer. LOW is 低.')], got, ['今天的', '气温', '比昨天低']) },
  { slots: [['最高气温', '最高的人'], ['是', '喜欢'], ['三十摄氏度', '三十个包子']], want: ['最高气温', '是', '三十摄氏度'], about: ['气温', '是', '摄氏度'], line: lineOf('rv_s63_ask_high'), does: actA,
    say: V('Bảng còn một dòng trống. Điền: NHIỆT ĐỘ CAO NHẤT LÀ BA MƯƠI ĐỘ C.', 'One line of the board is empty. Fill it: THE HIGH IS THIRTY DEGREES CELSIUS.'),
    gag: got => told(got.join(''), `${{ 最高气温: 'Nhiệt độ cao nhất', 最高的人: 'Người cao nhất' }[got[0]]} ${{ 是: 'là', 喜欢: 'thích' }[got[1]]} ${{ 三十摄氏度: 'ba mươi độ C', 三十个包子: 'ba mươi cái bánh bao' }[got[2]]}.`, `${{ 最高气温: 'The high', 最高的人: 'The tallest person' }[got[0]]} ${{ 是: 'is', 喜欢: 'likes' }[got[1]]} ${{ 三十摄氏度: 'thirty degrees Celsius', 三十个包子: 'thirty buns' }[got[2]]}.`, [
      V('Người cao nhất làng đứng ra chụp ảnh. NHIỆT ĐỘ CAO NHẤT là 最高气温.', 'The tallest villager steps up for a photo. THE HIGH is 最高气温.'), V('Cái bảng đỏ mặt vì được thích. LÀ là 是.', 'The board blushes at being liked. IS is 是.'), V('Ba mươi cái bánh bao lăn đầy sân. ĐỘ C là 摄氏度.', 'Thirty buns roll across the yard. DEGREES CELSIUS is 摄氏度.')], got, ['最高气温', '是', '三十摄氏度']) },
];

type Report = 'todayup' | 'todaydown' | 'morup' | 'mordown';
const REPORTS: Spot<Report>[] = [
  { k: 'mordown', x: -4.2, open: 'wxqmordown', full: 'wxlmordown', is: V('Bảng này là NGÀY MAI, dưới không: −5°.', 'This board is TOMORROW, below zero: −5°.') },
  { k: 'todayup', x: -1.4, open: 'wxqtodayup', full: 'wxltodayup', is: V('Bảng này là HÔM NAY, trên không: +5°.', 'This board is TODAY, above zero: +5°.') },
  { k: 'morup', x: 1.4, open: 'wxqmorup', full: 'wxlmorup', is: V('Bảng này là NGÀY MAI, trên không: +5°.', 'This board is TOMORROW, above zero: +5°.') },
  { k: 'todaydown', x: 4.2, open: 'wxqtodaydown', full: 'wxltodaydown', is: V('Bảng này là HÔM NAY, dưới không: −5°.', 'This board is TODAY, below zero: −5°.') },
];
const FORECASTS: Told<Report>[] = [
  { need: 'todaydown', key: 'rv_s63_to_todaydown', words: ['气温', '零下', '摄氏度'], meant: V('今天的气温是零下五摄氏度: HÔM NAY ÂM năm độ C.', '今天的气温是零下五摄氏度: TODAY it is five BELOW ZERO.'), said: V('Cô dán lên: hôm nay âm năm! Tin tiếp theo.', 'Up it goes: five below today! Next report.') },
  { need: 'morup', key: 'rv_s63_to_morup', words: ['气温'], meant: V('明天气温是零上五度: NGÀY MAI trên không, DƯƠNG năm độ.', '明天气温是零上五度: TOMORROW five degrees ABOVE zero.'), said: V('Đúng ô ngày mai, trên không! Còn hai tin.', 'Tomorrow, above zero: right! Two more.') },
  { need: 'mordown', key: 'rv_s63_to_mordown', words: ['低温', '气温', '零下'], meant: V('明天低温，气温是零下五度: NGÀY MAI lạnh, ÂM năm.', '明天低温，气温是零下五度: TOMORROW is cold, five BELOW ZERO.'), said: V('Ai cũng xuýt xoa. Còn tin cuối.', 'Everybody shivers. One left.') },
  { need: 'todayup', key: 'rv_s63_to_todayup', words: ['温度', '摄氏度'], meant: V('今天的温度是零上五摄氏度: HÔM NAY DƯƠNG năm độ C.', '今天的温度是零上五摄氏度: TODAY five degrees ABOVE zero.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s63a_intro: yard(halves(tell({
    who: 'villager', name: () => KEEPER, line: () => 'rv_s63_rain', next: 'rv_s63a_teach1', watch: ROOM,
    enter: () => { fresh(); show('wxstation', -2.8, -4.2, .95); keeper(-.3, -2.6, { r: -.3, mood: 'wave' }); xiao(1.5, -2.4, { r: -.4 }); show('wxdry', 4.3, -4.4, .6); place(4.9, .7); },
    text: () => V('Biểu đồ của cô xanh kín mưa. Ngoài sân, một cái áo khô cả tháng nay. “可是衣服已经干了！” Tiểu Mãn nói.', 'Her chart is blue with rain. Outside, a shirt has hung dry for a month. “可是衣服已经干了！” says Xiaoman.'),
  }))),
  rv_s63a_teach1: yard(teach({
    who: 'sandy', next: 'rv_s63a_signs',
    list: [
      { ch: '候', word: '气候', only: PARTS.候, say: V('亻 và một vạch ở bên trái. Viết phần còn lại: 气候, KHÍ HẬU của cả vùng!', '亻 and a stroke are on the left. Write the rest: 气候, the CLIMATE of a whole region!'), does: alone('wxclimate') },
      { ch: '温', word: '温度', only: PARTS.温, say: V('氵 nước ở bên trái. Viết 昷: 温, ấm. 温 + 度 mức: NHIỆT ĐỘ!', '氵, water, is on the left. Write 昷: 温, warm. 温 + 度, a degree: TEMPERATURE!'), does: alone('wxindoor') },
      { ch: '气', word: '气温', say: V('气 hơi thở, không khí. 气 + 温: NHIỆT ĐỘ KHÔNG KHÍ ngoài trời!', '气 is breath, air. 气 + 温: the AIR TEMPERATURE outdoors!'), does: alone('wxairtemp') },
      { ch: '摄', word: '摄氏度', only: PARTS.摄, say: V('扌 tay ở bên trái. Viết 聂: 摄. 摄氏度 là ĐỘ C, ký hiệu ℃!', '扌, a hand, is on the left. Write 聂: 摄. 摄氏度 is DEGREES CELSIUS, written ℃!'), does: alone('wxdegree') },
    ],
    after: V('温度 đo đâu cũng được, 气温 thì đo ngoài trời!', '温度 can be measured anywhere; 气温 is for the air outside!'),
  })),
  rv_s63a_signs: yard(impostor({
    who: 'sandy', words: ['气候', '温度', '气温', '摄氏度', '阳光', '云', '凉', '吹'], next: 'rv_s63a_hear1',
    say: V('Gió lùa qua trạm, các biển rơi lộn xộn. Tấm nào sai chỗ?', 'A draught goes through the station and the signs fall. Which one is wrong?'),
    after: V('Biển thẳng hàng rồi. Cô giữ trạm bắt đầu đọc bản tin!', 'The signs are straight. And the keeper starts her report!'),
    rounds: [
      { said: V('Đúng! Số 30 ℃ là 摄氏度. Thêm lượt nữa.', 'Right! 30 ℃ is 摄氏度. Once more.'), stands: [
        { hz: '气候', under: thing('wxclimate', .9), no: V('Bản đồ có nắng mưa: 气候 đúng rồi.', 'A map with sun and rain: 气候 is right.'), words: ['气候'] },
        { hz: '阳光', under: thing('wxdegree', .9), lies: true, truth: '摄氏度', words: ['阳光', '摄氏度'] },
        { hz: '气温', under: thing('wxairtemp', .9), no: V('Hai nhiệt kế ngoài trời: 气温 đúng rồi.', 'Two thermometers outdoors: 气温 is right.'), words: ['气温'] },
      ] },
      { said: V('Đúng! Nhiệt kế trong phòng là 温度. Lượt cuối.', 'Right! The thermometer in the room shows the 温度. Last one.'), stands: [
        { hz: '气候', under: thing('wxclimate', .9), no: V('Nắng, mây, mưa và cây: 气候 đúng rồi.', 'Sun, cloud, rain and trees: 气候 is right.'), words: ['气候'] },
        { hz: '吹', under: thing('wxindoor', .9), lies: true, truth: '温度', words: ['吹', '温度'] },
        { hz: '摄氏度', under: thing('wxdegree', .9), no: V('Con số có ℃: 摄氏度 đúng rồi.', 'A number with ℃: 摄氏度 is right.'), words: ['摄氏度'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '气温', under: thing('wxairtemp', .9), no: V('Nhiệt kế ngoài trời: 气温 đúng rồi.', 'A thermometer outdoors: 气温 is right.'), words: ['气温'] },
        { hz: '温度', under: thing('wxindoor', .9), no: V('Nhiệt độ trong phòng: 温度 đúng rồi.', 'The temperature in the room: 温度 is right.'), words: ['温度'] },
        { hz: '凉', under: thing('wxclimate', .9), lies: true, truth: '气候', words: ['凉', '气候'] },
      ] },
    ],
  })),
  rv_s63a_hear1: yard(heard(KEEPER, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s63a_ink1', name: () => KEEPER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô giữ trạm đọc bản tin. Nghe rồi tới đúng hình!', 'The keeper reads her report. Listen, and go to the right picture!'),
    after: V('Nghe chuẩn như nhiệt kế!', 'Ears as exact as a thermometer!'),
  }))),
  rv_s63a_ink1: yard(mend({
    who: 'tripitaka', words: ['气候', '温度', '摄氏度'], trace: true, hide: true, next: 'rv_s63a_teach2',
    get only() { return { 候: PARTS.候, 温: PARTS.温, 摄: PARTS.摄 }; },
    holes: [
      { hz: '气候', at: 1, caption: V('khí hậu', 'the climate'), line: '气候' },
      { hz: '温度', at: 0, caption: V('nhiệt độ', 'the temperature'), line: '温度' },
      { hz: '摄氏度', at: 0, caption: V('độ C', 'degrees Celsius'), line: '摄氏度' },
    ],
    say: i => [V('Mưa làm nhòe bảng tin! “KHÍ HẬU”: chữ cuối, 候.', 'The rain has blurred the board! “CLIMATE”: the last character, 候.'), V('“NHIỆT ĐỘ”: chữ đầu, 温.', '“TEMPERATURE”: the first character, 温.'), V('“ĐỘ C”: chữ đầu, 摄.', '“DEGREES CELSIUS”: the first character, 摄.')][i],
    after: V('Bảng rõ rồi. Giờ còn lạnh và nóng!', 'The board is clear. Now for cold and hot!'),
  })),
  rv_s63a_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s63a_read',
    list: [
      { ch: '零', word: '零下', only: PARTS.零, say: V('雨 mưa ở trên. Viết 令: 零, số KHÔNG. 零 + 下 dưới: ÂM ĐỘ!', '雨, rain, is on top. Write 令: 零, ZERO. 零 + 下, below: BELOW ZERO!'), does: alone('wxsubzero') },
      { ch: '低', word: '低温', say: V('亻 người cúi mình: 低, thấp. 低 + 温: NHIỆT ĐỘ THẤP!', '亻, a person who bends down: 低, low. 低 + 温: LOW TEMPERATURE!'), does: alone('wxchill') },
      { ch: '高', word: '高温', say: V('高 như cái lầu cao. 高 + 温: NHIỆT ĐỘ CAO!', '高 looks like a tall tower. 高 + 温: HIGH TEMPERATURE!'), does: alone('wxheat') },
    ],
    after: V('零下 là âm độ, còn 低温 chỉ là lạnh!', '零下 is below zero, while 低温 just means cold!'),
  })),
  rv_s63a_read: yard(readTo({
    who: 'sandy', name: V('Tin nhắn ở trạm', 'Notes at the station'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['零下', '低温', '高温'], row: COLD_HOT, next: 'rv_s63a_hear2',
    say: V('Ba mẩu tin bị gió thổi. Đọc từng mẩu: nó thuộc về hình nào?', 'Three notes blew about. Read each one: which picture does it belong to?'),
    after: V('Tin nào về chỗ nấy!', 'Every note is back!'),
    notices: [
      { line: 'rv_s63_subzero', words: ['零下'], need: 'subzero', meant: LINE_A.subzero, said: V('Đúng: đêm tuyết âm mười! Mẩu tiếp theo.', 'Right: the snowy night at ten below! Next note.') },
      { line: 'rv_s63_heat', words: ['高温'], need: 'heat', meant: LINE_A.heat, said: V('Đúng: nắng gắt, uống nước! Còn một mẩu.', 'Right: the fierce sun! One left.') },
      { line: 'rv_s63_chill', words: ['低温'], need: 'chill', meant: LINE_A.chill, said: V('', '') },
    ],
  })),
  rv_s63a_hear2: yard(heard(XIAO, hearFour({
    row: COLD_HOT, calls: COLD_CALLS, next: 'rv_s63a_say', name: () => XIAO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Mãn đọc tiếp tin trong sổ. Nghe rồi tới đúng hình!', 'Xiaoman reads on from the book. Listen, and go to the right picture!'),
    after: V('Lạnh nóng đâu ra đấy!', 'Cold and hot, all sorted!'),
  }))),
  rv_s63a_say: yard(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['我', '喜欢', '这里', '气候', '今天', '气温', '昨天', '低', '最', '高', '是', '摄氏度'], whole: true, next: 'rv_s63a_ink2',
    after: V('Cô giữ trạm đưa bạn sổ ghi chép: phải ghi chính xác!', 'The keeper hands you her book: every figure must be exact!'), rounds: ASKS_A,
  }))),
  rv_s63a_ink2: yard(mend({
    who: 'tripitaka', words: ['零下', '低温', '高温', '气温'], hide: true, next: 'rv_s63a_board',
    get only() { return { 零: PARTS.零 }; },
    holes: [
      { hz: '零下', at: 0, caption: V('dưới không độ', 'below zero'), line: '零下' },
      { hz: '低温', at: 0, caption: V('nhiệt độ thấp', 'low temperature'), line: '低温' },
      { hz: '高温', at: 0, caption: V('nhiệt độ cao', 'high temperature'), line: '高温' },
      { hz: '气温', at: 0, caption: V('nhiệt độ ngoài trời', 'the air temperature'), line: '气温' },
    ],
    say: i => [V('Viết vào sổ, từ trí nhớ! “DƯỚI KHÔNG”: chữ đầu, 零.', 'Write in the book from memory! “BELOW ZERO”: the first character, 零.'), V('“NHIỆT ĐỘ THẤP”: chữ đầu, 低.', '“LOW TEMPERATURE”: the first character, 低.'), V('“NHIỆT ĐỘ CAO”: chữ đầu, 高.', '“HIGH TEMPERATURE”: the first character, 高.'), V('“NHIỆT ĐỘ NGOÀI TRỜI”: chữ đầu, 气.', '“AIR TEMPERATURE”: the first character, 气.')][i],
    after: V('Sổ xong. Giờ treo đúng bảng cho đúng ngày!', 'The book is done. Now hang each board on the right day!'),
  })),
  rv_s63a_board: yard(heard(KEEPER, filling(REPORTS, FORECASTS, {
    label: V('Nghe rồi chọn đúng bảng', 'Listen and choose the board'), words: ['气温', '零下', '高温', '低温', '温度', '摄氏度'], next: 'rv_s63a_pig', button: V('Bảng này', 'This board'), slip: 'wxpenguin',
    say: V('Bốn bản tin. Nghe kỹ: hôm nay hay ngày mai, trên hay dưới không!', 'Four reports. Listen: today or tomorrow, above or below zero!'),
    oops: V('Ngược dấu rồi! Một chú chim cánh cụt giấy bay tới nhầm trạm. Nghe lại nhé.', 'The sign is reversed! A paper penguin arrives at the wrong station. Listen again.'),
    after: V('Bốn bảng treo đúng chỗ. Chim cánh cụt tiu nghỉu quay về!', 'All four boards hang right. The penguin waddles home.'),
  }))),
  rv_s63a_pig: yard(readable(lies({
    words: ['气温', '温度', '高温', '零下'], next: 'rv_s63a_end',
    say: V('Lượt hai: Bát Giới đọc bản tin. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy reads the report. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đòi ăn kem lúc −10°. Ai cũng ngăn lại!', 'Pigsy wants ice cream at −10°. Everybody stops him!'),
    rounds: [
      { line: lineOf('rv_s63_airtemp'), honest: true, words: ['气温'], no: V('Nhiệt kế hôm nay thấp hơn hôm qua: 气温 nói đúng!', 'Today is lower than yesterday: the 气温 line is true!'), scene: () => show('wxairtemp', 1.4, .1, .95) },
      { line: lineOf('rv_s63_subzero'), honest: false, words: ['零下'], no: V('Đây là nắng gắt, chẳng có 零下 nào!', 'That is a scorching sun, nothing is 零下!'), scene: () => show('wxheat', 1.4, .1, .95) },
      { line: lineOf('rv_s63_heat'), honest: false, words: ['高温'], no: V('Đây là đêm tuyết, đâu phải 高温!', 'That is a snowy night, not 高温!'), scene: () => show('wxsubzero', 1.4, .1, .95) },
      { line: lineOf('rv_s63_indoor'), honest: true, words: ['温度'], no: V('Phòng ấm dễ chịu: 温度 nói đúng!', 'A cosy room: the 温度 line is true!'), scene: () => show('wxindoor', 1.4, .1, .95) },
    ],
  }))),
  rv_s63a_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s63b_intro', watch: () => ROOM, card: () => wonCard(RAIN_A, g),
    enter: () => { show('wxstation', -2.8, -4, .95); keeper(-.2, -2.7, { r: .2, mood: 'cheer' }); xiao(1.6, -2.5, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...RAIN_A); sfx.win(); },
    say: V('Số liệu khớp rồi! Nhưng đường kẻ trên biểu đồ lại đi xuống. Nghỉ ở đây hay đi tiếp?', 'The readings line up! But the line on the graph is falling. Rest here, or go on?'),
  }),
};

// ---- Chapter 63B: A falling line ----------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  frigid: one(0, 'wxfrigid', 'Núi tuyết miền bắc, người quấn khăn đỏ: 北方的冬天非常寒冷.', 'Snow mountains in the north and a red scarf: 北方的冬天非常寒冷.', .9),
  warm: one(1, 'wxwarm', 'Hoa nở, nắng lên, cây hồng: 春天来了，暖和多了.', 'Flowers, sun and blossom: 春天来了，暖和多了.', .9),
  cooling: one(2, 'wxcooling', 'Trời tối, mũi tên lao xuống: 今天突然降温.', 'Night, and an arrow that plunges: 今天突然降温.', .9),
  lower: one(3, 'wxlower', 'Cột hôm qua cao, cột hôm nay lùn tịt: 气温比昨天低了很多.', 'Yesterday’s bar is tall and today’s is tiny: 气温比昨天低了很多.', .9),
};
const LINE_B = {
  frigid: V('北方的冬天非常寒冷，记得多穿点儿: mùa đông miền bắc GIÁ LẠNH.', '北方的冬天非常寒冷: winter in the north is BITTERLY COLD.'),
  warm: V('春天来了，天气暖和多了: trời ẤM ÁP hơn nhiều.', '春天来了，天气暖和多了: it is much WARMER now.'),
  cooling: V('今天突然降温，晚上有点儿冷: trời đột ngột TRỞ LẠNH.', '今天突然降温: it has SUDDENLY COOLED.'),
  lower: V('今天的气温比昨天低了很多: nhiệt độ THẤP hơn hôm qua nhiều.', '今天的气温比昨天低了很多: much LOWER than yesterday.'),
  below: V('今天的气温低于零度: THẤP HƠN không độ.', '今天的气温低于零度: BELOW zero.'),
  above: V('今年夏天的气温高于往年: CAO HƠN mọi năm.', '今年夏天的气温高于往年: HIGHER THAN other years.'),
  fall: V('明天气温会再降几度: ngày mai còn GIẢM thêm.', '明天气温会再降几度: it will DROP a few more degrees.'),
};
const CALLS_B: Call[] = [
  { need: 'warm', words: ['暖和'], short: 'rv_s63_warm', full: 'rv_s63_warm_not', meant: LINE_B.warm },
  { need: 'lower', words: ['低'], short: 'rv_s63_lower', full: 'rv_s63_lower_not', meant: LINE_B.lower },
  { need: 'cooling', words: ['降温'], short: 'rv_s63_cooling', full: 'rv_s63_cooling_not', meant: LINE_B.cooling },
  { need: 'frigid', words: ['寒冷'], short: 'rv_s63_frigid', full: 'rv_s63_frigid_not', meant: LINE_B.frigid },
];
const GRAPHS: Row = {
  above: one(0, 'wxabove', 'Đường đỏ vượt cả đường xám của mọi năm: 高于往年.', 'A red line above the grey one of other years: 高于往年.', .9),
  spare: spare(1),
  fall: one(2, 'wxfall', 'Ba bậc thang lạnh dần 8°, 5°, 2°: 再降几度.', 'Three steps down, 8°, 5°, 2°: 再降几度.', .9),
  below: one(3, 'wxbelow', 'Đường xanh nằm dưới vạch 0°: 低于零度.', 'A blue line under the 0° mark: 低于零度.', .9),
};
const GRAPH_CALLS: Call[] = [
  { need: 'below', words: ['低于'], short: 'rv_s63_below', full: 'rv_s63_below_not', meant: LINE_B.below },
  { need: 'above', words: ['高于'], short: 'rv_s63_above', full: 'rv_s63_above_not', meant: LINE_B.above },
  { need: 'fall', words: ['降'], short: 'rv_s63_fall', full: 'rv_s63_fall_not', meant: LINE_B.fall },
];

let turnB = 0;
const askB = (): void => { (turnB === 1 ? xiao : keeper)(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['wxfrigid', 'wxcooling', 'wxbelow'] as const)[turnB] ?? 'wxbelow', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['wxfrigid', 'wxcooling', 'wxbelow']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['北方的冬天', '夏天的包子'], ['非常', '一点儿也不'], ['寒冷', '好吃']], want: ['北方的冬天', '非常', '寒冷'], about: ['北方', '非常', '寒冷'], line: lineOf('rv_s63_ask_north'), does: actB,
    say: V('Tiểu Mãn hỏi miền bắc thế nào. Đáp: MÙA ĐÔNG MIỀN BẮC VÔ CÙNG GIÁ LẠNH.', 'Xiaoman asks about the north. Say: THE NORTHERN WINTER IS BITTERLY COLD.'), said: V('Cô bé rùng mình. Bản tin tối nay còn gì nữa?', 'She shudders. What else is in tonight’s report?'),
    gag: got => told(got.join(''), `${{ 北方的冬天: 'Mùa đông miền bắc', 夏天的包子: 'Bánh bao mùa hè' }[got[0]]} ${{ 非常: 'vô cùng', 一点儿也不: 'chẳng hề' }[got[1]]} ${{ 寒冷: 'giá lạnh', 好吃: 'ngon' }[got[2]]}.`, `${{ 北方的冬天: 'The northern winter', 夏天的包子: 'Summer buns' }[got[0]]} ${{ 非常: 'is terribly', 一点儿也不: 'is not at all' }[got[1]]} ${{ 寒冷: 'cold', 好吃: 'tasty' }[got[2]]}.`, [
      V('Bánh bao nóng hổi nhảy ra khỏi xửng. MÙA ĐÔNG là 冬天.', 'Hot buns jump out of the steamer. WINTER is 冬天.'), V('Người tuyết tan chảy vì ấm ức. VÔ CÙNG là 非常.', 'The snowman melts in a huff. VERY is 非常.'), V('Bát Giới nếm một bông tuyết: “Nhạt!” GIÁ LẠNH là 寒冷.', 'Pigsy tastes a snowflake: “Bland!” COLD is 寒冷.')], got, ['北方的冬天', '非常', '寒冷']) },
  { slots: [['今天', '去年'], ['突然', '慢慢'], ['降温了', '下雨了']], want: ['今天', '突然', '降温了'], about: ['今天', '突然', '降温'], line: lineOf('rv_s63_ask_cooler'), does: actB,
    say: V('Ai cũng run. Báo: HÔM NAY TRỜI ĐỘT NGỘT TRỞ LẠNH!', 'Everybody is shivering. Say: IT HAS SUDDENLY COOLED TODAY!'), said: V('Cả sân ùa đi lấy áo. Còn một dòng nữa.', 'The whole yard runs for coats. One more line.'),
    gag: got => told(got.join(''), `${{ 今天: 'Hôm nay', 去年: 'Năm ngoái' }[got[0]]} ${{ 突然: 'đột ngột', 慢慢: 'từ từ' }[got[1]]} ${{ 降温了: 'trở lạnh', 下雨了: 'mưa' }[got[2]]}.`, `${{ 今天: 'Today', 去年: 'Last year' }[got[0]]} it ${{ 突然: 'suddenly', 慢慢: 'slowly' }[got[1]]} ${{ 降温了: 'cooled', 下雨了: 'rained' }[got[2]]}.`, [
      V('Cô giữ trạm mở sổ năm ngoái, giấy vàng khè. HÔM NAY là 今天.', 'She opens last year’s yellow book. TODAY is 今天.'), V('Con ốc sên đem cái lạnh tới, cả buổi mới đến. ĐỘT NGỘT là 突然.', 'A snail delivers the cold, and takes all day. SUDDENLY is 突然.'), V('Ai cũng giương ô mà trời tạnh ráo. TRỞ LẠNH là 降温.', 'Everybody opens umbrellas under a dry sky. To COOL is 降温.')], got, ['今天', '突然', '降温了']) },
  { slots: [['气温', '价钱'], ['低于', '高于'], ['零度', '房顶']], want: ['气温', '低于', '零度'], about: ['气温', '低于', '零'], line: lineOf('rv_s63_ask_under'), does: actB,
    say: V('Đường xanh tụt dưới vạch không. Ghi: NHIỆT ĐỘ THẤP HƠN KHÔNG ĐỘ.', 'The blue line has gone under zero. Write: THE TEMPERATURE IS BELOW ZERO.'),
    gag: got => told(got.join(''), `${{ 气温: 'Nhiệt độ', 价钱: 'Giá tiền' }[got[0]]} ${{ 低于: 'thấp hơn', 高于: 'cao hơn' }[got[1]]} ${{ 零度: 'không độ', 房顶: 'mái nhà' }[got[2]]}.`, `${{ 气温: 'The temperature', 价钱: 'The price' }[got[0]]} is ${{ 低于: 'below', 高于: 'above' }[got[1]]} ${{ 零度: 'zero', 房顶: 'the roof' }[got[2]]}.`, [
      V('Người bán hàng hạ giá cả làng vui. NHIỆT ĐỘ là 气温.', 'The shopkeeper drops prices and the village cheers. TEMPERATURE is 气温.'), V('Chim cánh cụt giấy cởi áo lông vì nóng quá. THẤP HƠN là 低于.', 'The paper penguin takes off its coat from the heat. BELOW is 低于.'), V('Đường biểu đồ trèo lên nóc nhà ngồi chơi. KHÔNG ĐỘ là 零度.', 'The line climbs onto the roof. ZERO is 零度.')], got, ['气温', '低于', '零度']) },
];

type Curve = 'northlow' | 'northhigh' | 'southlow' | 'southhigh';
const CURVES: Spot<Curve>[] = [
  { k: 'southlow', x: -4.2, open: 'wxqsouthlow', full: 'wxlsouthlow', is: V('Biểu đồ trạm NAM, đường dưới vạch không.', 'The SOUTH station, its line under zero.') },
  { k: 'northhigh', x: -1.4, open: 'wxqnorthhigh', full: 'wxlnorthhigh', is: V('Biểu đồ trạm BẮC, đường trên vạch không.', 'The NORTH station, its line above zero.') },
  { k: 'southhigh', x: 1.4, open: 'wxqsouthhigh', full: 'wxlsouthhigh', is: V('Biểu đồ trạm NAM, đường trên vạch không.', 'The SOUTH station, its line above zero.') },
  { k: 'northlow', x: 4.2, open: 'wxqnorthlow', full: 'wxlnorthlow', is: V('Biểu đồ trạm BẮC, đường dưới vạch không.', 'The NORTH station, its line under zero.') },
];
const TRACES: Told<Curve>[] = [
  { need: 'northlow', key: 'rv_s63_to_northlow', words: ['气温', '低于'], meant: V('北边的气温低于零度: phía BẮC DƯỚI không.', '北边的气温低于零度: the NORTH is BELOW zero.'), said: V('Đường xanh về trạm bắc! Tin tiếp theo.', 'The blue line goes north! Next report.') },
  { need: 'southhigh', key: 'rv_s63_to_southhigh', words: ['气温', '高于'], meant: V('南边的气温高于零度: phía NAM TRÊN không.', '南边的气温高于零度: the SOUTH is ABOVE zero.'), said: V('Phía nam ấm áp! Còn hai.', 'The south is warm! Two more.') },
  { need: 'northhigh', key: 'rv_s63_to_northhigh', words: ['气温', '高于'], meant: V('北边的气温高于零度: phía BẮC TRÊN không.', '北边的气温高于零度: the NORTH is ABOVE zero.'), said: V('Lạ nhỉ, trạm bắc ấm lên! Còn tin cuối.', 'Odd: the north is warming! One left.') },
  { need: 'southlow', key: 'rv_s63_to_southlow', words: ['气温', '降'], meant: V('南边的气温降到零度以下: phía NAM GIẢM xuống DƯỚI không.', '南边的气温降到零度以下: the SOUTH has DROPPED below zero.'), said: V('', '') },
];

const TWO: Record<string, Step> = {
  rv_s63b_intro: yard(halves(tell({
    who: 'villager', name: () => XIAO, line: () => 'rv_s63_winter', next: 'rv_s63b_teach1', watch: ROOM,
    enter: () => { fresh(); show('wxbelow', -2.8, -4.2, 1); keeper(-.3, -2.6, { r: -.3 }); xiao(1.5, -2.4, { r: -.4, mood: 'wave' }); show('wxchill', 4.3, -4.5, .62); place(4.9, .7); },
    text: () => V('Đường kẻ trên biểu đồ cứ đi xuống. Phải chia cho đúng: dưới vạch hay trên vạch!', 'The line on the graph keeps falling. Sort it right: under the mark, or over it!'),
  })), .42),
  rv_s63b_teach1: yard(teach({
    who: 'sandy', next: 'rv_s63b_signs',
    list: [
      { ch: '寒', word: '寒冷', only: PARTS.寒, say: V('宀 mái nhà ở trên. Viết phần dưới: 寒, rét. 寒 + 冷: GIÁ LẠNH!', '宀, a roof, is on top. Write what is below: 寒, bitter. 寒 + 冷: FRIGID!'), does: alone('wxfrigid') },
      { ch: '暖', word: '暖和', only: PARTS.暖, say: V('日 mặt trời ở bên trái. Viết 爰: 暖. 暖和: trời ẤM ÁP!', '日, the sun, is on the left. Write 爰: 暖. 暖和: WARM weather!'), does: alone('wxwarm') },
      { ch: '降', word: '降温', say: V('阝 cái dốc ở bên trái: 降, đi xuống. 降 + 温: TRỜI TRỞ LẠNH!', '阝, a slope, is on the left: 降, to go down. 降 + 温: the temperature DROPS!'), does: alone('wxcooling') },
      { ch: '低', word: '低', say: V('亻 người ở bên trái, 氐 cúi thấp: 低, THẤP!', '亻, a person, with 氐, bowing down: 低, LOW!'), does: alone('wxlower') },
    ],
    after: V('寒冷 lạnh cóng, 暖和 ấm áp, còn 降温 là đang lạnh dần!', '寒冷 is bitter, 暖和 is warm, and 降温 is getting colder!'),
  }), .42),
  rv_s63b_signs: yard(impostor({
    who: 'sandy', words: ['寒冷', '暖和', '降温', '低', '零下', '高温', '气候'], next: 'rv_s63b_hear1',
    say: V('Gió bắc thổi bay mấy tấm biển. Tấm nào sai chỗ?', 'The north wind blows the signs about. Which one is wrong?'),
    after: V('Biển về chỗ cũ. Nghe Tiểu Mãn đọc nào!', 'The signs are back. Now hear Xiaoman!'),
    rounds: [
      { said: V('Đúng! Mũi tên lao xuống trong đêm là 降温. Thêm lượt nữa.', 'Right! The plunging arrow at night is 降温. Once more.'), stands: [
        { hz: '寒冷', under: thing('wxfrigid', .9), no: V('Núi tuyết miền bắc: 寒冷 đúng rồi.', 'Snow mountains: 寒冷 is right.'), words: ['寒冷'] },
        { hz: '高温', under: thing('wxcooling', .9), lies: true, truth: '降温', words: ['高温', '降温'] },
        { hz: '暖和', under: thing('wxwarm', .9), no: V('Hoa nở nắng ấm: 暖和 đúng rồi.', 'Blossom and sun: 暖和 is right.'), words: ['暖和'] },
      ] },
      { said: V('Đúng! Cột hôm nay lùn tịt: 低. Lượt cuối.', 'Right! Today’s bar is tiny: 低. Last one.'), stands: [
        { hz: '气候', under: thing('wxlower', .9), lies: true, truth: '低', words: ['气候', '低'] },
        { hz: '暖和', under: thing('wxwarm', .9), no: V('Xuân sang ấm áp: 暖和 đúng rồi.', 'Spring is warm: 暖和 is right.'), words: ['暖和'] },
        { hz: '降温', under: thing('wxcooling', .9), no: V('Đêm lạnh xuống: 降温 đúng rồi.', 'A night that cools: 降温 is right.'), words: ['降温'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '低', under: thing('wxlower', .9), no: V('Cột thấp hơn hôm qua: 低 đúng rồi.', 'Lower than yesterday: 低 is right.'), words: ['低'] },
        { hz: '寒冷', under: thing('wxfrigid', .9), no: V('Tuyết phủ trắng: 寒冷 đúng rồi.', 'Snow everywhere: 寒冷 is right.'), words: ['寒冷'] },
        { hz: '零下', under: thing('wxwarm', .9), lies: true, truth: '暖和', words: ['零下', '暖和'] },
      ] },
    ],
  }), .42),
  rv_s63b_hear1: yard(heard(XIAO, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s63b_ink1', name: () => XIAO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Mãn đọc nhật ký thời tiết. Nghe rồi tới đúng hình!', 'Xiaoman reads the weather diary. Listen, and go to the right picture!'),
    after: V('Bốn mùa nghe đủ cả!', 'All four seasons, heard right!'),
  })), .42),
  rv_s63b_ink1: yard(mend({
    who: 'tripitaka', words: ['寒冷', '暖和', '低'], trace: true, hide: true, next: 'rv_s63b_teach2',
    get only() { return { 寒: PARTS.寒, 暖: PARTS.暖 }; },
    holes: [
      { hz: '寒冷', at: 0, caption: V('giá lạnh', 'bitterly cold'), line: '寒冷' },
      { hz: '暖和', at: 0, caption: V('ấm áp', 'warm'), line: '暖和' },
      { hz: '很低', at: 1, caption: V('rất thấp', 'very low'), line: '低' },
    ],
    say: i => [V('Nhật ký ướt nhẹp! “GIÁ LẠNH”: chữ đầu, 寒.', 'The diary is soaked! “FRIGID”: the first character, 寒.'), V('“ẤM ÁP”: chữ đầu, 暖.', '“WARM”: the first character, 暖.'), V('“RẤT THẤP”: chữ cuối, 低.', '“VERY LOW”: the last character, 低.')][i],
    after: V('Nhật ký đọc được rồi. Giờ so sánh hai trạm!', 'The diary can be read. Now compare the two stations!'),
  }), .42),
  rv_s63b_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s63b_read',
    list: [
      { ch: '于', word: '低于', say: V('于 là "so với". 低 + 于: THẤP HƠN một mốc!', '于 means “than”. 低 + 于: LOWER THAN a mark!'), does: alone('wxbelow') },
      { ch: '高', word: '高于', say: V('高 cao + 于 so với: CAO HƠN!', '高, high + 于, than: HIGHER THAN!'), does: alone('wxabove') },
      { ch: '降', word: '降', say: V('阝 cái dốc ở bên trái: 降, tụt xuống, GIẢM. 再降几度!', '阝, a slope, on the left: 降, to DROP. A few more degrees!'), does: alone('wxfall') },
    ],
    after: V('低于 và 高于 đi kèm một mốc; 降 nói nó đang đi xuống!', '低于 and 高于 need a mark; 降 says it is going down!'),
  }), .42),
  rv_s63b_read: yard(readTo({
    who: 'sandy', name: V('Chú thích dưới biểu đồ', 'Captions under the graphs'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['低于', '高于', '降'], row: GRAPHS, next: 'rv_s63b_hear2',
    say: V('Ba chú thích rơi khỏi biểu đồ. Đọc từng cái: nó thuộc hình nào?', 'Three captions fell off the graphs. Read each: which picture is it for?'),
    after: V('Biểu đồ có chú thích rồi!', 'The graphs have captions again!'),
    notices: [
      { line: 'rv_s63_below', words: ['低于'], need: 'below', meant: LINE_B.below, said: V('Đúng: đường dưới vạch không! Tiếp theo.', 'Right: the line under zero! Next.') },
      { line: 'rv_s63_above', words: ['高于'], need: 'above', meant: LINE_B.above, said: V('Đúng: đường đỏ vượt mọi năm! Còn một.', 'Right: the red line above the others! One left.') },
      { line: 'rv_s63_fall', words: ['降'], need: 'fall', meant: LINE_B.fall, said: V('', '') },
    ],
  }), .42),
  rv_s63b_hear2: yard(heard(KEEPER, hearFour({
    row: GRAPHS, calls: GRAPH_CALLS, next: 'rv_s63b_say', name: () => KEEPER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô giữ trạm đọc số liệu qua điện thoại. Nghe rồi tới đúng hình!', 'The keeper phones in the figures. Listen, and go to the right picture!'),
    after: V('Ba đường biểu đồ đều rõ!', 'All three lines are clear!'),
  })), .42),
  rv_s63b_say: yard(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['北方', '冬天', '非常', '寒冷', '今天', '突然', '降温', '气温', '低于', '零'], whole: true, next: 'rv_s63b_ink2',
    after: V('Tiểu Mãn chép cẩn thận. Còn phải phân đúng biểu đồ!', 'Xiaoman copies it carefully. Now the graphs must be sorted!'), rounds: ASKS_B,
  })), .42),
  rv_s63b_ink2: yard(mend({
    who: 'tripitaka', words: ['低于', '高于', '降', '降温'], hide: true, next: 'rv_s63b_graph',
    get only() { return { 温: PARTS.温 }; },
    holes: [
      { hz: '低于', at: [0, 1], caption: V('thấp hơn', 'lower than'), line: '低于' },
      { hz: '高于', at: 0, caption: V('cao hơn', 'higher than'), line: '高于' },
      { hz: '再降', at: 1, caption: V('giảm thêm', 'drop again'), line: '降' },
      { hz: '降温', at: 1, caption: V('trời trở lạnh', 'the temperature drops'), line: '降温' },
    ],
    say: i => [V('Viết chú thích, từ trí nhớ! “THẤP HƠN”: 低, rồi 于.', 'Write the captions from memory! “LOWER THAN”: 低, then 于.'), V('“CAO HƠN”: chữ đầu, 高.', '“HIGHER THAN”: the first character, 高.'), V('“GIẢM THÊM”: chữ cuối, 降.', '“DROP AGAIN”: the last character, 降.'), V('“TRỞ LẠNH”: chữ cuối, 温.', '“TO COOL”: the last character, 温.')][i],
    after: V('Chú thích xong. Giờ đặt mỗi đường về đúng trạm!', 'The captions are done. Now give each line to its station!'),
  }), .42),
  rv_s63b_graph: yard(heard(KEEPER, filling(CURVES, TRACES, {
    label: V('Nghe rồi chọn đúng biểu đồ', 'Listen and choose the graph'), words: ['气温', '低于', '高于', '降'], next: 'rv_s63b_pig', button: V('Biểu đồ này', 'This graph'), slip: 'wxpenguin',
    say: V('Bốn bản tin: phía bắc hay nam, trên hay dưới vạch không!', 'Four reports: north or south, above or below the mark!'),
    oops: V('Sai phía rồi! Chim cánh cụt giấy lạc sang trạm kia. Nghe lại nhé.', 'Wrong side! The paper penguin wanders to the other station. Listen again.'),
    after: V('Bốn đường về đúng trạm. Đường xanh và đỏ giống hệt nhau: lạ thật!', 'Each line is home. And the two stations draw the same ones: strange!'),
  })), .42),
  rv_s63b_pig: yard(readable(lies({
    words: ['寒冷', '暖和', '低于', '降'], next: 'rv_s63b_end',
    say: V('Lượt hai: Bát Giới dự báo thời tiết. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy does the forecast. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới dự báo “bánh bao rơi”, rồi tự ăn hết.', 'Pigsy forecasts falling buns, and eats them all himself.'),
    rounds: [
      { line: lineOf('rv_s63_warm'), honest: true, words: ['暖和'], no: V('Hoa nở nắng ấm: 暖和 nói đúng!', 'Blossom and sun: 暖和 is true!'), scene: () => show('wxwarm', 1.4, .1, .95) },
      { line: lineOf('rv_s63_frigid'), honest: false, words: ['寒冷'], no: V('Đây là mùa xuân, sao mà 寒冷!', 'That is spring, not 寒冷 at all!'), scene: () => show('wxwarm', 1.4, .1, .95) },
      { line: lineOf('rv_s63_below'), honest: false, words: ['低于'], no: V('Đường đỏ cao chót vót, đâu có 低于!', 'The red line is high above, not 低于!'), scene: () => show('wxabove', 1.4, .1, .95) },
      { line: lineOf('rv_s63_fall'), honest: true, words: ['降'], no: V('Ba bậc đi xuống: 再降 nói đúng!', 'Three steps down: 再降 is true!'), scene: () => show('wxfall', 1.4, .1, .95) },
    ],
  })), .42),
  rv_s63b_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s63c_intro', watch: () => ROOM, card: () => wonCard(RAIN_B, g),
    enter: () => { show('wxtwin', -2.7, -4, .95); keeper(-.2, -2.7, { r: .2, mood: 'cheer' }); xiao(1.6, -2.5, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...RAIN_B); sfx.win(); },
    say: V('Xu hướng đã đúng! Nhưng cái áo ngoài sân vẫn khô. Nghỉ ở đây hay đi tiếp?', 'The trend is right! But the shirt outside is still dry. Rest here, or go on?'),
  }, .42),
};

// ---- Chapter 63C: The wind test -----------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  decline: one(0, 'wxdecline', 'Đường đỏ cắm đầu, ghi 明天: 气温会下降.', 'A red line that dives, marked 明天: 气温会下降.', .9),
  spare: spare(1),
  cloud: one(2, 'wxcloud', 'Trời xanh đầy mây trắng: 天上的白云真好看.', 'A blue sky with white clouds: 天上的白云真好看.', .9),
  sun: one(3, 'wxsun', 'Công viên nắng vàng, hai người đi dạo: 阳光很好.', 'A sunny park and two who stroll: 阳光很好.', .9),
};
const LINE_C = {
  decline: V('明天白天的气温会下降: nhiệt độ sẽ GIẢM.', '明天白天的气温会下降: the temperature will FALL.'),
  cloud: V('天上的白云真好看: MÂY trắng đẹp quá.', '天上的白云真好看: the white CLOUDS are lovely.'),
  sun: V('今天阳光很好，我们去公园散步吧: NẮNG đẹp, đi dạo thôi.', '今天阳光很好: there is lovely SUNSHINE today.'),
  blow: V('今天外面的风吹得很大: gió THỔI mạnh.', '今天外面的风吹得很大: the wind is BLOWING hard.'),
  cool: V('水凉了，你再去倒一杯热水吧: nước NGUỘI rồi.', '水凉了: the water has gone COLD.'),
  dry: V('雨停了，外面的衣服已经干了: quần áo KHÔ (gān) rồi.', '外面的衣服已经干了: the clothes are DRY (gān).'),
};
const CALLS_C: Call[] = [
  { need: 'cloud', words: ['云'], short: 'rv_s63_cloud', full: 'rv_s63_cloud_not', meant: LINE_C.cloud },
  { need: 'sun', words: ['阳光'], short: 'rv_s63_sun', full: 'rv_s63_sun_not', meant: LINE_C.sun },
  { need: 'decline', words: ['下降'], short: 'rv_s63_decline', full: 'rv_s63_decline_not', meant: LINE_C.decline },
];
const WIND: Row = {
  dry: one(0, 'wxdry', 'Cái áo xanh phơi trên dây, khô cong, có dấu tích: 衣服干了.', 'A blue shirt on the line, quite dry: 衣服干了.', .9),
  blow: one(1, 'wxblow', 'Cây nghiêng ngả, lá bay: 风吹得很大.', 'A tree bends and leaves fly: 风吹得很大.', .9),
  wet: one(2, 'wxwet', 'Áo ướt sũng, nước nhỏ tong tong. Không ai nhắc tới nó.', 'A dripping wet shirt. Nobody spoke of it.', .9),
  cool: one(3, 'wxcool', 'Cốc nước có đá và cái phích: 水凉了.', 'A glass with ice and a flask: 水凉了.', .9),
};
const WIND_CALLS: Call[] = [
  { need: 'blow', words: ['吹'], short: 'rv_s63_blow', full: 'rv_s63_blow_not', meant: LINE_C.blow },
  { need: 'dry', words: [DRY], short: 'rv_s63_dried', full: 'rv_s63_dried_not', meant: LINE_C.dry },
  { need: 'cool', words: ['凉'], short: 'rv_s63_cool', full: 'rv_s63_cool_not', meant: LINE_C.cool },
];

let turnC = 0;
const askC = (): void => { (turnC === 1 ? xiao : keeper)(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['wxdecline', 'wxblow', 'wxdry'] as const)[turnC] ?? 'wxdry', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['wxdecline', 'wxblow', 'wxdry']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['明天白天的', '昨天晚上的'], ['气温', '房租'], ['会下降', '会跳舞']], want: ['明天白天的', '气温', '会下降'], about: ['明天', '气温', '下降'], line: lineOf('rv_s63_ask_tomorrow'), does: actC,
    say: V('Dự báo ngày mai: NHIỆT ĐỘ BAN NGÀY NGÀY MAI SẼ GIẢM.', 'Tomorrow’s forecast: THE DAYTIME TEMPERATURE WILL FALL.'), said: V('Cô giữ trạm đóng dấu. Còn gió thì sao?', 'The keeper stamps it. And the wind?'),
    gag: got => told(got.join(''), `${{ 气温: 'Nhiệt độ', 房租: 'Tiền thuê nhà' }[got[1]]} ${{ 明天白天的: 'ban ngày ngày mai', 昨天晚上的: 'tối qua' }[got[0]]} ${{ 会下降: 'sẽ giảm', 会跳舞: 'sẽ nhảy múa' }[got[2]]}.`, `${{ 明天白天的: 'Tomorrow’s daytime', 昨天晚上的: 'Last night’s' }[got[0]]} ${{ 气温: 'temperature', 房租: 'rent' }[got[1]]} ${{ 会下降: 'will fall', 会跳舞: 'will dance' }[got[2]]}.`, [
      V('Cô lục sổ tối qua, chỉ thấy mực nhòe. NGÀY MAI là 明天.', 'She flips to last night and finds only blots. TOMORROW is 明天.'), V('Chủ nhà chạy tới đòi tiền. NHIỆT ĐỘ là 气温.', 'The landlord runs up for the rent. TEMPERATURE is 气温.'), V('Cái nhiệt kế nhảy múa giữa sân. SẼ GIẢM là 会下降.', 'The thermometer dances in the yard. WILL FALL is 会下降.')], got, ['明天白天的', '气温', '会下降']) },
  { slots: [['外面的风', '屋里的猫'], ['吹得', '睡得'], ['很大', '很甜']], want: ['外面的风', '吹得', '很大'], about: ['风', '吹', '大'], line: lineOf('rv_s63_ask_wind'), does: actC,
    say: V('Thử gió: GIÓ NGOÀI TRỜI THỔI RẤT MẠNH.', 'Test the wind: THE WIND OUTSIDE IS BLOWING HARD.'), said: V('Đúng là gió mạnh, áo phải khô từ lâu. Ghi tiếp!', 'With wind like that the shirt would dry fast. Write on!'),
    gag: got => told(got.join(''), `${{ 外面的风: 'Gió ngoài trời', 屋里的猫: 'Con mèo trong nhà' }[got[0]]} ${{ 吹得: 'thổi', 睡得: 'ngủ' }[got[1]]} ${{ 很大: 'rất mạnh', 很甜: 'rất ngọt' }[got[2]]}.`, `${{ 外面的风: 'The wind outside', 屋里的猫: 'The cat indoors' }[got[0]]} ${{ 吹得: 'blows', 睡得: 'sleeps' }[got[1]]} ${{ 很大: 'very hard', 很甜: 'very sweetly' }[got[2]]}.`, [
      V('Con mèo ngủ tít, ria chẳng rung. GIÓ là 风.', 'The cat sleeps with not a whisker moving. WIND is 风.'), V('Cây ngáp, lá không lay. THỔI là 吹.', 'The tree yawns; not a leaf stirs. To BLOW is 吹.'), V('Bát Giới liếm gió tìm vị ngọt. RẤT MẠNH là 很大.', 'Pigsy licks the wind for sweetness. HARD is 很大.')], got, ['外面的风', '吹得', '很大']) },
  { slots: [['外面的衣服', '屋里的鱼'], ['已经', '还没'], ['干了', '睡了']], want: ['外面的衣服', '已经', '干了'], about: ['衣服', '已经', DRY], line: lineOf('rv_s63_ask_clothes'), does: actC,
    say: V('Sờ thử cái áo: QUẦN ÁO NGOÀI SÂN ĐÃ KHÔ RỒI.', 'Touch the shirt: THE CLOTHES OUTSIDE ARE ALREADY DRY.'),
    gag: got => told(got.join(''), `${{ 外面的衣服: 'Quần áo ngoài sân', 屋里的鱼: 'Con cá trong nhà' }[got[0]]} ${{ 已经: 'đã', 还没: 'vẫn chưa' }[got[1]]} ${{ 干了: 'khô rồi', 睡了: 'ngủ' }[got[2]]}.`, `${{ 外面的衣服: 'The clothes outside', 屋里的鱼: 'The fish indoors' }[got[0]]} ${{ 已经: 'have already', 还没: 'have not yet' }[got[1]]} ${{ 干了: 'dried', 睡了: 'gone to sleep' }[got[2]]}.`, [
      V('Con cá trong chậu quẫy nước phản đối. QUẦN ÁO là 衣服.', 'The fish splashes in protest. CLOTHES are 衣服.'), V('Cái áo phồng má: “Tôi khô từ tuần trước!” ĐÃ là 已经.', 'The shirt huffs: “I’ve been dry for a week!” ALREADY is 已经.'), V('Cái áo ngáy khò khò trên dây. KHÔ là 干.', 'The shirt snores on the line. DRY is 干.')], got, ['外面的衣服', '已经', '干了']) },
];
const JOBS: Scene[] = [
  { strip: 'wxdecline', start: '明天的气温会□。', want: '下降', signs: ['下降', '阳光', '吹'], line: 'rv_s63_job_fall', words: ['下降'], about: V('Đường đỏ cắm xuống. Ngày mai nhiệt độ sẽ thế nào?', 'The red line dives. What will tomorrow’s temperature do?'), said: V('Đúng: GIẢM! Dòng thứ hai về bầu trời.', 'Right: it will FALL! Line two is about the sky.'),
    oops: { 阳光: ['wxsun', V('阳光 là ánh nắng. Nhiệt độ sẽ… nắng à? Không!', '阳光 is sunshine. The temperature will … sunshine? No!')], 吹: ['wxblow', V('吹 là gió thổi. Nhiệt độ đâu có thổi!', '吹 is to blow. A temperature doesn’t blow!')] } },
  { strip: 'wxcloud', start: '天上的白□真好看。', want: '云', signs: ['阳光', '云', '凉'], line: 'rv_s63_job_cloud', words: ['云'], about: V('Những đám trắng bồng bềnh trên trời. Chữ nào?', 'Fluffy white shapes in the sky. Which word?'), said: V('Đúng: MÂY! Dòng thứ ba về gió.', 'Right: CLOUDS! Line three is about the wind.'),
    oops: { 阳光: ['wxsun', V('阳光 là ánh nắng, không phải đám trắng.', '阳光 is sunshine, not those white shapes.')], 凉: ['wxcool', V('凉 là mát, nguội. Đám trắng không phải cốc nước!', '凉 is cool. Those are not a glass of water!')] } },
  { strip: 'wxblow', start: '外面的风□得很大。', want: '吹', signs: ['吹', '下降', '云'], line: 'rv_s63_job_blow', words: ['吹'], about: V('Cây cong, lá bay tứ tung. Gió làm gì?', 'The tree bends and leaves fly. What is the wind doing?'), said: V('Đúng: THỔI! Dòng cuối về cái áo.', 'Right: BLOWING! The last line is about the shirt.'),
    oops: { 下降: ['wxdecline', V('下降 là giảm xuống. Gió không giảm, nó đang quất!', '下降 is to fall. The wind isn’t falling, it is lashing!')], 云: ['wxcloud', V('云 là đám mây trên trời, đâu phải việc gió làm!', '云 is a cloud in the sky, not what the wind does!')] } },
  { strip: 'wxdry', start: '雨停了，衣服□了。', want: DRY, signs: ['凉', DRY, '云'], line: 'rv_s63_job_dry', words: [DRY], about: V('Mưa tạnh, áo phơi trên dây. Áo giờ sao? Chữ này đọc gān.', 'The rain has stopped. How is the shirt now? This one is read gān.'), said: V('', ''),
    oops: { 凉: ['wxcool', V('凉 là mát, nguội, chưa chắc đã khô.', '凉 is cool, which is not the same as dry.')], 云: ['wxcloud', V('云 là đám mây trên trời. Cái áo đâu có hóa mây!', '云 is a cloud in the sky. The shirt hasn’t turned into one!')] } },
];

const THREE: Record<string, Step> = {
  rv_s63c_intro: yard(halves(tell({
    who: 'villager', name: () => XIAO, line: () => 'rv_s63_dry', next: 'rv_s63c_teach1', watch: ROOM,
    enter: () => { fresh(); show('wxdry', -2.8, -4.2, 1); keeper(-.1, -2.6, { r: -.4 }); xiao(1.6, -2.4, { r: -.4, mood: 'wave' }); show('wxstation', 4.4, -4.5, .55); place(4.9, .7); },
    text: () => V('Áo khô cả tháng mà sổ ghi toàn mưa. Cô giữ trạm thử gió, rồi thử nắng!', 'The shirt has been dry for a month, and the book says rain. The keeper tests the wind, then the sun!'),
  })), .52),
  rv_s63c_teach1: yard(teach({
    who: 'sandy', next: 'rv_s63c_signs',
    list: [
      { ch: '降', word: '下降', say: V('下 xuống + 降 hạ: 下降, GIẢM XUỐNG!', '下, down + 降, to drop: 下降, to DECLINE!'), does: alone('wxdecline') },
      { ch: '云', word: '云', say: V('二 hai tầng trời, dưới có cụm cong: 云, đám MÂY!', '二, two layers of sky, with a curl under them: 云, a CLOUD!'), does: alone('wxcloud') },
      { ch: '阳', word: '阳光', only: PARTS.阳, say: V('阝 sườn đồi ở bên trái. Viết 日: 阳. 阳 + 光: ÁNH NẮNG!', '阝, a hillside, is on the left. Write 日, the sun: 阳. 阳 + 光: SUNSHINE!'), does: alone('wxsun') },
    ],
    after: V('云 che 阳光, nhiệt độ mới 下降!', 'When 云 hides the 阳光, the temperature 下降!'),
  }), .52),
  rv_s63c_signs: yard(impostor({
    who: 'sandy', words: ['下降', '云', '阳光', '吹', '凉', DRY, '寒冷', '暖和'], next: 'rv_s63c_hear1',
    say: V('Gió thử thổi tung các biển. Tấm nào sai chỗ?', 'The test wind scatters the signs. Which one is wrong?'),
    after: V('Biển xong rồi. Nghe cô giữ trạm!', 'The signs are up. Now hear the keeper!'),
    rounds: [
      { said: V('Đúng! Trời đầy mây là 云. Thêm lượt nữa.', 'Right! A sky full of 云. Once more.'), stands: [
        { hz: '下降', under: thing('wxdecline', .9), no: V('Đường cắm xuống: 下降 đúng rồi.', 'The line dives: 下降 is right.'), words: ['下降'] },
        { hz: '寒冷', under: thing('wxcloud', .9), lies: true, truth: '云', words: ['寒冷', '云'] },
        { hz: '阳光', under: thing('wxsun', .9), no: V('Công viên đầy nắng: 阳光 đúng rồi.', 'A sunny park: 阳光 is right.'), words: ['阳光'] },
      ] },
      { said: V('Đúng! Cái áo trên dây đã 干. Lượt cuối.', 'Right! The shirt on the line is 干. Last one.'), stands: [
        { hz: '暖和', under: thing('wxdry', .9), lies: true, truth: DRY, words: ['暖和', DRY] },
        { hz: '云', under: thing('wxcloud', .9), no: V('Mây trắng bồng bềnh: 云 đúng rồi.', 'White clouds: 云 is right.'), words: ['云'] },
        { hz: '吹', under: thing('wxblow', .9), no: V('Cây nghiêng lá bay: 吹 đúng rồi.', 'The tree bends: 吹 is right.'), words: ['吹'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '阳光', under: thing('wxsun', .9), no: V('Nắng vàng công viên: 阳光 đúng rồi.', 'Sunshine in the park: 阳光 is right.'), words: ['阳光'] },
        { hz: '凉', under: thing('wxcool', .9), no: V('Cốc nước đá: 凉 đúng rồi.', 'A glass with ice: 凉 is right.'), words: ['凉'] },
        { hz: '下降', under: thing('wxblow', .9), lies: true, truth: '吹', words: ['下降', '吹'] },
      ] },
    ],
  }), .52),
  rv_s63c_hear1: yard(heard(KEEPER, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s63c_ink1', name: () => KEEPER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô giữ trạm quan sát trời, rồi đọc. Nghe rồi tới đúng hình!', 'The keeper looks at the sky and reads it out. Listen, and go to the right picture!'),
    after: V('Trời nói gì, bạn hiểu nấy!', 'Whatever the sky says, you have it!'),
  })), .52),
  rv_s63c_ink1: yard(mend({
    who: 'tripitaka', words: ['下降', '云', '阳光'], trace: true, hide: true, next: 'rv_s63c_teach2',
    get only() { return { 降: PARTS.降, 阳: PARTS.阳 }; },
    holes: [
      { hz: '下降', at: 1, caption: V('giảm xuống', 'to decline'), line: '下降' },
      { hz: '白云', at: 1, caption: V('mây trắng', 'white clouds'), line: '云' },
      { hz: '阳光', at: 0, caption: V('ánh nắng', 'sunshine'), line: '阳光' },
    ],
    say: i => [V('Gió làm sổ rách mép! “GIẢM XUỐNG”: chữ cuối, 降.', 'The wind has torn the book! “TO DECLINE”: the last character, 降.'), V('“MÂY trắng”: chữ cuối, 云.', '“White CLOUDS”: the last character, 云.'), V('“ÁNH NẮNG”: chữ đầu, 阳.', '“SUNSHINE”: the first character, 阳.')][i],
    after: V('Sổ liền lại rồi. Giờ thử gió!', 'The book is whole. Now for the wind!'),
  }), .52),
  rv_s63c_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s63c_read',
    list: [
      { ch: '吹', word: '吹', only: PARTS.吹, say: V('口 cái miệng ở bên trái. Viết 欠: 吹, phù một cái, THỔI!', '口, a mouth, is on the left. Write 欠: 吹, puff, to BLOW!'), does: alone('wxblow') },
      { ch: '凉', word: '凉', only: PARTS.凉, say: V('冫 giọt băng ở bên trái. Viết 京: 凉, MÁT, nguội!', '冫, ice, is on the left. Write 京: 凉, COOL!'), does: alone('wxcool') },
      { ch: '干', word: DRY, say: V('干 đọc gān, thanh 1: KHÔ. Còn gàn là làm, chữ cùng mặt mà khác âm!', '干 read gān, first tone: DRY. Gàn means to work: same face, another sound!'), does: alone('wxdry') },
    ],
    after: V('风一吹，水凉了，衣服干了!', 'The wind 吹, the water gets 凉, and the clothes 干!'),
  }), .52),
  rv_s63c_read: yard(readTo({
    who: 'sandy', name: V('Giấy kẹp trên dây phơi', 'Slips on the washing line'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['吹', '凉', DRY], row: WIND, next: 'rv_s63c_hear2',
    say: V('Ba mẩu giấy kẹp trên dây. Đọc từng mẩu: nó thuộc về hình nào?', 'Three slips are pegged to the line. Read each: which picture is it for?'),
    after: V('Giấy nào về hình nấy!', 'Every slip has its picture!'),
    notices: [
      { line: 'rv_s63_blow', words: ['吹'], need: 'blow', meant: LINE_C.blow, said: V('Đúng: cây nghiêng vì gió! Tiếp theo.', 'Right: the tree bends! Next.') },
      { line: 'rv_s63_cool', words: ['凉'], need: 'cool', meant: LINE_C.cool, said: V('Đúng: cốc nước đá! Còn một mẩu.', 'Right: the iced glass! One left.') },
      { line: 'rv_s63_dried', words: [DRY], need: 'dry', meant: LINE_C.dry, said: V('', '') },
    ],
  }), .52),
  rv_s63c_hear2: yard(heard(XIAO, hearFour({
    row: WIND, calls: WIND_CALLS, next: 'rv_s63c_say', name: () => XIAO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Mãn kể lại điều mình thấy. Nghe rồi tới đúng hình!', 'Xiaoman tells what she saw. Listen, and go to the right picture!'),
    after: V('Bạn nghe được cả tiếng gió!', 'You even hear the wind!'),
  })), .52),
  rv_s63c_say: yard(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['明天', '白天', '气温', '下降', '外面', '风', '吹', '大', '衣服', '已经', DRY], whole: true, next: 'rv_s63c_ink2',
    after: V('Cái áo khô thật. Sổ phải sửa lại thôi!', 'The shirt really is dry. The book must be mended!'), rounds: ASKS_C,
  })), .52),
  rv_s63c_ink2: yard(mend({
    who: 'tripitaka', words: ['吹', '凉', DRY], hide: true, next: 'rv_s63c_jobs',
    get only() { return { 吹: PARTS.吹, 凉: PARTS.凉 }; },
    holes: [
      { hz: '吹风', at: 0, caption: V('gió thổi', 'the wind blows'), line: '吹' },
      { hz: '凉水', at: 0, caption: V('nước mát, nguội', 'cool water'), line: '凉' },
      { hz: '很干', at: 1, caption: V('rất khô', 'very dry'), line: DRY },
    ],
    say: i => [V('Chú thích cạnh cái áo, từ trí nhớ! “Gió THỔI”: chữ đầu, 吹.', 'Write the note by the shirt from memory! “The wind BLOWS”: the first character, 吹.'), V('“Nước MÁT, NGUỘI”: chữ đầu, 凉.', '“COOL water”: the first character, 凉.'), V('“Rất KHÔ”: chữ cuối, 干.', '“Very DRY”: the last character, 干.')][i],
    after: V('Chữ 干 nằm ngay cạnh áo. Giờ điền nốt sổ!', '干 is written beside the shirt. Now fill in the book!'),
  }), .52),
  rv_s63c_jobs: yard(finishing(JOBS, {
    who: 'sandy', name: () => V('Điền sổ khí tượng', 'Fill in the weather book'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['下降', '云', '吹', DRY], next: 'rv_s63c_pig', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Sổ đúng rồi! Nhưng gió, nắng và áo khô nói một đằng, mưa trong sổ nói một nẻo.', 'The book is right! But wind, sun and a dry shirt say one thing, and the rain in the book another.'),
  }), .52),
  rv_s63c_pig: yard(readable(lies({
    words: ['云', '阳光', '吹', DRY], next: 'rv_s63c_film',
    say: V('Lượt hai: Bát Giới quan sát trời. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy watches the sky. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đem bụng ra phơi cho “干”.', 'Pigsy puts his belly out to 干.'),
    rounds: [
      { line: lineOf('rv_s63_cloud'), honest: true, words: ['云'], no: V('Trời đầy mây trắng: 白云 nói đúng!', 'A sky of white clouds: true!'), scene: () => show('wxcloud', 1.4, .1, .95) },
      { line: lineOf('rv_s63_sun'), honest: false, words: ['阳光'], no: V('Trời tối mưa rơi, làm gì có 阳光 đẹp!', 'It is dark and dripping, with no 阳光!'), scene: () => show('wxwet', 1.4, .1, .95) },
      { line: lineOf('rv_s63_blow'), honest: false, words: ['吹'], no: V('Đây là cốc nước yên lặng, gió chẳng 吹!', 'That is a still glass, and nothing 吹!'), scene: () => show('wxcool', 1.4, .1, .95) },
      { line: lineOf('rv_s63_dried'), honest: true, words: [DRY], no: V('Áo khô trên dây: 衣服干了 là đúng!', 'A dry shirt on the line: true!'), scene: () => show('wxdry', 1.4, .1, .95) },
    ],
  })), .52),
  rv_s63c_film: yard(halves(tell({
    who: 'villager', name: () => XIAO, line: () => 'rv_s63_second', next: 'rv_s63c_end', watch: ROOM,
    enter: () => { show('wxslip', -2.7, -4.1, 1); keeper(-.1, -2.6, { r: -.4, mood: 'wave' }); xiao(1.6, -2.4, { r: -.4, mood: 'cheer' }); show('wxink', 4.4, -4.4, .5); place(4.9, .7); sfx.good(); },
    text: () => V('Một tờ phiếu thời tiết nằm trong tay áo, ghi số trạm thứ hai. Hai trạm cùng gửi về một bình mực!', 'A weather slip in the sleeve gives a second station code. Both stations send to one ink reservoir!'),
  })), .52),
  rv_s63c_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s64a_intro', watch: () => ROOM, card: () => wonCard(RAIN_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s63a_intro') }],
    enter: () => { show('wxink', -2.8, -3.9, .95); keeper(-.4, -2.7, { r: .2, mood: 'cheer' }); xiao(1.5, -2.5, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...RAIN_C); sfx.win(); later(.6, () => say(lineOf('rv_s63_second'))); },
    say: V('Hai trạm, chung một sổ. Người đầu tiên thấy sự nhầm lẫn là người bán hàng ăn sáng bên cạnh. Hôm khác mình hỏi nhé!', 'Two stations, one record. The first to see the mix-up runs the breakfast stall next door. We’ll ask another day!'),
  }, .52),
};

for (const [steps, from] of [[ONE, 'rv_s63a_intro'], [TWO, 'rv_s63b_intro'], [THREE, 'rv_s63c_intro']] as const) onMeadow(steps, from, V('Mưa trong ngày nắng', 'Rain on a dry day'));
