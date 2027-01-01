// The survey of nobody (design/stage-89-plan.md): Stage 89, the thirty-sixth of Land 4 (HSK 4).
// Everybody is there, and the attendance says nobody: the clerk counted the stamps the sorter sent back, and the warden counted people.
// Chapter 89A keeps the estimate apart from the report, chapter 89B counts each person once, and chapter 89C never takes silence for absence.
import { sfx, say } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, solved, to, type Step, type Target } from '../play/play';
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
export const SURVEY_A = ['调查', '情况', '目前', '实际', '实际上', '估计', '结果'];
export const SURVEY_B = ['人数', '人员', '少数', '分为', '部分', '其中', '全'];
export const SURVEY_C = ['全部', '全都', '所有', '基本上', '普遍', '许多'];

type Both = ReturnType<typeof V>;
const WARDEN = V('Bà trưởng làng', 'The warden'), CLERK = V('Cô văn thư', 'The clerk');

/** In the clerk's office and in the hall, by day. */
const office = (s: Step): Step => { const { enter } = s; return at('office')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
const hall = (s: Step): Step => { const { enter } = s; return at('gym')(Object.assign(s, { enter: () => { hour(.35); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const warden: Put = (x, z, more = {}) => put('warden', x, z, more), clerk: Put = (x, z, more = {}) => put('clerk', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the warden is glad when it is right, and Pigsy stands among heads that are not there when it is not. */
const acts = (turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) warden(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(right ? good[turn()] : 'svdotted', 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];

/** Three boards in a row, one of which is true of what is heard. It asks for no word, so it counts for none. */
interface Board { id: string; strip: Thing; no?: Both; /** What a wrong one brings out, behind the boards, for a moment. */ gag?: Thing }
function boards(o: { line: string; next: string; who: Step['who']; name: () => Both; label: Both; button: Both; say: Both; after: Both; said: string; won: Thing; list: readonly Board[] }): Step {
  const X = [-2.8, 0, 2.8];
  const lay = (): void => { clearCloth(); clearProps(); o.list.forEach((b, i) => show(b.strip, X[i], -.7, 1.22)); };
  return {
    who: o.who, name: o.name, label: o.label, next: o.next, apart: true, watch: () => FOUR, say: o.say, after: o.after,
    get line() { return lineOf(o.line); },
    enter: () => { lay(); place(2.8, 4.8); },
    go: (): Target[] => o.list.map((b, i): Target => ({ x: X[i], z: 1.1, reach: 1.3, y: 3.4, id: b.id, button: o.button, ...b.no
      ? { no: b.no, act: () => { if (b.gag) { show(b.gag, 0, -3.6, 1.5); later(2.5, lay); } } }
      : { act: () => { clearCloth(); show(o.won, 0, -1.9, 1.1); warden(-3.4, -1.3, { r: .4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf(o.said)); } } })),
  };
}

// ---- Chapter 89A: Estimate first ------------------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  now: one(0, 'svnow', 'Tờ lịch khoanh ngày hôm nay, người vẫn ngồi bàn cũ: 目前.', 'A calendar ringed on today, and somebody at the same desk: 目前.', .9),
  ask: one(1, 'svask', 'Người cầm bảng hỏi đang hỏi ý kiến mọi người: 调查.', 'Somebody with a clipboard asks people what they think: 调查.', .9),
  real: one(2, 'svreal', 'Đoán thì nét đứt, đếm thật thì người thật: 实际情况.', 'The guess is dotted and the count is real people: 实际情况.', .9),
  state: one(3, 'svstate', 'Một người đọc từng điều cho người nghe rõ: 具体情况.', 'Somebody hears every detail of the matter: 具体情况.', .9),
};
const LINE_A = {
  ask: V('我们正在调查大家对这个产品的意见: đang ĐIỀU TRA ý kiến.', '我们正在调查大家对这个产品的意见: a SURVEY of opinions.'),
  state: V('请你告诉我事情的具体情况: TÌNH HÌNH cụ thể.', '请你告诉我事情的具体情况: the DETAILS of the situation.'),
  now: V('目前我还没有换工作的打算: HIỆN TẠI chưa định đổi việc.', '目前我还没有换工作的打算: FOR NOW, no plan to change jobs.'),
  real: V('我们应该根据实际情况决定: theo tình hình THỰC TẾ.', '我们应该根据实际情况决定: decide by the ACTUAL situation.'),
  fact: V('这件事看起来很难，实际上很简单: THỰC RA rất dễ.', '这件事看起来很难，实际上很简单: it is IN FACT simple.'),
  guess: V('路上有点堵车，我估计会晚到: tôi ĐOÁN sẽ đến muộn.', '路上有点堵车，我估计会晚到: I RECKON I will be late.'),
  result: V('考试结果明天才会出来: KẾT QUẢ mai mới có.', '考试结果明天才会出来: the RESULT comes tomorrow.'),
};
const CALLS_A: Call[] = [
  { need: 'ask', words: ['调查'], short: 'rv_s89_survey', full: 'rv_s89_survey_not', meant: LINE_A.ask },
  { need: 'now', words: ['目前'], short: 'rv_s89_now', full: 'rv_s89_now_not', meant: LINE_A.now },
  { need: 'state', words: ['情况'], short: 'rv_s89_state', full: 'rv_s89_state_not', meant: LINE_A.state },
  { need: 'real', words: ['实际'], short: 'rv_s89_real', full: 'rv_s89_real_not', meant: LINE_A.real },
];
const NOTES: Row = {
  result: one(0, 'svresult', 'Phong bì còn dán kín, lịch ghi ngày mai: 结果明天才出来.', 'A sealed envelope and tomorrow’s page: 结果明天才出来.', .9),
  spare: spare(1),
  guess: one(2, 'svguess', 'Xe cộ kẹt cứng, đồng hồ còn đó: 估计会晚到.', 'Cars stuck in a jam, and a clock: 估计会晚到.', .9),
  fact: one(3, 'svfact', 'Mớ rối trông khó, mở ra chỉ một cái nút: 实际上很简单.', 'A knot that looks hard opens onto one button: 实际上很简单.', .9),
};
const NOTE_CALLS: Call[] = [
  { need: 'guess', words: ['估计'], short: 'rv_s89_guess', full: 'rv_s89_guess_not', meant: LINE_A.guess },
  { need: 'result', words: ['结果'], short: 'rv_s89_result', full: 'rv_s89_result_not', meant: LINE_A.result },
  { need: 'fact', words: ['实际上'], short: 'rv_s89_fact', full: 'rv_s89_fact_not', meant: LINE_A.fact },
];

let turnA = 0;
const askA = (): void => { warden(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show('svsheet', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['svask', 'svstate', 'svguess']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['我们', '小猫'], ['正在', '昨天'], ['调查', '睡觉']], want: ['我们', '正在', '调查'], about: ['我们', '正在', '调查'], line: lineOf('rv_s89_ask_survey'), does: actA,
    say: V('Bà trưởng làng gõ cửa từng nhà. Nói: CHÚNG TÔI ĐANG ĐIỀU TRA.', 'The warden knocks at every door. Say: WE ARE TAKING A SURVEY.'), said: V('Đúng! Cửa mở ra. Giờ hỏi tình hình.', 'Right! The door opens. Now ask how things are.'),
    gag: got => told(got.join(''), `${{ 我们: 'Chúng tôi', 小猫: 'Mèo con' }[got[0]]} ${{ 正在: 'đang', 昨天: 'hôm qua' }[got[1]]} ${{ 调查: 'điều tra', 睡觉: 'ngủ' }[got[2]]}.`, `${{ 我们: 'We', 小猫: 'The kitten' }[got[0]]} ${{ 正在: 'now', 昨天: 'yesterday' }[got[1]]} ${{ 调查: 'survey', 睡觉: 'sleep' }[got[2]]}.`, [
      V('Con mèo cầm bảng hỏi đi khắp làng, chẳng ai dám trả lời. CHÚNG TÔI là 我们.', 'A kitten goes round with the clipboard, and nobody dares answer. WE is 我们.'), V('Chuyện hôm qua thì ai cũng quên mất rồi. ĐANG là 正在.', 'Everybody has forgotten about yesterday. RIGHT NOW is 正在.'), V('Bát Giới đắp chăn ngủ ngay trên bậc cửa. ĐIỀU TRA là 调查.', 'Pigsy tucks himself in on the doorstep. To SURVEY is 调查.')], got, ['我们', '正在', '调查']) },
  { slots: [['请告诉我', '请喂小猫'], ['现在的', '明年的'], ['情况', '蛋糕']], want: ['请告诉我', '现在的', '情况'], about: ['告诉', '现在', '情况'], line: lineOf('rv_s89_ask_state'), does: actA,
    say: V('Một bà cụ ra mở cửa. Nói: XIN CHO TÔI BIẾT TÌNH HÌNH HIỆN NAY.', 'An old woman opens the door. Say: PLEASE TELL ME HOW THINGS ARE NOW.'), said: V('Đúng! Bà kể: nhà có ba người. Người cuối.', 'Right! She says three people live here. The last one.'),
    gag: got => told(got.join(''), `${{ 请告诉我: 'Xin cho tôi biết', 请喂小猫: 'Xin cho mèo ăn' }[got[0]]} ${{ 情况: 'tình hình', 蛋糕: 'cái bánh' }[got[2]]} ${{ 现在的: 'hiện nay', 明年的: 'sang năm' }[got[1]]}.`, `${{ 请告诉我: 'Please tell me', 请喂小猫: 'Please feed the kitten' }[got[0]]} about the ${{ 现在的: 'present', 明年的: 'next year’s' }[got[1]]} ${{ 情况: 'situation', 蛋糕: 'cake' }[got[2]]}.`, [
      V('Bà cụ bế con mèo ra, chẳng hiểu gì. NÓI CHO TÔI là 告诉我.', 'The old woman brings out the cat, quite lost. TELL ME is 告诉我.'), V('Chuyện sang năm thì ai mà biết được. HIỆN NAY là 现在.', 'Who could know about next year? NOW is 现在.'), V('Bà bưng cả cái bánh ra, tờ khảo sát dính kem. TÌNH HÌNH là 情况.', 'Out comes a whole cake, and the form gets cream on it. The SITUATION is 情况.')], got, ['请告诉我', '现在的', '情况']) },
  { slots: [['我估计', '我唱歌'], ['客人', '小猫'], ['会晚到', '会飞']], want: ['我估计', '客人', '会晚到'], about: ['估计', '客人', '会'], line: lineOf('rv_s89_ask_late'), does: actA,
    say: V('Khách chưa tới đủ. Nói: TÔI ĐOÁN KHÁCH SẼ ĐẾN MUỘN.', 'Some guests are still missing. Say: I RECKON THE GUESTS WILL BE LATE.'),
    gag: got => told(got.join(''), `${{ 我估计: 'Tôi đoán', 我唱歌: 'Tôi hát' }[got[0]]} ${{ 客人: 'khách', 小猫: 'mèo con' }[got[1]]} ${{ 会晚到: 'sẽ đến muộn', 会飞: 'biết bay' }[got[2]]}.`, `${{ 我估计: 'I reckon', 我唱歌: 'I sing that' }[got[0]]} the ${{ 客人: 'guests', 小猫: 'kitten' }[got[1]]} ${{ 会晚到: 'will be late', 会飞: 'can fly' }[got[2]]}.`, [
      V('Bà trưởng làng phải bịt tai, chẳng ghi được con số nào. TÔI ĐOÁN là 我估计.', 'The warden covers her ears and writes no number at all. I RECKON is 我估计.'), V('Bà ghi mèo con vào danh sách khách. KHÁCH là 客人.', 'The kitten goes on the guest list. A GUEST is 客人.'), V('Cả làng ngửa cổ lên trời chờ khách bay xuống. ĐẾN MUỘN là 晚到.', 'The whole village looks up for guests to fly in. TO ARRIVE LATE is 晚到.')], got, ['我估计', '客人', '会晚到']) },
];

const ONE: Record<string, Step> = {
  rv_s89a_intro: office(halves(tell({
    who: 'villager', name: () => WARDEN, line: () => 'rv_s89_count', next: 'rv_s89a_teach1', watch: ROOM,
    enter: () => { fresh(); show('svsheet', -2.6, -3, .95); warden(.2, -2.6, { r: -.2, mood: 'wave' }); clerk(2.6, -2.8, { r: -.4 }); place(4.9, .7); },
    text: () => V('Làng đông đủ, mà sổ điểm danh ghi 0 người. Cô văn thư đếm tem máy chia thư trả về.', 'Everybody is here, but the roll says nobody. The clerk counted stamps the sorter sent back.'),
  }))),
  rv_s89a_teach1: office(teach({
    who: 'sandy', next: 'rv_s89a_signs',
    list: [
      { ch: '调', word: '调查', only: PARTS.调, say: V('讠 lời nói có sẵn. Viết 周 bên phải: 调, dò hỏi. 调 + 查: ĐIỀU TRA!', '讠, speech, is there. Write 周 on the right: 调. 调 + 查: to SURVEY!'), does: alone('svask') },
      { ch: '况', word: '情况', only: PARTS.况, say: V('冫 có sẵn. Viết 兄 bên phải: 况. 情 + 况: TÌNH HÌNH!', '冫 is there. Write 兄 on the right: 况. 情 + 况: the SITUATION!'), does: alone('svstate') },
      { ch: '目', word: '目前', say: V('目: con mắt. 目前 là trước mắt: HIỆN TẠI!', '目 is an eye. 目前 is what is before your eyes: AT PRESENT!'), does: alone('svnow') },
      { ch: '际', word: '实际', only: PARTS.际, say: V('阝 gò đất có sẵn. Viết 示 bên phải: 际. 实 thật + 际: THỰC TẾ!', '阝, a mound, is there. Write 示 on the right: 际. 实, real, + 际: the ACTUAL thing!'), does: alone('svreal') },
    ],
    after: V('Muốn biết 实际情况 thì phải 调查, chứ đừng chỉ nhìn sổ.', 'To know the 实际情况 you must 调查, and not only read a list.'),
  })),
  rv_s89a_signs: office(impostor({
    who: 'sandy', words: ['调查', '情况', '目前', '实际', '工资', '粗心', '重点'], next: 'rv_s89a_hear1',
    say: V('Gió lật tung bảng khảo sát, mỗi lượt có một nhãn dán nhầm. Cái nào?', 'The wind has muddled the survey board, and each time one label is wrong. Which one?'),
    after: V('Nhãn đúng hết. Giờ nghe cô văn thư báo cáo!', 'The labels are right. Now hear the clerk’s report!'),
    rounds: [
      { said: V('Đúng! Cầm bảng đi hỏi là 调查. Thêm lượt nữa.', 'Right! Going round with a clipboard is 调查. Once more.'), stands: [
        { hz: '目前', under: thing('svnow', .9), no: V('Ngày hôm nay được khoanh: 目前 đúng rồi.', 'Today is ringed: 目前 is right.'), words: ['目前'] },
        { hz: '粗心', under: thing('svask', .9), lies: true, truth: '调查', words: ['粗心', '调查'] },
        { hz: '实际', under: thing('svreal', .9), no: V('Đếm người thật: 实际 đúng rồi.', 'Real people counted: 实际 is right.'), words: ['实际'] },
      ] },
      { said: V('Đúng! Kể rõ từng điều là 情况. Lượt cuối.', 'Right! Hearing each detail is 情况. Last one.'), stands: [
        { hz: '调查', under: thing('svask', .9), no: V('Bảng hỏi và người trả lời: 调查 đúng rồi.', 'A form and people to ask: 调查 is right.'), words: ['调查'] },
        { hz: '重点', under: thing('svstate', .9), lies: true, truth: '情况', words: ['重点', '情况'] },
        { hz: '目前', under: thing('svnow', .9), no: V('Lịch hôm nay: 目前 đúng rồi.', 'Today’s page: 目前 is right.'), words: ['目前'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '实际', under: thing('svreal', .9), no: V('Người thật đếm thật: 实际 đúng rồi.', 'Real people, really counted: 实际 is right.'), words: ['实际'] },
        { hz: '工资', under: thing('svnow', .9), lies: true, truth: '目前', words: ['工资', '目前'] },
        { hz: '情况', under: thing('svstate', .9), no: V('Kể rõ sự việc: 情况 đúng rồi.', 'The whole matter told: 情况 is right.'), words: ['情况'] },
      ] },
    ],
  })),
  rv_s89a_hear1: office(heard(CLERK, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s89a_ink1', name: () => CLERK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô văn thư đọc báo cáo. Nghe rồi tới đúng hình!', 'The clerk reads out the report. Listen, and go to the right picture!'),
    after: V('Điều tra, tình hình, hiện tại, thực tế: không lẫn chút nào!', 'Survey, situation, present, reality: none mixed up!'),
  }))),
  rv_s89a_ink1: office(mend({
    who: 'tripitaka', words: ['调查', '情况', '目前', '实际'], trace: true, hide: true, next: 'rv_s89a_teach2',
    get only() { return { 调: PARTS.调, 况: PARTS.况, 际: PARTS.际 }; },
    holes: [
      { hz: '调查', at: 0, caption: V('điều tra', 'to survey'), line: '调查' },
      { hz: '情况', at: 1, caption: V('tình hình', 'the situation'), line: '情况' },
      { hz: '目前', at: 0, caption: V('hiện tại', 'at present'), line: '目前' },
      { hz: '实际', at: 1, caption: V('thực tế', 'the actual thing'), line: '实际' },
    ],
    say: i => [V('Sổ bị nhòe! “ĐIỀU TRA”: chữ đầu, 调.', 'The notes are smudged! “TO SURVEY”: the first character, 调.'), V('“TÌNH HÌNH”: chữ cuối, 况.', '“THE SITUATION”: the last character, 况.'), V('“HIỆN TẠI”: chữ đầu, 目.', '“AT PRESENT”: the first character, 目.'), V('“THỰC TẾ”: chữ cuối, 际.', '“THE ACTUAL THING”: the last character, 际.')][i],
    after: V('Sổ đọc được rồi. Còn phần con số đoán.', 'The notes can be read. The guessed numbers are left.'),
  })),
  rv_s89a_teach2: office(teach({
    who: 'tripitaka', next: 'rv_s89a_read',
    list: [
      { ch: '上', word: '实际上', say: V('上: ở trên. 实际 + 上: THỰC RA, trên thực tế!', '上 is “on”. 实际 + 上: IN FACT!'), does: alone('svfact') },
      { ch: '估', word: '估计', only: PARTS.估, say: V('亻 người có sẵn. Viết 古 bên phải: 估. 估 + 计 tính: ƯỚC CHỪNG!', '亻, a person, is there. Write 古 on the right: 估. 估 + 计, to count: to ESTIMATE!'), does: alone('svguess') },
      { ch: '结', word: '结果', only: PARTS.结, say: V('纟 sợi tơ có sẵn. Viết 吉 bên phải: 结, kết. 结 + 果 quả: KẾT QUẢ!', '纟, silk, is there. Write 吉 on the right: 结, to tie. 结 + 果, fruit: the RESULT!'), does: alone('svresult') },
    ],
    after: V('估计 là đoán, 结果 là chuyện đã rõ: đừng để lẫn!', '估计 is a guess and 结果 is what came out: keep them apart!'),
  })),
  rv_s89a_read: office(readTo({
    who: 'sandy', name: V('Giấy ghim trên bảng', 'Notes pinned to the board'), label: GO, button: HERE, words: ['实际上', '估计', '结果'], row: NOTES, next: 'rv_s89a_hear2',
    say: V('Ba mẩu giấy ghim trên bảng. Đọc từng mẩu: nó nói về hình nào?', 'Three notes are pinned to the board. Read each one: which picture is it about?'),
    after: V('Ba mẩu giấy về đúng chỗ!', 'All three notes are where they belong!'),
    notices: [
      { line: 'rv_s89_fact', words: ['实际上'], need: 'fact', meant: LINE_A.fact, said: V('Đúng: khó mà hoá dễ! Mẩu tiếp theo.', 'Right: it looked hard and is easy! Next note.') },
      { line: 'rv_s89_guess', words: ['估计'], need: 'guess', meant: LINE_A.guess, said: V('Đúng: kẹt xe nên đoán muộn! Còn một mẩu.', 'Right: a jam, so a guess of lateness! One left.') },
      { line: 'rv_s89_result', words: ['结果'], need: 'result', meant: LINE_A.result, said: V('', '') },
    ],
  })),
  rv_s89a_hear2: office(heard(WARDEN, hearFour({
    row: NOTES, calls: NOTE_CALLS, next: 'rv_s89a_say', name: () => WARDEN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà trưởng làng đọc lại các mẩu giấy. Nghe rồi tới đúng hình!', 'The warden reads the notes back. Listen, and go to the right picture!'),
    after: V('Nghe là nhận ra ngay!', 'You know them by ear!'),
  }))),
  rv_s89a_say: office(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['我们', '正在', '调查', '告诉', '现在', '情况', '估计', '客人', '会'], whole: true, next: 'rv_s89a_ink2',
    after: V('Ba nhà đã trả lời. Giờ chép lại cho rõ.', 'Three houses have answered. Now write it down properly.'), rounds: ASKS_A,
  }))),
  rv_s89a_ink2: office(mend({
    who: 'tripitaka', words: ['实际上', '估计', '结果', '调查'], hide: true, next: 'rv_s89a_columns',
    get only() { return { 估: PARTS.估, 结: PARTS.结, 调: PARTS.调 }; },
    holes: [
      { hz: '实际上', at: 2, caption: V('thực ra', 'in fact'), line: '实际上' },
      { hz: '估计', at: 0, caption: V('ước chừng', 'to estimate'), line: '估计' },
      { hz: '结果', at: 0, caption: V('kết quả', 'the result'), line: '结果' },
      { hz: '调查', at: 0, caption: V('điều tra', 'to survey'), line: '调查' },
    ],
    say: i => [V('Viết sổ từ trí nhớ! “THỰC RA”: chữ cuối, 上.', 'Write the notes from memory! “IN FACT”: the last character, 上.'), V('“ƯỚC CHỪNG”: chữ đầu, 估.', '“TO ESTIMATE”: the first character, 估.'), V('“KẾT QUẢ”: chữ đầu, 结.', '“THE RESULT”: the first character, 结.'), V('“ĐIỀU TRA”: chữ đầu, 调.', '“TO SURVEY”: the first character, 调.')][i],
    after: V('Sổ đủ chữ. Giờ viết con số đoán vào đúng cột!', 'The notes are complete. Now put the guess in the right column!'),
  })),
  rv_s89a_columns: office(boards({
    line: 'rv_s89_report', next: 'rv_s89a_pig', who: 'villager', name: () => CLERK, label: V('Bảng nào ghi đúng?', 'Which sheet is right?'), button: V('Lấy bảng này', 'Take this sheet'), said: 'rv_s89_apart', won: 'svcolright',
    say: V('Đoán 20 người, đếm được 12. Bảng nào ghi mỗi số đúng cột?', 'The guess was 20 and the count 12. Which sheet puts each number under its own heading?'),
    after: V('Đoán ở cột đoán, đếm ở cột thực: cột kết quả còn để trống.', 'The guess stays a guess, the count is the report, and the result waits.'),
    list: [
      { id: 'dots', strip: 'svcoldots', gag: 'svdotted', no: V('Viết số đoán vào cột kết quả: cả một đám người chấm chấm hiện ra! 20 là 估计, chưa phải 结果.', 'The guess in the result column: a whole crowd of dotted outlines pops up! 20 is a 估计, not a 结果.') },
      { id: 'right', strip: 'svcolright' },
      { id: 'swap', strip: 'svcolswap', no: V('Đảo rồi: 12 là số đếm được (实际), còn 20 mới là số đoán (估计).', 'Swapped: 12 was counted (实际) and 20 was guessed (估计).') },
    ],
  })),
  rv_s89a_pig: office(readable(lies({
    words: ['目前', '实际上', '估计', '结果'], next: 'rv_s89a_end',
    say: V('Bát Giới đọc chú thích dưới từng hình. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads the caption under each picture. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đòi làm “kết quả” của bữa trưa. Bà trưởng làng bảo: chưa nấu.', 'Pigsy asks to be the result of lunch. The warden says it is not cooked yet.'),
    rounds: [
      { line: lineOf('rv_s89_now'), honest: true, words: ['目前'], no: V('Người vẫn ngồi bàn cũ, lịch khoanh hôm nay: 目前 đúng!', 'The same desk, and today ringed: 目前 is true!'), scene: () => show('svnow', 1.4, .1, .95) },
      { line: lineOf('rv_s89_fact'), honest: false, words: ['实际上'], no: V('Đây là xe kẹt đường, đâu phải mớ rối dễ gỡ!', 'That is a traffic jam, and not a knot that comes undone!'), scene: () => show('svguess', 1.4, .1, .95) },
      { line: lineOf('rv_s89_guess'), honest: false, words: ['估计'], no: V('Đây là phong bì dán kín chờ mai, không phải xe kẹt!', 'That is a sealed envelope for tomorrow, and no traffic jam!'), scene: () => show('svresult', 1.4, .1, .95) },
      { line: lineOf('rv_s89_result'), honest: true, words: ['结果'], no: V('Phong bì còn dán, mai mới biết: 结果明天才会出来 nói đúng!', 'The envelope is sealed until tomorrow: 结果明天才会出来 is true!'), scene: () => show('svresult', 1.4, .1, .95) },
    ],
  }))),
  rv_s89a_end: office({
    who: 'wukong', read: true, apart: true, next: 'rv_s89b_intro', watch: () => ROOM, card: () => wonCard(SURVEY_A, g),
    enter: () => { show('svcolright', -2.6, -3, .95); warden(.2, -2.6, { r: .1, mood: 'cheer' }); clerk(2.6, -2.8, { r: -.4 }); place(4.9, .6); tomorrow(...SURVEY_A); sfx.win(); later(.6, () => say(lineOf('rv_s89_apart'))); },
    say: V('两个数不一样: hai tổng số đã tách ra, đoán một đằng, thực một nẻo. Nghỉ ở đây hay đi tiếp?', '两个数不一样: the two totals are apart, the guess and the count. Rest here, or go on?'),
  }),
};

// ---- Chapter 89B: A person or a slip ------------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  split: one(0, 'svsplit', 'Cả lớp chia làm ba nhóm: 分为三个小组.', 'A class in three groups: 分为三个小组.', .9),
  few: one(1, 'svfew', 'Cả đám im lặng, chỉ hai người biết chuyện: 少数人.', 'A silent crowd, and two who know: 少数人.', .9),
  count: one(2, 'svcount', 'Hàng người dài, đếm từng người một: 人数很多.', 'A long line counted one by one: 人数很多.', .9),
  staff: one(3, 'svstaff', 'Người ở bàn trợ giúp mặc áo làm việc: 工作人员.', 'Somebody in a work vest at the help desk: 工作人员.', .9),
};
const LINE_B = {
  count: V('今年报名参加活动的人数很多: SỐ NGƯỜI đăng ký rất đông.', '今年报名参加活动的人数很多: the NUMBER of people is large.'),
  staff: V('遇到困难时，可以向现场工作人员求助: NHÂN VIÊN tại chỗ.', '遇到困难时，可以向现场工作人员求助: the STAFF on the spot.'),
  few: V('只有少数人知道了这个秘密: chỉ SỐ ÍT người biết.', '只有少数人知道了这个秘密: only a FEW people know.'),
  split: V('我们班分为三个小组: lớp CHIA THÀNH ba nhóm.', '我们班分为三个小组: the class is DIVIDED INTO three groups.'),
  most: V('大部分学生都已经来了: PHẦN LỚN đã tới.', '大部分学生都已经来了: MOST of the students have come.'),
  among: V('我买了三本书，其中一本是小说: TRONG ĐÓ một cuốn là tiểu thuyết.', '我买了三本书，其中一本是小说: ONE OF THEM is a novel.'),
  whole: V('全家人都去机场接他了: CẢ nhà ra đón.', '全家人都去机场接他了: the WHOLE family went to meet him.'),
};
const CALLS_B: Call[] = [
  { need: 'few', words: ['少数'], short: 'rv_s89_few', full: 'rv_s89_few_not', meant: LINE_B.few },
  { need: 'count', words: ['人数'], short: 'rv_s89_heads', full: 'rv_s89_heads_not', meant: LINE_B.count },
  { need: 'split', words: ['分为'], short: 'rv_s89_split', full: 'rv_s89_split_not', meant: LINE_B.split },
  { need: 'staff', words: ['人员'], short: 'rv_s89_staff', full: 'rv_s89_staff_not', meant: LINE_B.staff },
];
const SLIPS: Row = {
  whole: one(0, 'svwhole', 'Cả nhà đứng ở sân bay đợi máy bay: 全家人.', 'A whole family at the airport: 全家人.', .9),
  most: one(1, 'svmost', 'Lớp học đã gần đủ, chỉ vài ghế trống: 大部分.', 'A class nearly full, with two empty chairs: 大部分.', .9),
  among: one(2, 'svamong', 'Ba cuốn sách, một cuốn là tiểu thuyết: 其中一本.', 'Three books, and one is a novel: 其中一本.', .9),
  spare: spare(3),
};
const SLIP_CALLS: Call[] = [
  { need: 'among', words: ['其中'], short: 'rv_s89_among', full: 'rv_s89_among_not', meant: LINE_B.among },
  { need: 'whole', words: ['全'], short: 'rv_s89_whole', full: 'rv_s89_whole_not', meant: LINE_B.whole },
  { need: 'most', words: ['部分'], short: 'rv_s89_most', full: 'rv_s89_most_not', meant: LINE_B.most },
];

let turnB = 0;
const askB = (): void => { warden(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show('svcount', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['svsplit', 'svfew', 'svmost']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['请把大家', '请把鱼'], ['分为', '扔进'], ['两个小组', '两个杯子']], want: ['请把大家', '分为', '两个小组'], about: ['大家', '分为', '小组'], line: lineOf('rv_s89_ask_split'), does: actB,
    say: V('Bà trưởng làng muốn tách người làm việc và khách. Nói: XIN CHIA MỌI NGƯỜI THÀNH HAI NHÓM.', 'The warden wants staff and guests apart. Say: PLEASE DIVIDE EVERYBODY INTO TWO GROUPS.'), said: V('Đúng! Hai nhóm đứng riêng. Tiếp theo.', 'Right! Two groups stand apart. Next.'),
    gag: got => told(got.join(''), `${{ 请把大家: 'Xin đem mọi người', 请把鱼: 'Xin đem con cá' }[got[0]]} ${{ 分为: 'chia thành', 扔进: 'ném vào' }[got[1]]} ${{ 两个小组: 'hai nhóm', 两个杯子: 'hai cái cốc' }[got[2]]}.`, `Please ${{ 分为: 'divide', 扔进: 'throw' }[got[1]]} ${{ 请把大家: 'everybody', 请把鱼: 'the fish' }[got[0]]} into ${{ 两个小组: 'two groups', 两个杯子: 'two cups' }[got[2]]}.`, [
      V('Con cá bị chia đôi, ai cũng khóc theo. MỌI NGƯỜI là 大家.', 'The fish gets two teams and everybody weeps for it. EVERYBODY is 大家.'), V('Bát Giới bế từng người ném vào góc nhà. CHIA THÀNH là 分为.', 'Pigsy picks people up and tosses them into corners. To DIVIDE INTO is 分为.'), V('Cả làng chui vào hai cái cốc, vỡ tan. NHÓM là 小组.', 'The village climbs into two cups, and they crack. A GROUP is 小组.')], got, ['请把大家', '分为', '两个小组']) },
  { slots: [['只有', '全部'], ['少数', '许多'], ['人知道', '人睡觉']], want: ['只有', '少数', '人知道'], about: ['只有', '少数', '知道'], line: lineOf('rv_s89_ask_few'), does: actB,
    say: V('Ai là người làm việc, chỉ vài người biết. Nói: CHỈ SỐ ÍT NGƯỜI BIẾT.', 'Who belongs to the staff is known to only a few. Say: ONLY A FEW PEOPLE KNOW.'), said: V('Đúng! Bà trưởng làng gật đầu. Người cuối.', 'Right! The warden nods. The last one.'),
    gag: got => told(got.join(''), `${{ 只有: 'Chỉ có', 全部: 'Toàn bộ' }[got[0]]} ${{ 少数: 'số ít', 许多: 'rất nhiều' }[got[1]]} ${{ 人知道: 'người biết', 人睡觉: 'người ngủ' }[got[2]]}.`, `${{ 只有: 'Only', 全部: 'All' }[got[0]]} ${{ 少数: 'a few', 许多: 'many' }[got[1]]} people ${{ 人知道: 'know', 人睡觉: 'are asleep' }[got[2]]}.`, [
      V('“Toàn bộ số ít người” nghe rối tung. CHỈ CÓ là 只有.', '“All the few people” is a tangle. ONLY is 只有.'), V('Cả làng kéo tới, ai cũng bảo mình biết. SỐ ÍT là 少数.', 'The whole village turns up, all saying they know. A FEW is 少数.'), V('Số ít người ấy lăn ra ngủ, bí mật ngủ theo. BIẾT là 知道.', 'The few fall asleep, and the secret sleeps with them. To KNOW is 知道.')], got, ['只有', '少数', '人知道']) },
  { slots: [['大部分', '小猫的'], ['客人', '帽子'], ['已经来了', '已经走了']], want: ['大部分', '客人', '已经来了'], about: ['部分', '客人', '已经'], line: lineOf('rv_s89_ask_most'), does: actB,
    say: V('Khách gần đủ cả. Nói: PHẦN LỚN KHÁCH ĐÃ TỚI RỒI.', 'Nearly all the guests are in. Say: MOST OF THE GUESTS HAVE ARRIVED.'),
    gag: got => told(got.join(''), `${{ 大部分: 'Phần lớn', 小猫的: 'Của mèo con' }[got[0]]} ${{ 客人: 'khách', 帽子: 'cái mũ' }[got[1]]} ${{ 已经来了: 'đã tới', 已经走了: 'đã đi' }[got[2]]}.`, `${{ 大部分: 'Most', 小猫的: 'The kitten’s' }[got[0]]} ${{ 客人: 'guests', 帽子: 'hats' }[got[1]]} ${{ 已经来了: 'have arrived', 已经走了: 'have left' }[got[2]]}.`, [
      V('Con mèo ôm chặt mấy vị khách của nó. PHẦN LỚN là 大部分.', 'The cat clings to its own guests. MOST is 大部分.'), V('Bà đếm mũ thay vì đếm người. KHÁCH là 客人.', 'She counts hats instead of people. A GUEST is 客人.'), V('Cả làng tưởng tiệc tàn, lũ lượt ra về. ĐÃ TỚI là 来了.', 'The village thinks the party is over and files out. ARRIVED is 来了.')], got, ['大部分', '客人', '已经来了']) },
];

/** The slips with a word gone. */
const COUNTS: Scene[] = [
  { strip: 'svfew', start: '只有□人知道了这个秘密。', want: '少数', signs: ['部分', '少数', '其中'], line: 'rv_s89_few', words: ['少数'], about: V('Đám đông im phăng phắc, chỉ hai người rỉ tai nhau.', 'A silent crowd, and only two whisper.'), said: V('Đúng: chỉ số ít là 少数. Tờ tiếp theo.', 'Right: only a few is 少数. Next slip.'),
    oops: { 部分: ['svmost', V('“只有部分人” là “chỉ một phần”, còn câu hỏi là chỉ VÀI người thôi: 少数!', '“A part of the people” is not the few that whisper: 少数!')], 其中: ['svamong', V('其中 là “trong số đó”, không đứng trước 人 như thế: 少数!', '其中 means “among them” and cannot sit before 人 like this: 少数!')] } },
  { strip: 'svmost', start: '大□学生都已经来了。', want: '部分', signs: ['少数', '部分', '人员'], line: 'rv_s89_most', words: ['部分'], about: V('Lớp học gần đủ, chỉ hai ghế trống.', 'A class nearly full, with two chairs empty.'), said: V('Đúng: 大部分 là phần lớn. Tờ cuối.', 'Right: 大部分 is most. Last slip.'),
    oops: { 少数: ['svfew', V('Gần đủ cả lớp thì không phải “số ít”: 大部分!', 'Nearly the whole class is no “small number”: 大部分!')], 人员: ['svstaff', V('“大人员” không phải chữ. 人员 là nhân viên: 大部分!', '“大人员” is no word, and 人员 is staff: 大部分!')] } },
  { strip: 'svamong', start: '我买了三本书，□一本是小说。', want: '其中', signs: ['部分', '其中', '全'], line: 'rv_s89_among', words: ['其中'], about: V('Ba cuốn sách, một cuốn được khoanh đỏ.', 'Three books, one ringed in red.'), said: V('', ''),
    oops: { 部分: ['svmost', V('“部分一本” không nói được. “Trong số đó” là 其中!', '“部分一本” is not said. “Among them” is 其中!')], 全: ['svwhole', V('全 là cả, mà chỉ MỘT cuốn là tiểu thuyết: 其中!', '全 is all, and only ONE book is a novel: 其中!')] } },
];

const TWO: Record<string, Step> = {
  rv_s89b_intro: hall(halves(tell({
    who: 'villager', name: () => WARDEN, line: () => 'rv_s89_divide', next: 'rv_s89b_teach1', watch: ROOM,
    enter: () => { fresh(); show('svcount', -2.6, -3.2, .95); warden(.2, -2.6, { r: -.2, mood: 'wave' }); clerk(2.6, -2.8, { r: -.4 }); place(4.9, .7); },
    text: () => V('Ở nhà thi đấu, bà trưởng làng chia người làm việc và khách, để không ai bị đếm hai lần.', 'In the hall the warden parts staff from guests, so that nobody is counted twice.'),
  }))),
  rv_s89b_teach1: hall(teach({
    who: 'sandy', next: 'rv_s89b_signs',
    list: [
      { ch: '数', word: '人数', only: PARTS.数, say: V('娄 có sẵn. Viết 攵 bên phải: 数, đếm. 人 + 数: SỐ NGƯỜI!', '娄 is there. Write 攵 on the right: 数, to count. 人 + 数: the NUMBER of people!'), does: alone('svcount') },
      { ch: '员', word: '人员', only: PARTS.员, say: V('口 có sẵn. Viết 贝 bên dưới: 员. 人 + 员: NHÂN VIÊN!', '口 is there. Write 贝 under it: 员. 人 + 员: STAFF!'), does: alone('svstaff') },
      { ch: '少', word: '少数', say: V('少: ít. 少 + 数: SỐ ÍT!', '少 is few. 少 + 数: a MINORITY!'), does: alone('svfew') },
      { ch: '分', word: '分为', say: V('八 tách ra, 刀 cắt: 分, chia. 分 + 为: CHIA THÀNH!', '八, apart, over 刀, a knife: 分, to divide. 分 + 为: to be DIVIDED INTO!'), does: alone('svsplit') },
    ],
    after: V('人员 và khách 分为 hai nhóm; 人数 vẫn phải cộng đủ.', 'The 人员 and the guests are 分为 two groups, and the 人数 must still add up.'),
  })),
  rv_s89b_signs: hall(impostor({
    who: 'sandy', words: ['人数', '人员', '少数', '分为', '粗心', '工资', '重点'], next: 'rv_s89b_hear1',
    say: V('Bảng tên trên bàn đăng ký bị đảo, mỗi lượt có một tấm dán sai. Cái nào?', 'The cards on the sign-in table are muddled, and each time one is wrong. Which one?'),
    after: V('Bảng đúng cả. Giờ nghe từng người báo!', 'Every card is right. Now listen to each of them!'),
    rounds: [
      { said: V('Đúng! Đếm từng người là 人数. Thêm lượt nữa.', 'Right! Counting people is 人数. Once more.'), stands: [
        { hz: '分为', under: thing('svsplit', .9), no: V('Ba nhóm tách ra: 分为 đúng rồi.', 'Three groups apart: 分为 is right.'), words: ['分为'] },
        { hz: '粗心', under: thing('svcount', .9), lies: true, truth: '人数', words: ['粗心', '人数'] },
        { hz: '人员', under: thing('svstaff', .9), no: V('Người trực bàn: 人员 đúng rồi.', 'Somebody on duty at a desk: 人员 is right.'), words: ['人员'] },
      ] },
      { said: V('Đúng! Người trực bàn là 人员. Lượt cuối.', 'Right! The one on duty is 人员. Last one.'), stands: [
        { hz: '人数', under: thing('svcount', .9), no: V('Đếm 1, 2, 3…: 人数 đúng rồi.', 'Counting 1, 2, 3…: 人数 is right.'), words: ['人数'] },
        { hz: '重点', under: thing('svstaff', .9), lies: true, truth: '人员', words: ['重点', '人员'] },
        { hz: '少数', under: thing('svfew', .9), no: V('Chỉ hai người biết: 少数 đúng rồi.', 'Only two know: 少数 is right.'), words: ['少数'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '分为', under: thing('svsplit', .9), no: V('Ba nhóm: 分为 đúng rồi.', 'Three groups: 分为 is right.'), words: ['分为'] },
        { hz: '工资', under: thing('svfew', .9), lies: true, truth: '少数', words: ['工资', '少数'] },
        { hz: '人员', under: thing('svstaff', .9), no: V('Nhân viên: 人员 đúng rồi.', 'Staff: 人员 is right.'), words: ['人员'] },
      ] },
    ],
  })),
  rv_s89b_hear1: hall(heard(CLERK, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s89b_ink1', name: () => CLERK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô văn thư đọc từng tờ. Nghe rồi tới đúng hình!', 'The clerk reads each slip. Listen, and go to the right picture!'),
    after: V('Người nào tờ nấy!', 'Every slip found its people!'),
  }))),
  rv_s89b_ink1: hall(mend({
    who: 'tripitaka', words: ['人数', '人员', '少数', '分为'], trace: true, hide: true, next: 'rv_s89b_teach2',
    get only() { return { 数: PARTS.数, 员: PARTS.员 }; },
    holes: [
      { hz: '人数', at: 1, caption: V('số người', 'the number of people'), line: '人数' },
      { hz: '人员', at: 1, caption: V('nhân viên', 'staff'), line: '人员' },
      { hz: '少数', at: 0, caption: V('số ít', 'a minority'), line: '少数' },
      { hz: '分为', at: 0, caption: V('chia thành', 'divided into'), line: '分为' },
    ],
    say: i => [V('Bảng điểm danh bị mờ! “SỐ NGƯỜI”: chữ cuối, 数.', 'The roll has faded! “THE NUMBER OF PEOPLE”: the last character, 数.'), V('“NHÂN VIÊN”: chữ cuối, 员.', '“STAFF”: the last character, 员.'), V('“SỐ ÍT”: chữ đầu, 少.', '“A MINORITY”: the first character, 少.'), V('“CHIA THÀNH”: chữ đầu, 分.', '“DIVIDED INTO”: the first character, 分.')][i],
    after: V('Bảng rõ rồi. Còn mấy tờ nữa.', 'The roll is clear. A few more slips to go.'),
  })),
  rv_s89b_teach2: hall(teach({
    who: 'tripitaka', next: 'rv_s89b_read',
    list: [
      { ch: '部', word: '部分', only: PARTS.部, say: V('咅 có sẵn. Viết 阝 bên phải: 部. 部 + 分: MỘT PHẦN!', '咅 is there. Write 阝 on the right: 部. 部 + 分: a PART!'), does: alone('svmost') },
      { ch: '其', word: '其中', say: V('其: cái đó. 其 + 中 giữa: TRONG SỐ ĐÓ!', '其 is “that”. 其 + 中, middle: AMONG THEM!'), does: alone('svamong') },
      { ch: '全', word: '全', say: V('人 che trên 王: 全, trọn vẹn, CẢ!', '人 over 王: 全, whole, ALL!'), does: alone('svwhole') },
    ],
    after: V('部分 là một phần, 其中 là trong số đó, 全 là cả.', '部分 is a part, 其中 is among them, and 全 is all.'),
  })),
  rv_s89b_read: hall(readTo({
    who: 'sandy', name: V('Ba tờ ghi chú', 'Three notes'), label: GO, button: HERE, words: ['部分', '其中', '全'], row: SLIPS, next: 'rv_s89b_hear2',
    say: V('Ba tờ ghi chú rơi trên sàn. Đọc từng tờ: nó thuộc về hình nào?', 'Three notes lie on the floor. Read each one: which picture does it belong to?'),
    after: V('Tờ nào hình nấy!', 'Every note has its picture!'),
    notices: [
      { line: 'rv_s89_most', words: ['部分'], need: 'most', meant: LINE_B.most, said: V('Đúng: gần đủ lớp! Tờ tiếp theo.', 'Right: nearly the whole class! Next note.') },
      { line: 'rv_s89_among', words: ['其中'], need: 'among', meant: LINE_B.among, said: V('Đúng: một cuốn trong ba! Còn một tờ.', 'Right: one book out of three! One left.') },
      { line: 'rv_s89_whole', words: ['全'], need: 'whole', meant: LINE_B.whole, said: V('', '') },
    ],
  })),
  rv_s89b_hear2: hall(heard(WARDEN, hearFour({
    row: SLIPS, calls: SLIP_CALLS, next: 'rv_s89b_say', name: () => WARDEN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà trưởng làng nói về từng nhóm. Nghe rồi tìm đúng hình!', 'The warden speaks of one group after another. Listen, and find the picture!'),
    after: V('Nghe qua là hiểu từng nhóm!', 'You caught which group each time!'),
  }))),
  rv_s89b_say: hall(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['大家', '分为', '小组', '只有', '少数', '知道', '部分', '客人', '已经'], whole: true, next: 'rv_s89b_ink2',
    after: V('Ai cũng đứng đúng nhóm.', 'Everybody stands in the right group.'), rounds: ASKS_B,
  }))),
  rv_s89b_ink2: hall(mend({
    who: 'tripitaka', words: ['部分', '其中', '全', '人员'], hide: true, next: 'rv_s89b_count',
    get only() { return { 部: PARTS.部, 员: PARTS.员 }; },
    holes: [
      { hz: '部分', at: 0, caption: V('một phần', 'a part'), line: '部分' },
      { hz: '其中', at: 0, caption: V('trong số đó', 'among them'), line: '其中' },
      { hz: '全', at: 0, caption: V('cả, toàn', 'all, whole'), line: '全' },
      { hz: '人员', at: 1, caption: V('nhân viên', 'staff'), line: '人员' },
    ],
    say: i => [V('Viết sổ từ trí nhớ! “MỘT PHẦN”: chữ đầu, 部.', 'Write the book from memory! “A PART”: the first character, 部.'), V('“TRONG SỐ ĐÓ”: chữ đầu, 其.', '“AMONG THEM”: the first character, 其.'), V('“CẢ, TOÀN”: 全.', '“ALL, WHOLE”: 全.'), V('“NHÂN VIÊN”: chữ cuối, 员.', '“STAFF”: the last character, 员.')][i],
    after: V('Sổ xong. Giờ điền nốt mấy tờ thiếu chữ!', 'The book is done. Now finish the slips with a word missing!'),
  })),
  rv_s89b_count: hall(finishing(COUNTS, {
    who: 'sandy', name: () => V('Tờ ghi bị mất chữ', 'Slips with a word missing'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['少数', '部分', '其中'], next: 'rv_s89b_move', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('少数, 大部分, 其中: mỗi chữ chỉ một phần khác nhau.', '少数, 大部分, 其中: each marks a different share.'),
  })),
  rv_s89b_move: hall(boards({
    line: 'rv_s89_move', next: 'rv_s89b_pig', who: 'villager', name: () => WARDEN, label: V('Giờ có mấy người?', 'How many are there now?'), button: V('Treo bảng này', 'Hang this board'), said: 'rv_s89_twelve', won: 'svmoveright',
    say: V('Một người làm việc bước sang nhóm khách. Bảng nào đếm đúng cả phòng?', 'One of the staff crosses to the guests. Which board counts the room correctly?'),
    after: V('Đổi nhóm, không đổi người: vẫn mười hai.', 'A change of group is no change of people: still twelve.'),
    list: [
      { id: 'more', strip: 'svmovemore', no: V('13 người? Người ấy bị đếm ở cả hai nhóm! Chuyển nhóm chứ không sinh thêm ai.', 'Thirteen? That person is counted in both groups! Changing group adds nobody.') },
      { id: 'right', strip: 'svmoveright' },
      { id: 'less', strip: 'svmoveless', no: V('11 người? Người chuyển nhóm biến mất luôn! Họ vẫn đứng đó, chỉ đổi chỗ.', 'Eleven? The one who moved has vanished! They are still here, only in another place.') },
    ],
  })),
  rv_s89b_pig: hall(readable(lies({
    words: ['人数', '分为', '全', '人员'], next: 'rv_s89b_end',
    say: V('Bát Giới đọc to từng phiếu. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the slips. If one fits its picture, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đòi vào cả hai nhóm để được hai suất ăn. Bà trưởng làng gạch tên bớt một.', 'Pigsy wants to stand in both groups for two dinners. The warden strikes one of his names.'),
    rounds: [
      { line: lineOf('rv_s89_split'), honest: true, words: ['分为'], no: V('Ba nhóm trên sân: 分为三个小组 nói đúng!', 'Three groups on the floor: 分为三个小组 is true!'), scene: () => show('svsplit', 1.4, .1, .95) },
      { line: lineOf('rv_s89_whole'), honest: false, words: ['全'], no: V('Đây là đám đông đang đếm, không phải cả nhà đi đón ai!', 'That is a line being counted, and no family meeting anybody!'), scene: () => show('svcount', 1.4, .1, .95) },
      { line: lineOf('rv_s89_heads'), honest: true, words: ['人数'], no: V('Người đông đếm mãi: 人数很多 nói đúng!', 'So many being counted: 人数很多 is true!'), scene: () => show('svcount', 1.4, .1, .95) },
      { line: lineOf('rv_s89_staff'), honest: false, words: ['人员'], no: V('Đây là ba cuốn sách, đâu có nhân viên nào để nhờ!', 'Those are three books, and no staff to ask for help!'), scene: () => show('svamong', 1.4, .1, .95) },
    ],
  }))),
  rv_s89b_end: hall({
    who: 'wukong', read: true, apart: true, next: 'rv_s89c_intro', watch: () => ROOM, card: () => wonCard(SURVEY_B, g),
    enter: () => { show('svmoveright', -2.6, -3, .95); warden(.2, -2.6, { r: .1, mood: 'cheer' }); clerk(2.6, -2.8, { r: -.4 }); place(4.9, .6); tomorrow(...SURVEY_B); sfx.win(); later(.6, () => say(lineOf('rv_s89_once'))); },
    say: V('每个人只数一次: mỗi người đếm một lần, dù ở nhóm nào. Nghỉ ở đây hay đi tiếp?', '每个人只数一次: each person is counted once, in whichever group. Rest here, or go on?'),
  }),
};

