// The exam nobody failed (design/stage-76-plan.md): Stage 76, the twenty-third of Land 4 (HSK 4).
// Chapter 76A reads the pages of an old exam file and puts each mark on its own page, chapter 76B tells a midterm from a final and praise from blame, and finds the scholarship decision, and chapter 76C tells the exam from the post and writes the award word on the right certificate.
// The exam succeeded. What failed was the letter that should have told her so.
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
export const EXAM_A = ['高考', '报考', '报名', '考生', '笔试', '试题', '分数'];
export const EXAM_B = ['期中', '期末', '奖学金', '紧张', '压力', '批评', '表扬'];
export const EXAM_C = ['表现', '成功', '失败', '获得', '取得', '优秀'];

type Both = ReturnType<typeof V>;
const RUI = V('Tiểu Thụy', 'Xiaorui'), MASTER = V('Thầy giám khảo cũ', 'The old examiner');

/** In the old classroom, by day, with nobody outside the window. */
const inside = (s: Step): Step => { const { enter } = s; return at('class')(Object.assign(s, { enter: () => { hour(.3); scenery.pupil = 4; enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const rui: Put = (x, z, more = {}) => put('graduate', x, z, more), master: Put = (x, z, more = {}) => put('examiner', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: somebody is glad when it is right, and Pigsy goes back to the queue when it is not. */
const acts = (glad: Put, turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) glad(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(right ? good[turn()] : 'xaqueue', 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
const WHERE = [-4.2, -1.4, 1.4, 4.2] as const;

/** Four boards that change places between the rounds: what is heard names one of them. */
const boards = <K extends string>(o: { rounds: readonly { row: readonly K[]; need: K; who: Both; key: string; words: string[]; meant: Both; next: Both }[]; prop: (k: K) => Thing; is: Record<K, Both>; say: Both; after: Both; label: Both; button: Both; words: string[]; next: string }): Step => {
  let turn = 0;
  const lay = (): void => { clearCloth(); o.rounds[turn].row.forEach((k, i) => show(o.prop(k), WHERE[i], -.7, .92)); };
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: o.words, from: [2.8, 4.8], folk: [], next: o.next, watch: FOUR, enter: () => { turn = 0; lay(); }, calm: lay,
    spots: Object.fromEntries(WHERE.map((x, i) => [String(i), { x, z: 1.1, y: 3.4, button: o.button }])),
    say: o.say, after: () => o.after,
    rounds: () => o.rounds.map((d, i): Heard => ({
      line: hears(d.key, d.key + '_not'), need: String(d.row.indexOf(d.need)), words: d.words, next: d.next, win: () => { burst(WHERE[d.row.indexOf(d.need)], 1.6, -.4, 30, [0xffc23a, 0xfff1cf, 0xff8a2a]); sfx.good(); turn = Math.min(i + 1, o.rounds.length - 1); },
      wrong: id => { const m = both(o.is[d.row[Number(id)]], d.meant); return V(`${m.vi} Nghe lại nhé.`, `${m.en} Listen again.`); },
    })),
  });
  return readable(Object.assign(slip(s, t => { const i = Number(t.id); spread.delete(o.prop(o.rounds[turn].row[i])); show('xaqueue', WHERE[i], -.7, .92); burst(WHERE[i], 1.6, -.4, 26, [0x8f8aa8, 0xffffff]); }, lay, () => turn), { label: o.label, name: () => o.rounds[turn].who }));
};

/** Four papers, one of which is the one meant. It asks for no word, so it counts for none. */
const found = (o: { name: Both; label: Both; button: Both; say: Both; after: Both; next: string; line: string; items: readonly (readonly [string, Thing])[]; want: string; no: Both; win: Thing }): Step => ({
  who: 'villager', name: () => o.name, label: o.label, next: o.next, apart: true, max: 4, watch: () => FOUR, say: o.say, after: o.after,
  enter: () => { clearCloth(); clearProps(); o.items.forEach(([, what], i) => show(what, WHERE[i], -.7, .92)); place(2.8, 4.8); },
  go: (): Target[] => o.items.map(([id], i): Target => ({ x: WHERE[i], z: 1.1, reach: 1.3, y: 3.4, id, button: o.button, ...id === o.want
    ? { act: () => { clearCloth(); show(o.win, 0, -1.9, 1.1); rui(-3.4, -1.3, { r: .4, mood: 'cheer' }); master(3.4, -1.3, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, [0xf2c14e, 0xffffff, 0x2f78c4]); solved(lineOf(o.line)); } }
    : { no: o.no } })),
});

// ---- Chapter 76A: Read the heading -------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  gaokao: one(0, 'xagaokao', 'Băng rôn 高考 trên cổng, một người ngồi làm bài: 准备高考.', 'A banner that says 高考 and somebody at a desk: 准备高考.', .9),
  apply: one(1, 'xaapply', 'Phiếu 报考表 có chữ 北京大学: 报考大学.', 'A form that says 报考表 with 北京大学 on it: 报考大学.', .9),
  signup: one(2, 'xasignup', 'Tờ 汉语比赛 và người đang xếp vào: 报名参加比赛.', 'A sheet for the 汉语比赛 and people joining: 报名参加比赛.', .9),
  crowd: one(3, 'xacrowd', 'Mười người ngồi ở mười chiếc bàn: 考生很多.', 'Ten people at ten desks: 考生很多.', .9),
};
const LINE_A = {
  gaokao: V('他每天都在认真准备高考: đang ôn THI ĐẠI HỌC.', '他每天都在认真准备高考: preparing for the college ENTRANCE EXAM.'),
  apply: V('妹妹想报考北京的大学: muốn ĐĂNG KÝ DỰ THI.', '妹妹想报考北京的大学: she wants to APPLY to take the exam.'),
  signup: V('我想报名参加汉语比赛: muốn GHI DANH.', '我想报名参加汉语比赛: I want to SIGN UP.'),
  crowd: V('今年参加考试的考生很多: nhiều THÍ SINH.', '今年参加考试的考生很多: many CANDIDATES.'),
  written: V('通过笔试后还要参加面试: qua THI VIẾT rồi mới phỏng vấn.', '通过笔试后还要参加面试: an interview comes after the WRITTEN EXAM.'),
  questions: V('今年的数学试题不太难: ĐỀ THI toán không khó.', '今年的数学试题不太难: the maths QUESTIONS are not very hard.'),
  score: V('她这次考试的分数很高: ĐIỂM của cô ấy rất cao.', '她这次考试的分数很高: her SCORE is very high.'),
};
const CALLS_A: Call[] = [
  { need: 'signup', words: ['报名'], short: 'rv_s76_signup', full: 'rv_s76_signup_not', meant: LINE_A.signup },
  { need: 'gaokao', words: ['高考'], short: 'rv_s76_gaokao', full: 'rv_s76_gaokao_not', meant: LINE_A.gaokao },
  { need: 'crowd', words: ['考生'], short: 'rv_s76_crowd', full: 'rv_s76_crowd_not', meant: LINE_A.crowd },
  { need: 'apply', words: ['报考'], short: 'rv_s76_apply', full: 'rv_s76_apply_not', meant: LINE_A.apply },
];
const PAPERS: Row = {
  written: one(0, 'xawritten', 'Bài thi viết rồi mới tới cửa phỏng vấn: 笔试.', 'A written paper, and then the interview door: 笔试.', .9),
  spare: spare(1),
  questions: one(2, 'xaquestions', 'Tờ đề toán đầy phép tính: 数学试题.', 'A maths paper full of sums: 数学试题.', .9),
  score: one(3, 'xascore', 'Tờ điểm ghi 96, mũi tên đi lên: 分数很高.', 'A score sheet that says 96, with an arrow up: 分数很高.', .9),
};
const PAPER_CALLS: Call[] = [
  { need: 'score', words: ['分数'], short: 'rv_s76_score', full: 'rv_s76_score_not', meant: LINE_A.score },
  { need: 'written', words: ['笔试'], short: 'rv_s76_written', full: 'rv_s76_written_not', meant: LINE_A.written },
  { need: 'questions', words: ['试题'], short: 'rv_s76_questions', full: 'rv_s76_questions_not', meant: LINE_A.questions },
];

let turnA = 0;
const askA = (): void => { rui(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['xasignup', 'xacrowd', 'xascore'] as const)[turnA] ?? 'xascore', 3.6, -.3, .7); };
const doA = acts(rui, () => turnA, ['xasignup', 'xaquestions', 'xascore']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['我想', '我不想'], ['报名参加', '睡觉参加'], ['考试', '聚餐']], want: ['我想', '报名参加', '考试'], about: ['我', '报名', '考试'], line: lineOf('rv_s76_ask_signup'), does: actA,
    say: V('Bát Giới cầm nhầm quầy. Dạy hắn nói: TÔI MUỐN ĐĂNG KÝ THAM GIA KỲ THI.', 'Pigsy stands at the wrong counter. Teach him to say: I WANT TO SIGN UP FOR THE EXAM.'), said: V('Quầy đăng ký đóng dấu cái cộp. Tờ tiếp theo: đề thi.', 'The counter stamps the form. Next: the exam paper.'),
    gag: got => told(got.join(''), `${{ 我想: 'Tôi muốn', 我不想: 'Tôi không muốn' }[got[0]]} ${{ 报名参加: 'đăng ký tham gia', 睡觉参加: 'ngủ tham gia' }[got[1]]} ${{ 考试: 'kỳ thi', 聚餐: 'bữa liên hoan' }[got[2]]}.`, `${{ 我想: 'I want', 我不想: 'I don’t want' }[got[0]]} to ${{ 报名参加: 'sign up for', 睡觉参加: 'sleep through' }[got[1]]} the ${{ 考试: 'exam', 聚餐: 'dinner' }[got[2]]}.`, [
      V('Bát Giới bị mời ra cửa cho nhanh. TÔI MUỐN là 我想.', 'Pigsy is shown the door at once. I WANT is 我想.'), V('Bát Giới ngáy giữa phòng đăng ký. ĐĂNG KÝ là 报名.', 'Pigsy snores in the middle of the office. To SIGN UP is 报名.'), V('Bát Giới mang đũa tới quầy. KỲ THI là 考试.', 'Pigsy brings his chopsticks to the counter. The EXAM is 考试.')], got, ['我想', '报名参加', '考试']) },
  { slots: [['考生', '椅子'], ['看试题', '吃试题'], ['很认真', '很好吃']], want: ['考生', '看试题', '很认真'], about: ['考生', '看', '认真'], line: lineOf('rv_s76_ask_crowd'), does: actA,
    say: V('Ghi lời cho bức ảnh phòng thi: THÍ SINH ĐỌC ĐỀ THI RẤT CHĂM CHÚ.', 'Write the caption for the photo of the hall: THE CANDIDATES READ THE QUESTIONS VERY CAREFULLY.'), said: V('Ảnh đã đúng chú thích. Giờ tới tờ điểm.', 'The photo has its caption. Now the score sheet.'),
    gag: got => told(got.join(''), `${{ 考生: 'Thí sinh', 椅子: 'Cái ghế' }[got[0]]} ${{ 看试题: 'đọc đề thi', 吃试题: 'ăn đề thi' }[got[1]]} ${{ 很认真: 'rất chăm chú', 很好吃: 'thấy rất ngon' }[got[2]]}.`, `${{ 考生: 'The candidates', 椅子: 'The chair' }[got[0]]} ${{ 看试题: 'read the questions', 吃试题: 'eat the questions' }[got[1]]} ${{ 很认真: 'very carefully', 很好吃: 'and find them tasty' }[got[2]]}.`, [
      V('Cả phòng thi nhìn cái ghế chăm chú đọc bài. THÍ SINH là 考生.', 'The whole hall watches a chair study the paper. A CANDIDATE is 考生.'), V('Thầy giám khảo giật lại tờ đề đang bị gặm. ĐỌC là 看.', 'The examiner pulls the paper out of a mouth. To READ is 看.'), V('Bát Giới xin thêm một tờ đề chấm tương. CHĂM CHÚ là 认真.', 'Pigsy asks for another paper with sauce. CAREFUL is 认真.')], got, ['考生', '看试题', '很认真']) },
  { slots: [['我想看看', '我想吃掉'], ['她的', '包子的'], ['笔试分数', '笔试雨伞']], want: ['我想看看', '她的', '笔试分数'], about: ['看', '她', '分数'], line: lineOf('rv_s76_ask_score'), does: actA,
    say: V('Hỏi thủ thư: TÔI MUỐN XEM ĐIỂM THI VIẾT CỦA CÔ ẤY.', 'Ask the archivist: I WANT TO SEE HER WRITTEN EXAM SCORE.'),
    gag: got => told(got.join(''), `${{ 我想看看: 'Tôi muốn xem', 我想吃掉: 'Tôi muốn ăn hết' }[got[0]]} ${{ 笔试分数: 'điểm thi viết', 笔试雨伞: 'cái ô đi thi' }[got[2]]} của ${{ 她的: 'cô ấy', 包子的: 'cái bánh bao' }[got[1]]}.`, `${{ 我想看看: 'I want to see', 我想吃掉: 'I want to eat' }[got[0]]} ${{ 她的: 'her', 包子的: 'the bun’s' }[got[1]]} ${{ 笔试分数: 'written exam score', 笔试雨伞: 'exam umbrella' }[got[2]]}.`, [
      V('Thủ thư ôm chặt cả tủ hồ sơ. TÔI MUỐN XEM là 我想看看.', 'The archivist hugs the whole cabinet. I WANT TO SEE is 我想看看.'), V('Tìm trong tủ chẳng thấy bánh bao nào đi thi cả. CỦA CÔ ẤY là 她的.', 'No bun in the cabinet ever sat an exam. HER is 她的.'), V('Thủ thư mở ô ra giữa phòng. ĐIỂM là 分数.', 'The archivist opens an umbrella indoors. The SCORE is 分数.')], got, ['我想看看', '她的', '笔试分数']) },
];

type Page = 'reg' | 'app' | 'wri' | 'sco';
const PAGES: Spot<Page>[] = [
  { k: 'wri', x: -4.2, open: 'xaqwri', full: 'xalwri', is: V('Trang này ghi 笔试, có cây bút.', 'This page says 笔试, with a pen.') },
  { k: 'reg', x: -1.4, open: 'xaqreg', full: 'xalreg', is: V('Trang này ghi 报名表, có chỗ dán ảnh.', 'This page says 报名表, with a place for a face.') },
  { k: 'sco', x: 1.4, open: 'xaqsco', full: 'xalsco', is: V('Trang này ghi 分数, có con số to.', 'This page says 分数, with a big number.') },
  { k: 'app', x: 4.2, open: 'xaqapp', full: 'xalapp', is: V('Trang này ghi 报考表, có chữ 大学.', 'This page says 报考表, with 大学 on it.') },
];
const MARKS: Told<Page>[] = [
  { need: 'app', key: 'rv_s76_to_app', words: ['报考'], meant: V('请给我看看她的报考表: phiếu DỰ THI.', '请给我看看她的报考表: the APPLICATION to take the exam.'), said: V('Đúng: đơn dự thi vào đại học! Trang tiếp theo.', 'Right: her application to the university! Next page.') },
  { need: 'wri', key: 'rv_s76_to_wri', words: ['笔试'], meant: V('请把笔试的那一张给我: tờ THI VIẾT.', '请把笔试的那一张给我: the WRITTEN exam.'), said: V('Đúng: bài thi viết đã làm kín! Còn hai trang.', 'Right: the written paper, filled to the edges! Two to go.') },
  { need: 'reg', key: 'rv_s76_to_reg', words: ['报名'], meant: V('请在报名表上写名字: phiếu ĐĂNG KÝ.', '请在报名表上写名字: the REGISTRATION form.'), said: V('Đúng: tên con bé viết nắn nót ở đây! Trang cuối.', 'Right: her name, carefully written! Last page.') },
  { need: 'sco', key: 'rv_s76_to_sco', words: ['分数'], meant: V('请把分数写在这一张上: tờ ĐIỂM.', '请把分数写在这一张上: the SCORE sheet.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s76a_intro: inside(halves(tell({
    who: 'villager', name: () => MASTER, line: () => 'rv_s76_form', next: 'rv_s76a_teach1', watch: ROOM,
    enter: () => { fresh(); show('xaform', -2.6, -3.8, .95); master(.2, -2.6, { r: -.2, mood: 'wave' }); rui(1.8, -2.5, { r: -.4 }); place(4.9, .7); },
    text: () => V('Trong tủ hồ sơ có tờ phiếu đóng dấu 不成功, ghi tên Tiểu Thụy. Ai cũng tưởng em ấy trượt. Nhưng thầy giám khảo cũ lại chau mày: “这是她以前的考试报名表。”', 'In the cabinet lies a form stamped 不成功, with Xiaorui’s name on it. Everyone thinks she failed. But the old examiner frowns: “这是她以前的考试报名表。”'),
  }))),
  rv_s76a_teach1: inside(teach({
    who: 'sandy', next: 'rv_s76a_signs',
    list: [
      { ch: '考', word: '高考', say: V('耂 ở trên, 丂 ở dưới: 考, thi. 高 + 考: THI ĐẠI HỌC!', '耂 on top and 丂 below: 考, to test. 高 + 考: the college ENTRANCE EXAM!'), does: alone('xagaokao') },
      { ch: '报', word: '报考', only: PARTS.报, say: V('扌 bàn tay ở bên trái. Viết phần bên phải: 报, báo. 报 + 考: ĐĂNG KÝ DỰ THI!', '扌, a hand, is on the left. Write the right side: 报, to report. 报 + 考: to APPLY for an exam!'), does: alone('xaapply') },
      { ch: '名', word: '报名', only: PARTS.名, say: V('夕 ở trên, viết 口 ở dưới: 名, tên. 报 + 名: GHI DANH!', '夕 is on top. Write 口 below: 名, a name. 报 + 名: to SIGN UP!'), does: alone('xasignup') },
      { ch: '生', word: '考生', say: V('Một mầm cây mọc lên: 生. 考 + 生: THÍ SINH!', 'A sprout coming up: 生. 考 + 生: a CANDIDATE!'), does: alone('xacrowd') },
    ],
    after: V('报名 để tham gia, 报考 để thi vào một trường!', 'You 报名 to join in, and you 报考 to get into a school!'),
  })),
  rv_s76a_signs: inside(impostor({
    who: 'sandy', words: ['高考', '报考', '报名', '考生', '聚会', '红包', '干杯'], next: 'rv_s76a_hear1',
    say: V('Tủ hồ sơ dán đầy nhãn, mà mỗi lượt có một nhãn dán nhầm. Tấm nào?', 'The cabinet is covered in labels, and each time one of them is wrong. Which one?'),
    after: V('Nhãn đúng hết rồi. Giờ nghe thầy kể!', 'The labels are right. Now listen to the examiner!'),
    rounds: [
      { said: V('Đúng! Tấm băng rôn trên cổng là 高考. Thêm lượt nữa.', 'Right! The banner over the gate is 高考. Once more.'), stands: [
        { hz: '考生', under: thing('xacrowd', .9), no: V('Cả phòng đang thi: 考生 đúng rồi.', 'A hall of people sitting the exam: 考生 is right.'), words: ['考生'] },
        { hz: '聚会', under: thing('xagaokao', .9), lies: true, truth: '高考', words: ['聚会', '高考'] },
        { hz: '报名', under: thing('xasignup', .9), no: V('Người xếp vào cuộc thi: 报名 đúng rồi.', 'People joining the contest: 报名 is right.'), words: ['报名'] },
      ] },
      { said: V('Đúng! Ghi tên đi thi vào đại học là 报考. Thêm lượt.', 'Right! Applying to sit for a university is 报考. Once more.'), stands: [
        { hz: '红包', under: thing('xaapply', .9), lies: true, truth: '报考', words: ['红包', '报考'] },
        { hz: '高考', under: thing('xagaokao', .9), no: V('Cổng trường thi: 高考 đúng rồi.', 'The gate of the exam: 高考 is right.'), words: ['高考'] },
        { hz: '考生', under: thing('xacrowd', .9), no: V('Người đi thi: 考生 đúng rồi.', 'Those who sit the exam: 考生 is right.'), words: ['考生'] },
      ] },
      { said: V('Đúng! Xếp vào cuộc thi là 报名. Lượt nữa.', 'Right! Joining a contest is 报名. Again.'), stands: [
        { hz: '干杯', under: thing('xasignup', .9), lies: true, truth: '报名', words: ['干杯', '报名'] },
        { hz: '报考', under: thing('xaapply', .9), no: V('Phiếu vào đại học: 报考 đúng rồi.', 'The university form: 报考 is right.'), words: ['报考'] },
        { hz: '高考', under: thing('xagaokao', .9), no: V('Kỳ thi lớn: 高考 đúng rồi.', 'The big exam: 高考 is right.'), words: ['高考'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '聚会', under: thing('xacrowd', .9), lies: true, truth: '考生', words: ['聚会', '考生'] },
        { hz: '报名', under: thing('xasignup', .9), no: V('Đăng ký thi đấu: 报名 đúng rồi.', 'Signing up for a contest: 报名 is right.'), words: ['报名'] },
        { hz: '高考', under: thing('xagaokao', .9), no: V('Kỳ thi vào đại học: 高考 đúng rồi.', 'The college entrance exam: 高考 is right.'), words: ['高考'] },
      ] },
    ],
  })),
  rv_s76a_hear1: inside(heard(MASTER, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s76a_ink1', name: () => MASTER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Thầy giám khảo lật hồ sơ vừa kể chuyện phòng thi. Nghe rồi tới đúng hình!', 'The examiner turns the pages and talks about the exam hall. Listen, and go to the right picture!'),
    after: V('Bốn chuyện thi cử, bạn nghe ra cả bốn!', 'Four things about exams, and you heard them all!'),
  }))),
  rv_s76a_ink1: inside(mend({
    who: 'tripitaka', words: ['高考', '报考', '报名', '考生'], trace: true, hide: true, next: 'rv_s76a_teach2',
    get only() { return { 报: PARTS.报, 名: PARTS.名 }; },
    holes: [
      { hz: '高考', at: 1, caption: V('thi đại học', 'the entrance exam'), line: '高考' },
      { hz: '报考', at: 0, caption: V('đăng ký dự thi', 'to apply for an exam'), line: '报考' },
      { hz: '报名', at: 1, caption: V('ghi danh', 'to sign up'), line: '报名' },
      { hz: '考生', at: 1, caption: V('thí sinh', 'a candidate'), line: '考生' },
    ],
    say: i => [V('Mực đổ lên tiêu đề! “THI ĐẠI HỌC”: chữ cuối, 考.', 'Ink on the headings! “The ENTRANCE EXAM”: the last character, 考.'), V('“ĐĂNG KÝ DỰ THI”: chữ đầu, 报.', '“To APPLY”: the first character, 报.'), V('“GHI DANH”: chữ cuối, 名.', '“To SIGN UP”: the last character, 名.'), V('“THÍ SINH”: chữ cuối, 生.', '“A CANDIDATE”: the last character, 生.')][i],
    after: V('Tiêu đề đọc được rồi. Giờ xem tới các trang bên trong!', 'The headings can be read again. Now the pages inside!'),
  })),
  rv_s76a_teach2: inside(teach({
    who: 'tripitaka', next: 'rv_s76a_read',
    list: [
      { ch: '笔', word: '笔试', only: PARTS.笔, say: V('⺮ trúc ở trên. Viết 毛 lông ở dưới: 笔, bút. 笔 + 试: THI VIẾT!', '⺮, bamboo, is on top. Write 毛, hair, below: 笔, a brush. 笔 + 试: a WRITTEN exam!'), does: alone('xawritten') },
      { ch: '题', word: '试题', only: PARTS.题, say: V('是 ở trái. Viết 页 ở phải: 题, câu hỏi. 试 + 题: ĐỀ THI!', '是 is on the left. Write 页 on the right: 题, a question. 试 + 题: an EXAM QUESTION!'), does: alone('xaquestions') },
      { ch: '数', word: '分数', only: PARTS.数, say: V('娄 ở trái. Viết 攵 ở phải: 数, đếm. 分 + 数: ĐIỂM SỐ!', '娄 is on the left. Write 攵 on the right: 数, to count. 分 + 数: a SCORE!'), does: alone('xascore') },
    ],
    after: V('笔试 cho ra 试题, làm xong thì có 分数!', 'A 笔试 has 试题, and it gives you a 分数!'),
  })),
  rv_s76a_read: inside(readTo({
    who: 'sandy', name: V('Ghi chú kẹp trong hồ sơ', 'Notes clipped in the file'), label: GO, button: HERE, words: ['笔试', '试题', '分数'], row: PAPERS, next: 'rv_s76a_hear2',
    say: V('Có ba mẩu ghi chú kẹp trong hồ sơ. Đọc từng mẩu: nó nói về hình nào?', 'Three notes are clipped in the file. Read each one: which picture is it about?'),
    after: V('Hồ sơ dần dần rõ ràng!', 'The file is starting to make sense!'),
    notices: [
      { line: 'rv_s76_written', words: ['笔试'], need: 'written', meant: LINE_A.written, said: V('Đúng: thi viết trước, phỏng vấn sau! Mẩu tiếp theo.', 'Right: the written exam first, and the interview after! Next note.') },
      { line: 'rv_s76_score', words: ['分数'], need: 'score', meant: LINE_A.score, said: V('Đúng: điểm cao! Sao lại đóng dấu không thành công? Còn một mẩu.', 'Right: a high score! Why would it be stamped unsuccessful? One left.') },
      { line: 'rv_s76_questions', words: ['试题'], need: 'questions', meant: LINE_A.questions, said: V('', '') },
    ],
  })),
  rv_s76a_hear2: inside(heard(RUI, hearFour({
    row: PAPERS, calls: PAPER_CALLS, next: 'rv_s76a_say', name: () => RUI, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Thụy đọc lại mấy tờ ghi chú. Nghe rồi tới đúng hình!', 'Xiaorui reads the notes out again. Listen, and go to the right picture!'),
    after: V('Tiểu Thụy cười: hôm đó đề toán đâu có khó!', 'Xiaorui smiles: the maths paper wasn’t hard at all!'),
  }))),
  rv_s76a_say: inside(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['我', '想', '报名', '参加', '考试', '考生', '看', '试题', '很', '认真', '她', '的', '笔试', '分数'], whole: true, next: 'rv_s76a_ink2',
    after: V('Bát Giới xong hết thủ tục mà vẫn chưa thi môn nào.', 'Pigsy has done all the paperwork and sat no exam at all.'), rounds: ASKS_A,
  }))),
  rv_s76a_ink2: inside(mend({
    who: 'tripitaka', words: ['笔试', '试题', '分数', '报名'], hide: true, next: 'rv_s76a_forms',
    get only() { return { 笔: PARTS.笔, 题: PARTS.题, 数: PARTS.数, 名: PARTS.名 }; },
    holes: [
      { hz: '笔试', at: 0, caption: V('thi viết', 'a written exam'), line: '笔试' },
      { hz: '试题', at: 1, caption: V('đề thi', 'an exam question'), line: '试题' },
      { hz: '分数', at: 1, caption: V('điểm số', 'a score'), line: '分数' },
      { hz: '报名', at: 1, caption: V('ghi danh', 'to sign up'), line: '报名' },
    ],
    say: i => [V('Viết lại nhãn hồ sơ từ trí nhớ! “THI VIẾT”: chữ đầu, 笔.', 'Write the labels from memory! “A WRITTEN exam”: the first character, 笔.'), V('“ĐỀ THI”: chữ cuối, 题.', '“An exam QUESTION”: the last character, 题.'), V('“ĐIỂM SỐ”: chữ cuối, 数.', '“A SCORE”: the last character, 数.'), V('“GHI DANH”: chữ cuối, 名.', '“To SIGN UP”: the last character, 名.')][i],
    after: V('Nhãn xong rồi. Giờ xếp từng trang về đúng chỗ!', 'The labels are done. Now put each page where it belongs!'),
  })),
  rv_s76a_forms: inside(heard(MASTER, filling(PAGES, MARKS, {
    label: V('Nghe rồi tìm đúng trang', 'Listen and find the page'), words: ['报考', '笔试', '报名', '分数'], next: 'rv_s76a_pig', button: V('Trang này', 'This page'), slip: 'xaqueue',
    say: V('Bốn trang hồ sơ trống dấu. Nghe thầy bảo trang nào thì đóng dấu trang ấy!', 'Four pages of the file have no mark. Listen for the page the examiner asks for, and mark it!'),
    oops: V('Đóng dấu nhầm trang: Bát Giới quay lại cuối hàng đăng ký. Nghe lại nhé.', 'A mark on the wrong page: Pigsy goes back to the end of the registration queue. Listen again.'), after: V('Bốn trang đủ dấu! Hồ sơ đã ghép thành một.', 'All four pages are marked! The file is whole.'),
  }))),
  rv_s76a_pig: inside(readable(lies({
    words: ['高考', '报名', '笔试', '分数'], next: 'rv_s76a_end',
    say: V('Bát Giới giải thích hồ sơ cho cả lớp. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy explains the file to the class. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới tuyên bố hắn cũng đã 报名: cuộc thi ăn bánh bao.', 'Pigsy announces that he has 报名 too: for the bun-eating contest.'),
    rounds: [
      { line: lineOf('rv_s76_signup'), honest: false, words: ['报名'], no: V('Đây là mười người đang thi, đâu có ai 报名 cuộc thi tiếng Trung!', 'Ten people are sitting an exam. Nobody is 报名 for a contest!'), scene: () => show('xacrowd', 1.4, .1, .95) },
      { line: lineOf('rv_s76_score'), honest: false, words: ['分数'], no: V('Đây là tờ đề, chưa có điểm số nào để mà 分数很高!', 'That is the question paper. There is no 分数 on it yet!'), scene: () => show('xaquestions', 1.4, .1, .95) },
      { line: lineOf('rv_s76_gaokao'), honest: true, words: ['高考'], no: V('Băng rôn 高考, người ngồi làm bài: 准备高考 nói đúng!', 'The 高考 banner and somebody at a desk: 准备高考 is true!'), scene: () => show('xagaokao', 1.4, .1, .95) },
      { line: lineOf('rv_s76_written'), honest: true, words: ['笔试'], no: V('Bài viết rồi tới phỏng vấn: 笔试 nói đúng!', 'A written paper, then an interview: 笔试 is true!'), scene: () => show('xawritten', 1.4, .1, .95) },
    ],
  }))),
  rv_s76a_end: inside({
    who: 'wukong', read: true, apart: true, next: 'rv_s76b_intro', watch: () => ROOM, card: () => wonCard(EXAM_A, g),
    enter: () => { show('xaform', -2.6, -3.8, .95); master(-.1, -2.7, { r: .2, mood: 'cheer' }); rui(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...EXAM_A); sfx.win(); },
    say: V('Đủ trang giấy rồi: đăng ký, dự thi, thi viết, điểm cao. Thế thì ai đóng dấu “không thành công”? Nghỉ ở đây hay đi tiếp?', 'All the pages are here: registration, application, written exam, a high score. So who stamped it “unsuccessful”? Rest here, or go on?'),
  }),
};

