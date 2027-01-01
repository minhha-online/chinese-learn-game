// The child after the bell (design/stage-74-plan.md): Stage 74, the twenty-first of Land 4 (HSK 4).
// Chapter 74A gives each voice on the roll-call tape back to its lesson, chapter 74B rebuilds the torn register from enrolment dates, tuition slips and holidays, and chapter 74C puts the right notebook under the reel until a second voice plays.
// A silent tape is never proof that somebody was away, and the child stays without a name until Stage 76.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { byEar, type Heard } from '../play/craft';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, scenery, spread, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
import { craft, fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, slip, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { both, halves } from './school';
import { ROOM, hears, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const REGISTER_A = ['教师', '课堂', '课程', '教学', '教育', '师生', '家长'];
export const REGISTER_B = ['点名', '入学', '学院', '学费', '寒假', '暑假', '功课'];
export const REGISTER_C = ['预习', '自习', '自学', '基础', '基本', '知识'];

type Both = ReturnType<typeof V>;
const TEACHER = V('Thầy giáo cũ', 'The old teacher'), KEEPER = V('Bác giữ hồ sơ', 'The school archivist');

/** In the old classroom (Stage 22), by day, with nobody outside the window. */
const room = (s: Step): Step => { const { enter } = s; return at('class')(Object.assign(s, { enter: () => { hour(.3); scenery.pupil = 4; enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const teacher: Put = (x, z, more = {}) => put('teacher', x, z, more), keeper: Put = (x, z, more = {}) => put('keeper', x, z, more), head: Put = (x, z, more = {}) => put('principal', x, z, more), pupil: Put = (x, z, more = {}) => put('an', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: somebody is glad when it is right, and Pigsy bows to his own chair when it is not. */
const acts = (glad: Put, turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) glad(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(right ? good[turn()] : 'gbbow', 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
const WHERE = [-4.2, -1.4, 1.4, 4.2] as const;
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];

// ---- Chapter 74A: Place the speakers --------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  teacher: one(0, 'rcteacher', 'Người đội mũ tốt nghiệp đứng trước bảng: 一名中学教师.', 'Somebody in a mortarboard in front of the board: 一名中学教师.', .9),
  class: one(1, 'rcclass', 'Ba bạn ngồi thẳng, mắt nhìn lên bảng: 在课堂上很认真.', 'Three pupils sit up and watch the board: 在课堂上很认真.', .9),
  course: one(2, 'rccourse', 'Quyển lịch học ghi 汉语, có trái tim: 汉语课程很有趣.', 'A timetable that says 汉语, and hearts: 汉语课程很有趣.', .9),
  method: one(3, 'rcmethod', 'Thầy dạy bằng khối màu, trò bật sáng ý: 教学方法很有趣.', 'A teacher uses bright blocks, and the pupil lights up: 教学方法很有趣.', .9),
};
const LINE_A = {
  teacher: V('她毕业后成为了一名中学教师: GIÁO VIÊN trung học.', '她毕业后成为了一名中学教师: a secondary school TEACHER.'),
  class: V('大家在课堂上都很认真: trong GIỜ HỌC ai cũng chăm.', '大家在课堂上都很认真: everybody works hard in CLASS.'),
  course: V('这学期的汉语课程很有趣: MÔN tiếng Trung kỳ này.', '这学期的汉语课程很有趣: this term’s Chinese COURSE.'),
  method: V('这位老师的教学方法很有趣: cách DẠY HỌC.', '这位老师的教学方法很有趣: the way of TEACHING.'),
  educate: V('父母应该重视孩子的教育: chuyện GIÁO DỤC con.', '父母应该重视孩子的教育: a child’s EDUCATION.'),
  bond: V('这所学校的师生关系非常好: THẦY TRÒ rất thân.', '这所学校的师生关系非常好: TEACHERS AND PUPILS get on well.'),
  meeting: V('星期五下午学校要开家长会: họp PHỤ HUYNH.', '星期五下午学校要开家长会: a PARENTS’ meeting.'),
};
const CALLS_A: Call[] = [
  { need: 'course', words: ['课程'], short: 'rv_s74_course', full: 'rv_s74_course_not', meant: LINE_A.course },
  { need: 'teacher', words: ['教师'], short: 'rv_s74_teacher', full: 'rv_s74_teacher_not', meant: LINE_A.teacher },
  { need: 'method', words: ['教学'], short: 'rv_s74_method', full: 'rv_s74_method_not', meant: LINE_A.method },
  { need: 'class', words: ['课堂'], short: 'rv_s74_class', full: 'rv_s74_class_not', meant: LINE_A.class },
];
const HOME: Row = {
  bond: one(0, 'rcbond', 'Trước cổng trường, thầy và trò bắt tay: 师生关系非常好.', 'A teacher and a pupil shake hands by the school: 师生关系非常好.', .9),
  educate: one(1, 'rceducate', 'Bố mẹ cùng con giữ quyển sách: 重视孩子的教育.', 'Two parents hold a book with their child: 重视孩子的教育.', .9),
  spare: spare(2),
  meeting: one(3, 'rcmeeting', 'Người lớn ngồi vào bàn học, chiều thứ Sáu: 开家长会.', 'Grown-ups at the school desks on a Friday: 开家长会.', .9),
};
const HOME_CALLS: Call[] = [
  { need: 'meeting', words: ['家长'], short: 'rv_s74_meeting', full: 'rv_s74_meeting_not', meant: LINE_A.meeting },
  { need: 'bond', words: ['师生'], short: 'rv_s74_bond', full: 'rv_s74_bond_not', meant: LINE_A.bond },
  { need: 'educate', words: ['教育'], short: 'rv_s74_educate', full: 'rv_s74_educate_not', meant: LINE_A.educate },
];

let turnA = 0;
const askA = (): void => { teacher(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['rcteacher', 'rcclass', 'rcmeeting'] as const)[turnA] ?? 'rcmeeting', 3.6, -.3, .7); };
const doA = acts(teacher, () => turnA, ['rccourse', 'rcclass', 'rceducate']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['这位教师', '这只猫'], ['教', '吃'], ['汉语课程', '包子课程']], want: ['这位教师', '教', '汉语课程'], about: ['教师', '教', '课程'], line: lineOf('rv_s74_ask_teach'), does: actA,
    say: V('Thầy giáo cũ muốn giới thiệu người trên băng. Nói: VỊ GIÁO VIÊN NÀY DẠY MÔN TIẾNG TRUNG.', 'The old teacher wants to introduce the voice on the tape. Say: THIS TEACHER TEACHES THE CHINESE COURSE.'), said: V('Đúng! Giọng ấy về đúng tiết học. Còn giọng của học trò.', 'Yes! That voice is back in its lesson. Now for the pupils.'),
    gag: got => told(got.join(''), `${{ 这位教师: 'Vị giáo viên này', 这只猫: 'Con mèo này' }[got[0]]} ${{ 教: 'dạy', 吃: 'ăn' }[got[1]]} ${{ 汉语课程: 'môn tiếng Trung', 包子课程: 'môn bánh bao' }[got[2]]}.`, `${{ 这位教师: 'This teacher', 这只猫: 'This cat' }[got[0]]} ${{ 教: 'teaches', 吃: 'eats' }[got[1]]} the ${{ 汉语课程: 'Chinese course', 包子课程: 'bun course' }[got[2]]}.`, [
      V('Con mèo leo lên bục giảng, kêu meo một tiết. VỊ GIÁO VIÊN NÀY là 这位教师.', 'A cat climbs onto the platform and miaows for a whole lesson. THIS TEACHER is 这位教师.'), V('Bát Giới nhai luôn quyển sách giáo khoa. DẠY là 教.', 'Pigsy starts to chew the textbook. To TEACH is 教.'), V('Cả lớp đổ xô xuống bếp. MÔN TIẾNG TRUNG là 汉语课程.', 'The whole class rushes to the kitchen. The CHINESE COURSE is 汉语课程.')], got, ['这位教师', '教', '汉语课程']) },
  { slots: [['大家', '椅子'], ['在课堂上', '在河里'], ['很认真', '很生气']], want: ['大家', '在课堂上', '很认真'], about: ['大家', '课堂', '认真'], line: lineOf('rv_s74_ask_class'), does: actA,
    say: V('Băng ghi cả lớp đang học. Nói: MỌI NGƯỜI TRONG GIỜ HỌC RẤT CHĂM CHÚ.', 'The tape has a whole class at work. Say: EVERYBODY IS VERY ATTENTIVE IN CLASS.'), said: V('Đúng! Tiếng lật sách rộ lên. Giờ tới lời dặn phụ huynh.', 'Right! Pages rustle on the tape. Now for a word about parents.'),
    gag: got => told(got.join(''), `${{ 大家: 'Mọi người', 椅子: 'Cái ghế' }[got[0]]} ${{ 在课堂上: 'trong giờ học', 在河里: 'dưới sông' }[got[1]]} ${{ 很认真: 'rất chăm chú', 很生气: 'rất giận' }[got[2]]}.`, `${{ 大家: 'Everybody is', 椅子: 'The chair is' }[got[0]]} ${{ 很认真: 'very attentive', 很生气: 'very angry' }[got[2]]} ${{ 在课堂上: 'in class', 在河里: 'in the river' }[got[1]]}.`, [
      V('Cái ghế ngồi im phăng phắc, được điểm mười. MỌI NGƯỜI là 大家.', 'A chair sits perfectly still and gets full marks. EVERYBODY is 大家.'), V('Lớp học bì bõm, sách trôi mất. TRONG GIỜ HỌC là 在课堂上.', 'The class splashes about, and the books float away. IN CLASS is 在课堂上.'), V('Thầy giáo giật mình, tưởng mình chấm bài sai. CHĂM CHÚ là 认真.', 'The teacher jumps: did he mark somebody wrong? ATTENTIVE is 认真.')], got, ['大家', '在课堂上', '很认真']) },
  { slots: [['家长', '月亮'], ['应该重视', '应该吃掉'], ['孩子的教育', '包子的教育']], want: ['家长', '应该重视', '孩子的教育'], about: ['家长', '重视', '教育'], line: lineOf('rv_s74_ask_value'), does: actA,
    say: V('Băng ghi buổi họp phụ huynh. Nói: PHỤ HUYNH NÊN COI TRỌNG VIỆC GIÁO DỤC CON CÁI.', 'The tape has a parents’ meeting. Say: PARENTS SHOULD TAKE THEIR CHILD’S EDUCATION SERIOUSLY.'),
    gag: got => told(got.join(''), `${{ 家长: 'Phụ huynh', 月亮: 'Mặt trăng' }[got[0]]} ${{ 应该重视: 'nên coi trọng', 应该吃掉: 'nên ăn hết' }[got[1]]} ${{ 孩子的教育: 'việc giáo dục con cái', 包子的教育: 'việc giáo dục bánh bao' }[got[2]]}.`, `${{ 家长: 'Parents', 月亮: 'The moon' }[got[0]]} should ${{ 应该重视: 'take seriously', 应该吃掉: 'eat up' }[got[1]]} ${{ 孩子的教育: 'their child’s education', 包子的教育: 'a bun’s education' }[got[2]]}.`, [
      V('Mặt trăng được mời đi họp, tới giữa trưa mới đến. PHỤ HUYNH là 家长.', 'The moon is invited to the meeting and turns up at noon. PARENTS is 家长.'), V('Bát Giới xắn tay áo: cái này hắn làm được! COI TRỌNG là 重视.', 'Pigsy rolls up his sleeves: this he can do! To TAKE SERIOUSLY is 重视.'), V('Một cái bánh bao được phát sổ liên lạc. CON CÁI là 孩子.', 'A bun is handed a school report. A CHILD is 孩子.')], got, ['家长', '应该重视', '孩子的教育']) },
];

type Who = 'teacher' | 'pupil' | 'parent' | 'head';
const SHELF: Spot<Who>[] = [
  { k: 'parent', x: -4.2, open: 'rcqvparent', full: 'rclvparent', is: V('Cuộn này là tiếng một người bà dắt cháu đi.', 'This reel is a grandmother with a child.') },
  { k: 'teacher', x: -1.4, open: 'rcqvteacher', full: 'rclvteacher', is: V('Cuộn này là tiếng thầy giáo cầm thước trước bảng.', 'This reel is a teacher with a pointer at the board.') },
  { k: 'head', x: 1.4, open: 'rcqvhead', full: 'rclvhead', is: V('Cuộn này là tiếng ông hiệu trưởng cầm chuông.', 'This reel is the headmaster with the bell.') },
  { k: 'pupil', x: 4.2, open: 'rcqvpupil', full: 'rclvpupil', is: V('Cuộn này là tiếng một bạn nhỏ giơ tay.', 'This reel is a child with a hand up.') },
];
const VOICES: Told<Who>[] = [
  { need: 'teacher', key: 'rv_s74_to_teacher', words: ['教师'], meant: V('请找那位教师的声音: giọng của GIÁO VIÊN.', '请找那位教师的声音: the TEACHER’s voice.'), said: V('Đúng: giọng thầy giáo về bảng đen. Tiếp theo.', 'Right: the teacher’s voice is back at the board. Next.') },
  { need: 'parent', key: 'rv_s74_to_parent', words: ['家长'], meant: V('请找那位家长的声音: giọng của PHỤ HUYNH.', '请找那位家长的声音: the PARENT’s voice.'), said: V('Đúng: bà nghe lại giọng mình mà cười! Còn hai giọng.', 'Right: she laughs to hear herself! Two voices left.') },
  { need: 'pupil', key: 'rv_s74_to_pupil', words: ['课堂'], meant: V('请找在课堂上回答的声音: giọng đáp lời TRONG GIỜ HỌC.', '请找在课堂上回答的声音: the voice that answers IN CLASS.'), said: V('Đúng: giọng bạn nhỏ đáp bài! Còn một giọng.', 'Right: a child answering! One voice left.') },
  { need: 'head', key: 'rv_s74_to_head', words: ['教学'], meant: V('请找管教学的校长: ông hiệu trưởng lo chuyện DẠY HỌC.', '请找管教学的校长: the headmaster who looks after TEACHING.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s74a_intro: room(halves(tell({
    who: 'villager', name: () => TEACHER, line: () => 'rv_s74_listen', next: 'rv_s74a_teach1', watch: ROOM,
    enter: () => { fresh(); show('rctape', -2.6, -3.8, .95); teacher(.2, -2.6, { r: -.2, mood: 'wave' }); pupil(1.8, -2.5, { r: -.4 }); place(4.9, .7); },
    text: () => V('Cả nhóm mang máy ghi âm tới lớp học cũ. Trong buổi điểm danh ấy, tiếng đáp “到…” của một đứa trẻ bị cắt ngang. Thầy giáo cũ bật lại: mọi giọng lẫn lộn cả lên. “上课了，请大家听。”', 'They take the recorder to the old classroom. In that roll call, one child’s “到…” breaks off halfway. The old teacher plays it again, and all the voices come out jumbled. “上课了，请大家听。”'),
  }))),
  rv_s74a_teach1: room(teach({
    who: 'sandy', next: 'rv_s74a_signs',
    list: [
      { ch: '师', word: '教师', say: V('Viết 师, người thầy. 教 dạy + 师 thầy: 教师, GIÁO VIÊN!', 'Write 师, a master. 教, to teach + 师: 教师, a TEACHER!'), does: alone('rcteacher') },
      { ch: '堂', word: '课堂', only: PARTS.堂, say: V('Mái và cửa sổ có sẵn. Viết 土 đất ở dưới: 堂, gian phòng lớn. 课 + 堂: LỚP HỌC!', 'The roof and window are there. Write 土, earth, below: 堂, a hall. 课 + 堂: the CLASSROOM, CLASS!'), does: alone('rcclass') },
      { ch: '程', word: '课程', only: PARTS.程, say: V('禾 cây lúa ở bên trái. Viết 呈: 程, chặng đường. 课 + 程: KHÓA HỌC!', '禾, grain, is on the left. Write 呈: 程, a stage of a journey. 课 + 程: a COURSE!'), does: alone('rccourse') },
      { ch: '教', word: '教学', only: PARTS.教, say: V('Bên trái có sẵn. Viết 攵 bàn tay cầm que: 教, dạy. 教 + 学: DẠY HỌC!', 'The left side is there. Write 攵, a hand with a stick: 教, to teach. 教 + 学: TEACHING!'), does: alone('rcmethod') },
    ],
    after: V('教师 đứng lớp, 课堂 là giờ học, còn 课程 là cả môn!', 'A 教师 stands in front, a 课堂 is one lesson, and a 课程 is the whole course!'),
  })),
  rv_s74a_signs: room(impostor({
    who: 'sandy', words: ['教师', '课堂', '课程', '教学', '工资', '加班', '粗心'], next: 'rv_s74a_hear1',
    say: V('Ai đó dán nhãn lên các cuộn băng, mà mỗi lượt có một nhãn dán nhầm. Cái nào?', 'Somebody has labelled the reels, and each time one of the labels is wrong. Which one?'),
    after: V('Nhãn đúng hết rồi. Giờ nghe băng!', 'The labels are right. Now listen to the tape!'),
    rounds: [
      { said: V('Đúng! Mũ tốt nghiệp và bảng đen là 教师. Thêm lượt nữa.', 'Right! A mortarboard and a blackboard are 教师. Once more.'), stands: [
        { hz: '课堂', under: thing('rcclass', .9), no: V('Ba bạn đang ngồi học: 课堂 đúng rồi.', 'Three pupils at work: 课堂 is right.'), words: ['课堂'] },
        { hz: '加班', under: thing('rcteacher', .9), lies: true, truth: '教师', words: ['加班', '教师'] },
        { hz: '课程', under: thing('rccourse', .9), no: V('Quyển lịch học cả kỳ: 课程 đúng rồi.', 'A timetable for a whole term: 课程 is right.'), words: ['课程'] },
      ] },
      { said: V('Đúng! Thầy bày khối màu ra dạy là 教学. Lượt cuối.', 'Right! Teaching with bright blocks is 教学. Last one.'), stands: [
        { hz: '工资', under: thing('rcmethod', .9), lies: true, truth: '教学', words: ['工资', '教学'] },
        { hz: '教师', under: thing('rcteacher', .9), no: V('Người đội mũ trước bảng: 教师 đúng rồi.', 'The one in the mortarboard: 教师 is right.'), words: ['教师'] },
        { hz: '课堂', under: thing('rcclass', .9), no: V('Bàn ghế đầy học trò: 课堂 đúng rồi.', 'Desks full of pupils: 课堂 is right.'), words: ['课堂'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '教学', under: thing('rcmethod', .9), no: V('Cách dạy bằng khối màu: 教学 đúng rồi.', 'A way of teaching with blocks: 教学 is right.'), words: ['教学'] },
        { hz: '课程', under: thing('rccourse', .9), no: V('Lịch học môn tiếng Trung: 课程 đúng rồi.', 'The plan of the Chinese lessons: 课程 is right.'), words: ['课程'] },
        { hz: '粗心', under: thing('rcclass', .9), lies: true, truth: '课堂', words: ['粗心', '课堂'] },
      ] },
    ],
  })),
  rv_s74a_hear1: room(heard(TEACHER, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s74a_ink1', name: () => TEACHER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Thầy bật từng đoạn băng. Nghe rồi tới đúng hình!', 'The teacher plays the tape bit by bit. Listen, and go to the right picture!'),
    after: V('Bốn đoạn băng, bạn nghe ra cả bốn!', 'Four bits of tape, and you heard them all!'),
  }))),
  rv_s74a_ink1: room(mend({
    who: 'tripitaka', words: ['教师', '课堂', '课程', '教学'], trace: true, hide: true, next: 'rv_s74a_teach2',
    get only() { return { 堂: PARTS.堂, 程: PARTS.程, 教: PARTS.教 }; },
    holes: [
      { hz: '教师', at: 1, caption: V('giáo viên', 'a teacher'), line: '教师' },
      { hz: '课堂', at: 1, caption: V('giờ học', 'class'), line: '课堂' },
      { hz: '课程', at: 1, caption: V('khóa học', 'a course'), line: '课程' },
      { hz: '教学', at: 0, caption: V('dạy học', 'teaching'), line: '教学' },
    ],
    say: i => [V('Nhãn băng bị phai mực! “GIÁO VIÊN”: chữ cuối, 师.', 'The ink on the labels has faded! “A TEACHER”: the last character, 师.'), V('“GIỜ HỌC”: chữ cuối, 堂.', '“CLASS”: the last character, 堂.'), V('“KHÓA HỌC”: chữ cuối, 程.', '“A COURSE”: the last character, 程.'), V('“DẠY HỌC”: chữ đầu, 教.', '“TEACHING”: the first character, 教.')][i],
    after: V('Nhãn rõ lại rồi. Trên băng còn chuyện ở nhà nữa.', 'The labels are clear again. There is talk of home on the tape too.'),
  })),
  rv_s74a_teach2: room(teach({
    who: 'tripitaka', next: 'rv_s74a_read',
    list: [
      { ch: '育', word: '教育', only: PARTS.育, say: V('Phần trên có sẵn. Viết 月 ở dưới: 育, nuôi dạy. 教 + 育: GIÁO DỤC!', 'The top is there. Write 月 below: 育, to bring up. 教 + 育: EDUCATION!'), does: alone('rceducate') },
      { ch: '生', word: '师生', say: V('Mầm cây mọc lên từ đất: 生, sinh ra, học trò. 师 + 生: THẦY TRÒ!', 'A shoot comes up out of the ground: 生, to be born, a pupil. 师 + 生: TEACHERS AND PUPILS!'), does: alone('rcbond') },
      { ch: '长', word: '家长', say: V('Viết 长, đọc zhǎng là người đứng đầu. 家 nhà + 长: PHỤ HUYNH!', 'Write 长. Read zhǎng it means the elder. 家, home + 长: a PARENT!'), does: alone('rcmeeting') },
    ],
    after: V('师生 ở trường, 家长 ở nhà, cùng lo chuyện 教育!', '师生 at school and 家长 at home, and both look after 教育!'),
  })),
  rv_s74a_read: room(readTo({
    who: 'sandy', name: V('Ghi chú trên hộp băng', 'Notes on the tape box'), label: GO, button: HERE, words: ['教育', '师生', '家长'], row: HOME, next: 'rv_s74a_hear2',
    say: V('Nắp hộp băng có ba dòng ghi chú. Đọc từng dòng: nó nói về hình nào?', 'There are three notes on the lid of the tape box. Read each one: which picture is it about?'),
    after: V('Hộp băng kể được nhiều chuyện ghê!', 'What a lot that box has to tell!'),
    notices: [
      { line: 'rv_s74_educate', words: ['教育'], need: 'educate', meant: LINE_A.educate, said: V('Đúng: bố mẹ lo chuyện học của con! Dòng tiếp theo.', 'Right: parents caring about their child’s learning! Next note.') },
      { line: 'rv_s74_bond', words: ['师生'], need: 'bond', meant: LINE_A.bond, said: V('Đúng: thầy trò bắt tay trước cổng! Còn một dòng.', 'Right: a handshake by the school gate! One left.') },
      { line: 'rv_s74_meeting', words: ['家长'], need: 'meeting', meant: LINE_A.meeting, said: V('', '') },
    ],
  })),
  rv_s74a_hear2: room(heard(TEACHER, hearFour({
    row: HOME, calls: HOME_CALLS, next: 'rv_s74a_say', name: () => TEACHER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Đoạn băng này rè quá. Nghe kỹ rồi tới đúng hình!', 'This bit of tape crackles badly. Listen closely, and go to the right picture!'),
    after: V('Rè mấy cũng nghe ra!', 'No crackle can stop you!'),
  }))),
  rv_s74a_say: room(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['位', '教师', '教', '汉语', '课程', '大家', '课堂', '认真', '家长', '应该', '重视', '孩子', '教育'], whole: true, next: 'rv_s74a_ink2',
    after: V('Giọng nào cũng tìm được câu của mình!', 'Every voice has found its own words!'), rounds: ASKS_A,
  }))),
  rv_s74a_ink2: room(mend({
    who: 'tripitaka', words: ['教育', '师生', '家长', '课堂'], hide: true, next: 'rv_s74a_voices',
    get only() { return { 育: PARTS.育, 堂: PARTS.堂 }; },
    holes: [
      { hz: '教育', at: 1, caption: V('giáo dục', 'education'), line: '教育' },
      { hz: '师生', at: 0, caption: V('thầy trò', 'teachers and pupils'), line: '师生' },
      { hz: '家长', at: 0, caption: V('phụ huynh', 'a parent'), line: '家长' },
      { hz: '课堂', at: 0, caption: V('giờ học', 'class'), line: '课堂' },
    ],
    say: i => [V('Ghi nhãn mới từ trí nhớ! “GIÁO DỤC”: chữ cuối, 育.', 'Write new labels from memory! “EDUCATION”: the last character, 育.'), V('“THẦY TRÒ”: chữ đầu, 师.', '“TEACHERS AND PUPILS”: the first character, 师.'), V('“PHỤ HUYNH”: chữ đầu, 家.', '“A PARENT”: the first character, 家.'), V('“GIỜ HỌC”: chữ đầu, 课.', '“CLASS”: the first character, 课.')][i],
    after: V('Nhãn xong rồi. Giờ trả từng giọng về đúng người!', 'The labels are done. Now give every voice back to its owner!'),
  })),
  rv_s74a_voices: room(heard(TEACHER, filling(SHELF, VOICES, {
    label: V('Nghe rồi tìm đúng cuộn băng', 'Listen and find the reel'), words: ['教师', '家长', '课堂', '教学'], next: 'rv_s74a_pig', button: V('Cuộn này', 'This reel'), slip: 'gbbow',
    say: V('Bốn cuộn băng, bốn giọng nói. Nghe thầy dặn tìm giọng của ai!', 'Four reels, and four voices. Listen for whose voice the teacher wants!'),
    oops: V('Bát Giới vặn nhầm, giọng kêu eo éo rồi hắn cúi chào luôn cái ghế. Nghe lại nhé.', 'Pigsy winds the wrong reel, it squeaks, and he bows to his chair. Listen again.'), after: V('Bốn giọng đã về đúng chỗ!', 'All four voices are back where they belong!'),
  }))),
  rv_s74a_pig: room(readable(lies({
    words: ['教师', '课堂', '教育', '家长'], next: 'rv_s74a_end',
    say: V('Bát Giới đoán cuộn băng nói gì theo hình. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy guesses what each reel says from a picture. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới tự ghi âm một câu: “我是教师”. Cái ghế không tin.', 'Pigsy records “我是教师”. His chair doesn’t believe it.'),
    rounds: [
      { line: lineOf('rv_s74_teacher'), honest: true, words: ['教师'], no: V('Mũ tốt nghiệp, bảng đen: 中学教师 nói đúng!', 'A mortarboard and a blackboard: 中学教师 is true!'), scene: () => show('rcteacher', 1.4, .1, .95) },
      { line: lineOf('rv_s74_class'), honest: false, words: ['课堂'], no: V('Đây là quyển lịch học, đâu có ai ngồi trong 课堂!', 'That is a timetable. Nobody sits in a 课堂 there!'), scene: () => show('rccourse', 1.4, .1, .95) },
      { line: lineOf('rv_s74_meeting'), honest: false, words: ['家长'], no: V('Đây là thầy với trò bắt tay, đâu phải buổi 家长会!', 'That is a teacher and a pupil shaking hands, and not a 家长会!'), scene: () => show('rcbond', 1.4, .1, .95) },
      { line: lineOf('rv_s74_educate'), honest: true, words: ['教育'], no: V('Bố mẹ cùng con giữ sách: 重视孩子的教育 nói đúng!', 'Parents and a child with a book: 重视孩子的教育 is true!'), scene: () => show('rceducate', 1.4, .1, .95) },
    ],
  }))),
  rv_s74a_end: room({
    who: 'wukong', read: true, apart: true, next: 'rv_s74b_intro', watch: () => ROOM, card: () => wonCard(REGISTER_A, g),
    enter: () => { show('rctape', -2.6, -3.8, .95); head(-.1, -2.7, { r: .4, mood: 'cheer' }); teacher(1.8, -2.6, { r: -.5 }); place(4.9, .6); tomorrow(...REGISTER_A); sfx.win(); },
    say: V('Tiết học đã rõ! Thầy hiệu trưởng ôm một chồng bài vở tới, rồi giao bài tập về nhà cho... thầy giáo cũ. Riêng tiếng đáp cuối vẫn chưa thấy đâu. Nghỉ ở đây hay đi tiếp?', 'The lesson is found! The headmaster arrives with a pile of exercise books, and gives the homework to... the old teacher. The last reply is still missing. Rest here, or go on?'),
  }),
};

