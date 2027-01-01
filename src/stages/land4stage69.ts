// Read that line again (design/stage-69-plan.md): Stage 69, the sixteenth of Land 4 (HSK 4).
// Chapter 69A reads the manual and finds what each device is for, chapter 69B rebuilds the instructions in order with the cook's menu, and chapter 69C writes one wrong line again and prints one clean sheet.
// 重 is chóng here, again, and its record is its own: zhòng, heavy, is another word (重:hsk4_0955).
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, paint, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
import { fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const MANUAL_A = ['技术', '科技', '说明书', '使用', '用来', '用于', '作用'];
export const MANUAL_B = ['其次', '首先', '接着', '顺序', '按', '按照', '道'];
export const MANUAL_C = ['错误', '重', '重新', '改', '说明', '效果'];

const PRINTER = V('Bác thợ in', 'The printer'), REPAIRER = V('Cô thợ sửa máy', 'The repairer');

/** In the print factory, late at night. */
const hall = (s: Step): Step => { const { enter } = s; return at('factory')(Object.assign(s, { enter: () => { hour(.12); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: typeof PRINTER, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const printer: Put = (x, z, more = {}) => put('printer', x, z, more), mender: Put = (x, z, more = {}) => put('courier', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the repairer is glad when it is right, and the press prints a polite slip or a bowl of soup when it is not. */
const acts = (turn: () => number, good: readonly Thing[], bad: Thing) => (right: boolean): void => {
  clearCloth(); if (right) mender(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'angry' });
  show(right ? good[turn()] : bad, 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');

// ---- Chapter 69A: What it does ------------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  phone: one(0, 'nxphone', 'Điện thoại cũ, rồi điện thoại mới xịn hơn: 手机的技术.', 'An old phone, then a much better one: 手机的技术.', .9),
  home: one(1, 'nxhome', 'Robot tự quét nhà, người nằm nghỉ: 科技让生活方便.', 'A robot sweeps while somebody rests: 科技让生活方便.', .9),
  book: one(2, 'nxbook', 'Đọc quyển 说明书 trước khi cắm điện.', 'Reading the 说明书 before plugging anything in.', .9),
  pc: one(3, 'nxpc', 'Máy tính mới, và một dấu hỏi to: 使用电脑.', 'A new computer, and a big question mark: 使用电脑.', .9),
};
const LINE_A = {
  phone: V('现在手机的技术越来越好了: CÔNG NGHỆ điện thoại ngày càng tốt.', '现在手机的技术越来越好了: phone TECHNOLOGY keeps getting better.'),
  home: V('现代科技让生活方便多了: KHOA HỌC KỸ THUẬT làm đời sống tiện hơn.', '现代科技让生活方便多了: SCIENCE and TECHNOLOGY make life easier.'),
  book: V('使用前请先仔细看看说明书: đọc SÁCH HƯỚNG DẪN trước.', '使用前请先仔细看看说明书: read the MANUAL first.'),
  pc: V('你学会怎么使用这台新电脑了吗: cách DÙNG máy tính mới.', '你学会怎么使用这台新电脑了吗: how to USE the new computer.'),
  note: V('这个小本子是用来记生词的: cuốn sổ DÙNG ĐỂ ghi từ mới.', '这个小本子是用来记生词的: a notebook USED FOR new words.'),
  data: V('这些数据将用于我们的学习研究: số liệu được DÙNG VÀO nghiên cứu.', '这些数据将用于我们的学习研究: figures that are USED IN a study.'),
  run: V('运动对身体健康有很大作用: vận động có TÁC DỤNG lớn.', '运动对身体健康有很大作用: exercise does a lot of GOOD.'),
};
const CALLS_A: Call[] = [
  { need: 'book', words: ['使用', '说明书'], short: 'rv_s69_book', full: 'rv_s69_book_not', meant: LINE_A.book },
  { need: 'phone', words: ['技术'], short: 'rv_s69_phone', full: 'rv_s69_phone_not', meant: LINE_A.phone },
  { need: 'pc', words: ['使用'], short: 'rv_s69_pc', full: 'rv_s69_pc_not', meant: LINE_A.pc },
  { need: 'home', words: ['科技'], short: 'rv_s69_home', full: 'rv_s69_home_not', meant: LINE_A.home },
];
const NOTES: Row = {
  data: one(0, 'nxdata', 'Biểu đồ số liệu đi vào một công trình nghiên cứu: 数据用于研究.', 'A chart of figures goes into a study: 数据用于研究.', .9),
  run: one(1, 'nxrun', 'Người chạy bộ, trái tim khỏe: 运动的作用.', 'A runner and a strong heart: 运动的作用.', .9),
  spare: spare(2),
  note: one(3, 'nxnote', 'Cuốn sổ ghi từ mới: 本子用来记生词.', 'A notebook full of new words: 本子用来记生词.', .9),
};
const NOTE_CALLS: Call[] = [
  { need: 'run', words: ['作用'], short: 'rv_s69_run', full: 'rv_s69_run_not', meant: LINE_A.run },
  { need: 'note', words: ['用来'], short: 'rv_s69_note', full: 'rv_s69_note_not', meant: LINE_A.note },
  { need: 'data', words: ['用于'], short: 'rv_s69_data', full: 'rv_s69_data_not', meant: LINE_A.data },
];

let turnA = 0;
const askA = (): void => { mender(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['nxhome', 'nxbook', 'nxnote'] as const)[turnA] ?? 'nxnote', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['nxhome', 'nxbook', 'nxnote'], 'nxsorry');
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['现代科技', '现代月饼'], ['让生活', '让老虎'], ['方便多了', '胖多了']], want: ['现代科技', '让生活', '方便多了'], about: ['科技', '生活', '多'], line: lineOf('rv_s69_ask_tech'), does: actA,
    say: V('Cô thợ sửa máy hỏi khoa học giúp gì. Nói: KHOA HỌC HIỆN ĐẠI LÀM ĐỜI SỐNG TIỆN HƠN NHIỀU.', 'The repairer asks what science is good for. Say: MODERN TECHNOLOGY MAKES LIFE MUCH EASIER.'), said: V('Cô ấy mở hộp đồ nghề: vậy thì làm gì trước khi sửa máy?', 'She opens her toolbox: and what comes before mending a machine?'),
    gag: got => told(got.join(''), `${{ 现代科技: 'Khoa học hiện đại', 现代月饼: 'Bánh trung thu hiện đại' }[got[0]]} ${{ 让生活: 'làm đời sống', 让老虎: 'làm con hổ' }[got[1]]} ${{ 方便多了: 'tiện hơn', 胖多了: 'béo hơn' }[got[2]]}.`, `Modern ${{ 现代科技: 'technology', 现代月饼: 'mooncakes' }[got[0]]} makes ${{ 让生活: 'life', 让老虎: 'the tiger' }[got[1]]} much ${{ 方便多了: 'easier', 胖多了: 'fatter' }[got[2]]}.`, [
      V('Bát Giới ôm bánh vào lòng: đúng là phát minh vĩ đại! KHOA HỌC KỸ THUẬT là 科技.', 'Pigsy hugs a mooncake: a great invention! SCIENCE and TECHNOLOGY is 科技.'), V('Con hổ nằm ườn ra, chẳng buồn gầm. ĐỜI SỐNG là 生活.', 'The tiger lies flat and cannot be bothered to roar. LIFE is 生活.'), V('Máy in ra một cái thắt lưng nới rộng. TIỆN là 方便.', 'The press prints a looser belt. EASY, handy is 方便.')], got, ['现代科技', '让生活', '方便多了']) },
  { slots: [['使用前', '睡觉后'], ['请先看', '请先吃'], ['说明书', '面包']], want: ['使用前', '请先看', '说明书'], about: ['使用', '看', '说明书'], line: lineOf('rv_s69_ask_read'), does: actA,
    say: V('Nhắc người vận hành tiếp theo: TRƯỚC KHI DÙNG, HÃY ĐỌC SÁCH HƯỚNG DẪN TRƯỚC.', 'Remind the next operator: BEFORE USE, PLEASE READ THE MANUAL FIRST.'), said: V('Cô thợ gật đầu. Còn cuốn sổ kia để làm gì?', 'The repairer nods. And what is that notebook for?'),
    gag: got => told(got.join(''), `${{ 使用前: 'Trước khi dùng', 睡觉后: 'Ngủ dậy' }[got[0]]}, hãy ${{ 请先看: 'đọc', 请先吃: 'ăn' }[got[1]]} ${{ 说明书: 'sách hướng dẫn', 面包: 'bánh mì' }[got[2]]}.`, `${{ 使用前: 'Before use', 睡觉后: 'After sleeping' }[got[0]]}, please ${{ 请先看: 'read', 请先吃: 'eat' }[got[1]]} the ${{ 说明书: 'manual', 面包: 'bread' }[got[2]]}.`, [
      V('Máy chạy tới sáng mà chưa ai đọc gì. TRƯỚC KHI DÙNG là 使用前.', 'The press runs all night and nobody has read a thing. BEFORE USE is 使用前.'), V('Cuốn sách bị cắn mất một góc. ĐỌC, XEM là 看.', 'A corner of the manual has been bitten off. To READ is 看.'), V('Bát Giới đồng ý ngay: đọc bánh mì bằng miệng! SÁCH HƯỚNG DẪN là 说明书.', 'Pigsy agrees at once: he reads bread with his mouth! The MANUAL is 说明书.')], got, ['使用前', '请先看', '说明书']) },
  { slots: [['这个本子', '这只猫'], ['是用来', '是跳来'], ['记生词的', '记老虎的']], want: ['这个本子', '是用来', '记生词的'], about: ['本子', '用来', '词'], line: lineOf('rv_s69_ask_note'), does: actA,
    say: V('Đưa cuốn sổ cho cô thợ: CUỐN SỔ NÀY DÙNG ĐỂ GHI TỪ MỚI.', 'Hand her the notebook: THIS NOTEBOOK IS FOR WRITING DOWN NEW WORDS.'),
    gag: got => told(got.join(''), `${{ 这个本子: 'Cuốn sổ này', 这只猫: 'Con mèo này' }[got[0]]} ${{ 是用来: 'dùng để', 是跳来: 'nhảy tới để' }[got[1]]} ghi ${{ 记生词的: 'từ mới', 记老虎的: 'con hổ' }[got[2]]}.`, `${{ 这个本子: 'This notebook', 这只猫: 'This cat' }[got[0]]} ${{ 是用来: 'is for', 是跳来: 'hops over to' }[got[1]]} writing down ${{ 记生词的: 'new words', 记老虎的: 'tigers' }[got[2]]}.`, [
      V('Con mèo từ chối: nó không cho ai viết lên lưng. CUỐN SỔ là 本子.', 'The cat refuses: nobody writes on its back. The NOTEBOOK is 本子.'), V('Cuốn sổ nhảy lò cò quanh xưởng. DÙNG ĐỂ là 用来.', 'The notebook hops around the works. USED FOR is 用来.'), V('Trang nào cũng đầy vằn vện. TỪ MỚI là 生词.', 'Every page is covered in stripes. NEW WORDS are 生词.')], got, ['这个本子', '是用来', '记生词的']) },
];

type Dev = 'ph' | 'wa' | 'ra' | 'ca';
const DEVICES: Spot<Dev>[] = [
  { k: 'ra', x: -4.2, open: 'nxqra', full: 'nxlra', is: V('Cái này: nghe nhạc và xem giờ.', 'This one: songs and the time.') },
  { k: 'ph', x: -1.4, open: 'nxqph', full: 'nxlph', is: V('Cái này: gọi điện và chụp ảnh.', 'This one: calls and photos.') },
  { k: 'ca', x: 1.4, open: 'nxqca', full: 'nxlca', is: V('Cái này: chụp ảnh và nghe nhạc.', 'This one: photos and songs.') },
  { k: 'wa', x: 4.2, open: 'nxqwa', full: 'nxlwa', is: V('Cái này: gọi điện và xem giờ.', 'This one: calls and the time.') },
];
const WANTED: Told<Dev>[] = [
  { need: 'ph', key: 'rv_s69_to_ph', words: ['用来'], meant: V('用来打电话，也用来拍照: GỌI ĐIỆN và CHỤP ẢNH.', '用来打电话，也用来拍照: CALLING and PHOTOS.'), said: V('Đúng: gọi và chụp! Món tiếp theo.', 'Right: calls and photos! The next one.') },
  { need: 'wa', key: 'rv_s69_to_wa', words: ['用来'], meant: V('用来打电话，也用来看时间: GỌI ĐIỆN và XEM GIỜ.', '用来打电话，也用来看时间: CALLING and THE TIME.'), said: V('Đúng: gọi và xem giờ! Còn hai món.', 'Right: calls and the time! Two to go.') },
  { need: 'ra', key: 'rv_s69_to_ra', words: ['用来'], meant: V('用来听歌，也用来看时间: NGHE NHẠC và XEM GIỜ.', '用来听歌，也用来看时间: SONGS and THE TIME.'), said: V('Đúng: nghe nhạc và xem giờ! Món cuối.', 'Right: songs and the time! The last one.') },
  { need: 'ca', key: 'rv_s69_to_ca', words: ['用来'], meant: V('用来拍照，也用来听歌: CHỤP ẢNH và NGHE NHẠC.', '用来拍照，也用来听歌: PHOTOS and SONGS.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s69a_intro: hall(halves(tell({
    who: 'villager', name: () => PRINTER, line: () => 'rv_s69_again', next: 'rv_s69a_teach1', watch: ROOM,
    enter: () => { fresh(); show('nxmanual', -2.6, -3.8, .95); printer(-.1, -2.6, { r: -.2 }); mender(1.8, -2.7, { r: -.4, mood: 'wave' }); place(4.9, .7); },
    text: () => V('Sau ca đêm, tờ giấy dặn vàng vẫn còn đó. Quyển sách hướng dẫn gấp đôi cứ nhét trang cuối của chính nó vào máy: sửa một lần lại đẻ ra một lần sửa! “请重写这一行。” Nhưng dòng nào?', 'After the night shift, the yellow note is still there. The folded manual keeps feeding its own last page to the press: every repair starts another! “请重写这一行。” But which line?'),
  }))),
  rv_s69a_teach1: hall(teach({
    who: 'sandy', next: 'rv_s69a_signs',
    list: [
      { ch: '技', word: '技术', only: PARTS.技, say: V('扌 bàn tay ở bên trái. Viết 支: 技, tay nghề. 技 + 术: KỸ THUẬT!', '扌, a hand, is on the left. Write 支: 技, a skill. 技 + 术: TECHNOLOGY!'), does: alone('nxphone') },
      { ch: '科', word: '科技', only: PARTS.科, say: V('禾 cây lúa ở bên trái. Viết 斗 cái đấu: 科, môn học. 科 + 技: KHOA HỌC KỸ THUẬT!', '禾, grain, is on the left. Write 斗, a measure: 科, a branch of study. 科 + 技: SCIENCE and TECHNOLOGY!'), does: alone('nxhome') },
      { ch: '说', word: '说明书', only: PARTS.说, say: V('讠 lời nói ở bên trái. Viết 兑: 说, nói. 说明 giải thích + 书 sách: SÁCH HƯỚNG DẪN!', '讠, speech, is on the left. Write 兑: 说, to say. 说明, to explain + 书, a book: a MANUAL!'), does: alone('nxbook') },
      { ch: '使', word: '使用', only: PARTS.使, say: V('亻 người ở bên trái. Viết 吏: 使, sai khiến, dùng. 使 + 用: SỬ DỤNG!', '亻, a person, is on the left. Write 吏: 使, to have somebody do. 使 + 用: to USE!'), does: alone('nxpc') },
    ],
    after: V('说明书 dạy cách 使用 cái 科技. Đọc trước, bấm sau!', 'The 说明书 teaches how to 使用 the 科技. Read first, press later!'),
  })),
  rv_s69a_signs: hall(impostor({
    who: 'sandy', words: ['技术', '科技', '说明书', '使用', '月饼', '葡萄', '零食'], next: 'rv_s69a_hear1',
    say: V('Sa Tăng dán nhãn lên từng hình trong sách, mà dán nhầm một tấm. Tấm nào?', 'Sandy labels the pictures in the manual, and gets one wrong. Which one?'),
    after: V('Nhãn đúng hết rồi. Giờ nghe bác thợ in!', 'The labels are right. Now listen to the printer!'),
    rounds: [
      { said: V('Đúng! Robot quét nhà là 科技. Thêm lượt nữa.', 'Right! A sweeping robot is 科技. Once more.'), stands: [
        { hz: '技术', under: thing('nxphone', .9), no: V('Điện thoại ngày càng xịn: 技术 đúng rồi.', 'A better and better phone: 技术 is right.'), words: ['技术'] },
        { hz: '月饼', under: thing('nxhome', .9), lies: true, truth: '科技', words: ['月饼', '科技'] },
        { hz: '说明书', under: thing('nxbook', .9), no: V('Quyển sách ghi 说明书: đúng rồi.', 'The book says 说明书: that is right.'), words: ['说明书'] },
      ] },
      { said: V('Đúng! Máy tính mới, chưa biết 使用. Lượt cuối.', 'Right! A new computer nobody can 使用 yet. Last one.'), stands: [
        { hz: '葡萄', under: thing('nxpc', .9), lies: true, truth: '使用', words: ['葡萄', '使用'] },
        { hz: '科技', under: thing('nxhome', .9), no: V('Nhà thông minh: 科技 đúng rồi.', 'A clever home: 科技 is right.'), words: ['科技'] },
        { hz: '技术', under: thing('nxphone', .9), no: V('Công nghệ điện thoại: 技术 đúng rồi.', 'Phone technology: 技术 is right.'), words: ['技术'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '说明书', under: thing('nxbook', .9), no: V('Đọc sách hướng dẫn: 说明书 đúng rồi.', 'Reading the manual: 说明书 is right.'), words: ['说明书'] },
        { hz: '使用', under: thing('nxpc', .9), no: V('Đang học cách dùng máy: 使用 đúng rồi.', 'Learning to work it: 使用 is right.'), words: ['使用'] },
        { hz: '零食', under: thing('nxphone', .9), lies: true, truth: '技术', words: ['零食', '技术'] },
      ] },
    ],
  })),
  rv_s69a_hear1: hall(heard(PRINTER, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s69a_ink1', name: () => PRINTER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác thợ in đọc từng trang sách hướng dẫn. Nghe rồi tới đúng hình!', 'The printer reads the manual aloud, page by page. Listen, and go to the right picture!'),
    after: V('Trang nào bạn cũng hiểu!', 'You followed every page!'),
  }))),
  rv_s69a_ink1: hall(mend({
    who: 'tripitaka', words: ['技术', '科技', '说明书', '使用'], trace: true, hide: true, next: 'rv_s69a_teach2',
    get only() { return { 技: PARTS.技, 科: PARTS.科, 说: PARTS.说, 使: PARTS.使 }; },
    holes: [
      { hz: '技术', at: 0, caption: V('kỹ thuật', 'technology'), line: '技术' },
      { hz: '科技', at: 0, caption: V('khoa học kỹ thuật', 'science and technology'), line: '科技' },
      { hz: '说明书', at: 0, caption: V('sách hướng dẫn', 'a manual'), line: '说明书' },
      { hz: '使用', at: 0, caption: V('sử dụng', 'to use'), line: '使用' },
    ],
    say: i => [V('Mực nhòe mất sách hướng dẫn! “KỸ THUẬT”: chữ đầu, 技.', 'The ink has smudged the manual! “TECHNOLOGY”: the first character, 技.'), V('“KHOA HỌC KỸ THUẬT”: chữ đầu, 科.', '“SCIENCE and TECHNOLOGY”: the first character, 科.'), V('“SÁCH HƯỚNG DẪN”: chữ đầu, 说.', '“A MANUAL”: the first character, 说.'), V('“SỬ DỤNG”: chữ đầu, 使.', '“To USE”: the first character, 使.')][i],
    after: V('Sách đọc lại được rồi. Giờ tới ba chữ nói “dùng để làm gì”!', 'The manual can be read again. Now three words for what a thing is used for!'),
  })),
  rv_s69a_teach2: hall(teach({
    who: 'tripitaka', next: 'rv_s69a_read',
    list: [
      { ch: '来', word: '用来', say: V('Cây lúa trĩu hạt đang tới: 来. 用 + 来: DÙNG ĐỂ làm gì đó!', 'A stalk of wheat arriving: 来. 用 + 来: USED FOR doing something!'), does: alone('nxnote') },
      { ch: '于', word: '用于', say: V('Hai nét ngang và một nét móc: 于, ở, vào. 用 + 于: DÙNG VÀO!', 'Two strokes across and a hook: 于, in, to. 用 + 于: USED IN!'), does: alone('nxdata') },
      { ch: '作', word: '作用', only: PARTS.作, say: V('亻 người ở bên trái. Viết 乍: 作, làm. 作 + 用: TÁC DỤNG!', '亻, a person, is on the left. Write 乍: 作, to make. 作 + 用: an EFFECT, a use!'), does: alone('nxrun') },
    ],
    after: V('用来 kể công việc, 用于 kể nơi dùng vào, 作用 là ích lợi của nó.', '用来 tells the job, 用于 tells where it goes, and 作用 is the good it does.'),
  })),
  rv_s69a_read: hall(readTo({
    who: 'sandy', name: V('Giấy kẹp trong sách', 'Slips tucked into the manual'), label: GO, button: HERE, words: ['用来', '用于', '作用'], row: NOTES, next: 'rv_s69a_hear2',
    say: V('Trong sách kẹp ba mẩu giấy. Đọc từng mẩu: nó nói về hình nào?', 'Three slips are tucked into the manual. Read each one: which picture is it about?'),
    after: V('Mẩu nào ra hình nấy!', 'Every slip has its picture!'),
    notices: [
      { line: 'rv_s69_note', words: ['用来'], need: 'note', meant: LINE_A.note, said: V('Đúng: cuốn sổ ghi từ mới! Mẩu tiếp theo.', 'Right: the notebook of new words! Next slip.') },
      { line: 'rv_s69_data', words: ['用于'], need: 'data', meant: LINE_A.data, said: V('Đúng: số liệu đi vào nghiên cứu! Còn một mẩu.', 'Right: the figures go into a study! One left.') },
      { line: 'rv_s69_run', words: ['作用'], need: 'run', meant: LINE_A.run, said: V('', '') },
    ],
  })),
  rv_s69a_hear2: hall(heard(REPAIRER, hearFour({
    row: NOTES, calls: NOTE_CALLS, next: 'rv_s69a_say', name: () => REPAIRER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô thợ sửa máy đọc lại mấy mẩu giấy. Nghe rồi tới đúng hình!', 'The repairer reads the slips back to you. Listen, and go to the right picture!'),
    after: V('Tai bạn thính hơn cả máy!', 'Your ears beat any machine!'),
  }))),
  rv_s69a_say: hall(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['科技', '生活', '多', '使用', '看', '说明书', '本子', '用来', '词'], whole: true, next: 'rv_s69a_ink2',
    after: V('Cô thợ đưa bạn cây bút: điền nốt trang hướng dẫn nhé!', 'The repairer hands you a pen: finish the page of instructions!'), rounds: ASKS_A,
  }))),
  rv_s69a_ink2: hall(mend({
    who: 'tripitaka', words: ['用来', '用于', '作用', '说明书'], hide: true, next: 'rv_s69a_devices',
    get only() { return { 作: PARTS.作, 说: PARTS.说 }; },
    holes: [
      { hz: '用来', at: 1, caption: V('dùng để', 'used for'), line: '用来' },
      { hz: '用于', at: 1, caption: V('dùng vào', 'used in'), line: '用于' },
      { hz: '作用', at: 0, caption: V('tác dụng', 'an effect'), line: '作用' },
      { hz: '说明书', at: 0, caption: V('sách hướng dẫn', 'a manual'), line: '说明书' },
    ],
    say: i => [V('Viết trang hướng dẫn từ trí nhớ! “DÙNG ĐỂ”: chữ cuối, 来.', 'Write the page from memory! “USED FOR”: the last character, 来.'), V('“DÙNG VÀO”: chữ cuối, 于.', '“USED IN”: the last character, 于.'), V('“TÁC DỤNG”: chữ đầu, 作.', '“An EFFECT”: the first character, 作.'), V('“SÁCH HƯỚNG DẪN”: chữ đầu, 说.', '“A MANUAL”: the first character, 说.')][i],
    after: V('Trang đủ rồi. Giờ tìm món đồ làm được cả hai việc!', 'The page is complete. Now find the thing that can do both jobs!'),
  })),
  rv_s69a_devices: hall(heard(REPAIRER, filling(DEVICES, WANTED, {
    label: V('Nghe rồi chọn món đồ', 'Listen and choose the device'), words: ['用来'], next: 'rv_s69a_pig', button: V('Món này', 'This one'), slip: 'nxsorry',
    say: V('Bốn món đồ, mỗi món hai công dụng. Nghe cả HAI việc nó được 用来 làm rồi hãy chọn!', 'Four devices with two uses each. Listen for BOTH things it is 用来, and then choose!'),
    oops: V('Máy nhả ra một tờ giấy lịch sự: “对不起！” Nghe lại nhé.', 'The press prints a very polite slip: “对不起！” Listen again.'), after: V('Món nào làm việc nấy, không lẫn!', 'Every device to its job, and no mix-up!'),
  }))),
  rv_s69a_pig: hall(readable(lies({
    words: ['技术', '说明书', '用来', '作用'], next: 'rv_s69a_end',
    say: V('Lượt hai: Bát Giới giảng sách hướng dẫn cho cả xưởng. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy lectures the whole works from the manual. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo cái nồi cũng là 科技. Không ai cãi nổi.', 'Pigsy says a cooking pot is 科技 too. Nobody can argue.'),
    rounds: [
      { line: lineOf('rv_s69_book'), honest: true, words: ['说明书'], no: V('Người đang đọc quyển 说明书: câu đó đúng!', 'Somebody is reading the 说明书: that is true!'), scene: () => show('nxbook', 1.4, .1, .95) },
      { line: lineOf('rv_s69_phone'), honest: false, words: ['技术'], no: V('Đây là robot quét nhà, đâu phải 手机的技术!', 'That is a sweeping robot, and not 手机的技术!'), scene: () => show('nxhome', 1.4, .1, .95) },
      { line: lineOf('rv_s69_note'), honest: false, words: ['用来'], no: V('Đây là người chạy bộ, đâu có cuốn sổ nào!', 'That is a runner. There is no notebook!'), scene: () => show('nxrun', 1.4, .1, .95) },
      { line: lineOf('rv_s69_run'), honest: true, words: ['作用'], no: V('Chạy bộ, tim khỏe: 运动有很大作用 đúng rồi!', 'A runner with a strong heart: 运动有很大作用 is true!'), scene: () => show('nxrun', 1.4, .1, .95) },
    ],
  }))),
  rv_s69a_end: hall({
    who: 'wukong', read: true, apart: true, next: 'rv_s69b_intro', watch: () => ROOM, card: () => wonCard(MANUAL_A, g),
    enter: () => { show('nxmanual', -2.6, -3.8, .95); printer(-.1, -2.7, { r: .2, mood: 'cheer' }); mender(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...MANUAL_A); sfx.win(); },
    say: V('Sách hướng dẫn mở ra được rồi! Nhưng các bước bên trong đảo lộn lung tung. Nghỉ ở đây hay đi tiếp?', 'The manual is open! But the steps inside are all jumbled up. Rest here, or go on?'),
  }),
};

