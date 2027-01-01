// A family of postmarks (design/stage-71-plan.md): Stage 71, the eighteenth of Land 4 (HSK 4).
// Chapter 71A tells one photograph of two from both sides, chapter 71B hangs a family on its tree and finds the grandchild who was put among the brothers, and chapter 71C dates the badges until the youngest fish is found.
// Xiaoman and her grandmother are far away: both speak through a paper likeness (Stage 55). Nobody's age is read from a face: it is a number or a date every time.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { byEar, type Heard } from '../play/craft';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, spread, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
import { craft, fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { both, halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const POSTMARKS_A = ['家庭', '父母', '父亲', '母亲', '父女', '父子', '母女'];
export const POSTMARKS_B = ['母子', '孙女', '孙子', '亲戚', '兄弟', '俩', '年龄'];
export const POSTMARKS_C = ['儿童', '少年', '青年', '中年', '老年', '生'];

const XIAO = V('Tiểu Mãn', 'Xiaoman'), NANA = V('Bà của Tiểu Mãn', 'Xiaoman’s grandmother');

/** On the square by the well, in the morning light. */
const square = (s: Step): Step => { const { enter } = s; return at('portrait')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: typeof XIAO, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const nana: Put = (x, z, more = {}) => put('nainai', x, z, more), xiao: Put = (x, z, more = {}) => put('likeness', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: Grandma is glad when it is right, and Pigsy gets it wrong and a photograph slips. */
const acts = (turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) nana(-1.6, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.5, .3, { r: .3, mood: 'angry' });
  show(right ? good[turn()] : 'kfoops', 1.2, 0, .9); poof(right);
};
/** An empty frame stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'kfspare', 'Khung ảnh trống. Không ai nhắc tới nó.', 'An empty frame. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng ảnh', 'Listen and find the picture'), THIS = V('Ảnh này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng ảnh', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');

// ---- Chapter 71A: Change the narrator -------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  home: one(0, 'kfhome', 'Bố, mẹ và con dưới một mái nhà, có trái tim: 一个幸福的家庭.', 'A father, a mother and a child under one roof, with a heart: 一个幸福的家庭.', .9),
  visit: one(1, 'kfvisit', 'Một người xách túi về, bố và mẹ đứng ở cửa: 看望父母.', 'Somebody comes with a bag, and a father and a mother stand at the door: 看望父母.', .9),
  doctor: one(2, 'kfdoctor', 'Một người đàn ông áo trắng, có ống nghe và dấu chữ thập: 父亲是医生.', 'A man in a white coat, with a stethoscope and a cross: 父亲是医生.', .9),
  mum: one(3, 'kfmum', 'Một người xách túi về, chỉ mẹ đứng ở cửa: 看望母亲.', 'Somebody comes with a bag, and only a mother stands at the door: 看望母亲.', .9),
};
const LINE_A = {
  home: V('她来自一个非常幸福的家庭: một GIA ĐÌNH hạnh phúc.', '她来自一个非常幸福的家庭: a very happy FAMILY.'),
  visit: V('周末我常回家看望父母: thăm BỐ MẸ.', '周末我常回家看望父母: visiting my PARENTS.'),
  doctor: V('我的父亲是一名医生: BỐ tôi là bác sĩ.', '我的父亲是一名医生: my FATHER is a doctor.'),
  mum: V('周末我回家看望母亲: thăm MẸ.', '周末我回家看望母亲: visiting my MOTHER.'),
  fdaughter: V('这对父女的关系非常好: CHA và CON GÁI.', '这对父女的关系非常好: a FATHER and DAUGHTER.'),
  fson: V('他们父子俩都很喜欢运动: CHA và CON TRAI.', '他们父子俩都很喜欢运动: a FATHER and SON.'),
  mdaughter: V('这对母女长得真像: MẸ và CON GÁI.', '这对母女长得真像: a MOTHER and DAUGHTER.'),
};
const CALLS_A: Call[] = [
  { need: 'doctor', words: ['父亲'], short: 'rv_s71_doctor', full: 'rv_s71_doctor_not', meant: LINE_A.doctor },
  { need: 'home', words: ['家庭'], short: 'rv_s71_home', full: 'rv_s71_home_not', meant: LINE_A.home },
  { need: 'mum', words: ['母亲'], short: 'rv_s71_mum', full: 'rv_s71_mum_not', meant: LINE_A.mum },
  { need: 'visit', words: ['父母'], short: 'rv_s71_visit', full: 'rv_s71_visit_not', meant: LINE_A.visit },
];
const PAIRS: Row = {
  fdaughter: one(0, 'kffdaughter', 'Một người đàn ông và một bé gái nắm tay, có trái tim: 父女.', 'A man and a girl hand in hand, with a heart: 父女.', .9),
  fson: one(1, 'kffson', 'Một người đàn ông và một bé trai chơi bóng: 父子.', 'A man and a boy with a ball: 父子.', .9),
  spare: spare(2),
  mdaughter: one(3, 'kfmdaughter', 'Một người phụ nữ và một người con giống hệt, cài cùng một cái nơ: 母女.', 'A woman and a child who looks just like her, with the same bow: 母女.', .9),
};
const PAIR_CALLS: Call[] = [
  { need: 'mdaughter', words: ['母女'], short: 'rv_s71_mdaughter', full: 'rv_s71_mdaughter_not', meant: LINE_A.mdaughter },
  { need: 'fdaughter', words: ['父女'], short: 'rv_s71_fdaughter', full: 'rv_s71_fdaughter_not', meant: LINE_A.fdaughter },
  { need: 'fson', words: ['父子'], short: 'rv_s71_fson', full: 'rv_s71_fson_not', meant: LINE_A.fson },
];

let turnA = 0;
const askA = (): void => { nana(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['kfdoctor', 'kfvisit', 'kfmdaughter'] as const)[turnA] ?? 'kfmdaughter', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['kfdoctor', 'kfvisit', 'kfmdaughter']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['我的父亲', '我的猫'], ['是', '像'], ['一名医生', '一个面包']], want: ['我的父亲', '是', '一名医生'], about: ['父亲', '是', '医生'], line: lineOf('rv_s71_ask_doctor'), does: actA,
    say: V('Bà chỉ bức ảnh người mặc áo trắng. Nói hộ con trai bà: BỐ TÔI LÀ MỘT BÁC SĨ.', 'Grandma points at the man in the white coat. Say it for his child: MY FATHER IS A DOCTOR.'), said: V('Bà gật đầu: “Đúng là thằng bé nhà tôi!” Giờ tới bức ảnh ở cửa.', 'Grandma nods: “That is my boy!” Now the picture at the door.'),
    gag: got => told(got.join(''), `${{ 我的父亲: 'Bố tôi', 我的猫: 'Con mèo của tôi' }[got[0]]} ${{ 是: 'là', 像: 'giống' }[got[1]]} ${{ 一名医生: 'một bác sĩ', 一个面包: 'một cái bánh mì' }[got[2]]}.`, `${{ 我的父亲: 'My father', 我的猫: 'My cat' }[got[0]]} ${{ 是: 'is', 像: 'looks like' }[got[1]]} ${{ 一名医生: 'a doctor', 一个面包: 'a loaf of bread' }[got[2]]}.`, [
      V('Con mèo đeo ống nghe, khám cho một con cá. BỐ TÔI là 我的父亲.', 'The cat puts on a stethoscope and examines a fish. MY FATHER is 我的父亲.'), V('“Giống” thôi thì chưa được mổ đâu! LÀ là 是.', 'Only looking like one, he may not operate! IS is 是.'), V('Bệnh nhân đói bụng xin bẻ một miếng bác sĩ. MỘT BÁC SĨ là 一名医生.', 'A hungry patient asks for a slice of the doctor. A DOCTOR is 一名医生.')], got, ['我的父亲', '是', '一名医生']) },
  { slots: [['周末', '半夜'], ['我回家看望', '我回家吃掉'], ['父母', '月亮']], want: ['周末', '我回家看望', '父母'], about: ['周末', '看', '父母'], line: lineOf('rv_s71_ask_visit'), does: actA,
    say: V('Bà hỏi cuối tuần người con làm gì. Nói: CUỐI TUẦN TÔI VỀ NHÀ THĂM BỐ MẸ.', 'Grandma asks what the weekend is for. Say: AT THE WEEKEND I GO HOME TO SEE MY PARENTS.'), said: V('Bà lau mắt: “Cuối tuần nào cũng về nhé!” Còn một bức.', 'Grandma wipes her eyes: “Come every weekend!” One picture left.'),
    gag: got => told(got.join(''), `${{ 周末: 'Cuối tuần', 半夜: 'Nửa đêm' }[got[0]]} ${{ 我回家看望: 'tôi về nhà thăm', 我回家吃掉: 'tôi về nhà ăn hết' }[got[1]]} ${{ 父母: 'bố mẹ', 月亮: 'mặt trăng' }[got[2]]}.`, `${{ 周末: 'At the weekend', 半夜: 'At midnight' }[got[0]]} ${{ 我回家看望: 'I go home to see', 我回家吃掉: 'I go home and eat up' }[got[1]]} ${{ 父母: 'my parents', 月亮: 'the moon' }[got[2]]}.`, [
      V('Nửa đêm gõ cửa, cả nhà cầm chổi ra đón. CUỐI TUẦN là 周末.', 'A knock at midnight, and the whole house comes out with brooms. The WEEKEND is 周末.'), V('Bát Giới xung phong đi cùng, tay cầm đũa. VỀ THĂM là 回家看望.', 'Pigsy volunteers to come, chopsticks in hand. To go home and SEE somebody is 回家看望.'), V('Mặt trăng bối rối: chưa ai tới thăm bằng cửa trước bao giờ. BỐ MẸ là 父母.', 'The moon is puzzled: nobody has ever come to its front door. PARENTS are 父母.')], got, ['周末', '我回家看望', '父母']) },
  { slots: [['这对母女', '这对筷子'], ['长得', '睡得'], ['真像', '真香']], want: ['这对母女', '长得', '真像'], about: ['母女', '长', '像'], line: lineOf('rv_s71_ask_alike'), does: actA,
    say: V('Hai người trong ảnh cài cùng một cái nơ. Nói: HAI MẸ CON NÀY TRÔNG GIỐNG NHAU THẬT.', 'The two in the picture wear the same bow. Say: THIS MOTHER AND DAUGHTER LOOK REALLY ALIKE.'),
    gag: got => told(got.join(''), `${{ 这对母女: 'Hai mẹ con này', 这对筷子: 'Đôi đũa này' }[got[0]]} ${{ 长得: 'trông', 睡得: 'ngủ' }[got[1]]} ${{ 真像: 'giống thật', 真香: 'thơm thật' }[got[2]]}.`, `This ${{ 这对母女: 'mother and daughter', 这对筷子: 'pair of chopsticks' }[got[0]]} ${{ 长得: 'look', 睡得: 'sleep' }[got[1]]} ${{ 真像: 'really alike', 真香: 'really nice and fragrant' }[got[2]]}.`, [
      V('Đôi đũa thì tất nhiên giống nhau rồi! HAI MẸ CON NÀY là 这对母女.', 'Two chopsticks are always alike! THIS MOTHER AND DAUGHTER is 这对母女.'), V('Ngủ cũng giống nhau thật: cùng há miệng. TRÔNG là 长得.', 'They do sleep alike, mouths open. To LOOK is 长得.'), V('Bát Giới ghé mũi ngửi bức ảnh. GIỐNG là 像.', 'Pigsy sniffs at the photograph. ALIKE is 像.')], got, ['这对母女', '长得', '真像']) },
];

type Photo = 'fd' | 'md' | 'fs' | 'pp';
const PHOTOS: Spot<Photo>[] = [
  { k: 'fs', x: -4.2, open: 'kfqfs', full: 'kflfs', is: V('Ảnh này: một người đàn ông và một bé trai.', 'This one: a man and a boy.') },
  { k: 'fd', x: -1.4, open: 'kfqfd', full: 'kflfd', is: V('Ảnh này: một người đàn ông và một bé gái.', 'This one: a man and a girl.') },
  { k: 'pp', x: 1.4, open: 'kfqpp', full: 'kflpp', is: V('Ảnh này: một người đàn ông và một người phụ nữ.', 'This one: a man and a woman.') },
  { k: 'md', x: 4.2, open: 'kfqmd', full: 'kflmd', is: V('Ảnh này: một người phụ nữ và một bé gái.', 'This one: a woman and a girl.') },
];
/** The parent is heard first, and then the child: the same two, told from the other side. */
const VOICES: Told<Photo>[] = [
  { need: 'fd', key: 'rv_s71_to_fd', words: ['父亲'], meant: V('我是父亲，她是我女儿: người nói là BỐ, người kia là con gái.', '我是父亲，她是我女儿: the FATHER speaks of his daughter.'), said: V('Đúng: BỐ nói về con gái. Giờ tới lượt con nói!', 'Right: a FATHER about his daughter. Now a child speaks!') },
  { need: 'md', key: 'rv_s71_to_md', words: ['母亲'], meant: V('她是我母亲，我是她女儿: CON GÁI nói về MẸ.', '她是我母亲，我是她女儿: a DAUGHTER about her MOTHER.'), said: V('Đúng: cùng một nhà, nhìn từ phía con. Tiếp!', 'Right: the same family, seen by the child. Next!') },
  { need: 'fs', key: 'rv_s71_to_fs', words: ['父亲'], meant: V('他是我父亲，我是他儿子: CON TRAI nói về BỐ.', '他是我父亲，我是他儿子: a SON about his FATHER.'), said: V('Đúng: người con trai! Còn tấm cuối.', 'Right: the son! One picture left.') },
  { need: 'pp', key: 'rv_s71_to_pp', words: ['父母'], meant: V('他们两位是我的父母: hai người là BỐ MẸ tôi.', '他们两位是我的父母: these two are my PARENTS.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s71a_intro: square(halves(tell({
    who: 'villager', name: () => NANA, line: () => 'rv_s71_both', next: 'rv_s71a_teach1', watch: ROOM,
    enter: () => { fresh(); show('kfthree', -2.6, -3.8, .95); nana(.3, -2.6, { r: -.2, mood: 'wave' }); xiao(2, -2.7, { r: -.4, mood: 'wave' }); place(4.9, .7); },
    text: () => V('An cắt thêm một hình giấy, và bà của Tiểu Mãn lên tiếng! Mặt sau tấm huy hiệu khắc ba đời người đưa thư, ai cũng ký bằng một con cá. Hai bà cháu đồng thanh: “我们俩都是送信的。”', 'An cuts out one more paper figure, and Xiaoman’s grandmother speaks! The back of the badge shows three generations of carriers, and each one signed with a fish. The two say together: “我们俩都是送信的。”'),
  }))),
  rv_s71a_teach1: square(teach({
    who: 'sandy', next: 'rv_s71a_signs',
    list: [
      { ch: '庭', word: '家庭', only: PARTS.庭, say: V('广 mái nhà rộng. Viết 廷 bên dưới: 庭, cái sân. 家 nhà + 庭 sân: GIA ĐÌNH!', '广, a wide roof. Write 廷 under it: 庭, a courtyard. 家, home + 庭: a FAMILY!'), does: alone('kfhome') },
      { ch: '父', word: '父母', say: V('Hai nét trên, hai nét chéo dưới: 父, người cha. 父 + 母: BỐ MẸ!', 'Two strokes above, two that cross below: 父, a father. 父 + 母: PARENTS!'), does: alone('kfvisit') },
      { ch: '亲', word: '父亲', only: PARTS.亲, say: V('立 ở trên có sẵn. Viết 朩 bên dưới: 亲, thân thiết. 父 + 亲: CHA, cách nói trang trọng!', '立 is on top. Write 朩 below: 亲, close kin. 父 + 亲: FATHER, said with respect!'), does: alone('kfdoctor') },
      { ch: '母', word: '母亲', say: V('Người mẹ bế con, hai chấm ở giữa: 母. 母 + 亲: MẸ, cách nói trang trọng!', 'A mother who holds a child, with two dots inside: 母. 母 + 亲: MOTHER, said with respect!'), does: alone('kfmum') },
    ],
    after: V('爸爸妈妈 là gọi ở nhà, 父亲母亲 là khi viết và kể trang trọng.', '爸爸妈妈 is what you call them at home; 父亲母亲 is for writing and for telling about them.'),
  })),
  rv_s71a_signs: square(impostor({
    who: 'sandy', words: ['家庭', '父母', '父亲', '母亲', '饼干', '果汁', '盐'], next: 'rv_s71a_hear1',
    say: V('Bát Giới dán nhãn vào tập ảnh của bà, mà tay còn dính bánh. Tấm nào dán nhầm?', 'Pigsy labels Grandma’s album with sticky fingers. Which label is in the wrong place?'),
    after: V('Nhãn đúng cả rồi. Giờ nghe bà kể!', 'The labels are right. Now listen to Grandma!'),
    rounds: [
      { said: V('Đúng! Người về thăm là thăm 父母. Thêm lượt nữa.', 'Right! That is a visit to one’s 父母. Once more.'), stands: [
        { hz: '家庭', under: thing('kfhome', .9), no: V('Cả nhà dưới một mái: 家庭 đúng rồi.', 'The whole family under one roof: 家庭 is right.'), words: ['家庭'] },
        { hz: '饼干', under: thing('kfvisit', .9), lies: true, truth: '父母', words: ['饼干', '父母'] },
        { hz: '父亲', under: thing('kfdoctor', .9), no: V('Người bác sĩ là bố: 父亲 đúng rồi.', 'The doctor is a father: 父亲 is right.'), words: ['父亲'] },
      ] },
      { said: V('Đúng! Người áo trắng là 父亲. Lượt cuối.', 'Right! The man in white is the 父亲. Last one.'), stands: [
        { hz: '母亲', under: thing('kfmum', .9), no: V('Mẹ đứng đợi ở cửa: 母亲 đúng rồi.', 'A mother waits at the door: 母亲 is right.'), words: ['母亲'] },
        { hz: '果汁', under: thing('kfdoctor', .9), lies: true, truth: '父亲', words: ['果汁', '父亲'] },
        { hz: '父母', under: thing('kfvisit', .9), no: V('Cả bố lẫn mẹ ở cửa: 父母 đúng rồi.', 'Both of them at the door: 父母 is right.'), words: ['父母'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '父母', under: thing('kfvisit', .9), no: V('Hai người đón con: 父母 đúng rồi.', 'Two who welcome their child: 父母 is right.'), words: ['父母'] },
        { hz: '盐', under: thing('kfhome', .9), lies: true, truth: '家庭', words: ['盐', '家庭'] },
        { hz: '母亲', under: thing('kfmum', .9), no: V('Chỉ có mẹ ở cửa: 母亲 đúng rồi.', 'Only a mother at the door: 母亲 is right.'), words: ['母亲'] },
      ] },
    ],
  })),
  rv_s71a_hear1: square(heard(NANA, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s71a_ink1', name: () => NANA, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà lật tập ảnh và kể về từng người. Nghe rồi tới đúng ảnh!', 'Grandma turns the album and tells of each one. Listen, and go to the right picture!'),
    after: V('Bà cười: “Tai con thính hơn tai bà!”', 'Grandma laughs: “Your ears are sharper than mine!”'),
  }))),
  rv_s71a_ink1: square(mend({
    who: 'tripitaka', words: ['家庭', '父母', '父亲', '母亲'], trace: true, hide: true, next: 'rv_s71a_teach2',
    get only() { return { 庭: PARTS.庭, 亲: PARTS.亲 }; },
    holes: [
      { hz: '家庭', at: 1, caption: V('gia đình', 'a family'), line: '家庭' },
      { hz: '父母', at: 0, caption: V('bố mẹ', 'parents'), line: '父母' },
      { hz: '父亲', at: 1, caption: V('cha', 'father'), line: '父亲' },
      { hz: '母亲', at: 0, caption: V('mẹ', 'mother'), line: '母亲' },
    ],
    say: i => [V('Nước mưa làm nhòe chú thích ảnh! “GIA ĐÌNH”: chữ cuối, 庭.', 'Rain has smudged the captions! “A FAMILY”: the last character, 庭.'), V('“BỐ MẸ”: chữ đầu, 父.', '“PARENTS”: the first character, 父.'), V('“CHA”: chữ cuối, 亲.', '“FATHER”: the last character, 亲.'), V('“MẸ”: chữ đầu, 母.', '“MOTHER”: the first character, 母.')][i],
    after: V('Chú thích rõ rồi. Giờ tới ảnh chụp hai người!', 'The captions can be read. Now, the pictures of two!'),
  })),
  rv_s71a_teach2: square(teach({
    who: 'tripitaka', next: 'rv_s71a_read',
    list: [
      { ch: '女', word: '父女', say: V('Một người con gái ngồi khoanh tay: 女. 父 + 女: CHA và CON GÁI!', 'A woman who sits with folded arms: 女. 父 + 女: FATHER and DAUGHTER!'), does: alone('kffdaughter') },
      { ch: '子', word: '父子', say: V('Đứa bé quấn tã, giơ tay: 子, con trai. 父 + 子: CHA và CON TRAI!', 'A baby in a wrap, with its arms out: 子, a son. 父 + 子: FATHER and SON!'), does: alone('kffson') },
      { ch: '母', word: '母女', say: V('Lại là 母, người mẹ. 母 + 女: MẸ và CON GÁI!', '母 again, the mother. 母 + 女: MOTHER and DAUGHTER!'), does: alone('kfmdaughter') },
    ],
    after: V('父女 nghĩa là CHA VÀ CON GÁI, không phải “phụ nữ” của tiếng Việt!', '父女 means a FATHER AND DAUGHTER, two people, and always the pair!'),
  })),
  rv_s71a_read: square(readTo({
    who: 'sandy', name: V('Chữ viết sau ảnh', 'Words on the back of the photographs'), label: GO, button: HERE, words: ['父女', '父子', '母女'], row: PAIRS, next: 'rv_s71a_hear2',
    say: V('Mặt sau ba tấm ảnh có ghi một câu. Đọc từng câu: nó nói về ảnh nào?', 'Three photographs have a sentence on the back. Read each one: which picture is it about?'),
    after: V('Câu nào về đúng ảnh nấy!', 'Every sentence has its picture!'),
    notices: [
      { line: 'rv_s71_fson', words: ['父子'], need: 'fson', meant: LINE_A.fson, said: V('Đúng: cha và con trai mê bóng! Câu tiếp theo.', 'Right: a father and son who love sport! Next.') },
      { line: 'rv_s71_fdaughter', words: ['父女'], need: 'fdaughter', meant: LINE_A.fdaughter, said: V('Đúng: cha và con gái! Còn một câu.', 'Right: a father and daughter! One left.') },
      { line: 'rv_s71_mdaughter', words: ['母女'], need: 'mdaughter', meant: LINE_A.mdaughter, said: V('', '') },
    ],
  })),
  rv_s71a_hear2: square(heard(XIAO, hearFour({
    row: PAIRS, calls: PAIR_CALLS, next: 'rv_s71a_say', name: () => XIAO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Mãn kể lại những tấm ảnh ấy theo cách của mình. Nghe rồi tới đúng ảnh!', 'Xiaoman tells of the same photographs in her own way. Listen, and go to the right one!'),
    after: V('Tiểu Mãn: “Bạn nhớ họ nhà mình còn hơn mình!”', 'Xiaoman: “You know my family better than I do!”'),
  }))),
  rv_s71a_say: square(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['我', '的', '父亲', '是', '一', '名', '医生', '周末', '回', '看', '父母', '这', '对', '母女', '长', '得', '真', '像'], whole: true, next: 'rv_s71a_ink2',
    after: V('Bà đưa bạn cây bút: viết lại chú thích nhé!', 'Grandma hands you a pen: write the captions again!'), rounds: ASKS_A,
  }))),
  rv_s71a_ink2: square(mend({
    who: 'tripitaka', words: ['父女', '父子', '母女', '父母'], hide: true, next: 'rv_s71a_photos',
    holes: [
      { hz: '父女', at: 1, caption: V('cha và con gái', 'father and daughter'), line: '父女' },
      { hz: '父子', at: 1, caption: V('cha và con trai', 'father and son'), line: '父子' },
      { hz: '母女', at: 0, caption: V('mẹ và con gái', 'mother and daughter'), line: '母女' },
      { hz: '父母', at: 1, caption: V('bố mẹ', 'parents'), line: '父母' },
    ],
    say: i => [V('Viết chú thích từ trí nhớ! “CHA và CON GÁI”: chữ cuối, 女.', 'Write the captions from memory! “FATHER and DAUGHTER”: the last character, 女.'), V('“CHA và CON TRAI”: chữ cuối, 子.', '“FATHER and SON”: the last character, 子.'), V('“MẸ và CON GÁI”: chữ đầu, 母.', '“MOTHER and DAUGHTER”: the first character, 母.'), V('“BỐ MẸ”: chữ cuối, 母.', '“PARENTS”: the last character, 母.')][i],
    after: V('Giờ đổi người kể: nghe bố nói, rồi nghe con nói!', 'Now change the narrator: hear a parent, and then a child!'),
  })),
  rv_s71a_photos: square(heard(NANA, filling(PHOTOS, VOICES, {
    label: V('Nghe rồi đặt đúng ảnh', 'Listen and choose the photograph'), words: ['父亲', '母亲', '父母'], next: 'rv_s71a_pig', button: V('Ảnh này', 'This photograph'), slip: 'kfoops',
    say: V('Bốn tấm ảnh chưa tô màu. Nghe người trong ảnh nói: AI đang nói, và đang nói về AI?', 'Four photographs are not coloured in yet. Listen to the one who speaks: WHO is talking, and about WHOM?'),
    oops: V('Tấm ảnh tuột khỏi khung! Nhặt lên, rồi nghe lại nhé.', 'The photograph slips out of its frame! Pick it up, and listen again.'), after: V('Bốn tấm ảnh, ai kể cũng đúng: một nhà nhìn từ hai phía.', 'Four photographs, and every telling fits: one family, seen from both sides.'),
  }))),
  rv_s71a_pig: square(readable(lies({
    words: ['家庭', '父母', '父女', '母女'], next: 'rv_s71a_end',
    say: V('Lượt hai: Bát Giới đọc chú thích cho cả làng nghe. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy reads the captions to the village. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới xin nhập vào gia đình này. Bà hỏi: con ăn mấy bát cơm?', 'Pigsy asks to join the family. Grandma asks how many bowls of rice he eats.'),
    rounds: [
      { line: lineOf('rv_s71_home'), honest: true, words: ['家庭'], no: V('Cả nhà dưới một mái, có trái tim: 幸福的家庭 nói đúng!', 'A family under one roof, with a heart: 幸福的家庭 is true!'), scene: () => show('kfhome', 1.4, .1, .95) },
      { line: lineOf('rv_s71_visit'), honest: false, words: ['父母'], no: V('Cửa chỉ có mẹ, thiếu bố: đâu phải 看望父母!', 'Only a mother is at the door, and not both: that is not 看望父母!'), scene: () => show('kfmum', 1.4, .1, .95) },
      { line: lineOf('rv_s71_fdaughter'), honest: false, words: ['父女'], no: V('Đây là cha và con TRAI, đâu phải 父女!', 'That is a father and his SON, and not 父女!'), scene: () => show('kffson', 1.4, .1, .95) },
      { line: lineOf('rv_s71_mdaughter'), honest: true, words: ['母女'], no: V('Cùng một cái nơ, giống hệt nhau: 母女长得真像 nói đúng!', 'The same bow, the same face: 母女长得真像 is true!'), scene: () => show('kfmdaughter', 1.4, .1, .95) },
    ],
  }))),
  rv_s71a_end: square({
    who: 'wukong', read: true, apart: true, next: 'rv_s71b_intro', watch: () => ROOM, card: () => wonCard(POSTMARKS_A, g),
    enter: () => { show('kfintro', -2.6, -3.8, .95); nana(-.1, -2.7, { r: .2, mood: 'cheer' }); xiao(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...POSTMARKS_A); sfx.win(); },
    say: V('Ảnh nào cũng về đúng chỗ: bố mẹ kể hay con kể thì vẫn là một nhà. Nghỉ ở đây hay đi tiếp?', 'Every photograph is in its place: whether a parent tells it or a child, it is the same family. Rest here, or go on?'),
  }),
};