// ---- Chapter 74B: The cut register -------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  rollcall: one(0, 'rcrollcall', 'Thầy mở sổ, một bạn giơ tay đáp “到”: 给大家点名.', 'The teacher opens the book, and a child calls “到”: 给大家点名.', .9),
  enroll: one(1, 'rcenroll', 'Bạn đeo cặp mới, ngôi sao trên đầu, đi vào trường: 入学手续.', 'A child with a new bag and a star walks into school: 入学手续.', .9),
  college: one(2, 'rccollege', 'Cổng trường ghi 语言学院, ở 北京: 在学院学习.', 'A gate that says 语言学院, in 北京: 在学院学习.', .9),
  tuition: one(3, 'rctuition', 'Đưa đồng tiền qua ô cửa ghi 学费: 按时交学费.', 'Coins go to the window marked 学费: 按时交学费.', .9),
};
const LINE_B = {
  rollcall: V('上课前，老师先给大家点名: thầy ĐIỂM DANH.', '上课前，老师先给大家点名: the teacher takes the ROLL.'),
  enroll: V('新生必须按规定办理入学手续: thủ tục NHẬP HỌC.', '新生必须按规定办理入学手续: the papers for ENROLLING.'),
  college: V('我表姐在北京的一所语言学院学习: một HỌC VIỆN.', '我表姐在北京的一所语言学院学习: a COLLEGE.'),
  tuition: V('新学期开始了，大家要按时交学费: nộp HỌC PHÍ.', '新学期开始了，大家要按时交学费: pay the TUITION FEES.'),
  winter: V('今年寒假我打算回老家看爷爷: KỲ NGHỈ ĐÔNG.', '今年寒假我打算回老家看爷爷: the WINTER BREAK.'),
  summer: V('今年暑假我打算去海边旅游: KỲ NGHỈ HÈ.', '今年暑假我打算去海边旅游: the SUMMER BREAK.'),
  homework: V('孩子们晚饭后先做功课再睡觉: làm BÀI TẬP.', '孩子们晚饭后先做功课再睡觉: do their HOMEWORK.'),
};
const CALLS_B: Call[] = [
  { need: 'college', words: ['学院'], short: 'rv_s74_college', full: 'rv_s74_college_not', meant: LINE_B.college },
  { need: 'tuition', words: ['学费'], short: 'rv_s74_tuition', full: 'rv_s74_tuition_not', meant: LINE_B.tuition },
  { need: 'rollcall', words: ['点名'], short: 'rv_s74_rollcall', full: 'rv_s74_rollcall_not', meant: LINE_B.rollcall },
  { need: 'enroll', words: ['入学'], short: 'rv_s74_enroll', full: 'rv_s74_enroll_not', meant: LINE_B.enroll },
];
const BREAKS: Row = {
  homework: one(0, 'rchomework', 'Cơm xong, ngồi vào bàn dưới trăng: 做功课再睡觉.', 'Supper is done, and a child sits down to work under the moon: 做功课再睡觉.', .9),
  spare: spare(1),
  winter: one(2, 'rcwinter', 'Tuyết rơi, xách vali về với ông: 寒假回老家.', 'Snow falls, and somebody takes a case home to Grandfather: 寒假回老家.', .9),
  summer: one(3, 'rcsummer', 'Nắng, biển, cái ô đỏ: 暑假去海边.', 'Sun, sea and a red umbrella: 暑假去海边.', .9),
};
const BREAK_CALLS: Call[] = [
  { need: 'summer', words: ['暑假'], short: 'rv_s74_summer', full: 'rv_s74_summer_not', meant: LINE_B.summer },
  { need: 'homework', words: ['功课'], short: 'rv_s74_homework', full: 'rv_s74_homework_not', meant: LINE_B.homework },
  { need: 'winter', words: ['寒假'], short: 'rv_s74_winter', full: 'rv_s74_winter_not', meant: LINE_B.winter },
];

