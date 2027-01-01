// A bell in a dream (design/stage-73-plan.md): Stage 73, the twentieth of Land 4 (HSK 4).
// Chapter 73A tidies the courtyard and puts the wash kit back shelf by shelf, chapter 73B reads a day backwards and follows the old bell rope, and chapter 73C tells lying down, sleeping, dreaming and waking apart until the pillow rings.
// The bell is a recording of a school roll call under Pigsy's pillow: it plays only while his head is heavy on it. A wrong shelf drops towels, and nothing is lost.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, to, type Step } from '../play/play';
import { clearCloth, type Guest, type Thing } from '../world/picnic';
import { burst } from '../world/scene';
import { craft, fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). 着 is read zháo here, and keeps a record of its own beside 着 (zhe). */
export const ASLEEP = '着:hsk4_0920';
export const BELL_A = ['院子', '收拾', '整理', '毛巾', '纸巾', '牙膏', '厕所'];
export const BELL_B = ['卫生', '日常', '平常', '散步', '外出', '晚安', '早晨'];
export const BELL_C = ['醒', ASLEEP, '做梦', '梦', '困', '躺'];

type Both = ReturnType<typeof V>;
const NANA = V('Bà của Tiểu Mãn', 'Xiaoman’s grandmother');
const DAWN = .02, DUSK = -.3;

/** In the courtyard, with the light it has at that time of day. */
const yard = (s: Step, light = DAWN): Step => { const { enter } = s; return at('portrait')(Object.assign(s, { enter: () => { hour(light); enter?.(); } })); };
const night = (s: Step): Step => yard(s, DUSK);
/** Somebody else than the one who stands there is heard. */
const heard = (s: Step): Step => Object.assign(s, { name: () => NANA });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const nana: Put = (x, z, more = {}) => put('nainai', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Pigsy is the one on the mat: the one who walks with the friends stays out of the picture. */
const away = (): void => pig(40, -20);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
/** What a chapter's orders do: somebody is glad when it is right, and something silly happens when it is not. */
const acts = (turn: () => number, good: readonly Thing[], bad: Thing) => (right: boolean): void => {
  clearCloth(); if (right) nana(-1.6, .3, { r: .4, mood: 'cheer' }); else nana(-1.6, .3, { r: .4, mood: 'sad' });
  show(right ? good[turn()] : bad, 1.2, 0, .9); poof(right);
};

// ---- Chapter 73A: Tidy the courtyard ------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  yard: one(0, 'slyard', 'Sân có hàng rào, hoa và bà cụ: 在院子里种花.', 'A fence, flowers and an old lady: 在院子里种花.', .9),
  tidy: one(1, 'sltidy', 'Có người cầm chổi bên cái thùng: 收拾房间.', 'Somebody with a broom beside a crate: 收拾房间.', .9),
  sort: one(2, 'slsort', 'Ba tập hồ sơ xếp theo số: 整理资料.', 'Three folders in the order of their numbers: 整理资料.', .9),
  towel: one(3, 'sltowel', 'Mặt còn ướt, khăn treo trên giá: 用毛巾擦干.', 'A wet face, and a towel on the rail: 用毛巾擦干.', .9),
};
const LINE_A = {
  yard: V('奶奶在院子里种了很多花: trong SÂN.', '奶奶在院子里种了很多花: in the COURTYARD.'),
  tidy: V('我们赶紧收拾房间吧: DỌN DẸP phòng.', '我们赶紧收拾房间吧: let’s TIDY the room.'),
  sort: V('我在整理桌子上的资料: SẮP XẾP tài liệu.', '我在整理桌子上的资料: I SORT OUT the papers.'),
  towel: V('记得用干毛巾擦干: lau bằng KHĂN.', '记得用干毛巾擦干: dry it with a TOWEL.'),
  tissue: V('能给我一张纸巾吗: xin một tờ KHĂN GIẤY.', '能给我一张纸巾吗: may I have a TISSUE?'),
  paste: V('家里没有牙膏了: hết KEM ĐÁNH RĂNG.', '家里没有牙膏了: we have no TOOTHPASTE left.'),
  wc: V('请问，厕所在哪儿: NHÀ VỆ SINH ở đâu?', '请问，厕所在哪儿: where is the TOILET?'),
};
const CALLS_A: Call[] = [
  { need: 'sort', words: ['整理'], short: 'rv_s73_sort', full: 'rv_s73_sort_not', meant: LINE_A.sort },
  { need: 'yard', words: ['院子'], short: 'rv_s73_yard', full: 'rv_s73_yard_not', meant: LINE_A.yard },
  { need: 'towel', words: ['毛巾'], short: 'rv_s73_towel', full: 'rv_s73_towel_not', meant: LINE_A.towel },
  { need: 'tidy', words: ['收拾'], short: 'rv_s73_tidy', full: 'rv_s73_tidy_not', meant: LINE_A.tidy },
];
const KIT: Row = {
  paste: one(0, 'slpaste', 'Tuýp kem cạnh bàn chải: 没有牙膏了.', 'A tube beside a brush: 没有牙膏了.', .9),
  wc: one(1, 'slwc', 'Người đứng hỏi trước cánh cửa WC: 厕所在哪儿.', 'Somebody asks at a door that says WC: 厕所在哪儿.', .9),
  spare: spare(2),
  tissue: one(3, 'sltissue', 'Đưa tay xin một tờ giấy: 一张纸巾.', 'A hand asks for a sheet of paper: 一张纸巾.', .9),
};
const KIT_CALLS: Call[] = [
  { need: 'tissue', words: ['纸巾'], short: 'rv_s73_tissue', full: 'rv_s73_tissue_not', meant: LINE_A.tissue },
  { need: 'wc', words: ['厕所'], short: 'rv_s73_wc', full: 'rv_s73_wc_not', meant: LINE_A.wc },
  { need: 'paste', words: ['牙膏'], short: 'rv_s73_paste', full: 'rv_s73_paste_not', meant: LINE_A.paste },
];

let turnA = 0;
const askA = (): void => { nana(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['sltidy', 'sltowel', 'slpaste'] as const)[turnA] ?? 'slpaste', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['slyard', 'sltowel', 'slpaste'], 'sltower');
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['我们一起', '月亮一起'], ['收拾', '唱歌'], ['院子', '考试']], want: ['我们一起', '收拾', '院子'], about: ['一起', '收拾', '院子'], line: lineOf('rv_s73_ask_yard'), does: actA,
    say: V('Sân bừa quá! Nói: CHÚNG TA CÙNG DỌN SÂN.', 'What a mess! Say: WE TIDY THE COURTYARD TOGETHER.'), said: V('Ai cũng xắn tay áo. Giờ tới mấy cái khăn.', 'Everybody rolls up their sleeves. Now for the towels.'),
    gag: got => told(got.join(''), `${{ 我们一起: 'Chúng ta cùng', 月亮一起: 'Mặt trăng cùng' }[got[0]]} ${{ 收拾: 'dọn', 唱歌: 'hát' }[got[1]]} ${{ 院子: 'sân', 考试: 'bài thi' }[got[2]]}.`, `${{ 我们一起: 'We', 月亮一起: 'The moon and all' }[got[0]]} ${{ 收拾: 'tidy', 唱歌: 'sing' }[got[1]]} the ${{ 院子: 'courtyard', 考试: 'exam' }[got[2]]}.`, [
      V('Mặt trăng chưa dậy, khăn đổ cả đống. CHÚNG TA CÙNG là 我们一起.', 'The moon is not up yet, and the towels topple. WE TOGETHER is 我们一起.'), V('Bát Giới hát, một chồng khăn đổ xuống đầu. DỌN là 收拾.', 'Pigsy sings, and towels rain on his head. To TIDY is 收拾.'), V('Cả nhà ngồi làm bài thi giữa sân. SÂN là 院子.', 'Everybody sits an exam in the middle of the yard. The COURTYARD is 院子.')], got, ['我们一起', '收拾', '院子']) },
  { slots: [['请把', '请让'], ['毛巾', '面包'], ['放好', '吃完']], want: ['请把', '毛巾', '放好'], about: ['请', '毛巾', '放'], line: lineOf('rv_s73_ask_towel'), does: actA,
    say: V('Khăn vắt khắp nơi. Nói: XIN CẤT KHĂN CHO GỌN.', 'There are towels everywhere. Say: PLEASE PUT THE TOWELS AWAY.'), said: V('Khăn gấp vuông vức! Còn thiếu kem đánh răng.', 'Folded and square! Now there is no toothpaste.'),
    gag: got => told(got.join(''), `${{ 请把: 'Xin', 请让: 'Xin cho phép' }[got[0]]} ${{ 放好: 'cất', 吃完: 'ăn hết' }[got[2]]} ${{ 毛巾: 'khăn', 面包: 'bánh mì' }[got[1]]}.`, `Please ${{ 请把: '', 请让: 'let me ' }[got[0]]}${{ 放好: 'put away', 吃完: 'eat up' }[got[2]]} the ${{ 毛巾: 'towels', 面包: 'bread' }[got[1]]}.`, [
      V('Một tấm khăn tưởng được đi chơi, bay mất. XIN ĐEM… là 请把.', 'A towel thinks it may go out, and flies off. PLEASE TAKE… is 请把.'), V('Ổ bánh mì chui lên giá phơi. KHĂN là 毛巾.', 'A loaf climbs onto the towel rail. A TOWEL is 毛巾.'), V('Bát Giới ngậm khăn vào miệng, rồi nhăn mặt. CẤT CHO GỌN là 放好.', 'Pigsy tries a bite of towel and pulls a face. To PUT AWAY is 放好.')], got, ['请把', '毛巾', '放好']) },
  { slots: [['我去买', '我去吃'], ['一支', '一头'], ['牙膏', '老虎']], want: ['我去买', '一支', '牙膏'], about: ['买', '一', '牙膏'], line: lineOf('rv_s73_ask_paste'), does: actA,
    say: V('Tuýp kem đã bẹp dí. Nói: TÔI ĐI MUA MỘT TUÝP KEM ĐÁNH RĂNG.', 'The tube is flat. Say: I’LL GO AND BUY A TUBE OF TOOTHPASTE.'),
    gag: got => told(got.join(''), `${{ 我去买: 'Tôi đi mua', 我去吃: 'Tôi đi ăn' }[got[0]]} một ${{ 一支: 'tuýp', 一头: 'con' }[got[1]]} ${{ 牙膏: 'kem đánh răng', 老虎: 'hổ' }[got[2]]}.`, `I’ll go and ${{ 我去买: 'buy', 我去吃: 'eat' }[got[0]]} ${{ 一支: 'a tube of', 一头: 'a head of' }[got[1]]} ${{ 牙膏: 'toothpaste', 老虎: 'tiger' }[got[2]]}.`, [
      V('Cả nhà đánh răng bằng… nước mắt. ĐI MUA là 去买.', 'Everybody brushes with tears instead. To go and BUY is 去买.'), V('Kem đánh răng mà tính bằng “con” thì chạy mất. MỘT TUÝP là 一支.', 'Toothpaste counted like cattle runs away. A TUBE is 一支.'), V('Con hổ há miệng ra: “Đánh răng cho ta nào!” KEM ĐÁNH RĂNG là 牙膏.', 'A tiger opens wide: “Brush mine!” TOOTHPASTE is 牙膏.')], got, ['我去买', '一支', '牙膏']) },
];

