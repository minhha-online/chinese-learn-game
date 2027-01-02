// The race with two finish lines (design/stage-99-plan.md): Stage 99, the forty-sixth of Land 4 (HSK 4).
// Two routes reach the same door: the bridge is faster by day, and the lamp steps are the only way after dark. Pigsy gives both a gold medal,
// having measured them from opposite ends. Chapter 99A compares like with like, chapter 99B rebuilds the old way and moves a marker a little,
// and chapter 99C checks both ways again, on paper and at night, until the letter is in the slot.
import { sfx, say as speak } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, nextRound, paint, q, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
import { craft, fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const RACE_A = ['同样', '相同', '相反', '相比', '优点', '缺点', '特点'];
export const RACE_B = ['做法', '方式', '巧', '原来', '不如', '稍', '稍微'];
export const RACE_C = ['完全', '仔细', '正好', '正确', '从中', '实在'];

type Both = ReturnType<typeof V>;
const RUI = V('Tiểu Thụy', 'Rui'), DAY = V('Bác giao hàng', 'The day courier'), NIGHT = V('Chị đưa thư đêm', 'The night courier');

/** At the village well, and on the east bank. dusk: how late it is there. */
const scenery = (where: 'quay' | 'portrait', dusk = .3) => (s: Step): Step => { const { enter } = s; return at(where)(Object.assign(s, { enter: () => { hour(dusk); enter?.(); } })); };
const gate = scenery('portrait'), bank = scenery('quay'), evening = scenery('portrait', -.45);
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const rui: Put = (x, z, more = {}) => put('graduate', x, z, more), day: Put = (x, z, more = {}) => put('courier', x, z, more),
  night: Put = (x, z, more = {}) => put('nightcourier', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: somebody is glad when it is right, and Pigsy is left with a blank sheet when it is not. */
const acts = (glad: Put, turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) glad(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(right ? good[turn()] : 'wwblank', 1.2, 0, .9); poof(right);
};
/** A card with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'wwspare', 'Tấm thẻ có dấu hỏi. Không ai nhắc tới nó.', 'A card with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];

/** Three boards in a row. A board with a `no` is wrong and says why. It asks for no word, so it counts for none. */
interface Board { id: string; what: Thing; no?: Both }
function boards(o: { line: string; next: string; who: Put; name: Both; label: Both; button: Both; say: Both; after: Both; boards: readonly Board[] }): Step {
  const X = [-2.8, 0, 2.8];
  return {
    who: 'villager', name: () => o.name, label: o.label, next: o.next, apart: true, watch: () => FOUR, say: o.say, after: o.after,
    get line() { return lineOf(o.line); },
    enter: () => { clearCloth(); clearProps(); o.boards.forEach((b, i) => show(b.what, X[i], -.7, .95)); place(2.8, 4.8); },
    go: (): Target[] => o.boards.map((b, i): Target => ({ x: X[i], z: 1.1, reach: 1.3, y: 3.4, id: b.id, button: o.button, ...b.no
      ? { no: b.no }
      : { act: () => { clearCloth(); show(b.what, 0, -1.9, 1.1); o.who(-3.4, -1.3, { r: .4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf(o.line)); } } })),
  };
}

type Way = 'day' | 'lamp' | 'switch' | 'gold';
const PICTURE: Record<Way, Thing> = { day: 'wwday', lamp: 'wwlamp', switch: 'wwswitch', gold: 'wwgold' };
/** One need at one hour of the day. stand: which picture is where, so that the right one keeps no place. */
interface Hour { line: string; dusk: number; right: Way; stand: readonly Way[]; say: Both; said: Both; wrong: Partial<Record<Way, Both>> }
/** The same two couriers at the same door, and only the time of day changes: the need that is written down decides, never who is liked. */
function byLight(o: { next: string; after: Both; hours: readonly Hour[] }): Step {
  const X = [-4.2, -1.4, 1.4, 4.2];
  let r = 0, still = false;
  const lay = (): void => {
    const h = o.hours[r]; clearCloth(); clearProps(); hour(h.dusk); day(-2.8, .1, { r: .2 }); night(2.8, .1, { r: -.2 });
    h.stand.forEach((w, i) => show(PICTURE[w], X[i], .1, .82));
  };
  const target = (w: Way, i: number): Target => {
    const h = o.hours[r], here = { x: X[i], z: 1.1, reach: 1.3, y: 3.3, id: w, button: V('Đi đường này', 'Take this way') };
    if (w !== h.right) return { ...here, no: h.wrong[w]!, act: () => { burst(X[i], 1.4, .8, 16, [0x9aa2b8, 0xd8d4de]); } };
    return { ...here, act: () => {
      burst(X[i], 1.8, .1, 34, GOLD); if (r === o.hours.length - 1) { solved(lineOf(h.line)); return; }
      still = true; nextRound(h.said); speak(lineOf(h.line)); q.t = -3; later(3, () => { still = false; r++; lay(); place(0, 4.8); q.look = 0; paint(); speak(lineOf(o.hours[r].line)); });
    } };
  };
  return {
    who: 'villager', name: () => RUI, label: V('Giờ nào đường nấy', 'The right way for the hour'), next: o.next, apart: true, watch: () => FOUR, max: 4, after: o.after,
    say: () => o.hours[r].say,
    get line() { return lineOf(o.hours[r].line); },
    enter: () => { r = 0; still = false; lay(); place(0, 4.8); later(.6, () => speak(lineOf(o.hours[0].line))); },
    go: (): Target[] => still ? [] : o.hours[r].stand.map(target),
  };
}

// ---- Chapter 99A: Compare like with like -------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  same: one(0, 'wwsame', 'Hai người cùng trượt vỏ chuối, ngã y hệt nhau: 同样的错误.', 'Two slip on the same kind of peel, the very same fall: 同样的错误.', .9),
  hobby: one(1, 'wwhobby', 'Hai người cùng thả diều: 相同的爱好.', 'Two people, both flying kites: 相同的爱好.', .9),
  opposite: one(2, 'wwopposite', 'Hai người chỉ hai hướng ngược nhau: 意见完全相反.', 'Two point in opposite directions: 意见完全相反.', .9),
  weather: one(3, 'wwweather', 'Năm ngoái tuyết rơi, năm nay nắng ấm: 相比去年.', 'Snow last year, sun this year: 相比去年.', .9),
};
const LINE_A = {
  same: V('我们不要犯同样的错误: đừng phạm lỗi GIỐNG NHAU.', '我们不要犯同样的错误: let us not make the SAME mistake.'),
  hobby: V('我们俩有相同的爱好: sở thích GIỐNG NHAU.', '我们俩有相同的爱好: the SAME hobby.'),
  opposite: V('他们的意见完全相反: ý kiến TRÁI NGƯỢC.', '他们的意见完全相反: OPPOSITE opinions.'),
  weather: V('相比去年，今年暖和多了: SO VỚI năm ngoái.', '相比去年，今年暖和多了: COMPARED WITH last year.'),
  both: V('每个人都有自己的优点和缺点: ai cũng có ƯU và NHƯỢC.', '每个人都有自己的优点和缺点: everyone has STRENGTHS and weaknesses.'),
  fault: V('每个人都有缺点，我们要学会改正: NHƯỢC ĐIỂM thì sửa.', '每个人都有缺点，我们要学会改正: fix your WEAKNESSES.'),
  culture: V('这个城市有自己的文化特点: ĐẶC ĐIỂM văn hóa.', '这个城市有自己的文化特点: its own cultural CHARACTER.'),
};
const CALLS_A: Call[] = [
  { need: 'opposite', words: ['相反'], short: 'rv_s99_opposite', full: 'rv_s99_opposite_not', meant: LINE_A.opposite },
  { need: 'same', words: ['同样'], short: 'rv_s99_same', full: 'rv_s99_same_not', meant: LINE_A.same },
  { need: 'weather', words: ['相比'], short: 'rv_s99_compare', full: 'rv_s99_compare_not', meant: LINE_A.weather },
  { need: 'hobby', words: ['相同'], short: 'rv_s99_hobby', full: 'rv_s99_hobby_not', meant: LINE_A.hobby },
];
const TRAITS: Row = {
  culture: one(0, 'wwculture', 'Phố có tháp mái ngói và đèn lồng: 文化特点.', 'A town with a tiled tower and red lanterns: 文化特点.', .9),
  both: one(1, 'wwboth', 'Một người, một thẻ đúng và một thẻ sai: 优点和缺点.', 'One person, a tick card and a cross card: 优点和缺点.', .9),
  spare: spare(2),
  fault: one(3, 'wwfault', 'Tẩy dấu sai đi rồi đánh dấu đúng: 缺点改正.', 'Rub out the cross, then tick: 缺点改正.', .9),
};
const TRAIT_CALLS: Call[] = [
  { need: 'fault', words: ['缺点'], short: 'rv_s99_fault', full: 'rv_s99_fault_not', meant: LINE_A.fault },
  { need: 'culture', words: ['特点'], short: 'rv_s99_culture', full: 'rv_s99_culture_not', meant: LINE_A.culture },
  { need: 'both', words: ['优点'], short: 'rv_s99_both', full: 'rv_s99_both_not', meant: LINE_A.both },
];

let turnA = 0;
const askA = (): void => { night(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show('wwmap', 3.6, -.3, .7); };
const doA = acts(night, () => turnA, ['wwstart', 'wwfast', 'wwslow']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['两条路', '两个包子'], ['从同样的地方', '从相反的地方'], ['开始', '睡觉']], want: ['两条路', '从同样的地方', '开始'], about: ['路', '同样', '开始'], line: lineOf('rv_s99_ask_start'), does: actA,
    say: V('Bác giao hàng muốn đo lại cho công bằng. Nói: HAI CON ĐƯỜNG BẮT ĐẦU TỪ CÙNG MỘT CHỖ.', 'The day courier wants a fair measure. Say: THE TWO ROUTES START FROM THE SAME PLACE.'), said: V('Đúng! Cùng một cột mốc. Câu tiếp theo.', 'Right! One and the same post. Next.'),
    gag: got => told(got.join(''), `${{ 两条路: 'Hai con đường', 两个包子: 'Hai cái bánh bao' }[got[0]]} ${{ 从同样的地方: 'từ cùng một chỗ', 从相反的地方: 'từ hai chỗ ngược nhau' }[got[1]]} ${{ 开始: 'bắt đầu', 睡觉: 'đi ngủ' }[got[2]]}.`, `${{ 两条路: 'The two routes', 两个包子: 'The two buns' }[got[0]]} ${{ 开始: 'start', 睡觉: 'go to sleep' }[got[2]]} ${{ 从同样的地方: 'from the same place', 从相反的地方: 'from opposite places' }[got[1]]}.`, [
      V('Hai cái bánh bao lăn xuống đường đua, Bát Giới đuổi theo. CON ĐƯỜNG là 两条路.', 'Two buns roll onto the course and Pigsy runs after them. THE ROUTES are 两条路.'), V('Đo từ hai đầu ngược nhau thì lại như Bát Giới! CÙNG MỘT CHỖ là 同样的地方.', 'Measuring from opposite ends, just as Pigsy did! THE SAME PLACE is 同样的地方.'), V('Cả hai con đường đắp chăn ngủ. BẮT ĐẦU là 开始.', 'Both routes pull up a blanket and sleep. TO START is 开始.')], got, ['两条路', '从同样的地方', '开始']) },
  { slots: [['这条路', '这个包子'], ['的优点', '的缺点'], ['是快', '是好吃']], want: ['这条路', '的优点', '是快'], about: ['路', '优点', '快'], line: lineOf('rv_s99_ask_fast'), does: actA,
    say: V('Kể về đường cầu. Nói: ƯU ĐIỂM CỦA CON ĐƯỜNG NÀY LÀ NHANH.', 'Tell of the bridge road. Say: THE STRENGTH OF THIS ROUTE IS THAT IT IS QUICK.'), said: V('Đúng! Qua cầu nhanh như gió. Câu cuối.', 'Right! Over the bridge like the wind. The last one.'),
    gag: got => told(got.join(''), `${{ 的优点: 'Ưu điểm', 的缺点: 'Nhược điểm' }[got[1]]} của ${{ 这条路: 'con đường này', 这个包子: 'cái bánh bao này' }[got[0]]} là ${{ 是快: 'nhanh', 是好吃: 'ngon' }[got[2]]}.`, `The ${{ 的优点: 'strength', 的缺点: 'weakness' }[got[1]]} of ${{ 这条路: 'this route', 这个包子: 'this bun' }[got[0]]} is that it is ${{ 是快: 'quick', 是好吃: 'tasty' }[got[2]]}.`, [
      V('Đường đua mà thành chuyện bánh bao. CON ĐƯỜNG NÀY là 这条路.', 'A race turns into talk of buns. THIS ROUTE is 这条路.'), V('“Nhược điểm” là nhanh? Bác giao hàng ngớ người. ƯU ĐIỂM là 优点.', 'Its WEAKNESS is being quick? The courier stares. STRENGTH is 优点.'), V('Bát Giới liếm cầu xem có ngon không. NHANH là 快.', 'Pigsy licks the bridge to see if it is tasty. QUICK is 快.')], got, ['这条路', '的优点', '是快']) },
  { slots: [['那条路', '那个包子'], ['的缺点', '的优点'], ['是慢', '是甜']], want: ['那条路', '的缺点', '是慢'], about: ['路', '缺点', '慢'], line: lineOf('rv_s99_ask_slow'), does: actA,
    say: V('Kể về đường bậc đá. Nói: NHƯỢC ĐIỂM CỦA CON ĐƯỜNG KIA LÀ CHẬM.', 'Tell of the lamp steps. Say: THE WEAKNESS OF THAT ROUTE IS THAT IT IS SLOW.'),
    gag: got => told(got.join(''), `${{ 的缺点: 'Nhược điểm', 的优点: 'Ưu điểm' }[got[1]]} của ${{ 那条路: 'con đường kia', 那个包子: 'cái bánh bao kia' }[got[0]]} là ${{ 是慢: 'chậm', 是甜: 'ngọt' }[got[2]]}.`, `The ${{ 的缺点: 'weakness', 的优点: 'strength' }[got[1]]} of ${{ 那条路: 'that route', 那个包子: 'that bun' }[got[0]]} is that it is ${{ 是慢: 'slow', 是甜: 'sweet' }[got[2]]}.`, [
      V('Lại là bánh bao! CON ĐƯỜNG KIA là 那条路.', 'Buns again! THAT ROUTE is 那条路.'), V('Chậm mà là “ưu điểm”? Chị đưa thư đêm nhíu mày. NHƯỢC ĐIỂM là 缺点.', 'Slow as a STRENGTH? The night courier frowns. WEAKNESS is 缺点.'), V('Con đường ngọt như kẹo, kiến bu kín. CHẬM là 慢.', 'A route as sweet as candy, and ants swarm it. SLOW is 慢.')], got, ['那条路', '的缺点', '是慢']) },
];

const ONE: Record<string, Step> = {
  rv_s99a_intro: gate(halves(tell({
    who: 'villager', name: () => RUI, line: () => 'rv_s99_good', next: 'rv_s99a_teach1', watch: ROOM,
    enter: () => { fresh(); show('wwmap', -2.9, -3.2, .95); day(-1, -2.6, { r: .2, mood: 'wave' }); rui(1, -2.6, { r: -.1 }); night(3, -2.6, { r: -.3 }); pig(4.7, -1.4, { r: -.6, mood: 'cheer' }); place(4.9, 1.4); },
    text: () => V('Hai con đường cùng tới một cánh cửa: cầu thì nhanh ban ngày, bậc đá có đèn đi được cả khi trời tối. Bát Giới trao cho cả hai huy chương vàng! Nhưng hắn đo hai đường từ hai đầu ngược nhau.', 'Two routes reach one door: the bridge is quick by day, and the lamp steps work after dark. Pigsy gives both a gold medal! But he measured them from opposite ends.'),
  }))),
  rv_s99a_teach1: gate(teach({
    who: 'sandy', next: 'rv_s99a_signs',
    list: [
      { ch: '样', word: '同样', only: PARTS.样, say: V('木 cây có sẵn. Viết 羊 bên phải: 样. 同 + 样: NHƯ NHAU!', '木, a tree, is there. Write 羊 on the right: 样. 同 + 样: ALIKE, the same!'), does: alone('wwsame') },
      { ch: '同', word: '相同', say: V('同: cùng. 相 + 同: GIỐNG NHAU!', '同 is “same”. 相 + 同: IDENTICAL!'), does: alone('wwhobby') },
      { ch: '反', word: '相反', say: V('反: ngược. 相 + 反: TRÁI NGƯỢC!', '反 is “reverse”. 相 + 反: OPPOSITE!'), does: alone('wwopposite') },
      { ch: '比', word: '相比', say: V('比: so sánh. 相 + 比: SO VỚI NHAU!', '比 is “to compare”. 相 + 比: COMPARED WITH!'), does: alone('wwweather') },
    ],
    after: V('同样 và 相同 là giống, 相反 là ngược, 相比 là đem so.', '同样 and 相同 mean the same, 相反 the opposite, 相比 to set side by side.'),
  })),
  rv_s99a_signs: gate(impostor({
    who: 'sandy', words: ['同样', '相同', '相反', '相比', '工资', '粗心', '重点'], next: 'rv_s99a_hear1',
    say: V('Bát Giới dán nhãn lung tung lên sổ đo, mỗi lượt một tấm sai. Cái nào?', 'Pigsy has stuck labels all over the log, one wrong each time. Which one?'),
    after: V('Nhãn đúng hết. Giờ nghe người ta so sánh!', 'The labels are right. Now hear people compare!'),
    rounds: [
      { said: V('Đúng! Ngã y hệt là 同样. Thêm lượt nữa.', 'Right! The very same fall is 同样. Once more.'), stands: [
        { hz: '相同', under: thing('wwhobby', .9), no: V('Cùng thả diều: 相同 đúng rồi.', 'Both fly kites: 相同 is right.'), words: ['相同'] },
        { hz: '粗心', under: thing('wwsame', .9), lies: true, truth: '同样', words: ['粗心', '同样'] },
        { hz: '相反', under: thing('wwopposite', .9), no: V('Chỉ hai phía ngược: 相反 đúng rồi.', 'Pointing two ways: 相反 is right.'), words: ['相反'] },
      ] },
      { said: V('Đúng! Năm ngoái so năm nay là 相比. Lượt cuối.', 'Right! Last year against this year is 相比. Last one.'), stands: [
        { hz: '同样', under: thing('wwsame', .9), no: V('Cùng một cú ngã: 同样 đúng rồi.', 'The same fall: 同样 is right.'), words: ['同样'] },
        { hz: '重点', under: thing('wwweather', .9), lies: true, truth: '相比', words: ['重点', '相比'] },
        { hz: '相同', under: thing('wwhobby', .9), no: V('Cùng sở thích: 相同 đúng rồi.', 'The same hobby: 相同 is right.'), words: ['相同'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '工资', under: thing('wwopposite', .9), lies: true, truth: '相反', words: ['工资', '相反'] },
        { hz: '相比', under: thing('wwweather', .9), no: V('Đặt hai năm cạnh nhau: 相比 đúng rồi.', 'Two years side by side: 相比 is right.'), words: ['相比'] },
        { hz: '相同', under: thing('wwhobby', .9), no: V('Cùng thả diều: 相同 đúng rồi.', 'Both fly kites: 相同 is right.'), words: ['相同'] },
      ] },
    ],
  })),
  rv_s99a_hear1: gate(heard(DAY, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s99a_ink1', name: () => DAY, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác giao hàng kể từng chuyện so sánh. Nghe rồi tới đúng hình!', 'The day courier tells of one comparison at a time. Listen, and go to the right picture!'),
    after: V('Giống nhau, ngược nhau, so với nhau: phân biệt được cả.', 'Same, opposite, compared: you can tell them apart.'),
  }))),
  rv_s99a_ink1: gate(mend({
    who: 'tripitaka', words: ['同样', '相同', '相反', '相比'], trace: true, hide: true, next: 'rv_s99a_teach2',
    get only() { return { 样: PARTS.样 }; },
    holes: [
      { hz: '同样', at: 1, caption: V('như nhau', 'alike'), line: '同样' },
      { hz: '相同', at: 1, caption: V('giống nhau', 'identical'), line: '相同' },
      { hz: '相反', at: 1, caption: V('trái ngược', 'opposite'), line: '相反' },
      { hz: '相比', at: 1, caption: V('so với', 'compared with'), line: '相比' },
    ],
    say: i => [V('Nước mưa làm nhòe sổ đo! “NHƯ NHAU”: chữ cuối, 样.', 'Rain has smudged the log! “ALIKE”: the last character, 样.'), V('“GIỐNG NHAU”: chữ cuối, 同.', '“IDENTICAL”: the last character, 同.'), V('“TRÁI NGƯỢC”: chữ cuối, 反.', '“OPPOSITE”: the last character, 反.'), V('“SO VỚI”: chữ cuối, 比.', '“COMPARED WITH”: the last character, 比.')][i],
    after: V('Sổ đo đọc được rồi. Còn phần hay dở.', 'The log can be read. The good and bad sides are left.'),
  })),
  rv_s99a_teach2: gate(teach({
    who: 'tripitaka', next: 'rv_s99a_read',
    list: [
      { ch: '优', word: '优点', only: PARTS.优, say: V('亻 người có sẵn. Viết 尤 bên phải: 优. 优 + 点: ƯU ĐIỂM!', '亻, a person, is there. Write 尤 on the right: 优. 优 + 点: a STRENGTH!'), does: alone('wwboth') },
      { ch: '缺', word: '缺点', only: PARTS.缺, say: V('缶 cái vò có sẵn. Viết 夬 bên phải: 缺, mẻ. 缺 + 点: NHƯỢC ĐIỂM!', '缶, a jar, is there. Write 夬 on the right: 缺, chipped. 缺 + 点: a WEAKNESS!'), does: alone('wwfault') },
      { ch: '特', word: '特点', only: PARTS.特, say: V('牛 con bò có sẵn. Viết 寺 bên phải: 特, riêng. 特 + 点: ĐẶC ĐIỂM!', '牛, an ox, is there. Write 寺 on the right: 特, special. 特 + 点: a FEATURE!'), does: alone('wwculture') },
    ],
    after: V('优点 là điểm hay, 缺点 là điểm dở, 特点 là nét riêng.', '优点 is what is good, 缺点 what is bad, 特点 what is special.'),
  })),
  rv_s99a_read: gate(readTo({
    who: 'sandy', name: V('Phiếu trên cột mốc', 'Notes on the post'), label: GO, button: HERE, words: ['优点', '缺点', '特点'], row: TRAITS, next: 'rv_s99a_hear2',
    say: V('Ba phiếu ghim ở cột mốc. Đọc từng phiếu: nó nói về hình nào?', 'Three notes pinned to the post. Read each one: which picture is it about?'),
    after: V('Ba phiếu đã vào đúng hình!', 'All three notes are where they belong!'),
    notices: [
      { line: 'rv_s99_both', words: ['优点'], need: 'both', meant: LINE_A.both, said: V('Đúng: có hay có dở! Phiếu tiếp theo.', 'Right: good and bad! Next note.') },
      { line: 'rv_s99_culture', words: ['特点'], need: 'culture', meant: LINE_A.culture, said: V('Đúng: nét riêng của phố! Còn một phiếu.', 'Right: the town’s own character! One left.') },
      { line: 'rv_s99_fault', words: ['缺点'], need: 'fault', meant: LINE_A.fault, said: V('', '') },
    ],
  })),
  rv_s99a_hear2: gate(heard(NIGHT, hearFour({
    row: TRAITS, calls: TRAIT_CALLS, next: 'rv_s99a_say', name: () => NIGHT, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Chị đưa thư đêm nói điều hay điều dở. Nghe rồi tới đúng hình!', 'The night courier speaks of what is good and what is not. Listen, and go to the right picture!'),
    after: V('Nghe là biết đang khen hay đang chê!', 'You can hear whether it is praise or fault!'),
  }))),
  rv_s99a_say: gate(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['路', '同样', '开始', '优点', '快', '缺点', '慢'], whole: true, next: 'rv_s99a_ink2',
    after: V('Hai con đường được kể công bằng. Giờ chép vào sổ.', 'Both routes are told fairly. Now write it down.'), rounds: ASKS_A,
  }))),
  rv_s99a_ink2: gate(mend({
    who: 'tripitaka', words: ['优点', '缺点', '特点', '同样'], hide: true, next: 'rv_s99a_arrow',
    get only() { return { 优: PARTS.优, 缺: PARTS.缺, 特: PARTS.特, 样: PARTS.样 }; },
    holes: [
      { hz: '优点', at: 0, caption: V('ưu điểm', 'strength'), line: '优点' },
      { hz: '缺点', at: 0, caption: V('nhược điểm', 'weakness'), line: '缺点' },
      { hz: '特点', at: 0, caption: V('đặc điểm', 'feature'), line: '特点' },
      { hz: '同样', at: 1, caption: V('như nhau', 'alike'), line: '同样' },
    ],
    say: i => [V('Chép từ trí nhớ! “ƯU ĐIỂM”: chữ đầu, 优.', 'Write from memory! “STRENGTH”: the first character, 优.'), V('“NHƯỢC ĐIỂM”: chữ đầu, 缺.', '“WEAKNESS”: the first character, 缺.'), V('“ĐẶC ĐIỂM”: chữ đầu, 特.', '“FEATURE”: the first character, 特.'), V('“NHƯ NHAU”: chữ cuối, 样.', '“ALIKE”: the last character, 样.')][i],
    after: V('Sổ đã đủ. Giờ treo đúng bảng chỉ đường!', 'The log is complete. Now hang the right sign!'),
  })),
  rv_s99a_arrow: gate(boards({
    line: 'rv_s99_start', next: 'rv_s99a_pig', who: day, name: RUI, label: V('Bảng nào công bằng?', 'Which sign is fair?'), button: V('Treo bảng này', 'Hang this sign'),
    say: V('Tiểu Thụy đọc quy định: “大家要从同样的地方开始。” Treo bảng mũi tên nào đúng quy định?', 'Rui reads the rule: “大家要从同样的地方开始。” Which arrow sign follows the rule?'),
    after: V('Mũi tên giấy quay lại đúng chiều: cả hai cùng đi từ một cổng.', 'The paper arrow turns round: both now leave from one gate.'),
    boards: [
      { id: 'gate', what: 'wwgate' },
      { id: 'facing', what: 'wwfacing', no: V('Hai mũi tên đâm vào nhau từ hai đầu: đó là cách đo của Bát Giới!', 'The arrows run at each other from two ends: that is Pigsy’s way of measuring!') },
      { id: 'apart', what: 'wwapart', no: V('Hai cổng khác nhau, sao gọi là cùng một chỗ?', 'Two different gates: how is that one and the same place?') },
    ],
  })),
  rv_s99a_pig: gate(readable(lies({
    words: ['相比', '相同', '缺点', '特点'], next: 'rv_s99a_end',
    say: V('Bát Giới đọc chú thích dưới từng hình. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads the caption under each picture. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đòi thêm huy chương cho chính mình.', 'Pigsy asks for one more medal, for himself.'),
    rounds: [
      { line: lineOf('rv_s99_compare'), honest: false, words: ['相比'], no: V('Đây là hai người cùng trượt chân, đâu có năm ngoái năm nay!', 'Two people slipping, and no last year or this year!'), scene: () => show('wwsame', 1.4, .1, .95) },
      { line: lineOf('rv_s99_hobby'), honest: true, words: ['相同'], no: V('Hai người cùng thả diều: 相同的爱好 đúng!', 'Both fly kites: 相同的爱好 is true!'), scene: () => show('wwhobby', 1.4, .1, .95) },
      { line: lineOf('rv_s99_fault'), honest: true, words: ['缺点'], no: V('Tẩy dấu sai rồi đánh dấu đúng: 学会改正 đúng!', 'The cross is rubbed out and ticked: 学会改正 is true!'), scene: () => show('wwfault', 1.4, .1, .95) },
      { line: lineOf('rv_s99_culture'), honest: false, words: ['特点'], no: V('Đây là tuyết và nắng, không phải phố có tháp và đèn!', 'That is snow and sun, not a town with a tower and lanterns!'), scene: () => show('wwweather', 1.4, .1, .95) },
    ],
  }))),
  rv_s99a_end: gate({
    who: 'wukong', read: true, apart: true, next: 'rv_s99b_intro', watch: () => ROOM, card: () => wonCard(RACE_A, g),
    enter: () => { show('wwgate', -2.9, -3.2, .95); day(-1, -2.6, { r: .2, mood: 'cheer' }); rui(1, -2.6, { r: -.1 }); night(3, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, 1.4); tomorrow(...RACE_A); sfx.win(); later(.6, () => speak(lineOf('rv_s99_aligned'))); },
    say: V('两条路从同样的地方开始了: giờ so mới công bằng. Nghỉ ở đây hay đi tiếp?', '两条路从同样的地方开始了: now the race is fair. Rest here, or go on?'),
  }),
};