// ---- Chapter 89C: All but one -----------------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  agree: one(0, 'svagree', 'Cả nhóm giơ tay trước tờ kế hoạch: 所有人都同意.', 'Every hand is up for the plan: 所有人都同意.', .9),
  done: one(1, 'svdone', 'Bốn trang bài đều đã đánh dấu: 全部做完了.', 'Four pages, all ticked: 全部做完了.', .9),
  spare: spare(2),
  arrive: one(3, 'svarrive', 'Lớp Một không còn ghế trống: 同学全都到了.', 'Class One has no empty chair: 同学全都到了.', .9),
};
const LINE_C = {
  done: V('今天的作业我全部做完了: làm xong TOÀN BỘ bài.', '今天的作业我全部做完了: ALL of the homework is done.'),
  arrive: V('班里的同学全都到了: các bạn TẤT CẢ ĐỀU tới.', '班里的同学全都到了: the classmates have ALL arrived.'),
  agree: V('所有人都同意这个计划: TẤT CẢ mọi người đồng ý.', '所有人都同意这个计划: EVERYBODY agrees.'),
  almost: V('这个计划我们已经基本上完成了: VỀ CƠ BẢN đã xong.', '这个计划我们已经基本上完成了: it is BASICALLY done.'),
  common: V('用手机付款现在很普遍: rất PHỔ BIẾN.', '用手机付款现在很普遍: very COMMON now.'),
  change: V('这几年这座城市发生了许多变化: thay đổi NHIỀU.', '这几年这座城市发生了许多变化: MANY changes.'),
};
const CALLS_C: Call[] = [
  { need: 'done', words: ['全部'], short: 'rv_s89_done', full: 'rv_s89_done_not', meant: LINE_C.done },
  { need: 'arrive', words: ['全都'], short: 'rv_s89_arrive', full: 'rv_s89_arrive_not', meant: LINE_C.arrive },
  { need: 'agree', words: ['所有'], short: 'rv_s89_agree', full: 'rv_s89_agree_not', meant: LINE_C.agree },
];
const PLANS: Row = {
  common: one(0, 'svcommon', 'Ai cũng trả tiền bằng điện thoại: 很普遍.', 'Everybody pays with a phone: 很普遍.', .9),
  spare: spare(1),
  change: one(2, 'svchange', 'Một làng nhỏ mọc nhiều nhà cao: 许多变化.', 'A little house becomes many towers: 许多变化.', .9),
  almost: one(3, 'svalmost', 'Chín trên mười việc đã đánh dấu: 基本上完成.', 'Nine jobs of ten are ticked: 基本上完成.', .9),
};
const PLAN_CALLS: Call[] = [
  { need: 'change', words: ['许多'], short: 'rv_s89_change', full: 'rv_s89_change_not', meant: LINE_C.change },
  { need: 'almost', words: ['基本上'], short: 'rv_s89_almost', full: 'rv_s89_almost_not', meant: LINE_C.almost },
  { need: 'common', words: ['普遍'], short: 'rv_s89_common', full: 'rv_s89_common_not', meant: LINE_C.common },
];