// ---- Chapter 69B: One dish at a time -------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  lang: one(0, 'nxlang', 'Số 1 là tai, số 2 là miệng: 首先多听，其次多说.', 'Number 1 an ear, number 2 a mouth: 首先多听，其次多说.', .9),
  wash: one(1, 'nxwash', 'Rửa tay rồi mới vào bếp: 做饭之前要洗手.', 'Hands washed before the pan: 做饭之前要洗手.', .9),
  rest: one(2, 'nxrest', 'Uống trà, nghỉ một lát, rồi 接着做.', 'Tea, a short rest, and then 接着做.', .9),
  queue: one(3, 'nxqueue', 'Ba người xếp hàng lên xe: 按顺序排队.', 'Three people in line for the bus: 按顺序排队.', .9),
};
const LINE_B = {
  lang: V('学语言首先要多听，其次要多说: trước nghe, SAU ĐÓ nói.', '学语言首先要多听，其次要多说: listen first, speak NEXT.'),
  wash: V('做饭之前，首先要把手洗干净: VIỆC ĐẦU TIÊN là rửa tay.', '做饭之前，首先要把手洗干净: FIRST wash your hands.'),
  rest: V('你休息一下再接着做吧: nghỉ rồi LÀM TIẾP.', '你休息一下再接着做吧: rest, and then CARRY ON.'),
  queue: V('请大家按顺序排队上车: xếp hàng THEO THỨ TỰ.', '请大家按顺序排队上车: line up IN ORDER.'),
  teach: V('请按老师的要求做: làm THEO yêu cầu của cô.', '请按老师的要求做: do it AS the teacher asks.'),
  plan: V('我们按照计划出发吧: THEO kế hoạch mà đi.', '我们按照计划出发吧: set off ACCORDING TO plan.'),
  dish: V('妈妈今天晚上做了一道很好吃的菜: một MÓN ăn.', '妈妈今天晚上做了一道很好吃的菜: one DISH.'),
};
const CALLS_B: Call[] = [
  { need: 'queue', words: ['顺序'], short: 'rv_s69_queue', full: 'rv_s69_queue_not', meant: LINE_B.queue },
  { need: 'lang', words: ['首先', '其次'], short: 'rv_s69_lang', full: 'rv_s69_lang_not', meant: LINE_B.lang },
  { need: 'rest', words: ['接着'], short: 'rv_s69_rest', full: 'rv_s69_rest_not', meant: LINE_B.rest },
  { need: 'wash', words: ['首先'], short: 'rv_s69_wash', full: 'rv_s69_wash_not', meant: LINE_B.wash },
];
const SLIPS: Row = {
  spare: spare(0),
  plan: one(1, 'nxplan', 'Tấm bản đồ kế hoạch, người xách vali lên đường: 按照计划出发.', 'A map of the plan, and somebody sets off: 按照计划出发.', .9),
  dish: one(2, 'nxdish', 'Mẹ bưng ra một món cá: 一道好吃的菜.', 'Mum brings out a fish: 一道好吃的菜.', .9),
  teach: one(3, 'nxteach', 'Cô giáo ra ba yêu cầu, học trò làm theo: 按老师的要求做.', 'The teacher asks three things, and the pupil does them: 按老师的要求做.', .9),
};
const SLIP_CALLS: Call[] = [
  { need: 'teach', words: ['按'], short: 'rv_s69_teach', full: 'rv_s69_teach_not', meant: LINE_B.teach },
  { need: 'dish', words: ['道'], short: 'rv_s69_dish', full: 'rv_s69_dish_not', meant: LINE_B.dish },
  { need: 'plan', words: ['按照'], short: 'rv_s69_plan', full: 'rv_s69_plan_not', meant: LINE_B.plan },
];