let turnB = 0;
const askB = (): void => { keeper(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['rcrollcall', 'rctuition', 'rcsummer'] as const)[turnB] ?? 'rcsummer', 3.6, -.3, .7); };
const doB = acts(keeper, () => turnB, ['rcrollcall', 'rctuition', 'rcsummer']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['上课前', '睡觉前'], ['老师先', '大树先'], ['点名', '唱歌']], want: ['上课前', '老师先', '点名'], about: ['上课', '老师', '点名'], line: lineOf('rv_s74_ask_roll'), does: actB,
    say: V('Bác giữ hồ sơ hỏi ngày học bắt đầu thế nào. Nói: TRƯỚC GIỜ HỌC, THẦY ĐIỂM DANH TRƯỚC.', 'The archivist asks how the school day began. Say: BEFORE THE LESSON, THE TEACHER FIRST CALLS THE ROLL.'), said: V('Đúng! Vậy là phải có sổ điểm danh. Giờ tới tiền học.', 'Right! So there must be a register. Now for the fees.'),
    gag: got => told(got.join(''), `${{ 上课前: 'Trước giờ học', 睡觉前: 'Trước giờ ngủ' }[got[0]]}, ${{ 老师先: 'thầy giáo', 大树先: 'cái cây' }[got[1]]} ${{ 点名: 'điểm danh', 唱歌: 'hát' }[got[2]]} trước.`, `${{ 上课前: 'Before the lesson', 睡觉前: 'Before bed' }[got[0]]}, ${{ 老师先: 'the teacher', 大树先: 'the big tree' }[got[1]]} first ${{ 点名: 'calls the roll', 唱歌: 'sings' }[got[2]]}.`, [
      V('Bát Giới mặc đồ ngủ tới lớp. TRƯỚC GIỜ HỌC là 上课前.', 'Pigsy comes to class in pyjamas. BEFORE THE LESSON is 上课前.'), V('Cả lớp ngẩng lên chờ cái cây lên tiếng. THẦY GIÁO là 老师.', 'The class waits for the tree to speak. The TEACHER is 老师.'), V('Thầy cất giọng hát, sổ vẫn trống trơn. ĐIỂM DANH là 点名.', 'The teacher sings, and the register stays empty. To CALL THE ROLL is 点名.')], got, ['上课前', '老师先', '点名']) },
  { slots: [['我们要', '椅子要'], ['按时交', '按时吃'], ['学费', '学校']], want: ['我们要', '按时交', '学费'], about: ['我们', '按时', '学费'], line: lineOf('rv_s74_ask_fee'), does: actB,
    say: V('Trên cửa phòng thu còn tờ nhắc cũ. Đọc to: CHÚNG TA PHẢI NỘP HỌC PHÍ ĐÚNG HẠN.', 'An old reminder is still on the office door. Say it: WE MUST PAY THE TUITION FEES ON TIME.'), said: V('Đúng! Có nộp tiền thì có biên lai. Giờ tới ngày nghỉ.', 'Right! Where fees are paid, there are slips. Now for the holidays.'),
    gag: got => told(got.join(''), `${{ 我们要: 'Chúng ta phải', 椅子要: 'Cái ghế phải' }[got[0]]} ${{ 按时交: 'nộp', 按时吃: 'ăn' }[got[1]]} ${{ 学费: 'học phí', 学校: 'trường học' }[got[2]]} đúng hạn.`, `${{ 我们要: 'We must', 椅子要: 'The chair must' }[got[0]]} ${{ 按时交: 'pay', 按时吃: 'eat' }[got[1]]} the ${{ 学费: 'tuition fees', 学校: 'school' }[got[2]]} on time.`, [
      V('Cái ghế bị gọi lên phòng thu, đứng run cầm cập. CHÚNG TA là 我们.', 'A chair is sent to the office and trembles. WE is 我们.'), V('Bát Giới ăn đúng giờ từng tờ biên lai. NỘP là 交.', 'Pigsy eats every slip, right on time. To PAY is 交.'), V('Cô thu ngân hỏi: nộp cả cái trường à? HỌC PHÍ là 学费.', 'The clerk asks: you want to hand in the whole school? TUITION FEES are 学费.')], got, ['我们要', '按时交', '学费']) },
  { slots: [['暑假', '寒假'], ['我打算', '鱼打算'], ['去海边旅游', '去海里上课']], want: ['暑假', '我打算', '去海边旅游'], about: ['暑假', '打算', '旅游'], line: lineOf('rv_s74_ask_summer'), does: actB,
    say: V('Tấm bưu thiếp kẹp trong sổ viết gì? Nói: KỲ NGHỈ HÈ, TÔI ĐỊNH RA BIỂN DU LỊCH.', 'What does the postcard in the register say? Say: THIS SUMMER BREAK, I PLAN TO TRAVEL TO THE SEASIDE.'),
    gag: got => told(got.join(''), `${{ 暑假: 'Kỳ nghỉ hè', 寒假: 'Kỳ nghỉ đông' }[got[0]]}, ${{ 我打算: 'tôi', 鱼打算: 'con cá' }[got[1]]} định ${{ 去海边旅游: 'ra biển du lịch', 去海里上课: 'xuống biển học' }[got[2]]}.`, `In the ${{ 暑假: 'summer', 寒假: 'winter' }[got[0]]} break, ${{ 我打算: 'I plan', 鱼打算: 'the fish plans' }[got[1]]} to ${{ 去海边旅游: 'travel to the seaside', 去海里上课: 'have lessons under the sea' }[got[2]]}.`, [
      V('Bát Giới khoác áo bông ra bãi biển. KỲ NGHỈ HÈ là 暑假.', 'Pigsy goes to the beach in a padded coat. The SUMMER BREAK is 暑假.'), V('Con cá xách vali, ra ga mua vé. TÔI ĐỊNH là 我打算.', 'A fish picks up its suitcase and buys a ticket. I PLAN is 我打算.'), V('Sách vở sủi bọt, thầy giáo đeo ống thở. RA BIỂN DU LỊCH là 去海边旅游.', 'The books bubble, and the teacher puts on a snorkel. TO TRAVEL TO THE SEASIDE is 去海边旅游.')], got, ['暑假', '我打算', '去海边旅游']) },
];