// ---- Chapter 76B: Three results ----------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  midterm: one(0, 'xamidterm', 'Tờ lịch khoanh giữa kỳ: 期中考试.', 'A calendar with the middle of the term ringed: 期中考试.', .9),
  final: one(1, 'xafinal', 'Tờ lịch khoanh cuối kỳ: 期末考试.', 'A calendar with the end of the term ringed: 期末考试.', .9),
  award: one(2, 'xaaward', 'Phong bì ghi 奖学金, có ngôi sao: 奖学金.', 'An envelope that says 奖学金, with a star: 奖学金.', .9),
  nervous: one(3, 'xanervous', 'Người đứng dưới đèn sân khấu, mồ hôi túa ra: 紧张.', 'Somebody under the stage lights, sweating: 紧张.', .9),
};
const LINE_B = {
  midterm: V('下周我们有期中考试: tuần sau thi GIỮA KỲ.', '下周我们有期中考试: the MIDTERM is next week.'),
  final: V('他正在准备期末考试: đang ôn thi CUỐI KỲ.', '他正在准备期末考试: preparing for the FINALS.'),
  award: V('他因为成绩好获得了奖学金: được HỌC BỔNG.', '他因为成绩好获得了奖学金: he got a SCHOLARSHIP.'),
  nervous: V('第一次上台演讲，我有点儿紧张: hơi HỒI HỘP.', '第一次上台演讲，我有点儿紧张: a bit NERVOUS.'),
  pressure: V('最近工作很忙，他的压力有点儿大: ÁP LỰC lớn.', '最近工作很忙，他的压力有点儿大: under PRESSURE.'),
  scold: V('他迟到了，被老师批评了: bị PHÊ BÌNH.', '他迟到了，被老师批评了: he was CRITICIZED.'),
  praise: V('老师表扬了认真学习的学生: thầy KHEN.', '老师表扬了认真学习的学生: the teacher PRAISED them.'),
};
const CALLS_B: Call[] = [
  { need: 'final', words: ['期末'], short: 'rv_s76_final', full: 'rv_s76_final_not', meant: LINE_B.final },
  { need: 'award', words: ['奖学金'], short: 'rv_s76_award', full: 'rv_s76_award_not', meant: LINE_B.award },
  { need: 'midterm', words: ['期中'], short: 'rv_s76_midterm', full: 'rv_s76_midterm_not', meant: LINE_B.midterm },
  { need: 'nervous', words: ['紧张'], short: 'rv_s76_nervous', full: 'rv_s76_nervous_not', meant: LINE_B.nervous },
];
const FEEDBACK: Row = {
  pressure: one(0, 'xapressure', 'Người bị chồng việc đè lên đầu: 压力很大.', 'Somebody with a pile of work on their head: 压力很大.', .9),
  scold: one(1, 'xascold', 'Đồng hồ, chữ 迟到, thầy chỉ tay: 批评.', 'A clock, the word 迟到 and a pointing finger: 批评.', .9),
  praise: one(2, 'xapraise', 'Ngón cái giơ lên, có ngôi sao: 表扬.', 'A thumb up, with stars: 表扬.', .9),
  spare: spare(3),
};
const FEEDBACK_CALLS: Call[] = [
  { need: 'praise', words: ['表扬'], short: 'rv_s76_praise', full: 'rv_s76_praise_not', meant: LINE_B.praise },
  { need: 'pressure', words: ['压力'], short: 'rv_s76_pressure', full: 'rv_s76_pressure_not', meant: LINE_B.pressure },
  { need: 'scold', words: ['批评'], short: 'rv_s76_scold', full: 'rv_s76_scold_not', meant: LINE_B.scold },
];

