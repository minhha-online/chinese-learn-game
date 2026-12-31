// The Pupil Too Big for the Photograph (design/stage-22-plan.md): Stage 22, at An's school. A row of children and one enormous blank space:
// chapter 1 is the first day again, chapter 2 lets the teacher take a test, chapter 3 calls the roll and finds out who is missing.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { WIDE, byEar, type Heard, type Spot } from '../play/craft';
import { fresh, poof } from '../play/feedback';
import { readable } from '../play/listen';
import { hour, onMeadow, place } from '../play/meadow/life';
import { tomorrow } from '../play/meadow/support';
import { later } from '../play/meadow/timers';
import { mend } from '../play/mend';
import { order as errands } from '../play/order';
import { V, g, me, q, solved, to, type Focus, type Step, type Target } from '../play/play';
import { child, put, shine, show, thing } from '../play/props';
import { both, halves } from '../play/text';
import { ROOM } from '../play/views';
import type { Pupil } from '../world/classphoto';
import { clearCloth, scenery, type Guest } from '../world/picnic';
import { burst, putBoard } from '../world/scene';
import { craft, gaps, impostor, lies, teach } from './feast';
import { at, beside } from './lost';
import { itsName } from './name';
import { tell } from './picnic';
import { hears } from './shop';

/** The new words of the three chapters. */
export const FIRST_DAY = ['班', '高中', '教室', '开学', '教', '本子', '笔', '书包'], TEST = ['词', '懂', '意思', '考', '考试', '题'], ROLL = ['错', '画', '名', '姓', '姓名', '介绍'];
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];
const AN = V('An An', 'An'), PUPILS = V('Các bạn trong lớp', 'The pupils'), TEACHER = V('Cô giáo', 'The teacher');
const FOUR: Focus = { ...WIDE, y: 1.5, d: 12.4, tall: { y: .8, d: 21 } };
/** The front of the classroom: who speaks, and behind them the window with the pupil outside. */
const FRONT: Focus = { ...ROOM, y: 2.5, z: -3.2, d: 9.6, pitch: .1, tall: { y: 1.2, d: 15 } };
/** Far enough back for the biggest pupil. */
const ALL: Focus = { ...ROOM, y: 3, z: -5, d: 11.5, pitch: .1, tall: { y: 1.2, d: 18.5 } };

/** In the classroom by day. pupil: how the one outside the window is seen. */
const day = (s: Step, pupil: Pupil = 0): Step => { const { enter } = s; return at('class')(Object.assign(s, { enter: () => { hour(.3); scenery.pupil = pupil; enter?.(); } })); };
const it = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, { wears: 'new', ...more }), an = (x: number, z: number, more: Partial<Guest> = {}): void => put('an', x, z, more), teacher = (x: number, z: number, more: Partial<Guest> = {}): void => put('jie', x, z, more);
/** Somebody stands before a board of characters. */
const teaches = (x: number, z: number): void => { teacher(x - .62, z + .15, { r: .3, mood: 'wave' }); show('slate大', x + .62, z - .25, .8); };
const bulb = (x: number, z: number): void => show('clsgot', x, z);

interface Row { [id: string]: { x: number; is: Both; put: (x: number) => void } }
interface Call { need: string; words: string[]; short: string; full: string; meant: Both }
const fourByEar = (o: { who: Both; row: Row; calls: Call[]; next: string; say: Both; after: Both; label: Both; stand: () => void; pupil?: Pupil }): Step => {
  const lay = (): void => { clearCloth(); for (const s of Object.values(o.row)) s.put(s.x); o.stand(); };
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: [...new Set(o.calls.flatMap(c => c.words))], from: [2.8, 4.8], folk: [], next: o.next, watch: FOUR, enter: lay, calm: lay,
    spots: Object.fromEntries(Object.entries(o.row).map(([k, { x }]): [string, Spot] => [k, { x, z: 1, y: 3.3, button: V('Cái này', 'This one') }])), say: o.say, after: () => o.after,
    rounds: () => o.calls.map((c): Heard => ({ line: hears(c.short, c.full), need: c.need, words: c.words, win: () => sfx.good(), next: V('Đúng rồi! Nghe tiếp nhé.', 'Right! Listen again.'), wrong: id => both(o.row[id].is, c.meant) })),
  });
  return day(readable(Object.assign(s, { label: o.label, name: () => o.who })), o.pupil);
};
/** What a wrong order gets: each one its own answer. */
const answers = (all: Record<string, Both>) => (got: string[]): Both => all[got.join('')];
const NEXT = V('Đúng rồi! Thêm lượt nữa.', 'Right! Once more.'), NONE = V('', '');

// ---- Chapter 1: first day again ----------------------------------------------------------------------------------------------------
const SCHOOL: Row = {
  class: { x: -4.2, put: x => show('clsgroup', x, .1, .95), is: V('Mười bạn đứng chung một nhóm: 班, lớp.', 'Ten pupils in one group: 班, a class.') },
  gate: { x: -1.4, put: x => show('clsgate', x, .1, .84), is: V('Ngôi trường ba tầng của các anh chị lớn: 高中.', 'The three-storey school of the big ones: 高中.') },
  day: { x: 1.4, put: x => show('clsday', x, .1, .95), is: V('Tờ lịch khoanh đỏ, có bóng bay: 开学.', 'A red ring on the calendar, and balloons: 开学.') },
  room: { x: 4.2, put: x => show('clsroom', x, .1, .9), is: V('Bảng đen và bàn ghế: 教室.', 'A blackboard and desks: 教室.') },
};
const SCHOOL_CALLS: Call[] = [
  { need: 'gate', words: ['高中'], short: 'cp_high', full: 'cp_high_not', meant: V('An nói 我上高中: học CẤP BA.', 'An said 我上高中: HIGH SCHOOL.') },
  { need: 'day', words: ['开学'], short: 'cp_today_starts', full: 'cp_today_starts_not', meant: V('An nói 今天开学: hôm nay KHAI GIẢNG.', 'An said 今天开学: SCHOOL STARTS today.') },
  { need: 'class', words: ['班'], short: 'cp_class_one', full: 'cp_class_one_not', meant: V('An nói 我在一班: LỚP Một.', 'An said 我在一班: CLASS One.') },
  { need: 'room', words: ['教室'], short: 'cp_in_room', full: 'cp_in_room_not', meant: V('An nói 老师在教室: trong PHÒNG HỌC.', 'An said 老师在教室: in the CLASSROOM.') },
];
const DESK: Row = {
  note: { x: -4.2, put: x => show('clsnote', x, .1, .95), is: V('Quyển vở xanh: 本子.', 'The green notebook: 本子.') },
  teach: { x: -1.4, put: x => teaches(x, .1), is: V('Cô đứng bên bảng: 教, dạy.', 'She stands at the board: 教, to teach.') },
  bag: { x: 1.4, put: x => show('clsbagon', x, .1, 1), is: V('Cặp sách nằm trên bàn: 书包.', 'The schoolbag on the table: 书包.') },
  pen: { x: 4.2, put: x => show('clspen', x, .1, .95), is: V('Cây bút to đùng: 笔.', 'The big pen: 笔.') },
};
const DESK_CALLS: Call[] = [
  { need: 'bag', words: ['书包'], short: 'cp_bag_table', full: 'cp_bag_table_not', meant: V('Bạn vừa nghe 书包: CẶP SÁCH.', 'What you heard was 书包: the SCHOOLBAG.') },
  { need: 'pen', words: ['笔'], short: 'cp_no_pen', full: 'cp_no_pen_not', meant: V('Bạn vừa nghe 没有笔: thiếu BÚT. Mang bút tới!', 'What you heard was 没有笔: no PEN. Bring one!') },
  { need: 'note', words: ['本子'], short: 'cp_notebook', full: 'cp_notebook_not', meant: V('Bạn vừa nghe 我的本子: quyển VỞ.', 'What you heard was 我的本子: the NOTEBOOK.') },
  { need: 'teach', words: ['教'], short: 'cp_teaches', full: 'cp_teaches_not', meant: V('Bạn vừa nghe 她教汉语: cô ấy DẠY.', 'What you heard was 她教汉语: she TEACHES.') },
];
const swap = ([who, verb, what]: string[], right: boolean): void => {
  clearCloth(); if (who === '她') an(-1.3, .2, { r: .4, mood: right ? 'cheer' : 'wave', bite: verb === '吃' }); else put('pigsy', -1.3, .2, { r: .4, mood: 'wave', bowl: verb === '吃' });
  show(what === '汉语' ? 'slate大' : 'bread', 1.1, 0, .9); teacher(2.9, .5, { r: -.6, mood: right ? 'cheer' : '' }); if (right) scenery.pupil = 1; poof(right);
};
const SWAP = answers({
  她教面包: V('她教面包: “Cô ấy dạy bánh mì.” Ổ bánh ngồi ngay ngắn, nhưng không chịu giơ tay.', '她教面包: “She teaches bread.” The loaf sits up straight, but never raises a hand.'),
  她吃汉语: V('她吃汉语: “Cô ấy ăn tiếng Trung.” Quỷ Nuốt Chữ đỏ mặt: chuyện đó nó bỏ rồi mà!', '她吃汉语: “She eats Chinese.” The Word-Eater blushes: it has given that up!'),
  她吃面包: V('她吃面包: “Cô ấy ăn bánh mì.” Rộp rộp! Cả lớp vẫn ngồi chờ bài học.', '她吃面包: “She eats bread.” Crunch! The class is still waiting for its lesson.'),
  我教汉语: V('我教汉语: “TÔI dạy tiếng Trung.” Bát Giới nhảy lên bục ngay. Người dạy là CÔ ẤY: 她!', '我教汉语: “I teach Chinese.” Pigsy jumps onto the platform. It is SHE who teaches: 她!'),
  我教面包: V('我教面包: “Tôi dạy bánh mì.” Bát Giới giảng rất say sưa, ổ bánh thì ngủ gật.', '我教面包: “I teach bread.” Pigsy lectures with passion. The loaf dozes off.'),
  我吃汉语: V('我吃汉语: “Tôi ăn tiếng Trung.” Bát Giới liếm thử bảng đen: toàn vị phấn.', '我吃汉语: “I eat Chinese.” Pigsy licks the blackboard. It tastes of chalk.'),
  我吃面包: V('我吃面包: “Tôi ăn bánh mì.” Bát Giới gật đầu: câu này hắn thuộc nhất!', '我吃面包: “I eat bread.” Pigsy nods: that is the sentence he knows best!'),
});
const hand = ([, who, what]: string[], right: boolean): void => {
  clearCloth(); an(-1.6, .2, { r: .4, mood: right ? 'cheer' : 'sad' }); if (who === '给猫') show('cat', 1.6, .2, 1.2); show(what === '笔' ? 'clspen' : 'clsbag', who === '给猫' ? 3 : .2, .2, .72); teacher(-3.4, .3, { r: .5 }); scenery.pupil = 1; poof(right);
};
const HAND = answers({
  请给她书包: V('请给她书包: “Xin đưa cặp cho cô ấy.” An đeo cặp lên vai, nhưng cặp thì viết sao được.', '请给她书包: “Please give her a schoolbag.” An puts it on, but nobody can write with a bag.'),
  请给猫笔: V('请给猫笔: “Xin đưa bút cho mèo.” Mèo đẩy cây bút lăn khỏi bàn: cộp!', '请给猫笔: “Please give the cat a pen.” The cat pushes it off the table: clack!'),
  请给猫书包: V('请给猫书包: “Xin đưa cặp cho mèo.” Mèo chui tọt vào trong, chỉ thò mỗi cái đuôi.', '请给猫书包: “Please give the cat a schoolbag.” It climbs in, and only the tail looks out.'),
  不给她笔: V('不给她笔: “KHÔNG đưa bút cho cô ấy.” An chìa tay ra mà chẳng ai đưa. Nói 请 nhé!', '不给她笔: “DON’T give her a pen.” An holds out her hand for nothing. Say 请!'),
  不给她书包: V('不给她书包: “Không đưa cặp cho cô ấy.” Đúng là cô ấy không cần cặp, nhưng bút đâu?', '不给她书包: “Don’t give her a schoolbag.” True, she needs none. But where is the pen?'),
  不给猫笔: V('不给猫笔: “Không đưa bút cho mèo.” Rất khôn ngoan! Nhưng An vẫn đang chờ.', '不给猫笔: “Don’t give the cat a pen.” Very wise! But An is still waiting.'),
  不给猫书包: V('不给猫书包: “Không đưa cặp cho mèo.” Mèo cuộn tròn nằm giận. An vẫn chưa có bút.', '不给猫书包: “Don’t give the cat a schoolbag.” It curls up and sulks. An still has no pen.'),
});