/** The four torn pieces of the register: the three whose names are found again, and the one that was struck out. */
type Name = 'wang' | 'li' | 'zhang' | 'struck';
/** The pieces change places between two askings, so only what a piece says can tell them apart. */
const PAGES: { need: Name; row: readonly Name[]; key: string; words: string[]; meant: Both; next: Both }[] = [
  { need: 'wang', row: ['li', 'struck', 'wang', 'zhang'], key: 'rv_s74_to_wang', words: ['入学'], meant: V('王同学是今年九月入学的: NHẬP HỌC hồi tháng chín.', '王同学是今年九月入学的: ENROLLED this September.'), next: V('Tên bạn Vương đã về sổ. Sổ lại bị gió lật, đọc tiếp.', 'Wang’s name is back. The wind shuffles the pieces: next.') },
  { need: 'li', row: ['li', 'zhang', 'wang', 'struck'], key: 'rv_s74_to_li', words: ['学费'], meant: V('李同学的学费已经交了: HỌC PHÍ đã nộp.', '李同学的学费已经交了: the FEES are paid.'), next: V('Thêm bạn Lý. Còn hai mảnh chưa rõ.', 'Li is back too. Two pieces are still blank.') },
  { need: 'zhang', row: ['struck', 'li', 'wang', 'zhang'], key: 'rv_s74_to_zhang', words: ['暑假', '学院'], meant: V('张同学暑假也在学院学习: KỲ NGHỈ HÈ vẫn học ở HỌC VIỆN.', '张同学暑假也在学院学习: at the COLLEGE even in the SUMMER BREAK.'), next: V('Bạn Trương cũng về sổ. Còn một mảnh bị gạch đen.', 'Zhang is back. One piece is left, with a black bar.') },
  { need: 'struck', row: ['wang', 'struck', 'zhang', 'li'], key: 'rv_s74_to_struck', words: ['寒假', '功课'], meant: V('寒假里，有个学生交了功课: giữa KỲ NGHỈ ĐÔNG có người nộp BÀI.', '寒假里，有个学生交了功课: somebody handed in HOMEWORK in the WINTER BREAK.'), next: V('', '') },
];
const IS_NAME: Record<Name, Both> = {
  wang: V('Mảnh này có tờ lịch 九月.', 'This piece has a September calendar.'), li: V('Mảnh này có tiền nộp đã đánh dấu.', 'This piece has coins that are ticked off.'),
  zhang: V('Mảnh này có nắng và cổng 学院.', 'This piece has the sun and a 学院.'), struck: V('Mảnh này có bông tuyết và quyển vở.', 'This piece has a snowflake and an exercise book.'),
};
let turnP = 0;
/** Lays the pieces out as page p has them. A piece that has been asked for shows its name. */
const layNames = (p = Math.min(turnP, PAGES.length - 1)): void => { clearCloth(); PAGES[p].row.forEach((n, i) => show(`rc${PAGES.findIndex(x => x.need === n) < turnP ? 'n' : 'h'}${n}`, WHERE[i], -.7, .92)); };
const register = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['入学', '学费', '暑假', '学院', '寒假', '功课'], from: [2.8, 4.8], folk: [], next: 'rv_s74b_album', watch: FOUR, enter: () => { turnP = 0; layNames(); }, calm: () => layNames(),
    spots: Object.fromEntries(WHERE.map((x, i) => [String(i), { x, z: 1.1, y: 3.4, button: V('Mảnh này', 'This piece') }])),
    say: V('Sổ điểm danh rách làm bốn, tên nào cũng nhòe. Nghe bác giữ hồ sơ đọc, rồi tìm đúng mảnh!', 'The register is torn in four, and every name is smudged. Listen to the archivist, and find the right piece!'),
    after: () => V('Ba cái tên đã trở lại. Mảnh thứ tư là một học sinh nộp bài giữa kỳ nghỉ, mà tên bị gạch đen.', 'Three names are back. The fourth is a pupil who handed work in during the break, and whose name is struck out.'),
    rounds: () => PAGES.map((d, i): Heard => ({
      line: hears(d.key, d.key + '_not'), need: String(d.row.indexOf(d.need)), words: d.words, next: d.next, win: () => { turnP = i + 1; layNames(i); burst(WHERE[d.row.indexOf(d.need)], 1.6, -.4, 30, GOLD); sfx.good(); },
      wrong: id => { const m = both(IS_NAME[d.row[Number(id)]], d.meant); return V(`${m.vi} Nghe lại nhé.`, `${m.en} Listen again.`); },
    })),
  });
  return readable(Object.assign(slip(s, t => { const i = Number(t.id), n = PAGES[turnP].row[i]; spread.delete(`rcn${n}`); spread.delete(`rch${n}`); show('gbbow', WHERE[i], -.7, .92); burst(WHERE[i], 1.6, -.4, 26, GREY); }, () => layNames(), () => turnP), { label: V('Nghe rồi tìm đúng mảnh sổ', 'Listen and find the piece'), name: () => KEEPER }));
};

/** The school day in four pictures. */
const ALBUM: Scene[] = [
  { strip: 'rcseqroll', start: '老师先给大家□。', want: '点名', signs: ['学院', '点名', '入学'], line: 'rv_s74_seq_roll', words: ['点名'], about: V('Thầy mở sổ, các bạn lần lượt đáp.', 'The teacher opens the register, and the children answer one by one.'), said: V('Đúng: thầy ĐIỂM DANH! Ảnh tiếp theo.', 'Right: the teacher CALLS THE ROLL! Next picture.'),
    oops: { 学院: ['rccollege', V('学院 là học viện. Thầy đang mở sổ, đâu phải phát cho mỗi người một trường!', '学院 is a college. He is opening the register, and not handing out colleges!')], 入学: ['rcseqenroll', V('入学 là nhập học. Các bạn đã ngồi trong lớp rồi, giờ thầy gọi tên!', '入学 is to enrol. They are in class already, and now he calls their names!')] } },
  { strip: 'rcseqenroll', start: '新生今天办理□手续。', want: '入学', signs: ['入学', '寒假', '点名'], line: 'rv_s74_seq_enroll', words: ['入学'], about: V('Một bạn mới tới trường, tay cầm tờ giấy đã đóng dấu.', 'A new pupil arrives at school with a stamped paper.'), said: V('Đúng: thủ tục NHẬP HỌC! Còn hai ảnh.', 'Right: the papers for ENROLLING! Two pictures left.'),
    oops: { 寒假: ['rcwinter', V('寒假 là kỳ nghỉ đông. Nghỉ thì về nhà, đâu đi làm thủ tục!', '寒假 is the winter break. In a break you go home, and fill in no forms!')], 点名: ['rcrollcall', V('点名 là điểm danh. Bạn này còn chưa có tên trong sổ!', '点名 is calling the roll. This one is not even in the book yet!')] } },
  { strip: 'rcseqfee', start: '他按时交了□。', want: '学费', signs: ['暑假', '学院', '学费'], line: 'rv_s74_seq_fee', words: ['学费'], about: V('Cậu ấy đặt tiền xuống đúng ngày mùng 1.', 'He puts down the money on the first of the month.'), said: V('Đúng: nộp HỌC PHÍ đúng hạn! Ảnh cuối.', 'Right: the FEES, paid on time! Last picture.'),
    oops: { 暑假: ['rcsummer', V('暑假 là kỳ nghỉ hè. Cái cậu ấy đặt xuống là tiền cơ!', '暑假 is the summer break. What he puts down is money!')], 学院: ['rccollege', V('学院 là cả một học viện. Ai mà nộp cả học viện được!', '学院 is a whole college. Nobody can hand one in!')] } },
  { strip: 'rcseqsummer', start: '□我们去海边。', want: '暑假', signs: ['暑假', '功课', '学费'], line: 'rv_s74_seq_summer', words: ['暑假'], about: V('Nắng chang chang, ba người bơi ngoài biển.', 'A hot sun, and three people in the sea.'), said: V('', ''),
    oops: { 功课: ['rchomework', V('功课 là bài tập. Ngoài biển thì làm gì có bàn mà làm bài!', '功课 is homework. There is no desk out there in the sea!')], 学费: ['rctuition', V('学费 là tiền học. Chỗ trống là khoảng thời gian đi biển!', '学费 is a school fee. The gap is for a time to go to the sea!')] } },
];

type Slip = 'fee' | 'summer' | 'winter' | 'enrol';
const DRAWER: Spot<Slip>[] = [
  { k: 'winter', x: -4.2, open: 'rcqswinter', full: 'rclswinter', is: V('Tờ này vẽ bông tuyết, chữ 寒.', 'This slip has a snowflake and 寒.') },
  { k: 'fee', x: -1.4, open: 'rcqsfee', full: 'rclsfee', is: V('Tờ này vẽ đồng tiền, chữ 学费.', 'This slip has coins and 学费.') },
  { k: 'enrol', x: 1.4, open: 'rcqsenrol', full: 'rclsenrol', is: V('Tờ này vẽ cổng trường, chữ 入学.', 'This slip has a school door and 入学.') },
  { k: 'summer', x: 4.2, open: 'rcqssummer', full: 'rclssummer', is: V('Tờ này vẽ mặt trời, chữ 暑.', 'This slip has a sun and 暑.') },
];
const PAPERS: Told<Slip>[] = [
  { need: 'fee', key: 'rv_s74_to_fee', words: ['学费'], meant: V('请拿交学费的那张纸: tờ nộp HỌC PHÍ.', '请拿交学费的那张纸: the slip for the FEES.'), said: V('Đúng: biên lai học phí! Tờ tiếp theo.', 'Right: the receipt for the fees! Next slip.') },
  { need: 'summer', key: 'rv_s74_to_sunslip', words: ['暑假'], meant: V('请拿暑假的那张纸: tờ của KỲ NGHỈ HÈ.', '请拿暑假的那张纸: the slip of the SUMMER BREAK.'), said: V('Đúng: giấy báo nghỉ hè! Còn một tờ.', 'Right: the notice of the summer break! One more.') },
  { need: 'winter', key: 'rv_s74_to_snowslip', words: ['寒假'], meant: V('请拿寒假的那张纸: tờ của KỲ NGHỈ ĐÔNG.', '请拿寒假的那张纸: the slip of the WINTER BREAK.'), said: V('', '') },
];

/** What a silent tape allows one to say. Only the last is true: it asks for no word, so it counts for none. */
const ANSWERS = [['gone', -2.8], ['here', 0], ['unsure', 2.8]] as const;
const silent: Step = {
  who: 'villager', name: () => KEEPER, label: V('Băng im lặng. Kết luận sao?', 'The tape is silent. What follows?'), next: 'rv_s74b_pig', apart: true, watch: () => FOUR,
  get line() { return lineOf('rv_s74_there'); },
  say: V('Gọi tới tên bị gạch, băng chỉ có im lặng. “Lúc điểm danh, bạn ấy có mặt không?” Trả lời thế nào cho đúng?', 'At the struck-out name, the tape is silent. “Was the child there at roll call?” What is the honest answer?'),
  after: V('Băng im không phải là bằng chứng bạn ấy vắng mặt. Chưa nghe thấy thì nói là chưa biết, rồi đi tìm thêm.', 'A silent tape is no proof that the child was away. If you haven’t heard it, say you don’t know yet, and look further.'),
  enter: () => { clearCloth(); clearProps(); show('rctape', 0, -3.2, .9); for (const [k, x] of ANSWERS) show(`rcsay${k}`, x, -.7, .92); place(2.8, 4.8); },
  go: (): Target[] => ANSWERS.map(([k, x]): Target => ({ x, z: 1.1, reach: 1.3, y: 3.4, id: k, button: V('Trả lời thế này', 'Answer this'), ...k === 'unsure'
    ? { act: () => { clearCloth(); show('rctape', 0, -1.9, 1.1); keeper(-3.4, -1.3, { r: .4, mood: 'cheer' }); teacher(3.4, -1.3, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf('rv_s74_unknown')); } }
    : { no: k === 'gone' ? V('不在, vắng mặt? Băng không có tiếng thì cũng có thể do băng bị cắt. Chưa đủ để nói bạn ấy vắng!', '不在, away? A tape with no sound may just have been cut. That is not enough to say the child was away!') : V('在, có mặt? Ta mong thế, nhưng băng chưa cho nghe tiếng nào. Chưa đủ để nói chắc!', '在, there? We hope so, but the tape has not let us hear it. That is not enough to be sure!') } })),
};