let turnB = 0;
const askB = (): void => { mender(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['nxwash', 'nxlang', 'nxqueue'] as const)[turnB] ?? 'nxqueue', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['nxwash', 'nxlang', 'nxqueue'], 'nxsoup');
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['首先', '最后'], ['要把手', '要把脚'], ['洗干净', '吃干净']], want: ['首先', '要把手', '洗干净'], about: ['首先', '手', '干净'], line: lineOf('rv_s69_ask_wash'), does: actB,
    say: V('Viết bước một: ĐẦU TIÊN PHẢI RỬA TAY THẬT SẠCH.', 'Write step one: FIRST, WASH YOUR HANDS CLEAN.'), said: V('Cô thợ rửa tay xong. Tiếp theo là gì?', 'The repairer washes her hands. What comes after that?'),
    gag: got => told(got.join(''), `${{ 首先: 'Đầu tiên', 最后: 'Cuối cùng' }[got[0]]} phải ${{ 要把手: 'làm cho tay', 要把脚: 'làm cho chân' }[got[1]]} ${{ 洗干净: 'được rửa sạch', 吃干净: 'bị ăn sạch' }[got[2]]}.`, `${{ 首先: 'First', 最后: 'Last of all' }[got[0]]}, your ${{ 要把手: 'hands', 要把脚: 'feet' }[got[1]]} must be ${{ 洗干净: 'washed clean', 吃干净: 'eaten up' }[got[2]]}.`, [
      V('Rửa tay sau khi nấu xong thì muộn mất rồi. ĐẦU TIÊN là 首先.', 'Washing after the cooking is a bit late. FIRST of all is 首先.'), V('Cả xưởng đi chân đất nhìn nhau. TAY là 手.', 'The whole works takes off its shoes. A HAND is 手.'), V('Bát Giới nhìn bàn tay mình, nuốt nước miếng. RỬA là 洗.', 'Pigsy looks at his own hand and swallows. To WASH is 洗.')], got, ['首先', '要把手', '洗干净']) },
  { slots: [['首先要多听', '首先要多吃'], ['其次', '其他'], ['要多说', '要多睡']], want: ['首先要多听', '其次', '要多说'], about: ['首先', '其次', '说'], line: lineOf('rv_s69_ask_speak'), does: actB,
    say: V('Học tiếng thì làm sao? Nói: TRƯỚC HẾT PHẢI NGHE NHIỀU, SAU ĐÓ PHẢI NÓI NHIỀU.', 'How do you learn a language? Say: FIRST LISTEN A LOT, NEXT SPEAK A LOT.'), said: V('Đúng thứ tự! Giờ tới người xếp hàng ngoài cổng.', 'The right order! Now for the people queuing outside.'),
    gag: got => told(got.join('，'), `${{ 首先要多听: 'Trước hết phải nghe nhiều', 首先要多吃: 'Trước hết phải ăn nhiều' }[got[0]]}, ${{ 其次: 'sau đó', 其他: 'những cái khác' }[got[1]]} ${{ 要多说: 'phải nói nhiều', 要多睡: 'phải ngủ nhiều' }[got[2]]}.`, `${{ 首先要多听: 'First listen a lot', 首先要多吃: 'First eat a lot' }[got[0]]}, ${{ 其次: 'next', 其他: 'the other things' }[got[1]]} ${{ 要多说: 'speak a lot', 要多睡: 'sleep a lot' }[got[2]]}.`, [
      V('Bát Giới đăng ký học ngay: môn ăn! NGHE là 听.', 'Pigsy signs up at once: a course in eating! To LISTEN is 听.'), V('其他 là những cái khác, đâu phải bước hai. SAU ĐÓ là 其次.', '其他 means the other ones, not step two. NEXT is 其次.'), V('Cả lớp ngáy khò khò, chẳng ai nói được câu nào. NÓI là 说.', 'The class snores, and not a word is said. To SPEAK is 说.')], got, ['首先要多听', '其次', '要多说']) },
  { slots: [['请大家', '请老虎'], ['按顺序', '倒着'], ['排队上车', '排队睡觉']], want: ['请大家', '按顺序', '排队上车'], about: ['大家', '顺序', '车'], line: lineOf('rv_s69_ask_queue'), does: actB,
    say: V('Loa ngoài cổng hỏng rồi. Nói to lên: MỜI MỌI NGƯỜI XẾP HÀNG LÊN XE THEO THỨ TỰ.', 'The loudspeaker at the gate is broken. Call out: EVERYONE, PLEASE LINE UP IN ORDER TO GET ON.'),
    gag: got => told(got.join(''), `Mời ${{ 请大家: 'mọi người', 请老虎: 'con hổ' }[got[0]]} ${{ 按顺序: 'theo thứ tự', 倒着: 'đi giật lùi' }[got[1]]} ${{ 排队上车: 'xếp hàng lên xe', 排队睡觉: 'xếp hàng đi ngủ' }[got[2]]}.`, `${{ 请大家: 'Everyone', 请老虎: 'Tiger' }[got[0]]}, please ${{ 按顺序: 'in order', 倒着: 'backwards' }[got[1]]} ${{ 排队上车: 'line up to get on', 排队睡觉: 'line up to sleep' }[got[2]]}.`, [
      V('Con hổ đứng đầu hàng, cả hàng giải tán. MỌI NGƯỜI là 大家.', 'The tiger stands at the front, and the queue is gone. EVERYONE is 大家.'), V('Người cuối lên trước, bác tài chóng cả mặt. THEO THỨ TỰ là 按顺序.', 'The last one gets on first, and the driver’s head spins. IN ORDER is 按顺序.'), V('Cả hàng trải chiếu nằm ngay trước đầu xe. LÊN XE là 上车.', 'The whole queue lies down in front of the bus. To GET ON is 上车.')], got, ['请大家', '按顺序', '排队上车']) },
];
/** The cook's sample menu, one dish a line: what comes in which place. */
const MENU: Scene[] = [
  { strip: 'nxseqa', start: '□喝汤。', want: '首先', signs: ['其次', '首先', '接着'], line: 'rv_s69_seq_first', words: ['首先'], about: V('Món số 1 là canh.', 'Dish number 1 is the soup.'), said: V('Đúng: ĐẦU TIÊN là canh! Món tiếp.', 'Right: FIRST the soup! The next dish.'),
    oops: { 其次: ['nxsoup', V('其次 là bước thứ hai. Canh là món số 1 mà!', '其次 is the second step. The soup is dish number 1!')], 接着: ['nxsoup', V('接着 là tiếp theo, phải có cái gì trước đã. Chưa ăn gì cả!', '接着 means after that, so something must come before. Nothing has been eaten yet!')] } },
  { strip: 'nxseqb', start: '□吃鱼。', want: '其次', signs: ['首先', '顺序', '其次'], line: 'rv_s69_seq_next', words: ['其次'], about: V('Canh xong rồi. Món số 2 là cá.', 'The soup is done. Dish number 2 is the fish.'), said: V('Đúng: KẾ ĐẾN là cá! Món tiếp.', 'Right: NEXT the fish! Another dish.'),
    oops: { 首先: ['nxsoup', V('首先 là đầu tiên, mà canh đã đứng đầu rồi!', '首先 is first of all, and the soup has that place!')], 顺序: ['nxmenu', V('顺序 là thứ tự, một danh từ: không đứng trước 吃鱼 được.', '顺序 is the order itself, a noun: it cannot stand before 吃鱼.')] } },
  { strip: 'nxseqc', start: '□吃饺子。', want: '接着', signs: ['接着', '首先', '按照'], line: 'rv_s69_seq_then', words: ['接着'], about: V('Canh, cá xong. Bát Giới ngóng món số 3.', 'Soup and fish are done. Pigsy waits for number 3.'), said: V('Đúng: TIẾP THEO là sủi cảo! Giờ xem cả bảng.', 'Right: THEN the dumplings! Now the whole menu.'),
    oops: { 首先: ['nxsoup', V('首先 là đầu tiên. Hai món đã ăn xong rồi!', '首先 is first of all. Two dishes are already gone!')], 按照: ['nxplan', V('按照 là dựa theo cái gì, sau nó phải là kế hoạch, yêu cầu…', '按照 means according to something, so a plan or a rule must follow.')] } },
  { strip: 'nxseqd', start: '菜要按□上。', want: '顺序', signs: ['接着', '顺序', '作用'], line: 'rv_s69_seq_order', words: ['顺序'], about: V('Món 1, 2, 3, 4, lần lượt.', 'Dishes 1, 2, 3, 4, one after another.'), said: V('Đúng: theo THỨ TỰ! Câu cuối.', 'Right: in ORDER! One line left.'),
    oops: { 接着: ['nxrest', V('接着 là tiếp tục, không phải một thứ để “theo”.', '接着 is to carry on, not a thing you can go by.')], 作用: ['nxrun', V('作用 là tác dụng. Món ăn đâu xếp theo tác dụng!', '作用 is an effect. Dishes are not lined up by their effect!')] } },
  { strip: 'nxseqe', start: '这是第二□菜。', want: '道', signs: ['道', '按', '顺序'], line: 'rv_s69_seq_dish', words: ['道'], about: V('Đếm món ăn: món cá là món thứ hai.', 'Counting dishes: the fish is the second.'), said: V('', ''),
    oops: { 按: ['nxteach', V('按 là theo. Đếm món ăn cần một lượng từ!', '按 is “by”. Counting dishes needs a measure word!')], 顺序: ['nxmenu', V('顺序 là thứ tự, không phải lượng từ để đếm món.', '顺序 is the order, not a word to count dishes with.')] } },
];

