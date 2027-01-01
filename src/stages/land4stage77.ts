// An interview with a machine (design/stage-77-plan.md): Stage 77, the twenty-fourth of Land 4 (HSK 4).
// Chapter 77A hands each guest the right name card and seats the panel again, chapter 77B matches job notices to what they ask for and watches the sorting machine send a letter to the sea,
// and chapter 77C puts what Xiaorui has done on one side and what she hopes for on the other. The player may then name any future job: that is a wish, and nothing is scored.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, q, solved, to, type Step } from '../play/play';
import { clearCloth, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps, putBoard } from '../world/scene';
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
export const PANEL_A = ['毕业', '毕业生', '本科', '硕士', '博士', '研究生', '教授'];
export const PANEL_B = ['研究', '专业', '职业', '招聘', '应聘', '面试', '能力'];
export const PANEL_C = ['经验', '经历', '当', '理想', '梦想', '将来'];

type Both = ReturnType<typeof V>;
const RUI = V('Tiểu Thụy', 'Xiaorui'), PROF = V('Giáo sư', 'The professor'), MACHINE = V('Cỗ máy phân thư', 'The sorting machine');

/** In the interview room (the town office of Stage 47), by day. */
const room = (s: Step): Step => { const { enter } = s; return at('office')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const rui: Put = (x, z, more = {}) => put('graduate', x, z, more), prof: Put = (x, z, more = {}) => put('professor', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Pigsy waits outside until he is asked to read. */
const away = (): void => pig(40, -20);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
const FIND = V('Nghe rồi tìm đúng thẻ', 'Listen and find the card'), THIS = V('Thẻ này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
/** What a chapter's orders do: Xiaorui cheers at a right one, and on a wrong one the machine puts the chair on top of itself. */
const acts = (turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); rui(-1.6, .3, { r: .4, mood: right ? 'cheer' : 'sad' }); show(right ? good[turn()] : 'ivflop', 1.2, 0, .9); poof(right);
};

// ---- Chapter 77A: The right chair ---------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  grad: one(0, 'ivgrad', 'Đội mũ, cầm cuộn bằng: 明年大学毕业.', 'A cap and a rolled diploma: 明年大学毕业.', .9),
  grads: one(1, 'ivgrads', 'Cả nhóm đội mũ đứng trước bảng việc làm: 大学毕业生找工作.', 'A row of caps in front of the job board: 大学毕业生找工作.', .9),
  bach: one(2, 'ivbach', 'Tấm bằng một sao: 本科毕业.', 'A certificate with one star: 本科毕业.', .9),
  master: one(3, 'ivmaster', 'Tấm bằng hai sao, bên cái máy tính: 电脑硕士.', 'A certificate with two stars beside a computer: 电脑硕士.', .9),
};
const LINE_A = {
  grad: V('我姐姐明年大学毕业: sang năm chị TỐT NGHIỆP.', '我姐姐明年大学毕业: my sister GRADUATES next year.'),
  grads: V('今年有很多大学毕业生找工作: nhiều SINH VIÊN MỚI RA TRƯỜNG tìm việc.', '今年有很多大学毕业生找工作: many GRADUATES are looking for work.'),
  bach: V('他去年本科毕业了: xong bậc ĐẠI HỌC, lấy bằng cử nhân.', '他去年本科毕业了: he finished his BACHELOR’S degree.'),
  master: V('她读的是电脑硕士: học THẠC SĨ máy tính.', '她读的是电脑硕士: a MASTER’S degree in computing.'),
  phd: V('我哥哥正在读博士: anh đang học TIẾN SĨ.', '我哥哥正在读博士: my brother is doing a DOCTORATE.'),
  post: V('他大学毕业后考上了研究生: đậu làm HỌC VIÊN CAO HỌC.', '他大学毕业后考上了研究生: he got in as a GRADUATE STUDENT.'),
  prof: V('这位教授下个星期要来我们学校: GIÁO SƯ này sắp tới.', '这位教授下个星期要来我们学校: this PROFESSOR is coming.'),
};
const CALLS_A: Call[] = [
  { need: 'master', words: ['硕士'], short: 'rv_s77_master', full: 'rv_s77_master_not', meant: LINE_A.master },
  { need: 'grad', words: ['毕业'], short: 'rv_s77_grad', full: 'rv_s77_grad_not', meant: LINE_A.grad },
  { need: 'bach', words: ['本科'], short: 'rv_s77_bach', full: 'rv_s77_bach_not', meant: LINE_A.bach },
  { need: 'grads', words: ['毕业生'], short: 'rv_s77_grads', full: 'rv_s77_grads_not', meant: LINE_A.grads },
];
const CARDS: Row = {
  phd: one(0, 'ivphd', 'Một chồng sách cao, tấm bằng ba sao: 正在读博士.', 'A tall pile of books and a certificate with three stars: 正在读博士.', .9),
  post: one(1, 'ivpost', 'Kính lúp và hồ sơ: 考上了研究生.', 'A magnifying glass and files: 考上了研究生.', .9),
  spare: spare(2),
  prof: one(3, 'ivprof', 'Người tóc bạc đứng giảng trước bảng: 这位教授.', 'White hair, lecturing at a board: 这位教授.', .9),
};
const CARD_CALLS: Call[] = [
  { need: 'prof', words: ['教授'], short: 'rv_s77_prof', full: 'rv_s77_prof_not', meant: LINE_A.prof },
  { need: 'phd', words: ['博士'], short: 'rv_s77_phd', full: 'rv_s77_phd_not', meant: LINE_A.phd },
  { need: 'post', words: ['研究生'], short: 'rv_s77_post', full: 'rv_s77_post_not', meant: LINE_A.post },
];

let turnA = 0;
const askA = (): void => { rui(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['ivprof', 'ivphd', 'ivpost'] as const)[turnA] ?? 'ivpost', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['ivprof', 'ivphd', 'ivpost']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['这位教授', '这个包子'], ['下个星期', '去年'], ['来上课', '来睡觉']], want: ['这位教授', '下个星期', '来上课'], about: ['教授', '星期', '上课'], line: lineOf('rv_s77_ask_talk'), does: actA,
    say: V('Thư mời còn trống. Nói: TUẦN SAU VỊ GIÁO SƯ NÀY ĐẾN DẠY.', 'The invitation is empty. Say: THIS PROFESSOR COMES TO TEACH NEXT WEEK.'), said: V('Thư mời gửi đi! Giờ tới anh trai của Tiểu Thụy.', 'The invitation is sent! Now for Xiaorui’s brother.'),
    gag: got => told(got.join(''), `${{ 这位教授: 'Vị giáo sư này', 这个包子: 'Cái bánh bao này' }[got[0]]} ${{ 下个星期: 'tuần sau', 去年: 'năm ngoái' }[got[1]]} ${{ 来上课: 'đến dạy', 来睡觉: 'đến ngủ' }[got[2]]}.`, `${{ 这位教授: 'This professor', 这个包子: 'This bun' }[got[0]]} ${{ 来上课: 'comes to teach', 来睡觉: 'comes to sleep' }[got[2]]} ${{ 下个星期: 'next week', 去年: 'last year' }[got[1]]}.`, [
      V('Một cái bánh bao đeo kính bước lên bục. GIÁO SƯ là 教授.', 'A bun in glasses climbs onto the stand. PROFESSOR is 教授.'), V('Cả phòng quay lịch về năm ngoái mà chờ. TUẦN SAU là 下个星期.', 'The whole room turns the calendar back and waits. NEXT WEEK is 下个星期.'), V('Giáo sư trải chiếu ngay trên bục mà ngủ. ĐẾN DẠY là 来上课.', 'The professor lays a mat on the stand and dozes off. To come and TEACH is 来上课.')], got, ['这位教授', '下个星期', '来上课']) },
  { slots: [['我哥哥', '我鞋子'], ['正在读', '正在吃'], ['博士', '饺子']], want: ['我哥哥', '正在读', '博士'], about: ['哥哥', '读', '博士'], line: lineOf('rv_s77_phd'), does: actA,
    say: V('Máy hỏi anh của Tiểu Thụy làm gì. Nói: ANH TÔI ĐANG HỌC TIẾN SĨ.', 'The machine asks what Xiaorui’s brother does. Say: MY OLDER BROTHER IS STUDYING FOR A DOCTORATE.'), said: V('Máy ghi: “ba sao”. Còn một người nữa.', 'The machine notes down three stars. One more person.'),
    gag: got => told(got.join(''), `${{ 我哥哥: 'Anh tôi', 我鞋子: 'Giày của tôi' }[got[0]]} ${{ 正在读: 'đang học', 正在吃: 'đang ăn' }[got[1]]} ${{ 博士: 'tiến sĩ', 饺子: 'sủi cảo' }[got[2]]}.`, `${{ 我哥哥: 'My brother', 我鞋子: 'My shoe' }[got[0]]} is ${{ 正在读: 'studying', 正在吃: 'eating' }[got[1]]} ${{ 博士: 'for a doctorate', 饺子: 'dumplings' }[got[2]]}.`, [
      V('Chiếc giày ngồi vào bàn học, mở sách ra. ANH TÔI là 我哥哥.', 'A shoe sits down at a desk and opens a book. MY BROTHER is 我哥哥.'), V('Anh ấy gặm luôn quyển sách. ĐANG HỌC là 正在读.', 'He takes a bite out of the book. STUDYING is 正在读.'), V('Máy cấp cho anh một bát sủi cảo thay bằng. TIẾN SĨ là 博士.', 'The machine awards him a bowl of dumplings. A DOCTORATE is 博士.')], got, ['我哥哥', '正在读', '博士']) },
  { slots: [['大学毕业后', '大雨停了后'], ['他考上了', '他吃掉了'], ['研究生', '大老虎']], want: ['大学毕业后', '他考上了', '研究生'], about: ['毕业', '考', '研究生'], line: lineOf('rv_s77_ask_post'), does: actA,
    say: V('Nói: TỐT NGHIỆP ĐẠI HỌC XONG, ANH ẤY ĐẬU CAO HỌC.', 'Say: AFTER GRADUATING FROM UNIVERSITY, HE GOT INTO GRADUATE SCHOOL.'),
    gag: got => told(got.join('，'), `${{ 大学毕业后: 'Tốt nghiệp đại học xong', 大雨停了后: 'Mưa to tạnh xong' }[got[0]]}, ${{ 他考上了: 'anh ấy thi đậu', 他吃掉了: 'anh ấy ăn mất' }[got[1]]} ${{ 研究生: 'cao học', 大老虎: 'con hổ to' }[got[2]]}.`, `${{ 大学毕业后: 'After graduating', 大雨停了后: 'After the rain stopped' }[got[0]]}, he ${{ 他考上了: 'got into', 他吃掉了: 'ate up' }[got[1]]} ${{ 研究生: 'graduate school', 大老虎: 'a big tiger' }[got[2]]}.`, [
      V('Anh ấy đứng chờ tạnh mưa tới tận năm sau. TỐT NGHIỆP XONG là 毕业后.', 'He waits for the rain to stop until next year. AFTER GRADUATING is 毕业后.'), V('Đề thi biến mất vào bụng. THI ĐẬU là 考上.', 'The exam paper goes down his throat. To GET IN is 考上.'), V('Con hổ xách cặp đi học. HỌC VIÊN CAO HỌC là 研究生.', 'A tiger goes off to class with a bag. A GRADUATE STUDENT is 研究生.')], got, ['大学毕业后', '他考上了', '研究生']) },
];