const TWO: Record<string, Step> = {
  rv_s74b_intro: room(halves(tell({
    who: 'villager', name: () => TEACHER, line: () => 'rv_s74_there', next: 'rv_s74b_teach1', watch: ROOM,
    enter: () => { fresh(); show('rclist', -2.6, -3.8, .95); teacher(-.1, -2.6, { r: -.2 }); keeper(1.8, -2.6, { r: -.4, mood: 'wave' }); place(4.9, .7); },
    text: () => V('Sổ điểm danh bị xé, tên cuối cùng bị gạch đen. Thầy giáo cũ nhớ mình đã chờ bạn ấy đáp. “点名的时候，她在吗？” Bác giữ hồ sơ gom biên lai với lịch nghỉ lại.', 'The register is torn, and the last name is struck out. The old teacher remembers waiting for that reply. “点名的时候，她在吗？” The archivist gathers up the slips and the holiday notices.'),
  }))),
  rv_s74b_teach1: room(teach({
    who: 'sandy', next: 'rv_s74b_signs',
    list: [
      { ch: '点', word: '点名', only: PARTS.点, say: V('灬 bốn chấm ở dưới. Viết 占 ở trên: 点, chấm một dấu. 点 + 名 tên: ĐIỂM DANH!', '灬, four dots, is below. Write 占 on top: 点, to mark a dot. 点 + 名, a name: to CALL THE ROLL!'), does: alone('rcrollcall') },
      { ch: '入', word: '入学', say: V('Hai nét như người cúi đầu bước qua cửa: 入, vào. 入 + 学: NHẬP HỌC!', 'Two strokes, like somebody who stoops through a door: 入, to enter. 入 + 学: to ENROL!'), does: alone('rcenroll') },
      { ch: '院', word: '学院', only: PARTS.院, say: V('阝 ở bên trái. Viết 完: 院, khuôn viên có tường. 学 + 院: HỌC VIỆN!', '阝 is on the left. Write 完: 院, a walled yard. 学 + 院: a COLLEGE!'), does: alone('rccollege') },
      { ch: '费', word: '学费', only: PARTS.费, say: V('弗 có sẵn. Viết 贝 vỏ sò, tiền ngày xưa, ở dưới: 费, khoản phí. 学 + 费: HỌC PHÍ!', 'The top is there. Write 贝, the shell that was once money, below: 费, a fee. 学 + 费: TUITION FEES!'), does: alone('rctuition') },
    ],
    after: V('Có 入学 thì có 学费, có 学费 thì có biên lai!', 'Whoever 入学 pays 学费, and whoever pays gets a slip!'),
  })),
  rv_s74b_signs: room(impostor({
    who: 'sandy', words: ['点名', '入学', '学院', '学费', '工资', '加班', '细心'], next: 'rv_s74b_hear1',
    say: V('Tủ hồ sơ rơi đổ, mỗi lượt có một ngăn dán nhầm nhãn. Ngăn nào?', 'The file cabinet has tipped over, and each time one drawer has the wrong label. Which one?'),
    after: V('Hồ sơ về đúng ngăn. Giờ nghe bác kể!', 'The files are back. Now listen to the archivist!'),
    rounds: [
      { said: V('Đúng! Thầy mở sổ gọi tên là 点名. Thêm lượt nữa.', 'Right! Calling names from the book is 点名. Once more.'), stands: [
        { hz: '入学', under: thing('rcenroll', .9), no: V('Bạn mới bước vào trường: 入学 đúng rồi.', 'A new child walks in: 入学 is right.'), words: ['入学'] },
        { hz: '细心', under: thing('rcrollcall', .9), lies: true, truth: '点名', words: ['细心', '点名'] },
        { hz: '学费', under: thing('rctuition', .9), no: V('Tiền đưa qua ô cửa: 学费 đúng rồi.', 'Coins at the office window: 学费 is right.'), words: ['学费'] },
      ] },
      { said: V('Đúng! Cổng trường lớn ở Bắc Kinh là 学院. Lượt cuối.', 'Right! A big school gate in Beijing is 学院. Last one.'), stands: [
        { hz: '点名', under: thing('rcrollcall', .9), no: V('Một bạn đáp “到”: 点名 đúng rồi.', 'A child calls “到”: 点名 is right.'), words: ['点名'] },
        { hz: '加班', under: thing('rccollege', .9), lies: true, truth: '学院', words: ['加班', '学院'] },
        { hz: '入学', under: thing('rcenroll', .9), no: V('Cặp mới, ngôi sao mới: 入学 đúng rồi.', 'A new bag and a new star: 入学 is right.'), words: ['入学'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '学费', under: thing('rctuition', .9), no: V('Ô cửa thu tiền học: 学费 đúng rồi.', 'The window where fees are paid: 学费 is right.'), words: ['学费'] },
        { hz: '学院', under: thing('rccollege', .9), no: V('Trường ghi 语言学院: 学院 đúng rồi.', 'The sign says 语言学院: 学院 is right.'), words: ['学院'] },
        { hz: '工资', under: thing('rcenroll', .9), lies: true, truth: '入学', words: ['工资', '入学'] },
      ] },
    ],
  })),
  rv_s74b_hear1: room(heard(KEEPER, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s74b_ink1', name: () => KEEPER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác giữ hồ sơ đọc từng tờ cũ. Nghe rồi tới đúng hình!', 'The archivist reads out the old papers one by one. Listen, and go to the right picture!'),
    after: V('Tờ nào cũng có chỗ của nó!', 'Every paper has found its place!'),
  }))),
  rv_s74b_ink1: room(mend({
    who: 'tripitaka', words: ['点名', '入学', '学院', '学费'], trace: true, hide: true, next: 'rv_s74b_teach2',
    get only() { return { 点: PARTS.点, 院: PARTS.院, 费: PARTS.费 }; },
    holes: [
      { hz: '点名', at: 0, caption: V('điểm danh', 'to call the roll'), line: '点名' },
      { hz: '入学', at: 0, caption: V('nhập học', 'to enrol'), line: '入学' },
      { hz: '学院', at: 1, caption: V('học viện', 'a college'), line: '学院' },
      { hz: '学费', at: 1, caption: V('học phí', 'tuition fees'), line: '学费' },
    ],
    say: i => [V('Chuột gặm mất chữ trên hồ sơ! “ĐIỂM DANH”: chữ đầu, 点.', 'Mice have nibbled the files! “To CALL THE ROLL”: the first character, 点.'), V('“NHẬP HỌC”: chữ đầu, 入.', '“To ENROL”: the first character, 入.'), V('“HỌC VIỆN”: chữ cuối, 院.', '“A COLLEGE”: the last character, 院.'), V('“HỌC PHÍ”: chữ cuối, 费.', '“TUITION FEES”: the last character, 费.')][i],
    after: V('Hồ sơ đọc được rồi. Giờ xem lịch nghỉ!', 'The files can be read. Now look at the holidays!'),
  })),
  rv_s74b_teach2: room(teach({
    who: 'tripitaka', next: 'rv_s74b_read',
    list: [
      { ch: '寒', word: '寒假', only: PARTS.寒, say: V('Mái nhà 宀 có sẵn. Viết phần dưới, có hai giọt băng: 寒, rét. 寒 + 假: NGHỈ ĐÔNG!', 'The roof, 宀, is there. Write the rest, with two drops of ice: 寒, cold. 寒 + 假: the WINTER BREAK!'), does: alone('rcwinter') },
      { ch: '暑', word: '暑假', only: PARTS.暑, say: V('者 ở dưới có sẵn. Viết 日 mặt trời ở trên: 暑, nóng bức. 暑 + 假: NGHỈ HÈ!', 'The lower part is there. Write 日, the sun, on top: 暑, summer heat. 暑 + 假: the SUMMER BREAK!'), does: alone('rcsummer') },
      { ch: '功', word: '功课', say: V('工 việc và 力 sức: 功, công sức. 功 + 课: BÀI TẬP!', '工, work, and 力, strength: 功, effort. 功 + 课: HOMEWORK!'), does: alone('rchomework') },
    ],
    after: V('寒 thì lạnh, 暑 thì nóng, còn 功课 thì mùa nào cũng có!', '寒 is cold and 暑 is hot, and 功课 comes in every season!'),
  })),
  rv_s74b_read: room(readTo({
    who: 'sandy', name: V('Lịch nghỉ kẹp trong sổ', 'Holiday notes in the register'), label: GO, button: HERE, words: ['寒假', '暑假', '功课'], row: BREAKS, next: 'rv_s74b_hear2',
    say: V('Kẹp trong sổ có ba mẩu giấy. Đọc từng mẩu: nó nói về hình nào?', 'Three notes are tucked into the register. Read each one: which picture is it about?'),
    after: V('Ngày nghỉ đã rõ. Vậy ai nộp bài giữa kỳ nghỉ?', 'The breaks are clear. So who handed work in during one?'),
    notices: [
      { line: 'rv_s74_winter', words: ['寒假'], need: 'winter', meant: LINE_B.winter, said: V('Đúng: tuyết rơi, về thăm ông! Mẩu tiếp theo.', 'Right: snow, and home to Grandfather! Next note.') },
      { line: 'rv_s74_summer', words: ['暑假'], need: 'summer', meant: LINE_B.summer, said: V('Đúng: nắng và biển! Còn một mẩu.', 'Right: sun and sea! One left.') },
      { line: 'rv_s74_homework', words: ['功课'], need: 'homework', meant: LINE_B.homework, said: V('', '') },
    ],
  })),
  rv_s74b_hear2: room(heard(TEACHER, hearFour({
    row: BREAKS, calls: BREAK_CALLS, next: 'rv_s74b_say', name: () => TEACHER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Thầy giáo cũ kể lại những kỳ nghỉ. Nghe rồi tới đúng hình!', 'The old teacher remembers the holidays. Listen, and go to the right picture!'),
    after: V('Thầy gật đầu: đúng là thời ấy!', 'The teacher nods: yes, that is how it was!'),
  }))),
  rv_s74b_say: room(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['上课', '老师', '点名', '我们', '要', '按时', '交', '学费', '暑假', '打算', '海', '旅游'], whole: true, next: 'rv_s74b_ink2',
    after: V('Một ngày học và một mùa hè, kể lại đâu vào đấy!', 'A school day and a summer, told just as they were!'), rounds: ASKS_B,
  }))),
  rv_s74b_ink2: room(mend({
    who: 'tripitaka', words: ['寒假', '暑假', '功课', '点名'], hide: true, next: 'rv_s74b_register',
    get only() { return { 寒: PARTS.寒, 暑: PARTS.暑 }; },
    holes: [
      { hz: '寒假', at: 0, caption: V('kỳ nghỉ đông', 'the winter break'), line: '寒假' },
      { hz: '暑假', at: 0, caption: V('kỳ nghỉ hè', 'the summer break'), line: '暑假' },
      { hz: '功课', at: 0, caption: V('bài tập', 'homework'), line: '功课' },
      { hz: '点名', at: 1, caption: V('điểm danh', 'to call the roll'), line: '点名' },
    ],
    say: i => [V('Chép lại lịch từ trí nhớ! “NGHỈ ĐÔNG”: chữ đầu, 寒.', 'Copy the calendar from memory! “The WINTER BREAK”: the first character, 寒.'), V('“NGHỈ HÈ”: chữ đầu, 暑.', '“The SUMMER BREAK”: the first character, 暑.'), V('“BÀI TẬP”: chữ đầu, 功.', '“HOMEWORK”: the first character, 功.'), V('“ĐIỂM DANH”: chữ cuối, 名.', '“To CALL THE ROLL”: the last character, 名.')][i],
    after: V('Đủ cả rồi. Ghép lại cuốn sổ thôi!', 'Everything is ready. Put the register together!'),
  })),
  rv_s74b_register: room(register()),
  rv_s74b_album: room(finishing(ALBUM, {
    who: 'sandy', name: () => V('Một năm học', 'A school year'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['点名', '入学', '学费', '暑假'], next: 'rv_s74b_slips', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Một năm học, bốn tấm ảnh. Còn phải xếp biên lai nữa!', 'A school year in four pictures. Now for the slips!'),
  })),
  rv_s74b_slips: room(heard(KEEPER, filling(DRAWER, PAPERS, {
    label: V('Nghe rồi lấy đúng tờ', 'Listen and find the slip'), words: ['学费', '暑假', '寒假'], next: 'rv_s74b_silent', button: V('Tờ này', 'This slip'), slip: 'gbbow',
    say: V('Trong ngăn kéo có bốn tờ giấy nhạt màu. Nghe bác cần tờ nào!', 'There are four faded slips in the drawer. Listen for the one the archivist wants!'),
    oops: V('Bát Giới rút nhầm, giấy bay tứ tung, hắn cúi chào cái ghế để xin lỗi. Nghe lại nhé.', 'Pigsy pulls the wrong one, paper flies everywhere, and he bows to his chair to say sorry. Listen again.'), after: V('Ba tờ khớp với nhau: học sinh ấy đóng đủ tiền, và vẫn ở đây suốt kỳ nghỉ đông.', 'The three slips agree: the pupil paid in full, and was here all through the winter break.'),
  }))),
  rv_s74b_silent: room(silent),
  rv_s74b_pig: room(readable(lies({
    words: ['入学', '学费', '功课', '暑假'], next: 'rv_s74b_end',
    say: V('Bát Giới kể lại hồ sơ theo hình. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reports the files from pictures. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới xin 寒假 ngay hôm nay. Không ai duyệt.', 'Pigsy applies for his 寒假 today. Nobody approves it.'),
    rounds: [
      { line: lineOf('rv_s74_tuition'), honest: false, words: ['学费'], no: V('Đây là cổng học viện, chưa ai 交学费 cả!', 'That is the college gate. Nobody 交学费 there!'), scene: () => show('rccollege', 1.4, .1, .95) },
      { line: lineOf('rv_s74_enroll'), honest: true, words: ['入学'], no: V('Bạn mới, cặp mới vào trường: 入学手续 nói đúng!', 'A new child with a new bag: 入学手续 is true!'), scene: () => show('rcenroll', 1.4, .1, .95) },
      { line: lineOf('rv_s74_homework'), honest: true, words: ['功课'], no: V('Cơm xong rồi làm bài: 先做功课 nói đúng!', 'Work after supper: 先做功课 is true!'), scene: () => show('rchomework', 1.4, .1, .95) },
      { line: lineOf('rv_s74_summer'), honest: false, words: ['暑假'], no: V('Tuyết rơi trắng thế kia, đâu phải 暑假!', 'With all that snow, it is no 暑假!'), scene: () => show('rcwinter', 1.4, .1, .95) },
    ],
  }))),
  rv_s74b_end: room({
    who: 'wukong', read: true, apart: true, next: 'rv_s74c_intro', watch: () => ROOM, card: () => wonCard(REGISTER_B, g),
    enter: () => { show('rclist', -2.6, -3.8, .95); keeper(-.1, -2.7, { r: .1, mood: 'cheer' }); teacher(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...REGISTER_B); sfx.win(); },
    say: V('Tìm ra học sinh rồi! Giữa kỳ nghỉ đông, bạn ấy vẫn nộp bài. Bạn ấy có học ở đây, chỉ cái tên là bị gạch. Nghỉ ở đây hay đi tiếp?', 'The pupil is found! All through the winter break, work kept coming in. The child did go to school here, and only the name was struck out. Rest here, or go on?'),
  }),
};