type Dish = 'so' | 'fi' | 'du' | 'fr';
const PLATES: Spot<Dish>[] = [
  { k: 'du', x: -4.2, open: 'nxqdu', full: 'nxldu', is: V('Đĩa sủi cảo, món số 3 trên bảng.', 'The dumplings, number 3 on the menu.') },
  { k: 'fr', x: -1.4, open: 'nxqfr', full: 'nxlfr', is: V('Đĩa hoa quả, món số 4 trên bảng.', 'The fruit, number 4 on the menu.') },
  { k: 'so', x: 1.4, open: 'nxqso', full: 'nxlso', is: V('Bát canh, món số 1 trên bảng.', 'The soup, number 1 on the menu.') },
  { k: 'fi', x: 4.2, open: 'nxqfi', full: 'nxlfi', is: V('Đĩa cá, món số 2 trên bảng.', 'The fish, number 2 on the menu.') },
];
const SERVED: Told<Dish>[] = [
  { need: 'so', key: 'rv_s69_to_so', words: ['首先'], meant: V('首先应该上哪一道菜: món ĐẦU TIÊN, số 1.', '首先应该上哪一道菜: the FIRST dish, number 1.'), said: V('Đúng: canh lên trước! Món tiếp.', 'Right: soup comes first! Next.') },
  { need: 'fi', key: 'rv_s69_to_fi', words: ['其次'], meant: V('其次应该上哪一道菜: món THỨ HAI, số 2.', '其次应该上哪一道菜: the SECOND dish, number 2.'), said: V('Đúng: tới cá! Món tiếp.', 'Right: then the fish! Next.') },
  { need: 'du', key: 'rv_s69_to_du', words: ['接着'], meant: V('接着应该上哪一道菜: món TIẾP THEO, số 3.', '接着应该上哪一道菜: the one AFTER THAT, number 3.'), said: V('Đúng: sủi cảo! Món cuối.', 'Right: dumplings! The last one.') },
  { need: 'fr', key: 'rv_s69_to_fr', words: ['顺序'], meant: V('按顺序，最后上哪一道菜: món CUỐI theo thứ tự.', '按顺序，最后上哪一道菜: the LAST dish in order.'), said: V('', '') },
];

