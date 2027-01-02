// The two ends of a letter (design/stage-94-plan.md): Stage 94, the forty-first of Land 4 (HSK 4).
// Two friends stopped writing on the same day, one on the east bank and one beside the well. Each has half of a letter, and each thought the other got it.
// Chapter 94A listens to how people introduce themselves, chapter 94B knows a handwriting and a place again, and chapter 94C looks in both directions.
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
export const ENDS_A = ['男士', '男性', '女性', '性别', '性格', '害羞', '脾气'];
export const ENDS_B = ['耐心', '态度', '友好', '友情', '友谊', '熟', '熟悉'];
export const ENDS_C = ['互相', '相互', '对方', '心情', '内心', '感情'];

type Both = ReturnType<typeof V>;
const POST = V('Bà đưa thư', 'The old postwoman'), RADIO = V('Chú phát thanh', 'The radio host');

/** At the radio host’s studio on the east bank, and beside the village well. */
const east = (s: Step): Step => { const { enter } = s; return at('quay')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
const well = (s: Step): Step => { const { enter } = s; return at('portrait')(Object.assign(s, { enter: () => { hour(.35); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const post: Put = (x, z, more = {}) => put('postlady', x, z, more), radio: Put = (x, z, more = {}) => put('announcer', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the old postwoman is glad when it is right, and Pigsy is left holding a letter that nobody reads when it is not. */
const acts = (turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) post(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(right ? good[turn()] : 'tlnone', 1.2, 0, .9); poof(right);
};
/** A card with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'tlspare', 'Tấm thẻ có dấu hỏi. Không ai nhắc tới nó.', 'A card with a question mark. Nobody spoke of it.', .9);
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
      : { act: () => { clearCloth(); show(o.won, 0, -1.9, 1.1); post(-3.4, -1.3, { r: .4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf(o.said)); } } })),
  };
}

// ---- Chapter 94A: Listen to the introductions ---------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  man: one(0, 'tlman', 'Một quý ông đội mũ, sau bàn có bảng 经理: 那位男士.', 'A gentleman in a hat behind a manager’s desk: 那位男士.', .9),
  male: one(1, 'tlmale', 'Ba người đàn ông trước bảng ghi dấu ♂: 男性朋友.', 'Three men before a sign with ♂: 男性朋友.', .9),
  female: one(2, 'tlfemale', 'Nhiều phụ nữ ngồi làm việc, dấu ♀ ở trên: 女性员工.', 'Many women at their desks under a ♀: 女性员工.', .9),
  gender: one(3, 'tlgender', 'Tờ đơn có dòng họ tên và hai ô ♂ ♀: 性别.', 'A form with a name line and two boxes, ♂ and ♀: 性别.', .9),
};
const LINE_A = {
  man: V('那位男士是我们的新经理: QUÝ ÔNG kia là giám đốc mới.', '那位男士是我们的新经理: that GENTLEMAN is our new manager.'),
  male: V('这个活动欢迎男性朋友参加: hoan nghênh các bạn NAM.', '这个活动欢迎男性朋友参加: MALE friends are welcome.'),
  female: V('这家公司有很多女性员工: có nhiều nhân viên NỮ.', '这家公司有很多女性员工: many FEMALE employees.'),
  gender: V('请在这张表上填写您的姓名和性别: điền họ tên và GIỚI TÍNH.', '请在这张表上填写您的姓名和性别: fill in your name and GENDER.'),
  nature: V('我的新朋友性格非常开朗: TÍNH CÁCH rất cởi mở.', '我的新朋友性格非常开朗: a very outgoing PERSONALITY.'),
  shy: V('小女孩见到陌生人有点儿害羞: hơi NGẠI NGÙNG.', '小女孩见到陌生人有点儿害羞: a bit SHY.'),
  temper: V('我爸爸的脾气非常好: TÍNH TÌNH bố rất tốt.', '我爸爸的脾气非常好: Dad has a very good TEMPER.'),
};
const CALLS_A: Call[] = [
  { need: 'male', words: ['男性'], short: 'rv_s94_male', full: 'rv_s94_male_not', meant: LINE_A.male },
  { need: 'gender', words: ['性别'], short: 'rv_s94_gender', full: 'rv_s94_gender', meant: LINE_A.gender },
  { need: 'man', words: ['男士'], short: 'rv_s94_man', full: 'rv_s94_man_not', meant: LINE_A.man },
  { need: 'female', words: ['女性'], short: 'rv_s94_female', full: 'rv_s94_female_not', meant: LINE_A.female },
];
const KINDS: Row = {
  nature: one(0, 'tlnature', 'Người bạn mới dang tay cười rất tươi: 性格开朗.', 'A new friend with open arms and a big smile: 性格开朗.', .9),
  temper: one(1, 'tltemper', 'Người bố ngồi uống trà thong thả: 脾气非常好.', 'A dad who sips his tea calmly: 脾气非常好.', .9),
  spare: spare(2),
  shy: one(3, 'tlshy', 'Cô bé đỏ mặt nấp sau cột trước người lạ: 害羞.', 'A girl blushes behind a post before a stranger: 害羞.', .9),
};
const KIND_CALLS: Call[] = [
  { need: 'shy', words: ['害羞'], short: 'rv_s94_shy', full: 'rv_s94_shy_not', meant: LINE_A.shy },
  { need: 'nature', words: ['性格'], short: 'rv_s94_nature', full: 'rv_s94_nature_not', meant: LINE_A.nature },
  { need: 'temper', words: ['脾气'], short: 'rv_s94_temper', full: 'rv_s94_temper_not', meant: LINE_A.temper },
];

let turnA = 0;
const askA = (): void => { post(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show('tldirectory', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['tlgender', 'tlshy', 'tltemper']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['请告诉我', '请喂小猫'], ['你的', '鱼的'], ['性别', '帽子']], want: ['请告诉我', '你的', '性别'], about: ['告诉', '你', '性别'], line: lineOf('rv_s94_ask_gender'), does: actA,
    say: V('Thẻ danh bạ còn trống ô giới tính. Hỏi cho lịch sự. Nói: XIN CHO TÔI BIẾT GIỚI TÍNH CỦA BẠN.', 'A card has its gender box empty. Ask politely. Say: PLEASE TELL ME YOUR GENDER.'), said: V('Đúng! Hỏi rồi mới ghi, không đoán. Người tiếp theo.', 'Right! Ask and then write, never guess. The next one.'),
    gag: got => told(got.join(''), `${{ 请告诉我: 'Xin cho tôi biết', 请喂小猫: 'Xin cho mèo ăn' }[got[0]]} ${{ 性别: 'giới tính', 帽子: 'cái mũ' }[got[2]]} ${{ 你的: 'của bạn', 鱼的: 'của con cá' }[got[1]]}.`, `${{ 请告诉我: 'Please tell me', 请喂小猫: 'Please feed the kitten' }[got[0]]} ${{ 你的: 'your', 鱼的: 'the fish’s' }[got[1]]} ${{ 性别: 'gender', 帽子: 'hat' }[got[2]]}.`, [
      V('Người ta đi cho mèo ăn, ô giới tính vẫn trống. NÓI CHO TÔI BIẾT là 告诉我.', 'They go off to feed the cat, and the box stays empty. TELL ME is 告诉我.'), V('Con cá há mồm, chẳng nói gì. CỦA BẠN là 你的.', 'The fish opens its mouth and says nothing. YOUR is 你的.'), V('Danh bạ ghi “cái mũ”. GIỚI TÍNH là 性别.', 'The directory says “a hat”. GENDER is 性别.')], got, ['请告诉我', '你的', '性别']) },
  { slots: [['我的性格', '我的帽子'], ['有点儿', '不是'], ['害羞', '好吃']], want: ['我的性格', '有点儿', '害羞'], about: ['性格', '有点儿', '害羞'], line: lineOf('rv_s94_ask_shy'), does: actA,
    say: V('Đến lượt giới thiệu tính mình. Nói: TÍNH TÔI HƠI NGẠI NGÙNG.', 'Now describe your own nature. Say: MY NATURE IS A LITTLE SHY.'), said: V('Đúng! Chú phát thanh cười: chú cũng vậy. Câu cuối.', 'Right! The radio host smiles: he is too. The last one.'),
    gag: got => told(got.join(''), `${{ 我的性格: 'Tính tôi', 我的帽子: 'Cái mũ của tôi' }[got[0]]} ${{ 有点儿: 'hơi', 不是: 'không phải' }[got[1]]} ${{ 害羞: 'ngại ngùng', 好吃: 'ngon' }[got[2]]}.`, `${{ 我的性格: 'My nature', 我的帽子: 'My hat' }[got[0]]} ${{ 有点儿: 'is a little', 不是: 'is not' }[got[1]]} ${{ 害羞: 'shy', 好吃: 'tasty' }[got[2]]}.`, [
      V('Danh bạ ghi về một cái mũ. TÍNH CÁCH là 性格.', 'The directory records a hat. PERSONALITY is 性格.'), V('Ngược hẳn: không ngại chút nào! HƠI là 有点儿.', 'Quite the opposite: not shy at all! A LITTLE is 有点儿.'), V('Bát Giới liếm tấm thẻ xem có ngon không. NGẠI NGÙNG là 害羞.', 'Pigsy licks the card to see whether it is tasty. SHY is 害羞.')], got, ['我的性格', '有点儿', '害羞']) },
  { slots: [['那位男士', '那只小猫'], ['脾气', '帽子'], ['很好', '很甜']], want: ['那位男士', '脾气', '很好'], about: ['男士', '脾气', '好'], line: lineOf('rv_s94_ask_temper'), does: actA,
    say: V('Kể về người ở thẻ kế bên. Nói: QUÝ ÔNG KIA TÍNH RẤT TỐT.', 'Tell of the person on the next card. Say: THAT GENTLEMAN IS VERY GOOD-TEMPERED.'),
    gag: got => told(got.join(''), `${{ 那位男士: 'Quý ông kia', 那只小猫: 'Con mèo kia' }[got[0]]} ${{ 脾气: 'tính tình', 帽子: 'cái mũ' }[got[1]]} ${{ 很好: 'rất tốt', 很甜: 'rất ngọt' }[got[2]]}.`, `${{ 那位男士: 'That gentleman’s', 那只小猫: 'That kitten’s' }[got[0]]} ${{ 脾气: 'temper', 帽子: 'hat' }[got[1]]} is ${{ 很好: 'very good', 很甜: 'very sweet' }[got[2]]}.`, [
      V('Con mèo được ghi vào danh bạ, nó cào luôn tấm thẻ. QUÝ ÔNG là 男士.', 'The kitten gets into the directory and claws the card. A GENTLEMAN is 男士.'), V('Quý ông bỏ mũ ra ngắm: mũ thì đẹp, nhưng đang hỏi TÍNH TÌNH: 脾气.', 'The gentleman takes off his hat to admire it, but the question is his TEMPER: 脾气.'), V('Bát Giới đòi nếm thử tính tình ngọt. TỐT là 好.', 'Pigsy wants to taste the sweet temper. GOOD is 好.')], got, ['那位男士', '脾气', '很好']) },
];

const ONE: Record<string, Step> = {
  rv_s94a_intro: east(halves(tell({
    who: 'villager', name: () => RADIO, line: () => 'rv_s94_introduce', next: 'rv_s94a_teach1', watch: ROOM,
    enter: () => { fresh(); show('tldirectory', -2.6, -3, .95); radio(.2, -2.6, { r: -.2, mood: 'wave' }); post(2.6, -2.8, { r: -.4 }); place(4.9, .7); },
    text: () => V('Chú phát thanh ở bờ đông giữ cuốn danh bạ người nghe đài, mà thẻ đã lẫn lộn. Đừng đoán ai qua mặt mũi: hãy nghe họ tự nói.', 'The radio host on the east bank keeps a directory of listeners, and its cards are muddled. Do not guess from faces: hear what people say.'),
  }))),
  rv_s94a_teach1: east(teach({
    who: 'sandy', next: 'rv_s94a_signs',
    list: [
      { ch: '士', word: '男士', say: V('士: người có học. 男 + 士: QUÝ ÔNG, cách gọi lịch sự!', '士 is a learned man. 男 + 士: a GENTLEMAN, the polite way to say it!'), does: alone('tlman') },
      { ch: '性', word: '男性', only: PARTS.性, say: V('忄 trái tim có sẵn. Viết 生 bên phải: 性. 男 + 性: NAM GIỚI!', '忄, a heart, is there. Write 生 on the right: 性. 男 + 性: the MALE sex!'), does: alone('tlmale') },
      { ch: '女', word: '女性', say: V('女: người phụ nữ. 女 + 性: NỮ GIỚI!', '女 is a woman. 女 + 性: the FEMALE sex!'), does: alone('tlfemale') },
      { ch: '别', word: '性别', only: PARTS.别, say: V('另 có sẵn. Viết 刂 bên phải: 别, phân biệt. 性 + 别: GIỚI TÍNH!', '另 is there. Write 刂 on the right: 别, to tell apart. 性 + 别: GENDER!'), does: alone('tlgender') },
    ],
    after: V('男士 là cách gọi lịch sự, 男性 và 女性 là nhóm người, 性别 là ô trong tờ đơn.', '男士 is how to speak politely of a man, 男性 and 女性 name a group, 性别 is the box on a form.'),
  })),
  rv_s94a_signs: east(impostor({
    who: 'sandy', words: ['男士', '男性', '女性', '性别', '工资', '粗心', '重点'], next: 'rv_s94a_hear1',
    say: V('Nhãn trong danh bạ bị dán nhầm, mỗi lượt có một tấm sai. Cái nào?', 'The labels in the directory are muddled, and each time one is wrong. Which one?'),
    after: V('Nhãn đúng hết. Giờ nghe người ta nói!', 'The labels are right. Now hear people speak!'),
    rounds: [
      { said: V('Đúng! Quý ông là 男士. Thêm lượt nữa.', 'Right! A gentleman is 男士. Once more.'), stands: [
        { hz: '男性', under: thing('tlmale', .9), no: V('Ba người đàn ông với dấu ♂: 男性 đúng rồi.', 'Three men under ♂: 男性 is right.'), words: ['男性'] },
        { hz: '粗心', under: thing('tlman', .9), lies: true, truth: '男士', words: ['粗心', '男士'] },
        { hz: '女性', under: thing('tlfemale', .9), no: V('Toàn phụ nữ với dấu ♀: 女性 đúng rồi.', 'All women under ♀: 女性 is right.'), words: ['女性'] },
      ] },
      { said: V('Đúng! Ô ♂ ♀ trên tờ đơn là 性别. Lượt cuối.', 'Right! The ♂ ♀ box on a form is 性别. Last one.'), stands: [
        { hz: '男士', under: thing('tlman', .9), no: V('Một quý ông lịch sự: 男士 đúng rồi.', 'A polite gentleman: 男士 is right.'), words: ['男士'] },
        { hz: '重点', under: thing('tlgender', .9), lies: true, truth: '性别', words: ['重点', '性别'] },
        { hz: '男性', under: thing('tlmale', .9), no: V('Nhóm nam giới: 男性 đúng rồi.', 'A group of men: 男性 is right.'), words: ['男性'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '性别', under: thing('tlgender', .9), no: V('Ô trong tờ đơn: 性别 đúng rồi.', 'A box on a form: 性别 is right.'), words: ['性别'] },
        { hz: '工资', under: thing('tlfemale', .9), lies: true, truth: '女性', words: ['工资', '女性'] },
        { hz: '男士', under: thing('tlman', .9), no: V('Quý ông đội mũ: 男士 đúng rồi.', 'The gentleman in a hat: 男士 is right.'), words: ['男士'] },
      ] },
    ],
  })),
  rv_s94a_hear1: east(heard(RADIO, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s94a_ink1', name: () => RADIO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Chú phát thanh đọc từng mục trong danh bạ. Nghe rồi tới đúng hình!', 'The radio host reads out entries from the directory. Listen, and go to the right picture!'),
    after: V('Quý ông, nam giới, nữ giới, giới tính: không lẫn chút nào!', 'Gentleman, male, female, gender: none mixed up!'),
  }))),
  rv_s94a_ink1: east(mend({
    who: 'tripitaka', words: ['男士', '男性', '女性', '性别'], trace: true, hide: true, next: 'rv_s94a_teach2',
    get only() { return { 性: PARTS.性, 别: PARTS.别 }; },
    holes: [
      { hz: '男士', at: 1, caption: V('quý ông', 'gentleman'), line: '男士' },
      { hz: '男性', at: 1, caption: V('nam giới', 'male'), line: '男性' },
      { hz: '女性', at: 0, caption: V('nữ giới', 'female'), line: '女性' },
      { hz: '性别', at: 1, caption: V('giới tính', 'gender'), line: '性别' },
    ],
    say: i => [V('Tiêu đề danh bạ bị nhòe! “QUÝ ÔNG”: chữ cuối, 士.', 'The headings are smudged! “GENTLEMAN”: the last character, 士.'), V('“NAM GIỚI”: chữ cuối, 性.', '“MALE”: the last character, 性.'), V('“NỮ GIỚI”: chữ đầu, 女.', '“FEMALE”: the first character, 女.'), V('“GIỚI TÍNH”: chữ cuối, 别.', '“GENDER”: the last character, 别.')][i],
    after: V('Tiêu đề rõ rồi. Còn phần tính nết.', 'The headings can be read. The natures are left.'),
  })),
  rv_s94a_teach2: east(teach({
    who: 'tripitaka', next: 'rv_s94a_read',
    list: [
      { ch: '格', word: '性格', only: PARTS.格, say: V('木 cây có sẵn. Viết 各 bên phải: 格. 性 + 格: TÍNH CÁCH!', '木, a tree, is there. Write 各 on the right: 格. 性 + 格: PERSONALITY!'), does: alone('tlnature') },
      { ch: '羞', word: '害羞', only: PARTS.羞, say: V('羊 có sẵn. Viết 丑 bên dưới: 羞. 害 + 羞: NGẠI NGÙNG!', '羊 is there. Write 丑 under it: 羞. 害 + 羞: SHY!'), does: alone('tlshy') },
      { ch: '脾', word: '脾气', only: PARTS.脾, say: V('月 có sẵn. Viết 卑 bên phải: 脾. 脾 + 气: TÍNH KHÍ!', '月 is there. Write 卑 on the right: 脾. 脾 + 气: TEMPER!'), does: alone('tltemper') },
    ],
    after: V('性格 là tính cách, 害羞 là ngại ngùng, 脾气 là tính khí.', '性格 is character, 害羞 is shy, 脾气 is temper.'),
  })),
  rv_s94a_read: east(readTo({
    who: 'sandy', name: V('Lời ghi trên thẻ', 'Notes on the cards'), label: GO, button: HERE, words: ['性格', '害羞', '脾气'], row: KINDS, next: 'rv_s94a_hear2',
    say: V('Ba dòng ghi về ba người. Đọc từng dòng: nó nói về hình nào?', 'Three notes about three people. Read each one: which picture is it about?'),
    after: V('Ba dòng về đúng chỗ!', 'All three notes are where they belong!'),
    notices: [
      { line: 'rv_s94_nature', words: ['性格'], need: 'nature', meant: LINE_A.nature, said: V('Đúng: cởi mở lắm! Dòng tiếp theo.', 'Right: very outgoing! Next note.') },
      { line: 'rv_s94_temper', words: ['脾气'], need: 'temper', meant: LINE_A.temper, said: V('Đúng: bố uống trà thong thả! Còn một dòng.', 'Right: Dad sips his tea! One left.') },
      { line: 'rv_s94_shy', words: ['害羞'], need: 'shy', meant: LINE_A.shy, said: V('', '') },
    ],
  })),
  rv_s94a_hear2: east(heard(POST, hearFour({
    row: KINDS, calls: KIND_CALLS, next: 'rv_s94a_say', name: () => POST, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà đưa thư kể về từng người. Nghe rồi tới đúng hình!', 'The old postwoman speaks of each one. Listen, and go to the right picture!'),
    after: V('Nghe là nhận ra ngay!', 'You know them by ear!'),
  }))),
  rv_s94a_say: east(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['告诉', '你', '性别', '性格', '有点儿', '害羞', '男士', '脾气', '好'], whole: true, next: 'rv_s94a_ink2',
    after: V('Ba tấm thẻ đã đầy. Giờ chép lại cho rõ.', 'Three cards are filled in. Now write them down properly.'), rounds: ASKS_A,
  }))),
  rv_s94a_ink2: east(mend({
    who: 'tripitaka', words: ['性格', '害羞', '脾气', '性别'], hide: true, next: 'rv_s94a_directory',
    get only() { return { 格: PARTS.格, 羞: PARTS.羞, 脾: PARTS.脾, 性: PARTS.性 }; },
    holes: [
      { hz: '性格', at: 1, caption: V('tính cách', 'personality'), line: '性格' },
      { hz: '害羞', at: 1, caption: V('ngại ngùng', 'shy'), line: '害羞' },
      { hz: '脾气', at: 0, caption: V('tính khí', 'temper'), line: '脾气' },
      { hz: '性别', at: 0, caption: V('giới tính', 'gender'), line: '性别' },
    ],
    say: i => [V('Chép từ trí nhớ! “TÍNH CÁCH”: chữ cuối, 格.', 'Write from memory! “PERSONALITY”: the last character, 格.'), V('“NGẠI NGÙNG”: chữ cuối, 羞.', '“SHY”: the last character, 羞.'), V('“TÍNH KHÍ”: chữ đầu, 脾.', '“TEMPER”: the first character, 脾.'), V('“GIỚI TÍNH”: chữ đầu, 性.', '“GENDER”: the first character, 性.')][i],
    after: V('Danh bạ đã đủ chữ. Giờ xếp đúng tấm thẻ!', 'The directory is complete. Now file the right card!'),
  })),
  rv_s94a_directory: east(boards({
    line: 'rv_s94_self', next: 'rv_s94a_pig', who: 'villager', name: () => RADIO, label: V('Thẻ nào đúng lời tôi?', 'Which card matches my words?'), button: V('Xếp thẻ này', 'File this card'), said: 'rv_s94_filed', won: 'tlcardright',
    say: V('Chú phát thanh tự giới thiệu. Ba thẻ cùng một bức chân dung tóc dài. Xếp thẻ đúng với LỜI chú nói.', 'The radio host introduces himself. All three cards have the same long-haired portrait. File the card that matches what he SAYS.'),
    after: V('Nghe người ta tự nói, đừng đoán qua bức chân dung.', 'Listen to what people say of themselves, and never guess from a portrait.'),
    list: [
      { id: 'look', strip: 'tlcardlook', no: V('Thẻ này đoán qua mái tóc dài: ghi nữ, gọi 女士. Nhưng chú vừa nói chú là 男性!', 'This card guesses from the long hair: a woman, 女士. But he has just said he is 男性!') },
      { id: 'right', strip: 'tlcardright' },
      { id: 'swap', strip: 'tlcardswap', no: V('Giới tính đúng, nhưng gương mặt cau có: chú bảo chú 害羞, chứ không nóng tính!', 'The gender is right, but the face is cross: he said he is 害羞, not hot-tempered!') },
    ],
  })),
  rv_s94a_pig: east(readable(lies({
    words: ['男士', '脾气', '害羞', '性别'], next: 'rv_s94a_end',
    say: V('Bát Giới đọc chú thích dưới từng hình. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads the caption under each picture. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới tự ghi mình vào danh bạ: “tính tình: đói”.', 'Pigsy puts himself in the directory: “temper: hungry”.'),
    rounds: [
      { line: lineOf('rv_s94_man'), honest: true, words: ['男士'], no: V('Quý ông đội mũ sau bàn: 那位男士 đúng!', 'The gentleman in a hat at the desk: 那位男士 is true!'), scene: () => show('tlman', 1.4, .1, .95) },
      { line: lineOf('rv_s94_temper'), honest: false, words: ['脾气'], no: V('Đây là cô bé nấp sau cột, chưa thấy bố uống trà đâu!', 'That is a girl hiding behind a post, and no dad with his tea!'), scene: () => show('tlshy', 1.4, .1, .95) },
      { line: lineOf('rv_s94_shy'), honest: false, words: ['害羞'], no: V('Người này dang tay cười tươi, chẳng ngại chút nào!', 'This one has open arms and a big smile, and is not shy at all!'), scene: () => show('tlnature', 1.4, .1, .95) },
      { line: lineOf('rv_s94_gender'), honest: true, words: ['性别'], no: V('Tờ đơn có ô ♂ ♀ và dòng họ tên: 性别 đúng!', 'A form with ♂ ♀ boxes and a name line: 性别 is true!'), scene: () => show('tlgender', 1.4, .1, .95) },
    ],
  }))),
  rv_s94a_end: east({
    who: 'wukong', read: true, apart: true, next: 'rv_s94b_intro', watch: () => ROOM, card: () => wonCard(ENDS_A, g),
    enter: () => { show('tlcardright', -2.6, -3, .95); radio(.2, -2.6, { r: .1, mood: 'cheer' }); post(2.6, -2.8, { r: -.4 }); place(4.9, .6); tomorrow(...ENDS_A); sfx.win(); later(.6, () => say(lineOf('rv_s94_known'))); },
    say: V('声音都认出来了: đã nhận ra từng giọng. Nghỉ ở đây hay đi tiếp?', '声音都认出来了: every voice is recognised. Rest here, or go on?'),
  }),
};

// ---- Chapter 94B: Familiar handwriting ----------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  patient: one(0, 'tlpatient', 'Cô giáo đợi em nhỏ làm bài, đồng hồ cứ chạy: 耐心.', 'A teacher waits while a child works and the clock runs: 耐心.', .9),
  attitude: one(1, 'tlattitude', 'Người ngồi làm việc nghiêm túc, việc nào cũng đánh dấu: 工作态度.', 'Somebody works in earnest and ticks every job: 工作态度.', .9),
  friendly: one(2, 'tlfriendly', 'Người trong phố chào khách cầm máy ảnh: 友好.', 'A townsman greets a visitor with a camera: 友好.', .9),
  friend: one(3, 'tlfriend', 'Hai người ở hai bờ sông, một sợi chỉ đỏ nối nhau: 友情.', 'Two on two banks, joined by a red thread: 友情.', .9),
};
const LINE_B = {
  patient: V('老师非常有耐心: thầy cô rất KIÊN NHẪN.', '老师非常有耐心: the teacher is very PATIENT.'),
  attitude: V('她的工作态度非常认真: THÁI ĐỘ làm việc nghiêm túc.', '她的工作态度非常认真: a serious ATTITUDE to work.'),
  friendly: V('这座城市的人民对游客非常友好: rất THÂN THIỆN.', '这座城市的人民对游客非常友好: very FRIENDLY to visitors.'),
  friend: V('真正的友情不会因为距离而改变: TÌNH BẠN thật không đổi.', '真正的友情不会因为距离而改变: true FRIENDSHIP does not change.'),
  treasure: V('我们要珍惜彼此之间宝贵的友谊: TÌNH HỮU NGHỊ quý giá.', '我们要珍惜彼此之间宝贵的友谊: a precious FRIENDSHIP.'),
  close: V('我和他认识很多年了，已经很熟了: đã rất THÂN.', '我和他认识很多年了，已经很熟了: very CLOSE by now.'),
  strange: V('我对这个城市还不太熟悉: chưa QUEN THUỘC lắm.', '我对这个城市还不太熟悉: not very FAMILIAR with it yet.'),
};
const CALLS_B: Call[] = [
  { need: 'friendly', words: ['友好'], short: 'rv_s94_friendly', full: 'rv_s94_friendly_not', meant: LINE_B.friendly },
  { need: 'patient', words: ['耐心'], short: 'rv_s94_patient', full: 'rv_s94_patient_not', meant: LINE_B.patient },
  { need: 'friend', words: ['友情'], short: 'rv_s94_friend', full: 'rv_s94_friend_not', meant: LINE_B.friend },
  { need: 'attitude', words: ['态度'], short: 'rv_s94_attitude', full: 'rv_s94_attitude_not', meant: LINE_B.attitude },
];
const YEARS: Row = {
  treasure: one(0, 'tltreasure', 'Hai người cùng đỡ một viên ngọc quý: 宝贵的友谊.', 'Two hold a gem between them: 宝贵的友谊.', .9),
  spare: spare(1),
  close: one(2, 'tlclose', 'Hai người bạn tóc bạc, lịch gạch bao nhiêu năm: 很熟了.', 'Two grey-haired friends and years ticked off: 很熟了.', .9),
  strange: one(3, 'tlstrange', 'Người lạ cầm bản đồ giữa phố lạ: 还不太熟悉.', 'A stranger with a map in an unknown street: 还不太熟悉.', .9),
};
const YEAR_CALLS: Call[] = [
  { need: 'close', words: ['熟'], short: 'rv_s94_close', full: 'rv_s94_close_not', meant: LINE_B.close },
  { need: 'strange', words: ['熟悉'], short: 'rv_s94_strange', full: 'rv_s94_strange_not', meant: LINE_B.strange },
  { need: 'treasure', words: ['友谊'], short: 'rv_s94_treasure', full: 'rv_s94_treasure_not', meant: LINE_B.treasure },
];

let turnB = 0;
const askB = (): void => { post(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show('tlhalves', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['tlfriendly', 'tlclose', 'tlpatient']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['他对我们', '小猫对鱼'], ['很', '不'], ['友好', '好吃']], want: ['他对我们', '很', '友好'], about: ['对', '很', '友好'], line: lineOf('rv_s94_ask_kind'), does: actB,
    say: V('Người chèo đò hỏi thăm ông bạn cũ. Nói: ANH ẤY RẤT THÂN THIỆN VỚI CHÚNG TÔI.', 'The ferryman asks after an old friend. Say: HE IS VERY FRIENDLY TO US.'), said: V('Đúng! Người chèo đò gật đầu. Câu tiếp theo.', 'Right! The ferryman nods. Next.'),
    gag: got => told(got.join(''), `${{ 他对我们: 'Anh ấy với chúng tôi', 小猫对鱼: 'Mèo con với cá' }[got[0]]} ${{ 很: 'rất', 不: 'không' }[got[1]]} ${{ 友好: 'thân thiện', 好吃: 'ngon' }[got[2]]}.`, `${{ 他对我们: 'He is', 小猫对鱼: 'The kitten is' }[got[0]]} ${{ 很: 'very', 不: 'not' }[got[1]]} ${{ 友好: 'friendly', 好吃: 'tasty' }[got[2]]}${{ 他对我们: ' to us', 小猫对鱼: ' to the fish' }[got[0]]}.`, [
      V('Cả đò quay sang nhìn con mèo và con cá. ANH ẤY VỚI CHÚNG TÔI là 他对我们.', 'The whole ferry turns to stare at a cat and a fish. HE, TO US is 他对我们.'), V('“Không thân thiện”! Người chèo đò buồn thiu. RẤT là 很.', '“Not friendly”! The ferryman looks sad. VERY is 很.'), V('Bát Giới liếm thử ông bạn cũ xem có ngon không. THÂN THIỆN là 友好.', 'Pigsy licks the old friend to see whether he is tasty. FRIENDLY is 友好.')], got, ['他对我们', '很', '友好']) },
  { slots: [['我和她', '我和鱼'], ['很', '要'], ['熟', '睡']], want: ['我和她', '很', '熟'], about: ['和', '很', '熟'], line: lineOf('rv_s94_ask_close'), does: actB,
    say: V('Ông hàng xóm hỏi bà có biết người viết thư không. Nói: TÔI VÀ CÔ ẤY RẤT THÂN.', 'A neighbour asks whether she knows the writer. Say: SHE AND I ARE CLOSE.'), said: V('Đúng! Thân đến mức nhận ra cả nét chữ. Câu cuối.', 'Right! Close enough to know the handwriting. The last one.'),
    gag: got => told(got.join(''), `${{ 我和她: 'Tôi và cô ấy', 我和鱼: 'Tôi và con cá' }[got[0]]} ${{ 很: 'rất', 要: 'muốn' }[got[1]]} ${{ 熟: 'thân', 睡: 'ngủ' }[got[2]]}.`, `${{ 我和她: 'She and I', 我和鱼: 'The fish and I' }[got[0]]} ${{ 很: 'are very', 要: 'want to' }[got[1]]} ${{ 熟: 'close', 睡: 'sleep' }[got[2]]}.`, [
      V('Con cá nhận mình là bạn cũ. TÔI VÀ CÔ ẤY là 我和她.', 'A fish claims to be an old friend. SHE AND I is 我和她.'), V('Muốn thì chưa phải đã thân. RẤT là 很.', 'Wanting to is not yet being close. VERY is 很.'), V('Cả hai đắp chăn ngủ trên thềm giếng. THÂN là 熟.', 'The two of them nod off on the rim of the well. CLOSE is 熟.')], got, ['我和她', '很', '熟']) },
  { slots: [['请', '别'], ['耐心', '生气'], ['一点儿', '一天']], want: ['请', '耐心', '一点儿'], about: ['请', '耐心', '一点儿'], line: lineOf('rv_s94_ask_patient'), does: actB,
    say: V('Chú phát thanh sốt ruột muốn ghép ngay. Nói: XIN KIÊN NHẪN MỘT CHÚT.', 'The radio host is in a hurry to join them. Say: PLEASE BE A LITTLE PATIENT.'),
    gag: got => told(got.join(''), `${{ 请: 'Xin', 别: 'Đừng' }[got[0]]} ${{ 耐心: 'kiên nhẫn', 生气: 'nổi giận' }[got[1]]} ${{ 一点儿: 'một chút', 一天: 'một ngày' }[got[2]]}.`, `${{ 请: 'Please be', 别: 'Don’t be' }[got[0]]} ${{ 耐心: 'patient', 生气: 'angry' }[got[1]]} ${{ 一点儿: 'a little', 一天: 'for a day' }[got[2]]}.`, [
      V('“Đừng kiên nhẫn”! Chú phát thanh giật lấy cả hai nửa. XIN là 请.', '“Don’t be patient”! The host snatches both halves. PLEASE is 请.'), V('Ai đó nổi giận đùng đùng cho đúng lời. KIÊN NHẪN là 耐心.', 'Somebody promptly loses their temper, as asked. PATIENT is 耐心.'), V('Chú ngồi đợi suốt một ngày đến mức ngủ gật. MỘT CHÚT là 一点儿.', 'He waits a whole day and nods off. A LITTLE is 一点儿.')], got, ['请', '耐心', '一点儿']) },
];

const TWO: Record<string, Step> = {
  rv_s94b_intro: well(halves(tell({
    who: 'villager', name: () => POST, line: () => 'rv_s94_familiar', next: 'rv_s94b_teach1', watch: ROOM,
    enter: () => { fresh(); show('tlhalves', -2.6, -3, .95); post(.2, -2.6, { r: -.2, mood: 'wave' }); radio(2.6, -2.8, { r: -.4 }); place(4.9, .7); },
    text: () => V('Bên giếng, mỗi người lấy ra nửa lá thư mở đầu bằng “亲爱的朋友” (bạn thân mến). Chẳng ai từng thấy chữ ký.', 'By the well each takes out half a letter that begins “亲爱的朋友”, dear friend. Neither has ever seen a signature.'),
  }))),
  rv_s94b_teach1: well(teach({
    who: 'sandy', next: 'rv_s94b_signs',
    list: [
      { ch: '耐', word: '耐心', only: PARTS.耐, say: V('而 có sẵn. Viết 寸 bên phải: 耐, chịu đựng. 耐 + 心: KIÊN NHẪN!', '而 is there. Write 寸 on the right: 耐, to bear. 耐 + 心: PATIENCE!'), does: alone('tlpatient') },
      { ch: '态', word: '态度', only: PARTS.态, say: V('太 có sẵn. Viết 心 bên dưới: 态. 态 + 度: THÁI ĐỘ!', '太 is there. Write 心 under it: 态. 态 + 度: an ATTITUDE!'), does: alone('tlattitude') },
      { ch: '友', word: '友好', say: V('友: bạn. 友 + 好: THÂN THIỆN!', '友 is a friend. 友 + 好: FRIENDLY!'), does: alone('tlfriendly') },
      { ch: '情', word: '友情', only: PARTS.情, say: V('忄 có sẵn. Viết 青 bên phải: 情. 友 + 情: TÌNH BẠN!', '忄 is there. Write 青 on the right: 情. 友 + 情: FRIENDSHIP!'), does: alone('tlfriend') },
    ],
    after: V('耐心 và 态度 là cách mình đối xử, 友好 và 友情 là tình thân.', '耐心 and 态度 are how you treat people, 友好 and 友情 are about friends.'),
  })),
  rv_s94b_signs: well(impostor({
    who: 'sandy', words: ['耐心', '态度', '友好', '友情', '工资', '粗心', '重点'], next: 'rv_s94b_hear1',
    say: V('Gió làm lẫn mấy tấm nhãn trên mặt bàn, mỗi lượt một tấm sai. Cái nào?', 'The wind muddles the labels on the table, one wrong each time. Which one?'),
    after: V('Nhãn đúng hết. Giờ nghe từng lời!', 'The labels are right. Now listen to each line!'),
    rounds: [
      { said: V('Đúng! Đợi mà không giục là 耐心. Thêm lượt nữa.', 'Right! Waiting without hurrying is 耐心. Once more.'), stands: [
        { hz: '态度', under: thing('tlattitude', .9), no: V('Cách làm việc nghiêm túc: 态度 đúng rồi.', 'A serious way of working: 态度 is right.'), words: ['态度'] },
        { hz: '粗心', under: thing('tlpatient', .9), lies: true, truth: '耐心', words: ['粗心', '耐心'] },
        { hz: '友好', under: thing('tlfriendly', .9), no: V('Chào khách đến chơi: 友好 đúng rồi.', 'Greeting a visitor: 友好 is right.'), words: ['友好'] },
      ] },
      { said: V('Đúng! Sợi chỉ nối hai bờ là 友情. Lượt cuối.', 'Right! The thread across the river is 友情. Last one.'), stands: [
        { hz: '耐心', under: thing('tlpatient', .9), no: V('Đồng hồ chạy mà vẫn đợi: 耐心 đúng rồi.', 'The clock runs and the teacher waits: 耐心 is right.'), words: ['耐心'] },
        { hz: '重点', under: thing('tlfriend', .9), lies: true, truth: '友情', words: ['重点', '友情'] },
        { hz: '态度', under: thing('tlattitude', .9), no: V('Đánh dấu từng việc: 态度 đúng rồi.', 'Ticking every job: 态度 is right.'), words: ['态度'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '友情', under: thing('tlfriend', .9), no: V('Hai bờ một tình: 友情 đúng rồi.', 'Two banks, one bond: 友情 is right.'), words: ['友情'] },
        { hz: '工资', under: thing('tlfriendly', .9), lies: true, truth: '友好', words: ['工资', '友好'] },
        { hz: '耐心', under: thing('tlpatient', .9), no: V('Kiên nhẫn đợi: 耐心 đúng rồi.', 'Waiting patiently: 耐心 is right.'), words: ['耐心'] },
      ] },
    ],
  })),
  rv_s94b_hear1: well(heard(POST, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s94b_ink1', name: () => POST, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà đưa thư đọc nửa lá thư của mình. Nghe rồi tới đúng hình!', 'The old postwoman reads her half of the letter. Listen, and go to the right picture!'),
    after: V('Nửa lá thư nói về một người bạn rất tốt.', 'Her half speaks of a very good friend.'),
  }))),
  rv_s94b_ink1: well(mend({
    who: 'tripitaka', words: ['耐心', '态度', '友好', '友情'], trace: true, hide: true, next: 'rv_s94b_teach2',
    get only() { return { 耐: PARTS.耐, 态: PARTS.态, 情: PARTS.情 }; },
    holes: [
      { hz: '耐心', at: 0, caption: V('kiên nhẫn', 'patience'), line: '耐心' },
      { hz: '态度', at: 0, caption: V('thái độ', 'attitude'), line: '态度' },
      { hz: '友好', at: 0, caption: V('thân thiện', 'friendly'), line: '友好' },
      { hz: '友情', at: 1, caption: V('tình bạn', 'friendship'), line: '友情' },
    ],
    say: i => [V('Nước giếng làm nhòe thư! “KIÊN NHẪN”: chữ đầu, 耐.', 'Well water has smudged the letter! “PATIENCE”: the first character, 耐.'), V('“THÁI ĐỘ”: chữ đầu, 态.', '“ATTITUDE”: the first character, 态.'), V('“THÂN THIỆN”: chữ đầu, 友.', '“FRIENDLY”: the first character, 友.'), V('“TÌNH BẠN”: chữ cuối, 情.', '“FRIENDSHIP”: the last character, 情.')][i],
    after: V('Nét chữ hiện lại rồi. Còn nửa kia.', 'The writing shows again. The other half is left.'),
  })),
  rv_s94b_teach2: well(teach({
    who: 'tripitaka', next: 'rv_s94b_read',
    list: [
      { ch: '谊', word: '友谊', only: PARTS.谊, say: V('讠 có sẵn. Viết 宜 bên phải: 谊. 友 + 谊: TÌNH HỮU NGHỊ!', '讠 is there. Write 宜 on the right: 谊. 友 + 谊: FRIENDSHIP!'), does: alone('tltreasure') },
      { ch: '熟', word: '熟', only: PARTS.熟, say: V('孰 có sẵn. Viết 灬 lửa bên dưới: 熟, chín, thân quen!', '孰 is there. Write 灬, fire, under it: 熟, ripe, and well known!'), does: alone('tlclose') },
      { ch: '悉', word: '熟悉', only: PARTS.悉, say: V('釆 có sẵn. Viết 心 bên dưới: 悉. 熟 + 悉: QUEN THUỘC!', '釆 is there. Write 心 under it: 悉. 熟 + 悉: to be FAMILIAR with!'), does: alone('tlstrange') },
    ],
    after: V('熟 là thân với người, 熟悉 là quen cả người lẫn nơi chốn.', '熟 is being close to someone, 熟悉 is knowing a person or a place well.'),
  })),
  rv_s94b_read: well(readTo({
    who: 'sandy', name: V('Nửa lá thư bên kia', 'The other half of the letter'), label: GO, button: HERE, words: ['友谊', '熟', '熟悉'], row: YEARS, next: 'rv_s94b_hear2',
    say: V('Ba dòng trong nửa thư kia. Đọc từng dòng: nó kể về hình nào?', 'Three lines in the other half. Read each one: which picture does it tell of?'),
    after: V('Dòng nào hình nấy!', 'Every line has its picture!'),
    notices: [
      { line: 'rv_s94_treasure', words: ['友谊'], need: 'treasure', meant: LINE_B.treasure, said: V('Đúng: quý như ngọc! Dòng tiếp theo.', 'Right: as precious as a gem! Next line.') },
      { line: 'rv_s94_close', words: ['熟'], need: 'close', meant: LINE_B.close, said: V('Đúng: bao năm thì thân! Còn một dòng.', 'Right: years make them close! One left.') },
      { line: 'rv_s94_strange', words: ['熟悉'], need: 'strange', meant: LINE_B.strange, said: V('', '') },
    ],
  })),
  rv_s94b_hear2: well(heard(RADIO, hearFour({
    row: YEARS, calls: YEAR_CALLS, next: 'rv_s94b_say', name: () => RADIO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Chú phát thanh đọc nửa thư kia thành tiếng. Nghe rồi tới đúng hình!', 'The radio host reads the other half aloud. Listen, and go to the right picture!'),
    after: V('Hai nửa thư cùng nói về tình bạn.', 'Both halves speak of friendship.'),
  }))),
  rv_s94b_say: well(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['对', '很', '友好', '和', '熟', '请', '耐心', '一点儿'], whole: true, next: 'rv_s94b_reply',
    after: V('Người hỏi đều có câu trả lời.', 'Every question has its answer.'), rounds: ASKS_B,
  }))),
  rv_s94b_reply: well(boards({
    line: 'rv_s94_again', next: 'rv_s94b_ink2', who: 'villager', name: () => POST, label: V('Câu nào kiên nhẫn?', 'Which reply is patient?'), button: V('Trả lời thế này', 'Answer like this'), said: 'rv_s94_slowly', won: 'tlreplyslow',
    say: V('Bà đưa thư hơi nặng tai: nói lại được không? Câu đáp nào kiên nhẫn?', 'The old postwoman is hard of hearing: could you say it again? Which reply is patient?'),
    after: V('Trả lời kiên nhẫn: nói chậm lại, chứ không gắt.', 'A patient reply says it slowly and does not snap.'),
    list: [
      { id: 'cross', strip: 'tlreplycross', no: V('“我说过了！” (tôi nói rồi!) Bà cụp tai xuống. Câu này gắt quá!', '“我说过了！” (I told you!) Her face falls. That one snaps!') },
      { id: 'slow', strip: 'tlreplyslow' },
      { id: 'off', strip: 'tlreplyoff', no: V('“Hôm nay trời nóng”? Bà hỏi nói lại, chứ không hỏi thời tiết!', '“It is hot today”? She asked to hear it again, not about the weather!') },
    ],
  })),
  rv_s94b_ink2: well(mend({
    who: 'tripitaka', words: ['耐心', '友谊', '熟', '熟悉'], hide: true, next: 'rv_s94b_pig',
    get only() { return { 耐: PARTS.耐, 谊: PARTS.谊, 熟: PARTS.熟, 悉: PARTS.悉 }; },
    holes: [
      { hz: '耐心', at: 0, caption: V('kiên nhẫn', 'patience'), line: '耐心' },
      { hz: '友谊', at: 1, caption: V('tình hữu nghị', 'friendship'), line: '友谊' },
      { hz: '熟', at: 0, caption: V('thân quen', 'close'), line: '熟' },
      { hz: '熟悉', at: 1, caption: V('quen thuộc', 'familiar'), line: '熟悉' },
    ],
    say: i => [V('Chép thư từ trí nhớ! “KIÊN NHẪN”: chữ đầu, 耐.', 'Copy the letter from memory! “PATIENCE”: the first character, 耐.'), V('“TÌNH HỮU NGHỊ”: chữ cuối, 谊.', '“FRIENDSHIP”: the last character, 谊.'), V('“THÂN QUEN”: 熟.', '“CLOSE”: 熟.'), V('“QUEN THUỘC”: chữ cuối, 悉.', '“FAMILIAR”: the last character, 悉.')][i],
    after: V('Chép xong. Giờ xem hình nào của ai!', 'Copied. Now see which picture is whose!'),
  })),
  rv_s94b_pig: well(readable(lies({
    words: ['友好', '耐心', '熟', '友谊'], next: 'rv_s94b_envelope',
    say: V('Bát Giới đọc thư hộ. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads the letter for them. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới hỏi trong thư có chỗ nào nói tới bánh không. Không.', 'Pigsy asks whether the letter says anything about cake. It does not.'),
    rounds: [
      { line: lineOf('rv_s94_friendly'), honest: false, words: ['友好'], no: V('Đây là hai người ở hai bờ sông, đâu phải khách đến chơi phố!', 'Those are two people across a river, and no visitor in a town!'), scene: () => show('tlfriend', 1.4, .1, .95) },
      { line: lineOf('rv_s94_patient'), honest: true, words: ['耐心'], no: V('Cô giáo đợi mãi vẫn cười: 老师非常有耐心 đúng!', 'The teacher waits and still smiles: 老师非常有耐心 is true!'), scene: () => show('tlpatient', 1.4, .1, .95) },
      { line: lineOf('rv_s94_close'), honest: true, words: ['熟'], no: V('Hai người bạn già, bao nhiêu năm: 很熟了 đúng!', 'Two old friends and many years: 很熟了 is true!'), scene: () => show('tlclose', 1.4, .1, .95) },
      { line: lineOf('rv_s94_treasure'), honest: false, words: ['友谊'], no: V('Người lạ cầm bản đồ một mình, chẳng có viên ngọc nào!', 'A stranger alone with a map, and no gem anywhere!'), scene: () => show('tlstrange', 1.4, .1, .95) },
    ],
  }))),
  rv_s94b_envelope: well(boards({
    line: 'rv_s94_place', next: 'rv_s94b_end', who: 'villager', name: () => POST, label: V('Nửa phong bì nào khớp?', 'Which half of the envelope fits?'), button: V('Ghép nửa này', 'Join this half'), said: 'rv_s94_joined', won: 'tljoined',
    say: V('Nửa thư tả một nơi quen. Nửa phong bì nào vẽ đúng nơi ấy?', 'The letter describes a familiar place. Which half of the envelope shows it?'),
    after: V('Nơi quen thuộc: cái giếng và cây to. Phong bì khép lại.', 'The familiar place: the well and the big tree. The envelope closes.'),
    list: [
      { id: 'city', strip: 'tlcity', gag: 'tlhat', no: V('Phố xá đông đúc? Phong bì gập phắt thành cái mũ! Thư nói về cái giếng và cây to.', 'A busy city? The envelope folds itself into a hat! The letter speaks of the well and a big tree.') },
      { id: 'well', strip: 'tlwell' },
      { id: 'sea', strip: 'tlsea', gag: 'tlhat', no: V('Biển xanh? Lại thêm một cái mũ giấy. Hai người chưa hề ngồi bên biển.', 'The sea? Another paper hat. The two never sat by the sea.') },
    ],
  })),
  rv_s94b_end: well({
    who: 'wukong', read: true, apart: true, next: 'rv_s94c_intro', watch: () => ROOM, card: () => wonCard(ENDS_B, g),
    enter: () => { show('tljoined', -2.6, -3, .95); post(.2, -2.6, { r: .1, mood: 'cheer' }); radio(2.6, -2.8, { r: -.4 }); place(4.9, .6); tomorrow(...ENDS_B); sfx.win(); later(.6, () => say(lineOf('rv_s94_joined'))); },
    say: V('两个一半合在一起了: hai nửa phong bì đã khép. Nghỉ ở đây hay đi tiếp?', '两个一半合在一起了: the two halves are joined. Rest here, or go on?'),
  }),
};

// ---- Chapter 94C: Both directions ---------------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  mutual: one(0, 'tlmutual', 'Hai người bạn, mũi tên đi cả hai chiều: 好朋友互相帮助.', 'Two friends with arrows going both ways: 好朋友互相帮助.', .9),
  classmate: one(1, 'tlclassmate', 'Hai bạn cùng lớp Một, sách trao qua lại: 同学相互帮助.', 'Two from Class One who trade books: 同学相互帮助.', .9),
  spare: spare(2),
  other: one(3, 'tlother', 'Tờ hợp đồng đã đi sang phía bên kia: 发给对方了.', 'The contract has gone to the other side: 发给对方了.', .9),
};
const LINE_C = {
  mutual: V('好朋友应该互相帮助: bạn tốt giúp đỡ LẪN NHAU.', '好朋友应该互相帮助: good friends help EACH OTHER.'),
  classmate: V('同学之间应该相互帮助: bạn học giúp đỡ LẪN NHAU.', '同学之间应该相互帮助: classmates help ONE ANOTHER.'),
  other: V('我们已经把合同发给对方了: đã gửi cho BÊN KIA.', '我们已经把合同发给对方了: sent to the OTHER SIDE.'),
  mood: V('今天考试考得不错，我心情特别好: TÂM TRẠNG rất vui.', '今天考试考得不错，我心情特别好: in a very good MOOD.'),
  inner: V('他虽然没说，但内心很高兴: TRONG LÒNG rất vui.', '他虽然没说，但内心很高兴: happy INSIDE.'),
  feel: V('他们俩认识很多年了，感情很好: TÌNH CẢM rất tốt.', '他们俩认识很多年了，感情很好: a warm RELATIONSHIP.'),
};
const CALLS_C: Call[] = [
  { need: 'other', words: ['对方'], short: 'rv_s94_other', full: 'rv_s94_other_not', meant: LINE_C.other },
  { need: 'classmate', words: ['相互'], short: 'rv_s94_classmate', full: 'rv_s94_classmate_not', meant: LINE_C.classmate },
  { need: 'mutual', words: ['互相'], short: 'rv_s94_mutual', full: 'rv_s94_mutual_not', meant: LINE_C.mutual },
];
const HEARTS: Row = {
  mood: one(0, 'tlmood', 'Bài thi điểm cao, mặt tươi rói: 心情特别好.', 'A good mark and a beaming face: 心情特别好.', .9),
  inner: one(1, 'tlinner', 'Mặt không đổi mà trong lòng sáng rực: 内心很高兴.', 'A still face with a glow inside: 内心很高兴.', .9),
  spare: spare(2),
  feel: one(3, 'tlfeel', 'Hai người tóc bạc, một trái tim chung: 感情很好.', 'Two grey heads and one heart between them: 感情很好.', .9),
};
const HEART_CALLS: Call[] = [
  { need: 'inner', words: ['内心'], short: 'rv_s94_inner', full: 'rv_s94_inner_not', meant: LINE_C.inner },
  { need: 'feel', words: ['感情'], short: 'rv_s94_feel', full: 'rv_s94_feel_not', meant: LINE_C.feel },
  { need: 'mood', words: ['心情'], short: 'rv_s94_mood', full: 'rv_s94_mood_not', meant: LINE_C.mood },
];

let turnC = 0;
const askC = (): void => { post(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show('tlletter', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['tlboth', 'tlother', 'tlinner']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
/** 相互 is as right as 互相: a wrong order with either is told by its first other wrong word. */
const mutual = (got: string[]): string[] => got.map(w => w === '相互' ? '互相' : w);
const ASKS_C: Errand[] = [
  { slots: [['我们', '一个人'], ['互相', '相互', '从来不'], ['写信', '睡觉']], want: ['我们', '互相', '写信'], about: ['我们', '互相', '写'], same: { 相互: '互相' }, line: lineOf('rv_s94_ask_write'), does: actC,
    say: V('Kể hai người từng làm gì. Nói: CHÚNG TÔI VIẾT THƯ CHO NHAU.', 'Tell what the two used to do. Say: WE WRITE TO EACH OTHER.'), said: V('Đúng! 互相 hay 相互 đều được. Câu tiếp theo.', 'Right! 互相 and 相互 are both fine. Next.'),
    gag: got => told(got.join(''), `${{ 我们: 'Chúng tôi', 一个人: 'Một người' }[got[0]]} ${{ 互相: 'viết cho nhau', 相互: 'viết cho nhau', 从来不: 'chẳng bao giờ' }[got[1]]} ${{ 写信: 'viết thư', 睡觉: 'ngủ' }[got[2]]}.`, `${{ 我们: 'We', 一个人: 'One person' }[got[0]]} ${{ 互相: 'each other', 相互: 'each other', 从来不: 'never' }[got[1]]} ${{ 写信: 'write letters', 睡觉: 'sleep' }[got[2]]}.`, [
      V('Một người thì sao viết CHO NHAU? CHÚNG TÔI là 我们.', 'How can one person write to EACH OTHER? WE is 我们.'), V('“Chẳng bao giờ” viết thư: hai lá thư nằm yên. LẪN NHAU là 互相.', '“Never” write: two letters lie still. EACH OTHER is 互相.'), V('Hai người đắp chăn ngủ luôn. VIẾT THƯ là 写信.', 'The two nod off instead. TO WRITE is 写信.')], mutual(got), ['我们', '互相', '写信']) },
  { slots: [['请把信', '请把鱼'], ['交给', '扔给'], ['对方', '小猫']], want: ['请把信', '交给', '对方'], about: ['信', '交', '对方'], line: lineOf('rv_s94_ask_hand'), does: actC,
    say: V('Lá thư phải tới người kia, không để trong ngăn. Nói: XIN ĐƯA THƯ CHO BÊN KIA.', 'The letter must reach the other one, not sit in a drawer. Say: PLEASE HAND THE LETTER TO THE OTHER PERSON.'), said: V('Đúng! Thư tới tay đối phương. Câu cuối.', 'Right! The letter reaches the other side. The last one.'),
    gag: got => told(got.join(''), `${{ 请把信: 'Xin đem lá thư', 请把鱼: 'Xin đem con cá' }[got[0]]} ${{ 交给: 'đưa cho', 扔给: 'ném cho' }[got[1]]} ${{ 对方: 'bên kia', 小猫: 'con mèo' }[got[2]]}.`, `Please ${{ 交给: 'hand', 扔给: 'throw' }[got[1]]} ${{ 请把信: 'the letter', 请把鱼: 'the fish' }[got[0]]} to ${{ 对方: 'the other person', 小猫: 'the kitten' }[got[2]]}.`, [
      V('Con cá được trao tận tay, ướt nhẹp. LÁ THƯ là 信.', 'A fish is handed over, dripping. The LETTER is 信.'), V('Lá thư bay vèo qua đầu, rơi xuống sông. ĐƯA là 交.', 'The letter sails overhead into the river. To HAND OVER is 交.'), V('Con mèo nhai góc thư. BÊN KIA là 对方.', 'The kitten chews the corner. The OTHER SIDE is 对方.')], got, ['请把信', '交给', '对方']) },
  { slots: [['那时', '明天'], ['她的心情', '猫的帽子'], ['很不好', '很好吃']], want: ['那时', '她的心情', '很不好'], about: ['那', '心情', '好'], line: lineOf('rv_s94_ask_sad'), does: actC,
    say: V('Kể lại cảm giác hôm ấy. Nói: LÚC ĐÓ TÂM TRẠNG CÔ ẤY RẤT TỆ.', 'Tell how it felt that day. Say: AT THAT TIME SHE WAS IN VERY LOW SPIRITS.'),
    gag: got => told(got.join(''), `${{ 那时: 'Lúc đó', 明天: 'Ngày mai' }[got[0]]} ${{ 她的心情: 'tâm trạng cô ấy', 猫的帽子: 'mũ của mèo' }[got[1]]} ${{ 很不好: 'rất tệ', 很好吃: 'rất ngon' }[got[2]]}.`, `${{ 那时: 'At that time', 明天: 'Tomorrow' }[got[0]]} ${{ 她的心情: 'her mood', 猫的帽子: 'the cat’s hat' }[got[1]]} ${{ 很不好: 'was very bad', 很好吃: 'was delicious' }[got[2]]}.`, [
      V('Chuyện hôm ấy sao lại là ngày mai? LÚC ĐÓ là 那时.', 'How can that day be tomorrow? AT THAT TIME is 那时.'), V('Con mèo đội mũ đi qua, chẳng ai buồn nữa. TÂM TRẠNG là 心情.', 'A cat in a hat walks by and nobody is sad any more. MOOD is 心情.'), V('Bát Giới đòi ăn tâm trạng. TỆ là 不好.', 'Pigsy wants to eat the mood. BAD is 不好.')], got, ['那时', '她的心情', '很不好']) },
];

/** The last lines of the story with a word gone: either adverb of “each other” fits the first. */
const BLANKS: Scene[] = [
  { strip: 'tlmutual', start: '好朋友应该□帮助。', want: '互相', also: ['相互'], signs: ['互相', '对方', '相互'], line: 'rv_s94_mutual', words: ['互相'], about: V('Mũi tên đi cả hai chiều.', 'The arrows go both ways.'), said: V('Đúng: 互相 hay 相互 đều được. Tờ tiếp theo.', 'Right: 互相 and 相互 both fit. Next slip.'),
    oops: { 对方: ['tlother', V('对方 là người ở phía bên kia, không nói được “bạn tốt nên đối phương giúp”: 互相 hoặc 相互!', '对方 means the other person, not “each other”: 互相 or 相互!')] } },
  { strip: 'tlother', start: '我们已经把合同发给□了。', want: '对方', signs: ['内心', '对方', '互相'], line: 'rv_s94_other', words: ['对方'], about: V('Tờ hợp đồng đã đi sang phía bên kia.', 'The contract has gone across to the other side.'), said: V('Đúng: gửi cho 对方. Tờ cuối.', 'Right: sent to 对方. Last slip.'),
    oops: { 内心: ['tlinner', V('“发给内心” là gửi vào trong lòng ai à? Phải là 对方!', '“发给内心” would post it into someone’s heart! It is 对方!')], 互相: ['tlmutual', V('互相 là một trạng từ, không đứng sau 发给: 对方!', '互相 is an adverb and cannot follow 发给: 对方!')] } },
  { strip: 'tlmood', start: '今天考试考得不错，我□特别好。', want: '心情', signs: ['感情', '心情', '性别'], line: 'rv_s94_mood', words: ['心情'], about: V('Điểm cao, mặt tươi như hoa.', 'A high mark and a beaming face.'), said: V('', ''),
    oops: { 感情: ['tlfeel', V('感情 là tình cảm giữa người với người. Vui vẻ sau kỳ thi là 心情!', '感情 is the feeling between people. How you feel after an exam is 心情!')], 性别: ['tlgender', V('性别 là giới tính, thi xong đâu đổi được! Tâm trạng là 心情.', '性别 is gender, and an exam does not change it! The mood is 心情.')] } },
];

const THREE: Record<string, Step> = {
  rv_s94c_intro: east(halves(tell({
    who: 'villager', name: () => RADIO, line: () => 'rv_s94_write', next: 'rv_s94c_teach1', watch: ROOM,
    enter: () => { fresh(); show('tloneway', -2.6, -3, .95); radio(.2, -2.6, { r: -.2, mood: 'wave' }); post(2.6, -2.8, { r: -.4 }); place(4.9, .7); },
    text: () => V('Hai người ở hai đầu. Thư đi một chiều thì chưa phải trao đổi: phải nhìn cả hai phía.', 'The two sit at two ends. A letter that goes only one way is no exchange yet: look at both sides.'),
  }))),
  rv_s94c_teach1: east(teach({
    who: 'sandy', next: 'rv_s94c_signs',
    list: [
      { ch: '互', word: '互相', say: V('互: hai cái móc ngoắc vào nhau. 互 + 相: LẪN NHAU!', '互 is two hooks caught in each other. 互 + 相: EACH OTHER!'), does: alone('tlmutual') },
      { ch: '相', word: '相互', only: PARTS.相, say: V('木 có sẵn. Viết 目 bên phải: 相. 相 + 互: LẪN NHAU, đảo lại!', '木 is there. Write 目 on the right: 相. 相 + 互: the same two, turned round!'), does: alone('tlclassmate') },
      { ch: '对', word: '对方', only: PARTS.对, say: V('又 có sẵn. Viết 寸 bên phải: 对. 对 + 方 phía: BÊN KIA!', '又 is there. Write 寸 on the right: 对. 对 + 方, a side: the OTHER SIDE!'), does: alone('tlother') },
    ],
    after: V('互相 và 相互 là cả hai chiều, 对方 là người ở đầu kia.', '互相 and 相互 go both ways, 对方 is whoever is at the other end.'),
  })),
  rv_s94c_signs: east(impostor({
    who: 'sandy', words: ['互相', '相互', '对方', '工资', '粗心', '重点'], next: 'rv_s94c_hear1',
    say: V('Mấy tấm biển trên bến bị đổi chỗ, mỗi lượt một tấm sai. Cái nào?', 'The signs on the quay have been moved, one wrong each time. Which one?'),
    after: V('Biển đúng hết. Giờ nghe từng câu!', 'The signs are right. Now hear each line!'),
    rounds: [
      { said: V('Đúng! Hai chiều là 互相. Thêm lượt nữa.', 'Right! Both ways is 互相. Once more.'), stands: [
        { hz: '相互', under: thing('tlclassmate', .9), no: V('Bạn học trao qua lại: 相互 đúng rồi.', 'Classmates giving and taking: 相互 is right.'), words: ['相互'] },
        { hz: '粗心', under: thing('tlmutual', .9), lies: true, truth: '互相', words: ['粗心', '互相'] },
        { hz: '对方', under: thing('tlother', .9), no: V('Người ở phía bên kia: 对方 đúng rồi.', 'The one across: 对方 is right.'), words: ['对方'] },
      ] },
      { said: V('Đúng! Người ở đầu kia là 对方. Lượt cuối.', 'Right! The one at the other end is 对方. Last one.'), stands: [
        { hz: '互相', under: thing('tlmutual', .9), no: V('Hai bên giúp nhau: 互相 đúng rồi.', 'Both help: 互相 is right.'), words: ['互相'] },
        { hz: '重点', under: thing('tlother', .9), lies: true, truth: '对方', words: ['重点', '对方'] },
        { hz: '相互', under: thing('tlclassmate', .9), no: V('Lớp học trao đổi: 相互 đúng rồi.', 'Classmates trading: 相互 is right.'), words: ['相互'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '对方', under: thing('tlother', .9), no: V('Phía bên kia: 对方 đúng rồi.', 'The other side: 对方 is right.'), words: ['对方'] },
        { hz: '工资', under: thing('tlclassmate', .9), lies: true, truth: '相互', words: ['工资', '相互'] },
        { hz: '互相', under: thing('tlmutual', .9), no: V('Mũi tên hai chiều: 互相 đúng rồi.', 'Arrows both ways: 互相 is right.'), words: ['互相'] },
      ] },
    ],
  })),
  rv_s94c_hear1: east(heard(RADIO, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s94c_ink1', name: () => RADIO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Chú phát thanh đọc mấy câu. Nghe rồi tới đúng hình!', 'The radio host reads some lines. Listen, and go to the right picture!'),
    after: V('Ai giúp ai, gửi cho ai: rõ cả.', 'Who helps whom and who it went to: all clear.'),
  }))),
  rv_s94c_ink1: east(mend({
    who: 'tripitaka', words: ['互相', '相互', '对方'], trace: true, hide: true, next: 'rv_s94c_teach2',
    get only() { return { 相: PARTS.相, 对: PARTS.对 }; },
    holes: [
      { hz: '互相', at: 0, caption: V('lẫn nhau', 'each other'), line: '互相' },
      { hz: '相互', at: 0, caption: V('lẫn nhau', 'one another'), line: '相互' },
      { hz: '对方', at: 0, caption: V('bên kia', 'the other side'), line: '对方' },
    ],
    say: i => [V('Biển ở bến bị mờ! “LẪN NHAU”: chữ đầu, 互.', 'The signs on the quay have faded! “EACH OTHER”: the first character, 互.'), V('Đảo lại vẫn là LẪN NHAU: chữ đầu, 相.', 'Turned round it is still EACH OTHER: the first character, 相.'), V('“BÊN KIA”: chữ đầu, 对.', '“THE OTHER SIDE”: the first character, 对.')][i],
    after: V('Biển rõ rồi. Còn chuyện trong lòng.', 'The signs are clear. What is felt inside is left.'),
  })),
  rv_s94c_teach2: east(teach({
    who: 'tripitaka', next: 'rv_s94c_read',
    list: [
      { ch: '情', word: '心情', only: PARTS.情, say: V('忄 có sẵn. Viết 青 bên phải: 情. 心 + 情: TÂM TRẠNG!', '忄 is there. Write 青 on the right: 情. 心 + 情: a MOOD!'), does: alone('tlmood') },
      { ch: '内', word: '内心', say: V('内: bên trong. 内 + 心: TRONG LÒNG!', '内 is inside. 内 + 心: the HEART within!'), does: alone('tlinner') },
      { ch: '感', word: '感情', only: PARTS.感, say: V('咸 có sẵn. Viết 心 bên dưới: 感. 感 + 情: TÌNH CẢM!', '咸 is there. Write 心 under it: 感. 感 + 情: FEELING, affection!'), does: alone('tlfeel') },
    ],
    after: V('心情 là tâm trạng lúc này, 内心 là trong lòng, 感情 là tình cảm giữa người với người.', '心情 is the mood of the moment, 内心 is what is inside, 感情 is the feeling between people.'),
  })),
  rv_s94c_read: east(readTo({
    who: 'sandy', name: V('Mấy dòng sau lưng thư', 'Lines on the back of the letter'), label: GO, button: HERE, words: ['心情', '内心', '感情'], row: HEARTS, next: 'rv_s94c_hear2',
    say: V('Mấy dòng ghi ở mặt sau. Đọc từng dòng: nó kể về hình nào?', 'A few lines on the back. Read each one: which picture does it tell of?'),
    after: V('Dòng nào cũng kể một nỗi lòng.', 'Each line tells of a feeling.'),
    notices: [
      { line: 'rv_s94_mood', words: ['心情'], need: 'mood', meant: LINE_C.mood, said: V('Đúng: thi tốt nên vui! Dòng tiếp theo.', 'Right: a good exam and a good mood! Next line.') },
      { line: 'rv_s94_inner', words: ['内心'], need: 'inner', meant: LINE_C.inner, said: V('Đúng: không nói mà vui! Còn một dòng.', 'Right: glad without saying so! One left.') },
      { line: 'rv_s94_feel', words: ['感情'], need: 'feel', meant: LINE_C.feel, said: V('', '') },
    ],
  })),
  rv_s94c_hear2: east(heard(POST, hearFour({
    row: HEARTS, calls: HEART_CALLS, next: 'rv_s94c_say', name: () => POST, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà đưa thư đọc lại. Nghe rồi tới đúng hình!', 'The old postwoman reads them back. Listen, and go to the right picture!'),
    after: V('Nghe qua là hiểu nỗi lòng.', 'You heard each feeling.'),
  }))),
  rv_s94c_say: east(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['我们', '互相', '写', '信', '交', '对方', '那', '心情', '好'], whole: true, next: 'rv_s94c_mutual',
    after: V('Ba câu đều rõ. Giờ xem ai viết cho ai.', 'Three clear answers. Now who wrote to whom.'), rounds: ASKS_C,
  }))),
  rv_s94c_mutual: east(boards({
    line: 'rv_s94_write_both', next: 'rv_s94c_ink2', who: 'villager', name: () => POST, label: V('Hình nào là qua lại?', 'Which picture goes both ways?'), button: V('Chọn hình này', 'Choose this one'), said: 'rv_s94_twoways', won: 'tlboth',
    say: V('“他们互相写信”: họ viết cho nhau. Hình nào đúng?', '“他们互相写信”: they write to each other. Which picture is right?'),
    after: V('Một chiều chưa phải 互相: phải đủ hai chiều.', 'One way is not yet 互相: it takes both directions.'),
    list: [
      { id: 'oneway', strip: 'tloneway', no: V('Chỉ một mũi tên: người kia chẳng trả lời. Một chiều thì chưa phải 互相!', 'Only one arrow: the other never answers. One way is not 互相!') },
      { id: 'both', strip: 'tlboth' },
      { id: 'none', strip: 'tlnone', no: V('Thư nằm yên trong ngăn: chẳng ai viết cho ai cả.', 'The letters lie in their drawers: nobody writes to anybody.') },
    ],
  })),
  rv_s94c_ink2: east(mend({
    who: 'tripitaka', words: ['心情', '内心', '感情', '对方'], hide: true, next: 'rv_s94c_blank',
    get only() { return { 情: PARTS.情, 感: PARTS.感, 对: PARTS.对 }; },
    holes: [
      { hz: '心情', at: 1, caption: V('tâm trạng', 'mood'), line: '心情' },
      { hz: '内心', at: 0, caption: V('trong lòng', 'inner heart'), line: '内心' },
      { hz: '感情', at: 0, caption: V('tình cảm', 'affection'), line: '感情' },
      { hz: '对方', at: 0, caption: V('bên kia', 'the other side'), line: '对方' },
    ],
    say: i => [V('Chép từ trí nhớ! “TÂM TRẠNG”: chữ cuối, 情.', 'Write from memory! “MOOD”: the last character, 情.'), V('“TRONG LÒNG”: chữ đầu, 内.', '“INNER HEART”: the first character, 内.'), V('“TÌNH CẢM”: chữ đầu, 感.', '“AFFECTION”: the first character, 感.'), V('“BÊN KIA”: chữ đầu, 对.', '“THE OTHER SIDE”: the first character, 对.')][i],
    after: V('Chép xong. Còn mấy dòng thiếu chữ!', 'Copied. A few lines are missing a word!'),
  })),
  rv_s94c_blank: east(finishing(BLANKS, {
    who: 'sandy', name: () => V('Dòng thư bị mất chữ', 'Lines with a word missing'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['互相', '对方', '心情'], next: 'rv_s94c_pig', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Ba dòng đã đủ. Chỉ còn câu cuối.', 'Three lines are whole. Only the last one is left.'),
  })),
  rv_s94c_pig: east(readable(lies({
    words: ['相互', '内心', '心情', '感情'], next: 'rv_s94c_thought',
    say: V('Bát Giới đọc hộ mấy dòng. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads some lines out. If one fits its picture, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo nội tâm hắn muốn bánh bao. Ai cũng tin.', 'Pigsy says his inner heart wants a bun. Everybody believes him.'),
    rounds: [
      { line: lineOf('rv_s94_classmate'), honest: true, words: ['相互'], no: V('Hai bạn cùng lớp trao sách: 同学之间相互帮助 đúng!', 'Two classmates trade books: 同学之间相互帮助 is true!'), scene: () => show('tlclassmate', 1.4, .1, .95) },
      { line: lineOf('rv_s94_inner'), honest: true, words: ['内心'], no: V('Mặt không đổi mà trong lòng sáng: 内心很高兴 đúng!', 'A still face and a glow inside: 内心很高兴 is true!'), scene: () => show('tlinner', 1.4, .1, .95) },
      { line: lineOf('rv_s94_mood'), honest: false, words: ['心情'], no: V('Đây là tờ hợp đồng, chẳng có bài thi nào điểm cao!', 'That is a contract, and no exam with a high mark!'), scene: () => show('tlother', 1.4, .1, .95) },
      { line: lineOf('rv_s94_feel'), honest: false, words: ['感情'], no: V('Đây là hai bạn cùng lớp đổi sách, chưa phải đôi bạn già!', 'Those are two classmates with books, not two old friends!'), scene: () => show('tlclassmate', 1.4, .1, .95) },
    ],
  }))),
  rv_s94c_thought: well(halves(tell({
    who: 'villager', name: () => POST, line: () => 'rv_s94_thought', next: 'rv_s94c_end', watch: ROOM,
    enter: () => { fresh(); show('tlboth', -1.4, -2.6, 1.2); post(.8, -2.6, { r: -.3, mood: 'wave' }); radio(2.8, -2.7, { r: -.4 }); place(5.1, .8); },
    text: () => V('Hai người cùng nói một câu: 我们都以为对方收到了信。 Cả hai đều tưởng người kia đã nhận được thư.', 'The two say one sentence together: 我们都以为对方收到了信. Each thought the other had got the letter.'),
  }))),
  rv_s94c_end: well({
    who: 'wukong', read: true, apart: true, next: 'rv_s95a_intro', watch: () => ROOM, card: () => wonCard(ENDS_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s94a_intro') }],
    enter: () => { show('tlletter', -1.4, -2.6, 1.2); post(.8, -2.6, { r: .1, mood: 'sad' }); radio(2.8, -2.7, { r: -.3 }); place(5, .7); tomorrow(...ENDS_C); sfx.win(); later(.6, () => say(lineOf('rv_s94_end'))); },
    say: V('一个以为道歉被拒绝了: một người tưởng lời xin lỗi bị từ chối. Người kia chưa hề nhận được. Chơi lại, hay nghỉ ở đây?', '一个以为道歉被拒绝了: one thought the apology was refused. The other never got it. Play again, or rest?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s94a_intro'], [TWO, 'rv_s94b_intro'], [THREE, 'rv_s94c_intro']] as const) onMeadow(steps, from, V('Hai đầu lá thư', 'The two ends of a letter'));