// ---- Chapter 74C: Before the lesson -------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  preview: one(0, 'rcpreview', 'Chuông chưa reo, đã mở bài khóa đọc trước cửa lớp: 上课前预习课文.', 'Before the bell, the text is open already, outside the door: 上课前预习课文.', .9),
  evening: one(1, 'rcevening', 'Trời tối, ngồi trong lớp học hai tiếng: 在教室里自习.', 'It is dark, and somebody sits in the classroom for two hours: 在教室里自习.', .9),
  spare: spare(2),
  selftaught: one(3, 'rcselftaught', 'Một mình với quyển sách, không có thầy: 一直在自学中文.', 'Alone with a book, and no teacher: 一直在自学中文.', .9),
};
const LINE_C = {
  preview: V('上课前我们要预习课文: XEM BÀI TRƯỚC.', '上课前我们要预习课文: PREPARE the text before class.'),
  evening: V('晚上我在教室里自习了两个小时: TỰ HỌC trong lớp.', '晚上我在教室里自习了两个小时: STUDY ON ONE’S OWN in the classroom.'),
  selftaught: V('他工作后一直在自学中文: TỰ MÌNH HỌC, không thầy.', '他工作后一直在自学中文: TEACHING HIMSELF Chinese.'),
  pinyin: V('学好拼音能为汉语打好基础: cái NỀN, cái gốc.', '学好拼音能为汉语打好基础: a FOUNDATION.'),
  facts: V('我们已经了解了基本情况: tình hình CƠ BẢN.', '我们已经了解了基本情况: the BASIC facts.'),
  books: V('多读书可以学到很多知识: nhiều KIẾN THỨC.', '多读书可以学到很多知识: a lot of KNOWLEDGE.'),
};
const CALLS_C: Call[] = [
  { need: 'selftaught', words: ['自学'], short: 'rv_s74_selftaught', full: 'rv_s74_selftaught_not', meant: LINE_C.selftaught },
  { need: 'preview', words: ['预习'], short: 'rv_s74_preview', full: 'rv_s74_preview_not', meant: LINE_C.preview },
  { need: 'evening', words: ['自习'], short: 'rv_s74_evening', full: 'rv_s74_evening_not', meant: LINE_C.evening },
];
const BASIS: Row = {
  facts: one(0, 'rcfacts', 'Một tờ toàn dấu tích: 了解了基本情况.', 'A sheet full of ticks: 了解了基本情况.', .9),
  spare: spare(1),
  pinyin: one(2, 'rcpinyin', 'Gạch ghi ā á ǎ làm móng nhà: 打好基础.', 'Bricks marked ā á ǎ under a roof: 打好基础.', .9),
  books: one(3, 'rcbooks', 'Chồng sách cao, bóng đèn bật sáng: 学到很多知识.', 'A tall pile of books and a bright light bulb: 学到很多知识.', .9),
};
const BASIS_CALLS: Call[] = [
  { need: 'books', words: ['知识'], short: 'rv_s74_books', full: 'rv_s74_books_not', meant: LINE_C.books },
  { need: 'pinyin', words: ['基础'], short: 'rv_s74_pinyin', full: 'rv_s74_pinyin_not', meant: LINE_C.pinyin },
  { need: 'facts', words: ['基本'], short: 'rv_s74_facts', full: 'rv_s74_facts_not', meant: LINE_C.facts },
];

let turnC = 0;
const askC = (): void => { teacher(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['rcpreview', 'rcbooks', 'rcselftaught'] as const)[turnC] ?? 'rcselftaught', 3.6, -.3, .7); };
const doC = acts(teacher, () => turnC, ['rcpreview', 'rcbooks', 'rcselftaught']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['上课前', '下课后'], ['我们要', '包子要'], ['预习课文', '预习午饭']], want: ['上课前', '我们要', '预习课文'], about: ['上课', '我们', '预习'], line: lineOf('rv_s74_ask_preview'), does: actC,
    say: V('Trên bìa vở đầu tiên có lời thầy dặn. Nói: TRƯỚC GIỜ HỌC CHÚNG TA PHẢI XEM BÀI TRƯỚC.', 'The teacher’s rule is on the first notebook. Say: BEFORE CLASS WE MUST PREPARE THE TEXT.'), said: V('Đúng! Giờ tới lời khuyên trên cuốn thứ hai.', 'Right! Now the advice on the second one.'),
    gag: got => told(got.join(''), `${{ 上课前: 'Trước giờ học', 下课后: 'Sau giờ học' }[got[0]]} ${{ 我们要: 'chúng ta phải', 包子要: 'bánh bao phải' }[got[1]]} xem trước ${{ 预习课文: 'bài khóa', 预习午饭: 'bữa trưa' }[got[2]]}.`, `${{ 上课前: 'Before class', 下课后: 'After class' }[got[0]]} ${{ 我们要: 'we must', 包子要: 'the buns must' }[got[1]]} prepare ${{ 预习课文: 'the text', 预习午饭: 'lunch' }[got[2]]}.`, [
      V('Xem trước bài đã học xong? Thầy giáo gãi đầu. TRƯỚC GIỜ HỌC là 上课前.', 'Preparing a lesson that is over? The teacher scratches his head. BEFORE CLASS is 上课前.'), V('Một đĩa bánh bao ngồi ngay ngắn mở sách. CHÚNG TA là 我们.', 'A plate of buns sits up and opens its books. WE is 我们.'), V('Bát Giới xem trước bữa trưa, rồi xem luôn bữa tối. BÀI KHÓA là 课文.', 'Pigsy previews lunch, and then supper too. The TEXT is 课文.')], got, ['上课前', '我们要', '预习课文']) },
  { slots: [['多读书', '多睡觉'], ['可以学到', '可以丢掉'], ['很多知识', '很多石头']], want: ['多读书', '可以学到', '很多知识'], about: ['读书', '可以', '知识'], line: lineOf('rv_s74_ask_read'), does: actC,
    say: V('Cuốn thứ hai ghi một lời khuyên. Nói: ĐỌC NHIỀU SÁCH CÓ THỂ HỌC ĐƯỢC NHIỀU KIẾN THỨC.', 'The second notebook holds some advice. Say: IF YOU READ A LOT, YOU CAN GAIN A LOT OF KNOWLEDGE.'), said: V('Đúng! Còn cuốn thứ ba, của một người tự học.', 'Right! And the third is by somebody who taught themself.'),
    gag: got => told(got.join(''), `${{ 多读书: 'Đọc nhiều sách', 多睡觉: 'Ngủ nhiều' }[got[0]]} có thể ${{ 可以学到: 'học được', 可以丢掉: 'vứt đi' }[got[1]]} ${{ 很多知识: 'nhiều kiến thức', 很多石头: 'nhiều hòn đá' }[got[2]]}.`, `${{ 多读书: 'If you read a lot', 多睡觉: 'If you sleep a lot' }[got[0]]}, you can ${{ 可以学到: 'gain', 可以丢掉: 'throw away' }[got[1]]} a lot of ${{ 很多知识: 'knowledge', 很多石头: 'stones' }[got[2]]}.`, [
      V('Bát Giới gối đầu lên sách ngủ, mong chữ tự chui vào. ĐỌC NHIỀU SÁCH là 多读书.', 'Pigsy sleeps on the book, hoping the words will creep in. To READ A LOT is 多读书.'), V('Sách bay vèo qua cửa sổ. HỌC ĐƯỢC là 学到.', 'The books sail out of the window. To GAIN by learning is 学到.'), V('Cặp sách nặng trịch, đeo vào là ngã ngửa. KIẾN THỨC là 知识.', 'The school bag is so heavy that it tips him over. KNOWLEDGE is 知识.')], got, ['多读书', '可以学到', '很多知识']) },
  { slots: [['他', '猫'], ['工作后', '起床前'], ['一直在自学中文', '一直在吃中文']], want: ['他', '工作后', '一直在自学中文'], about: ['他', '工作', '自学'], line: lineOf('rv_s74_ask_self'), does: actC,
    say: V('Cuốn thứ ba là của bác giữ hồ sơ hồi trẻ. Nói: SAU KHI ĐI LÀM, ANH ẤY VẪN LUÔN TỰ HỌC TIẾNG TRUNG.', 'The third is from the archivist’s youth. Say: SINCE HE STARTED WORK, HE HAS BEEN TEACHING HIMSELF CHINESE.'),
    gag: got => told(got.join(''), `${{ 他: 'Anh ấy', 猫: 'Con mèo' }[got[0]]} ${{ 工作后: 'sau khi đi làm', 起床前: 'trước khi ngủ dậy' }[got[1]]} vẫn luôn ${{ 一直在自学中文: 'tự học tiếng Trung', 一直在吃中文: 'ăn tiếng Trung' }[got[2]]}.`, `${{ 他: 'He', 猫: 'The cat' }[got[0]]} ${{ 工作后: 'since starting work', 起床前: 'before waking up' }[got[1]]} has been ${{ 一直在自学中文: 'teaching himself Chinese', 一直在吃中文: 'eating Chinese' }[got[2]]}.`, [
      V('Con mèo đeo kính, giở từ điển bằng đuôi. ANH ẤY là 他.', 'A cat in glasses turns the dictionary with its tail. HE is 他.'), V('Học lúc chưa dậy thì là nằm mơ rồi. SAU KHI ĐI LÀM là 工作后.', 'Studying before you wake up is just a dream. AFTER STARTING WORK is 工作后.'), V('Bát Giới chấm quyển từ điển vào nước tương. TỰ HỌC là 自学.', 'Pigsy dips the dictionary in soy sauce. TEACHING ONESELF is 自学.')], got, ['他', '工作后', '一直在自学中文']) },
];