const TWO: Record<string, Step> = {
  rv_s69b_intro: hall(halves(tell({
    who: 'villager', name: () => REPAIRER, line: () => 'rv_s69_order', next: 'rv_s69b_teach1', watch: ROOM,
    enter: () => { fresh(); show('nxmenu', -2.6, -3.8, .95); mender(-.1, -3, { r: -.2, mood: 'wave' }); printer(1.8, -3, { r: -.4 }); place(4.9, .7); },
    text: () => V('Cô thợ sửa máy trải các trang ra sàn: bước nào cũng có, chỉ sai thứ tự. Bác đầu bếp cho mượn bảng thực đơn làm mẫu, mỗi dòng một món. “请按照说明书的顺序做。”', 'The repairer spreads the pages on the floor: every step is there, in the wrong order. The cook lends a sample menu, one dish a line. “请按照说明书的顺序做。”'),
  }))),
  rv_s69b_teach1: hall(teach({
    who: 'sandy', next: 'rv_s69b_signs',
    list: [
      { ch: '次', word: '其次', only: PARTS.次, say: V('冫 ở bên trái. Viết 欠: 次, lần, thứ hạng. 其 cái đó + 次: KẾ ĐẾN!', '冫 is on the left. Write 欠: 次, a turn, a place. 其, that + 次: NEXT, second!'), does: alone('nxlang') },
      { ch: '首', word: '首先', say: V('Cái đầu có hai chỏm tóc: 首, đầu. 首 + 先 trước: TRƯỚC TIÊN!', 'A head with two tufts of hair: 首, the head. 首 + 先, before: FIRST of all!'), does: alone('nxwash') },
      { ch: '接', word: '接着', only: PARTS.接, say: V('扌 bàn tay ở bên trái. Viết 妾: 接, nối, đón. 接 + 着: TIẾP THEO!', '扌, a hand, is on the left. Write 妾: 接, to join on. 接 + 着: and THEN, carry on!'), does: alone('nxrest') },
      { ch: '顺', word: '顺序', only: PARTS.顺, say: V('川 dòng sông ở bên trái. Viết 页 cái trang: 顺, xuôi theo. 顺 + 序: THỨ TỰ!', '川, a river, is on the left. Write 页, a page: 顺, to go along. 顺 + 序: the ORDER!'), does: alone('nxqueue') },
    ],
    after: V('首先, 其次, 接着: đúng 顺序 thì không bao giờ ăn canh làm tráng miệng!', '首先, 其次, 接着: keep the 顺序, and soup never turns up as dessert!'),
  })),
  rv_s69b_signs: hall(impostor({
    who: 'sandy', words: ['首先', '其次', '接着', '顺序', '月饼', '葡萄', '果汁'], next: 'rv_s69b_hear1',
    say: V('Bát Giới dán nhãn cho các trang, miệng thì nhai. Tấm nào sai?', 'Pigsy labels the pages with his mouth full. Which one is wrong?'),
    after: V('Trang nào đúng trang nấy. Giờ nghe nhé!', 'Every page has its label. Now listen!'),
    rounds: [
      { said: V('Đúng! Rửa tay là việc 首先. Thêm lượt nữa.', 'Right! Washing hands comes 首先. Once more.'), stands: [
        { hz: '按顺序', under: thing('nxqueue', .9), no: V('Xếp hàng 1, 2, 3: 按顺序 đúng rồi.', 'A line, 1, 2, 3: 按顺序 is right.'), words: ['顺序'] },
        { hz: '葡萄', under: thing('nxwash', .9), lies: true, truth: '首先', words: ['葡萄', '首先'] },
        { hz: '接着做', under: thing('nxrest', .9), no: V('Nghỉ rồi làm tiếp: 接着做 đúng rồi.', 'Rest, then carry on: 接着做 is right.'), words: ['接着'] },
      ] },
      { said: V('Đúng! Nghỉ xong thì 接着做. Lượt cuối.', 'Right! After the rest, 接着做. Last one.'), stands: [
        { hz: '果汁', under: thing('nxrest', .9), lies: true, truth: '接着做', words: ['果汁', '接着'] },
        { hz: '其次', under: thing('nxlang', .9), no: V('Số 2, miệng nói: 其次 đúng rồi.', 'Number 2, a mouth speaking: 其次 is right.'), words: ['其次'] },
        { hz: '首先', under: thing('nxwash', .9), no: V('Rửa tay trước hết: 首先 đúng rồi.', 'Hands first: 首先 is right.'), words: ['首先'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '其次', under: thing('nxlang', .9), no: V('Nghe rồi mới nói: 其次 đúng rồi.', 'Speaking comes after listening: 其次 is right.'), words: ['其次'] },
        { hz: '月饼', under: thing('nxqueue', .9), lies: true, truth: '按顺序', words: ['月饼', '顺序'] },
        { hz: '接着做', under: thing('nxrest', .9), no: V('Uống trà xong làm tiếp: đúng rồi.', 'Tea, then on with it: that is right.'), words: ['接着'] },
      ] },
    ],
  })),
  rv_s69b_hear1: hall(heard(REPAIRER, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s69b_ink1', name: () => REPAIRER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô thợ sửa máy đọc các bước. Nghe rồi tới đúng hình!', 'The repairer reads out the steps. Listen, and go to the right picture!'),
    after: V('Bước nào bạn cũng nghe ra!', 'You caught every step!'),
  }))),
  rv_s69b_ink1: hall(mend({
    who: 'tripitaka', words: ['其次', '首先', '接着', '顺序'], trace: true, hide: true, next: 'rv_s69b_teach2',
    get only() { return { 次: PARTS.次, 接: PARTS.接, 顺: PARTS.顺 }; },
    holes: [
      { hz: '其次', at: 1, caption: V('kế đến', 'next'), line: '其次' },
      { hz: '首先', at: 0, caption: V('trước tiên', 'first of all'), line: '首先' },
      { hz: '接着', at: 0, caption: V('tiếp theo', 'and then'), line: '接着' },
      { hz: '顺序', at: 0, caption: V('thứ tự', 'the order'), line: '顺序' },
    ],
    say: i => [V('Dầu loang lên trang hướng dẫn! “KẾ ĐẾN”: chữ cuối, 次.', 'Oil has spread over the page! “NEXT”: the last character, 次.'), V('“TRƯỚC TIÊN”: chữ đầu, 首.', '“FIRST of all”: the first character, 首.'), V('“TIẾP THEO”: chữ đầu, 接.', '“And THEN”: the first character, 接.'), V('“THỨ TỰ”: chữ đầu, 顺.', '“The ORDER”: the first character, 顺.')][i],
    after: V('Trang sạch rồi. Giờ học cách nói “làm theo”!', 'The page is clean. Now how to say “go by”!'),
  })),
  rv_s69b_teach2: hall(teach({
    who: 'tripitaka', next: 'rv_s69b_read',
    list: [
      { ch: '按', word: '按', only: PARTS.按, say: V('扌 bàn tay ở bên trái. Viết 安 yên: 按, ấn, và THEO!', '扌, a hand, is on the left. Write 安, calm: 按, to press, and also BY, as!'), does: alone('nxteach') },
      { ch: '照', word: '按照', only: PARTS.照, say: V('灬 lửa ở dưới. Viết 昭 sáng: 照, soi. 按 + 照: CĂN CỨ THEO!', '灬, fire, is below. Write 昭, bright: 照, to shine on. 按 + 照: ACCORDING TO!'), does: alone('nxplan') },
      { ch: '道', word: '道', only: PARTS.道, say: V('辶 đi đường có sẵn. Viết 首 cái đầu: 道, con đường, và đếm MÓN ăn!', 'The walk, 辶, is there. Write 首, a head: 道, a way, and the word that counts DISHES!'), does: alone('nxdish') },
    ],
    after: V('按 và 按照 đều là “theo”. 一道菜 là một món ăn.', '按 and 按照 both mean “by”. 一道菜 is one dish.'),
  })),
  rv_s69b_read: hall(readTo({
    who: 'sandy', name: V('Giấy trên cửa bếp', 'Notes on the kitchen door'), label: GO, button: HERE, words: ['按', '按照', '道'], row: SLIPS, next: 'rv_s69b_hear2',
    say: V('Trên cửa bếp có ba mẩu giấy. Đọc từng mẩu: nó đi với hình nào?', 'There are three notes on the kitchen door. Read each one: which picture does it go with?'),
    after: V('Bác đầu bếp gật gù khen bạn!', 'The cook nods: well read!'),
    notices: [
      { line: 'rv_s69_teach', words: ['按'], need: 'teach', meant: LINE_B.teach, said: V('Đúng: làm theo cô giáo! Mẩu tiếp.', 'Right: as the teacher asks! Next note.') },
      { line: 'rv_s69_plan', words: ['按照'], need: 'plan', meant: LINE_B.plan, said: V('Đúng: đi theo kế hoạch! Còn một.', 'Right: off according to plan! One left.') },
      { line: 'rv_s69_dish', words: ['道'], need: 'dish', meant: LINE_B.dish, said: V('', '') },
    ],
  })),
  rv_s69b_hear2: hall(heard(PRINTER, hearFour({
    row: SLIPS, calls: SLIP_CALLS, next: 'rv_s69b_say', name: () => PRINTER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác thợ in đọc mấy mẩu giấy, bụng đói meo. Nghe rồi tới đúng hình!', 'The printer reads the notes on an empty stomach. Listen, and go to the right picture!'),
    after: V('Đói bụng mà vẫn nghe rõ!', 'Clear enough, even over a rumbling stomach!'),
  }))),
  rv_s69b_say: hall(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['首先', '要', '把', '手', '洗', '干净', '多', '听', '说', '其次', '请', '大家', '按', '顺序', '排队', '车'], whole: true, next: 'rv_s69b_ink2',
    after: V('Ba bước đã đúng chỗ! Viết lại vào sách nào.', 'Three steps back in their places! Write them into the manual.'), rounds: ASKS_B,
  }))),
  rv_s69b_ink2: hall(mend({
    who: 'tripitaka', words: ['按', '按照', '道', '顺序'], hide: true, next: 'rv_s69b_menu',
    get only() { return { 按: PARTS.按, 照: PARTS.照, 道: PARTS.道, 顺: PARTS.顺 }; },
    holes: [
      { hz: '按要求', at: 0, caption: V('theo yêu cầu', 'as required'), line: '按' },
      { hz: '按照', at: 1, caption: V('căn cứ theo', 'according to'), line: '按照' },
      { hz: '一道菜', at: 1, caption: V('một món ăn', 'one dish'), line: '道' },
      { hz: '顺序', at: 0, caption: V('thứ tự', 'the order'), line: '顺序' },
    ],
    say: i => [V('Viết từ trí nhớ! “THEO yêu cầu”: chữ đầu, 按.', 'Write from memory! “AS required”: the first character, 按.'), V('“CĂN CỨ THEO”: chữ cuối, 照.', '“ACCORDING TO”: the last character, 照.'), V('“Một MÓN ăn”: chữ giữa, 道.', '“One DISH”: the middle character, 道.'), V('“THỨ TỰ”: chữ đầu, 顺.', '“The ORDER”: the first character, 顺.')][i],
    after: V('Giờ so với thực đơn của bác đầu bếp, từng dòng một!', 'Now check it against the cook’s menu, line by line!'),
  })),
  rv_s69b_menu: hall(finishing(MENU, {
    who: 'sandy', name: () => V('Thực đơn mẫu của bác đầu bếp', 'The cook’s sample menu'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['首先', '其次', '接着', '顺序', '道'], next: 'rv_s69b_serve', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Thực đơn đúng rồi. Giờ dọn món theo đúng lượt!', 'The menu is right. Now serve the dishes in turn!'),
  })),
  rv_s69b_serve: hall(heard(REPAIRER, filling(PLATES, SERVED, {
    label: V('Nghe rồi dọn đúng món', 'Listen and serve the dish'), words: ['首先', '其次', '接着', '顺序'], next: 'rv_s69b_pig', button: V('Dọn món này', 'Serve this'), slip: 'nxsoup',
    say: V('Thực đơn: 1 canh, 2 cá, 3 sủi cảo, 4 hoa quả. Nghe xem tới lượt món nào!', 'The menu: 1 soup, 2 fish, 3 dumplings, 4 fruit. Listen for whose turn it is!'),
    oops: V('Máy in ngay: “tráng miệng là… canh!” Dẹp đi, nghe lại nhé.', 'The press prints at once: “dessert is… soup!” Clear it away and listen again.'), after: V('Bốn món đúng lượt. Sách hướng dẫn cũng đúng lượt!', 'Four dishes in turn, and the manual is in turn too!'),
  }))),
  rv_s69b_pig: hall(readable(lies({
    words: ['首先', '接着', '顺序', '按照'], next: 'rv_s69b_end',
    say: V('Lượt hai: Bát Giới đọc các bước. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy reads out the steps. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới xin làm lại từ món đầu tiên, cả bốn món.', 'Pigsy asks to start again from the first course, all four of them.'),
    rounds: [
      { line: lineOf('rv_s69_wash'), honest: false, words: ['首先'], no: V('Đây là hàng người đợi xe, đâu phải rửa tay!', 'That is a bus queue, not hand washing!'), scene: () => show('nxqueue', 1.4, .1, .95) },
      { line: lineOf('rv_s69_queue'), honest: true, words: ['顺序'], no: V('1, 2, 3 lên xe: 按顺序排队 đúng rồi!', '1, 2, 3 onto the bus: 按顺序排队 is true!'), scene: () => show('nxqueue', 1.4, .1, .95) },
      { line: lineOf('rv_s69_rest'), honest: true, words: ['接着'], no: V('Uống trà rồi làm tiếp: 接着做 đúng rồi!', 'Tea and then back to work: 接着做 is true!'), scene: () => show('nxrest', 1.4, .1, .95) },
      { line: lineOf('rv_s69_plan'), honest: false, words: ['按照'], no: V('Đây là món cá của mẹ, đâu có ai xuất phát!', 'That is mum’s fish. Nobody is setting off!'), scene: () => show('nxdish', 1.4, .1, .95) },
    ],
  }))),
  rv_s69b_end: hall({
    who: 'wukong', read: true, apart: true, next: 'rv_s69c_intro', watch: () => ROOM, card: () => wonCard(MANUAL_B, g),
    enter: () => { show('nxmenu', -2.6, -3.8, .95); printer(-.1, -2.7, { r: .1, mood: 'cheer' }); mender(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...MANUAL_B); sfx.win(); },
    say: V('Các bước đã đúng thứ tự! Chỉ còn đúng một chỗ sai trên tờ địa chỉ. Nghỉ ở đây hay đi tiếp?', 'The steps are back in order! Only the address sheet still has a mistake. Rest here, or go on?'),
  }),
};