type Seat = 'prof' | 'bach' | 'phd' | 'master';
const SEATS: Spot<Seat>[] = [
  { k: 'prof', x: -4.2, open: 'ivqprof', full: 'ivlprof', is: V('Ghế này dành cho giáo sư: có tấm bảng đen.', 'This chair is the professor’s: it has a blackboard.') },
  { k: 'bach', x: -1.4, open: 'ivqbach', full: 'ivlbach', is: V('Ghế này ghi một sao: cử nhân.', 'This chair has one star: a bachelor’s degree.') },
  { k: 'phd', x: 1.4, open: 'ivqphd', full: 'ivlphd', is: V('Ghế này ghi ba sao: tiến sĩ.', 'This chair has three stars: a doctorate.') },
  { k: 'master', x: 4.2, open: 'ivqmaster', full: 'ivlmaster', is: V('Ghế này ghi hai sao: thạc sĩ.', 'This chair has two stars: a master’s degree.') },
];
const SWAPPED: Told<Seat>[] = [
  { need: 'master', key: 'rv_s77_to_master', words: ['硕士'], meant: V('请硕士坐在这儿: mời THẠC SĨ.', '请硕士坐在这儿: the one with the MASTER’S degree.'), said: V('Đúng: thạc sĩ ngồi ghế hai sao! Tiếp theo.', 'Right: the master sits at two stars! Next.') },
  { need: 'prof', key: 'rv_s77_to_prof', words: ['教授'], meant: V('请王教授坐在这儿: mời GIÁO SƯ Vương.', '请王教授坐在这儿: PROFESSOR Wang.'), said: V('Đúng: giáo sư về ghế! Còn hai ghế.', 'Right: the professor is seated! Two chairs left.') },
  { need: 'bach', key: 'rv_s77_to_bach', words: ['本科'], meant: V('请本科毕业生坐在这儿: mời người tốt nghiệp ĐẠI HỌC.', '请本科毕业生坐在这儿: the BACHELOR’S graduate.'), said: V('Đúng: cử nhân ngồi ghế một sao! Ghế cuối.', 'Right: the bachelor sits at one star! Last chair.') },
  { need: 'phd', key: 'rv_s77_to_phd', words: ['博士'], meant: V('请博士坐在这儿: mời TIẾN SĨ.', '请博士坐在这儿: the one with the DOCTORATE.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s77a_intro: room(halves(tell({
    who: 'villager', name: () => MACHINE, line: () => 'rv_s77_welcome', next: 'rv_s77a_teach1', watch: ROOM,
    enter: () => { fresh(); away(); show('ivbot', 0, -3.2, .95); rui(-2.2, -2.6, { r: .3, mood: 'wave' }); prof(2.2, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Tiểu Thụy (小瑞) đã tốt nghiệp, giờ đang làm một cỗ máy phân thư. Hôm nay có buổi phỏng vấn. Cô đặt cỗ máy vào ghế người xin việc, thế là nó quay sang tuyển luôn giáo sư: “请坐！我想招聘您！”', 'Xiaorui (小瑞) has graduated and is building a letter-sorting machine. Today is interview day. She puts the machine in the applicant’s chair, and it promptly tries to hire the professor: “请坐！我想招聘您！”'),
  }))),
  rv_s77a_teach1: room(teach({
    who: 'sandy', next: 'rv_s77a_signs',
    list: [
      { ch: '毕', word: '毕业', say: V('比 đứng trên 十: 毕, xong xuôi. 毕 + 业 việc học: TỐT NGHIỆP!', '比 stands on 十: 毕, finished. 毕 + 业, studies: to GRADUATE!'), does: alone('ivgrad') },
      { ch: '生', word: '毕业生', say: V('生 là người học. 毕业 + 生: người VỪA TỐT NGHIỆP!', '生 is a student. 毕业 + 生: a GRADUATE!'), does: alone('ivgrads') },
      { ch: '科', word: '本科', only: PARTS.科, say: V('禾 cây lúa ở bên trái. Viết 斗 cái đấu ở bên phải: 科, ngành. 本 gốc + 科: bậc ĐẠI HỌC!', '禾, grain, is on the left. Write 斗, a measure: 科, a branch of study. 本, root + 科: a BACHELOR’S course!'), does: alone('ivbach') },
      { ch: '硕', word: '硕士', only: PARTS.硕, say: V('石 hòn đá ở bên trái. Viết 页 ở bên phải: 硕, to lớn. 硕 + 士: THẠC SĨ!', '石, a stone, is on the left. Write 页: 硕, great. 硕 + 士: a MASTER’S degree!'), does: alone('ivmaster') },
    ],
    after: V('本科 là bậc đầu, 硕士 là bậc tiếp. Ai 毕业 rồi thì thành 毕业生!', '本科 comes first and 硕士 next. Whoever has finished is a 毕业生!'),
  })),
  rv_s77a_signs: room(impostor({
    who: 'sandy', words: ['毕业', '毕业生', '本科', '硕士', '工资', '加班', '粗心'], next: 'rv_s77a_hear1',
    say: V('Máy dán nhãn lên các thẻ tên, mà mỗi lượt có một nhãn sai. Nhãn nào?', 'The machine has labelled the name cards, and each time one label is wrong. Which one?'),
    after: V('Nhãn đúng cả rồi. Giờ nghe giáo sư giới thiệu!', 'The labels are right. Now hear the professor’s introductions!'),
    rounds: [
      { said: V('Đúng! Cả nhóm đội mũ là 毕业生. Thêm lượt nữa.', 'Right! A row of caps is 毕业生. Once more.'), stands: [
        { hz: '毕业', under: thing('ivgrad', .9), no: V('Một người đội mũ cầm bằng: 毕业 đúng rồi.', 'One cap and one diploma: 毕业 is right.'), words: ['毕业'] },
        { hz: '加班', under: thing('ivgrads', .9), lies: true, truth: '毕业生', words: ['加班', '毕业生'] },
        { hz: '本科', under: thing('ivbach', .9), no: V('Bằng một sao: 本科 đúng rồi.', 'One star: 本科 is right.'), words: ['本科'] },
      ] },
      { said: V('Đúng! Đội mũ cầm bằng là 毕业. Lượt cuối.', 'Right! A cap and a diploma are 毕业. Last one.'), stands: [
        { hz: '硕士', under: thing('ivmaster', .9), no: V('Bằng hai sao bên máy tính: 硕士 đúng rồi.', 'Two stars beside a computer: 硕士 is right.'), words: ['硕士'] },
        { hz: '工资', under: thing('ivgrad', .9), lies: true, truth: '毕业', words: ['工资', '毕业'] },
        { hz: '毕业生', under: thing('ivgrads', .9), no: V('Nhiều mũ, một bảng việc: 毕业生 đúng rồi.', 'Many caps and a job board: 毕业生 is right.'), words: ['毕业生'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '本科', under: thing('ivbach', .9), no: V('Một sao: 本科 đúng rồi.', 'One star: 本科 is right.'), words: ['本科'] },
        { hz: '粗心', under: thing('ivmaster', .9), lies: true, truth: '硕士', words: ['粗心', '硕士'] },
        { hz: '毕业', under: thing('ivgrad', .9), no: V('Cuộn bằng và mũ: 毕业 đúng rồi.', 'A diploma and a cap: 毕业 is right.'), words: ['毕业'] },
      ] },
    ],
  })),
  rv_s77a_hear1: room(heard(PROF, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s77a_ink1', name: () => PROF, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Giáo sư đọc lý lịch từng khách. Nghe rồi đưa đúng thẻ!', 'The professor reads out each guest’s record. Listen, and hand over the right card!'),
    after: V('Ai cũng có đúng thẻ của mình!', 'Everybody has the right card!'),
  }))),
  rv_s77a_ink1: room(mend({
    who: 'tripitaka', words: ['毕业', '毕业生', '本科', '硕士'], trace: true, hide: true, next: 'rv_s77a_teach2',
    get only() { return { 科: PARTS.科, 硕: PARTS.硕 }; },
    holes: [
      { hz: '毕业', at: 0, caption: V('tốt nghiệp', 'to graduate'), line: '毕业' },
      { hz: '毕业生', at: 2, caption: V('người mới tốt nghiệp', 'a graduate'), line: '毕业生' },
      { hz: '本科', at: 1, caption: V('bậc đại học', 'a bachelor’s course'), line: '本科' },
      { hz: '硕士', at: 0, caption: V('thạc sĩ', 'a master’s degree'), line: '硕士' },
    ],
    say: i => [V('Mực đổ lên danh sách! “TỐT NGHIỆP”: chữ đầu, 毕.', 'Ink on the list! “To GRADUATE”: the first character, 毕.'), V('“NGƯỜI MỚI TỐT NGHIỆP”: chữ cuối, 生.', '“A GRADUATE”: the last character, 生.'), V('“Bậc ĐẠI HỌC”: chữ cuối, 科.', '“A BACHELOR’S course”: the last character, 科.'), V('“THẠC SĨ”: chữ đầu, 硕.', '“A MASTER’S degree”: the first character, 硕.')][i],
    after: V('Danh sách đọc được rồi. Còn ba người nữa!', 'The list can be read again. Three more people to go!'),
  })),
  rv_s77a_teach2: room(teach({
    who: 'tripitaka', next: 'rv_s77a_read',
    list: [
      { ch: '博', word: '博士', only: PARTS.博, say: V('Viết 十 mười phương ở bên trái: 博, rộng. 博 + 士: TIẾN SĨ!', 'Write 十, all ten directions, on the left: 博, broad. 博 + 士: a DOCTORATE!'), does: alone('ivphd') },
      { ch: '研', word: '研究生', only: PARTS.研, say: V('石 hòn đá có sẵn. Viết 开 ở bên phải: 研, mài cho kỹ. 研究 + 生: HỌC VIÊN CAO HỌC!', '石 is there. Write 开 on the right: 研, to grind fine. 研究 + 生: a GRADUATE STUDENT!'), does: alone('ivpost') },
      { ch: '授', word: '教授', only: PARTS.授, say: V('Viết 扌 bàn tay ở bên trái: 授, trao. 教 dạy + 授: GIÁO SƯ!', 'Write 扌, a hand, on the left: 授, to hand on. 教, to teach + 授: a PROFESSOR!'), does: alone('ivprof') },
    ],
    after: V('研究生 còn đang học, 博士 là bậc cao nhất, 教授 thì đứng giảng.', 'A 研究生 is still studying, 博士 is the highest degree, and a 教授 does the teaching.'),
  })),
  rv_s77a_read: room(readTo({
    who: 'sandy', name: V('Thẻ tên trên bàn', 'Name cards on the table'), label: GO, button: HERE, words: ['博士', '研究生', '教授'], row: CARDS, next: 'rv_s77a_hear2',
    say: V('Ba tấm thẻ chữ. Đọc từng tấm: nó thuộc về ai?', 'Three written cards. Read each one: whose is it?'),
    after: V('Đọc đúng cả ba!', 'You read all three!'),
    notices: [
      { line: 'rv_s77_post', words: ['研究生'], need: 'post', meant: LINE_A.post, said: V('Đúng: thẻ của học viên cao học! Tấm tiếp theo.', 'Right: the graduate student’s card! Next one.') },
      { line: 'rv_s77_prof', words: ['教授'], need: 'prof', meant: LINE_A.prof, said: V('Đúng: thẻ của giáo sư! Còn một tấm.', 'Right: the professor’s card! One left.') },
      { line: 'rv_s77_phd', words: ['博士'], need: 'phd', meant: LINE_A.phd, said: V('', '') },
    ],
  })),
  rv_s77a_hear2: room(heard(PROF, hearFour({
    row: CARDS, calls: CARD_CALLS, next: 'rv_s77a_say', name: () => PROF, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Giáo sư giới thiệu thêm ba người. Nghe rồi tới đúng hình!', 'The professor introduces three more. Listen, and go to the right picture!'),
    after: V('Cả ba đúng chỗ!', 'All three in place!'),
  }))),
  rv_s77a_say: room(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['教授', '星期', '上课', '哥哥', '读', '博士', '毕业', '考', '研究生'], whole: true, next: 'rv_s77a_ink2',
    after: V('Tiểu Thụy gật đầu lia lịa. Giờ viết lại thẻ cho đẹp!', 'Xiaorui nods and nods. Now write the cards out neatly!'), rounds: ASKS_A,
  }))),
  rv_s77a_ink2: room(mend({
    who: 'tripitaka', words: ['博士', '研究生', '教授', '毕业'], hide: true, next: 'rv_s77a_seats',
    get only() { return { 博: PARTS.博, 研: PARTS.研, 授: PARTS.授 }; },
    holes: [
      { hz: '博士', at: 0, caption: V('tiến sĩ', 'a doctorate'), line: '博士' },
      { hz: '研究生', at: 0, caption: V('học viên cao học', 'a graduate student'), line: '研究生' },
      { hz: '教授', at: 1, caption: V('giáo sư', 'a professor'), line: '教授' },
      { hz: '毕业', at: 0, caption: V('tốt nghiệp', 'to graduate'), line: '毕业' },
    ],
    say: i => [V('Viết thẻ từ trí nhớ! “TIẾN SĨ”: chữ đầu, 博.', 'Write the cards from memory! “DOCTORATE”: the first character, 博.'), V('“HỌC VIÊN CAO HỌC”: chữ đầu, 研.', '“A GRADUATE STUDENT”: the first character, 研.'), V('“GIÁO SƯ”: chữ cuối, 授.', '“A PROFESSOR”: the last character, 授.'), V('“TỐT NGHIỆP”: chữ đầu, 毕.', '“To GRADUATE”: the first character, 毕.')][i],
    after: V('Thẻ xong. Giờ đổi chỗ ngồi!', 'The cards are done. Now change the seats!'),
  })),
  rv_s77a_seats: room(heard(PROF, filling(SEATS, SWAPPED, {
    label: V('Nghe rồi mời đúng ghế', 'Listen and seat them'), words: ['本科', '硕士', '博士', '教授'], next: 'rv_s77a_pig', button: V('Mời ngồi đây', 'Sit here'), slip: 'ivflop',
    say: V('Ghế đã đổi chỗ. Nghe xem giáo sư mời ai, rồi chỉ đúng ghế!', 'The chairs have moved. Listen for who the professor calls, and show the right chair!'),
    oops: V('Máy úp cả cái ghế lên đầu mình! Nghe lại nhé.', 'The machine puts the whole chair on its own head! Listen again.'), after: V('Cả hội đồng đã ngồi. Máy vẫn đòi tuyển giáo sư.', 'The panel is seated. The machine still wants to hire the professor.'),
  }))),
  rv_s77a_pig: room(readable(lies({
    words: ['本科', '硕士', '博士', '教授'], next: 'rv_s77a_end',
    say: V('Bát Giới đọc thẻ. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the cards. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đòi làm “博士” ngành bánh bao.', 'Pigsy wants to be a 博士 of buns.'),
    rounds: [
      { line: lineOf('rv_s77_master'), honest: true, words: ['硕士'], no: V('Hai sao bên máy tính: 计算机硕士 nói đúng!', 'Two stars and a computer: 计算机硕士 is true!'), scene: () => show('ivmaster', 1.4, .1, .95) },
      { line: lineOf('rv_s77_prof'), honest: true, words: ['教授'], no: V('Đứng giảng trước bảng: 王教授 nói đúng!', 'Lecturing at the board: 王教授 is true!'), scene: () => show('ivprof', 1.4, .1, .95) },
      { line: lineOf('rv_s77_phd'), honest: false, words: ['博士'], no: V('Đây là người đội mũ cầm bằng, đâu phải chồng sách 博士!', 'That is a cap and a diploma, not somebody doing a 博士!'), scene: () => show('ivgrad', 1.4, .1, .95) },
      { line: lineOf('rv_s77_bach'), honest: false, words: ['本科'], no: V('Tấm bằng ba sao kia không phải 本科!', 'Three stars are not a 本科!'), scene: () => show('ivphd', 1.4, .1, .95) },
    ],
  }))),
  rv_s77a_end: room({
    who: 'wukong', read: true, apart: true, next: 'rv_s77b_intro', watch: () => ROOM, card: () => wonCard(PANEL_A, g),
    enter: () => { away(); show('ivbot', -2.6, -3.8, .95); rui(.4, -2.7, { r: -.2, mood: 'cheer' }); prof(2.1, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...PANEL_A); sfx.win(); },
    say: V('Hội đồng đã ngồi đủ. Nhưng một tấm bằng thì chưa nói được ai làm việc gì: máy cũng vừa tự in cho mình ba tấm. Nghỉ ở đây hay đi tiếp?', 'The panel is seated. But a degree card alone cannot say who suits a job: the machine has just printed itself three of them. Rest here, or go on?'),
  }),
};