type Shelf = 'towel' | 'tissue' | 'paste' | 'wc';
const SHELVES: Spot<Shelf>[] = [
  { k: 'paste', x: -4.2, open: 'slqpaste', full: 'sllpaste', is: V('Chỗ này là cái cốc đựng bàn chải.', 'This is the cup for brushes.') },
  { k: 'towel', x: -1.4, open: 'slqtowel', full: 'slltowel', is: V('Chỗ này là giá treo khăn.', 'This is the towel rail.') },
  { k: 'wc', x: 1.4, open: 'slqwc', full: 'sllwc', is: V('Chỗ này là nhà vệ sinh.', 'This is the toilet.') },
  { k: 'tissue', x: 4.2, open: 'slqtissue', full: 'slltissue', is: V('Chỗ này là cái bàn nhỏ.', 'This is the little table.') },
];
const BACK: Told<Shelf>[] = [
  { need: 'towel', key: 'rv_s73_to_towel', words: ['毛巾'], meant: V('请把毛巾放到架子上: KHĂN treo lên giá.', '请把毛巾放到架子上: the TOWEL goes on the rail.'), said: V('Đúng: khăn đã lên giá! Tiếp theo.', 'Right: the towel is on the rail! Next.') },
  { need: 'tissue', key: 'rv_s73_to_tissue', words: ['纸巾'], meant: V('请把纸巾放到桌子上: KHĂN GIẤY để lên bàn.', '请把纸巾放到桌子上: the TISSUES go on the table.'), said: V('Đúng: gói khăn giấy nằm trên bàn! Còn hai món.', 'Right: the tissues are on the table! Two to go.') },
  { need: 'paste', key: 'rv_s73_to_paste', words: ['牙膏'], meant: V('请把牙膏放到杯子里: KEM ĐÁNH RĂNG vào cốc.', '请把牙膏放到杯子里: the TOOTHPASTE goes in the cup.'), said: V('Đúng: tuýp mới đứng trong cốc! Món cuối.', 'Right: the new tube stands in the cup! Last one.') },
  { need: 'wc', key: 'rv_s73_to_wc', words: ['厕所'], meant: V('请把脏水倒进厕所里: nước bẩn đổ vào NHÀ VỆ SINH.', '请把脏水倒进厕所里: the dirty water goes down the TOILET.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s73a_intro: yard(halves(tell({
    who: 'villager', name: () => NANA, line: () => 'rv_s73_come', next: 'rv_s73a_teach1', watch: ROOM,
    enter: () => { fresh(); away(); show('slpig', -2.2, -3.6, .95); nana(.2, -2.6, { r: -.2, mood: 'wave' }); put('likeness', 1.8, -2.5, { r: -.4 }); place(4.9, .7); },
    text: () => V('Chuông ở sân này đã im bặt. Nó chỉ kêu khi Bát Giới ngủ, mà hắn cứ bật dậy khoe “kêu rồi!”. Bà bảo: “我们一起把院子收拾一下吧。”', 'The bell of this courtyard has gone silent. It only rings while Pigsy sleeps, and he keeps jumping up to say “it works!”. Grandmother says: “我们一起把院子收拾一下吧。”'),
  }))),
  rv_s73a_teach1: yard(teach({
    who: 'sandy', next: 'rv_s73a_signs',
    list: [
      { ch: '院', word: '院子', only: PARTS.院, say: V('阝 bức tường đất ở bên trái. Viết 完 ở bên phải: 院. 院 + 子: cái SÂN!', '阝, an earth wall, is on the left. Write 完 on the right: 院. 院 + 子: a COURTYARD!'), does: alone('slyard') },
      { ch: '收', word: '收拾', only: PARTS.收, say: V('Bên trái có sẵn. Viết 攵 bàn tay cầm que ở bên phải: 收, gom lại. 收 + 拾: DỌN DẸP!', 'The left side is there. Write 攵, a hand with a stick: 收, to gather in. 收 + 拾: to TIDY UP!'), does: alone('sltidy') },
      { ch: '整', word: '整理', only: PARTS.整, say: V('Phần trên có sẵn. Viết 正 ngay ngắn ở dưới: 整. 整 + 理: SẮP XẾP!', 'The top is there. Write 正, straight, below: 整. 整 + 理: to SORT OUT!'), does: alone('slsort') },
      { ch: '毛', word: '毛巾', say: V('毛 là sợi lông. 毛 + 巾 tấm vải: cái KHĂN lông!', '毛 is fur, soft threads. 毛 + 巾, a cloth: a TOWEL!'), does: alone('sltowel') },
    ],
    after: V('院子 thì 收拾, giấy tờ thì 整理, còn mặt thì lau bằng 毛巾!', 'You 收拾 the 院子, you 整理 papers, and you dry your face with a 毛巾!'),
  })),
  rv_s73a_signs: yard(impostor({
    who: 'sandy', words: ['院子', '收拾', '整理', '毛巾', '工资', '加班', '粗心'], next: 'rv_s73a_hear1',
    say: V('Gió thổi bay nhãn, mỗi lượt có một nhãn dán nhầm. Tấm nào?', 'The wind has moved the labels, and each time one of them is wrong. Which one?'),
    after: V('Nhãn về đúng chỗ. Giờ nghe bà dặn!', 'The labels are back. Now listen to Grandmother!'),
    rounds: [
      { said: V('Đúng! Cái chổi và thùng đồ là 收拾. Thêm lượt nữa.', 'Right! A broom and a crate are 收拾. Once more.'), stands: [
        { hz: '院子', under: thing('slyard', .9), no: V('Hàng rào và hoa: 院子 đúng rồi.', 'A fence and flowers: 院子 is right.'), words: ['院子'] },
        { hz: '加班', under: thing('sltidy', .9), lies: true, truth: '收拾', words: ['加班', '收拾'] },
        { hz: '毛巾', under: thing('sltowel', .9), no: V('Khăn treo trên giá: 毛巾 đúng rồi.', 'A towel on the rail: 毛巾 is right.'), words: ['毛巾'] },
      ] },
      { said: V('Đúng! Ba tập xếp theo số là 整理. Lượt cuối.', 'Right! Three folders in order are 整理. Last one.'), stands: [
        { hz: '工资', under: thing('slsort', .9), lies: true, truth: '整理', words: ['工资', '整理'] },
        { hz: '收拾', under: thing('sltidy', .9), no: V('Người cầm chổi: 收拾 đúng rồi.', 'Somebody with a broom: 收拾 is right.'), words: ['收拾'] },
        { hz: '院子', under: thing('slyard', .9), no: V('Cái sân có cây có hoa: 院子 đúng rồi.', 'A yard with a tree and flowers: 院子 is right.'), words: ['院子'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '整理', under: thing('slsort', .9), no: V('Xếp 1, 2, 3 ngay ngắn: 整理 đúng rồi.', '1, 2, 3 in a row: 整理 is right.'), words: ['整理'] },
        { hz: '毛巾', under: thing('sltowel', .9), no: V('Mặt ướt, khăn khô: 毛巾 đúng rồi.', 'A wet face and a dry towel: 毛巾 is right.'), words: ['毛巾'] },
        { hz: '粗心', under: thing('slyard', .9), lies: true, truth: '院子', words: ['粗心', '院子'] },
      ] },
    ],
  })),
  rv_s73a_hear1: yard(heard(hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s73a_ink1', name: () => NANA, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà vừa quét sân vừa nói. Nghe rồi tới đúng hình!', 'Grandmother talks as she sweeps. Listen, and go to the right picture!'),
    after: V('Bốn việc trong sân, bạn nghe ra cả bốn!', 'Four things about the yard, and you heard them all!'),
  }))),
  rv_s73a_ink1: yard(mend({
    who: 'tripitaka', words: ['院子', '收拾', '整理', '毛巾'], trace: true, hide: true, next: 'rv_s73a_teach2',
    get only() { return { 院: PARTS.院, 收: PARTS.收, 整: PARTS.整 }; },
    holes: [
      { hz: '院子', at: 0, caption: V('cái sân', 'a courtyard'), line: '院子' },
      { hz: '收拾', at: 0, caption: V('dọn dẹp', 'to tidy up'), line: '收拾' },
      { hz: '整理', at: 0, caption: V('sắp xếp', 'to sort out'), line: '整理' },
      { hz: '毛巾', at: 0, caption: V('cái khăn', 'a towel'), line: '毛巾' },
    ],
    say: i => [V('Nước đổ lên bảng phân việc! “Cái SÂN”: chữ đầu, 院.', 'Water on the list of jobs! “COURTYARD”: the first character, 院.'), V('“DỌN DẸP”: chữ đầu, 收.', '“To TIDY UP”: the first character, 收.'), V('“SẮP XẾP”: chữ đầu, 整.', '“To SORT OUT”: the first character, 整.'), V('“Cái KHĂN”: chữ đầu, 毛.', '“A TOWEL”: the first character, 毛.')][i],
    after: V('Bảng đã rõ. Còn đồ rửa mặt nữa!', 'The list is clear again. There is still the wash kit!'),
  })),
  rv_s73a_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s73a_read',
    list: [
      { ch: '纸', word: '纸巾', only: PARTS.纸, say: V('纟 sợi tơ ở bên trái. Viết 氏 ở bên phải: 纸, giấy. 纸 + 巾: KHĂN GIẤY!', '纟, a silk thread, is on the left. Write 氏: 纸, paper. 纸 + 巾: a TISSUE!'), does: alone('sltissue') },
      { ch: '膏', word: '牙膏', only: PARTS.膏, say: V('高 cao ở trên có sẵn. Viết 月 ở dưới: 膏, chất sệt. 牙 răng + 膏: KEM ĐÁNH RĂNG!', '高 is there on top. Write 月 below: 膏, a paste. 牙, tooth + 膏: TOOTHPASTE!'), does: alone('slpaste') },
      { ch: '厕', word: '厕所', only: PARTS.厕, say: V('厂 mái che có sẵn. Viết 则 ở trong: 厕. 厕 + 所 nơi chốn: NHÀ VỆ SINH!', '厂, a roof, is there. Write 则 inside: 厕. 厕 + 所, a place: a TOILET!'), does: alone('slwc') },
    ],
    after: V('纸巾, 牙膏, 厕所: ba chữ ai cũng phải biết!', '纸巾, 牙膏, 厕所: three words everybody needs!'),
  })),
  rv_s73a_read: yard(readTo({
    who: 'sandy', name: V('Giấy nhắn cạnh bồn rửa', 'Notes by the basin'), label: GO, button: HERE, words: ['纸巾', '牙膏', '厕所'], row: KIT, next: 'rv_s73a_hear2',
    say: V('Ba mẩu giấy dán cạnh bồn rửa. Đọc từng mẩu: nó nói về hình nào?', 'Three notes are stuck by the basin. Read each one: which picture is it about?'),
    after: V('Đọc trôi chảy!', 'You read them all!'),
    notices: [
      { line: 'rv_s73_paste', words: ['牙膏'], need: 'paste', meant: LINE_A.paste, said: V('Đúng: hết kem rồi! Mẩu tiếp theo.', 'Right: we are out of toothpaste! Next note.') },
      { line: 'rv_s73_tissue', words: ['纸巾'], need: 'tissue', meant: LINE_A.tissue, said: V('Đúng: xin một tờ giấy! Còn một mẩu.', 'Right: a tissue, please! One left.') },
      { line: 'rv_s73_wc', words: ['厕所'], need: 'wc', meant: LINE_A.wc, said: V('', '') },
    ],
  })),
  rv_s73a_hear2: yard(heard(hearFour({
    row: KIT, calls: KIT_CALLS, next: 'rv_s73a_say', name: () => NANA, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà hỏi với từ trong nhà ra. Nghe rồi tới đúng hình!', 'Grandmother calls out from indoors. Listen, and go to the right picture!'),
    after: V('Tai thính thật!', 'Sharp ears!'),
  }))),
  rv_s73a_say: yard(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['一起', '收拾', '院子', '请', '毛巾', '放', '买', '一', '牙膏'], whole: true, next: 'rv_s73a_ink2',
    after: V('Sân gọn hẳn. Ghi nhãn cho các giá nào!', 'The yard looks tidy. Now label the shelves!'), rounds: ASKS_A,
  }))),
  rv_s73a_ink2: yard(mend({
    who: 'tripitaka', words: ['纸巾', '牙膏', '厕所', '院子'], hide: true, next: 'rv_s73a_shelves',
    get only() { return { 纸: PARTS.纸, 膏: PARTS.膏, 厕: PARTS.厕, 院: PARTS.院 }; },
    holes: [
      { hz: '纸巾', at: 0, caption: V('khăn giấy', 'a tissue'), line: '纸巾' },
      { hz: '牙膏', at: 1, caption: V('kem đánh răng', 'toothpaste'), line: '牙膏' },
      { hz: '厕所', at: 0, caption: V('nhà vệ sinh', 'a toilet'), line: '厕所' },
      { hz: '院子', at: 0, caption: V('cái sân', 'a courtyard'), line: '院子' },
    ],
    say: i => [V('Viết nhãn từ trí nhớ! “KHĂN GIẤY”: chữ đầu, 纸.', 'Write the labels from memory! “TISSUE”: the first character, 纸.'), V('“KEM ĐÁNH RĂNG”: chữ cuối, 膏.', '“TOOTHPASTE”: the last character, 膏.'), V('“NHÀ VỆ SINH”: chữ đầu, 厕.', '“TOILET”: the first character, 厕.'), V('“Cái SÂN”: chữ đầu, 院.', '“COURTYARD”: the first character, 院.')][i],
    after: V('Nhãn dán xong. Giờ cất từng món về chỗ!', 'The labels are on. Now put each thing back!'),
  })),
  rv_s73a_shelves: yard(heard(filling(SHELVES, BACK, {
    label: V('Nghe rồi cất đúng chỗ', 'Listen and put it back'), words: ['毛巾', '纸巾', '牙膏', '厕所'], next: 'rv_s73a_pig', button: V('Để vào đây', 'Put it here'), slip: 'sltower',
    say: V('Bà đọc tên từng món. Nghe xem món gì, rồi đem tới đúng chỗ!', 'Grandmother names one thing at a time. Listen for what it is, and take it where it belongs!'),
    oops: V('Cả chồng khăn đổ ụp xuống! Không sao, nghe lại nhé.', 'A whole tower of towels tumbles down! No harm done. Listen again.'), after: V('Món nào về chỗ nấy. Cái sân thoáng hẳn!', 'Everything is in its place. The yard can breathe!'),
  }))),
  rv_s73a_pig: yard(readable(lies({
    words: ['整理', '毛巾', '纸巾', '厕所'], next: 'rv_s73a_end',
    say: V('Bát Giới ngái ngủ đọc tranh. Khớp thì tới 对, không khớp thì tới 不对!', 'A sleepy Pigsy reads the pictures out. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo hắn đã “整理” giấc ngủ rất cẩn thận.', 'Pigsy says that he has been sorting out his sleep with great care.'),
    rounds: [
      { line: lineOf('rv_s73_sort'), honest: true, words: ['整理'], no: V('Ba tập hồ sơ xếp ngay ngắn: 整理资料 nói đúng!', 'Three folders in order: 整理资料 is true!'), scene: () => show('slsort', 1.4, .1, .95) },
      { line: lineOf('rv_s73_towel'), honest: false, words: ['毛巾'], no: V('Đây là tuýp kem, đâu có khăn nào!', 'That is a tube of toothpaste. There is no towel!'), scene: () => show('slpaste', 1.4, .1, .95) },
      { line: lineOf('rv_s73_wc'), honest: true, words: ['厕所'], no: V('Đứng hỏi trước cửa WC: 厕所在哪儿 nói đúng!', 'A question at the WC door: 厕所在哪儿 is true!'), scene: () => show('slwc', 1.4, .1, .95) },
      { line: lineOf('rv_s73_tissue'), honest: false, words: ['纸巾'], no: V('Người này cầm chổi dọn dẹp, đâu có xin khăn giấy!', 'This one is sweeping. Nobody asks for a tissue!'), scene: () => show('sltidy', 1.4, .1, .95) },
    ],
  }))),
  rv_s73a_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s73b_intro', watch: () => ROOM, card: () => wonCard(BELL_A, g),
    enter: () => { away(); show('slhook', -2.6, -3.8, .95); nana(.4, -2.7, { r: -.2, mood: 'cheer' }); put('likeness', 1.9, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...BELL_A); sfx.win(); },
    say: V('Dọn xong lộ ra một cái móc trên cột, trống không. Chuông từng treo ở đây! Thế tiếng kêu kia từ đâu ra? Nghỉ ở đây hay đi tiếp?', 'Under the clutter there is an empty hook on a post. The bell hung here! So where is that ringing coming from? Rest here, or go on?'),
  }),
};

