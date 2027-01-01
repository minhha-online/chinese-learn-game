// The day between two dates (design/stage-93-plan.md): Stage 93, the fortieth of Land 4 (HSK 4).
// Chapter 93A turns the diary's calendar to the right month, chapter 93B reads a childhood memory backwards, and chapter 93C counts the days inside an interval.
// The dates on the pages are printed and fixed, one count runs over the end of a year, and every line that counts days says whether its first day counts.
import { sfx, say } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, scenery, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
import { craft, fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const DIARY_A = ['日期', '月份', '年底', '末', '日子', '日记', '童年'];
export const DIARY_B = ['回忆', '世纪', '自', '当时', '前后', '之前', '之后'];
export const DIARY_C = ['之间', '之中', '内', '以内', '已', '期'];

type Both = ReturnType<typeof V>;
const COOK = V('Bà bếp già', 'The old cook');

/** In the old cook's kitchen, in the afternoon. */
const kitchen = (s: Step): Step => { const { enter } = s; return at('kitchen')(Object.assign(s, { enter: () => { hour(.3); scenery.unfold = 0; enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const cook: Put = (x, z, more = {}) => put('diarist', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the cook is glad when it is right, and a snowflake or a red sign stops it when it is not. */
const acts = (turn: () => number, good: readonly Thing[], bad: Thing) => (right: boolean): void => {
  clearCloth(); if (right) cook(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(right ? good[turn()] : bad, 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here'), HOLE = V('Chữ nào còn thiếu?', 'Which word is missing?'), CHOOSE = V('Chọn chữ còn thiếu!', 'Choose the missing word!');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];

/** A step that asks for no word, so it counts for none: three boards, and only one is true. */
const chosen = (o: Pick<Step, 'label' | 'next' | 'say' | 'after'> & { line: string; then: string; button: Both; boards: readonly { k: string; what: Thing; no?: Both }[] }): Step => ({
  who: 'villager', name: () => COOK, label: o.label, next: o.next, apart: true, watch: () => FOUR, say: o.say, after: o.after,
  get line() { return lineOf(o.line); },
  enter: () => { clearCloth(); clearProps(); o.boards.forEach((b, i) => show(b.what, (i - 1) * 2.8, -.7, .92)); place(2.8, 4.8); },
  go: (): Target[] => o.boards.map(({ k, what, no }, i): Target => ({ x: (i - 1) * 2.8, z: 1.1, reach: 1.3, y: 3.4, id: k, button: o.button, ...no ? { no }
    : { act: () => { clearCloth(); show(what, 0, -1.9, 1.1); cook(-3.4, -1.3, { r: .4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf(o.then)); } } })),
});

// ---- Chapter 93A: Turn the calendar ----------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  yearend: one(0, 'dyyearend', 'Tờ lịch cuối cùng, tuyết rơi và cái vali: 年底去旅游.', 'The last page of the calendar, snow and a suitcase: 年底去旅游.', .9),
  ticket: one(1, 'dyticket', 'Tấm vé máy bay, khoanh đỏ một ngày: 出发日期.', 'A plane ticket with one day ringed: 出发日期.', .9),
  monthend: one(2, 'dymonthend', 'Mấy ngày cuối tháng bị khoanh, cạnh cái cặp đi làm: 这个月末.', 'The last days of a month ringed, beside a work bag: 这个月末.', .9),
  favourite: one(3, 'dyfavourite', 'Một người mơ về các tờ lịch đủ màu: 哪个月份.', 'Somebody dreams of pages in every colour: 哪个月份.', .9),
};
const LINE_A = {
  ticket: V('请确认一下机票上的出发日期: xem lại NGÀY đi.', '请确认一下机票上的出发日期: check the DATE of departure.'),
  favourite: V('你最喜欢哪个月份: bạn thích THÁNG nào?', '你最喜欢哪个月份: which MONTH do you like?'),
  yearend: V('我们打算年底去旅游: CUỐI NĂM đi du lịch.', '我们打算年底去旅游: travel at the END OF THE YEAR.'),
  monthend: V('这个月末我要去出差: CUỐI tháng đi công tác.', '这个月末我要去出差: a work trip at the END of the month.'),
  holiday: V('离春节的日子越来越近了: NGÀY Tết sắp tới.', '离春节的日子越来越近了: the DAY of the festival is near.'),
  nightly: V('她习惯每天晚上睡前写日记: viết NHẬT KÝ mỗi tối.', '她习惯每天晚上睡前写日记: she writes a DIARY each night.'),
  child: V('我在这里度过了快乐的童年: TUỔI THƠ vui vẻ.', '我在这里度过了快乐的童年: a happy CHILDHOOD.'),
};
const CALLS_A: Call[] = [
  { need: 'ticket', words: ['日期'], short: 'rv_s93_ticket', full: 'rv_s93_ticket_not', meant: LINE_A.ticket },
  { need: 'favourite', words: ['月份'], short: 'rv_s93_favourite', full: 'rv_s93_favourite_not', meant: LINE_A.favourite },
  { need: 'yearend', words: ['年底'], short: 'rv_s93_yearend', full: 'rv_s93_yearend_not', meant: LINE_A.yearend },
  { need: 'monthend', words: ['末'], short: 'rv_s93_monthend', full: 'rv_s93_monthend_not', meant: LINE_A.monthend },
];
const DAYS: Row = {
  holiday: one(0, 'dyholiday', 'Tờ lịch khoanh đỏ một ngày giữa hai tràng pháo: 春节的日子.', 'A day ringed between two strings of firecrackers: 春节的日子.', .9),
  child: one(1, 'dychild', 'Đứa bé thả diều dưới nắng: 快乐的童年.', 'A child flies a kite in the sun: 快乐的童年.', .9),
  spare: spare(2),
  nightly: one(3, 'dynightly', 'Trăng lên, cô ấy còn cầm bút bên quyển sổ: 睡前写日记.', 'The moon is up and she still has a pen at her book: 睡前写日记.', .9),
};
const DAY_CALLS: Call[] = [
  { need: 'nightly', words: ['日记'], short: 'rv_s93_nightly', full: 'rv_s93_nightly_not', meant: LINE_A.nightly },
  { need: 'holiday', words: ['日子'], short: 'rv_s93_holiday', full: 'rv_s93_holiday_not', meant: LINE_A.holiday },
  { need: 'child', words: ['童年'], short: 'rv_s93_child', full: 'rv_s93_child_not', meant: LINE_A.child },
];

let turnA = 0;
const askA = (): void => { cook(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show('dycal', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['dywritedate', 'dyopendiary', 'dytales'], 'dyflake');
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['写下', '吃掉'], ['今天的', '老虎的'], ['日期', '帽子']], want: ['写下', '今天的', '日期'], about: ['写', '今天', '日期'], line: lineOf('rv_s93_ask_date'), does: actA,
    say: V('Đầu trang còn trống. Nói: VIẾT NGÀY HÔM NAY XUỐNG.', 'The top of the page is blank. Say: WRITE DOWN TODAY’S DATE.'), said: V('Đúng! Đầu trang có ngày rồi. Giờ tìm trang cuối năm.', 'Right! The page has its date. Now find the end of the year.'),
    gag: got => told(got.join(''), `${{ 写下: 'Viết xuống', 吃掉: 'Ăn hết' }[got[0]]} ${{ 日期: 'ngày tháng', 帽子: 'cái mũ' }[got[2]]} ${{ 今天的: 'của hôm nay', 老虎的: 'của con hổ' }[got[1]]}.`, `${{ 写下: 'Write down', 吃掉: 'Eat up' }[got[0]]} ${{ 今天的: 'today’s', 老虎的: 'the tiger’s' }[got[1]]} ${{ 日期: 'date', 帽子: 'hat' }[got[2]]}.`, [
      V('Bát Giới ngoạm mất góc trang. VIẾT XUỐNG là 写下.', 'Pigsy bites a corner off the page. To WRITE DOWN is 写下.'), V('Con hổ chẳng nhớ sinh nhật mình. CỦA HÔM NAY là 今天的.', 'The tiger cannot remember its birthday. TODAY’S is 今天的.'), V('Trên giấy hiện ra cái mũ vẽ tay. NGÀY THÁNG là 日期.', 'A hat appears on the page. A DATE is 日期.')], got, ['写下', '今天的', '日期']) },
  { slots: [['请打开', '请吃掉'], ['年底的', '河里的'], ['日记', '饺子']], want: ['请打开', '年底的', '日记'], about: ['打开', '年底', '日记'], line: lineOf('rv_s93_ask_diary'), does: actA,
    say: V('Trận mưa cuối được ghi ở cuối năm ngoái. Nói: XIN MỞ NHẬT KÝ CUỐI NĂM.', 'The last rain was written down late last year. Say: PLEASE OPEN THE DIARY AT THE END OF THE YEAR.'), said: V('Đúng! Trang sách lật tới mùa tuyết. Còn một lời nhờ.', 'Right! The pages turn to the snow. One more request.'),
    gag: got => told(got.join(''), `Xin ${{ 请打开: 'mở', 请吃掉: 'ăn hết' }[got[0]]} ${{ 日记: 'nhật ký', 饺子: 'bánh chẻo' }[got[2]]} ${{ 年底的: 'cuối năm', 河里的: 'dưới sông' }[got[1]]}.`, `Please ${{ 请打开: 'open', 请吃掉: 'eat up' }[got[0]]} the ${{ 年底的: 'year-end', 河里的: 'river' }[got[1]]} ${{ 日记: 'diary', 饺子: 'dumplings' }[got[2]]}.`, [
      V('Bà bếp ôm chặt quyển sổ trước hàm răng Bát Giới. MỞ là 打开.', 'The cook holds the book away from Pigsy’s teeth. To OPEN is 打开.'), V('Một quyển sổ ướt sũng được vớt lên, chữ nhòe hết. CUỐI NĂM là 年底.', 'A soaked book comes out of the river, all blurred. The END OF THE YEAR is 年底.'), V('Nắp xửng mở ra, khói bay mù, chẳng có chữ nào. NHẬT KÝ là 日记.', 'The steamer opens in a cloud, and there is nothing to read. A DIARY is 日记.')], got, ['请打开', '年底的', '日记']) },
  { slots: [['请你', '请狗'], ['说说', '洗洗'], ['童年的日子', '明天的天气']], want: ['请你', '说说', '童年的日子'], about: ['你', '说', '童年'], line: lineOf('rv_s93_ask_child'), does: actA,
    say: V('Tiểu Mãn muốn nghe chuyện con cá. Nói: MỜI BÀ KỂ VỀ NHỮNG NGÀY THƠ ẤU.', 'Xiaoman wants to hear about the fish. Say: PLEASE TELL US ABOUT YOUR CHILDHOOD DAYS.'),
    gag: got => told(got.join(''), `Mời ${{ 请你: 'bạn', 请狗: 'con chó' }[got[0]]} ${{ 说说: 'kể về', 洗洗: 'giặt' }[got[1]]} ${{ 童年的日子: 'những ngày thơ ấu', 明天的天气: 'thời tiết ngày mai' }[got[2]]}.`, `${{ 请你: 'Would you', 请狗: 'Would the dog' }[got[0]]} please ${{ 说说: 'tell us about', 洗洗: 'wash' }[got[1]]} ${{ 童年的日子: 'your childhood days', 明天的天气: 'tomorrow’s weather' }[got[2]]}?`, [
      V('Con chó sủa ba tiếng, chẳng ai hiểu chuyện gì. BẠN là 你.', 'The dog barks three times, and nobody follows the story. YOU is 你.'), V('Bà bếp đem cả chuyện xưa ra chậu nước. KỂ là 说.', 'The cook takes the old days to the washtub. To TELL is 说.'), V('Bà nhìn trời rồi đoán mai nắng, con cá vẫn bí mật. THƠ ẤU là 童年.', 'She looks at the sky and says sunny, and the fish stays a secret. CHILDHOOD is 童年.')], got, ['请你', '说说', '童年的日子']) },
];

type Season = 'spring' | 'summer' | 'autumn' | 'winter';
const PAGES: Spot<Season>[] = [
  { k: 'autumn', x: -4.2, open: 'dyqpautumn', full: 'dylpautumn', is: V('Trang này: lá vàng rơi, mùa thu.', 'This page: falling leaves, autumn.') },
  { k: 'spring', x: -1.4, open: 'dyqpspring', full: 'dylpspring', is: V('Trang này: hoa nở, mùa xuân.', 'This page: blossom, spring.') },
  { k: 'winter', x: 1.4, open: 'dyqpwinter', full: 'dylpwinter', is: V('Trang này: bông tuyết, mùa đông.', 'This page: snowflakes, winter.') },
  { k: 'summer', x: 4.2, open: 'dyqpsummer', full: 'dylpsummer', is: V('Trang này: mặt trời trên sông, mùa hè.', 'This page: the sun over the river, summer.') },
];
const TURNS: Told<Season>[] = [
  { need: 'summer', key: 'rv_s93_to_summer', words: ['月份'], meant: V('日记里写的月份是七月: THÁNG ghi trong sổ là tháng bảy.', '日记里写的月份是七月: the MONTH in the diary is July.'), said: V('Đúng: trang mùa hè! Trang tiếp theo.', 'Right: the summer page! Next one.') },
  { need: 'winter', key: 'rv_s93_to_winter', words: ['年底'], meant: V('那一天是年底，天很冷: hôm ấy CUỐI NĂM, trời lạnh.', '那一天是年底，天很冷: it was the END OF THE YEAR, and cold.'), said: V('Đúng: cuối năm là mùa tuyết! Còn hai trang.', 'Right: the year ends in snow! Two pages to go.') },
  { need: 'spring', key: 'rv_s93_to_spring', words: ['日期'], meant: V('纸上的日期是三月五号: NGÀY trên giấy là 5 tháng 3.', '纸上的日期是三月五号: the DATE on the paper is 5 March.'), said: V('Đúng: tháng ba là mùa hoa! Trang cuối.', 'Right: March is for blossom! The last page.') },
  { need: 'autumn', key: 'rv_s93_to_autumn', words: ['末'], meant: V('十月末，树叶都黄了: CUỐI tháng mười, lá vàng.', '十月末，树叶都黄了: the END of October, and yellow leaves.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s93a_intro: kitchen(halves(tell({
    who: 'villager', name: () => COOK, line: () => 'rv_s93_two', next: 'rv_s93a_teach1', watch: ROOM,
    enter: () => { fresh(); show('dydiary', -2.6, -3, .95); cook(.2, -2.6, { r: -.2, mood: 'wave' }); show('dycal', 2.6, -3, .95); place(4.9, .7); },
    text: () => V('Quyển nhật ký của bà bếp kẹp một giọt nước. Trận mưa cuối cùng ở cả hai bờ lại được ghi bằng hai ngày.', 'The old cook’s diary has a drop of water pressed in it. The last rain on both banks is written down under two dates.'),
  }))),
  rv_s93a_teach1: kitchen(teach({
    who: 'sandy', next: 'rv_s93a_signs',
    list: [
      { ch: '期', word: '日期', only: PARTS.期, say: V('其 có sẵn. Viết 月 bên phải: 期, hẹn ngày. 日 + 期: NGÀY THÁNG!', '其 is there. Write 月 on the right: 期, a set time. 日 + 期: a DATE!'), does: alone('dyticket') },
      { ch: '份', word: '月份', only: PARTS.份, say: V('亻 có sẵn. Viết 分 bên phải: 份, phần. 月 + 份: THÁNG!', '亻 is there. Write 分 on the right: 份, a share. 月 + 份: a MONTH!'), does: alone('dyfavourite') },
      { ch: '底', word: '年底', only: PARTS.底, say: V('广 mái nhà có sẵn. Viết phần bên trong: 底, đáy. 年 + 底: CUỐI NĂM!', '广, a roof, is there. Write what is inside: 底, the bottom. 年 + 底: the END OF THE YEAR!'), does: alone('dyyearend') },
      { ch: '末', word: '末', say: V('末: cây 木 thêm nét dài ở ngọn. CUỐI!', '末 is a tree 木 with a long stroke at its tip. The END!'), does: alone('dymonthend') },
    ],
    after: V('年底 là đáy của năm, 月末 là ngọn của tháng.', '年底 is the bottom of the year, and 月末 the tip of the month.'),
  })),
  rv_s93a_signs: kitchen(impostor({
    who: 'sandy', words: ['日期', '月份', '年底', '末', '警察', '危险', '禁止'], next: 'rv_s93a_hear1',
    say: V('Mấy tờ nhãn đánh dấu trang bị lẫn, mỗi lượt có một nhãn sai. Cái nào?', 'The page markers are muddled, and each time one is wrong. Which one?'),
    after: V('Nhãn đúng hết rồi. Giờ nghe bà bếp đọc!', 'The markers are right. Now listen to the cook!'),
    rounds: [
      { said: V('Đúng! Ngày khoanh trên vé là 日期. Thêm lượt nữa.', 'Right! The day ringed on a ticket is the 日期. Once more.'), stands: [
        { hz: '月份', under: thing('dyfavourite', .9), no: V('Các tờ lịch đủ màu: 月份 đúng rồi.', 'Pages of many colours: 月份 is right.'), words: ['月份'] },
        { hz: '警察', under: thing('dyticket', .9), lies: true, truth: '日期', words: ['警察', '日期'] },
        { hz: '年底', under: thing('dyyearend', .9), no: V('Tờ lịch cuối cùng và tuyết: 年底 đúng rồi.', 'The last page and snow: 年底 is right.'), words: ['年底'] },
      ] },
      { said: V('Đúng! Tờ lịch cuối và tuyết là 年底. Lượt cuối.', 'Right! The last page and the snow are 年底. Last one.'), stands: [
        { hz: '危险', under: thing('dyyearend', .9), lies: true, truth: '年底', words: ['危险', '年底'] },
        { hz: '末', under: thing('dymonthend', .9), no: V('Mấy ngày cuối tháng: 末 đúng rồi.', 'The last days of a month: 末 is right.'), words: ['末'] },
        { hz: '日期', under: thing('dyticket', .9), no: V('Ngày đi trên vé: 日期 đúng rồi.', 'The day on the ticket: 日期 is right.'), words: ['日期'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '末', under: thing('dymonthend', .9), no: V('Cuối tháng: 末 đúng rồi.', 'The end of a month: 末 is right.'), words: ['末'] },
        { hz: '禁止', under: thing('dyfavourite', .9), lies: true, truth: '月份', words: ['禁止', '月份'] },
        { hz: '年底', under: thing('dyyearend', .9), no: V('Cuối năm có tuyết: 年底 đúng rồi.', 'Snow ends the year: 年底 is right.'), words: ['年底'] },
      ] },
    ],
  })),
  rv_s93a_hear1: kitchen(heard(COOK, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s93a_ink1', name: () => COOK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà bếp đọc mấy câu ghi ở lề sổ. Nghe từng câu rồi tới đúng hình!', 'The cook reads the notes in the margin. Listen to each, and go to the right picture!'),
    after: V('Ngày, tháng, cuối năm, cuối tháng: nghe là rõ!', 'A date, a month, a year’s end and a month’s end: all clear by ear!'),
  }))),
  rv_s93a_ink1: kitchen(mend({
    who: 'tripitaka', words: ['日期', '月份', '年底', '末'], trace: true, hide: true, next: 'rv_s93a_teach2',
    get only() { return { 期: PARTS.期, 份: PARTS.份, 底: PARTS.底 }; },
    holes: [
      { hz: '日期', at: 1, caption: V('ngày tháng', 'date'), line: '日期' },
      { hz: '月份', at: 1, caption: V('tháng', 'month'), line: '月份' },
      { hz: '年底', at: 1, caption: V('cuối năm', 'end of the year'), line: '年底' },
      { hz: '末', at: 0, caption: V('cuối (tháng, tuần)', 'the end of a month'), line: '末' },
    ],
    say: i => [V('Giọt nước làm nhòe đầu trang! “NGÀY THÁNG”: chữ cuối, 期.', 'The drop has blurred the top of the page! “DATE”: the last character, 期.'), V('“THÁNG”: chữ cuối, 份.', '“MONTH”: the last character, 份.'), V('“CUỐI NĂM”: chữ cuối, 底.', '“END OF THE YEAR”: the last character, 底.'), V('“CUỐI THÁNG”: 末.', '“THE END”: 末.')][i],
    after: V('Đầu trang đọc được rồi. Còn mấy dòng bên dưới!', 'The top can be read. The lines below are next!'),
  })),
  rv_s93a_teach2: kitchen(teach({
    who: 'tripitaka', next: 'rv_s93a_read',
    list: [
      { ch: '记', word: '日记', only: PARTS.记, say: V('讠 lời nói có sẵn. Viết 己 bên phải: 记, ghi. 日 + 记: NHẬT KÝ!', '讠, speech, is there. Write 己 on the right: 记, to note. 日 + 记: a DIARY!'), does: alone('dynightly') },
      { ch: '童', word: '童年', only: PARTS.童, say: V('立 đứng có sẵn. Viết 里 bên dưới: 童, trẻ con. 童 + 年: TUỔI THƠ!', '立, to stand, is there. Write 里 under it: 童, a child. 童 + 年: CHILDHOOD!'), does: alone('dychild') },
      { ch: '子', word: '日子', say: V('子 đi sau 日: 日子, NGÀY, những ngày sống.', '子 follows 日: 日子, a DAY, the days of a life.'), does: alone('dyholiday') },
    ],
    after: V('日记 ghi lại từng 日子, cả những ngày 童年.', 'A 日记 keeps each 日子, those of 童年 too.'),
  })),
  rv_s93a_read: kitchen(readTo({
    who: 'sandy', name: V('Ba mảnh giấy kẹp trong sổ', 'Three slips from the diary'), label: GO, button: HERE, words: ['日子', '日记', '童年'], row: DAYS, next: 'rv_s93a_hear2',
    say: V('Ba mảnh giấy rơi khỏi sổ. Đọc từng mảnh: nó đi với hình nào?', 'Three slips fell out of the diary. Read each one: which picture does it go with?'),
    after: V('Mảnh nào về trang nấy!', 'Every slip is back on its page!'),
    notices: [
      { line: 'rv_s93_child', words: ['童年'], need: 'child', meant: LINE_A.child, said: V('Đúng: con diều tuổi thơ! Mảnh tiếp theo.', 'Right: the kite of childhood! Next slip.') },
      { line: 'rv_s93_holiday', words: ['日子'], need: 'holiday', meant: LINE_A.holiday, said: V('Đúng: ngày Tết được khoanh đỏ! Còn một mảnh.', 'Right: the festival day, ringed in red! One left.') },
      { line: 'rv_s93_nightly', words: ['日记'], need: 'nightly', meant: LINE_A.nightly, said: V('', '') },
    ],
  })),
  rv_s93a_hear2: kitchen(heard(COOK, hearFour({
    row: DAYS, calls: DAY_CALLS, next: 'rv_s93a_say', name: () => COOK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Giờ không nhìn chữ nữa. Nghe bà bếp đọc rồi tới đúng hình!', 'No text this time. Listen to the cook, and go to the right picture!'),
    after: V('Nghe là thấy lại những ngày xưa!', 'You can hear the old days!'),
  }))),
  rv_s93a_say: kitchen(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['写', '今天', '日期', '打开', '年底', '日记', '你', '说', '童年'], whole: true, next: 'rv_s93a_ink2',
    after: V('Ngày đã ghi, sổ đã mở, chuyện đã kể.', 'The date is written, the book is open, and the story is told.'), rounds: ASKS_A,
  }))),
  rv_s93a_ink2: kitchen(mend({
    who: 'tripitaka', words: ['日子', '日记', '童年', '末'], hide: true, next: 'rv_s93a_drill',
    get only() { return { 记: PARTS.记, 童: PARTS.童 }; },
    holes: [
      { hz: '日子', at: 1, caption: V('ngày, những ngày sống', 'a day, the days of a life'), line: '日子' },
      { hz: '日记', at: 1, caption: V('nhật ký', 'a diary'), line: '日记' },
      { hz: '童年', at: 0, caption: V('tuổi thơ', 'childhood'), line: '童年' },
      { hz: '末', at: 0, caption: V('cuối (tháng, tuần)', 'the end of a month'), line: '末' },
    ],
    say: i => [V('Chép lại từ trí nhớ! “NGÀY”: chữ cuối, 子.', 'Copy it from memory! “A DAY”: the last character, 子.'), V('“NHẬT KÝ”: chữ cuối, 记.', '“A DIARY”: the last character, 记.'), V('“TUỔI THƠ”: chữ đầu, 童.', '“CHILDHOOD”: the first character, 童.'), V('“CUỐI”: 末.', '“THE END”: 末.')][i],
    after: V('Bản chép xong. Giờ lật đúng trang lịch!', 'The copy is done. Now turn the calendar to the right pages!'),
  })),
  rv_s93a_drill: kitchen(heard(COOK, filling(PAGES, TURNS, {
    label: V('Nghe rồi lật đúng trang', 'Listen and turn to the page'), words: ['月份', '年底', '日期', '末'], next: 'rv_s93a_pig', button: V('Lật trang này', 'Turn to this page'), slip: 'dyflake',
    say: V('Bốn trang lịch, bốn mùa. Nghe bà bếp rồi lật đúng trang!', 'Four pages, four seasons. Listen to the cook, and turn to the right one!'),
    oops: V('Một bông tuyết giấy rơi vào trang mùa hè, bà bếp đọc lại.', 'A paper snowflake drops into the summer entry, and the cook reads it again.'), after: V('Bốn ngày, bốn trang, không lệch tháng nào!', 'Four days on four pages, and no month is wrong!'),
  }))),
  rv_s93a_pig: kitchen(readable(lies({
    words: ['日记', '年底', '日子', '日期'], next: 'rv_s93a_end',
    say: V('Bát Giới đọc chú thích dưới từng hình. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the note under each picture. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo hắn cũng viết nhật ký: trang nào cũng là thực đơn.', 'Pigsy says he keeps a diary too: every page is a menu.'),
    rounds: [
      { line: lineOf('rv_s93_nightly'), honest: false, words: ['日记'], no: V('Đây là đứa bé thả diều giữa ban ngày, đâu có ai viết nhật ký!', 'That is a child with a kite in broad daylight, and nobody is writing!'), scene: () => show('dychild', 1.4, .1, .95) },
      { line: lineOf('rv_s93_yearend'), honest: true, words: ['年底'], no: V('Tờ lịch cuối, tuyết và vali: 年底去旅游 nói đúng!', 'The last page, snow and a suitcase: 年底去旅游 is true!'), scene: () => show('dyyearend', 1.4, .1, .95) },
      { line: lineOf('rv_s93_holiday'), honest: true, words: ['日子'], no: V('Ngày khoanh đỏ giữa hai tràng pháo: 春节的日子 nói đúng!', 'A ringed day between firecrackers: 春节的日子 is true!'), scene: () => show('dyholiday', 1.4, .1, .95) },
      { line: lineOf('rv_s93_ticket'), honest: false, words: ['日期'], no: V('Đây là cái cặp đi làm cuối tháng, đâu có tấm vé nào!', 'That is a work bag at the end of a month, and there is no ticket!'), scene: () => show('dymonthend', 1.4, .1, .95) },
    ],
  }))),
  rv_s93a_end: kitchen({
    who: 'wukong', read: true, apart: true, next: 'rv_s93b_intro', watch: () => ROOM, card: () => wonCard(DIARY_A, g),
    enter: () => { show('dyfish', -2.6, -3, .95); cook(.2, -2.6, { r: .1, mood: 'cheer' }); place(4.9, .6); tomorrow(...DIARY_A); sfx.win(); later(.6, () => say(lineOf('rv_s93_month'))); },
    say: V('月份找对了: là cuối tháng sáu. Nhưng con cá trẻ con vẽ vẫn lệch đuôi ở nếp gấp. Nghỉ ở đây hay đi tiếp?', '月份找对了: it was the end of June. But the child’s fish still has its tail askew at the fold. Rest here, or go on?'),
  }),
};

// ---- Chapter 93B: Read backwards --------------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  since: one(0, 'dysince', 'Người chạy bộ, tờ lịch đánh dấu kín từ một ngày: 自那以后.', 'A runner, and a calendar marked from one day on: 自那以后.', .9),
  memory: one(1, 'dymemory', 'Bà cụ nhìn tấm ảnh cũ trong đầu: 美好的回忆.', 'Somebody old pictures an old photo: 美好的回忆.', .9),
  then: one(2, 'dythen', 'Giấy tờ bay quanh, điện thoại nằm im: 当时太忙了.', 'Papers everywhere and a silent phone: 当时太忙了.', .9),
  century: one(3, 'dycentury', 'Điện thoại nối khắp quả đất: 二十一世纪.', 'A phone linked to the whole globe: 二十一世纪.', .9),
};
const LINE_B = {
  memory: V('这里有我很多美好的回忆: nhiều KỶ NIỆM đẹp.', '这里有我很多美好的回忆: many fond MEMORIES.'),
  century: V('互联网改变了二十一世纪的生活: THẾ KỶ 21.', '互联网改变了二十一世纪的生活: the 21st CENTURY.'),
  since: V('自那以后，他每天都去跑步: TỪ đó về sau.', '自那以后，他每天都去跑步: SINCE then.'),
  then: V('当时太忙了，我忘了给你打电话: LÚC ĐÓ bận.', '当时太忙了，我忘了给你打电话: busy AT THE TIME.'),
  around: V('这个房子前后都有树: cả TRƯỚC lẫn SAU.', '这个房子前后都有树: IN FRONT and BEHIND.'),
  wash: V('吃饭之前要记得洗手: TRƯỚC KHI ăn.', '吃饭之前要记得洗手: BEFORE eating.'),
  tea: V('下课之后我们一起去喝茶: SAU giờ học.', '下课之后我们一起去喝茶: AFTER class.'),
};
const CALLS_B: Call[] = [
  { need: 'memory', words: ['回忆'], short: 'rv_s93_memory', full: 'rv_s93_memory_not', meant: LINE_B.memory },
  { need: 'since', words: ['自'], short: 'rv_s93_since', full: 'rv_s93_since_not', meant: LINE_B.since },
  { need: 'century', words: ['世纪'], short: 'rv_s93_century', full: 'rv_s93_century_not', meant: LINE_B.century },
  { need: 'then', words: ['当时'], short: 'rv_s93_then', full: 'rv_s93_then_not', meant: LINE_B.then },
];
const ORDER: Row = {
  wash: one(0, 'dywash', 'Vòi nước rồi mới tới bát cơm: 吃饭之前洗手.', 'The tap first, then the bowl of rice: 吃饭之前洗手.', .9),
  spare: spare(1),
  tea: one(2, 'dytea', 'Bảng học xong, rồi hai người uống trà: 下课之后喝茶.', 'The lesson is over, then two drink tea: 下课之后喝茶.', .9),
  around: one(3, 'dyaround', 'Ngôi nhà có cây phía trước và phía sau: 前后都有树.', 'A house with trees in front and behind: 前后都有树.', .9),
};
const ORDER_CALLS: Call[] = [
  { need: 'tea', words: ['之后'], short: 'rv_s93_tea', full: 'rv_s93_tea_not', meant: LINE_B.tea },
  { need: 'around', words: ['前后'], short: 'rv_s93_around', full: 'rv_s93_around_not', meant: LINE_B.around },
  { need: 'wash', words: ['之前'], short: 'rv_s93_wash', full: 'rv_s93_wash_not', meant: LINE_B.wash },
];

let turnB = 0;
const askB = (): void => { cook(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show('dydiary', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['dyrecall', 'dybefore', 'dyafter'], 'dyhalt');
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['请你', '请鱼'], ['回忆', '洗掉'], ['当时的事', '明天的菜']], want: ['请你', '回忆', '当时的事'], about: ['你', '回忆', '当时'], line: lineOf('rv_s93_ask_recall'), does: actB,
    say: V('Đọc ngược lại từ đầu. Nói: XIN BÀ NHỚ LẠI CHUYỆN LÚC ĐÓ.', 'Read it backwards. Say: PLEASE RECALL WHAT HAPPENED THEN.'), said: V('Đúng! Bà nhắm mắt và nhớ ra. Giờ tìm trang trước khi chuyển nhà.', 'Right! She shuts her eyes and remembers. Now the pages before the move.'),
    gag: got => told(got.join(''), `Xin ${{ 请你: 'bạn', 请鱼: 'con cá' }[got[0]]} ${{ 回忆: 'nhớ lại', 洗掉: 'rửa sạch' }[got[1]]} ${{ 当时的事: 'chuyện lúc đó', 明天的菜: 'món ăn ngày mai' }[got[2]]}.`, `${{ 请你: 'Would you', 请鱼: 'Would the fish' }[got[0]]} please ${{ 回忆: 'recall', 洗掉: 'wash off' }[got[1]]} ${{ 当时的事: 'what happened then', 明天的菜: 'tomorrow’s dishes' }[got[2]]}?`, [
      V('Con cá há miệng rồi ngậm lại. BẠN là 你.', 'The fish opens its mouth and shuts it. YOU is 你.'), V('Mực trên trang trôi theo nước. NHỚ LẠI là 回忆.', 'The ink runs off with the water. To RECALL is 回忆.'), V('Bát Giới mừng rỡ đọc thực đơn ngày mai. LÚC ĐÓ là 当时.', 'Pigsy gladly reads out tomorrow’s menu. THEN is 当时.')], got, ['请你', '回忆', '当时的事']) },
  { slots: [['先看', '先吃'], ['搬家', '睡觉'], ['之前的日记', '之前的西瓜']], want: ['先看', '搬家', '之前的日记'], about: ['看', '搬家', '之前'], line: lineOf('rv_s93_ask_before'), does: actB,
    say: V('Cần biết nhà bà đã chuyển lúc nào. Nói: TRƯỚC HẾT XEM NHẬT KÝ TRƯỚC KHI CHUYỂN NHÀ.', 'We need to know when she moved. Say: FIRST READ THE DIARY FROM BEFORE THE MOVE.'), said: V('Đúng! Trang cũ còn nhắc tới ngôi nhà bên sông. Còn một câu.', 'Right! The old page speaks of a house by the river. One more.'),
    gag: got => told(got.join(''), `${{ 先看: 'Trước hết xem', 先吃: 'Trước hết ăn' }[got[0]]} ${{ 之前的日记: 'nhật ký', 之前的西瓜: 'quả dưa hấu' }[got[2]]} trước khi ${{ 搬家: 'chuyển nhà', 睡觉: 'đi ngủ' }[got[1]]}.`, `${{ 先看: 'First read', 先吃: 'First eat' }[got[0]]} the ${{ 之前的日记: 'diary', 之前的西瓜: 'watermelon' }[got[2]]} from before the ${{ 搬家: 'move', 睡觉: 'nap' }[got[1]]}.`, [
      V('Bát Giới liếm thử một góc sổ. XEM là 看.', 'Pigsy licks a corner of the book. To READ is 看.'), V('Bà bếp lật tới một trang chỉ có chữ “ngáp”. CHUYỂN NHÀ là 搬家.', 'The cook finds a page that only says she yawned. To MOVE HOUSE is 搬家.'), V('Quả dưa không có trang nào để đọc. NHẬT KÝ là 日记.', 'A melon has no pages to read. A DIARY is 日记.')], got, ['先看', '搬家', '之前的日记']) },
  { slots: [['再看', '再扔'], ['车站开门', '老虎开门'], ['之后的信', '之后的帽子']], want: ['再看', '车站开门', '之后的信'], about: ['看', '车站', '之后'], line: lineOf('rv_s93_ask_after'), does: actB,
    say: V('Nhà ga mở thì mọi thứ đổi khác. Nói: RỒI XEM LÁ THƯ SAU KHI NHÀ GA MỞ CỬA.', 'The station changed everything. Say: THEN READ THE LETTER FROM AFTER THE STATION OPENED.'),
    gag: got => told(got.join(''), `${{ 再看: 'Rồi xem', 再扔: 'Rồi ném' }[got[0]]} ${{ 之后的信: 'lá thư', 之后的帽子: 'cái mũ' }[got[2]]} sau khi ${{ 车站开门: 'nhà ga mở cửa', 老虎开门: 'con hổ mở cửa' }[got[1]]}.`, `${{ 再看: 'Then read', 再扔: 'Then throw' }[got[0]]} the ${{ 之后的信: 'letter', 之后的帽子: 'hat' }[got[2]]} from after ${{ 车站开门: 'the station opened', 老虎开门: 'the tiger opened the door' }[got[1]]}.`, [
      V('Lá thư bay qua cửa sổ, Ngộ Không phải nhảy theo. XEM là 看.', 'The letter flies out of the window, and Wukong leaps after it. To READ is 看.'), V('Con hổ mở cửa, ai cũng đóng vội lại. NHÀ GA là 车站.', 'The tiger opens a door and everybody shuts it again. A STATION is 车站.'), V('Cái mũ chẳng viết gì bên trong. LÁ THƯ là 信.', 'There is nothing written in the hat. A LETTER is 信.')], got, ['再看', '车站开门', '之后的信']) },
];

