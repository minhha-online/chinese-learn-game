// The weight of a shadow (design/stage-67-plan.md): Stage 67, the fourteenth of Land 4 (HSK 4).
// Chapter 67A reads grams and kilograms on the dials of a scale that weighs shadows too, chapter 67B tells exactly twice from more than twice, and chapter 67C finds the fewest packets that are enough for five.
// Every sum is shown in full, so that the words decide and not the arithmetic. A mistake makes a mountain of tiny parcels. The second shadow goes when the player peels off the extra label.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, spread, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
import { fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const WEIGHT_A = ['克', '千克', '量', '体重', '数', '数字', '算'];
export const WEIGHT_B = ['数量', '倍', '超过', '达到', '减', '加上', '共'];
export const WEIGHT_C = ['剩', '不够', '够', '至少', '少量', '大量'];

const KEEPER = V('Bác giữ cân', 'The scale keeper'), EATER = V('Quỷ Nuốt Chữ', 'The Word-Eater'), PIG = V('Bát Giới', 'Pigsy');
/** The light of each chapter: morning, full day, and the hour when a factory changes shifts. */
const EARLY = .3, NOON = .75, LATE = .12;

/** On the ferry quay, at the hour of the chapter. */
const quay = (s: Step, when = EARLY): Step => { const { enter } = s; return at('quay')(Object.assign(s, { enter: () => { hour(when); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: typeof KEEPER, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const keeper: Put = (x, z, more = {}) => put('grandpa', x, z, more), it: Put = (x, z, more = {}) => put('eater', x, z, { wears: 'new', ...more }), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the keeper is glad when it is right, and tiny parcels pile up when it is not. */
const acts = (turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) keeper(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'angry' });
  show(right ? good[turn()] : 'wtheap', 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
const OOPS = V('Một núi gói hàng tí hon đổ ập xuống! Nghe lại nhé.', 'A mountain of tiny parcels tumbles down! Listen again.');

// ---- Chapter 67A: Zero the scale ----------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  temp: one(0, 'wttemp', 'Y tá cầm nhiệt kế bên giường em bé: 量了体温.', 'A nurse with a thermometer at a child’s bed: 量了体温.', .9),
  apples: one(1, 'wtapples', 'Mấy quả táo trên cân, kim chỉ 500 g: 五百克.', 'A few apples on the scale, 500 g: 五百克.', .9),
  body: one(2, 'wtbody', 'Người đứng trên cân, từ 60 lên 68 kg: 体重增加了.', 'A man on a scale, up from 60 to 68 kg: 体重增加了.', .9),
  kilo: one(3, 'wtkilo', 'Cả túi táo treo dưới cân, 2 kg: 两千克.', 'A whole bag of apples, 2 kg: 两千克.', .9),
};
const LINE_A = {
  apples: V('我买了五百克苹果: năm trăm GAM táo.', '我买了五百克苹果: five hundred GRAMS of apples.'),
  kilo: V('请给我称两千克苹果: hai KI-LÔ-GAM táo.', '请给我称两千克苹果: two KILOGRAMS of apples.'),
  temp: V('护士刚给孩子量了体温: ĐO nhiệt độ.', '护士刚给孩子量了体温: the nurse MEASURED it.'),
  body: V('最近他的体重增加了不少: CÂN NẶNG tăng.', '最近他的体重增加了不少: his WEIGHT went up.'),
  pick: V('请你在纸上写一个自己喜欢的数: viết một SỐ mình thích.', '请你在纸上写一个自己喜欢的数: write a NUMBER you like.'),
  table: V('请再检查一遍表格里的数字: CON SỐ trong bảng.', '请再检查一遍表格里的数字: the FIGURES in the table.'),
  sum: V('你算一下一共多少钱: TÍNH xem bao nhiêu tiền.', '你算一下一共多少钱: WORK OUT the total.'),
};
const CALLS_A: Call[] = [
  { need: 'kilo', words: ['千克'], short: 'rv_s67_kilo', full: 'rv_s67_kilo_not', meant: LINE_A.kilo },
  { need: 'temp', words: ['量'], short: 'rv_s67_temp', full: 'rv_s67_temp_not', meant: LINE_A.temp },
  { need: 'apples', words: ['克'], short: 'rv_s67_apples', full: 'rv_s67_apples_not', meant: LINE_A.apples },
  { need: 'body', words: ['体重'], short: 'rv_s67_body', full: 'rv_s67_body_not', meant: LINE_A.body },
];
const FIGURES: Row = {
  table: one(0, 'wttable', 'Bảng đầy con số, một ô bị khoanh: 表格里的数字.', 'A table full of figures, one ringed: 表格里的数字.', .9),
  spare: spare(1),
  sum: one(2, 'wtsum', 'Ba thẻ giá và cái máy tính: 算一下.', 'Three price tags and a calculator: 算一下.', .9),
  pick: one(3, 'wtpick', 'Bút chì viết một số, bên cạnh có trái tim: 自己喜欢的数.', 'A pencil writes one number, with a heart: 自己喜欢的数.', .9),
};
const FIGURE_CALLS: Call[] = [
  { need: 'sum', words: ['算'], short: 'rv_s67_sum', full: 'rv_s67_sum_not', meant: LINE_A.sum },
  { need: 'pick', words: ['数'], short: 'rv_s67_pick', full: 'rv_s67_pick_not', meant: LINE_A.pick },
  { need: 'table', words: ['数字'], short: 'rv_s67_table', full: 'rv_s67_table_not', meant: LINE_A.table },
];

let turnA = 0;
const askA = (): void => { keeper(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['tppacket', 'wttemp', 'wtsum'] as const)[turnA] ?? 'wtsum', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['tppacket', 'wttemp', 'wtsum']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['我买了', '我吃了'], ['五百克', '五百年'], ['茶叶', '月亮']], want: ['我买了', '五百克', '茶叶'], about: ['买', '克', '茶叶'], line: lineOf('rv_s67_ask_buy'), does: actA,
    say: V('Bác giữ cân hỏi gói trà nặng bao nhiêu. Nói: TÔI ĐÃ MUA NĂM TRĂM GAM TRÀ.', 'The keeper asks how heavy the packet is. Say: I BOUGHT FIVE HUNDRED GRAMS OF TEA.'), said: V('Bác ghi vào sổ. Bát Giới kêu nóng đầu vì mất bóng.', 'He writes it down. Pigsy says he is feverish without his shadow.'),
    gag: got => told(got.join(''), `Tôi đã ${{ 我买了: 'mua', 我吃了: 'ăn' }[got[0]]} ${{ 五百克: 'năm trăm gam', 五百年: 'suốt năm trăm năm' }[got[1]]} ${{ 茶叶: 'trà', 月亮: 'mặt trăng' }[got[2]]}.`, `I ${{ 我买了: 'bought', 我吃了: 'ate' }[got[0]]} ${{ 五百克: 'five hundred grams of', 五百年: 'for five hundred years:' }[got[1]]} ${{ 茶叶: 'tea', 月亮: 'moon' }[got[2]]}.`, [
      V('Bụng bạn kêu ùng ục, lá trà mọc ra tai. MUA là 买.', 'Your stomach rumbles, and leaves grow out of your ears. To BUY is 买.'), V('Bác xem lịch: đúng từ hồi bạn còn nằm dưới núi! GAM là 克.', 'He checks the calendar: since you lay under that mountain! A GRAM is 克.'), V('Tối nay trời thiếu mất một miếng. TRÀ là 茶叶.', 'Tonight a piece of the sky is missing. TEA is 茶叶.')], got, ['我买了', '五百克', '茶叶']) },
  { slots: [['护士', '老虎'], ['给孩子', '给月亮'], ['量体温', '洗头发']], want: ['护士', '给孩子', '量体温'], about: ['人', '孩子', '量'], line: lineOf('rv_s67_ask_temp'), does: actA,
    say: V('Đo cái gì cũng là 量. Nói thử: Y TÁ ĐO NHIỆT ĐỘ CHO EM BÉ.', 'You can 量 many things. Try it: THE NURSE TAKES THE CHILD’S TEMPERATURE.'), said: V('Ba mươi bảy độ: Bát Giới khỏe re! Giờ tới tiền trà.', 'Thirty-seven degrees: Pigsy is fine! Now for the price of the tea.'),
    gag: got => told(got.join(''), `${{ 护士: 'Y tá', 老虎: 'Con hổ' }[got[0]]} ${{ 量体温: 'đo nhiệt độ', 洗头发: 'gội đầu' }[got[2]]} cho ${{ 给孩子: 'em bé', 给月亮: 'mặt trăng' }[got[1]]}.`, `The ${{ 护士: 'nurse', 老虎: 'tiger' }[got[0]]} ${{ 量体温: 'takes the temperature', 洗头发: 'washes the hair' }[got[2]]} of the ${{ 给孩子: 'child', 给月亮: 'moon' }[got[1]]}.`, [
      V('Nó đội mũ trắng, hỏi ai trước. Y TÁ là 护士.', 'It puts on a white cap and asks who is first. A NURSE is 护士.'), V('Thang dài mấy cũng không với tới. EM BÉ là 孩子.', 'No ladder is long enough. A CHILD is 孩子.'), V('Bọt xà phòng bay kín bến đò. ĐO nhiệt độ là 量体温.', 'Soap bubbles drift all over the quay. To TAKE a temperature is 量体温.')], got, ['护士', '给孩子', '量体温']) },
  { slots: [['你算一下', '你唱一下'], ['这些茶叶', '这些老虎'], ['多少钱', '几岁了']], want: ['你算一下', '这些茶叶', '多少钱'], about: ['算', '茶叶', '钱'], line: lineOf('rv_s67_ask_sum'), does: actA,
    say: V('Đưa máy tính cho bác. Nói: BẠN TÍNH XEM CHỖ TRÀ NÀY BAO NHIÊU TIỀN.', 'Hand him the calculator. Say: WORK OUT HOW MUCH THIS TEA COSTS.'),
    gag: got => told(got.join(''), `Bạn ${{ 你算一下: 'tính', 你唱一下: 'hát' }[got[0]]} xem ${{ 这些茶叶: 'chỗ trà này', 这些老虎: 'mấy con hổ này' }[got[1]]} ${{ 多少钱: 'bao nhiêu tiền', 几岁了: 'mấy tuổi rồi' }[got[2]]}.`, `${{ 你算一下: 'Work out', 你唱一下: 'Sing' }[got[0]]} ${{ 多少钱: 'how much', 几岁了: 'how old' }[got[2]]} ${{ 这些茶叶: 'this tea is', 这些老虎: 'these tigers are' }[got[1]]}.`, [
      V('Bác hắng giọng, cả đàn vịt bơi mất. TÍNH là 算.', 'He clears his throat, and all the ducks swim away. To CALCULATE is 算.'), V('Chúng nó gầm gừ: không bán! TRÀ là 茶叶.', 'They growl: not for sale! TEA is 茶叶.'), V('Lá trà đỏ mặt, không ai hỏi tuổi thế cả. BAO NHIÊU TIỀN là 多少钱.', 'The tea blushes: what a question! HOW MUCH is 多少钱.')], got, ['你算一下', '这些茶叶', '多少钱']) },
];

type Dial = 'gs' | 'gl' | 'ks' | 'kl';
const DIALS: Spot<Dial>[] = [
  { k: 'kl', x: -4.2, open: 'wtqkl', full: 'wtlkl', is: V('Mặt cân này: 50 千克.', 'This dial: 50 千克.') },
  { k: 'gs', x: -1.4, open: 'wtqgs', full: 'wtlgs', is: V('Mặt cân này: 5 克.', 'This dial: 5 克.') },
  { k: 'ks', x: 1.4, open: 'wtqks', full: 'wtlks', is: V('Mặt cân này: 5 千克.', 'This dial: 5 千克.') },
  { k: 'gl', x: 4.2, open: 'wtqgl', full: 'wtlgl', is: V('Mặt cân này: 50 克.', 'This dial: 50 克.') },
];
const WEIGHED: Told<Dial>[] = [
  { need: 'ks', key: 'rv_s67_to_ks', words: ['千克'], meant: V('这个箱子五千克: 5 KI-LÔ-GAM.', '这个箱子五千克: 5 KILOGRAMS.'), said: V('Đúng: cái thùng nặng thật! Vật tiếp theo.', 'Right: that box is heavy! Next.') },
  { need: 'gs', key: 'rv_s67_to_gs', words: ['克'], meant: V('这张纸五克: 5 GAM.', '这张纸五克: 5 GRAMS.'), said: V('Đúng: giấy nhẹ tênh! Giờ Bát Giới nhờ cân một cậu bé.', 'Right: light as paper! Now a boy steps on the scale.') },
  { need: 'kl', key: 'rv_s67_to_kl', words: ['体重', '千克'], meant: V('他的体重是五十千克: CÂN NẶNG 50 KI-LÔ-GAM.', '他的体重是五十千克: his WEIGHT is 50 KILOGRAMS.'), said: V('Đúng: đó là cân nặng của người! Còn một vật.', 'Right: that is what a person weighs! One left.') },
  { need: 'gl', key: 'rv_s67_to_gl', words: ['克'], meant: V('这个小玩具五十克: 50 GAM.', '这个小玩具五十克: 50 GRAMS.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s67a_intro: quay(halves(tell({
    who: 'villager', name: () => PIG, line: () => 'rv_s67_shadow', next: 'rv_s67a_teach1', watch: ROOM,
    enter: () => { fresh(); show('wtscale', -2.5, -3.8, .8); keeper(-.4, -2.7, { r: .2 }); pig(1.8, -2.5, { r: -.4, mood: 'angry' }); place(4.9, .7); },
    text: () => V('Đây rồi, cái cân trên bến sông! Nó cân gói trà một bên, cái bóng một bên. Bát Giới trèo lên thử, thế là bị nó giữ luôn cái bóng. “把影子还给我！”', 'Here it is, the scale by the river! It weighs the packet on one side and its shadow on the other. Pigsy stepped on it, and now it has kept his shadow. “把影子还给我！”'),
  }))),
  rv_s67a_teach1: quay(teach({
    who: 'sandy', next: 'rv_s67a_signs',
    list: [
      { ch: '克', word: '克', say: V('十 trên, 口 giữa, 儿 đôi chân ở dưới: 克, một GAM!', '十 on top, 口 in the middle, 儿 two legs below: 克, one GRAM!'), does: alone('wtapples') },
      { ch: '千', word: '千克', say: V('千 là một nghìn. Một nghìn 克 là một 千克, KI-LÔ-GAM!', '千 is a thousand. A thousand 克 make one 千克, a KILOGRAM!'), does: alone('wtkilo') },
      { ch: '量', word: '量', only: PARTS.量, say: V('日 và 一 ở trên. Viết 里 dặm đường ở dưới: 量, ĐO!', '日 and 一 are on top. Write 里, a mile, below: 量, to MEASURE!'), does: alone('wttemp') },
      { ch: '重', word: '体重', only: PARTS.重, say: V('Hai nét trên có sẵn. Viết 里 xuyên lên: 重, nặng. 体 thân + 重: CÂN NẶNG!', 'The two strokes on top are there. Write 里 up through them: 重, heavy. 体, body + 重: WEIGHT!'), does: alone('wtbody') },
    ],
    after: V('Thiếu một chữ 千 là nhẹ đi một nghìn lần đấy!', 'Lose the 千, and it is a thousand times lighter!'),
  })),
  rv_s67a_signs: quay(impostor({
    who: 'sandy', words: ['克', '千克', '量', '体重', '葡萄', '盐', '月饼'], next: 'rv_s67a_hear1',
    say: V('Gió sông thổi bay nhãn trên cân. Tấm nào dán sai chỗ?', 'The wind from the river blew the labels about. Which one is in the wrong place?'),
    after: V('Nhãn đúng hết rồi. Giờ nghe bác giữ cân!', 'The labels are right. Now listen to the keeper!'),
    rounds: [
      { said: V('Đúng! Cả túi 2 kg là 两千克. Thêm lượt nữa.', 'Right! A whole bag, 2 kg, is 两千克. Once more.'), stands: [
        { hz: '五百克', under: thing('wtapples', .9), no: V('Cân chỉ 500 g: 五百克 đúng rồi.', 'The scale says 500 g: 五百克 is right.'), words: ['克'] },
        { hz: '葡萄', under: thing('wtkilo', .9), lies: true, truth: '两千克', words: ['葡萄', '千克'] },
        { hz: '体重', under: thing('wtbody', .9), no: V('Người đứng trên cân: 体重 đúng rồi.', 'A person on a scale: 体重 is right.'), words: ['体重'] },
      ] },
      { said: V('Đúng! Y tá đang đo: 量一下. Lượt cuối.', 'Right! The nurse is measuring: 量一下. Last one.'), stands: [
        { hz: '加盐', under: thing('wttemp', .9), lies: true, truth: '量一下', words: ['盐', '量'] },
        { hz: '两千克', under: thing('wtkilo', .9), no: V('Thẻ ghi 2 kg: 两千克 đúng rồi.', 'The tag says 2 kg: 两千克 is right.'), words: ['千克'] },
        { hz: '五百克', under: thing('wtapples', .9), no: V('500 g táo: 五百克 đúng rồi.', '500 g of apples: 五百克 is right.'), words: ['克'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '量一下', under: thing('wttemp', .9), no: V('Cái nhiệt kế để đo: 量一下 đúng rồi.', 'A thermometer measures: 量一下 is right.'), words: ['量'] },
        { hz: '两千克', under: thing('wtkilo', .9), no: V('Cả một túi 2 kg: 两千克 đúng rồi.', 'A whole bag, 2 kg: 两千克 is right.'), words: ['千克'] },
        { hz: '月饼', under: thing('wtbody', .9), lies: true, truth: '体重', words: ['月饼', '体重'] },
      ] },
    ],
  })),
  rv_s67a_hear1: quay(heard(KEEPER, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s67a_ink1', name: () => KEEPER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác giữ cân kể hôm nay đã cân những gì. Nghe rồi tới đúng hình!', 'The keeper tells you what he weighed today. Listen, and go to the right picture!'),
    after: V('克 hay 千克, tai bạn cân chuẩn luôn!', '克 or 千克, your ears are a perfect scale!'),
  }))),
  rv_s67a_ink1: quay(mend({
    who: 'tripitaka', words: ['克', '千克', '量', '体重'], trace: true, hide: true, next: 'rv_s67a_teach2',
    get only() { return { 量: PARTS.量, 重: PARTS.重 }; },
    holes: [
      { hz: '五百克', at: 2, caption: V('năm trăm gam', '500 grams'), line: '克' },
      { hz: '千克', at: 0, caption: V('ki-lô-gam', 'a kilogram'), line: '千克' },
      { hz: '量一下', at: 0, caption: V('đo thử xem', 'measure it'), line: '量' },
      { hz: '体重', at: 1, caption: V('cân nặng', 'body weight'), line: '体重' },
    ],
    say: i => [V('Nước sông làm nhòe sổ cân! “Năm trăm GAM”: chữ cuối, 克.', 'River water has smudged the book! “500 GRAMS”: the last character, 克.'), V('“KI-LÔ-GAM”: chữ đầu, 千.', '“A KILOGRAM”: the first character, 千.'), V('“ĐO thử xem”: chữ đầu, 量.', '“MEASURE it”: the first character, 量.'), V('“CÂN NẶNG”: chữ cuối, 重.', '“Body WEIGHT”: the last character, 重.')][i],
    after: V('Sổ cân đọc được rồi. Giờ tới những con số!', 'The book can be read again. Now for the numbers!'),
  })),
  rv_s67a_teach2: quay(teach({
    who: 'tripitaka', next: 'rv_s67a_read',
    list: [
      { ch: '数', word: '数', only: PARTS.数, say: V('米 và 女 ở bên trái. Viết 攵 ở bên phải: 数, một con SỐ!', '米 and 女 are on the left. Write 攵 on the right: 数, a NUMBER!'), does: alone('wtpick') },
      { ch: '字', word: '数字', say: V('宀 mái nhà che 子 đứa trẻ: 字, chữ. 数 + 字: CHỮ SỐ viết ra!', '宀, a roof over 子, a child: 字, a character. 数 + 字: a written DIGIT!'), does: alone('wttable') },
      { ch: '算', word: '算', only: PARTS.算, say: V('⺮ tre ở trên. Viết 目 và 廾 ở dưới, như cái bàn tính: 算, TÍNH!', '⺮, bamboo, is on top. Write 目 and 廾 below, like an abacus: 算, to CALCULATE!'), does: alone('wtsum') },
    ],
    after: V('数 nằm trong đầu, 数字 nằm trên giấy, còn 算 thì phải động não!', '数 is in your head, 数字 is on paper, and 算 takes some thinking!'),
  })),
  rv_s67a_read: quay(readTo({
    who: 'sandy', name: V('Giấy ghim trên cân', 'Notes pinned to the scale'), label: GO, button: HERE, words: ['数', '数字', '算'], row: FIGURES, next: 'rv_s67a_hear2',
    say: V('Bác giữ cân ghim ba tờ giấy nhắc việc. Đọc từng tờ: nó nói về hình nào?', 'The keeper has pinned up three notes. Read each one: which picture is it about?'),
    after: V('Việc nào ra việc nấy!', 'Every job in its place!'),
    notices: [
      { line: 'rv_s67_pick', words: ['数'], need: 'pick', meant: LINE_A.pick, said: V('Đúng: một số mình thích! Tờ tiếp theo.', 'Right: a number you like! Next note.') },
      { line: 'rv_s67_table', words: ['数字'], need: 'table', meant: LINE_A.table, said: V('Đúng: cái bảng đầy số! Còn một tờ.', 'Right: the table full of figures! One left.') },
      { line: 'rv_s67_sum', words: ['算'], need: 'sum', meant: LINE_A.sum, said: V('', '') },
    ],
  })),
  rv_s67a_hear2: quay(heard(EATER, hearFour({
    row: FIGURES, calls: FIGURE_CALLS, next: 'rv_s67a_say', name: () => EATER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Quỷ Nuốt Chữ đọc giấy nhắc việc, nhịn lắm mới không ăn. Nghe rồi tới đúng hình!', 'The Word-Eater reads out the notes, and tries hard not to eat them. Listen, and go to the right picture!'),
    after: V('Nghe đủ ba tờ, và không tờ nào bị ăn!', 'All three heard, and not one of them eaten!'),
  }))),
  rv_s67a_say: quay(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['我', '买', '五', '百', '克', '茶叶', '给', '孩子', '量', '人', '你', '算', '一下', '这些', '多少', '钱'], whole: true, next: 'rv_s67a_ink2',
    after: V('Bác giữ cân đưa bạn cây bút: viết nốt sổ nhé!', 'The keeper hands you his pen: finish the book!'), rounds: ASKS_A,
  }))),
  rv_s67a_ink2: quay(mend({
    who: 'tripitaka', words: ['数', '数字', '算', '千克'], hide: true, next: 'rv_s67a_dials',
    get only() { return { 数: PARTS.数, 算: PARTS.算 }; },
    holes: [
      { hz: '一个数', at: 2, caption: V('một con số', 'a number'), line: '数' },
      { hz: '数字', at: 1, caption: V('chữ số', 'a digit'), line: '数字' },
      { hz: '算一下', at: 0, caption: V('tính thử xem', 'work it out'), line: '算' },
      { hz: '五千克', at: 2, caption: V('năm ki-lô-gam', '5 kilograms'), line: '千克' },
    ],
    say: i => [V('Viết vào sổ, từ trí nhớ! “Một con SỐ”: chữ cuối, 数.', 'Write in the book, from memory! “A NUMBER”: the last character, 数.'), V('“CHỮ SỐ”: chữ cuối, 字.', '“A DIGIT”: the last character, 字.'), V('“TÍNH thử xem”: chữ đầu, 算.', '“WORK it out”: the first character, 算.'), V('“Năm KI-LÔ-GAM”: chữ cuối, 克.', '“5 KILOGRAMS”: the last character, 克.')][i],
    after: V('Sổ đủ rồi. Giờ chỉnh từng mặt cân!', 'The book is complete. Now set the dials!'),
  })),
  rv_s67a_dials: quay(heard(KEEPER, filling(DIALS, WEIGHED, {
    label: V('Nghe rồi chọn đúng mặt cân', 'Listen and choose the dial'), words: ['克', '千克', '体重'], next: 'rv_s67a_pig', button: V('Mặt cân này', 'This dial'), slip: 'wtheap',
    say: V('Bốn vật, bốn mặt cân. Nghe cả hai điều: SỐ mấy, và là 克 hay 千克!', 'Four things, four dials. Listen for two things: which NUMBER, and is it 克 or 千克?'),
    oops: OOPS, after: V('Cả bốn mặt cân đều đúng. Kim đã về số không!', 'All four dials are right. The needle is back at zero!'),
  }))),
  rv_s67a_pig: quay(readable(lies({
    words: ['克', '量', '体重', '数字'], next: 'rv_s67a_end',
    say: V('Lượt hai: Bát Giới đọc sổ cân. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy reads from the book. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới tự cân mình, rồi giấu luôn tờ giấy đi.', 'Pigsy weighs himself, and hides the ticket at once.'),
    rounds: [
      { line: lineOf('rv_s67_temp'), honest: true, words: ['量'], no: V('Y tá, em bé, nhiệt kế: 量了体温 nói đúng!', 'A nurse, a child, a thermometer: 量了体温 is true!'), scene: () => show('wttemp', 1.4, .1, .95) },
      { line: lineOf('rv_s67_apples'), honest: false, words: ['克'], no: V('Thẻ ghi 2 kg cơ mà, đâu chỉ 五百克!', 'The tag says 2 kg, and not just 五百克!'), scene: () => show('wtkilo', 1.4, .1, .95) },
      { line: lineOf('rv_s67_table'), honest: false, words: ['数字'], no: V('Đây là người trên cái cân, đâu phải 表格里的数字!', 'That is a man on a scale, and not 表格里的数字!'), scene: () => show('wtbody', 1.4, .1, .95) },
      { line: lineOf('rv_s67_body'), honest: true, words: ['体重'], no: V('Từ 60 lên 68 kg: 体重增加了 nói đúng!', 'From 60 up to 68 kg: 体重增加了 is true!'), scene: () => show('wtbody', 1.4, .1, .95) },
    ],
  }))),
  rv_s67a_end: quay({
    who: 'wukong', read: true, apart: true, next: 'rv_s67b_intro', watch: () => ROOM, card: () => wonCard(WEIGHT_A, g),
    enter: () => { show('wtscale', -2.5, -3.7, .8); keeper(-.2, -2.7, { r: .2, mood: 'cheer' }); it(1.7, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...WEIGHT_A); sfx.win(); },
    say: V('Cân chuẩn rồi, mà gói trà vẫn nặng gấp đôi! Vậy lỗi không phải ở cái cân. Nghỉ ở đây hay đi tiếp?', 'The scale is right now, and the packet still weighs twice as much! So it isn’t the scale’s fault. Rest here, or go on?'),
  }),
};