// ---- Chapter 73B: A day in reverse --------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  clean: one(0, 'slclean', 'Rửa tay, bát sạch bóng: 注意饮食卫生.', 'Washed hands and a shining bowl: 注意饮食卫生.', .9),
  daily: one(1, 'sldaily', 'Tờ lịch ngày nào cũng có dấu: 日常生活.', 'A calendar ticked every single day: 日常生活.', .9),
  usual: one(2, 'slusual', 'Đồng hồ bảy rưỡi, Bát Giới mở mắt: 平常七点半起床.', 'The clock says half past seven, and Pigsy opens his eyes: 平常七点半起床.', .9),
  stroll: one(3, 'slstroll', 'Ăn tối xong, hai người dạo dưới trăng: 去公园散步.', 'After dinner, two stroll under the moon: 去公园散步.', .9),
};
const LINE_B = {
  clean: V('我们要注意饮食卫生: giữ VỆ SINH ăn uống.', '我们要注意饮食卫生: mind your food HYGIENE.'),
  daily: V('日常生活中练习汉语: trong cuộc sống HẰNG NGÀY.', '日常生活中练习汉语: in DAILY life.'),
  usual: V('我平常七点半起床: NGÀY THƯỜNG dậy lúc bảy rưỡi.', '我平常七点半起床: I USUALLY get up at half past seven.'),
  stroll: V('晚饭后去公园散步: ĐI DẠO ở công viên.', '晚饭后去公园散步: a WALK in the park after dinner.'),
  out: V('今天爸爸外出办事了: bố ĐI VẮNG lo việc.', '今天爸爸外出办事了: Dad is OUT on business.'),
  night: V('时间不早了，祝你晚安: chúc NGỦ NGON.', '时间不早了，祝你晚安: it is late, GOOD NIGHT.'),
  morning: V('早晨的空气很新鲜: không khí BUỔI SỚM.', '早晨的空气很新鲜: the EARLY MORNING air.'),
};
const CALLS_B: Call[] = [
  { need: 'usual', words: ['平常'], short: 'rv_s73_usual', full: 'rv_s73_usual_not', meant: LINE_B.usual },
  { need: 'clean', words: ['卫生'], short: 'rv_s73_clean', full: 'rv_s73_clean_not', meant: LINE_B.clean },
  { need: 'stroll', words: ['散步'], short: 'rv_s73_stroll', full: 'rv_s73_stroll_not', meant: LINE_B.stroll },
  { need: 'daily', words: ['日常'], short: 'rv_s73_daily', full: 'rv_s73_daily_not', meant: LINE_B.daily },
];
const DAY: Row = {
  morning: one(0, 'slmorning', 'Mặt trời lên, vươn vai trong gió mát: 早晨的空气.', 'The sun comes up, and somebody stretches: 早晨的空气.', .9),
  night: one(1, 'slnight', 'Mười một giờ, chăn gối sẵn sàng: 祝你晚安.', 'Eleven o’clock, and the bed is ready: 祝你晚安.', .9),
  out: one(2, 'slout', 'Xách cặp đi khỏi nhà: 外出办事.', 'Off from home with a briefcase: 外出办事.', .9),
  stroll: one(3, 'slstroll', 'Ăn xong, đi dạo dưới trăng: 晚饭后散步.', 'A walk under the moon after eating: 晚饭后散步.', .9),
};
const DAY_CALLS: Call[] = [
  { need: 'out', words: ['外出'], short: 'rv_s73_out', full: 'rv_s73_out_not', meant: LINE_B.out },
  { need: 'morning', words: ['早晨'], short: 'rv_s73_morning', full: 'rv_s73_morning_not', meant: LINE_B.morning },
  { need: 'night', words: ['晚安'], short: 'rv_s73_night', full: 'rv_s73_night_not', meant: LINE_B.night },
];