// ---- Chapter 99B: A little farther --------------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  method: one(0, 'wwmethod', 'Người này gấp thư, người kia gật đầu khen: 做法很对.', 'One folds a letter and the other nods: 做法很对.', .9),
  pay: one(1, 'wwpay', 'Ở quầy hàng: tiền xu, thẻ, điện thoại: 付款方式.', 'At a stall: coins, a card, a phone: 付款方式.', .9),
  meet: one(2, 'wwmeet', 'Hai người bất ngờ gặp nhau ở quán: 真巧.', 'Two meet by surprise at a noodle shop: 真巧.', .9),
  reveal: one(3, 'wwreveal', 'Người bỏ mũ ra, người kia mới nhận ra: 原来是你.', 'A hat comes off and the other knows them: 原来是你.', .9),
};
const LINE_B = {
  method: V('我觉得你的做法很对: CÁCH LÀM của bạn đúng.', '我觉得你的做法很对: your WAY of doing it is right.'),
  pay: V('请问这里支持哪种付款方式: HÌNH THỨC thanh toán.', '请问这里支持哪种付款方式: payment METHODS.'),
  meet: V('真巧，你也在这里吃饭: TRÙNG HỢP thật.', '真巧，你也在这里吃饭: what a COINCIDENCE.'),
  reveal: V('原来是你啊: HÓA RA là bạn.', '原来是你啊: SO IT IS you.'),
  park: V('天气这么好，我们不如去公园散步: CHI BẰNG đi dạo.', '天气这么好，我们不如去公园散步: WHY NOT walk in the park.'),
  hold: V('请稍等一下，我马上就来: đợi MỘT CHÚT.', '请稍等一下，我马上就来: wait a MOMENT.'),
  shoes: V('这双鞋稍微有点儿小: HƠI chật.', '这双鞋稍微有点儿小: a LITTLE small.'),
};
const CALLS_B: Call[] = [
  { need: 'pay', words: ['方式'], short: 'rv_s99_pay', full: 'rv_s99_pay_not', meant: LINE_B.pay },
  { need: 'method', words: ['做法'], short: 'rv_s99_method', full: 'rv_s99_method_not', meant: LINE_B.method },
  { need: 'reveal', words: ['原来'], short: 'rv_s99_itsyou', full: 'rv_s99_itsyou_not', meant: LINE_B.reveal },
  { need: 'meet', words: ['巧'], short: 'rv_s99_coincidence', full: 'rv_s99_coincidence_not', meant: LINE_B.meet },
];
const PACE: Row = {
  hold: one(0, 'wwhold', 'Người giơ tay, đồng hồ cát chảy: 请稍等.', 'A raised hand and an hourglass: 请稍等.', .9),
  spare: spare(1),
  shoes: one(2, 'wwshoes', 'Đôi giày chật, gót chân thò ra: 稍微有点儿小.', 'Shoes a size too small: 稍微有点儿小.', .9),
  park: one(3, 'wwpark', 'Công viên đầy nắng, hai người đi dạo: 不如去散步.', 'Two stroll in a sunny park: 不如去散步.', .9),
};
const PACE_CALLS: Call[] = [
  { need: 'shoes', words: ['稍微'], short: 'rv_s99_shoes', full: 'rv_s99_shoes_not', meant: LINE_B.shoes },
  { need: 'park', words: ['不如'], short: 'rv_s99_park', full: 'rv_s99_park_not', meant: LINE_B.park },
  { need: 'hold', words: ['稍'], short: 'rv_s99_wait', full: 'rv_s99_wait_not', meant: LINE_B.hold },
];