const ONE: Record<string, Step> = {
  ya_intro: day(halves(tell({
    who: 'villager', name: () => AN, line: () => 'cp_today_starts', next: 'ya_teach1', watch: FRONT,
    enter: () => { fresh(); show('clsbefore', -.55, -4.4, 1); an(-2.75, -2.9, { r: .4, mood: 'wave' }); it(1.75, -2.8, { r: -.4 }); teacher(2.85, -3.2, { r: -.3 }); place(5, .8); },
    text: () => V(`Trong quyển vở gối đầu của người khuân vác có tấm ảnh lớp An: một hàng bạn nhỏ, rồi một khoảng trống khổng lồ. ${itsName()} thề là nó không ăn! Ngoài cửa sổ có một cái bóng rất to...`, `In the exercise book the porter slept on was a photograph of An’s class: a row of children, and one enormous blank space. ${itsName()} swears it did not eat anybody! Outside the window is a very big shadow...`),
  }))),
  ya_teach1: day(teach({ who: 'sandy', next: 'ya_signs1', list: [
    { ch: '班', word: '班', only: PARTS.班, say: V('Lần trước là 上班. Con dao chia ngọc ra từng nhóm: ở trường, một nhóm là một...', 'You know it from 上班. A knife parts the jade into groups: at school, a group is a...'), does: () => { clearCloth(); show('clsgroup', 0, -2.2, 1.1); shine(); } },
    { ch: '高', word: '高中', only: PARTS.高, say: V('Chữ này vẽ tòa lầu cao. Viết tầng dưới! 高 + 中 là trường của các anh chị lớn.', 'A tall building. Write its lower floor! 高 + 中 is the school of the big ones.'), does: () => { clearCloth(); show('clsgate', 0, -2.2, 1); shine(); } },
    { ch: '室', word: '教室', say: V('Mái nhà ở trên: một căn phòng. Phòng để dạy học là...', 'A roof on top: a room. A room to teach in is a...'), does: () => { clearCloth(); show('clsroom', 0, -2.2, 1.1); shine(); } },
    { ch: '开', word: '开学', say: V('Hai cánh cổng MỞ ra. Mở cửa cho việc học!', 'Two gates OPEN. Open them to learning!'), does: () => { clearCloth(); show('clsday', 0, -2.2, 1.1); shine(); } },
  ], after: V('班 lớp, 高中 cấp ba, 教室 phòng học, 开学 khai giảng.', '班 a class, 高中 high school, 教室 a classroom, 开学 school starts.') })),
  ya_signs1: day(impostor({ who: 'sandy', words: ['班', '高中', '教室', '开学'], next: 'ya_hear1', say: V('Gió khai giảng thổi tung biển chỉ đường. Tấm nào treo sai? Đi tới đó!', 'The first-day wind has mixed up the school signs. Which one hangs in the wrong place? Walk there!'), after: V('Biển về đúng chỗ. Giờ nghe An dẫn đường.', 'The signs are right again. Now listen: An shows the way.'), rounds: [
    { said: NEXT, stands: [
      { hz: '高中', under: thing('clsgate', .88), no: V('Trường ba tầng của các anh chị lớn: 高中 đúng rồi.', 'The three-storey school of the big ones: 高中 is right.') },
      { hz: '开学', under: thing('clsroom'), lies: true, truth: '教室' },
      { hz: '班', under: thing('clsgroup'), no: V('Mười bạn chung một nhóm: 班 đúng rồi.', 'Ten pupils in one group: 班 is right.') },
    ] },
    { said: NONE, stands: [
      { hz: '高中', under: thing('clsday'), lies: true, truth: '开学' },
      { hz: '教室', under: thing('clsroom'), no: V('Có bảng, có bàn ghế: 教室 đúng rồi.', 'A blackboard and desks: 教室 is right.') },
      { hz: '高中', under: thing('clsgate', .88), no: V('Tấm này treo đúng cổng trường cấp ba. Có một tấm 高中 khác treo nhầm kia!', 'This one hangs at the high school, where it belongs. The other 高中 does not!') },
    ] },
  ] })),
  ya_hear1: fourByEar({ who: AN, row: SCHOOL, calls: SCHOOL_CALLS, next: 'ya_ink1', stand: () => an(0, -2.6, { mood: 'wave' }), label: V('Nghe An dẫn đường', 'Listen to An'), say: V('An nói rất nhanh vì sợ muộn học. Bạn ấy nói về cái nào? Đi tới đó!', 'An talks fast, she is afraid to be late. Which one does she mean? Walk there!'), after: V('Vừa kịp chuông reo! Vào chỗ thôi.', 'Just in time for the bell! Take your seats.') }),
  ya_ink1: day(mend({ who: 'tripitaka', words: ['班', '高中', '教室', '开学'], trace: true, next: 'ya_teach2', get only() { return { 班: PARTS.班, 高: PARTS.高, ...gaps({ 室: [3, 4, 5, 6, 7, 8] }) }; },
    holes: [{ hz: '一班', at: 1, caption: V('lớp Một', 'Class One'), line: '班' }, { hz: '高中', at: 0, caption: V('cấp ba', 'high school') }, { hz: '教室', at: 1, caption: V('phòng học', 'classroom') }, { hz: '开学', at: 0, caption: V('khai giảng', 'school starts') }],
    say: i => [V('Viết biển mới cho cổng trường. Lớp Một: chữ LỚP.', 'New signs for the school. Class One: write CLASS.'), V('Trường cấp ba: chữ CAO.', 'High school: write HIGH.'), V('Phòng học: chữ PHÒNG.', 'Classroom: write ROOM.'), V('Khai giảng: chữ MỞ.', 'School starts: write OPEN.')][i],
    after: V('Bốn tấm biển còn ướt mực. Cái bóng ngoài cửa sổ cúi xuống đọc từng tấm.', 'Four signs, the ink still wet. The shadow outside bends down to read each of them.') })),
  ya_teach2: day(teach({ who: 'tripitaka', next: 'ya_signs2', list: [
    { ch: '教', word: '教', only: PARTS.教, say: V('Bên trái có đứa trẻ 子. Viết bàn tay cầm que chỉ bài! Đứng một mình, đọc là jiāo.', 'A child 子 on the left. Write the hand with the pointer! On its own, it is read jiāo.'), does: () => { clearCloth(); teaches(0, -2.1); shine(); } },
    { ch: '本', word: '本子', say: V('Bạn quen nó rồi: 一本书. Thêm 子 là thứ để viết bài.', 'You know it from 一本书. Add 子, and you can write in it.'), does: () => { clearCloth(); show('clsnote', 0, -2.2, 1.1); shine(); } },
    { ch: '笔', word: '笔', only: PARTS.笔, say: V('Trên là ống tre. Viết chùm lông ở dưới!', 'A bamboo handle on top. Write the tuft of hair below!'), does: () => { clearCloth(); show('clspen', 0, -2.2, 1.1); shine(); } },
    { ch: '包', word: '书包', say: V('面包, 包子, giờ lại 包! Lần này bọc sách, đừng cắn.', '面包, 包子, and now 包 again! This time it wraps books. Do not bite.'), does: () => { clearCloth(); show('clsbag', 0, -2.2, 1.1); shine(); } },
  ], after: V('教 dạy, 本子 vở, 笔 bút, 书包 cặp sách.', '教 to teach, 本子 a notebook, 笔 a pen, 书包 a schoolbag.') })),
  ya_signs2: day(impostor({ who: 'sandy', words: ['教', '本子', '笔', '书包'], next: 'ya_hear2', say: V('Dán nhãn đồ dùng trước giờ học. Tấm nào dán sai?', 'Labels for everything before the lesson. Which one is wrong?'), after: V('Đồ dùng đủ cả. Cô bắt đầu hỏi!', 'Everything is ready, and the teacher begins to ask!'), rounds: [
    { said: NEXT, stands: [
      { hz: '本子', under: thing('clsnote'), no: V('Bìa xanh, giấy trắng: 本子 đúng rồi.', 'A green cover and white pages: 本子 is right.') },
      { hz: '笔', under: thing('clspen'), no: V('Ngòi vàng, nắp xanh: 笔 đúng rồi.', 'A golden nib and a blue cap: 笔 is right.') },
      { hz: '书包', under: teaches, lies: true, truth: '教' },
    ] },
    { said: NONE, stands: [
      { hz: '教', under: teaches, no: V('Cô đang chỉ lên bảng: 教 đúng rồi.', 'She points at the board: 教 is right.') },
      { hz: '本子', under: thing('clsbag', .9), lies: true, truth: '书包' },
      { hz: '本子', under: thing('clsnote'), no: V('Đây đúng là quyển vở. Tấm 本子 kia mới dán nhầm!', 'This really is the notebook. The other 本子 is the wrong one!') },
    ] },
  ] })),
  ya_hear2: fourByEar({ who: PUPILS, row: DESK, calls: DESK_CALLS, next: 'ya_say', stand: () => an(0, -2.6, { mood: 'wave' }), label: V('Nghe rồi đưa đúng đồ', 'Listen and fetch'), say: V('Cả lớp thi nhau gọi cô. Mỗi câu nói về thứ nào? Đi tới đó!', 'The whole class is calling at once. What is each of them about? Walk there!'), after: V('Ai cũng đủ đồ. Bỗng cô đứng dậy... và nhường bục giảng!', 'Everybody has what they need. Then the teacher stands up... and gives her place away!') }),
  ya_say: day(errands(beside(() => { an(-3.2, .2, { r: .5 }); }), { who: 'pigsy', words: ['她', '教', '汉语', '请', '给', '笔'], whole: true, next: 'ya_ink2', after: V('An viết chữ đầu tiên lên bảng và hỏi: “Ai biết?” Ngoài cửa sổ, cái cần gạt nước cứ giơ lên giơ xuống!', 'An writes her first character on the board and asks: “Who knows it?” Outside the window, a windscreen wiper goes up and down!'), rounds: [
    { slots: [['她', '我'], ['教', '吃'], ['汉语', '面包']], want: ['她', '教', '汉语'], line: lineOf('cp_teaches'), does: swap, gag: SWAP, say: V('Hôm nay đổi chỗ: An làm cô giáo! Báo cho cả lớp: CÔ ẤY DẠY TIẾNG TRUNG.', 'Today they swap places, and An is the teacher! Tell the class: SHE TEACHES CHINESE.'), said: V('An đặt câu hỏi đầu tiên. Cái bóng ngoài kia giơ... cần gạt nước!', 'An asks her first question. The shadow outside puts up... a windscreen wiper!') },
    { slots: [['请', '不'], ['给她', '给猫'], ['笔', '书包']], want: ['请', '给她', '笔'], about: ['请', '给', '笔'], line: lineOf('cp_give_her'), does: hand, gag: HAND, say: V('Bút phải về tay người đang dạy, dù người đó ngồi ghế nhỏ: XIN ĐƯA CÔ ẤY BÚT.', 'The pen goes to whoever is teaching, even from the smaller chair: PLEASE GIVE HER A PEN.') },
  ] }), 0),
  ya_ink2: day(mend({ who: 'tripitaka', words: ['教', '本子', '笔', '书包'], hide: true, next: 'ya_pig', get only() { return { 教: PARTS.教, 笔: PARTS.笔, ...gaps({ 本: [4], 包: [2, 3, 4] }) }; },
    holes: [{ hz: '教', at: 0, caption: V('dạy', 'to teach') }, { hz: '本子', at: 0, caption: V('vở', 'notebook') }, { hz: '笔', at: 0, caption: V('bút', 'pen') }, { hz: '书包', at: 1, caption: V('cặp sách', 'schoolbag') }],
    say: i => [V('Cô bé An chấm bài: viết lại từ trí nhớ! “Dạy”.', 'An marks your work: write from memory! “To teach”.'), V('“Vở”: chữ đầu.', '“Notebook”: the first character.'), V('“Bút”.', '“Pen”.'), V('“Cặp sách”: chữ sau, cái bọc.', '“Schoolbag”: the second one, the wrapping.')][i],
    after: V('Bốn điểm mười! Bát Giới xin đọc bài trước lớp.', 'Full marks, four times! Pigsy asks to read to the class.') }), 1),
  ya_pig: day(readable(lies({ words: ['教', '笔', '书包', '开学'], next: 'ya_end', say: V('Bát Giới đọc to từng câu. Đúng như cảnh trước mắt thì 对, sai thì 不对!', 'Pigsy reads aloud. If it is what you see, 对. If not, 不对!'), after: V('Bát Giới được một điểm cộng vì giọng to.', 'Pigsy gets one extra point, for being loud.'), rounds: [
    { line: lineOf('cp_no_pen'), honest: false, words: ['笔'], no: V('Cây bút to đùng ngay cạnh hắn, mà hắn bảo 没有笔!', 'An enormous pen stands right beside him, and he says 没有笔!'), scene: () => show('clspen', 1.3, .1, 1) },
    { line: lineOf('cp_teaches'), honest: true, words: ['教'], no: V('Cô đang chỉ lên bảng: 她教汉语 đúng thật!', 'She is pointing at the board: 她教汉语 is true!'), scene: () => teaches(1.3, .1) },
    { line: lineOf('cp_today_starts'), honest: true, words: ['开学'], no: V('Lịch khoanh đỏ, bóng bay đầy cổng: 开学 đúng thật!', 'A red ring on the calendar, and balloons: 开学 is true!'), scene: () => show('clsday', 1.3, .1, .95) },
    { line: lineOf('cp_bag_table'), honest: false, words: ['书包'], no: V('Cặp nằm DƯỚI gầm bàn cơ mà, có ở trên bàn đâu!', 'The bag lies UNDER the table, not on it!'), scene: () => show('clsbagoff', 1.3, .1, 1.05) },
  ] })), 1),
  ya_end: day({ who: 'wukong', read: true, apart: true, next: 'yb_intro', watch: () => FRONT, card: () => wonCard(FIRST_DAY, g),
    enter: () => { an(-1.7, -2.9, { r: .3, mood: 'cheer' }); teacher(1.7, -3, { r: -.3, mood: 'cheer' }); it(0, -2.6, { mood: 'cheer' }); place(4.9, .6); tomorrow(...FIRST_DAY); sfx.win(); },
    say: V('Tan buổi học đầu tiên. Ngoài cửa sổ, cần gạt nước vẫn giơ cao: có ai đó còn muốn phát biểu. Học tiếp hay nghỉ?', 'The first lesson is over. Outside the window the wiper is still up: somebody has more to say. Another lesson, or a rest?') }, 1),
};