let turnC = 0;
const askC = (): void => { warden(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show('svhands', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['svdone', 'svarrive', 'svagree']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['作业我', '小猫我'], ['全部', '还没'], ['做完了', '吃掉了']], want: ['作业我', '全部', '做完了'], about: ['作业', '全部', '做'], line: lineOf('rv_s89_ask_done'), does: actC,
    say: V('Một em học sinh được hỏi về bài tập. Nói hộ em: BÀI TẬP EM LÀM XONG HẾT RỒI.', 'A pupil is asked about homework. Say it for them: I HAVE DONE ALL THE HOMEWORK.'), said: V('Đúng! Em được tính vào “đã làm”. Tiếp theo.', 'Right! The pupil goes in the “done” count. Next.'),
    gag: got => told(got.join(''), `${{ 作业我: 'Bài tập em', 小猫我: 'Mèo con em' }[got[0]]} ${{ 全部: 'hết thảy', 还没: 'vẫn chưa' }[got[1]]} ${{ 做完了: 'làm xong', 吃掉了: 'ăn mất' }[got[2]]}.`, `${{ 作业我: 'The homework, I', 小猫我: 'The kitten, I' }[got[0]]} ${{ 全部: 'all', 还没: 'not yet' }[got[1]]} ${{ 做完了: 'finished', 吃掉了: 'ate up' }[got[2]]}.`, [
      V('Con mèo bị ghi vào tờ bài tập. BÀI TẬP là 作业.', 'The kitten is written on the homework sheet. HOMEWORK is 作业.'), V('Em bỗng ỉu xìu, bà ghi “chưa”. HẾT THẢY là 全部.', 'The pupil droops, and she writes “not yet”. ALL is 全部.'), V('Bát Giới nhai cả tập bài. LÀM XONG là 做完.', 'Pigsy chews the whole exercise book. To FINISH is 做完.')], got, ['作业我', '全部', '做完了']) },
  { slots: [['同学们', '椅子们'], ['全都', '都没'], ['到了', '睡了']], want: ['同学们', '全都', '到了'], about: ['同学', '全都', '到'], line: lineOf('rv_s89_ask_arrive'), does: actC,
    say: V('Lớp đã đủ cả. Nói: CÁC BẠN HỌC ĐỀU ĐÃ TỚI CẢ.', 'The class is complete. Say: THE CLASSMATES HAVE ALL ARRIVED.'), said: V('Đúng! Điểm danh xong một lớp. Còn một câu.', 'Right! One class is ticked off. One more.'),
    gag: got => told(got.join(''), `${{ 同学们: 'Các bạn học', 椅子们: 'Mấy cái ghế' }[got[0]]} ${{ 全都: 'đều cả', 都没: 'đều không' }[got[1]]} ${{ 到了: 'đã tới', 睡了: 'đã ngủ' }[got[2]]}.`, `The ${{ 同学们: 'classmates', 椅子们: 'chairs' }[got[0]]} ${{ 全都: 'all', 都没: 'none' }[got[1]]} ${{ 到了: 'arrived', 睡了: 'fell asleep' }[got[2]]}.`, [
      V('Bà điểm danh từng cái ghế, ghế nào cũng “có”. BẠN HỌC là 同学.', 'She calls the chairs one by one, and each is “present”. A CLASSMATE is 同学.'), V('“Không ai tới”: lớp học trống trơn trên giấy! ĐỀU CẢ là 全都.', '“Nobody came”: the class is empty on paper! ALL is 全都.'), V('Lớp đã tới lại lăn ra ngủ. TỚI là 到.', 'The class arrives and nods off. To ARRIVE is 到.')], got, ['同学们', '全都', '到了']) },
  { slots: [['所有人', '一个人'], ['都', '不'], ['同意', '唱歌']], want: ['所有人', '都', '同意'], about: ['所有', '都', '同意'], line: lineOf('rv_s89_ask_agree'), does: actC,
    say: V('Kế hoạch được đem ra hỏi. Nói: TẤT CẢ MỌI NGƯỜI ĐỀU ĐỒNG Ý.', 'The plan is put to everybody. Say: EVERYBODY AGREES.'),
    gag: got => told(got.join(''), `${{ 所有人: 'Tất cả mọi người', 一个人: 'Một người' }[got[0]]} ${{ 都: 'đều', 不: 'không' }[got[1]]} ${{ 同意: 'đồng ý', 唱歌: 'hát' }[got[2]]}.`, `${{ 所有人: 'Everybody', 一个人: 'One person' }[got[0]]} ${{ 都: 'does', 不: 'does not' }[got[1]]} ${{ 同意: 'agree', 唱歌: 'sing' }[got[2]]}.`, [
      V('Chỉ một người giơ tay mà tính cho cả làng. TẤT CẢ là 所有.', 'One hand is counted for the whole village. ALL is 所有.'), V('Cả làng lắc đầu, kế hoạch bỏ xó. ĐỀU là 都.', 'The village shakes its head, and the plan is shelved. ALL is 都 here.'), V('Cuộc họp biến thành đêm hát karaoke. ĐỒNG Ý là 同意.', 'The meeting turns into karaoke. To AGREE is 同意.')], got, ['所有人', '都', '同意']) },
];