let turnB = 0;
const askB = (): void => { day(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show('wwlesson', 3.6, -.3, .7); };
const doB = acts(day, () => turnB, ['wwthink', 'wwhold', 'wwroads']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['我觉得', '我吃了'], ['他的做法', '他的帽子'], ['很好', '很甜']], want: ['我觉得', '他的做法', '很好'], about: ['觉得', '做法', '好'], line: lineOf('rv_s99_ask_think'), does: actB,
    say: V('Kể cách của ông cụ ngày xưa. Nói: TÔI THẤY CÁCH LÀM CỦA ÔNG ẤY RẤT HAY.', 'Tell of the old man’s way. Say: I THINK HIS WAY OF DOING IT IS GOOD.'), said: V('Đúng! Chị đưa thư đêm mỉm cười. Câu tiếp theo.', 'Right! The night courier smiles. Next.'),
    gag: got => told(got.join(''), `${{ 我觉得: 'Tôi thấy', 我吃了: 'Tôi đã ăn' }[got[0]]} ${{ 他的做法: 'cách làm của ông ấy', 他的帽子: 'cái mũ của ông ấy' }[got[1]]} ${{ 很好: 'rất hay', 很甜: 'rất ngọt' }[got[2]]}.`, `${{ 我觉得: 'I think', 我吃了: 'I ate' }[got[0]]} ${{ 他的做法: 'his way of doing it', 他的帽子: 'his hat' }[got[1]]} ${{ 很好: 'is good', 很甜: 'is sweet' }[got[2]]}.`, [
      V('Bát Giới xin ăn luôn cách làm! TÔI THẤY là 我觉得.', 'Pigsy asks to eat the method! I THINK is 我觉得.'), V('Ông cụ bỏ mũ ra khoe mũ mới. CÁCH LÀM là 做法.', 'The old man doffs his new hat to show it off. THE WAY is 做法.'), V('Kiến bu quanh vì “ngọt”. HAY là 好.', 'Ants gather round something “sweet”. GOOD is 好.')], got, ['我觉得', '他的做法', '很好']) },
  { slots: [['请', '别'], ['稍', '稍微', '一直'], ['等一下', '睡一下']], want: ['请', '稍微', '等一下'], about: ['请', '稍微', '等'], same: { 稍: '稍微' }, line: lineOf('rv_s99_ask_wait'), does: actB,
    say: V('Bác giao hàng đang cân thư. Nói: XIN ĐỢI MỘT CHÚT.', 'The day courier is weighing letters. Say: PLEASE WAIT A MOMENT.'), said: V('Đúng! 稍 hay 稍微 đều được. Câu cuối.', 'Right! 稍 and 稍微 are both fine. The last one.'),
    gag: got => told(got.join(''), `${{ 请: 'Xin', 别: 'Đừng' }[got[0]]} ${{ 稍: 'hơi', 稍微: 'hơi', 一直: 'mãi mãi' }[got[1]]} ${{ 等一下: 'đợi', 睡一下: 'ngủ' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 等一下: 'wait', 睡一下: 'sleep' }[got[2]]} ${{ 稍: 'a little', 稍微: 'a little', 一直: 'forever' }[got[1]]}.`, [
      V('“Đừng” đợi! Bác giao hàng xách thư đi luôn. XIN là 请.', '“Don’t” wait! Off goes the courier with the post. PLEASE is 请.'), V('Đợi mãi mãi: rêu mọc đầy giày. MỘT CHÚT là 稍微.', 'Waiting forever: moss grows on the shoes. A LITTLE is 稍微.'), V('Cả ba gục đầu ngủ gật bên cầu. ĐỢI là 等.', 'All three nod off by the bridge. TO WAIT is 等.')], got.map(w => w === '稍' ? '稍微' : w), ['请', '稍微', '等一下']) },
  { slots: [['走小路', '喝小路'], ['不如', '是'], ['走大路快', '走大路慢']], want: ['走小路', '不如', '走大路快'], about: ['走', '不如', '快'], line: lineOf('rv_s99_ask_road'), does: actB,
    say: V('So hai đường. Nói: ĐI ĐƯỜNG NHỎ KHÔNG NHANH BẰNG ĐI ĐƯỜNG LỚN.', 'Compare the two. Say: THE BACK LANE IS NOT AS QUICK AS THE MAIN ROAD.'),
    gag: got => told(got.join(''), `${{ 走小路: 'Đi đường nhỏ', 喝小路: 'Uống đường nhỏ' }[got[0]]} ${{ 不如: 'không bằng', 是: 'là' }[got[1]]} ${{ 走大路快: 'đi đường lớn nhanh', 走大路慢: 'đi đường lớn chậm' }[got[2]]}.`, `${{ 走小路: 'Taking the back lane', 喝小路: 'Drinking the back lane' }[got[0]]} ${{ 不如: 'is not as good as', 是: 'is' }[got[1]]} ${{ 走大路快: 'the quick main road', 走大路慢: 'the slow main road' }[got[2]]}.`, [
      V('Bát Giới ngửa cổ uống con đường. ĐI là 走.', 'Pigsy tips his head back to drink the lane. TO GO is 走.'), V('“Đường nhỏ là đường lớn”? Ai cũng gãi đầu. KHÔNG BẰNG là 不如.', '“The back lane is the main road”? Everyone scratches their head. NOT AS GOOD AS is 不如.'), V('Đường lớn mà chậm thì ai đi? NHANH là 快.', 'Who would take a slow main road? QUICK is 快.')], got, ['走小路', '不如', '走大路快']) },
];