// ---- Chapter 71B: Three fish ----------------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  walk: one(0, 'kfwalk', 'Một người phụ nữ dắt một bé trai đi trong công viên: 母子在散步.', 'A woman walks in the park with a boy: 母子在散步.', .9),
  pickup: one(1, 'kfpickup', 'Ông cụ đón bé GÁI đeo cặp ở cổng trường: 接孙女放学.', 'An old man meets a GIRL with a satchel at the school gate: 接孙女放学.', .9),
  school: one(2, 'kfschool', 'Bà cụ tới trường thăm bé TRAI: 看孙子.', 'An old woman comes to school to see a BOY: 看孙子.', .9),
  relatives: one(3, 'kfrelatives', 'Đèn lồng ngày Tết và cả một đám người: 看望亲戚.', 'New Year lanterns and a whole crowd: 看望亲戚.', .9),
};
const LINE_B = {
  walk: V('这对母子正在公园里散步: MẸ và CON TRAI.', '这对母子正在公园里散步: a MOTHER and SON.'),
  pickup: V('爷爷经常接孙女放学: CHÁU GÁI.', '爷爷经常接孙女放学: the GRANDDAUGHTER.'),
  school: V('周末奶奶去学校看孙子: CHÁU TRAI.', '周末奶奶去学校看孙子: the GRANDSON.'),
  relatives: V('春节我们要去看望亲戚: HỌ HÀNG.', '春节我们要去看望亲戚: the RELATIVES.'),
  brothers: V('他们两兄弟长得非常像: hai ANH EM.', '他们两兄弟长得非常像: two BROTHERS.'),
  pals: V('我们俩认识快十年了: HAI CHÚNG TÔI, gần mười năm.', '我们俩认识快十年了: the TWO of us, almost ten years.'),
  anyage: V('报名这个班没有年龄限制: không giới hạn TUỔI.', '报名这个班没有年龄限制: no AGE limit.'),
};
const CALLS_B: Call[] = [
  { need: 'school', words: ['孙子'], short: 'rv_s71_school', full: 'rv_s71_school_not', meant: LINE_B.school },
  { need: 'walk', words: ['母子'], short: 'rv_s71_walk', full: 'rv_s71_walk_not', meant: LINE_B.walk },
  { need: 'relatives', words: ['亲戚'], short: 'rv_s71_relatives', full: 'rv_s71_relatives_not', meant: LINE_B.relatives },
  { need: 'pickup', words: ['孙女'], short: 'rv_s71_pickup', full: 'rv_s71_pickup_not', meant: LINE_B.pickup },
];
const TIES: Row = {
  brothers: one(0, 'kfbrothers', 'Hai bé trai giống hệt nhau, mỗi bé một con cá: 两兄弟.', 'Two boys as like as two peas, each with a fish: 两兄弟.', .9),
  pals: one(1, 'kfpals', 'Hai người bạn và tấm lịch ghi mười năm: 认识快十年了.', 'Two friends, and a calendar that says ten years: 认识快十年了.', .9),
  anyage: one(2, 'kfanyage', 'Bé, người lớn, người già cùng đăng ký, chữ 岁 bị gạch: 没有年龄限制.', 'A child, a grown-up and an old woman sign up, and 岁 is crossed out: 没有年龄限制.', .9),
  spare: spare(3),
};
const TIE_CALLS: Call[] = [
  { need: 'pals', words: ['俩'], short: 'rv_s71_pals', full: 'rv_s71_pals_not', meant: LINE_B.pals },
  { need: 'anyage', words: ['年龄'], short: 'rv_s71_anyage', full: 'rv_s71_anyage_not', meant: LINE_B.anyage },
  { need: 'brothers', words: ['兄弟'], short: 'rv_s71_brothers', full: 'rv_s71_brothers_not', meant: LINE_B.brothers },
];