let turnB = 0;
const askB = (): void => { master(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['xapraise', 'xapressure', 'xanervous'] as const)[turnB] ?? 'xanervous', 3.6, -.3, .7); };
const doB = acts(master, () => turnB, ['xapraise', 'xapressure', 'xaaward']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['老师', '老虎'], ['今天', '昨天'], ['表扬了她', '批评了她']], want: ['老师', '今天', '表扬了她'], about: ['老师', '今天', '表扬'], line: lineOf('rv_s76_ask_praise'), does: actB,
    say: V('Đọc sổ liên lạc cho Tiểu Thụy nghe: HÔM NAY THẦY GIÁO KHEN CÔ ẤY.', 'Read the school diary to Xiaorui: TODAY THE TEACHER PRAISED HER.'), said: V('Tiểu Thụy đỏ mặt. Trang tiếp: trước ngày thi.', 'Xiaorui blushes. Next page: before the exam.'),
    gag: got => told(got.join(''), `${{ 老师: 'Thầy giáo', 老虎: 'Con hổ' }[got[0]]} ${{ 今天: 'hôm nay', 昨天: 'hôm qua' }[got[1]]} ${{ 表扬了她: 'đã khen cô ấy', 批评了她: 'đã phê bình cô ấy' }[got[2]]}.`, `${{ 老师: 'The teacher', 老虎: 'The tiger' }[got[0]]} ${{ 表扬了她: 'praised her', 批评了她: 'criticized her' }[got[2]]} ${{ 今天: 'today', 昨天: 'yesterday' }[got[1]]}.`, [
      V('Cả lớp ngoái lại tìm con hổ. THẦY GIÁO là 老师.', 'The whole class looks round for the tiger. The TEACHER is 老师.'), V('Sổ ghi ngày hôm nay mà. HÔM NAY là 今天.', 'The diary says today. TODAY is 今天.'), V('Tiểu Thụy suýt khóc: rõ ràng là lời khen! KHEN là 表扬.', 'Xiaorui nearly cries: it was praise! To PRAISE is 表扬.')], got, ['老师', '今天', '表扬了她']) },
  { slots: [['考试以前', '考试以后'], ['她的压力', '包子的压力'], ['很大', '很香']], want: ['考试以前', '她的压力', '很大'], about: ['考试', '压力', '大'], line: lineOf('rv_s76_ask_pressure'), does: actB,
    say: V('Thầy nhớ lại: TRƯỚC KỲ THI, ÁP LỰC CỦA CÔ ẤY RẤT LỚN.', 'The examiner remembers: BEFORE THE EXAM, SHE WAS UNDER A LOT OF PRESSURE.'), said: V('Thầy gật đầu, mắt đỏ hoe. Còn sau kỳ thi?', 'The examiner nods, with wet eyes. And after the exam?'),
    gag: got => told(got.join(''), `${{ 考试以前: 'Trước kỳ thi', 考试以后: 'Sau kỳ thi' }[got[0]]}, ${{ 她的压力: 'áp lực của cô ấy', 包子的压力: 'áp lực của cái bánh bao' }[got[1]]} ${{ 很大: 'rất lớn', 很香: 'rất thơm' }[got[2]]}.`, `${{ 考试以前: 'Before the exam', 考试以后: 'After the exam' }[got[0]]}, ${{ 她的压力: 'her pressure', 包子的压力: 'the bun’s pressure' }[got[1]]} was ${{ 很大: 'very high', 很香: 'very fragrant' }[got[2]]}.`, [
      V('Thi xong rồi còn lo gì nữa! TRƯỚC là 以前.', 'The exam is over: what is there to fear! BEFORE is 以前.'), V('Cái bánh bao chưa đi thi bao giờ. CỦA CÔ ẤY là 她的.', 'A bun never sat an exam. HER is 她的.'), V('Bát Giới hít hít cái áp lực. LỚN là 大.', 'Pigsy sniffs at the pressure. BIG is 大.')], got, ['考试以前', '她的压力', '很大']) },
  { slots: [['考试以后', '睡觉以后'], ['她', '椅子'], ['不紧张了', '很紧张了']], want: ['考试以后', '她', '不紧张了'], about: ['考试', '她', '紧张'], line: lineOf('rv_s76_ask_calm'), does: actB,
    say: V('Kể nốt: THI XONG, CÔ ẤY KHÔNG CÒN HỒI HỘP NỮA.', 'Finish the story: AFTER THE EXAM, SHE WAS NOT NERVOUS ANY MORE.'),
    gag: got => told(got.join(''), `${{ 考试以后: 'Thi xong', 睡觉以后: 'Ngủ dậy' }[got[0]]}, ${{ 她: 'cô ấy', 椅子: 'cái ghế' }[got[1]]} ${{ 不紧张了: 'không còn hồi hộp nữa', 很紧张了: 'lại hồi hộp' }[got[2]]}.`, `${{ 考试以后: 'After the exam', 睡觉以后: 'After a nap' }[got[0]]}, ${{ 她: 'she', 椅子: 'the chair' }[got[1]]} was ${{ 不紧张了: 'not nervous any more', 很紧张了: 'very nervous' }[got[2]]}.`, [
      V('Thi chứ có phải ngủ đâu! THI XONG là 考试以后.', 'It was an exam and not a nap! AFTER THE EXAM is 考试以后.'), V('Cái ghế thở phào một hơi rõ to. CÔ ẤY là 她.', 'The chair lets out a long sigh of relief. SHE is 她.'), V('Thầy lo quá phải ngồi xuống. KHÔNG hồi hộp là 不紧张.', 'The examiner has to sit down. NOT nervous is 不紧张.')], got, ['考试以后', '她', '不紧张了']) },
];