/** Lines with a word gone: either form of “a little” fits the first. */
const BLANKS_B: Scene[] = [
  { strip: 'wwhold', start: '请□等一下，我马上就来。', want: '稍', also: ['稍微'], signs: ['稍', '不如', '稍微'], line: 'rv_s99_wait', words: ['稍'], about: V('Người xin đợi một lát.', 'Somebody asks you to wait a moment.'), said: V('Đúng: 稍 hay 稍微 đều được. Câu tiếp theo.', 'Right: 稍 and 稍微 both fit. Next one.'),
    oops: { 不如: ['wwpark', V('不如 là “chi bằng”, dùng để đề nghị. Xin đợi một chút thì là 稍!', '不如 means “why not”, a suggestion. A short wait is 稍!')] } },
  { strip: 'wwshoes', start: '这双鞋□有点儿小。', want: '稍微', signs: ['做法', '稍微', '方式'], line: 'rv_s99_shoes', words: ['稍微'], about: V('Đôi giày chỉ hơi chật.', 'The shoes are only a little small.'), said: V('Đúng: 稍微有点儿小. Câu cuối.', 'Right: 稍微有点儿小. Last one.'),
    oops: { 做法: ['wwmethod', V('做法 là cách làm, là danh từ: không đứng trước 有点儿小 được.', '做法 is a way of doing, a noun: it cannot stand before 有点儿小.')], 方式: ['wwpay', V('方式 là hình thức. Giày thì “hơi” chật: 稍微!', '方式 is a manner. Shoes are “a little” small: 稍微!')] } },
  { strip: 'wwpark', start: '天气这么好，我们□去公园散步。', want: '不如', signs: ['方式', '做法', '不如'], line: 'rv_s99_park', words: ['不如'], about: V('Trời đẹp, rủ nhau đi dạo.', 'A fine day, and a suggestion to walk.'), said: V('', ''),
    oops: { 方式: ['wwpay', V('方式 là hình thức thanh toán đấy, không rủ đi dạo được. Chọn 不如!', '方式 is a manner of paying, not an invitation. Take 不如!')], 做法: ['wwmethod', V('做法 là cách làm. Rủ đi dạo thì nói 我们不如…', '做法 is a way of doing. To suggest a walk, say 我们不如…')] } },
];