// ---- Chapter 77B: A useful mistake --------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  study: one(0, 'ivstudy', 'Kính lúp soi một dấu hỏi: 研究问题的原因.', 'A magnifying glass over a question mark: 研究问题的原因.', .9),
  major: one(1, 'ivmajor', 'Ba quyển sách ba ngành, chọn một: 学什么专业.', 'Three books for three subjects, pick one: 学什么专业.', .9),
  job: one(2, 'ivjob', 'Bác sĩ, đầu bếp, người đưa thư: 喜欢的职业.', 'A doctor and others at their work: 喜欢的职业.', .9),
  hire: one(3, 'ivhire', 'Tấm áp phích có ô trống cho người mới: 招聘新员工.', 'A poster with an empty place for somebody new: 招聘新员工.', .9),
};
const LINE_B = {
  study: V('他们正在研究这个问题的原因: đang NGHIÊN CỨU.', '他们正在研究这个问题的原因: they are RESEARCHING why.'),
  major: V('你上大学时学什么专业: CHUYÊN NGÀNH gì?', '你上大学时学什么专业: what was your MAJOR?'),
  job: V('医生是我喜欢的职业: NGHỀ mình thích.', '医生是我喜欢的职业: an OCCUPATION I like.'),
  hire: V('这家公司正在招聘新员工: đang TUYỂN người.', '这家公司正在招聘新员工: they are HIRING.'),
  apply: V('她准备明天去那家公司应聘: mai đi ỨNG TUYỂN.', '她准备明天去那家公司应聘: she will APPLY tomorrow.'),
  talk: V('她明天要去公司参加面试: đi PHỎNG VẤN.', '她明天要去公司参加面试: she has an INTERVIEW.'),
  power: V('他的工作能力很强: NĂNG LỰC làm việc tốt.', '他的工作能力很强: his ABILITY is great.'),
};
const CALLS_B: Call[] = [
  { need: 'job', words: ['职业'], short: 'rv_s77_job', full: 'rv_s77_job_not', meant: LINE_B.job },
  { need: 'study', words: ['研究'], short: 'rv_s77_study', full: 'rv_s77_study_not', meant: LINE_B.study },
  { need: 'hire', words: ['招聘'], short: 'rv_s77_hiring', full: 'rv_s77_hiring_not', meant: LINE_B.hire },
  { need: 'major', words: ['专业'], short: 'rv_s77_major', full: 'rv_s77_major_not', meant: LINE_B.major },
];
const STEPS_B: Row = {
  apply: one(0, 'ivapply', 'Ôm hồ sơ tới trước cửa: 去公司应聘.', 'Carrying a file to the door: 去公司应聘.', .9),
  talk: one(1, 'ivtalk', 'Hai người ngồi hỏi đáp qua bàn: 参加面试.', 'Two people across a table, asking and answering: 参加面试.', .9),
  power: one(2, 'ivpower', 'Bê cả chồng thùng, sao bay quanh: 工作能力很强.', 'A whole stack of crates, with stars around: 工作能力很强.', .9),
  spare: spare(3),
};
const STEP_CALLS: Call[] = [
  { need: 'power', words: ['能力'], short: 'rv_s77_power', full: 'rv_s77_power_not', meant: LINE_B.power },
  { need: 'apply', words: ['应聘'], short: 'rv_s77_apply', full: 'rv_s77_apply_not', meant: LINE_B.apply },
  { need: 'talk', words: ['面试'], short: 'rv_s77_interview', full: 'rv_s77_interview_not', meant: LINE_B.talk },
];