let turnB = 0;
const askB = (): void => { nana(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['kfpickup', 'kfschool', 'kfbrothers'] as const)[turnB] ?? 'kfbrothers', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['kfpickup', 'kfschool', 'kfbrothers']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['爷爷', '老虎'], ['经常接', '经常吃'], ['孙女放学', '月亮下班']], want: ['爷爷', '经常接', '孙女放学'], about: ['爷爷', '接', '孙女'], line: lineOf('rv_s71_ask_pickup'), does: actB,
    say: V('Kể cho bà nghe: ÔNG NỘI THƯỜNG ĐÓN CHÁU GÁI TAN HỌC.', 'Tell Grandma: GRANDPA OFTEN PICKS UP HIS GRANDDAUGHTER AFTER SCHOOL.'), said: V('Tiểu Mãn đỏ mặt: cháu gái ấy là mình! Còn bà thì đi đâu?', 'Xiaoman blushes: she is that granddaughter! And where does Grandma go?'),
    gag: got => told(got.join(''), `${{ 爷爷: 'Ông nội', 老虎: 'Con hổ' }[got[0]]} ${{ 经常接: 'thường đón', 经常吃: 'thường ăn' }[got[1]]} ${{ 孙女放学: 'cháu gái tan học', 月亮下班: 'mặt trăng tan làm' }[got[2]]}.`, `${{ 爷爷: 'Grandpa', 老虎: 'The tiger' }[got[0]]} often ${{ 经常接: 'picks up', 经常吃: 'eats' }[got[1]]} ${{ 孙女放学: 'his granddaughter after school', 月亮下班: 'the moon after work' }[got[2]]}.`, [
      V('Cả cổng trường leo tót lên cây. ÔNG NỘI là 爷爷.', 'Everybody at the school gate climbs a tree. GRANDPA is 爷爷.'), V('Ai lại thế! Ông chỉ tới đón thôi. THƯỜNG ĐÓN là 经常接.', 'Never! He only comes to fetch her. OFTEN FETCHES is 经常接.'), V('Mặt trăng ngáp: tôi mới đi làm mà. CHÁU GÁI TAN HỌC là 孙女放学.', 'The moon yawns: my shift has only just begun. The GRANDDAUGHTER after school is 孙女放学.')], got, ['爷爷', '经常接', '孙女放学']) },
  { slots: [['周末奶奶', '半夜月亮'], ['去学校', '去海里'], ['看孙子', '看筷子']], want: ['周末奶奶', '去学校', '看孙子'], about: ['奶奶', '学校', '孙子'], line: lineOf('rv_s71_ask_school'), does: actB,
    say: V('Giờ kể về bà: CUỐI TUẦN BÀ NỘI ĐẾN TRƯỜNG THĂM CHÁU TRAI.', 'Now about Grandma: AT THE WEEKEND GRANDMA GOES TO SCHOOL TO SEE HER GRANDSON.'), said: V('Bà cười: thằng cháu nhớ bà lắm. Còn hai thằng bé kia?', 'Grandma laughs: that grandson misses her. And those two boys?'),
    gag: got => told(got.join(''), `${{ 周末奶奶: 'Cuối tuần bà nội', 半夜月亮: 'Nửa đêm mặt trăng' }[got[0]]} ${{ 去学校: 'đến trường', 去海里: 'ra biển' }[got[1]]} ${{ 看孙子: 'thăm cháu trai', 看筷子: 'thăm đôi đũa' }[got[2]]}.`, `${{ 周末奶奶: 'At the weekend Grandma', 半夜月亮: 'At midnight the moon' }[got[0]]} goes ${{ 去学校: 'to school', 去海里: 'into the sea' }[got[1]]} to see ${{ 看孙子: 'her grandson', 看筷子: 'the chopsticks' }[got[2]]}.`, [
      V('Trăng nửa đêm thì ai cũng ngủ cả rồi! CUỐI TUẦN BÀ là 周末奶奶.', 'At midnight, under the moon, everybody is asleep! AT THE WEEKEND GRANDMA is 周末奶奶.'), V('Bà bơi giỏi thật, nhưng cháu đâu có học dưới biển. ĐẾN TRƯỜNG là 去学校.', 'Grandma swims well, but the boy does not study in the sea. To SCHOOL is 去学校.'), V('Đôi đũa đứng nghiêm chờ bà. CHÁU TRAI là 孙子.', 'The chopsticks stand to attention for her. A GRANDSON is 孙子.')], got, ['周末奶奶', '去学校', '看孙子']) },
  { slots: [['他们两兄弟', '这两个包子'], ['长得', '睡得'], ['非常像', '非常香']], want: ['他们两兄弟', '长得', '非常像'], about: ['兄弟', '长', '像'], line: lineOf('rv_s71_ask_bros'), does: actB,
    say: V('Hai cậu bé giống nhau như hai giọt nước. Nói: HAI ANH EM HỌ TRÔNG RẤT GIỐNG NHAU.', 'The two boys are as like as two drops of water. Say: THE TWO BROTHERS LOOK VERY MUCH ALIKE.'),
    gag: got => told(got.join(''), `${{ 他们两兄弟: 'Hai anh em họ', 这两个包子: 'Hai cái bánh bao này' }[got[0]]} ${{ 长得: 'trông', 睡得: 'ngủ' }[got[1]]} ${{ 非常像: 'rất giống nhau', 非常香: 'rất thơm' }[got[2]]}.`, `${{ 他们两兄弟: 'The two brothers', 这两个包子: 'These two buns' }[got[0]]} ${{ 长得: 'look', 睡得: 'sleep' }[got[1]]} ${{ 非常像: 'very much alike', 非常香: 'very nice and fragrant' }[got[2]]}.`, [
      V('Bát Giới nhìn hai anh em, nuốt nước bọt. HAI ANH EM là 两兄弟.', 'Pigsy looks at the brothers and swallows hard. The TWO BROTHERS are 两兄弟.'), V('Ngủ thì một đứa ngáy, một đứa không. TRÔNG là 长得.', 'When they sleep, one snores and one does not. To LOOK is 长得.'), V('Hai anh em vội đi tắm cho chắc. GIỐNG là 像.', 'The brothers hurry off to wash, just in case. ALIKE is 像.')], got, ['他们两兄弟', '长得', '非常像']) },
];