const TWO: Record<string, Step> = {
  rv_s99b_intro: bank(halves(tell({
    who: 'villager', name: () => NIGHT, line: () => 'rv_s99_oldway', next: 'rv_s99b_teach1', watch: ROOM,
    enter: () => { fresh(); show('wwlesson', -2.9, -3.2, .95); night(-1, -2.6, { r: .2, mood: 'wave' }); day(1.4, -2.7, { r: -.3 }); rui(3.2, -2.7, { r: -.4 }); place(4.9, 1.4); },
    text: () => V('Chị đưa thư đêm kể: ngày xưa có cụ già đi đường đèn, lối đi và cách làm của cụ bây giờ chẳng ai còn nhớ. Hãy dựng lại từ lời kể.', 'The night courier says an old man once walked the lamp way, and nobody remembers how he did it. Rebuild it from what she saw.'),
  }))),
  rv_s99b_teach1: bank(teach({
    who: 'sandy', next: 'rv_s99b_signs',
    list: [
      { ch: '做', word: '做法', only: PARTS.做, say: V('故 có sẵn. Viết 亻 bên trái: 做, làm. 做 + 法: CÁCH LÀM!', '故 is there. Write 亻 on the left: 做, to do. 做 + 法: the WAY of doing it!'), does: alone('wwmethod') },
      { ch: '式', word: '方式', only: PARTS.式, say: V('弋 có sẵn. Viết 工 ở giữa: 式, kiểu. 方 + 式: HÌNH THỨC!', '弋 is there. Write 工 inside: 式, a pattern. 方 + 式: a METHOD!'), does: alone('wwpay') },
      { ch: '巧', word: '巧', only: PARTS.巧, say: V('工 có sẵn. Viết 丂 bên phải: 巧, khéo, mà cũng là trùng hợp!', '工 is there. Write 丂 on the right: 巧, clever, and also a COINCIDENCE!'), does: alone('wwmeet') },
      { ch: '原', word: '原来', only: PARTS.原, say: V('厂 vách đá có sẵn. Viết phần bên trong: 原. 原 + 来: HÓA RA!', '厂, a cliff, is there. Write what stands under it: 原. 原 + 来: SO THAT IS IT!'), does: alone('wwreveal') },
    ],
    after: V('做法 và 方式 là cách thức, 巧 là trùng hợp, 原来 là hóa ra.', '做法 and 方式 are ways, 巧 is a coincidence, 原来 is “so that is it”.'),
  })),
  rv_s99b_signs: bank(impostor({
    who: 'sandy', words: ['做法', '方式', '巧', '原来', '工资', '粗心', '重点'], next: 'rv_s99b_hear1',
    say: V('Gió bến sông thổi lẫn nhãn, mỗi lượt một tấm sai. Cái nào?', 'The river wind muddles the labels, one wrong each time. Which one?'),
    after: V('Nhãn đúng hết. Giờ nghe lời kể!', 'The labels are right. Now hear the story!'),
    rounds: [
      { said: V('Đúng! Bất ngờ gặp nhau là 巧. Thêm lượt nữa.', 'Right! Meeting by chance is 巧. Once more.'), stands: [
        { hz: '做法', under: thing('wwmethod', .9), no: V('Cách gấp thư được khen: 做法 đúng rồi.', 'A way of folding that is praised: 做法 is right.'), words: ['做法'] },
        { hz: '方式', under: thing('wwpay', .9), no: V('Ba cách trả tiền: 方式 đúng rồi.', 'Three ways to pay: 方式 is right.'), words: ['方式'] },
        { hz: '重点', under: thing('wwmeet', .9), lies: true, truth: '巧', words: ['重点', '巧'] },
      ] },
      { said: V('Đúng! Bỏ mũ mới nhận ra là 原来. Lượt cuối.', 'Right! Knowing them once the hat is off is 原来. Last one.'), stands: [
        { hz: '粗心', under: thing('wwreveal', .9), lies: true, truth: '原来', words: ['粗心', '原来'] },
        { hz: '巧', under: thing('wwmeet', .9), no: V('Gặp nhau bất ngờ ở quán: 巧 đúng rồi.', 'A surprise meeting: 巧 is right.'), words: ['巧'] },
        { hz: '做法', under: thing('wwmethod', .9), no: V('Cách gấp thư: 做法 đúng rồi.', 'A way of folding: 做法 is right.'), words: ['做法'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '原来', under: thing('wwreveal', .9), no: V('Bỏ mũ ra mới hiểu: 原来 đúng rồi.', 'The hat off and all is clear: 原来 is right.'), words: ['原来'] },
        { hz: '工资', under: thing('wwpay', .9), lies: true, truth: '方式', words: ['工资', '方式'] },
        { hz: '巧', under: thing('wwmeet', .9), no: V('Trùng hợp ở quán: 巧 đúng rồi.', 'A coincidence at the shop: 巧 is right.'), words: ['巧'] },
      ] },
    ],
  })),
  rv_s99b_hear1: bank(heard(NIGHT, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s99b_ink1', name: () => NIGHT, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Chị đưa thư đêm kể những gì chị thấy. Nghe rồi tới đúng hình!', 'The night courier tells what she saw. Listen, and go to the right picture!'),
    after: V('Chuyện cũ ghép lại được một nửa rồi.', 'Half of the old story is back together.'),
  }))),
  rv_s99b_ink1: bank(mend({
    who: 'tripitaka', words: ['做法', '方式', '巧', '原来'], trace: true, hide: true, next: 'rv_s99b_teach2',
    get only() { return { 做: PARTS.做, 式: PARTS.式, 巧: PARTS.巧, 原: PARTS.原 }; },
    holes: [
      { hz: '做法', at: 0, caption: V('cách làm', 'way of doing'), line: '做法' },
      { hz: '方式', at: 1, caption: V('hình thức', 'method'), line: '方式' },
      { hz: '巧', at: 0, caption: V('trùng hợp', 'coincidence'), line: '巧' },
      { hz: '原来', at: 0, caption: V('hóa ra', 'so that is it'), line: '原来' },
    ],
    say: i => [V('Cuốn sổ cũ bị ố! “CÁCH LÀM”: chữ đầu, 做.', 'The old book is stained! “WAY OF DOING”: the first character, 做.'), V('“HÌNH THỨC”: chữ cuối, 式.', '“METHOD”: the last character, 式.'), V('“TRÙNG HỢP”: 巧.', '“COINCIDENCE”: 巧.'), V('“HÓA RA”: chữ đầu, 原.', '“SO THAT IS IT”: the first character, 原.')][i],
    after: V('Trang sổ đọc được rồi. Còn nửa sau.', 'The page can be read. The second half is left.'),
  })),
  rv_s99b_teach2: bank(teach({
    who: 'tripitaka', next: 'rv_s99b_read',
    list: [
      { ch: '如', word: '不如', only: PARTS.如, say: V('女 có sẵn. Viết 口 bên phải: 如. 不 + 如: CHI BẰNG, không bằng!', '女 is there. Write 口 on the right: 如. 不 + 如: NOT AS GOOD AS, or why not!'), does: alone('wwpark') },
      { ch: '稍', word: '稍', only: PARTS.稍, say: V('禾 lúa có sẵn. Viết 肖 bên phải: 稍, một chút!', '禾, grain, is there. Write 肖 on the right: 稍, a little!'), does: alone('wwhold') },
      { ch: '微', word: '稍微', only: PARTS.微, say: V('Viết 攵 bên phải: 微, nhỏ xíu. 稍 + 微: HƠI HƠI!', 'Write 攵 on the right: 微, tiny. 稍 + 微: SLIGHTLY!'), does: alone('wwshoes') },
    ],
    after: V('不如 là “chi bằng”, 稍 và 稍微 là “hơi, một chút”.', '不如 suggests something better; 稍 and 稍微 mean “a little”.'),
  })),
  rv_s99b_read: bank(readTo({
    who: 'sandy', name: V('Tờ ghi của cụ', 'The old man’s notes'), label: GO, button: HERE, words: ['不如', '稍', '稍微'], row: PACE, next: 'rv_s99b_hear2',
    say: V('Ba tờ ghi của cụ để lại. Đọc từng tờ: nó nói về hình nào?', 'Three slips the old man left. Read each one: which picture is it about?'),
    after: V('Ba tờ đã ghép đúng!', 'All three slips are matched!'),
    notices: [
      { line: 'rv_s99_wait', words: ['稍'], need: 'hold', meant: LINE_B.hold, said: V('Đúng: đợi một lát! Tờ tiếp theo.', 'Right: wait a moment! Next slip.') },
      { line: 'rv_s99_park', words: ['不如'], need: 'park', meant: LINE_B.park, said: V('Đúng: chi bằng đi dạo! Còn một tờ.', 'Right: why not take a walk! One left.') },
      { line: 'rv_s99_shoes', words: ['稍微'], need: 'shoes', meant: LINE_B.shoes, said: V('', '') },
    ],
  })),
  rv_s99b_hear2: bank(heard(DAY, hearFour({
    row: PACE, calls: PACE_CALLS, next: 'rv_s99b_say', name: () => DAY, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác giao hàng đọc to những tờ ghi. Nghe rồi tới đúng hình!', 'The day courier reads the slips aloud. Listen, and go to the right picture!'),
    after: V('Nghe “một chút” là hiểu ngay.', 'You catch “a little” by ear.'),
  }))),
  rv_s99b_say: bank(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['觉得', '做法', '好', '请', '稍微', '等', '走', '不如', '快'], whole: true, next: 'rv_s99b_ink2',
    after: V('Ba câu trả lời đúng ý cụ.', 'Three answers, just as the old man would have said.'), rounds: ASKS_B,
  }))),
  rv_s99b_ink2: bank(mend({
    who: 'tripitaka', words: ['不如', '稍', '稍微', '原来'], hide: true, next: 'rv_s99b_blank',
    get only() { return { 如: PARTS.如, 稍: PARTS.稍, 微: PARTS.微, 原: PARTS.原 }; },
    holes: [
      { hz: '不如', at: 1, caption: V('chi bằng', 'why not'), line: '不如' },
      { hz: '稍', at: 0, caption: V('một chút', 'a moment'), line: '稍' },
      { hz: '稍微', at: 1, caption: V('hơi', 'slightly'), line: '稍微' },
      { hz: '原来', at: 0, caption: V('hóa ra', 'so that is it'), line: '原来' },
    ],
    say: i => [V('Chép từ trí nhớ! “CHI BẰNG”: chữ cuối, 如.', 'Write from memory! “WHY NOT”: the last character, 如.'), V('“MỘT CHÚT”: 稍.', '“A MOMENT”: 稍.'), V('“HƠI”: chữ cuối, 微.', '“SLIGHTLY”: the last character, 微.'), V('“HÓA RA”: chữ đầu, 原.', '“SO THAT IS IT”: the first character, 原.')][i],
    after: V('Chữ của cụ hiện lại. Giờ điền chỗ trống!', 'The old man’s writing is back. Now fill the gaps!'),
  })),
  rv_s99b_blank: bank(finishing(BLANKS_B, {
    who: 'villager', name: () => NIGHT, label: V('Điền chỗ trống', 'Fill the gap'), words: ['稍', '稍微', '不如'], next: 'rv_s99b_mark', after: V('Mấy câu của cụ đã liền mạch.', 'The old man’s lines run on again.'),
    ask: V('Tờ ghi bị thủng một chữ. Chọn chữ vá vào!', 'A word is torn out of each slip. Choose the word that fills it!'),
  })),
  rv_s99b_mark: bank(boards({
    line: 'rv_s99_mark', next: 'rv_s99b_pig', who: night, name: NIGHT, label: V('Đặt biển chỗ nào?', 'Where does the sign go?'), button: V('Đặt thế này', 'Put it so'),
    say: V('Chị đưa thư đêm nhớ: “请把门口的牌子稍微往前放一点儿。” Cái hình mờ là chỗ cũ. Đặt biển thế nào?', 'The night courier remembers: “请把门口的牌子稍微往前放一点儿。” The faint flag is where it was. Where does it go?'),
    after: V('Nhích một chút, không hơn: đúng như cụ để.', 'Moved a little and no more: just as the old man left it.'),
    boards: [
      { id: 'far', what: 'wwmarkfar', no: V('Biển bay ngược tít về đầu đường! “稍微往前” là nhích lên chút thôi.', 'The sign flies all the way back! “稍微往前” means just a little forward.') },
      { id: 'stay', what: 'wwmarkstay', no: V('Biển đứng nguyên chỗ cũ. Cụ bảo 往前放 cơ mà.', 'The sign has not moved. He said to put it 往前.') },
      { id: 'little', what: 'wwmarklittle' },
    ],
  })),
  rv_s99b_pig: bank(readable(lies({
    words: ['做法', '稍微', '方式', '原来'], next: 'rv_s99b_end',
    say: V('Bát Giới đọc sổ hộ. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads the book for them. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới hỏi trong sổ có chỗ nào nói tới bánh bao không. Không.', 'Pigsy asks whether the book mentions buns. It does not.'),
    rounds: [
      { line: lineOf('rv_s99_method'), honest: true, words: ['做法'], no: V('Người gấp thư được gật đầu khen: 做法很对 đúng!', 'The folder gets a nod: 做法很对 is true!'), scene: () => show('wwmethod', 1.4, .1, .95) },
      { line: lineOf('rv_s99_shoes'), honest: false, words: ['稍微'], no: V('Hai người đi dạo trong công viên, chẳng có đôi giày chật nào!', 'Two stroll in a park, and no tight shoes anywhere!'), scene: () => show('wwpark', 1.4, .1, .95) },
      { line: lineOf('rv_s99_pay'), honest: false, words: ['方式'], no: V('Đây là hai người gặp nhau ở quán, chẳng ai trả tiền!', 'Two meet in a shop, and nobody is paying!'), scene: () => show('wwmeet', 1.4, .1, .95) },
      { line: lineOf('rv_s99_itsyou'), honest: true, words: ['原来'], no: V('Mũ đã bỏ ra: 原来是你啊 đúng!', 'The hat is off: 原来是你啊 is true!'), scene: () => show('wwreveal', 1.4, .1, .95) },
    ],
  }))),
  rv_s99b_end: bank({
    who: 'wukong', read: true, apart: true, next: 'rv_s99c_intro', watch: () => ROOM, card: () => wonCard(RACE_B, g),
    enter: () => { show('wwmarklittle', -2.9, -3.2, .95); night(-1, -2.6, { r: .2, mood: 'cheer' }); day(1.4, -2.7, { r: -.3, mood: 'cheer' }); rui(3.2, -2.7, { r: -.4 }); place(4.9, 1.4); tomorrow(...RACE_B); sfx.win(); later(.6, () => speak(lineOf('rv_s99_detour'))); },
    say: V('这条路稍微远一点儿: đường đèn xa hơn một chút, và giờ đã đo đúng. Nghỉ ở đây hay đi tiếp?', '这条路稍微远一点儿: the lamp way is a little longer, and now measured. Rest here, or go on?'),
  }),
};