let turnB = 0;
const askB = (): void => { nana(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['slusual', 'slstroll', 'slnight'] as const)[turnB] ?? 'slnight', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['slusual', 'slstroll', 'slnight'], 'sltower');
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['平常', '明年'], ['我们七点', '鱼儿七点'], ['起床', '起飞']], want: ['平常', '我们七点', '起床'], about: ['平常', '我们', '起床'], line: lineOf('rv_s73_ask_up'), does: actB,
    say: V('Kể chuyện một ngày của nhà mình. Nói: NGÀY THƯỜNG CHÚNG TÔI DẬY LÚC BẢY GIỜ.', 'Tell how a day goes. Say: WE USUALLY GET UP AT SEVEN.'), said: V('Bà gật gù. Còn buổi tối thì làm gì?', 'Grandmother nods. And what happens in the evening?'),
    gag: got => told(got.join(''), `${{ 平常: 'Ngày thường', 明年: 'Sang năm' }[got[0]]} ${{ 我们七点: 'chúng tôi', 鱼儿七点: 'đàn cá' }[got[1]]} ${{ 起床: 'dậy', 起飞: 'cất cánh' }[got[2]]} lúc bảy giờ.`, `${{ 平常: 'Usually', 明年: 'Next year' }[got[0]]} ${{ 我们七点: 'we', 鱼儿七点: 'the fish' }[got[1]]} ${{ 起床: 'get up', 起飞: 'take off' }[got[2]]} at seven.`, [
      V('Cả nhà ngủ một mạch tới sang năm. NGÀY THƯỜNG là 平常.', 'The whole house sleeps until next year. USUALLY is 平常.'), V('Đàn cá ngáp dài, chẳng con nào có giường. CHÚNG TÔI là 我们.', 'The fish yawn: none of them has a bed. WE is 我们.'), V('Bát Giới đeo cánh bay khỏi giường. DẬY là 起床.', 'Pigsy flaps off his bed in a pair of wings. To GET UP is 起床.')], got, ['平常', '我们七点', '起床']) },
  { slots: [['晚饭后', '洗澡时'], ['我们去', '月亮去'], ['散步', '上班']], want: ['晚饭后', '我们去', '散步'], about: ['晚饭', '我们', '散步'], line: lineOf('rv_s73_ask_walk'), does: actB,
    say: V('Nói: ĂN TỐI XONG CHÚNG TA ĐI DẠO.', 'Say: AFTER DINNER WE GO FOR A WALK.'), said: V('Đi một vòng, rồi về. Tới giờ đi ngủ…', 'Once around, and home again. Then it is bedtime…'),
    gag: got => told(got.join(''), `${{ 晚饭后: 'Ăn tối xong', 洗澡时: 'Đang tắm' }[got[0]]} ${{ 我们去: 'chúng ta đi', 月亮去: 'mặt trăng đi' }[got[1]]} ${{ 散步: 'dạo', 上班: 'làm' }[got[2]]}.`, `${{ 晚饭后: 'After dinner', 洗澡时: 'In the bath' }[got[0]]} ${{ 我们去: got[2] === '散步' ? 'we go walking' : 'we go to work', 月亮去: got[2] === '散步' ? 'the moon goes walking' : 'the moon goes to work' }[got[1]]}.`, [
      V('Cả nhà khoác khăn tắm ra đường. ĂN TỐI XONG là 晚饭后.', 'The family walks out wrapped in bath towels. AFTER DINNER is 晚饭后.'), V('Mặt trăng đi một mình, cả nhà đứng nhìn. CHÚNG TA ĐI là 我们去.', 'The moon goes off alone while you watch. WE GO is 我们去.'), V('Đi làm lúc nửa đêm ư? Bát Giới xỉu. ĐI DẠO là 散步.', 'Work, at this hour? Pigsy faints. To go for a WALK is 散步.')], got, ['晚饭后', '我们去', '散步']) },
  { slots: [['不早了', '太早了'], ['大家', '椅子'], ['晚安', '干杯']], want: ['不早了', '大家', '晚安'], about: ['早', '大家', '晚安'], line: lineOf('rv_s73_ask_night'), does: actB,
    say: V('Đèn sắp tắt. Nói: MUỘN RỒI, CHÚC CẢ NHÀ NGỦ NGON.', 'The lamps are going out. Say: IT’S LATE. GOOD NIGHT, EVERYONE.'),
    gag: got => told(got.join(''), `${{ 不早了: 'Muộn rồi', 太早了: 'Còn sớm quá' }[got[0]]}, ${{ 大家: 'cả nhà', 椅子: 'cái ghế' }[got[1]]} ${{ 晚安: 'ngủ ngon', 干杯: 'cạn ly' }[got[2]]}.`, `${{ 不早了: 'It’s late', 太早了: 'It’s far too early' }[got[0]]}. ${{ 晚安: 'Good night', 干杯: 'Cheers' }[got[2]]}, ${{ 大家: 'everyone', 椅子: 'chair' }[got[1]]}.`, [
      V('Gà trống ngơ ngác: thế tôi gáy làm gì? MUỘN RỒI là 不早了.', 'The rooster is puzzled: then why am I crowing? IT’S LATE is 不早了.'), V('Cái ghế đắp chăn, ngáy khò khò. CẢ NHÀ là 大家.', 'The chair pulls up a blanket and snores. EVERYONE is 大家.'), V('Cả nhà bật dậy đi tìm ly. NGỦ NGON là 晚安.', 'Everybody jumps out of bed to find a glass. GOOD NIGHT is 晚安.')], got, ['不早了', '大家', '晚安']) },
];
/** Along the way the rope once ran. */
const WALK: Scene[] = [
  { strip: 'slwalka', start: '吃饭以前要洗手，要注意□。', want: '卫生', signs: ['散步', '卫生', '厕所'], line: 'rv_s73_walk_wash', words: ['卫生'], about: V('Sợi dây chạy ngang trên bồn rửa. Bà đang rửa tay.', 'The rope runs above the basin, where Grandmother washes her hands.'), said: V('Đúng: giữ VỆ SINH! Đi theo dây tiếp.', 'Right: HYGIENE! Follow the rope.'),
    oops: { 散步: ['slstroll', V('散步 là đi dạo. Bà đang đứng rửa tay mà!', '散步 is a walk. She is standing still, washing her hands!')], 厕所: ['slwc', V('厕所 là nhà vệ sinh. Ăn cơm thì phải chú ý điều gì cơ?', '厕所 is the toilet. What do you mind before a meal?')] } },
  { strip: 'slwalkb', start: '打扫院子是奶奶的□工作。', want: '日常', signs: ['日常', '晚安', '毛巾'], line: 'rv_s73_walk_sweep', words: ['日常'], about: V('Dây vòng qua góc sân. Bảng việc ngày nào cũng có dấu.', 'The rope turns the corner of the yard. The list of jobs is ticked every day.'), said: V('Đúng: việc HẰNG NGÀY! Đi tiếp.', 'Right: the DAILY job! On you go.'),
    oops: { 晚安: ['slnight', V('晚安 là chúc ngủ ngon. Quét sân xong chưa ai đi ngủ!', '晚安 is good night. Nobody goes to bed in the middle of sweeping!')], 毛巾: ['sltowel', V('毛巾 là cái khăn. Công việc này đâu phải công việc khăn!', '毛巾 is a towel. It is not a towel job!')] } },
  { strip: 'slwalkc', start: '铃声□每天晚上都响。', want: '平常', signs: ['外出', '纸巾', '平常'], line: 'rv_s73_walk_bell', words: ['平常'], about: V('Bốn tờ lịch, tối nào cũng có chuông.', 'Four pages of the calendar, and a bell on every evening.'), said: V('Đúng: BÌNH THƯỜNG tối nào cũng kêu! Còn một chặng.', 'Right: it USUALLY rang every night! One stretch left.'),
    oops: { 外出: ['slout', V('外出 là ra ngoài. Chuông đâu có xách cặp đi đâu!', '外出 is to go out. A bell does not go off with a briefcase!')], 纸巾: ['sltissue', V('纸巾 là khăn giấy. Khăn giấy thì kêu sao được!', '纸巾 is a tissue. Tissues do not ring!')] } },
  { strip: 'slwalkd', start: '我们跟着绳子去□。', want: '散步', signs: ['早晨', '散步', '卫生'], line: 'rv_s73_walk_rope', words: ['散步'], about: V('Cả đoàn thong thả đi theo sợi dây ra vườn.', 'Everybody ambles out after the rope.'), said: V('', ''),
    oops: { 早晨: ['slmorning', V('早晨 là buổi sớm, một thời điểm. Ở đây cần một việc để đi làm!', '早晨 is the early morning, a time. The gap asks for something to go and do!')], 卫生: ['slclean', V('卫生 là vệ sinh. Đi theo dây đâu phải đi rửa bát!', '卫生 is hygiene. Following a rope is not washing up!')] } },
];