/** Entries with a word gone. */
const LOG: Scene[] = [
  { strip: 'dyseqsince', start: '□那以后，他每天都去跑步。', want: '自', signs: ['内', '自', '期'], line: 'rv_s93_since', words: ['自'], about: V('Từ một ngày, tờ lịch ngày nào cũng được đánh dấu.', 'From one day on, every day of the calendar is marked.'), said: V('Đúng: 自 là TỪ. Dòng tiếp theo.', 'Right: 自 means SINCE. Next line.'),
    oops: { 内: ['dythreedays', V('内 là bên trong một khoảng, không mở đầu được. TỪ đó: 自!', '内 is inside a span and cannot open one. SINCE then: 自!')], 期: ['dycourse', V('期 là một đợt, một kỳ. TỪ đó về sau: 自!', '期 is a term or an issue. From then on: 自!')] } },
  { strip: 'dyseqthen', start: '□太忙了，我忘了给你打电话。', want: '当时', signs: ['世纪', '当时', '日期'], line: 'rv_s93_then', words: ['当时'], about: V('Giấy tờ bay khắp nơi, chẳng ai nhớ gọi điện.', 'Papers everywhere, and nobody remembers to phone.'), said: V('Đúng: LÚC ĐÓ, 当时. Dòng cuối.', 'Right: AT THE TIME, 当时. Last line.'),
    oops: { 世纪: ['dycentury', V('世纪 là cả một trăm năm, ai bận lâu thế. LÚC ĐÓ: 当时!', 'A 世纪 is a hundred years, too long to be busy. AT THE TIME: 当时!')], 日期: ['dyticket', V('日期 là con số ngày tháng, không “bận” được. LÚC ĐÓ: 当时!', 'A 日期 is a date and cannot be busy. AT THE TIME: 当时!')] } },
  { strip: 'dyseqbuilt', start: '这个车站是上个□开的。', want: '世纪', signs: ['回忆', '日记', '世纪'], line: 'rv_s93_built', words: ['世纪'], about: V('Tấm biển đồng cạnh nhà ga ghi một năm của thế kỷ trước.', 'A brass plate beside the station shows a year from long ago.'), said: V('', ''),
    oops: { 回忆: ['dymemory', V('回忆 là kỷ niệm, không đếm năm được. THẾ KỶ: 世纪!', '回忆 is a memory and counts no years. A CENTURY: 世纪!')], 日记: ['dynightly', V('日记 là quyển sổ. “Thế kỷ trước” là 上个世纪!', 'A 日记 is a book. “Last century” is 上个世纪!')] } },
];

