// A Class of Twenty-One (design/stage-50-plan.md): Stage 50, in Land 3 (HSK 3).
// Chapter 50A counts the class photo, and asks two questions about one picture. Chapter 50B tells a guess from a count.
// Chapter 50C includes the ten-year-old at both gates, and finds the one who is in no picture: whoever held the camera.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, to, type Step } from '../play/play';
import { clearCloth, scenery, type Guest, type Thing } from '../world/picnic';
import { fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 3 entries). */
export const TALLY_A = ['数学', '复习', '回答', '认真', '聪明', '难', '容易'];
export const TALLY_B = ['简单', '更', '比较', '挺', '一般', '大概', '几乎'];
export const TALLY_C = ['以上', '以下', '以外', '除了', '比如', '用'];

const LIN = V('Cô Lâm', 'Lin'), HEAD = V('Hiệu trưởng', 'The principal'), SOMEBODY = V('Giọng ai đó', 'Somebody’s voice');

/** In the old classroom (Stage 22), by day, with nobody outside the window. */
const inside = (s: Step): Step => { const { enter } = s; return at('class')(Object.assign(s, { enter: () => { hour(.3); scenery.pupil = 4; enter?.(); } })); };
const lin = (x: number, z: number, more: Partial<Guest> = {}): void => put('lin', x, z, more);
const head = (x: number, z: number, more: Partial<Guest> = {}): void => put('headmaster', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the principal is glad when it is right, and Pigsy gets it wrong. */
const acts = (turn: () => number, good: readonly Thing[], bad: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) head(-1.6, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.5, .3, { r: .3, mood: 'angry' });
  show((right ? good : bad)[turn()], 1.2, 0, .9); poof(right);
};
/** The empty desk stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'ctdesk', 'Đây là cái bàn thừa. Không ai nhắc tới nó.', 'This is a spare desk. Nobody spoke of it.', .9);

// ---- Chapter 50A: A sensible mistake -----------------------------------------------------------------------------------------------------
const LESSON: Row = {
  review: one(0, 'ctreview', 'Mở lại chồng sách cũ, đọc thêm vòng nữa: 复习.', 'Going back over the old books once more: 复习.', .9),
  math: one(1, 'ctmath', 'Con số, hình vẽ và một trái tim: 我喜欢数学.', 'Sums, shapes and a heart: 我喜欢数学.', .9),
  answer: one(2, 'ctanswer', 'Cô giáo hỏi, một cánh tay giơ lên: 请回答.', 'The teacher asks, and a hand goes up: 请回答.', .9),
  earnest: one(3, 'ctearnest', 'Bóng nảy, máy bay giấy lượn, mà không ngẩng lên: 很认真.', 'A ball bounces, a paper plane flies by, and she does not look up: 很认真.', .9),
};
const LINE_A = {
  math: V('Câu này là 我喜欢数学: mình thích môn TOÁN.', 'It says 我喜欢数学: I like MATHS.'), review: V('Câu này là 我在复习: mình đang ÔN BÀI.', 'It says 我在复习: I am REVISING.'),
  answer: V('Câu này là 请回答: mời TRẢ LỜI.', 'It says 请回答: please ANSWER.'), earnest: V('Câu này là 她学习很认真: bạn ấy học rất CHĂM CHÚ.', 'It says 她学习很认真: she studies WITH GREAT CARE.'),
};
const LESSON_CALLS: Call[] = [
  { need: 'answer', words: ['回答'], short: 'l3s50_answer', full: 'l3s50_answer_not', meant: LINE_A.answer },
  { need: 'review', words: ['复习'], short: 'l3s50_review', full: 'l3s50_review_not', meant: LINE_A.review },
  { need: 'earnest', words: ['认真'], short: 'l3s50_earnest', full: 'l3s50_earnest_not', meant: LINE_A.earnest },
  { need: 'math', words: ['数学'], short: 'l3s50_math', full: 'l3s50_math_not', meant: LINE_A.math },
];
const TEST: Row = {
  easy: one(0, 'cteasy', '1 + 1 = 2, xong ngay: 很容易.', '1 + 1 = 2, done at once: 很容易.', .9),
  spare: spare(1),
  hard: one(2, 'cthard', 'Bài số 1, dài hai dòng, toát cả mồ hôi: 很难.', 'Question 1, two lines long, and beads of sweat: 很难.', .9),
  smart: one(3, 'ctsmart', 'Khối màu xoay xong rồi, đầu đội mũ cử nhân: 很聪明.', 'The coloured cube is solved, and there is a scholar’s cap: 很聪明.', .9),
};
const TEST_CALLS: Call[] = [
  { need: 'hard', words: ['难'], short: 'l3s50_hard', full: 'l3s50_hard_not', meant: V('第一题很难: câu thứ nhất rất KHÓ.', '第一题很难: the first question is very HARD.') },
  { need: 'smart', words: ['聪明'], short: 'l3s50_smart', full: 'l3s50_smart_not', meant: V('他很聪明: bạn ấy rất THÔNG MINH.', '他很聪明: he is very CLEVER.') },
  { need: 'easy', words: ['容易'], short: 'l3s50_easy', full: 'l3s50_easy_not', meant: V('这个很容易: cái này rất DỄ.', '这个很容易: this one is very EASY.') },
];

let turnA = 0;
const askClass = (): void => { (turnA === 1 ? lin : head)(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['ctanswer', 'ctreview', 'cthard'] as const)[turnA] ?? 'cthard', 3.6, -.3, .7); };
const actA = acts(() => turnA, ['ctanswer', 'ctmath', 'cthard'], ['ctears', 'ctdesk', 'cteasy']);
const classAct = (_: string[], right: boolean): void => { actA(right); if (right) turnA++; };
const CLASS_ASKS: Errand[] = [
  { slots: [['请', '别'], ['看', '回答'], ['手机', '问题']], want: ['请', '回答', '问题'], about: ['请', '回答', '问题'], line: lineOf('l3s50_ask_answer'), does: classAct,
    say: V('Hiệu trưởng hỏi trong ảnh có mấy người, mà cả lớp im re. Nói giúp: MỜI TRẢ LỜI CÂU HỎI!', 'The principal asks how many are in the photo, and the class is silent. Say: PLEASE ANSWER THE QUESTION!'), said: V('Một bạn đếm tới mười chín rồi quên mất. Phải ôn lại thôi!', 'Somebody gets as far as nineteen, and forgets. Time to go over it again!'),
    gag: got => told(got.join(''), `${{ 请: 'Mời', 别: 'Đừng' }[got[0]]} ${{ 回答: 'trả lời', 看: 'xem' }[got[1]]} ${{ 问题: 'câu hỏi', 手机: 'điện thoại' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 回答: 'answer', 看: 'look at' }[got[1]]} the ${{ 问题: 'question', 手机: 'phone' }[got[2]]}.`, [
      V('Hai mươi cánh tay vừa giơ đã rụt lại. MỜI là 请!', 'Twenty hands go down again. PLEASE is 请!'), V('Cả lớp nhìn chằm chằm, không ai mở miệng. TRẢ LỜI là 回答.', 'The whole class stares, and nobody says a word. To ANSWER is 回答.'), V('Bát Giới nhấc máy: “A lô?” CÂU HỎI là 问题.', 'Pigsy picks it up. “Hello?” The QUESTION is 问题.')], got, ['请', '回答', '问题']) },
  { slots: [['我们', '他们'], ['不喜欢', '复习'], ['汉语', '数学']], want: ['我们', '复习', '数学'], about: ['我们', '复习', '数学'], line: lineOf('l3s50_ask_review'), does: classAct,
    say: V('Cô Lâm hỏi cả lớp định làm gì với mấy con số này. Đáp: CHÚNG MÌNH ÔN MÔN TOÁN!', 'Lin asks what the class will do about all these numbers. Say: WE ARE REVISING MATHS!'), said: V('Phấn chạy trên bảng: 18, 19, 20. Bài số một hiện ra, dài hai dòng.', 'The chalk runs: 18, 19, 20. And there is question one, two lines long.'),
    gag: got => told(got.join(''), `${{ 我们: 'Chúng mình', 他们: 'Họ' }[got[0]]} ${{ 复习: 'ôn', 不喜欢: 'không thích' }[got[1]]} ${{ 数学: 'môn toán', 汉语: 'tiếng Trung' }[got[2]]}.`, `${{ 我们: 'We', 他们: 'They' }[got[0]]} ${{ 复习: 'are revising', 不喜欢: 'don’t like' }[got[1]]} ${{ 数学: 'maths', 汉语: 'Chinese' }[got[2]]}.`, [
      V('Cô Lâm nhìn ra cửa sổ: họ nào? CHÚNG MÌNH là 我们!', 'Lin looks out of the window. Who are they? WE is 我们!'), V('Hiệu trưởng ôm ngực. ÔN BÀI là 复习.', 'The principal looks hurt. To REVISE is 复习.'), V('Cả lớp đọc to bốn thanh, còn mấy con số thì ngủ. Môn TOÁN là 数学.', 'The class recites the four tones, and the numbers fall asleep. MATHS is 数学.')], got, ['我们', '复习', '数学']) },
  { slots: [['第二题', '第一题'], ['不', '很'], ['容易', '难']], want: ['第一题', '很', '难'], about: ['题', '很', '难'], line: lineOf('l3s50_hard'), does: classAct,
    say: V('Hiệu trưởng khoe đề này dễ ợt. Nhìn bài số 1 rồi nói thật đi: CÂU THỨ NHẤT RẤT KHÓ!', 'The principal says this test is nothing. Look at number 1, and tell the truth: THE FIRST QUESTION IS VERY HARD!'),
    gag: got => told(got.join(''), `${{ 第一题: 'Câu thứ nhất', 第二题: 'Câu thứ hai' }[got[0]]} ${{ 很: 'rất', 不: 'không' }[got[1]]} ${{ 难: 'khó', 容易: 'dễ' }[got[2]]}.`, `The ${{ 第一题: 'first', 第二题: 'second' }[got[0]]} question is ${{ 很: 'very', 不: 'not' }[got[1]]} ${{ 难: 'hard', 容易: 'easy' }[got[2]]}.`, [
      V('Hiệu trưởng lật tờ đề: mặt sau còn trắng. CÂU THỨ NHẤT là 第一题!', 'The principal turns the page, and the back is blank. The FIRST question is 第一题!'), V('“Vậy thì thêm mười câu nữa nhé?” hiệu trưởng hỏi. RẤT là 很.', '“Ten more, then?” asks the principal. VERY is 很.'), V('Bát Giới tưởng thật, viết ngay đáp số: “Bánh bao.” KHÓ là 难.', 'Pigsy believes you, and writes down the answer at once. “Buns.” HARD is 难.')], got, ['第一题', '很', '难']) },
];

/** One picture, two questions, and then the invitations. A total that is true may still answer another question. */
const COUNT: Scene[] = [
  { strip: 'ctphoto', start: '照片里有□。', want: '二十个人', signs: ['十个人', '二十个人', '二十张桌子'], line: 'l3s50_people', words: ['数学', '回答'], about: V('Lần này đếm NGƯỜI. Mỗi hàng năm người, có mấy hàng?', 'This time count the PEOPLE. There are five in a row. How many rows?'), said: V('Đúng: 20 người. Vẫn tấm ảnh ấy, giờ hỏi chuyện khác!', 'Right: 20 people. The same picture, and another question!'),
    oops: { 十个人: ['ctlift', V('Mới đếm có hai hàng! Dưới chân cô giáo mọc ra một cái bàn thừa. Nhấc nó đi, đếm lại đủ bốn hàng!', 'That is only two rows! A spare desk grows under the teacher. Lift it away, and count all four!')], 二十张桌子: ['ctlift', V('Bàn thì đúng là có 20, nhưng câu này hỏi NGƯỜI. Cái bàn thừa đội cô giáo lên rồi! Nhấc nó đi nào.', 'There are 20 desks, that is true, but the question was about PEOPLE. A spare desk lifts the teacher up! Take it away.')] } },
  { strip: 'ctphoto', start: '教室里有□。', want: '二十张桌子', signs: ['二十张桌子', '二十个人', '十张桌子'], line: 'l3s50_desks', words: ['数学', '回答'], about: V('Vẫn tấm ảnh ấy. Lần này đếm BÀN.', 'It is the same picture. This time count the DESKS.'), said: V('Đúng: 20 cái bàn. Người và bàn vừa khớp. Vậy sao thiệp mời lại thừa?', 'Right: 20 desks. People and desks match. So why is there one invitation too many?'),
    oops: { 二十个人: ['ctlift', V('Đúng là có 20 người, nhưng câu này hỏi BÀN mà! Trả lời đúng câu người ta hỏi, không thì cô giáo lại bay lên.', 'There are 20 people, true, but this one asks about DESKS! Answer what is asked, or up goes the teacher again.')], 十张桌子: ['ctlift', V('Mười cái bàn cho hai mươi người à? Mỗi người trong ảnh đứng sau một cái bàn. Đếm đủ bốn hàng!', 'Ten desks for twenty people? Everybody in the photo stands behind one. Count all four rows!')] } },
  { strip: 'ctnames', start: '这里有□。', want: '二十一个名字', signs: ['二十个名字', '十一个名字', '二十一个名字'], line: 'l3s50_names', words: ['数学', '回答'], about: V('Giờ đếm TÊN trên thiệp. Mỗi hàng bảy tấm, ba hàng.', 'Now count the NAMES on the invitations. Seven in a row, and three rows.'), said: V('Đúng: 21 tấm thiệp, mà chỉ có 20 người! Bát Giới đếm lại cả tai mình, vẫn không ra.', 'Right: 21 invitations, and only 20 people! Pigsy counts his own ears twice, and that does not help.'),
    oops: { 二十个名字: ['ctears', V('Đó là số NGƯỜI trong ảnh. Trên thiệp thì ba hàng, mỗi hàng bảy: 7, 14, rồi mấy?', 'That was the PEOPLE in the photo. The invitations are three rows of seven: 7, 14, and then?')], 十一个名字: ['ctears', V('Thiếu mất chữ 二 ở đầu rồi! 十一 là 11, còn 二十一 là 21.', 'The 二 in front has gone! 十一 is 11, and 二十一 is 21.')] } },
  { strip: 'ctwho', start: '这个问题很□。', want: '难', signs: ['容易', '难', '聪明'], line: 'l3s50_puzzle', words: ['难', '容易', '聪明'], about: V('Tấm thiệp thứ 21 là của ai? Không ai trong lớp trả lời được.', 'Whose is invitation number 21? Nobody in the class can answer.'), said: V('', ''),
    oops: { 容易: ['ctears', V('Dễ thì sao Bát Giới phải đếm tai mình tới hai lần? Câu hỏi này KHÓ: 难.', 'If it is easy, why has Pigsy counted his ears twice? This question is HARD: 难.')], 聪明: ['ctsmart', V('聪明 để khen người: 他很聪明. Còn câu hỏi thì KHÓ hay dễ thôi: 难.', '聪明 is said of people: 他很聪明. A question is easy, or HARD: 难.')] } },
];