type Term = 'mp' | 'mc' | 'fp' | 'fc';
const IS_TERM: Record<Term, Both> = { mp: V('Lịch giữa kỳ, thầy cười, dấu tích: giữa kỳ được khen.', 'A midterm calendar, a smile and a tick: praised at the midterm.'), mc: V('Lịch giữa kỳ, thầy cau mặt, dấu gạch: giữa kỳ bị phê bình.', 'A midterm calendar, a frown and a cross: criticized at the midterm.'), fp: V('Lịch cuối kỳ, thầy cười: cuối kỳ được khen.', 'A final calendar and a smile: praised at the finals.'), fc: V('Lịch cuối kỳ, thầy cau mặt: cuối kỳ bị phê bình.', 'A final calendar and a frown: criticized at the finals.') };
const feedback = (): Step => boards<Term>({
  is: IS_TERM, prop: k => `xaterm${k}`, words: ['期中', '期末', '表扬', '批评'], next: 'rv_s76b_award', button: V('Tờ này', 'This report'), label: V('Nghe rồi tìm đúng phiếu', 'Listen and find the report'),
  say: V('Cùng một thầy mà khi khen, khi phê bình. Nghe: kỳ nào, và khen hay chê?', 'The same teacher praises and blames. Listen: which term, and was it praise or blame?'), after: V('Thầy không hề bảo em ấy trượt. Vậy quyết định học bổng đâu?', 'The teacher never said she failed. So where is the scholarship decision?'),
  rounds: [
    { row: ['mc', 'fp', 'mp', 'fc'], need: 'mp', who: MASTER, key: 'rv_s76_to_mp', words: ['期中', '表扬'], meant: V('期中考试以后，老师表扬了她: GIỮA KỲ được KHEN.', '期中考试以后，老师表扬了她: PRAISED after the MIDTERM.'), next: V('Giữa kỳ được khen. Còn cuối kỳ?', 'Praised at the midterm. And at the end of the term?') },
    { row: ['fc', 'mp', 'mc', 'fp'], need: 'fc', who: MASTER, key: 'rv_s76_to_fc', words: ['期末', '批评'], meant: V('期末考试以后，老师批评了她: CUỐI KỲ bị PHÊ BÌNH.', '期末考试以后，老师批评了她: CRITICIZED after the FINALS.'), next: V('Có một lần bị mắng thật. Lắng nghe lượt nữa.', 'There really was a scolding. Listen once more.') },
    { row: ['mc', 'fp', 'fc', 'mp'], need: 'fp', who: MASTER, key: 'rv_s76_to_fp', words: ['期末', '表扬'], meant: V('期末考试以后，老师表扬了她: CUỐI KỲ được KHEN.', '期末考试以后，老师表扬了她: PRAISED after the FINALS.'), next: V('Cuối kỳ cũng có lời khen. Lượt cuối.', 'There was praise at the finals as well. Last one.') },
    { row: ['mp', 'fc', 'fp', 'mc'], need: 'mc', who: MASTER, key: 'rv_s76_to_mc', words: ['期中', '批评'], meant: V('期中考试以后，老师批评了她: GIỮA KỲ bị PHÊ BÌNH.', '期中考试以后，老师批评了她: CRITICIZED after the MIDTERM.'), next: V('', '') },
  ],
});
const award = (): Step => found({
  name: V('Giấy tờ trên bàn thầy', 'Papers on the examiner’s desk'), label: V('Tìm quyết định học bổng', 'Find the scholarship decision'), button: V('Tờ này', 'This paper'),
  say: V('Bốn tờ giấy trên bàn: cái nào là quyết định học bổng? Tìm chữ 奖学金 và con dấu đỏ.', 'Four papers on the desk: which one is the scholarship decision? Look for 奖学金 and the red seal.'),
  after: V('Học bổng ghi rõ tên em ấy! Đỗ thật rồi, mà không ai báo.', 'The scholarship names her! She did pass, and nobody told her.'),
  items: [['mid', 'xadocb'], ['fin', 'xadocc'], ['award', 'xadoca'], ['rule', 'xadocd']], want: 'award', win: 'xadoca', line: 'rv_s76_award_hers', next: 'rv_s76b_pig',
  no: V('Đây là giấy báo điểm hay thời khóa biểu, không có con dấu đỏ. Tìm tờ ghi 奖学金!', 'This is a report or a timetable, with no red seal. Look for the paper that says 奖学金!'),
});