type Era = 'walk' | 'train' | 'noline' | 'trees';
const ERAS: Spot<Era>[] = [
  { k: 'train', x: -4.2, open: 'dyqetrain', full: 'dyletrain', is: V('Chỗ này: thư đi bằng tàu hỏa.', 'This one: letters go by train.') },
  { k: 'noline', x: -1.4, open: 'dyqenoline', full: 'dylenoline', is: V('Chỗ này: chưa có nhà ga.', 'This one: no station yet.') },
  { k: 'trees', x: 1.4, open: 'dyqetrees', full: 'dyletrees', is: V('Chỗ này: nhà ga giữa hai hàng cây.', 'This one: a station between trees.') },
  { k: 'walk', x: 4.2, open: 'dyqewalk', full: 'dylewalk', is: V('Chỗ này: đi bộ mang thư.', 'This one: letters carried on foot.') },
];
const BACKWARDS: Told<Era>[] = [
  { need: 'walk', key: 'rv_s93_to_walk', words: ['之前'], meant: V('车站开门之前，我们走路去送信: TRƯỚC KHI ga mở, đi bộ.', '车站开门之前，我们走路去送信: BEFORE the station, on foot.'), said: V('Đúng: trước khi có ga thì đi bộ! Đoạn tiếp theo.', 'Right: on foot before the station! Next part.') },
  { need: 'train', key: 'rv_s93_to_train', words: ['之后'], meant: V('车站开门之后，信坐火车去: SAU KHI ga mở, thư đi tàu.', '车站开门之后，信坐火车去: AFTER it opened, by train.'), said: V('Đúng: sau khi ga mở thì đi tàu! Còn hai đoạn.', 'Right: by train after it opened! Two parts left.') },
  { need: 'noline', key: 'rv_s93_to_noline', words: ['世纪'], meant: V('上个世纪，这里还没有车站: THẾ KỶ trước chưa có ga.', '上个世纪，这里还没有车站: no station last CENTURY.'), said: V('Đúng: thế kỷ trước còn chưa có ga! Đoạn cuối.', 'Right: no station in the last century! The last part.') },
  { need: 'trees', key: 'rv_s93_to_trees', words: ['前后'], meant: V('车站前后都是树: TRƯỚC và SAU ga toàn cây.', '车站前后都是树: trees IN FRONT and BEHIND.'), said: V('', '') },
];