// ---- Chapter 99C: Exactly right -----------------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  agree: one(0, 'wwagree', 'Hai người bắt tay, đầy dấu tích: 完全同意.', 'A handshake under a row of ticks: 完全同意.', .9),
  check: one(1, 'wwcheck', 'Kính lúp soi từng dòng bài: 仔细检查.', 'A glass over every line of the paper: 仔细检查.', .9),
  intime: one(2, 'wwintime', 'Vừa bước vào đã thấy cơm dọn ra: 来得正好.', 'In at the door as dinner is served: 来得正好.', .9),
  spare: spare(3),
};
const LINE_C = {
  agree: V('我完全同意你的看法: HOÀN TOÀN đồng ý.', '我完全同意你的看法: I COMPLETELY agree.'),
  check: V('请仔细检查你的答案: kiểm tra KỸ.', '请仔细检查你的答案: check CAREFULLY.'),
  intime: V('你来得正好，我们正要吃饭: đến ĐÚNG LÚC.', '你来得正好，我们正要吃饭: you came JUST in time.'),
  answer: V('请写出这个问题的正确答案: đáp án ĐÚNG.', '请写出这个问题的正确答案: the CORRECT answer.'),
  learn: V('这本书很好，我从中学到了很多: học TỪ TRONG ĐÓ.', '这本书很好，我从中学到了很多: I learnt a lot FROM IT.'),
  tired: V('今天加班到现在，我实在太累了: THẬT SỰ quá mệt.', '今天加班到现在，我实在太累了: REALLY exhausted.'),
};
const CALLS_C: Call[] = [
  { need: 'check', words: ['仔细'], short: 'rv_s99_careful', full: 'rv_s99_careful_not', meant: LINE_C.check },
  { need: 'intime', words: ['正好'], short: 'rv_s99_justintime', full: 'rv_s99_justintime_not', meant: LINE_C.intime },
  { need: 'agree', words: ['完全'], short: 'rv_s99_agree', full: 'rv_s99_agree_not', meant: LINE_C.agree },
];
const RESULTS: Row = {
  tired: one(0, 'wwtired', 'Gục đầu bên bàn dưới trăng: 实在太累了.', 'Head down on the desk under the moon: 实在太累了.', .9),
  spare: spare(1),
  answer: one(2, 'wwanswer', 'Khoanh tròn đáp án 3, có dấu tích: 正确答案.', 'Answer 3 circled with a tick: 正确答案.', .9),
  learn: one(3, 'wwlearn', 'Cuốn sách mở, bóng đèn sáng lên: 从中学到了很多.', 'An open book and a lit bulb: 从中学到了很多.', .9),
};
const RESULT_CALLS: Call[] = [
  { need: 'learn', words: ['从中'], short: 'rv_s99_learnt', full: 'rv_s99_learnt_not', meant: LINE_C.learn },
  { need: 'tired', words: ['实在'], short: 'rv_s99_tired', full: 'rv_s99_tired_not', meant: LINE_C.tired },
  { need: 'answer', words: ['正确'], short: 'rv_s99_answer', full: 'rv_s99_answer_not', meant: LINE_C.answer },
];

let turnC = 0;
const askC = (): void => { rui(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show('wwchecks', 3.6, -.3, .7); };
const doC = acts(rui, () => turnC, ['wwcheck', 'wwfound', 'wwatdoor']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['请', '别'], ['仔细', '马上'], ['检查这条路', '吃这条路']], want: ['请', '仔细', '检查这条路'], about: ['请', '仔细', '检查'], line: lineOf('rv_s99_ask_check'), does: actC,
    say: V('Tiểu Thụy giao việc kiểm tra. Nói: XIN KIỂM TRA KỸ CON ĐƯỜNG NÀY.', 'Rui hands out the checking. Say: PLEASE CHECK THIS ROUTE CAREFULLY.'), said: V('Đúng! Đo từng bậc một. Câu tiếp theo.', 'Right! Every step is measured. Next.'),
    gag: got => told(got.join(''), `${{ 请: 'Xin', 别: 'Đừng' }[got[0]]} ${{ 仔细: 'kỹ', 马上: 'ngay lập tức' }[got[1]]} ${{ 检查这条路: 'kiểm tra con đường này', 吃这条路: 'ăn con đường này' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 检查这条路: 'check this route', 吃这条路: 'eat this route' }[got[2]]} ${{ 仔细: 'carefully', 马上: 'at once' }[got[1]]}.`, [
      V('“Đừng” kiểm tra! Con đường gập lại như tờ giấy. XIN là 请.', '“Don’t” check! The route folds itself up like paper. PLEASE is 请.'), V('Làm vội thì sót bậc đá. KỸ là 仔细.', 'Hurry and you miss a step. CAREFULLY is 仔细.'), V('Bát Giới cắn thử con đường. KIỂM TRA là 检查.', 'Pigsy takes a bite of the route. TO CHECK is 检查.')], got, ['请', '仔细', '检查这条路']) },
  { slots: [['我们从中', '我们在天上'], ['找到了', '吃到了'], ['正确的路', '正确的鱼']], want: ['我们从中', '找到了', '正确的路'], about: ['从中', '找', '正确'], line: lineOf('rv_s99_ask_found'), does: actC,
    say: V('Kể kết quả đo. Nói: TỪ ĐÓ CHÚNG TÔI TÌM RA CON ĐƯỜNG ĐÚNG.', 'Tell what you found. Say: FROM THIS WE FOUND THE RIGHT ROUTE.'), said: V('Đúng! Hai tờ đo khớp nhau. Câu cuối.', 'Right! The two logs agree. The last one.'),
    gag: got => told(got.join(''), `${{ 我们从中: 'Từ đó chúng tôi', 我们在天上: 'Trên trời chúng tôi' }[got[0]]} ${{ 找到了: 'tìm ra', 吃到了: 'ăn được' }[got[1]]} ${{ 正确的路: 'con đường đúng', 正确的鱼: 'con cá đúng' }[got[2]]}.`, `${{ 我们从中: 'From this we', 我们在天上: 'In the sky we' }[got[0]]} ${{ 找到了: 'found', 吃到了: 'got to eat' }[got[1]]} ${{ 正确的路: 'the right route', 正确的鱼: 'the right fish' }[got[2]]}.`, [
      V('Cả nhóm cưỡi mây mà đo đường. TỪ ĐÓ là 从中.', 'They all ride clouds to measure the road. FROM IT is 从中.'), V('Bát Giới bảo đường ngon thật. TÌM RA là 找到.', 'Pigsy says the road is delicious. TO FIND is 找到.'), V('Tìm cá thì ra sông, chứ đâu phải đo đường. CON ĐƯỜNG là 路.', 'For a fish go to the river, not the road. The ROUTE is 路.')], got, ['我们从中', '找到了', '正确的路']) },
  { slots: [['这条路', '这条鱼'], ['正好', '很难'], ['到门口', '到月亮']], want: ['这条路', '正好', '到门口'], about: ['路', '正好', '门口'], line: lineOf('rv_s99_ask_door'), does: actC,
    say: V('Đường đèn đo đến đâu? Nói: CON ĐƯỜNG NÀY ĐẾN ĐÚNG NGAY CỬA.', 'Where does the lamp way end? Say: THIS ROUTE COMES EXACTLY TO THE DOOR.'),
    gag: got => told(got.join(''), `${{ 这条路: 'Con đường này', 这条鱼: 'Con cá này' }[got[0]]} ${{ 正好: 'đúng ngay', 很难: 'rất khó' }[got[1]]} ${{ 到门口: 'đến cửa', 到月亮: 'đến mặt trăng' }[got[2]]}.`, `${{ 这条路: 'This route', 这条鱼: 'This fish' }[got[0]]} ${{ 正好: 'comes exactly', 很难: 'is hard to get' }[got[1]]} ${{ 到门口: 'to the door', 到月亮: 'to the moon' }[got[2]]}.`, [
      V('Con cá đi bộ tới cửa, gõ cốc cốc. CON ĐƯỜNG là 路.', 'A fish walks up to the door and knocks. The ROUTE is 路.'), V('Đường khó thì chị đã không đi. ĐÚNG NGAY là 正好.', 'A hard route and she would not take it. EXACTLY is 正好.'), V('Đường đèn lên tận mặt trăng! CỬA là 门口.', 'The lamp way climbs to the moon! The DOOR is 门口.')], got, ['这条路', '正好', '到门口']) },
];

