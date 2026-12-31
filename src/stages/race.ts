// First Place, Empty Seats (design/stage-23-plan.md): Stage 23, on the sports field of the school.
// Chapter 23A finds out who is really the tallest, 23B sorts two balls and brings the finish line to the door of the bus,
// 23C runs the replay of the little girl, writes back what the captions lost, and lets her get on.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { fresh, poof } from '../play/feedback';
import { readable } from '../play/listen';
import { hour, onMeadow, place } from '../play/meadow/life';
import { tomorrow } from '../play/meadow/support';
import { later } from '../play/meadow/timers';
import { mend } from '../play/mend';
import { order as errands } from '../play/order';
import { V, g, to, type Focus, type Step } from '../play/play';
import { put, shine, show, thing } from '../play/props';
import { type Call, type Row } from '../play/rows';
import { both, halves } from '../play/text';
import { LONG, ROOM, close } from '../play/views';
import { clearCloth, type Guest } from '../world/picnic';
import { gaps, impostor, lies, teach } from './feast';
import { at, beside } from './lost';
import { itsName } from './name';
import { tell } from './picnic';
import { its } from './shop';
import { hearFour } from './stop';

/** The new words of the three chapters (20 HSK 2 entries). */
export const RACE_A = ['男孩儿', '女孩儿', '小孩儿', '高', '个子', '比', '最'];
export const RACE_B = ['球', '篮球', '打', '足球', '踢', '跑', '跑步', '快', '慢'];
export const RACE_C = ['得', '地', '笑', '着'];

const TIAN = V('Tiểu Thiên', 'Xiaotian'), YU = V('Tiểu Vũ', 'Xiaoyu'), XUE = V('Tiểu Tuyết', 'Xiaoxue');
const COACH = V('Thầy thể dục', 'The sports teacher'), COOK = V('Bác đầu bếp', 'The cook'), PIGSY = V('Bát Giới', 'Pigsy');
/** On the sports field, by day. */
const track = (s: Step): Step => { const { enter } = s; return at('track')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
const it = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, { wears: 'new', ...more });
const coach = (x: number, z: number, more: Partial<Guest> = {}): void => put('teacher', x, z, more);
/** The four children of the race: 小天, 小雨, 小明, 小雪. */
const tian = (x: number, z: number, more: Partial<Guest> = {}): void => put('tian', x, z, more), yu = (x: number, z: number, more: Partial<Guest> = {}): void => put('yu', x, z, more);
const ming = (x: number, z: number, more: Partial<Guest> = {}): void => put('di', x, z, more), xue = (x: number, z: number, more: Partial<Guest> = {}): void => put('mei', x, z, more);
const pigsy = (x: number, z: number, more: Partial<Guest> = {}): void => put('pigsy', x, z, more);
/** Three children close together. */
const three = (x: number, z = .2): void => { ming(x - .75, z); xue(x, z + .1); put('grandson', x + .75, z); };
const NEXT = V('Đúng rồi! Nghe tiếp nhé.', 'Right! Listen again.'), THIS = V('Chọn cái này', 'This one');

// ---- Chapter 23A: The wrong champion ---------------------------------------------------------------------------------------------
const KIDS: Row = {
  boy: { x: -4.2, put: x => tian(x, .2, { book: true }), is: V('Tiểu Thiên đang đọc sách. Bạn ấy đã giới thiệu: 我是男孩儿.', 'Xiaotian is reading. He told us: 我是男孩儿.') },
  girl: { x: -1.4, put: x => yu(x, .2, { drink: 'water' }), is: V('Tiểu Vũ đang uống nước. Bạn ấy đã giới thiệu: 我是女孩儿.', 'Xiaoyu is drinking water. She told us: 我是女孩儿.') },
  kids: { x: 1.4, put: x => three(x), is: V('Ở đây có ba đứa trẻ: 三个小孩儿.', 'There are three children here: 三个小孩儿.') },
  teacher: { x: 4.2, put: x => coach(x, .1, { book: true }), is: V('Thầy giáo cũng đọc sách, nhưng thầy là 老师.', 'The teacher is reading too, but he is a 老师.') },
};
const KID_CALLS: Call[] = [
  { need: 'boy', words: ['男孩儿'], short: 'sf_boy_reads', full: 'sf_boy_reads_not', meant: V('Câu vừa nghe nói 男孩儿: CẬU BÉ đang đọc sách.', 'The line said 男孩儿: the BOY is reading.') },
  { need: 'kids', words: ['小孩儿'], short: 'sf_three_kids', full: 'sf_three_kids_not', meant: V('Câu vừa nghe nói 三个小孩儿: ba ĐỨA TRẺ.', 'The line said 三个小孩儿: three CHILDREN.') },
  { need: 'girl', words: ['女孩儿'], short: 'sf_girl_drinks', full: 'sf_girl_drinks_not', meant: V('Câu vừa nghe nói 女孩儿: CÔ BÉ đang uống nước.', 'The line said 女孩儿: the GIRL is drinking water.') },
];
/** Pigsy measured them himself, so nothing here can be guessed from who the children are: only the line tells. */
const CHARTS: Row = {
  ming: { x: -4.2, put: x => show('drawn小天L小明H', x, .1, .92), is: V('Trong bức này 小明 cao hơn: 小明比小天高.', 'In this one 小明 is taller: 小明比小天高.') },
  xue: { x: -1.4, put: x => show('drawn小雪H小雨L', x, .1, .92), is: V('Trong bức này 小雪 cao, 小雨 thấp: 小雪个子很高.', 'In this one 小雪 is tall and 小雨 short: 小雪个子很高.') },
  yu: { x: 1.4, put: x => show('drawn小雪L小雨H小天M', x, .1, .92), is: V('Trong bức này 小雨 cao nhất: 小雨最高.', 'In this one 小雨 is the tallest: 小雨最高.') },
  tian: { x: 4.2, put: x => show('drawn小明L小天H', x, .1, .92), is: V('Trong bức này 小天 cao hơn: 小天比小明高.', 'In this one 小天 is taller: 小天比小明高.') },
};
const CHART_CALLS: Call[] = [
  { need: 'tian', words: ['比', '高'], short: 'sf_tian_ming', full: 'sf_tian_ming', meant: V('Câu nói 小天比小明高: 小天 đứng TRƯỚC 比, vậy 小天 cao hơn.', 'It said 小天比小明高: 小天 stands BEFORE 比, so 小天 is the taller one.') },
  { need: 'yu', words: ['最'], short: 'sf_yu_tallest', full: 'sf_yu_tallest', meant: V('Câu nói 小雨最高: 小雨 cao NHẤT.', 'It said 小雨最高: 小雨 is the TALLEST.') },
  { need: 'xue', words: ['个子'], short: 'sf_xue_build', full: 'sf_xue_build', meant: V('Câu nói 小雪个子很高: VÓC DÁNG 小雪 rất cao.', 'It said 小雪个子很高: 小雪 is of tall BUILD.') },
];

const measure = ([who, than, how]: string[], right: boolean): void => {
  clearCloth(); (who === '小天' ? tian : xue)(-.9, .2, { mood: right ? 'cheer' : 'wave' });
  if (than === '比小明') ming(.9, .2, { mood: right ? 'cheer' : '' }); else pigsy(1.1, .2, { mood: 'angry' });
  if (how === '贵') show('coins', 2.7, .1, .9); poof(right);
};
const measureGag = ([who, than, how]: string[]): Both => than === '比八戒'
  ? how === '贵' ? who === '小天' ? V('小天比八戒贵: “Tiểu Thiên ĐẮT hơn Bát Giới.” Hắn tự ái: “Ta mà rẻ thế à?”', '小天比八戒贵: “Xiaotian is more EXPENSIVE than Pigsy.” He is hurt: “Am I as cheap as that?”') : V('小雪比八戒贵: “Tiểu Tuyết đắt hơn Bát Giới.” Ở đây không ai bán ai cả!', '小雪比八戒贵: “Xiaoxue is more expensive than Pigsy.” Nobody is for sale here!')
    : who === '小天' ? V('小天比八戒高: “Tiểu Thiên cao hơn Bát Giới.” Hắn kiễng cả hai chân lên cãi. Mình đang so với 小明 cơ!', '小天比八戒高: “Xiaotian is taller than Pigsy.” He argues, on tiptoe. We are comparing with 小明!') : V('小雪比八戒高: “Tiểu Tuyết cao hơn Bát Giới.” Cô bé ngửa cổ nhìn cái bụng của hắn.', '小雪比八戒高: “Xiaoxue is taller than Pigsy.” She has to look up to see his belly.')
  : how === '贵' ? who === '小天' ? V('小天比小明贵: “Tiểu Thiên ĐẮT hơn Tiểu Minh.” Đo người, chứ có dán giá đâu! Cao là 高.', '小天比小明贵: “Xiaotian is more EXPENSIVE than Xiaoming.” We measure, we do not sell! Tall is 高.') : V('小雪比小明贵: “Tiểu Tuyết đắt hơn Tiểu Minh.” Sai cả người lẫn chữ. Hai đứa cười khúc khích.', '小雪比小明贵: “Xiaoxue is more expensive than Xiaoming.” The wrong child and the wrong word. Both of them giggle.')
  : V('小雪比小明高: “Tiểu Tuyết cao hơn Tiểu Minh.” Cô bé là người nhỏ nhất sân. Ai cao hơn thì đứng TRƯỚC 比.', '小雪比小明高: “Xiaoxue is taller than Xiaoming.” She is the smallest on the field. The taller one goes BEFORE 比.');