let turnB = 0;
const askB = (): void => { rui(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['ivhire', 'ivapply', 'ivpower'] as const)[turnB] ?? 'ivpower', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['ivhire', 'ivapply', 'ivpower']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['这家公司', '这只小猫'], ['正在招聘', '正在洗澡'], ['新人', '新袜子']], want: ['这家公司', '正在招聘', '新人'], about: ['公司', '招聘', '人'], line: lineOf('rv_s77_hiring'), does: actB,
    say: V('Tờ thông báo còn trống. Nói: CÔNG TY NÀY ĐANG TUYỂN NGƯỜI MỚI.', 'The notice is blank. Say: THIS COMPANY IS HIRING NEW PEOPLE.'), said: V('Thông báo dán lên tường! Giờ tới người đi xin việc.', 'The notice goes up! Now for somebody who wants the job.'),
    gag: got => told(got.join(''), `${{ 这家公司: 'Công ty này', 这只小猫: 'Con mèo con này' }[got[0]]} ${{ 正在招聘: 'đang tuyển', 正在洗澡: 'đang tắm cho' }[got[1]]} ${{ 新人: 'người mới', 新袜子: 'đôi tất mới' }[got[2]]}.`, `${{ 这家公司: 'This company', 这只小猫: 'This kitten' }[got[0]]} is ${{ 正在招聘: 'hiring', 正在洗澡: 'bathing' }[got[1]]} ${{ 新人: 'new people', 新袜子: 'a new sock' }[got[2]]}.`, [
      V('Con mèo ngồi vào ghế giám đốc, chỉ ngáp. CÔNG TY NÀY là 这家公司.', 'A kitten sits in the director’s chair and yawns. THIS COMPANY is 这家公司.'), V('Cả phòng nhân sự đầy bọt xà phòng. TUYỂN là 招聘.', 'The whole office fills with soap bubbles. To HIRE is 招聘.'), V('Đôi tất được cấp bàn làm việc riêng. NGƯỜI MỚI là 新人.', 'A sock is given a desk of its own. A NEW PERSON is 新人.')], got, ['这家公司', '正在招聘', '新人']) },
  { slots: [['她明天', '她昨天'], ['要去', '要吃'], ['应聘', '游泳']], want: ['她明天', '要去', '应聘'], about: ['明天', '去', '应聘'], line: lineOf('rv_s77_ask_apply'), does: actB,
    say: V('Nói: NGÀY MAI CÔ ẤY ĐI ỨNG TUYỂN.', 'Say: TOMORROW SHE IS GOING TO APPLY.'), said: V('Hồ sơ đã kẹp vào cặp. Còn người này thì làm việc ra sao?', 'The file is in the bag. And how does this one work?'),
    gag: got => told(got.join(''), `${{ 她明天: 'Ngày mai cô ấy', 她昨天: 'Hôm qua cô ấy' }[got[0]]} ${{ 要去: 'sẽ đi', 要吃: 'sẽ ăn' }[got[1]]} ${{ 应聘: 'ứng tuyển', 游泳: 'bơi' }[got[2]]}.`, `${{ 她明天: 'Tomorrow she', 她昨天: 'Yesterday she' }[got[0]]} will ${{ 要去: 'go to', 要吃: 'eat up' }[got[1]]} ${{ 应聘: 'apply', 游泳: 'swim' }[got[2]]}.`, [
      V('Cỗ máy quay ngược kim đồng hồ để kịp hôm qua. NGÀY MAI là 明天.', 'The machine winds the clock back to catch yesterday. TOMORROW is 明天.'), V('Cô ấy nuốt luôn tờ đơn. ĐI là 去.', 'She swallows the application form. To GO is 去.'), V('Cô ấy mặc áo phao tới công ty. ỨNG TUYỂN là 应聘.', 'She turns up at the company in a rubber ring. To APPLY is 应聘.')], got, ['她明天', '要去', '应聘']) },
  { slots: [['他的工作能力', '他的大鞋子'], ['很强', '很甜']], want: ['他的工作能力', '很强'], about: ['能力', '强'], line: lineOf('rv_s77_power'), does: actB,
    say: V('Nói: NĂNG LỰC LÀM VIỆC CỦA ANH ẤY RẤT TỐT.', 'Say: HIS ABILITY AT WORK IS VERY STRONG.'),
    gag: got => told(got.join(''), `${{ 他的工作能力: 'Năng lực làm việc của anh ấy', 他的大鞋子: 'Đôi giày to của anh ấy' }[got[0]]} ${{ 很强: 'rất mạnh', 很甜: 'rất ngọt' }[got[1]]}.`, `${{ 他的工作能力: 'His ability at work', 他的大鞋子: 'His big shoe' }[got[0]]} is very ${{ 很强: 'strong', 很甜: 'sweet' }[got[1]]}.`, [
      V('Đôi giày được thăng chức. NĂNG LỰC LÀM VIỆC là 工作能力.', 'His shoes are promoted. ABILITY AT WORK is 工作能力.'), V('Bát Giới liếm thử tờ đánh giá. MẠNH là 强.', 'Pigsy licks the report to taste it. STRONG is 强.')], got, ['他的工作能力', '很强']) },
];
/** Job notices with one word missing: which skill, which person, which kind of work is asked for. */
const NOTICES: Scene[] = [
  { strip: 'ivwalka', start: '公司□一个会游泳的人。', want: '招聘', signs: ['毕业', '招聘', '职业'], line: 'rv_s77_walk_hire', words: ['招聘'], about: V('Bên bờ nước, công ty cần người biết bơi.', 'By the water, a company needs somebody who can swim.'), said: V('Đúng: TUYỂN người! Tờ tiếp theo.', 'Right: they are HIRING! Next notice.'),
    oops: { 毕业: ['ivgrad', V('毕业 là tốt nghiệp. Công ty không tốt nghiệp ai cả, công ty tìm người!', '毕业 is to graduate. A company does not graduate anyone: it looks for people!')], 职业: ['ivjob', V('职业 là nghề nghiệp. Công ty không nghề nghiệp ai cả, công ty tìm người!', '职业 is an occupation. A company does not occupation anyone: it looks for people!')] } },
  { strip: 'ivwalkb', start: '他大学学的□是汉语。', want: '专业', signs: ['专业', '职业', '经理'], line: 'rv_s77_walk_major', words: ['专业'], about: V('Anh ấy đã học gì ở đại học?', 'What did he study at university?'), said: V('Đúng: CHUYÊN NGÀNH là tiếng Trung! Tiếp.', 'Right: his MAJOR is Chinese! On you go.'),
    oops: { 职业: ['ivjob', V('职业 là nghề đi làm kiếm sống. Ở đại học thì học 专业!', '职业 is the work you live by. At university you study a 专业!')], 经理: ['ivhire', V('经理 là người quản lý, không học được ở bảng này!', '经理 is a manager, not a subject!')] } },
  { strip: 'ivwalkc', start: '老师是一个很好的□。', want: '职业', signs: ['能力', '招聘', '职业'], line: 'rv_s77_walk_job', words: ['职业'], about: V('Thầy giáo đứng trước bảng.', 'A teacher in front of the board.'), said: V('Đúng: nghề giáo là một NGHỀ hay! Còn một tờ.', 'Right: teaching is a fine OCCUPATION! One more.'),
    oops: { 能力: ['ivpower', V('能力 là khả năng làm được việc. “Thầy giáo” là tên một nghề!', '能力 is what somebody can do. “Teacher” names a kind of work!')], 招聘: ['ivhire', V('招聘 là việc tuyển người. “Thầy giáo” là công việc làm hằng ngày!', '招聘 is the hiring of people. “Teacher” is a job to do!')] } },
  { strip: 'ivwalkd', start: '她很有□，什么都能做。', want: '能力', signs: ['招聘', '能力', '面试'], line: 'rv_s77_walk_power', words: ['能力'], about: V('Cô ấy bê thùng, sửa máy, quét nhà.', 'She carries crates, mends machines and sweeps.'), said: V('', ''),
    oops: { 招聘: ['ivhire', V('招聘 là tuyển người. “很有招聘” thì ai hiểu!', '招聘 is to hire. “很有招聘” means nothing!')], 面试: ['ivtalk', V('面试 là buổi phỏng vấn. Cô ấy đang làm được đủ việc kia mà!', '面试 is an interview. The point is that she can do everything!')] } },
];

/** The machine is told that both letters are for one village, and throws one of them into the sea. It can be watched as often as the player likes. */
const fling = (): void => { sfx.round(); clearCloth(); show('ivsea', 0, -3.4, 1); rui(-2.5, -3, { r: .5, mood: 'sad' }); prof(2.5, -3, { r: -.5 }); say(lineOf('rv_s77_sea')); burst(1.3, .6, -2.4, 30, [0x8fd4ff, 0xffffff]); };