const TWO: Record<string, Step> = {
  rv_s73b_intro: yard(halves(tell({
    who: 'villager', name: () => NANA, line: () => 'rv_s73_days', next: 'rv_s73b_teach1', watch: ROOM,
    enter: () => { fresh(); away(); show('slhook', -2.6, -3.8, .95); nana(-.1, -2.6, { r: -.2, mood: 'wave' }); put('likeness', 1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Muốn biết dây chuông đi đâu, phải nhớ lại một ngày ở đây, từ tối ngược về sáng. “以前，铃声天天跟着我们的生活。”', 'To find where the bell rope went, remember a day here, backwards from night to morning. “以前，铃声天天跟着我们的生活。”'),
  }))),
  rv_s73b_teach1: yard(teach({
    who: 'sandy', next: 'rv_s73b_signs',
    list: [
      { ch: '卫', word: '卫生', say: V('卫 chỉ ba nét: giữ gìn. 卫 + 生: VỆ SINH!', '卫 is three strokes: to guard. 卫 + 生, life: HYGIENE!'), does: alone('slclean') },
      { ch: '常', word: '日常', only: PARTS.常, say: V('Phần trên có sẵn. Viết 巾 tấm vải ở dưới: 常, thường. 日 + 常: HẰNG NGÀY!', 'The top is there. Write 巾 below: 常, constant. 日, day + 常: DAILY!'), does: alone('sldaily') },
      { ch: '平', word: '平常', say: V('平 bằng phẳng. 平 + 常: BÌNH THƯỜNG, ngày thường!', '平 is flat, even. 平 + 常: ORDINARY, on usual days!'), does: alone('slusual') },
      { ch: '散', word: '散步', only: PARTS.散, say: V('Bên trái có sẵn. Viết 攵 ở bên phải: 散, thong thả. 散 + 步 bước: ĐI DẠO!', 'The left side is there. Write 攵: 散, loose and easy. 散 + 步, a step: to take a WALK!'), does: alone('slstroll') },
    ],
    after: V('日常 là việc ngày nào cũng làm, 平常 là ngày không có gì lạ!', '日常 is what you do day by day, and 平常 is how things usually are!'),
  })),
  rv_s73b_signs: yard(impostor({
    who: 'sandy', words: ['卫生', '日常', '平常', '散步', '工资', '加班', '细心'], next: 'rv_s73b_hear1',
    say: V('Trong sổ sinh hoạt của bà, mỗi trang có một nhãn sai. Nhãn nào?', 'In Grandmother’s diary, one label on each page is wrong. Which one?'),
    after: V('Sổ đúng rồi. Giờ nghe bà kể một ngày!', 'The diary is right. Now hear about her day!'),
    rounds: [
      { said: V('Đúng! Đi dưới trăng là 散步. Thêm lượt nữa.', 'Right! A walk under the moon is 散步. Once more.'), stands: [
        { hz: '细心', under: thing('slstroll', .9), lies: true, truth: '散步', words: ['细心', '散步'] },
        { hz: '卫生', under: thing('slclean', .9), no: V('Tay sạch, bát sạch: 卫生 đúng rồi.', 'Clean hands and a clean bowl: 卫生 is right.'), words: ['卫生'] },
        { hz: '日常生活', under: thing('sldaily', .9), no: V('Ngày nào cũng đánh dấu: 日常生活 đúng rồi.', 'A tick every day: 日常生活 is right.'), words: ['日常'] },
      ] },
      { said: V('Đúng! Rửa tay rửa bát là 卫生. Lượt cuối.', 'Right! Washing up is 卫生. Last one.'), stands: [
        { hz: '日常生活', under: thing('sldaily', .9), no: V('Cả tuần đều đặn: 日常生活 đúng rồi.', 'The whole week alike: 日常生活 is right.'), words: ['日常'] },
        { hz: '加班', under: thing('slclean', .9), lies: true, truth: '卫生', words: ['加班', '卫生'] },
        { hz: '散步', under: thing('slstroll', .9), no: V('Thong thả dưới trăng: 散步 đúng rồi.', 'An easy walk by moonlight: 散步 is right.'), words: ['散步'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '平常', under: thing('slusual', .9), no: V('Bảy rưỡi như mọi khi: 平常 đúng rồi.', 'Half past seven as always: 平常 is right.'), words: ['平常'] },
        { hz: '卫生', under: thing('slclean', .9), no: V('Sạch bong: 卫生 đúng rồi.', 'Spotless: 卫生 is right.'), words: ['卫生'] },
        { hz: '工资', under: thing('slstroll', .9), lies: true, truth: '散步', words: ['工资', '散步'] },
      ] },
    ],
  })),
  rv_s73b_hear1: yard(heard(hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s73b_ink1', name: () => NANA, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà kể một ngày như mọi ngày. Nghe rồi tới đúng hình!', 'Grandmother tells of an ordinary day. Listen, and go to the right picture!'),
    after: V('Bạn sống một ngày của bà rồi đấy!', 'You have lived a day of hers!'),
  }))),
  rv_s73b_ink1: yard(mend({
    who: 'tripitaka', words: ['卫生', '日常', '平常', '散步'], trace: true, hide: true, next: 'rv_s73b_teach2',
    get only() { return { 常: PARTS.常, 散: PARTS.散 }; },
    holes: [
      { hz: '卫生', at: 0, caption: V('vệ sinh', 'hygiene'), line: '卫生' },
      { hz: '日常', at: 1, caption: V('hằng ngày', 'daily'), line: '日常' },
      { hz: '平常', at: 0, caption: V('ngày thường', 'usually'), line: '平常' },
      { hz: '散步', at: 0, caption: V('đi dạo', 'to take a walk'), line: '散步' },
    ],
    say: i => [V('Mực phai trên sổ sinh hoạt! “VỆ SINH”: chữ đầu, 卫.', 'The diary’s ink has faded! “HYGIENE”: the first character, 卫.'), V('“HẰNG NGÀY”: chữ cuối, 常.', '“DAILY”: the last character, 常.'), V('“NGÀY THƯỜNG”: chữ đầu, 平.', '“USUALLY”: the first character, 平.'), V('“ĐI DẠO”: chữ đầu, 散.', '“To take a WALK”: the first character, 散.')][i],
    after: V('Sổ rõ lại rồi. Giờ học thêm ba chữ để đi ngược thời gian!', 'The diary is clear. Three more words, and then back through the day!'),
  })),
  rv_s73b_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s73b_read',
    list: [
      { ch: '外', word: '外出', only: PARTS.外, say: V('夕 ở bên trái. Viết 卜 ở bên phải: 外, bên ngoài. 外 + 出: RA NGOÀI!', '夕 is on the left. Write 卜: 外, outside. 外 + 出: to GO OUT!'), does: alone('slout') },
      { ch: '晚', word: '晚安', only: PARTS.晚, say: V('日 mặt trời ở bên trái. Viết 免: 晚, chiều tối. 晚 + 安 yên: CHÚC NGỦ NGON!', '日, the sun, is on the left. Write 免: 晚, late. 晚 + 安, peace: GOOD NIGHT!'), does: alone('slnight') },
      { ch: '晨', word: '早晨', only: PARTS.晨, say: V('日 mặt trời ở trên. Viết 辰 ở dưới: 晨, sớm mai. 早 + 晨: BUỔI SÁNG SỚM!', '日, the sun, is on top. Write 辰 below: 晨, dawn. 早 + 晨: EARLY MORNING!'), does: alone('slmorning') },
    ],
    after: V('Tối nói 晚安, sáng hít không khí 早晨!', 'At night you say 晚安, and in the 早晨 you breathe the fresh air!'),
  })),
  rv_s73b_read: night(readTo({
    who: 'sandy', name: V('Một ngày, đọc ngược', 'A day, read backwards'), label: GO, button: HERE, words: ['晚安', '散步', '外出', '早晨'], row: DAY, next: 'rv_s73b_hear2',
    say: V('Đi ngược một ngày: bắt đầu từ lúc đi ngủ, lùi dần về sáng. Đọc từng dòng rồi tới đúng hình.', 'Go back through a day: start at bedtime and work back to morning. Read each line and go to its picture.'),
    after: V('Từ tối về sáng, không sót chặng nào!', 'From night back to morning, and nothing skipped!'),
    notices: [
      { line: 'rv_s73_night', words: ['晚安'], need: 'night', meant: LINE_B.night, said: V('Đúng: cuối ngày là chúc ngủ ngon. Trước đó thì sao?', 'Right: the day ends with good night. And before that?') },
      { line: 'rv_s73_stroll', words: ['散步'], need: 'stroll', meant: LINE_B.stroll, said: V('Đúng: trước khi ngủ là đi dạo. Lùi nữa…', 'Right: a walk before bed. Further back…') },
      { line: 'rv_s73_out', words: ['外出'], need: 'out', meant: LINE_B.out, said: V('Đúng: ban ngày bố đi vắng. Sớm nhất là gì?', 'Right: in the day Dad was out. What came first?') },
      { line: 'rv_s73_morning', words: ['早晨'], need: 'morning', meant: LINE_B.morning, said: V('', '') },
    ],
  })),
  rv_s73b_hear2: yard(heard(hearFour({
    row: DAY, calls: DAY_CALLS, next: 'rv_s73b_say', name: () => NANA, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà kể lại, lần này nhảy lung tung. Nghe rồi tới đúng hình!', 'Grandmother tells it again, all out of order. Listen, and go to the right picture!'),
    after: V('Lộn xộn mấy cũng không lạc!', 'Jumbled or not, you never got lost!'),
  }))),
  rv_s73b_say: yard(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['平常', '我们', '起床', '晚饭', '散步', '早', '大家', '晚安'], whole: true, next: 'rv_s73b_ink2',
    after: V('Một ngày đã trọn. Ghi lại vào sổ nào!', 'The day is whole. Put it in the diary!'), rounds: ASKS_B,
  }))),
  rv_s73b_ink2: yard(mend({
    who: 'tripitaka', words: ['外出', '晚安', '早晨', '平常'], hide: true, next: 'rv_s73b_walk',
    get only() { return { 外: PARTS.外, 晚: PARTS.晚, 晨: PARTS.晨 }; },
    holes: [
      { hz: '外出', at: 0, caption: V('ra ngoài', 'to go out'), line: '外出' },
      { hz: '晚安', at: 0, caption: V('chúc ngủ ngon', 'good night'), line: '晚安' },
      { hz: '早晨', at: 1, caption: V('sáng sớm', 'early morning'), line: '早晨' },
      { hz: '平常', at: 0, caption: V('ngày thường', 'usually'), line: '平常' },
    ],
    say: i => [V('Viết vào sổ từ trí nhớ! “RA NGOÀI”: chữ đầu, 外.', 'Write it in the diary from memory! “To GO OUT”: the first character, 外.'), V('“CHÚC NGỦ NGON”: chữ đầu, 晚.', '“GOOD NIGHT”: the first character, 晚.'), V('“SÁNG SỚM”: chữ cuối, 晨.', '“EARLY MORNING”: the last character, 晨.'), V('“NGÀY THƯỜNG”: chữ đầu, 平.', '“USUALLY”: the first character, 平.')][i],
    after: V('Sổ xong. Giờ ra ngoài lần theo sợi dây!', 'The diary is done. Now out, and follow the rope!'),
  })),
  rv_s73b_walk: yard(finishing(WALK, {
    who: 'sandy', name: () => V('Lần theo dây chuông', 'Following the bell rope'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['卫生', '日常', '平常', '散步'], next: 'rv_s73b_pig', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Dây chạy qua bồn rửa, góc sân, vườn… rồi chui vào đâu thế kia?', 'The rope goes past the basin, round the yard, through the garden… and where does it dive in?'),
  })),
  rv_s73b_pig: yard(readable(lies({
    words: ['卫生', '散步', '外出', '晚安'], next: 'rv_s73b_end',
    say: V('Bát Giới đọc sổ của bà. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the diary. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo ngủ là việc 日常 quan trọng nhất của hắn.', 'Pigsy says that sleeping is his most important 日常 task.'),
    rounds: [
      { line: lineOf('rv_s73_out'), honest: false, words: ['外出'], no: V('Người này đang rửa bát ở nhà, đâu có 外出!', 'This one is washing up at home. Nobody has gone out!'), scene: () => show('slclean', 1.4, .1, .95) },
      { line: lineOf('rv_s73_stroll'), honest: true, words: ['散步'], no: V('Trăng, hai người thong thả: 散步 nói đúng!', 'A moon and two ambling along: 散步 is true!'), scene: () => show('slstroll', 1.4, .1, .95) },
      { line: lineOf('rv_s73_night'), honest: true, words: ['晚安'], no: V('Mười một giờ, giường sẵn: 晚安 nói đúng!', 'Eleven o’clock and a made bed: 晚安 is true!'), scene: () => show('slnight', 1.4, .1, .95) },
      { line: lineOf('rv_s73_clean'), honest: false, words: ['卫生'], no: V('Đây là người xách cặp đi làm, đâu có rửa ráy gì!', 'That is somebody off with a briefcase. Nothing is being washed!'), scene: () => show('slout', 1.4, .1, .95) },
    ],
  }))),
  rv_s73b_end: night({
    who: 'wukong', read: true, apart: true, next: 'rv_s73c_intro', watch: () => ROOM, card: () => wonCard(BELL_B, g),
    enter: () => { away(); show('slrope', -2.4, -3.6, .95); nana(.6, -2.7, { r: -.2, mood: 'cheer' }); put('likeness', 2, -2.6, { r: -.4, mood: 'wave' }); place(4.9, .6); tomorrow(...BELL_B); sfx.win(); },
    say: V('Sợi dây từ cái móc chạy thẳng xuống… gối của Bát Giới! Hắn đang gác đầu lên thứ gì thế? Nghỉ ở đây hay đi tiếp?', 'The rope runs from the hook straight down to… Pigsy’s pillow! What has he been resting his head on? Rest here, or go on?'),
  }),
};