const askAll = ([who, , how]: string[], right: boolean): void => {
  clearCloth(); tian(-1.7, .1, { mood: right ? 'cheer' : '' }); yu(-.6, .2); ming(.5, .3); xue(1.5, .3);
  if (how === '贵') show('coins', 2.9, .3, .9); if (who === '哪儿') coach(3.3, -.4, { r: -.4, mood: 'wave' }); poof(right);
};
const askGag = ([who, most, how]: string[]): Both => who === '哪儿'
  ? most === '最' ? how === '高' ? V('哪儿最高: “CHỖ NÀO cao nhất?” Thầy chỉ lên mái trường. Mình hỏi người: 谁.', '哪儿最高: “WHERE is highest?” The teacher points at the school roof. We ask for a person: 谁.') : V('哪儿最贵: “Chỗ nào đắt nhất?” Thầy đáp: căng tin.', '哪儿最贵: “Where is it most expensive?” The canteen, says the teacher.')
    : how === '高' ? V('哪儿不高: “Chỗ nào không cao?” Thầy chỉ cái hố cát.', '哪儿不高: “Where is it not high?” The teacher points at the sandpit.') : V('哪儿不贵: “Chỗ nào không đắt?” Bát Giới rút ví ra ngay.', '哪儿不贵: “Where is it not expensive?” Pigsy already has his purse out.')
  : most === '不' ? how === '高' ? V('谁不高: “Ai KHÔNG cao?” Cả bốn đứa nhìn đi chỗ khác. Hỏi NHẤT thì dùng 最.', '谁不高: “Who is NOT tall?” All four look the other way. For MOST, use 最.') : V('谁不贵: “Ai không đắt?” Chẳng ai dám trả lời câu này.', '谁不贵: “Who is not expensive?” Nobody dares to answer that.')
  : V('谁最贵: “Ai ĐẮT nhất?” Bát Giới giơ tay: “Ta! Tính theo cân!” Mình hỏi CAO: 高.', '谁最贵: “Who is the most EXPENSIVE?” Pigsy raises his hand: “Me! By weight!” We ask who is TALL: 高.');
const present = ([who, what, how]: string[], right: boolean): void => { clearCloth(); (who === '她' ? yu : tian)(0, .3, { mood: right ? 'cheer' : 'wave' }); if (how === '很贵') show('coins', 1.9, .2, .9); if (what === '名字') show(who === '她' ? 'lamp小雨' : 'lamp小天', -2.3, .1, .8); poof(right); };
const presentGag = ([who, what, how]: string[]): Both => what === '名字'
  ? how === '很贵' ? V(`${who}名字很贵: “Tên ${who === '她' ? 'cô bé' : 'cậu bé'} rất ĐẮT.” Quỷ Nuốt Chữ gật gù: tên là món đắt nhất nó từng ăn.`, `${who}名字很贵: “${who === '她' ? 'Her' : 'His'} name is very EXPENSIVE.” The Word-Eater nods: a name is the dearest thing it ever ate.`) : V(`${who}名字很高: “Tên ${who === '她' ? 'cô bé' : 'cậu bé'} rất CAO.” Đèn tên bay tít lên trời. Vóc dáng là 个子.`, `${who}名字很高: “${who === '她' ? 'Her' : 'His'} name is very HIGH.” The name lantern floats off into the sky. Build is 个子.`)
  : how === '很贵' ? V(`${who}个子很贵: “Vóc dáng ${who === '她' ? 'cô bé' : 'cậu bé'} rất đắt.” Bà thợ may gật đầu: người cao thì tốn vải! Nhưng CAO là 高.`, `${who}个子很贵: “${who === '她' ? 'Her' : 'His'} height is expensive.” The tailor agrees: tall people need more cloth! But TALL is 高.`)
  : V('他个子很高: “CẬU ẤY rất cao.” Tiểu Thiên cảm ơn. Nhưng mình giới thiệu Tiểu Vũ, bạn gái: 她.', '他个子很高: “HE is very tall.” Xiaotian says thank you. But this is about Xiaoyu, a girl: 她.');

/** The camera sees only heads at first, and steps back after a moment. */
let shown = false;
const HEADS: Focus = { x: 0, y: 2.55, z: -2.6, d: 4.3, side: 0, yaw: 0, pitch: .04, tall: { y: 2.3, d: 6.4 } };