const ONE: Record<string, Step> = {
  l3s50a_intro: inside(halves(tell({
    who: 'villager', name: () => LIN, line: () => 'l3s50_who', next: 'l3s50a_teach1', watch: ROOM,
    enter: () => { fresh(); show('ctphoto', -3.1, -3.9, .92); lin(-.9, -2.6, { r: .3, mood: 'wave' }); head(1.8, -2.5, { r: -.3 }); place(4.9, .7); },
    text: () => V('Cô Lâm mang tấm thiệp về lớp học cũ. Hiệu trưởng bày hết ra bàn: hai mươi cái bàn, hai mươi khuôn mặt, mà tới hai mươi mốt tấm thiệp mời! Bát Giới đếm tai mình hai lần. “Mình lật tấm ảnh lên, đếm lại nào,” cô Lâm nói.', 'Lin brings the invitation to the old classroom. The principal lays it all out: twenty desks, twenty faces, and twenty-one invitations! Pigsy counts his own ears twice. “Turn the photo over,” says Lin, “and let us count again.”'),
  }))),
  l3s50a_teach1: inside(teach({
    who: 'sandy', next: 'l3s50a_read',
    list: [
      { ch: '数', word: '数学', only: PARTS.数, say: V('娄 đã có ở bên trái. Viết 攵 bàn tay gõ nhịp: 数, con số. 数 + 学 học: môn TOÁN!', '娄 is on the left. Write 攵, a hand that beats time: 数, a number. 数 + 学, to study: MATHS!'), does: alone('ctmath') },
      { ch: '习', word: '复习', say: V('Một nét gập ôm lấy hai nét nhỏ, như cánh chim non tập vỗ: 习, tập. 复 lại + 习: ÔN BÀI!', 'One bent stroke round two small ones, like a young bird’s wing: 习, to practise. 复, again + 习: to REVISE!'), does: alone('ctreview') },
      { ch: '答', word: '回答', only: PARTS.答, say: V('⺮ thẻ tre ở trên. Viết 合 khớp ở dưới: lời đáp phải khớp câu hỏi, 答. 回答: TRẢ LỜI!', '⺮, a bamboo slip, is on top. Write 合, to fit, below: a reply must fit the question, 答. 回答: to ANSWER!'), does: alone('ctanswer') },
      { ch: '认', word: '认真', only: PARTS.认, say: V('讠 lời nói ở bên trái. Viết 人 người: 认, nhận. 认 + 真 thật: làm thật, CHĂM CHÚ!', '讠, speech, is on the left. Write 人, a person: 认, to take as. 认 + 真, real: to take it as real, EARNEST!'), does: alone('ctearnest') },
    ],
    after: V('Muốn 回答 cho đúng thì phải 认真 đếm!', 'To 回答 it well, count in a way that is 认真!'),
  })),
  l3s50a_read: inside(readTo({
    who: 'sandy', name: V('Sổ lớp', 'The class register'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['数学', '复习', '回答', '认真'], row: LESSON, next: 'l3s50a_hear1',
    say: V('Sổ lớp cũ rơi mất nhãn. Đọc từng nhãn: nó thuộc về hình nào?', 'The labels have come off the old register. Read each one: which picture does it belong to?'),
    after: V('Sổ lớp đủ nhãn rồi! Hình như lớp học bắt đầu có tiếng người.', 'The register has its labels again! And there seem to be voices in the room.'),
    notices: [
      { line: 'l3s50_review', words: ['复习'], need: 'review', meant: LINE_A.review, said: V('Đúng bạn đang ôn bài! Nhãn tiếp theo.', 'The one going over old pages! Next label.') },
      { line: 'l3s50_earnest', words: ['认真'], need: 'earnest', meant: LINE_A.earnest, said: V('Đúng bạn không ngẩng đầu lên! Nhãn tiếp theo.', 'The one who does not look up! Next label.') },
      { line: 'l3s50_math', words: ['数学'], need: 'math', meant: LINE_A.math, said: V('Đúng tấm bảng toán! Còn một nhãn.', 'The board with the sums! One left.') },
      { line: 'l3s50_answer', words: ['回答'], need: 'answer', meant: LINE_A.answer, said: V('', '') },
    ],
  })),
  l3s50a_hear1: inside(hearFour({
    row: LESSON, calls: LESSON_CALLS, next: 'l3s50a_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Tiếng nói vẳng ra từ tấm ảnh lớp. Nghe rồi tới đúng hình!', 'Voices come out of the class photo. Listen, and go to the right picture!'),
    after: V('Môn học, việc học, cách học: bạn nghe ra hết!', 'What they study, and how: you can hear it all!'),
  })),
  l3s50a_ink1: inside(mend({
    who: 'tripitaka', words: ['数学', '复习', '回答', '认真'], trace: true, hide: true, next: 'l3s50a_teach2',
    get only() { return { 数: PARTS.数, 答: PARTS.答, 认: PARTS.认 }; },
    holes: [
      { hz: '喜欢数学', at: 2, caption: V('thích môn toán', 'like maths'), line: '数学' },
      { hz: '我在复习', at: 3, caption: V('mình đang ôn bài', 'I am revising'), line: '复习' },
      { hz: '请回答', at: [1, 2], caption: V('mời trả lời', 'please answer'), line: '回答' },
      { hz: '学习很认真', at: 3, caption: V('học rất chăm chú', 'studies with great care'), line: '认真' },
    ],
    say: i => [V('Giẻ lau quệt mất chữ trên bảng! “Thích môn TOÁN”: 数.', 'The duster has wiped the board! “Like MATHS”: 数.'), V('“Mình đang ÔN BÀI”: chữ cuối, 习.', '“I am REVISING”: the last character, 习.'), V('“Mời TRẢ LỜI”: 回, rồi 答.', '“Please ANSWER”: 回, then 答.'), V('“Học rất CHĂM CHÚ”: chữ 认.', '“Studies with GREAT CARE”: the character 认.')][i],
    after: V('Bảng đủ chữ rồi. Hiệu trưởng phát đề kiểm tra!', 'The board is whole again. And the principal hands out a test!'),
  })),
  l3s50a_teach2: inside(teach({
    who: 'tripitaka', next: 'l3s50a_signs',
    list: [
      { ch: '聪', word: '聪明', only: PARTS.聪, say: V('耳 cái tai ở bên trái. Viết 总: nghe một lần nhớ hết, 聪. 聪 + 明 sáng: THÔNG MINH!', '耳, an ear, is on the left. Write 总: to take it all in at once, 聪. 聪 + 明, bright: CLEVER!'), does: alone('ctsmart') },
      { ch: '难', word: '难', only: PARTS.难, say: V('又 bàn tay ở bên trái. Viết 隹 con chim: tay không bắt chim, 难, KHÓ!', '又, a hand, is on the left. Write 隹, a bird: to catch one in your hand is 难, HARD!'), does: alone('cthard') },
      { ch: '容', word: '容易', only: PARTS.容, say: V('宀 mái nhà ở trên. Viết 谷 thung lũng: rộng chỗ cho tất cả, 容. 容 + 易: DỄ!', '宀, a roof, is on top. Write 谷, a valley: there is room for everything, 容. 容 + 易: EASY!'), does: alone('cteasy') },
    ],
    after: V('难 và 容易 nói về bài, còn 聪明 thì khen người!', '难 and 容易 are for a question, and 聪明 is for a person!'),
  })),
  l3s50a_signs: inside(impostor({
    who: 'sandy', words: ['聪明', '难', '容易', '数学', '回答'], next: 'l3s50a_hear2',
    say: V('Có bạn nghịch ngợm đổi biển trong lớp, một tấm sai chỗ. Tấm nào?', 'Some joker has switched the signs in the classroom, and one is wrong. Which?'),
    after: V('Biển đúng cả rồi! Nghe xem cả lớp nghĩ gì về đề này.', 'Every sign is right! Now hear what the class thinks of the test.'),
    rounds: [
      { said: V('Đúng! Dài hai dòng, toát mồ hôi là 难. Thêm lượt nữa.', 'Right! Two lines long, and beads of sweat: 难. Once more.'), stands: [
        { hz: '数学', under: thing('ctmath', .9), no: V('Con số với hình vẽ: 数学 đúng rồi.', 'Sums and shapes: 数学 is right.'), words: ['数学'] },
        { hz: '很容易', under: thing('cthard', .9), lies: true, truth: '很难', words: ['容易', '难'] },
        { hz: '聪明', under: thing('ctsmart', .9), no: V('Xoay xong khối màu: 聪明 đúng rồi.', 'The cube is solved: 聪明 is right.'), words: ['聪明'] },
      ] },
      { said: V('Đúng! 1 + 1 = 2 là 容易. Lượt cuối.', 'Right! 1 + 1 = 2 is 容易. Last one.'), stands: [
        { hz: '很难', under: thing('cteasy', .9), lies: true, truth: '很容易', words: ['难', '容易'] },
        { hz: '回答', under: thing('ctanswer', .9), no: V('Một cánh tay giơ lên đáp: 回答 đúng rồi.', 'A hand goes up to reply: 回答 is right.'), words: ['回答'] },
        { hz: '数学', under: thing('ctmath', .9), no: V('Con số với hình vẽ: 数学 đúng rồi.', 'Sums and shapes: 数学 is right.'), words: ['数学'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '很容易', under: thing('cteasy', .9), no: V('1 + 1 = 2, xong ngay: 很容易 đúng rồi.', '1 + 1 = 2, done at once: 很容易 is right.'), words: ['容易'] },
        { hz: '很难', under: thing('cthard', .9), no: V('Dài hai dòng, toát mồ hôi: 很难 đúng rồi.', 'Two lines, and beads of sweat: 很难 is right.'), words: ['难'] },
        { hz: '回答', under: thing('ctsmart', .9), lies: true, truth: '聪明', words: ['回答', '聪明'] },
      ] },
    ],
  })),
  l3s50a_hear2: inside(hearFour({
    row: TEST, calls: TEST_CALLS, next: 'l3s50a_say', name: () => HEAD, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Hiệu trưởng vừa chấm bài vừa lẩm bẩm. Nghe rồi tới đúng hình!', 'The principal mutters over the papers. Listen, and go to the right picture!'),
    after: V('Bài khó, bài dễ, người giỏi: bạn nghe rõ cả!', 'What is hard, what is easy, who is clever: you heard it all!'),
  })),
  l3s50a_say: inside(counted(() => { turnA = 0; }, errands(beside(askClass), {
    who: 'wukong', words: ['请', '回答', '问题', '我们', '复习', '数学', '很', '难'], whole: true, next: 'l3s50a_ink2',
    after: V('“Khó thật,” hiệu trưởng thở dài, “tôi cũng đếm mãi không ra.”', '“It is hard,” sighs the principal. “I never get it to come out myself.”'), rounds: CLASS_ASKS,
  }))),
  l3s50a_ink2: inside(mend({
    who: 'tripitaka', words: ['聪明', '难', '容易'], hide: true, next: 'l3s50a_count',
    get only() { return { 聪: PARTS.聪, 明: PARTS.明, 难: PARTS.难, 容: PARTS.容 }; },
    holes: [
      { hz: '他很聪明', at: [2, 3], caption: V('bạn ấy thông minh', 'he is clever'), line: '聪明' },
      { hz: '第一题很难', at: 4, caption: V('câu một rất khó', 'question one is hard'), line: '难' },
      { hz: '很容易', at: [1, 2], caption: V('rất dễ', 'very easy'), line: '容易' },
    ],
    say: i => [V('Viết lời phê vào bài, từ trí nhớ! “Bạn ấy THÔNG MINH”: 聪, rồi 明.', 'Write the remarks, from memory! “He is CLEVER”: 聪, then 明.'), V('“Câu một rất KHÓ”: chữ cuối, 难.', '“Question one is HARD”: the last character, 难.'), V('“Rất DỄ”: 容, rồi 易.', '“Very EASY”: 容, then 易.')][i],
    after: V('Bài chấm xong. Giờ thì đếm tấm ảnh cho cẩn thận!', 'The papers are marked. Now count the photo, with care!'),
  })),
  l3s50a_count: inside(finishing(COUNT, {
    who: 'sandy', name: () => V('Tấm ảnh và chồng thiệp', 'The photo and the invitations'), label: V('Đếm đúng thứ được hỏi', 'Count what is asked'), words: ['数学', '回答', '难', '容易', '聪明'], next: 'l3s50a_pig', ask: V('Chọn chữ còn thiếu!', 'Choose the missing words!'), size: .95, from: .45,
    after: V('Hai con số đều đúng: 20 người, 21 tấm thiệp. Vậy ai là người thứ 21?', 'Both totals are right: 20 people, and 21 invitations. So who is number 21?'),
  })),
  l3s50a_pig: inside(readable(lies({
    words: ['认真', '聪明', '难', '容易'], next: 'l3s50a_end',
    say: V('Lượt hai: hình đã đổi chỗ, và Bát Giới nhận xét cả lớp. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the pictures have changed places, and Pigsy reports on the class. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới tự phê: “Hai tai, bốn lần đếm, rất chăm.”', 'Pigsy’s own report: “Two ears, counted four times. Very careful.”'),
    rounds: [
      { line: lineOf('l3s50_easy'), honest: false, words: ['容易'], no: V('Bài dài hai dòng, toát cả mồ hôi: đâu có 容易!', 'Two lines long, and beads of sweat: that is not 容易!'), scene: () => show('cthard', 1.4, .1, .95) },
      { line: lineOf('l3s50_earnest'), honest: true, words: ['认真'], no: V('Bóng nảy bên cạnh mà không ngẩng lên: 很认真 là đúng!', 'The ball bounces, and she does not look up: 很认真 is true!'), scene: () => show('ctearnest', 1.4, .1, .95) },
      { line: lineOf('l3s50_smart'), honest: true, words: ['聪明'], no: V('Khối màu xoay xong rồi: 他很聪明 là đúng!', 'The cube is solved: 他很聪明 is true!'), scene: () => show('ctsmart', 1.4, .1, .95) },
      { line: lineOf('l3s50_hard'), honest: false, words: ['难'], no: V('1 + 1 = 2 mà gọi là 难 à? Dễ ợt!', '1 + 1 = 2, and you call it 难? It could not be easier!'), scene: () => show('cteasy', 1.4, .1, .95) },
    ],
  }))),
  l3s50a_end: inside({
    who: 'wukong', read: true, apart: true, next: 'l3s50b_intro', watch: () => ROOM, card: () => wonCard(TALLY_A, g),
    enter: () => { show('cttotals', -3, -3.9, .9); lin(-.8, -2.7, { r: .3, mood: 'cheer' }); head(1.7, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...TALLY_A); sfx.win(); },
    say: V('Hai con số nằm cạnh nhau trên bảng: 20 và 21. Đếm đúng rồi, mà vẫn thiếu một người. Nghỉ ở đây hay đi tiếp?', 'The two totals stand side by side: 20 and 21. The count is right, and still somebody is missing. Rest here, or go on?'),
  }),
};

// ---- Chapter 50B: Almost everybody -------------------------------------------------------------------------------------------------------
const COMPARE: Row = {
  near: one(0, 'ctnear', 'Một con đường 1 km, một con đường 3 km: 这条路比较近.', 'One road is 1 km, the other 3 km: 这条路比较近.', .9),
  book: one(1, 'ctbook', 'Bốn trên năm ngôi sao: 这本书挺好.', 'Four stars out of five: 这本书挺好.', .9),
  simple: one(2, 'ctsimple', 'Mê cung chỉ có một đường thẳng: 很简单.', 'A maze with one straight path: 很简单.', .9),
  colder: one(3, 'ctcolder', 'Hôm qua 5 độ, hôm nay âm 5 độ: 今天更冷.', '5 degrees yesterday, 5 below today: 今天更冷.', .9),
};
const LINE_B = {
  simple: V('Câu này là 问题很简单: câu hỏi rất ĐƠN GIẢN.', 'It says 问题很简单: the question is very SIMPLE.'), colder: V('Câu này là 今天更冷: hôm nay CÒN lạnh HƠN.', 'It says 今天更冷: today is EVEN colder.'),
  near: V('Câu này là 这条路比较近: con đường này TƯƠNG ĐỐI gần.', 'It says 这条路比较近: this road is FAIRLY short.'), book: V('Câu này là 这本书挺好: quyển sách này KHÁ hay.', 'It says 这本书挺好: this book is QUITE good.'),
};
const COMPARE_CALLS: Call[] = [
  { need: 'colder', words: ['更'], short: 'l3s50_colder', full: 'l3s50_colder_not', meant: LINE_B.colder },
  { need: 'simple', words: ['简单'], short: 'l3s50_simple', full: 'l3s50_simple_not', meant: LINE_B.simple },
  { need: 'near', words: ['比较'], short: 'l3s50_near', full: 'l3s50_near_not', meant: LINE_B.near },
  { need: 'book', words: ['挺'], short: 'l3s50_book', full: 'l3s50_book_not', meant: LINE_B.book },
];
const HABIT: Row = {
  almost: one(0, 'ctalmost', 'Mười bốn ngày, chỉ thiếu một dấu tích: 几乎每天都来.', 'Fourteen days, and only one tick is missing: 几乎每天都来.', .9),
  usual: one(1, 'ctusual', 'Đồng hồ chỉ bảy giờ, vươn vai ngồi dậy: 一般七点起床.', 'The clock says seven, and somebody stretches: 一般七点起床.', .9),
  spare: spare(2),
  about: one(3, 'ctabout', 'Sương che mất, biển ghi ≈ 10: 大概有十个人.', 'They are half hidden in fog, and the sign says ≈ 10: 大概有十个人.', .9),
};
const HABIT_CALLS: Call[] = [
  { need: 'about', words: ['大概'], short: 'l3s50_about', full: 'l3s50_about_not', meant: V('大概有十个人: có KHOẢNG mười người.', '大概有十个人: there are ABOUT ten people.') },
  { need: 'almost', words: ['几乎'], short: 'l3s50_almost', full: 'l3s50_almost_not', meant: V('我几乎每天都来: HẦU NHƯ ngày nào mình cũng tới.', '我几乎每天都来: I come ALMOST every day.') },
  { need: 'usual', words: ['一般'], short: 'l3s50_usual', full: 'l3s50_usual_not', meant: V('我一般七点起床: mình THƯỜNG dậy lúc bảy giờ.', '我一般七点起床: I USUALLY get up at seven.') },
];

let turnB = 0;
const askGuess = (): void => { (turnB === 1 ? head : lin)(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['ctsimple', 'ctfog', 'ctcolder'] as const)[turnB] ?? 'ctcolder', 3.6, -.3, .7); };
const actB = acts(() => turnB, ['ctsimple', 'ctabout', 'ctcolder'], ['cthard', 'ctears', 'ctdesk']);
const guessAct = (_: string[], right: boolean): void => { actB(right); if (right) turnB++; };
const GUESS_ASKS: Errand[] = [
  { slots: [['小猫', '问题'], ['很', '不'], ['大', '简单']], want: ['问题', '很', '简单'], about: ['问题', '很', '简单'], line: lineOf('l3s50_simple'), does: guessAct,
    say: V('Cả lớp vò đầu vì tấm thiệp thừa. Trấn an mọi người: CÂU HỎI RẤT ĐƠN GIẢN!', 'The whole class is puzzled by the spare invitation. Calm them down: THE QUESTION IS VERY SIMPLE!'), said: V('Mọi người thở phào. “Thế ngoài sân có mấy người đang chờ?” hiệu trưởng hỏi.', 'Everybody breathes again. “And how many are waiting in the yard?” asks the principal.'),
    gag: got => told(got.join(''), `${{ 问题: 'Câu hỏi', 小猫: 'Mèo con' }[got[0]]} ${{ 很: 'rất', 不: 'không' }[got[1]]} ${{ 简单: 'đơn giản', 大: 'to' }[got[2]]}.`, `The ${{ 问题: 'question', 小猫: 'kitten' }[got[0]]} is ${{ 很: 'very', 不: 'not' }[got[1]]} ${{ 简单: 'simple', 大: 'big' }[got[2]]}.`, [
      V('Con mèo nhảy lên bàn, đòi được đếm. CÂU HỎI là 问题!', 'A cat jumps on the desk, and wants to be counted. The QUESTION is 问题!'), V('Ba bạn xin về sớm luôn. RẤT là 很.', 'Three of them ask to go home. VERY is 很.'), V('Bát Giới dang hai tay đo câu hỏi. ĐƠN GIẢN là 简单.', 'Pigsy stretches out his arms to measure it. SIMPLE is 简单.')], got, ['问题', '很', '简单']) },
  { slots: [['没有', '大概有'], ['一个', '十个'], ['人', '苹果']], want: ['大概有', '十个', '人'], about: ['大概', '十', '人'], line: lineOf('l3s50_about'), does: guessAct,
    say: V('Sân trường mù sương, đếm mãi không rõ. Trả lời ÁNG CHỪNG thôi: CÓ KHOẢNG MƯỜI NGƯỜI!', 'The yard is thick with fog. A guess will do: THERE ARE ABOUT TEN PEOPLE!'), said: V('“Khoảng mười, thế là đủ biết!” Gió lùa qua cửa sổ, ai cũng rùng mình.', '“About ten, that will do!” A draught comes in at the window, and everybody shivers.'),
    gag: got => told(got.join(''), `${{ 大概有: 'Có khoảng', 没有: 'Không có' }[got[0]]} ${{ 十个: 'mười', 一个: 'một' }[got[1]]} ${{ 人: 'người', 苹果: 'quả táo' }[got[2]]}.`, `There ${{ 大概有: { 十个: 'are about', 一个: 'is about' }[got[1]], 没有: { 十个: 'are not', 一个: 'is not' }[got[1]] }[got[0]]} ${{ 十个: 'ten', 一个: 'one' }[got[1]]} ${{ 人: { 十个: 'people', 一个: 'person' }[got[1]], 苹果: { 十个: 'apples', 一个: 'apple' }[got[1]] }[got[2]]}.`, [
      V('Có ai đó hắt hơi trong sương. CÓ KHOẢNG là 大概有!', 'Somebody sneezes in the fog. THERE ARE ABOUT is 大概有!'), V('Mấy cái bóng ngơ ngác: còn chúng tôi thì sao? MƯỜI là 十个.', 'The shadows look at one another. What about us? TEN is 十个.'), V('Bát Giới lao ra sân với cái rổ. NGƯỜI là 人.', 'Pigsy runs out with a basket. PEOPLE is 人.')], got, ['大概有', '十个', '人']) },
  { slots: [['今天', '昨天'], ['不', '更'], ['冷', '热']], want: ['今天', '更', '冷'], about: ['今天', '更', '冷'], line: lineOf('l3s50_colder'), does: guessAct,
    say: V('Nhiệt kế ghi rõ: hôm qua 5 độ, hôm nay âm 5 độ. So với hôm qua: HÔM NAY CÒN LẠNH HƠN!', 'The thermometer says 5 degrees yesterday, and 5 below today. Compare them: TODAY IS EVEN COLDER!'),
    gag: got => told(got.join(''), `${{ 今天: 'Hôm nay', 昨天: 'Hôm qua' }[got[0]]} ${{ 更: 'còn', 不: 'không' }[got[1]]} ${{ 冷: 'lạnh', 热: 'nóng' }[got[2]]}${got[1] === '更' ? ' hơn' : ''}.`, `${{ 今天: 'Today is', 昨天: 'Yesterday was' }[got[0]]} ${got[1] === '更' ? { 冷: 'even colder', 热: 'even hotter' }[got[2]] : { 冷: 'not cold', 热: 'not hot' }[got[2]]}.`, [
      V('Ai nấy lật lịch lại xem. HÔM NAY là 今天!', 'Everybody turns back the calendar. TODAY is 今天!'), V('Bát Giới tin ngay, cởi áo khoác, rồi hắt hơi. CÒN… HƠN là 更.', 'Pigsy believes you, takes off his coat, and sneezes. EVEN more is 更.'), V('Bát Giới quạt lia lịa cho cả lớp. Cả lớp tím tái. LẠNH là 冷.', 'Pigsy fans the whole class. The whole class turns blue. COLD is 冷.')], got, ['今天', '更', '冷']) },
];