// ---- Chapter 73C: Asleep at last ----------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  woke: one(0, 'slwake', 'Đồng hồ báo thức reo, mắt mở trừng: 被闹钟叫醒.', 'The alarm rings, and two eyes pop open: 被闹钟叫醒.', .9),
  asleep: one(1, 'slasleep', 'Mắt nhắm, chữ Z bay lên: 很快就睡着了.', 'Eyes shut and Z’s rising: 很快就睡着了.', .9),
  dreamt: one(2, 'sldreaming', 'Đang ngủ mà thấy nhà cũ: 做梦回到了老家.', 'Asleep, and seeing the old house: 做梦回到了老家.', .9),
  spare: spare(3),
};
const LINE_C = {
  woke: V('我被闹钟叫醒了: bị đánh thức, TỈNH dậy.', '我被闹钟叫醒了: the alarm WOKE me.'),
  asleep: V('很快就睡着了: NGỦ THIẾP đi.', '很快就睡着了: FELL asleep quickly.'),
  dreamt: V('做梦回到了老家: NẰM MƠ về quê.', '做梦回到了老家: DREAMED of going home.'),
  dream: V('做了一个奇怪的梦: một GIẤC MƠ lạ.', '做了一个奇怪的梦: a strange DREAM.'),
  sleepy: V('今天好困: BUỒN NGỦ quá.', '今天好困: so SLEEPY today.'),
  lie: V('想在床上躺一会儿: muốn NẰM một lát.', '想在床上躺一会儿: wants to LIE DOWN for a while.'),
};
const CALLS_C: Call[] = [
  { need: 'asleep', words: [ASLEEP], short: 'rv_s73_asleep', full: 'rv_s73_asleep_not', meant: LINE_C.asleep },
  { need: 'dreamt', words: ['做梦'], short: 'rv_s73_dreamt', full: 'rv_s73_dreamt_not', meant: LINE_C.dreamt },
  { need: 'woke', words: ['醒'], short: 'rv_s73_woke', full: 'rv_s73_woke_not', meant: LINE_C.woke },
];
const DOZE: Row = {
  spare: spare(0),
  sleepy: one(1, 'slsleepy', 'Ngáp dài giữa trưa: 今天好困.', 'A great yawn at noon: 今天好困.', .9),
  lie: one(2, 'sllie', 'Nằm ra mà mắt vẫn mở: 躺一会儿.', 'Flat on the mat with eyes open: 躺一会儿.', .9),
  dream: one(3, 'sldream', 'Đám mây mơ có chuyện lạ: 一个奇怪的梦.', 'A cloud of strange things: 一个奇怪的梦.', .9),
};
const DOZE_CALLS: Call[] = [
  { need: 'lie', words: ['躺'], short: 'rv_s73_lie', full: 'rv_s73_lie_not', meant: LINE_C.lie },
  { need: 'dream', words: ['梦'], short: 'rv_s73_dream', full: 'rv_s73_dream_not', meant: LINE_C.dream },
  { need: 'sleepy', words: ['困'], short: 'rv_s73_sleepy', full: 'rv_s73_sleepy_not', meant: LINE_C.sleepy },
];

let turnC = 0;
const askC = (): void => { nana(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['sllie', 'slasleep', 'sldreaming'] as const)[turnC] ?? 'sldreaming', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['sllie', 'slasleep', 'sldreaming'], 'slwake');
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['他', '床'], ['躺在', '跳在'], ['床上', '汤里']], want: ['他', '躺在', '床上'], about: ['他', '躺', '床'], line: lineOf('rv_s73_ask_bed'), does: actC,
    say: V('Bà hỏi Bát Giới đâu. Nói: CẬU ẤY NẰM TRÊN GIƯỜNG.', 'Grandmother asks where Pigsy is. Say: HE IS LYING ON THE BED.'), said: V('Nằm rồi. Nhưng đã ngủ chưa?', 'He is lying down. But is he asleep?'),
    gag: got => told(got.join(''), `${{ 他: 'Cậu ấy', 床: 'Cái giường' }[got[0]]} ${{ 躺在: 'nằm', 跳在: 'nhảy' }[got[1]]} ${{ 床上: 'trên giường', 汤里: 'trong canh' }[got[2]]}.`, `${{ 他: 'He', 床: 'The bed' }[got[0]]} ${{ 躺在: 'lies', 跳在: 'jumps' }[got[1]]} ${{ 床上: 'on the bed', 汤里: 'in the soup' }[got[2]]}.`, [
      V('Cái giường leo lên nằm đè Bát Giới. CẬU ẤY là 他.', 'The bed climbs on top of Pigsy. HE is 他.'), V('Bát Giới nhảy tưng tưng, khỏi ngủ luôn. NẰM là 躺.', 'Pigsy bounces, and sleep is over. To LIE is 躺.'), V('Canh bắn tung tóe. TRÊN GIƯỜNG là 床上.', 'Soup everywhere. ON THE BED is 床上.')], got, ['他', '躺在', '床上']) },
  { slots: [['他很困', '他很饿'], ['很快就', '明年才'], ['睡着了', '起飞了']], want: ['他很困', '很快就', '睡着了'], about: ['困', '快', ASLEEP], line: lineOf('rv_s73_ask_fast'), does: actC,
    say: V('Nói: CẬU ẤY BUỒN NGỦ LẮM, NGỦ THIẾP ĐI RẤT NHANH.', 'Say: HE IS VERY SLEEPY, AND SOON FALLS ASLEEP.'), said: V('Ngáy rồi! Chuông bắt đầu ngân…', 'He snores! The ringing starts…'),
    gag: got => told(got.join('，'), `${{ 他很困: 'Cậu ấy buồn ngủ', 他很饿: 'Cậu ấy đói' }[got[0]]}, ${{ 很快就: 'chẳng mấy chốc đã', 明年才: 'sang năm mới' }[got[1]]} ${{ 睡着了: 'ngủ thiếp', 起飞了: 'cất cánh' }[got[2]]}.`, `${{ 他很困: 'He is sleepy', 他很饿: 'He is hungry' }[got[0]]}, and ${{ 很快就: 'soon', 明年才: 'only next year' }[got[1]]} ${{ 睡着了: 'falls asleep', 起飞了: 'takes off' }[got[2]]}.`, [
      V('Đói thì ngủ sao nổi: Bát Giới đi tìm bánh. BUỒN NGỦ là 困.', 'Who can sleep when hungry? Pigsy goes to find a bun. SLEEPY is 困.'), V('Cả sân đứng chờ tới sang năm. RẤT NHANH là 很快.', 'The whole yard waits until next year. SOON is 很快.'), V('Bát Giới bay vòng vòng trên mái. NGỦ THIẾP là 睡着.', 'Pigsy circles above the roof. To FALL ASLEEP is 睡着.')], got, ['他很困', '很快就', '睡着了']) },
  { slots: [['别叫醒他', '快叫醒他'], ['让他', '让鱼'], ['做梦吧', '上班吧']], want: ['别叫醒他', '让他', '做梦吧'], about: ['醒', '他', '做梦'], line: lineOf('rv_s73_ask_hush'), does: actC,
    say: V('Chuông đang kêu, đừng làm hỏng! Nói: ĐỪNG ĐÁNH THỨC CẬU ẤY, ĐỂ CẬU ẤY MƠ ĐI.', 'The bell is ringing: don’t spoil it! Say: DON’T WAKE HIM. LET HIM DREAM.'),
    gag: got => told(got.join('，'), `${{ 别叫醒他: 'Đừng đánh thức cậu ấy', 快叫醒他: 'Mau đánh thức cậu ấy' }[got[0]]}, để ${{ 让他: 'cậu ấy', 让鱼: 'con cá' }[got[1]]} ${{ 做梦吧: 'mơ', 上班吧: 'đi làm' }[got[2]]}.`, `${{ 别叫醒他: 'Don’t wake him', 快叫醒他: 'Quick, wake him' }[got[0]]}. Let ${{ 让他: 'him', 让鱼: 'the fish' }[got[1]]} ${{ 做梦吧: 'dream', 上班吧: 'go to work' }[got[2]]}.`, [
      V('Bát Giới bật dậy: “Kêu rồi đấy!”, chuông tắt ngóm. ĐỪNG ĐÁNH THỨC là 别叫醒.', 'Pigsy sits up: “It works!”, and the bell stops. DON’T WAKE is 别叫醒.'), V('Con cá nằm mơ, chuông vẫn im. CẬU ẤY là 他.', 'The fish has a dream, and the bell stays silent. HIM is 他.'), V('Bát Giới mộng du đi làm mất. MƠ là 做梦.', 'Pigsy sleepwalks off to work. To DREAM is 做梦.')], got, ['别叫醒他', '让他', '做梦吧']) },
];