// ---- Chapter 67B: Twice or more -----------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  goal: one(0, 'wtgoal', 'Lên tới đỉnh núi, cạnh lá cờ: 达到了目标.', 'At the top, beside the flag: 达到了目标.', .9),
  count: one(1, 'wtcount', 'Đếm thùng, đánh dấu vào giấy: 商品的数量.', 'Somebody counts boxes on a list: 商品的数量.', .9),
  crowd: one(2, 'wtcrowd', 'Người đông nghịt, hơn 100: 超过一百个.', 'A crowd, and the sign says over 100: 超过一百个.', .9),
  rooms: one(3, 'wtrooms', 'Phòng bên phải bằng hai phòng bên trái: 两倍大.', 'The right room holds two of the left one: 两倍大.', .9),
};
const LINE_B = {
  count: V('我们需要核对一下商品的数量: SỐ LƯỢNG hàng.', '我们需要核对一下商品的数量: the QUANTITY of goods.'),
  rooms: V('这个房间是那个的两倍大: lớn GẤP hai LẦN.', '这个房间是那个的两倍大: TWICE as big.'),
  crowd: V('今天来的人超过一百个: HƠN một trăm người.', '今天来的人超过一百个: MORE THAN a hundred.'),
  goal: V('他终于达到了自己的目标: ĐẠT ĐƯỢC mục tiêu.', '他终于达到了自己的目标: he REACHED his goal.'),
  shoes: V('这双鞋原价两百，现在减五十: BỚT năm mươi.', '这双鞋原价两百，现在减五十: fifty OFF.'),
  rain: V('今天下雨，加上堵车: mưa, CỘNG THÊM tắc đường.', '今天下雨，加上堵车: rain, PLUS a traffic jam.'),
  team: V('我们这个小组共有十名同学: TỔNG CỘNG mười bạn.', '我们这个小组共有十名同学: ten IN ALL.'),
};
const CALLS_B: Call[] = [
  { need: 'crowd', words: ['超过'], short: 'rv_s67_crowd', full: 'rv_s67_crowd_not', meant: LINE_B.crowd },
  { need: 'count', words: ['数量'], short: 'rv_s67_count', full: 'rv_s67_count_not', meant: LINE_B.count },
  { need: 'goal', words: ['达到'], short: 'rv_s67_goal', full: 'rv_s67_goal_not', meant: LINE_B.goal },
  { need: 'rooms', words: ['倍'], short: 'rv_s67_rooms', full: 'rv_s67_rooms_not', meant: LINE_B.rooms },
];
const SUMS: Row = {
  rain: one(0, 'wtrain', 'Trời mưa, lại thêm một hàng xe kẹt: 下雨，加上堵车.', 'Rain, and a queue of cars on top: 下雨，加上堵车.', .9),
  team: one(1, 'wtteam', 'Mười bạn trong một khung: 共有十名同学.', 'Ten friends in one frame: 共有十名同学.', .9),
  shoes: one(2, 'wtshoes', 'Đôi giày ¥200, cắt bớt 50: 减五十.', 'Shoes for ¥200, with 50 cut off: 减五十.', .9),
  spare: spare(3),
};
const SUM_CALLS: Call[] = [
  { need: 'team', words: ['共'], short: 'rv_s67_team', full: 'rv_s67_team_not', meant: LINE_B.team },
  { need: 'shoes', words: ['减'], short: 'rv_s67_shoes', full: 'rv_s67_shoes_not', meant: LINE_B.shoes },
  { need: 'rain', words: ['加上'], short: 'rv_s67_rain', full: 'rv_s67_rain_not', meant: LINE_B.rain },
];