const TWO: Record<string, Step> = {
  rv_s76b_intro: inside(halves(tell({
    who: 'villager', name: () => MASTER, line: () => 'rv_s76_words', next: 'rv_s76b_teach1', watch: ROOM,
    enter: () => { fresh(); show('xadesk', -2.6, -3.8, .95); master(-.1, -2.6, { r: -.2, mood: 'wave' }); rui(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Thầy giám khảo mở cuốn sổ điểm cũ: khen có, chê cũng có. “我批评过她，也表扬过她。” Vậy kết quả cuối cùng là gì?', 'The examiner opens his old mark book: there is praise, and there is blame. “我批评过她，也表扬过她。” So how did it all end?'),
  }))),
  rv_s76b_teach1: inside(teach({
    who: 'sandy', next: 'rv_s76b_signs',
    list: [
      { ch: '期', word: '期中', only: PARTS.期, say: V('其 ở trái. Viết 月 trăng ở phải: 期, kỳ hạn. 期 + 中 giữa: GIỮA KỲ!', '其 is on the left. Write 月, the moon: 期, a period. 期 + 中, middle: the MIDTERM!'), does: alone('xamidterm') },
      { ch: '末', word: '期末', say: V('木 cái cây thêm nét ngang dài ở ngọn: 末, chót. 期 + 末: CUỐI KỲ!', 'A tree with a long stroke at the top: 末, the tip. 期 + 末: the END of term!'), does: alone('xafinal') },
      { ch: '奖', word: '奖学金', only: PARTS.奖, say: V('Phần trên có sẵn. Viết 大 ở dưới: 奖, thưởng. 奖 + 学 + 金: HỌC BỔNG!', 'The top is there. Write 大 below: 奖, a prize. 奖 + 学 + 金: a SCHOLARSHIP!'), does: alone('xaaward') },
      { ch: '紧', word: '紧张', only: PARTS.紧, say: V('Phần trên có sẵn. Viết 糸 sợi tơ ở dưới: 紧, chặt. 紧 + 张: HỒI HỘP!', 'The top is there. Write 糸, silk, below: 紧, tight. 紧 + 张: NERVOUS!'), does: alone('xanervous') },
    ],
    after: V('期中 trước, 期末 sau, xong mới tới 奖学金!', 'First the 期中, then the 期末, and only then the 奖学金!'),
  })),
  rv_s76b_signs: inside(impostor({
    who: 'sandy', words: ['期中', '期末', '奖学金', '紧张', '聚会', '红包', '干杯'], next: 'rv_s76b_hear1',
    say: V('Gió lật sổ, mỗi lượt đổi nhầm một nhãn. Nhãn nào sai?', 'The wind riffles the mark book and swaps a label each time. Which one is wrong?'),
    after: V('Nhãn về đúng chỗ. Giờ nghe chuyện kỳ thi!', 'Every label is in its place. Now listen about the exams!'),
    rounds: [
      { said: V('Đúng! Khoanh giữa tờ lịch là 期中. Thêm lượt.', 'Right! The ring in the middle of the calendar is 期中. Once more.'), stands: [
        { hz: '红包', under: thing('xamidterm', .9), lies: true, truth: '期中', words: ['红包', '期中'] },
        { hz: '期末', under: thing('xafinal', .9), no: V('Khoanh cuối tờ lịch: 期末 đúng rồi.', 'The ring at the end of the calendar: 期末 is right.'), words: ['期末'] },
        { hz: '奖学金', under: thing('xaaward', .9), no: V('Phong bì ghi 奖学金: đúng rồi.', 'The envelope says 奖学金: right.'), words: ['奖学金'] },
      ] },
      { said: V('Đúng! Khoanh cuối tờ lịch là 期末. Thêm lượt.', 'Right! The ring at the end is 期末. Once more.'), stands: [
        { hz: '期中', under: thing('xamidterm', .9), no: V('Giữa kỳ: 期中 đúng rồi.', 'The middle of the term: 期中 is right.'), words: ['期中'] },
        { hz: '聚会', under: thing('xafinal', .9), lies: true, truth: '期末', words: ['聚会', '期末'] },
        { hz: '紧张', under: thing('xanervous', .9), no: V('Mồ hôi túa ra: 紧张 đúng rồi.', 'Sweat all over: 紧张 is right.'), words: ['紧张'] },
      ] },
      { said: V('Đúng! Phong bì có ngôi sao là 奖学金. Lượt nữa.', 'Right! The envelope with a star is 奖学金. Again.'), stands: [
        { hz: '干杯', under: thing('xaaward', .9), lies: true, truth: '奖学金', words: ['干杯', '奖学金'] },
        { hz: '紧张', under: thing('xanervous', .9), no: V('Đứng trên sân khấu mà run: 紧张 đúng rồi.', 'Shaking on a stage: 紧张 is right.'), words: ['紧张'] },
        { hz: '期中', under: thing('xamidterm', .9), no: V('Giữa kỳ: 期中 đúng rồi.', 'The midterm: 期中 is right.'), words: ['期中'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '红包', under: thing('xanervous', .9), lies: true, truth: '紧张', words: ['红包', '紧张'] },
        { hz: '期末', under: thing('xafinal', .9), no: V('Cuối kỳ: 期末 đúng rồi.', 'The end of term: 期末 is right.'), words: ['期末'] },
        { hz: '奖学金', under: thing('xaaward', .9), no: V('Tiền thưởng học giỏi: 奖学金 đúng rồi.', 'A prize for good marks: 奖学金 is right.'), words: ['奖学金'] },
      ] },
    ],
  })),
  rv_s76b_hear1: inside(heard(MASTER, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s76b_ink1', name: () => MASTER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Thầy lật từng trang sổ và kể. Nghe rồi tới đúng hình!', 'The examiner turns page after page as he talks. Listen, and go to the right picture!'),
    after: V('Bốn chuyện học hành, nghe đủ cả!', 'Four school stories, and you heard them all!'),
  }))),
  rv_s76b_ink1: inside(mend({
    who: 'tripitaka', words: ['期中', '期末', '奖学金', '紧张'], trace: true, hide: true, next: 'rv_s76b_teach2',
    get only() { return { 期: PARTS.期, 奖: PARTS.奖, 紧: PARTS.紧 }; },
    holes: [
      { hz: '期中', at: 0, caption: V('giữa kỳ', 'the midterm'), line: '期中' },
      { hz: '期末', at: 1, caption: V('cuối kỳ', 'the end of term'), line: '期末' },
      { hz: '奖学金', at: 0, caption: V('học bổng', 'a scholarship'), line: '奖学金' },
      { hz: '紧张', at: 0, caption: V('hồi hộp', 'nervous'), line: '紧张' },
    ],
    say: i => [V('Trang sổ bị ố trà! “GIỮA KỲ”: chữ đầu, 期.', 'Tea stains on the mark book! “The MIDTERM”: the first character, 期.'), V('“CUỐI KỲ”: chữ cuối, 末.', '“The END of term”: the last character, 末.'), V('“HỌC BỔNG”: chữ đầu, 奖.', '“A SCHOLARSHIP”: the first character, 奖.'), V('“HỒI HỘP”: chữ đầu, 紧.', '“NERVOUS”: the first character, 紧.')][i],
    after: V('Sổ lại rõ chữ. Giờ học lời khen và lời chê!', 'The book can be read again. Now the words for praise and blame!'),
  })),
  rv_s76b_teach2: inside(teach({
    who: 'tripitaka', next: 'rv_s76b_read',
    list: [
      { ch: '压', word: '压力', only: PARTS.压, say: V('厂 mái ở ngoài. Viết 土 đất và một chấm: 压, đè. 压 + 力: ÁP LỰC!', '厂 is the cover. Write 土, earth, and a dot: 压, to press. 压 + 力: PRESSURE!'), does: alone('xapressure') },
      { ch: '批', word: '批评', only: PARTS.批, say: V('扌 bàn tay ở trái. Viết 比 so sánh: 批, phê. 批 + 评: PHÊ BÌNH!', '扌, a hand, is on the left. Write 比, to compare: 批, to mark. 批 + 评: to CRITICIZE!'), does: alone('xascold') },
      { ch: '扬', word: '表扬', only: PARTS.扬, say: V('扌 bàn tay ở trái. Viết phần bên phải: 扬, giơ cao. 表 + 扬: KHEN NGỢI!', '扌, a hand, is on the left. Write the right side: 扬, to raise. 表 + 扬: to PRAISE!'), does: alone('xapraise') },
    ],
    after: V('批评 để sửa, 表扬 để khích lệ!', '批评 is for putting right, and 表扬 is for cheering on!'),
  })),
  rv_s76b_read: inside(readTo({
    who: 'sandy', name: V('Lời phê trong sổ', 'Comments in the mark book'), label: GO, button: HERE, words: ['压力', '批评', '表扬'], row: FEEDBACK, next: 'rv_s76b_hear2',
    say: V('Trong sổ có ba dòng phê. Đọc từng dòng: nó nói về hình nào?', 'The mark book holds three comments. Read each one: which picture is it about?'),
    after: V('Thầy giáo ngày xưa viết kỹ thật!', 'The teacher of those days wrote carefully!'),
    notices: [
      { line: 'rv_s76_scold', words: ['批评'], need: 'scold', meant: LINE_B.scold, said: V('Đúng: đi muộn thì bị phê bình! Dòng tiếp theo.', 'Right: late means a scolding! Next comment.') },
      { line: 'rv_s76_praise', words: ['表扬'], need: 'praise', meant: LINE_B.praise, said: V('Đúng: học chăm được khen! Còn một dòng.', 'Right: hard work gets praise! One left.') },
      { line: 'rv_s76_pressure', words: ['压力'], need: 'pressure', meant: LINE_B.pressure, said: V('', '') },
    ],
  })),
  rv_s76b_hear2: inside(heard(RUI, hearFour({
    row: FEEDBACK, calls: FEEDBACK_CALLS, next: 'rv_s76b_say', name: () => RUI, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Thụy đọc lại lời phê, giọng nhỏ xíu. Nghe rồi tới đúng hình!', 'Xiaorui reads the comments out in a very small voice. Listen, and go to the right picture!'),
    after: V('压力 của hồi đó, giờ nghe lại chỉ còn là kỷ niệm.', 'The 压力 of those days is only a memory now.'),
  }))),
  rv_s76b_say: inside(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['老师', '今天', '表扬', '了', '她', '考试', '以前', '的', '压力', '很', '大', '以后', '不', '紧张'], whole: true, next: 'rv_s76b_ink2',
    after: V('Cả trang sổ đã được kể lại!', 'The whole page has been told!'), rounds: ASKS_B,
  }))),
  rv_s76b_ink2: inside(mend({
    who: 'tripitaka', words: ['批评', '表扬', '压力', '紧张'], hide: true, next: 'rv_s76b_feedback',
    get only() { return { 批: PARTS.批, 扬: PARTS.扬, 压: PARTS.压, 紧: PARTS.紧 }; },
    holes: [
      { hz: '批评', at: 0, caption: V('phê bình', 'to criticize'), line: '批评' },
      { hz: '表扬', at: 1, caption: V('khen ngợi', 'to praise'), line: '表扬' },
      { hz: '压力', at: 0, caption: V('áp lực', 'pressure'), line: '压力' },
      { hz: '紧张', at: 0, caption: V('hồi hộp', 'nervous'), line: '紧张' },
    ],
    say: i => [V('Viết lời phê từ trí nhớ! “PHÊ BÌNH”: chữ đầu, 批.', 'Write the comments from memory! “To CRITICIZE”: the first character, 批.'), V('“KHEN NGỢI”: chữ cuối, 扬.', '“To PRAISE”: the last character, 扬.'), V('“ÁP LỰC”: chữ đầu, 压.', '“PRESSURE”: the first character, 压.'), V('“HỒI HỘP”: chữ đầu, 紧.', '“NERVOUS”: the first character, 紧.')][i],
    after: V('Lời phê xong. Giờ nghe xem khen chê vào lúc nào!', 'The comments are done. Now listen for when she was praised or blamed!'),
  })),
  rv_s76b_feedback: inside(feedback()),
  rv_s76b_award: inside(award()),
  rv_s76b_pig: inside(readable(lies({
    words: ['期中', '奖学金', '紧张', '批评'], next: 'rv_s76b_end',
    say: V('Bát Giới đọc sổ điểm cho cả lớp. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads the mark book to the class. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đòi 奖学金 cho môn ăn. Không ai chấm điểm.', 'Pigsy demands a 奖学金 for eating. Nobody marks that subject.'),
    rounds: [
      { line: lineOf('rv_s76_midterm'), honest: false, words: ['期中'], no: V('Lịch này khoanh cuối kỳ, đâu phải 期中!', 'That calendar rings the end of the term, and not the 期中!'), scene: () => show('xafinal', 1.4, .1, .95) },
      { line: lineOf('rv_s76_award'), honest: true, words: ['奖学金'], no: V('Phong bì ghi 奖学金: nói đúng!', 'The envelope says 奖学金: it is true!'), scene: () => show('xaaward', 1.4, .1, .95) },
      { line: lineOf('rv_s76_nervous'), honest: true, words: ['紧张'], no: V('Sân khấu, mồ hôi: 紧张 nói đúng!', 'A stage and sweat: 紧张 is true!'), scene: () => show('xanervous', 1.4, .1, .95) },
      { line: lineOf('rv_s76_scold'), honest: false, words: ['批评'], no: V('Đây là ngón cái giơ lên, đâu phải bị 批评!', 'That is a thumb up, and nobody is being 批评!'), scene: () => show('xapraise', 1.4, .1, .95) },
    ],
  }))),
  rv_s76b_end: inside({
    who: 'wukong', read: true, apart: true, next: 'rv_s76c_intro', watch: () => ROOM, card: () => wonCard(EXAM_B, g),
    enter: () => { show('xadoca', -2.6, -3.8, .95); master(-.1, -2.7, { r: .1, mood: 'cheer' }); rui(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...EXAM_B); sfx.win(); },
    say: V('Học bổng đã được trao cho em ấy! Vậy con dấu “không thành công” là chuyện gì? Nghỉ ở đây hay đi tiếp?', 'The scholarship was given to her! So what was that “unsuccessful” stamp about? Rest here, or go on?'),
  }),
};