// ---- Chapter 2: the teacher takes a test ------------------------------------------------------------------------------------------------
const WORDS_ROW: Row = {
  quiz: { x: -4.2, put: x => show('clsquiz', x, .1), is: V('Đây là câu hỏi số một trong bài.', 'This is question one of the test.') },
  mean: { x: -1.4, put: x => show('clsmean', x, .1), is: V('Từ và hình đi cùng nhau: 意思, ý nghĩa.', 'A word with its picture: 意思, the meaning.') },
  word: { x: 1.4, put: x => show('clsword', x, .1), is: V('Tấm thẻ hỏi cách ĐỌC một từ: 词.', 'The card asks how to READ a word: 词.') },
  got: { x: 4.2, put: x => bulb(x, .1), is: V('Bóng đèn sáng trên đầu, bạn ấy đã hiểu: 懂.', 'A light bulb over the head: this one understands, 懂.') },
};
const WORD_CALLS: Call[] = [
  { need: 'word', words: ['词'], short: 'cp_how_read', full: 'cp_how_read_not', meant: V('Câu này hỏi 这个词怎么读: TỪ này ĐỌC sao?', 'That was 这个词怎么读: how do you READ this WORD?') },
  { need: 'got', words: ['懂'], short: 'cp_got_it', full: 'cp_got_it_not', meant: V('Câu này là 我听懂了: nghe HIỂU rồi!', 'That was 我听懂了: I UNDERSTOOD!') },
  { need: 'mean', words: ['意思'], short: 'cp_meaning', full: 'cp_meaning_not', meant: V('Câu này hỏi 什么意思: NGHĨA là gì?', 'That was 什么意思: what does it MEAN?') },
];
const TEST_ROW: Row = {
  eve: { x: -4.2, put: x => show('clseve', x, .1), is: V('Tờ lịch NGÀY MAI có bài thi: 考试.', 'TOMORROW’s page has an exam on it: 考试.') },
  word: { x: -1.4, put: x => show('clsword', x, .1), is: V('Đây chỉ là tấm thẻ từ: 词.', 'This is only a word card: 词.') },
  quiz: { x: 1.4, put: x => show('clsquiz', x, .1), is: V('Câu số một trong bài: 第一题.', 'Question one: 第一题.') },
  sheet: { x: 4.2, put: x => show('clssheet', x, .1), is: V('Bài kiểm tra đang úp, có đồng hồ: 考.', 'A test nobody has seen yet, and a clock: 考.') },
};
const TEST_CALLS: Call[] = [
  { need: 'sheet', words: ['考'], short: 'cp_test_what', full: 'cp_test_what_not', meant: V('Cô hỏi 今天考什么: hôm nay KIỂM TRA gì?', 'She asked 今天考什么: what is TESTED today?') },
  { need: 'quiz', words: ['题'], short: 'cp_first_q', full: 'cp_first_q_not', meant: V('Cô hỏi 第一题: CÂU số một.', 'She asked about 第一题: QUESTION one.') },
  { need: 'eve', words: ['考试'], short: 'cp_exam', full: 'cp_exam_not', meant: V('Cô nói 明天有考试: MAI có KỲ THI.', 'She said 明天有考试: there is an EXAM TOMORROW.') },
];
const askMean = ([what]: string[], right: boolean): void => { clearCloth(); if (what === '这只猫') show('cat', 1.3, .1, 1.3); else show(right ? 'clsmean' : 'clsword', 1.4, 0); teacher(-1.6, .2, { r: .4, mood: right ? 'cheer' : '' }); it(3.3, .5, { r: -.5, mood: right ? 'cheer' : 'wave' }); poof(right); };
const ASK_MEAN = answers({
  这个词是什么衣服: V('这个词是什么衣服: “Từ này là quần áo gì?” Quỷ Nuốt Chữ mặc thử tấm thẻ: hơi chật.', '这个词是什么衣服: “What clothes is this word?” The Word-Eater tries the card on. A little tight.'),
  这个词吃什么意思: V('这个词吃什么意思: “Từ này ăn nghĩa gì?” Từ không ăn. Từ chỉ bị ăn thôi, nó biết rõ lắm.', '这个词吃什么意思: “What meaning does this word eat?” Words do not eat. They get eaten, it knows.'),
  这个词吃什么衣服: V('这个词吃什么衣服: “Từ này ăn quần áo gì?” Cô giáo vội giữ chặt cái khăn.', '这个词吃什么衣服: “What clothes does this word eat?” The teacher holds on to her scarf.'),
  这只猫是什么意思: V('这只猫是什么意思: “CON MÈO này nghĩa là gì?” Mèo cũng không biết. Hỏi về TỪ cơ: 词!', '这只猫是什么意思: “What does this CAT mean?” The cat has no idea. Ask about the WORD: 词!'),
  这只猫是什么衣服: V('这只猫是什么衣服: “Con mèo này là quần áo gì?” Ấm như khăn quàng, nhưng không phải.', '这只猫是什么衣服: “What clothes is this cat?” As warm as a scarf, but no.'),
  这只猫吃什么意思: V('这只猫吃什么意思: “Con mèo này ăn nghĩa gì?” Mèo ăn cá. Nghĩa thì để cho mình học!', '这只猫吃什么意思: “What meaning does this cat eat?” Cats eat fish. Leave the meanings to us!'),
  这只猫吃什么衣服: V('这只猫吃什么衣服: “Con mèo này ăn quần áo gì?” Ai đó vừa mất một chiếc tất.', '这只猫吃什么衣服: “What clothes does this cat eat?” Somebody is missing a sock.'),
});
const askHow = ([what, , verb]: string[], right: boolean): void => { clearCloth(); show(what === '第一题' ? 'clsquiz' : 'tome第一课', 1.4, 0); teacher(-1.6, .2, { r: .4, mood: right ? 'cheer' : '', bite: verb === '吃' }); it(3.3, .5, { r: -.5, mood: right ? 'cheer' : 'wave' }); poof(right); };
const ASK_HOW = answers({
  第一题怎么吃: V('第一题怎么吃: “Câu một ĂN thế nào?” Quỷ Nuốt Chữ biết, nhưng giả vờ quên. Làm bài là 做!', '第一题怎么吃: “How do you EAT question one?” The Word-Eater knows, but pretends not to. To do it is 做!'),
  第一题什么时候做: V('第一题什么时候做: “Câu một KHI NÀO làm?” “Ngay bây giờ!” Nhưng cô cần biết CÁCH làm: 怎么.', '第一题什么时候做: “WHEN do I do question one?” “Now!” But she needs to know HOW: 怎么.'),
  第一题什么时候吃: V('第一题什么时候吃: “Khi nào ăn câu một?” Cả lớp nhìn đồng hồ: chưa tới giờ cơm.', '第一题什么时候吃: “When do we eat question one?” The class looks at the clock: not lunch yet.'),
  第一课怎么做: V('第一课怎么做: “BÀI HỌC một làm thế nào?” Bài đó học rồi! Đang kẹt ở CÂU một: 第一题.', '第一课怎么做: “How do you do LESSON one?” That is behind us! She is stuck at QUESTION one: 第一题.'),
  第一课怎么吃: V('第一课怎么吃: “Bài một ăn thế nào?” Thêm chút muối, Bát Giới góp ý.', '第一课怎么吃: “How do you eat lesson one?” With a little salt, says Pigsy.'),
  第一课什么时候做: V('第一课什么时候做: “Bài một khi nào làm?” Từ sáng rồi! Cô đang làm bài thi cơ mà.', '第一课什么时候做: “When do we do lesson one?” This morning! Now she is in the middle of a test.'),
  第一课什么时候吃: V('第一课什么时候吃: “Bài một khi nào ăn?” Quyển sách sợ hãi gập lại.', '第一课什么时候吃: “When do we eat lesson one?” The book shuts itself in fear.'),
});