let turnB = 0;
const askB = (): void => { keeper(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['wtqeq', 'wtcrowd', 'tppacket'] as const)[turnB] ?? 'tppacket', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['wtleq', 'wtcrowd', 'tppacket']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['今天的数量', '今天的老虎'], ['是昨天的', '是月亮的'], ['两倍', '妈妈']], want: ['今天的数量', '是昨天的', '两倍'], about: ['数量', '昨天', '倍'], line: lineOf('rv_s67_ask_twice'), does: actB,
    say: V('Hôm qua 5 gói, hôm nay 10. Nói: SỐ LƯỢNG HÔM NAY GẤP ĐÔI HÔM QUA.', 'Yesterday 5 packets, today 10. Say: TODAY’S QUANTITY IS TWICE YESTERDAY’S.'), said: V('Bác gật đầu. Nghe tin cân lạ, cả làng kéo tới xem.', 'He nods. The whole village has heard about the scale, and comes to look.'),
    gag: got => told(got.join(''), `${{ 今天的数量: 'Số lượng hôm nay', 今天的老虎: 'Con hổ hôm nay' }[got[0]]} là ${{ 两倍: 'hai lần', 妈妈: 'mẹ' }[got[2]]} của ${{ 是昨天的: 'hôm qua', 是月亮的: 'mặt trăng' }[got[1]]}.`, `Today’s ${{ 今天的数量: 'quantity', 今天的老虎: 'tiger' }[got[0]]} is ${{ 两倍: 'twice', 妈妈: 'the mother of' }[got[2]]} ${{ 是昨天的: 'yesterday', 是月亮的: 'the moon' }[got[1]]}.`, [
      V('Con hổ hôm qua giận dỗi bỏ đi. SỐ LƯỢNG là 数量.', 'Yesterday’s tiger walks off in a huff. The QUANTITY is 数量.'), V('Mặt trăng thò đầu ra: ai gọi tôi? HÔM QUA là 昨天.', 'The moon looks round the cloud: who called me? YESTERDAY is 昨天.'), V('Cả gia đình lịch treo tường xúm lại ôm nhau. HAI LẦN là 两倍.', 'A whole family of calendars has a group hug. TWICE is 两倍.')], got, ['今天的数量', '是昨天的', '两倍']) },
  { slots: [['来的人', '来的猫'], ['超过', '吃了'], ['一百个', '一百碗']], want: ['来的人', '超过', '一百个'], about: ['人', '超过', '个'], line: lineOf('rv_s67_ask_crowd'), does: actB,
    say: V('Bến đò chật cứng, đếm tới 100 vẫn còn. Nói: HƠN MỘT TRĂM NGƯỜI ĐÃ TỚI.', 'The quay is packed. You count to 100, and there are more. Say: MORE THAN A HUNDRED PEOPLE CAME.'), said: V('Ai cũng muốn cân thử! Bác nhờ bạn cộng hai chồng trà.', 'Everybody wants a turn! The keeper asks you to add up two piles of tea.'),
    gag: got => told(got.join(''), `${{ 来的人: 'Người', 来的猫: 'Mèo' }[got[0]]} tới ${{ 超过: 'hơn', 吃了: 'ăn hết' }[got[1]]} một trăm ${{ 一百个: got[0] === '来的猫' ? 'con' : 'người', 一百碗: 'bát' }[got[2]]}.`, `The ${{ 来的人: 'people', 来的猫: 'cats' }[got[0]]} who came ${{ 超过: 'were more than', 吃了: 'ate' }[got[1]]} a hundred${{ 一百个: '', 一百碗: ' bowls' }[got[2]]}.`, [
      V('Cả bến kêu meo meo, cá trốn sạch. NGƯỜI là 人.', 'The whole quay meows, and the fish all hide. PEOPLE are 人.'), V('Bát Giới hỏi: còn phần tôi đâu? VƯỢT QUÁ là 超过.', 'Pigsy asks: and where is mine? To EXCEED is 超过.'), V('Ai lại đếm người bằng bát! Đếm người dùng 个.', 'Who counts people in bowls? People are counted with 个.')], got, ['来的人', '超过', '一百个']) },
  { slots: [['四包', '四只猫'], ['加上两包', '加上两条鱼'], ['共六包', '共六岁']], want: ['四包', '加上两包', '共六包'], about: ['包', '加上', '共'], line: lineOf('rv_s67_ask_add'), does: actB,
    say: V('4 + 2 = 6. Đọc thành lời: BỐN GÓI CỘNG THÊM HAI GÓI, TỔNG CỘNG SÁU GÓI.', '4 + 2 = 6. Say it: FOUR PACKETS PLUS TWO PACKETS, SIX PACKETS IN ALL.'),
    gag: got => told(got.join(''), `${{ 四包: 'Bốn gói', 四只猫: 'Bốn con mèo' }[got[0]]} cộng thêm ${{ 加上两包: 'hai gói', 加上两条鱼: 'hai con cá' }[got[1]]}, tổng cộng ${{ 共六包: 'sáu gói', 共六岁: 'sáu tuổi' }[got[2]]}.`, `Four ${{ 四包: 'packets', 四只猫: 'cats' }[got[0]]} plus two ${{ 加上两包: 'packets', 加上两条鱼: 'fish' }[got[1]]}, ${{ 共六包: 'six packets', 共六岁: 'six years old' }[got[2]]} in all.`, [
      V('Chúng nó ngồi lên cân, nhất định không xuống. GÓI là 包.', 'They sit down on the scale and will not get off. A PACKET is 包.'), V('Hai con cá nhảy tõm xuống sông. Cộng thêm GÓI là 加上两包.', 'The two fish jump back into the river. Plus two PACKETS is 加上两包.'), V('Chồng trà thổi nến sinh nhật. SÁU GÓI là 六包.', 'The pile of tea blows out its birthday candles. SIX PACKETS are 六包.')], got, ['四包', '加上两包', '共六包']) },
];
/** The dispatch record: two sums and two looks at the target. At exactly ten the target is reached, and not passed. */
const RECORD: Scene[] = [
  { strip: 'wtseqa', start: '五包□三包，共八包。', want: '加上', signs: ['减', '加上', '倍'], line: 'rv_s67_seq_add', words: ['加上', '共'], about: V('5 gói, rồi thêm 3 gói: 8.', '5 packets, then 3 more: 8.'), said: V('Đúng: CỘNG THÊM! Dòng thứ hai.', 'Right: PLUS! The second line.'),
    oops: { 减: ['wtshoes', V('减 là bớt đi. 5 bớt 3 thì còn có 2 thôi!', '减 is to take away. 5 less 3 would leave only 2!')], 倍: ['wtrooms', V('倍 là gấp mấy lần. Ở đây chỉ đặt thêm 3 gói!', '倍 is how many times as much. Here you only put 3 more on top!')] } },
  { strip: 'wtseqb', start: '十包□两包，是八包。', want: '减', signs: ['加上', '超过', '减'], line: 'rv_s67_seq_cut', words: ['减'], about: V('10 gói, gạch đi 2 gói: 8.', '10 packets, 2 crossed out: 8.'), said: V('Đúng: BỚT ĐI! Giờ nhìn vạch mục tiêu, ở số 10.', 'Right: LESS! Now look at the line of the target, at 10.'),
    oops: { 加上: ['wtrain', V('加上 là cộng thêm. 10 thêm 2 thì thành 12!', '加上 is plus. 10 and 2 more would make 12!')], 超过: ['wtcrowd', V('超过 là vượt quá. 10 gói vượt 2 gói thì đúng, nhưng phép tính ra 8 là phép trừ!', '超过 is to be more than. 10 is more than 2, but what makes 8 is taking away!')] } },
  { strip: 'wtseqc', start: '正好十包，□目标了。', want: '达到', signs: ['达到', '超过', '减'], line: 'rv_s67_seq_goal', words: ['达到'], about: V('Mục tiêu là 10 gói. Chồng trà có đúng 10.', 'The target is 10 packets. The pile has exactly 10.'), said: V('Đúng: vừa chạm vạch là ĐẠT TỚI, chưa phải vượt quá! Có ai đặt thêm một gói.', 'Right: to touch the line is to REACH it, not to pass it! Somebody adds one more.'),
    oops: { 超过: ['wtcrowd', V('超过 là vượt quá vạch. Đúng 10 thì mới chạm vạch thôi!', '超过 is to go over the line. Exactly 10 only touches it!')], 减: ['wtshoes', V('减 là bớt đi. Chồng trà có mất gói nào đâu!', '减 is to take away. Nobody has taken a packet from this pile!')] } },
  { strip: 'wtseqd', start: '十一包，□目标了。', want: '超过', signs: ['共', '倍', '超过'], line: 'rv_s67_seq_over', words: ['超过'], about: V('Mục tiêu vẫn là 10. Giờ chồng trà có 11.', 'The target is still 10. Now the pile has 11.'), said: V('', ''),
    oops: { 共: ['wtteam', V('共 là tổng cộng. Cần một chữ nói rằng 11 đã qua vạch 10!', '共 is in all. You need the word for 11 going past the line at 10!')], 倍: ['wtrooms', V('倍 là gấp mấy lần. 11 đâu có gấp mấy lần 10!', '倍 is how many times as much. 11 is not several times 10!')] } },
];
type Pile = 'eq' | 'less' | 'more' | 'minus';
const PILES: Spot<Pile>[] = [
  { k: 'more', x: -4.2, open: 'wtqmore', full: 'wtlmore', is: V('Bảng này: từ 5 lên 12.', 'This board: from 5 to 12.') },
  { k: 'minus', x: -1.4, open: 'wtqminus', full: 'wtlminus', is: V('Bảng này: từ 5 xuống 3.', 'This board: from 5 down to 3.') },
  { k: 'eq', x: 1.4, open: 'wtqeq', full: 'wtleq', is: V('Bảng này: từ 5 lên 10.', 'This board: from 5 to 10.') },
  { k: 'less', x: 4.2, open: 'wtqless', full: 'wtlless', is: V('Bảng này: từ 5 lên 8.', 'This board: from 5 to 8.') },
];
const DAYS: Told<Pile>[] = [
  { need: 'eq', key: 'rv_s67_to_eq', words: ['数量', '倍'], meant: V('正好是昨天的两倍: ĐÚNG hai LẦN, tức là 10.', '正好是昨天的两倍: EXACTLY TWICE, so 10.'), said: V('Đúng 10, không hơn không kém! Bến tiếp theo.', 'Exactly 10, no more and no less! The next landing.') },
  { need: 'less', key: 'rv_s67_to_less', words: ['达到', '倍'], meant: V('没达到两倍: nhiều hơn 5, CHƯA TỚI 10.', '没达到两倍: more than 5, but NOT YET 10.'), said: V('Đúng: 8 chưa chạm tới 10! Bến thứ ba.', 'Right: 8 has not reached 10! The third landing.') },
  { need: 'more', key: 'rv_s67_to_more', words: ['超过', '倍'], meant: V('超过了昨天的两倍: VƯỢT QUÁ 10.', '超过了昨天的两倍: MORE THAN 10.'), said: V('Đúng: 12 đã vượt 10! Bến cuối.', 'Right: 12 is past 10! The last landing.') },
  { need: 'minus', key: 'rv_s67_to_minus', words: ['减', '共'], meant: V('今天减了两包，共三包: BỚT 2, CÒN CẢ THẢY 3.', '今天减了两包，共三包: 2 LESS, 3 IN ALL.'), said: V('', '') },
];