/** A full row, a row with a gap, and a crowd that nobody can count. For a guess, more than one answer is good, and an exact number is not. */
const ROWS: Scene[] = [
  { strip: 'ctfull', start: '大家□来了。', want: '都', signs: ['几乎都', '都没', '都'], line: 'l3s50_all_came', words: ['几乎'], about: V('Mười cái ghế. Có ghế nào trống không?', 'Ten chairs. Is any of them empty?'), said: V('Đúng: đủ cả mười, 都来了! Giờ nhìn hàng tiếp theo.', 'Right: all ten are here, 都来了! Now look at the next row.'),
    oops: { 几乎都: ['ctgap', V('几乎都 là vẫn thiếu một chút. Thế là có người bị đuổi khỏi ghế! Hàng này đủ mười: 都.', '几乎都 means that somebody is missing, and one of them has to leave! This row is full: 都.')], 都没: ['ctdesk', V('都没来 là không ai tới cả. Lớp trống trơn! Trong ảnh ghế nào cũng có người: 都.', '都没来 means nobody came, and the room is empty! But every chair is taken: 都.')] } },
  { strip: 'ctgap', start: '大家□来了。', want: '几乎都', signs: ['都', '几乎都', '都没'], line: 'l3s50_most_came', words: ['几乎'], about: V('Cũng mười cái ghế. Nhìn kỹ hàng dưới!', 'Ten chairs again. Look closely at the lower row!'), said: V('Đúng: chín trên mười, 几乎都来了! Giờ thì ra sân, trong sương mù.', 'Right: nine out of ten, 几乎都来了! And now out into the fog.'),
    oops: { 都: ['ctfull', V('都 là đủ hết, không thiếu ai. Nhưng còn một cái ghế trống! Thiếu một chút là 几乎都.', '都 means every one of them. But one chair is empty! When it is only just short, say 几乎都.')], 都没: ['ctdesk', V('都没来 là không ai tới. Chín bạn đang ngồi kia mà! Thiếu một chút là 几乎都.', '都没来 means nobody came. But nine of them are sitting there! When it is only just short, say 几乎都.')] } },
  { strip: 'ctfog', start: '□。', want: '大概十个人', also: ['大概十二个人'], signs: ['大概十个人', '十一个人', '大概十二个人'], line: 'l3s50_about', words: ['大概'], about: V('Có KHOẢNG mấy người? Sương che mất, chỉ cần áng chừng.', 'ABOUT how many are there? The fog hides some, and a guess will do.'), said: V('Áng chừng thế là được! 10 hay 12 đều hợp lý. Còn một câu nữa.', 'That is a fair guess! 10 or 12 would both do. One more question.'),
    oops: { 十一个人: ['ctears', V('Bạn đếm rõ được từng người trong sương à? Người ta hỏi KHOẢNG mấy, và chẳng ai chắc được. Phải có 大概!', 'Did you count each one in the fog? The question was ABOUT how many, and nobody can be sure. It takes 大概!')] } },
  { strip: 'ctcolder', start: '昨天很冷，今天□冷。', want: '更', signs: ['更', '不', '几乎'], line: 'l3s50_colder_not', words: ['更'], about: V('So với mốc: 昨天, hôm qua, là 5 độ.', 'Compare it with 昨天, yesterday: 5 degrees.'), said: V('', ''),
    oops: { 不: ['ctusual', V('不冷 là không lạnh. Có bạn tin thật, chăn cũng chẳng đắp! Từ 5 độ xuống âm 5 độ là CÒN lạnh HƠN: 更.', '不冷 is not cold. Somebody believes it, and throws off the blanket! From 5 degrees to 5 below is EVEN colder: 更.')], 几乎: ['ctalmost', V('几乎 là gần như, thiếu một chút nữa thôi. Ở đây so hai ngày với nhau: 更.', '几乎 is almost, only just short of it. Here two days are compared: 更.')] } },
];