const TWO: Record<string, Step> = {
  rv_s93b_intro: kitchen(halves(tell({
    who: 'villager', name: () => COOK, line: () => 'rv_s93_move', next: 'rv_s93b_teach1', watch: ROOM,
    enter: () => { fresh(); show('dyfish', -2.6, -3, .95); cook(.2, -2.6, { r: -.2, mood: 'wave' }); show('dylewalk', 2.6, -3, .95); place(4.9, .7); },
    text: () => V('Bà bếp nhớ đã vẽ con cá lúc còn nhỏ. Tiểu Mãn hỏi ngay: chuyện ấy trước hay sau khi nhà bà chuyển đi?', 'The cook remembers drawing the fish as a child. Xiaoman asks at once: was that before or after the family moved?'),
  }))),
  rv_s93b_teach1: kitchen(teach({
    who: 'sandy', next: 'rv_s93b_signs',
    list: [
      { ch: '忆', word: '回忆', say: V('忆: 忄 tấm lòng + 乙. 回 quay về + 忆: HỒI TƯỞNG, KỶ NIỆM!', '忆 is 忄, the heart, + 乙. 回, to go back, + 忆: a MEMORY!'), does: alone('dymemory') },
      { ch: '纪', word: '世纪', only: PARTS.纪, say: V('纟 sợi tơ có sẵn. Viết 己 bên phải: 纪, ghi chép. 世 đời + 纪: THẾ KỶ!', '纟, silk, is there. Write 己 on the right: 纪, a record. 世, an age, + 纪: a CENTURY!'), does: alone('dycentury') },
      { ch: '自', word: '自', say: V('自: hình cái mũi, người ta chỉ vào mũi để nói “tôi”. Cũng là TỪ (lúc nào).', '自 was a nose, which one points at to say “me”. It also means SINCE.'), does: alone('dysince') },
      { ch: '当', word: '当时', say: V('当 đúng vào + 时 lúc: LÚC ĐÓ!', '当, right at, + 时, the time: AT THAT TIME!'), does: alone('dythen') },
    ],
    after: V('回忆 kể về 当时, còn 自那以后 kể về mọi ngày sau đó.', 'A 回忆 tells of 当时, and 自那以后 of all the days after.'),
  })),
  rv_s93b_signs: kitchen(impostor({
    who: 'sandy', words: ['回忆', '世纪', '自', '当时', '日期', '童年', '年底'], next: 'rv_s93b_hear1',
    say: V('Bìa đánh dấu trang cũ bị cài nhầm, mỗi lượt một cái sai. Cái nào?', 'The bookmarks in the old pages are wrong, one each time. Which one?'),
    after: V('Bìa nào đúng trang nấy. Giờ nghe bà kể!', 'Every bookmark is in place. Now listen to her story!'),
    rounds: [
      { said: V('Đúng! Tấm ảnh trong đầu là 回忆. Thêm lượt nữa.', 'Right! The photo in her head is a 回忆. Once more.'), stands: [
        { hz: '自', under: thing('dysince', .9), no: V('Đánh dấu từ một ngày trở đi: 自 đúng rồi.', 'Marked from one day on: 自 is right.'), words: ['自'] },
        { hz: '日期', under: thing('dymemory', .9), lies: true, truth: '回忆', words: ['日期', '回忆'] },
        { hz: '世纪', under: thing('dycentury', .9), no: V('Điện thoại và cả quả đất: 世纪 đúng rồi.', 'A phone and the whole globe: 世纪 is right.'), words: ['世纪'] },
      ] },
      { said: V('Đúng! Lúc bận rộn đã qua là 当时. Lượt cuối.', 'Right! The busy moment that is gone is 当时. Last one.'), stands: [
        { hz: '童年', under: thing('dythen', .9), lies: true, truth: '当时', words: ['童年', '当时'] },
        { hz: '回忆', under: thing('dymemory', .9), no: V('Nhớ lại tấm ảnh cũ: 回忆 đúng rồi.', 'An old photo remembered: 回忆 is right.'), words: ['回忆'] },
        { hz: '自', under: thing('dysince', .9), no: V('Ngày nào cũng chạy, từ hôm ấy: 自 đúng rồi.', 'A run every day since then: 自 is right.'), words: ['自'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '当时', under: thing('dythen', .9), no: V('Lúc ấy bận quá: 当时 đúng rồi.', 'Too busy at the time: 当时 is right.'), words: ['当时'] },
        { hz: '年底', under: thing('dycentury', .9), lies: true, truth: '世纪', words: ['年底', '世纪'] },
        { hz: '回忆', under: thing('dymemory', .9), no: V('Kỷ niệm: 回忆 đúng rồi.', 'A memory: 回忆 is right.'), words: ['回忆'] },
      ] },
    ],
  })),
  rv_s93b_hear1: kitchen(heard(COOK, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s93b_ink1', name: () => COOK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà bếp vừa nhào bột vừa kể. Nghe từng câu rồi tới đúng hình!', 'The cook talks as she kneads. Listen to each line, and go to the right picture!'),
    after: V('Xưa với nay, nghe ra hết!', 'Then and now, you heard them all!'),
  }))),
  rv_s93b_ink1: kitchen(mend({
    who: 'tripitaka', words: ['回忆', '世纪', '自', '当时'], trace: true, hide: true, next: 'rv_s93b_teach2',
    get only() { return { 纪: PARTS.纪 }; },
    holes: [
      { hz: '回忆', at: 1, caption: V('hồi tưởng, kỷ niệm', 'a memory'), line: '回忆' },
      { hz: '世纪', at: 1, caption: V('thế kỷ', 'a century'), line: '世纪' },
      { hz: '自', at: 0, caption: V('từ (lúc nào)', 'since, from'), line: '自' },
      { hz: '当时', at: 0, caption: V('lúc đó', 'at that time'), line: '当时' },
    ],
    say: i => [V('Bột dính che mất chữ! “KỶ NIỆM”: chữ cuối, 忆.', 'Flour dough has covered the words! “MEMORY”: the last character, 忆.'), V('“THẾ KỶ”: chữ cuối, 纪.', '“CENTURY”: the last character, 纪.'), V('“TỪ”: 自.', '“SINCE”: 自.'), V('“LÚC ĐÓ”: chữ đầu, 当.', '“AT THAT TIME”: the first character, 当.')][i],
    after: V('Gỡ sạch bột rồi. Còn phải biết trước hay sau!', 'The dough is off. Now to find what came before and after!'),
  })),
  rv_s93b_teach2: kitchen(teach({
    who: 'tripitaka', next: 'rv_s93b_read',
    list: [
      { ch: '前', word: '前后', only: PARTS.前, say: V('Phần trên có sẵn. Viết 月: 前, trước. 前 + 后 sau: TRƯỚC SAU!', 'The top is there. Write 月: 前, in front. 前 + 后, behind: FRONT AND BACK!'), does: alone('dyaround') },
      { ch: '之', word: '之前', say: V('之: chữ nối, như “của”. 之 + 前: TRƯỚC KHI!', '之 joins words, like “of”. 之 + 前: BEFORE!'), does: alone('dywash') },
      { ch: '后', word: '之后', say: V('后: phía sau, về sau. 之 + 后: SAU KHI!', '后 is behind, later. 之 + 后: AFTER!'), does: alone('dytea') },
    ],
    after: V('之前 nhìn về trước mốc, 之后 nhìn về sau mốc.', '之前 looks before the marker, and 之后 after it.'),
  })),
  rv_s93b_read: kitchen(readTo({
    who: 'sandy', name: V('Ba dòng ghi vội', 'Three hurried lines'), label: GO, button: HERE, words: ['前后', '之前', '之后'], row: ORDER, next: 'rv_s93b_hear2',
    say: V('Cạnh con cá có ba dòng ghi vội. Đọc từng dòng: nó nói về hình nào?', 'Three hurried lines stand beside the fish. Read each one: which picture is it about?'),
    after: V('Dòng nào hình nấy!', 'Every line has its picture!'),
    notices: [
      { line: 'rv_s93_around', words: ['前后'], need: 'around', meant: LINE_B.around, said: V('Đúng: cây ở cả hai phía! Dòng tiếp theo.', 'Right: trees on both sides! Next line.') },
      { line: 'rv_s93_wash', words: ['之前'], need: 'wash', meant: LINE_B.wash, said: V('Đúng: rửa tay trước đã! Còn một dòng.', 'Right: hands first! One left.') },
      { line: 'rv_s93_tea', words: ['之后'], need: 'tea', meant: LINE_B.tea, said: V('', '') },
    ],
  })),
  rv_s93b_hear2: kitchen(heard(COOK, hearFour({
    row: ORDER, calls: ORDER_CALLS, next: 'rv_s93b_say', name: () => COOK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà bếp đọc lại mấy dòng ấy. Nghe rồi tới đúng hình!', 'The cook reads the lines aloud. Listen, and go to the right picture!'),
    after: V('Trước, sau, cả hai phía: nghe là phân biệt được!', 'Before, after and both sides: you can hear the difference!'),
  }))),
  rv_s93b_say: kitchen(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['你', '回忆', '当时', '看', '搬家', '之前', '车站', '之后'], whole: true, next: 'rv_s93b_ink2',
    after: V('Chuyện lúc đó, trước khi chuyển, sau khi mở ga: ba mốc đã đủ.', 'What happened then, before the move and after the station: three markers, all there.'), rounds: ASKS_B,
  }))),
  rv_s93b_ink2: kitchen(mend({
    who: 'tripitaka', words: ['前后', '之前', '之后', '回忆'], hide: true, next: 'rv_s93b_log',
    get only() { return { 前: PARTS.前 }; },
    holes: [
      { hz: '前后', at: 0, caption: V('trước và sau', 'front and back'), line: '前后' },
      { hz: '之前', at: 0, caption: V('trước khi', 'before'), line: '之前' },
      { hz: '之后', at: 1, caption: V('sau khi', 'after'), line: '之后' },
      { hz: '回忆', at: 0, caption: V('kỷ niệm', 'a memory'), line: '回忆' },
    ],
    say: i => [V('Ghi các mốc từ trí nhớ! “TRƯỚC SAU”: chữ đầu, 前.', 'Write the markers from memory! “FRONT AND BACK”: the first character, 前.'), V('“TRƯỚC KHI”: chữ đầu, 之.', '“BEFORE”: the first character, 之.'), V('“SAU KHI”: chữ cuối, 后.', '“AFTER”: the last character, 后.'), V('“KỶ NIỆM”: chữ đầu, 回.', '“MEMORY”: the first character, 回.')][i],
    after: V('Ba mốc đã ghi. Còn ba trang thủng chữ.', 'The markers are written. Three pages still have holes.'),
  })),
  rv_s93b_log: kitchen(finishing(LOG, {
    who: 'sandy', name: () => V('Những trang thủng chữ', 'Pages with holes'), label: HOLE, words: ['自', '当时', '世纪'], next: 'rv_s93b_route', ask: CHOOSE, size: .95, from: .45,
    after: V('Trang nào cũng liền lại rồi!', 'Every page is whole again!'),
  })),
  rv_s93b_route: kitchen(heard(COOK, filling(ERAS, BACKWARDS, {
    label: V('Nghe rồi đặt đúng trang', 'Listen and place the page'), words: ['之前', '之后', '世纪', '前后'], next: 'rv_s93b_path', button: V('Đặt ở đây', 'Put it here'), slip: 'dyhalt',
    say: V('Bốn trang rời nói về nhà ga. Nghe bà bếp rồi đặt đúng chỗ!', 'Four loose pages speak of the station. Listen to the cook, and put each where it belongs!'),
    oops: V('Chưa khớp, bà bếp đọc lại trang ấy.', 'It does not fit, so the cook reads the page again.'), after: V('Trước ga, sau ga, không còn lẫn!', 'Before the station and after it, no longer muddled!'),
  }))),
  rv_s93b_path: kitchen(chosen({
    label: V('Trang nào có con tem gốc?', 'Which page has the first stamp?'), next: 'rv_s93b_pig', line: 'rv_s93_old', then: 'rv_s93_found', button: V('Chọn trang này', 'Take this page'),
    say: V('Ba trang cùng kể về trận mưa. Trang nào làm đúng lời vừa nghe?', 'Three pages tell of the rain. Which one does what you hear?'),
    after: V('Giấy đã vàng, tem đã cũ, giọt nước còn đó!', 'Yellow paper, an old stamp, and the drop of water!'),
    boards: [
      { k: 'late', what: 'dypagelate', no: V('Trang này giấy còn trắng, tem còn mới: viết lại sau này. Cần trang 当时写的, viết ngay lúc đó!', 'This page is white with a new stamp: written later. We need the 当时写的 one, written at the time!') },
      { k: 'blank', what: 'dypageblank', no: V('Trang này không có con tem nào. Trang gốc 才有旧邮票: mới có tem cũ!', 'This page has no stamp at all. Only the real one 才有旧邮票, has the old stamp!') },
      { k: 'old', what: 'dypageold' },
    ],
  })),
  rv_s93b_pig: kitchen(readable(lies({
    words: ['前后', '回忆', '当时', '之后'], next: 'rv_s93b_end',
    say: V('Bát Giới kể lại chuyện theo trí nhớ của hắn. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy retells it from his own memory. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới nói hắn nhớ rất rõ: trước bữa trưa hắn đói, sau bữa trưa vẫn đói.', 'Pigsy says he recalls it well: hungry before lunch, and hungry after.'),
    rounds: [
      { line: lineOf('rv_s93_around'), honest: true, words: ['前后'], no: V('Cây ở trước và sau nhà: 前后都有树 nói đúng!', 'Trees before and behind the house: 前后都有树 is true!'), scene: () => show('dyaround', 1.4, .1, .95) },
      { line: lineOf('rv_s93_memory'), honest: false, words: ['回忆'], no: V('Đây là người chạy bộ, đâu có tấm ảnh cũ nào!', 'That is a runner, and there is no old photo!'), scene: () => show('dysince', 1.4, .1, .95) },
      { line: lineOf('rv_s93_then'), honest: false, words: ['当时'], no: V('Đây là hai người uống trà thong thả, đâu có bận gì!', 'Those are two people at their tea, and nobody is busy!'), scene: () => show('dytea', 1.4, .1, .95) },
      { line: lineOf('rv_s93_tea'), honest: true, words: ['之后'], no: V('Học xong rồi mới uống trà: 下课之后 nói đúng!', 'Tea once the lesson is over: 下课之后 is true!'), scene: () => show('dytea', 1.4, .1, .95) },
    ],
  }))),
  rv_s93b_end: kitchen({
    who: 'wukong', read: true, apart: true, next: 'rv_s93c_intro', watch: () => ROOM, card: () => wonCard(DIARY_B, g),
    enter: () => { show('dypageold', -2.6, -3, .95); cook(.2, -2.6, { r: .1, mood: 'cheer' }); place(4.9, .6); tomorrow(...DIARY_B); sfx.win(); later(.6, () => say(lineOf('rv_s93_dated'))); },
    say: V('邮票上的日期找到了: con tem cho biết ngày. Vậy lá thư đầu tiên không ai trả lời là của hôm nào? Nghỉ ở đây hay đi tiếp?', '邮票上的日期找到了: the stamp gives the day. So which day is the first letter that nobody answered? Rest here, or go on?'),
  }),
};