/** A page of the notebook with one word gone. */
const PAGES_C: Scene[] = [
  { strip: 'rcseqpreview', start: '上课前先□课文。', want: '预习', signs: ['点名', '预习', '寒假'], line: 'rv_s74_seq_preview', words: ['预习'], about: V('Kim đồng hồ chưa tới giờ học, sách đã mở.', 'The clock has not reached the lesson, and the book is open.'), said: V('Đúng: XEM TRƯỚC bài khóa! Trang tiếp theo.', 'Right: PREPARE the text! Next page.'),
    oops: { 点名: ['rcrollcall', V('点名 là điểm danh. Người ta gọi tên học sinh, chứ không gọi tên bài khóa!', '点名 is calling the roll. You call pupils’ names, not a text!')], 寒假: ['rcwinter', V('寒假 là kỳ nghỉ đông. Sách mở ra trước giờ học, đâu có ai nghỉ!', '寒假 is the winter break. The book is open before class, and nobody is away!')] } },
  { strip: 'rcseqbase', start: '学拼音能打好□。', want: '基础', signs: ['知识', '功课', '基础'], line: 'rv_s74_seq_base', words: ['基础'], about: V('Hai viên gạch ghi pīn và yīn đỡ cả mái nhà.', 'Bricks marked pīn and yīn hold up the roof.'), said: V('Đúng: cái NỀN vững! Còn hai trang.', 'Right: a firm FOUNDATION! Two pages left.'),
    oops: { 知识: ['rcbooks', V('知识 là kiến thức. Người ta “打好” cái nền, chứ không “打好” kiến thức!', '知识 is knowledge. You lay a foundation with 打好, not knowledge!')], 功课: ['rchomework', V('功课 là bài tập. Làm bài thì nói 做功课, không nói 打好!', '功课 is homework. You 做 it, and you don’t 打好 it!')] } },
  { strip: 'rcseqknow', start: '书里有很多□。', want: '知识', signs: ['知识', '基础', '学费'], line: 'rv_s74_seq_know', words: ['知识'], about: V('Mở sách ra, ba bóng đèn sáng lên.', 'Three light bulbs rise out of an open book.'), said: V('Đúng: đầy KIẾN THỨC! Trang cuối.', 'Right: full of KNOWLEDGE! Last page.'),
    oops: { 基础: ['rcpinyin', V('基础 là cái nền. Trong sách bay ra bóng đèn, đâu phải gạch móng!', '基础 is a foundation. Light bulbs fly out of the book, and not bricks!')], 学费: ['rctuition', V('学费 là tiền học. Kẹp tiền trong sách thì quên mất đấy!', '学费 is a school fee. Keep money in a book and you will forget it!')] } },
  { strip: 'rcseqself', start: '没有老师，他□中文。', want: '自学', signs: ['自学', '点名', '入学'], line: 'rv_s74_seq_self', words: ['自学'], about: V('Cậu ngồi một mình, bàn thầy bỏ trống.', 'He sits alone, and the teacher’s desk is empty.'), said: V('', ''),
    oops: { 点名: ['rcrollcall', V('点名 là điểm danh. Có mỗi một mình, lại không có thầy!', '点名 is calling the roll. There is only one of him, and no teacher!')], 入学: ['rcenroll', V('入学 là vào trường. Cậu ấy đang học ở nhà cơ!', '入学 is to enrol at a school. He is studying at home!')] } },
];

/** The four notebooks: which one goes under the reel. They change places between two askings. */
type Book = 'preview' | 'evening' | 'self' | 'know';
const STACK: { need: Book; row: readonly Book[]; key: string; words: string[]; meant: Both; next: Both }[] = [
  { need: 'preview', row: ['know', 'preview', 'evening', 'self'], key: 'rv_s74_to_preview', words: ['预习'], meant: V('请把预习的本子放在下面: vở XEM BÀI TRƯỚC.', '请把预习的本子放在下面: the notebook for PREPARING.'), next: V('Cuộn băng quay một đoạn rồi dừng. Đặt cuốn tiếp theo.', 'The reel turns a little and stops. Now the next book.') },
  { need: 'evening', row: ['self', 'preview', 'know', 'evening'], key: 'rv_s74_to_evening', words: ['自习'], meant: V('请把自习的本子放在下面: vở TỰ HỌC TRÊN LỚP.', '请把自习的本子放在下面: the notebook for STUDY PERIODS.'), next: V('Lại quay thêm một đoạn! Cuốn nữa.', 'It turns a little further! Another book.') },
  { need: 'self', row: ['self', 'evening', 'preview', 'know'], key: 'rv_s74_to_self', words: ['自学'], meant: V('请把自学的本子放在下面: vở TỰ MÌNH HỌC.', '请把自学的本子放在下面: the SELF-STUDY notebook.'), next: V('Băng rít lên, sắp ra tiếng rồi. Cuốn cuối.', 'The tape whirrs, nearly there. The last one.') },
  { need: 'know', row: ['preview', 'evening', 'know', 'self'], key: 'rv_s74_to_know', words: ['知识'], meant: V('请把写知识的本子放在下面: vở ghi KIẾN THỨC.', '请把写知识的本子放在下面: the notebook marked KNOWLEDGE.'), next: V('', '') },
];
const IS_BOOK: Record<Book, Both> = {
  preview: V('Cuốn này vẽ đồng hồ trước giờ học.', 'This book has a clock before the lesson.'), evening: V('Cuốn này vẽ bàn học dưới trăng.', 'This book has a desk under the moon.'),
  self: V('Cuốn này vẽ người học một mình, không thầy.', 'This book has somebody who studies with no teacher.'), know: V('Cuốn này vẽ bóng đèn trên chồng sách.', 'This book has a light bulb over a book.'),
};
let turnS = 0;
const layBooks = (): void => { clearCloth(); show('rctape', 0, -3.2, .9); STACK[turnS].row.forEach((b, i) => show(`rcbook${b}`, WHERE[i], -.7, .92)); };
const notebooks = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['预习', '自习', '自学', '知识'], from: [2.8, 4.8], folk: [], next: 'rv_s74c_compare', watch: FOUR, enter: () => { turnS = 0; layBooks(); }, calm: layBooks,
    spots: Object.fromEntries(WHERE.map((x, i) => [String(i), { x, z: 1.1, y: 3.4, button: V('Đặt cuốn này', 'Put this one') }])),
    say: V('Cuộn băng chỉ chạy khi đúng cuốn vở nằm bên dưới. Nghe thầy dặn cuốn nào!', 'The reel only turns when the right notebook lies under it. Listen for the one the teacher asks for!'),
    after: () => V('Bốn cuốn đã đúng chỗ. Cuộn băng thứ hai tự quay!', 'All four were right. A second reel starts to turn by itself!'),
    rounds: () => STACK.map((d, i): Heard => ({
      line: hears(d.key, d.key + '_not'), need: String(d.row.indexOf(d.need)), words: d.words, next: d.next, win: () => { clearCloth(); show('rctape', 0, -1.9, 1.05); show(`rcbook${d.need}`, 0, -.7, .7); burst(0, 1.6, -1.2, 30, GOLD); sfx.good(); turnS = Math.min(i + 1, STACK.length - 1); },
      wrong: id => { const m = both(IS_BOOK[d.row[Number(id)]], d.meant); return V(`${m.vi} Băng vẫn đứng im. Nghe lại nhé.`, `${m.en} The reel stays still. Listen again.`); },
    })),
  });
  return readable(Object.assign(slip(s, t => { const i = Number(t.id); spread.delete(`rcbook${STACK[turnS].row[i]}`); show('gbbow', WHERE[i], -.7, .92); burst(WHERE[i], 1.6, -.4, 26, GREY); }, layBooks, () => turnS), { label: V('Nghe rồi đặt đúng cuốn vở', 'Listen and place the notebook'), name: () => TEACHER }));
};

/** The second recording over the register, line by line: one line is not the same. It asks for no word, so it counts for none. */
const ROWS = [['a', -4.2], ['b', -1.4], ['c', 1.4], ['d', 4.2]] as const;
const compare: Step = {
  who: 'villager', name: () => KEEPER, label: V('Tìm chỗ sổ ghi khác băng', 'Find where the register differs'), next: 'rv_s74c_pig', apart: true, max: 4, watch: () => FOUR,
  say: V('Chữ xanh ở trên là lời trên cuộn băng thứ hai. Chữ đỏ ở dưới là trang sổ. Chỗ nào không giống nhau?', 'The blue writing on top is what the second tape says. The red below is the page of the register. Which one is not the same?'),
  after: V('Băng nói bạn ấy có ở đó, mà sổ ghi là vắng. Vậy phải hỏi xem ai đã ghi, và nghe thấy gì.', 'The tape says the child was there, and the book says away. So ask who wrote it, and what they heard.'),
  enter: () => { clearCloth(); clearProps(); for (const [k, x] of ROWS) show(`rcrow${k}`, x, -.7, .92); place(2.8, 4.8); },
  go: (): Target[] => ROWS.map(([k, x]): Target => ({ x, z: 1.1, reach: 1.3, y: 3.4, id: k, button: V('Chỗ này', 'This one'), ...k === 'c'
    ? { act: () => { clearCloth(); show('rctwo', 0, -1.9, 1.1); keeper(-3.4, -1.3, { r: .4, mood: 'cheer' }); teacher(3.4, -1.3, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, [0xe0523a, 0xffffff, 0xf2c14e]); solved(lineOf('rv_s74_differ')); } }
    : { no: V('Hai dòng này giống hệt nhau, băng sao thì sổ vậy. Tìm chỗ xanh một đằng, đỏ một nẻo!', 'These two are just the same: the book says what the tape says. Look for where blue and red don’t agree!') } })),
};