// ---- Chapter 76C: Which attempt ----------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  perform: one(0, 'xaperform', 'Người giơ tay trên sân đấu, có ngôi sao: 表现得很好.', 'Somebody with both arms up on a court, and stars: 表现得很好.', .9),
  success: one(1, 'xasuccess', 'Băng rôn 成功, cả nhóm đứng cười: 办得很成功.', 'A banner that says 成功, and a happy group: 办得很成功.', .9),
  fail: one(2, 'xafail', 'Khối xếp đổ, người buồn, dấu gạch: 失败.', 'Blocks in a heap, a glum face and a cross: 失败.', .9),
  spare: spare(3),
};
const LINE_C = {
  perform: V('他今天在比赛中表现得很好: THỂ HIỆN rất tốt.', '他今天在比赛中表现得很好: he PERFORMED well.'),
  success: V('这次活动办得非常成功: rất THÀNH CÔNG.', '这次活动办得非常成功: a great SUCCESS.'),
  fail: V('不要害怕失败，继续努力吧: đừng sợ THẤT BẠI.', '不要害怕失败，继续努力吧: don’t fear FAILURE.'),
  win: V('她通过努力获得了比赛第一名: GIÀNH ĐƯỢC hạng nhất.', '她通过努力获得了比赛第一名: she WON first place.'),
  achieve: V('他在这次比赛中取得了好成绩: ĐẠT ĐƯỢC thành tích tốt.', '他在这次比赛中取得了好成绩: he ACHIEVED a good result.'),
  excellent: V('她是一名非常优秀的外语老师: rất XUẤT SẮC.', '她是一名非常优秀的外语老师: an EXCELLENT teacher.'),
};
const CALLS_C: Call[] = [
  { need: 'success', words: ['成功'], short: 'rv_s76_success', full: 'rv_s76_success_not', meant: LINE_C.success },
  { need: 'fail', words: ['失败'], short: 'rv_s76_fail', full: 'rv_s76_fail_not', meant: LINE_C.fail },
  { need: 'perform', words: ['表现'], short: 'rv_s76_perform', full: 'rv_s76_perform_not', meant: LINE_C.perform },
];
const WINS: Row = {
  win: one(0, 'xawin', 'Cô gái ôm cúp ghi 第一名: 获得第一名.', 'A girl beside a cup that says 第一名: 获得第一名.', .9),
  spare: spare(1),
  achieve: one(2, 'xaachieve', 'Ba cột cao dần và chữ 好成绩: 取得好成绩.', 'Three rising columns and the words 好成绩: 取得好成绩.', .9),
  excellent: one(3, 'xaexcellent', 'Cô giáo bên bảng, đầy ngôi sao: 优秀的老师.', 'A teacher by a board, with stars: 优秀的老师.', .9),
};
const WIN_CALLS: Call[] = [
  { need: 'excellent', words: ['优秀'], short: 'rv_s76_excellent', full: 'rv_s76_excellent_not', meant: LINE_C.excellent },
  { need: 'win', words: ['获得'], short: 'rv_s76_win', full: 'rv_s76_win_not', meant: LINE_C.win },
  { need: 'achieve', words: ['取得'], short: 'rv_s76_achieve', full: 'rv_s76_achieve_not', meant: LINE_C.achieve },
];

let turnC = 0;
const askC = (): void => { rui(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['xaseqb', 'xawin', 'xaseqc'] as const)[turnC] ?? 'xaseqc', 3.6, -.3, .7); };
const doC = acts(rui, () => turnC, ['xaseqb', 'xaachieve', 'xaseqc']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['她的', '包子的'], ['考试', '午饭'], ['成功了', '失败了']], want: ['她的', '考试', '成功了'], about: ['她', '考试', '成功'], line: lineOf('rv_s76_ask_done'), does: actC,
    say: V('Báo tin cho cả lớp: KỲ THI CỦA CÔ ẤY ĐÃ THÀNH CÔNG.', 'Tell the class: HER EXAM WAS A SUCCESS.'), said: V('Cả lớp reo to! Giờ kể thành tích.', 'The class cheers! Now tell them what she achieved.'),
    gag: got => told(got.join(''), `${{ 考试: 'Kỳ thi', 午饭: 'Bữa trưa' }[got[1]]} của ${{ 她的: 'cô ấy', 包子的: 'cái bánh bao' }[got[0]]} đã ${{ 成功了: 'thành công', 失败了: 'thất bại' }[got[2]]}.`, `${{ 她的: 'Her', 包子的: 'The bun’s' }[got[0]]} ${{ 考试: 'exam', 午饭: 'lunch' }[got[1]]} was a ${{ 成功了: 'success', 失败了: 'failure' }[got[2]]}.`, [
      V('Bát Giới đang tìm xem cái bánh thi môn gì. CỦA CÔ ẤY là 她的.', 'Pigsy wonders what subject the bun sat. HER is 她的.'), V('Ai thèm hỏi bữa trưa! KỲ THI là 考试.', 'Nobody asked about lunch! The EXAM is 考试.'), V('Cả lớp ỉu xìu. Thành công là 成功 kia!', 'The class droops. SUCCESS is 成功!')], got, ['她的', '考试', '成功了']) },
  { slots: [['她取得了', '她吃掉了'], ['很好的', '很辣的'], ['成绩', '椅子']], want: ['她取得了', '很好的', '成绩'], about: ['取得', '好', '成绩'], line: lineOf('rv_s76_ask_grade'), does: actC,
    say: V('Nói tiếp: CÔ ẤY ĐÃ ĐẠT THÀNH TÍCH RẤT TỐT.', 'Then: SHE ACHIEVED VERY GOOD RESULTS.'), said: V('Đúng! Còn lá thư thì sao?', 'Right! And what about the letter?'),
    gag: got => told(got.join(''), `${{ 她取得了: 'Cô ấy đã đạt', 她吃掉了: 'Cô ấy đã ăn hết' }[got[0]]} ${{ 成绩: 'thành tích', 椅子: 'cái ghế' }[got[2]]} ${{ 很好的: 'rất tốt', 很辣的: 'rất cay' }[got[1]]}.`, `${{ 她取得了: 'She achieved', 她吃掉了: 'She ate' }[got[0]]} ${{ 很好的: 'a very good', 很辣的: 'a very spicy' }[got[1]]} ${{ 成绩: 'result', 椅子: 'chair' }[got[2]]}.`, [
      V('Bát Giới hỏi thành tích có ngon không. ĐẠT ĐƯỢC là 取得.', 'Pigsy asks whether results are tasty. To ACHIEVE is 取得.'), V('Thầy chảy nước mắt vì cay. TỐT là 好.', 'The examiner’s eyes water. GOOD is 好.'), V('Cái ghế đứng nhận bằng khen. THÀNH TÍCH là 成绩.', 'The chair steps up to receive the certificate. A RESULT is 成绩.')], got, ['她取得了', '很好的', '成绩']) },
  { slots: [['寄信失败了', '寄信成功了'], ['考试', '午睡'], ['没有失败', '也失败了']], want: ['寄信失败了', '考试', '没有失败'], about: ['寄', '考试', '失败'], line: lineOf('rv_s76_ask_post'), does: actC,
    say: V('Sự thật đây: GỬI THƯ THÌ THẤT BẠI, CÒN KỲ THI KHÔNG THẤT BẠI.', 'Here is the truth: SENDING THE LETTER FAILED; THE EXAM DID NOT.'),
    gag: got => told(`${got[0]}，${got[1]}${got[2]}`, `${{ 寄信失败了: 'Gửi thư thất bại', 寄信成功了: 'Gửi thư thành công' }[got[0]]}, ${{ 考试: 'kỳ thi', 午睡: 'giấc ngủ trưa' }[got[1]]} ${{ 没有失败: 'không thất bại', 也失败了: 'cũng thất bại' }[got[2]]}.`, `${{ 寄信失败了: 'Sending the letter failed', 寄信成功了: 'Sending the letter worked' }[got[0]]}; ${{ 考试: 'the exam', 午睡: 'the nap' }[got[1]]} ${{ 没有失败: 'did not fail', 也失败了: 'failed too' }[got[2]]}.`, [
      V('Nếu thư tới nơi thì ai còn nhầm! Gửi thư THẤT BẠI là 寄信失败.', 'If the letter had arrived, nobody would be confused! It FAILED: 寄信失败.'), V('Ngủ trưa thì chẳng ai chấm điểm. KỲ THI là 考试.', 'Nobody marks a nap. The EXAM is 考试.'), V('Tiểu Thụy giật mình: em đỗ mà! KHÔNG thất bại là 没有失败.', 'Xiaorui jumps: she did pass! It did NOT fail: 没有失败.')], got, ['寄信失败了', '考试', '没有失败']) },
];