// ---- Chapter 69C: Only once more -----------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  fix: one(0, 'nxfix', 'Chữ sai bị khoanh, rồi sửa lại: 发现错误，马上改正.', 'A wrong character ringed, then put right: 发现错误，马上改正.', .9),
  re: one(1, 'nxre', 'Gạch một dòng, viết lại dòng ấy: 重写一遍.', 'One line struck out and written again: 重写一遍.', .9),
  restart: one(2, 'nxrestart', 'Máy tính tắt ngóm, làm lại từ đầu: 重新开始.', 'The computer has died: start all over, 重新开始.', .9),
  spare: spare(3),
};
const LINE_C = {
  fix: V('发现错误以后，我们要马上改正: thấy LỖI thì sửa ngay.', '发现错误以后，我们要马上改正: fix a MISTAKE at once.'),
  re: V('这个句子写错了，请重写一遍: viết LẠI một lần.', '这个句子写错了，请重写一遍: write it AGAIN once.'),
  restart: V('电脑坏了，我得重新开始写: làm LẠI TỪ ĐẦU.', '电脑坏了，我得重新开始写: start ALL OVER.'),
  time: V('老师把会议时间改到明天了: ĐỔI giờ họp.', '老师把会议时间改到明天了: the meeting is MOVED.'),
  explain: V('他向大家详细说明了活动安排: GIẢI THÍCH cho mọi người.', '他向大家详细说明了活动安排: he EXPLAINED it to all.'),
  oral: V('口语每天练，效果很好: HIỆU QUẢ tốt.', '口语每天练，效果很好: it WORKS well.'),
};
const CALLS_C: Call[] = [
  { need: 'restart', words: ['重新'], short: 'rv_s69_pc2', full: 'rv_s69_pc2_not', meant: LINE_C.restart },
  { need: 'fix', words: ['错误'], short: 'rv_s69_fix', full: 'rv_s69_fix_not', meant: LINE_C.fix },
  { need: 're', words: ['重'], short: 'rv_s69_line', full: 'rv_s69_line_not', meant: LINE_C.re },
];
const NEWS: Row = {
  oral: one(0, 'nxoral', 'Ngày nào cũng tập nói, cột điểm cao dần: 效果好.', 'Speaking every day, and the columns grow: 效果好.', .9),
  time: one(1, 'nxtime', 'Hôm nay bị gạch, ngày mai mới họp: 时间改了.', 'Today is struck out, and it is tomorrow: 时间改了.', .9),
  spare: spare(2),
  explain: one(3, 'nxexplain', 'Một người chỉ bảng cho cả nhóm: 详细说明.', 'Somebody goes through the board with everyone: 详细说明.', .9),
};
const NEWS_CALLS: Call[] = [
  { need: 'explain', words: ['说明'], short: 'rv_s69_explain', full: 'rv_s69_explain_not', meant: LINE_C.explain },
  { need: 'oral', words: ['效果'], short: 'rv_s69_oral', full: 'rv_s69_oral_not', meant: LINE_C.oral },
  { need: 'time', words: ['改'], short: 'rv_s69_time', full: 'rv_s69_time_not', meant: LINE_C.time },
];

let turnC = 0;
const askC = (): void => { mender(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['nxfix', 'nxre', 'nxtime'] as const)[turnC] ?? 'nxtime', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['nxfix', 'nxre', 'nxtime'], 'nxsorry');
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['发现错误', '发现月饼'], ['以后', '以前'], ['马上改正', '马上睡觉']], want: ['发现错误', '以后', '马上改正'], about: ['错误', '以后', '马上'], line: lineOf('rv_s69_ask_fix'), does: actC,
    say: V('Viết quy tắc lên tường: PHÁT HIỆN LỖI XONG LÀ SỬA NGAY.', 'Write the rule on the wall: AFTER FINDING A MISTAKE, CORRECT IT AT ONCE.'), said: V('Cô thợ chỉ vào một câu viết sai. Giờ làm gì?', 'The repairer points at a wrong sentence. What now?'),
    gag: got => told(got.join(''), `${{ 发现错误: 'Phát hiện lỗi', 发现月饼: 'Phát hiện bánh trung thu' }[got[0]]} ${{ 以后: 'xong', 以前: 'từ trước khi có' }[got[1]]} thì ${{ 马上改正: 'sửa ngay', 马上睡觉: 'đi ngủ ngay' }[got[2]]}.`, `${{ 以后: 'After', 以前: 'Before' }[got[1]]} finding ${{ 发现错误: 'a mistake', 发现月饼: 'a mooncake' }[got[0]]}, ${{ 马上改正: 'correct it', 马上睡觉: 'go to sleep' }[got[2]]} at once.`, [
      V('Bát Giới phát hiện ra bánh và “sửa” luôn vào bụng. LỖI SAI là 错误.', 'Pigsy finds a mooncake and “corrects” it into his stomach. A MISTAKE is 错误.'), V('Sửa lỗi trước khi nó xảy ra thì tài quá! SAU KHI là 以后.', 'Fixing a mistake before it happens would be a fine trick! AFTER is 以后.'), V('Cả xưởng ngủ khì, lỗi vẫn nằm đó. SỬA là 改.', 'The works sleeps, and the mistake stays put. To CORRECT is 改.')], got, ['发现错误', '以后', '马上改正']) },
  { slots: [['这个句子', '这只老虎'], ['写错了', '吃错了'], ['请重写一遍', '请睡一遍']], want: ['这个句子', '写错了', '请重写一遍'], about: ['这个', '错', '重', '写'], line: lineOf('rv_s69_ask_line'), does: actC,
    say: V('Nhắc bác thợ in: CÂU NÀY VIẾT SAI RỒI, XIN VIẾT LẠI MỘT LẦN.', 'Tell the printer: THIS SENTENCE IS WRONG, PLEASE WRITE IT AGAIN.'), said: V('Bác thợ in cầm bút. Còn giờ họp thì sao?', 'The printer picks up a pen. And what about the meeting?'),
    gag: got => told(got.join('，').replace('，', ''), `${{ 这个句子: 'Câu này', 这只老虎: 'Con hổ này' }[got[0]]} ${{ 写错了: 'viết sai rồi', 吃错了: 'ăn nhầm rồi' }[got[1]]}, xin ${{ 请重写一遍: 'viết lại một lần', 请睡一遍: 'ngủ một lượt' }[got[2]]}.`, `${{ 这个句子: 'This sentence', 这只老虎: 'This tiger' }[got[0]]} ${{ 写错了: 'is written wrong', 吃错了: 'has eaten the wrong thing' }[got[1]]}, please ${{ 请重写一遍: 'write it again', 请睡一遍: 'sleep once over' }[got[2]]}.`, [
      V('Con hổ không chịu cho ai viết lại mình. CÂU là 句子.', 'The tiger will not let anybody rewrite it. A SENTENCE is 句子.'), V('Ăn nhầm thì đi gặp bác sĩ. VIẾT SAI là 写错.', 'For eating the wrong thing, see a doctor. To WRITE wrongly is 写错.'), V('Tờ giấy ngủ một giấc, lỗi vẫn y nguyên. VIẾT LẠI là 重写.', 'The paper has a nap, and the mistake is still there. To WRITE AGAIN is 重写.')], got, ['这个句子', '写错了', '请重写一遍']) },
  { slots: [['老师把', '老虎把'], ['会议时间', '月亮时间'], ['改到明天了', '吃到明天了']], want: ['老师把', '会议时间', '改到明天了'], about: ['老师', '时间', '改', '明天'], line: lineOf('rv_s69_ask_time'), does: actC,
    say: V('Báo cho cả ca: THẦY GIÁO ĐÃ ĐỔI GIỜ HỌP SANG NGÀY MAI.', 'Tell the whole shift: THE TEACHER HAS MOVED THE MEETING TO TOMORROW.'),
    gag: got => told(got.join(''), `${{ 老师把: 'Thầy giáo', 老虎把: 'Con hổ' }[got[0]]} đã ${{ 改到明天了: 'đổi', 吃到明天了: 'ăn' }[got[2]]} ${{ 会议时间: 'giờ họp', 月亮时间: 'giờ của mặt trăng' }[got[1]]} ${{ 改到明天了: 'sang ngày mai', 吃到明天了: 'tới ngày mai' }[got[2]]}.`, `${{ 老师把: 'The teacher', 老虎把: 'The tiger' }[got[0]]} has ${{ 改到明天了: 'moved', 吃到明天了: 'been eating' }[got[2]]} the ${{ 会议时间: 'meeting time', 月亮时间: 'moon time' }[got[1]]} ${{ 改到明天了: 'to tomorrow', 吃到明天了: 'until tomorrow' }[got[2]]}.`, [
      V('Con hổ cầm lịch, không ai dám hỏi lại. THẦY GIÁO là 老师.', 'The tiger holds the calendar, and nobody asks twice. The TEACHER is 老师.'), V('Mặt trăng đâu có họp. CUỘC HỌP là 会议.', 'The moon holds no meetings. A MEETING is 会议.'), V('Bát Giới xung phong ăn cho tới mai. ĐỔI là 改.', 'Pigsy volunteers to eat until tomorrow. To CHANGE is 改.')], got, ['老师把', '会议时间', '改到明天了']) },
];