// ---- Chapter 93C: Inside the interval -----------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  crowd: one(0, 'dycrowd', 'Giữa đám người xám, đứa bé thấy ngay áo đỏ: 人群之中.', 'Among grey strangers, a child spots the red coat: 人群之中.', .9),
  threedays: one(1, 'dythreedays', 'Lá thư, ba ngày đánh số, rồi thư trả lời: 三天内回复.', 'A letter, three numbered days, and a reply: 三天内回复.', .9),
  spare: spare(2),
  friends: one(3, 'dyfriends', 'Hai người bạn nắm tay nhau: 朋友之间.', 'Two friends hold hands: 朋友之间.', .9),
};
const LINE_C = {
  friends: V('朋友之间应该互相帮助: GIỮA bạn bè.', '朋友之间应该互相帮助: BETWEEN friends.'),
  crowd: V('他在人群之中一眼就看见了妈妈: GIỮA đám đông.', '他在人群之中一眼就看见了妈妈: AMONG the crowd.'),
  threedays: V('请在三天内回复我: TRONG ba ngày.', '请在三天内回复我: WITHIN three days.'),
  book: V('请在三天以内把这本书还给我: TRONG VÒNG ba ngày.', '请在三天以内把这本书还给我: WITHIN three days.'),
  ten: V('现在已过十点: ĐÃ quá mười giờ.', '现在已过十点: it is ALREADY past ten.'),
  course: V('这一期中文课下周开始: KHÓA học này.', '这一期中文课下周开始: this TERM of the class.'),
};
const CALLS_C: Call[] = [
  { need: 'friends', words: ['之间'], short: 'rv_s93_friends', full: 'rv_s93_friends_not', meant: LINE_C.friends },
  { need: 'crowd', words: ['之中'], short: 'rv_s93_crowd', full: 'rv_s93_crowd_not', meant: LINE_C.crowd },
  { need: 'threedays', words: ['内'], short: 'rv_s93_threedays', full: 'rv_s93_threedays_not', meant: LINE_C.threedays },
];
const DUE: Row = {
  ten: one(0, 'dyten', 'Đồng hồ đã quá mười giờ, trăng lên: 已过十点.', 'The clock is past ten under the moon: 已过十点.', .9),
  course: one(1, 'dycourse', 'Lớp học và tờ lịch khoanh ngày khai giảng: 这一期课.', 'A classroom, and the first day ringed: 这一期课.', .9),
  book: one(2, 'dybook', 'Một quyển sách đỏ được trả lại: 把书还给我.', 'A red book on its way back: 把书还给我.', .9),
  spare: spare(3),
};
const DUE_CALLS: Call[] = [
  { need: 'course', words: ['期'], short: 'rv_s93_course', full: 'rv_s93_course_not', meant: LINE_C.course },
  { need: 'book', words: ['以内'], short: 'rv_s93_book', full: 'rv_s93_book_not', meant: LINE_C.book },
  { need: 'ten', words: ['已'], short: 'rv_s93_ten', full: 'rv_s93_ten_not', meant: LINE_C.ten },
];