const BLANKS_C: Scene[] = [
  { strip: 'wwagree', start: '我□同意你的看法。', want: '完全', signs: ['正确', '完全', '缺点'], line: 'rv_s99_agree', words: ['完全'], about: V('Đồng ý hết, không trừ điểm nào.', 'Agreeing with every part of it.'), said: V('Đúng: 完全同意. Phiếu tiếp theo.', 'Right: 完全同意. Next slip.'),
    oops: { 正确: ['wwanswer', V('正确 tả câu trả lời, không đứng trước 同意. Hoàn toàn là 完全!', '正确 describes an answer and cannot go before 同意. Completely is 完全!')], 缺点: ['wwfault', V('缺点 là nhược điểm, là danh từ. Ở đây cần “hoàn toàn”: 完全.', '缺点 is a weakness, a noun. “Completely” is wanted: 完全.')] } },
  { strip: 'wwcheck', start: '请□检查你的答案。', want: '仔细', signs: ['仔细', '从中', '特点'], line: 'rv_s99_careful', words: ['仔细'], about: V('Kính lúp soi từng dòng.', 'A glass over every line.'), said: V('Đúng: 仔细检查. Phiếu tiếp theo.', 'Right: 仔细检查. Next slip.'),
    oops: { 从中: ['wwlearn', V('从中 là “từ trong đó”, cần có chữ “đó” trước. Soi kỹ là 仔细!', '从中 means “from it” and needs an “it” before it. Carefully is 仔细!')], 特点: ['wwculture', V('特点 là đặc điểm, không phải cách kiểm tra. Chọn 仔细.', '特点 is a feature, not a way of checking. Take 仔细.')] } },
  { strip: 'wwintime', start: '你来得□，我们正要吃饭。', want: '正好', also: ['巧'], signs: ['实在', '正好', '巧'], line: 'rv_s99_justintime', words: ['正好'], about: V('Vừa vào cửa thì cơm vừa dọn.', 'In at the door just as dinner is served.'), said: V('Đúng: 来得正好, hay 来得巧. Phiếu cuối.', 'Right: 来得正好, or 来得巧. Last slip.'),
    oops: { 实在: ['wwtired', V('实在 đứng trước 太累, không đứng sau 来得. Đúng lúc là 正好!', '实在 goes before 太累, not after 来得. Just in time is 正好!')] } },
  { strip: 'wwtired', start: '今天加班到现在，我□太累了。', want: '实在', signs: ['从中', '优点', '实在'], line: 'rv_s99_tired', words: ['实在'], about: V('Làm thêm tới khuya.', 'Overtime deep into the night.'), said: V('', ''),
    oops: { 从中: ['wwlearn', V('从中 là “từ trong đó”. Mệt thật sự thì nói 实在太累了.', '从中 means “from it”. Truly tired is 实在太累了.')], 优点: ['wwboth', V('优点 là ưu điểm, mệt đâu phải ưu điểm! Chọn 实在.', '优点 is a strength, and tiredness is none! Take 实在.')] } },
];

/** The same couriers, three needs: the recorded criterion chooses, and Pigsy’s medals never do. */
const HOURS: Hour[] = [
  { line: 'rv_s99_byday', dusk: .3, right: 'day', stand: ['lamp', 'day', 'gold', 'switch'], said: V('Đúng: ban ngày thì qua cầu cho nhanh. Đọc phiếu tiếp.', 'Right: by day take the bridge, for speed. Read the next slip.'),
    say: V('Phiếu ghi: “现在是白天，我们要走最快的路。” Cả hai người giao thư đều chờ. Chọn đường theo đúng điều ghi!', 'The slip says: “现在是白天，我们要走最快的路。” Both couriers wait. Choose by what is written!'),
    wrong: { lamp: V('Đường đèn chậm hơn: phiếu cần đường 最快, giờ là ban ngày.', 'The lamp way is slower: the slip asks for the 最快 one, and it is day.'), switch: V('Đổi đường giữa chừng làm chậm lại. Ban ngày cứ đường cầu.', 'Changing on the way costs time. By day, stay on the bridge.'), gold: V('Huy chương của Bát Giới đâu phải điều ghi trên phiếu!', 'Pigsy’s medal is nowhere on the slip!') } },
  { line: 'rv_s99_bynight', dusk: -.45, right: 'lamp', stand: ['switch', 'gold', 'lamp', 'day'], said: V('Đúng: tối rồi thì đường có đèn. Phiếu cuối.', 'Right: after dark, the lamp way. Last slip.'),
    say: V('Trời đã tối, vẫn hai người ấy. Phiếu ghi: “现在是晚上，我们要走有灯的路。” Chọn đường nào?', 'Night has fallen; the couriers are the same. The slip says: “现在是晚上，我们要走有灯的路。” Which way?'),
    wrong: { day: V('Đường cầu không có đèn: trong tối ai cũng không thấy lối.', 'The bridge has no lamps: in the dark nobody can see the way.'), switch: V('Trời tối hẳn rồi, chẳng còn khúc nào đi bằng ánh ngày.', 'It is fully dark: there is no daylight stretch left.'), gold: V('Vẫn không phải huy chương! Đọc chữ 灯 trên phiếu.', 'Still not the medal! Read the 灯 on the slip.') } },
  { line: 'rv_s99_bysunset', dusk: -.05, right: 'switch', stand: ['switch', 'gold', 'day', 'lamp'], said: V('', ''),
    say: V('Đi lúc còn sáng, tối mới đến. Phiếu ghi: “我们白天出发，晚上才能到，要在太阳下去以前换路。” Chọn cách nào?', 'They set out by day and arrive by night. The slip says to change routes before the sun is gone. Which plan?'),
    wrong: { day: V('Đi mãi đường cầu thì tối đến giữa đường, không có đèn!', 'Stay on the bridge and night catches them halfway, with no lamps!'), lamp: V('Đi đường bậc đá từ đầu thì chậm: lúc còn sáng nên đi đường nhanh.', 'Taking the steps all the way is slow: while it is light, take the quick one.'), gold: V('Huy chương chẳng chiếu sáng đường đâu!', 'A medal does not light the road!') } },
];