const TWO: Record<string, Step> = {
  rv_s67b_intro: quay(halves(tell({
    who: 'villager', name: () => KEEPER, line: () => 'rv_s67_differ', next: 'rv_s67b_teach1', watch: ROOM,
    enter: () => { fresh(); show('wtdouble', -2.8, -3.7, .95); keeper(-.3, -2.6, { r: .2, mood: 'wave' }); it(1.7, -2.5, { r: -.4 }); show('wtcount', 4.5, -4.6, .6); place(4.9, .7); },
    text: () => V('“两边的数量不一样！” Bên này sông ghi một gói, bên kia ghi hai. Muốn biết ai ghi dư, phải so sổ của từng ngày.', '“两边的数量不一样！” This side of the river wrote down one packet, and the other side wrote two. To find out who counted too many, compare the books day by day.'),
  })), NOON),
  rv_s67b_teach1: quay(teach({
    who: 'sandy', next: 'rv_s67b_signs',
    list: [
      { ch: '倍', word: '倍', only: PARTS.倍, say: V('亻 người ở bên trái. Viết 咅: 倍, gấp LẦN. 两倍: gấp đôi!', '亻, a person, is on the left. Write 咅: 倍, TIMES as much. 两倍: twice!'), does: alone('wtrooms') },
      { ch: '超', word: '超过', only: PARTS.超, say: V('走 đi ở bên trái. Viết 召: 超, vượt lên. 超 + 过: VƯỢT QUÁ!', '走, to walk, is on the left. Write 召: 超, to overtake. 超 + 过: to EXCEED!'), does: alone('wtcrowd') },
      { ch: '达', word: '达到', say: V('大 ngồi trên 辶 bước chân: 达, tới nơi. 达 + 到: ĐẠT TỚI!', '大 rides on 辶, walking feet: 达, to get there. 达 + 到: to REACH!'), does: alone('wtgoal') },
      { ch: '量', word: '数量', only: PARTS.量, say: V('Lại là 量, nhưng ở đây đọc liàng. Viết 里: 数 + 量, SỐ LƯỢNG!', '量 again, but here you say liàng. Write 里: 数 + 量, the QUANTITY!'), does: alone('wtcount') },
    ],
    after: V('Chạm vạch là 达到, qua vạch là 超过!', 'Touch the line: 达到. Go past it: 超过!'),
  }), NOON),
  rv_s67b_signs: quay(impostor({
    who: 'sandy', words: ['数量', '倍', '超过', '达到', '饼干', '酸奶', '巧克力'], next: 'rv_s67b_hear1',
    say: V('Con đò lắc một cái, biển trên bến đổi chỗ. Tấm nào sai?', 'The ferry bumped the quay, and the signs have moved. Which one is wrong?'),
    after: V('Biển vững rồi. Nghe bác giữ cân so sổ!', 'The signs stand firm. Hear the keeper compare the books!'),
    rounds: [
      { said: V('Đúng! Cả đám đông hơn 100 là 超过一百. Thêm lượt nữa.', 'Right! A crowd of over 100 is 超过一百. Once more.'), stands: [
        { hz: '饼干', under: thing('wtcrowd', .9), lies: true, truth: '超过一百', words: ['饼干', '超过'] },
        { hz: '两倍', under: thing('wtrooms', .9), no: V('Phòng to bằng hai phòng nhỏ: 两倍 đúng rồi.', 'The big room holds two small ones: 两倍 is right.'), words: ['倍'] },
        { hz: '数量', under: thing('wtcount', .9), no: V('Đếm được 6 thùng: 数量 đúng rồi.', 'Six boxes, counted: 数量 is right.'), words: ['数量'] },
      ] },
      { said: V('Đúng! Đếm thùng là để biết 数量. Lượt cuối.', 'Right! You count boxes to know the 数量. Last one.'), stands: [
        { hz: '达到', under: thing('wtgoal', .9), no: V('Người đứng cạnh lá cờ: 达到 đúng rồi.', 'He stands beside the flag: 达到 is right.'), words: ['达到'] },
        { hz: '两倍', under: thing('wtrooms', .9), no: V('Trên cửa ghi × 2: 两倍 đúng rồi.', 'It says × 2: 两倍 is right.'), words: ['倍'] },
        { hz: '酸奶', under: thing('wtcount', .9), lies: true, truth: '数量', words: ['酸奶', '数量'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '超过一百', under: thing('wtcrowd', .9), no: V('Biển ghi > 100: 超过一百 đúng rồi.', 'The sign says > 100: 超过一百 is right.'), words: ['超过'] },
        { hz: '巧克力', under: thing('wtgoal', .9), lies: true, truth: '达到', words: ['巧克力', '达到'] },
        { hz: '数量', under: thing('wtcount', .9), no: V('Tờ giấy ghi × 6: 数量 đúng rồi.', 'The list says × 6: 数量 is right.'), words: ['数量'] },
      ] },
    ],
  }), NOON),
  rv_s67b_hear1: quay(heard(KEEPER, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s67b_ink1', name: () => KEEPER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác giữ cân đọc nhật ký bến đò. Nghe rồi tới đúng hình!', 'The keeper reads from the diary of the quay. Listen, and go to the right picture!'),
    after: V('Nghe một lần, nhớ gấp đôi!', 'You heard it once, and it counts twice!'),
  })), NOON),
  rv_s67b_ink1: quay(mend({
    who: 'tripitaka', words: ['数量', '倍', '超过', '达到'], trace: true, hide: true, next: 'rv_s67b_teach2',
    get only() { return { 量: PARTS.量, 倍: PARTS.倍, 超: PARTS.超 }; },
    holes: [
      { hz: '数量', at: 1, caption: V('số lượng', 'the quantity'), line: '数量' },
      { hz: '两倍', at: 1, caption: V('gấp đôi', 'twice as much'), line: '倍' },
      { hz: '超过', at: 0, caption: V('vượt quá', 'more than'), line: '超过' },
      { hz: '达到', at: 0, caption: V('đạt tới', 'to reach'), line: '达到' },
    ],
    say: i => [V('Chuột sông gặm mất sổ của bờ bên kia! “SỐ LƯỢNG”: chữ cuối, 量.', 'River rats nibbled the book of the other bank! “The QUANTITY”: the last character, 量.'), V('“Gấp hai LẦN”: chữ cuối, 倍.', '“TWICE as much”: the last character, 倍.'), V('“VƯỢT QUÁ”: chữ đầu, 超.', '“MORE than”: the first character, 超.'), V('“ĐẠT TỚI”: chữ đầu, 达.', '“To REACH”: the first character, 达.')][i],
    after: V('Hai cuốn sổ đủ chữ rồi. Giờ học cộng trừ!', 'Both books are whole again. Now learn to add and take away!'),
  }), NOON),
  rv_s67b_teach2: quay(teach({
    who: 'tripitaka', next: 'rv_s67b_read',
    list: [
      { ch: '减', word: '减', only: PARTS.减, say: V('冫 băng ở bên trái. Viết 咸: băng tan dần, 减, BỚT!', '冫, ice, is on the left. Write 咸: the ice melts away, 减, LESS!'), does: alone('wtshoes') },
      { ch: '加', word: '加上', only: PARTS.加, say: V('力 sức ở bên trái. Viết 口: 加, thêm. 加 + 上 lên trên: CỘNG THÊM!', '力, strength, is on the left. Write 口: 加, to add. 加 + 上, on top: PLUS!'), does: alone('wtrain') },
      { ch: '共', word: '共', say: V('Hai tay cùng nâng một vật: 共, TỔNG CỘNG!', 'Two hands lift one thing together: 共, IN ALL!'), does: alone('wtteam') },
    ],
    after: V('加上 thì nhiều lên, 减 thì ít đi, còn 共 là gom hết lại!', '加上 makes it more, 减 makes it less, and 共 puts it all together!'),
  }), NOON),
  rv_s67b_read: quay(readTo({
    who: 'sandy', name: V('Nhật ký bến đò', 'The diary of the quay'), label: GO, button: HERE, words: ['减', '加上', '共'], row: SUMS, next: 'rv_s67b_hear2',
    say: V('Ba dòng nhật ký. Đọc từng dòng: nó nói về hình nào?', 'Three lines from the diary. Read each one: which picture is it about?'),
    after: V('Cộng, trừ, gom lại: bạn đọc vèo vèo!', 'Plus, less, in all: you read them in no time!'),
    notices: [
      { line: 'rv_s67_rain', words: ['加上'], need: 'rain', meant: LINE_B.rain, said: V('Đúng: đã mưa lại còn tắc đường! Tiếp theo.', 'Right: rain, and a traffic jam too! Next.') },
      { line: 'rv_s67_shoes', words: ['减'], need: 'shoes', meant: LINE_B.shoes, said: V('Đúng: đôi giày bớt 50! Còn một dòng.', 'Right: the shoes with 50 off! One line left.') },
      { line: 'rv_s67_team', words: ['共'], need: 'team', meant: LINE_B.team, said: V('', '') },
    ],
  }), NOON),
  rv_s67b_hear2: quay(heard(EATER, hearFour({
    row: SUMS, calls: SUM_CALLS, next: 'rv_s67b_say', name: () => EATER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Quỷ Nuốt Chữ đọc lại nhật ký. Nghe rồi tới đúng hình!', 'The Word-Eater reads the diary aloud. Listen, and go to the right picture!'),
    after: V('Không sót một phép tính nào!', 'You did not miss a single sum!'),
  })), NOON),
  rv_s67b_say: quay(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['今天', '的', '数量', '是', '昨天', '两', '倍', '来', '人', '超过', '百', '个', '四', '包', '加上', '共', '六'], whole: true, next: 'rv_s67b_ink2',
    after: V('Bác giữ cân nhờ bạn ghi vào sổ gửi hàng!', 'The keeper asks you to write it in the dispatch book!'), rounds: ASKS_B,
  })), NOON),
  rv_s67b_ink2: quay(mend({
    who: 'tripitaka', words: ['减', '加上', '共', '达到'], hide: true, next: 'rv_s67b_record',
    get only() { return { 减: PARTS.减, 加: PARTS.加 }; },
    holes: [
      { hz: '减两包', at: 0, caption: V('bớt hai gói', 'two packets less'), line: '减' },
      { hz: '加上', at: 0, caption: V('cộng thêm', 'plus'), line: '加上' },
      { hz: '共八包', at: 0, caption: V('tổng cộng tám gói', 'eight in all'), line: '共' },
      { hz: '达到', at: 0, caption: V('đạt tới', 'to reach'), line: '达到' },
    ],
    say: i => [V('Viết vào sổ, từ trí nhớ! “BỚT hai gói”: chữ đầu, 减.', 'Write in the book, from memory! “Two packets LESS”: the first character, 减.'), V('“CỘNG THÊM”: chữ đầu, 加.', '“PLUS”: the first character, 加.'), V('“TỔNG CỘNG tám gói”: chữ đầu, 共.', '“Eight IN ALL”: the first character, 共.'), V('“ĐẠT TỚI”: chữ đầu, 达.', '“To REACH”: the first character, 达.')][i],
    after: V('Giờ kiểm từng dòng trong sổ gửi hàng!', 'Now check the dispatch book line by line!'),
  }), NOON),
  rv_s67b_record: quay(finishing(RECORD, {
    who: 'sandy', name: () => V('Sổ gửi hàng', 'The dispatch book'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['加上', '减', '达到', '超过', '共'], next: 'rv_s67b_piles', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Đúng 10 là 达到, tới 11 mới là 超过. Chỉ hơn nhau một gói thôi!', 'Exactly 10 is 达到, and only 11 is 超过. One packet makes the difference!'),
  }), NOON),
  rv_s67b_piles: quay(heard(KEEPER, filling(PILES, DAYS, {
    label: V('Nghe rồi chọn đúng bảng', 'Listen and choose the board'), words: ['数量', '倍', '达到', '超过', '减', '共'], next: 'rv_s67b_pig', button: V('Bảng này', 'This board'), slip: 'wtheap',
    say: V('Hôm qua bến nào cũng gửi 5 gói, nên gấp đôi là 10. Nghe xem HÔM NAY là bao nhiêu!', 'Yesterday every landing sent 5 packets, so twice that is 10. Listen: how many are there TODAY?'),
    oops: OOPS, after: V('Sổ khớp hết, chỉ gói trà của mình là dư đúng một lần!', 'The books all agree. Only our packet of tea was counted once too often!'),
  })), NOON),
  rv_s67b_pig: quay(readable(lies({
    words: ['超过', '减', '倍', '共'], next: 'rv_s67b_end',
    say: V('Lượt hai: Bát Giới báo cáo. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy makes his report. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới xin ăn gấp đôi, vì hôm nay làm việc gấp đôi.', 'Pigsy wants twice the dinner, as he did twice the work.'),
    rounds: [
      { line: lineOf('rv_s67_rooms'), honest: true, words: ['倍'], no: V('Phòng phải bằng hai phòng trái: 两倍大 nói đúng!', 'The right room holds two of the left: 两倍大 is true!'), scene: () => show('wtrooms', 1.4, .1, .95) },
      { line: lineOf('rv_s67_crowd'), honest: false, words: ['超过'], no: V('Trong khung có mười bạn, làm gì 超过一百个!', 'There are ten in the frame, and not 超过一百个!'), scene: () => show('wtteam', 1.4, .1, .95) },
      { line: lineOf('rv_s67_shoes'), honest: true, words: ['减'], no: V('¥200, cắt đi 50: 减五十 nói đúng!', '¥200 with 50 cut off: 减五十 is true!'), scene: () => show('wtshoes', 1.4, .1, .95) },
      { line: lineOf('rv_s67_team'), honest: false, words: ['共'], no: V('Đám đông này hơn trăm người, đâu phải 共有十名!', 'This is a crowd of over a hundred, and not 共有十名!'), scene: () => show('wtcrowd', 1.4, .1, .95) },
    ],
  })), NOON),
  rv_s67b_end: quay({
    who: 'wukong', read: true, apart: true, next: 'rv_s67c_intro', watch: () => ROOM, card: () => wonCard(WEIGHT_B, g),
    enter: () => { show('wtdouble', -2.8, -3.7, .95); keeper(-.2, -2.7, { r: .2, mood: 'cheer' }); it(1.7, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...WEIGHT_B); sfx.win(); },
    say: V('Tìm ra bản dư rồi: gói trà có hai cái nhãn, nên có hai cái bóng! Nhưng khách đã tới, phải pha trà trước. Nghỉ ở đây hay đi tiếp?', 'We found the extra copy: the packet has two labels, and so it has two shadows! But guests are here, and tea comes first. Rest here, or go on?'),
  }, NOON),
};