const ONE: Record<string, Step> = {
  xa_intro: track(halves(tell({
    who: 'villager', name: () => XUE, line: () => 'sf_where_bus', next: 'xa_tian', watch: LONG,
    enter: () => { fresh(); show('scoreboard', 1.7, -3.9, .95); xue(-.7, -2.5, { r: .1, mood: 'sad' }); it(-2.4, -2.6, { r: .5 }); place(4.8, .5); },
    text: () => V('Xe buýt chạy thi với một cô bé tới bến sau, và thắng cả một con phố. Cô bé tới nơi thì xe đi mất. Bảng điểm ghi: 第一, nhất. Bên kia: 零人, không có ai.', 'The bus raced a little girl to the next stop, and won by a whole street. When she got there it had gone. The scoreboard says 第一, first place. On the other side: 零人, nobody.'),
  }))),
  xa_tian: track(halves(tell({
    who: 'villager', name: () => TIAN, line: () => 'sf_im_tian', next: 'xa_yu', watch: close(0, 6.2),
    enter: () => { tian(-.9, -2.7, { r: .2, mood: 'wave' }); yu(.9, -2.8, { r: -.2 }); place(4.8, .5); },
    text: () => V('Trên sân trường có mấy bạn đang chờ thi chạy. Nghe từng bạn tự giới thiệu, đừng đoán qua áo quần. Bạn đang vẫy tay là 小天.', 'Some children wait for a race on the sports field. Listen to each of them, and do not guess from their clothes. The one who waves is 小天.'),
  }))),
  xa_yu: track(halves(tell({
    who: 'villager', name: () => YU, line: () => 'sf_im_yu', next: 'xa_teach1', watch: close(0, 6.2),
    enter: () => { tian(-.9, -2.7, { r: .2 }); yu(.9, -2.8, { r: -.2, mood: 'wave' }); place(4.8, .5); },
    text: () => V('Bây giờ tới 小雨. Nghe kỹ chữ đứng trước 孩儿: của 小天 là 男, còn của bạn này?', 'Now it is the turn of 小雨. Listen for what comes before 孩儿: 小天 said 男, and she?'),
  }))),
  xa_teach1: track(teach({
    who: 'sandy', next: 'xa_signs1',
    list: [
      { ch: '孩', word: '小孩儿', only: PARTS.孩, say: V('子 đứa con ở bên trái. Viết 亥 bên phải: 小孩儿, đứa trẻ!', '子, a child, on the left. Write 亥 on the right: 小孩儿, a child!'), does: () => { clearCloth(); three(0, -2); shine(); } },
      { ch: '男', word: '男孩儿', say: V('男 + 孩儿. Tiểu Thiên đã nói: 我是男孩儿, CẬU BÉ!', '男 + 孩儿. Xiaotian said it: 我是男孩儿, a BOY!'), does: () => { clearCloth(); tian(0, -2, { mood: 'wave' }); shine(); } },
      { ch: '女', word: '女孩儿', say: V('女 + 孩儿. Tiểu Vũ đã nói: 我是女孩儿, CÔ BÉ!', '女 + 孩儿. Xiaoyu said it: 我是女孩儿, a GIRL!'), does: () => { clearCloth(); yu(0, -2, { mood: 'wave' }); shine(); } },
    ],
    after: V('小孩儿 là trẻ con, 男孩儿 là cậu bé, 女孩儿 là cô bé. Chữ 儿 ở cuối chỉ uốn lưỡi thôi!', '小孩儿 is a child, 男孩儿 a boy, 女孩儿 a girl. The 儿 at the end only curls the tongue!'),
  })),
  xa_signs1: track(impostor({
    who: 'sandy', words: ['男孩儿', '女孩儿', '小孩儿'], next: 'xa_hear1',
    say: V('Ai cũng được phát một tấm biển. Nhớ lời các bạn tự giới thiệu: tấm nào phát nhầm?', 'Everybody was given a sign. Remember how they introduced themselves: which sign is wrong?'),
    after: V('Đúng người đúng biển rồi! Giờ nghe xem ai đang làm gì.', 'The right signs for the right people! Now listen to who is doing what.'),
    rounds: [
      { said: V('Đúng! Tiểu Vũ nói 我是女孩儿. Thêm lượt nữa.', 'Right! Xiaoyu said 我是女孩儿. Once more.'), stands: [
        { hz: '小孩儿', under: x => three(x), no: V('Ba đứa trẻ: 小孩儿 đúng rồi.', 'Three children: 小孩儿 is right.'), words: ['小孩儿'] },
        { hz: '男孩儿', under: (x, z) => tian(x, z), no: V('Tiểu Thiên nói 我是男孩儿: đúng rồi.', 'Xiaotian said 我是男孩儿: this is right.'), words: ['男孩儿'] },
        { hz: '男孩儿', under: (x, z) => yu(x, z), lies: true, truth: '女孩儿', words: ['男孩儿', '女孩儿'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '小孩儿', under: (x, z) => coach(x, z), lies: true, truth: '老师', words: ['小孩儿'] },
        { hz: '女孩儿', under: (x, z) => yu(x, z), no: V('Tiểu Vũ nói 我是女孩儿: đúng rồi.', 'Xiaoyu said 我是女孩儿: this is right.'), words: ['女孩儿'] },
        { hz: '男孩儿', under: (x, z) => tian(x, z), no: V('Tiểu Thiên nói 我是男孩儿: đúng rồi.', 'Xiaotian said 我是男孩儿: this is right.'), words: ['男孩儿'] },
      ] },
    ],
  })),
  xa_hear1: track(hearFour({
    row: KIDS, calls: KID_CALLS, next: 'xa_ink1', stand: () => it(0, -2.6, { mood: 'wave' }), name: () => COACH, label: V('Nghe rồi tìm đúng người', 'Listen and find them'), button: V('Chỗ này', 'Here'), next1: NEXT,
    say: V('Thầy thể dục điểm danh. Nghe xem thầy nói tới ai, rồi tới đúng chỗ!', 'The sports teacher checks who is here. Listen for whom he means, and go there!'),
    after: V('Đủ cả! Viết tên nhóm lên áo thi đấu nào.', 'All here! Now write it on their race shirts.'),
  })),
  xa_ink1: track(mend({
    who: 'tripitaka', words: ['男孩儿', '女孩儿', '小孩儿'], trace: true, hide: true, next: 'xa_stool',
    get only() { return gaps({ 孩: PARTS.孩, 男: [5, 6] }); },
    holes: [
      { hz: '男孩儿', at: [0, 1], caption: V('cậu bé', 'boy'), line: '男孩儿' },
      { hz: '女孩儿', at: 0, caption: V('cô bé', 'girl'), line: '女孩儿' },
      { hz: '小孩儿', at: [0, 2], caption: V('đứa trẻ', 'child'), line: '小孩儿' },
    ],
    say: i => [V('“Cậu bé”: con TRAI, rồi đứa TRẺ.', '“Boy”: MALE, and then CHILD.'), V('“Cô bé”: chữ đầu, con GÁI.', '“Girl”: the first character, FEMALE.'), V('“Đứa trẻ”: chữ đầu là NHỎ, chữ cuối uốn lưỡi.', '“Child”: first SMALL, and last the curl of the tongue.')][i],
    after: V('Áo nào cũng có chữ! Khoan đã, ai vừa hét lên kia?', 'Every shirt has its words! Wait, who is shouting over there?'),
  })),
  xa_stool: track(Object.assign(tell({
    who: 'pigsy', name: () => PIGSY, line: () => 'sf_im_tallest', next: 'xa_teach2',
    enter: () => { shown = false; coach(-1.5, -2.7, { r: .2 }); pigsy(0, -2.6, { y: .85, mood: 'cheer' }); show('stool', 0, -2.6); tian(1.5, -2.6, { r: -.2 }); place(4.8, .5); later(1.4, () => { shown = true; }); },
    text: () => V('Bát Giới tự phong vô địch: 我最高, TA CAO NHẤT! Trên đầu ai cũng thấy hắn thật. Lùi máy quay lại một chút xem... Hắn đứng trên GHẾ! Bỏ ghế ra, đo lại từ đầu.', 'Pigsy crowns himself champion: 我最高, I AM THE TALLEST! His head really is above everybody’s. Now step back with the camera... He stands on a STOOL! Away with it, and measure again.'),
  }), { watch: () => shown ? { ...ROOM, y: 1.7 } : HEADS })),
  xa_teach2: track(teach({
    who: 'tripitaka', next: 'xa_signs2',
    list: [
      { ch: '高', word: '高', only: PARTS.高, say: V('Một tòa tháp có mái ở trên. Viết phần dưới: CAO!', 'A tower with its roof on top. Write the lower part: TALL!'), does: () => { clearCloth(); show('tall小天H', 0, -2); shine(); } },
      { ch: '个', word: '个子', say: V('个 + 子: 个子 là VÓC DÁNG của một người.', '个 + 子: 个子 is how tall somebody is, their BUILD.'), does: () => { clearCloth(); show('tall小雨H', 0, -2); shine(); } },
      { ch: '比', word: '比', say: V('Hai người đứng sát nhau để SO: 小天比小明高. Người cao hơn đứng trước!', 'Two people side by side to COMPARE: 小天比小明高. The taller one comes first!'), does: () => { clearCloth(); show('tall小天H小明L', 0, -2); shine(); } },
      { ch: '最', word: '最', only: PARTS.最, say: V('日 ở trên. Viết 取 ở dưới: hơn tất cả mọi người, NHẤT!', '日 on top. Write 取 below: more than all the others, the MOST!'), does: () => { clearCloth(); show('tall小天H小雨M小雪L', 0, -2); shine(); } },
    ],
    after: V('Hai người thì dùng 比. Từ ba người trở lên, ai hơn hết thì dùng 最!', 'For two people, use 比. Among three or more, use 最 for whoever beats them all!'),
  })),
  xa_signs2: track(impostor({
    who: 'sandy', words: ['高', '个子', '比', '最'], next: 'xa_hear2',
    say: V('Thầy đo xong rồi. Chữ dưới chân là tên: 天 là 小天. Câu nào không khớp với bảng đo?', 'The teacher has measured them. The character below is the name: 天 is 小天. Which sentence does not fit its chart?'),
    after: V('Bảng đo đúng cả! Nhưng Bát Giới đòi tự tay vẽ lại...', 'All the charts are right! But Pigsy insists on drawing his own...'),
    rounds: [
      { said: V('Đúng! 小天 cao hơn nên đứng trước: 小天比小明高. Thêm lượt nữa.', 'Right! 小天 is taller, so he comes first: 小天比小明高. Once more.'), stands: [
        { hz: '小明比小天高', under: thing('tall小天H小明L', .88), lies: true, truth: '小天比小明高', said: lineOf('sf_tian_ming'), words: ['比', '高'] },
        { hz: '小天最高', under: thing('tall小雨M小天H小雪L', .88), no: V('Trong ba bạn, 小天 cao nhất: 最 đúng rồi.', 'Of the three, 小天 is the tallest: 最 is right.'), words: ['最'] },
        { hz: '小雨个子很高', under: thing('tall小雨H小雪L', .88), no: V('小雨 dong dỏng cao: 个子很高 đúng rồi.', '小雨 is tall: 个子很高 is right.'), words: ['个子', '高'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '小明比小雪高', under: thing('tall小明H小雪L', .88), no: V('小明 cao hơn 小雪: 比 đúng rồi.', '小明 is taller than 小雪: 比 is right.'), words: ['比'] },
        { hz: '小雪最高', under: thing('tall小雪L小天H小明M', .88), lies: true, truth: '小天最高', words: ['最', '高'] },
        { hz: '小天个子很高', under: thing('tall小天H', .88), no: V('小天 cao lắm: 个子很高 đúng rồi.', '小天 is very tall: 个子很高 is right.'), words: ['个子'] },
      ] },
    ],
  })),
  xa_hear2: track(hearFour({
    row: CHARTS, calls: CHART_CALLS, next: 'xa_say', stand: () => pigsy(0, -2.6, { mood: 'cheer' }), name: () => COACH, label: V('Nghe rồi tìm đúng bức vẽ', 'Listen and find the drawing'), button: V('Bức này', 'This drawing'), next1: NEXT,
    say: V('Bốn bức này Bát Giới vẽ, cao thấp tùy hứng! Nghe thầy tả, đọc tên dưới chân, rồi tìm đúng bức.', 'Pigsy drew these four, and made people as tall as he liked! Listen to the teacher, read the names below, and find that drawing.'),
    after: V('Tai thính lắm! Còn các bức vẽ thì... cất đi thôi.', 'Sharp ears! As for the drawings... let us put them away.'),
  })),
  xa_say: track(errands(beside(() => it(-3.4, .4, { r: .4 })), {
    who: 'wukong', words: ['比', '高', '谁', '最', '她', '个子'], whole: true, next: 'xa_ink2',
    after: V('Nói câu nào, cả hàng đứng đúng theo câu đó!', 'Whatever you say, the whole row lines up that way!'),
    rounds: [
      { slots: [['小天', '小雪'], ['比小明', '比八戒'], ['高', '贵']], want: ['小天', '比小明', '高'], about: ['高', '比', '高'], line: lineOf('sf_tian_ming'), does: measure, gag: measureGag, say: V('Hai bạn đứng cạnh nhau, không ghế. Nói: TIỂU THIÊN CAO HƠN TIỂU MINH!', 'Two of them side by side, and no stool. Say: XIAOTIAN IS TALLER THAN XIAOMING!'), said: V('Thầy ghi vào sổ! Giờ hỏi cả hàng.', 'The teacher writes it down! Now ask the whole row.') },
      { slots: [['谁', '哪儿'], ['最', '不'], ['高', '贵']], want: ['谁', '最', '高'], about: ['谁', '最', '高'], line: lineOf('sf_who_tallest'), does: askAll, gag: askGag, say: V('Bốn bạn một hàng. Hỏi to lên: AI CAO NHẤT?', 'Four in a row. Ask out loud: WHO IS TALLEST?'), said: V('小天 bước lên một bước! Còn một bạn nữa muốn được giới thiệu.', '小天 takes a step forward! And somebody else wants to be introduced.') },
      { slots: [['她', '他'], ['个子', '名字'], ['很高', '很贵']], want: ['她', '个子', '很高'], about: ['她', '个子', '高'], line: lineOf('sf_she_tall'), does: present, gag: presentGag, say: V('Giới thiệu 小雨, bạn gái cao nhất: BẠN ẤY VÓC DÁNG RẤT CAO!', 'Introduce 小雨, the tallest of the girls: SHE IS VERY TALL!') },
    ],
  })),
  xa_ink2: track(mend({
    who: 'tripitaka', words: ['高', '个子', '比', '最'], hide: true, next: 'xa_pig',
    get only() { return { 最: PARTS.最, ...gaps({ 高: PARTS.高, 比: [2, 3], 个: [1, 2], 子: [1, 2] }) }; },
    holes: [
      { hz: '他很高', at: 2, caption: V('cậu ấy rất cao', 'he is very tall'), line: lineOf('sf_he_tall') },
      { hz: '她个子很高', at: [1, 2], caption: V('vóc dáng bạn ấy rất cao', 'she is of tall build'), line: lineOf('sf_she_tall') },
      { hz: '他比我高', at: 1, caption: V('cậu ấy cao hơn mình', 'he is taller than me'), line: lineOf('sf_he_taller') },
      { hz: '谁最高', at: 1, caption: V('ai cao nhất', 'who is tallest'), line: lineOf('sf_who_tallest') },
    ],
    say: i => [V('Bức tường đo còn trống! Viết từ trí nhớ: “cậu ấy rất CAO”.', 'The wall for the marks is still empty! From memory: “he is very TALL”.'), V('“VÓC DÁNG bạn ấy rất cao”: hai chữ.', '“She is of tall BUILD”: two characters.'), V('“Cậu ấy cao HƠN mình”: chữ để so sánh.', '“He is taller THAN me”: the character that compares.'), V('“Ai cao NHẤT?”', '“Who is talleST?”')][i],
    after: V('Bốn vạch cao thấp hiện lên trên tường, mỗi vạch một cái tên!', 'Four marks appear on the wall, each with a name!'),
  })),
  xa_pig: track(readable(lies({
    words: ['比', '最', '高', '个子'], next: 'xa_end',
    say: V('Bát Giới đọc bảng đo thật của thầy, không ghế, không vẽ bậy. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the teacher’s real charts: no stool, no silly drawings. If it fits, walk to 对; if not, to 不对!'),
    after: V('Hắn thở dài: “Thôi được, ta cao nhất... trong số những người thích ăn.”', 'He sighs: “Very well, I am the tallest... of those who like to eat.”'),
    rounds: [
      { line: lineOf('sf_xue_yu'), honest: false, words: ['比', '高'], no: V('Nhìn bảng: 小雨 cao, 小雪 thấp. Phải là 小雨比小雪高!', 'Look at the chart: 小雨 is tall, 小雪 is short. It should be 小雨比小雪高!'), scene: () => show('tall小雪L小雨H', 1.1, .1, .92) },
      { line: lineOf('sf_tian_ming'), honest: true, words: ['比', '高'], no: V('小天 đứng trước 比, và 小天 cao hơn thật: đúng!', '小天 stands before 比, and he is the taller one: it is true!'), scene: () => show('tall小明L小天H', 1.1, .1, .92) },
      { line: lineOf('sf_yu_build'), honest: true, words: ['个子'], no: V('小雨 cao thật: 小雨个子很高 là đúng!', '小雨 really is tall: 小雨个子很高 is true!'), scene: () => show('tall小雨H小明L', 1.1, .1, .92) },
      { line: lineOf('sf_yu_tallest'), honest: false, words: ['最'], no: V('Trong ba bạn, 小天 mới cao nhất: 小天最高!', 'Of the three it is 小天: 小天最高!'), scene: () => show('tall小雨M小天H小雪L', 1.1, .1, .92) },
    ],
  }))),
  xa_end: track({
    who: 'wukong', read: true, apart: true, next: 'xb_intro', watch: () => ROOM, card: () => wonCard(RACE_A, g),
    enter: () => { show('wallmarks', -.2, -3.8, .92); tian(-2.6, -2.7, { r: .4, mood: 'cheer' }); it(2.4, -2.6, { r: -.4, mood: 'cheer' }); place(4.8, .3); tomorrow(...RACE_A); sfx.win(); },
    say: V('Vạch cao thấp nằm lại trên tường! Nghỉ ở đây, hay ra sân chia hai quả bóng?', 'The height marks stay on the wall! Rest here, or go and sort out two balls?'),
  }),
};

// ---- Chapter 23B: Two balls, one whistle -----------------------------------------------------------------------------------------
const GAMES: Row = {
  pitch: { x: -4.2, put: x => { show('goal', x + .1, -.9, .9); ming(x - .5, .3, { r: .6, mood: 'kick' }); show('football', x + .45, .75, .62); }, is: V('Tiểu Minh đang đá quả bóng đá: 踢足球.', 'Xiaoming kicks a football: 踢足球.') },
  girl: { x: -1.4, put: x => { xue(x - .3, .3, { mood: 'cheer' }); show('smallball', x + .5, .6); }, is: V('Tiểu Tuyết khoe quả bóng nhỏ của mình: 我的球.', 'Xiaoxue shows her own little ball: 我的球.') },
  lunch: { x: 1.4, put: x => { pigsy(x - .5, .1, { r: .5, mood: 'kick' }); show('lunchball', x + .75, .3, .9); }, is: V('Bát Giới ĐÁ quả bóng RỔ, bóng rơi tõm vào bát cơm của hắn!', 'Pigsy KICKED the BASKETBALL, and it landed in his own lunch!') },
  court: { x: 4.2, put: x => { show('hoop', x + .3, -.7, .95); tian(x - .4, .2, { mood: 'cheer' }); show('basketball', x + .5, .6, .62); }, is: V('Tiểu Thiên đứng bên rổ: 打篮球.', 'Xiaotian stands by the hoop: 打篮球.') },
};
const GAME_CALLS: Call[] = [
  { need: 'court', words: ['打', '篮球'], short: 'sf_play_basket', full: 'sf_play_basket_not', meant: V('Câu nói 打篮球: CHƠI BÓNG RỔ bằng tay.', 'It said 打篮球: to PLAY BASKETBALL, with the hands.') },
  { need: 'girl', words: ['球'], short: 'sf_my_ball', full: 'sf_my_ball_not', meant: V('Câu nói 我的球: BÓNG của mình.', 'It said 我的球: MY BALL.') },
  { need: 'pitch', words: ['踢', '足球'], short: 'sf_kick_football', full: 'sf_kick_football_not', meant: V('Câu nói 踢足球: ĐÁ BÓNG bằng chân.', 'It said 踢足球: to KICK a FOOTBALL.') },
];
const SPEEDS: Row = {
  slow: { x: -4.2, put: x => show('busslow', x, 0, .8), is: V('Xe đi cạnh con rùa, mà rùa còn dẫn trước: 慢.', 'The bus rolls beside a tortoise, and the tortoise leads: 慢.') },
  walk: { x: -1.4, put: x => put('grandson', x, .3, { r: .5, mood: 'walk' }), is: V('Cậu bé này đang đi bộ: 走路.', 'This boy is walking: 走路.') },
  fast: { x: 1.4, put: x => show('busfast', x + .1, 0, .8), is: V('Xe phóng vèo vèo, bụi bay mù mịt: 快.', 'The bus shoots by in a cloud of dust: 快.') },
  run: { x: 4.2, put: x => tian(x, .2, { r: -.5, mood: 'run' }), is: V('Tiểu Thiên đang chạy: 跑步.', 'Xiaotian is running: 跑步.') },
};
const SPEED_CALLS: Call[] = [
  { need: 'run', words: ['跑步', '跑'], short: 'sf_he_running', full: 'sf_he_running_not', meant: V('Câu nói 他在跑步: cậu ấy đang CHẠY BỘ.', 'It said 他在跑步: he is RUNNING.') },
  { need: 'slow', words: ['慢'], short: 'sf_bus_slow', full: 'sf_bus_slow_not', meant: V('Câu nói 车很慢: xe rất CHẬM.', 'It said 车很慢: the bus is very SLOW.') },
  { need: 'fast', words: ['快'], short: 'sf_bus_fast', full: 'sf_bus_fast_not', meant: V('Câu nói 车很快: xe rất NHANH.', 'It said 车很快: the bus is very FAST.') },
];

const play = ([who, how, what]: string[], right: boolean): void => {
  clearCloth(); const mood = right ? 'cheer' : how === '踢' ? 'kick' : 'wave';
  if (who === '我们') { it(-1.7, .4, { r: .5, mood: right ? 'cheer' : '' }); tian(-.6, .2, { r: .4, mood }); } else { yu(-1.7, .3, { r: .5, mood: right ? 'cheer' : '' }); ming(-.6, .4, { r: .4, mood: right && how === '踢' ? 'kick' : mood }); }
  if (how === '踢' && what === '篮球') { pigsy(3, 0, { r: -.4, mood: 'angry' }); show('lunchball', 1.3, .2); }
  else if (what === '篮球') { show('hoop', 2, -.8, .95); show('basketball', .8, .5, .62); } else { show('goal', 2, -.8, .95); show('football', .8, .6, .62); }
  poof(right);
};
const basketGag = ([who, how, what]: string[]): Both => how === '踢'
  ? what === '篮球' ? who === '我们' ? V('我们踢篮球: “Chúng mình ĐÁ bóng RỔ.” Bụp! Bóng rơi thẳng vào hộp cơm của Bát Giới. Bóng rổ thì 打.', '我们踢篮球: “We KICK the BASKETball.” Thump! Straight into Pigsy’s lunch. A basketball is for 打.') : V('他们踢篮球: “Các bạn ấy ĐÁ bóng RỔ.” Bát Giới ôm bát cơm chạy: “Lại nữa à?”', '他们踢篮球: “They KICK the BASKETball.” Pigsy grabs his bowl and runs: “Not again!”')
    : who === '我们' ? V('我们踢足球: “Chúng mình đá bóng đá.” Nói chuẩn! Nhưng đội MÌNH đang đứng dưới rổ cơ: 打篮球.', '我们踢足球: “We play football.” Well said! But OUR team stands under a hoop: 打篮球.') : V('他们踢足球: “Các bạn ấy đá bóng.” Đúng là đội kia đá thật, còn đội mình thì sao?', '他们踢足球: “They play football.” So the other team does. But what about us?')
  : what === '足球' ? who === '我们' ? V('我们打足球: “Chúng mình ĐẬP bóng đá.” Dùng tay à? Thủ môn vỗ tay hoan hô.', '我们打足球: “We HIT the football.” With our hands? The goalkeeper applauds.') : V('他们打足球: “Các bạn ấy lấy tay đập bóng đá.” Tuýt! Lỗi chạm tay!', '他们打足球: “They hit the football with their hands.” Tweet! Handball!')
  : V('他们打篮球: “CÁC BẠN ẤY chơi bóng rổ.” Đội bên kia chạy sang giành rổ của mình. Mình là 我们!', '他们打篮球: “THEY play basketball.” The other team runs over and takes our hoop. We are 我们!');
const footGag = ([who, how, what]: string[]): Both => how === '打'
  ? what === '足球' ? who === '他们' ? V('他们打足球: “Các bạn ấy ĐẬP bóng đá.” Tiểu Minh nhìn hai bàn tay, rồi nhìn hai bàn chân. Chân thì 踢!', '他们打足球: “They HIT the football.” Xiaoming looks at his hands, then at his feet. With the feet it is 踢!') : V('我们打足球: “Chúng mình đập bóng đá.” Đội mình có rổ rồi, còn đội kia mới có khung thành.', '我们打足球: “We hit the football.” We have the hoop. The other team has the goal.')
    : who === '他们' ? V('他们打篮球: “Các bạn ấy chơi bóng RỔ.” Ném vào khung thành à? Thủ môn bắt gọn. Bóng đá là 足球.', '他们打篮球: “They play BASKETball.” Into a football goal? The keeper catches it. A football is 足球.') : V('我们打篮球: câu này đúng cho đội mình, vừa nói xong! Giờ chỉ sang đội KIA: 他们.', '我们打篮球: that was right for our team, just now! Now point at the OTHERS: 他们.')
  : what === '篮球' ? who === '他们' ? V('他们踢篮球: “Các bạn ấy ĐÁ bóng RỔ.” Hộp cơm thứ hai của Bát Giới... cũng xong.', '他们踢篮球: “They KICK the BASKETball.” There goes Pigsy’s second lunch.') : V('我们踢篮球: “Chúng mình đá bóng rổ.” Bát Giới giờ ăn cơm có đội mũ bảo hiểm.', '我们踢篮球: “We kick the basketball.” Pigsy now eats with a helmet on.')
  : V('我们踢足球: “CHÚNG MÌNH đá bóng.” Đội kia đứng nhìn, chẳng ai cho đá. Các bạn ấy là 他们!', '我们踢足球: “WE play football.” The other team stands and watches. They are 他们!');
const cheerOn = ([how, speed, much]: string[], right: boolean): void => { clearCloth(); xue(-.9, .4, { r: .5, mood: how === '跑' ? 'run' : 'walk' }); show(speed === '慢' ? 'busslow' : right ? 'busopen' : 'busfast', 1.9, -.2, .82); if (much === '一下') show('tortoise', .3, 1, .8); poof(right); };
const cheerGag = ([how, speed, much]: string[]): Both => speed === '慢'
  ? how === '跑' ? much === '一点儿' ? V('跑慢一点儿: “Chạy CHẬM lại một chút!” Cô bé lễ phép chạy chậm lại. Xe thì không chờ.', '跑慢一点儿: “Run a little SLOWER!” She politely slows down. The bus does not.') : V('跑慢一下: cô bé dừng hẳn để nghĩ xem câu này nghĩa là gì. Nhanh hơn MỘT CHÚT là 快一点儿.', '跑慢一下: she stops to work out what that means. A LITTLE faster is 快一点儿.')
    : much === '一点儿' ? V('走慢一点儿: “ĐI chậm lại một chút.” Con rùa vượt lên trước, còn gật đầu chào.', '走慢一点儿: “WALK a little slower.” A tortoise overtakes her, with a polite nod.') : V('走慢一下: chẳng chạy, chẳng nhanh, mà cũng chẳng ai nói thế. Hô 跑 và 快 cơ!', '走慢一下: not running, not fast, and nobody says that. Shout 跑 and 快!')
  : much === '一下' ? how === '跑' ? V('跑快一下: gần được rồi! So sánh “hơn MỘT CHÚT” thì sau 快 là 一点儿.', '跑快一下: nearly! For “A LITTLE more”, 快 is followed by 一点儿.') : V('走快一下: đi hay chạy? Nhanh bao nhiêu? Cô bé rối cả chân.', '走快一下: walk or run? How fast? Her feet get into a knot.')
  : V('走快一点儿: “ĐI nhanh hơn một chút.” Cô bé đi nhanh thật, mà xe còn nhanh hơn. CHẠY là 跑!', '走快一点儿: “WALK a little faster.” She does, but the bus is faster still. To RUN is 跑!');

const TWO: Record<string, Step> = {
  xb_intro: track(halves(tell({
    who: 'villager', name: () => COACH, line: () => 'sf_run_faster', next: 'xb_teach1', watch: LONG,
    enter: () => { fresh(); coach(-2.7, -2.7, { r: .4, mood: 'wave' }); xue(-.6, -2.5, { r: .4, mood: 'run' }); show('ribbon', 1.4, -3.6, .85); show('basketball', 2.9, -2.4, .55); show('football', 3.6, -2.7, .55); place(4.8, .5); },
    text: () => V('Tuýt! Một tiếng còi, mà sân có hai quả bóng và một đường chạy. Bóng nào của đội nào? Chia xong, ta dời dải băng về đích ra tận cửa xe buýt!', 'Tweet! One whistle, but two balls and a running track. Which ball is for which team? Sort them out, and we carry the finish line to the very door of the bus!'),
  }))),
  xb_teach1: track(teach({
    who: 'sandy', next: 'xb_feet',
    list: [
      { ch: '球', word: '球', only: PARTS.球, say: V('王 ở bên trái. Viết 求 bên phải: quả BÓNG!', '王 on the left. Write 求 on the right: a BALL!'), does: () => { clearCloth(); show('smallball', 0, -2, 1.6); shine(); } },
      { ch: '篮', word: '篮球', only: PARTS.篮, say: V('竹 tre ở trên, vì cái rổ đan bằng tre. Viết phần dưới: 篮球, BÓNG RỔ!', '竹, bamboo, on top: that is what a basket is made of. Write the rest: 篮球, BASKETBALL!'), does: () => { clearCloth(); show('hoop', -.7, -2.4); show('basketball', .9, -2); shine(); } },
      { ch: '打', word: '打', say: V('扌 bàn tay ở bên trái: ĐÁNH, chơi bằng tay. 打篮球!', '扌, a hand, on the left: to HIT, to play with the hands. 打篮球!'), does: () => { clearCloth(); tian(-.7, -2, { mood: 'wave' }); show('basketball', .8, -2); shine(); } },
    ],
    after: V('球 là bóng, 篮球 là bóng rổ. Bộ 扌 mách rằng 打 là việc của bàn TAY!', '球 is a ball, 篮球 a basketball. The part 扌 tells you that 打 is for the HANDS!'),
  })),
  /** A lesson of its own: five words in one are too many to take in, and their card would cover the panel. */
  xb_feet: track(teach({
    who: 'sandy', next: 'xb_signs1',
    list: [
      { ch: '足', word: '足球', say: V('足 là bàn CHÂN: 足球, bóng dùng chân, BÓNG ĐÁ!', '足 is a FOOT: 足球, FOOTBALL!'), does: () => { clearCloth(); show('football', 0, -2, 1.1); shine(); } },
      { ch: '踢', word: '踢', only: PARTS.踢, say: V('Lại có 足 bàn chân bên trái! Viết 易 bên phải: ĐÁ. 踢足球!', 'A foot 足 again, on the left! Write 易 on the right: to KICK. 踢足球!'), does: () => { clearCloth(); ming(-.7, -2, { r: .5, mood: 'kick' }); show('football', .4, -1.8, .7); shine(); } },
    ],
    after: V('Tay thì 打篮球, chân thì 踢足球. Nhìn bộ 扌 và 足 là biết ngay!', 'With the hands, 打篮球. With the feet, 踢足球. The parts 扌 and 足 tell you which!'),
  })),
  xb_signs1: track(impostor({
    who: 'sandy', words: ['球', '篮球', '打', '足球', '踢'], next: 'xb_hear1',
    say: V('Hai đội đã vào sân, biển cũng đã cắm. Có một tấm cắm nhầm!', 'Both teams are on the field, and the signs are up. One of them is wrong!'),
    after: V('Bát Giới lau cơm trên mặt. Giờ thầy gọi từng đội, nghe nhé!', 'Pigsy wipes rice off his face. Now the teacher calls the teams. Listen!'),
    rounds: [
      { said: V('Đúng! Quả đen trắng là bóng đá: 足球. Thêm lượt nữa.', 'Right! The black and white one is a football: 足球. Once more.'), stands: [
        { hz: '打篮球', under: (x, z) => { show('hoop', x + .4, z - .9, .9); tian(x - .4, z, { mood: 'wave' }); show('basketball', x + .4, z + .4, .6); }, no: V('Tay ném vào rổ: 打篮球 đúng rồi.', 'Hands and a hoop: 打篮球 is right.'), words: ['打', '篮球'] },
        { hz: '篮球', under: thing('football', 1), lies: true, truth: '足球', words: ['篮球', '足球'] },
        { hz: '球', under: thing('smallball', 1.5), no: V('Một quả bóng nhỏ: 球 đúng rồi.', 'A little ball: 球 is right.'), words: ['球'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '踢足球', under: (x, z) => { ming(x - .5, z, { r: .5, mood: 'kick' }); show('football', x + .4, z + .4, .62); }, no: V('Chân đá quả bóng đá: 踢足球 đúng rồi.', 'A foot and a football: 踢足球 is right.'), words: ['踢', '足球'] },
        { hz: '篮球', under: thing('basketball', .95), no: V('Quả bóng cam: 篮球 đúng rồi.', 'The orange ball: 篮球 is right.'), words: ['篮球'] },
        { hz: '打篮球', under: (x, z) => { pigsy(x - .5, z - .2, { r: .5, mood: 'kick' }); show('lunchball', x + .7, z, .85); }, lies: true, truth: '踢篮球', words: ['打', '踢'] },
      ] },
    ],
  })),
  xb_hear1: track(hearFour({
    row: GAMES, calls: GAME_CALLS, next: 'xb_ink1', stand: () => coach(0, -2.8, { mood: 'wave' }), name: () => COACH, label: V('Nghe rồi tìm đúng đội', 'Listen and find the team'), button: V('Chỗ này', 'Here'), next1: NEXT,
    say: V('Một tiếng còi, hai quả bóng! Nghe xem câu nói về ai, rồi chạy tới đó.', 'One whistle, two balls! Listen for whom the line is about, and run there.'),
    after: V('Đội nào về sân đội ấy! Chỉ có bát cơm là không ai nhận.', 'Every team is in its place! Only the bowl of rice belongs to nobody now.'),
  })),
  xb_ink1: track(mend({
    who: 'tripitaka', words: ['球', '打', '篮球', '踢', '足球'], hide: true, next: 'xb_teach2',
    get only() { return { 篮: PARTS.篮, 踢: PARTS.踢, ...gaps({ 球: PARTS.球, 打: [2, 3, 4], 足: [3, 4, 5, 6] }) }; },
    holes: [
      { hz: '我的球', at: 2, caption: V('bóng của mình', 'my ball'), line: '球' },
      { hz: '打篮球', at: [0, 1], caption: V('chơi bóng rổ', 'play basketball'), line: lineOf('sf_we_basket') },
      { hz: '踢足球', at: [0, 1], caption: V('đá bóng', 'play football'), line: lineOf('sf_they_football') },
    ],
    say: i => [V('Kẻ bảng thi đấu, từ trí nhớ! “BÓNG của mình”.', 'Write the match board from memory! “My BALL”.'), V('“Chơi bóng rổ”: CHƠI bằng tay, rồi phần dưới của cái RỔ.', '“Play basketball”: PLAY with the hand, then the lower part of BASKET.'), V('“Đá bóng”: nửa phải của ĐÁ, rồi bàn CHÂN.', '“Play football”: the right half of KICK, then the FOOT.')][i],
    after: V('Bảng thi đấu xong! Giờ còn đường chạy.', 'The match board is done! That leaves the running track.'),
  })),
  xb_teach2: track(teach({
    who: 'tripitaka', next: 'xb_signs2',
    list: [
      { ch: '跑', word: '跑', only: PARTS.跑, say: V('足 bàn chân lại ở bên trái! Viết 包 bên phải: CHẠY!', 'The foot 足 on the left again! Write 包 on the right: to RUN!'), does: () => { clearCloth(); ming(0, -2, { r: .5, mood: 'run' }); shine(); } },
      { ch: '步', word: '跑步', say: V('步 là bước chân: 跑步, CHẠY BỘ!', '步 is a step: 跑步, to go RUNNING!'), does: () => { clearCloth(); tian(-.7, -2, { r: .4, mood: 'run' }); yu(.8, -2.1, { r: .4, mood: 'run' }); shine(); } },
      { ch: '快', word: '快', say: V('忄 trái tim đập thình thịch ở bên trái: NHANH!', '忄, a heart beating hard, on the left: FAST!'), does: () => { clearCloth(); show('busfast', 0, -2.2, .9); shine(); } },
      { ch: '慢', word: '慢', only: PARTS.慢, say: V('Cũng trái tim 忄, và 日 ở trên. Viết nốt phần dưới bên phải, từ tốn thôi: CHẬM!', 'A heart 忄 again, with 日 on top. Write the lower right part, and take your time: SLOW!'), does: () => { clearCloth(); show('busslow', 0, -2.2, .9); shine(); } },
    ],
    after: V('跑 là chạy, 跑步 là chạy bộ, 快 nhanh, 慢 chậm. Muốn “hơn một chút” thì thêm 一点儿!', '跑 is to run, 跑步 to go running, 快 fast, 慢 slow. For “a little more”, add 一点儿!'),
  })),
  xb_signs2: track(impostor({
    who: 'sandy', words: ['跑', '跑步', '快', '慢'], next: 'xb_hear2',
    say: V('Đường chạy cũng có biển. Tấm nào nói sai? Đi tới đó!', 'The track has signs too. Which one is wrong? Go there!'),
    after: V('Biển đúng cả rồi. Giờ nghe thầy tường thuật!', 'All the signs are right. Now listen to the commentary!'),
    rounds: [
      { said: V('Đúng! Nằm ngủ thì là 睡觉. Thêm lượt nữa.', 'Right! That is 睡觉, sleeping. Once more.'), stands: [
        { hz: '快', under: thing('busfast', .74), no: V('Xe phóng vèo vèo: 快 đúng rồi.', 'The bus shoots by: 快 is right.'), words: ['快'] },
        { hz: '慢', under: thing('tortoise', 1.2), no: V('Con rùa thong thả: 慢 đúng rồi.', 'A tortoise in no hurry: 慢 is right.'), words: ['慢'] },
        { hz: '跑步', under: (x, z) => tian(x, z, { mood: 'nap' }), lies: true, truth: '睡觉', words: ['跑步'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '跑', under: (x, z) => ming(x, z, { r: .4, mood: 'run' }), no: V('Tiểu Minh đang chạy: 跑 đúng rồi.', 'Xiaoming is running: 跑 is right.'), words: ['跑'] },
        { hz: '快', under: thing('busslow', .74), lies: true, truth: '慢', words: ['快', '慢'] },
        { hz: '跑步', under: (x, z) => yu(x, z, { r: -.4, mood: 'run' }), no: V('Tiểu Vũ chạy bộ: 跑步 đúng rồi.', 'Xiaoyu is out running: 跑步 is right.'), words: ['跑步'] },
      ] },
    ],
  })),
  xb_hear2: track(hearFour({
    row: SPEEDS, calls: SPEED_CALLS, next: 'xb_say', stand: () => coach(0, -2.8, { mood: 'wave' }), name: () => COACH, label: V('Nghe tường thuật', 'Listen to the commentary'), button: THIS, next1: NEXT,
    say: V('Ai chạy, ai đi, xe nào nhanh, xe nào chậm? Nghe thầy tường thuật rồi chọn!', 'Who runs, who walks, which bus is fast and which is slow? Listen to the commentary and choose!'),
    after: V('Xe nhanh nhất thì về đích một mình. Để xem mình làm gì được.', 'The fastest bus arrives alone. Let us see what we can do about that.'),
  })),
  xb_say: track(errands(beside(() => it(-3.4, .4, { r: .4 })), {
    who: 'wukong', words: ['我们', '打', '篮球', '他们', '踢', '足球', '跑', '快', '一点儿'], whole: true, next: 'xb_ink2',
    after: V('Cô bé chạy hết sức, và lần này xe mở cửa đứng chờ! Dời luôn dải băng về đích ra cửa xe.', 'She runs as fast as she can, and this time the bus waits with its door open! The finish ribbon moves to that door.'),
    rounds: [
      { slots: [['我们', '他们'], ['打', '踢'], ['篮球', '足球']], want: ['我们', '打', '篮球'], line: lineOf('sf_we_basket'), does: play, gag: basketGag, say: V('Đội mình đứng dưới rổ. Hô: CHÚNG MÌNH CHƠI BÓNG RỔ!', 'Our team stands under the hoop. Call: WE PLAY BASKETBALL!'), said: V('Vào rổ! Tuýt, đổi bóng: giờ tới đội kia.', 'It goes in! Tweet, the balls are swapped: now the other team.') },
      { slots: [['我们', '他们'], ['打', '踢'], ['篮球', '足球']], want: ['他们', '踢', '足球'], line: lineOf('sf_they_football'), does: play, gag: footGag, say: V('Đội kia có khung thành. Chỉ sang: CÁC BẠN ẤY ĐÁ BÓNG!', 'The other team has a goal. Point at them: THEY PLAY FOOTBALL!'), said: V('Vào! Kìa, Tiểu Tuyết đang đuổi theo xe buýt!', 'Goal! Look, Xiaoxue is running after the bus!') },
      { slots: [['跑', '走'], ['快', '慢'], ['一点儿', '一下']], want: ['跑', '快', '一点儿'], line: lineOf('sf_run_faster'), does: cheerOn, gag: cheerGag, say: V('Cổ vũ cô bé: CHẠY NHANH HƠN MỘT CHÚT!', 'Cheer her on: RUN A LITTLE FASTER!') },
    ],
  })),
  xb_ink2: track(mend({
    who: 'tripitaka', words: ['跑', '跑步', '快', '慢'], hide: true, next: 'xb_pig',
    get only() { return { 跑: PARTS.跑, 慢: PARTS.慢, ...gaps({ 步: [4, 5, 6], 快: [3, 4, 5, 6] }) }; },
    holes: [
      { hz: '跟我跑', at: 2, caption: V('chạy theo mình', 'run with me'), line: lineOf('sf_run_with_me') },
      { hz: '喜欢跑步', at: 3, caption: V('thích chạy bộ', 'like running'), line: lineOf('sf_like_running') },
      { hz: '车很快', at: 2, caption: V('xe rất nhanh', 'the bus is fast'), line: lineOf('sf_bus_fast') },
      { hz: '慢一点儿', at: 0, caption: V('chậm lại một chút', 'a little slower'), line: lineOf('sf_slow_down') },
    ],
    say: i => [V('Viết từ trí nhớ lên dải băng! “CHẠY theo mình”: phần bên phải, cạnh bàn chân.', 'From memory, on the ribbon! “RUN with me”: the part on the right, beside the foot.'), V('“Thích CHẠY BỘ”: chữ thứ hai, bước chân.', '“Like RUNNING”: the second character, a step.'), V('“Xe rất NHANH”.', '“The bus is very FAST”.'), V('“CHẬM lại một chút”: phần dưới bên phải.', '“A little SLOWER”: the lower right part.')][i],
    after: V('Chiếc xe đọc dòng cuối cùng, và lần đầu tiên nhả bớt chân ga.', 'The bus reads the last line, and for the first time it eases off.'),
  })),
  xb_pig: track(readable(lies({
    words: ['快', '踢', '足球', '小孩儿'], next: 'xb_end',
    say: V('Bát Giới làm trọng tài, đếm cả người trên xe. Khớp với cảnh thì tới 对, không khớp thì tới 不对!', 'Pigsy is the referee, and counts who is on the bus. If it fits what you see, walk to 对; if not, to 不对!'),
    after: V('“Xe về nhất mà không có khách thì tính là chưa về.” Lần đầu tiên trọng tài nói có lý.', '“First place without passengers does not count.” For once the referee makes sense.'),
    rounds: [
      { line: lineOf('sf_bus_fast'), honest: true, words: ['快'], no: V('Xe phóng bụi mù thế kia: 车很快 đúng thật!', 'Look at the dust it makes: 车很快 is true!'), scene: () => show('busfast', 1.55, .1, .62) },
      { line: lineOf('sf_kick_football'), honest: false, words: ['踢', '足球'], no: V('Tay cầm bóng rổ, đứng dưới rổ: 他在打篮球 mới đúng!', 'Hands, a basketball and a hoop: it should be 他在打篮球!'), scene: () => { show('hoop', 1.9, -.6); tian(.9, .2, { mood: 'wave' }); show('basketball', 2, .5, .62); } },
      { line: lineOf('sf_two_aboard'), honest: false, words: ['小孩儿'], no: V('Nhìn cửa kính: ghế trống trơn, chẳng có ai!', 'Look through the windows: empty seats, nobody there!'), scene: () => show('busnone', 1.1, .1, .78) },
      { line: lineOf('sf_two_aboard'), honest: true, words: ['小孩儿'], no: V('Đếm qua cửa kính: một, hai. 两个小孩儿 đúng thật!', 'Count them through the windows: one, two. 两个小孩儿 is true!'), scene: () => show('bustwo', 1.1, .1, .78) },
    ],
  }))),
  xb_end: track({
    who: 'wukong', read: true, apart: true, next: 'xc_intro', watch: () => ROOM, card: () => wonCard(RACE_B, g),
    enter: () => { show('ribbonbus', .5, -3.4, .95); ming(-2.5, -2.6, { r: .5, mood: 'cheer' }); yu(-1.5, -2.7, { r: .4, mood: 'cheer' }); it(2.9, -2.5, { r: -.4, mood: 'cheer' }); place(4.8, .3); tomorrow(...RACE_B); sfx.win(); },
    say: V('Hai bạn chạy đã tới cạnh xe, đích đến giờ là cửa xe! Nghỉ ở đây, hay xem lại băng quay chậm?', 'Two runners stand beside the bus, and the finish line is its door! Rest here, or watch the replay?'),
  }),
};

// ---- Chapter 23C: Run the replay -------------------------------------------------------------------------------------------------
const SHOTS: Row = {
  smile: { x: -4.2, put: x => show('shotsmile', x, .1, .95), is: V('Cô bé đang CHẠY, miệng cười tươi: 笑着跑.', 'She RUNS, with a big smile: 笑着跑.') },
  slow: { x: -1.4, put: x => show('shotslow', x, .1, .95), is: V('Cô bé đi cạnh con ốc sên, không cười: 慢慢地走.', 'She walks beside a snail, and does not smile: 慢慢地走.') },
  stroll: { x: 1.4, put: x => show('shotstroll', x, .1, .95), is: V('Cô bé đang ĐI, miệng cười tươi: 笑着走.', 'She WALKS, with a big smile: 笑着走.') },
  fast: { x: 4.2, put: x => show('shotfast', x, .1, .95), is: V('Cô bé lao đi vun vút, mặt nghiêm túc: 跑得很快.', 'She shoots along, with a serious face: 跑得很快.') },
};
const SHOT_CALLS: Call[] = [
  { need: 'slow', words: ['地'], short: 'sf_walk_slowly', full: 'sf_walk_slowly', meant: V('Câu nói 慢慢…走: ĐI chầm chậm.', 'It said 慢慢…走: she WALKS slowly.') },
  { need: 'smile', words: ['笑', '着'], short: 'sf_smile_run', full: 'sf_smile_run', meant: V('Câu nói 笑…跑: vừa CHẠY vừa CƯỜI.', 'It said 笑…跑: she RUNS and SMILES.') },
  { need: 'fast', words: ['得'], short: 'sf_run_fast', full: 'sf_run_fast', meant: V('Câu nói 跑…很快: CHẠY rất NHANH.', 'It said 跑…很快: she RUNS very FAST.') },
];
const caption = ([, how, what]: string[], right: boolean): void => {
  clearCloth(); const all = how + what;
  show(all.includes('笑') ? all.includes('跑') ? 'shotsmile' : 'shotstroll' : all.includes('走') || all.includes('很慢') ? 'shotslow' : 'shotfast', 1, 0, 1.1);
  coach(-1.7, .2, { r: .4, mood: right ? 'cheer' : 'wave' }); poof(right);
};
const HIM = V('Người chạy trong băng là Tiểu Tuyết, bạn gái: 她.', 'The runner on the tape is Xiaoxue, a girl: 她.');
const deGag = ([who, how, what]: string[]): Both => how === '跑着'
  ? what === '很快' ? V(`${who}跑着很快: máy chiếu giật cục rồi đứng hình. Khen chạy NHANH THẾ NÀO thì sau 跑 phải là 得.`, `${who}跑着很快: the projector jerks and freezes. To say HOW FAST someone runs, 跑 must be followed by 得.`) : V(`${who}跑着很慢: vừa sai chữ nối, vừa chậm như rùa. Máy chiếu bốc khói.`, `${who}跑着很慢: the wrong link, and as slow as a tortoise. The projector starts to smoke.`)
  : what === '很慢' ? V(`${who}跑得很慢: “chạy rất CHẬM”. Câu đúng ngữ pháp, nhưng gió thổi bay cả tóc cô bé kia mà! NHANH là 快.`, `${who}跑得很慢: “runs very SLOWLY”. A good sentence, but look at her hair in the wind! FAST is 快.`)
  : both(V('他跑得很快: câu rất hay, mà gọi nhầm người.', '他跑得很快: a fine sentence about the wrong person.'), HIM);
const diGag = ([who, how, what]: string[]): Both => how === '慢慢得'
  ? what === '走' ? V(`${who}慢慢得走: đọc lên nghe y như đúng, viết ra lại sai! Cách làm đứng TRƯỚC động từ thì viết 地.`, `${who}慢慢得走: it sounds right, but it is written wrong! When the manner comes BEFORE the verb, write 地.`) : V(`${who}慢慢得跑: chữ nối bị nhầm, mà cô bé cũng đâu có chạy.`, `${who}慢慢得跑: the wrong link, and she is not running either.`)
  : what === '跑' ? V(`${who}慢慢地跑: “CHẠY chầm chậm”. Câu đúng, nhưng con ốc sên đang đi bộ ngang hàng với cô bé!`, `${who}慢慢地跑: “RUNS slowly”. A good sentence, but a snail is walking right beside her!`)
  : both(V('他慢慢地走: đúng dáng đi, sai người.', '他慢慢地走: the right walk, the wrong person.'), HIM);
const zheGag = ([who, how, what]: string[]): Both => how === '笑得'
  ? what === '跑' ? V(`${who}笑得跑: nụ cười chạy đi mất, còn người đứng lại! Hai việc CÙNG LÚC thì nối bằng 着.`, `${who}笑得跑: the smile runs off, and she stays behind! Two things AT THE SAME TIME are linked by 着.`) : V(`${who}笑得走: nụ cười đi dạo một mình. Cả sân đứng nhìn theo.`, `${who}笑得走: the smile goes for a walk on its own. The whole field looks after it.`)
  : what === '走' ? V(`${who}笑着走: “vừa ĐI vừa cười”. Câu đúng, nhưng hai chân cô bé đang bay khỏi mặt đất kia!`, `${who}笑着走: “WALKS with a smile”. A good sentence, but both her feet are off the ground!`)
  : both(V('他笑着跑: vui thì vui, nhưng nhầm người.', '他笑着跑: happy, yes, but the wrong person.'), HIM);

const THREE: Record<string, Step> = {
  xc_intro: track(halves(tell({
    who: 'villager', name: () => COACH, line: () => 'sf_smile_run', next: 'xc_teach1', watch: LONG,
    enter: () => { fresh(); show('shotsmile', .5, -3.7, 1.05); coach(-1.9, -2.7, { r: .4, mood: 'wave' }); xue(2.6, -2.5, { r: -.4 }); it(-3.3, -2.6, { r: .4 }); place(4.8, .5); },
    text: () => V('Lá cờ 第一 chưa chịu hạ: cô bé vẫn chưa lên xe. Thầy bật băng quay chậm. Vẫn là Tiểu Tuyết, mà mỗi cảnh một kiểu: nhanh, chậm, cười. Chỉ thiếu mấy chữ nối!', 'The 第一 flag refuses to come down: the girl is still not on the bus. The teacher plays the tape back. It is Xiaoxue every time, but fast, slow, or smiling. Only the little linking characters are missing!'),
  }))),
  xc_teach1: track(teach({
    who: 'sandy', next: 'xc_signs',
    list: [
      { ch: '得', word: '得', only: PARTS.得, say: V('Đứng SAU việc đang làm, để nói làm RA SAO: 跑得很快, chạy rất nhanh!', 'It comes AFTER the action, to say HOW it goes: 跑得很快, runs very fast!'), does: () => { clearCloth(); show('shotfast', 0, -2, 1.05); shine(); } },
      { ch: '地', word: '地', say: V('Đứng TRƯỚC việc sắp làm, sau kiểu cách: 慢慢地走, đi một cách chầm chậm! (Trong 地铁 nó đọc là dì.)', 'It stands between the manner and the action, BEFORE the verb: 慢慢地走, walks slowly! (In 地铁 it is read dì.)'), does: () => { clearCloth(); show('shotslow', 0, -2, 1.05); shine(); } },
      { ch: '笑', word: '笑', say: V('竹 tre ở trên, 夭 ở dưới: như tre rung trong gió, CƯỜI!', '竹 bamboo on top, 夭 below: like bamboo shaking in the wind, to LAUGH!'), does: () => { clearCloth(); show('shotstroll', 0, -2, 1.05); shine(); } },
      { ch: '着', word: '着', only: PARTS.着, say: V('Giữ một việc kéo dài trong lúc làm việc khác: 笑着跑, VỪA cười VỪA chạy!', 'It keeps one thing going while you do another: 笑着跑, runs WHILE smiling!'), does: () => { clearCloth(); show('shotsmile', 0, -2, 1.05); shine(); } },
    ],
    after: V('得 và 地 đọc y hệt nhau: de. Tai không phân biệt được đâu, phải nhìn chỗ đứng: SAU việc là 得, TRƯỚC việc là 地!', '得 and 地 sound exactly the same: de. Ears cannot tell them apart, so look at the place: AFTER the action it is 得, BEFORE it 地!'),
  })),
  xc_signs: track(impostor({
    who: 'sandy', words: ['得', '地', '笑', '着'], next: 'xc_hear',
    say: V('Cùng một cô bé, ba cảnh quay. Phụ đề nào không khớp với hình?', 'The same girl in three shots. Which caption does not fit its picture?'),
    after: V('Phụ đề khớp hết! Giờ tắt chữ đi, chỉ nghe thôi.', 'Every caption fits! Now without the writing: only listen.'),
    rounds: [
      { said: V('Đúng! Cô bé vừa cười vừa chạy: 她笑着跑. Thêm lượt nữa.', 'Right! She runs with a smile: 她笑着跑. Once more.'), stands: [
        { hz: '她慢慢地走', under: thing('shotslow', .95), no: V('Ốc sên cũng theo kịp: 慢慢地走 đúng rồi.', 'Even the snail keeps up: 慢慢地走 is right.'), words: ['地'] },
        { hz: '她慢慢地走', under: thing('shotsmile', .95), lies: true, truth: '她笑着跑', said: lineOf('sf_smile_run'), words: ['地', '笑', '着'] },
        { hz: '她跑得很快', under: thing('shotfast', .95), no: V('Tóc bay, bụi mù: 跑得很快 đúng rồi.', 'Hair flying, dust behind her: 跑得很快 is right.'), words: ['得'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '她跑得很快', under: thing('shotslow', .95), lies: true, truth: '她慢慢地走', said: lineOf('sf_walk_slowly'), words: ['得', '地'] },
        { hz: '她笑着走', under: thing('shotstroll', .95), no: V('Cô bé đi và cười: 笑着走 đúng rồi.', 'She walks and smiles: 笑着走 is right.'), words: ['笑', '着'] },
        { hz: '她笑着跑', under: thing('shotsmile', .95), no: V('Cô bé chạy và cười: 笑着跑 đúng rồi.', 'She runs and smiles: 笑着跑 is right.'), words: ['笑', '着'] },
      ] },
    ],
  })),
  xc_hear: track(hearFour({
    row: SHOTS, calls: SHOT_CALLS, next: 'xc_ink1', stand: () => coach(0, -2.8, { mood: 'wave' }), name: () => COACH, label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the shot'), button: V('Cảnh này', 'This shot'), next1: NEXT,
    say: V('Nghe CẢ câu: cô bé làm gì, làm ra sao? Rồi chọn đúng cảnh quay.', 'Listen to the WHOLE sentence: what does she do, and how? Then choose the shot.'),
    after: V('Đúng cảnh cả! Nhưng Quỷ Nuốt Chữ lỡ ợ một cái, phụ đề rụng mất mấy chữ...', 'All the right shots! But the Word-Eater gave a small burp, and the captions lost a few characters...'),
  })),
  xc_ink1: track(mend({
    who: 'tripitaka', words: ['得', '地', '笑', '着'], trace: true, hide: true, next: 'xc_say',
    get only() { return { 得: PARTS.得, 着: PARTS.着, ...gaps({ 地: [3, 4, 5], 笑: [6, 7, 8, 9] }) }; },
    holes: [
      { hz: '她跑得很快', at: 2, caption: V('bạn ấy chạy rất nhanh', 'she runs very fast'), line: lineOf('sf_run_fast') },
      { hz: '她慢慢地走', at: 3, caption: V('bạn ấy đi chầm chậm', 'she walks slowly'), line: lineOf('sf_walk_slowly') },
      { hz: '你笑什么', at: 1, caption: V('bạn cười gì thế', 'what are you laughing at'), line: lineOf('sf_why_laugh') },
      { hz: '她笑着跑', at: 2, caption: V('vừa chạy vừa cười', 'runs with a smile'), line: lineOf('sf_smile_run') },
    ],
    say: i => [V('Vá phụ đề! Chỗ trống đứng SAU 跑, để nói chạy ra sao.', 'Mend the captions! The gap comes AFTER 跑, and says how she runs.'), V('Chỗ trống đứng TRƯỚC 走, sau kiểu đi.', 'The gap comes BEFORE 走, after the manner.'), V('“Bạn CƯỜI gì thế?”: tre ở trên.', '“What are you LAUGHING at?”: bamboo on top.'), V('Cười và chạy CÙNG LÚC.', 'Smiling and running AT ONCE.')][i],
    after: V('Quỷ Nuốt Chữ lí nhí xin lỗi, rồi xin làm người bấm máy chiếu.', 'The Word-Eater mumbles that it is sorry, and asks to work the projector.'),
  })),
  xc_say: track(errands(beside(() => it(-3.6, .4, { r: .4 })), {
    who: 'wukong', words: ['她', '跑', '得', '快', '慢', '地', '走', '笑', '着'], whole: true, next: 'xc_ink2',
    after: V('Bạn viết phụ đề nào, máy chiếu chạy đúng cảnh ấy!', 'Whatever caption you make, the projector plays that very shot!'),
    rounds: [
      { slots: [['她', '他'], ['跑得', '跑着'], ['很快', '很慢']], want: ['她', '跑得', '很快'], about: ['她', '得', '快'], line: lineOf('sf_run_fast'), does: caption, gag: deGag, say: V('Cảnh một, về TỐC ĐỘ của Tiểu Tuyết: BẠN ẤY CHẠY RẤT NHANH!', 'Shot one, how FAST Xiaoxue is: SHE RUNS VERY FAST!'), said: V('Vù! Cảnh hai, tua chậm.', 'Whoosh! Shot two, much slower.') },
      { slots: [['她', '他'], ['慢慢地', '慢慢得'], ['走', '跑']], want: ['她', '慢慢地', '走'], about: ['她', '地', '走'], line: lineOf('sf_walk_slowly'), does: caption, gag: diGag, say: V('Cảnh hai, về KIỂU ĐI: BẠN ẤY ĐI CHẦM CHẬM!', 'Shot two, the MANNER: SHE WALKS SLOWLY!'), said: V('Con ốc sên cũng kịp vẫy tay! Cảnh cuối.', 'Even the snail has time to wave! The last shot.') },
      { slots: [['她', '他'], ['笑着', '笑得'], ['跑', '走']], want: ['她', '笑着', '跑'], about: ['她', '着', '跑'], line: lineOf('sf_smile_run'), does: caption, gag: zheGag, say: V('Cảnh ba, HAI VIỆC cùng lúc: BẠN ẤY VỪA CHẠY VỪA CƯỜI!', 'Shot three, TWO THINGS at once: SHE RUNS WITH A SMILE!') },
    ],
  })),
  xc_ink2: track(mend({
    who: 'tripitaka', words: ['得', '地', '笑', '着'], hide: true, next: 'xc_pig',
    get only() { return gaps({ 得: PARTS.得, 着: PARTS.着, 地: [3, 4, 5], 笑: [6, 7, 8, 9] }); },
    holes: [
      { hz: '他笑着看我', at: 2, caption: V('cậu ấy cười nhìn mình', 'he looks at me with a smile'), line: lineOf('sf_smile_look') },
      { hz: '他走得很慢', at: 2, caption: V('cậu ấy đi rất chậm', 'he walks very slowly'), line: lineOf('sf_walk_slow') },
      { hz: '别笑', at: 1, caption: V('đừng cười', 'don’t laugh'), line: lineOf('sf_dont_laugh') },
      { hz: '她慢慢地跑', at: 3, caption: V('bạn ấy chạy chầm chậm', 'she runs slowly'), line: lineOf('sf_run_slowly') },
    ],
    say: i => [V('Bốn câu mới, không gợi ý! Hai việc cùng lúc: cười và nhìn. Chữ nào giữ nụ cười lại?', 'Four new sentences, and no help! Two things at once: smiling and looking. What keeps the smile going?'), V('Chỗ trống đứng sau 走, trước 很慢. Chữ de nào?', 'The gap comes after 走, before 很慢. Which de?'), V('“Đừng CƯỜI!”', '“Don’t LAUGH!”'), V('Chỗ trống đứng giữa 慢慢 và 跑. Chữ de nào?', 'The gap stands between 慢慢 and 跑. Which de?')][i],
    after: V('Không một lời nhắc, cả bốn câu đều liền lại!', 'Without any help, all four sentences are whole again!'),
  })),
  xc_pig: track(readable(lies({
    words: ['得', '地', '笑', '着'], next: 'xc_board',
    say: V('Bát Giới thuyết minh cho máy chiếu. Nghe cả câu: khớp với hình thì tới 对, không khớp thì tới 不对!', 'Pigsy narrates the tape. Listen to the whole sentence: if it fits the picture, walk to 对; if not, to 不对!'),
    after: V('Xem hết băng rồi! Ngoài kia, chiếc xe đang chạy lại chặng này, chậm bằng bước chân cô bé.', 'That was the whole tape! Outside, the bus is driving this leg again, no faster than a little girl can run.'),
    rounds: [
      { line: lineOf('sf_run_fast'), honest: false, words: ['得'], no: V('Đi ngang hàng với ốc sên mà 跑得很快 sao? Phải là 慢慢地走!', 'Side by side with a snail, and 跑得很快? It should be 慢慢地走!'), scene: () => show('shotslow', 1.1, .1, .95) },
      { line: lineOf('sf_smile_run'), honest: false, words: ['笑', '着'], no: V('Cô bé đi bộ, chân chạm đất: 笑着走 chứ không phải 笑着跑!', 'She walks, with her feet on the ground: 笑着走, not 笑着跑!'), scene: () => show('shotstroll', 1.1, .1, .95) },
      { line: lineOf('sf_walk_slowly'), honest: true, words: ['地'], no: V('Ốc sên theo kịp cô bé: 慢慢地走 đúng thật!', 'The snail keeps up with her: 慢慢地走 is true!'), scene: () => show('shotslow', 1.1, .1, .95) },
      { line: lineOf('sf_smile_run'), honest: false, words: ['笑', '着'], no: V('Cô bé chạy thật, nhưng mặt nghiêm túc, có cười đâu: 跑得很快!', 'She does run, but look at that serious face: 跑得很快!'), scene: () => show('shotfast', 1.1, .1, .95) },
    ],
  }))),
  xc_board: track(tell({
    who: 'villager', name: its, line: () => 'sf_three_aboard', next: 'xc_end', watch: LONG,
    enter: () => { show('mirrorbus', -.9, -3.1, .95); show('scorefull', 2.1, -4.8, .85); it(1.9, -2.4, { r: -.4, mood: 'cheer' }); place(4.8, .4); sfx.win(); },
    text: () => V('Tiểu Tuyết bước lên xe, tháo dải băng về đích, buộc vào gương. Lúc ấy lá cờ 第一 mới chịu hạ. Bảng điểm lật sang trang mới: 三人.', 'Xiaoxue climbs aboard, takes the finish ribbon, and ties it to the mirror. Only now does the 第一 flag come down. The scoreboard turns over: 三人.'),
  })),
  xc_end: track({
    who: 'villager', name: () => COOK, read: true, apart: true, next: 'qa_intro', watch: () => ROOM, card: () => wonCard(RACE_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('xa_intro') }],
    enter: () => { show('mirrorbus', -1.4, -3, .92); show('eatery', 2.2, -4, .95); it(1.1, -2.4, { r: .3, mood: 'cheer' }); place(4.8, .4); tomorrow(...RACE_C); sfx.win(); later(.6, () => say(lineOf('sf_cook_order'))); },
    say: V('Xe chạy chậm lại một vòng, qua cửa sổ quán ăn. Mấy tuần nay nó chỉ kịp nghe hai chữ 您要. Hôm nay, nghe trọn cả câu: 面条儿!', 'The bus takes a slower lap, past a restaurant window. For weeks it only ever caught two words, 您要. Today it hears the whole sentence: 面条儿!'),
  }),
};

for (const [steps, from] of [[ONE, 'xa_intro'], [TWO, 'xb_intro'], [THREE, 'xc_intro']] as const) onMeadow(steps, from, V('Về nhất, ghế trống', 'First place, empty seats'));