type Kin = 'sd' | 'gs' | 'br' | 'qq';
const TREE: Spot<Kin>[] = [
  { k: 'br', x: -4.2, open: 'kfqbr', full: 'kflbr', is: V('Nhánh này: hai bé trai.', 'This branch: two boys.') },
  { k: 'sd', x: -1.4, open: 'kfqsd', full: 'kflsd', is: V('Nhánh này: một bé gái, cháu của bà.', 'This branch: a girl, Grandma’s grandchild.') },
  { k: 'qq', x: 1.4, open: 'kfqqq', full: 'kflqq', is: V('Nhánh này: một cô ở nhà khác.', 'This branch: a woman from another house.') },
  { k: 'gs', x: 4.2, open: 'kfqgs', full: 'kflgs', is: V('Nhánh này: một bé trai, cháu của bà.', 'This branch: a boy, Grandma’s grandchild.') },
];
const INTRODUCED: Told<Kin>[] = [
  { need: 'sd', key: 'rv_s71_to_sd', words: ['孙女'], meant: V('她是奶奶的孙女: CHÁU GÁI của bà.', '她是奶奶的孙女: Grandma’s GRANDDAUGHTER.'), said: V('Đúng: cháu gái! Người tiếp theo.', 'Right: a granddaughter! Next.') },
  { need: 'br', key: 'rv_s71_to_br', words: ['兄弟', '俩'], meant: V('他们俩是兄弟: HAI người là ANH EM.', '他们俩是兄弟: the TWO of them are BROTHERS.'), said: V('Đúng: hai anh em! Còn hai nhánh.', 'Right: two brothers! Two branches to go.') },
  { need: 'gs', key: 'rv_s71_to_gs', words: ['孙子'], meant: V('他是奶奶的孙子: CHÁU TRAI của bà.', '他是奶奶的孙子: Grandma’s GRANDSON.'), said: V('Đúng: cháu trai! Nhánh cuối.', 'Right: a grandson! The last one.') },
  { need: 'qq', key: 'rv_s71_to_qq', words: ['亲戚'], meant: V('这位阿姨是我们家的亲戚: cô ấy là HỌ HÀNG.', '这位阿姨是我们家的亲戚: she is a RELATIVE.'), said: V('', '') },
];

const PLACES = [-4.2, -1.4, 1.4, 4.2] as const;
/** Four cards in a row, and one of them is the one to pick: the answer asks for no word, so it counts for none. */
const pick = (o: { name: typeof XIAO; label: typeof XIAO; say: typeof XIAO; after: typeof XIAO; next: string; cards: { id: string; k: Thing; no: typeof XIAO }[]; want: string; button: typeof XIAO; win: () => void; line: string }): Step => ({
  who: 'villager', name: () => o.name, label: o.label, next: o.next, apart: true, watch: () => FOUR, max: 4, say: o.say, after: o.after,
  enter: () => { clearCloth(); clearProps(); o.cards.forEach((c, i) => show(c.k, PLACES[i], -.7, .92)); place(2.8, 4.8); },
  go: (): Target[] => o.cards.map((c, i): Target => ({ x: PLACES[i], z: 1.1, reach: 1.3, y: 3.4, id: c.id, button: o.button, ...c.id === o.want ? { act: () => { o.win(); solved(lineOf(o.line)); } } : { no: c.no } })),
});
const swap = pick({
  name: XIAO, label: V('Tìm người bị xếp nhầm', 'Find the one who is in the wrong place'), next: 'rv_s71b_pig', want: 'b', button: V('Gỡ thẻ này', 'Take this card down'), line: 'rv_s71_swap',
  say: V('Hai anh em trai đeo chung một huy hiệu cá, vì một người cháu bị xếp nhầm vào đó. Đọc tiêu đề từng thẻ: thẻ nào sai?', 'The two brothers got the same fish badge because one grandchild was put in the wrong place. Read the heading of each card: which one is wrong?'),
  after: V('Bé gái về đúng chỗ 孙女. Mỗi người một con cá, không ai trùng ai nữa!', 'The girl goes back to 孙女. One fish each, and no two the same!'),
  cards: [
    { id: 'a', k: 'kfswa', no: V('兄弟 và một cậu bé: đúng rồi, anh em trai là con trai.', '兄弟 and a boy: that is right, brothers are boys.') },
    { id: 'c', k: 'kfswc', no: V('孙女 và một bé gái: đúng rồi, cháu gái là con gái.', '孙女 and a girl: that is right, a granddaughter is a girl.') },
    { id: 'b', k: 'kfswb', no: V('', '') },
    { id: 'd', k: 'kfswd', no: V('亲戚 và một người cô: đúng rồi, họ hàng thì ai cũng được.', '亲戚 and a woman: that is right, anybody can be a relative.') },
  ],
  win: () => { clearCloth(); show('kflsd', -1.4, -1.9, 1); show('kflbr', 1.4, -1.9, 1); nana(-3.9, -1.2, { r: .4, mood: 'cheer' }); burst(0, 2, -1.2, 34, [0xf2c14e, 0xffffff, 0x3f9a62]); },
});