// ---- Chapter 67C: Enough for one ----------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  fruit: one(0, 'wtfruit', 'Đầy bàn hoa quả, ai cũng cười: 够吃了.', 'A table full of fruit, and happy faces: 够吃了.', .9),
  exam: one(1, 'wtexam', 'Tờ bài thi, đồng hồ còn 10 phút: 还剩十分钟.', 'An exam, and ten minutes on the clock: 还剩十分钟.', .9),
  spare: spare(2),
  late: one(3, 'wtlate', 'Chồng sách cao, đồng hồ cát gần cạn: 时间不够.', 'A tall pile of books, and hardly any sand: 时间不够.', .9),
};
const LINE_C = {
  exam: V('离考试结束还剩十分钟: CÒN LẠI mười phút.', '离考试结束还剩十分钟: ten minutes LEFT.'),
  late: V('我们准备的时间还不够: thời gian CHƯA ĐỦ.', '我们准备的时间还不够: NOT ENOUGH time.'),
  fruit: V('桌子上的水果已经够吃了: ĐỦ ăn rồi.', '桌子上的水果已经够吃了: ENOUGH to eat.'),
  plane: V('从这里到机场至少需要半小时: ÍT NHẤT nửa tiếng.', '从这里到机场至少需要半小时: AT LEAST half an hour.'),
  salt: V('菜里只需要加少量的盐: MỘT ÍT muối.', '菜里只需要加少量的盐: A LITTLE salt.'),
  papers: V('他为了写报告收集了大量资料: RẤT NHIỀU tài liệu.', '他为了写报告收集了大量资料: A LOT OF material.'),
};
const CALLS_C: Call[] = [
  { need: 'late', words: ['不够'], short: 'rv_s67_late', full: 'rv_s67_late_not', meant: LINE_C.late },
  { need: 'exam', words: ['剩'], short: 'rv_s67_exam', full: 'rv_s67_exam_not', meant: LINE_C.exam },
  { need: 'fruit', words: ['够'], short: 'rv_s67_fruit', full: 'rv_s67_fruit_not', meant: LINE_C.fruit },
];
const AMOUNTS: Row = {
  spare: spare(0),
  papers: one(1, 'wtpapers', 'Bàn làm việc ngập trong giấy: 大量资料.', 'A desk that drowns in paper: 大量资料.', .9),
  plane: one(2, 'wtplane', 'Từ nhà ra máy bay, đồng hồ chỉ từ 30 phút: 至少需要半小时.', 'From home to the plane, 30 minutes or more: 至少需要半小时.', .9),
  salt: one(3, 'wtsalt', 'Nồi to, chỉ rơi xuống ba hạt muối: 少量的盐.', 'A big pot, and three grains of salt: 少量的盐.', .9),
};
const AMOUNT_CALLS: Call[] = [
  { need: 'salt', words: ['少量'], short: 'rv_s67_salt', full: 'rv_s67_salt_not', meant: LINE_C.salt },
  { need: 'plane', words: ['至少'], short: 'rv_s67_plane', full: 'rv_s67_plane_not', meant: LINE_C.plane },
  { need: 'papers', words: ['大量'], short: 'rv_s67_papers', full: 'rv_s67_papers_not', meant: LINE_C.papers },
];