type Pair = 'ss' | 'sf' | 'fs' | 'ff';
const IS_PAIR: Record<Pair, Both> = { ss: V('Kỳ thi dấu tích, thư cũng dấu tích: cả hai thành công.', 'A tick for the exam and a tick for the letter: both worked.'), sf: V('Kỳ thi dấu tích, thư bị gạch: thi được, thư hỏng.', 'A tick for the exam, a cross for the letter: passed, but the post failed.'), fs: V('Kỳ thi bị gạch, thư dấu tích: thi trượt, thư tới nơi.', 'A cross for the exam, a tick for the letter: failed, but the post worked.'), ff: V('Cả hai đều bị gạch: thi trượt, thư cũng hỏng.', 'Crosses for both: the exam and the post failed.') };
const outcomes = (): Step => boards<Pair>({
  is: IS_PAIR, prop: k => `xaout${k}`, words: ['成功', '失败'], next: 'rv_s76c_words', button: V('Bảng này', 'This one'), label: V('Nghe rồi tìm đúng bảng', 'Listen and find the board'),
  say: V('Trên là kỳ thi, dưới là lá thư. Nghe kỹ: cái nào thành công, cái nào thất bại?', 'The exam is on top, and the letter below. Listen: which succeeded and which failed?'), after: V('Chuyện thi và chuyện gửi thư là hai chuyện khác nhau!', 'Passing an exam and sending a letter are two different things!'),
  rounds: [
    { row: ['ff', 'fs', 'sf', 'ss'], need: 'sf', who: MASTER, key: 'rv_s76_to_sf', words: ['成功', '失败'], meant: V('考试成功了，寄信失败了: THI thành công, GỬI THƯ thất bại.', '考试成功了，寄信失败了: the exam SUCCEEDED, the post FAILED.'), next: V('Thi được, thư hỏng. Còn nếu ngược lại thì sao?', 'The exam worked and the post did not. And the other way round?') },
    { row: ['sf', 'ss', 'ff', 'fs'], need: 'fs', who: RUI, key: 'rv_s76_to_fs', words: ['成功', '失败'], meant: V('考试失败了，寄信成功了: THI thất bại, GỬI THƯ thành công.', '考试失败了，寄信成功了: the exam FAILED, the post SUCCEEDED.'), next: V('Đảo hai chữ là đảo cả chuyện. Lượt nữa.', 'Swap the two words and the story turns round. Once more.') },
    { row: ['sf', 'fs', 'ff', 'ss'], need: 'sf', who: RUI, key: 'rv_s76_to_sf2', words: ['成功', '失败'], meant: V('寄信失败了，可是考试成功了: thư hỏng, nhưng THI ĐỖ.', '寄信失败了，可是考试成功了: the post failed, but the EXAM SUCCEEDED.'), next: V('Nói chuyện thư trước cũng vậy. Lượt cuối.', 'Even with the post first, it says the same. Last one.') },
    { row: ['ss', 'sf', 'fs', 'ff'], need: 'fs', who: MASTER, key: 'rv_s76_to_fs2', words: ['成功', '失败'], meant: V('寄信成功了，可是考试失败了: thư tới, nhưng THI TRƯỢT.', '寄信成功了，可是考试失败了: the post worked, but the EXAM FAILED.'), next: V('', '') },
  ],
});
/** The words with one left out, in scenes from that afternoon. */
const AFTERNOON: Scene[] = [
  { strip: 'xaseqa', start: '她今天□得很好！', want: '表现', signs: ['表现', '压力', '期末'], line: 'rv_s76_seq_perform', words: ['表现'], about: V('Tiểu Thụy ngồi thi, đầy ngôi sao.', 'Xiaorui sits the exam, with stars all round.'), said: V('Đúng: em ấy THỂ HIỆN rất tốt! Ảnh tiếp theo.', 'Right: she PERFORMED well! Next picture.'),
    oops: { 压力: ['xapressure', V('压力 là áp lực. “Áp lực rất tốt” nghe kỳ lắm!', '压力 is pressure. “Pressure very well” makes no sense!')], 期末: ['xafinal', V('期末 là cuối kỳ, một khoảng thời gian, không phải việc em ấy làm.', '期末 is the end of term, a time, and not something she does.')] } },
  { strip: 'xaseqb', start: '她的考试□了！', want: '成功', signs: ['表扬', '成功', '奖学金'], line: 'rv_s76_seq_pass', words: ['成功'], about: V('Tờ bài thi và dấu tích xanh.', 'The exam paper with a green tick.'), said: V('Đúng: THÀNH CÔNG! Còn hai ảnh.', 'Right: SUCCESS! Two pictures left.'),
    oops: { 表扬: ['xapraise', V('表扬 là khen. Người thì được khen, còn kỳ thi thì không.', '表扬 is praise. You praise a person, not an exam.')], 奖学金: ['xaaward', V('奖学金 là học bổng, một món tiền, đâu phải kết quả của kỳ thi!', '奖学金 is a scholarship, some money, and not how an exam went!')] } },
  { strip: 'xaseqc', start: '考试成功了，可是寄信□了。', want: '失败', signs: ['失败', '优秀', '表扬'], line: 'rv_s76_seq_lost', words: ['失败'], about: V('Phong bì và mũi tên quay ngược, có dấu gạch.', 'An envelope with an arrow turning back, and a cross.'), said: V('Đúng: GỬI THẤT BẠI! Ảnh cuối.', 'Right: the SENDING FAILED! Last picture.'),
    oops: { 优秀: ['xaexcellent', V('优秀 là xuất sắc. Phong bì có dấu gạch đỏ, xuất sắc chỗ nào!', '优秀 is excellent. The envelope has a red cross: nothing excellent there!')], 表扬: ['xapraise', V('表扬 là khen. Thư quay về thì chẳng ai khen!', '表扬 is praise. Nobody praises a letter that came back!')] } },
  { strip: 'xaseqd', start: '她□了奖学金。', want: '获得', also: ['取得'], signs: ['表现', '取得', '获得'], line: 'rv_s76_seq_won', words: ['获得'], about: V('Tiểu Thụy bên phong bì 奖学金.', 'Xiaorui beside the 奖学金 envelope.'), said: V('', ''),
    oops: { 表现: ['xaperform', V('表现 là thể hiện. Học bổng thì người ta nhận, không “thể hiện”!', '表现 is to perform. You receive a scholarship: you don’t “perform” it!')] } },
];

const certificates = (): Step => found({
  name: V('Bốn tấm giấy khen', 'Four certificates'), label: V('Tìm giấy khen của Tiểu Thụy', 'Find Xiaorui’s certificate'), button: V('Tấm này', 'This one'),
  say: V('Bốn tấm giấy khen còn trống chữ khen. Tấm nào đề tên 小瑞?', 'Four certificates, and none has its award word yet. Which one is made out to 小瑞?'),
  after: V('Đúng là của 小瑞! Giờ viết chữ khen lên nào.', 'This one is for 小瑞! Now write the award word on it.'),
  items: [['man', 'xacertman'], ['rui', 'xacertrui'], ['an', 'xacertan'], ['yu', 'xacertyu']], want: 'rui', win: 'xacertrui', line: 'rv_s76_cert', next: 'rv_s76c_write',
  no: V('Tên trên tấm này không phải 小瑞. Đọc tên lại cho kỹ rồi chọn nhé!', 'The name on this one is not 小瑞. Read the names again, and choose!'),
});