let turnC = 0;
const askC = (): void => { cook(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show('dycal', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['dybetween', 'dyreply', 'dysent'], 'dyhalt');
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['请把', '请让'], ['信放在', '鱼放在'], ['两个日期之间', '两只老虎之间']], want: ['请把', '信放在', '两个日期之间'], about: ['请', '信', '之间'], line: lineOf('rv_s93_ask_between'), does: actC,
    say: V('Lịch có hai ngày đã khoanh. Nói: XIN ĐẶT LÁ THƯ VÀO GIỮA HAI NGÀY.', 'Two days are ringed. Say: PLEASE PUT THE LETTER BETWEEN THE TWO DATES.'), said: V('Đúng! Lá thư nằm gọn giữa hai ngày. Giờ tới hạn trả lời.', 'Right! The letter sits between the two days. Now the time to reply.'),
    gag: got => told(got.join(''), `Xin ${{ 请把: 'đem', 请让: 'để cho' }[got[0]]} ${{ 信放在: 'lá thư đặt vào', 鱼放在: 'con cá đặt vào' }[got[1]]} giữa ${{ 两个日期之间: 'hai ngày', 两只老虎之间: 'hai con hổ' }[got[2]]}.`, `Please ${{ 请把: 'put', 请让: 'let' }[got[0]]} ${{ 信放在: 'the letter go', 鱼放在: 'the fish go' }[got[1]]} between ${{ 两个日期之间: 'the two dates', 两只老虎之间: 'two tigers' }[got[2]]}.`, [
      V('Lá thư tự đi dạo, chẳng ai đặt nó. ĐEM là 把.', 'The letter wanders off, as nobody puts it down. To PUT it is with 把.'), V('Con cá ướt làm nhòe cả hai ngày. LÁ THƯ là 信.', 'A wet fish smears both days. A LETTER is 信.'), V('Người đưa thư nhìn hai con hổ rồi quay về. HAI NGÀY là 两个日期.', 'The carrier looks at the two tigers and goes home. TWO DATES are 两个日期.')], got, ['请把', '信放在', '两个日期之间']) },
  { slots: [['请在', '请别在'], ['三天以内', '三年以后'], ['回信', '睡觉']], want: ['请在', '三天以内', '回信'], about: ['请', '以内', '回信'], line: lineOf('rv_s93_ask_reply'), does: actC,
    say: V('Người gửi đang đợi. Nói: XIN HỒI ÂM TRONG VÒNG BA NGÀY.', 'The sender is waiting. Say: PLEASE WRITE BACK WITHIN THREE DAYS.'), said: V('Đúng! Thư hồi âm đã lên đường. Còn báo tin cuối.', 'Right! The reply is on its way. One last report.'),
    gag: got => told(got.join(''), `${{ 请在: 'Xin', 请别在: 'Xin đừng' }[got[0]]} ${{ 回信: 'hồi âm', 睡觉: 'đi ngủ' }[got[2]]} ${{ 三天以内: 'trong vòng ba ngày', 三年以后: 'sau ba năm' }[got[1]]}.`, `${{ 请在: 'Please', 请别在: 'Please do not' }[got[0]]} ${{ 回信: 'write back', 睡觉: 'go to sleep' }[got[2]]} ${{ 三天以内: 'within three days', 三年以后: 'after three years' }[got[1]]}.`, [
      V('Người ta nghe “đừng” nên cất bút. XIN HÃY là 请在.', 'They hear “do not” and put the pen away. PLEASE DO is 请在.'), V('Người gửi ngồi xuống đợi, râu mọc dài. TRONG VÒNG BA NGÀY là 三天以内.', 'The sender sits down to wait and grows a beard. WITHIN THREE DAYS is 三天以内.'), V('Bát Giới ngủ liền ba ngày rất đúng hạn. HỒI ÂM là 回信.', 'Pigsy sleeps three days, right on time. To WRITE BACK is 回信.')], got, ['请在', '三天以内', '回信']) },
  { slots: [['这封信', '这个碗'], ['已', '不'], ['送到', '睡着']], want: ['这封信', '已', '送到'], about: ['信', '已', '送'], line: lineOf('rv_s93_ask_sent'), does: actC,
    say: V('Thư tới nơi rồi. Báo: LÁ THƯ NÀY ĐÃ ĐƯỢC ĐƯA TỚI.', 'The letter has arrived. Report: THIS LETTER HAS ALREADY BEEN DELIVERED.'),
    gag: got => told(got.join(''), `${{ 这封信: 'Lá thư này', 这个碗: 'Cái bát này' }[got[0]]} ${{ 已: 'đã', 不: 'không' }[got[1]]} ${{ 送到: 'được đưa tới', 睡着: 'ngủ' }[got[2]]}.`, `${{ 这封信: 'This letter', 这个碗: 'This bowl' }[got[0]]} ${{ 已: 'has already', 不: 'has not' }[got[1]]} ${{ 送到: 'been delivered', 睡着: 'fallen asleep' }[got[2]]}.`, [
      V('Bà bếp ngó vào bát canh, không thấy thư đâu. LÁ THƯ là 信.', 'The cook looks into the soup and finds no letter. A LETTER is 信.'), V('Người đưa thư lại chạy đi giao lần nữa. ĐÃ là 已.', 'The carrier runs off to deliver it again. ALREADY is 已.'), V('Ai nấy rón rén quanh lá thư đang ngáy. ĐƯA TỚI là 送到.', 'Everybody tiptoes round a snoring letter. DELIVERED is 送到.')], got, ['这封信', '已', '送到']) },
];