const TWO: Record<string, Step> = {
  l3s50b_intro: inside(halves(tell({
    who: 'villager', name: () => HEAD, line: () => 'l3s50_simple', next: 'l3s50b_teach1', watch: ROOM,
    enter: () => { fresh(); show('cttotals', -3, -3.9, .92); head(-.8, -2.6, { r: .3, mood: 'wave' }); lin(1.8, -2.5, { r: -.3 }); place(4.9, .7); },
    text: () => V('Hiệu trưởng xua tay: “Hai mươi với hai mươi mốt, gần như nhau cả!” Cô Lâm lắc đầu. “Gần như đủ thì vẫn có người ngồi nhà. Khi nào được đoán, khi nào phải đếm cho đúng?” Ngoài cửa sổ, sương bắt đầu xuống.', 'The principal waves it away. “Twenty, twenty-one, it is nearly the same!” Lin shakes her head. “Nearly everybody still leaves somebody at home. When may we guess, and when must we count?” Outside, the fog comes down.'),
  }))),
  l3s50b_teach1: inside(teach({
    who: 'sandy', next: 'l3s50b_read',
    list: [
      { ch: '简', word: '简单', only: PARTS.简, say: V('⺮ thẻ tre ở trên. Viết 间 ở dưới: viết trên thẻ tre thì phải gọn, 简. 简单: ĐƠN GIẢN!', '⺮, bamboo, is on top. Write 间 below: on a bamboo slip you keep it short, 简. 简单: SIMPLE!'), does: alone('ctsimple') },
      { ch: '更', word: '更', say: V('Nét ngang trên cùng, khung có vạch, rồi hai nét dài bắt chéo: 更, CÒN… HƠN!', 'A bar on top, a box with a line in it, and two long strokes that cross: 更, EVEN more!'), does: alone('ctcolder') },
      { ch: '较', word: '比较', only: PARTS.较, say: V('车 xe ở bên trái. Viết 交: hai xe đọ nhau, 较. 比 so + 较: TƯƠNG ĐỐI, khi đặt cạnh cái khác!', '车, a cart, is on the left. Write 交: two carts side by side, 较. 比, to compare + 较: FAIRLY, next to the others!'), does: alone('ctnear') },
      { ch: '挺', word: '挺', only: PARTS.挺, say: V('扌 tay ở bên trái. Viết 廷: ưỡn thẳng lên, 挺. Trong 挺好 thì nghĩa là KHÁ!', '扌, a hand, is on the left. Write 廷: to stand up straight, 挺. In 挺好 it means QUITE!'), does: alone('ctbook') },
    ],
    after: V('比较 và 更 đều phải có thứ để so. Không có mốc thì đừng nói 更!', '比较 and 更 both need something to compare with. No reference, no 更!'),
  })),
  l3s50b_read: inside(readTo({
    who: 'sandy', name: V('Báo tường của lớp', 'The class noticeboard'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['简单', '更', '比较', '挺'], row: COMPARE, next: 'l3s50b_hear1',
    say: V('Gió thổi rụng hết chú thích trên báo tường. Đọc từng dòng rồi dán lại!', 'The wind has blown the captions off the wall. Read each one, and put it back!'),
    after: V('Báo tường đủ chú thích rồi! Các bạn xúm lại xem.', 'Every caption is back! And the class crowds round to look.'),
    notices: [
      { line: 'l3s50_near', words: ['比较'], need: 'near', meant: LINE_B.near, said: V('Đúng con đường 1 km! Dòng tiếp theo.', 'The road of 1 km! Next caption.') },
      { line: 'l3s50_book', words: ['挺'], need: 'book', meant: LINE_B.book, said: V('Đúng quyển sách bốn sao! Dòng tiếp theo.', 'The book with four stars! Next caption.') },
      { line: 'l3s50_colder', words: ['更'], need: 'colder', meant: LINE_B.colder, said: V('Đúng hai cái nhiệt kế! Còn một dòng.', 'The two thermometers! One left.') },
      { line: 'l3s50_simple', words: ['简单'], need: 'simple', meant: LINE_B.simple, said: V('', '') },
    ],
  })),
  l3s50b_hear1: inside(hearFour({
    row: COMPARE, calls: COMPARE_CALLS, next: 'l3s50b_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Cả lớp tranh nhau nhận xét. Nghe rồi tới đúng hình!', 'Everybody has something to say. Listen, and go to the right picture!'),
    after: V('Khá, tương đối, còn hơn nữa: bạn nghe ra từng mức!', 'Quite, fairly, even more: you can hear how much!'),
  })),
  l3s50b_ink1: inside(mend({
    who: 'tripitaka', words: ['简单', '更', '比较', '挺'], trace: true, hide: true, next: 'l3s50b_teach2',
    get only() { return { 简: PARTS.简, 较: PARTS.较, 挺: PARTS.挺 }; },
    holes: [
      { hz: '问题很简单', at: 3, caption: V('câu hỏi đơn giản', 'a simple question'), line: '简单' },
      { hz: '今天更冷', at: 2, caption: V('hôm nay lạnh hơn', 'colder today'), line: '更' },
      { hz: '比较近', at: 1, caption: V('tương đối gần', 'fairly near'), line: '比较' },
      { hz: '这本书挺好', at: 3, caption: V('sách khá hay', 'quite a good book'), line: '挺' },
    ],
    say: i => [V('Sương đọng làm nhòe mực! “Câu hỏi ĐƠN GIẢN”: 简.', 'The fog has got into the ink! “A SIMPLE question”: 简.'), V('“Hôm nay CÒN lạnh HƠN”: chữ 更.', '“EVEN colder today”: the character 更.'), V('“TƯƠNG ĐỐI gần”: chữ giữa, 较.', '“FAIRLY near”: the middle character, 较.'), V('“Sách KHÁ hay”: chữ 挺.', '“QUITE a good book”: the character 挺.')][i],
    after: V('Mực khô rồi. Giờ tới những từ để nói áng chừng!', 'The ink is dry. Now for the words of a good guess!'),
  })),
  l3s50b_teach2: inside(teach({
    who: 'tripitaka', next: 'l3s50b_signs',
    list: [
      { ch: '般', word: '一般', only: PARTS.般, say: V('舟 thuyền ở bên trái. Viết 殳 tay cầm mái chèo: chèo đều đều một kiểu, 般. 一般: THƯỜNG!', '舟, a boat, is on the left. Write 殳, a hand with an oar: stroke after stroke, all the same, 般. 一般: USUALLY!'), does: alone('ctusual') },
      { ch: '概', word: '大概', only: PARTS.概, say: V('木 cây ở bên trái. Viết 既: khúc gỗ gạt miệng đấu thóc cho phẳng, 概. 大概: KHOẢNG!', '木, wood, is on the left. Write 既: the stick that levels off a measure of grain, 概. 大概: ABOUT!'), does: alone('ctabout') },
      { ch: '乎', word: '几乎', say: V('Một nét phẩy, hai chấm, một nét ngang, rồi một nét móc: 乎. 几 suýt + 乎: HẦU NHƯ!', 'A slant, two dots, a bar, and a hook: 乎. 几, nearly + 乎: ALMOST!'), does: alone('ctalmost') },
    ],
    after: V('大概 là đoán con số. 几乎 là chỉ thiếu một chút. 一般 là lần nào cũng thế, trừ vài lần.', '大概 is a guess at a number. 几乎 is only just short of it. 一般 is how it goes most of the time.'),
  })),
  l3s50b_signs: inside(impostor({
    who: 'sandy', words: ['一般', '大概', '几乎', '更', '简单'], next: 'l3s50b_hear2',
    say: V('Các tấm biển trên tường lại lộn xộn, một tấm sai chỗ. Tấm nào?', 'The signs on the wall are muddled again, and one is wrong. Which?'),
    after: V('Biển đúng cả rồi! Nghe các bạn kể chuyện của mình.', 'Every sign is right! Now hear what the class has to tell.'),
    rounds: [
      { said: V('Đúng! Sương che, chỉ đoán được: 大概十个. Thêm lượt nữa.', 'Right! In the fog one can only guess: 大概十个. Once more.'), stands: [
        { hz: '更冷', under: thing('ctcolder', .9), no: V('Âm 5 độ so với 5 độ: 更冷 đúng rồi.', '5 below after 5 degrees: 更冷 is right.'), words: ['更'] },
        { hz: '七点', under: thing('ctabout', .9), lies: true, truth: '大概十个', words: ['大概'] },
        { hz: '几乎每天', under: thing('ctalmost', .9), no: V('Chỉ thiếu một dấu tích: 几乎每天 đúng rồi.', 'Only one tick is missing: 几乎每天 is right.'), words: ['几乎'] },
      ] },
      { said: V('Đúng! Ngày nào cũng có dấu tích, trừ một ngày: 几乎每天. Lượt cuối.', 'Right! A tick for every day but one: 几乎每天. Last one.'), stands: [
        { hz: '很简单', under: thing('ctalmost', .9), lies: true, truth: '几乎每天', words: ['简单', '几乎'] },
        { hz: '一般七点', under: thing('ctusual', .9), no: V('Đồng hồ chỉ bảy giờ: 一般七点 đúng rồi.', 'The clock says seven: 一般七点 is right.'), words: ['一般'] },
        { hz: '大概十个', under: thing('ctabout', .9), no: V('Biển ghi ≈ 10: 大概十个 đúng rồi.', 'The sign says ≈ 10: 大概十个 is right.'), words: ['大概'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '几乎每天', under: thing('ctalmost', .9), no: V('Chỉ thiếu một dấu tích: 几乎每天 đúng rồi.', 'Only one tick is missing: 几乎每天 is right.'), words: ['几乎'] },
        { hz: '很简单', under: thing('ctsimple', .9), no: V('Mê cung có một đường thẳng: 很简单 đúng rồi.', 'A maze with one straight path: 很简单 is right.'), words: ['简单'] },
        { hz: '更冷', under: thing('ctusual', .9), lies: true, truth: '一般七点', words: ['更', '一般'] },
      ] },
    ],
  })),
  l3s50b_hear2: inside(hearFour({
    row: HABIT, calls: HABIT_CALLS, next: 'l3s50b_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Các bạn kể về mình qua làn sương. Nghe rồi tới đúng hình!', 'They talk about themselves through the fog. Listen, and go to the right picture!'),
    after: V('Thường, khoảng, hầu như: ba kiểu áng chừng, bạn phân biệt được cả!', 'Usually, about, almost: three ways not to be exact, and you can tell them apart!'),
  })),
  l3s50b_say: inside(counted(() => { turnB = 0; }, errands(beside(askGuess), {
    who: 'wukong', words: ['问题', '很', '简单', '大概', '有', '十', '人', '今天', '更', '冷'], whole: true, next: 'l3s50b_ink2',
    after: V('Hiệu trưởng đóng cửa sổ lại. Giờ mời cả lớp ngồi vào ghế!', 'The principal shuts the window. Now, everybody to their chairs!'), rounds: GUESS_ASKS,
  }))),
  l3s50b_ink2: inside(mend({
    who: 'tripitaka', words: ['一般', '大概', '几乎'], hide: true, next: 'l3s50b_rows',
    get only() { return { 般: PARTS.般, 概: PARTS.概 }; },
    holes: [
      { hz: '我一般七点', at: [1, 2], caption: V('mình thường bảy giờ', 'usually at seven'), line: '一般' },
      { hz: '大概有十个', at: [0, 1], caption: V('có khoảng mười', 'about ten'), line: '大概' },
      { hz: '几乎每天', at: [0, 1], caption: V('hầu như mỗi ngày', 'almost every day'), line: '几乎' },
    ],
    say: i => [V('Viết vào sổ lớp, từ trí nhớ! “Mình THƯỜNG bảy giờ”: 一, rồi 般.', 'Write in the register, from memory! “USUALLY at seven”: 一, then 般.'), V('“Có KHOẢNG mười”: 大, rồi 概.', '“ABOUT ten”: 大, then 概.'), V('“HẦU NHƯ mỗi ngày”: 几, rồi 乎.', '“ALMOST every day”: 几, then 乎.')][i],
    after: V('Sổ lớp ghi xong. Giờ xem hàng ghế nào đủ, hàng nào thiếu!', 'The register is filled in. Now see which row is full, and which is not!'),
  })),
  l3s50b_rows: inside(finishing(ROWS, {
    who: 'sandy', name: () => V('Hai hàng ghế và đám sương', 'Two rows and a fog'), label: V('Đếm hay áng chừng?', 'A count or a guess?'), words: ['几乎', '大概', '更'], next: 'l3s50b_pig', ask: V('Chọn chữ còn thiếu!', 'Choose the missing words!'), size: .95, from: .45,
    after: V('Nhìn thấy rõ thì đếm. Nhìn không rõ thì nói 大概. Còn thiếu một người thì không gọi là 都 được!', 'Count what you can see. Say 大概 when you can’t. And if one is missing, it is not 都!'),
  })),
  l3s50b_pig: inside(readable(lies({
    words: ['一般', '大概', '几乎', '比较'], next: 'l3s50b_end',
    say: V('Lượt hai: hình đã đổi chỗ, và Bát Giới đọc sổ lớp. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the pictures have changed places, and Pigsy reads out the register. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới ghi vào sổ: “Mình hầu như không ăn vụng.” Hầu như!', 'Pigsy writes in the register: “I almost never eat in class.” Almost!'),
    rounds: [
      { line: lineOf('l3s50_all_came'), honest: false, words: ['几乎'], no: V('Còn một ghế trống kìa: mới là 几乎都, chưa phải 都!', 'One chair is empty: that is 几乎都, not 都!'), scene: () => show('ctgap', 1.4, .1, .82) },
      { line: lineOf('l3s50_usual'), honest: true, words: ['一般'], no: V('Đồng hồ chỉ bảy giờ, vươn vai ngồi dậy: 一般七点起床 là đúng!', 'It is seven, and somebody stretches: 一般七点起床 is true!'), scene: () => show('ctusual', 1.4, .1, .95) },
      { line: lineOf('l3s50_almost'), honest: true, words: ['几乎'], no: V('Mười ba dấu tích trên mười bốn ngày: 几乎每天 là đúng!', 'Thirteen ticks in fourteen days: 几乎每天 is true!'), scene: () => show('ctalmost', 1.4, .1, .82) },
      { line: lineOf('l3s50_about'), honest: false, words: ['大概'], no: V('Hai mươi người rõ rành rành, đâu phải 大概十个!', 'There are twenty, plain to see, and not 大概十个!'), scene: () => show('ctphoto', 1.4, .1, .8) },
    ],
  }))),
  l3s50b_end: inside({
    who: 'wukong', read: true, apart: true, next: 'l3s50c_intro', watch: () => ROOM, card: () => wonCard(TALLY_B, g),
    enter: () => { show('ctest', -3, -3.9, .9); head(-.8, -2.7, { r: .3, mood: 'cheer' }); lin(1.8, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...TALLY_B); sfx.win(); },
    say: V('Con số áng chừng nằm cạnh con số đếm thật. Hầu như mọi người đều tới rồi, mà “hầu như” thì chưa đủ. Nghỉ ở đây hay đi tiếp?', 'The guess stands beside the exact count. Almost everybody has come, and almost is not enough. Rest here, or go on?'),
  }),
};