const TWO: Record<string, Step> = {
  rv_s71b_intro: square(halves(tell({
    who: 'villager', name: () => NANA, line: () => 'rv_s71_same', next: 'rv_s71b_teach1', watch: ROOM,
    enter: () => { fresh(); show('kftree', -2.6, -3.8, .95); nana(-.1, -2.6, { r: -.2, mood: 'wave' }); xiao(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Bà trải cây gia đình ra, từ đời bà xuống đời cháu. Lạ chưa: hai anh em trai lại đeo cùng một huy hiệu cá! “他们两兄弟的鱼怎么一样？”', 'Grandma spreads out the family tree, from her own day down to the grandchildren. How odd: two brothers wear the very same fish badge! “他们两兄弟的鱼怎么一样？”'),
  }))),
  rv_s71b_teach1: square(teach({
    who: 'sandy', next: 'rv_s71b_signs',
    list: [
      { ch: '母', word: '母子', say: V('Người mẹ bế con: 母. 母 + 子: MẸ và CON TRAI!', 'A mother who holds her child: 母. 母 + 子: MOTHER and SON!'), does: alone('kfwalk') },
      { ch: '孙', word: '孙女', only: PARTS.孙, say: V('子 đứa con ở bên trái. Viết 小 bé nhỏ: 孙, đời cháu. 孙 + 女: CHÁU GÁI!', '子, a child, is on the left. Write 小, small: 孙, a grandchild. 孙 + 女: a GRANDDAUGHTER!'), does: alone('kfpickup') },
      { ch: '子', word: '孙子', say: V('Đứa bé quấn tã: 子. 孙 + 子: CHÁU TRAI!', 'A baby in a wrap: 子. 孙 + 子: a GRANDSON!'), does: alone('kfschool') },
      { ch: '戚', word: '亲戚', only: PARTS.戚, say: V('Cái khung bên ngoài có sẵn. Viết 尗 bên trong: 戚, người thân. 亲 + 戚: HỌ HÀNG!', 'The frame outside is there. Write 尗 inside: 戚, one’s kin. 亲 + 戚: RELATIVES!'), does: alone('kfrelatives') },
    ],
    after: V('母子 hai người, 孙子 và 孙女 đời sau, còn lại đều là 亲戚!', '母子 are two, 孙子 and 孙女 come after them, and the rest are all 亲戚!'),
  })),
  rv_s71b_signs: square(impostor({
    who: 'sandy', words: ['母子', '孙女', '孙子', '亲戚', '月饼', '葡萄', '零食'], next: 'rv_s71b_hear1',
    say: V('Bát Giới dán nhãn lên cây gia đình, bụng đang nghĩ tới bánh Trung thu. Tấm nào sai?', 'Pigsy labels the family tree, with his mind on mooncakes. Which label is wrong?'),
    after: V('Cây gia đình gọn gàng rồi. Giờ nghe bà kể!', 'The tree is tidy. Now listen to Grandma!'),
    rounds: [
      { said: V('Đúng! Ông đón bé gái là đón 孙女. Thêm lượt nữa.', 'Right! The old man meets his 孙女. Once more.'), stands: [
        { hz: '月饼', under: thing('kfpickup', .9), lies: true, truth: '孙女', words: ['月饼', '孙女'] },
        { hz: '母子', under: thing('kfwalk', .9), no: V('Mẹ dắt con trai: 母子 đúng rồi.', 'A mother with her boy: 母子 is right.'), words: ['母子'] },
        { hz: '亲戚', under: thing('kfrelatives', .9), no: V('Tết, cả họ tới chơi: 亲戚 đúng rồi.', 'New Year, and the whole clan visits: 亲戚 is right.'), words: ['亲戚'] },
      ] },
      { said: V('Đúng! Bà tới trường thăm 孙子. Lượt cuối.', 'Right! Grandma visits her 孙子. Last one.'), stands: [
        { hz: '孙女', under: thing('kfpickup', .9), no: V('Bé đeo cặp là cháu gái: 孙女 đúng rồi.', 'The one with the satchel is a granddaughter: 孙女 is right.'), words: ['孙女'] },
        { hz: '葡萄', under: thing('kfschool', .9), lies: true, truth: '孙子', words: ['葡萄', '孙子'] },
        { hz: '母子', under: thing('kfwalk', .9), no: V('Đi dạo hai mẹ con: 母子 đúng rồi.', 'A mother and son out walking: 母子 is right.'), words: ['母子'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '孙子', under: thing('kfschool', .9), no: V('Bé trai ở trường là cháu trai: 孙子 đúng rồi.', 'The boy at school is a grandson: 孙子 is right.'), words: ['孙子'] },
        { hz: '零食', under: thing('kfrelatives', .9), lies: true, truth: '亲戚', words: ['零食', '亲戚'] },
        { hz: '孙女', under: thing('kfpickup', .9), no: V('Ông đón cháu gái: 孙女 đúng rồi.', 'Grandpa meets his granddaughter: 孙女 is right.'), words: ['孙女'] },
      ] },
    ],
  })),
  rv_s71b_hear1: square(heard(NANA, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s71b_ink1', name: () => NANA, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà kể chuyện con cháu. Nghe rồi tới đúng ảnh!', 'Grandma talks of her children and grandchildren. Listen, and go to the right picture!'),
    after: V('Bà: “Con thuộc cả nhà bà rồi đấy!”', 'Grandma: “Now you know my whole house!”'),
  }))),
  rv_s71b_ink1: square(mend({
    who: 'tripitaka', words: ['母子', '孙女', '孙子', '亲戚'], trace: true, hide: true, next: 'rv_s71b_teach2',
    get only() { return { 孙: PARTS.孙, 戚: PARTS.戚 }; },
    holes: [
      { hz: '母子', at: 0, caption: V('mẹ và con trai', 'mother and son'), line: '母子' },
      { hz: '孙女', at: 0, caption: V('cháu gái', 'a granddaughter'), line: '孙女' },
      { hz: '孙子', at: 1, caption: V('cháu trai', 'a grandson'), line: '孙子' },
      { hz: '亲戚', at: 1, caption: V('họ hàng', 'relatives'), line: '亲戚' },
    ],
    say: i => [V('Mọt gặm mất chữ trên cây gia đình! “MẸ và CON TRAI”: chữ đầu, 母.', 'Bookworms have eaten the tree! “MOTHER and SON”: the first character, 母.'), V('“CHÁU GÁI”: chữ đầu, 孙.', '“A GRANDDAUGHTER”: the first character, 孙.'), V('“CHÁU TRAI”: chữ cuối, 子.', '“A GRANDSON”: the last character, 子.'), V('“HỌ HÀNG”: chữ cuối, 戚.', '“RELATIVES”: the last character, 戚.')][i],
    after: V('Cây gia đình đọc được rồi. Giờ tới anh em, bạn bè và tuổi tác!', 'The tree can be read. Now brothers, old friends and ages!'),
  })),
  rv_s71b_teach2: square(teach({
    who: 'tripitaka', next: 'rv_s71b_read',
    list: [
      { ch: '兄', word: '兄弟', say: V('Cái miệng 口 trên đôi chân 儿: 兄, người anh. 兄 + 弟: ANH EM!', 'A mouth, 口, on two legs, 儿: 兄, an elder brother. 兄 + 弟: BROTHERS!'), does: alone('kfbrothers') },
      { ch: '俩', word: '俩', only: PARTS.俩, say: V('亻 người ở bên trái. Viết 两 hai: 俩, hai người. 我们俩: HAI ĐỨA MÌNH!', '亻, a person, is on the left. Write 两, two: 俩, two people. 我们俩: the TWO of us!'), does: alone('kfpals') },
      { ch: '龄', word: '年龄', only: PARTS.龄, say: V('齿 cái răng ở bên trái. Viết 令: 龄, tuổi (xem răng biết tuổi). 年 + 龄: TUỔI TÁC!', '齿, a tooth, is on the left. Write 令: 龄, years (you can tell them by the teeth). 年 + 龄: AGE!'), does: alone('kfanyage') },
    ],
    after: V('俩 đã là “hai người”, nên không thêm 个 nữa: 我们俩!', '俩 already means two people, so no 个 after it: 我们俩!'),
  })),
  rv_s71b_read: square(readTo({
    who: 'sandy', name: V('Giấy ghim trên cây gia đình', 'Notes pinned to the tree'), label: GO, button: HERE, words: ['兄弟', '俩', '年龄'], row: TIES, next: 'rv_s71b_hear2',
    say: V('Trên cây gia đình ghim ba mẩu giấy. Đọc từng mẩu: nó nói về hình nào?', 'Three notes are pinned to the family tree. Read each one: which picture is it about?'),
    after: V('Ba mẩu, ba hình, không sót mẩu nào!', 'Three notes, three pictures, not one left over!'),
    notices: [
      { line: 'rv_s71_anyage', words: ['年龄'], need: 'anyage', meant: LINE_B.anyage, said: V('Đúng: ai cũng đăng ký được! Mẩu tiếp theo.', 'Right: anybody may sign up! Next note.') },
      { line: 'rv_s71_brothers', words: ['兄弟'], need: 'brothers', meant: LINE_B.brothers, said: V('Đúng: hai anh em giống nhau! Còn một mẩu.', 'Right: two brothers, alike! One left.') },
      { line: 'rv_s71_pals', words: ['俩'], need: 'pals', meant: LINE_B.pals, said: V('', '') },
    ],
  })),
  rv_s71b_hear2: square(heard(XIAO, hearFour({
    row: TIES, calls: TIE_CALLS, next: 'rv_s71b_say', name: () => XIAO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Mãn đọc các mẩu giấy ấy thành tiếng. Nghe rồi tới đúng hình!', 'Xiaoman reads the notes aloud. Listen, and go to the right picture!'),
    after: V('Nghe là biết ngay, đâu cần nhìn chữ!', 'You knew them by ear, without a glance at the writing!'),
  }))),
  rv_s71b_say: square(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['爷爷', '经常', '接', '孙女', '放学', '周末', '奶奶', '去', '学校', '看', '孙子', '他们', '两', '兄弟', '长', '得', '非常', '像'], whole: true, next: 'rv_s71b_ink2',
    after: V('Bà bảo: chép lại cho khỏi quên!', 'Grandma says: write it down, or we will forget!'), rounds: ASKS_B,
  }))),
  rv_s71b_ink2: square(mend({
    who: 'tripitaka', words: ['兄弟', '俩', '年龄', '亲戚'], hide: true, next: 'rv_s71b_tree',
    get only() { return { 俩: PARTS.俩, 龄: PARTS.龄, 戚: PARTS.戚 }; },
    holes: [
      { hz: '兄弟', at: 0, caption: V('anh em', 'brothers'), line: '兄弟' },
      { hz: '我们俩', at: 2, caption: V('hai đứa mình', 'the two of us'), line: '俩' },
      { hz: '年龄', at: 1, caption: V('tuổi tác', 'age'), line: '年龄' },
      { hz: '亲戚', at: 1, caption: V('họ hàng', 'relatives'), line: '亲戚' },
    ],
    say: i => [V('Chép lại từ trí nhớ! “ANH EM”: chữ đầu, 兄.', 'Copy them out from memory! “BROTHERS”: the first character, 兄.'), V('“HAI đứa mình”: chữ cuối, 俩.', '“The TWO of us”: the last character, 俩.'), V('“TUỔI tác”: chữ cuối, 龄.', '“AGE”: the last character, 龄.'), V('“HỌ HÀNG”: chữ cuối, 戚.', '“RELATIVES”: the last character, 戚.')][i],
    after: V('Giờ treo từng người lên đúng nhánh của cây!', 'Now hang everybody on the right branch of the tree!'),
  })),
  rv_s71b_tree: square(heard(NANA, filling(TREE, INTRODUCED, {
    label: V('Nghe rồi chọn đúng nhánh', 'Listen and choose the branch'), words: ['孙女', '孙子', '兄弟', '俩', '亲戚'], next: 'rv_s71b_swap', button: V('Treo ở đây', 'Hang them here'), slip: 'kfoops',
    say: V('Cây gia đình còn bốn nhánh chưa tô. Bà giới thiệu từng người: ai vào nhánh nào?', 'Four branches of the tree are not coloured in yet. Grandma introduces them one by one: who goes where?'),
    oops: V('Nhánh cây rung lên, tấm ảnh rơi xuống! Nghe lại nhé.', 'The branch shakes, and the photograph drops off! Listen again.'), after: V('Bốn nhánh xanh lá. Nhưng hai anh em vẫn chung một con cá!', 'Four green branches. But the two brothers still share one fish!'),
  }))),
  rv_s71b_swap: square(swap),
  rv_s71b_pig: square(readable(lies({
    words: ['母子', '孙子', '兄弟', '年龄'], next: 'rv_s71b_end',
    say: V('Lượt hai: Bát Giới giới thiệu họ hàng cho cả làng. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy introduces the relatives. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới tự nhận là 亲戚 xa, xa lắm, để được ăn cơm.', 'Pigsy claims to be a very, very distant relative, for the sake of dinner.'),
    rounds: [
      { line: lineOf('rv_s71_walk'), honest: true, words: ['母子'], no: V('Mẹ dắt con trai trong công viên: 母子在散步 nói đúng!', 'A mother and her boy in the park: 母子在散步 is true!'), scene: () => show('kfwalk', 1.4, .1, .95) },
      { line: lineOf('rv_s71_school'), honest: false, words: ['孙子'], no: V('Đây là ông đón cháu GÁI, đâu phải bà thăm 孙子!', 'That is Grandpa meeting a GIRL, and not Grandma seeing her 孙子!'), scene: () => show('kfpickup', 1.4, .1, .95) },
      { line: lineOf('rv_s71_brothers'), honest: true, words: ['兄弟'], no: V('Hai bé trai giống hệt: 两兄弟长得非常像 nói đúng!', 'Two boys as like as can be: 两兄弟长得非常像 is true!'), scene: () => show('kfbrothers', 1.4, .1, .95) },
      { line: lineOf('rv_s71_anyage'), honest: false, words: ['年龄'], no: V('Đây là hai người bạn lâu năm, đâu phải lớp đăng ký!', 'Those are two old friends, and not a class to sign up for!'), scene: () => show('kfpals', 1.4, .1, .95) },
    ],
  }))),
  rv_s71b_end: square({
    who: 'wukong', read: true, apart: true, next: 'rv_s71c_intro', watch: () => ROOM, card: () => wonCard(POSTMARKS_B, g),
    enter: () => { show('kfbadgexm', -2.6, -3.8, .95); nana(-.1, -2.7, { r: .1, mood: 'cheer' }); xiao(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...POSTMARKS_B); sfx.win(); },
    say: V('Mỗi người một huy hiệu rồi. Con cá nhỏ nhất là của đứa cháu nhỏ nhất. Nhưng ai nhỏ nhất? Đoán mặt thì không được. Nghỉ ở đây hay đi tiếp?', 'Now everybody has a badge. The smallest fish belongs to the youngest grandchild. But who is that? A face won’t tell. Rest here, or go on?'),
  }),
};