type Span = 'between' | 'among' | 'within' | 'late';
const SPANS: Spot<Span>[] = [
  { k: 'within', x: -4.2, open: 'dyqtwithin', full: 'dyltwithin', is: V('Chỗ này: thư đến sau ba ô ngày.', 'This one: a letter and three days.') },
  { k: 'between', x: -1.4, open: 'dyqtbetween', full: 'dyltbetween', is: V('Chỗ này: lá thư giữa hai mốc.', 'This one: a letter between two marks.') },
  { k: 'late', x: 1.4, open: 'dyqtlate', full: 'dyltlate', is: V('Chỗ này: ngày hẹn đã trôi qua.', 'This one: the day has gone by.') },
  { k: 'among', x: 4.2, open: 'dyqtamong', full: 'dyltamong', is: V('Chỗ này: con cá nằm trong quyển sổ.', 'This one: the fish inside the diary.') },
];
const PINS: Told<Span>[] = [
  { need: 'between', key: 'rv_s93_to_between', words: ['之间'], meant: V('信是在两个日期之间到的: thư đến GIỮA hai ngày.', '信是在两个日期之间到的: it came BETWEEN two dates.'), said: V('Đúng: giữa hai mốc! Mảnh tiếp theo.', 'Right: between the two marks! Next piece.') },
  { need: 'among', key: 'rv_s93_to_among', words: ['之中'], meant: V('鱼的画儿就在日记之中: tranh cá TRONG quyển sổ.', '鱼的画儿就在日记之中: the fish is IN the diary.'), said: V('Đúng: con cá ở trong sổ! Còn hai mảnh.', 'Right: the fish is in the diary! Two left.') },
  { need: 'within', key: 'rv_s93_to_within', words: ['以内'], meant: V('回信三天以内就到了: thư hồi âm TRONG ba ngày.', '回信三天以内就到了: the reply came WITHIN three days.'), said: V('Đúng: không quá ba ngày! Mảnh cuối.', 'Right: no more than three days! The last piece.') },
  { need: 'late', key: 'rv_s93_to_late', words: ['已'], meant: V('信还没到，日子已过了: ngày hẹn ĐÃ qua.', '信还没到，日子已过了: the day has ALREADY passed.'), said: V('', '') },
];

/** The last sheet with its hinge words gone. */
const HOLES: Scene[] = [
  { strip: 'dyseqdays', start: '请在三天□回复我。', want: '内', signs: ['内', '期', '已'], line: 'rv_s93_threedays', words: ['内'], about: V('Lá thư và ba ngày đánh số.', 'A letter and three numbered days.'), said: V('Đúng: 三天内, TRONG ba ngày. Dòng tiếp theo.', 'Right: 三天内, WITHIN three days. Next line.'),
    oops: { 期: ['dycourse', V('期 là một đợt, một kỳ. “Trong ba ngày” là 三天内!', '期 is a term. “Within three days” is 三天内!')], 已: ['dyten', V('已 là đã, đứng trước việc đã xảy ra. TRONG ba ngày: 内!', '已, already, stands before what happened. WITHIN three days: 内!')] } },
  { strip: 'dyseqten', start: '现在□过十点，大家早点休息吧。', want: '已', signs: ['以', '已', '内'], line: 'rv_s93_ten', words: ['已'], about: V('Đồng hồ quá mười giờ.', 'The clock is past ten.'), said: V('Đúng: đã quá mười giờ, 已. Còn hai dòng.', 'Right: ALREADY past ten, 已. Two lines left.'),
    oops: { 以: ['dythreedays', V('以 trông giống nhưng đọc và nghĩa khác: nó đi trong 以内, 以后. ĐÃ là 已!', '以 sounds alike but is another word: it goes in 以内 and 以后. ALREADY is 已!')], 内: ['dybook', V('内 là bên trong một khoảng. “Đã quá” là 已过!', '内 is inside a span. “Already past” is 已过!')] } },
  { strip: 'dyseqcourse', start: '这一□中文课下周开始。', want: '期', signs: ['期', '间', '内'], line: 'rv_s93_course', words: ['期'], about: V('Lớp học và ngày khai giảng.', 'A classroom and a first day.'), said: V('Đúng: 这一期, KHÓA này. Dòng cuối.', 'Right: 这一期, this TERM. Last line.'),
    oops: { 间: ['dyaround', V('间 đếm căn phòng, không đếm khóa học. KHÓA: 期!', '间 counts rooms, and no courses. A TERM: 期!')], 内: ['dythreedays', V('内 không đếm được. Một KHÓA học là 一期课!', '内 counts nothing. One TERM of a class is 一期课!')] } },
  { strip: 'dyseqfriends', start: '朋友□应该互相帮助。', want: '之间', signs: ['以内', '之间', '之后'], line: 'rv_s93_friends', words: ['之间'], about: V('Hai người bạn nắm tay nhau.', 'Two friends hold hands.'), said: V('', ''),
    oops: { 以内: ['dybook', V('以内 đi với số lượng, thời hạn. GIỮA bạn bè: 之间!', '以内 goes with amounts and time limits. BETWEEN friends: 之间!')], 之后: ['dytea', V('之后 là sau khi. “Sau bạn bè” thì giúp ai? GIỮA: 之间!', '之后 is after. After friends, who helps whom? BETWEEN: 之间!')] } },
];