// ---- Chapter 50C: Both ends included -----------------------------------------------------------------------------------------------------
const RULES: Row = {
  down: one(0, 'ctdown', 'Dấu tích từ 10 trở về trước, tính cả 10: 十岁以下.', 'Ticks from 10 down, with 10 itself: 十岁以下.', .9),
  out: one(1, 'ctout', 'Bước ra khỏi vòng tròn có trường học: 学校以外.', 'Stepping out of the ring round the school: 学校以外.', .9),
  up: one(2, 'ctup', 'Dấu tích từ 10 trở đi, tính cả 10: 十岁以上.', 'Ticks from 10 on, with 10 itself: 十岁以上.', .9),
  spare: spare(3),
};
const LINE_C = {
  up: V('十岁以上可以参加: từ mười tuổi TRỞ LÊN thì được tham gia.', '十岁以上可以参加: ages ten AND OVER can join in.'), down: V('十岁以下可以参加: từ mười tuổi TRỞ XUỐNG thì được tham gia.', '十岁以下可以参加: ages ten AND UNDER can join in.'),
  out: V('学校以外还有什么地方: NGOÀI trường học RA còn nơi nào nữa?', '学校以外还有什么地方: what places are there OUTSIDE the school?'), except: V('除了我还有谁: NGOÀI mình RA còn ai nữa?', '除了我还有谁: who else is there BESIDES me?'),
  such: V('比如这张照片: VÍ DỤ như tấm ảnh này.', '比如这张照片: this photo, FOR EXAMPLE.'), pencil: V('请用铅笔: hãy DÙNG bút chì.', '请用铅笔: please USE a pencil.'),
};
const RULE_CALLS: Call[] = [
  { need: 'up', words: ['以上'], short: 'l3s50_up', full: 'l3s50_up_not', meant: LINE_C.up },
  { need: 'out', words: ['以外'], short: 'l3s50_out', full: 'l3s50_out_not', meant: LINE_C.out },
  { need: 'down', words: ['以下'], short: 'l3s50_down', full: 'l3s50_down_not', meant: LINE_C.down },
];
const LEFT: Row = {
  such: one(0, 'ctsuch', 'Cả bức tường ảnh, mũi tên chỉ vào một tấm: 比如这张.', 'A wall full of photos, and an arrow at one of them: 比如这张.', .9),
  except: one(1, 'ctexcept', 'Một bạn chỉ vào mình, sau lưng là mấy cái bóng: 除了我还有谁？', 'A child points to itself, with shadows behind it: 除了我还有谁？', .9),
  pencil: one(2, 'ctpencil', 'Cây bút chì đang viết lên giấy: 用铅笔.', 'A pencil at work on the paper: 用铅笔.', .9),
  out: one(3, 'ctout', 'Bước ra khỏi vòng tròn có trường học: 学校以外.', 'Stepping out of the ring round the school: 学校以外.', .9),
};
const LEFT_CALLS: Call[] = [
  { need: 'pencil', words: ['用'], short: 'l3s50_pencil', full: 'l3s50_pencil_not', meant: LINE_C.pencil },
  { need: 'except', words: ['除了'], short: 'l3s50_except', full: 'l3s50_except_not', meant: LINE_C.except },
  { need: 'such', words: ['比如'], short: 'l3s50_such', full: 'l3s50_such_not', meant: LINE_C.such },
];