const TWO: Record<string, Step> = {
  yb_intro: day(halves(tell({
    who: 'villager', name: () => TEACHER, line: () => 'cp_meaning', next: 'yb_teach1', watch: FRONT,
    enter: () => { fresh(); show('clsword', 0, -4.2, 1.05); it(1.75, -2.9, { r: -.3, mood: 'wave' }); teacher(-1.9, -2.9, { r: .4, mood: 'wave' }); place(5, .8); },
    text: () => V(`Hôm nay cô giáo ngồi ghế học trò. ${itsName()} giảng bài: 车站 là gì? Nó từng nuốt từ này, nên biết rõ từng nét. Cô giơ tay, và cố tình hiểu sai hết!`, `Today the teacher takes a pupil’s chair. ${itsName()} gives the lesson: what is a 车站? It once swallowed that word, and knows every stroke. She raises her hand, and gets everything wrong on purpose!`),
  })), 1),
  yb_teach1: day(teach({ who: 'tripitaka', next: 'yb_signs1', list: [
    { ch: '词', word: '词', say: V('Bên trái là lời nói 讠. Một mẩu lời nói là một...', 'Speech 讠 is on the left. One piece of speech is a...'), does: () => { clearCloth(); show('clsword', 0, -2.2, 1.1); shine(); } },
    { ch: '懂', word: '懂', only: PARTS.懂, say: V('Chữ này dài quá, bạn chỉ viết trái tim 忄. Bài học vào tới tim là...', 'A long one, so write only its heart 忄. When a lesson reaches your heart, you...'), does: () => { clearCloth(); show('clsgot', 0, -2.2, 1.1); shine(); } },
    { ch: '意', word: '意思', only: PARTS.意, say: V('Lại một trái tim, lần này nằm ở dưới: 心.', 'Another heart, below this time: 心.'), does: () => { clearCloth(); show('clsmean', 0, -2.2, 1.1); shine(); } },
    { ch: '思', word: '意思', say: V('Ruộng 田 trên trái tim 心. Ghép lại, 意思 là...', 'A field 田 over a heart 心. Together, 意思 is the...'), does: () => { clearCloth(); show('clsmean', 0, -2.2, 1.1); shine(); } },
  ], after: V('词 từ, 懂 hiểu, 意思 ý nghĩa. Ba trái tim trong một bài!', '词 a word, 懂 to understand, 意思 meaning. Three hearts in one lesson!') }), 1),
  yb_signs1: day(impostor({ who: 'sandy', words: ['词', '懂', '意思'], next: 'yb_hear1', say: V('Quỷ Nuốt Chữ dán nhãn cho bài giảng của nó. Tấm nào sai?', 'The Word-Eater has put labels on its lesson. Which one is wrong?'), after: V('Sửa xong. Giờ tới phần hỏi đáp!', 'Corrected. Now for questions!'), rounds: [
    { said: NEXT, stands: [
      { hz: '懂', under: thing('clsmean'), lies: true, truth: '意思' },
      { hz: '词', under: thing('clsword'), no: V('Một từ viết trên thẻ: 词 đúng rồi.', 'A word written on a card: 词 is right.') },
      { hz: '懂', under: bulb, no: V('Bóng đèn sáng trên đầu, bạn ấy hiểu rồi: 懂 đúng. Tấm 懂 kia mới sai.', 'A light bulb over the head: 懂 is right here. The other 懂 is not.') },
    ] },
    { said: NONE, stands: [
      { hz: '意思', under: thing('clsmean'), no: V('Từ nối với hình của nó: 意思 đúng rồi.', 'The word leads to its picture: 意思 is right.') },
      { hz: '词', under: thing('clsword'), no: V('Tấm thẻ này đúng là một từ. Tấm 词 kia mới dán nhầm!', 'This card really is a word. The other 词 is the wrong one!') },
      { hz: '词', under: bulb, lies: true, truth: '懂' },
    ] },
  ] }), 1),
  yb_hear1: fourByEar({ who: PUPILS, row: WORDS_ROW, calls: WORD_CALLS, next: 'yb_ink1', pupil: 1, stand: () => an(0, -2.6, { mood: 'wave' }), label: V('Nghe câu hỏi trong lớp', 'Listen to the class'), say: V('Muốn biết cách ĐỌC, muốn biết NGHĨA, hay đã HIỂU? Nghe rồi đi tới đúng chỗ!', 'Do they want to know how it is READ, what it MEANS, or do they UNDERSTAND? Listen and walk there!'), after: V('Quỷ Nuốt Chữ trả lời hết, không nuốt câu nào.', 'The Word-Eater answers everything, and swallows nothing.') }),
  yb_ink1: day(mend({ who: 'tripitaka', words: ['车站', '词', '懂', '意思'], trace: true, next: 'yb_teach2', get only() { return { 懂: PARTS.懂, 意: PARTS.意, ...gaps({ 词: [2, 3, 4, 5, 6], 思: [5, 6, 7, 8] }) }; },
    holes: [{ hz: '车站', at: 0, caption: V('bến xe', 'bus stop') }, { hz: '词', at: 0, caption: V('từ', 'word') }, { hz: '听懂', at: 1, caption: V('nghe hiểu', 'to understand'), line: '懂' }, { hz: '意思', at: [0, 1], caption: V('ý nghĩa', 'meaning') }],
    say: i => [V('Cô viết “bến xe” mà bỏ trống chữ XE. Điền giúp cô!', 'The teacher wrote “bus stop” and left out VEHICLE. Fill it in!'), V('Cả cái đó gọi là một “từ”.', 'The whole thing is called a “word”.'), V('Nghe tới tận tim là “hiểu”.', 'When it reaches the heart, you “understand”.'), V('Và nó có “ý nghĩa”: hai chữ, hai trái tim.', 'And it has a “meaning”: two characters, two hearts.')][i],
    after: V('Cô gật gù: “Giờ thì tôi hiểu rồi!” Rồi cô xin... một bài kiểm tra.', '“Now I understand!” says the teacher. And she asks for... a test.') }), 1),
  yb_teach2: day(teach({ who: 'sandy', next: 'yb_signs2', list: [
    { ch: '考', word: '考', say: V('Nửa trên giống 老 của 老师. Thầy cô úp tờ giấy xuống và...', 'The top is like the 老 of 老师. The teacher hands out a sheet to...'), does: () => { clearCloth(); show('clssheet', 0, -2.2, 1.1); shine(); } },
    { ch: '试', word: '考试', say: V('Thêm 试, thử sức. Cả buổi thi gọi là...', 'Add 试, to try. The whole event is an...'), does: () => { clearCloth(); show('clseve', 0, -2.2, 1.1); shine(); } },
    { ch: '题', word: '题', only: PARTS.题, say: V('Bạn gặp nó trong 问题 rồi. Trong bài thi, mỗi câu là một...', 'You know it from 问题. In a test, each one is a...'), does: () => { clearCloth(); show('clsquiz', 0, -2.2, 1.1); shine(); } },
  ], after: V('考 kiểm tra (làm gì), 考试 kỳ thi (cái gì), 题 câu hỏi trong bài.', '考 to test, 考试 an exam, 题 a question in it.') }), 1),
  yb_signs2: day(impostor({ who: 'sandy', words: ['考', '考试', '题', '词'], next: 'yb_hear2', say: V('Cô giáo lo quá, dán nhãn lung tung. Tấm nào sai?', 'The teacher is so nervous that she mixed up the labels. Which one is wrong?'), after: V('Xong! Cô hít một hơi thật sâu.', 'Done! The teacher takes a deep breath.'), rounds: [
    { said: NEXT, stands: [
      { hz: '题', under: thing('clsword'), lies: true, truth: '词' },
      { hz: '题', under: thing('clsquiz'), no: V('Đây đúng là câu hỏi số một. Tấm 题 kia mới sai!', 'This really is question one. The other 题 is wrong!') },
      { hz: '考试', under: thing('clseve'), no: V('Ngày mai có bài thi: 考试 đúng rồi.', 'There is an exam tomorrow: 考试 is right.') },
    ] },
    { said: NONE, stands: [
      { hz: '词', under: thing('clsword'), no: V('Một từ trên thẻ: 词 đúng rồi.', 'A word on a card: 词 is right.') },
      { hz: '考', under: thing('clssheet'), no: V('Tờ giấy úp và đồng hồ: 考 đúng rồi.', 'A hidden sheet and a clock: 考 is right.') },
      { hz: '词', under: thing('clsquiz'), lies: true, truth: '题' },
    ] },
  ] }), 1),
  yb_hear2: fourByEar({ who: TEACHER, row: TEST_ROW, calls: TEST_CALLS, next: 'yb_say', pupil: 1, stand: () => teacher(0, -2.7, { mood: 'wave' }), label: V('Nghe cô giáo lo lắng', 'Listen to a nervous teacher'), say: V('Lần đầu tiên sau nhiều năm cô phải thi! Cô đang hỏi về cái nào?', 'Her first test in many years! Which one is she asking about?'), after: V('Hôm nay chỉ kiểm tra một từ thôi: 车站!', 'Only one word is tested today: 车站!') }),
  yb_say: day(errands(beside(() => teacher(-3.3, .2, { r: .5 })), { who: 'pigsy', words: ['这个', '词', '是', '什么', '意思', '第', '一', '题', '怎么', '做'], whole: true, next: 'yb_ink2', after: V('Cô đưa viên phấn cho Quỷ Nuốt Chữ: ai đặt câu hỏi thì người đó cầm phấn!', 'She hands the chalk to the Word-Eater: whoever asks the question holds the chalk!'), rounds: [
    { slots: [['这个词', '这只猫'], ['是什么', '吃什么'], ['意思', '衣服']], want: ['这个词', '是什么', '意思'], about: ['词', '是', '意思'], line: lineOf('cp_word_mean'), does: askMean, gag: ASK_MEAN, say: V('Cô chỉ vào biển bến xe và bảo: “Trường học!” Hỏi giúp cô: TỪ NÀY NGHĨA LÀ GÌ?', 'She points at a stop sign and says: “A school!” Ask for her: WHAT DOES THIS WORD MEAN?'), said: V('Hình về đúng chỗ. Giờ tới bài kiểm tra.', 'The picture is right again. Now the test.') },
    { slots: [['第一题', '第一课'], ['怎么', '什么时候'], ['做', '吃']], want: ['第一题', '怎么', '做'], about: ['题', '怎么', '做'], line: lineOf('cp_first_q'), does: askHow, gag: ASK_HOW, say: V('Cô cắn bút ở câu đầu tiên. Hỏi giúp cô CÁCH LÀM: CÂU MỘT LÀM THẾ NÀO?', 'She is stuck at the very start. Ask HOW for her: HOW DO YOU DO QUESTION ONE?') },
  ] }), 1),
  yb_ink2: day(mend({ who: 'tripitaka', words: ['考', '考试', '题'], hide: true, next: 'yb_pig', get only() { return { 题: PARTS.题, ...gaps({ 考: [4, 5], 试: [2, 3, 4, 5, 6, 7] }) }; },
    holes: [{ hz: '考', at: 0, caption: V('kiểm tra', 'to test') }, { hz: '考试', at: 1, caption: V('kỳ thi', 'exam') }, { hz: '题', at: 0, caption: V('câu hỏi', 'question') }],
    say: i => [V('Viết tên bài từ trí nhớ. “Kiểm tra”.', 'Write the heading from memory. “To test”.'), V('“Kỳ thi”: chữ sau, thử sức.', '“Exam”: the second one, to try.'), V('“Câu hỏi” trong bài.', 'A “question” in the test.')][i],
    after: V('Cô nộp bài. Mười chữ, sai cả mười, và cười rất tươi.', 'She hands in her page: ten answers, all wrong, and a very happy face.') }), 1),
  yb_pig: day(readable(lies({ words: ['懂', '考试', '车站', '学校'], next: 'yb_end', say: V('Cô giáo giơ thẻ, Bát Giới đọc hộ. Khớp với hình thì 对, không khớp thì 不对!', 'The teacher holds up a card and Pigsy reads for her. If it fits, 对. If not, 不对!'), after: V('Cô tự chấm bài mình: một dấu gạch chéo đỏ thật to!', 'She marks her own page: one big red cross!'), rounds: [
    { line: lineOf('cp_a_school'), honest: false, words: ['学校'], no: V('Có chân, có biển xe buýt: đó là 车站. Cô lại cố tình sai rồi!', 'It has feet and a picture of a bus: that is a 车站. She did it on purpose again!'), scene: () => show('stopsign', 1.3, .1, .95) },
    { line: lineOf('cp_a_stop'), honest: true, words: ['车站'], no: V('Lần này đúng thật: tấm biển có chân chính là 车站!', 'This time it is true: the sign with the feet is a 车站!'), scene: () => show('stopsign', 1.3, .1, .95) },
    { line: lineOf('cp_exam'), honest: true, words: ['考试'], no: V('Tờ lịch ngày mai có bài thi: 明天有考试 đúng thật!', 'Tomorrow’s page has an exam: 明天有考试 is true!'), scene: () => show('clseve', 1.3, .1) },
    { line: lineOf('cp_got_it'), honest: false, words: ['懂'], no: V('Mặt hắn buồn hiu, bài thì bị gạch đỏ: hắn chưa hiểu gì cả! 懂 đâu mà 懂.', 'A sad face, and a red cross on the page: he understood nothing! No 懂 here.'), scene: () => { put('pigsy', -1.2, .1, { r: .3, mood: 'sad' }); show('clswrong', 1.4, 0); } },
  ] })), 1),
  yb_end: day({ who: 'wukong', read: true, apart: true, next: 'yc_intro', watch: () => FRONT, card: () => wonCard(TEST, g),
    enter: () => { show('clswrong', 0, -4.1, 1.05); teacher(-1.8, -2.9, { r: .3, mood: 'cheer' }); it(1.75, -2.8, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...TEST); sfx.win(); },
    say: V('Cô treo bài sai đỏ chót lên tường: “Ai dạy được người khác là đã hiểu thật rồi.” Cần gạt nước ngoài kia vỗ tay. Tiếp tục hay nghỉ?', 'The teacher hangs her wrong answers on the wall: “If you can teach it, you have understood it.” The wiper outside applauds. Go on, or rest?') }, 1),
};