let turnC = 0;
const askC = (): void => { keeper(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['tppacket', 'wtplane', 'wtsalt'] as const)[turnC] ?? 'wtsalt', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['wtlexact', 'wtseqf', 'wtsalt']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['桌子上的茶', '天上的月亮'], ['已经', '去年'], ['够喝了', '结婚了']], want: ['桌子上的茶', '已经', '够喝了'], about: ['茶', '已经', '够'], line: lineOf('rv_s67_ask_enough'), does: actC,
    say: V('Năm người khách, năm chén trà. Nói: TRÀ TRÊN BÀN ĐÃ ĐỦ UỐNG RỒI.', 'Five guests, five cups. Say: THE TEA ON THE TABLE IS ALREADY ENOUGH.'), said: V('Ai cũng có chén. Khách hỏi đường tới nhà máy in nhãn.', 'Everybody has a cup. The guests ask the way to the factory that prints the labels.'),
    gag: got => told(got.join(''), `${{ 桌子上的茶: 'Trà trên bàn', 天上的月亮: 'Mặt trăng trên trời' }[got[0]]} ${{ 已经: 'đã', 去年: 'năm ngoái đã' }[got[1]]} ${{ 够喝了: 'đủ uống', 结婚了: 'kết hôn' }[got[2]]} rồi.`, `The ${{ 桌子上的茶: 'tea on the table', 天上的月亮: 'moon in the sky' }[got[0]]} ${{ 够喝了: { 已经: 'is already enough to drink', 去年: 'was enough to drink last year' }[got[1]], 结婚了: { 已经: 'is already married', 去年: 'got married last year' }[got[1]] }[got[2]]}.`, [
      V('Bát Giới ngửa cổ há miệng chờ. TRÀ trên bàn là 桌子上的茶.', 'Pigsy tips back his head and opens his mouth. The TEA on the table is 桌子上的茶.'), V('Trà năm ngoái mọc nấm mất rồi. ĐÃ RỒI là 已经.', 'Last year’s tea has mushrooms in it. ALREADY is 已经.'), V('Cả bến tung hoa chúc mừng. ĐỦ uống là 够喝.', 'The whole quay throws flowers. ENOUGH to drink is 够喝.')], got, ['桌子上的茶', '已经', '够喝了']) },
  { slots: [['从这里', '从床上'], ['到工厂', '到厨房'], ['至少半小时', '最多半小时']], want: ['从这里', '到工厂', '至少半小时'], about: ['这里', '到', '至少'], line: lineOf('rv_s67_ask_least'), does: actC,
    say: V('Chỉ đường cho khách: TỪ ĐÂY TỚI NHÀ MÁY MẤT ÍT NHẤT NỬA TIẾNG.', 'Tell the guests: FROM HERE TO THE FACTORY IT IS AT LEAST HALF AN HOUR.'), said: V('Nửa tiếng, chưa kể lạc đường! Trong lúc chờ, nấu nồi canh đã.', 'Half an hour, if nobody gets lost! Meanwhile, there is soup to make.'),
    gag: got => told(got.join(''), `Từ ${{ 从这里: 'đây', 从床上: 'giường' }[got[0]]} tới ${{ 到工厂: 'nhà máy', 到厨房: 'nhà bếp' }[got[1]]} mất ${{ 至少半小时: 'ít nhất', 最多半小时: 'nhiều nhất' }[got[2]]} nửa tiếng.`, `From ${{ 从这里: 'here', 从床上: 'bed' }[got[0]]} to the ${{ 到工厂: 'factory', 到厨房: 'kitchen' }[got[1]]} it is at ${{ 至少半小时: 'least', 最多半小时: 'most' }[got[2]]} half an hour.`, [
      V('Bát Giới ôm gối gật gù: chuẩn luôn! TỪ ĐÂY là 从这里.', 'Pigsy hugs his pillow and nods: how true! From HERE is 从这里.'), V('Khách tới nơi, chỉ thấy cái nồi. NHÀ MÁY là 工厂.', 'The guests arrive and find a saucepan. The FACTORY is 工厂.'), V('Khách co giò chạy, sợ quá giờ. ÍT NHẤT là 至少.', 'The guests start running, so as not to be late. AT LEAST is 至少.')], got, ['从这里', '到工厂', '至少半小时']) },
  { slots: [['菜里', '鞋里'], ['只加', '别加'], ['少量的盐', '大量的盐']], want: ['菜里', '只加', '少量的盐'], about: ['菜', '加', '少量'], line: lineOf('rv_s67_ask_salt'), does: actC,
    say: V('Bát Giới cầm lọ muối, sẵn sàng đổ hết. Nói ngay: TRONG MÓN ĂN CHỈ CHO MỘT ÍT MUỐI!', 'Pigsy holds the salt, ready to pour. Quick, say: ONLY PUT A LITTLE SALT IN THE DISH!'),
    gag: got => told(got.join(''), `Trong ${{ 菜里: 'món ăn', 鞋里: 'giày' }[got[0]]} ${{ 只加: 'chỉ cho', 别加: 'đừng cho' }[got[1]]} ${{ 少量的盐: 'một ít muối', 大量的盐: 'thật nhiều muối' }[got[2]]}.`, `${{ 只加: 'Only put', 别加: 'Don’t put' }[got[1]]} ${{ 少量的盐: 'a little salt', 大量的盐: 'a lot of salt' }[got[2]]} in the ${{ 菜里: 'dish', 鞋里: 'shoe' }[got[0]]}.`, [
      V('Bước nào cũng kêu lạo xạo. MÓN ĂN là 菜.', 'It crunches at every step. The DISH is 菜.'), V('Bát Giới cất lọ muối đi, canh nhạt như nước sông. CHỈ CHO là 只加.', 'Pigsy puts the salt away, and the soup tastes of river. ONLY ADD is 只加.'), V('Cả nhà uống cạn nửa con sông. MỘT ÍT là 少量.', 'Afterwards everybody drinks half the river. A LITTLE is 少量.')], got, ['菜里', '只加', '少量的盐']) },
];
/** What the scale has learnt to say: a little, a lot, at least, and left over. */
const SHARE: Scene[] = [
  { strip: 'wtseqe', start: '汤里只加□的盐。', want: '少量', signs: ['大量', '少量', '不够'], line: 'rv_s67_seq_pinch', words: ['少量'], about: V('Nồi canh to, chỉ rơi xuống ba hạt muối.', 'A big pot of soup, and only three grains of salt.'), said: V('Đúng: MỘT ÍT thôi! Giờ nhìn cái máy in nhãn.', 'Right: just A LITTLE! Now look at the press that prints labels.'),
    oops: { 大量: ['wtpapers', V('大量 là thật nhiều. Có ba hạt thôi mà!', '大量 is a great deal. There are only three grains!')], 不够: ['wtlate', V('不够 là không đủ. Canh vừa miệng rồi, có thiếu đâu!', '不够 is not enough. The soup is just right, and nothing is missing!')] } },
  { strip: 'wtseqf', start: '印票需要□的纸。', want: '大量', signs: ['至少', '少量', '大量'], line: 'rv_s67_seq_paper', words: ['大量'], about: V('Máy in nhãn nuốt hết chồng giấy này tới chồng khác.', 'The press swallows one pile of paper after another.'), said: V('Đúng: RẤT NHIỀU giấy! Giờ chia trà cho khách.', 'Right: A LOT of paper! Now share out the tea.'),
    oops: { 至少: ['wtplane', V('至少 là ít nhất, sau nó phải có con số. Ở đây đâu có số nào!', '至少 is at least, and a number has to follow it. There is no number here!')], 少量: ['wtsalt', V('少量 là một ít. Hai chồng giấy cao thế kia cơ mà!', '少量 is a little. Just look at those two piles!')] } },
  { strip: 'wtseqg', start: '五个人，□需要五包。', want: '至少', signs: ['至少', '剩', '大量'], line: 'rv_s67_seq_min', words: ['至少'], about: V('5 người, mỗi người một gói. Bớt một gói là có người buồn!', '5 people, one packet each. One less, and somebody will be sad!'), said: V('Đúng: ÍT NHẤT 5 gói! Còn dòng cuối.', 'Right: AT LEAST 5 packets! One line to go.'),
    oops: { 剩: ['wtexam', V('剩 là còn lại. Đã phát gói nào đâu mà còn lại!', '剩 is to be left over. Nothing has been given out yet!')], 大量: ['wtpapers', V('大量 là thật nhiều. 5 gói cho 5 người là vừa khít mà!', '大量 is a great deal. 5 packets for 5 people is only just enough!')] } },
  { strip: 'wtseqh', start: '十包拿走八包，还□两包。', want: '剩', signs: ['够', '剩', '少量'], line: 'rv_s67_seq_left', words: ['剩'], about: V('10 gói, lấy đi 8. Hai gói này thì sao?', '10 packets, and 8 are taken. What about these two?'), said: V('', ''),
    oops: { 够: ['wtfruit', V('够 là đủ. Chưa biết cho ai, sao biết đủ!', '够 is enough. Enough for whom? Nobody has said!')], 少量: ['wtsalt', V('少量 là một ít, nhưng chỗ trống cần một việc xảy ra: chúng ở lại!', '少量 is a small amount, but the gap needs something that happens: they stay behind!')] } },
];
type Tea = 'left' | 'exact' | 'two' | 'four';
const TEAS: Spot<Tea>[] = [
  { k: 'exact', x: -4.2, open: 'wtqexact', full: 'wtlexact', is: V('Khay này: 5 người, 5 gói, dư 0.', 'This tray: 5 people, 5 packets, 0 over.') },
  { k: 'four', x: -1.4, open: 'wtqfour', full: 'wtlfour', is: V('Khay này: 5 người, mới có 1 gói.', 'This tray: 5 people, and only 1 packet.') },
  { k: 'left', x: 1.4, open: 'wtqleft', full: 'wtlleft', is: V('Khay này: 5 người, 5 gói, dư 2.', 'This tray: 5 people, 5 packets, 2 over.') },
  { k: 'two', x: 4.2, open: 'wtqtwo', full: 'wtltwo', is: V('Khay này: 5 người, mới có 3 gói.', 'This tray: 5 people, and only 3 packets.') },
];
const TRAYS: Told<Tea>[] = [
  { need: 'two', key: 'rv_s67_to_two', words: ['不够', '至少'], meant: V('茶叶不够，至少还需要两包: KHÔNG ĐỦ, thiếu ÍT NHẤT 2.', '茶叶不够，至少还需要两包: NOT ENOUGH, AT LEAST 2 more.'), said: V('Hai chỗ trống, thêm hai gói. Đúng! Khay tiếp theo.', 'Two empty places, two more packets. Right! Next tray.') },
  { need: 'left', key: 'rv_s67_to_left', words: ['够', '剩'], meant: V('茶叶够了，还剩两包: ĐỦ rồi, THỪA 2.', '茶叶够了，还剩两包: ENOUGH, and 2 LEFT.'), said: V('Ai cũng có phần, còn dư hai gói! Khay thứ ba.', 'Everybody has one, and two are left over! The third tray.') },
  { need: 'four', key: 'rv_s67_to_four', words: ['不够', '至少'], meant: V('茶叶不够，至少还需要四包: KHÔNG ĐỦ, thiếu ÍT NHẤT 4.', '茶叶不够，至少还需要四包: NOT ENOUGH, AT LEAST 4 more.'), said: V('Bốn chỗ trống! Hóa ra Bát Giới mới phát một gói. Khay cuối.', 'Four empty places! Pigsy had only given out one. The last tray.') },
  { need: 'exact', key: 'rv_s67_to_exact', words: ['够', '剩'], meant: V('茶叶正好够，一包也不剩: vừa ĐỦ, KHÔNG THỪA.', '茶叶正好够，一包也不剩: just ENOUGH, NONE LEFT.'), said: V('', '') },
];