let turnC = 0;
const askLast = (): void => { (turnC === 0 ? head : lin)(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['ctup', 'ctpencil', 'ctexcept'] as const)[turnC] ?? 'ctexcept', 3.6, -.3, .7); };
const actC = acts(() => turnC, ['ctaten', 'ctpencil', 'ctexcept'], ['ctdesk', 'ctears', 'ctears']);
const lastAct = (_: string[], right: boolean): void => { actC(right); if (right) turnC++; };
const LAST_ASKS: Errand[] = [
  { slots: [['十岁', '一岁'], ['以下', '以上'], ['不能参加', '可以参加']], want: ['十岁', '以上', '可以参加'], about: ['岁', '以上', '可以'], line: lineOf('l3s50_up'), does: lastAct,
    say: V('Hiệu trưởng cần một quy định cho cổng bên trái: TỪ MƯỜI TUỔI TRỞ LÊN ĐƯỢC THAM GIA!', 'The principal needs a rule for the gate on the left: AGES TEN AND OVER CAN JOIN IN!'), said: V('Bạn mười tuổi nhảy cẫng lên: “Có em trong đó!” Giờ thì ghi tên.', 'A ten-year-old jumps for joy. “That is me too!” Now for the names.'),
    gag: got => told(got.join(''), `Từ ${{ 十岁: 'mười', 一岁: 'một' }[got[0]]} tuổi ${{ 以上: 'trở lên', 以下: 'trở xuống' }[got[1]]} thì ${{ 可以参加: 'được', 不能参加: 'không được' }[got[2]]} tham gia.`, `Ages ${{ 十岁: 'ten', 一岁: 'one' }[got[0]]} and ${{ 以上: 'over', 以下: 'under' }[got[1]]} ${{ 可以参加: 'can', 不能参加: 'cannot' }[got[2]]} join in.`, [
      V('Một em bé bò tới cổng, tay cầm bình sữa. MƯỜI TUỔI là 十岁!', 'A baby crawls up to the gate with its bottle. TEN years old is 十岁!'), V('Các anh chị lớn quay về hết. TRỞ LÊN là 以上.', 'All the big ones turn round and go home. AND OVER is 以上.'), V('Cổng đóng sầm lại. ĐƯỢC tham gia là 可以参加.', 'The gate slams shut. CAN join in is 可以参加.')], got, ['十岁', '以上', '可以参加']) },
  { slots: [['别', '请'], ['吃', '用'], ['铅笔', '手机']], want: ['请', '用', '铅笔'], about: ['请', '用', '铅笔'], line: lineOf('l3s50_pencil'), does: lastAct,
    say: V('Danh sách có thể còn sửa. Cô Lâm dặn: HÃY DÙNG BÚT CHÌ!', 'The list may still change. Lin wants it said: PLEASE USE A PENCIL!'), said: V('Hai mươi cái tên bằng bút chì, ngay ngắn. Còn một dòng trống.', 'Twenty names in pencil, all in line. And one line is left.'),
    gag: got => told(got.join(''), `${{ 请: 'Hãy', 别: 'Đừng' }[got[0]]} ${{ 用: 'dùng', 吃: 'ăn' }[got[1]]} ${{ 铅笔: 'bút chì', 手机: 'điện thoại' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 用: 'use', 吃: 'eat' }[got[1]]} the ${{ 铅笔: 'pencil', 手机: 'phone' }[got[2]]}.`, [
      V('Ai cũng bỏ bút xuống, danh sách trống trơn. HÃY là 请!', 'Everybody puts it down, and the list stays blank. PLEASE is 请!'), V('Bát Giới nhai thử một miếng: “Hơi khô.” DÙNG là 用.', 'Pigsy takes a bite. “A bit dry.” To USE is 用.'), V('Màn hình đầy vết chì, mà danh sách vẫn trắng. BÚT CHÌ là 铅笔.', 'The screen is all smudges, and the list is still blank. A PENCIL is 铅笔.')], got, ['请', '用', '铅笔']) },
  { slots: [['比如', '除了'], ['小猫', '我'], ['还有谁', '还有水']], want: ['除了', '我', '还有谁'], about: ['除了', '我', '谁'], line: lineOf('l3s50_except'), does: lastAct,
    say: V('Tên bạn đã nằm trên danh sách. Hỏi cả lớp: NGOÀI MÌNH RA CÒN AI NỮA?', 'Your own name is on the list. Ask the class: WHO ELSE IS THERE BESIDES ME?'),
    gag: got => told(got.join(''), `${{ 除了: 'Ngoài', 比如: 'Ví dụ như' }[got[0]]} ${{ 我: 'mình', 小猫: 'mèo con' }[got[1]]}${{ 除了: ' ra', 比如: ',' }[got[0]]} còn ${{ 还有谁: 'ai nữa?', 还有水: 'nước nữa.' }[got[2]]}`, `${{ 除了: 'Besides', 比如: 'For example' }[got[0]]} ${{ 我: 'me', 小猫: 'the kitten' }[got[1]]}, ${{ 还有谁: 'who else is there?', 还有水: 'there is water.' }[got[2]]}`, [
      V('Cả lớp chờ nghe ví dụ, chẳng ai trả lời. NGOÀI… RA là 除了!', 'The class waits for the example, and nobody answers. BESIDES is 除了!'), V('Con mèo ngẩng lên, tự hào vì được nhắc tên. MÌNH là 我.', 'The cat looks up, proud to be mentioned. ME is 我.'), V('Bát Giới uống cạn bình nước. Hỏi AI thì dùng 谁.', 'Pigsy drinks up the whole jug. To ask WHO, use 谁.')], got, ['除了', '我', '还有谁']) },
];