type Row4 = 'a' | 'b' | 'c' | 'all';
const LINES: Spot<Row4>[] = [
  { k: 'c', x: -4.2, open: 'nxqc', full: 'nxlc', is: V('Đây là dòng thứ ba.', 'That is the third line.') },
  { k: 'all', x: -1.4, open: 'nxqall', full: 'nxlall', is: V('Đây là cả tờ, ba dòng.', 'That is the whole sheet, all three lines.') },
  { k: 'a', x: 1.4, open: 'nxqa', full: 'nxla', is: V('Đây là dòng thứ nhất.', 'That is the first line.') },
  { k: 'b', x: 4.2, open: 'nxqb', full: 'nxlb', is: V('Đây là dòng thứ hai.', 'That is the second line.') },
];
const FAULTS: Told<Row4>[] = [
  { need: 'b', key: 'rv_s69_to_b', words: ['错误', '重'], meant: V('第二行有错误: CHỈ viết lại dòng THỨ HAI.', '第二行有错误: rewrite the SECOND line only.'), said: V('Đúng: dòng hai! Tiếp theo.', 'Right: line two! Next.') },
  { need: 'c', key: 'rv_s69_to_c', words: ['错误', '重'], meant: V('第三行有错误: CHỈ viết lại dòng THỨ BA.', '第三行有错误: rewrite the THIRD line only.'), said: V('Đúng: dòng ba! Tiếp theo.', 'Right: line three! Next.') },
  { need: 'all', key: 'rv_s69_to_all', words: ['错误', '重新'], meant: V('每一行都有错误，请重新开始写: dòng nào cũng sai, làm LẠI TỪ ĐẦU.', '每一行都有错误，请重新开始写: every line is wrong, so start ALL OVER.'), said: V('Đúng: 重新, cả tờ! Cuối cùng.', 'Right: 重新, the whole sheet! One more.') },
  { need: 'a', key: 'rv_s69_to_a', words: ['错误', '重'], meant: V('第一行有错误: CHỈ viết lại dòng THỨ NHẤT.', '第一行有错误: rewrite the FIRST line only.'), said: V('', '') },
];
/** Which word fixes what: one line, the whole sheet, a time, or the result. */
const FIXES: Scene[] = [
  { strip: 'nxseqf', start: '第二行写错了，请□写一遍。', want: '重', signs: ['效果', '重', '说明'], line: 'rv_s69_seq_one', words: ['重'], about: V('Chỉ một dòng có dấu X.', 'Only one line has a cross.'), said: V('Đúng: 重写, viết LẠI một dòng! Tiếp theo.', 'Right: 重写, write that one line AGAIN! Next.'),
    oops: { 效果: ['nxoral', V('效果 là hiệu quả, không đứng trước 写 để nói “viết lại”.', '效果 is a result. It cannot stand before 写 to mean “write again”.')], 说明: ['nxexplain', V('说明 là giải thích. Dòng này sai, cần viết lại, không phải giảng!', '说明 is to explain. This line is wrong and needs writing again, not explaining!')] } },
  { strip: 'nxseqg', start: '整张纸都坏了，我得□开始。', want: '重新', signs: ['重新', '错误', '改'], line: 'rv_s69_seq_whole', words: ['重新'], about: V('Cả tờ giấy rách, dòng nào cũng hỏng.', 'The whole sheet is torn, every line ruined.'), said: V('Đúng: 重新开始, làm lại từ đầu! Còn giờ họp.', 'Right: 重新开始, begin all over! Now the meeting.'),
    oops: { 错误: ['nxfix', V('错误 là lỗi sai, một danh từ. Trước 开始 cần “lại từ đầu”.', '错误 is a mistake, a noun. Before 开始 you need “all over again”.')], 改: ['nxtime', V('改 là sửa đổi. Tờ này hỏng hết, đâu còn gì để sửa!', '改 is to alter. There is nothing left of this sheet to alter!')] } },
  { strip: 'nxseqh', start: '会议时间□到明天了。', want: '改', signs: ['改', '重', '说明书'], line: 'rv_s69_seq_move', words: ['改'], about: V('Lịch chuyển từ hôm nay sang ngày mai.', 'The date moves from today to tomorrow.'), said: V('Đúng: 改到明天, ĐỔI sang mai! Câu cuối.', 'Right: 改到明天, MOVED to tomorrow! Last one.'),
    oops: { 重: ['nxre', V('重 đọc chóng là làm lại. Giờ họp chỉ đổi, không làm lại!', '重, said chóng, is to do again. The meeting is moved, not done again!')], 说明书: ['nxbook', V('说明书 là quyển sách hướng dẫn, đâu dời được giờ họp!', '说明书 is a manual. It cannot move a meeting!')] } },
  { strip: 'nxseqi', start: '这么改以后，□非常好。', want: '效果', signs: ['错误', '说明', '效果'], line: 'rv_s69_seq_good', words: ['效果'], about: V('Trước đỏ, sau xanh, được ba sao.', 'Red before, green after, and three stars.'), said: V('', ''),
    oops: { 错误: ['nxfix', V('错误 rất tốt ư? Lỗi mà tốt thì còn sửa làm gì!', 'A very good 错误? If mistakes were good, why mend them?')], 说明: ['nxexplain', V('说明 là lời giải thích. Ở đây nói kết quả của việc sửa.', '说明 is an explanation. This is about what the change did.')] } },
];

/** The clean sheet: the preview comes first, and then exactly one copy. It asks for no word, so it counts for none. */
let seen = false;
const printOnce: Step = {
  who: 'villager', name: () => REPAIRER, next: 'rv_s69c_pig', apart: true, watch: () => ROOM,
  get label() { return seen ? V('In đúng một tờ', 'Print exactly one') : V('Xem thử trước đã', 'Preview it first'); },
  say: () => seen ? V('Bản xem thử đúng cả ba dòng. Kéo cần MỘT lần thôi!', 'All three lines are right in the preview. Pull the lever ONCE!') : V('Đừng in vội! Bấm xem thử tờ đã sửa trước đã.', 'Don’t print yet! Look at the corrected sheet first.'),
  after: V('Một tờ, đúng một tờ. Máy dừng hẳn, không in thêm!', 'One sheet, and only one. The press stops and prints no more!'),
  enter: () => { seen = false; clearCloth(); clearProps(); show('nxqall', 0, -1.9, 1); place(2.8, 4.8); },
  go: (): Target[] => seen ? [
    { x: -2.4, z: 1.1, reach: 1.3, y: 3.4, id: 'once', button: V('In một tờ', 'Print one'), act: () => { clearCloth(); show('nxsheet', .9, -1.9, 1.15); burst(.9, 2, -1.2, 34, [0xf2c14e, 0xfff3a8, 0xffffff]); solved(lineOf('rv_s69_print')); } },
    { x: 2.6, z: 1.1, reach: 1.3, y: 3.4, id: 'twice', button: V('In hai tờ', 'Print two'), no: V('Giấy dặn ghi một lần thôi. In hai tờ là lại hai địa chỉ, hai làng!', 'The note asks for it once. Two sheets would mean two addresses and two villages again!') },
  ] : [
    { x: -2.4, z: 1.1, reach: 1.3, y: 3.4, id: 'preview', button: V('Xem thử', 'Preview'), act: () => { seen = true; clearCloth(); show('nxpreview', .9, -1.9, 1.15); sfx.good(); paint(); } },
  ],
};