// ---- Chapter 71C: The tail mark -------------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  kids: one(0, 'kfkids', 'Mấy bạn nhỏ chơi bóng dưới nắng: 很多儿童在玩儿.', 'Little ones play with a ball in the sun: 很多儿童在玩儿.', .9),
  spare: spare(1),
  teen: one(2, 'kfteen', 'Cậu học trò và bóng đèn sáng: 少年时期学习新知识.', 'A schoolboy and a bright lamp: 少年时期学习新知识.', .9),
  youth: one(3, 'kfyouth', 'Hai người trẻ xách vali tới thành phố nhà cao: 青年来城市工作.', 'Two young people arrive in a city of towers: 青年来城市工作.', .9),
};
const LINE_C = {
  kids: V('公园里有很多儿童在玩儿: nhiều TRẺ EM.', '公园里有很多儿童在玩儿: many CHILDREN.'),
  teen: V('少年时期是学习新知识的好时候: tuổi THIẾU NIÊN.', '少年时期是学习新知识的好时候: the TEENAGE years.'),
  youth: V('很多青年喜欢来这个城市工作: nhiều THANH NIÊN.', '很多青年喜欢来这个城市工作: many YOUNG people.'),
  middle: V('他是一位热心的中年人: người TRUNG NIÊN.', '他是一位热心的中年人: a MIDDLE-AGED man.'),
  elders: V('很多老年人喜欢早上在公园散步: nhiều người GIÀ.', '很多老年人喜欢早上在公园散步: many ELDERLY people.'),
  baby: V('王阿姨上个月生了一个可爱的女儿: tháng trước SINH con gái.', '王阿姨上个月生了一个可爱的女儿: she HAD a baby girl last month.'),
};
const CALLS_C: Call[] = [
  { need: 'youth', words: ['青年'], short: 'rv_s71_youth', full: 'rv_s71_youth_not', meant: LINE_C.youth },
  { need: 'kids', words: ['儿童'], short: 'rv_s71_kids', full: 'rv_s71_kids_not', meant: LINE_C.kids },
  { need: 'teen', words: ['少年'], short: 'rv_s71_teen', full: 'rv_s71_teen_not', meant: LINE_C.teen },
];
const LATER: Row = {
  elders: one(0, 'kfelders', 'Ông bà chống gậy đi dạo buổi sáng: 老年人散步.', 'An old man and woman out walking in the morning: 老年人散步.', .9),
  baby: one(1, 'kfbaby', 'Người mẹ bế em bé, lịch ghi tháng trước: 上个月生了女儿.', 'A mother with a baby, and a calendar that says last month: 上个月生了女儿.', .9),
  spare: spare(2),
  middle: one(3, 'kfmiddle', 'Một người đàn ông tóc điểm bạc khuân hộ thùng hàng: 热心的中年人.', 'A man with some grey hair carries a box for somebody: 热心的中年人.', .9),
};
const LATER_CALLS: Call[] = [
  { need: 'baby', words: ['生'], short: 'rv_s71_baby', full: 'rv_s71_baby_not', meant: LINE_C.baby },
  { need: 'middle', words: ['中年'], short: 'rv_s71_middle', full: 'rv_s71_middle_not', meant: LINE_C.middle },
  { need: 'elders', words: ['老年'], short: 'rv_s71_elders', full: 'rv_s71_elders_not', meant: LINE_C.elders },
];

let turnC = 0;
const askC = (): void => { nana(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['kfkids', 'kfelders', 'kfbaby'] as const)[turnC] ?? 'kfbaby', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['kfkids', 'kfelders', 'kfbaby']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['公园里', '月亮上'], ['有很多儿童', '有很多筷子'], ['在玩儿', '在睡觉']], want: ['公园里', '有很多儿童', '在玩儿'], about: ['公园', '儿童', '玩'], line: lineOf('rv_s71_ask_play'), does: actC,
    say: V('Bà hỏi ngoài kia ồn gì thế. Nói: TRONG CÔNG VIÊN CÓ RẤT NHIỀU TRẺ EM ĐANG CHƠI.', 'Grandma asks what the noise is. Say: THERE ARE MANY CHILDREN PLAYING IN THE PARK.'), said: V('Bà gật gù. Thế còn buổi sáng, ai ra công viên?', 'Grandma nods. And who is in the park in the morning?'),
    gag: got => told(got.join(''), `${{ 公园里: 'Trong công viên', 月亮上: 'Trên mặt trăng' }[got[0]]} ${{ 有很多儿童: 'có rất nhiều trẻ em', 有很多筷子: 'có rất nhiều đôi đũa' }[got[1]]} ${{ 在玩儿: 'đang chơi', 在睡觉: 'đang ngủ' }[got[2]]}.`, `${{ 公园里: 'In the park', 月亮上: 'On the moon' }[got[0]]} there are ${{ 有很多儿童: 'many children', 有很多筷子: 'many chopsticks' }[got[1]]} ${{ 在玩儿: 'playing', 在睡觉: 'sleeping' }[got[2]]}.`, [
      V('Trẻ con trên mặt trăng thì ai gọi về ăn cơm? TRONG CÔNG VIÊN là 公园里.', 'Who would call children on the moon home to eat? IN THE PARK is 公园里.'), V('Đũa nằm la liệt khắp bãi cỏ, Bát Giới mừng húm. TRẺ EM là 儿童.', 'Chopsticks all over the grass, and Pigsy is delighted. CHILDREN are 儿童.'), V('Ngủ giữa công viên, đứa nào cũng ngáy. ĐANG CHƠI là 在玩儿.', 'Asleep in the middle of the park, every one of them snoring. PLAYING is 在玩儿.')], got, ['公园里', '有很多儿童', '在玩儿']) },
  { slots: [['很多老年人', '很多老虎'], ['喜欢早上', '喜欢半夜'], ['在公园散步', '在公园做饭']], want: ['很多老年人', '喜欢早上', '在公园散步'], about: ['老年', '早上', '散步'], line: lineOf('rv_s71_ask_walk'), does: actC,
    say: V('Nói cho bà: NHIỀU NGƯỜI GIÀ THÍCH BUỔI SÁNG ĐI DẠO TRONG CÔNG VIÊN.', 'Tell Grandma: MANY ELDERLY PEOPLE LIKE A MORNING WALK IN THE PARK.'), said: V('“Bà cũng thế!” Còn chuyện nhà hàng xóm thì sao?', '“So do I!” And what is the news from next door?'),
    gag: got => told(got.join(''), `${{ 很多老年人: 'Nhiều người già', 很多老虎: 'Nhiều con hổ' }[got[0]]} ${{ 喜欢早上: 'thích buổi sáng', 喜欢半夜: 'thích nửa đêm' }[got[1]]} ${{ 在公园散步: 'đi dạo trong công viên', 在公园做饭: 'nấu cơm trong công viên' }[got[2]]}.`, `${{ 很多老年人: 'Many elderly people', 很多老虎: 'Many tigers' }[got[0]]} ${{ 喜欢早上: 'like mornings', 喜欢半夜: 'like midnight' }[got[1]]} for ${{ 在公园散步: 'a walk in the park', 在公园做饭: 'cooking in the park' }[got[2]]}.`, [
      V('Sáng ra công viên vắng tanh. NHIỀU NGƯỜI GIÀ là 很多老年人.', 'The park is suddenly empty. MANY ELDERLY PEOPLE is 很多老年人.'), V('Nửa đêm các cụ còn đang ngủ say. BUỔI SÁNG là 早上.', 'At midnight they are all fast asleep. The MORNING is 早上.'), V('Bát Giới xách bát chạy tới ngay. ĐI DẠO là 散步.', 'Pigsy is there at once with a bowl. To STROLL is 散步.')], got, ['很多老年人', '喜欢早上', '在公园散步']) },
  { slots: [['王阿姨', '大西瓜'], ['上个月', '下个月'], ['生了一个女儿', '买了一个盘子']], want: ['王阿姨', '上个月', '生了一个女儿'], about: ['阿姨', '月', '生'], line: lineOf('rv_s71_ask_born'), does: actC,
    say: V('Báo tin vui cho bà: CÔ VƯƠNG THÁNG TRƯỚC ĐÃ SINH MỘT BÉ GÁI.', 'Tell Grandma the good news: AUNT WANG HAD A BABY GIRL LAST MONTH.'),
    gag: got => told(got.join(''), `${{ 王阿姨: 'Cô Vương', 大西瓜: 'Quả dưa hấu to' }[got[0]]} ${{ 上个月: 'tháng trước', 下个月: 'tháng sau' }[got[1]]} ${{ 生了一个女儿: 'sinh một bé gái', 买了一个盘子: 'mua một cái đĩa' }[got[2]]}.`, `${{ 王阿姨: 'Aunt Wang', 大西瓜: 'The big watermelon' }[got[0]]} ${{ 生了一个女儿: 'had a baby girl', 买了一个盘子: 'bought a plate' }[got[2]]} ${{ 上个月: 'last month', 下个月: 'next month' }[got[1]]}.`, [
      V('Dưa hấu chỉ sinh được hạt thôi. CÔ VƯƠNG là 王阿姨.', 'A watermelon can only have pips. AUNT WANG is 王阿姨.'), V('Tháng sau mà đã xong rồi ư? THÁNG TRƯỚC là 上个月.', 'Next month, and already done? LAST MONTH is 上个月.'), V('Cái đĩa được quấn tã rất cẩn thận. SINH là 生.', 'The plate is wrapped up with great care. To GIVE BIRTH is 生.')], got, ['王阿姨', '上个月', '生了一个女儿']) },
];
/** The dated events: an age in figures, and the word for somebody of that age. */
const AGES: Scene[] = [
  { strip: 'kfseqa', start: '十五岁的时候，她是个□。', want: '少年', signs: ['老年', '少年', '中年'], line: 'rv_s71_seq_teen', words: ['少年'], about: V('Huy hiệu đầu tiên: bà mười lăm tuổi.', 'The first badge: she was fifteen.'), said: V('Đúng: THIẾU NIÊN! Huy hiệu tiếp theo.', 'Right: a TEENAGER! Next badge.'),
    oops: { 老年: ['kfelders', V('老年 là tuổi già. Mười lăm tuổi thì còn xa lắm!', '老年 is old age. At fifteen that is a long way off!')], 中年: ['kfmiddle', V('中年 là trung niên, chừng bốn năm mươi. Đây mới mười lăm!', '中年 is middle age, forty or fifty. This is fifteen!')] } },
  { strip: 'kfseqb', start: '二十五岁的时候，她是个□。', want: '青年', signs: ['老年', '儿童', '青年'], line: 'rv_s71_seq_youth', words: ['青年'], about: V('Huy hiệu thứ hai: hai mươi lăm tuổi.', 'The second badge: twenty-five.'), said: V('Đúng: THANH NIÊN! Còn hai huy hiệu.', 'Right: a YOUNG woman! Two badges to go.'),
    oops: { 老年: ['kfelders', V('老年 là tuổi già. Hai mươi lăm thì tóc còn đen nhánh!', '老年 is old age. At twenty-five the hair is still black!')], 儿童: ['kfkids', V('儿童 là trẻ em. Hai mươi lăm tuổi đã đi đưa thư rồi!', '儿童 is a child. At twenty-five she was already carrying letters!')] } },
  { strip: 'kfseqc', start: '四十五岁的时候，她是个□人。', want: '中年', signs: ['少年', '中年', '儿童'], line: 'rv_s71_seq_middle', words: ['中年'], about: V('Huy hiệu thứ ba: bốn mươi lăm tuổi.', 'The third badge: forty-five.'), said: V('Đúng: TRUNG NIÊN! Huy hiệu cuối.', 'Right: MIDDLE-AGED! The last badge.'),
    oops: { 少年: ['kfteen', V('少年 là thiếu niên. Bốn mươi lăm tuổi đâu còn đi học cấp hai!', '少年 is a teenager. At forty-five nobody is at middle school!')], 儿童: ['kfkids', V('儿童 là trẻ em. Bốn mươi lăm mà chơi bóng cũng không thành 儿童 được!', '儿童 is a child. Playing ball at forty-five does not make you one!')] } },
  { strip: 'kfseqd', start: '现在她七十岁，是□人了。', want: '老年', signs: ['老年', '青年', '儿童'], line: 'rv_s71_seq_old', words: ['老年'], about: V('Huy hiệu mới nhất: bà nay bảy mươi.', 'The newest badge: Grandma is seventy now.'), said: V('', ''),
    oops: { 青年: ['kfyouth', V('青年 là thanh niên. Bảy mươi tuổi thì lòng trẻ, nhưng tuổi đã cao!', '青年 is a young person. Young at heart, perhaps, but seventy is seventy!')], 儿童: ['kfkids', V('儿童 là trẻ em. Bà mà là 儿童 thì Bát Giới là em bé!', '儿童 is a child. If Grandma is one, Pigsy is a baby!')] } },
];