type Moment = 'lie' | 'asleep' | 'wake' | 'dream';
const NIGHTS: Spot<Moment>[] = [
  { k: 'wake', x: -4.2, open: 'slclockd', full: 'slclockd', is: V('Bảy giờ: trời sáng, Bát Giới vừa tỉnh.', 'Seven o’clock: it is light, and Pigsy has just woken.') },
  { k: 'lie', x: -1.4, open: 'slclocka', full: 'slclocka', is: V('Chín giờ: Bát Giới nằm, mắt vẫn mở.', 'Nine o’clock: Pigsy lies with his eyes open.') },
  { k: 'dream', x: 1.4, open: 'slclockc', full: 'slclockc', is: V('Mười một giờ: Bát Giới ngủ và đang mơ.', 'Eleven o’clock: Pigsy is asleep and dreaming.') },
  { k: 'asleep', x: 4.2, open: 'slclockb', full: 'slclockb', is: V('Mười giờ: Bát Giới ngủ, chưa mơ gì.', 'Ten o’clock: Pigsy is asleep, without a dream.') },
];
const HOURS: Told<Moment>[] = [
  { need: 'lie', key: 'rv_s73_to_lie', words: ['躺'], meant: V('他躺下了，可是还没睡着: NẰM rồi mà chưa ngủ.', '他躺下了，可是还没睡着: he has LAIN down, but is not asleep.'), said: V('Đúng: nằm mà mắt còn mở! Tiếp theo.', 'Right: lying there, wide awake! Next.') },
  { need: 'asleep', key: 'rv_s73_to_asleep', words: [ASLEEP], meant: V('他已经睡着了: NGỦ rồi.', '他已经睡着了: he has fallen ASLEEP.'), said: V('Đúng: ngủ rồi! Còn hai chiếc đồng hồ.', 'Right: he’s fallen asleep! Two clocks left.') },
  { need: 'wake', key: 'rv_s73_to_wake', words: ['醒'], meant: V('天亮了，他醒了: TỈNH rồi.', '天亮了，他醒了: he has WOKEN.'), said: V('Đúng: sáng ra là tỉnh! Giờ cuối cùng: lúc trong mơ.', 'Right: awake at daybreak! And last, the dreamed hour.') },
  { need: 'dream', key: 'rv_s73_to_dream', words: ['做梦'], meant: V('他睡着了，正在做梦呢: đang MƠ.', '他睡着了，正在做梦呢: he is DREAMING.'), said: V('', '') },
];

/** The bell is heard again as often as the player likes, and is seen to swing when the sound is off. */
const ring = (): void => { sfx.round(); say(lineOf('rv_s73_ring')); burst(-1.9, 2.1, -3.6, 30, [0xffc23a, 0xfff1cf]); };