const THREE: Record<string, Step> = {
  rv_s76c_intro: inside(halves(tell({
    who: 'villager', name: () => RUI, line: () => 'rv_s76_party', next: 'rv_s76c_teach1', watch: ROOM,
    enter: () => { fresh(); show('xaform', -2.6, -3.8, .95); rui(-.1, -2.6, { r: .3, mood: 'cheer' }); master(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Mọi người đang nghĩ em ấy trượt, thì Tiểu Thụy bỗng cười: chiều hôm ấy em còn cùng mọi người ăn mừng cơ mà! “那天下午，我们一起庆祝过。”', 'Just when everyone is sure she failed, Xiaorui laughs: she remembers celebrating that afternoon! “那天下午，我们一起庆祝过。”'),
  }))),
  rv_s76c_teach1: inside(teach({
    who: 'sandy', next: 'rv_s76c_signs',
    list: [
      { ch: '现', word: '表现', only: PARTS.现, say: V('王 ở trái. Viết 见 nhìn thấy ở phải: 现, hiện ra. 表 + 现: THỂ HIỆN!', '王 is on the left. Write 见, to see, on the right: 现, to appear. 表 + 现: to PERFORM!'), does: alone('xaperform') },
      { ch: '功', word: '成功', only: PARTS.功, say: V('工 ở trái. Viết 力 sức ở phải: 功, công lao. 成 + 功: THÀNH CÔNG!', '工 is on the left. Write 力, strength: 功, an achievement. 成 + 功: SUCCESS!'), does: alone('xasuccess') },
      { ch: '败', word: '失败', only: PARTS.败, say: V('贝 ở trái. Viết 攵 gõ ở phải: 败, hỏng. 失 + 败: THẤT BẠI!', '贝 is on the left. Write 攵, to strike: 败, to break. 失 + 败: FAILURE!'), does: alone('xafail') },
    ],
    after: V('成功 hay 失败 còn tùy việc gì!', 'Whether it is 成功 or 失败 depends on which job you mean!'),
  })),
  rv_s76c_signs: inside(impostor({
    who: 'sandy', words: ['表现', '成功', '失败', '聚会', '红包', '干杯'], next: 'rv_s76c_hear1',
    say: V('Trên tường dán ảnh cũ, mỗi lượt có một nhãn sai. Tấm nào?', 'Old photos hang on the wall, and each time one label is wrong. Which one?'),
    after: V('Ảnh đúng nhãn hết rồi. Giờ nghe nhé!', 'Every photo has its label. Now listen!'),
    rounds: [
      { said: V('Đúng! Giơ tay trên sân là 表现. Thêm lượt.', 'Right! The raised arms on the court are 表现. Once more.'), stands: [
        { hz: '聚会', under: thing('xaperform', .9), lies: true, truth: '表现', words: ['聚会', '表现'] },
        { hz: '成功', under: thing('xasuccess', .9), no: V('Băng rôn 成功: đúng rồi.', 'The banner says 成功: right.'), words: ['成功'] },
        { hz: '失败', under: thing('xafail', .9), no: V('Khối đổ, mặt buồn: 失败 đúng rồi.', 'Blocks down and a glum face: 失败 is right.'), words: ['失败'] },
      ] },
      { said: V('Đúng! Cả nhóm reo mừng là 成功. Lượt nữa.', 'Right! A cheering group is 成功. Again.'), stands: [
        { hz: '红包', under: thing('xasuccess', .9), lies: true, truth: '成功', words: ['红包', '成功'] },
        { hz: '表现', under: thing('xaperform', .9), no: V('Trình diễn trên sân: 表现 đúng rồi.', 'A show on the court: 表现 is right.'), words: ['表现'] },
        { hz: '失败', under: thing('xafail', .9), no: V('Đổ hết rồi: 失败 đúng rồi.', 'It all fell down: 失败 is right.'), words: ['失败'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '干杯', under: thing('xafail', .9), lies: true, truth: '失败', words: ['干杯', '失败'] },
        { hz: '成功', under: thing('xasuccess', .9), no: V('Hoạt động vui vẻ: 成功 đúng rồi.', 'A happy event: 成功 is right.'), words: ['成功'] },
        { hz: '表现', under: thing('xaperform', .9), no: V('Người thể hiện mình: 表现 đúng rồi.', 'Somebody showing what they can do: 表现 is right.'), words: ['表现'] },
      ] },
    ],
  })),
  rv_s76c_hear1: inside(heard(MASTER, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s76c_ink1', name: () => MASTER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Thầy kể lại chiều hôm đó. Nghe rồi tới đúng hình!', 'The examiner remembers that afternoon. Listen, and go to the right picture!'),
    after: V('表现, 成功, 失败: bạn nghe rõ cả ba!', '表现, 成功, 失败: you heard all three!'),
  }))),
  rv_s76c_ink1: inside(mend({
    who: 'tripitaka', words: ['表现', '成功', '失败'], trace: true, hide: true, next: 'rv_s76c_teach2',
    get only() { return { 现: PARTS.现, 功: PARTS.功, 败: PARTS.败 }; },
    holes: [
      { hz: '表现', at: 1, caption: V('thể hiện', 'to perform'), line: '表现' },
      { hz: '成功', at: 1, caption: V('thành công', 'success'), line: '成功' },
      { hz: '失败', at: 1, caption: V('thất bại', 'failure'), line: '失败' },
    ],
    say: i => [V('Nước đổ vào album! “THỂ HIỆN”: chữ cuối, 现.', 'Water in the album! “To PERFORM”: the last character, 现.'), V('“THÀNH CÔNG”: chữ cuối, 功.', '“SUCCESS”: the last character, 功.'), V('“THẤT BẠI”: chữ cuối, 败.', '“FAILURE”: the last character, 败.')][i],
    after: V('Album lại đẹp như mới. Giờ học về giải thưởng!', 'The album looks new again. Now for the prizes!'),
  })),
  rv_s76c_teach2: inside(teach({
    who: 'tripitaka', next: 'rv_s76c_read',
    list: [
      { ch: '获', word: '获得', only: PARTS.获, say: V('Phần dưới có sẵn. Viết 艹 cỏ ở trên: 获, bắt được. 获 + 得: GIÀNH ĐƯỢC!', 'The bottom is there. Write 艹, grass, on top: 获, to catch. 获 + 得: to WIN!'), does: alone('xawin') },
      { ch: '取', word: '取得', only: PARTS.取, say: V('耳 tai ở trái. Viết 又 bàn tay ở phải: 取, lấy. 取 + 得: ĐẠT ĐƯỢC!', '耳, an ear, is on the left. Write 又, a hand: 取, to take. 取 + 得: to ACHIEVE!'), does: alone('xaachieve') },
      { ch: '优', word: '优秀', only: PARTS.优, say: V('亻 người ở trái. Viết 尤 ở phải: 优, giỏi hơn. 优 + 秀: XUẤT SẮC!', '亻, a person, is on the left. Write 尤 on the right: 优, better. 优 + 秀: EXCELLENT!'), does: alone('xaexcellent') },
      { ch: '秀', word: '优秀', only: PARTS.秀, say: V('禾 lúa ở trên. Viết 乃 ở dưới: 秀, lúa trổ bông. 优 + 秀: XUẤT SẮC!', '禾, grain, is on top. Write 乃 below: 秀, the grain in flower. 优 + 秀: EXCELLENT!'), does: alone('xaexcellent') },
    ],
    after: V('获得 và 取得 đều là đạt được, còn 优秀 là xuất sắc!', '获得 and 取得 are both to gain, and 优秀 is excellent!'),
  })),
  rv_s76c_read: inside(readTo({
    who: 'sandy', name: V('Sổ vàng của trường', 'The school’s book of honour'), label: GO, button: HERE, words: ['获得', '取得', '优秀'], row: WINS, next: 'rv_s76c_hear2',
    say: V('Sổ vàng có ba dòng. Đọc từng dòng: nó nói về hình nào?', 'The book of honour has three lines. Read each one: which picture is it about?'),
    after: V('Tên của Tiểu Thụy cũng có trong sổ vàng!', 'Xiaorui’s name is in the book of honour too!'),
    notices: [
      { line: 'rv_s76_win', words: ['获得'], need: 'win', meant: LINE_C.win, said: V('Đúng: giành hạng nhất! Dòng tiếp theo.', 'Right: first place! Next line.') },
      { line: 'rv_s76_achieve', words: ['取得'], need: 'achieve', meant: LINE_C.achieve, said: V('Đúng: thành tích tốt! Còn một dòng.', 'Right: good results! One left.') },
      { line: 'rv_s76_excellent', words: ['优秀'], need: 'excellent', meant: LINE_C.excellent, said: V('', '') },
    ],
  })),
  rv_s76c_hear2: inside(heard(RUI, hearFour({
    row: WINS, calls: WIN_CALLS, next: 'rv_s76c_say', name: () => RUI, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Thụy đọc sổ vàng cho cả lớp. Nghe rồi tới đúng hình!', 'Xiaorui reads the book of honour to the class. Listen, and go to the right picture!'),
    after: V('Thầy giáo lau kính: thầy đã không biết tin vui này!', 'The examiner wipes his glasses: he never heard this good news!'),
  }))),
  rv_s76c_say: inside(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['她', '的', '考试', '成功', '取得', '很', '好', '成绩', '寄', '信', '失败', '没有'], whole: true, next: 'rv_s76c_ink2',
    after: V('Cả lớp hiểu ra: người ta chỉ gửi thư hỏng thôi!', 'The class sees it: only the letter failed!'), rounds: ASKS_C,
  }))),
  rv_s76c_ink2: inside(mend({
    who: 'tripitaka', words: ['获得', '取得', '优秀', '失败'], hide: true, next: 'rv_s76c_outcomes',
    get only() { return { 获: PARTS.获, 取: PARTS.取, 优: PARTS.优, 败: PARTS.败 }; },
    holes: [
      { hz: '获得', at: 0, caption: V('giành được', 'to win'), line: '获得' },
      { hz: '取得', at: 0, caption: V('đạt được', 'to achieve'), line: '取得' },
      { hz: '优秀', at: 0, caption: V('xuất sắc', 'excellent'), line: '优秀' },
      { hz: '失败', at: 1, caption: V('thất bại', 'failure'), line: '失败' },
    ],
    say: i => [V('Viết vào sổ vàng từ trí nhớ! “GIÀNH ĐƯỢC”: chữ đầu, 获.', 'Write in the book of honour from memory! “To WIN”: the first character, 获.'), V('“ĐẠT ĐƯỢC”: chữ đầu, 取.', '“To ACHIEVE”: the first character, 取.'), V('“XUẤT SẮC”: chữ đầu, 优.', '“EXCELLENT”: the first character, 优.'), V('“THẤT BẠI”: chữ cuối, 败.', '“FAILURE”: the last character, 败.')][i],
    after: V('Sổ vàng đẹp quá! Giờ tách chuyện thi và chuyện thư ra.', 'What a fine book! Now let us tell the exam from the letter.'),
  })),
  rv_s76c_outcomes: inside(outcomes()),
  rv_s76c_words: inside(finishing(AFTERNOON, {
    who: 'sandy', name: () => V('Ảnh chiều hôm đó', 'Photos of that afternoon'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['表现', '成功', '失败', '获得'], next: 'rv_s76c_cert', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Thi thì thành công, chỉ có lá thư là thất bại. Giờ tới giấy khen!', 'The exam succeeded and only the letter failed. Now the certificate!'),
  })),
  rv_s76c_cert: inside(certificates()),
  rv_s76c_write: inside(mend({
    who: 'tripitaka', words: ['优秀'], hide: true, next: 'rv_s76c_pig',
    get only() { return { 优: PARTS.优, 秀: PARTS.秀 }; },
    holes: [{ hz: '优秀', at: [0, 1], caption: V('xuất sắc', 'excellent'), line: '优秀' }],
    say: () => V('Viết chữ khen lên giấy khen của 小瑞: “XUẤT SẮC”.', 'Write the award word on 小瑞’s certificate: “EXCELLENT”.'),
    after: V('Giấy khen xong rồi! Lần này không ai được phép đóng dấu nhầm.', 'The certificate is done! This time nobody may stamp it wrongly.'),
  })),
  rv_s76c_pig: inside(readable(lies({
    words: ['成功', '失败', '取得', '优秀'], next: 'rv_s76c_film',
    say: V('Bát Giới kể lại chuyện bằng ảnh. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy tells the story with the pictures. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới nói hắn thất bại duy nhất lần ăn bánh thứ mười hai.', 'Pigsy says his only 失败 was the twelfth bun.'),
    rounds: [
      { line: lineOf('rv_s76_success'), honest: true, words: ['成功'], no: V('Băng rôn 成功, cả nhóm cười: nói đúng!', 'The 成功 banner and a happy group: it is true!'), scene: () => show('xasuccess', 1.4, .1, .95) },
      { line: lineOf('rv_s76_achieve'), honest: true, words: ['取得'], no: V('Cột điểm đi lên: 取得好成绩 nói đúng!', 'Rising columns: 取得好成绩 is true!'), scene: () => show('xaachieve', 1.4, .1, .95) },
      { line: lineOf('rv_s76_fail'), honest: false, words: ['失败'], no: V('Đây là người giành cúp, đâu có ai 失败!', 'This one won a cup. Nobody is 失败 here!'), scene: () => show('xawin', 1.4, .1, .95) },
      { line: lineOf('rv_s76_excellent'), honest: false, words: ['优秀'], no: V('Đây là khối xếp đổ, đâu có cô giáo 优秀 nào!', 'That is a heap of blocks. There is no 优秀 teacher there!'), scene: () => show('xafail', 1.4, .1, .95) },
    ],
  }))),
  rv_s76c_film: inside(halves(tell({
    who: 'villager', name: () => MASTER, line: () => 'rv_s76_passed', next: 'rv_s76c_end', watch: ROOM,
    enter: () => { show('xacertrui', -2.6, -3.8, .95); master(-.1, -2.6, { r: .4, mood: 'cheer' }); rui(1.5, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .7); sfx.good(); burst(.8, 2, -2.4, 34, [0xf2c14e, 0xffb0c0, 0xffffff]); },
    text: () => V('Phong bì thư báo đỗ quay về còn nguyên niêm phong: con dấu “không thành công” là của bưu điện. Thầy giám khảo đứng dậy, nói thật to: “她通过了考试。”', 'The envelope with the good news came back still sealed: the “unsuccessful” stamp was the post’s. The old examiner stands up and says loudly: “她通过了考试。”'),
  }))),
  rv_s76c_end: inside({
    who: 'wukong', read: true, apart: true, next: 'rv_s77a_intro', watch: () => ROOM, card: () => wonCard(EXAM_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s76a_intro') }],
    enter: () => { show('xamachine', -2.6, -3.8, .95); master(-.1, -2.7, { r: .2, mood: 'cheer' }); rui(1.8, -2.6, { r: -.2, mood: 'wave' }); place(4.9, .6); tomorrow(...EXAM_C); sfx.win(); later(.6, () => say(lineOf('rv_s76_next'))); },
    say: V('Tiểu Thụy đỗ rồi, giờ em ấy đang thiết kế máy chia thư để không lá thư nào lạc nữa! Buổi phỏng vấn đang diễn ra ở phòng bên. Hôm khác mình ghé nhé.', 'Xiaorui passed, and now she is designing a sorting machine so that no letter goes astray again! Her interview is in the next room. We’ll call on another day.'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s76a_intro'], [TWO, 'rv_s76b_intro'], [THREE, 'rv_s76c_intro']] as const) onMeadow(steps, from, V('Kỳ thi không ai trượt', 'The exam nobody failed'));