const TWO: Record<string, Step> = {
  rv_s77b_intro: room(halves(tell({
    who: 'villager', name: () => RUI, line: () => 'rv_s77_notice', next: 'rv_s77b_teach1', watch: ROOM,
    enter: () => { fresh(); away(); show('ivbot', -2.6, -3.8, .95); rui(0, -2.6, { r: -.1, mood: 'wave' }); prof(2, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Muốn biết máy làm được việc gì, phải đọc xem người ta cần người thế nào. Tiểu Thụy chỉ lên bức tường dán đầy thông báo: “公司在招聘，我们看一看吧。”', 'To find a job for the machine, first see what is asked of people. Xiaorui points at a wall full of notices: “公司在招聘，我们看一看吧。”'),
  }))),
  rv_s77b_teach1: room(teach({
    who: 'sandy', next: 'rv_s77b_signs',
    list: [
      { ch: '究', word: '研究', only: PARTS.究, say: V('穴 cái hang ở trên. Viết 九 ở dưới: 究, dò tới đáy. 研 + 究: NGHIÊN CỨU!', '穴, a cave, is on top. Write 九 below: 究, to get to the bottom. 研 + 究: to RESEARCH!'), does: alone('ivstudy') },
      { ch: '专', word: '专业', say: V('专 chỉ chăm một việc. 专 + 业: CHUYÊN NGÀNH!', '专 is to keep to one thing. 专 + 业: a MAJOR!'), does: alone('ivmajor') },
      { ch: '职', word: '职业', only: PARTS.职, say: V('耳 cái tai ở bên trái. Viết 只 ở bên phải: 职, chức việc. 职 + 业: NGHỀ NGHIỆP!', '耳, an ear, is on the left. Write 只: 职, a post. 职 + 业: an OCCUPATION!'), does: alone('ivjob') },
      { ch: '聘', word: '招聘', only: PARTS.聘, say: V('Viết 耳 cái tai ở bên trái: 聘, mời về làm. 招 vẫy gọi + 聘: TUYỂN DỤNG!', 'Write 耳 on the left: 聘, to engage somebody. 招, to beckon + 聘: to HIRE!'), does: alone('ivhire') },
    ],
    after: V('学 thì có 专业, đi làm thì có 职业, công ty thiếu người thì 招聘!', 'You study a 专业, you work at a 职业, and a company short of people will 招聘!'),
  })),
  rv_s77b_signs: room(impostor({
    who: 'sandy', words: ['研究', '专业', '职业', '招聘', '工资', '加班', '细心'], next: 'rv_s77b_hear1',
    say: V('Máy lại dán nhãn lên tường thông báo, mỗi lượt sai một tấm. Tấm nào?', 'The machine has labelled the notice wall, and one label is wrong each time. Which one?'),
    after: V('Tường thông báo đúng rồi. Giờ nghe Tiểu Thụy đọc!', 'The wall is right. Now hear Xiaorui read it!'),
    rounds: [
      { said: V('Đúng! Ô trống chờ người mới là 招聘. Thêm lượt nữa.', 'Right! A place waiting for somebody is 招聘. Once more.'), stands: [
        { hz: '研究', under: thing('ivstudy', .9), no: V('Kính lúp soi dấu hỏi: 研究 đúng rồi.', 'A glass over a question: 研究 is right.'), words: ['研究'] },
        { hz: '细心', under: thing('ivhire', .9), lies: true, truth: '招聘', words: ['细心', '招聘'] },
        { hz: '专业', under: thing('ivmajor', .9), no: V('Ba ngành học: 专业 đúng rồi.', 'Three subjects: 专业 is right.'), words: ['专业'] },
      ] },
      { said: V('Đúng! Ai nấy một nghề là 职业. Lượt cuối.', 'Right! Each at their own work is 职业. Last one.'), stands: [
        { hz: '招聘', under: thing('ivhire', .9), no: V('Áp phích tìm người: 招聘 đúng rồi.', 'A poster looking for people: 招聘 is right.'), words: ['招聘'] },
        { hz: '工资', under: thing('ivjob', .9), lies: true, truth: '职业', words: ['工资', '职业'] },
        { hz: '研究', under: thing('ivstudy', .9), no: V('Soi cho ra nguyên nhân: 研究 đúng rồi.', 'Looking for the cause: 研究 is right.'), words: ['研究'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '专业', under: thing('ivmajor', .9), no: V('Chọn một trong ba quyển: 专业 đúng rồi.', 'One book out of three: 专业 is right.'), words: ['专业'] },
        { hz: '加班', under: thing('ivstudy', .9), lies: true, truth: '研究', words: ['加班', '研究'] },
        { hz: '职业', under: thing('ivjob', .9), no: V('Bác sĩ và các nghề: 职业 đúng rồi.', 'A doctor and others: 职业 is right.'), words: ['职业'] },
      ] },
    ],
  })),
  rv_s77b_hear1: room(heard(RUI, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s77b_ink1', name: () => RUI, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Thụy đọc từng thông báo. Nghe rồi tới đúng hình!', 'Xiaorui reads the notices one by one. Listen, and go to the right picture!'),
    after: V('Bốn thông báo, bạn nghe ra cả bốn!', 'Four notices, and you heard them all!'),
  }))),
  rv_s77b_ink1: room(mend({
    who: 'tripitaka', words: ['研究', '专业', '职业', '招聘'], trace: true, hide: true, next: 'rv_s77b_teach2',
    get only() { return { 究: PARTS.究, 职: PARTS.职, 聘: PARTS.聘 }; },
    holes: [
      { hz: '研究', at: 1, caption: V('nghiên cứu', 'to research'), line: '研究' },
      { hz: '专业', at: 0, caption: V('chuyên ngành', 'a major'), line: '专业' },
      { hz: '职业', at: 0, caption: V('nghề nghiệp', 'an occupation'), line: '职业' },
      { hz: '招聘', at: 1, caption: V('tuyển dụng', 'to hire'), line: '招聘' },
    ],
    say: i => [V('Gió xé mất chữ trên tường! “NGHIÊN CỨU”: chữ cuối, 究.', 'The wind has torn the wall! “To RESEARCH”: the last character, 究.'), V('“CHUYÊN NGÀNH”: chữ đầu, 专.', '“A MAJOR”: the first character, 专.'), V('“NGHỀ NGHIỆP”: chữ đầu, 职.', '“An OCCUPATION”: the first character, 职.'), V('“TUYỂN DỤNG”: chữ cuối, 聘.', '“To HIRE”: the last character, 聘.')][i],
    after: V('Tường lành lại rồi. Còn đi xin việc thì sao?', 'The wall is whole again. And how does one apply?'),
  })),
  rv_s77b_teach2: room(teach({
    who: 'tripitaka', next: 'rv_s77b_read',
    list: [
      { ch: '应', word: '应聘', say: V('广 mái nhà, bên dưới mấy nét đáp lời: 应. 应 đáp + 聘 mời: ỨNG TUYỂN!', '广, a roof, with strokes that answer beneath: 应. 应, to answer + 聘, an offer: to APPLY!'), does: alone('ivapply') },
      { ch: '试', word: '面试', only: PARTS.试, say: V('讠 lời nói ở bên trái. Viết 式: 试, thử. 面 mặt + 试: PHỎNG VẤN!', '讠, speech, is on the left. Write 式: 试, to try. 面, face + 试: an INTERVIEW!'), does: alone('ivtalk') },
      { ch: '力', word: '能力', say: V('力 là cánh tay gồng lên. 能 được + 力 sức: NĂNG LỰC!', '力 is an arm that strains. 能, can + 力, strength: ABILITY!'), does: alone('ivpower') },
    ],
    after: V('招聘 là bên tuyển, 应聘 là bên xin, gặp nhau ở buổi 面试 để xem 能力!', 'One side 招聘, the other 应聘, and they meet at a 面试 to see the 能力!'),
  })),
  rv_s77b_read: room(readTo({
    who: 'sandy', name: V('Giấy hẹn của cô ứng viên', 'An applicant’s notes'), label: GO, button: HERE, words: ['应聘', '面试', '能力'], row: STEPS_B, next: 'rv_s77b_hear2',
    say: V('Ba mẩu giấy trong cặp. Đọc từng mẩu: nó nói về hình nào?', 'Three slips from the bag. Read each one: which picture is it about?'),
    after: V('Đọc rành rọt!', 'Read clearly!'),
    notices: [
      { line: 'rv_s77_apply', words: ['应聘'], need: 'apply', meant: LINE_B.apply, said: V('Đúng: mai đi nộp đơn! Mẩu tiếp theo.', 'Right: off to apply tomorrow! Next slip.') },
      { line: 'rv_s77_interview', words: ['面试'], need: 'talk', meant: LINE_B.talk, said: V('Đúng: rồi tới phỏng vấn! Còn một mẩu.', 'Right: and then the interview! One left.') },
      { line: 'rv_s77_power', words: ['能力'], need: 'power', meant: LINE_B.power, said: V('', '') },
    ],
  })),
  rv_s77b_hear2: room(heard(PROF, hearFour({
    row: STEPS_B, calls: STEP_CALLS, next: 'rv_s77b_say', name: () => PROF, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Giáo sư hỏi han từng việc. Nghe rồi tới đúng hình!', 'The professor asks about each step. Listen, and go to the right picture!'),
    after: V('Giáo sư gật đầu: tai tốt!', 'The professor nods: good ears!'),
  }))),
  rv_s77b_say: room(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['公司', '招聘', '人', '明天', '去', '应聘', '能力', '强'], whole: true, next: 'rv_s77b_ink2',
    after: V('Ai cũng rõ phải làm gì. Ghi lại nào!', 'Everybody knows what to do. Write it down!'), rounds: ASKS_B,
  }))),
  rv_s77b_ink2: room(mend({
    who: 'tripitaka', words: ['应聘', '面试', '能力', '研究'], hide: true, next: 'rv_s77b_walk',
    get only() { return { 试: PARTS.试, 研: PARTS.研 }; },
    holes: [
      { hz: '应聘', at: 0, caption: V('ứng tuyển', 'to apply'), line: '应聘' },
      { hz: '面试', at: 1, caption: V('phỏng vấn', 'an interview'), line: '面试' },
      { hz: '能力', at: 1, caption: V('năng lực', 'ability'), line: '能力' },
      { hz: '研究', at: 0, caption: V('nghiên cứu', 'to research'), line: '研究' },
    ],
    say: i => [V('Ghi từ trí nhớ! “ỨNG TUYỂN”: chữ đầu, 应.', 'From memory! “To APPLY”: the first character, 应.'), V('“PHỎNG VẤN”: chữ cuối, 试.', '“An INTERVIEW”: the last character, 试.'), V('“NĂNG LỰC”: chữ cuối, 力.', '“ABILITY”: the last character, 力.'), V('“NGHIÊN CỨU”: chữ đầu, 研.', '“To RESEARCH”: the first character, 研.')][i],
    after: V('Sổ xong. Giờ điền các tờ thông báo!', 'The notebook is done. Now fill in the notices!'),
  })),
  rv_s77b_walk: room(finishing(NOTICES, {
    who: 'sandy', name: () => V('Bức tường thông báo', 'The notice wall'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['招聘', '专业', '职业', '能力'], next: 'rv_s77b_fault', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Máy đọc hết thông báo, tự tin lắm: “分信我最有能力!”', 'The machine has read every notice and is very sure of itself: nobody sorts like it!'),
  })),
  rv_s77b_fault: room(halves(tell({
    who: 'villager', name: () => MACHINE, line: () => 'rv_s77_same', next: 'rv_s77b_pig', watch: ROOM,
    enter: () => { away(); show('ivlabels', 0, -3.4, 1.1); rui(-2.5, -3, { r: .4 }); prof(2.5, -3, { r: -.4 }); place(4.9, .7); later(3.4, () => { if (q.id === 'rv_s77b_fault') fling(); }); },
    buttons: () => [{ text: V('Xem máy phân lại', 'Watch it sort again'), key: 'B', press: fling }],
    text: () => V('Cả hai thư đều gửi về 回声村. Máy phân loại, rồi hãnh diện ném một lá ra biển!', 'Both letters are for 回声村. The machine sorts them, and proudly throws one into the sea!'),
  }))),
  rv_s77b_pig: room(readable(lies({
    words: ['面试', '应聘', '能力', '职业'], next: 'rv_s77b_end',
    say: V('Bát Giới đọc hồ sơ cho cỗ máy. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the machine’s file. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo ném thư xuống biển cũng là một 能力.', 'Pigsy says that throwing letters into the sea is an 能力 too.'),
    rounds: [
      { line: lineOf('rv_s77_apply'), honest: false, words: ['应聘'], no: V('Đây là người đang soi kính lúp, đâu có đi 应聘!', 'That is somebody with a magnifying glass, not somebody applying!'), scene: () => show('ivstudy', 1.4, .1, .95) },
      { line: lineOf('rv_s77_power'), honest: false, words: ['能力'], no: V('Cái chổi còn chẳng thấy, đây là tấm áp phích tuyển người!', 'No work is being done here: it is a poster looking for people!'), scene: () => show('ivhire', 1.4, .1, .95) },
      { line: lineOf('rv_s77_interview'), honest: true, words: ['面试'], no: V('Hai người hỏi đáp qua bàn: 参加面试 nói đúng!', 'Questions across a table: 参加面试 is true!'), scene: () => show('ivtalk', 1.4, .1, .95) },
      { line: lineOf('rv_s77_job'), honest: true, words: ['职业'], no: V('Bác sĩ đang đứng đó: 医生是职业, nói đúng!', 'A doctor stands there: 医生是职业 is true!'), scene: () => show('ivjob', 1.4, .1, .95) },
    ],
  }))),
  rv_s77b_end: room({
    who: 'wukong', read: true, apart: true, next: 'rv_s77c_intro', watch: () => ROOM, card: () => wonCard(PANEL_B, g),
    enter: () => { away(); show('ivsea', -2.4, -3.8, .95); rui(.6, -2.7, { r: -.2 }); prof(2.3, -2.6, { r: -.4 }); place(4.9, .6); tomorrow(...PANEL_B); sfx.win(); },
    say: V('Giờ cả phòng đã thấy lỗi của máy: cùng một làng mà nó tưởng là hai nơi. Lỗi có ích, vì biết sửa chỗ nào. Nghỉ ở đây hay đi tiếp?', 'Now everyone has seen the machine’s fault: one village, and it takes it for two places. A useful mistake, for it shows what to mend. Rest here, or go on?'),
  }),
};