// ---- Chapter 3: the roll call ----------------------------------------------------------------------------------------------------------------
const DRAWN: Row = {
  cat: { x: -4.2, put: x => show('clscat', x, .1), is: V('Bức tranh con mèo: 画, vẽ.', 'The picture of a cat: 画, to draw.') },
  ten: { x: -1.4, put: x => show('clsgroup', x, .1, .95), is: V('Mười bạn đứng chung: 十名学生.', 'Ten of them together: 十名学生.') },
  wrong: { x: 1.4, put: x => show('clswrong', x, .1), is: V('Dấu gạch chéo đỏ: 错, sai.', 'A red cross: 错, wrong.') },
  note: { x: 4.2, put: x => show('clsnote', x, .1, .95), is: V('Quyển vở còn trắng: 本子.', 'An empty notebook: 本子.') },
};
const DRAWN_CALLS: Call[] = [
  { need: 'ten', words: ['名'], short: 'cp_ten', full: 'cp_ten_not', meant: V('Câu này là 十名学生: MƯỜI học sinh.', 'That was 十名学生: TEN students.') },
  { need: 'wrong', words: ['错'], short: 'cp_wrote_wrong', full: 'cp_wrote_wrong_not', meant: V('Câu này là 我写错了: viết SAI rồi.', 'That was 我写错了: I wrote it WRONG.') },
  { need: 'cat', words: ['画'], short: 'cp_drew_cat', full: 'cp_drew_cat_not', meant: V('Câu này là 我画了一只猫: VẼ một con mèo.', 'That was 我画了一只猫: I DREW a cat.') },
];
/** Two who are being brought together. */
const meets = (x: number, z: number): void => { an(x - .6, z, { r: .5, mood: 'wave' }); child(x + .6, z, { r: -.4 }); };
const REGISTER: Row = {
  sur: { x: -4.2, put: x => show('clsname白_', x, .1), is: V('Tấm thẻ mới có mỗi HỌ, tên còn trống: 姓.', 'A card with the SURNAME only: 姓.') },
  full: { x: -1.4, put: x => show('clsname白月', x, .1), is: V('Đủ cả họ lẫn tên: 姓名.', 'Surname and given name, both there: 姓名.') },
  cat: { x: 1.4, put: x => show('clscat', x, .1), is: V('Đây là tranh vẽ: 画.', 'This is a drawing: 画.') },
  meet: { x: 4.2, put: x => meets(x, .2), is: V('An đang giới thiệu Tiểu Minh: 介绍.', 'An is introducing Xiaoming: 介绍.') },
};
const REGISTER_CALLS: Call[] = [
  { need: 'full', words: ['姓名'], short: 'cp_full_name', full: 'cp_full_name_not', meant: V('Cô xin 姓名: đủ HỌ VÀ TÊN.', 'She asked for 姓名: the FULL NAME.') },
  { need: 'meet', words: ['介绍'], short: 'cp_introduce', full: 'cp_introduce_not', meant: V('Cô nói 介绍一下: GIỚI THIỆU đi.', 'She said 介绍一下: INTRODUCE them.') },
  { need: 'sur', words: ['姓'], short: 'cp_surname', full: 'cp_surname_not', meant: V('Cô hỏi 你姓什么: chỉ hỏi HỌ.', 'She asked 你姓什么: only the SURNAME.') },
];
const CARDS: Row = {
  yue: { x: -4.2, put: x => show('clsname白月', x, .1), is: V('Thẻ này là Bạch Nguyệt: 白月.', 'This card is Bai Yue: 白月.') },
  ma: { x: -1.4, put: x => show('clsname马月', x, .1), is: V('Thẻ này là Mã Nguyệt: 马月.', 'This card is Ma Yue: 马月.') },
  ming: { x: 1.4, put: x => show('clsname白明', x, .1), is: V('Thẻ này là Bạch Minh: 白明.', 'This card is Bai Ming: 白明.') },
  none: { x: 4.2, put: x => show('clsname__', x, .1), is: V('Thẻ này còn trống, chờ một người chưa vào được lớp.', 'This card is empty: it waits for somebody who cannot get in.') },
};
const CARD_CALLS: Call[] = [
  { need: 'ma', words: ['姓'], short: 'cp_xing_ma', full: 'cp_xing_ma_not', meant: V('Bạn ấy nói 我姓马: họ Mã, 马.', 'That was 我姓马: the surname Ma, 马.') },
  { need: 'ming', words: ['姓名'], short: 'cp_bai_ming', full: 'cp_bai_ming_not', meant: V('Hai bạn cùng họ 白! Bạn này tên 明.', 'Two of them are called 白! This one is 明.') },
  { need: 'yue', words: ['姓名'], short: 'cp_bai_yue', full: 'cp_bai_yue_not', meant: V('Hai bạn cùng họ 白! Bạn này tên 月.', 'Two of them are called 白! This one is 月.') },
];
const count = ([, verb, what]: string[], right: boolean): void => { clearCloth(); show(what === '十名学生' ? 'clsgroup' : 'heap', 1.2, 0, 1.05); teacher(-1.7, .2, { r: .4, mood: right ? 'cheer' : '', bowl: verb === '吃' }); poof(right); };
const COUNT = answers({
  我们班有十个包子: V('我们班有十个包子: “Lớp mình có mười cái bánh bao.” Bát Giới xin chuyển vào lớp này ngay.', '我们班有十个包子: “Our class has ten buns.” Pigsy asks to join the class at once.'),
  我们班吃十名学生: V('我们班吃十名学生: “Lớp mình ĂN mười học sinh!” Cả lớp nhìn sang Quỷ Nuốt Chữ. CÓ là 有!', '我们班吃十名学生: “Our class EATS ten students!” Everybody looks at the Word-Eater. To HAVE is 有!'),
  我们班吃十个包子: V('我们班吃十个包子: “Lớp mình ăn mười cái bánh bao.” Ngon đấy, nhưng đang điểm danh mà!', '我们班吃十个包子: “Our class eats ten buns.” Lovely, but this is the roll call!'),
  我们家有十名学生: V('我们家有十名学生: “NHÀ mình có mười học sinh.” Mẹ An chắc phải nấu cả nồi cơm to! LỚP là 班.', '我们家有十名学生: “My FAMILY has ten students.” That is a lot of rice to cook! CLASS is 班.'),
  我们家有十个包子: V('我们家有十个包子: “Nhà mình có mười cái bánh bao.” Bát Giới hỏi địa chỉ.', '我们家有十个包子: “My family has ten buns.” Pigsy asks for the address.'),
  我们家吃十名学生: V('我们家吃十名学生: “Nhà mình ăn mười học sinh!” Chuông báo động reo vang.', '我们家吃十名学生: “My family eats ten students!” Somebody rings the alarm bell.'),
  我们家吃十个包子: V('我们家吃十个包子: “Nhà mình ăn mười cái bánh bao.” Cô giáo ghi vào sổ, rồi gạch đi.', '我们家吃十个包子: “My family eats ten buns.” The teacher writes it down, and crosses it out.'),
});
const present = ([verb, what]: string[], right: boolean): void => { clearCloth(); if (what === '你的朋友') { an(-1, .2, { r: .5, mood: 'cheer' }); child(.6, .2, { r: -.3, mood: right ? 'cheer' : '' }); } else { an(-1.4, .2, { r: .5 }); show('clsbag', .9, .1, .9); } if (verb === '请画') show('clscat', 2.9, 0, .85); poof(right); };
const PRESENT = answers({
  请介绍你的书包: V('请介绍你的书包: “Hãy giới thiệu CẶP SÁCH của em.” Cái cặp cúi chào rất lễ phép.', '请介绍你的书包: “Please introduce your SCHOOLBAG.” The bag makes a very polite bow.'),
  请画你的朋友: V('请画你的朋友: “Hãy VẼ bạn của em.” Tiểu Minh thành ra có râu mèo. GIỚI THIỆU là 介绍!', '请画你的朋友: “Please DRAW your friend.” Xiaoming ends up with whiskers. To INTRODUCE is 介绍!'),
  请画你的书包: V('请画你的书包: “Hãy vẽ cặp sách của em.” Vẽ đẹp lắm, mà Tiểu Minh vẫn đứng ngoài cửa.', '请画你的书包: “Please draw your schoolbag.” A fine drawing, but Xiaoming is still outside the door.'),
});
/** How the player introduces the missing pupil: every one of them is right. */
const INTRODUCE: { id: string; hz: string; line: string; back: Both }[] = [
  { id: 'ours', hz: '朋友', line: 'cp_our_friend', back: V('“Bạn CỦA CHÚNG MÌNH!” Mười cái miệng đồng thanh nhắc lại. Bức tường kêu cọt kẹt, rồi gập sang một bên.', '“OUR friend!” ten voices repeat. The wall creaks, and folds itself aside.') },
  { id: 'good', hz: '好朋友', line: 'cp_good_friend', back: V('Đèn pha đỏ bừng như má. Bức tường kêu cọt kẹt, rồi gập sang một bên.', 'The headlights glow like two red cheeks. The wall creaks, and folds itself aside.') },
  { id: 'pupil', hz: '学生', line: 'cp_our_pupil', back: V('Cô giáo ghi thêm một dòng vào sổ. Bức tường kêu cọt kẹt, rồi gập sang một bên.', 'The teacher adds a line to the register. The wall creaks, and folds itself aside.') },
];
let chosen = INTRODUCE[0];