const THREE: Record<string, Step> = {
  rv_s73c_intro: night(halves(tell({
    who: 'villager', name: () => NANA, line: () => 'rv_s73_dozed', next: 'rv_s73c_teach1', watch: ROOM,
    enter: () => { fresh(); away(); show('slpig', -2.6, -3.6, .95); nana(.3, -2.6, { r: -.4 }); put('likeness', 1.9, -2.6, { r: -.5 }); place(4.9, .7); },
    text: () => V('Muốn nghe cái gối, phải để Bát Giới ngủ thật: nằm thôi chưa đủ, mở mắt ra là hỏng. Bà thì thầm: “小声点儿，他好像很困。”', 'To hear the pillow, Pigsy has to be truly asleep: lying down is not enough, and one open eye spoils it. Grandmother whispers: “小声点儿，他好像很困。”'),
  }))),
  rv_s73c_teach1: night(teach({
    who: 'sandy', next: 'rv_s73c_signs',
    list: [
      { ch: '醒', word: '醒', only: PARTS.醒, say: V('酉 cái vò ở bên trái. Viết 星 ngôi sao ở bên phải: 醒, TỈNH dậy!', '酉, a jar, is on the left. Write 星, a star: 醒, to WAKE UP!'), does: alone('slwake') },
      { ch: '着', word: ASLEEP, only: PARTS.着, say: V('Chữ này bạn từng đọc nhẹ là zhe. Sau 睡 nó đọc zháo: ngủ ĐƯỢC! Viết 目 con mắt khép lại.', 'You know it as the light zhe. After 睡 it is read zháo: sleep REACHED! Write 目, the closing eye.'), does: alone('slasleep') },
      { ch: '做', word: '做梦', only: PARTS.做, say: V('Viết 亻 người ở bên trái: 做, làm. 做 + 梦: NẰM MƠ!', 'Write 亻, a person, on the left: 做, to do. 做 + 梦: to have a DREAM!'), does: alone('sldreaming') },
    ],
    after: V('睡着 là vào giấc, 做梦 là đang trong giấc, 醒 là ra khỏi giấc!', '睡着 goes into sleep, 做梦 is inside it, and 醒 comes out!'),
  })),
  rv_s73c_signs: night(impostor({
    who: 'sandy', words: ['醒', ASLEEP, '做梦', '工资', '加班', '粗心'], next: 'rv_s73c_hear1',
    say: V('Sổ trực đêm của bà dán nhầm nhãn. Nhãn nào sai?', 'Grandmother’s night book has a wrong label. Which one?'),
    after: V('Sổ trực đúng rồi. Giờ nghe nhé!', 'The night book is right. Now listen!'),
    rounds: [
      { said: V('Đúng! Mắt nhắm, Z bay là 睡着. Thêm lượt nữa.', 'Right! Shut eyes and Z’s are 睡着. Once more.'), stands: [
        { hz: '叫醒了', under: thing('slwake', .9), no: V('Đồng hồ reo, mắt mở: 叫醒 đúng rồi.', 'The alarm rings and the eyes open: 叫醒 is right.'), words: ['醒'] },
        { hz: '加班', under: thing('slasleep', .9), lies: true, truth: '睡着了', words: ['加班', ASLEEP] },
        { hz: '做梦', under: thing('sldreaming', .9), no: V('Ngủ mà thấy nhà: 做梦 đúng rồi.', 'A house seen in sleep: 做梦 is right.'), words: ['做梦'] },
      ] },
      { said: V('Đúng! Thấy nhà trong lúc ngủ là 做梦. Lượt cuối.', 'Right! Seeing a house in your sleep is 做梦. Last one.'), stands: [
        { hz: '睡着了', under: thing('slasleep', .9), no: V('Ngáy khò khò: 睡着 đúng rồi.', 'Snoring away: 睡着 is right.'), words: [ASLEEP] },
        { hz: '工资', under: thing('sldreaming', .9), lies: true, truth: '做梦', words: ['工资', '做梦'] },
        { hz: '叫醒了', under: thing('slwake', .9), no: V('Reng reng, bật dậy: 叫醒 đúng rồi.', 'Brr-ring, and up: 叫醒 is right.'), words: ['醒'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '做梦', under: thing('sldreaming', .9), no: V('Đám mây mơ: 做梦 đúng rồi.', 'A cloud of dream: 做梦 is right.'), words: ['做梦'] },
        { hz: '粗心', under: thing('slwake', .9), lies: true, truth: '叫醒了', words: ['粗心', '醒'] },
        { hz: '睡着了', under: thing('slasleep', .9), no: V('Chữ Z bay lên: 睡着 đúng rồi.', 'Z’s going up: 睡着 is right.'), words: [ASLEEP] },
      ] },
    ],
  })),
  rv_s73c_hear1: night(heard(hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s73c_ink1', name: () => NANA, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà kể chuyện đêm hôm trước, thật khẽ. Nghe rồi tới đúng hình!', 'Grandmother tells of last night, very softly. Listen, and go to the right picture!'),
    after: V('Nghe khẽ mà vẫn đúng!', 'Softly spoken, and still you got it!'),
  }))),
  rv_s73c_ink1: night(mend({
    who: 'tripitaka', words: ['醒', ASLEEP, '做梦'], trace: true, hide: true, next: 'rv_s73c_teach2',
    get only() { return { 醒: PARTS.醒, 着: PARTS.着, 做: PARTS.做 }; },
    holes: [
      { hz: '叫醒', at: 1, caption: V('đánh thức dậy', 'to wake somebody'), line: '醒' },
      { hz: '睡着', at: 1, caption: V('ngủ thiếp', 'to fall asleep'), line: ASLEEP },
      { hz: '做梦', at: 0, caption: V('nằm mơ', 'to dream'), line: '做梦' },
    ],
    say: i => [V('Nến chảy lên sổ trực! “ĐÁNH THỨC”: chữ cuối, 醒.', 'Candle wax on the night book! “To WAKE somebody”: the last character, 醒.'), V('“NGỦ THIẾP”: chữ cuối, 着, đọc zháo.', '“To FALL ASLEEP”: the last character, 着, read zháo.'), V('“NẰM MƠ”: chữ đầu, 做.', '“To DREAM”: the first character, 做.')][i],
    after: V('Sổ đã sạch. Còn ba chữ quanh cái gối!', 'The book is clean. Three more words around that pillow!'),
  })),
  rv_s73c_teach2: night(teach({
    who: 'tripitaka', next: 'rv_s73c_read',
    list: [
      { ch: '梦', word: '梦', only: PARTS.梦, say: V('林 rừng cây ở trên. Viết 夕 buổi tối ở dưới: 梦, GIẤC MƠ!', '林, a wood, is on top. Write 夕, the evening, below: 梦, a DREAM!'), does: alone('sldream') },
      { ch: '困', word: '困', only: PARTS.困, say: V('囗 cái khung có sẵn. Viết 木 cái cây ở trong: 困, bí, BUỒN NGỦ!', '囗, a frame, is there. Write 木, a tree, inside: 困, stuck, SLEEPY!'), does: alone('slsleepy') },
      { ch: '躺', word: '躺', only: PARTS.躺, say: V('身 thân mình ở bên trái. Viết 尚 ở bên phải: 躺, NẰM!', '身, the body, is on the left. Write 尚: 躺, to LIE DOWN!'), does: alone('sllie') },
    ],
    after: V('困 thì 躺, 躺 rồi mới 睡着, 睡着 rồi mới có 梦!', 'When you 困 you 躺, then you 睡着, and then comes the 梦!'),
  })),
  rv_s73c_read: night(readTo({
    who: 'sandy', name: V('Giấy gài dưới gối', 'Slips tucked under the pillow'), label: GO, button: HERE, words: ['梦', '困', '躺'], row: DOZE, next: 'rv_s73c_hear2',
    say: V('Dưới gối lòi ra ba mẩu giấy. Đọc từng mẩu: nó nói về hình nào?', 'Three slips stick out from under the pillow. Read each one: which picture is it about?'),
    after: V('Đọc khẽ thôi mà hiểu hết!', 'Read in a whisper, and understood!'),
    notices: [
      { line: 'rv_s73_sleepy', words: ['困'], need: 'sleepy', meant: LINE_C.sleepy, said: V('Đúng: buồn ngủ díp mắt! Mẩu tiếp theo.', 'Right: so sleepy! Next slip.') },
      { line: 'rv_s73_lie', words: ['躺'], need: 'lie', meant: LINE_C.lie, said: V('Đúng: nằm một lát! Còn một mẩu.', 'Right: lying down for a bit! One left.') },
      { line: 'rv_s73_dream', words: ['梦'], need: 'dream', meant: LINE_C.dream, said: V('', '') },
    ],
  })),
  rv_s73c_hear2: night(heard(hearFour({
    row: DOZE, calls: DOZE_CALLS, next: 'rv_s73c_say', name: () => NANA, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà đọc lại mấy mẩu giấy. Nghe rồi tới đúng hình!', 'Grandmother reads the slips over. Listen, and go to the right picture!'),
    after: V('Bát Giới ngáp theo, sắp ngủ rồi!', 'Pigsy yawns along. He is nearly off!'),
  }))),
  rv_s73c_say: night(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['他', '躺', '床', '困', '快', ASLEEP, '醒', '做梦'], whole: true, next: 'rv_s73c_ink2',
    after: V('Ai cũng nhón chân. Ghi vào sổ trực nào!', 'Everybody is on tiptoe. Into the night book!'), rounds: ASKS_C,
  }))),
  rv_s73c_ink2: night(mend({
    who: 'tripitaka', words: ['梦', '困', '躺', '醒'], hide: true, next: 'rv_s73c_clock',
    get only() { return { 梦: PARTS.梦, 困: PARTS.困, 躺: PARTS.躺, 醒: PARTS.醒 }; },
    holes: [
      { hz: '好梦', at: 1, caption: V('giấc mơ đẹp', 'sweet dreams'), line: '梦' },
      { hz: '很困', at: 1, caption: V('buồn ngủ lắm', 'very sleepy'), line: '困' },
      { hz: '躺下', at: 0, caption: V('nằm xuống', 'to lie down'), line: '躺' },
      { hz: '醒了', at: 0, caption: V('tỉnh rồi', 'awake now'), line: '醒' },
    ],
    say: i => [V('Ghi từ trí nhớ! “GIẤC MƠ đẹp”: chữ cuối, 梦.', 'From memory! “Sweet DREAMS”: the last character, 梦.'), V('“BUỒN NGỦ lắm”: chữ cuối, 困.', '“Very SLEEPY”: the last character, 困.'), V('“NẰM xuống”: chữ đầu, 躺.', '“To LIE down”: the first character, 躺.'), V('“TỈNH rồi”: chữ đầu, 醒.', '“AWAKE now”: the first character, 醒.')][i],
    after: V('Sổ trực xong. Giờ chỉnh đồng hồ kể chuyện!', 'The night book is done. Now set the story’s clock!'),
  })),
  rv_s73c_clock: night(heard(filling(NIGHTS, HOURS, {
    label: V('Nghe rồi chọn đúng lúc', 'Listen and find the moment'), words: ['躺', ASLEEP, '醒', '做梦'], next: 'rv_s73c_zhao', button: V('Lúc này', 'This moment'), slip: 'slwake',
    say: V('Bốn lúc trong một đêm: nằm, ngủ, mơ, tỉnh. Nghe xem là lúc nào!', 'Four moments of one night: lying, sleeping, dreaming, waking. Listen for which one it is!'),
    oops: V('Đồng hồ báo thức reo nhầm giờ! Nghe lại nhé.', 'The alarm clock goes off at the wrong time! Listen again.'), after: V('Đồng hồ dừng ở mười một giờ, đúng lúc Bát Giới mơ.', 'The clock stops at eleven, in the middle of Pigsy’s dream.'),
  }))),
  rv_s73c_zhao: night(mend({
    who: 'tripitaka', words: [ASLEEP], trace: true, next: 'rv_s73c_pig',
    get only() { return { 着: PARTS.着 }; },
    holes: [{ hz: '睡着了', at: 1, caption: V('ngủ rồi', 'fallen asleep'), line: lineOf('rv_s73_asleep') }],
    say: () => V('Bảng đêm ghi “睡□了”: thiếu đúng một chữ. Viết 着 cho Bát Giới ngủ hẳn!', 'The night sign says “睡□了”: one character is gone. Write 着 so that Pigsy is truly asleep!'),
    after: V('睡着 đủ chữ, Bát Giới ngáy vang. Cái gối…', '睡着 is whole, Pigsy snores, and the pillow…'),
  })),
  rv_s73c_pig: night(readable(lies({
    words: [ASLEEP, '做梦', '困', '躺'], next: 'rv_s73c_ring',
    say: V('Bát Giới nói mớ, đọc tranh. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads the pictures in his sleep. If it fits, walk to 对. If not, to 不对!'),
    after: V('Ngủ rồi mà hắn vẫn đòi chấm điểm.', 'He is asleep, and still wants to be marked.'),
    rounds: [
      { line: lineOf('rv_s73_asleep'), honest: false, words: [ASLEEP], no: V('Đồng hồ đang reo, hắn tỉnh trân trân, đâu có 睡着!', 'The alarm is ringing and he is wide awake. Not asleep at all!'), scene: () => show('slwake', 1.4, .1, .95) },
      { line: lineOf('rv_s73_dreamt'), honest: true, words: ['做梦'], no: V('Ngủ mà thấy nhà cũ: 做梦回到了老家 nói đúng!', 'Asleep and seeing the old house: 做梦回到了老家 is true!'), scene: () => show('sldreaming', 1.4, .1, .95) },
      { line: lineOf('rv_s73_sleepy'), honest: true, words: ['困'], no: V('Ngáp rõ to giữa trưa: 好困 nói đúng!', 'A great yawn at noon: 好困 is true!'), scene: () => show('slsleepy', 1.4, .1, .95) },
      { line: lineOf('rv_s73_lie'), honest: false, words: ['躺'], no: V('Đây là người đang quét dọn, đâu có ai 躺!', 'Somebody is sweeping here. Nobody is lying down!'), scene: () => show('sltidy', 1.4, .1, .95) },
    ],
  }))),
  rv_s73c_ring: night(halves(tell({
    who: 'villager', name: () => NANA, line: () => 'rv_s73_ring', next: 'rv_s73c_film', watch: ROOM,
    enter: () => { away(); show('slpig', .2, -3.4, .95); show('slbell', -2.6, -3.8, .95); nana(2.4, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .7); later(.4, ring); },
    buttons: () => [{ text: V('Nghe chuông lại', 'Ring it again'), key: 'B', press: ring }],
    text: () => V('Đầu Bát Giới vừa nặng xuống, cái gối ngân lên: “叮当，叮当！枕头响了！” Lần này không ai đánh thức hắn.', 'As Pigsy’s head grows heavy, the pillow rings: “叮当，叮当！枕头响了！” This time nobody wakes him.'),
  }))),
  rv_s73c_film: night(halves(tell({
    who: 'villager', name: () => NANA, line: () => 'rv_s73_rollcall', next: 'rv_s73c_end', watch: ROOM,
    enter: () => { away(); show('slpig', .2, -3.4, .95); show('slbell', -2.6, -3.8, .95); nana(2.4, -2.6, { r: -.4 }); put('likeness', 3.5, -2.3, { r: -.6 }); place(4.9, .7); shine(2); },
    text: () => V('Dưới gối là một cái máy ghi âm cũ. Tiếng “chuông” hoá ra là giờ điểm danh ở trường ngày xưa: “这是学校里点名的声音。”', 'Under the pillow lies an old recorder. The “bell” turns out to be a school roll call of long ago: “这是学校里点名的声音。”'),
  }))),
  rv_s73c_end: night({
    who: 'wukong', read: true, apart: true, next: 'rv_s74a_intro', watch: () => ROOM, card: () => wonCard(BELL_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s73a_intro') }],
    enter: () => { away(); show('slbell', -2.6, -3.8, .95); nana(-.1, -2.7, { r: .2 }); put('likeness', 1.8, -2.6, { r: -.2 }); place(4.9, .6); tomorrow(...BELL_C); sfx.win(); later(.6, () => say(lineOf('rv_s73_half'))); },
    say: V('Đã lưu tiếng chuông. Nhưng nghe kỹ: cô giáo gọi, một bạn nhỏ đáp “到…” rồi đứt ngang. Câu trả lời còn thiếu ấy, hôm khác mình đi tìm nhé!', 'The recording is saved. But listen: the teacher calls, one child begins to answer “到…”, and it breaks off. Another day we’ll go and find the rest of that answer!'),
  }),
};

onMeadow({ ...ONE, ...TWO, ...THREE }, 'rv_s73a_intro', V('Tiếng chuông trong mơ', 'A bell in a dream'));