/** One hand stays down: only an account with the right strength describes the room. */
const HANDS: Scene[] = [
  { strip: 'svhands', start: '大家□都举手了。', want: '基本上', signs: ['全部', '基本上', '全都'], line: 'rv_s89_nearly', words: ['基本上'], about: V('Mười một tay giơ, một tay để xuống.', 'Eleven hands are up and one is down.'), said: V('Đúng: gần như cả, chứ không phải tất cả. Tờ tiếp theo.', 'Right: nearly all, and not all. Next sheet.'),
    oops: { 全部: ['svagree', V('全部 là toàn bộ, nhưng có một người chưa giơ tay: chỉ 基本上!', '全部 is every one, but one hand is down: only 基本上!')], 全都: ['svarrive', V('全都 là ai cũng thế, mà một người không giơ tay: 基本上!', '全都 means each and every one, and one hand is down: 基本上!')] } },
  { strip: 'svdone', start: '今天的作业我□做完了。', want: '全部', signs: ['普遍', '全部', '许多'], line: 'rv_s89_done', words: ['全部'], about: V('Trang nào cũng đã đánh dấu.', 'Every page is ticked.'), said: V('Đúng: không sót trang nào, 全部. Tờ cuối.', 'Right: not a page left, 全部. Last sheet.'),
    oops: { 普遍: ['svcommon', V('普遍 là phổ biến, không phải số trang đã làm: 全部!', '普遍 means widespread, and not how many pages are done: 全部!')], 许多: ['svchange', V('许多 là nhiều, còn đây không sót trang nào: 全部!', '许多 is many, but here not one page is left: 全部!')] } },
  { strip: 'svchange', start: '这几年这座城市发生了□变化。', want: '许多', signs: ['普遍', '所有', '许多'], line: 'rv_s89_change', words: ['许多'], about: V('Phố nhà thấp giờ cao chọc trời.', 'A low house has become tall towers.'), said: V('', ''),
    oops: { 普遍: ['svcommon', V('“普遍变化” không đếm được số thay đổi: 许多变化!', '“普遍变化” does not count the changes: 许多变化!')], 所有: ['svagree', V('“发生了所有变化” không nói thế. Nhiều thay đổi là 许多!', 'Nobody says “all the changes happened” like that. MANY is 许多!')] } },
];