/** The ten-year-old at both gates, each time beside somebody who is one year too young or too old. */
const GATES: Scene[] = [
  { strip: 'ctaten', start: '□参加。', want: '可以', signs: ['不可以', '可以', '大概可以'], line: 'l3s50_up', words: ['以上'], about: V('Biển ghi 十岁以上. Bạn này đúng mười tuổi.', 'The sign says 十岁以上. This child is exactly ten.'), said: V('Đúng: 以上 tính cả mười. Bạn tiếp theo!', 'Right: 以上 includes ten. Next, please!'),
    oops: { 不可以: ['ctup', V('Nhìn thước này: số 10 cũng có dấu tích. 以上 tính luôn cả mốc, mười tuổi vào được!', 'Look at the scale: 10 has a tick as well. 以上 includes the number itself, so ten may come in!')], 大概可以: ['ctears', V('Ở cổng thì không 大概 được: vào hay không vào? 以上 tính cả mười, nên vào được!', 'There is no 大概 at a gate. In or out? 以上 includes ten, so in!')] } },
  { strip: 'ctanine', start: '□参加。', want: '不可以', signs: ['可以', '几乎可以', '不可以'], line: 'l3s50_nine', words: ['以上'], about: V('Vẫn cổng 十岁以上. Bạn này chín tuổi.', 'The same gate, 十岁以上. This child is nine.'), said: V('Đúng: chín thì chưa tới mười. Giờ sang cổng bên kia!', 'Right: nine is not ten yet. Now for the other gate!'),
    oops: { 可以: ['ctup', V('Trên thước, số 9 không có dấu tích. 以上 là từ mười TRỞ LÊN, mà chín thì nhỏ hơn mười.', 'On the scale there is no tick at 9. 以上 is ten AND OVER, and nine is less.')], 几乎可以: ['ctears', V('几乎可以 là suýt nữa thì được. Suýt thì vẫn là chưa: 不可以! Sang năm nhé.', '几乎可以 is almost allowed. And almost is still no: 不可以! Next year.')] } },
  { strip: 'ctbten', start: '□参加。', want: '可以', signs: ['大概可以', '不可以', '可以'], line: 'l3s50_down', words: ['以下'], about: V('Cổng này ghi 十岁以下. Lại là bạn mười tuổi!', 'This gate says 十岁以下. And here is the ten-year-old again!'), said: V('Đúng: 以下 cũng tính cả mười. Mười tuổi vào được cả hai cổng! Còn một bạn nữa.', 'Right: 以下 includes ten as well. A ten-year-old may use both gates! One more.'),
    oops: { 不可以: ['ctdown', V('Nhìn thước này: số 10 cũng có dấu tích. 以下 tính luôn cả mốc, mười tuổi vào được!', 'Look at the scale: 10 has a tick as well. 以下 includes the number itself, so ten may come in!')], 大概可以: ['ctears', V('Ở cổng thì không 大概 được: vào hay không vào? 以下 tính cả mười, nên vào được!', 'There is no 大概 at a gate. In or out? 以下 includes ten, so in!')] } },
  { strip: 'ctbeleven', start: '□参加。', want: '不可以', signs: ['不可以', '可以', '几乎可以'], line: 'l3s50_eleven', words: ['以下'], about: V('Vẫn cổng 十岁以下. Bạn này mười một tuổi.', 'The same gate, 十岁以下. This child is eleven.'), said: V('', ''),
    oops: { 可以: ['ctdown', V('Trên thước, số 11 không có dấu tích. 以下 là từ mười TRỞ XUỐNG, mà mười một thì lớn hơn mười.', 'On the scale there is no tick at 11. 以下 is ten AND UNDER, and eleven is more.')], 几乎可以: ['ctears', V('几乎可以 là suýt nữa thì được. Suýt thì vẫn là không: 不可以! Bạn ấy sang cổng 以上 nhé.', '几乎可以 is almost allowed. And almost is still no: 不可以! The 以上 gate is the one to use.')] } },
];

type Place = 'teach' | 'head' | 'cam' | 'card';
const PLACES: Spot<Place>[] = [
  { k: 'cam', x: -4.2, open: 'ctqcam', full: 'ctcam', is: V('Đây là chỗ đứng sau máy ảnh.', 'This is the place behind the camera.') }, { k: 'teach', x: -1.4, open: 'ctqteach', full: 'ctteach', is: V('Đây là bàn của cô giáo.', 'This is the teacher’s desk.') },
  { k: 'card', x: 1.4, open: 'ctqcard', full: 'ctcard', is: V('Đây là tấm thiệp số 21, còn trống tên.', 'This is invitation 21, with no name on it.') }, { k: 'head', x: 4.2, open: 'ctqhead', full: 'cthead', is: V('Đây là cửa phòng 校长, hiệu trưởng.', 'This is the door of the 校长, the principal.') },
];
const FOUND: Told<Place>[] = [
  { need: 'teach', key: 'l3s50_seat_teach', words: ['除了'], meant: V('Người ấy nói 还有老师: ngoài học sinh RA còn có cô giáo.', 'They said 还有老师: BESIDES the pupils, there is the teacher.'), said: V('Mười tám học sinh, thêm cô giáo là 19. Còn ai nữa?', 'Eighteen pupils, and the teacher makes 19. Who else?') },
  { need: 'head', key: 'l3s50_seat_head', words: ['除了'], meant: V('Người ấy nói 还有校长: ngoài cô giáo RA còn có hiệu trưởng.', 'They said 还有校长: BESIDES the teacher, there is the principal.'), said: V('Hiệu trưởng là người thứ 20. Trong ảnh hết người rồi mà vẫn thiếu một!', 'The principal is number 20. That is everybody in the photo, and still one short!') },
  { need: 'cam', key: 'l3s50_seat_cam', words: ['比如'], meant: V('Người ấy nói 比如照相的人: VÍ DỤ như người chụp ảnh.', 'They said 比如照相的人: the one taking the photo, FOR EXAMPLE.'), said: V('Người thứ 21 là cô Lâm, đứng sau máy ảnh! Còn việc cuối cùng.', 'Number 21 is Lin, behind the camera! And one last thing.') },
  { need: 'card', key: 'l3s50_seat_card', words: ['用'], meant: V('Người ấy nói 请用铅笔写名字: hãy DÙNG bút chì viết tên.', 'They said 请用铅笔写名字: please USE a pencil, and write the name.'), said: V('', '') },
];