const THREE: Record<string, Step> = {
  yc_intro: day(halves(tell({
    who: 'villager', name: () => TEACHER, line: () => 'cp_ten', next: 'yc_teach1', watch: FRONT,
    enter: () => { fresh(); show('clsbefore', .2, -4.4, 1); teacher(-2.4, -2.9, { r: .4, mood: 'wave' }); an(2.75, -2.9, { r: -.4 }); place(5, .8); },
    text: () => V('Cô giơ tấm ảnh lên điểm danh: mười bạn, đủ cả. Vậy khoảng trống bên phải là của ai? An đếm lại lần nữa: “Vẫn thiếu một. Bạn ấy không chui lọt cửa lớp!”', 'The teacher holds up the photograph and calls the roll: ten children, all here. So whose is the space on the right? An counts again: “One is missing. They never fitted through the door!”'),
  })), 2),
  yc_teach1: day(teach({ who: 'sandy', next: 'yc_signs1', list: [
    { ch: '错', word: '错', only: PARTS.错, say: V('Bên trái có 钅 rồi. Viết bên phải, cẩn thận kẻo...', '钅 is already there. Write the right side, and take care not to get it...'), does: () => { clearCloth(); show('clswrong', 0, -2.2, 1.1); shine(); } },
    { ch: '画', word: '画', say: V('Một thửa ruộng 田 nằm gọn trong khung tranh!', 'A field 田 sits in a picture frame!'), does: () => { clearCloth(); show('clscat', 0, -2.2, 1.1); shine(); } },
    { ch: '名', word: '名', say: V('夕 và 口, như trong 名字. Khi đếm người một cách trang trọng: 十名学生.', '夕 and 口, as in 名字. It also counts people, politely: 十名学生.'), does: () => { clearCloth(); show('clsgroup', 0, -2.2, 1.1); shine(); } },
  ], after: V('错 sai, 画 vẽ, 名 để đếm người: 十名学生 là mười học sinh.', '错 wrong, 画 to draw, 名 counts people: 十名学生, ten students.') }), 2),
  yc_signs1: day(impostor({ who: 'sandy', words: ['错', '画', '名'], next: 'yc_hear1', say: V('Có người điểm danh nhầm! Đếm kỹ, rồi tìm tấm biển sai.', 'Somebody has counted wrong! Count well, and find the sign that lies.'), after: V('Mười bạn, không thiếu một ai trong phòng. Người thứ mười một ở đâu?', 'Ten in the room, nobody missing. So where is number eleven?'), rounds: [
    { said: NEXT, stands: [
      { hz: '画', under: thing('clscat'), no: V('Con mèo này là tranh vẽ: 画 đúng rồi.', 'This cat was drawn: 画 is right.'), words: ['画'] },
      { hz: '错', under: thing('clswrong'), no: V('Hai cộng hai bằng năm, bị gạch đỏ: 错 đúng rồi.', 'Two and two is five, with a red cross: 错 is right.'), words: ['错'] },
      { hz: '九名学生', under: thing('clsgroup'), lies: true, truth: '十名学生', words: ['名'] },
    ] },
    { said: NONE, stands: [
      { hz: '错', under: thing('clscat'), lies: true, truth: '画', words: ['错', '画'] },
      { hz: '十名学生', under: thing('clsgroup'), no: V('Hàng trên năm, hàng dưới năm: 十名 đúng rồi.', 'Five above and five below: 十名 is right.'), words: ['名'] },
      { hz: '错', under: thing('clswrong'), no: V('Bài này sai thật. Tấm 错 kia mới treo nhầm!', 'This one really is wrong. The other 错 hangs in the wrong place!'), words: ['错'] },
    ] },
  ] }), 2),
  yc_hear1: fourByEar({ who: PUPILS, row: DRAWN, calls: DRAWN_CALLS, next: 'yc_ink1', pupil: 2, stand: () => an(0, -2.6, { mood: 'wave' }), label: V('Nghe cả lớp kể', 'Listen to the class'), say: V('Mỗi bạn kể một chuyện để giúp tìm người thứ mười một. Họ đang nói về cái nào?', 'Everybody has a clue about number eleven. Which one are they talking about?'), after: V('Dưới góc tranh con mèo có vẽ thêm bốn cái bánh xe...', 'In the corner of the cat’s picture somebody has drawn four wheels...') }),
  yc_ink1: day(mend({ who: 'tripitaka', words: ['错', '画', '名'], trace: true, next: 'yc_teach2', get only() { return { 错: PARTS.错, ...gaps({ 画: [1, 2, 3, 4, 5], 名: [3, 4, 5] }) }; },
    holes: [{ hz: '写错', at: 1, caption: V('viết sai', 'to write it wrong'), line: '错' }, { hz: '画', at: 0, caption: V('vẽ', 'to draw') }, { hz: '十名', at: 1, caption: V('mười (người)', 'ten (people)'), line: '名' }],
    say: i => [V('Sửa sổ điểm danh. Sĩ số cũ bị viết “sai”.', 'Correct the register. The old number was written “wrong”.'), V('Thêm một bức “vẽ”.', 'Add something you “draw”.'), V('Mười... chữ dùng để đếm người!', 'Ten... and the word that counts people!')][i],
    after: V('Sổ đã sửa. Giờ tới cột họ tên, và có hai bạn cùng họ!', 'The register is corrected. Now the names, and two of them share a surname!') }), 2),
  yc_teach2: day(teach({ who: 'tripitaka', next: 'yc_signs2', list: [
    { ch: '姓', word: '姓', say: V('女 mẹ + 生 sinh ra. Vừa sinh ra đã có sẵn một...', '女 a woman + 生 to be born. What you are born with is your...'), does: () => { clearCloth(); show('clsname白_', 0, -2.2, 1.1); shine(); } },
    { ch: '名', word: '姓名', say: V('Họ trước, tên sau: 姓 + 名!', 'Surname first, given name after: 姓 + 名!'), does: () => { clearCloth(); show('clsname白月', 0, -2.2, 1.1); shine(); } },
    { ch: '介', word: '介绍', say: V('Có người 人 đứng ở giữa hai bên.', 'A person 人 stands between two others.'), does: () => { clearCloth(); meets(0, -2); shine(); } },
    { ch: '绍', word: '介绍', say: V('Sợi chỉ bên trái nối hai người lại: 介绍!', 'The thread on the left ties them together: 介绍!'), does: () => { clearCloth(); meets(0, -2); shine(); } },
  ], after: V('姓 họ, 姓名 họ và tên, 介绍 giới thiệu.', '姓 a surname, 姓名 a full name, 介绍 to introduce.') }), 2),
  yc_signs2: day(impostor({ who: 'sandy', words: ['姓', '姓名', '介绍', '画'], next: 'yc_hear2', say: V('Sổ điểm danh dán nhãn mới. Tấm nào sai?', 'New labels for the register. Which one is wrong?'), after: V('Xong sổ sách. Cô bắt đầu gọi tên.', 'The register is ready, and the teacher begins to call.'), rounds: [
    { said: NEXT, stands: [
      { hz: '姓', under: thing('clsname白_'), no: V('Mới có họ 白, tên còn trống: 姓 đúng rồi.', 'Only 白 is there, and an empty box: 姓 is right.') },
      { hz: '姓名', under: meets, lies: true, truth: '介绍' },
      { hz: '画', under: thing('clscat'), no: V('Tranh con mèo: 画 đúng rồi.', 'The cat’s picture: 画 is right.') },
    ] },
    { said: NONE, stands: [
      { hz: '介绍', under: meets, no: V('An đang giới thiệu bạn thật. Tấm 介绍 kia mới sai!', 'An really is introducing somebody. The other 介绍 is wrong!') },
      { hz: '画', under: thing('clscat'), no: V('Tranh con mèo: 画 vẫn đúng.', 'The cat’s picture: 画 is still right.') },
      { hz: '介绍', under: thing('clsname白月'), lies: true, truth: '姓名' },
    ] },
  ] }), 2),
  yc_hear2: fourByEar({ who: TEACHER, row: REGISTER, calls: REGISTER_CALLS, next: 'yc_say', pupil: 2, stand: () => teacher(0, -2.7, { mood: 'wave' }), label: V('Nghe cô điểm danh', 'Listen to the roll call'), say: V('Cô hỏi HỌ, xin HỌ VÀ TÊN, hay bảo GIỚI THIỆU? Đi tới đúng chỗ!', 'Does she ask for a SURNAME, a FULL NAME, or for you to INTRODUCE somebody? Walk there!'), after: V('Ai cũng có tên trong sổ, chỉ còn một dòng trống.', 'Everybody is in the register, and one line is still empty.') }),
  yc_say: day(errands(beside(() => teacher(-3.3, .2, { r: .5 })), { who: 'pigsy', words: ['我们', '班', '有', '名', '学生', '介绍', '朋友'], whole: true, next: 'yc_ink2', after: V('Tiểu Minh đã được giới thiệu tử tế! Vậy còn người bạn ở ngoài cửa sổ thì sao?', 'Xiaoming has been properly introduced! But what about the friend outside the window?'), rounds: [
    { slots: [['我们班', '我们家'], ['有', '吃'], ['十名学生', '十个包子']], want: ['我们班', '有', '十名学生'], about: ['班', '有', '名'], line: lineOf('cp_ten'), does: count, gag: COUNT, say: V('Sĩ số ghi chín. Báo lại cho đúng: LỚP MÌNH CÓ MƯỜI HỌC SINH.', 'The register says nine. Report the right number: OUR CLASS HAS TEN STUDENTS.'), said: V('Chuẩn rồi! Có một cậu bé lạ đứng ở cửa, chưa ai biết là ai.', 'Correct! A boy stands at the door, and nobody here knows him yet.') },
    { slots: [['请介绍', '请画'], ['你的朋友', '你的书包']], want: ['请介绍', '你的朋友'], about: ['介绍', '朋友'], line: lineOf('cp_intro_short'), does: present, gag: PRESENT, say: V('An dắt Tiểu Minh vào lớp. Mời bạn ấy: HÃY GIỚI THIỆU BẠN CỦA EM.', 'An brings Xiaoming in by the hand. Ask her: PLEASE INTRODUCE YOUR FRIEND.') },
  ] }), 2),
  yc_ink2: day(mend({ who: 'tripitaka', words: ['姓', '姓名', '介绍'], hide: true, next: 'yc_roll', get only() { return gaps({ 姓: [3, 4, 5, 6, 7], 名: [3, 4, 5], 绍: [3, 4, 5, 6, 7] }); },
    holes: [{ hz: '姓', at: 0, caption: V('họ', 'surname') }, { hz: '姓名', at: 1, caption: V('họ và tên', 'full name') }, { hz: '介绍', at: [0, 1], caption: V('giới thiệu', 'to introduce') }],
    say: i => [V('Viết lại đầu cột trong sổ, từ trí nhớ. “Họ”.', 'Write the headings of the register from memory. “Surname”.'), V('“Họ và tên”: chữ sau, cái tên.', '“Full name”: the second one, the given name.'), V('“Giới thiệu”: người đứng giữa, rồi sợi chỉ nối.', '“To introduce”: somebody in between, then the thread that joins.')][i],
    after: V('Ba cột ngay ngắn. Hai bạn họ 白 cùng giơ tay một lúc!', 'Three neat headings. And two pupils called 白 put up their hands at once!') }), 2),
  yc_roll: fourByEar({ who: PUPILS, row: CARDS, calls: CARD_CALLS, next: 'yc_pig', pupil: 2, stand: () => an(0, -2.6, { mood: 'wave' }), label: V('Ai ký tấm nào?', 'Whose card is it?'), say: V('Mỗi bạn xưng tên để ký sổ. Hai bạn trùng họ, nên phải nghe đủ HỌ VÀ TÊN!', 'Everybody says who they are, and signs. Two share a surname, so listen for the FULL NAME!'), after: V('Ba chữ ký. Tấm thẻ thứ tư vẫn trống, và ngoài cửa sổ có tiếng còi rất khẽ: bíp.', 'Three signatures. The fourth card is still empty, and outside the window somebody hoots very softly: beep.') }),
  yc_pig: day(readable(lies({ words: ['名', '画', '错', '姓'], next: 'yc_friend', say: V('Bát Giới đọc lại cả quyển sổ. Đúng như bạn thấy thì 对, sai thì 不对!', 'Pigsy reads the whole register out. If it is what you see, 对. If not, 不对!'), after: V('Sổ sách không còn lỗi nào. Chỉ thiếu người bạn to nhất.', 'There is no mistake left in the register. Only the biggest friend is missing.'), rounds: [
    { line: lineOf('cp_wrote_wrong'), honest: true, words: ['错'], no: V('Dấu gạch đỏ to thế kia: 写错了 đúng thật!', 'Look at that big red cross: 写错了 is true!'), scene: () => show('clswrong', 1.3, .1) },
    { line: lineOf('cp_nine'), honest: false, words: ['名'], no: V('Hàng trên năm, hàng dưới năm: mười bạn, không phải chín!', 'Five above and five below: ten of them, not nine!'), scene: () => show('clsgroup', 1.3, .1, 1.05) },
    { line: lineOf('cp_drew_cat'), honest: false, words: ['画'], no: V('Tai cụp, lưỡi thè ra: hắn vẽ con CHÓ mà bảo là 猫!', 'Floppy ears and a tongue: he drew a DOG and calls it 猫!'), scene: () => show('clsdog', 1.3, .1) },
    { line: lineOf('cp_surname'), honest: true, words: ['姓'], say: V('Cô giáo cần điền cái ô đang nhấp nháy. Bát Giới hỏi câu này có đúng không?', 'The teacher has to fill in the FIRST box, and it is empty. Is Pigsy asking the right question?'), no: V('Ô đầu tiên là ô HỌ, và nó đang trống. Hỏi 你姓什么 là đúng!', 'The first box is for the SURNAME, and it is empty. 你姓什么 is the right question!'), scene: () => show('clsname_月', 1.3, .1) },
  ] })), 2),
  yc_friend: day({
    who: 'villager', name: () => q.done ? V('Bạn', 'You') : TEACHER, line: lineOf('cp_introduce'), talk: true, max: 3, apart: true, next: 'yc_photo', at: () => me, watch: () => ({ ...WIDE, y: 3, d: 13, pitch: .12, tall: { y: 2, d: 22 } }),
    enter: () => {
      an(-1.55, .3, { r: .1, mood: 'wave' }); teacher(1.55, .3, { r: -.1, mood: 'wave' }); place(0, 5); q.look = 0; INTRODUCE.forEach((m, i) => putBoard(i, { hz: m.hz }, (i - 1) * 3.1, -.4, (i - 1) * 3.1, 9)); later(.6, () => say(lineOf('cp_introduce')));
      q.note = { text: V('Chiếc xe buýt đỏ áp mặt vào cửa sổ. Nó đợi ở đó từ ngày khai giảng! BẠN giới thiệu nó với cả lớp nhé. Câu nào cũng đúng.', 'The red bus presses its face to the window. It has been waiting there since the first day of school! YOU introduce it to the class. Every answer is right.'), x: me.x, z: me.z, reach: 99 };
    },
    go: () => INTRODUCE.map((m, i): Target => ({ x: (i - 1) * 3.1, z: .7, reach: 1.25, y: 3.8, id: m.id, button: V('Giới thiệu như thế này', 'Introduce it like this'), act: () => { chosen = m; solved(lineOf(m.line)); } })),
    onSolved: () => { scenery.pupil = 3; sfx.gong(); burst(0, 3, -4, 90, GOLD, 7); },
    get after() { return chosen.back; },
  }, 2),
  yc_photo: day(halves(tell({
    who: 'villager', name: () => V('Cả lớp', 'The whole class'), line: () => 'cp_our_friend', next: 'yc_end', watch: ALL,
    enter: () => { an(-2.6, -3.6, { r: .15, mood: 'cheer' }); teacher(2.6, -3.7, { r: -.15, mood: 'cheer' }); child(-1.3, -3.3, { mood: 'cheer' }); it(1.3, -3.3, { mood: 'cheer' }); put('mei', 0, -3.9, { mood: 'cheer' }); place(5.4, .8); later(.9, () => { sfx.win(); burst(0, 3, -3.4, 90, [0xffffff, 0xfff1cf], 8); }); },
    text: () => V('Lùi lại! Lùi nữa! Lùi tới tận hàng rào... Lần này chiếc xe vừa khít trong ảnh. Nó nín thở, bật cả hai đèn pha. Tách!', 'Step back! Further! All the way to the fence... This time the bus fits into the picture. It holds its breath, and turns on both headlights. Click!'),
  })), 3),
  yc_end: day({ who: 'wukong', read: true, apart: true, next: 'xa_intro', watch: () => FRONT, card: () => wonCard(ROLL, g), buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('ya_intro') }],
    enter: () => { show('clsafter', 0, -4.2, 1.1); an(-2.65, -2.9, { r: .4, mood: 'cheer' }); it(2.65, -2.8, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...ROLL); sfx.win(); later(.6, () => say(lineOf('cp_our_friend'))); },
    say: V('Tấm ảnh dán trên ghế lái, dòng chú thích còn để trống. Mặt sau là ảnh vạch đích: chiếc xe chợt nhớ mình từng THẮNG một cuộc đua, và rồ máy ra sân!', 'The photograph goes up above the driver’s seat, its caption still blank. On the back is a finish line: the bus remembers that it once WON a race, and roars off to the field!') }, 3),
};

for (const [steps, from] of [[ONE, 'ya_intro'], [TWO, 'yb_intro'], [THREE, 'yc_intro']] as const) onMeadow(steps, from, V('Người bạn quá khổ', 'The pupil too big for the photograph'));