/** The player peels off the extra label, and the second shadow goes with it. It asks for no word, so it counts for none. */
const peel: Step = {
  who: 'villager', name: () => KEEPER, label: V('Bóc cái nhãn dư', 'Peel off the extra label'), next: 'rv_s67c_pig', apart: true, watch: () => FOUR,
  say: V('Hai nhãn, hai bóng, 2000 g! Nhãn dư dán lệch ở bên phải. Tới bóc nó ra nào!', 'Two labels, two shadows, 2000 g! The extra label is stuck on crooked, on the right. Go and peel it off!'),
  after: V('Soạt! Nhãn vừa rời ra, cái bóng thứ hai cũng biến mất. Cân chỉ đúng 1000 g!', 'Rip! Off comes the label, and the second shadow is gone with it. The scale says 1000 g, just as it should!'),
  enter: () => { clearCloth(); clearProps(); show('wtdouble', 0, -1.9, 1.2); keeper(-3.9, -1.2, { r: .4, mood: 'wave' }); place(-2.6, 4.6); },
  go: (): Target[] => [{ x: .9, z: .5, reach: 1.4, y: 3.3, id: 'peel', button: V('Bóc nhãn', 'Peel it off'), act: () => { clearCloth(); show('wtsingle', 0, -1.9, 1.2); keeper(-3.9, -1.2, { r: .4, mood: 'cheer' }); burst(.9, 1.5, -1.2, 34, [0x4a4470, 0xffffff, 0xf2c14e]); solved(lineOf('rv_s67_peel')); } }],
};