const THREE: Record<string, Step> = {
  l3s50c_intro: inside(halves(tell({
    who: 'villager', name: () => LIN, line: () => 'l3s50_who', next: 'l3s50c_teach1', watch: ROOM,
    enter: () => { fresh(); show('ctexcept', -3, -3.9, .92); lin(-.7, -2.6, { r: .3, mood: 'wave' }); head(1.9, -2.5, { r: -.3 }); place(4.9, .7); },
    text: () => V('Hiệu trưởng treo hai tấm biển lên hai cổng, và bạn mười tuổi đứng ngẩn ra ở giữa: em thuộc bên nào? Cô Lâm cười: “Cả hai. Mốc thì phải tính luôn cả mốc.” Rồi cô hỏi lại câu hỏi lúc đầu.', 'The principal hangs a sign on each of two gates, and a ten-year-old stands between them. Which one is mine? Lin smiles. “Both. The number itself always counts.” And then she asks her first question again.'),
  }))),
  l3s50c_teach1: inside(teach({
    who: 'sandy', next: 'l3s50c_signs',
    list: [
      { ch: '以', word: '以上', say: V('Một nét đứng hất lên, một dấu chấm, rồi 人 người: 以, lấy đó làm mốc. 以 + 上 trên: TRỞ LÊN!', 'An upright with a flick, a dot, and then 人, a person: 以, from there. 以 + 上, up: AND OVER!'), does: alone('ctup') },
      { ch: '下', word: '以下', say: V('Một nét ngang, một nét dọc xuống, một chấm: 下, dưới. 以 + 下: TRỞ XUỐNG!', 'A bar, a stroke going down, and a dot: 下, below. 以 + 下: AND UNDER!'), does: alone('ctdown') },
      { ch: '外', word: '以外', only: PARTS.外, say: V('夕 buổi tối ở bên trái. Viết 卜: 外, bên ngoài. 以 + 外: NGOÀI cái đó RA!', '夕, evening, is on the left. Write 卜: 外, outside. 以 + 外: OUTSIDE of it!'), does: alone('ctout') },
    ],
    after: V('以上 và 以下 đều tính cả mốc. Mười tuổi thì vào cổng nào cũng được!', '以上 and 以下 both include the number itself. A ten-year-old may use either gate!'),
  })),
  l3s50c_signs: inside(impostor({
    who: 'sandy', words: ['以上', '以下', '以外'], next: 'l3s50c_hear1',
    say: V('Gió xoay mấy tấm biển, một tấm sai chỗ. Tấm nào?', 'The wind has turned the signs round, and one is wrong. Which?'),
    after: V('Biển đúng cả rồi! Nghe loa của trường đọc quy định.', 'Every sign is right! Now listen to the rules over the loudspeaker.'),
    rounds: [
      { said: V('Đúng! Dấu tích từ 10 trở đi là 以上. Thêm lượt nữa.', 'Right! Ticks from 10 on are 以上. Once more.'), stands: [
        { hz: '十岁以下', under: thing('ctdown', .9), no: V('Dấu tích từ 8 tới 10: 以下 đúng rồi.', 'Ticks from 8 to 10: 以下 is right.'), words: ['以下'] },
        { hz: '学校以外', under: thing('ctup', .9), lies: true, truth: '十岁以上', words: ['以外', '以上'] },
        { hz: '数学', under: thing('ctmath', .9), no: V('Con số với hình vẽ: 数学 đúng rồi.', 'Sums and shapes: 数学 is right.'), words: [] },
      ] },
      { said: V('Đúng! Bước ra khỏi vòng tròn là 以外. Lượt cuối.', 'Right! Stepping out of the ring is 以外. Last one.'), stands: [
        { hz: '十岁以上', under: thing('ctout', .9), lies: true, truth: '学校以外', words: ['以上', '以外'] },
        { hz: '几乎每天', under: thing('ctalmost', .9), no: V('Chỉ thiếu một dấu tích: 几乎每天 đúng rồi.', 'Only one tick is missing: 几乎每天 is right.'), words: [] },
        { hz: '十岁以下', under: thing('ctdown', .9), no: V('Dấu tích từ 8 tới 10: 以下 đúng rồi.', 'Ticks from 8 to 10: 以下 is right.'), words: ['以下'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '学校以外', under: thing('ctout', .9), no: V('Bước ra khỏi vòng tròn: 以外 đúng rồi.', 'Stepping out of the ring: 以外 is right.'), words: ['以外'] },
        { hz: '十岁以上', under: thing('ctup', .9), no: V('Dấu tích từ 10 tới 12: 以上 đúng rồi.', 'Ticks from 10 to 12: 以上 is right.'), words: ['以上'] },
        { hz: '十岁以上', under: thing('ctdown', .9), lies: true, truth: '十岁以下', words: ['以上', '以下'] },
      ] },
    ],
  })),
  l3s50c_hear1: inside(hearFour({
    row: RULES, calls: RULE_CALLS, next: 'l3s50c_ink1', name: () => V('Loa của trường', 'The loudspeaker'), stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Loa đọc quy định, hơi rè một chút. Nghe rồi tới đúng hình!', 'The loudspeaker crackles out the rules. Listen, and go to the right picture!'),
    after: V('Lên, xuống, ra ngoài: chỉ khác một chữ mà bạn nghe ra ngay!', 'Over, under, outside: only one character is different, and you heard it!'),
  })),
  l3s50c_ink1: inside(mend({
    who: 'tripitaka', words: ['以上', '以下', '以外'], trace: true, hide: true, next: 'l3s50c_teach2',
    get only() { return { 外: PARTS.外 }; },
    holes: [
      { hz: '十岁以上', at: [2, 3], caption: V('mười tuổi trở lên', 'ten and over'), line: '以上' },
      { hz: '十岁以下', at: [2, 3], caption: V('mười tuổi trở xuống', 'ten and under'), line: '以下' },
      { hz: '学校以外', at: [2, 3], caption: V('ngoài trường học', 'outside the school'), line: '以外' },
    ],
    say: i => [V('Mưa xóa mất nửa tấm biển! “Mười tuổi TRỞ LÊN”: 以, rồi 上.', 'The rain has washed off half the signs! “Ten AND OVER”: 以, then 上.'), V('“Mười tuổi TRỞ XUỐNG”: 以, rồi 下.', '“Ten AND UNDER”: 以, then 下.'), V('“NGOÀI trường học”: 以, rồi 外.', '“OUTSIDE the school”: 以, then 外.')][i],
    after: V('Biển rõ chữ rồi. Vẫn còn một người chưa có tên!', 'The signs can be read again. And one person still has no name!'),
  })),
  l3s50c_teach2: inside(teach({
    who: 'tripitaka', next: 'l3s50c_read',
    list: [
      { ch: '除', word: '除了', only: PARTS.除, say: V('阝 bậc thềm ở bên trái. Viết 余: bước qua để lại sau lưng, 除. 除了 A 还有 B: NGOÀI A RA còn có B!', '阝, a step, is on the left. Write 余: to step past it, 除. 除了 A 还有 B: BESIDES A there is B!'), does: alone('ctexcept') },
      { ch: '如', word: '比如', only: PARTS.如, say: V('女 ở bên trái. Viết 口 miệng: 如, giống như. 比 so + 如: VÍ DỤ!', '女 is on the left. Write 口, a mouth: 如, as if. 比, to compare + 如: FOR EXAMPLE!'), does: alone('ctsuch') },
      { ch: '用', word: '用', say: V('Khung như cái thùng gỗ, hai vạch ngang, một nét dọc ở giữa: 用, DÙNG!', 'A frame like a wooden pail, two bars, and a stroke down the middle: 用, to USE!'), does: alone('ctpencil') },
    ],
    after: V('除了 để một người sang một bên, rồi hỏi: 还有谁?', '除了 sets one person aside, and then asks: 还有谁?'),
  })),
  l3s50c_read: inside(readTo({
    who: 'sandy', name: V('Lời dặn trên bảng', 'Notes on the blackboard'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['以外', '除了', '比如', '用'], row: LEFT, next: 'l3s50c_hear2',
    say: V('Cô Lâm viết bốn lời dặn lên bảng. Đọc từng dòng rồi tới đúng hình!', 'Lin has written four notes on the board. Read each one, and go to the right picture!'),
    after: V('Bốn lời dặn, bốn hình, khớp hết! Rồi cô xóa bảng.', 'Four notes, four pictures, all matched! And then she wipes the board.'),
    notices: [
      { line: 'l3s50_such', words: ['比如'], need: 'such', meant: LINE_C.such, said: V('Đúng tấm ảnh được chỉ! Dòng tiếp theo.', 'The photo with the arrow! Next note.') },
      { line: 'l3s50_out', words: ['以外'], need: 'out', meant: LINE_C.out, said: V('Đúng: bên ngoài trường học! Dòng tiếp theo.', 'Outside the school! Next note.') },
      { line: 'l3s50_except', words: ['除了'], need: 'except', meant: LINE_C.except, said: V('Đúng bạn chỉ vào mình! Còn một dòng.', 'The child pointing to itself! One left.') },
      { line: 'l3s50_pencil', words: ['用'], need: 'pencil', meant: LINE_C.pencil, said: V('', '') },
    ],
  })),
  l3s50c_hear2: inside(hearFour({
    row: LEFT, calls: LEFT_CALLS, next: 'l3s50c_say', name: () => LIN, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Bảng xóa rồi, chỉ còn giọng cô Lâm. Nghe rồi tới đúng hình!', 'The board is wiped, and only Lin’s voice is left. Listen, and go to the right picture!'),
    after: V('Lời dặn của cô Lâm, bạn nhớ hết rồi!', 'You have every one of Lin’s notes by heart!'),
  })),
  l3s50c_say: inside(counted(() => { turnC = 0; }, errands(beside(askLast), {
    who: 'wukong', words: ['岁', '以上', '可以', '请', '用', '铅笔', '除了', '我', '谁'], whole: true, next: 'l3s50c_ink2',
    after: V('Cả lớp nhìn nhau. Rồi ai nấy từ từ quay về phía máy ảnh…', 'The whole class looks round. And then, one by one, they turn to the camera…'), rounds: LAST_ASKS,
  }))),
  l3s50c_ink2: inside(mend({
    who: 'tripitaka', words: ['除了', '比如', '用'], hide: true, next: 'l3s50c_gate',
    get only() { return { 除: PARTS.除, 如: PARTS.如 }; },
    holes: [
      { hz: '除了我', at: [0, 1], caption: V('ngoài mình ra', 'besides me'), line: '除了' },
      { hz: '比如这张', at: [0, 1], caption: V('ví dụ tấm này', 'this one, for example'), line: '比如' },
      { hz: '请用铅笔', at: 1, caption: V('hãy dùng bút chì', 'please use a pencil'), line: '用' },
    ],
    say: i => [V('Chép lại lời cô Lâm, từ trí nhớ! “NGOÀI mình RA”: 除, rồi 了.', 'Write down what Lin said, from memory! “BESIDES me”: 除, then 了.'), V('“VÍ DỤ tấm này”: 比, rồi 如.', '“This one, FOR EXAMPLE”: 比, then 如.'), V('“Hãy DÙNG bút chì”: chữ 用.', '“Please USE a pencil”: the character 用.')][i],
    after: V('Chép xong rồi. Trước khi vào lớp, phải đi qua hai cái cổng!', 'It is all written down. But first, everybody goes through the gates!'),
  })),
  l3s50c_gate: inside(finishing(GATES, {
    who: 'sandy', name: () => V('Hai cái cổng', 'The two gates'), label: V('Bạn này vào được không?', 'May this one come in?'), words: ['以上', '以下'], next: 'l3s50c_seats', ask: V('Đọc biển rồi chọn!', 'Read the sign, and choose!'), size: .95, from: .45,
    after: V('Bạn mười tuổi vào được cả hai cổng, vì cổng nào cũng tính luôn cả mốc!', 'The ten-year-old may use both gates, because each of them counts the number itself!'),
  })),
  l3s50c_seats: inside(filling(PLACES, FOUND, {
    words: ['除了', '比如', '用'], next: 'l3s50c_pig', label: V('Nghe rồi tìm người còn thiếu', 'Listen and find who is missing'), button: V('Đếm ở đây', 'Count here'), slip: 'ctdesk',
    say: V('Mười tám học sinh đã ngồi vào chỗ. Nghe rồi đếm những người còn lại!', 'The eighteen pupils are in their seats. Listen, and count everybody else!'),
    after: V('二十一! Tên cô Lâm được viết bằng bút chì vào tấm thiệp cuối cùng.', '二十一! Lin’s name goes on the last invitation, in pencil.'),
    oops: V('Nhầm chỗ: một cái bàn thừa mọc lên, và chẳng có ai ngồi cả!', 'Not there: a spare desk pops up, with nobody at it!'),
  })),
  l3s50c_pig: inside(readable(lies({
    words: ['以上', '以下', '除了', '用'], next: 'l3s50c_film',
    say: V('Lượt hai: hình đã đổi chỗ, và Bát Giới giữ cổng. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the pictures have changed places, and Pigsy minds the gate. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới thêm một quy định: “Ngoài mình ra, không ai được ăn bánh.”', 'Pigsy adds a rule of his own: “Besides me, nobody gets a bun.”'),
    rounds: [
      { line: lineOf('l3s50_down'), honest: false, words: ['以下'], no: V('Dấu tích nằm ở 10, 11, 12: đó là 以上, không phải 以下!', 'The ticks are at 10, 11 and 12: that is 以上, not 以下!'), scene: () => show('ctup', 1.4, .1, .82) },
      { line: lineOf('l3s50_except'), honest: true, words: ['除了'], no: V('Chỉ vào mình, sau lưng còn mấy cái bóng: hỏi 除了我还有谁 là đúng!', 'It points to itself, with shadows behind: 除了我还有谁 is the thing to ask!'), scene: () => show('ctexcept', 1.4, .1, .95) },
      { line: lineOf('l3s50_down'), honest: true, words: ['以下'], no: V('Dấu tích nằm ở 8, 9 và 10: 十岁以下 là đúng!', 'The ticks are at 8, 9 and 10: 十岁以下 is true!'), scene: () => show('ctdown', 1.4, .1, .82) },
      { line: lineOf('l3s50_pencil'), honest: false, words: ['用'], no: V('Đây là quyển sách, có cây bút chì nào đâu mà 用!', 'That is a book. There is no pencil here to 用!'), scene: () => show('ctbook', 1.4, .1, .95) },
    ],
  }))),
  l3s50c_film: inside(halves(tell({
    who: 'villager', name: () => LIN, line: () => 'l3s50_who', next: 'l3s50c_end', watch: ROOM,
    enter: () => { hour(.6); show('ctback', 0, -4, 1); lin(-2.7, -2.9, { r: .5, mood: 'wave' }); head(2.7, -2.9, { r: -.5, mood: 'cheer' }); place(4.9, .7); sfx.good(); },
    text: () => V('Tấm thiệp thừa là của người cầm máy ảnh. Cô Lâm lật mặt sau: dòng một đã có tên cô, viết bằng bút chì. Bên dưới còn một dòng trống nữa. “Dòng này,” cô nói khẽ, “dành cho người viết chú thích dưới bức ảnh.”', 'The extra invitation belongs to whoever held the camera. Lin turns it over. Her own name is on the first line, in pencil. Below it is a second blank line. “That one,” she says softly, “is for whoever wrote the caption.”'),
  }))),
  l3s50c_end: inside({
    who: 'wukong', read: true, apart: true, next: 'l3s51a_intro', watch: () => ROOM, card: () => wonCard(TALLY_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s50a_intro') }],
    enter: () => { show('ctback', -2.9, -3.9, .92); lin(-.5, -2.7, { r: .2, mood: 'cheer' }); head(1.9, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...TALLY_C); sfx.win(); later(.6, () => say(lineOf('l3s50_who'))); },
    say: V('Lớp hai mươi mốt người, đếm đủ rồi! Nhưng ai đã viết dòng “Mọi người đều ở đây”? Quỷ Nuốt Chữ bỗng im lặng lạ thường. Mai mình hỏi nó nhé!', 'A class of twenty-one, and all of them counted! But who wrote “We are all here”? The Word-Eater has gone strangely quiet. To be continued!'),
  }),
};

for (const [steps, from] of [[ONE, 'l3s50a_intro'], [TWO, 'l3s50b_intro'], [THREE, 'l3s50c_intro']] as const) onMeadow(steps, from, V('Lớp 21 người', 'A class of twenty-one'));