type Card = 'na' | 'ba' | 'ay' | 'xm';
const CARDS: Spot<Card>[] = [
  { k: 'ay', x: -4.2, open: 'kfqay', full: 'kflay', is: V('Thiệp này ghi 1988, tháng 8.', 'This card says August 1988.') },
  { k: 'xm', x: -1.4, open: 'kfqxm', full: 'kflxm', is: V('Thiệp này ghi 2016, tháng 8.', 'This card says August 2016.') },
  { k: 'na', x: 1.4, open: 'kfqna', full: 'kflna', is: V('Thiệp này ghi 1956, tháng 5.', 'This card says May 1956.') },
  { k: 'ba', x: 4.2, open: 'kfqba', full: 'kflba', is: V('Thiệp này ghi 1986, tháng 5.', 'This card says May 1986.') },
];
const BIRTHS: Told<Card>[] = [
  { need: 'na', key: 'rv_s71_to_na', words: ['生'], meant: V('奶奶是一九五六年五月生的: bà SINH tháng 5 năm 1956.', '奶奶是一九五六年五月生的: Grandma was BORN in May 1956.'), said: V('Đúng: thiệp của bà! Người tiếp theo.', 'Right: Grandma’s card! Next.') },
  { need: 'ba', key: 'rv_s71_to_ba', words: ['生'], meant: V('爸爸是一九八六年五月生的: bố SINH tháng 5 năm 1986.', '爸爸是一九八六年五月生的: Dad was BORN in May 1986.'), said: V('Đúng: thiệp của bố! Còn hai tấm.', 'Right: Dad’s card! Two left.') },
  { need: 'ay', key: 'rv_s71_to_ay', words: ['生'], meant: V('阿姨是一九八八年八月生的: cô SINH tháng 8 năm 1988.', '阿姨是一九八八年八月生的: Auntie was BORN in August 1988.'), said: V('Đúng: thiệp của cô! Tấm cuối.', 'Right: Auntie’s card! The last one.') },
  { need: 'xm', key: 'rv_s71_to_xm', words: ['生'], meant: V('小满是二零一六年八月生的: Tiểu Mãn SINH tháng 8 năm 2016.', '小满是二零一六年八月生的: Xiaoman was BORN in August 2016.'), said: V('', '') },
];
const tail = pick({
  name: NANA, label: V('Tìm con cá của người nhỏ tuổi nhất', 'Find the fish of the youngest'), next: 'rv_s71c_pig', want: 'xm', button: V('Huy hiệu này', 'This badge'), line: 'rv_s71_tail',
  say: V('Bốn huy hiệu, mỗi cái ghi năm và tháng sinh. Người NHỎ TUỔI NHẤT là người sinh SAU CÙNG. So các con số, đừng nhìn mặt!', 'Four badges, each with a year and month of birth. The YOUNGEST is the one born LAST. Compare the figures, not the faces!'),
  after: V('Con cá của Tiểu Mãn khuyết một mảnh trăng lưỡi liềm ở đuôi. Tìm thấy rồi!', 'Xiaoman’s fish has a little crescent missing from its tail. Found it!'),
  cards: [
    { id: 'ba', k: 'kfbadgeba', no: V('1986 là trước 2016 những ba mươi năm: chưa phải người nhỏ nhất.', '1986 is thirty years before 2016: not the youngest.') },
    { id: 'na', k: 'kfbadgena', no: V('1956 là sớm nhất, tức là người lớn tuổi nhất: bà đấy!', '1956 is the earliest, so this is the oldest of all: that is Grandma!') },
    { id: 'xm', k: 'kfbadgexm', no: V('', '') },
    { id: 'ay', k: 'kfbadgeay', no: V('1988 muộn hơn 1986, nhưng còn có người sinh muộn hơn nữa.', '1988 is after 1986, but somebody was born later still.') },
  ],
  win: () => { clearCloth(); show('kftail', 0, -1.9, 1.15); nana(-3.9, -1.2, { r: .4, mood: 'cheer' }); xiao(3.9, -1.2, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, [0xf2c14e, 0xfff3a8, 0xe0523a]); },
});