const THREE: Record<string, Step> = {
  rv_s93c_intro: kitchen(halves(tell({
    who: 'villager', name: () => COOK, line: () => 'rv_s93_first', next: 'rv_s93c_teach1', watch: ROOM,
    enter: () => { fresh(); show('dypageold', -2.6, -3, .95); cook(.2, -2.6, { r: -.2, mood: 'wave' }); show('dyqtbetween', 2.6, -3, .95); place(4.9, .7); },
    text: () => V('Cuối sổ kẹp những lá thư gửi một người bạn. Đến một lúc thì không còn thư trả lời nữa. Phải đếm từng ngày.', 'At the back are letters to a friend. At some point the replies stop. Each day has to be counted.'),
  }))),
  rv_s93c_teach1: kitchen(teach({
    who: 'sandy', next: 'rv_s93c_signs',
    list: [
      { ch: '间', word: '之间', only: PARTS.间, say: V('门 cái cửa có sẵn. Viết 日 vào giữa: 间, khoảng giữa. 之 + 间: GIỮA!', '门, a door, is there. Write 日 inside: 间, a gap. 之 + 间: BETWEEN!'), does: alone('dyfriends') },
      { ch: '中', word: '之中', say: V('中 ở giữa. 之 + 中: TRONG SỐ, ở trong.', '中 is the middle. 之 + 中: IN, AMONG.'), does: alone('dycrowd') },
      { ch: '内', word: '内', say: V('内: người 人 đã vào trong khung cửa. BÊN TRONG, TRONG VÒNG!', '内 is somebody 人 inside a doorway. INSIDE, WITHIN!'), does: alone('dythreedays') },
    ],
    after: V('之间 ở giữa hai đầu, 之中 ở giữa nhiều thứ, 内 thì không quá hạn.', '之间 is between two ends, 之中 among many, and 内 not past the limit.'),
  })),
  rv_s93c_signs: kitchen(impostor({
    who: 'sandy', words: ['之间', '之中', '内', '回忆', '世纪', '当时'], next: 'rv_s93c_hear1',
    say: V('Ba dải giấy đánh dấu thư bị tráo, mỗi lượt một dải sai. Dải nào?', 'The strips that mark the letters were swapped, one wrong each time. Which one?'),
    after: V('Dải nào đúng chỗ nấy. Giờ nghe bà đọc thư!', 'Every strip is in place. Now listen to the letters!'),
    rounds: [
      { said: V('Đúng! Hai người bạn là 之间. Thêm lượt nữa.', 'Right! Two friends make a 之间. Once more.'), stands: [
        { hz: '之中', under: thing('dycrowd', .9), no: V('Một người giữa đám đông: 之中 đúng rồi.', 'One in a crowd: 之中 is right.'), words: ['之中'] },
        { hz: '回忆', under: thing('dyfriends', .9), lies: true, truth: '之间', words: ['回忆', '之间'] },
        { hz: '内', under: thing('dythreedays', .9), no: V('Không quá ba ngày: 内 đúng rồi.', 'Not past three days: 内 is right.'), words: ['内'] },
      ] },
      { said: V('Đúng! Ở giữa nhiều người là 之中. Lượt cuối.', 'Right! Among many people is 之中. Last one.'), stands: [
        { hz: '世纪', under: thing('dycrowd', .9), lies: true, truth: '之中', words: ['世纪', '之中'] },
        { hz: '之间', under: thing('dyfriends', .9), no: V('Giữa hai người: 之间 đúng rồi.', 'Between two: 之间 is right.'), words: ['之间'] },
        { hz: '内', under: thing('dythreedays', .9), no: V('Trong ba ngày: 内 đúng rồi.', 'Within three days: 内 is right.'), words: ['内'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '之间', under: thing('dyfriends', .9), no: V('Đôi bạn: 之间 đúng rồi.', 'Two friends: 之间 is right.'), words: ['之间'] },
        { hz: '当时', under: thing('dythreedays', .9), lies: true, truth: '内', words: ['当时', '内'] },
        { hz: '之中', under: thing('dycrowd', .9), no: V('Trong đám đông: 之中 đúng rồi.', 'In the crowd: 之中 is right.'), words: ['之中'] },
      ] },
    ],
  })),
  rv_s93c_hear1: kitchen(heard(COOK, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s93c_ink1', name: () => COOK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà bếp đọc to những lá thư. Nghe rồi tới đúng hình!', 'The cook reads the letters aloud. Listen, and go to the right picture!'),
    after: V('Giữa hai, giữa nhiều, trong hạn: nghe ra cả!', 'Between, among and within: you heard them all!'),
  }))),
  rv_s93c_ink1: kitchen(mend({
    who: 'tripitaka', words: ['之间', '之中', '内'], trace: true, hide: true, next: 'rv_s93c_teach2',
    get only() { return { 间: PARTS.间 }; },
    holes: [
      { hz: '之间', at: 1, caption: V('ở giữa', 'between'), line: '之间' },
      { hz: '之中', at: 0, caption: V('trong số, ở trong', 'among, in'), line: '之中' },
      { hz: '内', at: 0, caption: V('trong vòng', 'within'), line: '内' },
    ],
    say: i => [V('Nếp gấp làm mất chữ! “GIỮA”: chữ cuối, 间.', 'The fold has swallowed some words! “BETWEEN”: the last character, 间.'), V('“TRONG SỐ”: chữ đầu, 之.', '“AMONG”: the first character, 之.'), V('“TRONG VÒNG”: 内.', '“WITHIN”: 内.')][i],
    after: V('Nếp giấy phẳng rồi. Còn hạn trả lời!', 'The fold is flat. Now the time limit!'),
  })),
  rv_s93c_teach2: kitchen(teach({
    who: 'tripitaka', next: 'rv_s93c_read',
    list: [
      { ch: '以', word: '以内', say: V('以 + 内: TRONG VÒNG, không vượt quá.', '以 + 内: WITHIN, not going past.'), does: alone('dybook') },
      { ch: '已', word: '已', say: V('已: ĐÃ. Miệng để hở một nửa, khác với 己 và 巳.', '已 means ALREADY. Its gap is half open, unlike 己 and 巳.'), does: alone('dyten') },
      { ch: '期', word: '期', only: PARTS.期, say: V('Lại chữ 期: một mình nó là KỲ, KHÓA, SỐ báo.', '期 again: by itself it is a TERM, a SESSION, an ISSUE.'), does: alone('dycourse') },
    ],
    after: V('以内 đặt hạn, 已 báo việc xong rồi, 期 đếm từng đợt.', '以内 sets the limit, 已 says it is done, and 期 counts the terms.'),
  })),
  rv_s93c_read: kitchen(readTo({
    who: 'sandy', name: V('Ba tờ nhắn cuối sổ', 'Three notes at the back'), label: GO, button: HERE, words: ['以内', '已', '期'], row: DUE, next: 'rv_s93c_hear2',
    say: V('Cuối sổ còn ba tờ nhắn. Đọc từng tờ: nó nói về hình nào?', 'Three notes are left at the back. Read each one: which picture is it about?'),
    after: V('Tờ nào đúng chuyện nấy!', 'Every note has found its story!'),
    notices: [
      { line: 'rv_s93_book', words: ['以内'], need: 'book', meant: LINE_C.book, said: V('Đúng: trả sách cho kịp hạn! Tờ tiếp theo.', 'Right: the book must come back in time! Next note.') },
      { line: 'rv_s93_ten', words: ['已'], need: 'ten', meant: LINE_C.ten, said: V('Đúng: khuya rồi! Còn một tờ.', 'Right: it is late! One left.') },
      { line: 'rv_s93_course', words: ['期'], need: 'course', meant: LINE_C.course, said: V('', '') },
    ],
  })),
  rv_s93c_hear2: kitchen(heard(COOK, hearFour({
    row: DUE, calls: DUE_CALLS, next: 'rv_s93c_say', name: () => COOK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà bếp đọc lại mấy tờ nhắn. Nghe rồi tới đúng hình!', 'The cook reads the notes aloud. Listen, and go to the right picture!'),
    after: V('Hạn, việc đã xong, đợt học: rõ cả!', 'A limit, a thing done, a term: all clear!'),
  }))),
  rv_s93c_say: kitchen(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['请', '信', '之间', '以内', '回信', '已', '送'], whole: true, next: 'rv_s93c_ink2',
    after: V('Đặt đúng khoảng, trả lời kịp hạn, báo đã tới.', 'Placed in the span, answered in time, and reported delivered.'), rounds: ASKS_C,
  }))),
  rv_s93c_ink2: kitchen(mend({
    who: 'tripitaka', words: ['以内', '已', '期', '之间'], hide: true, next: 'rv_s93c_board',
    get only() { return { 期: PARTS.期, 间: PARTS.间 }; },
    holes: [
      { hz: '以内', at: 0, caption: V('trong vòng', 'within'), line: '以内' },
      { hz: '已', at: 0, caption: V('đã', 'already'), line: '已' },
      { hz: '期', at: 0, caption: V('kỳ, khóa, đợt', 'a term, an issue'), line: '期' },
      { hz: '之间', at: 0, caption: V('ở giữa', 'between'), line: '之间' },
    ],
    say: i => [V('Chép hạn từ trí nhớ! “TRONG VÒNG”: chữ đầu, 以.', 'Write the limits from memory! “WITHIN”: the first character, 以.'), V('“ĐÃ”: 已.', '“ALREADY”: 已.'), V('“KỲ, KHÓA”: 期.', '“A TERM”: 期.'), V('“GIỮA”: chữ đầu, 之.', '“BETWEEN”: the first character, 之.')][i],
    after: V('Đủ chữ rồi. Giờ xếp các mảnh thời gian!', 'No word is missing. Now sort the pieces of time!'),
  })),
  rv_s93c_board: kitchen(heard(COOK, filling(SPANS, PINS, {
    label: V('Nghe rồi chọn đúng mảnh', 'Listen and choose the piece'), words: ['之间', '之中', '以内', '已'], next: 'rv_s93c_holes', button: V('Gắn vào đây', 'Pin it here'), slip: 'dyhalt',
    say: V('Bốn mảnh thời gian đang trống. Nghe từng câu rồi gắn đúng chỗ!', 'Four pieces of time are empty. Listen to each line, and pin it where it belongs!'),
    oops: V('Chưa khớp, bà bếp đọc lại câu ấy.', 'It does not fit, so the cook reads it again.'), after: V('Trong hạn hay quá hạn, giờ thấy rõ!', 'In time or too late, now it is plain!'),
  }))),
  rv_s93c_holes: kitchen(finishing(HOLES, {
    who: 'sandy', name: () => V('Tờ cuối bị thủng', 'The last sheet with holes'), label: HOLE, words: ['内', '已', '期', '之间'], next: 'rv_s93c_pair', ask: CHOOSE, size: .95, from: .45,
    after: V('Tờ cuối đọc được trọn vẹn!', 'The last sheet can be read right through!'),
  })),
  rv_s93c_pair: kitchen(chosen({
    label: V('Ngày cuối cùng là ngày nào?', 'Which is the last day?'), next: 'rv_s93c_pig', line: 'rv_s93_count', then: 'rv_s93_last', button: V('Chọn ngày này', 'Take this day'),
    say: V('Nghe cho kỹ: ngày nhận thư không tính. Ngày CUỐI CÙNG còn kịp trả lời là ngày nào?', 'Listen closely: the day it came does not count. Which is the LAST day still in time?'),
    after: V('Qua giao thừa vẫn đếm tiếp: 31 tháng 12, mùng 1, mùng 2.', 'The count runs over New Year: 31 December, 1 January, 2 January.'),
    boards: [
      { k: 'first', what: 'dyday1', no: V('Mùng 1 tháng 1 mới là ngày thứ hai, vẫn còn một ngày nữa. 三天以内 tính đủ ba ngày!', '1 January is only the second day, and one more is left. 三天以内 counts all three!') },
      { k: 'last', what: 'dyday2' },
      { k: 'over', what: 'dyday3', no: V('Mùng 3 là ngày thứ tư: quá hạn rồi. Đếm 31, mùng 1, mùng 2 thôi!', '3 January is the fourth day: too late. Count the 31st, the 1st and the 2nd!') },
    ],
  })),
  rv_s93c_pig: kitchen(readable(lies({
    words: ['之间', '内', '已', '以内'], next: 'rv_s93c_film',
    say: V('Bát Giới đọc thử lần cuối. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads it all once more. If it fits its picture, walk to 对. If not, to 不对!'),
    after: V('Bát Giới hứa trả cái bánh mượn trong ba ngày. Rồi ăn luôn.', 'Pigsy promises to return a borrowed cake within three days. Then eats it.'),
    rounds: [
      { line: lineOf('rv_s93_friends'), honest: false, words: ['之间'], no: V('Đây là đám đông người lạ, đâu phải đôi bạn nắm tay!', 'That is a crowd of strangers, and no two friends holding hands!'), scene: () => show('dycrowd', 1.4, .1, .95) },
      { line: lineOf('rv_s93_threedays'), honest: true, words: ['内'], no: V('Thư, ba ngày, rồi trả lời: 三天内回复 nói đúng!', 'A letter, three days and a reply: 三天内回复 is true!'), scene: () => show('dythreedays', 1.4, .1, .95) },
      { line: lineOf('rv_s93_ten'), honest: true, words: ['已'], no: V('Đồng hồ quá mười giờ, trăng lên: 已过十点 nói đúng!', 'Past ten under the moon: 已过十点 is true!'), scene: () => show('dyten', 1.4, .1, .95) },
      { line: lineOf('rv_s93_book'), honest: false, words: ['以内'], no: V('Đây là lớp học sắp khai giảng, đâu có ai trả sách!', 'That is a class about to start, and nobody is returning a book!'), scene: () => show('dycourse', 1.4, .1, .95) },
    ],
  }))),
  rv_s93c_film: kitchen(halves(tell({
    who: 'villager', name: () => COOK, line: () => 'rv_s93_stop', next: 'rv_s93c_end', watch: ROOM,
    enter: () => { fresh(); show('dyfishok', -2.2, -2.8, 1.05); cook(.6, -2.6, { r: -.3 }); show('dyltlate', 2.8, -3, .9); place(5.1, .8); },
    text: () => V('Đếm đủ ngày, hai mép giấy khớp lại và con cá liền đuôi. Ngày lá thư đầu tiên bị bỏ lỡ hiện ra.', 'With the days counted, the two edges meet and the fish has its tail. The day of the first missed reply appears.'),
  }))),
  rv_s93c_end: kitchen({
    who: 'wukong', read: true, apart: true, next: 'rv_s94a_intro', watch: () => ROOM, card: () => wonCard(DIARY_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s93a_intro') }],
    enter: () => { show('dyfishok', -2.4, -2.8, 1); cook(.4, -2.6, { r: .1 }); show('dydiary', 2.8, -3, .9); place(5, .7); tomorrow(...DIARY_C); sfx.win(); later(.6, () => say(lineOf('rv_s93_apart'))); },
    say: V('一个朋友搬到了东边，一个留在这里: người chuyển sang bờ đông, người ở lại. Vì sao cả hai thôi viết? Chơi lại chặng này, hay nghỉ ở đây?', '一个朋友搬到了东边，一个留在这里: one moved to the east bank and one stayed. Why did they both stop writing? Play this stage again, or rest here?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s93a_intro'], [TWO, 'rv_s93b_intro'], [THREE, 'rv_s93c_intro']] as const) onMeadow(steps, from, V('Ngày ở giữa hai ngày', 'The day between two dates'));