const THREE: Record<string, Step> = {
  rv_s74c_intro: room(halves(tell({
    who: 'villager', name: () => TEACHER, line: () => 'rv_s74_ready', next: 'rv_s74c_teach1', watch: ROOM,
    enter: () => { fresh(); show('rctape', -2.6, -3.8, .95); teacher(-.1, -2.6, { r: -.2, mood: 'wave' }); pupil(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Trong tủ có mấy cuốn vở cũ: xem bài trước, tự học trên lớp, tự mình học. Đặt đúng cuốn dưới cuộn băng thì băng mới chạy tiếp. “上课以前，先看看本子。”', 'There are old notebooks in the cupboard: for preparing, for study periods, for teaching oneself. The tape only plays on when the right one lies under the reel. “上课以前，先看看本子。”'),
  }))),
  rv_s74c_teach1: room(teach({
    who: 'sandy', next: 'rv_s74c_signs',
    list: [
      { ch: '预', word: '预习', only: PARTS.预, say: V('予 ở bên trái. Viết 页 cái đầu: 预, nghĩ trước. 预 + 习: XEM BÀI TRƯỚC!', '予 is on the left. Write 页, a head: 预, beforehand. 预 + 习: to PREPARE!'), does: alone('rcpreview') },
      { ch: '自', word: '自习', say: V('Người ta chỉ vào mũi mình: 自, bản thân. 自 + 习: TỰ HỌC TRÊN LỚP!', 'People point to their nose to say “me”: 自, oneself. 自 + 习: a STUDY PERIOD on your own!'), does: alone('rcevening') },
      { ch: '学', word: '自学', only: PARTS.学, say: V('Phần trên có sẵn. Viết 子 đứa trẻ ở dưới: 学, học. 自 + 学: TỰ MÌNH HỌC!', 'The top is there. Write 子, a child, below: 学, to learn. 自 + 学: to TEACH ONESELF!'), does: alone('rcselftaught') },
    ],
    after: V('预习 là trước giờ, 自习 là giờ tự ngồi học, 自学 là không cần thầy!', '预习 comes before the lesson, 自习 is time to work by yourself, and 自学 needs no teacher!'),
  })),
  rv_s74c_signs: room(impostor({
    who: 'sandy', words: ['预习', '自习', '自学', '工资', '加班', '粗心'], next: 'rv_s74c_hear1',
    say: V('Ba loại vở, mỗi lượt có một cuốn dán nhầm nhãn. Cuốn nào?', 'Three kinds of notebook, and each time one has the wrong label. Which one?'),
    after: V('Vở đúng nhãn rồi. Giờ nghe nhé!', 'The notebooks are labelled right. Now listen!'),
    rounds: [
      { said: V('Đúng! Mở bài trước giờ học là 预习. Thêm lượt nữa.', 'Right! Opening the text before class is 预习. Once more.'), stands: [
        { hz: '自习', under: thing('rcevening', .9), no: V('Tối ngồi học trong lớp: 自习 đúng rồi.', 'Working in the classroom at night: 自习 is right.'), words: ['自习'] },
        { hz: '自学', under: thing('rcselftaught', .9), no: V('Không thầy mà vẫn học: 自学 đúng rồi.', 'Learning with no teacher: 自学 is right.'), words: ['自学'] },
        { hz: '加班', under: thing('rcpreview', .9), lies: true, truth: '预习', words: ['加班', '预习'] },
      ] },
      { said: V('Đúng! Ngồi lại lớp tự làm bài là 自习. Lượt cuối.', 'Right! Staying to work by yourself is 自习. Last one.'), stands: [
        { hz: '预习', under: thing('rcpreview', .9), no: V('Chuông chưa reo đã mở bài: 预习 đúng rồi.', 'The book is open before the bell: 预习 is right.'), words: ['预习'] },
        { hz: '粗心', under: thing('rcevening', .9), lies: true, truth: '自习', words: ['粗心', '自习'] },
        { hz: '自学', under: thing('rcselftaught', .9), no: V('Bàn thầy gạch chéo: 自学 đúng rồi.', 'The teacher is crossed out: 自学 is right.'), words: ['自学'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '工资', under: thing('rcselftaught', .9), lies: true, truth: '自学', words: ['工资', '自学'] },
        { hz: '预习', under: thing('rcpreview', .9), no: V('Đọc trước bài khóa: 预习 đúng rồi.', 'Reading the text ahead: 预习 is right.'), words: ['预习'] },
        { hz: '自习', under: thing('rcevening', .9), no: V('Hai tiếng tự học buổi tối: 自习 đúng rồi.', 'Two hours of work in the evening: 自习 is right.'), words: ['自习'] },
      ] },
    ],
  })),
  rv_s74c_hear1: room(heard(TEACHER, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s74c_ink1', name: () => TEACHER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Thầy giáo cũ kể học trò ngày xưa học ra sao. Nghe rồi tới đúng hình!', 'The old teacher tells how his pupils used to study. Listen, and go to the right picture!'),
    after: V('Ba cách học, bạn phân biệt được cả!', 'Three ways of studying, and you can tell them apart!'),
  }))),
  rv_s74c_ink1: room(mend({
    who: 'tripitaka', words: ['预习', '自习', '自学'], trace: true, hide: true, next: 'rv_s74c_teach2',
    get only() { return { 预: PARTS.预, 学: PARTS.学 }; },
    holes: [
      { hz: '预习', at: 0, caption: V('xem bài trước', 'to prepare'), line: '预习' },
      { hz: '自习', at: 1, caption: V('tự học trên lớp', 'a study period'), line: '自习' },
      { hz: '自学', at: 0, caption: V('tự mình học', 'to teach oneself'), line: '自学' },
    ],
    say: i => [V('Gáy vở mòn mất chữ! “XEM BÀI TRƯỚC”: chữ đầu, 预.', 'The spines are worn! “To PREPARE”: the first character, 预.'), V('“TỰ HỌC TRÊN LỚP”: chữ cuối, 习.', '“A STUDY PERIOD”: the last character, 习.'), V('“TỰ MÌNH HỌC”: chữ đầu, 自.', '“To TEACH ONESELF”: the first character, 自.')][i],
    after: V('Gáy vở mới tinh. Giờ xem trong vở viết gì!', 'The spines are as new. Now for what is inside!'),
  })),
  rv_s74c_teach2: room(teach({
    who: 'tripitaka', next: 'rv_s74c_read',
    list: [
      { ch: '基', word: '基础', only: PARTS.基, say: V('其 ở trên. Viết 土 đất ở dưới: 基, nền móng. 基 + 础: NỀN TẢNG!', '其 is on top. Write 土, earth, below: 基, a base. 基 + 础: a FOUNDATION!'), does: alone('rcpinyin') },
      { ch: '本', word: '基本', say: V('Cây 木 thêm một vạch ở gốc: 本, cái gốc. 基 + 本: CƠ BẢN!', 'A tree, 木, with a mark at the root: 本, the root. 基 + 本: BASIC!'), does: alone('rcfacts') },
      { ch: '识', word: '知识', say: V('讠 lời nói và 只: 识, nhận biết. 知 + 识: KIẾN THỨC!', '讠, words, and 只: 识, to recognise. 知 + 识: KNOWLEDGE!'), does: alone('rcbooks') },
    ],
    after: V('基础 vững thì 知识 mới đứng được!', 'On a good 基础, 知识 can stand!'),
  })),
  rv_s74c_read: room(readTo({
    who: 'sandy', name: V('Dòng ghi trong vở', 'Lines in the notebooks'), label: GO, button: HERE, words: ['基础', '基本', '知识'], row: BASIS, next: 'rv_s74c_hear2',
    say: V('Trang đầu cuốn vở có ba dòng. Đọc từng dòng: nó nói về hình nào?', 'There are three lines on the first page. Read each one: which picture is it about?'),
    after: V('Chữ viết tay nắn nót quá!', 'Such careful handwriting!'),
    notices: [
      { line: 'rv_s74_facts', words: ['基本'], need: 'facts', meant: LINE_C.facts, said: V('Đúng: những điều cơ bản đã nắm! Dòng tiếp theo.', 'Right: the basic facts are ticked off! Next line.') },
      { line: 'rv_s74_books', words: ['知识'], need: 'books', meant: LINE_C.books, said: V('Đúng: đọc sách thì sáng dạ! Còn một dòng.', 'Right: reading lights you up! One left.') },
      { line: 'rv_s74_pinyin', words: ['基础'], need: 'pinyin', meant: LINE_C.pinyin, said: V('', '') },
    ],
  })),
  rv_s74c_hear2: room(heard(KEEPER, hearFour({
    row: BASIS, calls: BASIS_CALLS, next: 'rv_s74c_say', name: () => KEEPER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác giữ hồ sơ đọc nốt mấy trang. Nghe rồi tới đúng hình!', 'The archivist reads the last pages. Listen, and go to the right picture!'),
    after: V('Bác gật gù: học có gốc có ngọn!', 'The archivist nods: now that is learning from the root up!'),
  }))),
  rv_s74c_say: room(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['上课', '我们', '要', '预习', '课文', '多', '读书', '可以', '知识', '他', '工作', '一直', '自学', '中文'], whole: true, next: 'rv_s74c_ink2',
    after: V('Ba cuốn vở, ba lời dặn. Chép lại nào!', 'Three notebooks, three lessons. Copy them down!'), rounds: ASKS_C,
  }))),
  rv_s74c_ink2: room(mend({
    who: 'tripitaka', words: ['基础', '基本', '知识', '预习'], hide: true, next: 'rv_s74c_pages',
    get only() { return { 基: PARTS.基, 预: PARTS.预 }; },
    holes: [
      { hz: '基础', at: 0, caption: V('nền tảng', 'a foundation'), line: '基础' },
      { hz: '基本', at: 1, caption: V('cơ bản', 'basic'), line: '基本' },
      { hz: '知识', at: 0, caption: V('kiến thức', 'knowledge'), line: '知识' },
      { hz: '预习', at: 1, caption: V('xem bài trước', 'to prepare'), line: '预习' },
    ],
    say: i => [V('Chép vào vở mới từ trí nhớ! “NỀN TẢNG”: chữ đầu, 基.', 'Copy into a new notebook from memory! “A FOUNDATION”: the first character, 基.'), V('“CƠ BẢN”: chữ cuối, 本.', '“BASIC”: the last character, 本.'), V('“KIẾN THỨC”: chữ đầu, 知.', '“KNOWLEDGE”: the first character, 知.'), V('“XEM BÀI TRƯỚC”: chữ cuối, 习.', '“To PREPARE”: the last character, 习.')][i],
    after: V('Vở mới đẹp ghê. Còn mấy trang cũ bị mất chữ.', 'A fine new notebook. A few old pages still have gaps.'),
  })),
  rv_s74c_pages: room(finishing(PAGES_C, {
    who: 'sandy', name: () => V('Những trang vở cũ', 'Old pages'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['预习', '基础', '知识', '自学'], next: 'rv_s74c_notebooks', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Trang nào cũng đủ chữ. Giờ đặt vở dưới cuộn băng!', 'Every page is whole. Now for the reel!'),
  })),
  rv_s74c_notebooks: room(notebooks()),
  rv_s74c_compare: room(compare),
  rv_s74c_pig: room(readable(lies({
    words: ['预习', '自习', '自学', '知识'], next: 'rv_s74c_film',
    say: V('Bát Giới đoán trong mỗi cuốn vở viết gì. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy guesses what each notebook says. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo hắn đã 自学 xong môn ăn cơm. Không ai cãi được.', 'Pigsy says he has 自学 the art of eating. Nobody can argue with that.'),
    rounds: [
      { line: lineOf('rv_s74_preview'), honest: true, words: ['预习'], no: V('Đồng hồ chưa tới giờ, sách đã mở: 预习课文 nói đúng!', 'Before the hour, with the book open: 预习课文 is true!'), scene: () => show('rcpreview', 1.4, .1, .95) },
      { line: lineOf('rv_s74_selftaught'), honest: true, words: ['自学'], no: V('Không có thầy, một mình học chữ Hán: 自学中文 nói đúng!', 'No teacher, and Chinese to learn: 自学中文 is true!'), scene: () => show('rcselftaught', 1.4, .1, .95) },
      { line: lineOf('rv_s74_evening'), honest: false, words: ['自习'], no: V('Người này học một mình ở nhà, đâu phải 在教室里自习!', 'This one studies alone at home, and not 在教室里自习!'), scene: () => show('rcselftaught', 1.4, .1, .95) },
      { line: lineOf('rv_s74_books'), honest: false, words: ['知识'], no: V('Đây là gạch móng nhà ghi pinyin, đâu phải chồng sách!', 'Those are foundation bricks with pinyin on them, not a pile of books!'), scene: () => show('rcpinyin', 1.4, .1, .95) },
    ],
  }))),
  rv_s74c_film: room(halves(tell({
    who: 'villager', name: () => V('Giọng trên cuộn băng thứ hai', 'The voice on the second tape'), line: () => 'rv_s74_here', next: 'rv_s74c_end', watch: ROOM,
    enter: () => { fresh(); show('rctape', -2.6, -3.8, .95); show('rclist', 2.6, -3.8, .95); teacher(-.6, -2.6, { r: .2 }); keeper(1, -2.6, { r: -.2 }); place(4.9, .7); },
    text: () => V('Sau tiếng “到…” đứt ngang còn cả một câu: “老师，我在呢！” Bạn ấy đáp theo cách nói của làng mình. Người ghi sổ nghe ra một từ khác, rồi gạch mất cái tên.', 'After the broken-off “到…” comes a whole sentence: “老师，我在呢！” The child answered in the village’s own way. The clerk heard a different word, and struck the name out.'),
  }))),
  rv_s74c_end: room({
    who: 'wukong', read: true, apart: true, next: 'rv_s75a_intro', watch: () => ROOM, card: () => wonCard(REGISTER_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s74a_intro') }],
    enter: () => { show('rctape', -2.6, -3.8, .95); keeper(-.1, -2.7, { r: .1, mood: 'cheer' }); teacher(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...REGISTER_C); sfx.win(); later(.6, () => say(lineOf('rv_s74_was'))); },
    say: V('她在，她一直在: bạn ấy đã ở đó suốt! Thầy giáo cũ hỏi: hai cách nói ấy khác nhau thế nào? Chơi lại chặng này, hay nghỉ ở đây?', '她在，她一直在: the child was there all along! The old teacher asks: how do the two ways of saying it differ? Play this stage again, or rest here?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s74a_intro'], [TWO, 'rv_s74b_intro'], [THREE, 'rv_s74c_intro']] as const) onMeadow(steps, from, V('Tiếng đáp sau chuông', 'The child after the bell'));