const THREE: Record<string, Step> = {
  rv_s71c_intro: square(halves(tell({
    who: 'villager', name: () => NANA, line: () => 'rv_s71_youngest', next: 'rv_s71c_teach1', watch: ROOM,
    enter: () => { fresh(); show('kfthree', -2.6, -3.8, .95); nana(-.1, -2.6, { r: -.2, mood: 'wave' }); xiao(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Con cá nhỏ nhất là của người đưa thư nhỏ nhất. Bà bảo: đừng đoán tuổi qua khuôn mặt, hãy xếp các huy hiệu theo ngày tháng. “最小的送信人是哪一年生的？”', 'The smallest fish belongs to the youngest carrier. Grandma says: never guess an age from a face, put the badges in order by their dates. “最小的送信人是哪一年生的？”'),
  }))),
  rv_s71c_teach1: square(teach({
    who: 'sandy', next: 'rv_s71c_signs',
    list: [
      { ch: '童', word: '儿童', only: PARTS.童, say: V('立 đứng ở trên. Viết 里 bên dưới: 童, đứa trẻ. 儿 + 童: TRẺ EM!', '立, to stand, is on top. Write 里 below: 童, a child. 儿 + 童: CHILDREN!'), does: alone('kfkids') },
      { ch: '少', word: '少年', say: V('少 là ít: ít tuổi. 少 + 年: THIẾU NIÊN! (đọc là shào, không phải shǎo)', '少 is few: few years. 少 + 年: a TEENAGER! (Here it is shào, not shǎo.)'), does: alone('kfteen') },
      { ch: '青', word: '青年', say: V('青 màu xanh của cây non. 青 + 年: những năm xanh, THANH NIÊN!', '青 is the green of young plants. 青 + 年: the green years, YOUTH!'), does: alone('kfyouth') },
    ],
    after: V('儿童, 少年, 青年: từ bé tới lớn, chữ sau đều là 年 trừ 儿童!', '儿童, 少年, 青年: from small to grown!'),
  })),
  rv_s71c_signs: square(impostor({
    who: 'sandy', words: ['儿童', '少年', '青年', '饼干', '葡萄', '盐'], next: 'rv_s71c_hear1',
    say: V('Bà xếp ảnh theo tuổi, còn Bát Giới dán nhãn. Tấm nào dán nhầm?', 'Grandma sorts pictures by age, and Pigsy labels them. Which label is wrong?'),
    after: V('Ba lứa tuổi đúng cả ba. Giờ nghe nhé!', 'All three ages are right. Now listen!'),
    rounds: [
      { said: V('Đúng! Cậu học trò là 少年. Thêm lượt nữa.', 'Right! The schoolboy is a 少年. Once more.'), stands: [
        { hz: '儿童', under: thing('kfkids', .9), no: V('Mấy bạn nhỏ chơi bóng: 儿童 đúng rồi.', 'Little ones with a ball: 儿童 is right.'), words: ['儿童'] },
        { hz: '饼干', under: thing('kfteen', .9), lies: true, truth: '少年', words: ['饼干', '少年'] },
        { hz: '青年', under: thing('kfyouth', .9), no: V('Xách vali đi làm: 青年 đúng rồi.', 'Off to work with a case: 青年 is right.'), words: ['青年'] },
      ] },
      { said: V('Đúng! Trẻ đang chơi là 儿童. Lượt cuối.', 'Right! Children at play are 儿童. Last one.'), stands: [
        { hz: '青年', under: thing('kfyouth', .9), no: V('Người trẻ tới thành phố: 青年 đúng rồi.', 'Young people in the city: 青年 is right.'), words: ['青年'] },
        { hz: '葡萄', under: thing('kfkids', .9), lies: true, truth: '儿童', words: ['葡萄', '儿童'] },
        { hz: '少年', under: thing('kfteen', .9), no: V('Cậu học trò chăm chỉ: 少年 đúng rồi.', 'A keen schoolboy: 少年 is right.'), words: ['少年'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '儿童', under: thing('kfkids', .9), no: V('Đám trẻ dưới nắng: 儿童 đúng rồi.', 'Children in the sun: 儿童 is right.'), words: ['儿童'] },
        { hz: '少年', under: thing('kfteen', .9), no: V('Cậu bé đang học: 少年 đúng rồi.', 'A boy at his books: 少年 is right.'), words: ['少年'] },
        { hz: '盐', under: thing('kfyouth', .9), lies: true, truth: '青年', words: ['盐', '青年'] },
      ] },
    ],
  })),
  rv_s71c_hear1: square(heard(XIAO, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s71c_ink1', name: () => XIAO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Mãn kể ai ở lứa tuổi nào. Nghe rồi tới đúng hình!', 'Xiaoman tells who is of which age. Listen, and go to the right picture!'),
    after: V('Bạn nghe ra cả ba lứa tuổi!', 'You told all three ages apart!'),
  }))),
  rv_s71c_ink1: square(mend({
    who: 'tripitaka', words: ['儿童', '少年', '青年'], trace: true, hide: true, next: 'rv_s71c_teach2',
    get only() { return { 童: PARTS.童 }; },
    holes: [
      { hz: '儿童', at: 1, caption: V('trẻ em', 'children'), line: '儿童' },
      { hz: '少年', at: 0, caption: V('thiếu niên', 'a teenager'), line: '少年' },
      { hz: '青年', at: 0, caption: V('thanh niên', 'a young person'), line: '青年' },
    ],
    say: i => [V('Gió thổi bay chữ trên huy hiệu! “TRẺ EM”: chữ cuối, 童.', 'The wind blows the words off the badges! “CHILDREN”: the last character, 童.'), V('“THIẾU NIÊN”: chữ đầu, 少.', '“A TEENAGER”: the first character, 少.'), V('“THANH NIÊN”: chữ đầu, 青.', '“A YOUNG person”: the first character, 青.')][i],
    after: V('Ba huy hiệu đầu tiên rõ rồi. Giờ ba lứa tuổi lớn hơn!', 'The first three badges can be read. Now three older ages!'),
  })),
  rv_s71c_teach2: square(teach({
    who: 'tripitaka', next: 'rv_s71c_read',
    list: [
      { ch: '中', word: '中年', say: V('Một nét xuyên giữa cái khung: 中, ở giữa. 中 + 年: TRUNG NIÊN!', 'A stroke right through the middle of a box: 中, the middle. 中 + 年: MIDDLE AGE!'), does: alone('kfmiddle') },
      { ch: '老', word: '老年', say: V('Cụ già chống gậy, tóc dài: 老. 老 + 年: TUỔI GIÀ!', 'An old man with long hair and a stick: 老. 老 + 年: OLD AGE!'), does: alone('kfelders') },
      { ch: '生', word: '生', say: V('Mầm cây nhú lên khỏi đất: 生, sinh ra, sống. 她生了一个女儿!', 'A shoot comes up out of the ground: 生, to be born, to live. 她生了一个女儿!'), does: alone('kfbaby') },
    ],
    after: V('生 là sinh con, và 生日 là ngày mình được sinh ra!', '生 is to give birth, and a 生日 is the day you were born!'),
  })),
  rv_s71c_read: square(readTo({
    who: 'sandy', name: V('Thư của hàng xóm', 'Letters from the neighbours'), label: GO, button: HERE, words: ['中年', '老年', '生'], row: LATER, next: 'rv_s71c_hear2',
    say: V('Ba lá thư cũ còn nằm trong túi đưa thư. Đọc từng lá: nó kể về hình nào?', 'Three old letters are still in the post bag. Read each one: which picture does it tell of?'),
    after: V('Thư nào cũng tới đúng nhà!', 'Every letter reached its house!'),
    notices: [
      { line: 'rv_s71_elders', words: ['老年'], need: 'elders', meant: LINE_C.elders, said: V('Đúng: các cụ đi dạo! Lá tiếp theo.', 'Right: the old folk out walking! Next letter.') },
      { line: 'rv_s71_baby', words: ['生'], need: 'baby', meant: LINE_C.baby, said: V('Đúng: cô Vương có em bé! Còn một lá.', 'Right: Aunt Wang has a baby! One left.') },
      { line: 'rv_s71_middle', words: ['中年'], need: 'middle', meant: LINE_C.middle, said: V('', '') },
    ],
  })),
  rv_s71c_hear2: square(heard(NANA, hearFour({
    row: LATER, calls: LATER_CALLS, next: 'rv_s71c_say', name: () => NANA, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà đọc thư cho cả nhà, giọng hơi run. Nghe rồi tới đúng hình!', 'Grandma reads the letters aloud, with a shake in her voice. Listen, and go to the right picture!'),
    after: V('Bà: “Thư cũ, mà nghe như mới viết hôm qua.”', 'Grandma: “Old letters, and they sound as if written yesterday.”'),
  }))),
  rv_s71c_say: square(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['公园', '里', '有', '很', '多', '儿童', '在', '玩', '老年', '人', '喜欢', '早上', '散步', '阿姨', '上', '个', '月', '生', '了', '一', '女儿'], whole: true, next: 'rv_s71c_ink2',
    after: V('Bà đưa bạn chiếc hộp đựng huy hiệu: ghi ngày tháng vào nhé!', 'Grandma hands you the box of badges: write the dates on them!'), rounds: ASKS_C,
  }))),
  rv_s71c_ink2: square(mend({
    who: 'tripitaka', words: ['中年', '老年', '生', '少年'], hide: true, next: 'rv_s71c_dates',
    holes: [
      { hz: '中年', at: 0, caption: V('trung niên', 'middle age'), line: '中年' },
      { hz: '老年', at: 0, caption: V('tuổi già', 'old age'), line: '老年' },
      { hz: '生女儿', at: 0, caption: V('sinh con gái', 'to have a girl'), line: '生' },
      { hz: '少年', at: 0, caption: V('thiếu niên', 'a teenager'), line: '少年' },
    ],
    say: i => [V('Ghi nhãn huy hiệu từ trí nhớ! “TRUNG niên”: chữ đầu, 中.', 'Label the badges from memory! “MIDDLE age”: the first character, 中.'), V('“Tuổi GIÀ”: chữ đầu, 老.', '“OLD age”: the first character, 老.'), V('“SINH con gái”: chữ đầu, 生.', '“To HAVE a girl”: the first character, 生.'), V('“THIẾU niên”: chữ đầu, 少.', '“A TEENAGER”: the first character, 少.')][i],
    after: V('Giờ đọc từng tuổi trên huy hiệu của bà!', 'Now read the ages on Grandma’s badges!'),
  })),
  rv_s71c_dates: square(finishing(AGES, {
    who: 'sandy', name: () => V('Đời bà trên những tấm huy hiệu', 'Grandma’s life on the badges'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['少年', '青年', '中年', '老年'], next: 'rv_s71c_born', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Từ thiếu niên tới tuổi già, bà đưa thư suốt một đời. Giờ tới thiệp ngày sinh!', 'From a girl to old age, she carried letters all her life. Now the birthday cards!'),
  })),
  rv_s71c_born: square(heard(NANA, filling(CARDS, BIRTHS, {
    label: V('Nghe rồi chọn đúng thiệp', 'Listen and choose the card'), words: ['生'], next: 'rv_s71c_tail', button: V('Thiệp này', 'This card'), slip: 'kfoops',
    say: V('Bốn tấm thiệp mừng sinh nhật, chỉ ghi năm và tháng. Nghe cả NĂM lẫn THÁNG rồi mới chọn!', 'Four birthday cards, with only the year and the month. Listen for the YEAR and the MONTH before you choose!'),
    oops: V('Tấm thiệp bay khỏi tay! Nhặt lên, nghe lại nhé.', 'The card flies out of your hand! Pick it up and listen again.'), after: V('Bốn tấm thiệp về đúng người. Giờ tìm con cá của người nhỏ nhất!', 'Four cards, each to its owner. Now find the fish of the youngest!'),
  }))),
  rv_s71c_tail: square(tail),
  rv_s71c_pig: square(readable(lies({
    words: ['儿童', '老年', '中年', '生'], next: 'rv_s71c_film',
    say: V('Lượt hai: Bát Giới đọc thư hộ bà. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy reads the letters for Grandma. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới hỏi mình thuộc lứa tuổi nào. Bà bảo: lứa tuổi ăn.', 'Pigsy asks which age he belongs to. Grandma says: the eating age.'),
    rounds: [
      { line: lineOf('rv_s71_kids'), honest: true, words: ['儿童'], no: V('Mấy bạn nhỏ chơi bóng: 很多儿童在玩儿 nói đúng!', 'Little ones with a ball: 很多儿童在玩儿 is true!'), scene: () => show('kfkids', 1.4, .1, .95) },
      { line: lineOf('rv_s71_elders'), honest: false, words: ['老年'], no: V('Đây là hai người trẻ xách vali, đâu phải 老年人散步!', 'Those are two young people with a case, and not 老年人 on a walk!'), scene: () => show('kfyouth', 1.4, .1, .95) },
      { line: lineOf('rv_s71_middle'), honest: true, words: ['中年'], no: V('Người tóc điểm bạc khuân hộ thùng: 热心的中年人 nói đúng!', 'A grey-haired man carries the box: 热心的中年人 is true!'), scene: () => show('kfmiddle', 1.4, .1, .95) },
      { line: lineOf('rv_s71_baby'), honest: false, words: ['生'], no: V('Đây là các cụ đi dạo, đâu có em bé nào mới sinh!', 'That is the old folk out walking, with no new baby at all!'), scene: () => show('kfelders', 1.4, .1, .95) },
    ],
  }))),
  rv_s71c_film: square(halves(tell({
    who: 'villager', name: () => NANA, line: () => 'rv_s71_invite', next: 'rv_s71c_end', watch: ROOM,
    enter: () => { show('kftail', -2.5, -3.8, .85); nana(.3, -2.6, { r: -.3, mood: 'cheer' }); xiao(2, -2.7, { r: -.4, mood: 'cheer' }); place(4.9, .7); sfx.good(); later(1.8, () => { spread.delete('kftail'); show('kfnote', -2.6, -3.8, 1); burst(-2.6, 1.4, -3.4, 34, [0xf2c14e, 0xfff3a8, 0xffffff]); }); },
    text: () => V('Ba đời người đưa thư đã đủ mặt. Bà bảo cả làng: thứ bảy có bữa cơm kỷ niệm, bữa mà lần cuối người ta công bố con đường thư cũ. “星期六晚上，请大家都来吃饭。”', 'Three generations of carriers are all here. Grandma tells the village: on Saturday there is the anniversary dinner, where the old route was last announced. “星期六晚上，请大家都来吃饭。”'),
  }))),
  rv_s71c_end: square({
    who: 'wukong', read: true, apart: true, next: 'rv_s72a_intro', watch: () => ROOM, card: () => wonCard(POSTMARKS_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s71a_intro') }],
    enter: () => { show('kfnote', -2.6, -3.8, 1); nana(-.1, -2.7, { r: .2, mood: 'cheer' }); xiao(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...POSTMARKS_C); sfx.win(); later(.6, () => say(lineOf('rv_s71_invite'))); },
    say: V('Thiệp mời đã gửi đi: hẹn mọi người tối thứ bảy! Con đường thư cũ dẫn tới đâu, hôm ấy mình sẽ biết. Nghỉ ở đây nhé.', 'The invitations are out: everybody meets on Saturday evening! Where the old route leads, we shall hear then. Rest here.'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s71a_intro'], [TWO, 'rv_s71b_intro'], [THREE, 'rv_s71c_intro']] as const) onMeadow(steps, from, V('Một nhà dấu bưu điện', 'A family of postmarks'));