// ---- Chapter 77C: Experience or ambition ----------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  exp: one(0, 'ivexp', 'Năm tờ lịch đã gạch, hai thứ tiếng: 五年的翻译工作经验.', 'Five years ticked off, and two languages: 五年的翻译工作经验.', .9),
  trip: one(1, 'ivtrip', 'Ba lô, núi cao, một chuyến đi nhớ mãi: 一段难忘的经历.', 'A bag, a mountain, a journey not to be forgotten: 一段难忘的经历.', .9),
  role: one(2, 'ivrole', 'Em bé soi gương thấy mình mặc áo bác sĩ: 以后想当医生.', 'A child sees a doctor in the mirror: 以后想当医生.', .9),
  spare: spare(3),
};
const LINE_C = {
  exp: V('她有五年的翻译工作经验: năm năm KINH NGHIỆM.', '她有五年的翻译工作经验: five years’ EXPERIENCE.'),
  trip: V('那次旅行是一段难忘的经历: một TRẢI NGHIỆM nhớ mãi.', '那次旅行是一段难忘的经历: an EXPERIENCE to remember.'),
  role: V('我以后想当一名医生: sau này muốn LÀM bác sĩ.', '我以后想当一名医生: to BE a doctor.'),
  ideal: V('我的理想是帮助别人: LÝ TƯỞNG của mình.', '我的理想是帮助别人: my IDEAL.'),
  dream: V('我的梦想是成为一名医生: ƯỚC MƠ của mình.', '我的梦想是成为一名医生: my DREAM.'),
  future: V('你将来想做什么工作: SAU NÀY muốn làm gì?', '你将来想做什么工作: what work LATER ON?'),
};
const CALLS_C: Call[] = [
  { need: 'trip', words: ['经历'], short: 'rv_s77_trip', full: 'rv_s77_trip_not', meant: LINE_C.trip },
  { need: 'role', words: ['当'], short: 'rv_s77_role', full: 'rv_s77_role_not', meant: LINE_C.role },
  { need: 'exp', words: ['经验'], short: 'rv_s77_exp', full: 'rv_s77_exp_not', meant: LINE_C.exp },
];
const AHEAD: Row = {
  ideal: one(0, 'ivideal', 'Một ngôi sao sáng để hướng tới: 我的理想.', 'A bright star to steer by: 我的理想.', .9),
  dream: one(1, 'ivdream', 'Nằm ngủ thấy mình làm bác sĩ: 我的梦想.', 'Asleep, and seeing oneself a doctor: 我的梦想.', .9),
  spare: spare(2),
  future: one(3, 'ivfuture', 'Con đường dẫn tới mặt trời mọc, chưa biết là gì: 你将来.', 'A road towards sunrise, and who knows what: 你将来.', .9),
};
const AHEAD_CALLS: Call[] = [
  { need: 'future', words: ['将来'], short: 'rv_s77_future', full: 'rv_s77_future_not', meant: LINE_C.future },
  { need: 'ideal', words: ['理想'], short: 'rv_s77_ideal', full: 'rv_s77_ideal_not', meant: LINE_C.ideal },
  { need: 'dream', words: ['梦想'], short: 'rv_s77_dream', full: 'rv_s77_dream_not', meant: LINE_C.dream },
];

let turnC = 0;
const askC = (): void => { prof(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['ivexp', 'ivrole', 'ivfuture'] as const)[turnC] ?? 'ivfuture', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['ivexp', 'ivrole', 'ivfuture']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['她有', '她吃'], ['很多', '很酸'], ['工作经验', '工作包子']], want: ['她有', '很多', '工作经验'], about: ['有', '多', '经验'], line: lineOf('rv_s77_ask_exp'), does: actC,
    say: V('Viết thư giới thiệu cho Tiểu Thụy. Nói: CÔ ẤY CÓ NHIỀU KINH NGHIỆM LÀM VIỆC.', 'A reference for Xiaorui. Say: SHE HAS PLENTY OF WORK EXPERIENCE.'), said: V('Giáo sư ký tên. Giờ nói về ước mơ.', 'The professor signs. Now for what she hopes.'),
    gag: got => told(got.join(''), `${{ 她有: 'Cô ấy có', 她吃: 'Cô ấy ăn' }[got[0]]} ${{ 很多: 'nhiều', 很酸: 'rất chua' }[got[1]]} ${{ 工作经验: 'kinh nghiệm làm việc', 工作包子: 'bánh bao công việc' }[got[2]]}.`, `She ${{ 她有: 'has', 她吃: 'eats' }[got[0]]} ${{ 很多: 'plenty of', 很酸: 'very sour' }[got[1]]} ${{ 工作经验: 'work experience', 工作包子: 'work buns' }[got[2]]}.`, [
      V('Lá thư bị cắn mất một góc. CÓ là 有.', 'A corner of the letter is bitten off. To HAVE is 有.'), V('Cả hội đồng nhăn mặt. NHIỀU là 很多.', 'The whole panel pulls a face. PLENTY is 很多.'), V('Máy in ra một xửng bánh bao đi làm đúng giờ. KINH NGHIỆM là 经验.', 'The machine prints a steamer of buns that arrive at work on time. EXPERIENCE is 经验.')], got, ['她有', '很多', '工作经验']) },
  { slots: [['我以后', '我睡醒以后'], ['想当', '想吃'], ['一名医生', '一个苹果']], want: ['我以后', '想当', '一名医生'], about: ['以后', '当', '医生'], line: lineOf('rv_s77_role'), does: actC,
    say: V('Tiểu Thụy kể hồi bé. Nói: SAU NÀY TÔI MUỐN LÀM MỘT BÁC SĨ.', 'Xiaorui tells what she thought as a child. Say: LATER ON I WANT TO BE A DOCTOR.'), said: V('Hóa ra hồi bé cô muốn chữa bệnh. Còn sau này?', 'So as a child she wanted to heal people. And later on?'),
    gag: got => told(got.join(''), `${{ 我以后: 'Sau này tôi', 我睡醒以后: 'Ngủ dậy tôi' }[got[0]]} ${{ 想当: 'muốn làm', 想吃: 'muốn ăn' }[got[1]]} ${{ 一名医生: 'một bác sĩ', 一个苹果: 'một quả táo' }[got[2]]}.`, `${{ 我以后: 'Later on', 我睡醒以后: 'When I wake up' }[got[0]]}, I want to ${{ 想当: 'be', 想吃: 'eat' }[got[1]]} ${{ 一名医生: 'a doctor', 一个苹果: 'an apple' }[got[2]]}.`, [
      V('Cỗ máy đặt báo thức, chờ. SAU NÀY là 以后.', 'The machine sets an alarm and waits. LATER ON is 以后.'), V('Ông bác sĩ sợ quá trèo lên tủ. LÀM (nghề) là 当.', 'The doctor climbs a cupboard in fright. To BE (something) is 当.'), V('Một quả táo đeo ống nghe khám bệnh. BÁC SĨ là 医生.', 'An apple with a stethoscope sees patients. A DOCTOR is 医生.')], got, ['我以后', '想当', '一名医生']) },
  { slots: [['你将来', '你昨天'], ['想做', '想卖'], ['什么工作', '什么饺子']], want: ['你将来', '想做', '什么工作'], about: ['将来', '做', '工作'], line: lineOf('rv_s77_future'), does: actC,
    say: V('Giáo sư nghiêng người hỏi. Nói: SAU NÀY EM MUỐN LÀM VIỆC GÌ?', 'The professor leans in. Say: WHAT WORK DO YOU WANT TO DO LATER ON?'),
    gag: got => told(got.join(''), `${{ 你将来: 'Sau này em', 你昨天: 'Hôm qua em' }[got[0]]} ${{ 想做: 'muốn làm', 想卖: 'muốn bán' }[got[1]]} ${{ 什么工作: 'việc gì', 什么饺子: 'loại sủi cảo gì' }[got[2]]}?`, `What ${{ 什么工作: 'work', 什么饺子: 'dumplings' }[got[2]]} do you want to ${{ 想做: 'do', 想卖: 'sell' }[got[1]]} ${{ 你将来: 'later on', 你昨天: 'yesterday' }[got[0]]}?`, [
      V('Cỗ máy lật lịch tìm hôm qua. SAU NÀY là 将来.', 'The machine leafs back through the calendar. LATER ON is 将来.'), V('Tiểu Thụy mở sạp ngay giữa phòng. LÀM là 做.', 'Xiaorui opens a stall in the middle of the room. To DO is 做.'), V('Bát Giới xông vào: “Sủi cảo nhân gì cũng được!” CÔNG VIỆC là 工作.', 'Pigsy bursts in: “Any filling will do!” WORK is 工作.')], got, ['你将来', '想做', '什么工作']) },
];