const THREE: Record<string, Step> = {
  rv_s99c_intro: evening(halves(tell({
    who: 'villager', name: () => RUI, line: () => 'rv_s99_check', next: 'rv_s99c_teach1', watch: ROOM,
    enter: () => { fresh(); show('wwchecks', -2.9, -3.2, .95); rui(-1, -2.6, { r: .2, mood: 'wave' }); day(1.2, -2.7, { r: -.2 }); night(3, -2.7, { r: -.4 }); place(4.9, 1.4); },
    text: () => V('Tiểu Thụy muốn đo lại hai lần: một trên giấy, một trên mô hình vào ban đêm. Có một đường đến tới cửa mà dừng trước khe thư.', 'Rui wants both checked twice: on paper, and on the model at night. One route reaches the door and stops short of the letter slot.'),
  }))),
  rv_s99c_teach1: evening(teach({
    who: 'sandy', next: 'rv_s99c_signs',
    list: [
      { ch: '完', word: '完全', only: PARTS.完, say: V('宀 mái nhà có sẵn. Viết 元 bên dưới: 完. 完 + 全: HOÀN TOÀN!', '宀, a roof, is there. Write 元 under it: 完. 完 + 全: COMPLETELY!'), does: alone('wwagree') },
      { ch: '仔', word: '仔细', only: PARTS.仔, say: V('亻 có sẵn. Viết 子 bên phải: 仔. 仔 + 细: KỸ LƯỠNG!', '亻 is there. Write 子 on the right: 仔. 仔 + 细: CAREFULLY!'), does: alone('wwcheck') },
      { ch: '正', word: '正好', say: V('正: ngay ngắn. 正 + 好: VỪA KHÉO!', '正 is straight and true. 正 + 好: JUST RIGHT!'), does: alone('wwintime') },
    ],
    after: V('完全 là trọn vẹn, 仔细 là kỹ, 正好 là vừa đúng.', '完全 is in full, 仔细 is with care, 正好 is just so.'),
  })),
  rv_s99c_signs: evening(impostor({
    who: 'sandy', words: ['完全', '仔细', '正好', '工资', '粗心', '重点'], next: 'rv_s99c_hear1',
    say: V('Đêm tối, Bát Giới dán nhầm nhãn vào bảng đo. Mỗi lượt một tấm sai. Cái nào?', 'In the dark Pigsy mislabels the measures, one wrong each time. Which one?'),
    after: V('Nhãn đúng hết. Giờ nghe báo cáo đo!', 'The labels are right. Now hear the measuring report!'),
    rounds: [
      { said: V('Đúng! Soi kỹ từng dòng là 仔细. Thêm lượt nữa.', 'Right! Going over every line is 仔细. Once more.'), stands: [
        { hz: '完全', under: thing('wwagree', .9), no: V('Đồng ý hết: 完全 đúng rồi.', 'Agreeing with all of it: 完全 is right.'), words: ['完全'] },
        { hz: '粗心', under: thing('wwcheck', .9), lies: true, truth: '仔细', words: ['粗心', '仔细'] },
        { hz: '正好', under: thing('wwintime', .9), no: V('Đúng bữa cơm: 正好 đúng rồi.', 'Just as dinner is served: 正好 is right.'), words: ['正好'] },
      ] },
      { said: V('Đúng! Đến vừa đúng lúc là 正好. Lượt cuối.', 'Right! Arriving just at the time is 正好. Last one.'), stands: [
        { hz: '仔细', under: thing('wwcheck', .9), no: V('Kính lúp soi: 仔细 đúng rồi.', 'A glass over the page: 仔细 is right.'), words: ['仔细'] },
        { hz: '重点', under: thing('wwintime', .9), lies: true, truth: '正好', words: ['重点', '正好'] },
        { hz: '完全', under: thing('wwagree', .9), no: V('Toàn dấu tích: 完全 đúng rồi.', 'All ticks: 完全 is right.'), words: ['完全'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '工资', under: thing('wwagree', .9), lies: true, truth: '完全', words: ['工资', '完全'] },
        { hz: '正好', under: thing('wwintime', .9), no: V('Cơm vừa dọn: 正好 đúng rồi.', 'Dinner just served: 正好 is right.'), words: ['正好'] },
        { hz: '仔细', under: thing('wwcheck', .9), no: V('Soi kỹ: 仔细 đúng rồi.', 'Looking closely: 仔细 is right.'), words: ['仔细'] },
      ] },
    ],
  })),
  rv_s99c_hear1: evening(heard(RUI, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s99c_ink1', name: () => RUI, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Thụy đọc biên bản đo. Nghe rồi tới đúng hình!', 'Rui reads the report of the check. Listen, and go to the right picture!'),
    after: V('Tiểu Thụy gật: hiểu cả.', 'Rui nods: all understood.'),
  }))),
  rv_s99c_ink1: evening(mend({
    who: 'tripitaka', words: ['完全', '仔细', '正好'], trace: true, hide: true, next: 'rv_s99c_teach2',
    get only() { return { 完: PARTS.完, 仔: PARTS.仔 }; },
    holes: [
      { hz: '完全', at: 0, caption: V('hoàn toàn', 'completely'), line: '完全' },
      { hz: '仔细', at: 0, caption: V('kỹ lưỡng', 'carefully'), line: '仔细' },
      { hz: '正好', at: 0, caption: V('vừa khéo', 'just right'), line: '正好' },
    ],
    say: i => [V('Sương đêm làm nhòe biên bản! “HOÀN TOÀN”: chữ đầu, 完.', 'Night damp has blurred the report! “COMPLETELY”: the first character, 完.'), V('“KỸ LƯỠNG”: chữ đầu, 仔.', '“CAREFULLY”: the first character, 仔.'), V('“VỪA KHÉO”: chữ đầu, 正.', '“JUST RIGHT”: the first character, 正.')][i],
    after: V('Biên bản đọc được. Còn kết luận.', 'The report can be read. The findings are left.'),
  })),
  rv_s99c_teach2: evening(teach({
    who: 'tripitaka', next: 'rv_s99c_read',
    list: [
      { ch: '确', word: '正确', only: PARTS.确, say: V('石 có sẵn. Viết 角 bên phải: 确, chắc. 正 + 确: CHÍNH XÁC!', '石 is there. Write 角 on the right: 确, firm. 正 + 确: CORRECT!'), does: alone('wwanswer') },
      { ch: '从', word: '从中', say: V('从: từ. 从 + 中: TỪ TRONG ĐÓ!', '从 is “from”. 从 + 中: FROM WITHIN IT!'), does: alone('wwlearn') },
      { ch: '实', word: '实在', only: PARTS.实, say: V('宀 mái nhà có sẵn. Viết 头 bên dưới: 实, thật. 实 + 在: THẬT SỰ!', '宀 is there. Write 头 under it: 实, real. 实 + 在: REALLY, truly!'), does: alone('wwtired') },
    ],
    after: V('正确 là đúng, 从中 là từ đó, 实在 là thật sự.', '正确 is right, 从中 is out of it, 实在 is truly.'),
  })),
  rv_s99c_read: evening(readTo({
    who: 'sandy', name: V('Kết luận để trên bàn', 'Findings on the desk'), label: GO, button: HERE, words: ['正确', '从中', '实在'], row: RESULTS, next: 'rv_s99c_hear2',
    say: V('Ba dòng kết luận. Đọc từng dòng: nó kể về hình nào?', 'Three findings. Read each one: which picture is it about?'),
    after: V('Ba dòng khớp ba hình!', 'Three findings, three pictures!'),
    notices: [
      { line: 'rv_s99_answer', words: ['正确'], need: 'answer', meant: LINE_C.answer, said: V('Đúng: đáp án chính xác! Dòng tiếp theo.', 'Right: the correct answer! Next line.') },
      { line: 'rv_s99_tired', words: ['实在'], need: 'tired', meant: LINE_C.tired, said: V('Đúng: mệt thật sự! Còn một dòng.', 'Right: truly tired! One left.') },
      { line: 'rv_s99_learnt', words: ['从中'], need: 'learn', meant: LINE_C.learn, said: V('', '') },
    ],
  })),
  rv_s99c_hear2: evening(heard(NIGHT, hearFour({
    row: RESULTS, calls: RESULT_CALLS, next: 'rv_s99c_say', name: () => NIGHT, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Chị đưa thư đêm đọc lại kết luận. Nghe rồi tới đúng hình!', 'The night courier reads the findings back. Listen, and go to the right picture!'),
    after: V('Nghe rõ cả ba kết luận.', 'All three findings heard clearly.'),
  }))),
  rv_s99c_say: evening(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['请', '仔细', '检查', '从中', '找', '正确', '路', '正好', '门口'], whole: true, next: 'rv_s99c_ink2',
    after: V('Hai lần đo đã xong. Giờ chép biên bản.', 'Both checks are done. Now write them up.'), rounds: ASKS_C,
  }))),
  rv_s99c_ink2: evening(mend({
    who: 'tripitaka', words: ['正确', '从中', '实在', '仔细'], hide: true, next: 'rv_s99c_blank',
    get only() { return { 确: PARTS.确, 实: PARTS.实, 仔: PARTS.仔 }; },
    holes: [
      { hz: '正确', at: 1, caption: V('chính xác', 'correct'), line: '正确' },
      { hz: '从中', at: 0, caption: V('từ trong đó', 'from it'), line: '从中' },
      { hz: '实在', at: 0, caption: V('thật sự', 'really'), line: '实在' },
      { hz: '仔细', at: 0, caption: V('kỹ lưỡng', 'carefully'), line: '仔细' },
    ],
    say: i => [V('Chép từ trí nhớ! “CHÍNH XÁC”: chữ cuối, 确.', 'Write from memory! “CORRECT”: the last character, 确.'), V('“TỪ TRONG ĐÓ”: chữ đầu, 从.', '“FROM IT”: the first character, 从.'), V('“THẬT SỰ”: chữ đầu, 实.', '“REALLY”: the first character, 实.'), V('“KỸ LƯỠNG”: chữ đầu, 仔.', '“CAREFULLY”: the first character, 仔.')][i],
    after: V('Biên bản đủ chữ. Giờ vá mấy câu rách!', 'The report is complete. Now mend the torn lines!'),
  })),
  rv_s99c_blank: evening(finishing(BLANKS_C, {
    who: 'villager', name: () => RUI, label: V('Điền chỗ trống', 'Fill the gap'), words: ['完全', '仔细', '正好', '实在'], next: 'rv_s99c_slot', after: V('Biên bản không còn chỗ rách.', 'No torn places are left in the report.'),
    ask: V('Gió làm rách biên bản, mỗi câu mất một chữ. Chọn chữ vá vào!', 'The wind has torn a word out of each line. Choose the word that fills it!'),
  })),
  rv_s99c_slot: evening(boards({
    line: 'rv_s99_slot', next: 'rv_s99c_light', who: night, name: RUI, label: V('Đường nào tới đích?', 'Which way finishes?'), button: V('Nhận đường này', 'Accept this one'),
    say: V('Tiểu Thụy đọc tiêu chuẩn: “走到门口还不够，信要放进邮箱里。” Bản đồ nào hoàn thành việc đưa thư?', 'Rui reads the standard: “走到门口还不够，信要放进邮箱里。” Which plan finishes the delivery?'),
    after: V('Bước cuối được thêm vào: thư đã nằm trong khe.', 'The last step is added: the letter lies in the slot.'),
    boards: [
      { id: 'door', what: 'wwslotdoor', no: V('Thư nằm trên thảm trước cửa: đến cửa thôi thì 还不够!', 'The letter lies on the mat: reaching the door is 还不够!') },
      { id: 'box', what: 'wwslotbox' },
      { id: 'window', what: 'wwslotwindow', no: V('Thư bay vào cửa sổ, không phải vào hộp thư!', 'The letter goes in at the window, not into the box!') },
    ],
  })),
  rv_s99c_light: evening(byLight({ next: 'rv_s99c_pig', after: V('Cùng hai người ấy, giờ khác thì đường khác. Đổi đường lúc hoàng hôn là tốt nhất.', 'The same two people, a different hour, a different way. Changing at sunset is best.'), hours: HOURS })),
  rv_s99c_pig: evening(readable(lies({
    words: ['实在', '完全', '仔细', '从中'], next: 'rv_s99c_end',
    say: V('Bát Giới đọc biên bản lần cuối. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads the report one last time. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đem huy chương của mình nộp lại cho cả hai.', 'Pigsy hands his medals back to both.'),
    rounds: [
      { line: lineOf('rv_s99_tired'), honest: false, words: ['实在'], no: V('Đây là đáp án khoanh tròn, chẳng ai mệt!', 'That is a circled answer, and nobody is tired!'), scene: () => show('wwanswer', 1.4, .1, .95) },
      { line: lineOf('rv_s99_agree'), honest: false, words: ['完全'], no: V('Đây là cuốn sách mở, chẳng ai bắt tay đồng ý!', 'That is an open book, and nobody is shaking hands!'), scene: () => show('wwlearn', 1.4, .1, .95) },
      { line: lineOf('rv_s99_careful'), honest: true, words: ['仔细'], no: V('Kính lúp soi từng dòng: 仔细检查 đúng!', 'The glass is over each line: 仔细检查 is true!'), scene: () => show('wwcheck', 1.4, .1, .95) },
      { line: lineOf('rv_s99_learnt'), honest: true, words: ['从中'], no: V('Sách mở, đèn sáng: 从中学到了很多 đúng!', 'A book and a lit bulb: 从中学到了很多 is true!'), scene: () => show('wwlearn', 1.4, .1, .95) },
    ],
  }))),
  rv_s99c_end: scenery('portrait', -.05)({
    who: 'wukong', read: true, apart: true, next: 'rv_s100a_intro', watch: () => ROOM, card: () => wonCard(RACE_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s99a_intro') }],
    enter: () => { show('wwreports', -2.9, -3.2, .95); day(-1, -2.6, { r: .2, mood: 'cheer' }); rui(1, -2.6, { r: -.1, mood: 'cheer' }); night(3, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, 1.4); tomorrow(...RACE_C); sfx.win(); later(.6, () => speak(lineOf('rv_s99_report'))); },
    say: V('两个办法都要带去开会: cả hai cùng đi họp làng. Chơi lại, hay nghỉ?', '两个办法都要带去开会: both go to the meeting. Play again, or rest?'),
  }),
};

onMeadow({ ...ONE, ...TWO, ...THREE }, 'rv_s99a_intro', V('Cuộc đua hai đích', 'The race with two finish lines'));