const THREE: Record<string, Step> = {
  rv_s69c_intro: hall(halves(tell({
    who: 'villager', name: () => PRINTER, line: () => 'rv_s69_wrong', next: 'rv_s69c_teach1', watch: ROOM,
    enter: () => { fresh(); show('nxqall', -2.6, -3.8, .95); printer(-.1, -2.6, { r: -.2, mood: 'wave' }); mender(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Bác thợ in giơ tờ địa chỉ lên đèn. Máy chỉ cần viết lại đúng chỗ sai, rồi in MỘT lần. “哪一行有错误？”', 'The printer holds the address sheet up to the lamp. The press only needs the wrong part written again, and printed ONCE. “哪一行有错误？”'),
  }))),
  rv_s69c_teach1: hall(teach({
    who: 'sandy', next: 'rv_s69c_signs',
    list: [
      { ch: '错', word: '错误', only: PARTS.错, say: V('钅 kim loại ở bên trái. Viết 昔 ngày xưa: 错, sai. 错 + 误: LỖI SAI!', '钅, metal, is on the left. Write 昔, long ago: 错, wrong. 错 + 误: a MISTAKE!'), does: alone('nxfix') },
      { ch: '重', word: '重', only: PARTS.重, say: V('Chữ này bạn gặp rồi, đọc zhòng là nặng. Ở đây đọc chóng: LẠI, làm lại!', 'You have met this one, said zhòng: heavy. Here it is said chóng: AGAIN!'), does: alone('nxre') },
      { ch: '新', word: '重新', only: PARTS.新, say: V('亲 ở bên trái. Viết 斤 cái rìu: 新, mới. 重 + 新: LÀM LẠI TỪ ĐẦU!', '亲 is on the left. Write 斤, an axe: 新, new. 重 + 新: START OVER!'), does: alone('nxrestart') },
    ],
    after: V('重写 một dòng, 重新 cả việc. 错误 nhỏ thì sửa nhỏ!', '重写 is one line again, 重新 is the whole job again. A small 错误 needs a small fix!'),
  })),
  rv_s69c_signs: hall(impostor({
    who: 'sandy', words: ['错误', '重', '重新', '月饼', '葡萄', '零食'], next: 'rv_s69c_hear1',
    say: V('Ba tấm nhãn trên bàn, một tấm sai. Tấm nào?', 'Three labels on the table, and one is wrong. Which one?'),
    after: V('Nhãn đúng hết. Giờ nghe nhé!', 'The labels are right. Now listen!'),
    rounds: [
      { said: V('Đúng! Gạch một dòng viết lại là 重写. Thêm lượt nữa.', 'Right! Strike a line and write it again: 重写. Once more.'), stands: [
        { hz: '错误', under: thing('nxfix', .9), no: V('Chữ sai bị khoanh: 错误 đúng rồi.', 'A wrong character ringed: 错误 is right.'), words: ['错误'] },
        { hz: '葡萄', under: thing('nxre', .9), lies: true, truth: '重写', words: ['葡萄', '重'] },
        { hz: '重新开始', under: thing('nxrestart', .9), no: V('Máy tắt, làm lại từ đầu: 重新开始 đúng rồi.', 'Dead computer, start over: 重新开始 is right.'), words: ['重新'] },
      ] },
      { said: V('Đúng! Máy hỏng thì 重新开始. Lượt cuối.', 'Right! A broken computer means 重新开始. Last one.'), stands: [
        { hz: '零食', under: thing('nxrestart', .9), lies: true, truth: '重新开始', words: ['零食', '重新'] },
        { hz: '重写', under: thing('nxre', .9), no: V('Viết lại đúng một dòng: 重写 đúng rồi.', 'One line written again: 重写 is right.'), words: ['重'] },
        { hz: '错误', under: thing('nxfix', .9), no: V('Phát hiện lỗi: 错误 đúng rồi.', 'A mistake found: 错误 is right.'), words: ['错误'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '重写', under: thing('nxre', .9), no: V('Gạch rồi viết lại: 重写 đúng rồi.', 'Struck out and written again: 重写 is right.'), words: ['重'] },
        { hz: '月饼', under: thing('nxfix', .9), lies: true, truth: '错误', words: ['月饼', '错误'] },
        { hz: '重新开始', under: thing('nxrestart', .9), no: V('Làm lại hết: 重新开始 đúng rồi.', 'All over again: 重新开始 is right.'), words: ['重新'] },
      ] },
    ],
  })),
  rv_s69c_hear1: hall(heard(PRINTER, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s69c_ink1', name: () => PRINTER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác thợ in kể mấy lần mình viết sai. Nghe rồi tới đúng hình!', 'The printer remembers some mistakes of their own. Listen, and go to the right picture!'),
    after: V('重写 hay 重新, bạn phân biệt được rồi!', '重写 or 重新, you can tell them apart!'),
  }))),
  rv_s69c_ink1: hall(mend({
    who: 'tripitaka', words: ['错误', '重', '重新'], trace: true, hide: true, next: 'rv_s69c_teach2',
    get only() { return { 错: PARTS.错, 重: PARTS.重, 新: PARTS.新 }; },
    holes: [
      { hz: '错误', at: 0, caption: V('lỗi sai', 'a mistake'), line: '错误' },
      { hz: '重写', at: 0, caption: V('viết lại', 'to write again'), line: '重' },
      { hz: '重新', at: 1, caption: V('làm lại từ đầu', 'all over again'), line: '重新' },
    ],
    say: i => [V('Dầu nhỏ lên tờ giấy! “LỖI SAI”: chữ đầu, 错.', 'Oil on the sheet! “A MISTAKE”: the first character, 错.'), V('“VIẾT LẠI”: chữ đầu, 重, đọc chóng.', '“To WRITE AGAIN”: the first character, 重, said chóng.'), V('“LÀM LẠI TỪ ĐẦU”: chữ cuối, 新.', '“ALL OVER AGAIN”: the last character, 新.')][i],
    after: V('Giờ tới chữ để sửa, và chữ để giải thích!', 'Now the words for changing and explaining!'),
  })),
  rv_s69c_teach2: hall(teach({
    who: 'tripitaka', next: 'rv_s69c_read',
    list: [
      { ch: '改', word: '改', only: PARTS.改, say: V('己 ở bên trái. Viết 攵 tay cầm gậy: 改, SỬA, ĐỔI!', '己 is on the left. Write 攵, a hand with a stick: 改, to CHANGE, to correct!'), does: alone('nxtime') },
      { ch: '明', word: '说明', only: PARTS.明, say: V('日 mặt trời ở bên trái. Viết 月 mặt trăng: 明, sáng. 说 + 明: GIẢI THÍCH cho sáng tỏ!', '日, the sun, is on the left. Write 月, the moon: 明, bright. 说 + 明: to make it clear, EXPLAIN!'), does: alone('nxexplain') },
      { ch: '效', word: '效果', only: PARTS.效, say: V('交 ở bên trái. Viết 攵: 效, hiệu nghiệm. 效 + 果 quả: HIỆU QUẢ!', '交 is on the left. Write 攵: 效, to work. 效 + 果, fruit: the RESULT!'), does: alone('nxoral') },
    ],
    after: V('改 xong, 说明 cho mọi người, rồi xem 效果!', '改 it, 说明 it to everyone, then look at the 效果!'),
  })),
  rv_s69c_read: hall(readTo({
    who: 'sandy', name: V('Giấy trên bảng tin', 'Notes on the notice board'), label: GO, button: HERE, words: ['改', '说明', '效果'], row: NEWS, next: 'rv_s69c_hear2',
    say: V('Bảng tin có ba mẩu giấy. Đọc từng mẩu: nó nói về hình nào?', 'There are three notes on the notice board. Read each one: which picture is it about?'),
    after: V('Bạn đọc rất chuẩn!', 'Spot-on reading!'),
    notices: [
      { line: 'rv_s69_time', words: ['改'], need: 'time', meant: LINE_C.time, said: V('Đúng: họp dời sang mai! Tiếp theo.', 'Right: the meeting moves to tomorrow! Next.') },
      { line: 'rv_s69_explain', words: ['说明'], need: 'explain', meant: LINE_C.explain, said: V('Đúng: giải thích cho cả nhóm! Còn một.', 'Right: explaining it to everyone! One left.') },
      { line: 'rv_s69_oral', words: ['效果'], need: 'oral', meant: LINE_C.oral, said: V('', '') },
    ],
  })),
  rv_s69c_hear2: hall(heard(REPAIRER, hearFour({
    row: NEWS, calls: NEWS_CALLS, next: 'rv_s69c_say', name: () => REPAIRER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô thợ sửa máy đọc bảng tin. Nghe rồi tới đúng hình!', 'The repairer reads the notice board. Listen, and go to the right picture!'),
    after: V('Tai bạn hiệu quả thật!', 'Those ears work very well!'),
  }))),
  rv_s69c_say: hall(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['错误', '以后', '马上', '这个', '写', '错', '请', '重', '老师', '时间', '改', '明天'], whole: true, next: 'rv_s69c_ink2',
    after: V('Cả ca đồng ý! Viết bản dặn cho người sau.', 'The whole shift agrees! Write the note for the next operator.'), rounds: ASKS_C,
  }))),
  rv_s69c_ink2: hall(mend({
    who: 'tripitaka', words: ['改', '说明', '效果', '错误'], hide: true, next: 'rv_s69c_lines',
    get only() { return { 改: PARTS.改, 明: PARTS.明, 效: PARTS.效, 错: PARTS.错 }; },
    holes: [
      { hz: '改正', at: 0, caption: V('sửa cho đúng', 'to put right'), line: '改' },
      { hz: '说明', at: 1, caption: V('giải thích', 'to explain'), line: '说明' },
      { hz: '效果', at: 0, caption: V('hiệu quả', 'the result'), line: '效果' },
      { hz: '错误', at: 0, caption: V('lỗi sai', 'a mistake'), line: '错误' },
    ],
    say: i => [V('Viết bản dặn từ trí nhớ! “SỬA cho đúng”: chữ đầu, 改.', 'Write the note from memory! “To PUT RIGHT”: the first character, 改.'), V('“GIẢI THÍCH”: chữ cuối, 明.', '“To EXPLAIN”: the last character, 明.'), V('“HIỆU QUẢ”: chữ đầu, 效.', '“The RESULT”: the first character, 效.'), V('“LỖI SAI”: chữ đầu, 错.', '“A MISTAKE”: the first character, 错.')][i],
    after: V('Giờ nghe xem dòng nào sai!', 'Now listen for which line is wrong!'),
  })),
  rv_s69c_lines: hall(heard(PRINTER, filling(LINES, FAULTS, {
    label: V('Nghe rồi chọn chỗ viết lại', 'Listen and choose what to rewrite'), words: ['错误', '重', '重新'], next: 'rv_s69c_fixes', button: V('Viết lại', 'Rewrite'), slip: 'nxsorry',
    say: V('Ba dòng địa chỉ, và cả tờ. Nghe xem dòng nào sai: 重写 một dòng, hay 重新 cả tờ?', 'Three lines of the address, and the whole sheet. Listen for the wrong one: 重写 one line, or 重新 the lot?'),
    oops: V('Máy nhả ra một tờ giấy lịch sự: “对不起！” Nghe lại nhé.', 'The press prints a very polite slip: “对不起！” Listen again.'), after: V('Dòng sai nào cũng được viết lại!', 'Every wrong line has been written again!'),
  }))),
  rv_s69c_fixes: hall(finishing(FIXES, {
    who: 'sandy', name: () => V('Bản dặn cho người sau', 'The note for the next operator'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['重', '重新', '改', '效果'], next: 'rv_s69c_print', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Bản dặn rõ ràng rồi. Giờ in tờ đã sửa!', 'The note is clear. Now print the corrected sheet!'),
  })),
  rv_s69c_print: hall(printOnce),
  rv_s69c_pig: hall(readable(lies({
    words: ['错误', '重新', '改', '说明'], next: 'rv_s69c_film',
    say: V('Lượt hai: Bát Giới đọc bảng tin cho cả ca. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy reads the board to the whole shift. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đòi 重新 ăn tối. Cả ca đồng thanh: không!', 'Pigsy asks to have supper 重新. The whole shift says: no!'),
    rounds: [
      { line: lineOf('rv_s69_fix'), honest: true, words: ['错误'], no: V('Chữ sai được sửa ngay: 发现错误，马上改正 đúng rồi!', 'The wrong character is mended at once: that is true!'), scene: () => show('nxfix', 1.4, .1, .95) },
      { line: lineOf('rv_s69_pc2'), honest: false, words: ['重新'], no: V('Đây là giờ họp dời sang mai, đâu có máy tính hỏng!', 'That is a meeting moved to tomorrow. No computer is broken!'), scene: () => show('nxtime', 1.4, .1, .95) },
      { line: lineOf('rv_s69_time'), honest: true, words: ['改'], no: V('Hôm nay gạch đi, họp ngày mai: 改到明天 đúng rồi!', 'Today struck out, the meeting tomorrow: 改到明天 is true!'), scene: () => show('nxtime', 1.4, .1, .95) },
      { line: lineOf('rv_s69_explain'), honest: false, words: ['说明'], no: V('Đây là người tập nói một mình, đâu có ai nghe giải thích!', 'That is somebody practising alone. Nobody is having anything explained!'), scene: () => show('nxoral', 1.4, .1, .95) },
    ],
  }))),
  rv_s69c_film: hall(halves(tell({
    who: 'villager', name: () => REPAIRER, line: () => 'rv_s69_shop', next: 'rv_s69c_end', watch: ROOM,
    enter: () => { show('nxshop', -2.6, -3.8, 1); printer(-.1, -2.7, { r: .2, mood: 'cheer' }); mender(1.8, -2.6, { r: -.2 }); place(4.9, .7); sfx.good(); burst(-2.6, 1.4, -3.4, 34, [0xf2c14e, 0xfff3a8, 0xffffff]); },
    text: () => V('Trên tờ giấy sạch hiện ra tên tiệm quần áo đã may đôi ủng hình cá cho người đưa thư! “这双鱼靴子是小河服装店做的。”', 'On the clean sheet appears the name of the clothing shop that supplied the carrier’s fish-shaped boots! “这双鱼靴子是小河服装店做的。”'),
  }))),
  rv_s69c_end: hall({
    who: 'wukong', read: true, apart: true, next: 'rv_s70a_intro', watch: () => ROOM, card: () => wonCard(MANUAL_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s69a_intro') }],
    enter: () => { show('nxshop', -2.6, -3.8, 1); printer(-.1, -2.7, { r: .2, mood: 'cheer' }); mender(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...MANUAL_C); sfx.win(); say(lineOf('rv_s69_done')); },
    say: V('Máy in nghỉ rồi. Hôm khác cả nhóm sẽ tới tiệm quần áo hỏi về đôi ủng!', 'The press is at rest. Another day everyone will visit the clothing shop and ask about the boots!'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s69a_intro'], [TWO, 'rv_s69b_intro'], [THREE, 'rv_s69c_intro']] as const) onMeadow(steps, from, V('Đọc lại dòng ấy', 'Read that line again'));