type Side = 'work' | 'trip' | 'dream' | 'role';
const SIDES: Spot<Side>[] = [
  { k: 'work', x: -4.2, open: 'ivqwork', full: 'ivlwork', is: V('Bên quá khứ, kệ công việc đã làm.', 'The side of the past: work already done.') },
  { k: 'trip', x: -1.4, open: 'ivqtrip', full: 'ivltrip', is: V('Bên quá khứ, kệ chuyến đi đã trải.', 'The side of the past: a journey already made.') },
  { k: 'dream', x: 1.4, open: 'ivqdream', full: 'ivldream', is: V('Bên tương lai, kệ ước mơ.', 'The side of the future: a dream.') },
  { k: 'role', x: 4.2, open: 'ivqrole', full: 'ivlrole', is: V('Bên tương lai, kệ nghề muốn làm.', 'The side of the future: the work she wants to do.') },
];
const HERS: Told<Side>[] = [
  { need: 'dream', key: 'rv_s77_to_dream', words: ['梦想'], meant: V('我的梦想是让机器听懂每一个人: ƯỚC MƠ, ở phía trước.', '我的梦想是让机器听懂每一个人: a DREAM, still ahead.'), said: V('Đúng: ước mơ nằm bên tương lai! Tiếp theo.', 'Right: a dream goes on the side to come! Next.') },
  { need: 'work', key: 'rv_s77_to_work', words: ['经验'], meant: V('我修过三年机器，有很多经验: KINH NGHIỆM đã có.', '我修过三年机器，有很多经验: EXPERIENCE she already has.'), said: V('Đúng: ba năm sửa máy đã qua! Còn hai kệ.', 'Right: three years of mending are behind her! Two left.') },
  { need: 'role', key: 'rv_s77_to_role', words: ['将来', '当'], meant: V('将来我想当一名老师: SAU NÀY muốn LÀM thầy cô.', '将来我想当一名老师: LATER ON she wants to BE a teacher.'), said: V('Đúng: nghề sau này ở phía trước! Kệ cuối.', 'Right: the job to come lies ahead! Last shelf.') },
  { need: 'trip', key: 'rv_s77_to_trip', words: ['经历'], meant: V('第一次送信的经历，我忘不了: TRẢI NGHIỆM đã qua.', '第一次送信的经历，我忘不了: an EXPERIENCE she has had.'), said: V('', '') },
];

/** Any future job may be named: it is a wish, so nothing is scored and nothing is wrong. */
const JOBS = [
  { hz: '医生', line: 'rv_s77_want_doctor', yes: V('Bác sĩ! Giáo sư ghi: chữa cả người lẫn máy.', 'A doctor! The professor notes: heals people and machines.') },
  { hz: '老师', line: 'rv_s77_want_teacher', yes: V('Thầy cô giáo! Cỗ máy xin làm học trò đầu tiên.', 'A teacher! The machine asks to be the first pupil.') },
  { hz: '厨师', line: 'rv_s77_want_cook', yes: V('Đầu bếp! Bát Giới ký tên ủng hộ hai lần.', 'A cook! Pigsy signs in support, twice.') },
  { hz: '司机', line: 'rv_s77_want_driver', yes: V('Tài xế! Vậy thì thư sẽ tới đúng làng.', 'A driver! Then the letters will reach the right village.') },
] as const;
const JOB_X = [-4.2, -1.4, 1.4, 4.2] as const;
const wish = (): Step => ({
  who: 'wukong', name: () => PROF, next: 'rv_s77c_pig', apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1.6 }), max: 4,
  say: V('Giáo sư quay sang bạn: “你将来想当什么？” Sau này bạn muốn làm gì? Chọn nghề nào cũng được, không có câu sai.', 'The professor turns to you: “你将来想当什么？” What would you like to be? Any choice is fine; there is no wrong one.'),
  after: V('Ước mơ thì không chấm điểm.', 'A wish is never marked.'),
  enter: () => { away(); clearCloth(); clearProps(); q.gone = []; JOBS.forEach((j, i) => putBoard(i, { hz: j.hz }, JOB_X[i], -.3, JOB_X[i], 9)); place(0, 3.6); },
  go: () => q.done ? [] : JOBS.map((j, i) => ({ x: JOB_X[i], z: .4, reach: 1.25, y: 3.4, id: j.hz, button: V('Mình chọn nghề này', 'This one for me'), act: () => {
    clearProps(); putBoard(0, { hz: j.hz }, 0, -1.6, 0, 9); rui(-2.2, .2, { r: .4, mood: 'cheer' }); prof(2.2, .2, { r: -.4, mood: 'cheer' }); burst(0, 1.8, -1.2, 34, [0xffc23a, 0xfff1cf]); solved(lineOf(j.line)); q.note = { text: j.yes, x: 0, z: 1.6, reach: 99 };
  } })),
});