const THREE: Record<string, Step> = {
  rv_s89c_intro: hall(halves(tell({
    who: 'villager', name: () => WARDEN, line: () => 'rv_s89_hands', next: 'rv_s89c_teach1', watch: ROOM,
    enter: () => { fresh(); show('svhands', -2.6, -3, .95); warden(.2, -2.6, { r: -.2, mood: 'wave' }); clerk(2.6, -2.8, { r: -.4 }); place(4.9, .7); },
    text: () => V('Lượt cuối: giơ tay. Một người khách để tay xuống và không nói gì. Đừng vội ghi 0!', 'Last round: hands up. One guest keeps theirs down and says nothing. Do not write zero!'),
  }))),
  rv_s89c_teach1: hall(teach({
    who: 'sandy', next: 'rv_s89c_signs',
    list: [
      { ch: '部', word: '全部', only: PARTS.部, say: V('咅 có sẵn. Viết 阝 bên phải: 部. 全 + 部: TOÀN BỘ!', '咅 is there. Write 阝 on the right: 部. 全 + 部: ENTIRE, ALL!'), does: alone('svdone') },
      { ch: '都', word: '全都', only: PARTS.都, say: V('者 có sẵn. Viết 阝 bên phải: 都. 全 + 都: TẤT CẢ ĐỀU!', '者 is there. Write 阝 on the right: 都. 全 + 都: ALL, without exception!'), does: alone('svarrive') },
      { ch: '所', word: '所有', say: V('户 cánh cửa, 斤 cái rìu: 所. 所 + 有: TẤT CẢ những gì có!', '户, a door, and 斤, an axe: 所. 所 + 有: ALL there is!'), does: alone('svagree') },
    ],
    after: V('全部, 全都, 所有: không chừa ai. Một người chưa giơ tay thì chưa dùng được!', '全部, 全都, 所有 leave nobody out. With one hand down they are not yet true!'),
  })),
  rv_s89c_signs: hall(impostor({
    who: 'sandy', words: ['全部', '全都', '所有', '工资', '粗心', '重点'], next: 'rv_s89c_hear1',
    say: V('Biển trên bảng bị ai đổi chỗ, mỗi lượt một tấm sai. Cái nào?', 'Somebody has moved the signs, one wrong each time. Which one?'),
    after: V('Biển đúng hết. Giờ nghe từng nhóm!', 'The signs are right. Now hear each group!'),
    rounds: [
      { said: V('Đúng! Trang nào cũng xong là 全部. Thêm lượt nữa.', 'Right! Every page finished is 全部. Once more.'), stands: [
        { hz: '全都', under: thing('svarrive', .9), no: V('Lớp đủ cả: 全都 đúng rồi.', 'A full class: 全都 is right.'), words: ['全都'] },
        { hz: '粗心', under: thing('svdone', .9), lies: true, truth: '全部', words: ['粗心', '全部'] },
        { hz: '所有', under: thing('svagree', .9), no: V('Tay nào cũng giơ: 所有 đúng rồi.', 'Every hand raised: 所有 is right.'), words: ['所有'] },
      ] },
      { said: V('Đúng! Lớp đủ cả là 全都. Lượt cuối.', 'Right! The full class is 全都. Last one.'), stands: [
        { hz: '重点', under: thing('svarrive', .9), lies: true, truth: '全都', words: ['重点', '全都'] },
        { hz: '全部', under: thing('svdone', .9), no: V('Trang nào cũng tích: 全部 đúng rồi.', 'Every page ticked: 全部 is right.'), words: ['全部'] },
        { hz: '所有', under: thing('svagree', .9), no: V('Cả nhóm đồng ý: 所有 đúng rồi.', 'The whole group agrees: 所有 is right.'), words: ['所有'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '全部', under: thing('svdone', .9), no: V('Bài làm xong: 全部 đúng rồi.', 'The work is done: 全部 is right.'), words: ['全部'] },
        { hz: '全都', under: thing('svarrive', .9), no: V('Đủ cả lớp: 全都 đúng rồi.', 'The whole class: 全都 is right.'), words: ['全都'] },
        { hz: '工资', under: thing('svagree', .9), lies: true, truth: '所有', words: ['工资', '所有'] },
      ] },
    ],
  })),
  rv_s89c_hear1: hall(heard(WARDEN, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s89c_ink1', name: () => WARDEN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà trưởng làng báo cáo từng nhóm. Nghe rồi tới đúng hình!', 'The warden reports one group at a time. Listen, and go to the right picture!'),
    after: V('Ba câu “tất cả”, ba chuyện khác nhau!', 'Three ways of saying “all”, three different things!'),
  }))),
  rv_s89c_ink1: hall(mend({
    who: 'tripitaka', words: ['全部', '全都', '所有'], trace: true, hide: true, next: 'rv_s89c_teach2',
    get only() { return { 部: PARTS.部, 都: PARTS.都 }; },
    holes: [
      { hz: '全部', at: 1, caption: V('toàn bộ', 'all of it'), line: '全部' },
      { hz: '全都', at: 1, caption: V('tất cả đều', 'all, without exception'), line: '全都' },
      { hz: '所有', at: 0, caption: V('mọi, tất cả', 'all, every'), line: '所有' },
    ],
    say: i => [V('Tờ kết quả còn ô trống! “TOÀN BỘ”: chữ cuối, 部.', 'The results have gaps! “ALL OF IT”: the last character, 部.'), V('“TẤT CẢ ĐỀU”: chữ cuối, 都.', '“ALL, WITHOUT EXCEPTION”: the last character, 都.'), V('“MỌI”: chữ đầu, 所.', '“ALL, EVERY”: the first character, 所.')][i],
    after: V('Tờ đã đủ chữ. Còn tin từ ngoài làng.', 'The sheet is complete. Some news from beyond the village is left.'),
  })),
  rv_s89c_teach2: hall(teach({
    who: 'tripitaka', next: 'rv_s89c_read',
    list: [
      { ch: '基', word: '基本上', only: PARTS.基, say: V('其 có sẵn. Viết 土 bên dưới: 基, nền móng. 基本 + 上: VỀ CƠ BẢN!', '其 is there. Write 土 under it: 基, a foundation. 基本 + 上: BASICALLY!'), does: alone('svalmost') },
      { ch: '普', word: '普遍', only: PARTS.普, say: V('Phần trên có sẵn. Viết 日 bên dưới: 普, rộng khắp. 普 + 遍: PHỔ BIẾN!', 'The top is there. Write 日 under it: 普, everywhere. 普 + 遍: WIDESPREAD!'), does: alone('svcommon') },
      { ch: '许', word: '许多', only: PARTS.许, say: V('讠 có sẵn. Viết 午 bên phải: 许. 许 + 多: NHIỀU!', '讠 is there. Write 午 on the right: 许. 许 + 多: MANY!'), does: alone('svchange') },
    ],
    after: V('基本上 là gần hết, 普遍 là đâu cũng thấy, 许多 là rất nhiều.', '基本上 is nearly all, 普遍 is everywhere, and 许多 is a great many.'),
  })),
  rv_s89c_read: hall(readTo({
    who: 'sandy', name: V('Thư gửi từ thành phố', 'Letters from the city'), label: GO, button: HERE, words: ['基本上', '普遍', '许多'], row: PLANS, next: 'rv_s89c_hear2',
    say: V('Ba lá thư ngắn từ thành phố. Đọc từng lá: nó nói về hình nào?', 'Three short letters from the city. Read each one: which picture is it about?'),
    after: V('Thư nào hình nấy!', 'Every letter has its picture!'),
    notices: [
      { line: 'rv_s89_almost', words: ['基本上'], need: 'almost', meant: LINE_C.almost, said: V('Đúng: chín phần mười rồi! Lá tiếp theo.', 'Right: nine parts in ten! Next letter.') },
      { line: 'rv_s89_common', words: ['普遍'], need: 'common', meant: LINE_C.common, said: V('Đúng: đâu cũng quét điện thoại! Còn một lá.', 'Right: phones are everywhere! One left.') },
      { line: 'rv_s89_change', words: ['许多'], need: 'change', meant: LINE_C.change, said: V('', '') },
    ],
  })),
  rv_s89c_hear2: hall(heard(CLERK, hearFour({
    row: PLANS, calls: PLAN_CALLS, next: 'rv_s89c_say', name: () => CLERK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô văn thư đọc lại thư. Nghe rồi tới đúng hình!', 'The clerk reads the letters back. Listen, and go to the right picture!'),
    after: V('Nghe qua là rõ chuyện!', 'You caught every piece of news!'),
  }))),
  rv_s89c_say: hall(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['作业', '全部', '做', '同学', '全都', '到', '所有', '都', '同意'], whole: true, next: 'rv_s89c_ink2',
    after: V('Ba câu đều rõ. Giờ viết báo cáo.', 'Three clear answers. Now the report.'), rounds: ASKS_C,
  }))),
  rv_s89c_ink2: hall(mend({
    who: 'tripitaka', words: ['基本上', '普遍', '许多', '全部'], hide: true, next: 'rv_s89c_hands',
    get only() { return { 基: PARTS.基, 普: PARTS.普, 许: PARTS.许 }; },
    holes: [
      { hz: '基本上', at: 0, caption: V('về cơ bản', 'basically'), line: '基本上' },
      { hz: '普遍', at: 0, caption: V('phổ biến', 'widespread'), line: '普遍' },
      { hz: '许多', at: 0, caption: V('nhiều', 'many'), line: '许多' },
      { hz: '全部', at: 0, caption: V('toàn bộ', 'all of it'), line: '全部' },
    ],
    say: i => [V('Viết báo cáo từ trí nhớ! “VỀ CƠ BẢN”: chữ đầu, 基.', 'Write the report from memory! “BASICALLY”: the first character, 基.'), V('“PHỔ BIẾN”: chữ đầu, 普.', '“WIDESPREAD”: the first character, 普.'), V('“NHIỀU”: chữ đầu, 许.', '“MANY”: the first character, 许.'), V('“TOÀN BỘ”: chữ đầu, 全.', '“ALL OF IT”: the first character, 全.')][i],
    after: V('Báo cáo viết xong. Giờ nói cho đúng mức!', 'The report is written. Now say it with the right strength!'),
  })),
  rv_s89c_hands: hall(finishing(HANDS, {
    who: 'sandy', name: () => V('Bản tổng kết thiếu chữ', 'The summary with gaps'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['基本上', '全部', '许多'], next: 'rv_s89c_mute', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Một tay để xuống là chỉ được nói 基本上.', 'With one hand down, only 基本上 is true.'),
  })),
  rv_s89c_mute: hall(boards({
    line: 'rv_s89_silent', next: 'rv_s89c_pig', who: 'villager', name: () => WARDEN, label: V('Ghi người im lặng thế nào?', 'How is the silent one written?'), button: V('Ghi bảng này', 'File this sheet'), said: 'rv_s89_recorded', won: 'svmutecounted',
    say: V('Lần khảo sát hai: một người không trả lời. Bảng nào ghi đúng?', 'A second survey: one person gives no answer. Which sheet is right?'),
    after: V('Không trả lời vẫn là một người ở đây, ghi “chưa trả lời”.', 'No answer is still a person who is here, written “no answer”.'),
    list: [
      { id: 'gone', strip: 'svmutegone', gag: 'svdotted', no: V('Người im lặng biến mất khỏi bảng! Không trả lời đâu phải là không có mặt.', 'The quiet one has vanished from the sheet! No answer is not absence.') },
      { id: 'counted', strip: 'svmutecounted' },
      { id: 'yes', strip: 'svmuteyes', no: V('Bảng này ghi người ấy đã giơ tay! Không ai được trả lời thay họ.', 'This sheet says the hand went up! Nobody answers for somebody else.') },
    ],
  })),
  rv_s89c_pig: hall(readable(lies({
    words: ['全都', '所有', '普遍', '许多'], next: 'rv_s89c_rule',
    say: V('Bát Giới đọc bản tổng kết. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the summary. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo “mọi người đều đói”. Cô văn thư ghi: một người đói.', 'Pigsy says everybody is hungry. The clerk writes: one person is hungry.'),
    rounds: [
      { line: lineOf('rv_s89_agree'), honest: false, words: ['所有'], no: V('Đây là người trả tiền bằng điện thoại, không ai giơ tay đồng ý!', 'Those people are paying by phone, and nobody raises a hand!'), scene: () => show('svcommon', 1.4, .1, .95) },
      { line: lineOf('rv_s89_arrive'), honest: true, words: ['全都'], no: V('Ghế nào cũng có người: 同学全都到了 nói đúng!', 'Every chair is filled: 同学全都到了 is true!'), scene: () => show('svarrive', 1.4, .1, .95) },
      { line: lineOf('rv_s89_common'), honest: true, words: ['普遍'], no: V('Ai cũng cầm điện thoại: 很普遍 nói đúng!', 'Everybody with a phone: 很普遍 is true!'), scene: () => show('svcommon', 1.4, .1, .95) },
      { line: lineOf('rv_s89_change'), honest: false, words: ['许多'], no: V('Đây là chín việc đã đánh dấu, chẳng có nhà cao nào mọc lên!', 'Those are nine ticked jobs, and no towers have gone up!'), scene: () => show('svalmost', 1.4, .1, .95) },
    ],
  }))),
  rv_s89c_rule: office(halves(tell({
    who: 'villager', name: () => CLERK, line: () => 'rv_s89_rule', next: 'rv_s89c_end', watch: ROOM,
    enter: () => { fresh(); show('svrule', -1.4, -2.6, 1.2); clerk(.8, -2.6, { r: -.3, mood: 'wave' }); warden(2.8, -2.7, { r: -.4 }); place(5.1, .8); },
    text: () => V('Dưới hai tổng số có một dòng bút chì. Nhà nào trả lời đài thì mưa mới tới.', 'Under the totals a rule is pencilled: rain goes only to homes that answer the radio.'),
  }))),
  rv_s89c_end: office({
    who: 'wukong', read: true, apart: true, next: 'rv_s90a_intro', watch: () => ROOM, card: () => wonCard(SURVEY_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s89a_intro') }],
    enter: () => { show('svrule', -1.4, -2.6, 1.2); clerk(.8, -2.6, { r: .1, mood: 'cheer' }); warden(2.8, -2.7, { r: -.3, mood: 'cheer' }); show('svmap', 4.4, -2.8, .8); place(5, .7); tomorrow(...SURVEY_C); sfx.win(); later(.6, () => say(lineOf('rv_s89_recorded'))); },
    say: V('一个人没有回答，也要写下来: chưa trả lời vẫn ghi lại. Còn những nhà chưa trả lời đài thì sao? Chơi lại, hay nghỉ ở đây?', '一个人没有回答，也要写下来: no answer is written down too. And the homes that have not answered the radio? Play again, or rest?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s89a_intro'], [TWO, 'rv_s89b_intro'], [THREE, 'rv_s89c_intro']] as const) onMeadow(steps, from, V('Cuộc điều tra không người', 'The survey of nobody'));