const THREE: Record<string, Step> = {
  rv_s67c_intro: quay(halves(tell({
    who: 'villager', name: () => KEEPER, line: () => 'rv_s67_need', next: 'rv_s67c_teach1', watch: ROOM,
    enter: () => { fresh(); show('wtqtwo', -2.8, -4, .95); keeper(-.3, -2.6, { r: .2, mood: 'wave' }); it(1.7, -2.5, { r: -.4 }); show('wtdouble', 4.5, -4.6, .55); place(4.9, .7); },
    text: () => V('Khách từ bờ bên kia qua đò, có năm người. Bác giữ cân đếm trà. “至少还需要多少？”', 'Five guests have crossed the river. The keeper counts the tea. “至少还需要多少？”'),
  })), LATE),
  rv_s67c_teach1: quay(teach({
    who: 'sandy', next: 'rv_s67c_signs',
    list: [
      { ch: '剩', word: '剩', only: PARTS.剩, say: V('乘 ở bên trái. Viết 刂 con dao: cắt chia xong vẫn 剩, CÒN LẠI!', '乘 is on the left. Write 刂, a knife: cut it up, share it, and some is 剩, LEFT!'), does: alone('wtexam') },
      { ch: '够', word: '够', only: PARTS.够, say: V('句 ở bên trái. Viết 多 nhiều: nhiều tới mức ĐỦ, 够!', '句 is on the left. Write 多, many: so many that it is ENOUGH, 够!'), does: alone('wtfruit') },
      { ch: '不', word: '不够', say: V('Đặt 不 không ở trước: 不够, KHÔNG ĐỦ!', 'Put 不, not, in front: 不够, NOT ENOUGH!'), does: alone('wtlate') },
    ],
    after: V('不够 thì buồn, 够 thì vui, 剩 thì để dành cho mai!', '不够 is sad, 够 is glad, and what is 剩 keeps till tomorrow!'),
  }), LATE),
  rv_s67c_signs: quay(impostor({
    who: 'sandy', words: ['剩', '不够', '够', '果汁', '油', '零食'], next: 'rv_s67c_hear1',
    say: V('Bát Giới dán nhãn cho khách xem, mà mải nhìn trà. Tấm nào sai chỗ?', 'Pigsy puts up labels for the guests, with his eyes on the tea. Which one is wrong?'),
    after: V('Nhãn đúng cả. Giờ nghe khách kể chuyện!', 'The labels are right. Now listen to the guests’ stories!'),
    rounds: [
      { said: V('Đúng! Đồng hồ còn mười phút: 还剩十分. Thêm lượt nữa.', 'Right! Ten minutes on the clock: 还剩十分. Once more.'), stands: [
        { hz: '够吃', under: thing('wtfruit', .9), no: V('Đầy bàn hoa quả: 够吃 đúng rồi.', 'A table full of fruit: 够吃 is right.'), words: ['够'] },
        { hz: '不够', under: thing('wtlate', .9), no: V('Cát sắp cạn, sách còn cao: 不够 đúng rồi.', 'No sand left, and so many books: 不够 is right.'), words: ['不够'] },
        { hz: '果汁', under: thing('wtexam', .9), lies: true, truth: '还剩十分', words: ['果汁', '剩'] },
      ] },
      { said: V('Đúng! Hết giờ mà sách còn cả chồng: 不够. Lượt cuối.', 'Right! No time, and a pile of books: 不够. Last one.'), stands: [
        { hz: '油', under: thing('wtlate', .9), lies: true, truth: '不够', words: ['油', '不够'] },
        { hz: '还剩十分', under: thing('wtexam', .9), no: V('Kim đồng hồ còn 10 phút: 还剩十分 đúng rồi.', 'Ten minutes to go: 还剩十分 is right.'), words: ['剩'] },
        { hz: '够吃', under: thing('wtfruit', .9), no: V('Ai cũng có phần: 够吃 đúng rồi.', 'There is some for everybody: 够吃 is right.'), words: ['够'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '还剩十分', under: thing('wtexam', .9), no: V('10 phút cuối: 还剩十分 đúng rồi.', 'The last 10 minutes: 还剩十分 is right.'), words: ['剩'] },
        { hz: '零食', under: thing('wtfruit', .9), lies: true, truth: '够吃', words: ['零食', '够'] },
        { hz: '不够', under: thing('wtlate', .9), no: V('Bao nhiêu sách mà hết cát: 不够 đúng rồi.', 'All those books, and no more sand: 不够 is right.'), words: ['不够'] },
      ] },
    ],
  }), LATE),
  rv_s67c_hear1: quay(heard(KEEPER, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s67c_ink1', name: () => KEEPER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác giữ cân kể lại chuyện của khách. Nghe rồi tới đúng hình!', 'The keeper passes on what the guests told him. Listen, and go to the right picture!'),
    after: V('Bao nhiêu chuyện bạn nghe cũng đủ!', 'You never get enough of stories!'),
  })), LATE),
  rv_s67c_ink1: quay(mend({
    who: 'tripitaka', words: ['剩', '不够', '够'], trace: true, hide: true, next: 'rv_s67c_teach2',
    get only() { return { 剩: PARTS.剩, 够: PARTS.够 }; },
    holes: [
      { hz: '还剩两包', at: 1, caption: V('còn lại hai gói', 'two are left'), line: '剩' },
      { hz: '不够', at: [0, 1], caption: V('không đủ', 'not enough'), line: '不够' },
      { hz: '够了', at: 0, caption: V('đủ rồi', 'that is enough'), line: '够' },
    ],
    say: i => [V('Trà đổ lên giấy đếm! “CÒN LẠI hai gói”: chữ 剩.', 'Tea on the list! “Two are LEFT”: the character 剩.'), V('“KHÔNG ĐỦ”: 不, rồi 够.', '“NOT ENOUGH”: 不, then 够.'), V('“ĐỦ rồi”: chữ đầu, 够.', '“That is ENOUGH”: the first character, 够.')][i],
    after: V('Giấy đếm rõ rồi. Giờ học cách nói nhiều với ít!', 'The list is clear. Now learn to say a lot and a little!'),
  }), LATE),
  rv_s67c_teach2: quay(teach({
    who: 'tripitaka', next: 'rv_s67c_read',
    list: [
      { ch: '至', word: '至少', say: V('Mũi tên cắm xuống đất 土: 至, tới tận nơi. 至 + 少 ít: ÍT NHẤT!', 'An arrow stuck in the ground, 土: 至, all the way to. 至 + 少, few: AT LEAST!'), does: alone('wtplane') },
      { ch: '少', word: '少量', say: V('小 nhỏ, thêm một nét phẩy: 少, ít. 少 + 量: MỘT ÍT!', '小, small, with one more stroke: 少, few. 少 + 量: a SMALL AMOUNT!'), does: alone('wtsalt') },
      { ch: '大', word: '大量', say: V('Người dang rộng hai tay: 大, to. 大 + 量: RẤT NHIỀU!', 'A person with arms spread wide: 大, big. 大 + 量: a LARGE AMOUNT!'), does: alone('wtpapers') },
    ],
    after: V('少量 muối, 大量 giấy, và 至少 một chén trà cho mỗi người!', '少量 of salt, 大量 of paper, and 至少 one cup of tea each!'),
  }), LATE),
  rv_s67c_read: quay(readTo({
    who: 'sandy', name: V('Lời nhắn của khách', 'The guests’ notes'), label: GO, button: HERE, words: ['至少', '少量', '大量'], row: AMOUNTS, next: 'rv_s67c_hear2',
    say: V('Khách để lại ba lời nhắn. Đọc từng lời: nó đi với hình nào?', 'The guests have left three notes. Read each one: which picture does it go with?'),
    after: V('Nhiều hay ít, bạn đọc ra hết!', 'A lot or a little, you can read it all!'),
    notices: [
      { line: 'rv_s67_papers', words: ['大量'], need: 'papers', meant: LINE_C.papers, said: V('Đúng: cái bàn ngập giấy! Tiếp theo.', 'Right: the desk full of paper! Next.') },
      { line: 'rv_s67_salt', words: ['少量'], need: 'salt', meant: LINE_C.salt, said: V('Đúng: ba hạt muối! Còn một.', 'Right: three grains of salt! One left.') },
      { line: 'rv_s67_plane', words: ['至少'], need: 'plane', meant: LINE_C.plane, said: V('', '') },
    ],
  }), LATE),
  rv_s67c_hear2: quay(heard(EATER, hearFour({
    row: AMOUNTS, calls: AMOUNT_CALLS, next: 'rv_s67c_say', name: () => EATER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Quỷ Nuốt Chữ đọc lời nhắn cho khách nghe. Nghe rồi tới đúng hình!', 'The Word-Eater reads the notes to the guests. Listen, and go to the right picture!'),
    after: V('Khách vỗ tay cho cả hai!', 'The guests clap for both of you!'),
  })), LATE),
  rv_s67c_say: quay(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['桌子', '上', '茶', '已经', '够', '喝', '从', '这里', '到', '至少', '半', '小时', '菜', '里', '加', '少量', '盐'], whole: true, next: 'rv_s67c_ink2',
    after: V('Canh vừa miệng, trà vừa đủ. Viết tấm thực đơn nào!', 'The soup is just right, and so is the tea. Write the menu!'), rounds: ASKS_C,
  })), LATE),
  rv_s67c_ink2: quay(mend({
    who: 'tripitaka', words: ['至少', '少量', '大量', '不够'], hide: true, next: 'rv_s67c_share',
    get only() { return { 量: PARTS.量, 够: PARTS.够 }; },
    holes: [
      { hz: '至少', at: 0, caption: V('ít nhất', 'at least'), line: '至少' },
      { hz: '少量', at: 0, caption: V('một ít', 'a small amount'), line: '少量' },
      { hz: '大量', at: 1, caption: V('rất nhiều', 'a large amount'), line: '大量' },
      { hz: '不够', at: 1, caption: V('không đủ', 'not enough'), line: '不够' },
    ],
    say: i => [V('Viết thực đơn từ trí nhớ! “ÍT NHẤT”: chữ đầu, 至.', 'Write the menu from memory! “AT LEAST”: the first character, 至.'), V('“MỘT ÍT”: chữ đầu, 少.', '“A SMALL amount”: the first character, 少.'), V('“RẤT NHIỀU”: chữ cuối, 量.', '“A large AMOUNT”: the last character, 量.'), V('“KHÔNG ĐỦ”: chữ cuối, 够.', '“Not ENOUGH”: the last character, 够.')][i],
    after: V('Thực đơn xong! Mặt sau còn bốn câu viết dở.', 'The menu is done! On the back are four unfinished lines.'),
  }), LATE),
  rv_s67c_share: quay(finishing(SHARE, {
    who: 'sandy', name: () => V('Mặt sau thực đơn', 'The back of the menu'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['少量', '大量', '至少', '剩'], next: 'rv_s67c_trays', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Giờ chia trà thật: năm người, mỗi người một gói!', 'Now share out the real tea: five people, one packet each!'),
  }), LATE),
  rv_s67c_trays: quay(heard(KEEPER, filling(TEAS, TRAYS, {
    label: V('Nghe rồi chọn đúng khay', 'Listen and choose the tray'), words: ['剩', '不够', '够', '至少'], next: 'rv_s67c_peel', button: V('Khay này', 'This tray'), slip: 'wtheap',
    say: V('Khay nào cũng cho 5 người, mỗi người một gói. Ô bên phải là gói dư. Nghe xem ĐỦ hay THIẾU!', 'Every tray is for 5 people, one packet each. The box on the right holds what is left over. Listen: is it ENOUGH or not?'),
    oops: OOPS, after: V('Khách nào cũng có trà. Chỉ gói có hai bóng là còn nằm trên cân.', 'Every guest has tea. Only the packet with two shadows is still on the scale.'),
  })), LATE),
  rv_s67c_peel: quay(peel, LATE),
  rv_s67c_pig: quay(readable(lies({
    words: ['剩', '够', '至少', '大量'], next: 'rv_s67c_film',
    say: V('Lượt hai: Bát Giới kể cho khách nghe. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy entertains the guests. If it fits, walk to 对. If not, to 不对!'),
    after: V('Cái cân trả bóng cho Bát Giới. Bóng no căng, vì đã ăn vụng ba bát cơm!', 'The scale gives Pigsy his shadow back. It has grown fat: it stole three bowls of rice!'),
    rounds: [
      { line: lineOf('rv_s67_fruit'), honest: false, words: ['够'], no: V('Đây là chồng sách và đồng hồ cát, đâu phải 水果够吃!', 'Those are books and an hourglass, and not 水果够吃!'), scene: () => show('wtlate', 1.4, .1, .95) },
      { line: lineOf('rv_s67_exam'), honest: true, words: ['剩'], no: V('Đồng hồ còn đúng 10 phút: 还剩十分钟 nói đúng!', 'Ten minutes on the clock: 还剩十分钟 is true!'), scene: () => show('wtexam', 1.4, .1, .95) },
      { line: lineOf('rv_s67_papers'), honest: false, words: ['大量'], no: V('Ba hạt muối trên nồi canh, đâu phải 大量资料!', 'Three grains of salt over a pot, and not 大量资料!'), scene: () => show('wtsalt', 1.4, .1, .95) },
      { line: lineOf('rv_s67_plane'), honest: true, words: ['至少'], no: V('Từ nhà ra máy bay, 30 phút trở lên: 至少需要半小时 nói đúng!', 'From home to the plane, 30 minutes or more: 至少需要半小时 is true!'), scene: () => show('wtplane', 1.4, .1, .95) },
    ],
  })), LATE),
  rv_s67c_film: quay(halves(tell({
    who: 'villager', name: () => EATER, line: () => 'rv_s67_press', next: 'rv_s67c_end', watch: ROOM,
    enter: () => { show('wtsingle', -2.7, -3.8, .95); keeper(-.1, -2.7, { r: -.3 }); it(1.8, -2.5, { r: -.4, mood: 'wave' }); place(4.9, .7); sfx.good(); later(1.8, () => { spread.delete('wtsingle'); show('wtlabels', -2.7, -3.9, 1); burst(-2.7, 1.4, -3.4, 34, [0xf2c14e, 0xe0584a, 0xffffff]); }); },
    text: () => V('Quỷ Nuốt Chữ đặt hai cái nhãn cạnh nhau, ngửi một cái: cùng một mùi mực, cùng một con dấu nhà máy! “这两张票是同一个工厂印的！”', 'The Word-Eater lays the two labels side by side and sniffs: the same ink, and the same factory on the stamp! “这两张票是同一个工厂印的！”'),
  })), LATE),
  rv_s67c_end: quay({
    who: 'wukong', read: true, apart: true, next: 'rv_s68a_intro', watch: () => ROOM, card: () => wonCard(WEIGHT_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s67a_intro') }],
    enter: () => { show('wtlabels', -2.8, -3.9, 1); keeper(-.2, -2.7, { r: .2, mood: 'cheer' }); it(1.7, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...WEIGHT_C); sfx.win(); later(.6, () => say(lineOf('rv_s67_night'))); },
    say: V('Hai cái nhãn ra từ cùng một máy in! Xa xa, cửa sổ nhà máy vừa sáng đèn: ca đêm mới bắt đầu. Hôm khác mình tới đó nhé!', 'Both labels came out of the same press! Far away, the windows of the factory light up: the night shift has just begun. Another day we’ll go there!'),
  }, LATE),
};

for (const [steps, from] of [[ONE, 'rv_s67a_intro'], [TWO, 'rv_s67b_intro'], [THREE, 'rv_s67c_intro']] as const) onMeadow(steps, from, V('Cân nặng của cái bóng', 'The weight of a shadow'));