const THREE: Record<string, Step> = {
  rv_s77c_intro: room(halves(tell({
    who: 'villager', name: () => PROF, line: () => 'rv_s77_ambition', next: 'rv_s77c_teach1', watch: ROOM,
    enter: () => { fresh(); away(); show('ivbot', -2.6, -3.8, .95); rui(-.1, -2.6, { r: .3 }); prof(2, -2.6, { r: -.4, mood: 'wave' }); place(4.9, .7); },
    text: () => V('Giờ tới lượt chính Tiểu Thụy ngồi vào ghế. Cái gì cô đã làm, cái gì cô còn mơ? Giáo sư hỏi: “你将来想当什么？”', 'Now it is Xiaorui’s own turn in the chair. What has she done, and what is still only a hope? The professor asks: “你将来想当什么？”'),
  }))),
  rv_s77c_teach1: room(teach({
    who: 'sandy', next: 'rv_s77c_signs',
    list: [
      { ch: '验', word: '经验', only: PARTS.验, say: V('马 con ngựa ở bên trái. Viết 佥 ở bên phải: 验, thử qua. 经 trải + 验: KINH NGHIỆM!', '马, a horse, is on the left. Write 佥: 验, to test. 经, to go through + 验: EXPERIENCE!'), does: alone('ivexp') },
      { ch: '历', word: '经历', say: V('厂 sườn núi, 力 đi tới: 历, đã qua. 经 + 历: những gì ĐÃ TRẢI QUA!', '厂, a cliff, and 力, pushing on: 历, gone by. 经 + 历: what one HAS BEEN THROUGH!'), does: alone('ivtrip') },
      { ch: '当', word: '当', say: V('当: làm (một nghề). 当老师 là làm thầy cô. Viết 当!', '当: to be, to work as. 当老师 is to be a teacher. Write 当!'), does: alone('ivrole') },
    ],
    after: V('经验 là cái biết làm, 经历 là chuyện đã sống qua, 当 là làm nghề gì.', '经验 is know-how, 经历 is what happened to you, and 当 is to be something.'),
  })),
  rv_s77c_signs: room(impostor({
    who: 'sandy', words: ['经验', '经历', '当', '工资', '加班', '粗心'], next: 'rv_s77c_hear1',
    say: V('Hồ sơ của Tiểu Thụy bị dán nhầm nhãn. Nhãn nào sai?', 'Xiaorui’s file has a wrong label. Which one?'),
    after: V('Hồ sơ đúng rồi. Giờ nghe nhé!', 'The file is right. Now listen!'),
    rounds: [
      { said: V('Đúng! Áo bác sĩ trong gương là 当. Thêm lượt nữa.', 'Right! A doctor in the mirror is 当. Once more.'), stands: [
        { hz: '工作经验', under: thing('ivexp', .9), no: V('Năm tờ lịch đi làm: 经验 đúng rồi.', 'Five years at work: 经验 is right.'), words: ['经验'] },
        { hz: '加班', under: thing('ivrole', .9), lies: true, truth: '当医生', words: ['加班', '当'] },
        { hz: '经历', under: thing('ivtrip', .9), no: V('Một chuyến đi nhớ đời: 经历 đúng rồi.', 'A journey to remember: 经历 is right.'), words: ['经历'] },
      ] },
      { said: V('Đúng! Chuyến đi ấy là 经历. Lượt cuối.', 'Right! That journey is 经历. Last one.'), stands: [
        { hz: '当医生', under: thing('ivrole', .9), no: V('Muốn làm bác sĩ: 当医生 đúng rồi.', 'To be a doctor: 当医生 is right.'), words: ['当'] },
        { hz: '工资', under: thing('ivtrip', .9), lies: true, truth: '经历', words: ['工资', '经历'] },
        { hz: '工作经验', under: thing('ivexp', .9), no: V('Đánh dấu năm năm liền: 经验 đúng rồi.', 'Five years ticked: 经验 is right.'), words: ['经验'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '经历', under: thing('ivtrip', .9), no: V('Ba lô và núi: 经历 đúng rồi.', 'A bag and a mountain: 经历 is right.'), words: ['经历'] },
        { hz: '粗心', under: thing('ivexp', .9), lies: true, truth: '工作经验', words: ['粗心', '经验'] },
        { hz: '当医生', under: thing('ivrole', .9), no: V('Trong gương là bác sĩ: 当医生 đúng rồi.', 'A doctor in the glass: 当医生 is right.'), words: ['当'] },
      ] },
    ],
  })),
  rv_s77c_hear1: room(heard(RUI, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s77c_ink1', name: () => RUI, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Thụy kể về mình. Nghe rồi tới đúng hình!', 'Xiaorui tells about herself. Listen, and go to the right picture!'),
    after: V('Bạn nghe ra đâu là việc đã làm!', 'You can hear what she has already done!'),
  }))),
  rv_s77c_ink1: room(mend({
    who: 'tripitaka', words: ['经验', '经历', '当'], trace: true, hide: true, next: 'rv_s77c_teach2',
    get only() { return { 验: PARTS.验 }; },
    holes: [
      { hz: '经验', at: 1, caption: V('kinh nghiệm', 'experience (know-how)'), line: '经验' },
      { hz: '经历', at: 1, caption: V('điều đã trải qua', 'what one has been through'), line: '经历' },
      { hz: '想当', at: 1, caption: V('muốn làm (nghề)', 'to want to be'), line: '当' },
    ],
    say: i => [V('Trà đổ lên hồ sơ! “KINH NGHIỆM”: chữ cuối, 验.', 'Tea on the file! “EXPERIENCE”: the last character, 验.'), V('“ĐÃ TRẢI QUA”: chữ cuối, 历.', '“Been THROUGH”: the last character, 历.'), V('“Muốn LÀM”: chữ cuối, 当.', '“To want to BE”: the last character, 当.')][i],
    after: V('Hồ sơ khô rồi. Giờ tới những điều phía trước!', 'The file is dry. Now for what lies ahead!'),
  })),
  rv_s77c_teach2: room(teach({
    who: 'tripitaka', next: 'rv_s77c_read',
    list: [
      { ch: '想', word: '理想', only: PARTS.想, say: V('相 ở trên có sẵn. Viết 心 trái tim ở dưới: 想, nghĩ tới. 理 + 想: LÝ TƯỞNG!', '相 is there on top. Write 心, the heart, below: 想, to think of. 理 + 想: an IDEAL!'), does: alone('ivideal') },
      { ch: '梦', word: '梦想', only: PARTS.梦, say: V('林 rừng cây ở trên. Viết 夕 buổi tối ở dưới: 梦. 梦 + 想: ƯỚC MƠ!', '林, a wood, is on top. Write 夕, evening, below: 梦. 梦 + 想: a DREAM one hopes for!'), does: alone('ivdream') },
      { ch: '将', word: '将来', say: V('将 là sắp. 将 + 来 đến: điều sắp đến, TƯƠNG LAI!', '将 is about to. 将 + 来, to come: what is coming, the FUTURE!'), does: alone('ivfuture') },
    ],
    after: V('理想 để nhắm tới, 梦想 để mơ, còn 将来 là lúc chúng tới.', 'An 理想 to aim at, a 梦想 to dream of, and 将来 is when they arrive.'),
  })),
  rv_s77c_read: room(readTo({
    who: 'sandy', name: V('Giấy Tiểu Thụy tự viết', 'What Xiaorui has written'), label: GO, button: HERE, words: ['理想', '梦想', '将来'], row: AHEAD, next: 'rv_s77c_hear2',
    say: V('Ba tờ giấy viết về sau này. Đọc từng tờ: nó thuộc hình nào?', 'Three notes about later on. Read each one: which picture does it go with?'),
    after: V('Đọc cả tương lai rồi đấy!', 'You have read the future!'),
    notices: [
      { line: 'rv_s77_dream', words: ['梦想'], need: 'dream', meant: LINE_C.dream, said: V('Đúng: ước mơ làm bác sĩ! Tờ tiếp theo.', 'Right: the dream of being a doctor! Next note.') },
      { line: 'rv_s77_future', words: ['将来'], need: 'future', meant: LINE_C.future, said: V('Đúng: câu hỏi về sau này! Còn một tờ.', 'Right: the question about later! One left.') },
      { line: 'rv_s77_ideal', words: ['理想'], need: 'ideal', meant: LINE_C.ideal, said: V('', '') },
    ],
  })),
  rv_s77c_hear2: room(heard(RUI, hearFour({
    row: AHEAD, calls: AHEAD_CALLS, next: 'rv_s77c_say', name: () => RUI, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Thụy đọc lại cho bạn nghe. Nghe rồi tới đúng hình!', 'Xiaorui reads them to you. Listen, and go to the right picture!'),
    after: V('Nghe là biết đâu là điều còn ở phía trước!', 'You can hear what is still to come!'),
  }))),
  rv_s77c_say: room(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['有', '多', '经验', '以后', '当', '医生', '将来', '做', '工作'], whole: true, next: 'rv_s77c_ink2',
    after: V('Cả quá khứ lẫn mai sau. Ghi vào hồ sơ!', 'Past and future both. Into the file!'), rounds: ASKS_C,
  }))),
  rv_s77c_ink2: room(mend({
    who: 'tripitaka', words: ['理想', '梦想', '将来', '当'], hide: true, next: 'rv_s77c_sides',
    get only() { return { 想: PARTS.想, 梦: PARTS.梦 }; },
    holes: [
      { hz: '理想', at: 1, caption: V('lý tưởng', 'an ideal'), line: '理想' },
      { hz: '梦想', at: 0, caption: V('ước mơ', 'a dream'), line: '梦想' },
      { hz: '将来', at: 0, caption: V('sau này', 'in the future'), line: '将来' },
      { hz: '当老师', at: 0, caption: V('làm thầy cô', 'to be a teacher'), line: '当' },
    ],
    say: i => [V('Ghi từ trí nhớ! “LÝ TƯỞNG”: chữ cuối, 想.', 'From memory! “An IDEAL”: the last character, 想.'), V('“ƯỚC MƠ”: chữ đầu, 梦.', '“A DREAM”: the first character, 梦.'), V('“SAU NÀY”: chữ đầu, 将.', '“In the FUTURE”: the first character, 将.'), V('“LÀM thầy cô”: chữ đầu, 当.', '“To BE a teacher”: the first character, 当.')][i],
    after: V('Hồ sơ đầy đủ. Giờ xếp từng câu về đúng bên!', 'The file is complete. Now put each sentence on its side!'),
  })),
  rv_s77c_sides: room(heard(RUI, filling(SIDES, HERS, {
    label: V('Nghe rồi xếp đúng bên', 'Listen and put it on its side'), words: ['经验', '经历', '梦想', '将来', '当'], next: 'rv_s77c_wish', button: V('Để bên này', 'Put it here'), slip: 'ivflop',
    say: V('Bên trái là điều đã qua, bên phải là điều sắp tới. Nghe từng câu rồi đặt đúng kệ!', 'The past is on the left, what is to come on the right. Listen to each sentence and put it on its shelf!'),
    oops: V('Máy xếp nhầm bên, rồi ngồi úp mặt! Nghe lại nhé.', 'The machine files it on the wrong side and hides its face! Listen again.'), after: V('Đã làm ở một bên, còn mơ ở bên kia. Rõ ràng!', 'What is done on one side, what is hoped on the other. Clear!'),
  }))),
  rv_s77c_wish: room(wish()),
  rv_s77c_pig: room(readable(lies({
    words: ['经验', '经历', '理想', '梦想'], next: 'rv_s77c_end',
    say: V('Bát Giới đọc hồ sơ. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the file. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo hắn có ba mươi năm 经验 ăn bánh bao.', 'Pigsy says that he has thirty years’ 经验 of eating buns.'),
    rounds: [
      { line: lineOf('rv_s77_dream'), honest: false, words: ['梦想'], no: V('Ba lô và núi là chuyện đã đi, đâu phải 梦想 làm bác sĩ!', 'A bag and a mountain are a journey made, not a 梦想 of being a doctor!'), scene: () => show('ivtrip', 1.4, .1, .95) },
      { line: lineOf('rv_s77_exp'), honest: true, words: ['经验'], no: V('Năm tờ lịch gạch xong: 五年的经验 nói đúng!', 'Five years ticked off: 五年的经验 is true!'), scene: () => show('ivexp', 1.4, .1, .95) },
      { line: lineOf('rv_s77_ideal'), honest: true, words: ['理想'], no: V('Ngôi sao để nhắm tới: 理想 nói đúng!', 'A star to steer by: 理想 is true!'), scene: () => show('ivideal', 1.4, .1, .95) },
      { line: lineOf('rv_s77_trip'), honest: false, words: ['经历'], no: V('Đây là năm tờ lịch đi làm, đâu có chuyến đi nào!', 'These are years at work. There is no journey here!'), scene: () => show('ivexp', 1.4, .1, .95) },
    ],
  }))),
  rv_s77c_end: room({
    who: 'wukong', read: true, apart: true, next: 'rv_s78a_intro', watch: () => ROOM, card: () => wonCard(PANEL_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s77a_intro') }],
    enter: () => { away(); show('ivbot', -2.6, -3.8, .95); rui(-.1, -2.7, { r: .2, mood: 'cheer' }); prof(1.9, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...PANEL_C); sfx.win(); later(.6, () => say(lineOf('rv_s77_need'))); },
    say: V('Giáo sư nhận Tiểu Thụy vào nhóm nghiên cứu, kèm cả cỗ máy. Nhưng muốn sửa máy, cô cần tờ đơn xin địa chỉ đầu tiên của làng. Hôm khác mình đi tìm nhé!', 'The professor takes Xiaorui on, machine and all. But before she can mend the sorter she needs the village’s first application for its address. Another day we’ll go and find it!'),
  }),
};

onMeadow({ ...ONE, ...TWO, ...THREE }, 'rv_s77a_intro', V('Phỏng vấn một cỗ máy', 'An interview with a machine'));
